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

  function escapeHtmlBasic(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function isChoiceLayoutCells(cellTexts) {
    const nonEmpty = (cellTexts || []).map(c => String(c || '').replace(/\s+/g, ' ').trim()).filter(Boolean);
    if (nonEmpty.length < 3) return false;
    const upperLetters = new Set();
    let upperHits = 0;
    const lowerLetters = new Set();
    let lowerHits = 0;
    nonEmpty.forEach(c => {
      const mU = c.match(/^([A-D])[\.\)]\s*\S/);
      if (mU) {
        upperHits += 1;
        upperLetters.add(mU[1]);
      }
      const mL = c.match(/^([a-d])[\.\)]\s*\S/);
      if (mL) {
        lowerHits += 1;
        lowerLetters.add(mL[1]);
      }
    });
    if (upperLetters.size >= 3 && upperHits === nonEmpty.length) return true;
    if (lowerLetters.size >= 3 && lowerHits === nonEmpty.length) return true;
    return false;
  }

  function buildWordTableHtmlFromDocxNode(tblNode) {
    const trs = Array.from(tblNode.getElementsByTagNameNS('*', 'tr'));
    if (trs.length < 2) return '';
    const rawTexts = Array.from(tblNode.getElementsByTagNameNS('*', 'tc')).map(tc =>
      Array.from(tc.getElementsByTagNameNS('*', 't')).map(t => t.textContent || '').join('').replace(/\s+/g, ' ').trim()
    );
    if (isChoiceLayoutCells(rawTexts)) return '';
    const gridRows = [];
    const activeVMerge = {};
    trs.forEach((tr, ri) => {
      const rowCells = [];
      let colIdx = 0;
      const tcs = Array.from(tr.getElementsByTagNameNS('*', 'tc'));
      tcs.forEach(tc => {
        const tcPr = tc.getElementsByTagNameNS('*', 'tcPr')[0];
        let colspan = 1;
        let hasVMerge = false;
        let vmVal = '';
        if (tcPr) {
          const gs = tcPr.getElementsByTagNameNS('*', 'gridSpan')[0];
          if (gs) {
            const n = parseInt(gs.getAttribute('w:val') || gs.getAttribute('val') || '1', 10);
            if (n > 1) colspan = n;
          }
          const vm = tcPr.getElementsByTagNameNS('*', 'vMerge')[0];
          if (vm) {
            hasVMerge = true;
            vmVal = vm.getAttribute('w:val') || vm.getAttribute('val') || 'continue';
          }
        }
        const txt = Array.from(tc.getElementsByTagNameNS('*', 't')).map(t => t.textContent || '').join('').replace(/\s+/g, ' ').trim();
        if (hasVMerge && vmVal !== 'restart') {
          if (activeVMerge[colIdx]) activeVMerge[colIdx].rowspan += 1;
        } else {
          const cellObj = { text: txt, colspan, rowspan: 1, rowIdx: ri };
          rowCells.push(cellObj);
          if (hasVMerge && vmVal === 'restart') {
            for (let k = 0; k < colspan; k++) activeVMerge[colIdx + k] = cellObj;
          } else {
            for (let k = 0; k < colspan; k++) delete activeVMerge[colIdx + k];
          }
        }
        colIdx += colspan;
      });
      if (rowCells.length) gridRows.push(rowCells);
    });
    if (gridRows.length < 2) return '';
    const hasTwoHeaderRows = gridRows[0].some(c => c.rowspan > 1);
    const bodyHtml = gridRows.map((row, ri) => {
      const isHeadRow = ri === 0 || (ri === 1 && hasTwoHeaderRows);
      const tag = isHeadRow ? 'th' : 'td';
      const tds = row.map(c => {
        const csAttr = c.colspan > 1 ? ` colspan="${c.colspan}"` : '';
        const rsAttr = c.rowspan > 1 ? ` rowspan="${c.rowspan}"` : '';
        return `<${tag}${csAttr}${rsAttr}>${escapeHtmlBasic(c.text)}</${tag}>`;
      }).join('');
      return `<tr>${tds}</tr>`;
    }).join('');
    return `<div class="hk1-table-wrap"><table class="ws-geno-table hk1-word-table"><tbody>${bodyHtml}</tbody></table></div>`;
  }

  function extractHtmlTablesFromString(htmlStr) {
    if (!htmlStr || !/<table/i.test(htmlStr)) return [];
    const cleaned = String(htmlStr).replace(/<!--[\s\S]*?-->/g, '');
    const div = document.createElement('div');
    div.innerHTML = cleaned;
    div.querySelectorAll('style,script,head,meta,link,title,xml').forEach(el => el.remove());
    const out = [];
    div.querySelectorAll('table').forEach(tbl => {
      const trs = Array.from(tbl.querySelectorAll('tr'));
      if (trs.length < 2) return;
      const rawTexts = Array.from(tbl.querySelectorAll('th,td')).map(td => td.textContent.replace(/\s+/g, ' ').trim());
      if (isChoiceLayoutCells(rawTexts)) return;
      const hasTwoHeaderRows = trs[0] && Array.from(trs[0].querySelectorAll('th,td')).some(td => Number(td.getAttribute('rowspan')) > 1);
      const bodyHtml = trs.map((tr, ri) => {
        const isHeadRow = ri === 0 || (ri === 1 && hasTwoHeaderRows);
        const tag = isHeadRow ? 'th' : 'td';
        const cells = Array.from(tr.querySelectorAll('th,td')).map(td => {
          const cs = parseInt(td.getAttribute('colspan') || '1', 10) || 1;
          const rs = parseInt(td.getAttribute('rowspan') || '1', 10) || 1;
          const csAttr = cs > 1 ? ` colspan="${cs}"` : '';
          const rsAttr = rs > 1 ? ` rowspan="${rs}"` : '';
          const txt = td.textContent.replace(/\s+/g, ' ').trim();
          return `<${tag}${csAttr}${rsAttr}>${escapeHtmlBasic(txt)}</${tag}>`;
        }).join('');
        return cells ? `<tr>${cells}</tr>` : '';
      }).filter(Boolean).join('');
      if (bodyHtml) out.push(`<div class="hk1-table-wrap"><table class="ws-geno-table hk1-word-table"><tbody>${bodyHtml}</tbody></table></div>`);
    });
    return out;
  }

  function detectTrailingAnswerBox(text) {
    const lines = String(text || '').replace(/\r\n/g, '\n').split('\n');
    let endIdx = lines.length - 1;
    while (endIdx >= 0 && !lines[endIdx].trim()) endIdx -= 1;
    if (endIdx < 0) return null;
    const lastLine = lines[endIdx].trim();
    if (!(lastLine.startsWith('|') && lastLine.endsWith('|'))) return null;
    const prevLine = endIdx > 0 ? lines[endIdx - 1].trim() : '';
    if (prevLine.startsWith('|') && prevLine.endsWith('|')) return null;

    const cells = lastLine.slice(1, -1).split('|').map(c => c.trim());
    const nonEmpty = cells.filter(Boolean);
    if (nonEmpty.length > 1) return null;
    let boxNumber = null;
    if (nonEmpty.length === 1) {
      const m = nonEmpty[0].match(/^(?:Đáp\s*án\s*[:\.]?\s*|[A-D]\s*[\.\:]\s*)?(-?\d+(?:[\.,]\d+)?)$/i);
      if (!m) return null;
      boxNumber = Number(m[1].replace(',', '.'));
    }
    return {
      rawBoxLine: lastLine,
      boxNumber,
      cleanTextWithoutBox: lines.slice(0, endIdx).join('\n').trim()
    };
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
      const bodyEl = docDom.getElementsByTagNameNS('*', 'body')[0];
      const topNodes = bodyEl ? Array.from(bodyEl.children) : Array.from(docDom.getElementsByTagNameNS('*', 'p'));
      let curPart = 1;
      let curQNum = 0;
      const byPartNum = {};
      const ordered = [];
      const tablesByPartNum = {};
      const tablesOrdered = [];
      const handleParagraph = p => {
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
      };
      topNodes.forEach(node => {
        const ln = node.localName || node.nodeName.split(':').pop();
        if (ln === 'tbl') {
          const tblHtml = buildWordTableHtmlFromDocxNode(node);
          if (tblHtml) {
            tablesOrdered.push({ part: curPart, qNum: curQNum, html: tblHtml });
            if (curQNum > 0) {
              const k = `${curPart}_${curQNum}`;
              if (!tablesByPartNum[k]) tablesByPartNum[k] = [];
              tablesByPartNum[k].push(tblHtml);
            }
          }
          Array.from(node.getElementsByTagNameNS('*', 'p')).forEach(handleParagraph);
        } else if (ln === 'p') {
          handleParagraph(node);
        } else {
          Array.from(node.getElementsByTagNameNS('*', 'p')).forEach(handleParagraph);
        }
      });
      return { byPartNum, ordered, tablesByPartNum, tablesOrdered };
    } catch {
      return { byPartNum: {}, ordered: [], tablesByPartNum: {}, tablesOrdered: [] };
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
      let lineText = '';
      let hasRed = false;
      let hasUnderline = false;
      const markedSegments = [];

      const getMathText = mNode => {
        if (!mNode) return '';
        if (mNode.nodeType === 3) return mNode.nodeValue || '';
        if (mNode.nodeType !== 1) return '';
        const ln = mNode.localName || mNode.nodeName.split(':').pop();
        if (ln === 'f') {
          const kids = Array.from(mNode.children);
          const numEl = kids.find(c => (c.localName || c.nodeName.split(':').pop()) === 'num');
          const denEl = kids.find(c => (c.localName || c.nodeName.split(':').pop()) === 'den');
          const nTxt = getMathText(numEl).trim();
          const dTxt = getMathText(denEl).trim();
          return (nTxt || dTxt) ? `${nTxt}/${dTxt}` : '';
        }
        if (ln === 'sSup') {
          const kids = Array.from(mNode.children);
          const baseEl = kids.find(c => (c.localName || c.nodeName.split(':').pop()) === 'e');
          const supEl = kids.find(c => (c.localName || c.nodeName.split(':').pop()) === 'sup');
          const bTxt = getMathText(baseEl);
          const sTxt = getMathText(supEl).trim();
          return sTxt ? `${bTxt}${sTxt.length > 1 ? `^{${sTxt}}` : `^${sTxt}`}` : bTxt;
        }
        if (ln === 'sSub') {
          const kids = Array.from(mNode.children);
          const baseEl = kids.find(c => (c.localName || c.nodeName.split(':').pop()) === 'e');
          const subEl = kids.find(c => (c.localName || c.nodeName.split(':').pop()) === 'sub');
          const bTxt = getMathText(baseEl);
          const sTxt = getMathText(subEl).trim();
          return sTxt ? `${bTxt}${sTxt.length > 1 ? `_{${sTxt}}` : `_${sTxt}`}` : bTxt;
        }
        if (ln === 't') return mNode.textContent || '';
        return Array.from(mNode.childNodes).map(getMathText).join('');
      };

      const walkRunOrMath = node => {
        if (!node || node.nodeType !== 1) return;
        const ln = node.localName || node.nodeName.split(':').pop();
        if (ln === 'Fallback') return;
        if (ln === 'oMath' || ln === 'oMathPara') {
          lineText += getMathText(node);
          return;
        }
        if (ln === 'r') {
          const rPr = Array.from(node.children).find(c => (c.localName || c.nodeName.split(':').pop()) === 'rPr');
          let runRed = false;
          let runU = false;
          let runHi = false;
          let vert = '';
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

            const vaEl = rPr.getElementsByTagNameNS('*', 'vertAlign')[0];
            vert = vaEl ? (vaEl.getAttribute('w:val') || vaEl.getAttribute('val') || '') : '';
          }

          const texts = Array.from(node.getElementsByTagNameNS('*', 't')).map(t => t.textContent || '');
          const tabs = node.getElementsByTagNameNS('*', 'tab').length;
          let chunk = texts.join('');
          if (tabs > 0) chunk = '  ' + chunk;

          if (chunk.trim() && (runRed || runU || runHi)) {
            hasRed = hasRed || runRed;
            hasUnderline = hasUnderline || runU;
            markedSegments.push(chunk.trim());
          }
          if (vert === 'superscript' && chunk.trim()) {
            const cTrim = chunk.trim();
            lineText += cTrim.length > 1 ? `^{${cTrim}}` : `^${cTrim}`;
          } else if (vert === 'subscript' && chunk.trim()) {
            const cTrim = chunk.trim();
            lineText += cTrim.length > 1 ? `_{${cTrim}}` : `_${cTrim}`;
          } else {
            lineText += chunk;
          }
          return;
        }
        Array.from(node.children).forEach(walkRunOrMath);
      };

      Array.from(p.children).forEach(walkRunOrMath);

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
        const tcsAll = Array.from(node.getElementsByTagNameNS('*', 'tc'));
        const cellTextsAll = tcsAll.map(tc =>
          Array.from(tc.getElementsByTagNameNS('*', 't')).map(t => t.textContent || '').join('').replace(/\s+/g, ' ').trim()
        );
        const isContainerOrChoices = isChoiceLayoutCells(cellTextsAll) || cellTextsAll.some(c => /^\s*(?:Câu|Bài)\s+\d+/i.test(c));
        if (isContainerOrChoices) {
          tcsAll.forEach(tc => {
            Array.from(tc.getElementsByTagNameNS('*', 'p')).forEach(pushParagraph);
          });
        } else {
          const rows = Array.from(node.getElementsByTagNameNS('*', 'tr'));
          rows.forEach(tr => {
            const cells = Array.from(tr.getElementsByTagNameNS('*', 'tc')).map(tc =>
              Array.from(tc.getElementsByTagNameNS('*', 't')).map(t => t.textContent || '').join('').replace(/\s+/g, ' ').trim()
            );
            if (cells.some(Boolean)) {
              lines.push({ text: `| ${cells.join(' | ')} |`, markedSegments: [], isMarked: false });
            }
          });
        }
      } else if (ln === 'p') {
        pushParagraph(node);
      } else {
        Array.from(node.getElementsByTagNameNS('*', 'p')).forEach(pushParagraph);
      }
    });

    // Chèn marker đánh dấu tô đỏ/gạch chân theo ngữ cảnh Phần I (MCQ) hoặc Phần II (Đúng/Sai dùng a-d hoặc A-D)
    let curPart = 0;
    let inTfQuestion = false;
    const plainLines = lines.map(l => {
      if (/^\s*(?:PHẦN|Phần)\s+(I|II|III|IV|1|2|3)\b/i.test(l.text)) {
        const pm = l.text.match(/^\s*(?:PHẦN|Phần)\s+(I|II|III|IV|1|2|3)\b/i);
        const token = pm ? pm[1].toUpperCase() : '';
        curPart = (token === 'II' || token === '2') ? 2 : ((token === 'III' || token === '3') ? 3 : 1);
        inTfQuestion = false;
      } else if (/^\s*(?:Câu|Bài)\s+\d+/i.test(l.text)) {
        inTfQuestion = /(?:đúng\s*(?:hay|hoặc)\s*sai|mỗi\s*nhận\s*định|các\s*nhận\s*định\s*sau)/i.test(l.text);
      } else if (/(?:đúng\s*(?:hay|hoặc)\s*sai|mỗi\s*nhận\s*định|các\s*nhận\s*định\s*sau)/i.test(l.text)) {
        inTfQuestion = true;
      }

      if (!l.markedSegments.length) return l.text;
      const isTfCtx = curPart === 2 || inTfQuestion;
      const mTfLower = l.text.match(/^([a-d])[\.\)]\s+/);
      if (mTfLower && l.isMarked) {
        return `${l.text} [[MARKED:Đ]]`;
      }
      const mOptUpper = l.text.match(/^([A-D])[\.\)]\s+/);
      if (isTfCtx && mOptUpper && l.isMarked) {
        return `${l.text} [[MARKED:Đ]]`;
      }
      // Kiểm tra nếu đánh dấu ở một lựa chọn A./B./C./D. hoặc a./b./c./d.
      const hitLetters = [];
      l.markedSegments.forEach(seg => {
        const m = seg.match(/^([A-Da-d])(?:[\.\)]|$)/);
        if (m) hitLetters.push(m[1]);
      });
      if (hitLetters.length === 1) {
        if (isTfCtx || /^[a-d]$/.test(hitLetters[0])) return `${l.text} [[MARKED:Đ]]`;
        return `${l.text} [[MARKED:${hitLetters[0].toUpperCase()}]]`;
      }
      // Nếu đánh dấu nguyên dòng phương án
      const mLine = l.text.match(/^([A-D])[\.\)]\s+/);
      if (mLine && l.isMarked) {
        return `${l.text} [[MARKED:${isTfCtx ? 'Đ' : mLine[1]}]]`;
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
      const tdList = Array.from(tbl.querySelectorAll('th,td'));
      const allCellTexts = tdList.map(td => td.textContent.replace(/\s+/g, ' ').trim());
      if (isChoiceLayoutCells(allCellTexts)) {
        const frag = document.createDocumentFragment();
        tdList.forEach(td => {
          const txt = td.textContent.replace(/\s+/g, ' ').trim();
          if (!txt) return;
          const p = document.createElement('p');
          while (td.firstChild) p.appendChild(td.firstChild);
          frag.appendChild(p);
        });
        tbl.replaceWith(frag);
        return;
      }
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
    let htmlCurPart = 0;
    let htmlInTf = false;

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
      if (tag === 'SUP' || tag === 'SUB') {
        const inner = (node.textContent || '').trim();
        if (inner) {
          if (mark) curMarked.push(inner);
          curLine += (tag === 'SUP' ? '^' : '_') + (inner.length > 1 ? `{${inner}}` : inner);
          return;
        }
      }
      Array.from(node.childNodes).forEach(ch => walk(ch, mark));
      if (blockTags.has(tag)) flushLine();
    }

    function flushLine() {
      const clean = curLine.replace(/\u00a0/g, ' ').replace(/[ \t]+/g, ' ').trim();
      if (clean) {
        const pm = clean.match(/^\s*(?:PHẦN|Phần)\s+(I|II|III|IV|1|2|3)\b/i);
        if (pm) {
          const tok = pm[1].toUpperCase();
          htmlCurPart = (tok === 'II' || tok === '2') ? 2 : ((tok === 'III' || tok === '3') ? 3 : 1);
          htmlInTf = false;
        } else if (/^\s*(?:Câu|Bài)\s+\d+/i.test(clean)) {
          htmlInTf = /(?:đúng\s*(?:hay|hoặc)\s*sai|mỗi\s*nhận\s*định|các\s*nhận\s*định\s*sau)/i.test(clean);
        } else if (/(?:đúng\s*(?:hay|hoặc)\s*sai|mỗi\s*nhận\s*định|các\s*nhận\s*định\s*sau)/i.test(clean)) {
          htmlInTf = true;
        }

        const isTfCtx = htmlCurPart === 2 || htmlInTf;
        let suffix = '';
        const mTf = clean.match(/^([a-d])[\.\)]\s+/);
        if (mTf && curMarked.length > 0) {
          suffix = ' [[MARKED:Đ]]';
        } else if (isTfCtx && /^([A-D])[\.\)]\s+/.test(clean) && curMarked.length > 0) {
          suffix = ' [[MARKED:Đ]]';
        } else {
          const hits = [];
          curMarked.forEach(seg => {
            const m = seg.match(/^([A-Da-d])(?:[\.\)]|$)/);
            if (m) hits.push(m[1]);
          });
          if (hits.length === 1) {
            suffix = (isTfCtx || /^[a-d]$/.test(hits[0])) ? ' [[MARKED:Đ]]' : ` [[MARKED:${hits[0].toUpperCase()}]]`;
          } else {
            const mMcq = clean.match(/^([A-D])[\.\)]\s+/);
            if (mMcq && curMarked.length > 0) suffix = ` [[MARKED:${isTfCtx ? 'Đ' : mMcq[1]}]]`;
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
      const isTfStemHint = /(?:đúng\s*(?:hay|hoặc)\s*sai|mỗi\s*nhận\s*định|các\s*nhận\s*định\s*sau)/i.test(rest) || /\[\[MARKED:Đ\]\]/.test(rest);
      rest = rest.replace(/\[\[MARKED:([A-D])\]\]/g, (_, lt) => {
        const up = lt.toUpperCase();
        if (!markedLetter) markedLetter = up;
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
      const boxInfo = detectTrailingAnswerBox(rest);
      const numInline = inlineAnswerRaw.match(/-?\d+(?:[\.,]\d+)?/);
      if (numInline) numAns = Number(numInline[0].replace(',', '.'));
      else if (boxInfo && boxInfo.boxNumber !== null) {
        numAns = boxInfo.boxNumber;
      } else if (trailingKeyMap[qNum] && trailingKeyMap[qNum].type === 'short') numAns = trailingKeyMap[qNum].answer;

      const shortObj = {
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
      };
      if (boxInfo) {
        shortObj.reviewSuggestion = {
          kind: 'answer_box',
          reason: `Phát hiện khung bảng đáp án ở cuối câu ("${boxInfo.rawBoxLine}")${boxInfo.boxNumber !== null ? ` — hệ thống đã tách sẵn số ${boxInfo.boxNumber} vào ô Đáp án số` : ''}. Khuyên xóa khung bảng này khỏi đề bài để giao diện gọn đẹp và tránh lộ đáp án cho học sinh.`,
          proposedQuestion: boxInfo.cleanTextWithoutBox
        };
      }
      questions.push(shortObj);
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
    // Tùy chọn CHỈ thêm khi phát hiện lỗi gõ nhầm câu chữ trong đề gốc hoặc mâu thuẫn với đáp án tô đỏ:
    // "reviewSuggestion": {
    //   "reason": "Giải thích ngắn gọn mâu thuẫn hoặc nghi vấn gõ nhầm trong đề gốc",
    //   "proposedQuestion": "...", // nếu đề xuất sửa câu dẫn
    //   "proposedAnswer": 1, // nếu là mcq (0..3) hoặc short (số)
    //   "proposedStatements": [ { "text": "a) ...", "answer": true }, ... ] // nếu là tf
    // }
  ]
}
Lưu ý BẮT BUỘC:
- GIỮ NGUYÊN 100% NGUYÊN VĂN câu hỏi, phương án (A/B/C/D) và các ý (a, b, c, d) trong tài liệu nguồn. TUYỆT ĐỐI KHÔNG tự ý sửa đổi câu chữ gốc, kể cả khi nghi ngờ đề gốc gõ nhầm (ví dụ: câu có chủ ý viết sai để bẫy học sinh như "1 cặp thừa 2 NST").
- QUY ƯỚC TÔ ĐỎ / GẠCH CHÂN TRONG ĐỀ:
  + Với dạng 1 (mcq): phương án có [[MARKED:A]] (hoặc B, C, D) là đáp án đúng giáo viên đã đánh dấu sẵn.
  + Với dạng 2 (tf — kể cả dùng a/b/c/d hoặc A/B/C/D): ý có [[MARKED:Đ]] là ĐÚNG (true); nếu trong câu đã có ít nhất 1 ý [[MARKED:Đ]], các ý còn lại không có đánh dấu là SAI (false).
  + LUÔN lấy đáp án tô đỏ theo quy ước trên làm giá trị chính (answer / statements[].answer) và XÓA bỏ thẻ [[MARKED:...]] khỏi text đầu ra.
- ĐÁNH GIÁ CHÉO & ĐỀ XUẤT CHỈNH SỬA: Sau khi giữ nguyên văn + đáp án tô đỏ gốc, hãy tự đánh giá chuyên môn (kết hợp xem hình ảnh/bảng số liệu đính kèm nếu có). Nếu phát hiện đáp án tô đỏ có vẻ nhầm hoặc câu chữ đề gốc có dấu hiệu gõ nhầm/mâu thuẫn dữ liệu bảng/hình, KHÔNG được tự ý sửa vào câu chính mà hãy ghi đề xuất vào trường "reviewSuggestion" để giáo viên xem xét duyệt.
- QUAN TRỌNG VỀ BẢNG SỐ LIỆU: Nếu câu hỏi có bảng số liệu (kể cả bảng bị ngắt qua 2 trang), TUYỆT ĐỐI KHÔNG tóm tắt thành văn xuôi! Hãy giữ nguyên toàn bộ các hàng/cột của bảng dưới dạng Markdown table (| Cột 1 | Cột 2 | ... |) ngay trong trường "question".
- CÔNG THỨC SINH HỌC & TOÁN HỌC: TUYỆT ĐỐI KHÔNG xuất mã LaTeX thô (\frac{...}{...}, \(...\), $...$, \times). Hãy viết kiểu gene liên kết dạng phân số gạch chéo giữ nguyên từ nguồn (ví dụ: AB/ab, Aa/Bb, Ab/aB), dùng dấu × cho phép lai (AB/ab × AB/ab), và viết chỉ số mũ dạng X^H, X^h.
- GIẢI THÍCH BẮT BUỘC: Ở TẤT CẢ các câu (kể cả câu đã có sẵn đáp án tô đỏ/gạch chân), luôn điền đầy đủ trường "explanation" (cho mcq/short) hoặc "explain" cho từng ý (cho tf) ngắn gọn, chính xác (1–2 câu) để học sinh hiểu vì sao chọn đáp án đó.`;
  }

  async function parseAndSolveWithGemini({ apiKey, model, text, fileBase64, mimeType, extraImages, grade = 12 }) {
    const g = Number(grade) || 12;
    const parts = [{ text: buildAiPromptForGrade(g) }];
    if (fileBase64 && mimeType) {
      parts.push({ inline_data: { mime_type: mimeType, data: fileBase64 } });
      parts.push({ text: `Hãy đọc toàn bộ câu hỏi Sinh học ${g} trong file đính kèm trên và chuyển thành JSON chuẩn theo hướng dẫn.` });
    }
    if (Array.isArray(extraImages) && extraImages.length) {
      const seenImg = new Set();
      let imgCount = 0;
      extraImages.forEach(item => {
        if (imgCount >= 16 || !item || !item.dataUrl || seenImg.has(item.dataUrl)) return;
        const m = String(item.dataUrl).match(/^data:(image\/(?:png|jpeg|jpg|webp));base64,(.+)$/i);
        if (!m) return;
        seenImg.add(item.dataUrl);
        imgCount += 1;
        const imgMime = m[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : m[1].toLowerCase();
        if (item.label) parts.push({ text: `${item.label}:` });
        parts.push({ inline_data: { mime_type: imgMime, data: m[2] } });
      });
    }
    if (text && text.trim()) {
      parts.push({ text: `Nội dung tài liệu đề cương Sinh học ${g}:\n\n${text.slice(0, 45000)}` });
    }
    const res = await callGeminiJson({ apiKey, model, parts });
    const list = Array.isArray(res) ? res : (Array.isArray(res.questions) ? res.questions : []);
    const normalized = normalizeParsedQuestions(list, g);
    // Hậu kiểm 1: đối chiếu nguyên văn & đáp án tô đỏ gốc từ parseLocalTextToQuestions (khóa cứng ground truth, đưa sai lệch sang reviewSuggestion)
    if (text && text.trim()) {
      const localAnchor = parseLocalTextToQuestions(text, g);
      const normWords = s => String(s || '')
        .toLowerCase()
        .replace(/\[\[MARKED:[^\]]+\]\]/g, '')
        .replace(/^[a-dA-D][\.\)]\s+/, '')
        .replace(/[^\p{L}\p{N}]+/gu, ' ')
        .trim();
      const wordOverlap = (a, b) => {
        const wa = normWords(a).split(/\s+/).filter(Boolean);
        const wb = normWords(b).split(/\s+/).filter(Boolean);
        if (!wa.length || !wb.length) return 1;
        const sb = new Set(wb);
        const sa = new Set(wa);
        const hitA = wa.filter(w => sb.has(w)).length / wa.length;
        const hitB = wb.filter(w => sa.has(w)).length / wb.length;
        return Math.min(hitA, hitB);
      };
      const usedAnchor = new Set();
      const sameCount = localAnchor.length === normalized.length;
      normalized.forEach((q, qi) => {
        let anchor = null;
        if (sameCount && localAnchor[qi] && localAnchor[qi].type === q.type) {
          anchor = localAnchor[qi];
          usedAnchor.add(qi);
        } else {
          let bestIdx = -1;
          let bestOv = 0.45;
          localAnchor.forEach((la, li) => {
            if (usedAnchor.has(li) || la.type !== q.type) return;
            const ov = wordOverlap(la.question, q.question);
            if (ov > bestOv) {
              bestOv = ov;
              bestIdx = li;
            }
          });
          if (bestIdx >= 0) {
            anchor = localAnchor[bestIdx];
            usedAnchor.add(bestIdx);
          }
        }
        if (!anchor || anchor.needsAiSolve) return;

        if (q.type === 'mcq') {
          if (Array.isArray(anchor.options) && anchor.options.length === 4) {
            q.options = anchor.options.map(o => String(o || '').replace(/\s*\[\[MARKED:[^\]]+\]\]\s*/g, '').trim());
          }
          if (typeof anchor.answer === 'number' && q.answer !== anchor.answer) {
            if (!q.reviewSuggestion) {
              q.reviewSuggestion = {
                reason: `AI đánh giá đáp án hợp lý là ${String.fromCharCode(65 + q.answer)}, khác với dấu tô đỏ/đáp án gốc là ${String.fromCharCode(65 + anchor.answer)}.`,
                proposedAnswer: q.answer
              };
            }
            q.answer = anchor.answer;
          }
          q.needsAiSolve = false;
        } else if (q.type === 'tf' && Array.isArray(anchor.statements) && Array.isArray(q.statements) && anchor.statements.length === q.statements.length) {
          const diffs = [];
          const proposedStatements = q.statements.map(s => ({ text: s.text, answer: Boolean(s.answer) }));
          q.statements.forEach((stItem, si) => {
            const origSt = anchor.statements[si];
            if (!origSt || typeof origSt.answer !== 'boolean') return;
            const origTextClean = origSt.text.replace(/\[\[MARKED:[^\]]+\]\]/g, '').trim();
            const textEdited = wordOverlap(origTextClean, stItem.text) < 0.85;
            const ansChanged = Boolean(stItem.answer) !== origSt.answer;
            if (textEdited || ansChanged) {
              const lbl = String.fromCharCode(97 + si);
              const partsMsg = [];
              if (textEdited) partsMsg.push(`câu chữ bị đổi khác đề gốc ("${origTextClean}" → "${stItem.text}")`);
              if (ansChanged) partsMsg.push(`AI chấm ${stItem.answer ? 'Đúng' : 'Sai'} khác bản tô đỏ gốc (${origSt.answer ? 'Đúng' : 'Sai'})`);
              diffs.push(`Ý ${lbl}: ${partsMsg.join('; ')}`);
              if (textEdited) stItem.text = origTextClean;
              stItem.answer = origSt.answer;
            }
          });
          if (diffs.length && !q.reviewSuggestion) {
            q.reviewSuggestion = {
              reason: `AI phát hiện khác biệt so với dữ liệu gốc — ${diffs.join(' | ')}`,
              proposedStatements
            };
          } else if (diffs.length && q.reviewSuggestion && !q.reviewSuggestion.proposedStatements) {
            q.reviewSuggestion.proposedStatements = proposedStatements;
          }
          q.needsAiSolve = false;
        } else if (q.type === 'short' && Number.isFinite(anchor.answer)) {
          if (Math.abs(Number(q.answer) - Number(anchor.answer)) > (anchor.tolerance || 0.01)) {
            if (!q.reviewSuggestion) {
              q.reviewSuggestion = {
                reason: `AI tính ra đáp án ${q.answer}, khác với đáp án gốc (${anchor.answer}).`,
                proposedAnswer: q.answer
              };
            }
            q.answer = anchor.answer;
          }
          q.needsAiSolve = false;
        }
      });
    }
    // Hậu kiểm 1b: phát hiện khung bảng đáp án thừa 1 hàng ở cuối câu Trả lời ngắn (kể cả câu có ô trống)
    normalized.forEach(q => {
      if (q.type !== 'short') return;
      const boxInQ = detectTrailingAnswerBox(q.question);
      if (boxInQ && !q.reviewSuggestion) {
        if (boxInQ.boxNumber !== null && !Number.isFinite(q.answer)) {
          q.answer = boxInQ.boxNumber;
          q.needsAiSolve = false;
        }
        q.reviewSuggestion = {
          kind: 'answer_box',
          reason: `Phát hiện khung bảng đáp án ở cuối câu ("${boxInQ.rawBoxLine}")${boxInQ.boxNumber !== null ? ` — đã tách sẵn số ${boxInQ.boxNumber} vào ô Đáp án số` : ''}. Khuyên xóa khung bảng này khỏi đề bài để giao diện gọn đẹp và tránh lộ đáp án cho học sinh.`,
          proposedQuestion: boxInQ.cleanTextWithoutBox
        };
      }
    });
    // Hậu kiểm 2: mỗi bảng Markdown (| ... |) trong text gốc chỉ gắn vào DUY NHẤT 1 câu hỏi khớp nhất (ngăn tuyệt đối gắn lặp)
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
    const stripMarkerTag = s => String(s || '').replace(/\s*\[\[MARKED:[^\]]+\]\]/g, '').trim();
    return (list || []).map((q, idx) => {
      const type = q.type === 'tf' ? 'tf' : (q.type === 'short' ? 'short' : 'mcq');
      const chapter = allowedChapters.includes(Number(q.chapter)) ? Number(q.chapter) : guessChapterFromText(q.question, g);
      let reviewSuggestion = null;
      if (q.reviewSuggestion && typeof q.reviewSuggestion === 'object' && String(q.reviewSuggestion.reason || '').trim()) {
        reviewSuggestion = {
          kind: q.reviewSuggestion.kind ? String(q.reviewSuggestion.kind) : '',
          reason: String(q.reviewSuggestion.reason).trim(),
          proposedQuestion: q.reviewSuggestion.proposedQuestion ? stripMarkerTag(q.reviewSuggestion.proposedQuestion) : '',
          proposedAnswer: q.reviewSuggestion.proposedAnswer !== undefined && q.reviewSuggestion.proposedAnswer !== null ? q.reviewSuggestion.proposedAnswer : null,
          proposedStatements: Array.isArray(q.reviewSuggestion.proposedStatements)
            ? q.reviewSuggestion.proposedStatements.slice(0, 4).map((st, si) => ({
                text: stripMarkerTag(st && st.text ? st.text : `${String.fromCharCode(97 + si)}) ...`),
                answer: Boolean(st && st.answer)
              }))
            : null
        };
      }
      if (type === 'mcq') {
        const opts = Array.isArray(q.options) ? q.options.slice(0, 4).map(stripMarkerTag) : ['A', 'B', 'C', 'D'];
        while (opts.length < 4) opts.push('—');
        const ans = typeof q.answer === 'number' && q.answer >= 0 && q.answer < 4 ? q.answer : 0;
        const out = {
          id: q.id || `ai_mcq_${idx + 1}`,
          type: 'mcq',
          chapter,
          question: stripMarkerTag(q.question),
          options: opts,
          answer: ans,
          explanation: String(q.explanation || ''),
          needsAiSolve: typeof q.answer !== 'number',
          needsAiExplain: !q.explanation
        };
        if (reviewSuggestion) out.reviewSuggestion = reviewSuggestion;
        return out;
      }
      if (type === 'tf') {
        const stmts = Array.isArray(q.statements) ? q.statements.slice(0, 4).map((st, si) => ({
          text: stripMarkerTag(st.text || `${String.fromCharCode(97 + si)}) ...`),
          answer: Boolean(st.answer),
          explain: String(st.explain || '')
        })) : [];
        const out = {
          id: q.id || `ai_tf_${idx + 1}`,
          type: 'tf',
          chapter,
          question: stripMarkerTag(q.question),
          statements: stmts,
          explanation: String(q.explanation || ''),
          needsAiSolve: stmts.length === 0,
          needsAiExplain: false
        };
        if (reviewSuggestion) out.reviewSuggestion = reviewSuggestion;
        return out;
      }
      const numVal = typeof q.answer === 'number' ? q.answer : Number(String(q.answer || '').replace(',', '.'));
      const out = {
        id: q.id || `ai_short_${idx + 1}`,
        type: 'short',
        chapter,
        question: stripMarkerTag(q.question),
        answer: Number.isFinite(numVal) ? numVal : 0,
        tolerance: typeof q.tolerance === 'number' ? q.tolerance : 0.01,
        explanation: String(q.explanation || ''),
        needsAiSolve: !Number.isFinite(numVal),
        needsAiExplain: !q.explanation
      };
      if (reviewSuggestion) out.reviewSuggestion = reviewSuggestion;
      return out;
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
    extractHtmlTablesFromString,
    parseDocxXmlToMarkedText,
    extractRichHtmlToMarkedText,
    extractPdfText,
    parseLocalTextToQuestions,
    parseAndSolveWithGemini,
    solveMissingWithGemini
  };
})();
