/**
 * Mô-đun Nhận diện Tài liệu Đề cương (.docx / .pdf / Copy-Paste Word) & Kết nối Gemini AI (BYOK):
 * - Đọc file .docx thuần JS (sử dụng DecompressionStream native của trình duyệt) + phát hiện tô đỏ, gạch chân, in đậm đáp án!
 * - Đọc rich HTML khi dán trực tiếp từ Microsoft Word để bắt màu chữ đỏ / gạch chân.
 * - Đọc PDF qua pdf.js (tải theo nhu cầu) hoặc gửi trực tiếp file PDF/ảnh lên Gemini AI đa phương thức.
 * - Bộ phân tích Regex cục bộ nhận diện Câu hỏi Trắc nghiệm (A/B/C/D), Đúng/Sai (a/b/c/d), Trả lời ngắn (số) + bảng đáp án cuối file.
 */
window.HK1_PARSER = (function () {
  const GEMINI_KEY_STORAGE = 'sh12_hub_gemini_key_v1';
  const GEMINI_MODEL_STORAGE = 'sh12_hub_gemini_model_v1';
  const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
  const DEPRECATED_MODELS = new Set(['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash']);

  function getSavedApiKey() {
    try { return localStorage.getItem(GEMINI_KEY_STORAGE) || ''; } catch (e) { return ''; }
  }

  function saveApiKey(key) {
    try {
      const clean = String(key || '').trim();
      if (clean) localStorage.setItem(GEMINI_KEY_STORAGE, clean);
      else localStorage.removeItem(GEMINI_KEY_STORAGE);
    } catch (e) {}
  }

  function getSavedModel() {
    try {
      const m = localStorage.getItem(GEMINI_MODEL_STORAGE);
      if (!m || DEPRECATED_MODELS.has(m)) {
        localStorage.setItem(GEMINI_MODEL_STORAGE, DEFAULT_MODEL);
        return DEFAULT_MODEL;
      }
      return m;
    } catch (e) {
      return DEFAULT_MODEL;
    }
  }

  function saveModel(m) {
    try { localStorage.setItem(GEMINI_MODEL_STORAGE, String(m || DEFAULT_MODEL).trim() || DEFAULT_MODEL); } catch (e) {}
  }

  function arrayBufferToBase64(buffer) {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
    }
    return btoa(binary);
  }

  /* ================= PURE-JS DOCX READER (NO EXTERNAL DEPS) ================= */
  async function inflateRaw(uint8) {
    if (typeof DecompressionStream !== 'function') {
      throw new Error('Trình duyệt không hỗ trợ DecompressionStream để giải nén .docx trực tiếp.');
    }
    const ds = new DecompressionStream('deflate-raw');
    const writer = ds.writable.getWriter();
    writer.write(uint8);
    writer.close();
    const resp = new Response(ds.readable);
    const buf = await resp.arrayBuffer();
    return new Uint8Array(buf);
  }

  async function extractDocxXml(arrayBuffer) {
    const view = new DataView(arrayBuffer);
    const bytes = new Uint8Array(arrayBuffer);

    // Find End of Central Directory (PK\x05\x06)
    let eocdOffset = -1;
    for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65558); i--) {
      if (view.getUint32(i, true) === 0x06054b50) {
        eocdOffset = i;
        break;
      }
    }
    if (eocdOffset < 0) throw new Error('File .docx không đúng chuẩn ZIP.');

    const cdOffset = view.getUint32(eocdOffset + 16, true);
    const cdCount = view.getUint16(eocdOffset + 10, true);
    const dec = new TextDecoder('utf-8');

    let ptr = cdOffset;
    for (let i = 0; i < cdCount; i++) {
      if (view.getUint32(ptr, true) !== 0x02014b50) break;
      const compMethod = view.getUint16(ptr + 10, true);
      const compSize = view.getUint32(ptr + 20, true);
      const nameLen = view.getUint16(ptr + 28, true);
      const extraLen = view.getUint16(ptr + 30, true);
      const commentLen = view.getUint16(ptr + 32, true);
      const localHeaderOffset = view.getUint32(ptr + 42, true);
      const fileName = dec.decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen));

      if (fileName === 'word/document.xml') {
        const lhNameLen = view.getUint16(localHeaderOffset + 26, true);
        const lhExtraLen = view.getUint16(localHeaderOffset + 28, true);
        const dataStart = localHeaderOffset + 30 + lhNameLen + lhExtraLen;
        const compBytes = bytes.subarray(dataStart, dataStart + compSize);
        if (compMethod === 0) {
          return dec.decode(compBytes);
        }
        if (compMethod === 8) {
          const out = await inflateRaw(compBytes);
          return dec.decode(out);
        }
        throw new Error(`Phương thức nén ZIP (${compMethod}) chưa được hỗ trợ.`);
      }
      ptr += 46 + nameLen + extraLen + commentLen;
    }
    throw new Error('Không tìm thấy nội dung word/document.xml bên trong file .docx.');
  }

  async function extractDocxMediaMap(arrayBuffer) {
    try {
      const bytes = new Uint8Array(arrayBuffer);
      const view = new DataView(arrayBuffer);
      let eocdOffset = -1;
      for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
        if (bytes[i] === 0x50 && bytes[i + 1] === 0x4b && bytes[i + 2] === 0x05 && bytes[i + 3] === 0x06) {
          eocdOffset = i;
          break;
        }
      }
      if (eocdOffset < 0) return { byPartNum: {}, ordered: [] };
      const totalEntries = view.getUint16(eocdOffset + 10, true);
      const cdOffset = view.getUint32(eocdOffset + 16, true);
      const dec = new TextDecoder('utf-8');
      const mediaBytes = {};
      let relsXml = '';
      let docXml = '';
      let ptr = cdOffset;
      for (let i = 0; i < totalEntries && ptr + 46 <= bytes.length; i++) {
        if (view.getUint32(ptr, true) !== 0x02014b50) break;
        const compMethod = view.getUint16(ptr + 10, true);
        const compSize = view.getUint32(ptr + 20, true);
        const nameLen = view.getUint16(ptr + 28, true);
        const extraLen = view.getUint16(ptr + 30, true);
        const commentLen = view.getUint16(ptr + 32, true);
        const localHeaderOffset = view.getUint32(ptr + 42, true);
        const fileName = dec.decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen));
        const want = fileName === 'word/document.xml' || fileName === 'word/_rels/document.xml.rels' || /^word\/media\/.+\.(png|jpe?g|gif|webp)$/i.test(fileName);
        if (want) {
          const lhNameLen = view.getUint16(localHeaderOffset + 26, true);
          const lhExtraLen = view.getUint16(localHeaderOffset + 28, true);
          const dataStart = localHeaderOffset + 30 + lhNameLen + lhExtraLen;
          const compBytes = bytes.subarray(dataStart, dataStart + compSize);
          let raw = null;
          if (compMethod === 0) raw = compBytes;
          else if (compMethod === 8) raw = await inflateRaw(compBytes);
          if (raw) {
            if (fileName === 'word/document.xml') docXml = dec.decode(raw);
            else if (fileName === 'word/_rels/document.xml.rels') relsXml = dec.decode(raw);
            else mediaBytes[fileName] = raw;
          }
        }
        ptr += 46 + nameLen + extraLen + commentLen;
      }
      if (!docXml || !relsXml) return { byPartNum: {}, ordered: [] };
      const relDom = new DOMParser().parseFromString(relsXml, 'application/xml');
      const ridToDataUrl = {};
      Array.from(relDom.getElementsByTagName('Relationship')).forEach(rel => {
        const id = rel.getAttribute('Id') || '';
        const target = String(rel.getAttribute('Target') || '').replace(/^\/+/, '');
        const fullPath = target.startsWith('word/') ? target : `word/${target}`;
        const raw = mediaBytes[fullPath];
        if (!raw) return;
        const ext = (fullPath.split('.').pop() || 'png').toLowerCase();
        const mime = ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : (ext === 'gif' ? 'image/gif' : (ext === 'webp' ? 'image/webp' : 'image/png'));
        let bin = '';
        const chunk = 0x8000;
        for (let j = 0; j < raw.length; j += chunk) {
          bin += String.fromCharCode.apply(null, raw.subarray(j, j + chunk));
        }
        ridToDataUrl[id] = `data:${mime};base64,${btoa(bin)}`;
      });

      const docDom = new DOMParser().parseFromString(docXml, 'application/xml');
      const paras = Array.from(docDom.getElementsByTagNameNS('*', 'p'));
      let curPart = 1;
      let curQNum = 0;
      const byPartNum = {};
      const ordered = [];
      paras.forEach(p => {
        const txt = Array.from(p.getElementsByTagNameNS('*', 't')).map(t => t.textContent || '').join('').trim();
        if (/^(?:PHẦN|Phần)\s*(?:II|2)\b/i.test(txt)) curPart = 2;
        else if (/^(?:PHẦN|Phần)\s*(?:III|3)\b/i.test(txt)) curPart = 3;
        else if (/^(?:PHẦN|Phần)\s*(?:I|1)\b/i.test(txt)) curPart = 1;
        const mQ = txt.match(/^Câu\s*(\d+)/i);
        if (mQ) curQNum = Number(mQ[1]);
        const blips = [
          ...Array.from(p.getElementsByTagNameNS('*', 'blip')),
          ...Array.from(p.getElementsByTagNameNS('*', 'imagedata'))
        ];
        blips.forEach(b => {
          if (b.closest && b.closest('Fallback')) return;
          const rid = b.getAttribute('r:embed') || b.getAttribute('embed') || b.getAttribute('r:id') || b.getAttribute('id') || '';
          const dataUrl = ridToDataUrl[rid];
          if (dataUrl) {
            ordered.push({ part: curPart, qNum: curQNum, dataUrl });
            if (curQNum > 0) {
              const k = `${curPart}_${curQNum}`;
              if (!byPartNum[k]) byPartNum[k] = [];
              if (!byPartNum[k].includes(dataUrl)) byPartNum[k].push(dataUrl);
            }
          }
        });
      });
      return { byPartNum, ordered };
    } catch {
      return { byPartNum: {}, ordered: [] };
    }
  }

  function isRedHex(hex) {
    const clean = String(hex || '').replace('#', '').trim();
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return false;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return r >= 150 && g <= 105 && b <= 105;
  }

  function parseDocxXmlToMarkedText(xmlText) {
    const dom = new DOMParser().parseFromString(xmlText, 'application/xml');
    const bodyEl = dom.getElementsByTagNameNS('*', 'body')[0];
    const topNodes = bodyEl ? Array.from(bodyEl.children) : Array.from(dom.getElementsByTagNameNS('*', 'p'));
    const lines = [];

    const pushParagraph = p => {
      const runs = Array.from(p.getElementsByTagNameNS('*', 'r'));
      let lineText = '';
      let hasRed = false;
      let hasUnderline = false;
      let markedSegments = [];

      runs.forEach(r => {
        const rPr = r.getElementsByTagNameNS('*', 'rPr')[0];
        let runRed = false;
        let runU = false;
        let runHi = false;
        if (rPr) {
          const col = rPr.getElementsByTagNameNS('*', 'color')[0];
          const colVal = col ? (col.getAttribute('w:val') || col.getAttribute('val') || '') : '';
          if (isRedHex(colVal)) runRed = true;

          const uEl = rPr.getElementsByTagNameNS('*', 'u')[0];
          const uVal = uEl ? (uEl.getAttribute('w:val') || uEl.getAttribute('val') || 'single') : '';
          if (uEl && uVal !== 'none') runU = true;

          const hiEl = rPr.getElementsByTagNameNS('*', 'highlight')[0];
          const hiVal = hiEl ? (hiEl.getAttribute('w:val') || hiEl.getAttribute('val') || '') : '';
          if (hiEl && hiVal && hiVal !== 'none') runHi = true;
        }

        const texts = Array.from(r.getElementsByTagNameNS('*', 't')).map(t => t.textContent || '');
        const tabs = r.getElementsByTagNameNS('*', 'tab').length;
        let chunk = texts.join('');
        if (tabs > 0) chunk = '  ' + chunk;

        if (chunk.trim() && (runRed || runU || runHi)) {
          hasRed = hasRed || runRed;
          hasUnderline = hasUnderline || runU;
          markedSegments.push(chunk.trim());
        }
        lineText += chunk;
      });

      const trimmed = lineText.replace(/\s+/g, ' ').trim();
      if (trimmed) {
        lines.push({
          text: trimmed,
          markedSegments,
          isMarked: hasRed || hasUnderline
        });
      }
    };

    topNodes.forEach(node => {
      const ln = node.localName || node.nodeName.split(':').pop();
      if (ln === 'tbl') {
        const rows = Array.from(node.getElementsByTagNameNS('*', 'tr'));
        rows.forEach(tr => {
          const cells = Array.from(tr.getElementsByTagNameNS('*', 'tc')).map(tc =>
            Array.from(tc.getElementsByTagNameNS('*', 't')).map(t => t.textContent || '').join('').replace(/\s+/g, ' ').trim()
          );
          if (cells.some(Boolean)) {
            lines.push({ text: `| ${cells.join(' | ')} |`, markedSegments: [], isMarked: false });
          }
        });
      } else if (ln === 'p') {
        pushParagraph(node);
      } else {
        Array.from(node.getElementsByTagNameNS('*', 'p')).forEach(pushParagraph);
      }
    });

    // Chèn marker [ĐÁP_ÁN_ĐÁNH_DẤU: ...] nếu trong dòng chỉ có 1 hoặc vài đoạn tô đỏ/gạch chân (VD: chữ cái A. hoặc B.)
    const plainLines = lines.map(l => {
      if (!l.markedSegments.length) return l.text;
      const mTfLower = l.text.match(/^([a-d])[\.\)]\s+/);
      if (mTfLower && l.isMarked) {
        return `${l.text} [[MARKED:Đ]]`;
      }
      // Kiểm tra nếu đánh dấu ở một lựa chọn A./B./C./D.
      const hitLetters = [];
      l.markedSegments.forEach(seg => {
        const m = seg.match(/^([A-Da-d])(?:[\.\)]|$)/);
        if (m) hitLetters.push(m[1]);
      });
      if (hitLetters.length === 1) {
        if (/^[a-d]$/.test(hitLetters[0])) return `${l.text} [[MARKED:Đ]]`;
        return `${l.text} [[MARKED:${hitLetters[0].toUpperCase()}]]`;
      }
      // Nếu đánh dấu nguyên dòng phương án
      const mLine = l.text.match(/^([A-D])[\.\)]\s+/);
      if (mLine && l.isMarked) {
        return `${l.text} [[MARKED:${mLine[1]}]]`;
      }
      return l.text;
    });

    return plainLines.join('\n');
  }

  function extractRichHtmlToMarkedText(htmlStr) {
    const cleanedHtml = String(htmlStr || '').replace(/<!--[\s\S]*?-->/g, '');
    const div = document.createElement('div');
    div.innerHTML = cleanedHtml;
    div.querySelectorAll('style,script,head,meta,link,title,xml').forEach(el => el.remove());
    div.querySelectorAll('table').forEach(tbl => {
      const mdLines = Array.from(tbl.querySelectorAll('tr')).map(tr => {
        const cells = Array.from(tr.querySelectorAll('th,td')).map(td => td.textContent.replace(/\s+/g, ' ').trim());
        return cells.some(Boolean) ? `| ${cells.join(' | ')} |` : '';
      }).filter(Boolean);
      const p = document.createElement('p');
      p.textContent = mdLines.join('\n');
      tbl.replaceWith(p);
    });

    function isNodeMarked(el) {
      if (!el || el.nodeType !== 1) return false;
      const tag = el.tagName.toUpperCase();
      if (tag === 'U' || tag === 'MARK') return true;
      const style = (el.getAttribute('style') || '').toLowerCase();
      if (/text-decoration[^;]*underline/.test(style)) return true;
      if (/background(-color)?\s*:\s*(yellow|#ff|#fe|#fd|#dcf|#bbf)/.test(style)) return true;
      const colorAttr = el.getAttribute('color') || '';
      if (isRedHex(colorAttr) || /^red$/i.test(colorAttr.trim())) return true;
      const colorMatch = style.match(/color\s*:\s*([^;]+)/);
      if (colorMatch) {
        const c = colorMatch[1].trim();
        if (c === 'red' || isRedHex(c)) return true;
        const rgb = c.match(/rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/);
        if (rgb && Number(rgb[1]) >= 150 && Number(rgb[2]) <= 105 && Number(rgb[3]) <= 105) return true;
      }
      return false;
    }

    const blockTags = new Set(['P', 'DIV', 'LI', 'TR', 'H1', 'H2', 'H3', 'H4', 'BR']);
    const outLines = [];
    let curLine = '';
    let curMarked = [];

    function walk(node, inheritedMark) {
      if (node.nodeType === 3) {
        const txt = node.nodeValue || '';
        if (inheritedMark && txt.trim()) curMarked.push(txt.trim());
        curLine += txt;
        return;
      }
      if (node.nodeType !== 1) return;
      const tag = node.tagName.toUpperCase();
      if (tag === 'BR') {
        flushLine();
        return;
      }
      const mark = inheritedMark || isNodeMarked(node);
      Array.from(node.childNodes).forEach(ch => walk(ch, mark));
      if (blockTags.has(tag)) flushLine();
    }

    function flushLine() {
      const clean = curLine.replace(/\u00a0/g, ' ').replace(/[ \t]+/g, ' ').trim();
      if (clean) {
        let suffix = '';
        const mTf = clean.match(/^([a-d])[\.\)]\s+/);
        if (mTf && curMarked.length > 0) {
          suffix = ' [[MARKED:Đ]]';
        } else {
          const hits = [];
          curMarked.forEach(seg => {
            const m = seg.match(/^([A-D])(?:[\.\)]|$)/);
            if (m) hits.push(m[1]);
          });
          if (hits.length === 1) {
            suffix = ` [[MARKED:${hits[0]}]]`;
          } else {
            const mMcq = clean.match(/^([A-D])[\.\)]\s+/);
            if (mMcq && curMarked.length > 0) suffix = ` [[MARKED:${mMcq[1]}]]`;
          }
        }
        outLines.push(clean + suffix);
      }
      curLine = '';
      curMarked = [];
    }

    walk(div, false);
    flushLine();
    return outLines.join('\n');
  }

  /* ================= PDF TEXT EXTRACTOR (CDN PDF.JS) ================= */
  let pdfJsPromise = null;
  function loadPdfJs() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if (pdfJsPromise) return pdfJsPromise;
    pdfJsPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
      s.onload = () => {
        if (window.pdfjsLib) {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
          resolve(window.pdfjsLib);
        } else {
          reject(new Error('Không khởi tạo được pdf.js'));
        }
      };
      s.onerror = () => reject(new Error('Không tải được thư viện đọc PDF (cần Internet hoặc dùng Gemini AI).'));
      document.head.appendChild(s);
    }).catch(err => {
      pdfJsPromise = null;
      throw err;
    });
    return pdfJsPromise;
  }

  async function extractPdfText(arrayBuffer) {
    const pdfjs = await loadPdfJs();
    const doc = await pdfjs.getDocument({ data: arrayBuffer }).promise;
    const pagesText = [];
    for (let p = 1; p <= doc.numPages; p++) {
      const page = await doc.getPage(p);
      const content = await page.getTextContent();
      let lastY = null;
      let line = '';
      const pageLines = [];
      content.items.forEach(item => {
        const y = item.transform ? Math.round(item.transform[5]) : null;
        if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
          if (line.trim()) pageLines.push(line.trim());
          line = item.str || '';
        } else {
          line += (line && item.str ? ' ' : '') + (item.str || '');
        }
        lastY = y;
      });
      if (line.trim()) pageLines.push(line.trim());
      pagesText.push(pageLines.join('\n'));
    }
    return pagesText.join('\n');
  }

  /* ================= LOCAL SMART REGEX PARSER ================= */
  function parseTrailingAnswerKey(text) {
    // Tìm bảng đáp án ở cuối tài liệu (VD: "1.A 2.C 3.D" hoặc "Câu 1: A" hoặc "1B 2D")
    const map = {};
    const keySectionMatch = text.match(/(?:BẢNG\s+ĐÁP\s+ÁN|ĐÁP\s+ÁN\s+THAM\s+KHẢO|ĐÁP\s+ÁN\s+CHI\s+TIẾT|HƯỚNG\s+DẪN\s+CHẤM)[\s\S]*$/i);
    if (!keySectionMatch) return { map, bodyText: text };

    const keySection = keySectionMatch[0];
    const bodyText = text.slice(0, keySectionMatch.index).trim();

    // Dạng 1A, 1.A, 1: A, Câu 1: A
    const rxMcq = /(?:Câu\s*)?(\d{1,3})\s*[\.\:\-\s]\s*([A-D])(?=\s|$|[,;|])/g;
    let m;
    while ((m = rxMcq.exec(keySection)) !== null) {
      map[Number(m[1])] = { type: 'mcq', answer: m[2].charCodeAt(0) - 65 };
    }

    // Dạng số: Câu 1: 0,25 hoặc 1: 2400
    const rxNum = /(?:Câu\s*)?(\d{1,3})\s*[\.\:\-]\s*(-?\d+(?:[\.,]\d+)?)/g;
    while ((m = rxNum.exec(keySection)) !== null) {
      const qNum = Number(m[1]);
      if (!map[qNum]) {
        map[qNum] = { type: 'short', answer: Number(m[2].replace(',', '.')) };
      }
    }

    return { map, bodyText };
  }

  function guessChapterFromText(txt, grade = 12) {
    const s = String(txt || '').toLowerCase();
    const g = Number(grade) || 12;
    if (g === 10) {
      if (/atp|enzyme|hô hấp tế bào|đường phân|krebs|quang hợp|calvin|thylakoid|stroma|lên men/.test(s)) return 3;
      if (/nhân sơ|nhân thực|ti thể|lục lạp|ribosome|golgi|màng sinh chất|phospholipid|khảm lỏng|thẩm thấu|co nguyên sinh|vận chuyển chủ động|truyền tin tế bào/.test(s)) return 2;
      return 1;
    }
    if (g === 11) {
      if (/cảm ứng|hướng động|hướng sáng|ứng động|auxin|neuron|thần kinh|myelin|ranvier|điện thế nghỉ|điện thế hoạt động|synapse|phản xạ|tập tính/.test(s)) return 2;
      return 1;
    }
    if (/adn|dna|rna|mrna|trna|codon|anticodon|phiên mã|dịch mã|tái bản|operon|đột biến điểm|nucleotide|polypeptide/.test(s)) return 1;
    if (/quần thể|hardy|weinberg|tự thụ phấn|ngẫu phối|phả hệ|bạch tạng|máu khó đông|mù màu|leber/.test(s)) return 3;
    if (/nst|nhiễm sắc thể|mendel|hoán vị|liên kết gene|morgan|lệch bội|đa bội|đảo đoạn|mất đoạn|mức phản ứng|thường biến/.test(s)) return 2;
    return 1;
  }

  function parseLocalTextToQuestions(rawInput, grade = 12) {
    const g = Number(grade) || 12;
    const cleaned = String(rawInput || '')
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .replace(/^\s*(?:PHẦN|Phần)\s+(?:I|II|III|IV|\d+)[^\n]*$/gm, '');
    const { map: trailingKeyMap, bodyText } = parseTrailingAnswerKey(cleaned);

    // Tách theo "Câu X." hoặc "Câu X:" hoặc "Bài X:"
    const chunks = bodyText.split(/(?=(?:^|\n)\s*(?:Câu|Bài)\s+\d{1,3}\s*[\.\:\-])/gi).map(c => c.trim()).filter(Boolean);
    const questions = [];

    chunks.forEach((chunk, idx) => {
      const headerMatch = chunk.match(/^(?:Câu|Bài)\s+(\d{1,3})\s*[\.\:\-]\s*([\s\S]*)$/i);
      if (!headerMatch) return;
      const qNum = Number(headerMatch[1]);
      let rest = headerMatch[2].trim();

      // Trích marker tô đỏ/gạch chân [[MARKED:A]] (giữ lại set cho trường hợp Đúng/Sai dùng A/B/C/D)
      let markedLetter = null;
      const markedUpperSet = new Set();
      const isTfStemHint = /(?:đúng\s*(?:hay|hoặc)\s*sai|mỗi\s*nhận\s*định|các\s*nhận\s*định\s*sau)/i.test(rest);
      rest = rest.replace(/\[\[MARKED:([A-D])\]\]/g, (_, lt) => {
        const up = lt.toUpperCase();
        markedLetter = up;
        markedUpperSet.add(up);
        return isTfStemHint ? '[[MARKED:Đ]]' : '';
      }).trim();

      // Trích "Lời giải:" / "Giải thích:" / "Đáp án:" nội tuyến nếu có
      let inlineExplain = '';
      let inlineAnswerRaw = '';
      const expMatch = rest.match(/\n\s*(?:Lời giải|Giải thích|HD|Hướng dẫn)\s*[:\.]\s*([\s\S]*)$/i);
      if (expMatch) {
        inlineExplain = expMatch[1].trim();
        rest = rest.slice(0, expMatch.index).trim();
      }
      const ansMatch = rest.match(/\n\s*(?:Đáp án|ĐA|Key)\s*[:\.]\s*([^\n]+)$/i);
      if (ansMatch) {
        inlineAnswerRaw = ansMatch[1].trim();
        rest = rest.slice(0, ansMatch.index).trim();
      }

      // Kiểm tra dạng 1: MCQ (có A. ... B. ... C. ... D. ... và không phải câu Đúng/Sai)
      const mcqSplit = !isTfStemHint ? rest.split(/(?:^|\s|\n)([A-D])[\.\)]\s+/) : [];
      if (mcqSplit.length >= 9) {
        const stem = mcqSplit[0].trim();
        const opts = [];
        for (let i = 1; i < mcqSplit.length - 1; i += 2) {
          const letter = mcqSplit[i];
          const val = (mcqSplit[i + 1] || '').trim();
          if (['A', 'B', 'C', 'D'].includes(letter) && opts.length < 4) {
            opts.push(val);
          }
        }
        if (opts.length === 4) {
          let answerIdx = null;
          if (markedLetter) answerIdx = markedLetter.charCodeAt(0) - 65;
          else if (/^[A-D]$/i.test(inlineAnswerRaw)) answerIdx = inlineAnswerRaw.toUpperCase().charCodeAt(0) - 65;
          else if (trailingKeyMap[qNum] && trailingKeyMap[qNum].type === 'mcq') answerIdx = trailingKeyMap[qNum].answer;

          questions.push({
            id: `doc_q_${qNum}_${idx}`,
            qNum,
            type: 'mcq',
            chapter: guessChapterFromText(stem + ' ' + opts.join(' '), g),
            question: stem,
            options: opts,
            answer: answerIdx,
            explanation: inlineExplain,
            needsAiSolve: answerIdx === null,
            needsAiExplain: !inlineExplain
          });
          return;
        }
      }

      // Kiểm tra dạng 2: Trắc nghiệm Đúng/Sai (a) ... b) ... c) ... d) ... hoặc A. B. C. D. khi hỏi Đúng/Sai)
      const tfSplit = rest.split(isTfStemHint ? /(?:^|\n)\s*([a-dA-D])[\)\.]\s+/ : /(?:^|\n)\s*([a-d])[\)\.]\s+/);
      if (tfSplit.length >= 9) {
        const stem = tfSplit[0].trim();
        const stmts = [];
        // Hỗ trợ nhận dạng Đ/S inline dạng "(Đ)" hoặc "(S)" hoặc từ inlineAnswerRaw "Đ-S-Đ-Đ"
        const tfInlineArr = inlineAnswerRaw
          ? inlineAnswerRaw.split(/[\s,\-\/|]+/).map(x => {
              const up = x.trim().toUpperCase();
              if (up === 'Đ' || up === 'D' || up === 'TRUE' || up === 'T') return true;
              if (up === 'S' || up === 'FALSE' || up === 'F') return false;
              return null;
            }).filter(x => x !== null)
          : [];

        for (let i = 1; i < tfSplit.length - 1; i += 2) {
          const letter = tfSplit[i].toLowerCase();
          let text = (tfSplit[i + 1] || '').trim();
          let stAns = null;
          const tagM = text.match(/(?:\((Đ|S|Đúng|Sai)\)|\[\[MARKED:(Đ|S|Đúng|Sai|TRUE|FALSE)\]\])\s*$/i);
          if (tagM) {
            const flag = String(tagM[1] || tagM[2] || '').trim();
            stAns = /^đ|^true/i.test(flag);
            text = text.slice(0, tagM.index).trim();
          } else if (tfInlineArr[stmts.length] !== undefined) {
            stAns = tfInlineArr[stmts.length];
          }
          if (['a', 'b', 'c', 'd'].includes(letter) && stmts.length < 4) {
            stmts.push({ text: `${letter}) ${text}`, answer: stAns, explain: '' });
          }
        }
        if (stmts.length >= 2) {
          if (stmts.some(s => s.answer === true)) {
            stmts.forEach(s => { if (s.answer === null) s.answer = false; });
          }
          const missingAns = stmts.some(s => s.answer === null);
          questions.push({
            id: `doc_q_${qNum}_${idx}`,
            qNum,
            type: 'tf',
            chapter: guessChapterFromText(stem + ' ' + stmts.map(s => s.text).join(' '), g),
            question: stem,
            statements: stmts,
            explanation: inlineExplain,
            needsAiSolve: missingAns,
            needsAiExplain: true
          });
          return;
        }
      }

      // Kiểm tra dạng 3: Trả lời ngắn (đáp án là con số)
      let numAns = null;
      const numInline = inlineAnswerRaw.match(/-?\d+(?:[\.,]\d+)?/);
      if (numInline) numAns = Number(numInline[0].replace(',', '.'));
      else if (trailingKeyMap[qNum] && trailingKeyMap[qNum].type === 'short') numAns = trailingKeyMap[qNum].answer;

      questions.push({
        id: `doc_q_${qNum}_${idx}`,
        qNum,
        type: 'short',
        chapter: guessChapterFromText(rest, g),
        question: rest,
        answer: numAns,
        tolerance: 0.01,
        explanation: inlineExplain,
        needsAiSolve: numAns === null || Number.isNaN(numAns),
        needsAiExplain: !inlineExplain
      });
    });

    return questions;
  }

  /* ================= GEMINI AI INTEGRATION ================= */
  let tempLeaseState = { key: '', expiresAtMs: 0 };

  function setTemporaryAdminLease({ key = '', expiresAtMs = 0 } = {}) {
    tempLeaseState = {
      key: String(key || '').trim(),
      expiresAtMs: Number(expiresAtMs) || 0
    };
  }

  function clearTemporaryAdminLease() {
    tempLeaseState = { key: '', expiresAtMs: 0 };
  }

  function getTempLeaseInfo() {
    const now = Date.now();
    if (tempLeaseState.key && tempLeaseState.expiresAtMs > now) {
      return { active: true, remainingMs: tempLeaseState.expiresAtMs - now, expiresAtMs: tempLeaseState.expiresAtMs };
    }
    if (tempLeaseState.key) clearTemporaryAdminLease();
    return { active: false, remainingMs: 0, expiresAtMs: 0 };
  }

  function getEffectiveApiKey(preferredKey = '') {
    const lease = getTempLeaseInfo();
    if (lease.active) return tempLeaseState.key;
    const pref = String(preferredKey || '').trim();
    return pref || getSavedApiKey();
  }

  function detectGradeFromTextOrFilename(text = '', filename = '') {
    const sample = `${String(filename || '')}\n${String(text || '').slice(0, 600)}`.toLowerCase();
    if (/(?:môn\s*sinh(?:\s*học)?|sinh\s*học|sinh|khối|lớp|hk1|cuối\s*k[ìi])\s*10\b|\bsinh10\b/i.test(sample)) return 10;
    if (/(?:môn\s*sinh(?:\s*học)?|sinh\s*học|sinh|khối|lớp|hk1|cuối\s*k[ìi])\s*11\b|\bsinh11\b/i.test(sample)) return 11;
    if (/(?:môn\s*sinh(?:\s*học)?|sinh\s*học|sinh|khối|lớp|hk1|cuối\s*k[ìi])\s*12\b|\bsinh12\b/i.test(sample)) return 12;
    return 0;
  }

  async function discoverAvailableFlashModels(apiKey) {
    try {
      const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`);
      if (!resp.ok) return [];
      const data = await resp.json();
      const models = (data && Array.isArray(data.models) ? data.models : [])
        .filter(m => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
        .map(m => String(m.name || '').replace(/^models\//, ''))
        .filter(m => /gemini/i.test(m) && !/embedding|imagen|veo|tts/i.test(m));
      const scoreModel = (m) => {
        if (/gemini-3\.5-flash-lite/i.test(m)) return 1;
        if (/gemini-3\.5-flash/i.test(m)) return 2;
        if (/gemini-3.*flash/i.test(m)) return 3;
        if (/gemini-2\.5-flash-lite/i.test(m)) return 4;
        if (/gemini-2\.5-flash/i.test(m)) return 5;
        if (/flash-lite/i.test(m)) return 6;
        if (/flash/i.test(m)) return 7;
        return 10;
      };
      return models.sort((a, b) => scoreModel(a) - scoreModel(b));
    } catch (e) {
      return [];
    }
  }

  async function requestGeminiModel(cleanKey, modelName, parts) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelName)}:generateContent?key=${encodeURIComponent(cleanKey)}`;
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json'
        }
      })
    });
    const data = await resp.json().catch(() => ({}));
    return { ok: resp.ok, status: resp.status, data };
  }

  async function callGeminiJson({ apiKey, model, parts }) {
    const cleanKey = getEffectiveApiKey(apiKey);
    if (!cleanKey) {
      const e = new Error('Vui lòng nhập Gemini API Key của thầy/cô (hoặc đề nghị Admin cấp Key hỗ trợ tạm 20 phút) để sử dụng trợ lý AI.');
      e.isQuotaOrOverload = true;
      throw e;
    }
    let useModel = String(model || getSavedModel() || DEFAULT_MODEL).trim();
    if (DEPRECATED_MODELS.has(useModel)) useModel = DEFAULT_MODEL;

    const isTransientOverload = (st, msg) => st === 503 || st === 429 || /high demand|overloaded|try again later|quota|RESOURCE_EXHAUSTED|rate limit/i.test(msg || '');
    const isModelUnavailable = (st, msg) => st === 404 || /no longer available|not found|not supported|deprecated/i.test(msg || '');
    const isQuotaExceeded = (st, msg) => st === 429 || /quota|RESOURCE_EXHAUSTED|exceeded/i.test(msg || '');

    let res = await requestGeminiModel(cleanKey, useModel, parts);
    let errMsg = (res.data && res.data.error && res.data.error.message) || '';

    // 1. Nếu quá tải tạm thời (503/429/high demand) -> Chờ 1.5s và thử lại 1 lần
    if (!res.ok && isTransientOverload(res.status, errMsg)) {
      await new Promise(r => setTimeout(r, 1500));
      res = await requestGeminiModel(cleanKey, useModel, parts);
      errMsg = (res.data && res.data.error && res.data.error.message) || '';
    }

    // 2. Nếu vẫn lỗi model hoặc quá tải -> Thử tự động các model dự phòng khả dụng trên Key này
    if (!res.ok && (isModelUnavailable(res.status, errMsg) || isTransientOverload(res.status, errMsg))) {
      const discoveredList = await discoverAvailableFlashModels(cleanKey);
      const fallbacks = [...new Set([
        ...discoveredList,
        'gemini-2.5-flash-lite',
        'gemini-2.5-flash',
        'gemini-3-flash-preview'
      ])].filter(m => m && m !== useModel && !DEPRECATED_MODELS.has(m));

      for (const fbModel of fallbacks.slice(0, 3)) {
        const tryRes = await requestGeminiModel(cleanKey, fbModel, parts);
        if (tryRes.ok) {
          res = tryRes;
          if (isModelUnavailable(res.status, errMsg)) saveModel(fbModel);
          break;
        }
        res = tryRes;
        errMsg = (res.data && res.data.error && res.data.error.message) || '';
      }
    }

    if (!res.ok) {
      const msg = errMsg || `Lỗi Gemini API (${res.status})`;
      const quotaOrOverload = isTransientOverload(res.status, msg) || isQuotaExceeded(res.status, msg);
      const friendly = quotaOrOverload
        ? `Máy chủ Gemini AI đang quá tải hoặc API Key của thầy/cô đã hết hạn mức miễn phí trong ngày (${msg}). Thầy/cô có thể bấm "⚡ Tách nhanh tại chỗ (Không cần Key)" hoặc bấm nút "🆘 Đề nghị Admin cấp Key hỗ trợ tạm (20 phút)" bên dưới.`
        : msg;
      const err = new Error(friendly);
      err.isQuotaOrOverload = quotaOrOverload;
      throw err;
    }

    const data = res.data;
    const textOut = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts
      ? data.candidates[0].content.parts.map(p => p.text || '').join('')
      : '';
    if (!textOut) throw new Error('AI không trả về nội dung JSON hợp lệ.');
    try {
      return JSON.parse(textOut);
    } catch (e) {
      const match = textOut.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
      if (match) return JSON.parse(match[0]);
      throw new Error('Không phân tích được phản hồi JSON từ Gemini AI.');
    }
  }

  function buildAiPromptForGrade(grade = 12) {
    const g = Number(grade) || 12;
    const chNote = g === 10
      ? '1: Thành phần hóa học tế bào, 2: Cấu trúc tế bào & Màng sinh chất, 3: Năng lượng, Enzyme, Hô hấp & Quang hợp tế bào'
      : (g === 11
        ? '1: Trao đổi chất & Chuyển hóa năng lượng ở Thực vật và Động vật, 2: Cảm ứng ở Thực vật và Động vật'
        : '1: Di truyền phân tử, 2: NST & Quy luật di truyền, 3: Quần thể & Phả hệ');
    return `Bạn là chuyên gia giáo viên Sinh học ${g} (SGK Kết nối tri thức với cuộc sống).
Hãy phân tích nội dung tài liệu ôn tập Cuối kỳ I lớp ${g} và trả về JSON với cấu trúc chính xác sau:
{
  "title": "Tên đề cương / bộ đề ngắn gọn",
  "questions": [
    // Dạng 1: Trắc nghiệm nhiều lựa chọn
    {
      "type": "mcq",
      "chapter": 1, // ${chNote}
      "question": "Nội dung câu hỏi...",
      "options": ["Phương án A", "Phương án B", "Phương án C", "Phương án D"],
      "answer": 0, // Chỉ số 0..3 (A=0, B=1, C=2, D=3). BẮT BUỘC tự giải chính xác nếu tài liệu chưa có đáp án!
      "explanation": "Giải thích ngắn gọn, dễ hiểu cho học sinh"
    },
    // Dạng 2: Trắc nghiệm Đúng - Sai (mỗi câu 4 ý a, b, c, d)
    {
      "type": "tf",
      "chapter": 1,
      "question": "Nội dung dẫn câu hỏi...",
      "statements": [
        { "text": "a) Nội dung ý a", "answer": true, "explain": "Giải thích ý a" },
        { "text": "b) ...", "answer": false, "explain": "..." },
        { "text": "c) ...", "answer": true, "explain": "..." },
        { "text": "d) ...", "answer": false, "explain": "..." }
      ]
    },
    // Dạng 3: Trắc nghiệm trả lời ngắn (đáp án LÀ MỘT CON SỐ)
    {
      "type": "short",
      "chapter": 1,
      "question": "Nội dung câu hỏi tính toán...",
      "answer": 0.48, // Số thực hoặc số nguyên (chỉ ghi số)
      "tolerance": 0.01,
      "explanation": "Công thức & cách tính từng bước"
    }
  ]
}
Lưu ý:
- Nếu văn bản có đánh dấu [[MARKED:A]] (hoặc B, C, D) thì đó là đáp án tô đỏ/gạch chân sẵn trong đề cương của giáo viên — hãy ưu tiên kiểm tra và dùng đáp án đó.
- QUAN TRỌNG VỀ BẢNG SỐ LIỆU: Nếu câu hỏi có bảng số liệu (kể cả bảng bị ngắt qua 2 trang), TUYỆT ĐỐI KHÔNG tóm tắt thành văn xuôi! Hãy giữ nguyên toàn bộ các hàng/cột của bảng dưới dạng Markdown table (| Cột 1 | Cột 2 | ... |) ngay trong trường "question".
- Với câu nào chưa có đáp án hoặc lời giải, hãy tự giải chính xác theo kiến thức Sinh học ${g} KNTT và điền đủ đáp án + giải thích.`;
  }

  async function parseAndSolveWithGemini({ apiKey, model, text, fileBase64, mimeType, grade = 12 }) {
    const g = Number(grade) || 12;
    const parts = [{ text: buildAiPromptForGrade(g) }];
    if (fileBase64 && mimeType) {
      parts.push({ inline_data: { mime_type: mimeType, data: fileBase64 } });
      parts.push({ text: `Hãy đọc toàn bộ câu hỏi Sinh học ${g} trong file đính kèm trên và chuyển thành JSON chuẩn theo hướng dẫn.` });
    }
    if (text && text.trim()) {
      parts.push({ text: `Nội dung tài liệu đề cương Sinh học ${g}:\n\n${text.slice(0, 45000)}` });
    }
    const res = await callGeminiJson({ apiKey, model, parts });
    const list = Array.isArray(res) ? res : (Array.isArray(res.questions) ? res.questions : []);
    const normalized = normalizeParsedQuestions(list, g);
    // Hậu kiểm: mỗi bảng Markdown (| ... |) trong text gốc chỉ gắn vào DUY NHẤT 1 câu hỏi khớp nhất (ngăn tuyệt đối gắn lặp)
    if (text && /\|.+\|/.test(text)) {
      const stopWords = new Set(['cua', 'của', 'các', 'một', 'trong', 'khi', 'được', 'những', 'này', 'sau', 'đây', 'cho', 'với', 'theo', 'nào', 'hãy', 'biết', 'trên', 'dưới', 'tính', 'trạng', 'loài', 'tế', 'bào', 'nhiễm', 'sắc', 'thể', 'gene', 'nhận', 'định', 'đúng', 'sai', 'thu', 'kết', 'quả', 'quan', 'sát', 'bằng', 'làm', 'như', 'hình', 'bảng', 'số', 'liệu', 'về']);
      const tok = s => String(s || '').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(w => w.length >= 2 && !stopWords.has(w));
      const blocks = text.split(/(?=(?:^|\n)\s*Câu\s+\d+\s*[\.\:])/i);
      const tableBlocks = blocks.map(b => {
        const tblLines = b.split('\n').filter(l => l.trim().startsWith('|') && l.trim().endsWith('|'));
        if (tblLines.length < 2) return null;
        const rawHead = b.split('\n').filter(l => !l.trim().startsWith('|')).slice(0, 4).join(' ').replace(/^Câu\s+\d+\s*[\.\:]\s*/i, '').trim();
        const stemPrefix = rawHead.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 32);
        const tokens = tok(rawHead);
        return { stemPrefix, tokens, tableMd: tblLines.join('\n') };
      }).filter(Boolean);

      const usedQ = new Set();
      tableBlocks.forEach(tb => {
        let bestIdx = -1;
        let bestScore = 0;
        normalized.forEach((q, qi) => {
          if (usedQ.has(qi) || /\|.+\|/.test(q.question || '')) return;
          const qNorm = String(q.question || '').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
          if (tb.stemPrefix.length >= 20 && qNorm.includes(tb.stemPrefix)) {
            if (1.0 > bestScore) {
              bestScore = 1.0;
              bestIdx = qi;
            }
            return;
          }
          const qToks = new Set(tok(q.question));
          if (!tb.tokens.length || !qToks.size) return;
          const hits = tb.tokens.filter(w => qToks.has(w)).length;
          const score = hits / Math.max(tb.tokens.length, 1);
          if (score >= 0.6 && hits >= 3 && score > bestScore) {
            bestScore = score;
            bestIdx = qi;
          }
        });
        if (bestIdx >= 0) {
          usedQ.add(bestIdx);
          normalized[bestIdx].question = `${String(normalized[bestIdx].question || '').trim()}\n${tb.tableMd}`;
        }
      });
    }
    return {
      title: (res && res.title) || `Bộ đề cương Ôn tập HK1 — Sinh học ${g} (AI phân tích)`,
      questions: normalized
    };
  }

  async function solveMissingWithGemini({ apiKey, model, questions, grade = 12 }) {
    const g = Number(grade) || 12;
    const needSolve = questions.filter(q => q.needsAiSolve || q.needsAiExplain);
    if (!needSolve.length) return questions;

    const prompt = `Bạn là giáo viên Sinh học ${g} (KNTT). Dưới đây là danh sách các câu hỏi bị thiếu đáp án hoặc thiếu giải thích. Hãy giải chính xác từng câu và trả về JSON dạng { "solved": [ { "id": "...", "chapter": ${g === 11 ? '1|2' : '1|2|3'}, "answer": ..., "statements": [...], "explanation": "..." } ] }.
Danh sách câu hỏi:\n${JSON.stringify(needSolve.map(q => ({
      id: q.id,
      type: q.type,
      question: q.question,
      options: q.options,
      statements: q.statements,
      currentAnswer: q.answer
    })))}`;

    const res = await callGeminiJson({ apiKey, model, parts: [{ text: prompt }] });
    const solvedArr = Array.isArray(res.solved) ? res.solved : [];
    const byId = new Map(solvedArr.map(s => [s.id, s]));

    return questions.map(q => {
      const s = byId.get(q.id);
      if (!s) return q;
      const updated = { ...q };
      if (s.chapter) updated.chapter = Number(s.chapter) || q.chapter;
      if (q.type === 'mcq' && typeof s.answer === 'number') {
        updated.answer = s.answer;
        updated.needsAiSolve = false;
      } else if (q.type === 'short' && typeof s.answer === 'number') {
        updated.answer = s.answer;
        updated.needsAiSolve = false;
      } else if (q.type === 'tf' && Array.isArray(s.statements)) {
        updated.statements = q.statements.map((st, idx) => ({
          text: (q.statements[idx] && q.statements[idx].text) || st.text,
          answer: typeof st.answer === 'boolean' ? st.answer : Boolean(st.answer),
          explain: st.explain || ''
        }));
        updated.needsAiSolve = false;
      }
      if (s.explanation) {
        updated.explanation = s.explanation;
        updated.needsAiExplain = false;
      }
      return updated;
    });
  }

  function normalizeParsedQuestions(list, grade = 12) {
    const g = Number(grade) || 12;
    const allowedChapters = g === 11 ? [1, 2] : [1, 2, 3];
    return (list || []).map((q, idx) => {
      const type = q.type === 'tf' ? 'tf' : (q.type === 'short' ? 'short' : 'mcq');
      const chapter = allowedChapters.includes(Number(q.chapter)) ? Number(q.chapter) : guessChapterFromText(q.question, g);
      if (type === 'mcq') {
        const opts = Array.isArray(q.options) ? q.options.slice(0, 4).map(String) : ['A', 'B', 'C', 'D'];
        while (opts.length < 4) opts.push('—');
        const ans = typeof q.answer === 'number' && q.answer >= 0 && q.answer < 4 ? q.answer : 0;
        return {
          id: q.id || `ai_mcq_${idx + 1}`,
          type: 'mcq',
          chapter,
          question: String(q.question || ''),
          options: opts,
          answer: ans,
          explanation: String(q.explanation || ''),
          needsAiSolve: typeof q.answer !== 'number',
          needsAiExplain: !q.explanation
        };
      }
      if (type === 'tf') {
        const stmts = Array.isArray(q.statements) ? q.statements.slice(0, 4).map((st, si) => ({
          text: String(st.text || `${String.fromCharCode(97 + si)}) ...`),
          answer: Boolean(st.answer),
          explain: String(st.explain || '')
        })) : [];
        return {
          id: q.id || `ai_tf_${idx + 1}`,
          type: 'tf',
          chapter,
          question: String(q.question || ''),
          statements: stmts,
          explanation: String(q.explanation || ''),
          needsAiSolve: stmts.length === 0,
          needsAiExplain: false
        };
      }
      const numVal = typeof q.answer === 'number' ? q.answer : Number(String(q.answer || '').replace(',', '.'));
      return {
        id: q.id || `ai_short_${idx + 1}`,
        type: 'short',
        chapter,
        question: String(q.question || ''),
        answer: Number.isFinite(numVal) ? numVal : 0,
        tolerance: typeof q.tolerance === 'number' ? q.tolerance : 0.01,
        explanation: String(q.explanation || ''),
        needsAiSolve: !Number.isFinite(numVal),
        needsAiExplain: !q.explanation
      };
    });
  }

  return {
    DEFAULT_MODEL,
    getSavedApiKey,
    saveApiKey,
    getSavedModel,
    saveModel,
    setTemporaryAdminLease,
    clearTemporaryAdminLease,
    getTempLeaseInfo,
    getEffectiveApiKey,
    detectGradeFromTextOrFilename,
    arrayBufferToBase64,
    extractDocxXml,
    extractDocxMediaMap,
    parseDocxXmlToMarkedText,
    extractRichHtmlToMarkedText,
    extractPdfText,
    parseLocalTextToQuestions,
    parseAndSolveWithGemini,
    solveMissingWithGemini
  };
})();
