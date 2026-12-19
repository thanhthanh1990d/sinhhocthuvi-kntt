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

  async function readDocxZipEntries(arrayBuffer, wantFn) {
    const view = new DataView(arrayBuffer);
    const bytes = new Uint8Array(arrayBuffer);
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
    const outMap = {};
    let ptr = cdOffset;
    for (let i = 0; i < cdCount && ptr + 46 <= bytes.length; i++) {
      if (view.getUint32(ptr, true) !== 0x02014b50) break;
      const compMethod = view.getUint16(ptr + 10, true);
      const compSize = view.getUint32(ptr + 20, true);
      const nameLen = view.getUint16(ptr + 28, true);
      const extraLen = view.getUint16(ptr + 30, true);
      const commentLen = view.getUint16(ptr + 32, true);
      const localHeaderOffset = view.getUint32(ptr + 42, true);
      const fileName = dec.decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen));

      if (!wantFn || wantFn(fileName)) {
        const lhNameLen = view.getUint16(localHeaderOffset + 26, true);
        const lhExtraLen = view.getUint16(localHeaderOffset + 28, true);
        const dataStart = localHeaderOffset + 30 + lhNameLen + lhExtraLen;
        const compBytes = bytes.subarray(dataStart, dataStart + compSize);
        if (compMethod === 0) outMap[fileName] = compBytes;
        else if (compMethod === 8) outMap[fileName] = await inflateRaw(compBytes);
      }
      ptr += 46 + nameLen + extraLen + commentLen;
    }
    return outMap;
  }

  async function extractDocxXml(arrayBuffer) {
    const files = await readDocxZipEntries(arrayBuffer, name => name === 'word/document.xml');
    if (!files['word/document.xml']) {
      throw new Error('Không tìm thấy nội dung word/document.xml bên trong file .docx.');
    }
    return new TextDecoder('utf-8').decode(files['word/document.xml']);
  }

  function readOleEquationNativeStream(oleBytes) {
    try {
      if (!oleBytes || oleBytes.length < 512) return null;
      const dv = new DataView(oleBytes.buffer, oleBytes.byteOffset, oleBytes.byteLength);
      if (dv.getUint32(0, true) !== 0xE011CFD0) return null;
      const secSize = 1 << dv.getUint16(30, true);
      const miniSecSize = 1 << dv.getUint16(32, true);
      const dirStart = dv.getUint32(48, true);
      const miniCutoff = dv.getUint32(56, true);
      const miniFatStart = dv.getUint32(60, true);

      const fat = [];
      for (let i = 0; i < 109; i++) {
        const s = dv.getUint32(76 + i * 4, true);
        if (s >= 0xFFFFFFFC) break;
        const off = (s + 1) * secSize;
        if (off + secSize > oleBytes.length) break;
        for (let k = 0; k < secSize; k += 4) fat.push(dv.getUint32(off + k, true));
      }

      const readChain = (startSec, limitBytes = oleBytes.length) => {
        const chunks = [];
        let cur = startSec;
        let steps = 0;
        let total = 0;
        while (cur < 0xFFFFFFFA && steps < 4096 && total < limitBytes) {
          const off = (cur + 1) * secSize;
          if (off + secSize > oleBytes.length) break;
          chunks.push(oleBytes.subarray(off, off + secSize));
          total += secSize;
          cur = cur < fat.length ? fat[cur] : 0xFFFFFFFE;
          steps++;
        }
        const out = new Uint8Array(Math.min(total, limitBytes));
        let pos = 0;
        chunks.forEach(c => {
          const take = Math.min(c.length, out.length - pos);
          if (take > 0) {
            out.set(c.subarray(0, take), pos);
            pos += take;
          }
        });
        return out;
      };

      const dirBytes = readChain(dirStart);
      if (dirBytes.length < 128) return null;
      const dirDv = new DataView(dirBytes.buffer, dirBytes.byteOffset, dirBytes.byteLength);
      const rootStart = dirDv.getUint32(116, true);
      const miniStream = rootStart < 0xFFFFFFFA ? readChain(rootStart) : new Uint8Array(0);
      const miniFatBytes = miniFatStart < 0xFFFFFFFA ? readChain(miniFatStart) : new Uint8Array(0);
      const miniFat = [];
      const mfDv = new DataView(miniFatBytes.buffer, miniFatBytes.byteOffset, miniFatBytes.byteLength);
      for (let i = 0; i + 4 <= miniFatBytes.length; i += 4) miniFat.push(mfDv.getUint32(i, true));

      const utf16Dec = new TextDecoder('utf-16le');
      for (let i = 0; i + 128 <= dirBytes.length; i += 128) {
        const nameLen = dirDv.getUint16(i + 64, true);
        const name = utf16Dec.decode(dirBytes.subarray(i, i + Math.max(0, Math.min(64, nameLen - 2))));
        if (name.toLowerCase() === 'equation native') {
          const stSec = dirDv.getUint32(i + 116, true);
          const stSz = dirDv.getUint32(i + 120, true);
          if (!stSz || stSz > 1048576) return null;
          if (stSz < miniCutoff && miniStream.length) {
            const out = new Uint8Array(stSz);
            let cur = stSec;
            let pos = 0;
            let steps = 0;
            while (cur < 0xFFFFFFFA && pos < stSz && steps < 4096) {
              const off = cur * miniSecSize;
              const take = Math.min(miniSecSize, stSz - pos, Math.max(0, miniStream.length - off));
              if (take <= 0) break;
              out.set(miniStream.subarray(off, off + take), pos);
              pos += take;
              cur = cur < miniFat.length ? miniFat[cur] : 0xFFFFFFFE;
              steps++;
            }
            return out;
          }
          return readChain(stSec, stSz);
        }
      }
    } catch {}
    return null;
  }

  function decodeMtefEquationStream(eqStream) {
    try {
      if (!eqStream || eqStream.length < 10) return '';
      const hdrLen = eqStream[0] | (eqStream[1] << 8);
      const mtef = hdrLen > 0 && hdrLen < eqStream.length ? eqStream.subarray(hdrLen) : eqStream;
      if (mtef.length < 6) return '';
      const ver = mtef[0];

      if (ver === 5) {
        let p = 5;
        while (p < mtef.length && mtef[p] !== 0) p++;
        p += 2; // null + eqOptions
        const skipNudge = () => {
          const b1 = mtef[p], b2 = mtef[p + 1];
          p += 2;
          if (b1 === 128 && b2 === 128) p += 4;
        };
        const parseSlots = (depth = 0) => {
          if (depth > 16) return [];
          const items = [];
          while (p < mtef.length) {
            const tag = mtef[p++];
            if (tag === 0) break;
            if (tag === 1) {
              const opt = mtef[p++];
              if (opt & 0x01) skipNudge();
              if (opt & 0x04) p += 2;
              if (!(opt & 0x08)) items.push(parseSlots(depth + 1).join(''));
            } else if (tag === 2) {
              const opt = mtef[p++];
              if (opt & 0x01) skipNudge();
              p += 1; // typeface
              const mtcode = (mtef[p] | (mtef[p + 1] << 8));
              p += 2;
              if (opt & 0x02) p += 1;
              if (opt & 0x04) p += 2;
              if (mtcode >= 32) {
                items.push(mtcode === 0x00D7 ? '×' : String.fromCharCode(mtcode));
              }
            } else if (tag === 3) {
              const opt = mtef[p++];
              if (opt & 0x01) skipNudge();
              const sel = mtef[p++];
              const v = mtef[p++];
              if (v & 0x80) p += 1;
              p += 1; // tmpl_opts
              const sub = parseSlots(depth + 1);
              if (sel === 11) {
                items.push(`${sub[0] || ''}/${sub[1] || ''}`);
              } else if (sel === 27) {
                const s = sub[1] || '';
                items.push(`${sub[0] || ''}${s.length > 1 ? `^{${s}}` : `^${s}`}`);
              } else if (sel === 28) {
                const s = sub[1] || '';
                items.push(`${sub[0] || ''}${s.length > 1 ? `_{${s}}` : `_${s}`}`);
              } else if (sel >= 0 && sel <= 4) {
                const pairs = [['(', ')'], ['[', ']'], ['{', '}'], ['|', '|'], ['|', '|']];
                items.push(`${pairs[sel][0]}${sub.join('')}${pairs[sel][1]}`);
              } else if (sel === 13) {
                items.push(`√(${sub.join('')})`);
              } else {
                items.push(sub.join(''));
              }
            } else if (tag === 4) {
              const opt = mtef[p++];
              if (opt & 0x01) skipNudge();
              p += 2;
              items.push(parseSlots(depth + 1).join(' '));
            } else if (tag === 5) {
              const opt = mtef[p++];
              if (opt & 0x01) skipNudge();
              p += 4;
              const rows = mtef[p++], cols = mtef[p++];
              p += (rows + 1 + cols + 1);
              items.push(parseSlots(depth + 1).join(' '));
            } else if (tag === 6) {
              const opt = mtef[p++];
              if (opt & 0x01) skipNudge();
              p += 1;
            } else if (tag === 7) {
              const nstops = mtef[p++];
              p += nstops * 3;
            } else if (tag === 8) {
              p += 2;
            } else if (tag >= 9 && tag <= 14) {
              if (tag === 9) {
                const ls = mtef[p++];
                p += ls === 101 ? 2 : 1;
              }
            } else if (tag === 15) {
              // color
            } else if (tag === 16) {
              const opt = mtef[p++];
              p += 6;
              if (opt & 0x02) { while (p < mtef.length && mtef[p] !== 0) p++; p++; }
            } else if (tag === 17) {
              p += 1;
              while (p < mtef.length && mtef[p] !== 0) p++;
              p++;
            } else if (tag === 18) {
              p += 1;
              const skipNib = () => {
                const cnt = mtef[p++];
                let i = 0;
                while (i < cnt && p < mtef.length) {
                  const b = mtef[p++];
                  if ((b >> 4) === 0xF) i++;
                  if (i < cnt && (b & 0x0F) === 0xF) i++;
                }
              };
              skipNib();
              skipNib();
              const cntSt = mtef[p++];
              for (let k = 0; k < cntSt && p < mtef.length; k++) {
                const fn = mtef[p++];
                if (fn !== 0) p++;
              }
            } else if (tag === 19) {
              while (p < mtef.length && mtef[p] !== 0) p++;
              p++;
            } else {
              break;
            }
          }
          return items;
        };
        return parseSlots(0).join('').replace(/\s+/g, ' ').trim();
      }

      if (ver === 3 || ver === 4) {
        let p = 5;
        const parseV3Slots = (depth = 0) => {
          if (depth > 16) return [];
          const items = [];
          while (p < mtef.length) {
            const rawTag = mtef[p++];
            const rec = rawTag & 0x0F;
            const hi = rawTag >> 4;
            if (rec === 0) break;
            if (hi & 0x08) {
              const b1 = mtef[p], b2 = mtef[p + 1];
              p += 2;
              if (b1 === 128 && b2 === 128) p += 4;
            }
            if (rec === 1) {
              if (hi & 0x04) p += 2;
              items.push(parseV3Slots(depth + 1).join(''));
            } else if (rec === 2) {
              p += 1; // typeface
              const mtcode = (mtef[p] | (mtef[p + 1] << 8));
              p += 2;
              if (mtcode >= 32) items.push(mtcode === 0x00D7 ? '×' : String.fromCharCode(mtcode));
            } else if (rec === 3) {
              const sel = mtef[p++];
              const v = mtef[p++];
              if (v & 0x80) p += 1;
              p += 1;
              const sub = parseV3Slots(depth + 1);
              if (sel === 14 || sel === 11) {
                items.push(`${sub[0] || ''}/${sub[1] || ''}`);
              } else if (sel === 27 || sel === 29) {
                const s = sub[1] || '';
                items.push(`${sub[0] || ''}${s.length > 1 ? `^{${s}}` : `^${s}`}`);
              } else if (sel === 28 || sel === 30) {
                const s = sub[1] || '';
                items.push(`${sub[0] || ''}${s.length > 1 ? `_{${s}}` : `_${s}`}`);
              } else {
                items.push(sub.join(''));
              }
            } else if (rec === 4) {
              p += 2;
              items.push(parseV3Slots(depth + 1).join(' '));
            } else if (rec === 6) {
              p += 1;
            } else if (rec >= 9 && rec <= 14) {
              if (rec === 9) p += 2;
            } else {
              break;
            }
          }
          return items;
        };
        return parseV3Slots(0).join('').replace(/\s+/g, ' ').trim();
      }
    } catch {}
    return '';
  }

  function decodeWmfMathText(wmfBytes) {
    try {
      if (!wmfBytes || wmfBytes.length < 22) return '';
      const dv = new DataView(wmfBytes.buffer, wmfBytes.byteOffset, wmfBytes.byteLength);
      let pos = dv.getUint32(0, true) === 0x9AC6CDD7 ? 22 : 0;
      if (pos + 18 > wmfBytes.length) return '';
      const hdrSizeWords = dv.getUint16(pos + 2, true);
      pos += hdrSizeWords * 2;
      const pieces = [];
      const latinDec = new TextDecoder('latin1');
      while (pos + 6 <= wmfBytes.length) {
        const sizeWords = dv.getUint32(pos, true);
        const fn = dv.getUint16(pos + 4, true);
        if (sizeWords < 3 || pos + sizeWords * 2 > wmfBytes.length) break;
        if (fn === 0) break;
        if (fn === 0x0521 && pos + 8 <= wmfBytes.length) {
          const strLen = dv.getUint16(pos + 6, true);
          const pad = strLen + (strLen % 2);
          const txt = latinDec.decode(wmfBytes.subarray(pos + 8, pos + 8 + strLen)).replace(/[\x00-\x1f]/g, '').trim();
          const yOff = pos + 8 + pad;
          const y = yOff + 2 <= pos + sizeWords * 2 ? dv.getInt16(yOff, true) : pieces.length * 100;
          if (txt) pieces.push({ y, txt });
        } else if (fn === 0x0A32 && pos + 14 <= wmfBytes.length) {
          const y = dv.getInt16(pos + 6, true);
          const strLen = dv.getUint16(pos + 10, true);
          const opt = dv.getUint16(pos + 12, true);
          const strOff = pos + 14 + (opt ? 8 : 0);
          if (strOff + strLen <= pos + sizeWords * 2) {
            const txt = latinDec.decode(wmfBytes.subarray(strOff, strOff + strLen)).replace(/[\x00-\x1f]/g, '').trim();
            if (txt) pieces.push({ y, txt });
          }
        }
        pos += sizeWords * 2;
      }
      if (!pieces.length) return '';
      pieces.sort((a, b) => a.y - b.y);
      const lines = [];
      pieces.forEach(item => {
        const last = lines[lines.length - 1];
        if (last && Math.abs(last.y - item.y) <= 25) last.txt += item.txt;
        else lines.push({ y: item.y, txt: item.txt });
      });
      if (lines.length === 2 && lines[0].txt && lines[1].txt) {
        return `${lines[0].txt}/${lines[1].txt}`;
      }
      return lines.map(l => l.txt).join(' ').trim();
    } catch {}
    return '';
  }

  async function extractDocxOleMathMap(arrayBuffer) {
    const ridToMath = {};
    try {
      const files = await readDocxZipEntries(arrayBuffer, name =>
        name === 'word/_rels/document.xml.rels' ||
        /^word\/embeddings\/oleObject\d+\.bin$/i.test(name) ||
        /^word\/media\/image\d+\.wmf$/i.test(name)
      );
      const relsRaw = files['word/_rels/document.xml.rels'];
      if (!relsRaw) return ridToMath;
      const relsXml = new TextDecoder('utf-8').decode(relsRaw);
      const relDom = new DOMParser().parseFromString(relsXml, 'application/xml');
      Array.from(relDom.getElementsByTagName('Relationship')).forEach(rel => {
        const id = rel.getAttribute('Id') || '';
        const target = String(rel.getAttribute('Target') || '').replace(/^\/+/, '');
        const fullPath = target.startsWith('word/') ? target : `word/${target}`;
        const raw = files[fullPath];
        if (!id || !raw) return;
        if (fullPath.endsWith('.bin')) {
          const eq = readOleEquationNativeStream(raw);
          const decoded = decodeMtefEquationStream(eq);
          if (decoded) ridToMath[id] = decoded;
        } else if (fullPath.endsWith('.wmf')) {
          const decodedWmf = decodeWmfMathText(raw);
          if (decodedWmf) ridToMath[id] = decodedWmf;
        }
      });
    } catch {}
    return ridToMath;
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
      const mU = c.match(/^([A-D])[\.\)](?:\s+\S|\s*$)/);
      if (mU) {
        upperHits += 1;
        upperLetters.add(mU[1]);
      }
      const mL = c.match(/^([a-d])[\.\)](?:\s+\S|\s*$)/);
      if (mL) {
        lowerHits += 1;
        lowerLetters.add(mL[1]);
      }
    });
    if (upperLetters.size >= 3 && upperHits === nonEmpty.length) return true;
    if (lowerLetters.size >= 3 && lowerHits === nonEmpty.length) return true;
    return false;
  }

  function resolveDocxObjectMathText(objNode, oleMathMap) {
    if (!objNode || !oleMathMap) return '';
    const oleEl = objNode.getElementsByTagNameNS('*', 'OLEObject')[0];
    if (oleEl) {
      const rid = oleEl.getAttribute('r:id') || oleEl.getAttribute('id') || '';
      if (rid && oleMathMap[rid]) return oleMathMap[rid];
    }
    const imgEl = objNode.getElementsByTagNameNS('*', 'imagedata')[0];
    if (imgEl) {
      const rid = imgEl.getAttribute('r:id') || imgEl.getAttribute('id') || imgEl.getAttribute('r:embed') || '';
      if (rid && oleMathMap[rid]) return oleMathMap[rid];
    }
    return '';
  }

  function getDocxMathNodeText(mNode) {
    if (!mNode) return '';
    if (mNode.nodeType === 3) return mNode.nodeValue || '';
    if (mNode.nodeType !== 1) return '';
    const ln = mNode.localName || mNode.nodeName.split(':').pop();
    if (ln === 'f') {
      const kids = Array.from(mNode.children);
      const numEl = kids.find(c => (c.localName || c.nodeName.split(':').pop()) === 'num');
      const denEl = kids.find(c => (c.localName || c.nodeName.split(':').pop()) === 'den');
      const nTxt = getDocxMathNodeText(numEl).trim();
      const dTxt = getDocxMathNodeText(denEl).trim();
      return (nTxt || dTxt) ? `${nTxt}/${dTxt}` : '';
    }
    if (ln === 'sSup') {
      const kids = Array.from(mNode.children);
      const baseEl = kids.find(c => (c.localName || c.nodeName.split(':').pop()) === 'e');
      const supEl = kids.find(c => (c.localName || c.nodeName.split(':').pop()) === 'sup');
      const bTxt = getDocxMathNodeText(baseEl);
      const sTxt = getDocxMathNodeText(supEl).trim();
      return sTxt ? `${bTxt}${sTxt.length > 1 ? `^{${sTxt}}` : `^${sTxt}`}` : bTxt;
    }
    if (ln === 'sSub') {
      const kids = Array.from(mNode.children);
      const baseEl = kids.find(c => (c.localName || c.nodeName.split(':').pop()) === 'e');
      const subEl = kids.find(c => (c.localName || c.nodeName.split(':').pop()) === 'sub');
      const bTxt = getDocxMathNodeText(baseEl);
      const sTxt = getDocxMathNodeText(subEl).trim();
      return sTxt ? `${bTxt}${sTxt.length > 1 ? `_{${sTxt}}` : `_${sTxt}`}` : bTxt;
    }
    if (ln === 't') return mNode.textContent || '';
    return Array.from(mNode.childNodes).map(getDocxMathNodeText).join('');
  }

  function extractDocxCellRichText(tcNode, oleMathMap) {
    let out = '';
    const walkCell = node => {
      if (!node || node.nodeType !== 1) return;
      const ln = node.localName || node.nodeName.split(':').pop();
      if (ln === 'Fallback') return;
      if (ln === 'oMath' || ln === 'oMathPara') {
        out += getDocxMathNodeText(node);
        return;
      }
      if (ln === 'object') {
        const mTxt = resolveDocxObjectMathText(node, oleMathMap);
        if (mTxt) out += ` ${mTxt} `;
        return;
      }
      if (ln === 't') {
        out += node.textContent || '';
        return;
      }
      Array.from(node.children).forEach(walkCell);
      if (ln === 'p') out += ' ';
    };
    walkCell(tcNode);
    return out.replace(/\s+/g, ' ').trim();
  }

  function buildWordTableHtmlFromDocxNode(tblNode, oleMathMap) {
    const trs = Array.from(tblNode.getElementsByTagNameNS('*', 'tr'));
    if (trs.length < 2) return '';
    const rawTexts = Array.from(tblNode.getElementsByTagNameNS('*', 'tc')).map(tc => extractDocxCellRichText(tc, oleMathMap));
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

  function detectDocumentSectionPart(lineText) {
    const t = String(lineText || '').replace(/\s+/g, ' ').trim();
    if (!t || t.length > 140) return 0;
    // Bắt buộc kiểm tra TỰ LUẬN trước (vì đề cương hay ghi "II. PHẦN TỰ LUẬN" hoặc "IV. TỰ LUẬN")
    if (/^(?:(?:PHẦN|Phần)\s*(?:I|II|III|IV|V|\d+)|I{1,3}|IV|V|[A-D])?[\.\:\-\s]*(?:PHẦN\s*)?TỰ\s*LUẬN\b/i.test(t) ||
        /^(?:PHẦN|Phần)\s*(?:IV|4)\b/i.test(t)) {
      return 4;
    }
    const pm = t.match(/^(?:PHẦN|Phần)\s*(I|II|III|IV|1|2|3|4)\b/i);
    if (pm) {
      const tok = pm[1].toUpperCase();
      if (tok === 'II' || tok === '2') return 2;
      if (tok === 'III' || tok === '3') return 3;
      if (tok === 'IV' || tok === '4') return 4;
      return 1;
    }
    if (/^(?:[A-D]\.|I)[\.\:\-\s]*(?:TRẮC\s*NGHIỆM\s*(?:NHIỀU\s*LỰA\s*CHỌN|KHÁCH\s*QUAN)|NHIỀU\s*PHƯƠNG\s*ÁN\s*LỰA\s*CHỌN)/i.test(t)) return 1;
    if (/^(?:[A-D]\.|II|I)[\.\:\-\s]*(?:TRẮC\s*NGHIỆM\s*)?ĐÚNG\s*[\/\-]?\s*SAI\b/i.test(t)) return 2;
    if (/^(?:[A-D]\.|III|II|I)[\.\:\-\s]*(?:TRẮC\s*NGHIỆM\s*)?TRẢ\s*LỜI\s*NGẮN\b/i.test(t)) return 3;
    return 0;
  }

  function normalizeStemForSlotMatch(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/\[\[MARKED:[^\]]+\]\]/g, '')
      .replace(/^(?:câu|bài)\s+\d{1,3}\s*[\.\:\-\)]?\s*/i, '')
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function isStandaloneSubheadingLine(lineText) {
    const t = String(lineText || '').replace(/\s+/g, ' ').trim();
    if (!t || t.length > 100) return false;
    if (/[?？]/.test(t)) return false;
    if (/^(?:[A-D]|I{1,3}|IV|\d+)[\.\:\)]\s*(?:MỘT\s+SỐ\s+CÂU\s+HỎI|CÂU\s+HỎI\s+(?:ÔN\s+TẬP|THAM\s+KHẢO|TỰ\s+LUẬN|TRẮC\s+NGHIỆM)|KIẾN\s+THỨC\s+(?:TRỌNG\s+TÂM|CẦN\s+NHỚ)|NỘI\s+DUNG\s+ÔN\s+TẬP|LÝ\s+THUYẾT|BÀI\s+TẬP)/i.test(t)) {
      return true;
    }
    if (/^(?:CHỦ\s+ĐỀ|Chủ\s+đề|CHƯƠNG|Chương|MỤC\s+LỤC)\s+[A-ZÀ-Ỹ\dIVX]+/i.test(t) && t.split(/\s+/).length <= 14) {
      return true;
    }
    // Tiêu đề in hoa dạng "A. KIẾN THỨC CƠ BẢN", "B. MỘT SỐ CÂU HỎI THAM KHẢO" (không có viết thường)
    if (/^(?:[A-D]|I{1,3}|IV)[\.\:\)]\s+[A-ZÀ-ỸĐ0-9\s,\-\/–:]{4,}$/.test(t) && !/[a-zà-ỹđ]/.test(t)) {
      return true;
    }
    return false;
  }

  function isShortTopicHeadingLine(headerKeyword, bodyText) {
    const clean = String(bodyText || '').replace(/\[\[MARKED:[^\]]+\]\]/g, '').trim();
    if (!clean) return true;
    const hasOptionsOrStmts = /(?:^|\s|\n)[A-D][\.\)]\s+/.test(clean) || /(?:^|\n)\s*(?:[a-d][\.\)]|I{1,3}|IV)\s*[\.\)]\s+/.test(clean);
    if (hasOptionsOrStmts) return false;
    if (/[?？]|Đáp\s*án(?:\s+là)?\s*[:\.]|Hướng\s*dẫn\s*[:\.]/i.test(clean)) return false;
    if (/\|.+\|/.test(clean)) return false;

    const meaningfulLines = clean
      .split('\n')
      .map(l => l.trim())
      .filter(l => l && detectDocumentSectionPart(l) === 0 && !isStandaloneSubheadingLine(l));
    if (!meaningfulLines.length) return true;

    const firstLine = meaningfulLines[0];
    const wordCount = firstLine.split(/\s+/).filter(Boolean).length;
    const hasActionVerb = /\b(hãy|trình\s*bày|nêu|phân\s*biệt|so\s*sánh|giải\s*thích|tại\s*sao|vì\s*sao|chứng\s*minh|mô\s*tả|viết|tính|xác\s*định|vẽ|lập\s*bảng|cho\s*biết|kể\s*tên|định\s*nghĩa)\b/i.test(meaningfulLines.join(' '));
    if (/^bài$/i.test(String(headerKeyword || '').trim()) && wordCount <= 14 && !hasActionVerb) return true;
    if (wordCount <= 12 && meaningfulLines.length === 1 && !hasActionVerb) return true;
    return false;
  }

  async function extractDocxMediaMap(arrayBuffer, oleMathMap = null) {
    try {
      const files = await readDocxZipEntries(arrayBuffer, fileName =>
        fileName === 'word/document.xml' ||
        fileName === 'word/_rels/document.xml.rels' ||
        /^word\/media\/.+\.(png|jpe?g|gif|webp)$/i.test(fileName)
      );
      const dec = new TextDecoder('utf-8');
      const docXml = files['word/document.xml'] ? dec.decode(files['word/document.xml']) : '';
      const relsXml = files['word/_rels/document.xml.rels'] ? dec.decode(files['word/_rels/document.xml.rels']) : '';
      if (!docXml || !relsXml) return { byPartNum: {}, ordered: [], tablesByPartNum: {}, tablesOrdered: [] };
      const relDom = new DOMParser().parseFromString(relsXml, 'application/xml');
      const ridToDataUrl = {};
      Array.from(relDom.getElementsByTagName('Relationship')).forEach(rel => {
        const id = rel.getAttribute('Id') || '';
        const target = String(rel.getAttribute('Target') || '').replace(/^\/+/, '');
        const fullPath = target.startsWith('word/') ? target : `word/${target}`;
        const raw = files[fullPath];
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
      let curSlot = null;
      const blocks = [];
      const byPartNum = {};
      const ordered = [];
      const tablesByPartNum = {};
      const tablesOrdered = [];
      const handleParagraph = p => {
        const txt = Array.from(p.getElementsByTagNameNS('*', 't')).map(t => t.textContent || '').join('').trim();
        const secPart = detectDocumentSectionPart(txt);
        if (secPart > 0) {
          curPart = secPart;
          curQNum = 0;
          curSlot = null;
        }
        const mQ = txt.match(/^(Câu|Bài)\s*(\d{1,3})\s*[\.\:\-\)]?\s*([\s\S]*)$/i);
        if (mQ) {
          const isHeading = isShortTopicHeadingLine(mQ[1], mQ[2] || '');
          if (!isHeading) {
            curQNum = Number(mQ[2]);
            curSlot = {
              idx: blocks.length,
              part: curPart,
              qNum: curQNum,
              rawTexts: [mQ[3] || ''],
              stemNorm: normalizeStemForSlotMatch(mQ[3] || ''),
              images: [],
              tables: []
            };
            blocks.push(curSlot);
          } else {
            curSlot = null;
          }
        } else if (curSlot && txt && !/^(?:[A-D]|[a-d]|I{1,3}|IV)[\.\)]\s/.test(txt)) {
          curSlot.rawTexts.push(txt);
          curSlot.stemNorm = normalizeStemForSlotMatch(curSlot.rawTexts.join(' ').slice(0, 260));
        }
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
            if (curSlot && !curSlot.images.includes(dataUrl)) {
              curSlot.images.push(dataUrl);
            }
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
          const tblHtml = buildWordTableHtmlFromDocxNode(node, oleMathMap);
          if (tblHtml) {
            tablesOrdered.push({ part: curPart, qNum: curQNum, html: tblHtml });
            if (curSlot) {
              curSlot.tables.push(tblHtml);
            }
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
      return { blocks, byPartNum, ordered, tablesByPartNum, tablesOrdered };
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

  function parseDocxXmlToMarkedText(xmlText, oleMathMap = null) {
    const dom = new DOMParser().parseFromString(xmlText, 'application/xml');
    const bodyEl = dom.getElementsByTagNameNS('*', 'body')[0];
    const topNodes = bodyEl ? Array.from(bodyEl.children) : Array.from(dom.getElementsByTagNameNS('*', 'p'));
    const lines = [];

    const pushParagraph = p => {
      let lineText = '';
      let hasRed = false;
      let hasUnderline = false;
      const markedSegments = [];

      const walkRunOrMath = node => {
        if (!node || node.nodeType !== 1) return;
        const ln = node.localName || node.nodeName.split(':').pop();
        if (ln === 'Fallback') return;
        if (ln === 'oMath' || ln === 'oMathPara') {
          lineText += getDocxMathNodeText(node);
          return;
        }
        if (ln === 'object') {
          const objTxt = resolveDocxObjectMathText(node, oleMathMap);
          if (objTxt) lineText += ` ${objTxt} `;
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
          const objTexts = Array.from(node.getElementsByTagNameNS('*', 'object'))
            .map(o => resolveDocxObjectMathText(o, oleMathMap))
            .filter(Boolean);
          const tabs = node.getElementsByTagNameNS('*', 'tab').length;
          let chunk = texts.join('');
          if (objTexts.length) chunk += (chunk ? ' ' : '') + objTexts.join(' ');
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
        const cellTextsAll = tcsAll.map(tc => extractDocxCellRichText(tc, oleMathMap));
        const isContainerOrChoices = isChoiceLayoutCells(cellTextsAll) || cellTextsAll.some(c => /^\s*(?:Câu|Bài)\s+\d+/i.test(c));
        if (isContainerOrChoices) {
          tcsAll.forEach(tc => {
            Array.from(tc.getElementsByTagNameNS('*', 'p')).forEach(pushParagraph);
          });
        } else {
          const rows = Array.from(node.getElementsByTagNameNS('*', 'tr'));
          rows.forEach(tr => {
            const cells = Array.from(tr.getElementsByTagNameNS('*', 'tc')).map(tc => extractDocxCellRichText(tc, oleMathMap));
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

    // Chèn marker đánh dấu tô đỏ/gạch chân theo ngữ cảnh Phần I (MCQ) hoặc Phần II (Đúng/Sai dùng a-d, A-D hoặc I-IV)
    const ctx = { curPart: 0, inTfQuestion: false };
    const plainLines = lines.map(l => annotateMarkedLineWithContext(l, ctx));
    return plainLines.join('\n');
  }

  function annotateMarkedLineWithContext(l, ctx) {
    const text = l.text;
    const secPart = detectDocumentSectionPart(text);
    if (secPart > 0) {
      ctx.curPart = secPart;
      ctx.inTfQuestion = false;
    } else if (/^\s*(?:Câu|Bài)\s+\d+/i.test(text)) {
      ctx.inTfQuestion = /(?:đúng\s*(?:hay|hoặc)\s*sai|mỗi\s*(?:nhận\s*định|mệnh\s*đề|phát\s*biểu)|các\s*nhận\s*định\s*sau)/i.test(text);
    } else if (/(?:đúng\s*(?:hay|hoặc)\s*sai|mỗi\s*(?:nhận\s*định|mệnh\s*đề|phát\s*biểu)|các\s*nhận\s*định\s*sau)/i.test(text)) {
      ctx.inTfQuestion = true;
    }

    if (!l.markedSegments || !l.markedSegments.length) return text;
    const isTfCtx = ctx.curPart === 2 || ctx.inTfQuestion;
    if (/^([a-d])[\.\)]\s+/.test(text) && l.isMarked) {
      return `${text} [[MARKED:Đ]]`;
    }
    if (isTfCtx && /^(?:[A-D]|I{1,3}|IV)[\.\)]\s+/.test(text) && l.isMarked) {
      return `${text} [[MARKED:Đ]]`;
    }
    const hitLetters = [];
    l.markedSegments.forEach(seg => {
      const m = seg.match(/^([A-Da-d])(?:[\.\)]|$)/);
      if (m) hitLetters.push(m[1]);
    });
    if (hitLetters.length === 1) {
      if (isTfCtx || /^[a-d]$/.test(hitLetters[0])) return `${text} [[MARKED:Đ]]`;
      return `${text} [[MARKED:${hitLetters[0].toUpperCase()}]]`;
    }
    const mLine = text.match(/^([A-D])[\.\)]\s+/);
    if (mLine && l.isMarked) {
      return `${text} [[MARKED:${isTfCtx ? 'Đ' : mLine[1]}]]`;
    }
    return text;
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
    const htmlCtx = { curPart: 0, inTfQuestion: false };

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
        outLines.push(annotateMarkedLineWithContext({
          text: clean,
          markedSegments: curMarked,
          isMarked: curMarked.length > 0
        }, htmlCtx));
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
      .replace(/\r/g, '\n');
    const { map: trailingKeyMap, bodyText } = parseTrailingAnswerKey(cleaned);

    // Quét theo dòng để giữ chính xác ngữ cảnh PHẦN (I=1, II=2, III=3, IV/TỰ LUẬN=4) và không làm tiêu đề phần dính vào câu trước
    const rawLines = bodyText.split('\n');
    const itemBlocks = [];
    let activePart = 0;
    let currentItem = null;

    rawLines.forEach(rawLine => {
      const trimmedLine = rawLine.trim();
      const secPart = detectDocumentSectionPart(trimmedLine);
      if (secPart > 0) {
        activePart = secPart;
        return;
      }
      if (isStandaloneSubheadingLine(trimmedLine)) return;
      const qStart = trimmedLine.match(/^(Câu|Bài)\s+(\d{1,3})\s*[\.\:\-]\s*([\s\S]*)$/i);
      if (qStart) {
        currentItem = {
          sectionPart: activePart,
          headerKw: qStart[1],
          qNum: Number(qStart[2]),
          lines: [qStart[3] || '']
        };
        itemBlocks.push(currentItem);
      } else if (currentItem) {
        currentItem.lines.push(rawLine);
      }
    });

    const romanToLower = tok => ({ I: 'a', II: 'b', III: 'c', IV: 'd' }[String(tok || '').toUpperCase()] || String(tok || '').toLowerCase());
    const questions = [];

    itemBlocks.forEach((blk, idx) => {
      const qNum = blk.qNum;
      let rest = blk.lines.join('\n').trim();
      if (isShortTopicHeadingLine(blk.headerKw, rest)) return;

      // Trích marker tô đỏ/gạch chân [[MARKED:A]] (giữ lại set cho trường hợp Đúng/Sai dùng A/B/C/D)
      let markedLetter = null;
      const markedUpperSet = new Set();
      const hasRomanTfLines = /(?:^|\n)\s*I\.\s+[\s\S]*\n\s*II\.\s+[\s\S]*\n\s*III\.\s+/m.test(rest);
      const isTfStemHint = blk.sectionPart === 2 ||
        hasRomanTfLines ||
        /(?:đúng\s*(?:hay|hoặc)\s*sai|mỗi\s*(?:nhận\s*định|mệnh\s*đề|phát\s*biểu)|các\s*nhận\s*định\s*sau)/i.test(rest) ||
        /\[\[MARKED:Đ\]\]/.test(rest);
      rest = rest.replace(/\[\[MARKED:([A-D])\]\]/g, (_, lt) => {
        const up = lt.toUpperCase();
        if (!markedLetter) markedLetter = up;
        markedUpperSet.add(up);
        return isTfStemHint ? '[[MARKED:Đ]]' : '';
      }).trim();

      // Trích "Lời giải:" / "Giải thích:" / "Đáp án:" nội tuyến nếu có
      let inlineExplain = '';
      let inlineAnswerRaw = '';
      const expMatch = rest.match(/\n\s*(?:Lời giải|Giải thích|HD|Hướng dẫn(?:\s+chấm)?)\s*[:\.]\s*([\s\S]*)$/i);
      if (expMatch) {
        inlineExplain = expMatch[1].trim();
        rest = rest.slice(0, expMatch.index).trim();
      }
      const ansMatch = rest.match(/\n\s*(?:Đáp án(?:\s+là)?|ĐA|Key)\s*[:\.]\s*([^\n]+)$/i);
      if (ansMatch) {
        inlineAnswerRaw = ansMatch[1].trim();
        rest = rest.slice(0, ansMatch.index).trim();
      }

      // Kiểm tra dạng 1: MCQ (có A. ... B. ... C. ... D. ... và không phải câu Đúng/Sai)
      const mcqSplit = (blk.sectionPart !== 2 && !/(?:đúng\s*(?:hay|hoặc)\s*sai|mỗi\s*(?:nhận\s*định|mệnh\s*đề|phát\s*biểu))/i.test(rest) && !hasRomanTfLines)
        ? rest.split(/(?:^|\s|\n)([A-D])[\.\)]\s+/)
        : [];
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
            _docPart: blk.sectionPart || 1,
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

      // Kiểm tra dạng 2: Trắc nghiệm Đúng/Sai (a..d, A..D hoặc I..IV khi ở Phần II / câu Đúng-Sai)
      const tfSplit = rest.split(isTfStemHint ? /(?:^|\n)\s*(I{1,3}|IV|[a-dA-D])[\)\.]\s+/ : /(?:^|\n)\s*([a-d])[\)\.]\s+/);
      if (tfSplit.length >= 7) {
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
          const letter = romanToLower(tfSplit[i]);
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
            _docPart: blk.sectionPart || 2,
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

      // Kiểm tra dạng 4: Câu Tự luận (nằm trong PHẦN TỰ LUẬN / PHẦN IV và không có đáp án số riêng)
      const boxInfo = detectTrailingAnswerBox(rest);
      const numInline = inlineAnswerRaw.match(/^(-?\d+(?:[\.,]\d+)?)(?:\s*\(([^)]+)\))?/);
      const hasNumericKey = Boolean(numInline || (boxInfo && boxInfo.boxNumber !== null));
      if (blk.sectionPart === 4 && !hasNumericKey) {
        const essayAns = inlineExplain || inlineAnswerRaw || '';
        questions.push({
          id: `doc_q_${qNum}_${idx}`,
          qNum,
          _docPart: 4,
          type: 'essay',
          chapter: guessChapterFromText(rest, g),
          question: rest,
          explanation: essayAns,
          needsAiSolve: false,
          needsAiExplain: !essayAns
        });
        return;
      }

      // Kiểm tra dạng 3: Trả lời ngắn (đáp án là con số)
      let numAns = null;
      if (numInline) {
        numAns = Number(numInline[1].replace(',', '.'));
        if (!inlineExplain && numInline[2]) inlineExplain = numInline[2].trim();
      } else if (boxInfo && boxInfo.boxNumber !== null) {
        numAns = boxInfo.boxNumber;
      } else if (trailingKeyMap[qNum] && trailingKeyMap[qNum].type === 'short') numAns = trailingKeyMap[qNum].answer;

      const shortObj = {
        id: `doc_q_${qNum}_${idx}`,
        qNum,
        _docPart: blk.sectionPart || 3,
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

  const BIO_GRADE_KEYWORDS = {
    10: [
      'thành phần hóa học của tế bào', 'nguyên tố đại lượng', 'nguyên tố vi lượng', 'carbohydrate', 'monosaccharide',
      'polysaccharide', 'phospholipid', 'nucleic acid', 'tế bào nhân sơ', 'tế bào nhân thực', 'màng sinh chất',
      'lưới nội chất', 'bộ máy golgi', 'lysosome', 'khung xương tế bào', 'ti thể', 'lục lạp', 'thành tế bào',
      'vận chuyển thụ động', 'vận chuyển chủ động', 'thẩm thấu', 'co nguyên sinh', 'enzyme', 'trung tâm hoạt động',
      'hô hấp tế bào', 'đường phân', 'chu trình krebs', 'chuỗi truyền electron', 'lên men', 'quang hợp',
      'pha sáng', 'pha tối', 'chu trình calvin', 'chu kì tế bào', 'nguyên phân', 'giảm phân'
    ],
    11: [
      'lông hút', 'đai caspary', 'mạch gỗ', 'mạch rây', 'thoát hơi nước', 'khí khổng', 'đồng hóa nitrogen',
      'cố định đạm', 'cố định nitrogen', 'hệ tuần hoàn', 'tuần hoàn hở', 'tuần hoàn kín', 'chu kì tim',
      'huyết áp', 'nút xoang nhĩ', 'hệ hô hấp', 'ống khí', 'mang cá', 'phế nang', 'tiêu hóa ở động vật',
      'miễn dịch không đặc hiệu', 'miễn dịch đặc hiệu', 'kháng nguyên', 'kháng thể', 'tế bào b', 'tế bào t',
      'cân bằng nội môi', 'hormone thực vật', 'auxin', 'gibberellin', 'cytokinin', 'ethylene', 'abscisic',
      'hướng động', 'ứng động', 'xinap', 'synapse', 'điện thế nghỉ', 'điện thế hoạt động', 'cung phản xạ', 'tập tính'
    ],
    12: [
      'tái bản dna', 'nhân đôi dna', 'phiên mã', 'dịch mã', 'mã di truyền', 'bộ ba đối mã', 'anticodon',
      'operon lac', 'vùng vận hành', 'điều hòa biểu hiện gene', 'đột biến gene', 'đột biến điểm',
      'công nghệ dna tái tổ hợp', 'plasmid', 'nucleosome', 'nhiễm sắc thể', 'mendel', 'quy luật phân li',
      'phân li độc lập', 'tương tác gene', 'liên kết gene', 'hoán vị gene', 'tần số hoán vị', 'morgan',
      'di truyền giới tính', 'liên kết với giới tính', 'di truyền ngoài nhân', 'ti thể', 'cây hoa phấn', 'correns',
      'thể lệch bội', 'thể đa bội', 'thể tam bội', 'thể tứ bội', 'thể một', 'thể ba', 'thường biến',
      'di truyền học quần thể', 'vốn gene', 'tần số allele', 'hardy-weinberg', 'quần thể tự thụ phấn', 'phả hệ'
    ]
  };

  function analyzeSourceGradeAndSubject(text = '', filename = '') {
    const fname = String(filename || '').toLowerCase();
    const raw = String(text || '');
    const headSample = `${fname}\n${raw.slice(0, 2200)}`.toLowerCase();
    const fullLower = raw.slice(0, 45000).toLowerCase();

    const checkExplicitGrade = (str, g) => {
      const pats = [
        new RegExp(`(?:môn\\s*sinh(?:\\s*học)?|sinh\\s*học|sinh|sh|khối|lớp|hk\\s*1|hk\\s*2|hk1|hk2|k[ìy]\\s*[12]|de[\\s_\\-]*thi|de[\\s_\\-]*cuong|on[\\s_\\-]*tap)[\\s_\\-:]*k?${g}\\b`, 'i'),
        new RegExp(`(?:^|[\\s_\\-\\(\\[])k${g}(?=[\\s_\\-\\.\\)\\]]|$)`, 'i'),
        new RegExp(`\\bsinh\\s*${g}\\b`, 'i')
      ];
      return pats.some(re => re.test(str));
    };

    const explicitHits = [10, 11, 12].filter(g => checkExplicitGrade(headSample, g));
    if (explicitHits.length === 1) {
      return {
        detectedGrade: explicitHits[0],
        confidence: 'high',
        isNonBiology: false,
        nonBiologySubject: '',
        reason: `Tiêu đề/tên file ghi rõ Sinh học ${explicitHits[0]}`,
        scores: { 10: 0, 11: 0, 12: 0 }
      };
    }

    const scores = { 10: 0, 11: 0, 12: 0 };
    const matchedSamples = { 10: [], 11: [], 12: [] };
    [10, 11, 12].forEach(g => {
      BIO_GRADE_KEYWORDS[g].forEach(kw => {
        if (fullLower.includes(kw)) {
          scores[g] += 1;
          if (matchedSamples[g].length < 4) matchedSamples[g].push(kw);
        }
      });
    });

    const totalBioHits = scores[10] + scores[11] + scores[12];
    if (totalBioHits <= 1 && raw.trim().length >= 80) {
      const nonBioChecks = [
        { subj: 'Hóa học', re: /\b(?:mol|este|hydrocarbon|axit\s*cacboxylic|kim\s*loại\s*kiềm|oxi\s*hóa|khử|chất\s*điện\s*li|phản\s*ứng\s*hóa\s*học|dung\s*dịch\s*hcl|naoh|fe2o3|cuo)\b/gi },
        { subj: 'Vật lí', re: /\b(?:điện\s*trở|cường\s*độ\s*dòng\s*điện|dao\s*động\s*điều\s*hòa|con\s*lắc\s*lò\s*xo|bước\s*sóng|từ\s*trường|hiệu\s*điện\s*thế|vận\s*tốc\s*góc|quang\s*phổ)\b/gi },
        { subj: 'Toán học', re: /\b(?:nguyên\s*hàm|tích\s*phân|đạo\s*hàm|hàm\s*số\s*bậc|phương\s*trình\s*mặt\s*phẳng|vectơ|bất\s*phương\s*trình|khối\s*chóp|lăng\s*trụ)\b/gi },
        { subj: 'Tiếng Anh', re: /\b(?:choose\s+the\s+best\s+answer|read\s+the\s+following\s+passage|closest\s+in\s+meaning|underlined\s+part|mark\s+the\s+letter)\b/gi },
        { subj: 'Ngữ văn / Lịch sử / Địa lí', re: /\b(?:tác\s*phẩm\s*văn\s*học|biện\s*pháp\s*tu\s*từ|chiến\s*dịch\s*điện\s*biên|cách\s*mạng\s*tháng\s*tám|vùng\s*kinh\s*tế\s*trọng\s*điểm|đồng\s*bằng\s*sông\s*hồng)\b/gi }
      ];
      for (const chk of nonBioChecks) {
        const m = fullLower.match(chk.re);
        if (m && m.length >= 2) {
          return {
            detectedGrade: 0,
            confidence: 'high',
            isNonBiology: true,
            nonBiologySubject: chk.subj,
            reason: `Không thấy thuật ngữ Sinh học; phát hiện nhiều từ khóa của môn ${chk.subj} (${m.slice(0, 3).join(', ')})`,
            scores
          };
        }
      }
    }

    const ranked = [10, 11, 12].map(g => ({ g, s: scores[g] })).sort((a, b) => b.s - a.s);
    const best = ranked[0];
    const second = ranked[1];
    if (best.s >= 3 && best.s >= second.s * 1.6) {
      return {
        detectedGrade: best.g,
        confidence: best.s >= 6 ? 'high' : 'medium',
        isNonBiology: false,
        nonBiologySubject: '',
        reason: `Từ khóa chuyên môn nổi bật của Sinh học ${best.g}: ${matchedSamples[best.g].join(', ')}`,
        scores
      };
    }

    return {
      detectedGrade: 0,
      confidence: 'low',
      isNonBiology: false,
      nonBiologySubject: '',
      reason: '',
      scores
    };
  }

  function detectGradeFromTextOrFilename(text = '', filename = '') {
    return analyzeSourceGradeAndSubject(text, filename).detectedGrade || 0;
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
    },
    // Dạng 4: Câu hỏi Tự luận (thuộc mục PHẦN TỰ LUẬN / PHẦN IV)
    {
      "type": "essay",
      "chapter": 1,
      "question": "Nội dung câu hỏi tự luận (không bao gồm các dòng tiêu đề mục ngắn)...",
      "explanation": "Hướng dẫn chấm / Đáp án gợi ý ngắn gọn theo từng ý chính"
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
- GIỮ NGUYÊN 100% NGUYÊN VĂN câu hỏi, phương án (A/B/C/D) và các ý (a, b, c, d) trong tài liệu nguồn. TUYỆT ĐỐI KHÔNG tự ý sửa đổi câu chữ gốc, kể cả khi nghi ngờ đề gốc gõ nhầm (ví dụ: câu có chủ ý viết sai để bẫy học sinh như "1 cặp thừa 2 NST"). BỎ QUA các dòng tiêu đề mục lục/bài học ngắn (VD: "Bài 1: Hô hấp ở động vật", "II. PHẦN TỰ LUẬN"). TUYỆT ĐỐI KHÔNG biến tiêu đề bài học thành câu hỏi!
- QUY ƯỚC TÔ ĐỎ / GẠCH CHÂN TRONG ĐỀ:
  + Với dạng 1 (mcq): phương án có [[MARKED:A]] (hoặc B, C, D) là đáp án đúng giáo viên đã đánh dấu sẵn.
  + Với dạng 2 (tf — kể cả dùng a/b/c/d hoặc A/B/C/D): ý có [[MARKED:Đ]] là ĐÚNG (true); nếu trong câu đã có ít nhất 1 ý [[MARKED:Đ]], các ý còn lại không có đánh dấu là SAI (false).
  + LUÔN lấy đáp án tô đỏ theo quy ước trên làm giá trị chính (answer / statements[].answer) và XÓA bỏ thẻ [[MARKED:...]] khỏi text đầu ra.
- ĐÁNH GIÁ CHÉO & ĐỀ XUẤT CHỈNH SỬA: Sau khi giữ nguyên văn + đáp án tô đỏ gốc, hãy tự đánh giá chuyên môn (kết hợp xem hình ảnh/bảng số liệu đính kèm nếu có). Nếu phát hiện đáp án tô đỏ có vẻ nhầm hoặc câu chữ đề gốc có dấu hiệu gõ nhầm/mâu thuẫn dữ liệu bảng/hình, KHÔNG được tự ý sửa vào câu chính mà hãy ghi đề xuất vào trường "reviewSuggestion" để giáo viên xem xét duyệt.
- QUAN TRỌNG VỀ BẢNG SỐ LIỆU: Nếu câu hỏi có bảng số liệu (kể cả bảng bị ngắt qua 2 trang), TUYỆT ĐỐI KHÔNG tóm tắt thành văn xuôi! Hãy giữ nguyên toàn bộ các hàng/cột của bảng dưới dạng Markdown table (| Cột 1 | Cột 2 | ... |) ngay trong trường "question".
- CÔNG THỨC SINH HỌC & TOÁN HỌC: TUYỆT ĐỐI KHÔNG xuất mã LaTeX thô (\frac{...}{...}, \(...\), $...$, \times). Hãy viết kiểu gene liên kết dạng phân số gạch chéo giữ nguyên từ nguồn (ví dụ: AB/ab, Aa/Bb, Ab/aB), dùng dấu × cho phép lai (AB/ab × AB/ab), và viết chỉ số mũ dạng X^H, X^h.
- GIẢI THÍCH BẮT BUỘC: Ở TẤT CẢ các câu (kể cả câu đã có sẵn đáp án tô đỏ/gạch chân), luôn điền đầy đủ trường "explanation" (cho mcq/short) hoặc "explain" cho từng ý (cho tf) ngắn gọn, chính xác (1–2 câu) để học sinh hiểu vì sao chọn đáp án đó.
- MỨC ĐỘ NHẬN THỨC: Gắn thêm trường "level": "NB" (Nhận biết) | "TH" (Thông hiểu) | "VD" (Vận dụng) cho mỗi câu.`;
  }

  function splitTextIntoSafeChunks(rawText, maxChars = 11500, maxQPerChunk = 22) {
    const clean = String(rawText || '').trim();
    if (!clean) return [];
    const blocks = clean.split(/(?=(?:^|\n)\s*(?:Câu|Bài)\s+\d+\s*[\.\:])/i).filter(b => b.trim());
    if (blocks.length <= 1) {
      const paras = clean.split(/\n{2,}/).filter(p => p.trim());
      const chunks = [];
      let cur = '';
      paras.forEach(p => {
        if (cur && (cur.length + p.length + 2 > maxChars)) {
          chunks.push(cur.trim());
          cur = p;
        } else {
          cur = cur ? `${cur}\n\n${p}` : p;
        }
      });
      if (cur.trim()) chunks.push(cur.trim());
      return chunks;
    }

    const chunks = [];
    let curBlocks = [];
    let curLen = 0;
    let activePartBanner = '';
    const flushChunk = () => {
      if (!curBlocks.length) return;
      let joined = curBlocks.join('\n').trim();
      if (activePartBanner && detectDocumentSectionPart(joined.split('\n')[0] || '') === 0) {
        joined = `${activePartBanner}\n${joined}`;
      }
      chunks.push(joined);
      joined.split('\n').forEach(ln => {
        if (detectDocumentSectionPart(ln) > 0) activePartBanner = ln.trim();
      });
      curBlocks = [];
      curLen = 0;
    };

    blocks.forEach(b => {
      const bLen = b.length;
      if (curBlocks.length && (curBlocks.length >= maxQPerChunk || curLen + bLen > maxChars)) {
        flushChunk();
      }
      curBlocks.push(b);
      curLen += bLen + 1;
    });
    flushChunk();
    return chunks;
  }

  async function solveQuestionBatchesWithGemini({ apiKey, model, questions, grade = 12, onlyMissing = true, batchSize = 20, extraImages = [], onProgress = null }) {
    const g = Number(grade) || 12;
    const chOpt = g === 11 ? '1|2' : '1|2|3';
    const workList = (questions || []).map(q => ({ ...q }));
    const targetIndices = [];
    workList.forEach((q, idx) => {
      if (!onlyMissing || q.needsAiSolve || q.needsAiExplain || !q.level) targetIndices.push(idx);
    });
    if (!targetIndices.length) {
      return { questions: workList, completedBatches: 0, totalBatches: 0, failedBatches: 0, lastError: null };
    }

    const totalBatches = Math.ceil(targetIndices.length / batchSize);
    let completedBatches = 0;
    let failedBatches = 0;
    let lastError = null;

    for (let b = 0; b < totalBatches; b++) {
      const sliceIdxs = targetIndices.slice(b * batchSize, (b + 1) * batchSize);
      const startNum = b * batchSize + 1;
      const endNum = Math.min((b + 1) * batchSize, targetIndices.length);
      if (typeof onProgress === 'function') {
        onProgress({
          phase: 'batch',
          batchIdx: b + 1,
          totalBatches,
          doneItems: b * batchSize,
          totalItems: targetIndices.length,
          msg: `🤖 Đang phân tích lô ${b + 1}/${totalBatches} (câu ${startNum}–${endNum}/${targetIndices.length})...`
        });
      }

      const payloadItems = sliceIdxs.map(idx => {
        const q = workList[idx];
        const qId = q.id || `q_${idx + 1}`;
        q.id = qId;
        return {
          id: qId,
          seqInExam: idx + 1,
          type: q.type,
          question: String(q.question || '').replace(/\[\[MARKED:[^\]]+\]\]/g, ''),
          options: q.options,
          statements: q.statements ? q.statements.map(s => ({ text: s.text, answer: s.answer })) : undefined,
          hasPresetAnswer: !q.needsAiSolve,
          currentAnswer: !q.needsAiSolve ? q.answer : undefined
        };
      });

      const batchPrompt = `Bạn là chuyên gia giáo viên Sinh học ${g} (SGK KNTT). Dưới đây là lô ${payloadItems.length} câu hỏi đã tách nguyên văn.
Với MỖI câu trong danh sách, hãy trả về JSON đúng cấu trúc:
{ "solved": [ {
  "id": "...",
  "chapter": ${chOpt},
  "level": "NB" | "TH" | "VD",
  "answer": 0..3 (cho mcq) hoặc số thực (cho short),
  "statements": [ { "answer": true|false, "explain": "Giải thích ngắn gọn ý này" } ] (cho tf),
  "explanation": "Giải thích ngắn gọn 1-2 câu (cho mcq/short) hoặc Hướng dẫn chấm/Đáp án gợi ý chi tiết (cho essay)",
  "reviewSuggestion": { "reason": "...", "proposedAnswer": ... } (CHỈ thêm nếu hasPresetAnswer=true mà đáp án sẵn sai kiến thức/ảnh)
} ] }
Lưu ý BẮT BUỘC: Không viết LaTeX thô (dùng AB/ab, ×, X^H); luôn điền đủ "explanation" (hoặc "explain" từng ý cho tf) và "level" ("NB"|"TH"|"VD"). Riêng câu "type": "essay" không cần trường "answer", chỉ cần điền đầy đủ "explanation" (hướng dẫn chấm/gợi ý trả lời).
Danh sách câu hỏi:\n${JSON.stringify(payloadItems)}`;

      const parts = [{ text: batchPrompt }];
      if (Array.isArray(extraImages) && extraImages.length) {
        const batchSet = new Set(sliceIdxs.map(i => i + 1));
        let imgAdded = 0;
        extraImages.forEach(item => {
          if (imgAdded >= 6 || !item || !item.dataUrl) return;
          const mNum = String(item.label || '').match(/Câu\s*(\d+)/i);
          if (mNum && !batchSet.has(Number(mNum[1]))) return;
          const m = String(item.dataUrl).match(/^data:(image\/(?:png|jpeg|jpg|webp));base64,(.+)$/i);
          if (!m) return;
          imgAdded += 1;
          parts.push({ text: `${item.label || 'Hình minh họa'}:` });
          parts.push({ inline_data: { mime_type: m[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : m[1].toLowerCase(), data: m[2] } });
        });
      }

      try {
        const res = await callGeminiJson({ apiKey, model, parts });
        const solvedArr = Array.isArray(res && res.solved) ? res.solved : (Array.isArray(res) ? res : []);
        const byId = new Map(solvedArr.map(s => [String(s && s.id), s]));

        sliceIdxs.forEach(idx => {
          const q = workList[idx];
          const s = byId.get(String(q.id));
          if (!s) return;
          if (s.chapter) {
            const cNum = Number(s.chapter);
            if ((g === 11 && (cNum === 1 || cNum === 2)) || (g !== 11 && [1, 2, 3].includes(cNum))) {
              q.chapter = cNum;
            }
          }
          const lv = String(s.level || '').toUpperCase().trim();
          if (['NB', 'TH', 'VD'].includes(lv)) q.level = lv;

          if (q.type === 'mcq') {
            if (typeof s.answer === 'number' && s.answer >= 0 && s.answer < 4) {
              if (!q.needsAiSolve && q.answer !== s.answer) {
                q.reviewSuggestion = q.reviewSuggestion || {
                  reason: `AI đề xuất đáp án ${String.fromCharCode(65 + s.answer)}, khác với đáp án gốc đã đánh dấu (${String.fromCharCode(65 + q.answer)}).`,
                  proposedAnswer: s.answer
                };
              } else {
                q.answer = s.answer;
                q.needsAiSolve = false;
              }
            }
          } else if (q.type === 'short') {
            const numAns = typeof s.answer === 'number' ? s.answer : Number(String(s.answer || '').replace(',', '.'));
            if (Number.isFinite(numAns)) {
              if (!q.needsAiSolve && Math.abs(Number(q.answer) - numAns) > (q.tolerance || 0.01)) {
                q.reviewSuggestion = q.reviewSuggestion || {
                  reason: `AI tính ra đáp án ${numAns}, khác với đáp án gốc (${q.answer}).`,
                  proposedAnswer: numAns
                };
              } else {
                q.answer = numAns;
                q.needsAiSolve = false;
              }
            }
          } else if (q.type === 'tf' && Array.isArray(s.statements) && Array.isArray(q.statements)) {
            const hadPresetTf = !q.needsAiSolve;
            const diffs = [];
            q.statements = q.statements.map((st, si) => {
              const ss = s.statements[si];
              if (!ss) return st;
              const aiAns = typeof ss.answer === 'boolean' ? ss.answer : st.answer;
              if (hadPresetTf && typeof ss.answer === 'boolean' && Boolean(st.answer) !== Boolean(ss.answer)) {
                diffs.push(`ý ${String.fromCharCode(97 + si)} (${ss.answer ? 'Đúng' : 'Sai'} thay vì ${st.answer ? 'Đúng' : 'Sai'})`);
              }
              return {
                text: st.text,
                answer: hadPresetTf ? st.answer : aiAns,
                explain: ss.explain || st.explain || ''
              };
            });
            if (hadPresetTf && diffs.length && !q.reviewSuggestion) {
              q.reviewSuggestion = {
                reason: `AI nhận định khác với đáp án gốc ở ${diffs.join(', ')}.`,
                proposedStatements: q.statements.map((st, si) => ({
                  text: st.text,
                  answer: (s.statements[si] && typeof s.statements[si].answer === 'boolean') ? s.statements[si].answer : Boolean(st.answer)
                }))
              };
            }
            q.needsAiSolve = q.statements.some(st => st.answer === null || st.answer === undefined);
          }

          if (s.reviewSuggestion && s.reviewSuggestion.reason && !q.reviewSuggestion) {
            q.reviewSuggestion = s.reviewSuggestion;
          }
          if (s.explanation) {
            q.explanation = String(s.explanation).trim();
            q.needsAiExplain = false;
          } else if (q.type === 'tf' && q.statements && q.statements.some(st => st.explain)) {
            q.needsAiExplain = false;
          }
        });
        completedBatches += 1;
      } catch (err) {
        failedBatches += 1;
        lastError = err;
        if (err && err.isQuotaOrOverload) break;
      }

      if (b + 1 < totalBatches) {
        await new Promise(r => setTimeout(r, 850));
      }
    }

    return {
      questions: workList,
      completedBatches,
      totalBatches,
      failedBatches,
      lastError
    };
  }

  function applyPostChecksToNormalized(normalized, text) {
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
    return normalized;
  }

  async function parseAndSolveWithGemini({ apiKey, model, text, fileBase64, mimeType, extraImages, grade = 12, onProgress = null }) {
    const g = Number(grade) || 12;

    // TẦNG 1 (HYBRID LOCAL-FIRST): Với tài liệu Word/Text rõ cấu trúc "Câu 1...", tách nguyên văn + đáp án tô đỏ trước (0ms), sau đó gửi AI theo từng lô 20 câu!
    if (text && text.trim() && !(fileBase64 && mimeType)) {
      const localQs = parseLocalTextToQuestions(text, g);
      if (localQs.length >= 3) {
        if (typeof onProgress === 'function') {
          onProgress({ phase: 'local', msg: `⚡ Đã tách sẵn ${localQs.length} câu nguyên văn tại chỗ. Bắt đầu gửi AI phân tích theo từng lô 20 câu...`, totalItems: localQs.length, doneItems: 0, batchIdx: 0, totalBatches: Math.ceil(localQs.length / 20) });
        }
        const batchRes = await solveQuestionBatchesWithGemini({
          apiKey,
          model,
          questions: localQs,
          grade: g,
          onlyMissing: false,
          batchSize: 20,
          extraImages,
          onProgress
        });
        if (batchRes.completedBatches === 0 && batchRes.lastError) {
          const e = batchRes.lastError;
          e.partialQuestions = applyPostChecksToNormalized(batchRes.questions, text);
          throw e;
        }
        return {
          title: `Bộ đề cương Ôn tập HK1 — Sinh học ${g} (${batchRes.questions.length} câu)`,
          questions: applyPostChecksToNormalized(batchRes.questions, text),
          hybridUsed: true,
          completedBatches: batchRes.completedBatches,
          totalBatches: batchRes.totalBatches,
          failedBatches: batchRes.failedBatches,
          partialError: batchRes.lastError ? batchRes.lastError.message : ''
        };
      }
    }

    // TẦNG 2: Tài liệu văn bản tự do chưa đánh "Câu 1..." -> Chia theo từng khúc ~11.500 ký tự (~20-25 câu)
    if (text && text.trim() && !(fileBase64 && mimeType)) {
      const chunks = splitTextIntoSafeChunks(text, 11500, 22);
      const collected = [];
      let detectedTitle = '';
      let completedChunks = 0;
      let failedChunks = 0;
      let lastChunkErr = null;
      for (let ci = 0; ci < chunks.length; ci++) {
        if (typeof onProgress === 'function') {
          onProgress({
            phase: 'chunk',
            batchIdx: ci + 1,
            totalBatches: chunks.length,
            doneItems: collected.length,
            totalItems: chunks.length * 20,
            msg: `🤖 Đang đọc đoạn ${ci + 1}/${chunks.length} tài liệu tự do...`
          });
        }
        try {
          const parts = [{ text: buildAiPromptForGrade(g) }];
          parts.push({ text: `Nội dung tài liệu đề cương Sinh học ${g} (phần ${ci + 1}/${chunks.length}):\n\n${chunks[ci]}` });
          const res = await callGeminiJson({ apiKey, model, parts });
          if (!detectedTitle && res && res.title) detectedTitle = res.title;
          const list = Array.isArray(res) ? res : (Array.isArray(res && res.questions) ? res.questions : []);
          collected.push(...normalizeParsedQuestions(list, g));
          completedChunks += 1;
        } catch (err) {
          failedChunks += 1;
          lastChunkErr = err;
          if (err && err.isQuotaOrOverload) break;
        }
        if (ci + 1 < chunks.length) await new Promise(r => setTimeout(r, 850));
      }
      if (completedChunks === 0 && lastChunkErr) throw lastChunkErr;
      const finalList = applyPostChecksToNormalized(collected, text);
      return {
        title: detectedTitle || `Bộ đề cương Ôn tập HK1 — Sinh học ${g} (AI phân tích)`,
        questions: finalList,
        completedBatches: completedChunks,
        totalBatches: chunks.length,
        failedBatches: failedChunks,
        partialError: lastChunkErr ? lastChunkErr.message : ''
      };
    }

    // TẦNG 3: File PDF scan (binary)
    const parts = [{ text: buildAiPromptForGrade(g) }];
    if (fileBase64 && mimeType) {
      parts.push({ inline_data: { mime_type: mimeType, data: fileBase64 } });
      parts.push({ text: `Hãy đọc toàn bộ câu hỏi Sinh học ${g} trong file đính kèm trên và chuyển thành JSON chuẩn theo hướng dẫn.` });
    }
    const res = await callGeminiJson({ apiKey, model, parts });
    const list = Array.isArray(res) ? res : (Array.isArray(res && res.questions) ? res.questions : []);
    const normalized = applyPostChecksToNormalized(normalizeParsedQuestions(list, g), text);
    return {
      title: (res && res.title) || `Bộ đề cương Ôn tập HK1 — Sinh học ${g} (AI phân tích)`,
      questions: normalized,
      completedBatches: 1,
      totalBatches: 1,
      failedBatches: 0,
      partialError: ''
    };
  }

  async function solveMissingWithGemini({ apiKey, model, questions, grade = 12, onProgress = null }) {
    const batchRes = await solveQuestionBatchesWithGemini({
      apiKey,
      model,
      questions,
      grade,
      onlyMissing: true,
      batchSize: 20,
      onProgress
    });
    if (batchRes.completedBatches === 0 && batchRes.lastError) throw batchRes.lastError;
    return batchRes.questions;
  }

  function normalizeParsedQuestions(list, grade = 12) {
    const g = Number(grade) || 12;
    const allowedChapters = g === 11 ? [1, 2] : [1, 2, 3];
    const stripMarkerTag = s => String(s || '').replace(/\s*\[\[MARKED:[^\]]+\]\]/g, '').trim();
    return (list || []).filter(q => {
      if (!q || !String(q.question || '').trim()) return false;
      const t = q.type === 'tf' ? 'tf' : (q.type === 'short' ? 'short' : (q.type === 'essay' ? 'essay' : 'mcq'));
      if ((t === 'short' || t === 'essay') && isShortTopicHeadingLine('', q.question)) return false;
      return true;
    }).map((q, idx) => {
      const type = q.type === 'tf' ? 'tf' : (q.type === 'short' ? 'short' : (q.type === 'essay' ? 'essay' : 'mcq'));
      const chapter = allowedChapters.includes(Number(q.chapter)) ? Number(q.chapter) : guessChapterFromText(q.question, g);
      const rawLv = String(q.level || '').toUpperCase().trim();
      const level = ['NB', 'TH', 'VD'].includes(rawLv) ? rawLv : undefined;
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
          ...(level ? { level } : {}),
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
          ...(level ? { level } : {}),
          question: stripMarkerTag(q.question),
          statements: stmts,
          explanation: String(q.explanation || ''),
          needsAiSolve: stmts.length === 0,
          needsAiExplain: false
        };
        if (reviewSuggestion) out.reviewSuggestion = reviewSuggestion;
        return out;
      }
      if (type === 'essay') {
        const out = {
          id: q.id || `ai_essay_${idx + 1}`,
          type: 'essay',
          chapter,
          ...(level ? { level } : {}),
          question: stripMarkerTag(q.question),
          explanation: String(q.explanation || ''),
          needsAiSolve: false,
          needsAiExplain: !q.explanation
        };
        if (reviewSuggestion) out.reviewSuggestion = reviewSuggestion;
        return out;
      }
      const numVal = typeof q.answer === 'number' ? q.answer : Number(String(q.answer || '').replace(',', '.'));
      const out = {
        id: q.id || `ai_short_${idx + 1}`,
        type: 'short',
        chapter,
        ...(level ? { level } : {}),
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
    analyzeSourceGradeAndSubject,
    detectGradeFromTextOrFilename,
    arrayBufferToBase64,
    extractDocxXml,
    extractDocxOleMathMap,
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
