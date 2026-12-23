/**
 * Bộ tạo mã QR SVG thuần JavaScript (ISO/IEC 18004 Byte-mode, ECC Level M/L, Phiên bản 1–12).
 * Hỗ trợ tới 367 byte UTF-8 (ECC L) / 287 byte (ECC M), có Version Info (V7+) và vùng trắng chuẩn 4 module.
 * Hoạt động 100% offline, không gọi API bên ngoài.
 */
window.APP_QR = (function () {
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  (function initGf() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  })();

  function gfMul(a, b) {
    return (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]];
  }

  function rsGenerator(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsEncode(data, ecCount) {
    const gen = rsGenerator(ecCount);
    const res = new Uint8Array(data.length + ecCount);
    res.set(data, 0);
    for (let i = 0; i < data.length; i++) {
      const coef = res[i];
      if (coef !== 0) {
        for (let j = 0; j < gen.length; j++) {
          res[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return res.slice(data.length);
  }

  // ISO/IEC 18004 Table 9 — Versions 1..12 (ECC M = 00, ECC L = 01)
  // g1: [numBlocks, dataBytesPerBlock], g2: [numBlocks, dataBytesPerBlock]
  const ALIGN = [
    null,
    [],
    [6, 18],
    [6, 22],
    [6, 26],
    [6, 30],
    [6, 34],
    [6, 22, 38],
    [6, 24, 42],
    [6, 26, 46],
    [6, 28, 50],
    [6, 30, 54],
    [6, 32, 58]
  ];

  const VERSIONS_M = [
    null,
    { ver: 1, eccBits: 0b00, size: 21, ecPerBlock: 10, g1: [1, 16], g2: [0, 0] },
    { ver: 2, eccBits: 0b00, size: 25, ecPerBlock: 16, g1: [1, 28], g2: [0, 0] },
    { ver: 3, eccBits: 0b00, size: 29, ecPerBlock: 26, g1: [1, 44], g2: [0, 0] },
    { ver: 4, eccBits: 0b00, size: 33, ecPerBlock: 18, g1: [2, 32], g2: [0, 0] },
    { ver: 5, eccBits: 0b00, size: 37, ecPerBlock: 24, g1: [2, 43], g2: [0, 0] },
    { ver: 6, eccBits: 0b00, size: 41, ecPerBlock: 16, g1: [4, 27], g2: [0, 0] },
    { ver: 7, eccBits: 0b00, size: 45, ecPerBlock: 18, g1: [4, 31], g2: [0, 0] },
    { ver: 8, eccBits: 0b00, size: 49, ecPerBlock: 22, g1: [2, 38], g2: [2, 39] },
    { ver: 9, eccBits: 0b00, size: 53, ecPerBlock: 22, g1: [3, 36], g2: [2, 37] },
    { ver: 10, eccBits: 0b00, size: 57, ecPerBlock: 26, g1: [4, 43], g2: [1, 44] },
    { ver: 11, eccBits: 0b00, size: 61, ecPerBlock: 30, g1: [1, 50], g2: [4, 51] },
    { ver: 12, eccBits: 0b00, size: 65, ecPerBlock: 22, g1: [6, 36], g2: [2, 37] }
  ];

  const VERSIONS_L = [
    null,
    { ver: 1, eccBits: 0b01, size: 21, ecPerBlock: 7, g1: [1, 19], g2: [0, 0] },
    { ver: 2, eccBits: 0b01, size: 25, ecPerBlock: 10, g1: [1, 34], g2: [0, 0] },
    { ver: 3, eccBits: 0b01, size: 29, ecPerBlock: 15, g1: [1, 55], g2: [0, 0] },
    { ver: 4, eccBits: 0b01, size: 33, ecPerBlock: 20, g1: [1, 80], g2: [0, 0] },
    { ver: 5, eccBits: 0b01, size: 37, ecPerBlock: 26, g1: [1, 108], g2: [0, 0] },
    { ver: 6, eccBits: 0b01, size: 41, ecPerBlock: 18, g1: [2, 68], g2: [0, 0] },
    { ver: 7, eccBits: 0b01, size: 45, ecPerBlock: 20, g1: [2, 78], g2: [0, 0] },
    { ver: 8, eccBits: 0b01, size: 49, ecPerBlock: 24, g1: [2, 97], g2: [0, 0] },
    { ver: 9, eccBits: 0b01, size: 53, ecPerBlock: 30, g1: [2, 116], g2: [0, 0] },
    { ver: 10, eccBits: 0b01, size: 57, ecPerBlock: 18, g1: [2, 68], g2: [2, 69] },
    { ver: 11, eccBits: 0b01, size: 61, ecPerBlock: 20, g1: [4, 81], g2: [0, 0] },
    { ver: 12, eccBits: 0b01, size: 65, ecPerBlock: 24, g1: [2, 92], g2: [2, 93] }
  ];

  function totalDataBytes(spec) {
    return spec.g1[0] * spec.g1[1] + spec.g2[0] * spec.g2[1];
  }

  function maxPayloadBytes(spec) {
    const lenBits = spec.ver >= 10 ? 16 : 8;
    return Math.floor((totalDataBytes(spec) * 8 - 4 - lenBits) / 8);
  }

  function utf8Bytes(str) {
    if (window.TextEncoder) return Array.from(new TextEncoder().encode(str));
    const out = [];
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      out.push(c < 128 ? c : 63);
    }
    return out;
  }

  function encodeDataBits(bytes, spec) {
    const dataTotal = totalDataBytes(spec);
    const totalDataBits = dataTotal * 8;
    const lenBits = spec.ver >= 10 ? 16 : 8;
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };
    pushBits(0b0100, 4); // Byte mode
    pushBits(bytes.length, lenBits);
    bytes.forEach(b => pushBits(b, 8));
    const rem = totalDataBits - bits.length;
    if (rem > 0) pushBits(0, Math.min(4, rem));
    while (bits.length % 8 !== 0) bits.push(0);
    const padBytes = [0xec, 0x11];
    let pIdx = 0;
    while (bits.length < totalDataBits) {
      pushBits(padBytes[pIdx % 2], 8);
      pIdx++;
    }
    const out = new Uint8Array(dataTotal);
    for (let i = 0; i < dataTotal; i++) {
      let b = 0;
      for (let k = 0; k < 8; k++) b = (b << 1) | bits[i * 8 + k];
      out[i] = b;
    }
    return out;
  }

  function buildCodewords(bytes, spec) {
    const data = encodeDataBits(bytes, spec);
    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;
    for (let b = 0; b < spec.g1[0]; b++) {
      const slice = data.slice(offset, offset + spec.g1[1]);
      offset += spec.g1[1];
      dataBlocks.push(slice);
      ecBlocks.push(rsEncode(slice, spec.ecPerBlock));
    }
    for (let b = 0; b < spec.g2[0]; b++) {
      const slice = data.slice(offset, offset + spec.g2[1]);
      offset += spec.g2[1];
      dataBlocks.push(slice);
      ecBlocks.push(rsEncode(slice, spec.ecPerBlock));
    }
    const maxDataLen = Math.max(spec.g1[1], spec.g2[0] > 0 ? spec.g2[1] : 0);
    const codewords = [];
    for (let i = 0; i < maxDataLen; i++) {
      for (let b = 0; b < dataBlocks.length; b++) {
        if (i < dataBlocks[b].length) codewords.push(dataBlocks[b][i]);
      }
    }
    for (let i = 0; i < spec.ecPerBlock; i++) {
      for (let b = 0; b < ecBlocks.length; b++) {
        codewords.push(ecBlocks[b][i]);
      }
    }
    return codewords;
  }

  function versionBits(ver) {
    let rem = ver << 12;
    for (let i = 17; i >= 12; i--) {
      if ((rem >> i) & 1) rem ^= (0x1f25 << (i - 12));
    }
    return (ver << 12) | rem;
  }

  function createMatrix(spec) {
    const n = spec.size;
    const align = ALIGN[spec.ver] || [];
    const m = Array.from({ length: n }, () => new Int8Array(n).fill(-1));
    const isFunc = Array.from({ length: n }, () => new Uint8Array(n));

    const setFunc = (r, c, val) => {
      if (r >= 0 && r < n && c >= 0 && c < n) {
        m[r][c] = val;
        isFunc[r][c] = 1;
      }
    };

    const drawFinder = (r0, c0) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = r0 + dr, c = c0 + dc;
          if (r < 0 || r >= n || c < 0 || c >= n) continue;
          const on = (dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6) &&
            (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
          setFunc(r, c, on ? 1 : 0);
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, n - 7);
    drawFinder(n - 7, 0);

    // Timing patterns
    for (let i = 8; i < n - 8; i++) {
      setFunc(6, i, i % 2 === 0 ? 1 : 0);
      setFunc(i, 6, i % 2 === 0 ? 1 : 0);
    }

    // Alignment patterns
    for (let i = 0; i < align.length; i++) {
      for (let j = 0; j < align.length; j++) {
        const cr = align[i], cc = align[j];
        if (isFunc[cr][cc]) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const on = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
            setFunc(cr + dr, cc + dc, on ? 1 : 0);
          }
        }
      }
    }

    // Reserve format info & dark module
    for (let i = 0; i <= 8; i++) {
      if (!isFunc[8][i]) setFunc(8, i, 0);
      if (!isFunc[i][8]) setFunc(i, 8, 0);
    }
    for (let i = 0; i < 8; i++) {
      if (!isFunc[8][n - 1 - i]) setFunc(8, n - 1 - i, 0);
      if (!isFunc[n - 1 - i][8]) setFunc(n - 1 - i, 8, 0);
    }
    setFunc(n - 8, 8, 1); // Dark module

    // Version info (ISO/IEC 18004, required for Version >= 7)
    if (spec.ver >= 7) {
      const vbits = versionBits(spec.ver);
      for (let i = 0; i < 18; i++) {
        const bit = (vbits >> i) & 1;
        const a = Math.floor(i / 3);
        const b = n - 11 + (i % 3);
        setFunc(b, a, bit); // Bottom-left
        setFunc(a, b, bit); // Top-right
      }
    }

    return { m, isFunc, n, eccBits: spec.eccBits };
  }

  function placeData(mat, codewords) {
    const { m, isFunc, n } = mat;
    const bits = [];
    codewords.forEach(cw => {
      for (let i = 7; i >= 0; i--) bits.push((cw >> i) & 1);
    });
    let bitIdx = 0;
    let up = true;
    for (let right = n - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let step = 0; step < n; step++) {
        const r = up ? (n - 1 - step) : step;
        for (let lr = 0; lr < 2; lr++) {
          const c = right - lr;
          if (!isFunc[r][c]) {
            m[r][c] = bitIdx < bits.length ? bits[bitIdx++] : 0;
          }
        }
      }
      up = !up;
    }
  }

  function maskBit(maskId, r, c) {
    switch (maskId) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2 + (r * c) % 3) === 0;
      case 6: return (((r * c) % 2 + (r * c) % 3) % 2) === 0;
      default: return (((r + c) % 2 + (r * c) % 3) % 2) === 0;
    }
  }

  function formatBits(eccBits, maskId) {
    const data = ((eccBits & 3) << 3) | (maskId & 7);
    let rem = data << 10;
    for (let i = 14; i >= 10; i--) {
      if ((rem >> i) & 1) rem ^= (0x537 << (i - 10));
    }
    return ((data << 10) | rem) ^ 0x5412;
  }

  function applyMaskAndFormat(mat, maskId) {
    const { m, isFunc, n, eccBits } = mat;
    const out = m.map(row => Int8Array.from(row));
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (!isFunc[r][c] && maskBit(maskId, r, c)) out[r][c] ^= 1;
      }
    }
    const fmt = formatBits(eccBits, maskId);
    for (let i = 0; i < 15; i++) {
      const bit = (fmt >> i) & 1;
      if (i < 6) out[i][8] = bit;
      else if (i === 6) out[7][8] = bit;
      else if (i === 7) out[8][8] = bit;
      else if (i === 8) out[8][7] = bit;
      else out[8][14 - i] = bit;

      if (i < 8) out[8][n - 1 - i] = bit;
      else out[n - 15 + i][8] = bit;
    }
    return out;
  }

  function penaltyScore(grid) {
    const n = grid.length;
    let score = 0;
    for (let r = 0; r < n; r++) {
      let run = 1;
      for (let c = 1; c < n; c++) {
        if (grid[r][c] === grid[r][c - 1]) run++;
        else { if (run >= 5) score += 3 + (run - 5); run = 1; }
      }
      if (run >= 5) score += 3 + (run - 5);
    }
    for (let c = 0; c < n; c++) {
      let run = 1;
      for (let r = 1; r < n; r++) {
        if (grid[r][c] === grid[r - 1][c]) run++;
        else { if (run >= 5) score += 3 + (run - 5); run = 1; }
      }
      if (run >= 5) score += 3 + (run - 5);
    }
    for (let r = 0; r < n - 1; r++) {
      for (let c = 0; c < n - 1; c++) {
        const v = grid[r][c];
        if (v === grid[r + 1][c] && v === grid[r][c + 1] && v === grid[r + 1][c + 1]) score += 3;
      }
    }
    return score;
  }

  function pickSpec(byteLen) {
    // Ưu tiên ECC M khi URL ngắn (V1..V6 <= 106 byte), chuyển sang ECC L (nhỏ gọn, ít ô hơn) khi URL dài
    for (let v = 1; v <= 6; v++) {
      if (byteLen <= maxPayloadBytes(VERSIONS_M[v])) return VERSIONS_M[v];
    }
    for (let v = 6; v < VERSIONS_L.length; v++) {
      if (byteLen <= maxPayloadBytes(VERSIONS_L[v])) return VERSIONS_L[v];
    }
    return null;
  }

  function generateMatrix(text) {
    const bytes = utf8Bytes(String(text || ''));
    const spec = pickSpec(bytes.length);
    if (!spec) return null;

    const mat = createMatrix(spec);
    placeData(mat, buildCodewords(bytes, spec));

    let bestGrid = null;
    let bestScore = Infinity;
    for (let mask = 0; mask < 8; mask++) {
      const candidate = applyMaskAndFormat(mat, mask);
      const sc = penaltyScore(candidate);
      if (sc < bestScore) {
        bestScore = sc;
        bestGrid = candidate;
      }
    }
    return bestGrid;
  }

  function toSvg(text, pxSize = 152) {
    const grid = generateMatrix(text);
    if (!grid) {
      return `<div style="padding:10px;border:1px dashed #f59e0b;background:#fffbeb;border-radius:8px;font-size:0.8rem;color:#92400e;max-width:220px;margin:0 auto">⚠️ Link quá dài để tạo mã QR trực tiếp. Vui lòng bấm <strong>📋 Copy Link</strong> gửi học sinh.</div>`;
    }
    const n = grid.length;
    const quiet = 4; // Vùng trắng chuẩn ISO/IEC 18004 giúp camera điện thoại quét nhạy hơn
    const dim = n + quiet * 2;
    const rects = [];
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (grid[r][c] === 1) {
          rects.push(`M${c + quiet},${r + quiet}h1v1h-1z`);
        }
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" width="${pxSize}" height="${pxSize}" shape-rendering="crispEdges" role="img" aria-label="Mã QR chia sẻ"><rect width="${dim}" height="${dim}" fill="#ffffff"/><path d="${rects.join('')}" fill="#0f172a"/></svg>`;
  }

  return { toSvg, generateMatrix };
})();
