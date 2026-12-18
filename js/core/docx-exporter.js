/**
 * Trình tạo file Microsoft Word chuẩn OOXML (.docx) 100% thuần Client-Side (hỗ trợ cả offline).
 * Tính năng:
 *  - Đóng gói chuẩn ZIP + cấu trúc XML WordprocessingML (.docx) mở trực tiếp không cảnh báo trên MS Word / Google Docs / điện thoại.
 *  - Hỗ trợ đầy đủ tiếng Việt UTF-8, tiêu đề, bảng biểu có viền, danh sách, câu hỏi trắc nghiệm 2 cột, hộp đáp án tô màu nền.
 *  - Tự động chuyển toàn bộ sơ đồ <svg> (Phả hệ, Operon lac, Đồ thị, Tháp năng lượng...) thành ảnh PNG độ phân giải 2× nhúng vào trong file .docx.
 */
window.APP_DOCX = (function () {
  const textEnc = new TextEncoder();

  // Bảng CRC-32 chuẩn PKZIP
  const CRC_TABLE = (function () {
    const tbl = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) {
        c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      }
      tbl[i] = c >>> 0;
    }
    return tbl;
  })();

  function crc32(bytes) {
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) {
      crc = CRC_TABLE[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  function u16(v) {
    return new Uint8Array([v & 0xFF, (v >>> 8) & 0xFF]);
  }

  function u32(v) {
    return new Uint8Array([v & 0xFF, (v >>> 8) & 0xFF, (v >>> 16) & 0xFF, (v >>> 24) & 0xFF]);
  }

  function concatBytes(chunks) {
    const total = chunks.reduce((acc, c) => acc + c.length, 0);
    const out = new Uint8Array(total);
    let offset = 0;
    chunks.forEach(c => {
      out.set(c, offset);
      offset += c.length;
    });
    return out;
  }

  function buildZipUint8Array(entries) {
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    entries.forEach(ent => {
      const nameBytes = textEnc.encode(ent.name);
      const dataBytes = ent.data instanceof Uint8Array ? ent.data : textEnc.encode(String(ent.data || ''));
      const crc = crc32(dataBytes);

      const localHeader = concatBytes([
        u32(0x04034B50), // Local file header sig
        u16(20),         // Version needed (2.0)
        u16(0x0800),     // UTF-8 filename flag
        u16(0),          // Method: 0 (STORE - compatible everywhere)
        u16(0), u16(0x5421), // Mod time/date
        u32(crc),
        u32(dataBytes.length),
        u32(dataBytes.length),
        u16(nameBytes.length),
        u16(0),          // Extra field len
        nameBytes
      ]);

      const centralHeader = concatBytes([
        u32(0x02014B50), // Central directory sig
        u16(20), u16(20),
        u16(0x0800),     // UTF-8
        u16(0),          // STORE
        u16(0), u16(0x5421),
        u32(crc),
        u32(dataBytes.length),
        u32(dataBytes.length),
        u16(nameBytes.length),
        u16(0), u16(0), u16(0), u16(0),
        u32(0),
        u32(offset),
        nameBytes
      ]);

      localParts.push(localHeader, dataBytes);
      centralParts.push(centralHeader);
      offset += localHeader.length + dataBytes.length;
    });

    const centralDir = concatBytes(centralParts);
    const eocd = concatBytes([
      u32(0x06054B50),
      u16(0), u16(0),
      u16(entries.length),
      u16(entries.length),
      u32(centralDir.length),
      u32(offset),
      u16(0)
    ]);

    return concatBytes([...localParts, centralDir, eocd]);
  }

  function xmlEsc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  async function svgElementToPng(svgEl) {
    try {
      const clone = svgEl.cloneNode(true);
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      const vb = svgEl.getAttribute('viewBox');
      let w = 640, h = 240;
      if (vb) {
        const parts = vb.trim().split(/[\s,]+/).map(Number);
        if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
          w = parts[2];
          h = parts[3];
        }
      } else {
        const rect = svgEl.getBoundingClientRect();
        if (rect.width > 20 && rect.height > 20) {
          w = Math.round(rect.width);
          h = Math.round(rect.height);
        }
      }
      clone.setAttribute('width', String(w));
      clone.setAttribute('height', String(h));

      const xmlStr = new XMLSerializer().serializeToString(clone);
      const svgDataUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xmlStr);

      const img = await new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = svgDataUrl;
      });

      const scale = 2;
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(w * scale));
      canvas.height = Math.max(1, Math.round(h * scale));
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      if (!blob) return null;
      const buf = await blob.arrayBuffer();
      return { bytes: new Uint8Array(buf), width: w, height: h };
    } catch (e) {
      return null;
    }
  }

  function makeRunXml(text, opts = {}) {
    if (!text) return '';
    const rPr = [];
    rPr.push('<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>');
    if (opts.bold) rPr.push('<w:b/>');
    if (opts.italic) rPr.push('<w:i/>');
    if (opts.color) rPr.push(`<w:color w:val="${opts.color}"/>`);
    if (opts.size) rPr.push(`<w:sz w:val="${opts.size}"/><w:szCs w:val="${opts.size}"/>`);
    return `<w:r><w:rPr>${rPr.join('')}</w:rPr><w:t xml:space="preserve">${xmlEsc(text)}</w:t></w:r>`;
  }

  function makeParagraphXml(runsXml, opts = {}) {
    const pPr = [];
    if (opts.align) pPr.push(`<w:jc w:val="${opts.align}"/>`);
    if (opts.spaceBefore || opts.spaceAfter) {
      pPr.push(`<w:spacing w:before="${opts.spaceBefore || 40}" w:after="${opts.spaceAfter || 80}" w:line="276" w:lineRule="auto"/>`);
    } else {
      pPr.push('<w:spacing w:before="20" w:after="70" w:line="276" w:lineRule="auto"/>');
    }
    if (opts.shade) pPr.push(`<w:shd w:val="clear" w:color="auto" w:fill="${opts.shade}"/>`);
    if (opts.bottomBorder) pPr.push('<w:pBdr><w:bottom w:val="single" w:sz="12" w:space="4" w:color="0F172A"/></w:pBdr>');
    if (opts.boxBorder) pPr.push('<w:pBdr><w:top w:val="single" w:sz="6" w:space="4" w:color="86EFAC"/><w:left w:val="single" w:sz="6" w:space="6" w:color="86EFAC"/><w:bottom w:val="single" w:sz="6" w:space="4" w:color="86EFAC"/><w:right w:val="single" w:sz="6" w:space="6" w:color="86EFAC"/></w:pBdr>');
    return `<w:p><w:pPr>${pPr.join('')}</w:pPr>${runsXml}</w:p>`;
  }

  function makeDrawingParagraphXml(rId, imgIndex, pxWidth, pxHeight) {
    // Max printable A4 width ~ 6.2 inches = 5669280 EMU
    const maxEmuW = 5669280;
    let emuW = Math.round((pxWidth || 600) * 9525);
    let emuH = Math.round((pxHeight || 220) * 9525);
    if (emuW > maxEmuW) {
      const ratio = maxEmuW / emuW;
      emuW = maxEmuW;
      emuH = Math.round(emuH * ratio);
    }
    return `
      <w:p>
        <w:pPr><w:jc w:val="center"/><w:spacing w:before="80" w:after="100"/></w:pPr>
        <w:r>
          <w:drawing>
            <wp:inline distT="0" distB="0" distL="0" distR="0"
              xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing">
              <wp:extent cx="${emuW}" cy="${emuH}"/>
              <wp:docPr id="${imgIndex}" name="Diagram_${imgIndex}"/>
              <a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
                <a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">
                  <pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">
                    <pic:nvPicPr>
                      <pic:cNvPr id="${imgIndex}" name="img${imgIndex}.png"/>
                      <pic:cNvPicPr/>
                    </pic:nvPicPr>
                    <pic:blipFill>
                      <a:blip r:embed="${rId}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/>
                      <a:stretch><a:fillRect/></a:stretch>
                    </pic:blipFill>
                    <pic:spPr>
                      <a:xfrm><a:off x="0" y="0"/><a:ext cx="${emuW}" cy="${emuH}"/></a:xfrm>
                      <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
                    </pic:spPr>
                  </pic:pic>
                </a:graphicData>
              </a:graphic>
            </wp:inline>
          </w:drawing>
        </w:r>
      </w:p>
    `;
  }

  function extractInlineRuns(node, inherit = {}) {
    const runs = [];
    if (!node) return runs;
    if (node.nodeType === Node.TEXT_NODE) {
      const txt = node.nodeValue.replace(/\s+/g, ' ');
      if (txt.trim() || txt === ' ') {
        runs.push(makeRunXml(txt, inherit));
      }
      return runs;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return runs;
    const tag = node.tagName.toLowerCase();
    if (tag === 'br') {
      runs.push('<w:r><w:br/></w:r>');
      return runs;
    }
    const nextStyle = { ...inherit };
    if (tag === 'strong' || tag === 'b') nextStyle.bold = true;
    if (tag === 'em' || tag === 'i') nextStyle.italic = true;
    if (tag === 'code') {
      nextStyle.bold = true;
      nextStyle.color = '0369A1';
    }
    Array.from(node.childNodes).forEach(ch => {
      runs.push(...extractInlineRuns(ch, nextStyle));
    });
    return runs;
  }

  function buildTableXml(tableEl) {
    const isBorderless = tableEl.classList && tableEl.classList.contains('ws-borderless-table');
    const rows = Array.from(tableEl.querySelectorAll('tr'));
    if (!rows.length) return '';
    const borderVal = isBorderless
      ? `<w:top w:val="none"/><w:left w:val="none"/><w:bottom w:val="none"/><w:right w:val="none"/>`
      : `<w:top w:val="single" w:sz="4" w:space="0" w:color="0F172A"/>
         <w:left w:val="single" w:sz="4" w:space="0" w:color="0F172A"/>
         <w:bottom w:val="single" w:sz="4" w:space="0" w:color="0F172A"/>
         <w:right w:val="single" w:sz="4" w:space="0" w:color="0F172A"/>`;

    const activeRowSpans = [];
    const emitMergedCont = colIdx => {
      const info = activeRowSpans[colIdx];
      if (!info || info.rem <= 0) return { xml: '', step: 0 };
      const span = Math.max(1, info.colSpan || 1);
      for (let k = 0; k < span; k++) {
        if (activeRowSpans[colIdx + k]) activeRowSpans[colIdx + k].rem -= 1;
      }
      const gridSpanXml = span > 1 ? `<w:gridSpan w:val="${span}"/>` : '';
      const xml = `
        <w:tc>
          <w:tcPr>
            ${info.tcW || ''}
            ${gridSpanXml}
            <w:vMerge/>
            <w:tcBorders>${borderVal}</w:tcBorders>
            ${info.shd || ''}
            <w:tcMar><w:top w:w="50" w:type="dxa"/><w:left w:w="90" w:type="dxa"/><w:bottom w:w="50" w:type="dxa"/><w:right w:w="90" w:type="dxa"/></w:tcMar>
          </w:tcPr>
          ${makeParagraphXml(makeRunXml('', { size: 22 }), { spaceBefore: 10, spaceAfter: 10 })}
        </w:tc>
      `;
      return { xml, step: span };
    };

    const rowsXml = rows.map(tr => {
      const cells = Array.from(tr.children).filter(el => ['TD', 'TH'].includes(el.tagName));
      let colIdx = 0;
      let rowCellsXml = '';

      const flushCont = () => {
        while (activeRowSpans[colIdx] && activeRowSpans[colIdx].rem > 0) {
          const cont = emitMergedCont(colIdx);
          if (!cont.step) break;
          rowCellsXml += cont.xml;
          colIdx += cont.step;
        }
      };

      cells.forEach(cell => {
        flushCont();
        const isTh = cell.tagName === 'TH';
        const styleAttr = cell.getAttribute('style') || '';
        const clsAttr = cell.className && typeof cell.className === 'string' ? cell.className : '';
        const isCenter = styleAttr.includes('text-align:center') || styleAttr.includes('text-align: center') || clsAttr.includes('ws-center-cell') || clsAttr.includes('ws-code-box');
        const isRight = styleAttr.includes('text-align:right');
        const isCodeBox = clsAttr.includes('ws-code-box') || styleAttr.includes('#e2e8f0');
        const shd = isCodeBox
          ? '<w:shd w:val="clear" w:color="auto" w:fill="E2E8F0"/>'
          : (isTh ? '<w:shd w:val="clear" w:color="auto" w:fill="F1F5F9"/>' : '');

        const alignVal = isCenter ? 'center' : (isRight ? 'right' : undefined);
        const divKids = Array.from(cell.children).filter(el => ['DIV', 'P'].includes(el.tagName));
        let parasXml = '';
        if (divKids.length && isBorderless) {
          parasXml = divKids.map(dk => {
            const runs = extractInlineRuns(dk, { bold: isTh, size: 23 });
            return makeParagraphXml(runs.join('') || makeRunXml(' ', { size: 23 }), { align: alignVal, spaceBefore: 10, spaceAfter: 20 });
          }).join('');
        } else {
          const runs = extractInlineRuns(cell, { bold: isTh || isCodeBox, size: 22 });
          parasXml = makeParagraphXml(runs.join('') || makeRunXml(' ', { size: 22 }), { align: alignVal, spaceBefore: 20, spaceAfter: 20 });
        }

        const widthAttr = cell.getAttribute('data-w-pct');
        const tcW = widthAttr ? `<w:tcW w:w="${Number(widthAttr)}" w:type="pct"/>` : '';
        const colSpanVal = Math.max(1, Number(cell.getAttribute('colspan')) || 1);
        const rowSpanVal = Math.max(1, Number(cell.getAttribute('rowspan')) || 1);
        const gridSpanXml = colSpanVal > 1 ? `<w:gridSpan w:val="${colSpanVal}"/>` : '';
        const vMergeXml = rowSpanVal > 1 ? '<w:vMerge w:val="restart"/>' : '';
        if (rowSpanVal > 1) {
          for (let k = 0; k < colSpanVal; k++) {
            activeRowSpans[colIdx + k] = { rem: rowSpanVal - 1, colSpan: k === 0 ? colSpanVal : 0, tcW, shd };
          }
        }
        rowCellsXml += `
          <w:tc>
            <w:tcPr>
              ${tcW}
              ${gridSpanXml}
              ${vMergeXml}
              <w:tcBorders>${borderVal}</w:tcBorders>
              ${shd}
              <w:tcMar><w:top w:w="50" w:type="dxa"/><w:left w:w="90" w:type="dxa"/><w:bottom w:w="50" w:type="dxa"/><w:right w:w="90" w:type="dxa"/></w:tcMar>
            </w:tcPr>
            ${parasXml}
          </w:tc>
        `;
        colIdx += colSpanVal;
      });
      flushCont();
      return `<w:tr>${rowCellsXml}</w:tr>`;
    }).join('');

    const tblBordersXml = isBorderless
      ? `<w:top w:val="none"/><w:left w:val="none"/><w:bottom w:val="none"/><w:right w:val="none"/><w:insideH w:val="none"/><w:insideV w:val="none"/>`
      : `<w:top w:val="single" w:sz="6" w:space="0" w:color="0F172A"/>
         <w:left w:val="single" w:sz="6" w:space="0" w:color="0F172A"/>
         <w:bottom w:val="single" w:sz="6" w:space="0" w:color="0F172A"/>
         <w:right w:val="single" w:sz="6" w:space="0" w:color="0F172A"/>
         <w:insideH w:val="single" w:sz="4" w:space="0" w:color="475569"/>
         <w:insideV w:val="single" w:sz="4" w:space="0" w:color="475569"/>`;

    return `
      <w:tbl>
        <w:tblPr>
          <w:tblW w:w="5000" w:type="pct"/>
          <w:tblBorders>${tblBordersXml}</w:tblBorders>
        </w:tblPr>
        ${rowsXml}
      </w:tbl>
      <w:p><w:pPr><w:spacing w:before="0" w:after="40"/></w:pPr></w:p>
    `;
  }

  function buildChoiceGridXml(gridEl, cols = 2) {
    const items = Array.from(gridEl.children);
    if (!items.length) return '';
    if (cols <= 1) {
      return items.map(it => {
        const runs = extractInlineRuns(it, { size: 23 }).join('') || makeRunXml('', { size: 23 });
        return makeParagraphXml(runs, { spaceBefore: 10, spaceAfter: 25 });
      }).join('');
    }
    const rowsXml = [];
    const colW = Math.floor(5000 / cols);
    for (let i = 0; i < items.length; i += cols) {
      let tds = '';
      for (let c = 0; c < cols; c++) {
        const cellRuns = items[i + c]
          ? (extractInlineRuns(items[i + c], { size: 23 }).join('') || makeRunXml('', { size: 23 }))
          : makeRunXml('', { size: 23 });
        tds += `<w:tc><w:tcPr><w:tcW w:w="${colW}" w:type="pct"/></w:tcPr>${makeParagraphXml(cellRuns, { spaceBefore: 10, spaceAfter: 25 })}</w:tc>`;
      }
      rowsXml.push(`<w:tr>${tds}</w:tr>`);
    }
    return `
      <w:tbl>
        <w:tblPr>
          <w:tblW w:w="5000" w:type="pct"/>
          <w:tblInd w:w="240" w:type="dxa"/>
          <w:tblBorders>
            <w:top w:val="none"/><w:left w:val="none"/><w:bottom w:val="none"/><w:right w:val="none"/>
            <w:insideH w:val="none"/><w:insideV w:val="none"/>
          </w:tblBorders>
        </w:tblPr>
        ${rowsXml.join('')}
      </w:tbl>
    `;
  }

  async function convertHtmlToDocxBytes(innerHtml, { footerText = '' } = {}) {
    const host = document.createElement('div');
    host.style.cssText = 'position:fixed;left:-99999px;top:0;width:760px;visibility:hidden;pointer-events:none;';
    host.innerHTML = innerHtml;
    document.body.appendChild(host);

    const images = [];
    const blocksXml = [];

    try {
      async function walkNode(node) {
        if (!node || node.nodeType !== Node.ELEMENT_NODE) return;
        const tag = node.tagName.toLowerCase();
        const cls = node.className && typeof node.className === 'string' ? node.className : '';

        if (tag === 'svg') {
          const png = await svgElementToPng(node);
          if (png) {
            const idx = images.length + 1;
            const rId = `rIdImg${idx}`;
            images.push({ rId, filename: `word/media/img${idx}.png`, relTarget: `media/img${idx}.png`, data: png.bytes });
            blocksXml.push(makeDrawingParagraphXml(rId, idx, png.width, png.height));
          }
          return;
        }

        if (tag === 'table') {
          blocksXml.push(buildTableXml(node));
          return;
        }

        if (cls.includes('ws-page-break')) {
          blocksXml.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>');
          return;
        }

        if (cls.includes('ws-title')) {
          blocksXml.push(makeParagraphXml(makeRunXml(node.textContent.trim(), { bold: true, size: 30, color: '0F172A' }), { align: 'center', spaceBefore: 60, spaceAfter: 80 }));
          return;
        }

        if (cls.includes('ws-header')) {
          for (const ch of Array.from(node.children)) await walkNode(ch);
          blocksXml.push(makeParagraphXml(makeRunXml('', { size: 16 }), { bottomBorder: true, spaceBefore: 0, spaceAfter: 100 }));
          return;
        }

        if (cls.includes('ws-meta')) {
          const textParts = Array.from(node.children).map(c => c.textContent.trim()).filter(Boolean).join('     |     ');
          blocksXml.push(makeParagraphXml(makeRunXml(textParts || node.textContent.trim(), { size: 22 }), { spaceBefore: 20, spaceAfter: 60 }));
          return;
        }

        if (cls.includes('ws-ans-box')) {
          const runs = extractInlineRuns(node, { size: 22, color: '14532D' });
          blocksXml.push(makeParagraphXml(runs.join(''), { shade: 'F0FDF4', boxBorder: true, spaceBefore: 40, spaceAfter: 90 }));
          return;
        }

        if (tag === 'ol' || tag === 'ul') {
          const lis = Array.from(node.children).filter(c => c.tagName.toLowerCase() === 'li');
          lis.forEach((li, idx) => {
            const prefix = tag === 'ol' ? `${idx + 1}. ` : '• ';
            const runs = [makeRunXml(prefix, { bold: tag === 'ol', size: 23 }), ...extractInlineRuns(li, { size: 23 })];
            blocksXml.push(makeParagraphXml(runs.join(''), { spaceBefore: 20, spaceAfter: 50 }));
          });
          return;
        }

        if (cls.includes('ws-part-title')) {
          blocksXml.push(makeParagraphXml(makeRunXml(node.textContent.trim(), { bold: true, size: 25, color: '0F172A' }), { spaceBefore: 120, spaceAfter: 30 }));
          return;
        }

        if (cls.includes('ws-part-note')) {
          blocksXml.push(makeParagraphXml(makeRunXml(node.textContent.trim(), { italic: true, size: 23, color: '1E293B' }), { spaceBefore: 0, spaceAfter: 70 }));
          return;
        }

        if (cls.includes('ws-exam-footer')) {
          for (const ch of Array.from(node.children)) {
            const runs = extractInlineRuns(ch, { size: 23 });
            if (runs.length) blocksXml.push(makeParagraphXml(runs.join(''), { align: 'center', spaceBefore: 60, spaceAfter: 20 }));
          }
          return;
        }

        // Grid 4 cột / 2 cột / 1 cột phương án A/B/C/D
        if (cls.includes('ws-opts-4col')) {
          blocksXml.push(buildChoiceGridXml(node, 4));
          return;
        }
        if (cls.includes('ws-opts-2col')) {
          blocksXml.push(buildChoiceGridXml(node, 2));
          return;
        }
        if (cls.includes('ws-opts-1col')) {
          blocksXml.push(buildChoiceGridXml(node, 1));
          return;
        }
        if (tag === 'div' && node.getAttribute('style') && node.getAttribute('style').includes('grid-template-columns') && node.querySelectorAll('table, svg, div.ws-quiz-block').length === 0) {
          blocksXml.push(buildChoiceGridXml(node, 2));
          return;
        }

        if (['h1', 'h2', 'h3', 'h4'].includes(tag)) {
          blocksXml.push(makeParagraphXml(makeRunXml(node.textContent.trim(), { bold: true, size: tag === 'h1' ? 28 : 25, color: '0369A1' }), { spaceBefore: 100, spaceAfter: 60 }));
          return;
        }

        if (tag === 'p') {
          const runs = extractInlineRuns(node, { size: 24 });
          if (runs.length) blocksXml.push(makeParagraphXml(runs.join(''), { spaceBefore: 30, spaceAfter: 50 }));
          return;
        }

        // Container elements (div, section, article...)
        const hasBlockChildren = Array.from(node.children).some(ch => {
          const t = ch.tagName.toLowerCase();
          return ['div', 'p', 'table', 'svg', 'ol', 'ul', 'h1', 'h2', 'h3', 'h4'].includes(t);
        });

        if (hasBlockChildren) {
          for (const ch of Array.from(node.childNodes)) {
            if (ch.nodeType === Node.TEXT_NODE && ch.nodeValue.trim()) {
              blocksXml.push(makeParagraphXml(makeRunXml(ch.nodeValue.trim(), { size: 23 })));
            } else if (ch.nodeType === Node.ELEMENT_NODE) {
              await walkNode(ch);
            }
          }
        } else {
          const runs = extractInlineRuns(node, { size: 23 });
          if (runs.length) {
            const centered = node.getAttribute('style') && node.getAttribute('style').includes('text-align:center');
            blocksXml.push(makeParagraphXml(runs.join(''), { align: centered ? 'center' : undefined }));
          }
        }
      }

      for (const child of Array.from(host.children)) {
        await walkNode(child);
      }
    } finally {
      document.body.removeChild(host);
    }

    if (!blocksXml.length) {
      blocksXml.push(makeParagraphXml(makeRunXml('Phiếu bài tập Sinh học — Sinhhocthuvi-KNTT', { size: 24 })));
    }

    const hasFooter = Boolean(footerText && String(footerText).trim());
    const cleanFooter = hasFooter ? escXml(String(footerText).trim()) : '';

    const footerXml = hasFooter ? `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:p>
    <w:pPr><w:jc w:val="right"/><w:spacing w:before="0" w:after="0"/></w:pPr>
    <w:r><w:rPr><w:i/><w:color w:val="475569"/><w:sz w:val="20"/><w:szCs w:val="20"/></w:rPr><w:t xml:space="preserve">${cleanFooter}  |  Trang </w:t></w:r>
    <w:fldSimple w:instr="PAGE"><w:r><w:rPr><w:i/><w:color w:val="475569"/><w:sz w:val="20"/><w:szCs w:val="20"/></w:rPr><w:t>1</w:t></w:r></w:fldSimple>
    <w:r><w:rPr><w:i/><w:color w:val="475569"/><w:sz w:val="20"/><w:szCs w:val="20"/></w:rPr><w:t xml:space="preserve"> / </w:t></w:r>
    <w:fldSimple w:instr="NUMPAGES"><w:r><w:rPr><w:i/><w:color w:val="475569"/><w:sz w:val="20"/><w:szCs w:val="20"/></w:rPr><w:t>1</w:t></w:r></w:fldSimple>
  </w:p>
</w:ftr>` : '';

    const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
            xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    ${blocksXml.join('\n')}
    <w:sectPr>
      ${hasFooter ? '<w:footerReference w:type="default" r:id="rIdFooter1"/>' : ''}
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1020" w:right="1020" w:bottom="1020" w:left="1134" w:header="720" w:footer="520" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>`;

    const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Default Extension="png" ContentType="image/png"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  ${hasFooter ? '<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>' : ''}
</Types>`;

    const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

    const docRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  ${hasFooter ? '<Relationship Id="rIdFooter1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>' : ''}
  ${images.map(im => `<Relationship Id="${im.rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="${im.relTarget}"/>`).join('\n  ')}
</Relationships>`;

    const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>
        <w:sz w:val="24"/><w:szCs w:val="24"/>
      </w:rPr>
    </w:rPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
  </w:style>
</w:styles>`;

    const entries = [
      { name: '[Content_Types].xml', data: contentTypesXml },
      { name: '_rels/.rels', data: rootRelsXml },
      { name: 'word/_rels/document.xml.rels', data: docRelsXml },
      { name: 'word/styles.xml', data: stylesXml },
      { name: 'word/document.xml', data: documentXml },
      ...(hasFooter ? [{ name: 'word/footer1.xml', data: footerXml }] : []),
      ...images.map(im => ({ name: im.filename, data: im.data }))
    ];

    return buildZipUint8Array(entries);
  }

  async function downloadDocxFromHtml(innerHtml, filename = 'phieu-sinhhocthuvi.docx', options = {}) {
    const cleanName = String(filename || 'phieu-sinhhocthuvi.docx').replace(/\.docx$/i, '') + '.docx';
    const bytes = await convertHtmlToDocxBytes(innerHtml, options);
    const mime = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    const blob = new Blob([bytes], { type: mime });
    const isWebView = /Zalo|FBAN|FBAV|FB_IAB|Messenger|Instagram|Line\/|TikTok|BytedanceWebview|;\s*wv\)/i.test(navigator.userAgent || '');

    if (isWebView && typeof File === 'function' && navigator.share && navigator.canShare) {
      try {
        const fileObj = new File([blob], cleanName, { type: mime });
        if (navigator.canShare({ files: [fileObj] })) {
          await navigator.share({ files: [fileObj], title: cleanName });
          return { ok: true, filename: cleanName, sizeBytes: bytes.length, shared: true };
        }
      } catch (e) {
        if (e && e.name === 'AbortError') return { ok: false, cancelled: true };
      }
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = cleanName;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    return { ok: true, filename: cleanName, sizeBytes: bytes.length };
  }

  return {
    convertHtmlToDocxBytes,
    downloadDocxFromHtml
  };
})();
