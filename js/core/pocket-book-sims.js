/**
 * Mô phỏng SINH HỌC 12 CHUẨN KHOA HỌC theo 1 trục Timeline vật lý liên tục (0 → 1000)
 * Thiết kế học hỏi kiến trúc từ HeyProf.app nhưng PHỐI MÀU ĐỒNG BỘ Sinhhocthuvi-KNTT:
 * - Mạch khuôn cũ: Xanh ngọc đậm (#0f766e)
 * - Mạch mới tổng hợp: Xanh dương sáng (#0284c7)
 * - Đoạn mồi RNA: Vàng hổ phách dịu (#f59e0b / #fef08a)
 * - Nền canvas: Trắng ngọc dịu (#f2f8f7) hòa hợp trang giấy kem
 */
window.APP_POCKET_BOOK_SIMS = (function () {
  const activeLoops = new Map();
  const savedStates = { b01: null, b02: null, b03: null, b04: null, b05: null, b07: null, b08: null, b11: null, b13: null, b15: null, b18: null };

  const DNA_STAGES = [
    { id: 0, start: 0, end: 110, label: '1. DNA mẹ', desc: 'Phân tử DNA xoắn kép ban đầu mang 2 mạch polynucleotide ngược chiều (3′→5′ và 5′→3′).' },
    { id: 1, start: 110, end: 260, label: '2. Tháo xoắn', desc: 'Topoisomerase giải tỏa xoắn phía trước; Helicase cắt liên kết hydrogen mở chạc chữ Y; SSB giữ 2 mạch đơn ổn định.' },
    { id: 2, start: 260, end: 360, label: '3. Gắn mồi RNA', desc: 'Primase gắn đoạn mồi RNA (vàng) cung cấp đầu 3′-OH tự do để DNA polymerase III có thể khởi đầu tổng hợp.' },
    { id: 3, start: 360, end: 720, label: '4. Kéo dài (Okazaki)', desc: 'Mạch dẫn đầu (3′→5′) tổng hợp liên tục cùng chiều tháo xoắn. Mạch ra chậm (5′→3′) chỉ khi mở thêm đoạn mới gắn mồi và tổng hợp NGƯỢC CHIỀU ra ngoài (←) tạo từng đoạn Okazaki.' },
    { id: 4, start: 720, end: 840, label: '5. Thay mồi & Nối', desc: 'DNA polymerase I thay đoạn mồi RNA bằng DNA; enzyme DNA ligase nối liền các khe hở phosphodiester.' },
    { id: 5, start: 840, end: 1000, label: '6. 2 DNA con xoắn kép', desc: 'Hoàn tất: 2 phân tử DNA con tự xoắn kép trở lại giống hệt mẹ — mỗi DNA con gồm 1 mạch cũ (xanh ngọc) + 1 mạch mới (xanh dương).' }
  ];

  const DNA_ENZYMES = [
    { id: 'topo', label: 'Topoisomerase', t: 190, col: '#475569', note: 'Giải tỏa lực xoắn căng ở phía trước chạc chữ Y khi DNA đang tháo xoắn.' },
    { id: 'heli', label: 'Helicase', t: 230, col: '#d97706', note: 'Cắt liên kết hydrogen giữa 2 mạch bổ sung để mở chạc ba tái bản.' },
    { id: 'ssb', label: 'SSB', t: 245, col: '#64748b', note: 'Bám dọc 2 mạch đơn ngăn chúng bắt cặp đóng xoắn lại trước khi sao chép.' },
    { id: 'prim', label: 'Primase', t: 315, col: '#ca8a04', note: 'Tổng hợp đoạn mồi RNA ngắn (vàng) cung cấp đầu 3′-OH tự do.' },
    { id: 'pol3', label: 'DNA pol III', t: 540, col: '#0284c7', note: 'Kéo dài mạch mới theo chiều 5′→3′ (liên tục ở mạch dẫn đầu, từng đoạn Okazaki ngược chiều ở mạch chậm).' },
    { id: 'pol1', label: 'DNA pol I', t: 755, col: '#7c3aed', note: 'Loại bỏ đoạn mồi RNA và thay bằng các nucleotide DNA tương ứng.' },
    { id: 'lig', label: 'Ligase', t: 815, col: '#15803d', note: 'Nối liền các đoạn Okazaki bằng liên kết phosphodiester.' }
  ];

  const TX_EUK_STAGES = [
    { id: 0, start: 0, end: 130, label: '1. Khởi đầu', desc: 'TBP/yếu tố phiên mã bám vùng khởi động (P) và đánh dấu điểm +1 (mạch khuôn 3′→5′).' },
    { id: 1, start: 130, end: 260, label: '2. Mở bóng', desc: 'RNA polymerase II tháo xoắn cục bộ mở bóng phiên mã; gắn ribonucleotide đầu tiên không cần mồi.' },
    { id: 2, start: 260, end: 540, label: '3. Kéo dài', desc: 'Đọc khuôn 3′→5′, tạo đoạn lai DNA–RNA (A–U, T–A, G–C, C–G); kéo dài tiền mRNA 5′→3′ kèm mũ 5′.' },
    { id: 3, start: 540, end: 720, label: '4. Cắt intron', desc: 'Spliceosome cắt bỏ intron (xám) và nối các exon thành mRNA liên tục (chọn Biến thể A/B ở Phóng to).' },
    { id: 4, start: 720, end: 860, label: '5. Poly-A', desc: 'Tới vùng kết thúc (T), giải phóng RNA khỏi DNA (khác mã dừng UAA) và gắn đuôi poly-A ở đầu 3′.' },
    { id: 5, start: 860, end: 1000, label: '6. Xuất nhân', desc: 'mRNA trưởng thành (mũ 5′ + exon nối liền + đuôi poly-A) đi qua lỗ màng nhân ra tế bào chất dịch mã.' }
  ];

  const TX_PRO_STAGES = [
    { id: 0, start: 0, end: 180, label: '1. Nhận diện P', desc: 'RNA polymerase vi khuẩn cùng nhân tố σ nhận diện vùng khởi động −35/−10 trên mạch khuôn 3′→5′.' },
    { id: 1, start: 180, end: 340, label: '2. Mở bóng +1', desc: 'Tháo xoắn cục bộ tại +1, gắn ribonucleotide đầu tiên và giải phóng nhân tố σ.' },
    { id: 2, start: 340, end: 680, label: '3. Kéo dài', desc: 'Trượt dọc mạch khuôn 3′→5′, tổng hợp mRNA 5′→3′ liên tục (không có intron, không gắn mũ/poly-A).' },
    { id: 3, start: 680, end: 1000, label: '4. Kẹp tóc & Dịch mã', desc: 'Tạo kẹp tóc giàu G–C kết thúc phiên mã; ribosome bám ngay đầu 5′ dịch mã đồng thời ở nhân sơ.' }
  ];

  const TL_STAGES = [
    { id: 0, start: 0, end: 160, label: '1. Khởi đầu', desc: 'Tiểu phần bé bám mRNA tới AUG; tRNA khởi đầu (anticodon 3′-UAC-5′) khớp bổ sung, tiểu phần lớn lắp vào đặt tRNA ở P.' },
    { id: 1, start: 160, end: 780, label: '2. Kéo dài', desc: 'Lặp 3 nhịp/codon: tRNA-aa vào A → tạo liên kết peptide (rRNA xúc tác) chuyển chuỗi sang A → trượt 1 codon, tRNA trống rời E.' },
    { id: 2, start: 780, end: 1000, label: '3. Kết thúc', desc: 'Gặp mã dừng trong A: yếu tố giải phóng (RF) vào cắt chuỗi polypeptide, sau đó 2 tiểu phần ribosome tách rời khỏi mRNA.' }
  ];

  const BASE_COL = { A: '#dc2626', T: '#ca8a04', G: '#15803d', C: '#2563eb', U: '#7c3aed' };
  const COMP_DNA = { A: 'T', T: 'A', G: 'C', C: 'G' };
  const DNA_TO_RNA = { A: 'U', T: 'A', G: 'C', C: 'G' };
  const RNA_TO_ANTI = { A: 'U', U: 'A', G: 'C', C: 'G' };
  const RNA_TO_CODING_DNA = { A: 'A', U: 'T', G: 'G', C: 'C' };
  const AA_COL = {
    Met: '#0f766e', fMet: '#0f766e', Phe: '#0284c7', Gly: '#d97706', Thr: '#7c3aed',
    Leu: '#0369a1', Ile: '#0d9488', Val: '#0891b2', Ser: '#c026d3', Pro: '#6366f1',
    Ala: '#059669', Tyr: '#db2777', His: '#9333ea', Gln: '#2563eb', Asn: '#ea580c',
    Lys: '#4f46e5', Asp: '#be123c', Glu: '#e11d48', Cys: '#b45309', Trp: '#334155',
    Arg: '#1d4ed8', STOP: '#dc2626'
  };
  const CODON_TABLE = {
    UUU:'Phe',UUC:'Phe',UUA:'Leu',UUG:'Leu',CUU:'Leu',CUC:'Leu',CUA:'Leu',CUG:'Leu',
    AUU:'Ile',AUC:'Ile',AUA:'Ile',AUG:'Met',GUU:'Val',GUC:'Val',GUA:'Val',GUG:'Val',
    UCU:'Ser',UCC:'Ser',UCA:'Ser',UCG:'Ser',CCU:'Pro',CCC:'Pro',CCA:'Pro',CCG:'Pro',
    ACU:'Thr',ACC:'Thr',ACA:'Thr',ACG:'Thr',GCU:'Ala',GCC:'Ala',GCA:'Ala',GCG:'Ala',
    UAU:'Tyr',UAC:'Tyr',UAA:'STOP',UAG:'STOP',CAU:'His',CAC:'His',CAA:'Gln',CAG:'Gln',
    AAU:'Asn',AAC:'Asn',AAA:'Lys',AAG:'Lys',GAU:'Asp',GAC:'Asp',GAA:'Glu',GAG:'Glu',
    UGU:'Cys',UGC:'Cys',UGA:'STOP',UGG:'Trp',CGU:'Arg',CGC:'Arg',CGA:'Arg',CGG:'Arg',
    AGU:'Ser',AGC:'Ser',AGA:'Arg',AGG:'Arg',GGU:'Gly',GGC:'Gly',GGA:'Gly',GGG:'Gly'
  };
  const DEFAULT_MRNA = 'AUGUUCGGAACGUAA';

  function easeInOut(x) {
    const c = clamp(x);
    return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
  }

  function rRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
  }

  function drawBasePill(ctx, ch, x, y, r = 7.5, small = false) {
    ctx.fillStyle = BASE_COL[ch] || '#64748b';
    rRect(ctx, x - r, y - r, r * 2, r * 2, small ? 3 : 4.5);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${small ? 8 : 9.5}px "Be Vietnam Pro", Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ch, x, y + 0.5);
    ctx.textBaseline = 'alphabetic';
  }

  function hBondCount(b1, b2) {
    const p = `${b1}${b2}`;
    if (p === 'GC' || p === 'CG') return 3;
    return 2;
  }

  function drawHBonds(ctx, x, y1, y2, b1, b2, col = 'rgba(15, 118, 110, 0.72)') {
    const count = hBondCount(b1, b2);
    const offsets = count === 3 ? [-3.6, 0, 3.6] : [-2.2, 2.2];
    ctx.save();
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.25;
    ctx.setLineDash([2, 1.5]);
    offsets.forEach(dx => {
      ctx.beginPath();
      ctx.moveTo(x + dx, y1);
      ctx.lineTo(x + dx, y2);
      ctx.stroke();
    });
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawCap5(ctx, x, y) {
    ctx.fillStyle = '#f59e0b';
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(x, y, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#451a03';
    ctx.font = 'bold 7px "Be Vietnam Pro", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('5′', x, y + 0.5);
    ctx.textBaseline = 'alphabetic';
  }

  function drawTRNA(ctx, cx, bottomY, anti, aa, opts = {}) {
    const { empty = false, alpha = 1, scale = 1, showAnti = true, label = '' } = opts;
    ctx.save();
    ctx.translate(cx, bottomY);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;

    const fill = empty ? '#e2e8f0' : '#fef3c7';
    const stroke = empty ? '#94a3b8' : '#d97706';

    // L-shaped / stylized clover tRNA silhouette (bottom = anticodon loop, top = 3'-CCA acceptor)
    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-14, -4);
    ctx.quadraticCurveTo(-18, -14, -10, -24);
    ctx.quadraticCurveTo(-20, -34, -8, -42);
    ctx.lineTo(-4, -56);
    ctx.lineTo(7, -56);
    ctx.lineTo(8, -40);
    ctx.quadraticCurveTo(21, -33, 12, -22);
    ctx.quadraticCurveTo(18, -13, 14, -4);
    ctx.quadraticCurveTo(0, 2, -14, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Acceptor stem highlight
    ctx.strokeStyle = empty ? '#94a3b8' : '#b45309';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-2, -46); ctx.lineTo(5, -46);
    ctx.moveTo(-2, -41); ctx.lineTo(5, -41);
    ctx.stroke();

    // Anticodon triplet chips (3'→5' antiparallel facing mRNA codon)
    if (showAnti && anti && anti.length === 3) {
      for (let i = 0; i < 3; i++) {
        drawBasePill(ctx, anti[i], -12 + i * 12, -7, 5.4, true);
      }
    }

    // Amino acid sphere attached to 3' end if charged
    if (!empty && aa && aa !== 'STOP') {
      const col = AA_COL[aa] || '#0f766e';
      ctx.fillStyle = col;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(1.5, -67, aa.length > 3 ? 13 : 11.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${aa.length > 3 ? 7.5 : 8.5}px "Be Vietnam Pro", Arial, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(aa, 1.5, -66.5);
      ctx.textBaseline = 'alphabetic';
    } else if (label) {
      ctx.fillStyle = '#475569';
      ctx.font = 'bold 7.5px "Be Vietnam Pro", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, 0, -28);
    }

    ctx.restore();
  }

  function drawReleaseFactor(ctx, cx, bottomY, alpha = 1) {
    ctx.save();
    ctx.translate(cx, bottomY);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#ffe4e6';
    ctx.strokeStyle = '#e11d48';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-13, -3);
    ctx.quadraticCurveTo(-19, -24, -8, -48);
    ctx.quadraticCurveTo(0, -64, 9, -48);
    ctx.quadraticCurveTo(19, -24, 13, -3);
    ctx.quadraticCurveTo(0, 2, -13, -3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#9f1239';
    ctx.font = 'bold 10px "Be Vietnam Pro", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('RF', 0, -27);
    ctx.font = 'bold 7px "Be Vietnam Pro", Arial, sans-serif';
    ctx.fillText('GGQ', 0, -14);
    ctx.restore();
  }

  function parseCodons(mrna, org) {
    const out = [];
    for (let i = 0; i < 5; i++) {
      const c = mrna.slice(i * 3, i * 3 + 3);
      const rawAa = CODON_TABLE[c] || '?';
      const aa = (i === 0 && rawAa === 'Met' && org === 'pro') ? 'fMet' : rawAa;
      const ac = c.split('').map(b => RNA_TO_ANTI[b] || 'N').join('');
      const dna = c.split('').map(b => RNA_TO_CODING_DNA[b] || 'N').join('');
      const tmpl = dna.split('').map(b => COMP_DNA[b] || 'N').join('');
      out.push({ idx: i, c, ac, aa, rawAa, dna, tmpl, col: AA_COL[aa] || '#64748b' });
    }
    return out;
  }

  function analyzeMutation(mrna) {
    if (mrna === DEFAULT_MRNA) return { kind: 'ok', text: 'Trình tự chuẩn SGK (AUG–UUC–GGA–ACG–UAA)' };
    const orig = parseCodons(DEFAULT_MRNA, 'euk');
    const cur = parseCodons(mrna, 'euk');
    if (cur[0].c !== 'AUG') return { kind: 'warn', text: '⚠ Mất mã mở đầu AUG — dịch mã không khởi đầu chuẩn tại vị trí 1!' };
    let earlyStop = -1;
    let missense = 0;
    let silent = 0;
    for (let i = 0; i < 4; i++) {
      if (cur[i].rawAa === 'STOP' && earlyStop === -1) earlyStop = i + 1;
      else if (cur[i].rawAa !== orig[i].rawAa) missense++;
      else if (cur[i].c !== orig[i].c) silent++;
    }
    if (earlyStop !== -1) return { kind: 'stop', text: `🛑 Đột biến vô nghĩa: xuất hiện mã dừng sớm ${cur[earlyStop - 1].c} ở codon ${earlyStop}!` };
    if (cur[4].rawAa !== 'STOP') return { kind: 'warn', text: `⚠ Mất mã dừng UAA (đổi thành ${cur[4].c}→${cur[4].rawAa}) — ribosome không dừng đúng lúc!` };
    if (missense > 0) return { kind: 'missense', text: `⚡ Đột biến sai nghĩa: làm đổi ${missense} amino acid trong chuỗi polypeptide.` };
    if (silent > 0) return { kind: 'silent', text: `✓ Đột biến đồng nghĩa (im lặng): đổi base nhưng giữ nguyên amino acid.` };
    return { kind: 'ok', text: 'Trình tự biến đổi mã dừng (vẫn là mã dừng hợp lệ).' };
  }

  // ===== THANH TỐC ĐỘ / CHUYỂN BƯỚC / TỰ DỪNG DÙNG CHUNG CHO MỌI MÔ PHỎNG =====
  const BASE_SPEED = 28; // ~36 giây trọn vòng 0→1000 ở mức 1× (dễ quan sát trên lớp)
  const SPEED_LEVELS = [0.25, 0.5, 1, 1.5];

  function renderPlaybackBarHtml(p) {
    return `
      <div class="pb-playback-bar" id="${p}-pbbar">
        <div class="pb-pb-steps">
          <button type="button" class="pb-pb-btn" data-pb-step="-1" title="Giai đoạn trước">⏮ Trước</button>
          <button type="button" class="pb-pb-btn" data-pb-step="1" title="Giai đoạn kế tiếp">Sau ⏭</button>
        </div>
        <div class="pb-pb-speeds" role="group" aria-label="Tốc độ mô phỏng">
          <span class="pb-pb-lbl">Tốc độ:</span>
          ${SPEED_LEVELS.map(sp => `<button type="button" class="pb-pb-sp" data-pb-speed="${sp}">${sp}×</button>`).join('')}
        </div>
        <button type="button" class="pb-pb-btn pb-pb-pause" data-pb-autopause title="Tự tạm dừng khi hết mỗi giai đoạn để giảng bài">⏸ Dừng mỗi bước</button>
      </div>
    `;
  }

  function syncPlaybackBar(wrap, st) {
    if (!wrap) return;
    const sp = st.speed || 1;
    wrap.querySelectorAll('[data-pb-speed]').forEach(b => {
      b.classList.toggle('active', Number(b.dataset.pbSpeed) === sp);
    });
    const ap = wrap.querySelector('[data-pb-autopause]');
    if (ap) ap.classList.toggle('active', !!st.pauseOnStage);
  }

  function bindPlaybackBar(wrap, st, getStages, onChange) {
    if (!wrap) return;
    wrap.querySelectorAll('[data-pb-speed]').forEach(b => {
      b.onclick = () => { st.speed = Number(b.dataset.pbSpeed) || 1; onChange(); };
    });
    const ap = wrap.querySelector('[data-pb-autopause]');
    if (ap) {
      ap.onclick = () => { st.pauseOnStage = !st.pauseOnStage; onChange(); };
    }
    wrap.querySelectorAll('[data-pb-step]').forEach(b => {
      b.onclick = () => {
        const dir = Number(b.dataset.pbStep) || 1;
        const stages = getStages();
        if (!stages || !stages.length) return;
        const curIdx = Math.max(0, stages.findIndex(s => st.t >= s.start && st.t < s.end));
        const cur = (curIdx === -1) ? stages.length - 1 : curIdx;
        const nextIdx = Math.max(0, Math.min(stages.length - 1, cur + dir));
        st.t = Math.round((stages[nextIdx].start + stages[nextIdx].end) / 2);
        st.running = false;
        if ('activeEnz' in st) st.activeEnz = null;
        onChange(true);
      };
    });
  }

  function drawMiniHelixPair(ctx, x, y, colA, colB) {
    ctx.save();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = colA;
    ctx.beginPath(); ctx.moveTo(x - 16, y - 4); ctx.bezierCurveTo(x - 5, y + 6, x + 5, y - 10, x + 16, y + 2); ctx.stroke();
    ctx.strokeStyle = colB;
    ctx.beginPath(); ctx.moveTo(x - 16, y + 4); ctx.bezierCurveTo(x - 5, y - 6, x + 5, y + 10, x + 16, y - 2); ctx.stroke();
    ctx.restore();
  }

  function stop(cid) {
    const e = activeLoops.get(cid);
    if (e && e.raf) cancelAnimationFrame(e.raf);
    activeLoops.delete(cid);
  }
  function stopAll() {
    for (const [k] of activeLoops) stop(k);
  }
  function hasSim(id) { return ['b01','b02','b03','b04','b05','b07','b08','b11','b13','b15','b18','b21','b22','b24','b26','b29','b31','b34'].includes(id); }
  function clamp(v, a = 0, b = 1) { return Math.max(a, Math.min(b, v)); }
  function smooth(t, s, e) { return clamp((t - s) / (e - s)); }

  function tag(ctx, txt, x, y, fg, bg = 'rgba(255,255,255,0.93)') {
    ctx.font = 'bold 9.5px "Be Vietnam Pro", Arial, sans-serif';
    const w = ctx.measureText(txt).width;
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(x - w / 2 - 4, y - 9, w + 8, 13, 4) : ctx.rect(x - w / 2 - 4, y - 9, w + 8, 13);
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.fillText(txt, x, y);
  }

  function arrow(ctx, x1, y1, x2, y2, col) {
    if (Math.abs(x2 - x1) < 8 && Math.abs(y2 - y1) < 8) return;
    const a = Math.atan2(y2 - y1, x2 - x1);
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 6 * Math.cos(a - 0.55), y2 - 6 * Math.sin(a - 0.55));
    ctx.lineTo(x2 - 6 * Math.cos(a + 0.55), y2 - 6 * Math.sin(a + 0.55));
    ctx.closePath(); ctx.fill();
  }

  function drawDoubleHelix(ctx, x0, x1, yc, amp, phase, colA, colB, showBases, basesArr, compMap, bCol) {
    if (x1 - x0 < 6) return;
    const step = 4;
    const count = Math.floor((x1 - x0) / step);
    const freq = 0.085;
    for (let i = 0; i <= count; i += 4) {
      const x = x0 + i * step;
      const y1 = yc + Math.sin(x * freq + phase) * amp;
      const y2 = yc - Math.sin(x * freq + phase) * amp;
      if (showBases) {
        const b = basesArr[i % basesArr.length];
        ctx.strokeStyle = bCol[b]; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, yc); ctx.stroke();
        ctx.strokeStyle = bCol[compMap[b]];
        ctx.beginPath(); ctx.moveTo(x, yc); ctx.lineTo(x, y2); ctx.stroke();
      } else {
        ctx.strokeStyle = 'rgba(100,116,139,0.42)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, y2); ctx.stroke();
      }
    }
    ctx.lineWidth = 4;
    ctx.strokeStyle = colA;
    ctx.beginPath();
    for (let i = 0; i <= count; i++) {
      const x = x0 + i * step;
      const y = yc + Math.sin(x * freq + phase) * amp;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.strokeStyle = colB;
    ctx.beginPath();
    for (let i = 0; i <= count; i++) {
      const x = x0 + i * step;
      const y = yc - Math.sin(x * freq + phase) * amp;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // ===== BÀI 1: TÁI BẢN DNA — TIMELINE LIÊN TỤC + SO SÁNH MESELSON–STAHL =====
  function renderDnaMarkup(p, isZoom) {
    return `
      <div class="pb-sim-card pb-sim-b01 ${isZoom ? 'is-zoom' : ''}" id="${p}-wrap">
        <div class="pb-sim-head">
          <span class="pb-sim-title-pill">🧬 Tái bản DNA</span>
          <div class="pb-sim-head-actions">
            <button type="button" class="pb-seg-btn active" data-sim-tab="fork">Chạc chữ Y</button>
            <button type="button" class="pb-seg-btn" data-sim-tab="ms">Meselson–Stahl</button>
            ${isZoom ? '' : `<button type="button" class="pb-diagram-zoom-btn pb-nowrap-btn" data-pb-sim-zoom="b01">🔍 Phóng to</button>`}
          </div>
        </div>
        <div id="${p}-fork-pane">
          <div class="pb-sim-subrow">
            <div class="pb-seg-row" role="group" aria-label="Loại tế bào">
              <button type="button" class="pb-org-btn active" data-org="pro">Nhân sơ</button>
              <button type="button" class="pb-org-btn" data-org="euk">Nhân thực</button>
            </div>
            <span class="pb-sim-mini-note" id="${p}-org-note">Pol III • Pol I • 1 ori (vòng)</span>
          </div>
          <div class="pb-sim-stage">
            <canvas id="${p}-canvas" width="760" height="${isZoom ? 348 : 300}"></canvas>
            <div class="pb-sim-ov left">
              <button type="button" class="pb-sim-btn primary" data-act="toggle">▶ Chạy</button>
              <button type="button" class="pb-sim-btn" data-act="reset" title="Về đầu">↺</button>
            </div>
            <div class="pb-sim-ov right">
              <button type="button" class="pb-sim-btn active-toggle" data-act="labels">🏷 Nhãn</button>
              <button type="button" class="pb-sim-btn active-toggle" data-act="bases">A-T-G-C</button>
            </div>
          </div>
          <div class="pb-timeline-row">
            <input type="range" id="${p}-scrub" min="0" max="1000" value="510" aria-label="Thanh thời gian tái bản DNA" />
            <span class="pb-tl-pct" id="${p}-pct">51%</span>
          </div>
          ${renderPlaybackBarHtml(p)}
          <div class="pb-step-bar">
            ${DNA_STAGES.map(s => `<button type="button" class="pb-step-chip" data-stage-t="${Math.round((s.start + s.end) / 2)}">${s.label}</button>`).join('')}
          </div>
          <div class="pb-step-caption" id="${p}-cap"></div>
          <div class="pb-enzyme-bar">
            ${DNA_ENZYMES.map(en => `<button type="button" class="pb-enz-chip" data-enz="${en.id}" style="--ec:${en.col}">${en.label}</button>`).join('')}
          </div>
          ${isZoom ? `<div class="pb-b01-lab" id="${p}-lab"></div>` : ''}
        </div>
        <div id="${p}-ms-pane" class="hidden">
          <div class="pb-sim-controls" style="margin-bottom:6px">
            <span class="pb-sim-lbl">Thử giả thuyết tái bản:</span>
            <div class="pb-seg-row">
              <button type="button" class="pb-seg-btn active" data-ms="semi">Bán bảo toàn</button>
              <button type="button" class="pb-seg-btn" data-ms="cons">Bảo toàn</button>
              <button type="button" class="pb-seg-btn" data-ms="disp">Phân tán</button>
            </div>
          </div>
          <canvas id="${p}-ms-canvas" width="760" height="280" class="pb-sim-chart"></canvas>
          <div class="pb-step-caption" id="${p}-ms-cap"></div>
        </div>
      </div>
    `;
  }

  function mountDna(cid, isZoom = false) {
    stop(cid);
    const wrap = document.getElementById(`${cid}-wrap`);
    const canvas = document.getElementById(`${cid}-canvas`);
    const msCanvas = document.getElementById(`${cid}-ms-canvas`);
    const scrub = document.getElementById(`${cid}-scrub`);
    const pctEl = document.getElementById(`${cid}-pct`);
    const capEl = document.getElementById(`${cid}-cap`);
    const orgNoteEl = document.getElementById(`${cid}-org-note`);
    const labEl = document.getElementById(`${cid}-lab`);
    const msCap = document.getElementById(`${cid}-ms-cap`);
    if (!wrap || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!savedStates.b01) {
      savedStates.b01 = {
        running: false,
        t: 510,
        labels: true,
        showBases: true,
        tab: 'fork',
        org: 'pro',
        msMode: 'semi',
        activeEnz: null,
        ligaseOn: true,
        genCount: 3,
        speed: 1,
        pauseOnStage: false
      };
    }
    const st = savedStates.b01;
    const loopRef = { raf: null, lastTs: 0, st, _lastStage: null };
    activeLoops.set(cid, loopRef);

    // 24 adjacent nucleotides across the replication fork (contiguous — zero missing gaps!)
    const seqTop = ['A', 'T', 'G', 'C', 'G', 'A', 'T', 'C', 'A', 'G', 'T', 'C', 'G', 'A', 'C', 'T', 'G', 'A', 'T', 'G', 'C', 'A', 'T', 'C'];
    const FRAG_RANGES = [
      { i0: 0, i1: 7, primerLen: 2, pStart: 280, sStart: 340, sEnd: 465 },
      { i0: 8, i1: 15, primerLen: 2, pStart: 430, sStart: 485, sEnd: 605 },
      { i0: 16, i1: 23, primerLen: 2, pStart: 575, sStart: 620, sEnd: 730 }
    ];
    const FORK_LEFT = 56;
    const FORK_RIGHT = 716;
    const BASE_X0 = 68;
    const BASE_STEP = 23.2; // 24 * 23.2 = 556.8px -> ends ~601, leaving room for fork tip!
    const baseX = (i) => BASE_X0 + i * BASE_STEP;
    const OLD_C = '#0f766e';
    const NEW_C = '#0284c7';
    const RNA_C = '#f59e0b';

    function currentStage() {
      return DNA_STAGES.find(s => st.t >= s.start && st.t < s.end) || DNA_STAGES[DNA_STAGES.length - 1];
    }

    function getForkStats() {
      const unwindP = easeInOut(smooth(st.t, 110, 700));
      const forkX = FORK_LEFT + 34 + unwindP * (FORK_RIGHT - FORK_LEFT - 60);
      const visible = FRAG_RANGES.filter(f => st.t >= f.pStart && baseX(f.i1) <= forkX - 8);
      const sealed = st.ligaseOn && st.t >= 835;
      const openNicks = st.t < 465 ? 0 : (sealed ? 0 : Math.max(0, visible.length - 1));
      return { frags: FRAG_RANGES, unwindP, forkX, fragCount: visible.length, openNicks, sealed };
    }

    function syncLab() {
      if (!isZoom || !labEl) return;
      const stats = getForkStats();
      const g = st.genCount || 3;
      const totalDna = Math.pow(2, g);
      const allNew = Math.max(0, totalDna - 2);
      const basePairsHtml = seqTop.slice(0, 12).map(b => {
        const c = COMP_DNA[b];
        const hb = hBondCount(b, c) === 3 ? '≡' : '=';
        return `<div class="pb-b01-pair" title="${hBondCount(b, c)} liên kết hydrogen"><span class="pb-bp-chip" style="background:${BASE_COL[b]}">${b}</span><span class="pb-bp-link">${hb}</span><span class="pb-bp-chip" style="background:${BASE_COL[c]}">${c}</span></div>`;
      }).join('');

      labEl.innerHTML = `
        <div class="pb-lab-row">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <span class="pb-lab-lbl">🧪 Thử nghiệm enzyme:</span>
            <button type="button" class="pb-seg-btn ${st.ligaseOn ? 'active' : ''}" data-act="toggle-lig">
              ${st.ligaseOn ? '✅ DNA Ligase: BẬT (nối kín)' : '⚠️ DNA Ligase: TẮT (còn khe hở Nick!)'}
            </button>
          </div>
          <div class="pb-ro-row">
            <span class="pb-ro-chip">Dẫn đầu: <strong>1</strong> đoạn</span>
            <span class="pb-ro-chip">Okazaki: <strong>${stats.fragCount}</strong> đoạn</span>
            <span class="pb-ro-chip ${stats.openNicks > 0 ? 'hi' : ''}">Khe hở Nick: <strong>${stats.openNicks}</strong></span>
          </div>
        </div>
        <div class="pb-lab-row">
          <span class="pb-lab-lbl">🧮 Công thức sau <strong>n = ${g}</strong> lần tái bản: <strong>2ⁿ = ${totalDna}</strong> DNA con (<strong>2</strong> giữ 1 mạch cũ • <strong>${allNew}</strong> hoàn toàn mới)</span>
          <div class="pb-seg-row">
            ${[1, 2, 3, 4, 5].map(n => `<button type="button" class="pb-org-btn ${g === n ? 'active' : ''}" data-gen="${n}">n=${n}</button>`).join('')}
          </div>
        </div>
        <div class="pb-lab-row">
          <span class="pb-lab-lbl">Nguyên tắc bổ sung tại mạch khuôn 3′→5′ / mạch mới 5′→3′:</span>
          <div class="pb-b01-strip">${basePairsHtml}</div>
        </div>
      `;

      const ligBtn = labEl.querySelector('[data-act="toggle-lig"]');
      if (ligBtn) ligBtn.onclick = () => {
        st.ligaseOn = !st.ligaseOn;
        if (!st.ligaseOn && st.t < 760) st.t = 825;
        syncUI(); drawFork();
      };
      labEl.querySelectorAll('[data-gen]').forEach(b => {
        b.onclick = () => { st.genCount = Number(b.dataset.gen) || 3; syncLab(); };
      });
    }

    function syncUI() {
      if (scrub) scrub.value = String(Math.round(st.t));
      if (pctEl) pctEl.textContent = `${Math.round(st.t / 10)}%`;
      const curS = currentStage();
      wrap.querySelectorAll('[data-stage-t]').forEach((b, i) => b.classList.toggle('active', i === curS.id));
      const enz = st.activeEnz ? DNA_ENZYMES.find(x => x.id === st.activeEnz) : null;
      wrap.querySelectorAll('[data-enz]').forEach(b => b.classList.toggle('active', b.dataset.enz === st.activeEnz));
      if (capEl) {
        const extra = (!st.ligaseOn && curS.id >= 4)
          ? ' <em>[⚠ Đang tắt DNA Ligase: các đoạn Okazaki KHÔNG được nối kín, vẫn hở khe Nick!]</em>'
          : (st.org === 'euk' && curS.id === 3 ? ' <em>(Nhân thực: Pol ε/δ, Okazaki ~100–200 nt, nhiều bóng tái bản ori.)</em>' : '');
        capEl.innerHTML = enz
          ? `<strong>${enz.label}:</strong> ${enz.note}`
          : `<strong>${curS.label}:</strong> ${curS.desc}${extra}`;
      }
      if (orgNoteEl) {
        orgNoteEl.textContent = st.org === 'euk'
          ? 'Pol ε/δ • FEN1/RNase H • Nhiều ori'
          : 'Pol III • Pol I • 1 ori (vòng)';
      }
      wrap.querySelectorAll('[data-org]').forEach(b => b.classList.toggle('active', b.dataset.org === st.org));
      const toggleBtn = wrap.querySelector('[data-act="toggle"]');
      if (toggleBtn) toggleBtn.textContent = st.running ? '⏸ Dừng' : '▶ Chạy';
      wrap.querySelector('[data-act="labels"]').classList.toggle('active-toggle', st.labels);
      wrap.querySelector('[data-act="bases"]').classList.toggle('active-toggle', st.showBases);

      const forkPane = document.getElementById(`${cid}-fork-pane`);
      const msPane = document.getElementById(`${cid}-ms-pane`);
      if (forkPane && msPane) {
        forkPane.classList.toggle('hidden', st.tab !== 'fork');
        msPane.classList.toggle('hidden', st.tab !== 'ms');
      }
      wrap.querySelectorAll('[data-sim-tab]').forEach(b => b.classList.toggle('active', b.dataset.simTab === st.tab));
      wrap.querySelectorAll('[data-ms]').forEach(b => b.classList.toggle('active', b.dataset.ms === st.msMode));
      syncPlaybackBar(wrap, st);
      syncLab();
      if (st.tab === 'ms') drawMeselson();
    }

    function drawFork() {
      const w = canvas.width, h = canvas.height;
      const yc = Math.round(h * 0.54);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#f2f8f7';
      ctx.fillRect(0, 0, w, h);

      if (st.labels && st.showBases) {
        const legs = [['A', BASE_COL.A], ['T', BASE_COL.T], ['G', BASE_COL.G], ['C', BASE_COL.C]];
        let lx = 18;
        ctx.font = 'bold 8.5px "Be Vietnam Pro", Arial, sans-serif';
        legs.forEach(([b, col]) => {
          ctx.fillStyle = col; rRect(ctx, lx, h - 22, 13, 13, 3); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(b, lx + 6.5, h - 12);
          lx += 18;
        });
        ctx.fillStyle = RNA_C; rRect(ctx, lx + 4, h - 21, 18, 11, 3); ctx.fill();
        ctx.fillStyle = '#475569'; ctx.textAlign = 'left';
        ctx.fillText('Mồi RNA • Xanh ngọc: mạch cũ • Xanh dương: mạch mới', lx + 28, h - 12);
      }

      const t = st.t;
      const leftX = FORK_LEFT;
      const rightX = FORK_RIGHT;
      const phase = t * 0.012;

      const unwindP = easeInOut(smooth(t, 110, 700));
      const forkX = leftX + 34 + unwindP * (rightX - leftX - 60);
      const repPrimerP = easeInOut(smooth(t, 705, 800));
      const sealP = st.ligaseOn ? easeInOut(smooth(t, 785, 855)) : 0;
      const recoilP = easeInOut(smooth(t, 875, 1000));

      const sepMax = Math.min(72, Math.round(h * 0.22));
      const topY = yc - sepMax;
      const botY = yc + sepMax;
      const leadY = topY + 29; // 29px separation -> crisp 13px room for 2/3 H-bonds!
      const lagY = botY - 29;

      const basesArr = seqTop.slice(0, 8);
      const compMap = COMP_DNA;
      const bColMap = BASE_COL;

      if (unwindP <= 0.01) {
        drawDoubleHelix(ctx, leftX, rightX, yc, 18, phase, OLD_C, '#14b8a6', st.showBases, basesArr, compMap, bColMap);
        if (st.labels) {
          tag(ctx, '3′', leftX - 18, yc - 14, OLD_C); tag(ctx, '5′', leftX - 18, yc + 20, OLD_C);
          tag(ctx, '5′', rightX + 16, yc - 14, OLD_C); tag(ctx, '3′', rightX + 16, yc + 20, OLD_C);
          tag(ctx, st.org === 'euk' ? 'DNA mẹ mạch thẳng (nhiều điểm khởi đầu ori)' : 'DNA mẹ xoắn kép (khởi đầu tại điểm ori)', w / 2, yc - 38, '#0b2e33');
        }
        return;
      }

      if (recoilP > 0.05) {
        ctx.save();
        ctx.globalAlpha = recoilP;
        const amp = 14 * recoilP;
        drawDoubleHelix(ctx, leftX, rightX, topY + 14, amp, phase, OLD_C, NEW_C, st.showBases, basesArr, compMap, bColMap);
        drawDoubleHelix(ctx, leftX, rightX, botY - 14, amp, phase + 1.1, OLD_C, NEW_C, st.showBases, basesArr, compMap, bColMap);
        if (st.labels && recoilP > 0.45) {
          tag(ctx, 'DNA con 1: 1 mạch cũ + 1 mạch mới (bán bảo toàn)', w / 2, topY - 16, '#0f766e');
          tag(ctx, st.ligaseOn ? 'DNA con 2: 1 mạch cũ + 1 mạch mới (đã nối kín)' : '⚠ DNA con 2: CÒN KHE HỞ NICK (thiếu Ligase!)', w / 2, botY + 22, st.ligaseOn ? '#0f766e' : '#b91c1c', st.ligaseOn ? undefined : '#fee2e2');
        }
        ctx.restore();
      }

      if (recoilP < 0.96) {
        ctx.save();
        ctx.globalAlpha = 1 - recoilP * 0.92;

        // Avoid compressed bowtie >< when remaining helix width < 52px
        const helixStart = forkX + 24;
        const hasRightHelix = (rightX - helixStart) >= 52;
        if (hasRightHelix) {
          drawDoubleHelix(ctx, helixStart, rightX, yc, 16, phase, OLD_C, '#14b8a6', st.showBases, basesArr, compMap, bColMap);
        }

        // Parental single template rails (teal)
        const openEnd = Math.min(rightX - 18, Math.max(leftX + 10, forkX - 18));
        ctx.strokeStyle = OLD_C; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(leftX, topY); ctx.lineTo(openEnd, topY);
        if (hasRightHelix) ctx.quadraticCurveTo(forkX + 8, topY, helixStart, yc - 12);
        else ctx.lineTo(rightX - 2, topY);
        ctx.stroke();

        ctx.beginPath(); ctx.moveTo(leftX, botY); ctx.lineTo(openEnd, botY);
        if (hasRightHelix) ctx.quadraticCurveTo(forkX + 8, botY, helixStart, yc + 12);
        else ctx.lineTo(rightX - 2, botY);
        ctx.stroke();

        // 24 adjacent template nucleotides on BOTH rails
        if (st.showBases) {
          for (let i = 0; i < seqTop.length; i++) {
            const bx = baseX(i);
            if (hasRightHelix && bx > forkX - 14) break;
            drawBasePill(ctx, seqTop[i], bx, topY, 6.8, true);
            drawBasePill(ctx, COMP_DNA[seqTop[i]], bx, botY, 6.8, true);
          }
        }

        // SSB / RPA beads holding separated single strands
        for (let sx = leftX + 40; sx < openEnd - 16; sx += 92) {
          ctx.fillStyle = '#94a3b8';
          ctx.beginPath(); ctx.arc(sx, topY - 12, 4, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(sx, botY + 12, 4, 0, Math.PI * 2); ctx.fill();
        }

        // Topoisomerase & rotating Helicase hexamer (while unopened duplex remains)
        if (hasRightHelix && forkX + 54 < rightX - 6 && t < 760) {
          ctx.strokeStyle = '#475569'; ctx.lineWidth = 4.6;
          ctx.beginPath(); ctx.arc(forkX + 54, yc, 21, -1.2, 1.8); ctx.stroke();
          if (st.labels) tag(ctx, 'Topoisomerase', forkX + 54, yc - 32, '#334155');
        }
        if (hasRightHelix && t < 765) {
          for (let k = 0; k < 6; k++) {
            const ang = (k / 6) * Math.PI * 2 + phase * 1.5;
            ctx.fillStyle = '#d97706';
            ctx.beginPath(); ctx.arc(forkX + 16 + Math.cos(ang) * 8.2, yc + Math.sin(ang) * 8.2, 5, 0, Math.PI * 2); ctx.fill();
          }
          if (st.labels) tag(ctx, st.org === 'euk' ? 'CMG Helicase' : 'Helicase', forkX + 16, yc + 30, '#92400e');
        }

        const polName = st.org === 'euk' ? 'Pol ε' : 'Pol III';
        const lagPolName = st.org === 'euk' ? 'Pol δ' : 'Pol III';
        const pol1Name = st.org === 'euk' ? 'FEN1' : 'Pol I';

        // ===== LEADING STRAND (top, template 3'→5', continuous 5'→3' left→right) =====
        if (t >= 255) {
          const leadCount = Math.min(seqTop.length, Math.max(2, Math.round(2 + smooth(t, 320, 710) * (seqTop.length - 2))));
          const maxOpenIdx = seqTop.findLastIndex ? seqTop.findLastIndex((_, i) => !hasRightHelix || baseX(i) <= forkX - 14) : (() => { let m = -1; for (let i = 0; i < seqTop.length; i++) if (!hasRightHelix || baseX(i) <= forkX - 14) m = i; return m; })();
          const visLead = Math.min(leadCount - 1, Math.max(1, maxOpenIdx));

          // Continuous backbone rail for leading strand
          ctx.strokeStyle = NEW_C; ctx.lineWidth = 3.8;
          ctx.beginPath();
          ctx.moveTo(baseX(0) - 8, leadY);
          ctx.lineTo(baseX(visLead) + 8, leadY);
          ctx.stroke();

          // Amber RNA primer on indices 0..1 until Pol I/FEN1 replaces them
          const leadPrimerReplaced = repPrimerP > 0.2;
          if (!leadPrimerReplaced) {
            ctx.fillStyle = RNA_C;
            rRect(ctx, baseX(0) - 8, leadY - 5, BASE_STEP + 16, 10, 3); ctx.fill();
            if (st.labels && t < 380) tag(ctx, 'Primase / Mồi RNA', baseX(1) + 18, leadY + 20, '#92400e', '#fef3c7');
          }

          if (st.showBases) {
            for (let i = 0; i <= visLead; i++) {
              const bx = baseX(i);
              const tBase = seqTop[i];
              const isRNA = (!leadPrimerReplaced && i < 2);
              const nBase = isRNA ? DNA_TO_RNA[tBase] : COMP_DNA[tBase];
              drawHBonds(ctx, bx, topY + 7.5, leadY - 7.5, tBase, nBase, isRNA ? 'rgba(217,119,6,0.75)' : 'rgba(2,132,199,0.75)');
              if (isRNA) {
                ctx.fillStyle = RNA_C;
                rRect(ctx, bx - 7.2, leadY - 7.2, 14.4, 14.4, 3); ctx.fill();
                ctx.fillStyle = '#451a03'; ctx.font = 'bold 8px "Be Vietnam Pro", Arial, sans-serif';
                ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(nBase, bx, leadY + 0.5); ctx.textBaseline = 'alphabetic';
              } else {
                drawBasePill(ctx, nBase, bx, leadY, 6.8, true);
              }
            }
          }
          if (st.labels && t >= 360 && t < 770) arrow(ctx, baseX(1), leadY + 16, Math.max(baseX(2), baseX(visLead) - 10), leadY + 16, '#0369a1');
          if (t < 735) {
            const px = baseX(visLead);
            ctx.fillStyle = '#0284c7'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6;
            rRect(ctx, px - 15, leadY - 9, 30, 18, 9); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#fff'; ctx.font = 'bold 7.2px "Be Vietnam Pro", Arial, sans-serif';
            ctx.textAlign = 'center'; ctx.fillText(polName, px, leadY + 3);
          }
        }

        // ===== LAGGING STRAND (bottom, template 5'→3', contiguous Okazaki fragments 0..7, 8..15, 16..23) =====
        // If sealed (Ligase ON and past sealing point), draw ONE unbroken backbone straight across 0..23!
        const allSealed = st.ligaseOn && sealP > 0.72;
        if (allSealed) {
          ctx.strokeStyle = NEW_C; ctx.lineWidth = 3.8;
          ctx.beginPath();
          ctx.moveTo(baseX(0) - 8, lagY);
          ctx.lineTo(baseX(23) + 8, lagY);
          ctx.stroke();
        }

        FRAG_RANGES.forEach((f, idx) => {
          if (t < f.pStart || (hasRightHelix && baseX(f.i1) > forkX - 10)) return;
          const fGrow = easeInOut(smooth(t, f.sStart, f.sEnd));
          const primerReplaced = repPrimerP > (0.28 + idx * 0.24);
          const dnaSpan = (f.i1 - f.primerLen) - f.i0 + 1; // 6 DNA bases per fragment
          const drawnDna = t < f.sStart ? 0 : Math.min(dnaSpan, Math.max(1, Math.round(fGrow * dnaSpan)));
          const leftIdx = drawnDna > 0 ? (f.i1 - f.primerLen - drawnDna + 1) : (f.i1 - f.primerLen + 1);
          const rightEndX = baseX(f.i1) + 7.5;
          const leftEndX = baseX(leftIdx) - 7.5;

          // Contiguous fragment backbone segment (leaves exact 3px phosphodiester nick before Ligase!)
          if (!allSealed) {
            ctx.strokeStyle = NEW_C; ctx.lineWidth = 3.8;
            ctx.beginPath();
            ctx.moveTo(rightEndX, lagY);
            ctx.lineTo(leftEndX, lagY);
            ctx.stroke();
          }

          // Render exact nucleotide pills & 2/3 H-bonds for BOTH primer (amber) & DNA bases (blue/colored)
          for (let i = f.i1; i >= leftIdx; i--) {
            const bx = baseX(i);
            const tBase = COMP_DNA[seqTop[i]];
            const isRNA = (!primerReplaced && i > f.i1 - f.primerLen);
            const nBase = isRNA ? DNA_TO_RNA[tBase] : seqTop[i];
            if (st.showBases) {
              drawHBonds(ctx, bx, lagY + 7.5, botY - 7.5, nBase, tBase, isRNA ? 'rgba(217,119,6,0.75)' : 'rgba(2,132,199,0.75)');
              if (isRNA) {
                ctx.fillStyle = RNA_C;
                rRect(ctx, bx - 7.2, lagY - 7.2, 14.4, 14.4, 3); ctx.fill();
                ctx.fillStyle = '#451a03'; ctx.font = 'bold 8px "Be Vietnam Pro", Arial, sans-serif';
                ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(nBase, bx, lagY + 0.5); ctx.textBaseline = 'alphabetic';
              } else {
                drawBasePill(ctx, nBase, bx, lagY, 6.8, true);
              }
            } else {
              ctx.fillStyle = isRNA ? RNA_C : NEW_C;
              rRect(ctx, bx - 9, lagY - 4, 18, 8, 2); ctx.fill();
            }
          }

          // Backward arrow showing Okazaki synthesis direction (← opposite to unwinding!)
          if (st.labels && t < 720 && idx < 2 && drawnDna >= 2) {
            arrow(ctx, baseX(f.i1 - 1), lagY - 17, baseX(leftIdx) + 2, lagY - 17, '#7c3aed');
          }

          // Moving Pol III / Pol δ badge while extending
          if (t >= f.sStart && fGrow < 0.99 && t < 740) {
            const px = baseX(leftIdx);
            ctx.fillStyle = '#0284c7'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6;
            rRect(ctx, px - 15, lagY - 9, 30, 18, 9); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#fff'; ctx.font = 'bold 7.2px "Be Vietnam Pro", Arial, sans-serif';
            ctx.textAlign = 'center'; ctx.fillText(lagPolName, px, lagY + 3);
          }

          // Visible DNA Pol I / FEN1 sweeping across amber primer to replace with DNA!
          if (t >= 705 && t < 825 && !primerReplaced) {
            const pMid = (baseX(f.i1 - 1) + baseX(f.i1)) / 2;
            ctx.fillStyle = '#7c3aed'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
            rRect(ctx, pMid - 16, lagY - 9, 32, 18, 9); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#fff'; ctx.font = 'bold 7.2px "Be Vietnam Pro", Arial, sans-serif';
            ctx.textAlign = 'center'; ctx.fillText(pol1Name, pMid, lagY + 3);
          }

          // Exact phosphodiester seam between fragment (idx-1).i1 and fragment idx.i0 (zero missing bases!)
          if (idx > 0 && drawnDna >= dnaSpan) {
            const seamX = (baseX(f.i0 - 1) + baseX(f.i0)) / 2;
            if (!allSealed && st.ligaseOn && sealP > 0.04) {
              ctx.fillStyle = '#15803d'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
              rRect(ctx, seamX - 18, lagY - 9, 36, 18, 9); ctx.fill(); ctx.stroke();
              ctx.fillStyle = '#fff'; ctx.font = 'bold 7.2px "Be Vietnam Pro", Arial, sans-serif';
              ctx.textAlign = 'center'; ctx.fillText('Ligase', seamX, lagY + 3);
            } else if (!st.ligaseOn) {
              ctx.fillStyle = '#dc2626';
              ctx.beginPath(); ctx.arc(seamX, lagY, 5.2 + Math.sin(t * 0.25) * 1.4, 0, Math.PI * 2); ctx.fill();
              if (st.labels) tag(ctx, 'Nick!', seamX, lagY - 16, '#b91c1c', '#fee2e2');
            }
          }
        });

        if (st.labels) {
          tag(ctx, '3′', leftX - 18, topY + 4, OLD_C);
          tag(ctx, '5′', leftX - 18, botY + 4, OLD_C);
          if (t >= 370 && t < 770) tag(ctx, 'Mạch dẫn đầu (liên tục 5′→3′ • A=T 2 LK • G≡C 3 LK)', 335, topY - 22, '#0369a1');
          if (t >= 410 && t < 705) tag(ctx, 'Okazaki (tổng hợp ← ngược chiều tháo xoắn)', 265, botY + 26, '#6d28d9');
          if (t >= 705 && t < 875) {
            tag(ctx, st.ligaseOn ? (allSealed ? `✅ Đã thay mồi & nối kín 100% các đoạn Okazaki` : `${pol1Name} thay mồi • Ligase đang nối khe`) : '⚠ TẮT Ligase: các đoạn Okazaki còn hở Nick!', w / 2, botY + 26, st.ligaseOn ? '#15803d' : '#b91c1c', st.ligaseOn ? '#dcfce7' : '#fee2e2');
          }
        }
        ctx.restore();
      }
    }

    function drawMeselson() {
      if (!msCanvas) return;
      const mc = msCanvas.getContext('2d');
      const w = msCanvas.width, h = msCanvas.height;
      mc.clearRect(0, 0, w, h);
      mc.fillStyle = '#f2f8f7'; mc.fillRect(0, 0, w, h);
      mc.font = 'bold 13px "Be Vietnam Pro", Arial, sans-serif';
      mc.fillStyle = '#0b2e33';
      mc.textAlign = 'left';
      mc.fillText('Thí nghiệm Meselson–Stahl (ly tâm CsCl & mô hình DNA từng thế hệ)', 20, 24);

      const cols = [
        { lbl: 'Thế hệ 0 (¹⁵N)', bands: [{ y: 0.72, col: OLD_C, txt: 'Nặng (100%)', pair: [OLD_C, OLD_C] }] },
        {
          lbl: 'Thế hệ 1 (¹⁴N)',
          bands: st.msMode === 'semi'
            ? [{ y: 0.50, col: '#0891b2', txt: 'Trung gian (100%)', pair: [OLD_C, NEW_C] }]
            : st.msMode === 'cons'
              ? [{ y: 0.30, col: NEW_C, txt: 'Nhẹ (50%)', pair: [NEW_C, NEW_C] }, { y: 0.72, col: OLD_C, txt: 'Nặng (50%)', pair: [OLD_C, OLD_C] }]
              : [{ y: 0.50, col: '#6366f1', txt: 'Trung gian (100%)', pair: ['#6366f1', '#6366f1'] }]
        },
        {
          lbl: 'Thế hệ 2 (¹⁴N)',
          bands: st.msMode === 'semi'
            ? [{ y: 0.30, col: NEW_C, txt: 'Nhẹ (50%)', pair: [NEW_C, NEW_C] }, { y: 0.52, col: '#0891b2', txt: 'Trung gian (50%)', pair: [OLD_C, NEW_C] }]
            : st.msMode === 'cons'
              ? [{ y: 0.30, col: NEW_C, txt: 'Nhẹ (75%)', pair: [NEW_C, NEW_C] }, { y: 0.72, col: OLD_C, txt: 'Nặng (25%)', pair: [OLD_C, OLD_C] }]
              : [{ y: 0.40, col: '#6366f1', txt: 'Hơi nhẹ hơn (100%)', pair: ['#6366f1', NEW_C] }]
        }
      ];

      cols.forEach((c, i) => {
        const tx = 128 + i * 244;
        mc.strokeStyle = '#64748b'; mc.lineWidth = 2.6;
        mc.fillStyle = '#ffffff';
        rRect(mc, tx - 36, 52, 72, 174, [6, 6, 32, 32]);
        mc.fill(); mc.stroke();
        c.bands.forEach(b => {
          const by = 52 + b.y * 165;
          mc.fillStyle = b.col;
          mc.fillRect(tx - 32, by - 4.5, 64, 9);
          mc.font = 'bold 9.5px "Be Vietnam Pro", Arial, sans-serif';
          mc.fillStyle = '#0f172a';
          mc.textAlign = 'center';
          mc.fillText(b.txt, tx, by - 9);
          drawMiniHelixPair(mc, tx + 62, by, b.pair[0], b.pair[1]);
        });
        mc.font = 'bold 11.5px "Be Vietnam Pro", Arial, sans-serif';
        mc.fillStyle = '#0b2e33';
        mc.textAlign = 'center';
        mc.fillText(c.lbl, tx, 248);
      });
      mc.textAlign = 'left';

      if (msCap) {
        msCap.innerHTML = st.msMode === 'semi'
          ? '<strong>✅ Bán bảo toàn (ĐÚNG):</strong> Thế hệ 1 toàn vạch lai (1 ngọc + 1 xanh); thế hệ 2 tách 50% nhẹ + 50% trung gian — khớp hoàn toàn thực nghiệm.'
          : st.msMode === 'cons'
            ? '<strong>❌ Bảo toàn (SAI):</strong> Nếu đúng, thế hệ 1 phải có 2 vạch nặng/nhẹ tách biệt, trái với kết quả thực nghiệm.'
            : '<strong>❌ Phân tán (SAI):</strong> Thế hệ 2 thực tế có vạch nhẹ riêng, không dồn thành 1 vạch pha trộn duy nhất.';
      }
    }

    function tick(ts) {
      if (!activeLoops.has(cid)) return;
      if (!loopRef.lastTs) loopRef.lastTs = ts;
      const dt = Math.min(0.05, (ts - loopRef.lastTs) / 1000);
      loopRef.lastTs = ts;
      if (st.running && st.tab === 'fork') {
        const prevS = currentStage().id;
        st.t += dt * BASE_SPEED * (st.speed || 1);
        if (st.t >= 1000) st.t = 0;
        const nextS = currentStage().id;
        if (scrub) scrub.value = String(Math.round(st.t));
        if (pctEl) pctEl.textContent = `${Math.round(st.t / 10)}%`;
        if (nextS !== prevS) {
          if (st.pauseOnStage) {
            st.t = DNA_STAGES[nextS].start + 2;
            st.running = false;
          }
          syncUI();
        }
      }
      if (st.tab === 'fork') drawFork();
      loopRef.raf = requestAnimationFrame(tick);
    }

    wrap.querySelector('[data-act="toggle"]').onclick = () => { st.running = !st.running; st.activeEnz = null; syncUI(); };
    wrap.querySelector('[data-act="reset"]').onclick = () => { st.running = false; st.t = 0; st.activeEnz = null; syncUI(); drawFork(); };
    wrap.querySelector('[data-act="labels"]').onclick = () => { st.labels = !st.labels; syncUI(); drawFork(); };
    wrap.querySelector('[data-act="bases"]').onclick = () => { st.showBases = !st.showBases; syncUI(); drawFork(); };
    if (scrub) scrub.oninput = (e) => { st.t = Number(e.target.value) || 0; st.running = false; st.activeEnz = null; syncUI(); drawFork(); };
    wrap.querySelectorAll('[data-stage-t]').forEach(btn => {
      btn.onclick = () => { st.t = Number(btn.dataset.stageT); st.running = false; st.activeEnz = null; syncUI(); drawFork(); };
    });
    wrap.querySelectorAll('[data-enz]').forEach(btn => {
      btn.onclick = () => {
        const en = DNA_ENZYMES.find(x => x.id === btn.dataset.enz);
        if (!en) return;
        st.activeEnz = en.id; st.t = en.t; st.running = false; syncUI(); drawFork();
      };
    });
    wrap.querySelectorAll('[data-org]').forEach(btn => {
      btn.onclick = () => { st.org = btn.dataset.org; syncUI(); drawFork(); };
    });
    wrap.querySelectorAll('[data-sim-tab]').forEach(btn => {
      btn.onclick = () => { st.tab = btn.dataset.simTab; syncUI(); };
    });
    wrap.querySelectorAll('[data-ms]').forEach(btn => {
      btn.onclick = () => { st.msMode = btn.dataset.ms; drawMeselson(); syncUI(); };
    });
    bindPlaybackBar(wrap, st, () => DNA_STAGES, () => { syncUI(); drawFork(); });

    syncUI();
    drawFork();
    loopRef.raf = requestAnimationFrame(tick);
  }

  // ===== BÀI 2: PHIÊN MÃ ↔ DỊCH MÃ — MẶT CẮT NGANG 2D CHUẨN KHOA HỌC (HOC HỎI HEYPROF) =====
  function renderDogmaMarkup(p, isZoom) {
    return `
      <div class="pb-sim-card pb-sim-b02 ${isZoom ? 'is-zoom' : ''}" id="${p}-wrap">
        <div class="pb-sim-head">
          <span class="pb-sim-title-pill">🧬 Phiên mã &amp; Dịch mã</span>
          <div class="pb-sim-head-actions">
            <button type="button" class="pb-seg-btn" data-proc="tx">Phiên mã</button>
            <button type="button" class="pb-seg-btn active" data-proc="tl">Dịch mã</button>
            ${isZoom ? '' : `<button type="button" class="pb-diagram-zoom-btn pb-nowrap-btn" data-pb-sim-zoom="b02">🔍 Phóng to</button>`}
          </div>
        </div>
        <div class="pb-sim-subrow">
          <div class="pb-seg-row" role="group" aria-label="Loại tế bào">
            <button type="button" class="pb-org-btn" data-org="pro">Nhân sơ</button>
            <button type="button" class="pb-org-btn active" data-org="euk">Nhân thực</button>
          </div>
          <span class="pb-sim-mini-note" id="${p}-org-note">Mũ 5′ • Cắt intron • Met</span>
        </div>
        <div class="pb-sim-stage">
          <canvas id="${p}-canvas" width="760" height="${isZoom ? 348 : 300}"></canvas>
          <div class="pb-sim-ov left">
            <button type="button" class="pb-sim-btn primary" data-act="toggle">▶ Chạy</button>
            <button type="button" class="pb-sim-btn" data-act="reset" title="Đặt lại từ đầu">↺</button>
          </div>
          <div class="pb-sim-ov right">
            ${isZoom ? `<button type="button" class="pb-sim-btn" data-act="poly" style="display:none">🔗 Polysome</button>` : ''}
            <button type="button" class="pb-sim-btn active-toggle" data-act="labels">🏷 Nhãn</button>
          </div>
        </div>
        <div class="pb-timeline-row">
          <input type="range" id="${p}-scrub" min="0" max="1000" value="360" aria-label="Thanh thời gian phiên mã / dịch mã" />
          <span class="pb-tl-pct" id="${p}-pct">36%</span>
        </div>
        ${renderPlaybackBarHtml(p)}
        <div class="pb-step-bar" id="${p}-stages"></div>
        <div class="pb-step-caption" id="${p}-cap"></div>
        ${isZoom ? `<div class="pb-b02-lab" id="${p}-lab"></div>` : ''}
      </div>
    `;
  }

  function mountDogma(cid, isZoom = false) {
    stop(cid);
    const wrap = document.getElementById(`${cid}-wrap`);
    const canvas = document.getElementById(`${cid}-canvas`);
    const scrub = document.getElementById(`${cid}-scrub`);
    const pctEl = document.getElementById(`${cid}-pct`);
    const stagesEl = document.getElementById(`${cid}-stages`);
    const capEl = document.getElementById(`${cid}-cap`);
    const orgNoteEl = document.getElementById(`${cid}-org-note`);
    const labEl = document.getElementById(`${cid}-lab`);
    const polyBtn = wrap ? wrap.querySelector('[data-act="poly"]') : null;
    if (!wrap || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!savedStates.b02) {
      savedStates.b02 = {
        running: false,
        proc: 'tl',
        org: 'euk',
        t: 360,
        labels: true,
        spliceVar: 'A',
        polysome: false,
        mrna: DEFAULT_MRNA,
        speed: 1,
        pauseOnStage: false
      };
    }
    const st = savedStates.b02;
    const loopRef = { raf: null, lastTs: 0, st };
    activeLoops.set(cid, loopRef);

    function list() {
      if (st.proc === 'tx') return st.org === 'pro' ? TX_PRO_STAGES : TX_EUK_STAGES;
      return TL_STAGES;
    }
    function curStage() {
      const l = list();
      return l.find(s => st.t >= s.start && st.t < s.end) || l[l.length - 1];
    }

    function getActiveCodonList() {
      const cds = parseCodons(st.mrna, st.org);
      if (st.org === 'euk' && st.spliceVar === 'B') {
        // Alternative splicing: skip Exon 2 (GGA / codon index 2)
        return [cds[0], cds[1], cds[3], cds[4]].map((x, idx) => ({ ...x, idx }));
      }
      return cds;
    }

    function syncLab() {
      if (!isZoom || !labEl) return;
      const cds = parseCodons(st.mrna, st.org);
      const mut = analyzeMutation(st.mrna);
      const spliceBar = (st.proc === 'tx' && st.org === 'euk') ? `
        <div class="pb-lab-row">
          <span class="pb-lab-lbl">✂️ Cắt nối chọn lọc (Alternative Splicing):</span>
          <div class="pb-seg-row">
            <button type="button" class="pb-seg-btn ${st.spliceVar === 'A' ? 'active' : ''}" data-svar="A">Biến thể A (Đủ Exon 1–2–3 → 4 aa)</button>
            <button type="button" class="pb-seg-btn ${st.spliceVar === 'B' ? 'active' : ''}" data-svar="B">Biến thể B (Bỏ Exon 2 → 3 aa)</button>
          </div>
        </div>
      ` : '';

      const seqCols = cds.map((cd, i) => {
        const skipped = (st.org === 'euk' && st.spliceVar === 'B' && i === 2);
        const baseBtns = cd.c.split('').map((b, bi) => {
          const gi = i * 3 + bi;
          const origB = DEFAULT_MRNA[gi];
          const changed = b !== origB;
          return `<button type="button" class="pb-base-btn ${changed ? 'is-mut' : ''}" data-bi="${gi}" style="background:${BASE_COL[b]}" title="Chạm đổi nucleotide vị trí ${gi + 1} (gốc: ${origB})">${b}</button>`;
        }).join('');
        return `
          <div class="pb-seq-col ${skipped ? 'is-skipped' : ''}">
            <div class="pb-seq-dna" title="Mạch mã hoá DNA 5′→3′">${cd.dna}</div>
            <div class="pb-seq-tmpl" title="Mạch khuôn DNA 3′→5′">${cd.tmpl}</div>
            <div class="pb-seq-mrna">${baseBtns}</div>
            <div class="pb-seq-aa" style="color:${cd.rawAa === 'STOP' ? '#dc2626' : '#0f766e'}">${skipped ? '<i>(Bỏ)</i>' : cd.aa}</div>
          </div>
        `;
      }).join('');

      labEl.innerHTML = `
        ${spliceBar}
        <div class="pb-lab-row">
          <span class="pb-lab-lbl">🧪 Bảng đối chiếu <strong>DNA → mRNA → aa</strong> (chạm base trên mRNA để thử đột biến):</span>
          <button type="button" class="pb-sim-btn" data-act="reset-seq">↺ Khôi phục gốc</button>
        </div>
        <div class="pb-seq-grid">
          <div class="pb-seq-legend">
            <div>DNA mã hoá 5′→3′</div>
            <div>DNA khuôn 3′→5′</div>
            <div>mRNA 5′→3′</div>
            <div>Amino acid</div>
          </div>
          ${seqCols}
        </div>
        <div class="pb-mut-badge kind-${mut.kind}">${mut.text}</div>
      `;

      labEl.querySelectorAll('[data-svar]').forEach(b => {
        b.onclick = () => {
          st.spliceVar = b.dataset.svar;
          if (st.proc === 'tx' && st.t < 560) st.t = 630;
          syncUI();
          draw();
        };
      });
      labEl.querySelectorAll('[data-bi]').forEach(b => {
        b.onclick = () => {
          const gi = Number(b.dataset.bi);
          const order = ['A', 'U', 'G', 'C'];
          const next = order[(order.indexOf(st.mrna[gi]) + 1) % 4];
          st.mrna = st.mrna.slice(0, gi) + next + st.mrna.slice(gi + 1);
          syncUI();
          draw();
        };
      });
      const rBtn = labEl.querySelector('[data-act="reset-seq"]');
      if (rBtn) rBtn.onclick = () => { st.mrna = DEFAULT_MRNA; st.spliceVar = 'A'; syncUI(); draw(); };
    }

    function syncUI() {
      if (scrub) scrub.value = String(Math.round(st.t));
      if (pctEl) pctEl.textContent = `${Math.round(st.t / 10)}%`;
      const l = list();
      const s = curStage();
      if (stagesEl) {
        stagesEl.innerHTML = l.map(x => `<button type="button" class="pb-step-chip ${x.id === s.id ? 'active' : ''}" data-st-t="${Math.round((x.start + x.end) / 2)}">${x.label}</button>`).join('');
        stagesEl.querySelectorAll('[data-st-t]').forEach(b => {
          b.onclick = () => { st.t = Number(b.dataset.stT); st.running = false; syncUI(); draw(); };
        });
      }
      let extraCap = '';
      if (st.proc === 'tl' && st.polysome) {
        extraCap = ' <em>(Polysome: nhiều ribosome dịch mã đồng thời tăng tốc tổng hợp protein — chuỗi dài dần về đầu 3′.)</em>';
      } else if (st.proc === 'tx' && st.org === 'euk' && s.id === 3) {
        extraCap = st.spliceVar === 'B' ? ' <em>[Biến thể B: bỏ exon 2 → 3 aa]</em>' : ' <em>[Biến thể A: giữ đủ 3 exon → 4 aa]</em>';
      } else if (st.proc === 'tl' && s.id === 0) {
        extraCap = st.org === 'pro' ? ' <em>(Nhân sơ: vùng Shine–Dalgarno, aa mở đầu fMet.)</em>' : ' <em>(Nhân thực: quét từ mũ 5′, aa mở đầu Met.)</em>';
      }
      if (capEl) capEl.innerHTML = `<strong>${s.label}:</strong> ${s.desc}${extraCap}`;
      if (orgNoteEl) {
        orgNoteEl.textContent = st.org === 'pro'
          ? 'Không intron • Kẹp tóc G–C • fMet'
          : 'Mũ 5′ • Cắt intron • Poly-A • Met';
      }
      wrap.querySelectorAll('[data-proc]').forEach(b => b.classList.toggle('active', b.dataset.proc === st.proc));
      wrap.querySelectorAll('[data-org]').forEach(b => b.classList.toggle('active', b.dataset.org === st.org));
      const tgl = wrap.querySelector('[data-act="toggle"]');
      if (tgl) tgl.textContent = st.running ? '⏸ Dừng' : '▶ Chạy';
      const lblBtn = wrap.querySelector('[data-act="labels"]');
      if (lblBtn) lblBtn.classList.toggle('active-toggle', !!st.labels);
      if (polyBtn) {
        polyBtn.style.display = st.proc === 'tl' ? '' : 'none';
        polyBtn.classList.toggle('active-toggle', !!st.polysome);
        polyBtn.textContent = st.polysome ? '🔗 1 Ribosome' : '🔗 Polysome';
      }
      syncPlaybackBar(wrap, st);
      syncLab();
    }

    // ---------- DRAW TRANSCRIPTION ----------
    function drawTranscription(w, h) {
      const yc = st.org === 'euk' ? Math.round(h * 0.56) : Math.round(h * 0.58);
      ctx.fillStyle = '#f2f8f7';
      ctx.fillRect(0, 0, w, h);

      // Subtle base-legend strip at bottom
      const legItems = [
        ['A', BASE_COL.A], ['T', BASE_COL.T], ['G', BASE_COL.G], ['C', BASE_COL.C], ['U', BASE_COL.U]
      ];
      if (st.labels) {
        ctx.font = 'bold 9px "Be Vietnam Pro", Arial, sans-serif';
        let lx = 18;
        legItems.forEach(([b, col]) => {
          ctx.fillStyle = col;
          rRect(ctx, lx, h - 22, 13, 13, 3);
          ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.textAlign = 'center';
          ctx.fillText(b, lx + 6.5, h - 12);
          lx += 18;
        });
        ctx.fillStyle = '#475569';
        ctx.textAlign = 'left';
        ctx.fillText(st.org === 'euk' ? 'Nhân thực (có Exon/Intron)' : 'Nhân sơ (không Intron)', lx + 6, h - 12);
      }

      if (st.org === 'euk') drawTxEuk(w, h, yc);
      else drawTxPro(w, h, yc);
    }

    function drawGeneStrandPairs(xStart, xEnd, yc, bubLeft, bubRight, bubbleOpen, dnaSeqCoding, tPhase, showBases, showHybrid) {
      // Closed double helix left & right
      if (bubLeft > xStart + 8) {
        drawDoubleHelix(ctx, xStart, bubLeft, yc, 13, tPhase, '#0f766e', '#14b8a6', false, [], {}, {});
      }
      if (xEnd > bubRight + 8) {
        drawDoubleHelix(ctx, bubRight, xEnd, yc, 13, tPhase, '#0f766e', '#14b8a6', false, [], {}, {});
      }
      // Unified FLAT-MIDDLE transcription bubble (zero overlapping base pills at edges!)
      if (bubbleOpen > 0.02 && bubRight > bubLeft + 10) {
        const bw = bubRight - bubLeft;
        const ramp = 20;
        const yTopFlat = yc - 44 * bubbleOpen;
        const yBotFlat = yc + 40 * bubbleOpen;
        const yRnaFlat = yc + 12 * bubbleOpen;

        // Coding strand (top, 5'->3')
        ctx.strokeStyle = '#0f766e';
        ctx.lineWidth = 3.8;
        ctx.beginPath();
        ctx.moveTo(bubLeft, yc);
        ctx.quadraticCurveTo(bubLeft + ramp * 0.5, yTopFlat, bubLeft + ramp, yTopFlat);
        ctx.lineTo(bubRight - ramp, yTopFlat);
        ctx.quadraticCurveTo(bubRight - ramp * 0.5, yTopFlat, bubRight, yc);
        ctx.stroke();

        // Template strand (bottom, 3'->5')
        ctx.strokeStyle = '#14b8a6';
        ctx.lineWidth = 3.8;
        ctx.beginPath();
        ctx.moveTo(bubLeft, yc);
        ctx.quadraticCurveTo(bubLeft + ramp * 0.5, yBotFlat, bubLeft + ramp, yBotFlat);
        ctx.lineTo(bubRight - ramp, yBotFlat);
        ctx.quadraticCurveTo(bubRight - ramp * 0.5, yBotFlat, bubRight, yc);
        ctx.stroke();

        // Evenly spaced parallel base columns strictly inside flat middle [ramp+10 .. bw-ramp-10]
        if (showBases && bubbleOpen > 0.55) {
          const innerL = bubLeft + ramp + 12;
          const innerR = bubRight - ramp - 12;
          const n = dnaSeqCoding.length;
          const step = n > 1 ? (innerR - innerL) / (n - 1) : 0;

          if (showHybrid) {
            ctx.strokeStyle = '#0284c7';
            ctx.lineWidth = 3.4;
            ctx.beginPath();
            ctx.moveTo(innerL - 8, yRnaFlat);
            ctx.lineTo(innerR + 8, yRnaFlat);
            ctx.stroke();
          }

          for (let i = 0; i < n; i++) {
            const bx = innerL + i * step;
            const cb = dnaSeqCoding[i];
            const tb = COMP_DNA[cb];
            // Coding base chip
            drawBasePill(ctx, cb, bx, yTopFlat, 6.8, true);
            // Template base chip
            drawBasePill(ctx, tb, bx, yBotFlat, 6.8, true);
            // DNA-RNA hybrid inside active site with exact 2/3 Hydrogen bonds!
            if (showHybrid) {
              const rb = DNA_TO_RNA[tb];
              drawHBonds(ctx, bx, yRnaFlat + 7.5, yBotFlat - 7.5, rb, tb, 'rgba(2,132,199,0.75)');
              drawBasePill(ctx, rb, bx, yRnaFlat, 6.8, true);
            }
          }
        }
        return { exitX: bubLeft + ramp + 4, exitY: yRnaFlat };
      }
      return { exitX: bubLeft, exitY: yc };
    }

    function drawContinuousMRNAExit(exitX, exitY, startX, mrnaY, drawSegments) {
      // Single continuous curved nascent RNA emerging directly from inside RNA polymerase!
      ctx.save();
      const kneeX = Math.max(startX + 18, exitX - 28);
      if (drawSegments && drawSegments.length) {
        // Draw thin guide backbone from exit point inside bubble straight into the exon/intron ribbon
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 4.6;
        ctx.beginPath();
        ctx.moveTo(exitX, exitY);
        ctx.bezierCurveTo(exitX - 18, exitY, kneeX + 26, mrnaY, kneeX, mrnaY);
        ctx.lineTo(startX, mrnaY);
        ctx.stroke();
      } else {
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 4.8;
        ctx.beginPath();
        ctx.moveTo(exitX, exitY);
        ctx.bezierCurveTo(exitX - 18, exitY, kneeX + 26, mrnaY, kneeX, mrnaY);
        ctx.lineTo(startX, mrnaY);
        ctx.stroke();
      }
      ctx.restore();
      return { kneeX };
    }

    function drawTxEuk(w, h, yc) {
      const cds = parseCodons(st.mrna, 'euk');
      const dnaCoding = cds.map(x => x.dna).join('').slice(0, 15);
      const t = st.t;
      const inExport = t >= 860;
      const inPolyA = t >= 720 && t < 860;
      const inSplice = t >= 540 && t < 720;

      const xL = 36, xR = w - 36;
      const pX = 115, tX = w - 120;

      const openP = t < 130 ? 0 : (t < 260 ? easeInOut((t - 130) / 130) : (t < 730 ? 1 : 1 - easeInOut((t - 730) / 90)));
      const moveP = easeInOut(smooth(t, 240, 560));
      const bubCenter = 228 + moveP * (w - 438);
      const bubHalf = 118 * openP;
      const bubLeft = Math.max(xL + 16, bubCenter - bubHalf);
      const bubRight = Math.min(xR - 16, bubCenter + bubHalf);
      let exitPt = { exitX: bubLeft + 24, exitY: yc + 12 };

      const dnaAlpha = inExport ? Math.max(0.2, 1 - smooth(t, 860, 920) * 0.8) : 1;
      ctx.save();
      ctx.globalAlpha = dnaAlpha;
      if (t < 130) {
        drawDoubleHelix(ctx, xL, xR, yc, 14, t * 0.008, '#0f766e', '#14b8a6', false, [], {}, {});
        const dock = easeInOut(smooth(t, 10, 100));
        ctx.fillStyle = '#f59e0b'; ctx.strokeStyle = '#b45309'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(pX + 18, yc - 22 + (1 - dock) * -32, 32, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#451a03'; ctx.font = 'bold 9.5px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'center'; ctx.fillText('TBP', pX + 18, yc - 19 + (1 - dock) * -32);
      } else {
        if (openP > 0.05) {
          ctx.fillStyle = 'rgba(217, 119, 6, 0.13)';
          ctx.strokeStyle = 'rgba(217, 119, 6, 0.65)';
          ctx.lineWidth = 2;
          rRect(ctx, bubCenter - 130 * openP, yc - 62 * openP, 260 * openP, 124 * openP, 48);
          ctx.fill(); ctx.stroke();
        }
        const winStart = Math.round(moveP * 7);
        const winSeq = dnaCoding.slice(winStart, winStart + 8);
        exitPt = drawGeneStrandPairs(xL, xR, yc, bubLeft, bubRight, openP, winSeq, t * 0.008, openP > 0.45 && t < 730, t >= 175 && t < 720);
      }

      // Promoter & Terminator badges on track
      rRect(ctx, pX - 18, yc + 52, 36, 15, 4);
      ctx.fillStyle = '#fef3c7'; ctx.fill(); ctx.strokeStyle = '#d97706'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = '#92400e'; ctx.font = 'bold 8.5px "Be Vietnam Pro", Arial, sans-serif';
      ctx.textAlign = 'center'; ctx.fillText('P (+1)', pX, yc + 63);

      rRect(ctx, tX - 16, yc + 52, 32, 15, 4);
      ctx.fillStyle = '#fee2e2'; ctx.fill(); ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = '#991b1b'; ctx.fillText('T', tX, yc + 63);

      if (st.labels) {
        ctx.fillStyle = '#0f766e'; ctx.font = 'bold 9.5px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'left'; ctx.fillText('5′', xL - 16, yc - 8);
        ctx.fillStyle = '#14b8a6'; ctx.fillText('3′', xL - 16, yc + 13);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#0f766e'; ctx.fillText('3′', xR + 16, yc - 8);
        ctx.fillStyle = '#14b8a6'; ctx.fillText('5′', xR + 16, yc + 13);
        if (openP > 0.35 && t < 730) tag(ctx, 'RNA pol II (lai DNA–RNA • A=U 2 LK • G≡C 3 LK)', bubCenter, yc + 74, '#92400e');
        else if (t >= 730 && !inExport) tag(ctx, 'DNA đóng xoắn lại nguyên vẹn', w * 0.5, yc + 56, '#0f766e');
      }
      ctx.restore();

      // UNIFIED CONTINUOUS mRNA emerging DIRECTLY out of RNA polymerase II!
      if (t >= 245) {
        const spP = inSplice ? easeInOut(smooth(t, 555, 700)) : (t >= 720 ? 1 : 0);
        const paP = inPolyA ? easeInOut(smooth(t, 735, 845)) : (inExport ? 1 : 0);
        const exP = inExport ? easeInOut(smooth(t, 865, 975)) : 0;

        const baseY = inExport ? (84 + exP * 92) : (inPolyA ? 96 : 80);
        const skipEx2 = st.spliceVar === 'B';
        const segDefs = [
          { lbl: 'Exon 1', w: 92, col: '#0284c7', isIntron: false },
          { lbl: 'Intron 1', w: 72, col: '#94a3b8', isIntron: true },
          { lbl: 'Exon 2', w: 74, col: '#0d9488', isIntron: skipEx2 },
          { lbl: 'Intron 2', w: 72, col: '#94a3b8', isIntron: true },
          { lbl: 'Exon 3', w: 92, col: '#0284c7', isIntron: false }
        ];
        const totalMaxW = segDefs.reduce((a, b) => a + b.w, 0);
        const targetSplicedW = segDefs.filter(s => !s.isIntron).reduce((a, b) => a + b.w, 0);

        // During elongation (<540), ribbon grows LEFT from exit point & stays 100% ATTACHED to RNA pol II!
        const growFrac = t < 540 ? smooth(t, 245, 535) : 1;
        const rawCurW = growFrac * totalMaxW;
        const elongEndX = Math.min(w - 110, Math.max(210, exitPt.exitX - 18));
        const elongStartX = Math.max(128, elongEndX - rawCurW);
        const curStartX = inExport
          ? (w / 2 - (targetSplicedW + 68) / 2)
          : (t < 540 ? elongStartX : (128 + spP * ((totalMaxW - targetSplicedW) * 0.5)));

        // Draw curved blue connector from enzyme active site right into the growing mRNA ribbon!
        if (t < 720) {
          const rightAttachX = t < 540 ? (curStartX + rawCurW) : (curStartX + totalMaxW - spP * (totalMaxW - targetSplicedW));
          ctx.save();
          ctx.strokeStyle = '#0284c7';
          ctx.lineWidth = 4.6;
          ctx.beginPath();
          ctx.moveTo(exitPt.exitX, exitPt.exitY);
          ctx.bezierCurveTo(exitPt.exitX - 12, exitPt.exitY - 38, rightAttachX + 26, baseY + 12, Math.max(curStartX, rightAttachX - 4), baseY);
          ctx.stroke();
          ctx.restore();
        }

        let cx = curStartX;
        let drawn = 0;
        segDefs.forEach(seg => {
          const effFrac = clamp((rawCurW - drawn) / seg.w);
          drawn += seg.w;
          if (effFrac <= 0.02) return;
          const sw = seg.w * effFrac * (seg.isIntron ? (1 - spP * 0.96) : 1);
          if (seg.isIntron && spP > 0.05) {
            const lift = spP * 32;
            ctx.save();
            ctx.globalAlpha = Math.max(0, 1 - spP * 1.15);
            ctx.strokeStyle = '#64748b'; ctx.lineWidth = 3.8; ctx.setLineDash([4, 3]);
            ctx.beginPath(); ctx.arc(cx + 16, baseY - lift - 8, 15, 0, Math.PI * 2); ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = '#475569'; ctx.font = 'bold 8px "Be Vietnam Pro", Arial, sans-serif';
            ctx.textAlign = 'center'; ctx.fillText(seg.lbl === 'Exon 2' ? 'Bỏ Exon 2' : 'Cắt intron', cx + 16, baseY - lift - 26);
            ctx.restore();
          }
          if (sw > 3) {
            ctx.fillStyle = seg.col;
            rRect(ctx, cx, baseY - 9, sw, 18, 6); ctx.fill();
            if (effFrac > 0.65 && (!seg.isIntron || spP < 0.45)) {
              ctx.fillStyle = '#fff'; ctx.font = 'bold 9.2px "Be Vietnam Pro", Arial, sans-serif';
              ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(seg.lbl, cx + sw / 2, baseY); ctx.textBaseline = 'alphabetic';
            }
            cx += sw + 2;
          }
        });

        drawCap5(ctx, curStartX - 9, baseY);
        if (st.labels) tag(ctx, 'Mũ 5′', curStartX - 9, baseY + 23, '#92400e');

        if (paP > 0.04) {
          const tailW = 68 * paP;
          ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = '#d97706'; ctx.lineWidth = 1.6;
          rRect(ctx, cx + 1, baseY - 7, tailW, 14, 5); ctx.fill(); ctx.stroke();
          if (paP > 0.45) {
            ctx.fillStyle = '#b45309'; ctx.font = 'bold 9px "Be Vietnam Pro", Arial, sans-serif';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('AAAAA…', cx + 1 + tailW / 2, baseY); ctx.textBaseline = 'alphabetic';
          }
          if (inPolyA && paP < 0.96) {
            ctx.fillStyle = '#15803d'; ctx.beginPath(); ctx.ellipse(cx + tailW + 8, baseY, 18, 13, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fff'; ctx.font = 'bold 7.5px "Be Vietnam Pro", Arial, sans-serif';
            ctx.textAlign = 'center'; ctx.fillText('Poly(A)', cx + tailW + 8, baseY + 2.5);
          }
          if (st.labels) tag(ctx, 'Đuôi poly-A (3′)', cx + tailW / 2, baseY - 19, '#b45309');
        }

        if (inExport) {
          ctx.fillStyle = 'rgba(15,118,110,0.16)';
          ctx.fillRect(0, yc - 22, w * 0.34, 14);
          ctx.fillRect(w * 0.66, yc - 22, w * 0.34, 14);
          rRect(ctx, w * 0.34 - 14, yc - 28, 18, 26, 6); ctx.fillStyle = '#0f766e'; ctx.fill();
          rRect(ctx, w * 0.66 - 4, yc - 28, 18, 26, 6); ctx.fill();
          tag(ctx, 'Lỗ màng nhân → Tới tế bào chất (Dịch mã)', w / 2, yc + 18, '#0f766e');
        } else if (st.labels && t < 540) {
          tag(ctx, 'Tiền mRNA nối dài liên tục (5′→3′)', Math.min(w - 115, Math.max(255, curStartX + rawCurW * 0.52)), baseY + 23, '#0369a1');
        }
        if (st.labels && inSplice) {
          tag(ctx, st.spliceVar === 'B' ? 'Cắt nối chọn lọc: Biến thể B (bỏ Exon 2)' : 'Spliceosome cắt Intron, nối Exon 1–2–3', w / 2 + 24, 24, '#0f766e');
        }
      }
    }

    function drawTxPro(w, h, yc) {
      const cds = parseCodons(st.mrna, 'pro');
      const dnaCoding = cds.map(x => x.dna).join('').slice(0, 15);
      const t = st.t;
      const xL = 36, xR = w - 36;
      const pX = 115, tX = w - 120;

      const openP = t < 180 ? 0 : (t < 340 ? easeInOut((t - 180) / 160) : (t < 720 ? 1 : 1 - easeInOut((t - 720) / 100)));
      const moveP = easeInOut(smooth(t, 300, 680));
      const bubCenter = 228 + moveP * (w - 438);
      const bubHalf = 118 * openP;
      const bubLeft = Math.max(xL + 16, bubCenter - bubHalf);
      const bubRight = Math.min(xR - 16, bubCenter + bubHalf);
      let exitPt = { exitX: bubLeft + 24, exitY: yc + 12 };

      if (t < 180) {
        drawDoubleHelix(ctx, xL, xR, yc, 14, t * 0.008, '#0f766e', '#14b8a6', false, [], {}, {});
        ctx.fillStyle = 'rgba(217,119,6,0.22)'; ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(pX + 26, yc, 56, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(pX - 4, yc - 24, 13, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#451a03'; ctx.font = 'bold 10px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'center'; ctx.fillText('σ', pX - 4, yc - 20.5);
        if (st.labels) tag(ctx, 'Nhân tố σ nhận diện vùng −35 / −10', pX + 68, yc - 44, '#92400e');
      } else {
        if (openP > 0.05) {
          ctx.fillStyle = 'rgba(217, 119, 6, 0.13)'; ctx.strokeStyle = 'rgba(217, 119, 6, 0.65)'; ctx.lineWidth = 2;
          rRect(ctx, bubCenter - 130 * openP, yc - 62 * openP, 260 * openP, 124 * openP, 48);
          ctx.fill(); ctx.stroke();
        }
        const winStart = Math.round(moveP * 7);
        const winSeq = dnaCoding.slice(winStart, winStart + 8);
        exitPt = drawGeneStrandPairs(xL, xR, yc, bubLeft, bubRight, openP, winSeq, t * 0.008, openP > 0.45 && t < 720, t >= 230 && t < 700);
      }

      // Promoter / Terminator badges aligned identically with Eukaryote!
      rRect(ctx, pX - 24, yc + 52, 48, 15, 4);
      ctx.fillStyle = '#fef3c7'; ctx.fill(); ctx.strokeStyle = '#d97706'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = '#92400e'; ctx.font = 'bold 8px "Be Vietnam Pro", Arial, sans-serif';
      ctx.textAlign = 'center'; ctx.fillText('−35 / −10', pX, yc + 63);

      rRect(ctx, tX - 18, yc + 52, 36, 15, 4);
      ctx.fillStyle = '#fee2e2'; ctx.fill(); ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = '#991b1b'; ctx.fillText('T (GC)', tX, yc + 63);

      if (st.labels) {
        ctx.fillStyle = '#0f766e'; ctx.font = 'bold 9.5px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'left'; ctx.fillText('5′', xL - 16, yc - 8);
        ctx.fillStyle = '#14b8a6'; ctx.fillText('3′', xL - 16, yc + 13);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#0f766e'; ctx.fillText('3′', xR + 16, yc - 8);
        ctx.fillStyle = '#14b8a6'; ctx.fillText('5′', xR + 16, yc + 13);
        if (openP > 0.35 && t < 720) tag(ctx, 'RNA pol vi khuẩn (lai DNA–RNA • A=U 2 LK • G≡C 3 LK)', bubCenter, yc + 74, '#92400e');
      }

      // IDENTICAL continuous exit curve for prokaryotic mRNA (no introns, coupled ribosome pushed right!)
      if (t >= 295) {
        const mrnaY = 80;
        const grow = smooth(t, 295, 675);
        const startX = 165; // safely clear of ▶ Chạy / ↺ buttons!
        const endX = Math.max(startX + 40, Math.min(508, exitPt.exitX - 18));
        ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(startX, mrnaY);
        ctx.lineTo(endX, mrnaY);
        if (t < 720) {
          ctx.bezierCurveTo(endX + 26, mrnaY + 12, exitPt.exitX - 12, exitPt.exitY - 38, exitPt.exitX, exitPt.exitY);
        }
        ctx.stroke();

        // Coupled ribosome safely positioned at x >= 225 (never collides with top-left buttons!)
        if (t >= 460) {
          const rp = easeInOut(smooth(t, 460, 690));
          const rx = 225 + rp * 110;
          ctx.fillStyle = '#0f766e'; ctx.beginPath(); ctx.ellipse(rx, mrnaY - 14, 24, 13, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#64748b'; ctx.beginPath(); ctx.ellipse(rx, mrnaY + 9, 20, 8, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.font = 'bold 7.5px "Be Vietnam Pro", Arial, sans-serif';
          ctx.textAlign = 'center'; ctx.fillText('Ribosome', rx, mrnaY - 11.5);
          if (st.labels) tag(ctx, 'Dịch mã đồng thời!', rx, mrnaY - 36, '#0f766e');
        }

        // Intrinsic GC hairpin terminator
        if (t >= 680) {
          const hp = easeInOut(smooth(t, 680, 810));
          const hx = 528;
          ctx.save();
          ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 4.6;
          ctx.beginPath();
          ctx.moveTo(hx - 14, mrnaY);
          ctx.lineTo(hx - 12, mrnaY - 38 * hp);
          ctx.arc(hx, mrnaY - 38 * hp, 12, Math.PI, 0, false);
          ctx.lineTo(hx + 14, mrnaY);
          ctx.lineTo(hx + 52, mrnaY);
          ctx.stroke();
          if (hp > 0.5) {
            ctx.strokeStyle = '#15803d'; ctx.lineWidth = 2;
            [12, 22, 32].forEach(dy => {
              ctx.beginPath(); ctx.moveTo(hx - 9, mrnaY - dy * hp); ctx.lineTo(hx + 9, mrnaY - dy * hp); ctx.stroke();
            });
            tag(ctx, 'Kẹp tóc G–C + UUU', hx + 10, mrnaY - 60 * hp, '#991b1b');
          }
          ctx.restore();
        }
        if (st.labels) tag(ctx, 'mRNA nhân sơ nối dài liên tục (5′→3′, không intron)', Math.min(340, startX + grow * 145), mrnaY + 26, '#0369a1');
      }
      if (st.labels && t >= 730) tag(ctx, 'DNA đóng xoắn lại; giải phóng mRNA', w / 2, yc + 56, '#0f766e');
    }

    // ---------- DRAW TRANSLATION ----------
    function drawTranslation(w, h) {
      ctx.fillStyle = '#f4f6fb';
      ctx.fillRect(0, 0, w, h);

      if (st.polysome) {
        drawPolysome(w, h);
        return;
      }

      const codons = getActiveCodonList();
      const n = codons.length; // 5 (or 4 in spliceVar B)
      const firstStopIdx = codons.findIndex(c => c.rawAa === 'STOP');
      const stopIdx = firstStopIdx === -1 ? n - 1 : firstStopIdx;
      const startBroken = codons[0].c !== 'AUG';

      const barY = h - 78;
      const leftPad = 128, rightPad = 112;
      const segW = (w - leftPad - rightPad) / n;
      const codonX = (i) => leftPad + segW * i + segW / 2;

      // mRNA sugar-phosphate backbone (5' → 3')
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(46, barY);
      ctx.lineTo(w - 46, barY);
      ctx.stroke();

      // 5' cap (Euk) or Shine-Dalgarno (Pro) + Poly-A tail (Euk)
      if (st.org === 'euk') {
        drawCap5(ctx, 42, barY);
        ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = '#d97706'; ctx.lineWidth = 1.5;
        rRect(ctx, w - 58, barY - 7, 46, 14, 5); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#92400e'; ctx.font = 'bold 8px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'center'; ctx.fillText('poly-A', w - 35, barY + 3);
      } else {
        rRect(ctx, 22, barY - 9, 44, 18, 5);
        ctx.fillStyle = '#fef3c7'; ctx.fill(); ctx.strokeStyle = '#d97706'; ctx.lineWidth = 1.4; ctx.stroke();
        ctx.fillStyle = '#92400e'; ctx.font = 'bold 7.5px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'center'; ctx.fillText('S–D', 44, barY + 3);
      }

      if (st.labels) {
        ctx.fillStyle = '#0369a1'; ctx.font = 'bold 10px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'left'; ctx.fillText('5′', 10, barY + 4);
        ctx.textAlign = 'right'; ctx.fillText('3′', w - 8, barY + 4);
      }

      // Continuous ribosome state from timeline t (0..1000)
      const numElong = Math.max(1, stopIdx - 1);
      const tElongStart = 160, tElongEnd = 780;
      const t = st.t;

      let pIdx = 0; // which codon sits in P site
      let shiftFrac = 0;
      let subPhase = 'init'; // 'init' | 'enterA' | 'peptide' | 'transloc' | 'term_rf' | 'term_cut' | 'term_sep'
      let subP = 0;
      let largeDock = 1;
      let endSep = 0;
      let completedAA = 1; // aa already linked onto chain
      let chainOnA = false;

      if (t < tElongStart) {
        subPhase = 'init';
        subP = smooth(t, 0, 70);
        largeDock = easeInOut(smooth(t, 70, 155));
        pIdx = 0;
        completedAA = startBroken ? 0 : 1;
      } else if (t < tElongEnd) {
        const span = (tElongEnd - tElongStart) / numElong;
        const k = Math.min(numElong - 1, Math.floor((t - tElongStart) / span));
        const local = ((t - tElongStart) - k * span) / span; // 0..1
        pIdx = k;
        if (local < 0.36) {
          subPhase = 'enterA';
          subP = easeInOut(local / 0.36);
          completedAA = k + 1;
        } else if (local < 0.66) {
          subPhase = 'peptide';
          subP = easeInOut((local - 0.36) / 0.30);
          completedAA = k + 2;
          chainOnA = subP > 0.35;
        } else {
          subPhase = 'transloc';
          subP = easeInOut((local - 0.66) / 0.34);
          shiftFrac = subP;
          completedAA = k + 2;
          chainOnA = true;
        }
      } else {
        pIdx = Math.max(0, stopIdx - 1);
        completedAA = stopIdx;
        if (t < 870) { subPhase = 'term_rf'; subP = easeInOut(smooth(t, 780, 860)); }
        else if (t < 930) { subPhase = 'term_cut'; subP = easeInOut(smooth(t, 870, 930)); }
        else { subPhase = 'term_sep'; subP = easeInOut(smooth(t, 930, 1000)); endSep = subP * 38; }
      }

      // Compute ribosome center (P-site sits slightly right of center; spans E, P, A!)
      const riboP = codonX(pIdx + shiftFrac);
      const riboE = riboP - segW;
      const riboA = riboP + segW;
      const riboW = segW * 2.95;

      // Render codon boxes along mRNA
      codons.forEach((cd, i) => {
        const cx = codonX(i);
        const isActive = !endSep && (i === Math.round(pIdx + shiftFrac) || i === Math.round(pIdx + shiftFrac) + 1);
        const isStop = cd.rawAa === 'STOP';
        rRect(ctx, cx - segW * 0.44, barY + 12, segW * 0.88, 38, 6);
        ctx.fillStyle = isStop ? '#fef2f2' : (isActive ? '#eff6ff' : '#ffffff');
        ctx.fill();
        ctx.strokeStyle = isStop ? '#dc2626' : (isActive ? '#0284c7' : '#cbd5e1');
        ctx.lineWidth = isActive || isStop ? 2 : 1;
        ctx.stroke();

        // 3 individual colored bases
        cd.c.split('').forEach((b, bi) => {
          drawBasePill(ctx, b, cx - 18 + bi * 18, barY + 25, 7.2, false);
        });
        ctx.fillStyle = isStop ? '#b91c1c' : '#334155';
        ctx.font = 'bold 8.5px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(isStop ? 'MÃ DỪNG' : cd.aa, cx, barY + 45);
      });

      // Small subunit (below mRNA)
      ctx.save();
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      rRect(ctx, riboP - riboW * 0.48, barY + 4 + endSep * 0.55, riboW * 0.96, 16, 8);
      ctx.fill(); ctx.stroke();
      ctx.restore();

      // Large subunit cutaway (above mRNA) revealing E | P | A chambers!
      const largeLift = (1 - largeDock) * 70 + endSep * 1.15;
      const largeY = barY - 10 - largeLift;
      ctx.save();
      ctx.globalAlpha = Math.max(0.2, 1 - endSep / 55);
      const lh = 120;
      ctx.fillStyle = 'rgba(15, 118, 110, 0.14)';
      ctx.strokeStyle = '#0f766e';
      ctx.lineWidth = 2.8;
      rRect(ctx, riboP - riboW * 0.5, largeY - lh, riboW, lh, [40, 40, 14, 14]);
      ctx.fill(); ctx.stroke();

      // E / P / A chamber dividers inside large subunit
      const chamberTitles = [
        ['E', riboE, 'Rời đi', '#64748b'],
        ['P', riboP, 'Peptidyl', '#0f766e'],
        ['A', riboA, 'Aminoacyl', '#0284c7']
      ];
      chamberTitles.forEach(([key, x, sub, col]) => {
        rRect(ctx, x - segW * 0.36, largeY - lh + 12, segW * 0.72, lh - 16, 10);
        ctx.fillStyle = 'rgba(255,255,255,0.68)'; ctx.fill();
        ctx.strokeStyle = col; ctx.globalAlpha = Math.max(0.15, (1 - endSep / 55) * 0.55);
        ctx.setLineDash([4, 3]); ctx.lineWidth = 1.4; ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = Math.max(0.2, 1 - endSep / 55);
        ctx.fillStyle = col;
        ctx.font = 'bold 12px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(key, x, largeY - lh + 25);
        if (st.labels) {
          ctx.font = 'bold 7px "Be Vietnam Pro", Arial, sans-serif';
          ctx.fillText(sub, x, largeY - lh + 34);
        }
      });
      if (st.labels && largeDock > 0.7 && endSep < 12) {
        ctx.fillStyle = '#0f766e';
        ctx.font = 'bold 9.5px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(st.org === 'pro' ? 'Tiểu phần lớn (50S)' : 'Tiểu phần lớn (60S)', riboP, largeY - lh - 6);
      }
      ctx.restore();

      // ---- Draw tRNAs & Release Factor inside E / P / A ----
      const pCd = codons[pIdx];
      const aCd = codons[pIdx + 1];
      const eCd = pIdx > 0 ? codons[pIdx - 1] : null;

      // Empty exiting tRNA at E site during translocation / next enterA
      if (eCd && (subPhase === 'enterA' || subPhase === 'peptide' || subPhase === 'transloc') && endSep < 18) {
        const exitLift = subPhase === 'enterA' ? subP * 52 : (subPhase === 'transloc' ? 0 : 52);
        const exitAlpha = subPhase === 'enterA' ? Math.max(0, 1 - subP * 1.1) : (subPhase === 'transloc' ? 0.9 : 0);
        if (exitAlpha > 0.04) {
          drawTRNA(ctx, riboE - exitLift * 0.65, barY - 3 - exitLift, eCd.ac, '', {
            empty: true, alpha: exitAlpha, scale: 0.92, showAnti: subPhase === 'transloc', label: 'Trống'
          });
        }
      }

      // P-site tRNA (except after dissociation)
      if (!startBroken && pCd && subPhase !== 'term_sep') {
        const pEmpty = (subPhase === 'peptide' && chainOnA) || (subPhase === 'transloc') || subPhase === 'term_cut';
        const showIniX = subPhase === 'init' ? (codonX(0) + (1 - subP) * 60) : riboP;
        const showIniY = subPhase === 'init' ? (barY - 3 - (1 - subP) * 65) : (barY - 3);
        drawTRNA(ctx, showIniX, showIniY, pCd.ac, pEmpty ? '' : pCd.aa, {
          empty: pEmpty, alpha: subPhase === 'term_cut' ? 0.6 : 1, scale: 0.95, showAnti: true, label: pEmpty ? 'Trống' : ''
        });
        // Antiparallel pairing H-bond ticks on P site
        if (subPhase !== 'init' || subP > 0.8) {
          ctx.strokeStyle = 'rgba(15,118,110,0.65)'; ctx.setLineDash([2, 2]); ctx.lineWidth = 1.4;
          [-12, 0, 12].forEach(dx => {
            ctx.beginPath(); ctx.moveTo(riboP + dx, barY - 1); ctx.lineTo(riboP + dx, barY + 12); ctx.stroke();
          });
          ctx.setLineDash([]);
        }
      }

      // A-site aminoacyl-tRNA (elongation) OR Release Factor (termination)
      if (subPhase === 'enterA' || subPhase === 'peptide') {
        if (aCd && aCd.rawAa !== 'STOP') {
          const ax = subPhase === 'enterA' ? riboA + (1 - subP) * 105 : riboA;
          const ay = subPhase === 'enterA' ? barY - 3 - (1 - subP) * 70 : barY - 3;
          drawTRNA(ctx, ax, ay, aCd.ac, aCd.aa, { empty: false, alpha: 1, scale: 0.95, showAnti: true });
          if (subPhase === 'peptide' || subP > 0.85) {
            ctx.strokeStyle = 'rgba(2,132,199,0.7)'; ctx.setLineDash([2, 2]); ctx.lineWidth = 1.4;
            [-12, 0, 12].forEach(dx => {
              ctx.beginPath(); ctx.moveTo(riboA + dx, barY - 1); ctx.lineTo(riboA + dx, barY + 12); ctx.stroke();
            });
            ctx.setLineDash([]);
          }
          if (subPhase === 'peptide') {
            // Peptide bond pulse highlight!
            ctx.save();
            ctx.fillStyle = 'rgba(245, 158, 11, 0.25)';
            ctx.beginPath(); ctx.arc((riboP + riboA) / 2, barY - 68, 16 + Math.sin(subP * Math.PI) * 7, 0, Math.PI * 2); ctx.fill();
            if (st.labels) tag(ctx, 'Liên kết peptide!', (riboP + riboA) / 2, barY - 94, '#b45309');
            ctx.restore();
          }
        }
      } else if (subPhase === 'transloc' && aCd && aCd.rawAa !== 'STOP') {
        // The tRNA carrying the growing chain slides seamlessly with ribosome into P!
        drawTRNA(ctx, riboA, barY - 3, aCd.ac, aCd.aa, { empty: false, alpha: 1, scale: 0.95, showAnti: true });
      } else if ((subPhase === 'term_rf' || subPhase === 'term_cut') && stopIdx < n) {
        const rfX = codonX(stopIdx) + (subPhase === 'term_rf' ? (1 - subP) * 90 : 0);
        const rfY = barY - 3 - (subPhase === 'term_rf' ? (1 - subP) * 65 : 0);
        drawReleaseFactor(ctx, rfX, rfY, 1);
        if (st.labels) {
          tag(ctx, subPhase === 'term_cut' ? 'Thủy phân cắt chuỗi!' : 'Yếu tố giải phóng (RF)', rfX, rfY - 62, '#9f1239');
        }
      }

      // ---- Growing / Released Polypeptide Chain (well-spaced crisp spheres!) ----
      const chainCount = Math.min(stopIdx, completedAA);
      if (chainCount > 0 && !startBroken) {
        const anchorX = chainOnA && subPhase === 'peptide' ? (riboP + (riboA - riboP) * smooth(subP, 0.3, 0.9)) : (chainOnA && subPhase === 'transloc' ? riboA : riboP);
        const releaseLift = subPhase === 'term_cut' ? subP * 28 : (subPhase === 'term_sep' ? 28 + subP * 22 : 0);
        const startY = barY - 72 - releaseLift;
        const stepX = 36;
        for (let i = 0; i < chainCount; i++) {
          const idx = chainCount - 1 - i; // anchor at newest amino acid
          const bx = anchorX - idx * stepX;
          const by = startY - Math.min(idx, 3) * (idx === 0 ? 0 : 12) + Math.sin(idx * 1.4 + t * 0.01) * 3;
          if (i > 0) {
            const pIdxLoop = chainCount - 1 - (i - 1);
            const px = anchorX - pIdxLoop * stepX;
            const py = startY - Math.min(pIdxLoop, 3) * (pIdxLoop === 0 ? 0 : 12) + Math.sin(pIdxLoop * 1.4 + t * 0.01) * 3;
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 2.6;
            ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(bx, by); ctx.stroke();
          }
          const cd = codons[i];
          ctx.fillStyle = cd.col;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(bx, by, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.font = `bold ${cd.aa.length > 3 ? 7.5 : 9}px "Be Vietnam Pro", Arial, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(cd.aa, bx, by + 0.5);
          ctx.textBaseline = 'alphabetic';
        }
        if (st.labels && (subPhase === 'term_cut' || subPhase === 'term_sep')) {
          tag(ctx, `Chuỗi polypeptide tự do (${chainCount} aa)`, anchorX - (chainCount - 1) * 18, startY - 46, '#0f766e');
        }
      }

      if (startBroken && st.labels) {
        tag(ctx, '⚠ Mất mã mở đầu AUG — dịch mã bị gián đoạn!', w / 2, 42, '#dc2626', 'rgba(254,242,242,0.96)');
      } else if (st.labels && subPhase !== 'term_sep') {
        const subText = subPhase === 'init' ? (largeDock < 0.3 ? 'Tiểu phần bé quét tới AUG' : 'Lắp tiểu phần lớn → P chứa tRNA-Met')
          : subPhase === 'enterA' ? 'Nhịp A: tRNA mang aa vào khoang A (đối song 3′→5′)'
          : subPhase === 'peptide' ? 'Nhịp B: Tạo liên kết peptide (rRNA xúc tác)'
          : subPhase === 'transloc' ? 'Nhịp C: Trượt 1 codon (A→P, P→E), tRNA trống rời E'
          : `Tại mã dừng ${codons[stopIdx].c}: yếu tố giải phóng (RF) vào khoang A`;
        tag(ctx, subText, w / 2, h - 10, '#0f766e');
      } else if (st.labels && subPhase === 'term_sep') {
        tag(ctx, 'Hoàn tất: 2 tiểu phần ribosome tách khỏi mRNA', w / 2, h - 10, '#b91c1c');
      }
    }

    function drawPolysome(w, h) {
      const barY = Math.round(h * 0.62);
      ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(42, barY); ctx.lineTo(w - 42, barY); ctx.stroke();
      drawCap5(ctx, 38, barY);
      ctx.fillStyle = '#0369a1'; ctx.font = 'bold 10.5px "Be Vietnam Pro", Arial, sans-serif';
      ctx.textAlign = 'left'; ctx.fillText('5′ (Chuỗi ngắn)', 16, barY + 26);
      ctx.textAlign = 'right'; ctx.fillText('3′ (Chuỗi dài — sắp hoàn tất)', w - 16, barY + 26);

      const cds = getActiveCodonList().filter(c => c.rawAa !== 'STOP');
      const drift = (st.t / 1000) * 60;
      const riboXs = [125, 275, 435, 595];
      riboXs.forEach((bx, rIdx) => {
        const rx = bx + (drift - 30) * 0.6;
        // Ribosome small + large
        ctx.fillStyle = '#475569';
        rRect(ctx, rx - 40, barY + 4, 80, 14, 7); ctx.fill();
        ctx.fillStyle = '#0f766e';
        rRect(ctx, rx - 44, barY - 40, 88, 36, [18, 18, 6, 6]); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 8.5px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'center'; ctx.fillText(`Ribosome ${rIdx + 1}`, rx, barY - 19);

        // Growing chain length increases monotonically toward 3' end!
        const len = Math.min(cds.length, rIdx + 1);
        for (let k = 0; k < len; k++) {
          const cx = rx - k * 20;
          const cy = barY - 56 - k * 14;
          if (k > 0) {
            ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.moveTo(rx - (k - 1) * 20, barY - 56 - (k - 1) * 14); ctx.lineTo(cx, cy); ctx.stroke();
          }
          ctx.fillStyle = cds[k].col;
          ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.font = 'bold 6.8px "Be Vietnam Pro", Arial, sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(cds[k].aa, cx, cy + 0.5);
          ctx.textBaseline = 'alphabetic';
        }
      });

      tag(ctx, 'POLYSOME: Nhiều ribosome trượt đồng thời trên 1 phân tử mRNA', w / 2, 26, '#0f766e');
    }

    function draw() {
      const w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      if (st.proc === 'tx') drawTranscription(w, h);
      else drawTranslation(w, h);
      ctx.textAlign = 'left';
    }

    function tick(ts) {
      if (!activeLoops.has(cid)) return;
      if (!loopRef.lastTs) loopRef.lastTs = ts;
      const dt = Math.min(0.05, (ts - loopRef.lastTs) / 1000);
      loopRef.lastTs = ts;
      if (st.running) {
        const prevS = curStage().id;
        st.t += dt * BASE_SPEED * (st.speed || 1);
        if (st.t >= 1000) st.t = 0;
        const cur = curStage();
        if (scrub) scrub.value = String(Math.round(st.t));
        if (pctEl) pctEl.textContent = `${Math.round(st.t / 10)}%`;
        if (cur.id !== prevS || loopRef._lastStage !== `${st.proc}:${st.org}:${cur.id}`) {
          if (st.pauseOnStage && cur.id !== prevS) {
            st.t = cur.start + 2;
            st.running = false;
          }
          loopRef._lastStage = `${st.proc}:${st.org}:${cur.id}`;
          syncUI();
        }
      }
      draw();
      loopRef.raf = requestAnimationFrame(tick);
    }

    wrap.querySelector('[data-act="toggle"]').onclick = () => { st.running = !st.running; syncUI(); };
    wrap.querySelector('[data-act="reset"]').onclick = () => { st.running = false; st.t = 0; syncUI(); draw(); };
    wrap.querySelector('[data-act="labels"]').onclick = () => { st.labels = !st.labels; syncUI(); draw(); };
    if (polyBtn) {
      polyBtn.onclick = () => { st.polysome = !st.polysome; syncUI(); draw(); };
    }
    if (scrub) scrub.oninput = (e) => { st.t = Number(e.target.value) || 0; st.running = false; syncUI(); draw(); };
    wrap.querySelectorAll('[data-proc]').forEach(b => {
      b.onclick = () => {
        st.proc = b.dataset.proc;
        st.t = st.proc === 'tx' ? 380 : 340;
        syncUI(); draw();
      };
    });
    wrap.querySelectorAll('[data-org]').forEach(b => {
      b.onclick = () => {
        st.org = b.dataset.org;
        if (st.proc === 'tx') st.t = st.org === 'pro' ? 480 : 380;
        syncUI(); draw();
      };
    });
    bindPlaybackBar(wrap, st, list, () => { syncUI(); draw(); });

    syncUI();
    draw();
    loopRef.raf = requestAnimationFrame(tick);
  }

  // ===== BÀI 3: ĐIỀU HOÀ BIỂU HIỆN GENE — OPERON LAC (CHUẨN SGK 12 KNTT + MỞ RỘNG HEYPROF) =====
  const LAC_STAGES = [
    { id: 0, start: 0, end: 230, label: '1. Dịch mã lacI → R', desc: 'Gene điều hoà lacI (nằm ngoài operon) luôn phiên mã tạo mRNA và nhờ ribosome dịch mã thành protein ức chế (R).' },
    { id: 1, start: 230, end: 500, label: '2. Allolactose / Vùng O', desc: 'Không lactose: R bám chặt vùng O chặn RNA pol tại P. Có lactose: đồng phân allolactose gắn làm đổi cấu hình R → giải phóng vùng O.' },
    { id: 2, start: 500, end: 760, label: '3. mRNA polycistronic', desc: 'RNA polymerase trượt qua Z–Y–A tổng hợp 1 phân tử mRNA chung mang thông tin cả 3 gene lacZ, lacY, lacA.' },
    { id: 3, start: 760, end: 1000, label: '4. Enzyme & Phân giải', desc: 'Ribosome dịch mã tạo β-galactosidase (cắt lactose → Glu + Gal), permease và transacetylase. Hết lactose → operon tự tắt!' }
  ];

  function evalOperon(lactose, glucose, strain, showExt = false) {
    // Cơ bản SGK: chỉ xét Lactose (mặc định tắt cAMP–CAP). Mở rộng: xét thêm Glucose (cAMP–CAP).
    const effLac = !!lactose;
    const effGlu = showExt ? !!glucose : false;
    let repBound = !effLac;
    let reason = '';
    if (strain === 'lacI-') {
      repBound = false;
      reason = 'Đột biến lacI⁻: vẫn phiên mã nhưng protein ức chế bị biến đổi, mất khả năng bám O → operon luôn MỞ!';
    } else if (strain === 'lacOc') {
      repBound = false;
      reason = 'Đột biến lacOᶜ: vùng vận hành O biến đổi → protein ức chế bình thường không bám được → luôn MỞ!';
    } else if (strain === 'lacIs') {
      repBound = true;
      reason = 'Đột biến lacIˢ (siêu ức chế): allolactose không gắn được vào Rˢ → Rˢ luôn khoá chặt vùng O (luôn TẮT)!';
    } else {
      reason = effLac
        ? 'Có lactose → chuyển thành allolactose gắn bất hoạt R → giải phóng vùng O.'
        : 'Không lactose → protein ức chế (R) bám chặt vùng O, chặn RNA polymerase đứng yên trước O.';
    }
    const capBound = showExt ? !effGlu : true;
    if (repBound) {
      return { level: 'off', pct: 0, repressorBound: true, capBound: showExt ? !effGlu : false, reason };
    }
    if (!showExt) {
      return { level: 'high', pct: 100, repressorBound: false, capBound: false, reason: reason + ' Operon MỞ (tạo enzyme phân giải lactose).' };
    }
    if (capBound) {
      return { level: 'high', pct: 100, repressorBound: false, capBound: true, reason: reason + ' Thiếu glucose → cAMP–CAP gắn vùng CAP, phiên mã MẠNH (100%)!' };
    }
    return { level: 'low', pct: 28, repressorBound: false, capBound: false, reason: reason + ' Có glucose cao → thiếu cAMP–CAP nên phiên mã YẾU (~28%).' };
  }

  function renderOperonMarkup(p, isZoom) {
    return `
      <div class="pb-sim-card pb-sim-b03 ${isZoom ? 'is-zoom' : ''}" id="${p}-wrap">
        <div class="pb-sim-head">
          <span class="pb-sim-title-pill">🧬 Operon lac</span>
          <div class="pb-sim-head-actions">
            <button type="button" class="pb-seg-btn active" data-b3-tab="model">Mô hình 2D</button>
            <button type="button" class="pb-seg-btn" data-b3-tab="truth">Bảng chân trị</button>
            ${isZoom ? `<button type="button" class="pb-seg-btn" data-b3-tab="curve">Đồ thị</button>` : ''}
            ${isZoom ? '' : `<button type="button" class="pb-diagram-zoom-btn pb-nowrap-btn" data-pb-sim-zoom="b03">🔍 Phóng to</button>`}
          </div>
        </div>
        <div class="pb-sim-subrow">
          <div class="pb-seg-row" role="group" aria-label="Điều kiện môi trường" style="flex-wrap:wrap">
            <button type="button" class="pb-org-btn" data-b3-env="lac">− Lactose</button>
            <button type="button" class="pb-org-btn" data-b3-env="ext" title="Bật/tắt kiến thức mở rộng cAMP–CAP">+ Mở rộng Glucose</button>
            <button type="button" class="pb-org-btn hidden" data-b3-env="glu">− Glucose</button>
          </div>
          <span class="pb-b03-state-pill" id="${p}-lvl-pill">TẮT (0%)</span>
        </div>
        <div id="${p}-model-pane">
          <div class="pb-sim-stage">
            <canvas id="${p}-canvas" width="760" height="${isZoom ? 348 : 300}"></canvas>
            <div class="pb-sim-ov left">
              <button type="button" class="pb-sim-btn primary" data-act="toggle">▶ Chạy</button>
              <button type="button" class="pb-sim-btn" data-act="reset" title="Về đầu">↺</button>
            </div>
            <div class="pb-sim-ov right">
              <button type="button" class="pb-sim-btn active-toggle" data-act="labels">🏷 Nhãn</button>
            </div>
          </div>
          <div class="pb-timeline-row">
            <input type="range" id="${p}-scrub" min="0" max="1000" value="620" aria-label="Thanh thời gian operon lac" />
            <span class="pb-tl-pct" id="${p}-pct">62%</span>
          </div>
          ${renderPlaybackBarHtml(p)}
          <div class="pb-step-bar">
            ${LAC_STAGES.map(s => `<button type="button" class="pb-step-chip" data-b3-st="${Math.round((s.start + s.end) / 2)}">${s.label}</button>`).join('')}
          </div>
          <div class="pb-step-caption" id="${p}-cap"></div>
        </div>
        <div id="${p}-truth-pane" class="hidden">
          <div class="pb-truth-note" id="${p}-truth-note"></div>
          <div class="pb-truth-wrap" id="${p}-truth-body"></div>
          <div class="pb-step-caption" id="${p}-truth-cap">Bấm vào 1 hàng bất kì để nạp đúng điều kiện đó vào mô hình 2D!</div>
        </div>
        ${isZoom ? `
        <div id="${p}-curve-pane" class="hidden pb-b03-curve-wrap">
          <div class="pb-b03-curve-head">
            <span class="pb-lab-lbl">📈 Động học theo thời gian: mRNA tăng trước, enzyme β-galactosidase trễ phía sau</span>
            <div class="pb-seg-row">
              <button type="button" class="pb-sim-btn" data-b3-curve="step">⏩ +10 bước</button>
              <button type="button" class="pb-sim-btn" data-b3-curve="clear">↺ Xoá đồ thị</button>
            </div>
          </div>
          <canvas id="${p}-curve-canvas" width="760" height="240" class="pb-sim-chart"></canvas>
          <div class="pb-step-caption" id="${p}-curve-cap">Thử đổi <strong>± Lactose</strong> (hoặc <strong>+ Mở rộng Glucose</strong>) rồi bấm <strong>⏩ +10 bước</strong> để quan sát đường cong đáp ứng!</div>
        </div>` : ''}
        ${isZoom ? `<div class="pb-b03-lab" id="${p}-lab"></div>` : ''}
      </div>
    `;
  }

  function mountOperon(cid, isZoom = false) {
    stop(cid);
    const wrap = document.getElementById(`${cid}-wrap`);
    const canvas = document.getElementById(`${cid}-canvas`);
    const curveCanvas = document.getElementById(`${cid}-curve-canvas`);
    const scrub = document.getElementById(`${cid}-scrub`);
    const pctEl = document.getElementById(`${cid}-pct`);
    const capEl = document.getElementById(`${cid}-cap`);
    const lvlPill = document.getElementById(`${cid}-lvl-pill`);
    const labEl = document.getElementById(`${cid}-lab`);
    const truthBody = document.getElementById(`${cid}-truth-body`);
    const truthNote = document.getElementById(`${cid}-truth-note`);
    if (!wrap || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!savedStates.b03) {
      savedStates.b03 = {
        running: false,
        t: 620,
        labels: true,
        tab: 'model',
        lactose: true,
        glucose: false,
        showExt: false,
        strain: 'WT',
        predAns: null,
        speed: 1,
        pauseOnStage: false,
        curvePts: [{ mrna: 0, enz: 0, target: 0 }]
      };
    }
    const st = savedStates.b03;
    if (!Array.isArray(st.curvePts) || st.curvePts.length === 0) {
      st.curvePts = [{ mrna: 0, enz: 0, target: 0 }];
    }
    if (typeof st.showExt !== 'boolean') st.showExt = false;
    if (!isZoom && st.tab === 'curve') st.tab = 'model';
    const loopRef = { raf: null, lastTs: 0, st };
    activeLoops.set(cid, loopRef);

    function curStage() {
      return LAC_STAGES.find(s => st.t >= s.start && st.t < s.end) || LAC_STAGES[LAC_STAGES.length - 1];
    }

    function pushCurveSteps(stepsCount) {
      const ev = evalOperon(st.lactose, st.glucose, st.strain, st.showExt);
      for (let i = 0; i < stepsCount; i++) {
        const last = st.curvePts[st.curvePts.length - 1] || { mrna: 0, enz: 0 };
        const mrna = last.mrna + (ev.pct - last.mrna) * 0.42;
        const enz = last.enz + (mrna - last.enz) * 0.22;
        st.curvePts.push({ mrna: Math.max(0, Math.min(100, mrna)), enz: Math.max(0, Math.min(100, enz)), target: ev.pct });
      }
      if (st.curvePts.length > 60) st.curvePts = st.curvePts.slice(-60);
    }

    function drawCurve() {
      if (!curveCanvas) return;
      const cc = curveCanvas.getContext('2d');
      const w = curveCanvas.width, h = curveCanvas.height;
      cc.clearRect(0, 0, w, h);
      cc.fillStyle = '#f8fafc'; cc.fillRect(0, 0, w, h);
      const padL = 56, padR = 24, padT = 30, padB = 34;
      const gw = w - padL - padR, gh = h - padT - padB;
      // Grid lines
      [0, 25, 50, 75, 100].forEach(val => {
        const gy = padT + gh - (val / 100) * gh;
        cc.strokeStyle = val === 0 ? '#64748b' : '#e2e8f0'; cc.lineWidth = val === 0 ? 1.5 : 1;
        cc.beginPath(); cc.moveTo(padL, gy); cc.lineTo(w - padR, gy); cc.stroke();
        cc.fillStyle = '#475569'; cc.font = 'bold 9.5px "Be Vietnam Pro", Arial, sans-serif';
        cc.textAlign = 'right'; cc.fillText(`${val}%`, padL - 8, gy + 3);
      });
      cc.strokeStyle = '#64748b'; cc.lineWidth = 1.5;
      cc.beginPath(); cc.moveTo(padL, padT); cc.lineTo(padL, padT + gh); cc.stroke();
      cc.fillStyle = '#334155'; cc.font = 'bold 10px "Be Vietnam Pro", Arial, sans-serif';
      cc.textAlign = 'center'; cc.fillText('Thời gian mô phỏng (bước)', padL + gw / 2, h - 10);

      const pts = st.curvePts;
      const maxX = Math.max(12, pts.length - 1);
      // mRNA dashed blue
      cc.strokeStyle = '#0284c7'; cc.lineWidth = 2.6; cc.setLineDash([6, 4]);
      cc.beginPath();
      pts.forEach((pt, idx) => {
        const px = padL + (idx / maxX) * gw;
        const py = padT + gh - (pt.mrna / 100) * gh;
        if (idx === 0) cc.moveTo(px, py); else cc.lineTo(px, py);
      });
      cc.stroke(); cc.setLineDash([]);

      // Enzyme β-gal solid emerald
      cc.strokeStyle = '#0f766e'; cc.lineWidth = 3.2;
      cc.beginPath();
      pts.forEach((pt, idx) => {
        const px = padL + (idx / maxX) * gw;
        const py = padT + gh - (pt.enz / 100) * gh;
        if (idx === 0) cc.moveTo(px, py); else cc.lineTo(px, py);
      });
      cc.stroke();

      // Legend
      cc.fillStyle = '#0284c7'; cc.fillRect(padL + 8, 12, 18, 3);
      cc.fillStyle = '#0f172a'; cc.font = 'bold 9.5px "Be Vietnam Pro", Arial, sans-serif';
      cc.textAlign = 'left'; cc.fillText('mRNA lacZ–Y–A (phản ứng nhanh)', padL + 30, 17);
      cc.fillStyle = '#0f766e'; cc.fillRect(padL + 250, 11, 18, 4);
      cc.fillStyle = '#0f172a'; cc.fillText('Enzyme β-galactosidase (tăng trễ hơn)', padL + 272, 17);
      const last = pts[pts.length - 1] || { mrna: 0, enz: 0 };
      const cCap = document.getElementById(`${cid}-curve-cap`);
      if (cCap) {
        cCap.innerHTML = `Hiện tại (${pts.length - 1} bước) — <strong>mRNA: ${Math.round(last.mrna)}%</strong> • <strong>Enzyme: ${Math.round(last.enz)}%</strong>. Khi mới bật lactose, mRNA tăng vọt trước còn enzyme dịch mã tăng dần phía sau.`;
      }
    }

    function renderTruth() {
      if (!truthBody) return;
      if (truthNote) {
        truthNote.innerHTML = `Chủng đang xét: <strong>${st.strain === 'WT' ? 'Bình thường (WT)' : st.strain}</strong> • Chế độ: <strong>${st.showExt ? 'Mở rộng (Lactose AND NOT Glucose)' : 'Cơ bản SGK (± Lactose)'}</strong>`;
      }
      const rows = st.showExt
        ? [
            { lac: false, glu: true, txt: 'Không lactose, Có glucose' },
            { lac: false, glu: false, txt: 'Không lactose, Thiếu glucose' },
            { lac: true, glu: true, txt: 'Có lactose, Có glucose' },
            { lac: true, glu: false, txt: 'Có lactose, Thiếu glucose' }
          ]
        : [
            { lac: false, glu: false, txt: 'Không có lactose (−Lac)' },
            { lac: true, glu: false, txt: 'Có lactose (+Lac)' }
          ];
      truthBody.innerHTML = `
        <table class="pb-truth-tbl">
          <thead><tr><th>Môi trường</th><th>Lactose</th>${st.showExt ? '<th>Glucose</th><th>cAMP–CAP</th>' : ''}<th>Vùng O</th><th>Mức enzyme</th></tr></thead>
          <tbody>
            ${rows.map(r => {
              const ev = evalOperon(r.lac, r.glu, st.strain, st.showExt);
              const isCur = r.lac === st.lactose && (!st.showExt || r.glu === st.glucose);
              const badge = ev.level === 'high' ? '<span class="pb-lv-hi">MỞ (100%)</span>' : (ev.level === 'low' ? '<span class="pb-lv-lo">YẾU (~28%)</span>' : '<span class="pb-lv-off">TẮT (0%)</span>');
              return `<tr class="pb-truth-row ${isCur ? 'active' : ''}" data-tr-lac="${r.lac ? 1 : 0}" data-tr-glu="${r.glu ? 1 : 0}">
                <td>${r.txt}</td>
                <td>${r.lac ? 'Có' : 'Không'}</td>
                ${st.showExt ? `<td>${r.glu ? 'Có' : 'Thấp'}</td><td>${ev.capBound ? 'Bám CAP' : 'Không'}</td>` : ''}
                <td>${ev.repressorBound ? 'Bị chặn' : 'Mở'}</td>
                <td>${badge}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      `;
      truthBody.querySelectorAll('.pb-truth-row').forEach(tr => {
        tr.onclick = () => {
          st.lactose = tr.dataset.trLac === '1';
          if (st.showExt) st.glucose = tr.dataset.trGlu === '1';
          st.tab = 'model';
          st.t = 620;
          st.predAns = null;
          pushCurveSteps(6);
          syncUI(); draw();
        };
      });
    }

    function syncLab() {
      if (!isZoom || !labEl) return;
      const ev = evalOperon(st.lactose, st.glucose, st.strain, st.showExt);
      const strains = [
        ['WT', 'Bình thường (WT)'],
        ['lacI-', 'Đột biến lacI⁻'],
        ['lacOc', 'Đột biến lacOᶜ'],
        ['lacIs', 'Siêu ức chế lacIˢ']
      ];
      let predFb = '';
      if (st.predAns) {
        const ok = st.predAns === ev.level;
        predFb = `<div class="pb-mut-badge ${ok ? 'kind-ok' : 'kind-warn'}">${ok ? '✅ Chính xác!' : '❌ Chưa đúng!'} ${ev.reason}</div>`;
      }
      labEl.innerHTML = `
        <div class="pb-lab-row">
          <span class="pb-lab-lbl">🧬 Thử chủng vi khuẩn đột biến:</span>
          <div class="pb-seg-row" style="flex-wrap:wrap">
            ${strains.map(([k, lbl]) => `<button type="button" class="pb-org-btn ${st.strain === k ? 'active' : ''}" data-strain="${k}">${lbl}</button>`).join('')}
          </div>
        </div>
        <div class="pb-lab-row">
          <span class="pb-lab-lbl">🎯 Dự đoán nhanh: Ở trạng thái này, lượng enzyme tạo ra ở mức nào?</span>
          <div class="pb-seg-row">
            <button type="button" class="pb-seg-btn ${st.predAns === 'off' ? 'active' : ''}" data-pred="off">Tắt (0%)</button>
            ${st.showExt ? `<button type="button" class="pb-seg-btn ${st.predAns === 'low' ? 'active' : ''}" data-pred="low">Yếu (~28%)</button>` : ''}
            <button type="button" class="pb-seg-btn ${st.predAns === 'high' ? 'active' : ''}" data-pred="high">${st.showExt ? 'Mạnh (100%)' : 'Mở (100%)'}</button>
          </div>
        </div>
        ${predFb}
      `;
      labEl.querySelectorAll('[data-strain]').forEach(b => {
        b.onclick = () => { st.strain = b.dataset.strain; st.predAns = null; pushCurveSteps(4); syncUI(); draw(); };
      });
      labEl.querySelectorAll('[data-pred]').forEach(b => {
        b.onclick = () => { st.predAns = b.dataset.pred; syncLab(); };
      });
    }

    function syncUI() {
      const ev = evalOperon(st.lactose, st.glucose, st.strain, st.showExt);
      if (scrub) scrub.value = String(Math.round(st.t));
      if (pctEl) pctEl.textContent = `${Math.round(st.t / 10)}%`;
      const s = curStage();
      wrap.querySelectorAll('[data-b3-st]').forEach((b, i) => b.classList.toggle('active', i === s.id));
      const lacBtn = wrap.querySelector('[data-b3-env="lac"]');
      const extBtn = wrap.querySelector('[data-b3-env="ext"]');
      const gluBtn = wrap.querySelector('[data-b3-env="glu"]');
      if (lacBtn) { lacBtn.classList.toggle('active', st.lactose); lacBtn.textContent = st.lactose ? '+ Lactose' : '− Lactose'; }
      if (extBtn) {
        extBtn.classList.toggle('active', st.showExt);
        extBtn.textContent = st.showExt ? '✓ Đang mở cAMP–CAP' : '+ Mở rộng Glucose';
      }
      if (gluBtn) {
        gluBtn.classList.toggle('hidden', !st.showExt);
        gluBtn.classList.toggle('active', st.glucose);
        gluBtn.textContent = st.glucose ? '+ Glucose' : '− Glucose';
      }
      if (lvlPill) {
        lvlPill.textContent = ev.level === 'high' ? (st.showExt ? 'MẠNH (100%)' : 'MỞ (100%)') : (ev.level === 'low' ? 'YẾU (~28%)' : 'TẮT (0%)');
        lvlPill.className = `pb-b03-state-pill lv-${ev.level}`;
      }
      if (capEl) capEl.innerHTML = `<strong>${s.label}:</strong> ${ev.reason}${st.strain !== 'WT' ? ` <em>[${st.strain}]</em>` : ''}`;
      wrap.querySelector('[data-act="toggle"]').textContent = st.running ? '⏸ Dừng' : '▶ Chạy';
      wrap.querySelector('[data-act="labels"]').classList.toggle('active-toggle', st.labels);

      const mp = document.getElementById(`${cid}-model-pane`);
      const tp = document.getElementById(`${cid}-truth-pane`);
      const cp = document.getElementById(`${cid}-curve-pane`);
      if (mp) mp.classList.toggle('hidden', st.tab !== 'model');
      if (tp) tp.classList.toggle('hidden', st.tab !== 'truth');
      if (cp) cp.classList.toggle('hidden', st.tab !== 'curve');
      wrap.querySelectorAll('[data-b3-tab]').forEach(b => b.classList.toggle('active', b.dataset.b3Tab === st.tab));
      syncPlaybackBar(wrap, st);
      renderTruth();
      if (st.tab === 'curve') drawCurve();
      syncLab();
    }

    function draw() {
      const w = canvas.width, h = canvas.height;
      const ev = evalOperon(st.lactose, st.glucose, st.strain, st.showExt);
      const t = st.t;
      const dnaY = Math.round(h * 0.56);

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#f2f8f7';
      ctx.fillRect(0, 0, w, h);

      // Operon bracket (P–O–lacZ–Y–A, clearly EXCLUDING lacI!)
      const opLeft = st.showExt ? 222 : 280;
      ctx.strokeStyle = 'rgba(15,118,110,0.48)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(opLeft, dnaY - 26); ctx.lineTo(opLeft, dnaY - 34); ctx.lineTo(718, dnaY - 34); ctx.lineTo(718, dnaY - 26);
      ctx.stroke();
      if (st.labels) tag(ctx, `Operon lac (${st.strain === 'WT' ? 'Bình thường' : 'Đột biến ' + st.strain})`, (opLeft + 718) / 2, dnaY - 40, '#0f766e');

      // DNA rail
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(30, dnaY); ctx.lineTo(w - 28, dnaY); ctx.stroke();

      // Gene blocks: lacI | [CAP if showExt] | P | O | lacZ | lacY | lacA
      const blocks = [
        { x: 46, w: 108, lbl: 'lacI', sub: 'Ngoài operon', col: st.strain === 'lacI-' ? '#64748b' : '#6366f1' },
        ...(st.showExt ? [{ x: 224, w: 54, lbl: 'CAP', sub: 'Mở rộng', col: '#d97706' }] : []),
        { x: 282, w: 56, lbl: 'P', sub: 'Khởi động', col: '#f59e0b' },
        { x: 342, w: 58, lbl: 'O', sub: 'Vận hành', col: st.strain === 'lacOc' ? '#f97316' : '#dc2626' },
        { x: 406, w: 106, lbl: 'lacZ', sub: 'β-gal', col: '#0f766e' },
        { x: 516, w: 98, lbl: 'lacY', sub: 'Permease', col: '#0284c7' },
        { x: 618, w: 98, lbl: 'lacA', sub: 'Transac.', col: '#0891b2' }
      ];
      blocks.forEach(b => {
        ctx.fillStyle = b.col;
        rRect(ctx, b.x, dnaY - 17, b.w, 34, 7); ctx.fill();
        if (b.lbl === 'O' && st.strain === 'lacOc') {
          ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2.5; ctx.setLineDash([4, 3]); ctx.stroke(); ctx.setLineDash([]);
        }
        ctx.fillStyle = '#fff'; ctx.font = 'bold 11.5px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'center'; ctx.fillText(b.lbl, b.x + b.w / 2, dnaY + 1);
        ctx.font = 'bold 7.2px "Be Vietnam Pro", Arial, sans-serif';
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.fillText(b.sub, b.x + b.w / 2, dnaY + 12);
      });

      // Stage 1: lacI ALWAYS transcribes mRNA + tiny ribosome translates it to Repressor R (or broken R⁻)
      const rMake = easeInOut(smooth(t, 15, 220));
      const repHomeX = 112, repHomeY = dnaY + 64;
      if (rMake > 0.04) {
        // mRNA lacI ribbon
        ctx.strokeStyle = st.strain === 'lacI-' ? '#94a3b8' : '#818cf8';
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(52, dnaY + 34); ctx.lineTo(52 + 102 * rMake, dnaY + 34); ctx.stroke();
        // Tiny ribosome translating mRNA lacI → R
        const riboX = 62 + 82 * easeInOut(smooth(t, 45, 225));
        ctx.fillStyle = '#475569';
        ctx.beginPath(); ctx.ellipse(riboX, dnaY + 34, 9, 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 5.5px Arial'; ctx.textAlign = 'center'; ctx.fillText('Ribo', riboX, dnaY + 35.8);
      }
      if (st.labels) tag(ctx, st.strain === 'lacI-' ? 'mRNA lacI⁻ → R hỏng' : 'mRNA lacI → Ribosome', 104, dnaY + 46, '#4f46e5');

      // Lactose → Allolactose conversion flow cleanly spaced between mRNA lacI (x<=160) & Repressor (x~371)
      if (st.lactose && t >= 180) {
        const ax = 242, ay = dnaY + 52;
        ctx.fillStyle = '#f59e0b'; ctx.strokeStyle = '#b45309'; ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const ang = (Math.PI / 3) * k;
          const px = ax - 24 + Math.cos(ang) * 9, py = ay + Math.sin(ang) * 9;
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#451a03'; ctx.font = 'bold 6.5px Arial'; ctx.textAlign = 'center';
        ctx.fillText('Lac', ax - 24, ay + 2.2);
        arrow(ctx, ax - 13, ay, ax + 5, ay, '#b45309');
        ctx.fillStyle = '#ea580c'; ctx.strokeStyle = '#7c2d12'; ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(ax + 16, ay - 8); ctx.lineTo(ax + 24, ay); ctx.lineTo(ax + 16, ay + 8); ctx.lineTo(ax + 8, ay);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 5.2px Arial'; ctx.fillText('Allo', ax + 16, ay + 1.8);
        if (st.labels) tag(ctx, 'Lac → Allolactose', ax - 2, ay + 19, '#9a3412');
      }

      // Repressor molecule R (broken shape if lacI-, Rˢ if lacIs, altered mouth if bound by allolactose)
      const moveO = easeInOut(smooth(t, 220, 340));
      const repX = repHomeX + (371 - repHomeX) * moveO;
      const repY = ev.repressorBound
        ? (repHomeY - (repHomeY - (dnaY - 30)) * moveO)
        : (dnaY + 58 - moveO * 8);

      ctx.save();
      ctx.translate(repX, repY);
      if (st.strain === 'lacI-') {
        // Broken grey repressor — cannot fit O!
        ctx.fillStyle = '#94a3b8'; ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.8; ctx.setLineDash([3, 2]);
        ctx.beginPath(); ctx.ellipse(0, 0, 17, 13, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = '#fff'; ctx.font = 'bold 8.5px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'center'; ctx.fillText('R⁻', 0, 3);
      } else {
        ctx.fillStyle = st.strain === 'lacIs' ? '#991b1b' : (ev.repressorBound ? '#7c3aed' : '#a78bfa');
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
        ctx.beginPath();
        const mouth = ev.repressorBound ? 0.34 : 0.92;
        ctx.arc(0, 0, 18, mouth, Math.PI * 2 - mouth);
        ctx.lineTo(0, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 9.5px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'center'; ctx.fillText(st.strain === 'lacIs' ? 'Rˢ' : 'R', -4, 3.5);
        // Allolactose bound when lactose present & NOT lacIs
        if (st.lactose && st.strain !== 'lacIs' && t >= 260) {
          ctx.fillStyle = '#ea580c'; ctx.strokeStyle = '#7c2d12'; ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(15, -7); ctx.lineTo(22, 0); ctx.lineTo(15, 7); ctx.lineTo(8, 0);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fff'; ctx.font = 'bold 5px Arial'; ctx.fillText('Allo', 15, 1.8);
        }
      }
      ctx.restore();
      if (st.labels) {
        const rLbl = st.strain === 'lacI-'
          ? 'R⁻ hỏng (không bám O)'
          : (ev.repressorBound ? 'R chặn chặt vùng O' : (st.lactose ? 'R bị allolactose bất hoạt' : 'R không bám được Oᶜ'));
        tag(ctx, rLbl, repX, repY + 29, ev.repressorBound ? '#b91c1c' : '#6d28d9');
      }

      // cAMP–CAP complex ONLY when extended mode ON
      if (st.showExt) {
        if (ev.capBound) {
          const capA = easeInOut(smooth(t, 200, 380));
          ctx.save(); ctx.globalAlpha = Math.max(0.25, capA);
          ctx.fillStyle = '#f59e0b'; ctx.strokeStyle = '#b45309'; ctx.lineWidth = 1.8;
          rRect(ctx, 224, dnaY - 48, 54, 24, 8); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#451a03'; ctx.font = 'bold 7.3px "Be Vietnam Pro", Arial, sans-serif';
          ctx.textAlign = 'center'; ctx.fillText('cAMP–CAP', 251, dnaY - 33);
          ctx.restore();
        } else if (st.labels) {
          tag(ctx, 'Glucose cao (không cAMP–CAP)', 248, dnaY - 58, '#64748b');
        }
      }

      // RNA polymerase — STOPS cleanly at Promoter P before O (no silly bumping!)
      const polP = smooth(t, 450, 760);
      const polX = ev.repressorBound ? 306 : (310 + polP * 390);
      const polY = dnaY - 30;
      if (ev.repressorBound && t >= 420) {
        // Dashed stop barrier right between P and O
        ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 2.4; ctx.setLineDash([4, 3]);
        ctx.beginPath(); ctx.moveTo(341, dnaY - 52); ctx.lineTo(341, dnaY + 18); ctx.stroke(); ctx.setLineDash([]);
      }
      ctx.fillStyle = 'rgba(217, 119, 6, 0.24)'; ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.ellipse(polX, polY, 33, 17, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#92400e'; ctx.font = 'bold 8.5px "Be Vietnam Pro", Arial, sans-serif';
      ctx.textAlign = 'center'; ctx.fillText('RNA pol', polX, polY + 3);

      // ONE continuous polycistronic mRNA (Z–Y–A color-coded segments!) + ribosomes translating 3 enzymes
      if (!ev.repressorBound && t >= 470) {
        const lenFrac = smooth(t, 470, 765);
        const totalW = 308 * lenFrac;
        const my = 86;
        // 2nd subtle copy indicator only when HIGH in extended mode
        if (st.showExt && ev.level === 'high' && t >= 580) {
          ctx.save(); ctx.globalAlpha = 0.35;
          ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(408, my - 13); ctx.lineTo(408 + totalW * 0.72, my - 13); ctx.stroke();
          ctx.restore();
        }
        // Color-coded single polycistronic mRNA strand: Z | Y | A
        const segDefs = [
          { f0: 0, f1: 0.34, col: '#0f766e', lbl: 'lacZ' },
          { f0: 0.34, f1: 0.67, col: '#0284c7', lbl: 'lacY' },
          { f0: 0.67, f1: 1, col: '#0891b2', lbl: 'lacA' }
        ];
        segDefs.forEach(sg => {
          const sx0 = 408 + sg.f0 * 308;
          const sx1 = Math.min(408 + totalW, 408 + sg.f1 * 308);
          if (sx1 <= sx0) return;
          ctx.strokeStyle = sg.col; ctx.lineWidth = 7;
          ctx.beginPath(); ctx.moveTo(sx0, my); ctx.lineTo(sx1, my); ctx.stroke();
          if (sx1 - sx0 > 32) {
            ctx.fillStyle = '#fff'; ctx.font = 'bold 6.5px Arial'; ctx.textAlign = 'center';
            ctx.fillText(sg.lbl, (sx0 + sx1) / 2, my + 2.2);
          }
        });
        // Dashed connector from active RNA pol to trailing mRNA
        ctx.strokeStyle = 'rgba(2,132,199,0.5)'; ctx.lineWidth = 1.6; ctx.setLineDash([3, 3]);
        ctx.beginPath(); ctx.moveTo(Math.min(706, 408 + totalW), my + 4); ctx.lineTo(Math.max(408, polX), polY - 14); ctx.stroke(); ctx.setLineDash([]);
        if (st.labels) {
          tag(ctx, ev.level === 'low' ? '1 mRNA chung Z–Y–A (tốc độ thấp)' : '1 mRNA polycistronic chung (lacZ–Y–A)', 558, my - 22, ev.level === 'low' ? '#475569' : '#0369a1');
        }

        // Ribosomes translating on the mRNA at stage 4
        if (t >= 720) {
          const riboP = smooth(t, 720, 960);
          [0.2, 0.55, 0.85].forEach((off, idx) => {
            const rx = 408 + Math.min(0.95, off * 0.4 + riboP * 0.65) * 300;
            if (rx > 408 + totalW - 8) return;
            ctx.fillStyle = '#334155';
            ctx.beginPath(); ctx.ellipse(rx, my, 9, 7, 0, 0, Math.PI * 2); ctx.fill();
          });
        }

        // Stage 4: 3 distinct enzymes + β-gal feedback cleaving Lactose → Glu + Gal!
        if (t >= 760) {
          const enzP = easeInOut(smooth(t, 760, 920));
          const enzDefs = [
            { x: 452, col: '#0f766e', name: 'β-gal' },
            { x: 540, col: '#0284c7', name: 'Perm' },
            { x: 628, col: '#0891b2', name: 'Trans' }
          ];
          enzDefs.forEach((ez, idx) => {
            const ey = dnaY + 58 + Math.sin(idx * 1.4 + t * 0.02) * 4;
            ctx.save(); ctx.globalAlpha = enzP;
            ctx.fillStyle = ez.col;
            ctx.beginPath(); ctx.arc(ez.x, ey, 16, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fff'; ctx.font = 'bold 7.6px "Be Vietnam Pro", Arial, sans-serif';
            ctx.textAlign = 'center'; ctx.fillText(ez.name, ez.x, ey + 2.6);
            ctx.restore();
          });
          // Feedback loop: β-gal cleaves Lactose → Glucose + Galactose!
          if (st.lactose && t >= 820) {
            const cutP = Math.max(0.85, smooth(t, 820, 920));
            ctx.save(); ctx.globalAlpha = cutP;
            ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = '#b45309'; ctx.lineWidth = 1.7;
            rRect(ctx, 418, dnaY + 82, 134, 21, 6); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#78350f'; ctx.font = 'bold 7.2px "Be Vietnam Pro", Arial, sans-serif';
            ctx.textAlign = 'center'; ctx.fillText('β-gal cắt Lactose → Glu + Gal', 485, dnaY + 95);
            ctx.restore();
          }
          if (st.labels) tag(ctx, ev.level === 'low' ? 'Lượng enzyme thấp' : 'Tổng hợp đủ 3 enzyme phân giải', 562, h - 18, ev.level === 'low' ? '#475569' : '#0f766e');
        }
      } else if (ev.repressorBound && st.labels && t >= 450) {
        tag(ctx, '🚫 BỊ CHẶN — RNA pol dừng trước O (0% mRNA & enzyme)', 545, 86, '#b91c1c', '#fee2e2');
      }

      // Live meter bar bottom-left
      const meterW = 148;
      ctx.fillStyle = '#e2e8f0'; rRect(ctx, 22, h - 24, meterW, 12, 6); ctx.fill();
      ctx.fillStyle = ev.level === 'high' ? '#0f766e' : (ev.level === 'low' ? '#d97706' : '#dc2626');
      if (ev.pct > 0) { rRect(ctx, 22, h - 24, (ev.pct / 100) * meterW, 12, 6); ctx.fill(); }
      ctx.fillStyle = '#0f172a'; ctx.font = 'bold 8.5px "Be Vietnam Pro", Arial, sans-serif';
      ctx.textAlign = 'left'; ctx.fillText(`Mức enzyme: ${ev.pct}%`, 178, h - 15);
      ctx.textAlign = 'left';
    }

    function tick(ts) {
      if (!activeLoops.has(cid)) return;
      if (!loopRef.lastTs) loopRef.lastTs = ts;
      const dt = Math.min(0.05, (ts - loopRef.lastTs) / 1000);
      loopRef.lastTs = ts;
      if (st.running && st.tab === 'model') {
        const prevS = curStage().id;
        st.t += dt * BASE_SPEED * (st.speed || 1);
        if (st.t >= 1000) st.t = 0;
        const nextS = curStage().id;
        if (scrub) scrub.value = String(Math.round(st.t));
        if (pctEl) pctEl.textContent = `${Math.round(st.t / 10)}%`;
        if (nextS !== prevS) {
          pushCurveSteps(2);
          if (st.pauseOnStage) { st.t = LAC_STAGES[nextS].start + 2; st.running = false; }
          syncUI();
        }
      }
      if (st.tab === 'model') draw();
      loopRef.raf = requestAnimationFrame(tick);
    }

    wrap.querySelector('[data-act="toggle"]').onclick = () => { st.running = !st.running; syncUI(); };
    wrap.querySelector('[data-act="reset"]').onclick = () => { st.running = false; st.t = 0; syncUI(); draw(); };
    wrap.querySelector('[data-act="labels"]').onclick = () => { st.labels = !st.labels; syncUI(); draw(); };
    if (scrub) scrub.oninput = (e) => { st.t = Number(e.target.value) || 0; st.running = false; syncUI(); draw(); };
    wrap.querySelectorAll('[data-b3-st]').forEach(b => {
      b.onclick = () => { st.t = Number(b.dataset.b3St); st.running = false; syncUI(); draw(); };
    });
    wrap.querySelectorAll('[data-b3-env]').forEach(b => {
      b.onclick = () => {
        const k = b.dataset.b3Env;
        if (k === 'lac') st.lactose = !st.lactose;
        else if (k === 'ext') st.showExt = !st.showExt;
        else st.glucose = !st.glucose;
        st.predAns = null;
        if (st.t < 300) st.t = 620;
        pushCurveSteps(6);
        syncUI(); draw();
      };
    });
    wrap.querySelectorAll('[data-b3-tab]').forEach(b => {
      b.onclick = () => { st.tab = b.dataset.b3Tab; syncUI(); };
    });
    wrap.querySelectorAll('[data-b3-curve]').forEach(b => {
      b.onclick = () => {
        if (b.dataset.b3Curve === 'step') pushCurveSteps(10);
        else st.curvePts = [{ mrna: 0, enz: 0, target: 0 }];
        drawCurve();
      };
    });
    bindPlaybackBar(wrap, st, () => LAC_STAGES, () => { syncUI(); draw(); });

    syncUI(); draw();
    loopRef.raf = requestAnimationFrame(tick);
  }

  // ===== BÀI 4: ĐỘT BIẾN GENE — HBB ĐỐI SONG, KIỂU HÌNH CHUẨN & NGUYÊN NHÂN (SGK 12 KNTT + HEYPROF) =====
  const MUT_STAGES = [
    { id: 0, start: 0, end: 250, label: '1. DNA (2 mạch)', desc: 'Đối chiếu cả mạch mã hoá (5′→3′) và mạch khuôn (3′→5′) liên kết hydrogen bổ sung (A=T, G≡C).' },
    { id: 1, start: 250, end: 500, label: '2. mRNA 5′→3′', desc: 'Phiên mã theo NTBS từ mạch khuôn 3′→5′ (A–U, T–A, G–C, C–G); mất/thêm 1–2 nu gây lệch khung đọc.' },
    { id: 2, start: 500, end: 760, label: '3. Polypeptide', desc: 'So sánh chuỗi amino acid đột biến với gốc (hiện mờ phía dưới) để phân loại đồng nghĩa / sai nghĩa / vô nghĩa / dịch khung.' },
    { id: 3, start: 760, end: 1000, label: '4. Kiểu hình TB', desc: 'Chỉ HbS (Glu6Val) mới kết tụ thành sợi gây hồng cầu hình liềm; vô nghĩa/dịch khung gây thiếu β-globin (β-thalassemia).' }
  ];
  const HBB_DEFAULT = 'ACTCCTGAGGAGAAG'; // codon 4..8 β-globin: Thr-Pro-Glu-Glu-Lys
  const RGROUP_COL = {
    Thr: '#0891b2', // polar
    Pro: '#64748b', // nonpolar
    Glu: '#dc2626', // acidic (-)
    Lys: '#2563eb', // basic (+)
    Val: '#d97706', // nonpolar hydrophobic (triggers HbS fiber!)
    Gly: '#64748b',
    Ala: '#64748b',
    Leu: '#64748b',
    Ile: '#64748b',
    Phe: '#64748b',
    Trp: '#64748b',
    Met: '#64748b',
    Ser: '#0891b2',
    Asn: '#0891b2',
    Gln: '#0891b2',
    Tyr: '#0891b2',
    Cys: '#0891b2',
    Asp: '#dc2626',
    Arg: '#2563eb',
    His: '#2563eb',
    STOP: '#991b1b'
  };

  const NER_STEPS = [
    { id: 0, label: '1. DNA gốc', desc: 'Chuỗi xoắn kép bình thường có cặp TT liền kề (khu vực codon mẫu).' },
    { id: 1, label: '2. Tia UV', desc: 'Năng lượng photon tia UV (tử ngoại) chiếu trực tiếp lên 2 Thymine liền kề.' },
    { id: 2, label: '3. Dimer T=T', desc: 'Hình thành liên kết cộng hoá trị nối 2 Thymine (dimer T=T) làm gấp khúc DNA, đình trệ tái bản & phiên mã.' },
    { id: 3, label: '4. Cắt bỏ', desc: 'Nếu NER BẬT: phức hệ endonuclease cắt bỏ 1 đoạn mạch đơn (~28 nt) chứa dimer T=T.' },
    { id: 4, label: '5. Tổng hợp bù', desc: 'DNA polymerase lắp nucleotide bổ sung theo chiều 5′→3′ và DNA ligase nối kín khe hở.' },
    { id: 5, label: '6. Kết quả', desc: 'NER BẬT: DNA phục hồi chuẩn. NER TẮT: tổn thương tồn tại → dễ phát sinh đột biến C→T (bệnh xeroderma pigmentosum).' }
  ];

  const BU5_STEPS = [
    { id: 0, label: 'Gốc (A–T)', desc: 'Cặp nucleotide ban đầu trên phân tử DNA mẹ là cặp A–T bình thường.' },
    { id: 1, label: 'Lần 1 (A–5BU)', desc: '5-Bromouracil (5-BU, đồng đẳng của T) bắt cặp nhầm thay T với A → tạo cặp tiền đột biến A–5BU.' },
    { id: 2, label: 'Lần 2 (G–5BU)', desc: 'Khi tái bản tiếp, 5-BU chuyển sang dạng hiếm và bắt cặp nhầm với Guanine (G) → tạo cặp G–5BU.' },
    { id: 3, label: 'Lần 3 (G–C ĐB!)', desc: 'Từ mạch mang G, lần tái bản thứ 3 tạo cặp G–C bền vững ⇒ Đột biến thay thế A–T thành G–C!' }
  ];

  const RARE_G_STEPS = [
    { id: 0, label: 'Gốc (G–C)', desc: 'Ban đầu Guanine dạng thường bắt cặp bổ sung bình thường với Cytosine (G≡C).' },
    { id: 1, label: 'Hỗ biến G*', desc: 'Guanine chuyển sang dạng hiếm (G*, hỗ biến enol) làm thay đổi vị trí tạo liên kết hydrogen.' },
    { id: 2, label: 'Lần 1 (G*–T)', desc: 'Trong tái bản DNA, G* bắt cặp nhầm với Thymine (T) → tạo cặp tiền đột biến G*–T (chỉ sai 1 mạch).' },
    { id: 3, label: 'Lần 2 (A–T ĐB!)', desc: 'Ở lần tái bản kế tiếp, mạch mang T làm khuôn lắp A → cố định thành đột biến thay thế G–C thành A–T!' }
  ];

  function computeHbbChain(dnaSeq) {
    const clean = dnaSeq.replace(/[^ATGC]/g, '');
    const origCodons = [];
    for (let i = 0; i < 5; i++) {
      const c = HBB_DEFAULT.slice(i * 3, i * 3 + 3);
      const t = c.split('').map(b => COMP_DNA[b] || b).join('');
      const r = c.replace(/T/g, 'U');
      origCodons.push({ dna: c, tmpl: t, mrna: r, aa: CODON_TABLE[r] || '?' });
    }
    const codons = [];
    const maxGroups = Math.min(6, Math.floor(clean.length / 3));
    for (let i = 0; i < maxGroups; i++) {
      const c = clean.slice(i * 3, i * 3 + 3);
      const t = c.split('').map(b => COMP_DNA[b] || b).join('');
      const r = c.replace(/T/g, 'U');
      const aa = CODON_TABLE[r] || '?';
      codons.push({ dna: c, tmpl: t, mrna: r, aa });
    }
    const remLen = clean.length - maxGroups * 3;
    const leftover = remLen > 0 ? clean.slice(maxGroups * 3) : '';
    const isLenChanged = clean.length !== HBB_DEFAULT.length;

    if (clean === HBB_DEFAULT) {
      return { kind: 'ok', rbcMode: 'normal', label: 'Gốc (HbA bình thường)', note: 'Chuỗi β-globin bình thường → hồng cầu đĩa lõm 2 mặt vận chuyển O₂ tối ưu.', codons, origCodons, leftover, clean };
    }
    if (clean === 'ACTCCTGAGAAG') {
      return { kind: 'del3', rbcMode: 'altered', label: 'Mất 3 nu (mất 1 aa, không lệch khung)', note: 'Mất cả 1 bộ ba GAG (codon 6) → chỉ thiếu 1 Glu (12 nu = 4 aa), KHÔNG làm lệch khung đọc các aa sau!', codons, origCodons, leftover, clean };
    }
    if (isLenChanged) {
      return { kind: 'frame', rbcMode: 'thalassemia', label: `Dịch khung (${clean.length} nu ≠ 15 nu)`, note: `Lệch toàn bộ khung đọc từ vị trí mất/thêm${leftover ? ` (dư "${leftover}" lẻ cuối)` : ''}. Ở gene HBB gây thiếu hụt β-globin (hồng cầu nhỏ, nhợt nhạt — β-thalassemia, KHÔNG phải hình liềm).`, codons, origCodons, leftover, clean };
    }
    const stopIdx = codons.findIndex(x => x.aa === 'STOP');
    if (stopIdx !== -1) {
      return { kind: 'stop', rbcMode: 'thalassemia', label: 'Đột biến vô nghĩa (Nonsense)', note: `Xuất hiện mã dừng sớm ${codons[stopIdx].mrna} tại codon ${stopIdx + 4} → cắt cụt chuỗi β-globin, thừa chuỗi α vón cục (β-thalassemia, KHÔNG phải hình liềm).`, codons, origCodons, leftover, clean };
    }
    if (clean === 'ACTCCTGTGGAGAAG') {
      return { kind: 'hbs', rbcMode: 'sickle', label: 'HbS — Sai nghĩa đặc hiệu (Glu6Val)', note: 'Thay A–T → T–A tại codon 6 (GAG→GUG, Glu tích điện → Val kỵ nước). Khi thiếu O₂, các phân tử HbS kết tụ thành sợi → hồng cầu BIẾN DẠNG HÌNH LIỀM!', codons, origCodons, leftover, clean };
    }
    const diffAA = codons.filter((c, i) => origCodons[i] && c.aa !== origCodons[i].aa).length;
    if (diffAA > 0) {
      return { kind: 'missense', rbcMode: 'altered', label: `Sai nghĩa khác (${diffAA} aa đổi)`, note: 'Đổi amino acid có thể làm thay đổi tính chất/chức năng hemoglobin (tuy nhiên KHÔNG tự động gây bệnh hồng cầu hình liềm như HbS Glu6Val).', codons, origCodons, leftover, clean };
    }
    return { kind: 'silent', rbcMode: 'normal', label: 'Đột biến đồng nghĩa (Im lặng)', note: 'Nhờ tính thoái hoá của mã di truyền, đổi nucleotide nhưng amino acid giữ nguyên → hồng cầu bình thường.', codons, origCodons, leftover, clean };
  }

  function renderMutationMarkup(p, isZoom) {
    return `
      <div class="pb-sim-card pb-sim-b04 ${isZoom ? 'is-zoom' : ''}" id="${p}-wrap">
        <div class="pb-sim-head">
          <span class="pb-sim-title-pill">🧬 Đột biến gene</span>
          <div class="pb-sim-head-actions">
            <button type="button" class="pb-seg-btn active" data-b4-tab="chain">Chuỗi nhân quả</button>
            <button type="button" class="pb-seg-btn" data-b4-tab="causes">Nguyên nhân &amp; Sửa sai</button>
            ${isZoom ? '' : `<button type="button" class="pb-diagram-zoom-btn pb-nowrap-btn" data-pb-sim-zoom="b04">🔍 Phóng to</button>`}
          </div>
        </div>
        <div class="pb-sim-subrow" id="${p}-pre-row">
          <div class="pb-seg-row" role="group" aria-label="Mẫu đột biến" style="flex-wrap:wrap">
            <button type="button" class="pb-org-btn" data-b4-pre="wt">Gốc HbA</button>
            <button type="button" class="pb-org-btn active" data-b4-pre="hbs">HbS (Liềm)</button>
            <button type="button" class="pb-org-btn" data-b4-pre="silent">Đồng nghĩa</button>
            <button type="button" class="pb-org-btn" data-b4-pre="stop">Vô nghĩa</button>
            <button type="button" class="pb-org-btn" data-b4-pre="del">Mất 1 nu</button>
            <button type="button" class="pb-org-btn" data-b4-pre="del3">Mất 3 nu</button>
          </div>
          <span class="pb-sim-mini-note" id="${p}-b4-note">15 nu • 5 codon</span>
        </div>
        <div id="${p}-chain-pane">
          <div class="pb-sim-stage">
            <canvas id="${p}-canvas" width="760" height="${isZoom ? 348 : 300}"></canvas>
            <div class="pb-sim-ov left">
              <button type="button" class="pb-sim-btn primary" data-act="toggle">▶ Chạy</button>
              <button type="button" class="pb-sim-btn" data-act="reset" title="Về đầu">↺</button>
            </div>
            <div class="pb-sim-ov right">
              <button type="button" class="pb-sim-btn active-toggle" data-act="labels">🏷 Nhãn</button>
            </div>
          </div>
          <div class="pb-timeline-row">
            <input type="range" id="${p}-scrub" min="0" max="1000" value="880" aria-label="Thanh thời gian đột biến gene" />
            <span class="pb-tl-pct" id="${p}-pct">88%</span>
          </div>
          ${renderPlaybackBarHtml(p)}
          <div class="pb-step-bar">
            ${MUT_STAGES.map(s => `<button type="button" class="pb-step-chip" data-b4-st="${Math.round((s.start + s.end) / 2)}">${s.label}</button>`).join('')}
          </div>
          <div class="pb-step-caption" id="${p}-cap"></div>
        </div>
        <div id="${p}-causes-pane" class="hidden">
          <div class="pb-cause-subtabs" role="group" aria-label="Cơ chế phát sinh đột biến">
            <button type="button" class="pb-org-btn active" data-b4-cm="bu5">5-BU (3 lần tái bản)</button>
            <button type="button" class="pb-org-btn" data-b4-cm="rare">Dạng hiếm G*</button>
            <button type="button" class="pb-org-btn" data-b4-cm="uv">Tia UV &amp; Sửa sai NER</button>
            <button type="button" class="pb-seg-btn active hidden" data-b4-ner style="margin-left:auto">✅ NER: BẬT</button>
          </div>
          <canvas id="${p}-cause-canvas" width="760" height="252" class="pb-sim-chart"></canvas>
          <div class="pb-step-bar" id="${p}-cause-steps"></div>
          <div class="pb-step-caption" id="${p}-cause-cap"></div>
        </div>
        ${isZoom ? `<div class="pb-b04-lab" id="${p}-lab"></div>` : ''}
      </div>
    `;
  }

  function mountMutation(cid, isZoom = false) {
    stop(cid);
    const wrap = document.getElementById(`${cid}-wrap`);
    const canvas = document.getElementById(`${cid}-canvas`);
    const causeCanvas = document.getElementById(`${cid}-cause-canvas`);
    const causeStepsEl = document.getElementById(`${cid}-cause-steps`);
    const causeCap = document.getElementById(`${cid}-cause-cap`);
    const preRow = document.getElementById(`${cid}-pre-row`);
    const scrub = document.getElementById(`${cid}-scrub`);
    const pctEl = document.getElementById(`${cid}-pct`);
    const capEl = document.getElementById(`${cid}-cap`);
    const labEl = document.getElementById(`${cid}-lab`);
    if (!wrap || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!savedStates.b04) {
      savedStates.b04 = {
        running: false,
        t: 880,
        labels: true,
        tab: 'chain',
        causeMode: 'bu5',
        causeStep: 3,
        preset: 'hbs',
        dna: 'ACTCCTGTGGAGAAG',
        showOrigAA: true,
        nerOn: true,
        speed: 1,
        pauseOnStage: false
      };
    }
    const st = savedStates.b04;
    if (!st.causeMode) st.causeMode = 'bu5';
    if (typeof st.causeStep !== 'number') st.causeStep = 0;
    if (typeof st.showOrigAA !== 'boolean') st.showOrigAA = true;
    if (st.tab === 'uv') { st.tab = 'causes'; st.causeMode = 'uv'; }
    const loopRef = { raf: null, lastTs: 0, st };
    activeLoops.set(cid, loopRef);

    const PRESETS = {
      wt: 'ACTCCTGAGGAGAAG',
      hbs: 'ACTCCTGTGGAGAAG',
      silent: 'ACTCCTGAAGAGAAG',
      stop: 'ACTCCTTAGGAGAAG',
      del: 'ACTCCTGGAGAAG',
      del3: 'ACTCCTGAGAAG'
    };

    function curStage() {
      return MUT_STAGES.find(s => st.t >= s.start && st.t < s.end) || MUT_STAGES[MUT_STAGES.length - 1];
    }

    function syncLab() {
      if (!isZoom || !labEl) return;
      const res = computeHbbChain(st.dna);
      const btns = st.dna.split('').map((b, i) => {
        const isDiff = i < HBB_DEFAULT.length && b !== HBB_DEFAULT[i];
        return `<button type="button" class="pb-base-btn ${isDiff ? 'is-mut' : ''}" data-b4-bi="${i}" style="background:${BASE_COL[b] || '#64748b'}" title="Chạm đổi nu vị trí ${i + 1}">${b}</button>`;
      }).join('');
      const bClass = res.kind === 'ok' ? 'kind-ok'
        : (res.kind === 'silent' ? 'kind-silent'
          : (res.rbcMode === 'thalassemia' ? 'kind-thal'
            : (res.kind === 'hbs' ? 'kind-stop' : 'kind-missense')));
      labEl.innerHTML = `
        <div class="pb-lab-row">
          <span class="pb-lab-lbl">🧪 Chỉnh mạch mã hoá DNA (5′→3′, codon 4–8 gene <em>HBB</em>):</span>
          <div class="pb-seg-row" style="flex-wrap:wrap">
            <button type="button" class="pb-sim-btn" data-b4-edit="del">− Mất 1 nu</button>
            <button type="button" class="pb-sim-btn" data-b4-edit="ins">+ Thêm 1 nu</button>
            <button type="button" class="pb-sim-btn" data-b4-edit="rst">↺ Gốc</button>
            <label class="pb-orig-aa-toggle"><input type="checkbox" data-b4-orig ${st.showOrigAA ? 'checked' : ''}/> Hiện aa gốc</label>
          </div>
        </div>
        <div style="display:flex;gap:3px;flex-wrap:wrap">${btns}</div>
        <div class="pb-rgroup-legend">
          <span>Nhóm R:</span>
          <span class="pb-rgroup-dot"><i style="background:#64748b"></i>Kị nước</span>
          <span class="pb-rgroup-dot"><i style="background:#d97706"></i>Val (HbS)</span>
          <span class="pb-rgroup-dot"><i style="background:#0891b2"></i>Phân cực</span>
          <span class="pb-rgroup-dot"><i style="background:#dc2626"></i>Acid (−)</span>
          <span class="pb-rgroup-dot"><i style="background:#2563eb"></i>Base (+)</span>
          <span class="pb-rgroup-dot"><i style="background:#991b1b"></i>STOP</span>
        </div>
        <div class="pb-mut-badge ${bClass}"><strong>${res.label}:</strong> ${res.note}</div>
      `;
      labEl.querySelectorAll('[data-b4-bi]').forEach(b => {
        b.onclick = () => {
          const i = Number(b.dataset.b4Bi);
          const ord = ['A', 'T', 'G', 'C'];
          const nb = ord[(ord.indexOf(st.dna[i]) + 1) % 4];
          st.dna = st.dna.slice(0, i) + nb + st.dna.slice(i + 1);
          st.preset = '';
          syncUI(); draw();
        };
      });
      labEl.querySelectorAll('[data-b4-edit]').forEach(b => {
        b.onclick = () => {
          const act = b.dataset.b4Edit;
          if (act === 'rst') { st.dna = PRESETS.wt; st.preset = 'wt'; }
          else if (act === 'del' && st.dna.length > 9) { st.dna = st.dna.slice(0, 7) + st.dna.slice(8); st.preset = ''; }
          else if (act === 'ins' && st.dna.length < 18) { st.dna = st.dna.slice(0, 7) + 'C' + st.dna.slice(7); st.preset = ''; }
          syncUI(); draw();
        };
      });
      const origChk = labEl.querySelector('[data-b4-orig]');
      if (origChk) origChk.onchange = (e) => { st.showOrigAA = !!e.target.checked; draw(); };
    }

    function drawCausePair(c, x, y, topB, botB, isMut, note) {
      // Draw mini antiparallel DNA duplex column with H-bonds
      c.strokeStyle = isMut ? '#dc2626' : '#0f766e'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(x - 28, y - 22); c.lineTo(x + 28, y - 22); c.stroke();
      c.strokeStyle = isMut ? '#b91c1c' : '#14b8a6'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(x - 28, y + 22); c.lineTo(x + 28, y + 22); c.stroke();
      // H-bonds
      const isWeird = (topB === '5BU' || topB === 'G*' || botB === '5BU' || botB === 'G*');
      const cnt = (topB === 'G' && botB === 'C') || (topB === 'C' && botB === 'G') ? 3 : 2;
      c.strokeStyle = isWeird ? '#d97706' : 'rgba(15,118,110,0.65)'; c.lineWidth = 1.6; c.setLineDash([2, 2]);
      for (let i = 0; i < cnt; i++) {
        const ox = (i - (cnt - 1) / 2) * 6;
        c.beginPath(); c.moveTo(x + ox, y - 12); c.lineTo(x + ox, y + 12); c.stroke();
      }
      c.setLineDash([]);
      const drawB = (lbl, py) => {
        const bw = lbl.length > 2 ? 32 : 22;
        rRect(c, x - bw / 2, py - 11, bw, 22, 6);
        c.fillStyle = lbl === '5BU' ? '#d97706' : (lbl === 'G*' ? '#9333ea' : (BASE_COL[lbl] || '#475569'));
        c.fill();
        c.fillStyle = '#fff'; c.font = 'bold 9.5px "Be Vietnam Pro", Arial, sans-serif';
        c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(lbl, x, py + 0.5); c.textBaseline = 'alphabetic';
      };
      drawB(topB, y - 22);
      drawB(botB, y + 22);
      if (note) {
        c.fillStyle = isMut ? '#b91c1c' : '#334155'; c.font = 'bold 8.5px "Be Vietnam Pro", Arial, sans-serif';
        c.textAlign = 'center'; c.fillText(note, x, y + 48);
      }
    }

    function drawCauses() {
      if (!causeCanvas) return;
      const uc = causeCanvas.getContext('2d');
      const w = causeCanvas.width, h = causeCanvas.height;
      uc.clearRect(0, 0, w, h);
      uc.fillStyle = '#f2f8f7'; uc.fillRect(0, 0, w, h);

      const mode = st.causeMode;
      const steps = mode === 'bu5' ? BU5_STEPS : (mode === 'rare' ? RARE_G_STEPS : NER_STEPS);
      const stepIdx = Math.max(0, Math.min(steps.length - 1, st.causeStep));
      st.causeStep = stepIdx;

      if (causeStepsEl) {
        causeStepsEl.innerHTML = steps.map((s, i) => `<button type="button" class="pb-step-chip ${i === stepIdx ? 'active' : ''}" data-b4-cs="${i}">${s.label}</button>`).join('');
        causeStepsEl.querySelectorAll('[data-b4-cs]').forEach(b => {
          b.onclick = () => { st.causeStep = Number(b.dataset.b4Cs); drawCauses(); };
        });
      }

      if (mode === 'bu5') {
        tag(uc, 'Cơ chế gây đột biến thay thế A–T → G–C của hoá chất 5-BU (qua 3 lần tái bản)', w / 2, 24, '#0f766e', '#e6f4f1');
        const xs = [110, 290, 470, 650];
        const defs = [
          { t: 'A', b: 'T', mut: false, n: 'Gốc: A–T', lbl: 'Ban đầu' },
          { t: 'A', b: '5BU', mut: false, n: 'Tiền ĐB: A–5BU', lbl: 'Lần 1' },
          { t: 'G', b: '5BU', mut: false, n: 'Bắt nhầm: G–5BU', lbl: 'Lần 2' },
          { t: 'G', b: 'C', mut: true, n: 'ĐỘT BIẾN: G–C!', lbl: 'Lần 3' }
        ];
        defs.forEach((d, i) => {
          uc.save(); uc.globalAlpha = i <= stepIdx ? 1 : 0.24;
          drawCausePair(uc, xs[i], 126, d.t, d.b, d.mut && i <= stepIdx, d.n);
          uc.fillStyle = i === stepIdx ? '#0f766e' : '#64748b';
          uc.font = 'bold 10px "Be Vietnam Pro", Arial, sans-serif'; uc.textAlign = 'center';
          uc.fillText(d.lbl, xs[i], 68);
          if (i < 3) arrow(uc, xs[i] + 46, 126, xs[i + 1] - 46, 126, i < stepIdx ? '#0f766e' : '#cbd5e1');
          uc.restore();
        });
        tag(uc, 'Mạch gốc còn lại vẫn tái bản bình thường tạo A–T; mạch mang 5-BU cố định thành G–C sau 3 chu kì!', w / 2, h - 22, '#334155', '#ffffff');
      } else if (mode === 'rare') {
        tag(uc, 'Đột biến tự phát do base dạng hiếm G* bắt cặp nhầm với T (qua 2 lần tái bản)', w / 2, 24, '#6b21a8', '#f3e8ff');
        const xs = [110, 290, 470, 650];
        const defs = [
          { t: 'G', b: 'C', mut: false, n: 'Gốc: G≡C', lbl: 'Ban đầu' },
          { t: 'G*', b: 'C', mut: false, n: 'Hỗ biến G*', lbl: 'Tự phát' },
          { t: 'G*', b: 'T', mut: false, n: 'Tiền ĐB: G*–T', lbl: 'Lần 1' },
          { t: 'A', b: 'T', mut: true, n: 'ĐỘT BIẾN: A=T!', lbl: 'Lần 2' }
        ];
        defs.forEach((d, i) => {
          uc.save(); uc.globalAlpha = i <= stepIdx ? 1 : 0.24;
          drawCausePair(uc, xs[i], 126, d.t, d.b, d.mut && i <= stepIdx, d.n);
          uc.fillStyle = i === stepIdx ? '#6b21a8' : '#64748b';
          uc.font = 'bold 10px "Be Vietnam Pro", Arial, sans-serif'; uc.textAlign = 'center';
          uc.fillText(d.lbl, xs[i], 68);
          if (i < 3) arrow(uc, xs[i] + 46, 126, xs[i + 1] - 46, 126, i < stepIdx ? '#7c3aed' : '#cbd5e1');
          uc.restore();
        });
        tag(uc, 'Chỉ 1 trong 2 DNA con mang tiền đột biến G*–T → sau lần tái bản thứ 2 tạo 1 cặp A–T thay thế G–C.', w / 2, h - 22, '#334155', '#ffffff');
      } else {
        // UV & NER 6-step animated diagram
        const y1 = 112, y2 = 160;
        const seq = ['A', 'G', 'T', 'T', 'C', 'A', 'G', 'C', 'T', 'A'];
        const startX = 118, stepX = 56;
        const hasDimer = stepIdx >= 2 && !(st.nerOn && stepIdx >= 4);
        const excised = st.nerOn && stepIdx === 3;
        const refilled = st.nerOn && stepIdx >= 4;

        if (stepIdx >= 1 && stepIdx <= 2) {
          uc.strokeStyle = '#9333ea'; uc.lineWidth = 2.4;
          [2, 3].forEach(idx => {
            const px = startX + idx * stepX;
            uc.beginPath(); uc.moveTo(px - 18, 28); uc.lineTo(px, 76); uc.stroke();
            arrow(uc, px - 12, 42, px, 76, '#9333ea');
          });
          uc.fillStyle = '#6b21a8'; uc.font = 'bold 10.5px "Be Vietnam Pro", Arial, sans-serif';
          uc.textAlign = 'center'; uc.fillText('Photon tia UV', startX + 2.5 * stepX - 10, 22);
        }

        // Top rail (shows gap if excised)
        uc.strokeStyle = '#0f766e'; uc.lineWidth = 4;
        if (excised) {
          uc.beginPath(); uc.moveTo(64, y1); uc.lineTo(startX + 1.4 * stepX, y1); uc.stroke();
          uc.beginPath(); uc.moveTo(startX + 3.6 * stepX, y1); uc.lineTo(w - 64, y1); uc.stroke();
        } else {
          uc.beginPath(); uc.moveTo(64, y1); uc.lineTo(w - 64, y1); uc.stroke();
        }
        // Bottom template rail
        uc.strokeStyle = '#14b8a6'; uc.lineWidth = 4;
        uc.beginPath(); uc.moveTo(64, y2); uc.lineTo(w - 64, y2); uc.stroke();

        seq.forEach((b, i) => {
          const bx = startX + i * stepX;
          if (excised && (i === 2 || i === 3)) {
            drawBasePill(uc, b, bx, y1 - 36, 8.5, false);
            drawBasePill(uc, COMP_DNA[b], bx, y2, 9, false);
            return;
          }
          const isDimer = hasDimer && (i === 2 || i === 3);
          const topY = isDimer ? y1 - 15 : y1;
          if (!isDimer) drawHBonds(uc, bx, topY + 9, y2 - 9, b, COMP_DNA[b], refilled && (i === 2 || i === 3) ? '#16a34a' : 'rgba(15,118,110,0.65)');
          drawBasePill(uc, b, bx, topY, 9, false);
          drawBasePill(uc, COMP_DNA[b], bx, y2, 9, false);
        });

        if (hasDimer) {
          uc.strokeStyle = '#dc2626'; uc.lineWidth = 4.5;
          uc.beginPath(); uc.moveTo(startX + 2 * stepX + 8, y1 - 15); uc.lineTo(startX + 3 * stepX - 8, y1 - 15); uc.stroke();
          tag(uc, stepIdx === 5 && !st.nerOn ? '⚠ NER TẮT → Dễ đột biến C→T (XP)!' : '⚠ Dimer T=T biến dạng xoắn kép!', startX + 2.5 * stepX, y1 - 40, '#b91c1c', '#fee2e2');
        } else if (excised) {
          tag(uc, '✂ Endonuclease cắt đoạn chứa dimer (~28 nt)', startX + 2.5 * stepX, y1 - 58, '#b45309', '#fef3c7');
        } else if (refilled) {
          tag(uc, stepIdx === 4 ? '🔧 DNA polymerase lắp bù 5′→3′ & Ligase nối!' : '✅ Đã phục hồi DNA chuẩn (ngăn đột biến)', w / 2, h - 24, '#0f766e', '#dcfce7');
        } else if (stepIdx === 0) {
          tag(uc, 'Đoạn xoắn kép bình thường có 2 Thymine liền kề', w / 2, h - 24, '#334155', '#ffffff');
        }
      }

      if (causeCap) {
        causeCap.innerHTML = `<strong>${steps[stepIdx].label}:</strong> ${steps[stepIdx].desc}`;
      }
    }

    function syncUI() {
      const res = computeHbbChain(st.dna);
      if (scrub) scrub.value = String(Math.round(st.t));
      if (pctEl) pctEl.textContent = `${Math.round(st.t / 10)}%`;
      const s = curStage();
      wrap.querySelectorAll('[data-b4-st]').forEach((b, i) => b.classList.toggle('active', i === s.id));
      wrap.querySelectorAll('[data-b4-pre]').forEach(b => b.classList.toggle('active', b.dataset.b4Pre === st.preset));
      if (capEl) capEl.innerHTML = `<strong>${res.label}:</strong> ${res.note}`;
      const b4Note = document.getElementById(`${cid}-b4-note`);
      if (b4Note) b4Note.textContent = `${res.clean.length} nu • ${res.codons.length} codon${res.leftover ? ' +' + res.leftover.length + ' lẻ' : ''}`;
      wrap.querySelector('[data-act="toggle"]').textContent = st.running ? '⏸ Dừng' : '▶ Chạy';
      wrap.querySelector('[data-act="labels"]').classList.toggle('active-toggle', st.labels);

      const nerBtn = wrap.querySelector('[data-b4-ner]');
      if (nerBtn) {
        nerBtn.classList.toggle('hidden', st.causeMode !== 'uv');
        nerBtn.classList.toggle('active', st.nerOn);
        nerBtn.textContent = st.nerOn ? '✅ NER: BẬT' : '⚠️ NER: TẮT';
      }
      wrap.querySelectorAll('[data-b4-cm]').forEach(b => b.classList.toggle('active', b.dataset.b4Cm === st.causeMode));

      const cp = document.getElementById(`${cid}-chain-pane`);
      const up = document.getElementById(`${cid}-causes-pane`);
      if (cp && up) {
        cp.classList.toggle('hidden', st.tab !== 'chain');
        up.classList.toggle('hidden', st.tab !== 'causes');
      }
      if (preRow) preRow.classList.toggle('hidden', st.tab !== 'chain');
      wrap.querySelectorAll('[data-b4-tab]').forEach(b => b.classList.toggle('active', b.dataset.b4Tab === st.tab));
      syncPlaybackBar(wrap, st);
      syncLab();
      if (st.tab === 'causes') drawCauses();
    }

    function draw() {
      const w = canvas.width, h = canvas.height;
      const res = computeHbbChain(st.dna);
      const t = st.t;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#f4f6fb'; ctx.fillRect(0, 0, w, h);

      const p1 = smooth(t, 0, 220);
      const p2 = smooth(t, 250, 480);
      const p3 = smooth(t, 500, 740);
      const p4 = smooth(t, 760, 960);

      const totalCols = Math.max(5, res.codons.length + (res.leftover ? 1 : 0));
      const labelX = 16;
      const startX = 132;
      const colW = (w - startX - 20) / totalCols;
      const bStep = Math.min(19, Math.floor((colW - 14) / 3));

      // Layer 1: ANTIPARALLEL DOUBLE-STRANDED DNA (coding 5'→3' + template 3'→5' with H-bonds!)
      const yDnaTop = 58, yDnaBot = 86;
      ctx.save(); ctx.globalAlpha = Math.max(0.35, p1);
      ctx.fillStyle = '#0f766e'; ctx.font = 'bold 9.5px "Be Vietnam Pro", Arial, sans-serif';
      ctx.textAlign = 'left'; ctx.fillText('1. DNA (2 mạch)', labelX, yDnaTop + 2);
      ctx.fillStyle = '#64748b'; ctx.font = 'bold 7.6px "Be Vietnam Pro", Arial, sans-serif';
      ctx.fillText('Mã hoá 5′→3′', labelX, yDnaTop + 14);
      ctx.fillText('Khuôn 3′→5′', labelX, yDnaBot + 4);

      res.codons.forEach((cd, i) => {
        const cx = startX + i * colW + colW / 2;
        const origDna = res.origCodons[i] ? res.origCodons[i].dna : '';
        const diff = cd.dna !== origDna;
        rRect(ctx, cx - colW * 0.46, yDnaTop - 13, colW * 0.92, 52, 6);
        ctx.fillStyle = diff ? '#fff1f2' : '#ffffff'; ctx.fill();
        ctx.strokeStyle = diff ? '#dc2626' : '#cbd5e1'; ctx.lineWidth = diff ? 1.8 : 1; ctx.stroke();
        cd.dna.split('').forEach((b, bi) => {
          const bx = cx + (bi - 1) * bStep;
          const tb = cd.tmpl[bi];
          drawHBonds(ctx, bx, yDnaTop + 7, yDnaBot - 7, b, tb, 'rgba(15,118,110,0.5)');
          drawBasePill(ctx, b, bx, yDnaTop, 6.8, false);
          drawBasePill(ctx, tb, bx, yDnaBot, 6.8, false);
        });
      });
      if (res.leftover) {
        const cx = startX + res.codons.length * colW + colW / 2;
        rRect(ctx, cx - colW * 0.46, yDnaTop - 13, colW * 0.92, 52, 6);
        ctx.fillStyle = '#fef3c7'; ctx.fill();
        ctx.strokeStyle = '#d97706'; ctx.lineWidth = 1.6; ctx.setLineDash([4, 3]); ctx.stroke(); ctx.setLineDash([]);
        res.leftover.split('').forEach((b, bi) => {
          const bx = cx + (bi - (res.leftover.length - 1) / 2) * bStep;
          const tb = COMP_DNA[b] || b;
          drawHBonds(ctx, bx, yDnaTop + 7, yDnaBot - 7, b, tb, 'rgba(180,83,9,0.55)');
          drawBasePill(ctx, b, bx, yDnaTop, 6.8, false);
          drawBasePill(ctx, tb, bx, yDnaBot, 6.8, false);
        });
        ctx.fillStyle = '#92400e'; ctx.font = 'bold 7px Arial'; ctx.textAlign = 'center';
        ctx.fillText('Lẻ khung!', cx, yDnaBot + 17);
      }
      ctx.restore();

      // Layer 2: mRNA 5'→3' (complementary to template 3'→5'!)
      const yRna = 132;
      if (t >= 200) {
        ctx.save(); ctx.globalAlpha = Math.max(0.2, p2);
        ctx.fillStyle = '#0284c7'; ctx.font = 'bold 9.5px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'left'; ctx.fillText('2. mRNA 5′→3′', labelX, yRna - 1);
        ctx.fillStyle = '#64748b'; ctx.font = 'bold 7.6px "Be Vietnam Pro", Arial, sans-serif';
        ctx.fillText('Bổ sung khuôn', labelX, yRna + 11);
        res.codons.forEach((cd, i) => {
          const cx = startX + i * colW + colW / 2;
          const origR = res.origCodons[i] ? res.origCodons[i].mrna : '';
          const diff = cd.mrna !== origR;
          rRect(ctx, cx - colW * 0.46, yRna - 14, colW * 0.92, 27, 6);
          ctx.fillStyle = cd.aa === 'STOP' ? '#fee2e2' : (diff ? '#fef3c7' : '#eff6ff'); ctx.fill();
          ctx.strokeStyle = cd.aa === 'STOP' ? '#dc2626' : (diff ? '#d97706' : '#93c5fd'); ctx.lineWidth = diff ? 1.8 : 1; ctx.stroke();
          cd.mrna.split('').forEach((b, bi) => {
            drawBasePill(ctx, b, cx + (bi - 1) * bStep, yRna - 0.5, 6.8, false);
          });
        });
        if (res.leftover) {
          const cx = startX + res.codons.length * colW + colW / 2;
          rRect(ctx, cx - colW * 0.46, yRna - 14, colW * 0.92, 27, 6);
          ctx.fillStyle = '#fef3c7'; ctx.fill();
          ctx.strokeStyle = '#d97706'; ctx.lineWidth = 1.4; ctx.setLineDash([4, 3]); ctx.stroke(); ctx.setLineDash([]);
          const rLeft = res.leftover.replace(/T/g, 'U');
          rLeft.split('').forEach((b, bi) => {
            drawBasePill(ctx, b, cx + (bi - (rLeft.length - 1) / 2) * bStep, yRna - 0.5, 6.6, false);
          });
        }
        ctx.restore();
      }

      // Layer 3: Polypeptide chain (+ optional muted original amino acid comparison!)
      const yAa = 184;
      if (t >= 450) {
        ctx.save(); ctx.globalAlpha = Math.max(0.2, p3);
        ctx.fillStyle = '#0f766e'; ctx.font = 'bold 9.5px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'left'; ctx.fillText('3. Polypeptide', labelX, yAa - 2);
        ctx.fillStyle = '#64748b'; ctx.font = 'bold 7.6px "Be Vietnam Pro", Arial, sans-serif';
        ctx.fillText('β-globin (4–8)', labelX, yAa + 10);
        let stopped = false;
        res.codons.forEach((cd, i) => {
          const cx = startX + i * colW + colW / 2;
          const origAa = res.origCodons[i] ? res.origCodons[i].aa : '';
          const diff = cd.aa !== origAa;
          if (!stopped) {
            if (i > 0) {
              ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.6;
              ctx.beginPath(); ctx.moveTo(cx - colW + 17, yAa); ctx.lineTo(cx - 17, yAa); ctx.stroke();
            }
            ctx.fillStyle = cd.aa === 'STOP' ? '#991b1b' : (RGROUP_COL[cd.aa] || AA_COL[cd.aa] || '#0f766e');
            ctx.strokeStyle = diff ? '#dc2626' : '#ffffff'; ctx.lineWidth = diff ? 2.6 : 2;
            ctx.beginPath(); ctx.arc(cx, yAa, 15.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#fff'; ctx.font = 'bold 8.5px "Be Vietnam Pro", Arial, sans-serif';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(cd.aa, cx, yAa + 0.5); ctx.textBaseline = 'alphabetic';
            if (cd.aa === 'STOP') stopped = true;
          } else {
            ctx.fillStyle = '#94a3b8'; ctx.font = 'italic 7.5px Arial'; ctx.textAlign = 'center';
            ctx.fillText('(cắt cụt)', cx, yAa + 3);
          }
          // Muted original aa comparison underneath (HeyProf style!)
          if (st.showOrigAA && origAa) {
            ctx.fillStyle = diff ? '#b91c1c' : '#94a3b8';
            ctx.font = diff ? 'bold 7.6px "Be Vietnam Pro", Arial, sans-serif' : '7.4px "Be Vietnam Pro", Arial, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(`Gốc: ${origAa}`, cx, yAa + 26);
          }
        });
        ctx.restore();
      }

      // Layer 4: Scientifically ACCURATE Red Blood Cell phenotypes!
      const yCap = h - 48;
      if (t >= 700) {
        ctx.save(); ctx.globalAlpha = Math.max(0.25, p4);
        const mode = res.rbcMode; // 'normal' | 'sickle' | 'thalassemia' | 'altered'
        ctx.fillStyle = '#0f766e'; ctx.font = 'bold 9.5px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'left'; ctx.fillText('4. Hồng cầu', labelX, yCap - 4);
        const subTxt = mode === 'sickle' ? 'Hình liềm (HbS)!' : (mode === 'thalassemia' ? 'Nhỏ, nhợt nhạt' : (mode === 'altered' ? 'Có thể đổi CN' : 'Bình thường'));
        ctx.fillStyle = mode === 'sickle' ? '#b91c1c' : (mode === 'thalassemia' ? '#7e22ce' : (mode === 'altered' ? '#b45309' : '#0f766e'));
        ctx.font = 'bold 7.6px "Be Vietnam Pro", Arial, sans-serif';
        ctx.fillText(subTxt, labelX, yCap + 9);

        // Capillary vessel
        rRect(ctx, startX, yCap - 22, w - startX - 20, 44, 21);
        ctx.fillStyle = mode === 'thalassemia' ? '#f5f3ff' : '#ffe4e6'; ctx.fill();
        ctx.strokeStyle = mode === 'thalassemia' ? '#c084fc' : '#fb7185'; ctx.lineWidth = 2; ctx.stroke();

        const drift = mode === 'sickle' ? 0 : (t * 0.08) % 60;
        for (let r = 0; r < 6; r++) {
          const rx = startX + 48 + r * 92 + (mode === 'sickle' ? 0 : (drift - 30) * 0.4);
          const ry = yCap + Math.sin(r * 1.9) * 5;
          ctx.save();
          ctx.translate(rx, ry);
          if (mode === 'sickle' && r % 2 === 1) {
            // TRUE sickle crescent (HbS fiber polymerization when low O2)
            ctx.rotate(-0.38 + r * 0.2);
            ctx.fillStyle = '#be123c';
            ctx.beginPath();
            ctx.arc(0, 0, 15, 0.35, Math.PI * 1.65);
            ctx.quadraticCurveTo(-4, 0, 14, 5);
            ctx.closePath(); ctx.fill();
          } else if (mode === 'thalassemia') {
            // Small pale microcytic hypochromic RBCs + orphan α-chain clumps (β-thalassemia!)
            ctx.fillStyle = '#e879f9'; ctx.globalAlpha = 0.72;
            ctx.beginPath(); ctx.ellipse(0, 0, 11.5, 8.5, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.ellipse(0, 0, 6.8, 4.4, 0, 0, Math.PI * 2); ctx.fill();
            // tiny α precipitate speck
            ctx.fillStyle = '#7e22ce'; ctx.globalAlpha = 0.9;
            ctx.beginPath(); ctx.arc(7, -5, 2.3, 0, Math.PI * 2); ctx.fill();
          } else if (mode === 'altered') {
            // Slightly altered hue/warning badge — NOT misrepresented as sickle!
            ctx.fillStyle = '#ea580c';
            ctx.beginPath(); ctx.ellipse(0, 0, 17, 11.5, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fed7aa';
            ctx.beginPath(); ctx.ellipse(0, 0, 7.5, 4.2, 0, 0, Math.PI * 2); ctx.fill();
          } else {
            // Healthy biconcave disc RBC
            ctx.fillStyle = '#e11d48';
            ctx.beginPath(); ctx.ellipse(0, 0, 17.5, 11.5, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fda4af';
            ctx.beginPath(); ctx.ellipse(0, 0, 7.5, 4.2, 0, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        }
        ctx.restore();
      }

      if (st.labels) {
        const bg = res.rbcMode === 'sickle' ? '#fee2e2' : (res.rbcMode === 'thalassemia' ? '#f3e8ff' : (res.rbcMode === 'altered' ? '#fef3c7' : '#dcfce7'));
        const fg = res.rbcMode === 'sickle' ? '#b91c1c' : (res.rbcMode === 'thalassemia' ? '#6b21a8' : (res.rbcMode === 'altered' ? '#92400e' : '#0f766e'));
        tag(ctx, res.label, w * 0.50, 22, fg, bg);
      }
      ctx.textAlign = 'left';
    }

    function tick(ts) {
      if (!activeLoops.has(cid)) return;
      if (!loopRef.lastTs) loopRef.lastTs = ts;
      const dt = Math.min(0.05, (ts - loopRef.lastTs) / 1000);
      loopRef.lastTs = ts;
      if (st.running && st.tab === 'chain') {
        const prevS = curStage().id;
        st.t += dt * BASE_SPEED * (st.speed || 1);
        if (st.t >= 1000) st.t = 0;
        const nextS = curStage().id;
        if (scrub) scrub.value = String(Math.round(st.t));
        if (pctEl) pctEl.textContent = `${Math.round(st.t / 10)}%`;
        if (nextS !== prevS) {
          if (st.pauseOnStage) { st.t = MUT_STAGES[nextS].start + 2; st.running = false; }
          syncUI();
        }
      }
      if (st.tab === 'chain') draw();
      loopRef.raf = requestAnimationFrame(tick);
    }

    wrap.querySelector('[data-act="toggle"]').onclick = () => { st.running = !st.running; syncUI(); };
    wrap.querySelector('[data-act="reset"]').onclick = () => { st.running = false; st.t = 0; syncUI(); draw(); };
    wrap.querySelector('[data-act="labels"]').onclick = () => { st.labels = !st.labels; syncUI(); draw(); };
    if (scrub) scrub.oninput = (e) => { st.t = Number(e.target.value) || 0; st.running = false; syncUI(); draw(); };
    wrap.querySelectorAll('[data-b4-st]').forEach(b => {
      b.onclick = () => { st.t = Number(b.dataset.b4St); st.running = false; syncUI(); draw(); };
    });
    wrap.querySelectorAll('[data-b4-pre]').forEach(b => {
      b.onclick = () => {
        const k = b.dataset.b4Pre;
        st.preset = k;
        st.dna = PRESETS[k] || PRESETS.wt;
        if (st.t < 780) st.t = 880;
        syncUI(); draw();
      };
    });
    wrap.querySelectorAll('[data-b4-tab]').forEach(b => {
      b.onclick = () => { st.tab = b.dataset.b4Tab; syncUI(); };
    });
    wrap.querySelectorAll('[data-b4-cm]').forEach(b => {
      b.onclick = () => {
        st.causeMode = b.dataset.b4Cm;
        st.causeStep = 0;
        syncUI(); drawCauses();
      };
    });
    const nerBtn = wrap.querySelector('[data-b4-ner]');
    if (nerBtn) nerBtn.onclick = () => { st.nerOn = !st.nerOn; syncUI(); drawCauses(); };
    bindPlaybackBar(wrap, st, () => MUT_STAGES, () => { syncUI(); draw(); });

    syncUI(); draw();
    loopRef.raf = requestAnimationFrame(tick);
  }

  // ===== BÀI 5: CÔNG NGHỆ DI TRUYỀN (DNA tái tổ hợp • PCR & Điện di • CRISPR–Cas9) =====
  const B5_RECOM_STAGES = [
    { id: 0, start: 0, end: 180, label: '1. Tách gene', desc: 'Tách gene cần chuyển (Insulin người) và thể truyền plasmid vi khuẩn (mang điểm ori và gene kháng kháng sinh ampᴿ).' },
    { id: 1, start: 180, end: 390, label: '2. Cắt enzyme', desc: 'Restrictase (EcoRI) cắt đặc hiệu tại trình tự 5′-GAATTC-3′ tạo đầu dính bổ sung AATT (thử bật Khác enzyme để so sánh).' },
    { id: 2, start: 390, end: 600, label: '3. Nối ligase', desc: 'Hai đầu dính bổ sung bắt cặp H; enzyme DNA ligase nối liền liên kết phosphodiester tạo phân tử DNA tái tổ hợp.' },
    { id: 3, start: 600, end: 800, label: '4. Biến nạp', desc: 'Xử lí sốc nhiệt (42°C / CaCl₂) giúp màng tế bào E. coli tạm mở lỗ để plasmid tái tổ hợp đi vào bên trong.' },
    { id: 4, start: 800, end: 1000, label: '5. Chọn lọc', desc: 'Nuôi trên đĩa thạch chứa Ampicillin: chỉ khuẩn lạc mang plasmid ampᴿ sống sót, nhân dòng và tổng hợp insulin người.' }
  ];
  const B5_PCR_STAGES = [
    { id: 0, start: 0, end: 230, label: '1. Biến tính (94°C)', desc: 'Nhiệt độ cao (~94°C) phá vỡ liên kết hydrogen, tách rời hai mạch đơn của phân tử DNA khuôn (3′→5′ và 5′→3′).' },
    { id: 1, start: 230, end: 470, label: '2. Bắt cặp mồi (55°C)', desc: 'Hạ nhiệt độ (~55°C) để mồi xuôi và mồi ngược bám đặc hiệu bổ sung vào đầu 3′ mỗi mạch khuôn.' },
    { id: 2, start: 470, end: 740, label: '3. Kéo dài (72°C)', desc: 'Ở ~72°C, enzyme Taq polymerase chịu nhiệt gắn dNTP kéo dài 2 mạch DNA mới theo chiều 5′→3′.' },
    { id: 3, start: 740, end: 1000, label: '4. Điện di gel', desc: 'DNA tích điện âm (−) chạy từ giếng cực âm (−) sang cực dương (+); băng ngắn di chuyển xa hơn băng dài (đối chiếu thang DNA).' }
  ];
  const B5_CRISPR_STAGES = [
    { id: 0, start: 0, end: 180, label: '1. sgRNA dẫn đường', desc: 'Phức hệ gồm enzyme Cas9 gắn với 1 phân tử RNA dẫn đường (sgRNA ~20 nt) di chuyển tới tìm vùng DNA mục tiêu.' },
    { id: 1, start: 180, end: 360, label: '2. Nhận diện PAM', desc: 'Cas9 quét dọc phân tử DNA và chỉ dừng bám khi nhận ra trình tự PAM (5′-NGG-3′) nằm liền kề trình tự đích.' },
    { id: 2, start: 360, end: 550, label: '3. Khớp trình tự', desc: 'Mở xoắn cục bộ (R-loop); đoạn dẫn đường sgRNA bắt cặp bổ sung từng nucleotide với mạch DNA đích.' },
    { id: 3, start: 550, end: 740, label: '4. Cắt kép (DSB)', desc: 'Hai miền xúc tác HNH và RuvC của Cas9 cắt đứt đồng thời cả hai mạch DNA tại vị trí cách PAM ~3 bp.' },
    { id: 4, start: 740, end: 1000, label: '5. Sửa chữa', desc: 'Tế bào sửa vết cắt theo NHEJ (không cần khuôn → chèn/mất vài bp gây tắt gene) hoặc HDR (có khuôn mẫu → sửa chính xác).' }
  ];

  function getB5Stages(mode) {
    if (mode === 'pcr') return B5_PCR_STAGES;
    if (mode === 'crispr') return B5_CRISPR_STAGES;
    return B5_RECOM_STAGES;
  }

  function renderBiotechMarkup(p, isZoom) {
    return `
      <div class="pb-sim-card pb-sim-b05 ${isZoom ? 'is-zoom' : ''}" id="${p}-wrap">
        <div class="pb-sim-head">
          <span class="pb-sim-title-pill">🧪 Công nghệ di truyền</span>
          <div class="pb-sim-head-actions">
            <button type="button" class="pb-seg-btn active" data-b5-mode="recom">DNA tái tổ hợp</button>
            <button type="button" class="pb-seg-btn" data-b5-mode="pcr">PCR &amp; Điện di</button>
            <button type="button" class="pb-seg-btn" data-b5-mode="crispr">CRISPR–Cas9</button>
            ${isZoom ? '' : `<button type="button" class="pb-diagram-zoom-btn pb-nowrap-btn" data-pb-sim-zoom="b05">🔍 Phóng to</button>`}
          </div>
        </div>
        <div class="pb-sim-subrow" id="${p}-subrow">
          <div class="pb-seg-row" id="${p}-mode-opts" role="group" aria-label="Tùy chọn mô phỏng công nghệ di truyền" style="flex-wrap:wrap"></div>
          <span class="pb-sim-mini-note" id="${p}-b5-note">EcoRI • Đầu dính AATT</span>
        </div>
        <div class="pb-sim-stage">
          <canvas id="${p}-canvas" width="760" height="${isZoom ? 348 : 300}"></canvas>
          <div class="pb-sim-ov left">
            <button type="button" class="pb-sim-btn primary" data-act="toggle">▶ Chạy</button>
            <button type="button" class="pb-sim-btn" data-act="reset" title="Về đầu">↺</button>
          </div>
          <div class="pb-sim-ov right">
            <button type="button" class="pb-sim-btn active-toggle" data-act="labels">🏷 Nhãn</button>
          </div>
        </div>
        <div class="pb-timeline-row">
          <input type="range" id="${p}-scrub" min="0" max="1000" value="480" aria-label="Thanh thời gian công nghệ di truyền" />
          <span class="pb-tl-pct" id="${p}-pct">48%</span>
        </div>
        ${renderPlaybackBarHtml(p)}
        <div class="pb-step-bar" id="${p}-step-bar"></div>
        <div class="pb-step-caption" id="${p}-cap"></div>
        ${isZoom ? `<div class="pb-b05-lab" id="${p}-lab"></div>` : ''}
      </div>
    `;
  }

  function mountBiotech(cid, isZoom = false) {
    const wrap = document.getElementById(`${cid}-wrap`);
    if (!wrap) return;
    const canvas = document.getElementById(`${cid}-canvas`);
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const scrub = document.getElementById(`${cid}-scrub`);
    const pctEl = document.getElementById(`${cid}-pct`);
    const capEl = document.getElementById(`${cid}-cap`);
    const noteEl = document.getElementById(`${cid}-b5-note`);
    const optsEl = document.getElementById(`${cid}-mode-opts`);
    const stepBar = document.getElementById(`${cid}-step-bar`);
    const labEl = document.getElementById(`${cid}-lab`);
    const btnToggle = wrap.querySelector('[data-act="toggle"]');
    const btnReset = wrap.querySelector('[data-act="reset"]');
    const btnLabels = wrap.querySelector('[data-act="labels"]');

    if (!savedStates.b05) {
      savedStates.b05 = {
        mode: 'recom', // 'recom' | 'pcr' | 'crispr'
        t: 480,
        running: false,
        showLabels: true,
        speed: 1,
        pauseOnStage: false,
        sameEnz: true, // recom: true=EcoRI+EcoRI, false=EcoRI+HindIII
        pcrCycles: 10, // 1..30
        pcrN0: 1,
        pcrSample: 'wt', // 'wt' | 'del' | 'het' | 'neg'
        repair: 'nhej' // 'nhej' | 'hdr'
      };
    }
    const st = savedStates.b05;
    let lastTs = 0;
    const loopRef = { raf: null };
    activeLoops.set(cid, loopRef);

    function fmtNum(n) {
      if (n >= 1e9) return (n / 1e9).toFixed(2).replace('.', ',') + ' tỉ';
      if (n >= 1e6) return (n / 1e6).toFixed(2).replace('.', ',') + ' triệu';
      return n.toLocaleString('vi-VN');
    }

    function renderModeOptions() {
      if (!optsEl) return;
      if (st.mode === 'recom') {
        optsEl.innerHTML = `
          <button type="button" class="pb-org-btn ${st.sameEnz ? 'active' : ''}" data-b5-enz="same">Cùng enzyme (EcoRI)</button>
          <button type="button" class="pb-org-btn ${!st.sameEnz ? 'active' : ''}" data-b5-enz="diff">Khác enzyme (HindIII)</button>
        `;
        optsEl.querySelectorAll('[data-b5-enz]').forEach(b => {
          b.onclick = () => { st.sameEnz = b.dataset.b5Enz === 'same'; syncUI(); draw(); };
        });
      } else if (st.mode === 'pcr') {
        const presets = [1, 5, 10, 20, 30];
        optsEl.innerHTML = presets.map(n =>
          `<button type="button" class="pb-org-btn ${st.pcrCycles === n ? 'active' : ''}" data-b5-cyc="${n}">n=${n}</button>`
        ).join('');
        optsEl.querySelectorAll('[data-b5-cyc]').forEach(b => {
          b.onclick = () => { st.pcrCycles = Number(b.dataset.b5Cyc) || 10; syncUI(); draw(); };
        });
      } else {
        optsEl.innerHTML = `
          <button type="button" class="pb-org-btn ${st.repair === 'nhej' ? 'active' : ''}" data-b5-rep="nhej">NHEJ (Tắt gene)</button>
          <button type="button" class="pb-org-btn ${st.repair === 'hdr' ? 'active' : ''}" data-b5-rep="hdr">HDR (Sửa chính xác)</button>
        `;
        optsEl.querySelectorAll('[data-b5-rep]').forEach(b => {
          b.onclick = () => { st.repair = b.dataset.b5Rep; syncUI(); draw(); };
        });
      }
    }

    function renderStepBar() {
      if (!stepBar) return;
      const stages = getB5Stages(st.mode);
      stepBar.innerHTML = stages.map(s =>
        `<button type="button" class="pb-step-chip" data-b5-st="${Math.round((s.start + s.end) / 2)}">${s.label}</button>`
      ).join('');
      stepBar.querySelectorAll('[data-b5-st]').forEach(b => {
        b.onclick = () => {
          st.t = Number(b.dataset.b5St) || 0;
          st.running = false;
          syncUI(); draw();
        };
      });
    }

    function renderLab() {
      if (!isZoom || !labEl) return;
      if (st.mode === 'recom') {
        labEl.innerHTML = `
          <div class="pb-lab-row">
            <span class="pb-lab-lbl">Đối chiếu trình tự cắt Restrictase (đầu dính 5′→3′)</span>
            <span class="pb-b03-state-pill ${st.sameEnz ? 'lv-high' : 'lv-off'}">${st.sameEnz ? '✓ Tương thích — Nối thành công' : '✕ Không khớp — Không nối được'}</span>
          </div>
          <div class="pb-b05-grid">
            <div class="pb-b05-box">
              <strong>Plasmid (cắt bằng EcoRI)</strong>
              <code class="pb-b05-seq">5′-G  │  AATTC-3′</code>
              <code class="pb-b05-seq">3′-CTTAA  │  G-5′</code>
            </div>
            <div class="pb-b05-box ${st.sameEnz ? 'ok' : 'bad'}">
              <strong>Gene đích Insulin (${st.sameEnz ? 'cắt bằng EcoRI' : 'cắt bằng HindIII'})</strong>
              <code class="pb-b05-seq">${st.sameEnz ? '5′-G  │  AATTC-3′' : '5′-A  │  AGCTT-3′'}</code>
              <code class="pb-b05-seq">${st.sameEnz ? '3′-CTTAA  │  G-5′' : '3′-TTCGA  │  A-5′'}</code>
            </div>
          </div>
        `;
      } else if (st.mode === 'pcr') {
        const copies = st.pcrN0 * Math.pow(2, st.pcrCycles);
        const samples = [
          { id: 'wt', label: 'Chuẩn (500 bp)' },
          { id: 'del', label: 'Mất đoạn (300 bp)' },
          { id: 'het', label: 'Dị hợp (500+300)' },
          { id: 'neg', label: 'Âm tính (trống)' }
        ];
        labEl.innerHTML = `
          <div class="pb-lab-row">
            <span class="pb-lab-lbl">Máy tính khuếch đại PCR: <code>N = N₀ × 2ⁿ</code></span>
            <span class="pb-b03-state-pill ${copies >= 1000 ? 'lv-high' : 'lv-low'}">${fmtNum(copies)} bản sao</span>
          </div>
          <div class="pb-b05-calc-row">
            <label class="pb-b05-lbl">N₀:
              <select id="${cid}-n0" class="pb-b05-sel">
                ${[1, 2, 3, 5, 10].map(v => `<option value="${v}" ${st.pcrN0 === v ? 'selected' : ''}>${v} phân tử</option>`).join('')}
              </select>
            </label>
            <label class="pb-b05-lbl" style="flex:1;min-width:150px">Chu kì n = <strong>${st.pcrCycles}</strong>:
              <input type="range" id="${cid}-ncyc" min="1" max="30" value="${st.pcrCycles}" style="width:100%" />
            </label>
          </div>
          <div class="pb-lab-row">
            <span class="pb-lab-lbl">Chọn mẫu nạp giếng điện di:</span>
            <div class="pb-seg-row" style="flex-wrap:wrap">
              ${samples.map(s => `<button type="button" class="pb-org-btn ${st.pcrSample === s.id ? 'active' : ''}" data-b5-smp="${s.id}">${s.label}</button>`).join('')}
            </div>
          </div>
        `;
        const sel = document.getElementById(`${cid}-n0`);
        if (sel) sel.onchange = () => { st.pcrN0 = Number(sel.value) || 1; syncUI(); draw(); };
        const rng = document.getElementById(`${cid}-ncyc`);
        if (rng) rng.oninput = () => { st.pcrCycles = Number(rng.value) || 1; syncUI(); draw(); };
        labEl.querySelectorAll('[data-b5-smp]').forEach(b => {
          b.onclick = () => { st.pcrSample = b.dataset.b5Smp; st.t = 870; st.running = false; syncUI(); draw(); };
        });
      } else {
        const isHdr = st.repair === 'hdr';
        labEl.innerHTML = `
          <div class="pb-lab-row">
            <span class="pb-lab-lbl">Đối chiếu kết quả sau vết cắt kép (DSB, cách PAM ~3 bp)</span>
            <span class="pb-b03-state-pill ${isHdr ? 'lv-high' : 'lv-off'}">${isHdr ? '✓ HDR: Sửa chuẩn HBB' : '⚠ NHEJ: Tắt / Hỏng gene'}</span>
          </div>
          <div class="pb-truth-wrap">
            <table class="pb-truth-tbl">
              <thead><tr><th>Trình tự (mạch mã hoá)</th><th>Mã hoá (aa)</th><th>Kết quả tế bào</th></tr></thead>
              <tbody>
                <tr><td><code>5′-CCT-<strong>GTG</strong>-GAG-CGG(PAM)-3′</code></td><td>Pro–<strong>Val</strong>–Glu</td><td>Gốc đột biến HbS</td></tr>
                <tr class="${!isHdr ? 'active' : ''}"><td><code>5′-CCT-<strong>G--G</strong>AG-CGG-3′</code> (mất 2 bp)</td><td>Lệch khung đọc</td><td class="pb-lv-off">NHEJ → Tắt gene</td></tr>
                <tr class="${isHdr ? 'active' : ''}"><td><code>5′-CCT-<strong>GAG</strong>-GAG-CGG-3′</code> (khuôn HDR)</td><td>Pro–<strong>Glu</strong>–Glu</td><td class="pb-lv-hi">HDR → Phục hồi HbA</td></tr>
              </tbody>
            </table>
          </div>
        `;
      }
    }

    function drawRecom() {
      const t = st.t;
      const yShift = isZoom ? 18 : 0;
      const ok = st.sameEnz;
      const stIdx = t < 180 ? 0 : t < 390 ? 1 : t < 600 ? 2 : t < 800 ? 3 : 4;

      // Sub-title omitted inside canvas to prevent collision with overlay buttons on narrow/mobile screens.
      // Only show a compact warning badge BELOW the buttons when enzymes mismatch.
      if (!ok) {
        tag(ctx, '⚠ EcoRI ≠ HindIII — Đầu dính KHÔNG khớp', W / 2, 74, '#b91c1c', '#fee2e2');
      }

      // Phase animation progresses (all settle BEFORE stage midpoints!)
      const pCut = smooth(t, 185, 275);
      const pJoin = smooth(t, 395, 485);
      const pTrans = smooth(t, 605, 690);
      const pPlate = smooth(t, 805, 885);

      if (stIdx <= 2) {
        // Left: Human DNA fragment containing Insulin gene
        const gX = 115 + pJoin * 165;
        const gY = 148 + yShift - (pJoin * (ok ? 0 : 12));
        const showGap = pCut > 0.05;

        // Flanking host DNA before cut
        if (pJoin < 0.1) {
          ctx.strokeStyle = '#64748b';
          ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(42, gY); ctx.lineTo(gX - 42 - pCut * 12, gY); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(gX + 42 + pCut * 12, gY); ctx.lineTo(222, gY); ctx.stroke();
        }
        // Insulin target gene segment (fades smoothly once docked into the plasmid top arc)
        const docked = ok && pJoin > 0.8;
        if (!docked) {
          const segW = 86;
          const sx = ok ? (135 + pJoin * (430 - 135)) : (135 + pJoin * 185);
          const sy = ok ? (148 + yShift + pJoin * (-18)) : (148 + yShift - pJoin * 26);

          ctx.save();
          if (ok && pJoin > 0.65) ctx.globalAlpha = Math.max(0, 1 - (pJoin - 0.65) / 0.15);
          ctx.fillStyle = '#ea580c';
          rRect(ctx, sx - segW / 2, sy - 11, segW, 22, 6);
          ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 10px "Be Vietnam Pro", Arial, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('Gene Insulin', sx, sy + 3.5);

          if (showGap) {
            ctx.font = 'bold 9.5px ui-monospace, Consolas, monospace';
            ctx.fillStyle = ok ? '#0f766e' : '#dc2626';
            ctx.textAlign = 'right';
            ctx.fillText(ok ? 'AATT-' : 'AGCT-', sx - segW / 2 - 2, sy - 1);
            ctx.textAlign = 'left';
            ctx.fillText(ok ? '-AATT' : '-TCGA', sx + segW / 2 + 2, sy - 1);
          }
          ctx.restore();
        }

        if (st.showLabels && pJoin < 0.2) {
          tag(ctx, 'DNA người (nguồn gene)', 132, gY + 34, '#475569');
          if (pCut > 0.3) {
            tag(ctx, ok ? 'EcoRI: 5′-GAATTC-3′' : 'HindIII: 5′-AAGCTT-3′', 132, gY - 29, ok ? '#b45309' : '#dc2626');
          }
        }

        // Right: Plasmid vector circle
        const px = 490, py = 165 + yShift, pr = 64;
        const gapAngle = pCut * (ok ? 0.56 : 0.62);
        const openStart = -Math.PI / 2 + gapAngle;
        const openEnd = 1.5 * Math.PI - gapAngle;

        ctx.save();
        ctx.strokeStyle = '#0f766e';
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(px, py, pr, openStart, openEnd);
        ctx.stroke();

        // ampR marker arc on bottom
        ctx.strokeStyle = '#15803d';
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.arc(px, py, pr, Math.PI * 0.25, Math.PI * 0.75);
        ctx.stroke();

        // ori marker dot on right
        ctx.fillStyle = '#0284c7';
        ctx.beginPath();
        ctx.arc(px + pr, py, 7, 0, Math.PI * 2);
        ctx.fill();

        // If EcoRI joined successfully, close top gap with orange insulin insert!
        if (ok && pJoin > 0.85) {
          ctx.strokeStyle = '#ea580c';
          ctx.lineWidth = 10;
          ctx.beginPath();
          ctx.arc(px, py, pr, -Math.PI / 2 - 0.52, -Math.PI / 2 + 0.52);
          ctx.stroke();
        }
        ctx.restore();

        // Plasmid labels
        ctx.fillStyle = '#0f766e';
        ctx.font = 'bold 10px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(ok && pJoin > 0.85 ? 'DNA tái tổ hợp' : 'Plasmid', px, py + 2);
        ctx.font = 'bold 9px "Be Vietnam Pro", Arial, sans-serif';
        ctx.fillStyle = '#15803d';
        ctx.fillText('ampᴿ', px, py + pr + 18);
        ctx.fillStyle = '#0284c7';
        ctx.textAlign = 'left';
        ctx.fillText('ori', px + pr + 12, py + 3);

        // EcoRI site label on plasmid top
        if (st.showLabels && pCut < 0.2) {
          tag(ctx, 'EcoRI (5′-GAATTC-3′)', px, py - pr - 16, '#b45309');
        }
        if (st.showLabels && pCut > 0.2 && pJoin < 0.85) {
          ctx.font = 'bold 9.5px ui-monospace, Consolas, monospace';
          ctx.fillStyle = '#0f766e';
          ctx.textAlign = 'right';
          ctx.fillText('TTAA', px - 26, py - pr - 6);
          ctx.textAlign = 'left';
          ctx.fillText('AATT', px + 26, py - pr - 6);
        }

        // Enzyme scissors badge at cut stage
        if (stIdx === 1) {
          const cutX = 135 + 170 * (0.5);
          tag(ctx, ok ? '✂ EcoRI cắt cả 2 cùng vị trí' : '✂ EcoRI ≠ HindIII (khác đầu dính)', W / 2, H - 30, ok ? '#b45309' : '#dc2626', ok ? '#fef3c7' : '#fee2e2');
        }

        // Ligation badge / mismatch warning
        if (stIdx === 2) {
          if (ok) {
            ctx.fillStyle = '#15803d';
            rRect(ctx, px - 64, py - pr - 48, 128, 22, 10);
            ctx.fill();
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 10px "Be Vietnam Pro", Arial, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('✓ DNA ligase đã nối', px, py - pr - 33.5);
            // Compact source insert indicator on left pointing toward sealed plasmid
            ctx.fillStyle = '#ffedd5';
            ctx.strokeStyle = '#ea580c';
            ctx.lineWidth = 1.8;
            rRect(ctx, 132, py - 15, 118, 30, 8);
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#c2410c';
            ctx.font = 'bold 9.5px "Be Vietnam Pro", Arial, sans-serif';
            ctx.fillText('Gene Insulin (người)', 191, py + 3.5);
            arrow(ctx, 258, py, px - pr - 20, py, '#ea580c');
          } else {
            ctx.fillStyle = '#fee2e2';
            ctx.strokeStyle = '#dc2626';
            ctx.lineWidth = 2;
            rRect(ctx, 260, 224 + yShift, 355, 28, 8);
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#991b1b';
            ctx.font = 'bold 10.5px "Be Vietnam Pro", Arial, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('✕ Đầu dính AATT không bổ sung AGCT → Ligase KHÔNG nối được!', 437.5, 242 + yShift);
          }
        }
      } else if (stIdx === 3) {
        // Stage 4: Heat-shock Transformation into E. coli
        const bx = 430, by = 165 + yShift;
        // Recombinant plasmid gliding into bacterium
        const plX = ok ? (150 + pTrans * 280) : (150 + pTrans * 120);
        const plY = by;

        // E. coli oval cell with membrane pores during heat shock
        ctx.fillStyle = 'rgba(20,184,166,0.12)';
        ctx.strokeStyle = '#0f766e';
        ctx.lineWidth = 3.5;
        ctx.setLineDash([28, 8]);
        ctx.beginPath(); ctx.ellipse(bx, by, 128, 66, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.setLineDash([]);

        // Bacterial chromosomal DNA squiggle
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(bx + 35, by - 22);
        ctx.bezierCurveTo(bx + 85, by - 40, bx + 95, by + 18, bx + 45, by + 26);
        ctx.bezierCurveTo(bx + 15, by + 32, bx + 65, by - 8, bx + 78, by + 5);
        ctx.stroke();

        // Moving plasmid
        ctx.lineWidth = 5;
        if (ok) {
          ctx.strokeStyle = '#0f766e';
          ctx.beginPath(); ctx.arc(plX, plY, 22, 0.35, Math.PI * 1.85); ctx.stroke();
          ctx.strokeStyle = '#ea580c';
          ctx.beginPath(); ctx.arc(plX, plY, 22, -0.42, 0.35); ctx.stroke();
          tag(ctx, 'DNA tái tổ hợp', plX, plY + 38, '#0f766e');
        } else {
          ctx.strokeStyle = '#dc2626';
          ctx.beginPath(); ctx.arc(plX, plY, 20, 0.7, Math.PI * 1.9); ctx.stroke();
          ctx.fillStyle = '#ea580c';
          ctx.fillRect(plX - 18, plY - 38, 36, 9);
          tag(ctx, 'Mảnh rời — không tạo plasmid!', plX, plY + 38, '#dc2626', '#fee2e2');
        }

        if (st.showLabels) {
          tag(ctx, 'Sốc nhiệt 42°C / CaCl₂ → Màng mở lỗ tạm thời', bx, by - 80, '#b45309', '#fef3c7');
          tag(ctx, 'Tế bào nhận E. coli', bx, by + 84, '#0f766e');
          tag(ctx, 'NST vi khuẩn', bx + 62, by + 44, '#64748b');
        }
      } else {
        // Stage 5: Selection on Ampicillin agar plate & Insulin harvest
        const cx = 235, cy = 165 + yShift, r = 82;
        ctx.fillStyle = '#fef9c3';
        ctx.strokeStyle = '#ca8a04';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.arc(cx, cy, r - 8, 0, Math.PI * 2); ctx.fill();

        if (ok) {
          // Thriving emerald colonies containing ampR + insulin
          const cols = [[-32, -26], [24, -30], [-14, 22], [32, 16], [0, -2]];
          cols.forEach(([dx, dy], i) => {
            const cr = (7 + (i % 2) * 2) * (0.4 + 0.6 * pPlate);
            ctx.fillStyle = '#0f766e';
            ctx.beginPath(); ctx.arc(cx + dx, cy + dy, cr, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#a7f3d0';
            ctx.beginPath(); ctx.arc(cx + dx - 2, cy + dy - 2, cr * 0.35, 0, Math.PI * 2); ctx.fill();
          });
          // Harvest arrow → Insulin bottle
          arrow(ctx, cx + r + 16, cy, 445, cy, '#0f766e');
          ctx.fillStyle = '#e0f2fe';
          ctx.strokeStyle = '#0284c7';
          ctx.lineWidth = 3;
          rRect(ctx, 465, cy - 52, 92, 104, 14);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#0f766e';
          rRect(ctx, 483, cy - 66, 56, 16, 4);
          ctx.fill();
          ctx.fillStyle = '#0369a1';
          ctx.font = 'bold 11.5px "Be Vietnam Pro", Arial, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('INSULIN', 511, cy - 4);
          ctx.font = 'bold 9.5px "Be Vietnam Pro", Arial, sans-serif';
          ctx.fillStyle = '#475569';
          ctx.fillText('Tái tổ hợp', 511, cy + 14);
          ctx.fillStyle = '#15803d';
          ctx.fillText('(Humulin)', 511, cy + 30);

          if (st.showLabels) {
            tag(ctx, 'Đĩa thạch + Ampicillin', cx, cy + r + 18, '#92400e', '#fef3c7');
            tag(ctx, 'Chỉ dòng có ampᴿ sống sót', cx, cy - r - 14, '#15803d', '#dcfce7');
            tag(ctx, 'Chiết xuất & tinh sạch', 615, cy - 6, '#0284c7');
          }
        } else {
          ctx.fillStyle = '#991b1b';
          ctx.font = 'bold 12px "Be Vietnam Pro", Arial, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('✕ KHÔNG CÓ', cx, cy - 8);
          ctx.fillText('KHUẨN LẠC', cx, cy + 12);
          ctx.font = '10px "Be Vietnam Pro", Arial, sans-serif';
          ctx.fillStyle = '#7f1d1d';
          ctx.fillText('Tế bào không nhận plasmid nguyên vẹn → chết', 495, cy + 4);
          tag(ctx, 'Đĩa thạch + Ampicillin', cx, cy + r + 18, '#dc2626', '#fee2e2');
        }
      }
    }

    function drawPcr() {
      const t = st.t;
      const yShift = isZoom ? 16 : 0;
      const stIdx = t < 230 ? 0 : t < 470 ? 1 : t < 740 ? 2 : 3;
      const copies = st.pcrN0 * Math.pow(2, st.pcrCycles);

      // No top-center canvas title to avoid overlapping overlay buttons on narrow/mobile screens.

      if (stIdx < 3) {
        // Thermal cycle mini graph (top right corner)
        const gx = 548, gy = 66 + yShift, gw = 186, gh = 68;
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.5;
        rRect(ctx, gx, gy, gw, gh, 8);
        ctx.fill(); ctx.stroke();
        ctx.font = 'bold 8.5px "Be Vietnam Pro", Arial, sans-serif';
        ctx.fillStyle = '#475569';
        ctx.textAlign = 'left';
        ctx.fillText('Biểu đồ nhiệt 1 chu kì', gx + 8, gy + 12);
        // Curve 94 → 55 → 72
        ctx.strokeStyle = '#0f766e';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(gx + 12, gy + 24); ctx.lineTo(gx + 60, gy + 24);
        ctx.lineTo(gx + 76, gy + 56); ctx.lineTo(gx + 122, gy + 56);
        ctx.lineTo(gx + 136, gy + 38); ctx.lineTo(gx + 174, gy + 38);
        ctx.stroke();
        const dotX = stIdx === 0 ? gx + 36 : stIdx === 1 ? gx + 99 : gx + 155;
        const dotY = stIdx === 0 ? gy + 24 : stIdx === 1 ? gy + 56 : gy + 38;
        ctx.fillStyle = stIdx === 0 ? '#dc2626' : stIdx === 1 ? '#d97706' : '#0284c7';
        ctx.beginPath(); ctx.arc(dotX, dotY, 5, 0, Math.PI * 2); ctx.fill();
        ctx.font = 'bold 8px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#dc2626'; ctx.fillText('94°', gx + 36, gy + 21);
        ctx.fillStyle = '#b45309'; ctx.fillText('55°', gx + 99, gy + 64);
        ctx.fillStyle = '#0284c7'; ctx.fillText('72°', gx + 155, gy + 34);

        // DNA strand animation
        const pDenat = smooth(t, 30, 120);
        const pAnneal = smooth(t, 240, 340);
        const pExt = smooth(t, 480, 620);
        const x0 = 62, x1 = 496;
        const yc = 175 + yShift;
        const gap = 14 + pDenat * 50;

        // Top template (3' → 5')
        ctx.strokeStyle = '#0f766e';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x0, yc - gap); ctx.lineTo(x1, yc - gap); ctx.stroke();
        // Bottom template (5' → 3')
        ctx.strokeStyle = '#14b8a6';
        ctx.beginPath(); ctx.moveTo(x0, yc + gap); ctx.lineTo(x1, yc + gap); ctx.stroke();

        // H-bonds fade during denaturation
        if (pDenat < 0.85) {
          ctx.strokeStyle = `rgba(100,116,139,${(1 - pDenat) * 0.7})`;
          ctx.lineWidth = 1.6;
          ctx.setLineDash([2, 2]);
          for (let bx = x0 + 24; bx <= x1 - 24; bx += 22) {
            ctx.beginPath(); ctx.moveTo(bx, yc - gap + 5); ctx.lineTo(bx, yc + gap - 5); ctx.stroke();
          }
          ctx.setLineDash([]);
        }

        // Direction markers
        ctx.font = 'bold 10px ui-monospace, Consolas, monospace';
        ctx.fillStyle = '#0f766e';
        ctx.textAlign = 'right'; ctx.fillText('3′', x0 - 8, yc - gap + 4);
        ctx.textAlign = 'left'; ctx.fillText('5′', x1 + 8, yc - gap + 4);
        ctx.fillStyle = '#0d9488';
        ctx.textAlign = 'right'; ctx.fillText('5′', x0 - 8, yc + gap + 4);
        ctx.textAlign = 'left'; ctx.fillText('3′', x1 + 8, yc + gap + 4);

        // Primers anneal (55°C)
        if (pAnneal > 0.05) {
          const pw = 66;
          const off = (1 - pAnneal) * 28;
          // Top primer (5'→3', starts near left)
          ctx.fillStyle = '#f59e0b';
          rRect(ctx, x0 + 20, yc - gap + 8 + off, pw, 10, 4);
          ctx.fill();
          // Bottom primer (3'←5', starts near right)
          rRect(ctx, x1 - 20 - pw, yc + gap - 18 - off, pw, 10, 4);
          ctx.fill();
          if (st.showLabels && pAnneal > 0.85) {
            tag(ctx, 'Mồi xuôi (5′→3′)', x0 + 53, yc - gap + 34, '#b45309', '#fef3c7');
            tag(ctx, 'Mồi ngược (3′←5′)', x1 - 53, yc + gap - 26, '#b45309', '#fef3c7');
          }
        }

        // Taq polymerase extension (72°C)
        if (pExt > 0.05) {
          const extLen = pExt * (x1 - x0 - 106);
          // New top strand (left → right)
          ctx.strokeStyle = '#0284c7';
          ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(x0 + 86, yc - gap + 13); ctx.lineTo(x0 + 86 + extLen, yc - gap + 13); ctx.stroke();
          // New bottom strand (right → left)
          ctx.beginPath(); ctx.moveTo(x1 - 86, yc + gap - 13); ctx.lineTo(x1 - 86 - extLen, yc + gap - 13); ctx.stroke();

          // Taq polymerase ovals
          ctx.fillStyle = '#0369a1';
          ctx.beginPath(); ctx.ellipse(x0 + 86 + extLen, yc - gap + 13, 14, 10, 0, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(x1 - 86 - extLen, yc + gap - 13, 14, 10, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 7.5px "Be Vietnam Pro", Arial, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('Taq', x0 + 86 + extLen, yc - gap + 15.5);
          ctx.fillText('Taq', x1 - 86 - extLen, yc + gap - 10.5);
        }

        // Bottom live counter badge
        const multBoxX = 548, multBoxY = 152 + yShift;
        ctx.fillStyle = '#ecfdf5';
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 2;
        rRect(ctx, multBoxX, multBoxY, 186, 62, 10);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#065f46';
        ctx.font = 'bold 10px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`N = ${st.pcrN0} × 2^${st.pcrCycles}`, multBoxX + 93, multBoxY + 22);
        ctx.font = 'bold 15px "Be Vietnam Pro", Arial, sans-serif';
        ctx.fillStyle = '#047857';
        ctx.fillText(fmtNum(copies), multBoxX + 93, multBoxY + 46);

        if (st.showLabels) {
          tag(
            ctx,
            stIdx === 0 ? '🔥 94°C: Đứt liên kết H, tách 2 mạch'
              : stIdx === 1 ? '🧲 55°C: 2 mồi bắt cặp đầu 3′'
              : '⚡ 72°C: Taq pol tổng hợp mạch mới 5′→3′',
            280, H - 24, stIdx === 0 ? '#dc2626' : stIdx === 1 ? '#b45309' : '#0369a1'
          );
        }
      } else {
        // Stage 4: Agarose Gel Electrophoresis (horizontal (−) → (+))
        const pRun = smooth(t, 745, 865);
        const gx = 108, gy = 86 + yShift, gw = 544, gh = 162;

        // Cathode (-) and Anode (+) terminals
        ctx.fillStyle = '#1e293b';
        rRect(ctx, gx - 42, gy + 12, 32, gh - 24, 6);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 16px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('−', gx - 26, gy + gh / 2 + 5);
        ctx.fillStyle = '#dc2626';
        rRect(ctx, gx + gw + 10, gy + 12, 32, gh - 24, 6);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.fillText('+', gx + gw + 26, gy + gh / 2 + 5);

        // Gel slab
        ctx.fillStyle = '#0f172a';
        rRect(ctx, gx, gy, gw, gh, 10);
        ctx.fill();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2;
        ctx.stroke();

        // 3 lanes: Ladder, PCR Sample, Negative Control
        const lanes = [
          { label: 'Thang DNA\n(Ladder)', y: gy + 38, bands: [{ bp: 1000, pos: 0.22 }, { bp: 500, pos: 0.48 }, { bp: 300, pos: 0.68 }, { bp: 100, pos: 0.88 }], col: '#94a3b8' },
          {
            label: st.pcrSample === 'wt' ? 'Mẫu chuẩn' : st.pcrSample === 'del' ? 'Mất đoạn' : st.pcrSample === 'het' ? 'Dị hợp' : 'Âm tính',
            y: gy + 86,
            bands: st.pcrSample === 'wt' ? [{ bp: 500, pos: 0.48 }]
              : st.pcrSample === 'del' ? [{ bp: 300, pos: 0.68 }]
              : st.pcrSample === 'het' ? [{ bp: 500, pos: 0.48 }, { bp: 300, pos: 0.68 }]
              : [],
            col: '#2dd4bf'
          },
          { label: 'Chứng (−)', y: gy + 132, bands: [], col: '#2dd4bf' }
        ];

        const wellX = gx + 38;
        const maxDist = gw - 74;
        lanes.forEach(ln => {
          // Lane guideline
          ctx.strokeStyle = 'rgba(148,163,184,0.16)';
          ctx.lineWidth = 24;
          ctx.beginPath(); ctx.moveTo(wellX, ln.y); ctx.lineTo(gx + gw - 18, ln.y); ctx.stroke();
          // Well slot
          ctx.fillStyle = '#334155';
          ctx.fillRect(wellX - 5, ln.y - 12, 10, 24);
          // Lane name at left
          ctx.fillStyle = '#334155';
          ctx.font = 'bold 9px "Be Vietnam Pro", Arial, sans-serif';
          ctx.textAlign = 'right';
          ctx.fillText(ln.label.split('\n')[0], gx - 48, ln.y + 3);
          // Bands migrating towards (+) anode
          ln.bands.forEach(b => {
            const bx = wellX + 8 + b.pos * maxDist * pRun;
            ctx.fillStyle = ln.col;
            ctx.shadowColor = ln.col;
            ctx.shadowBlur = 7;
            rRect(ctx, bx - 4, ln.y - 11, 8, 22, 3);
            ctx.fill();
            ctx.shadowBlur = 0;
            if (pRun > 0.7) {
              ctx.fillStyle = '#e2e8f0';
              ctx.font = 'bold 8.5px ui-monospace, Consolas, monospace';
              ctx.textAlign = 'center';
              ctx.fillText(`${b.bp}`, bx, ln.y - 15);
            }
          });
        });

        // Direction arrow underneath
        arrow(ctx, gx + 100, gy + gh + 18, gx + gw - 100, gy + gh + 18, '#0f766e');
        tag(ctx, 'Mảnh dài chạy chậm  ←———  Mảnh ngắn chạy nhanh (gần cực +)', W / 2, gy + gh + 34, '#0f766e');
      }
    }

    function drawCrispr() {
      const t = st.t;
      const yShift = isZoom ? 16 : 0;
      const stIdx = t < 180 ? 0 : t < 360 ? 1 : t < 550 ? 2 : t < 740 ? 3 : 4;
      const isHdr = st.repair === 'hdr';

      // No top-center canvas title to avoid overlapping overlay buttons on narrow/mobile screens.

      const pFind = smooth(t, 185, 265);
      const pOpen = smooth(t, 365, 450);
      const pCut = smooth(t, 555, 635);
      const pRep = smooth(t, 745, 860);

      const x0 = 60, x1 = 700, yc = 175 + yShift;
      const cutX = 415; // 3 bp upstream of PAM
      const pamX = 472;
      const bubbleOpen = pOpen * (1 - pRep * 0.85);
      const strandGap = 15 + bubbleOpen * 32;

      // Top strand (non-target, 5'→3')
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#0f766e';
      if (pCut < 0.3 || pRep > 0.75) {
        ctx.beginPath(); ctx.moveTo(x0, yc - 15);
        ctx.bezierCurveTo(250, yc - 15, 275, yc - strandGap, 325, yc - strandGap);
        ctx.lineTo(495, yc - strandGap);
        ctx.bezierCurveTo(535, yc - strandGap, 550, yc - 15, x1, yc - 15);
        ctx.stroke();
      } else {
        // Broken top strand at cutX
        const pull = (pCut - 0.3) * 14 * (1 - pRep);
        ctx.beginPath(); ctx.moveTo(x0, yc - 15);
        ctx.lineTo(295, yc - strandGap); ctx.lineTo(cutX - 4 - pull, yc - strandGap); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cutX + 4 + pull, yc - strandGap); ctx.lineTo(495, yc - strandGap); ctx.lineTo(x1, yc - 15); ctx.stroke();
      }

      // Bottom strand (target, 3'→5')
      ctx.strokeStyle = '#14b8a6';
      if (pCut < 0.3 || pRep > 0.75) {
        ctx.beginPath(); ctx.moveTo(x0, yc + 15);
        ctx.bezierCurveTo(250, yc + 15, 275, yc + strandGap, 325, yc + strandGap);
        ctx.lineTo(495, yc + strandGap);
        ctx.bezierCurveTo(535, yc + strandGap, 550, yc + 15, x1, yc + 15);
        ctx.stroke();
      } else {
        const pull = (pCut - 0.3) * 14 * (1 - pRep);
        ctx.beginPath(); ctx.moveTo(x0, yc + 15);
        ctx.lineTo(295, yc + strandGap); ctx.lineTo(cutX - 4 - pull, yc + strandGap); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cutX + 4 + pull, yc + strandGap); ctx.lineTo(495, yc + strandGap); ctx.lineTo(x1, yc + 15); ctx.stroke();
      }

      // Direction labels
      ctx.font = 'bold 10px ui-monospace, Consolas, monospace';
      ctx.fillStyle = '#0f766e';
      ctx.textAlign = 'right'; ctx.fillText('5′', x0 - 8, yc - 11);
      ctx.textAlign = 'left'; ctx.fillText('3′', x1 + 8, yc - 11);
      ctx.fillStyle = '#0d9488';
      ctx.textAlign = 'right'; ctx.fillText('3′', x0 - 8, yc + 19);
      ctx.textAlign = 'left'; ctx.fillText('5′', x1 + 8, yc + 19);

      // PAM motif highlight (5'-NGG-3')
      ctx.fillStyle = stIdx >= 1 ? '#dc2626' : '#f59e0b';
      rRect(ctx, pamX - 24, yc - strandGap - 11, 48, 22, 5);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 9.5px ui-monospace, Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('NGG', pamX, yc - strandGap + 3.5);
      if (st.showLabels) {
        tag(ctx, 'PAM (5′-NGG-3′)', pamX + 44, yc - strandGap - 20, '#b91c1c', '#fee2e2');
      }

      // Cas9 protein + sgRNA complex (fades away once repair completes)
      const casAlpha = 1 - pRep * 0.85;
      if (casAlpha > 0.08) {
        const cx = 195 + pFind * (405 - 195);
        const cy = yc - 56 + pFind * 56;
        ctx.save();
        ctx.globalAlpha = casAlpha * 0.24;
        ctx.fillStyle = '#0f766e';
        ctx.beginPath(); ctx.ellipse(cx, cy, 120, 74, 0, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = casAlpha;
        ctx.strokeStyle = '#0f766e';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([6, 4]);
        ctx.stroke();
        ctx.setLineDash([]);

        // sgRNA pairing bar inside R-loop
        if (pOpen > 0.1 || stIdx === 0) {
          const rx0 = cx - 86, rx1 = cx + 44;
          const ry = pOpen > 0.1 ? (yc + strandGap - 16) : (cy + 14);
          ctx.strokeStyle = '#d97706';
          ctx.lineWidth = 5.5;
          ctx.beginPath(); ctx.moveTo(rx0, ry); ctx.lineTo(rx1, ry); ctx.stroke();
          if (pOpen > 0.5) {
            ctx.strokeStyle = 'rgba(217,119,6,0.75)';
            ctx.lineWidth = 1.5;
            ctx.setLineDash([2, 2]);
            for (let bx = rx0 + 10; bx <= rx1 - 10; bx += 16) {
              ctx.beginPath(); ctx.moveTo(bx, ry + 4); ctx.lineTo(bx, yc + strandGap - 4); ctx.stroke();
            }
            ctx.setLineDash([]);
          }
          if (st.showLabels) tag(ctx, 'sgRNA (20 nt dẫn đường)', (rx0 + rx1) / 2, ry - 14, '#b45309', '#fef3c7');
        }
        if (st.showLabels) tag(ctx, 'Enzyme Cas9', cx - 114, cy - 64, '#0f766e');
        ctx.restore();
      }

      // Cut lightning & HNH / RuvC scissor indicators
      if (stIdx === 3 && pCut > 0.2) {
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([3, 3]);
        ctx.beginPath(); ctx.moveTo(cutX, yc - strandGap - 28); ctx.lineTo(cutX, yc + strandGap + 28); ctx.stroke();
        ctx.setLineDash([]);
        tag(ctx, '✂ HNH (mạch đích)', cutX, yc + strandGap + 40, '#dc2626', '#fee2e2');
        tag(ctx, '✂ RuvC (−3 bp từ PAM)', cutX - 28, yc - strandGap - 46, '#dc2626', '#fee2e2');
      }

      // Stage 5: Repair outcome (NHEJ vs HDR)
      if (stIdx === 4) {
        if (isHdr) {
          // Template donor DNA slides in below
          const ty = yc + 66 - pRep * 18;
          ctx.fillStyle = '#15803d';
          rRect(ctx, cutX - 60, ty - 9, 120, 18, 6);
          ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 9.5px "Be Vietnam Pro", Arial, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('Khuôn DNA lành (HDR)', cutX, ty + 3.5);
          if (pRep > 0.65) {
            ctx.fillStyle = '#dcfce7';
            ctx.strokeStyle = '#15803d';
            ctx.lineWidth = 2;
            rRect(ctx, cutX - 48, yc - 22, 96, 44, 8);
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#166534';
            ctx.font = 'bold 10.5px "Be Vietnam Pro", Arial, sans-serif';
            ctx.fillText('✓ GAG (Glu)', cutX, yc + 4);
            tag(ctx, 'Đã sửa chính xác về allele bình thường (HbA)', W / 2, H - 22, '#166534', '#dcfce7');
          }
        } else {
          if (pRep > 0.5) {
            ctx.fillStyle = '#fee2e2';
            ctx.strokeStyle = '#dc2626';
            ctx.lineWidth = 2;
            rRect(ctx, cutX - 58, yc - 22, 116, 44, 8);
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#991b1b';
            ctx.font = 'bold 10px "Be Vietnam Pro", Arial, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('−2 bp (lệch khung)', cutX, yc + 4);
            tag(ctx, 'NHEJ không khuôn → Dễ gây đột biến mất/chèn bp (Tắt gene)', W / 2, H - 22, '#991b1b', '#fee2e2');
          }
        }
      }
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#f2f8f7';
      ctx.fillRect(0, 0, W, H);
      if (st.mode === 'pcr') drawPcr();
      else if (st.mode === 'crispr') drawCrispr();
      else drawRecom();
    }

    function syncUI() {
      const stages = getB5Stages(st.mode);
      if (scrub) scrub.value = String(Math.round(st.t));
      if (pctEl) pctEl.textContent = `${Math.round(st.t / 10)}%`;
      if (btnToggle) btnToggle.textContent = st.running ? '⏸ Dừng' : '▶ Chạy';
      if (btnLabels) btnLabels.classList.toggle('active-toggle', !!st.showLabels);
      wrap.querySelectorAll('[data-b5-mode]').forEach(b => b.classList.toggle('active', b.dataset.b5Mode === st.mode));
      renderModeOptions();
      if (noteEl) {
        if (st.mode === 'recom') noteEl.textContent = st.sameEnz ? 'EcoRI • Đầu dính AATT' : 'EcoRI ≠ HindIII';
        else if (st.mode === 'pcr') noteEl.textContent = `2^${st.pcrCycles} = ${fmtNum(st.pcrN0 * Math.pow(2, st.pcrCycles))}`;
        else noteEl.textContent = st.repair === 'hdr' ? 'HDR • Có khuôn' : 'NHEJ • Tắt gene';
      }
      const curIdx = Math.max(0, stages.findIndex(s => st.t >= s.start && st.t < s.end));
      const curStage = stages[curIdx === -1 ? stages.length - 1 : curIdx] || stages[0];
      if (capEl) capEl.innerHTML = `<strong>${curStage.label}:</strong> ${curStage.desc}`;
      wrap.querySelectorAll('[data-b5-st]').forEach((b, i) => b.classList.toggle('active', i === (curIdx === -1 ? stages.length - 1 : curIdx)));
      syncPlaybackBar(wrap, st);
      renderLab();
    }

    function tick(ts) {
      if (!document.getElementById(`${cid}-canvas`)) { stop(cid); return; }
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (st.running) {
        const prevT = st.t;
        const stages = getB5Stages(st.mode);
        const prevIdx = stages.findIndex(s => prevT >= s.start && prevT < s.end);
        st.t += dt * BASE_SPEED * (st.speed || 1);
        if (st.pauseOnStage && prevIdx >= 0 && prevIdx < stages.length - 1 && st.t >= stages[prevIdx].end) {
          st.t = stages[prevIdx].end;
          st.running = false;
        }
        if (st.t >= 1000) { st.t = 1000; st.running = false; }
        syncUI(); draw();
      }
      loopRef.raf = requestAnimationFrame(tick);
    }

    wrap.querySelectorAll('[data-b5-mode]').forEach(b => {
      b.onclick = () => {
        if (st.mode === b.dataset.b5Mode) return;
        st.mode = b.dataset.b5Mode;
        st.t = st.mode === 'pcr' ? 560 : 480;
        st.running = false;
        renderStepBar();
        syncUI(); draw();
      };
    });
    if (btnToggle) btnToggle.onclick = () => {
      if (st.t >= 995) st.t = 0;
      st.running = !st.running;
      lastTs = 0;
      syncUI();
    };
    if (btnReset) btnReset.onclick = () => { st.t = 0; st.running = false; syncUI(); draw(); };
    if (btnLabels) btnLabels.onclick = () => { st.showLabels = !st.showLabels; syncUI(); draw(); };
    if (scrub) scrub.oninput = () => { st.t = Number(scrub.value) || 0; st.running = false; syncUI(); draw(); };
    bindPlaybackBar(wrap, st, () => getB5Stages(st.mode), () => { syncUI(); draw(); });

    renderStepBar();
    syncUI(); draw();
    loopRef.raf = requestAnimationFrame(tick);
  }

  // ===== BÀI 7: CẤU TRÚC SIÊU HIỂN VI NST (KÉO DÃN LIÊN TỤC 1 SỢI DUY NHẤT) =====
  const B7_STAGES = [
    { id: 0, start: 0, end: 190, label: 'Toàn cảnh (kéo dãn)', desc: 'Một sợi DNA duy nhất (~2 m) cuộn qua 5 mức siêu hiển vi để xếp gọn trong nhân tế bào (~5 µm) mà không bị rối.' },
    { id: 1, start: 190, end: 360, label: 'DNA (2 nm)', desc: 'Chuỗi xoắn kép gồm 2 mạch polynucleotide ngược chiều (3′→5′ và 5′→3′), liên kết bổ sung A–T, G–C.' },
    { id: 2, start: 360, end: 570, label: 'Nucleosome (10 nm)', desc: 'Đoạn DNA (~147 cặp nu) quấn 1¾ vòng quanh khối cầu 8 phân tử histone (H2A, H2B, H3, H4 × 2) có kẹp H1 ổn định.' },
    { id: 3, start: 570, end: 760, label: 'Solenoid (30 nm)', desc: 'Chuỗi nucleosome cuộn xoắn chặt theo vòng xoắn ống (solenoid) đường kính ~30 nm nhờ tương tác của histone H1.' },
    { id: 4, start: 760, end: 900, label: 'Vùng cuộn (300 nm)', desc: 'Sợi nhiễm sắc xếp thành nhiều vòng (loops) neo vào khung protein phi histone tạo vùng xếp cuộn ~300 nm.' },
    { id: 5, start: 900, end: 1000, label: 'Chromatid (700 nm)', desc: 'Ở kì giữa phân bào, NST đóng xoắn cực đại: mỗi chromatid ~700 nm (cặp kép ~1400 nm), có tâm động và đầu mút telomere.' }
  ];

  function renderChromMarkup(p, isZoom) {
    return `
      <div class="pb-sim-card pb-sim-b07 ${isZoom ? 'is-zoom' : ''}" id="${p}-wrap">
        <div class="pb-sim-head">
          <span class="pb-sim-title-pill">🧬 Đóng xoắn NST</span>
          <div class="pb-sim-head-actions">
            ${isZoom ? '' : `<button type="button" class="pb-diagram-zoom-btn pb-nowrap-btn" data-pb-sim-zoom="b07">🔍 Phóng to</button>`}
          </div>
        </div>
        <div class="pb-sim-subrow">
          <span class="pb-sim-mini-note" id="${p}-b7-scale">Toàn cảnh kéo dãn</span>
          <span class="pb-sim-mini-note">2 m DNA → nhân ~5 µm</span>
        </div>
        <div class="pb-sim-stage">
          <canvas id="${p}-canvas" width="760" height="${isZoom ? 330 : 280}"></canvas>
          <div class="pb-sim-ov left">
            <button type="button" class="pb-sim-btn primary" data-act="toggle">▶ Chạy</button>
            <button type="button" class="pb-sim-btn" data-act="reset" title="Về đầu">↺</button>
          </div>
          <div class="pb-sim-ov right">
            <button type="button" class="pb-sim-btn active-toggle" data-act="labels">🏷 Nhãn</button>
          </div>
        </div>
        <div class="pb-timeline-row">
          <input type="range" id="${p}-scrub" min="0" max="1000" value="95" aria-label="Thanh thời gian đóng xoắn NST" />
          <span class="pb-tl-pct" id="${p}-pct">10%</span>
        </div>
        ${renderPlaybackBarHtml(p)}
        <div class="pb-step-bar">
          ${B7_STAGES.map(s => `<button type="button" class="pb-step-chip" data-b7-st="${Math.round((s.start + s.end) / 2)}">${s.label}</button>`).join('')}
        </div>
        <div class="pb-step-caption" id="${p}-cap"></div>
      </div>
    `;
  }

  function drawShadedSphere(ctx, x, y, r, cLight, cMid, cDark) {
    const g = ctx.createRadialGradient(x - r * 0.32, y - r * 0.35, r * 0.12, x, y, r);
    g.addColorStop(0, cLight);
    g.addColorStop(0.55, cMid);
    g.addColorStop(1, cDark);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }

  function mountChrom(cid, isZoom = false) {
    const wrap = document.getElementById(`${cid}-wrap`);
    if (!wrap) return;
    const canvas = document.getElementById(`${cid}-canvas`);
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const scrub = document.getElementById(`${cid}-scrub`);
    const pctEl = document.getElementById(`${cid}-pct`);
    const capEl = document.getElementById(`${cid}-cap`);
    const scaleEl = document.getElementById(`${cid}-b7-scale`);
    const btnToggle = wrap.querySelector('[data-act="toggle"]');
    const btnReset = wrap.querySelector('[data-act="reset"]');
    const btnLabels = wrap.querySelector('[data-act="labels"]');
    if (!savedStates.b07) savedStates.b07 = { t: 95, running: false, showLabels: true, speed: 1, pauseOnStage: false };
    const st = savedStates.b07;
    let lastTs = 0;
    const loopRef = { raf: null };
    activeLoops.set(cid, loopRef);

    function drawContinuousOverview(yc) {
      // 1 continuous fiber unwinding from metaphase X chromosome (left) → 300nm → 30nm solenoid → 10nm nucleosome → 2nm DNA (right)
      // Left: Metaphase X chromosome (700 nm/chromatid)
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#6d28d9'; ctx.lineWidth = 22;
      ctx.beginPath(); ctx.moveTo(64, yc - 56); ctx.quadraticCurveTo(96, yc, 62, yc + 58); ctx.stroke();
      ctx.strokeStyle = '#5b21b6';
      ctx.beginPath(); ctx.moveTo(128, yc - 56); ctx.quadraticCurveTo(96, yc, 130, yc + 58); ctx.stroke();
      // Subtle banded texture
      ctx.strokeStyle = 'rgba(221,214,254,0.45)'; ctx.lineWidth = 10; ctx.setLineDash([4, 9]);
      ctx.beginPath(); ctx.moveTo(64, yc - 48); ctx.quadraticCurveTo(96, yc, 62, yc + 50); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(128, yc - 48); ctx.quadraticCurveTo(96, yc, 130, yc + 50); ctx.stroke();
      ctx.setLineDash([]);
      // Centromere + Telomeres
      drawShadedSphere(ctx, 96, yc, 11, '#fde68a', '#f59e0b', '#b45309');
      [[64,-56],[128,-56],[62,58],[130,58]].forEach(([x, dy]) => drawShadedSphere(ctx, x, yc + dy, 6, '#bbf7d0', '#16a34a', '#166534'));
      ctx.restore();

      // Continuous pull thread → 300 nm looped domains
      ctx.strokeStyle = '#7c3aed'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(126, yc - 14); ctx.bezierCurveTo(148, yc - 14, 152, yc + 18, 170, yc + 18); ctx.stroke();
      // Scaffold axis
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 3.5; ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(170, yc + 18); ctx.lineTo(298, yc + 18); ctx.stroke();
      ctx.setLineDash([]);
      // Looped chromatin domains
      ctx.strokeStyle = '#0f766e'; ctx.lineWidth = 4;
      for (let i = 0; i < 4; i++) {
        const lx = 176 + i * 30;
        ctx.beginPath();
        ctx.moveTo(lx, yc + 18);
        ctx.bezierCurveTo(lx - 14, yc - 50, lx + 28, yc - 50, lx + 20, yc + 18);
        ctx.stroke();
      }

      // Continuous pull → 30 nm solenoid helical stack
      ctx.strokeStyle = '#0f766e'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(298, yc + 18); ctx.bezierCurveTo(312, yc + 18, 314, yc, 326, yc); ctx.stroke();
      for (let i = 0; i < 7; i++) {
        const sx = 336 + i * 16;
        const topY = yc - 18, botY = yc + 18;
        drawShadedSphere(ctx, sx, i % 2 === 0 ? topY : botY, 12, '#5eead4', '#0f766e', '#115e59');
        drawShadedSphere(ctx, sx + 7, i % 2 === 0 ? botY : topY, 11, '#86efac', '#15803d', '#14532d');
      }
      ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const x = 326 + i * 5;
        const y = yc + Math.sin(i * 0.85) * 20;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Continuous pull → 10 nm nucleosome beads on a string (2 octamers + H1)
      ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(446, yc); ctx.lineTo(604, yc); ctx.stroke();
      [482, 558].forEach(nx => {
        drawShadedSphere(ctx, nx - 8, yc - 7, 10, '#fef08a', '#f59e0b', '#b45309');
        drawShadedSphere(ctx, nx + 8, yc - 7, 10, '#fef08a', '#f59e0b', '#b45309');
        drawShadedSphere(ctx, nx - 8, yc + 7, 10, '#fde68a', '#d97706', '#92400e');
        drawShadedSphere(ctx, nx + 8, yc + 7, 10, '#fde68a', '#d97706', '#92400e');
        // Wrapped DNA ribbon
        ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 3.6;
        ctx.beginPath(); ctx.ellipse(nx, yc - 4, 21, 7, -0.15, 0, Math.PI * 1.9); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(nx, yc + 6, 21, 6, 0.12, -0.2, Math.PI * 1.2); ctx.stroke();
        // H1 linker clamp
        ctx.fillStyle = '#0f766e'; rRect(ctx, nx + 16, yc + 5, 9, 11, 3); ctx.fill();
      });

      // Continuous pull → 2 nm DNA double helix with colored base pairs
      const dx0 = 604, dx1 = 724;
      for (let bx = dx0 + 10; bx < dx1 - 6; bx += 14) {
        const y1 = yc + Math.sin((bx - dx0) * 0.085) * 16;
        const y2 = yc - Math.sin((bx - dx0) * 0.085) * 16;
        ctx.strokeStyle = ['#dc2626','#16a34a','#eab308','#2563eb'][Math.floor((bx - dx0) / 14) % 4];
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(bx, y1); ctx.lineTo(bx, y2); ctx.stroke();
      }
      ctx.lineWidth = 3.2;
      ctx.strokeStyle = '#0284c7';
      ctx.beginPath();
      for (let bx = dx0; bx <= dx1; bx += 3) {
        const y = yc + Math.sin((bx - dx0) * 0.085) * 16;
        bx === dx0 ? ctx.moveTo(bx, y) : ctx.lineTo(bx, y);
      }
      ctx.stroke();
      ctx.strokeStyle = '#0f766e';
      ctx.beginPath();
      for (let bx = dx0; bx <= dx1; bx += 3) {
        const y = yc - Math.sin((bx - dx0) * 0.085) * 16;
        bx === dx0 ? ctx.moveTo(bx, y) : ctx.lineTo(bx, y);
      }
      ctx.stroke();

      // Clear aligned labels underneath each exact structure
      if (st.showLabels) {
        tag(ctx, 'Chromatid 700 nm', 96, H - 30, '#6d28d9');
        tag(ctx, 'Vùng cuộn 300 nm', 234, H - 30, '#0f766e');
        tag(ctx, 'Solenoid 30 nm', 386, H - 30, '#15803d');
        tag(ctx, 'Nucleosome 10 nm', 520, H - 30, '#b45309', '#fef3c7');
        tag(ctx, 'DNA 2 nm', 666, H - 30, '#0284c7');
        tag(ctx, 'Kéo dãn liên tục 1 sợi duy nhất  →', W / 2, 62, '#0f766e', 'rgba(255,255,255,0.9)');
      }
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#f2f8f7';
      ctx.fillRect(0, 0, W, H);
      const t = st.t;
      const stage = t < 190 ? 0 : t < 360 ? 1 : t < 570 ? 2 : t < 760 ? 3 : t < 900 ? 4 : 5;
      const yc = H * 0.56;

      if (stage === 0) {
        drawContinuousOverview(yc);
        return;
      }

      if (stage === 1) {
        // Zoomed 2 nm DNA double helix
        drawDoubleHelix(ctx, 100, W - 100, yc, 34, t * 0.02, '#0f766e', '#0284c7', true, ['A','T','G','C'], COMP_DNA, BASE_COL);
        if (st.showLabels) {
          tag(ctx, 'DNA xoắn kép • đường kính ~2 nm • bước xoắn 3,4 nm (10 cặp nu)', W / 2, 66, '#0284c7');
          tag(ctx, 'A–T: 2 LK H   •   G–C: 3 LK H   •   2 mạch ngược chiều', W / 2, H - 22, '#0f766e');
        }
      } else if (stage === 2) {
        // Detailed 3D-shaded 8-histone octamer nucleosomes (~10 nm)
        const xs = [195, 380, 565];
        ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(65, yc + 22); ctx.lineTo(W - 65, yc + 22); ctx.stroke();
        xs.forEach(x => {
          // Back 4 histones
          [[-16,-15,'#0f766e','#115e59','#5eead4'],[16,-15,'#15803d','#14532d','#86efac'],[-16,13,'#0f766e','#115e59','#5eead4'],[16,13,'#15803d','#14532d','#86efac']].forEach(([dx,dy,cM,cD,cL]) => {
            drawShadedSphere(ctx, x + dx, yc + dy, 15, cL, cM, cD);
          });
          // Front 4 histones (slightly offset to clearly suggest 8-subunit octamer!)
          [[-11,-9,'#f59e0b','#b45309','#fef08a'],[11,-9,'#ea580c','#9a3412','#fed7aa'],[-11,9,'#eab308','#a16207','#fef9c3'],[11,9,'#d97706','#92400e','#fde68a']].forEach(([dx,dy,cM,cD,cL]) => {
            drawShadedSphere(ctx, x + dx, yc + dy, 14, cL, cM, cD);
          });
          // DNA wrapping 1.75 turns
          ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 6.5; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.ellipse(x, yc - 7, 41, 13, -0.14, 0, Math.PI * 1.9); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(x, yc + 9, 41, 13, 0.14, -0.25, Math.PI * 1.25); ctx.stroke();
          // Histone H1 clamp
          ctx.fillStyle = '#7c3aed'; rRect(ctx, x + 31, yc + 11, 18, 16, 4); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.font = 'bold 8.5px Arial'; ctx.textAlign = 'center';
          ctx.fillText('H1', x + 40, yc + 22);
        });
        if (st.showLabels) {
          tag(ctx, 'Lõi 8 phân tử histone (H2A, H2B, H3, H4 × 2) + kẹp H1', W / 2, 66, '#b45309', '#fef3c7');
          tag(ctx, 'Đoạn DNA ~147 cặp nu quấn 1¾ vòng → Sợi cơ bản ~10 nm', W / 2, H - 22, '#0284c7');
        }
      } else if (stage === 3) {
        // Real helical 30 nm solenoid fiber (stacked rings of 6 nucleosomes)
        for (let r = 0; r < 6; r++) {
          const rx = 148 + r * 92;
          for (let j = 0; j < 6; j++) {
            const ang = (j / 6) * Math.PI * 2 + 0.35;
            const px = rx + Math.cos(ang) * 18;
            const py = yc + Math.sin(ang) * 44;
            drawShadedSphere(ctx, px, py, 16, j % 2 === 0 ? '#5eead4' : '#86efac', j % 2 === 0 ? '#0f766e' : '#15803d', '#064e3b');
          }
          ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 3.2;
          ctx.beginPath(); ctx.ellipse(rx, yc, 22, 46, 0, -Math.PI * 0.4, Math.PI * 0.4); ctx.stroke();
        }
        if (st.showLabels) {
          tag(ctx, 'Cấu trúc ống cuộn Solenoid (~30 nm) — 6 nucleosome / vòng xoắn', W / 2, 66, '#15803d');
          tag(ctx, 'Ổn định nhờ protein histone H1 kéo sát các hạt nucleosome', W / 2, H - 22, '#0f766e');
        }
      } else if (stage === 4) {
        // 300 nm looped domains on non-histone scaffold
        ctx.strokeStyle = '#475569'; ctx.lineWidth = 10; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(96, yc + 34); ctx.lineTo(W - 96, yc + 34); ctx.stroke();
        for (let i = 0; i < 6; i++) {
          const lx = 152 + i * 92;
          ctx.strokeStyle = i % 2 === 0 ? '#0f766e' : '#d97706';
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.moveTo(lx - 18, yc + 32);
          ctx.bezierCurveTo(lx - 58, yc - 74, lx + 58, yc - 74, lx + 18, yc + 32);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2; ctx.setLineDash([4, 6]);
          ctx.stroke(); ctx.setLineDash([]);
        }
        if (st.showLabels) {
          tag(ctx, 'Vùng xếp cuộn (~300 nm) — Các vòng sợi nhiễm sắc (loops)', W / 2, 66, '#b45309', '#fef3c7');
          tag(ctx, 'Neo giữ vào khung protein phi histone (Scaffold)', W / 2, H - 22, '#475569');
        }
      } else {
        // Metaphase X chromosome (700 nm chromatid / 1400 nm pair)
        const cx = W / 2, cy = yc + 4;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#6d28d9'; ctx.lineWidth = 34;
        ctx.beginPath(); ctx.moveTo(cx - 64, cy - 62); ctx.quadraticCurveTo(cx - 8, cy, cx - 68, cy + 62); ctx.stroke();
        ctx.strokeStyle = '#5b21b6';
        ctx.beginPath(); ctx.moveTo(cx + 64, cy - 62); ctx.quadraticCurveTo(cx + 8, cy, cx + 68, cy + 62); ctx.stroke();
        ctx.strokeStyle = 'rgba(221,214,254,0.42)'; ctx.lineWidth = 14; ctx.setLineDash([6, 12]);
        ctx.beginPath(); ctx.moveTo(cx - 64, cy - 54); ctx.quadraticCurveTo(cx - 8, cy, cx - 68, cy + 54); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx + 64, cy - 54); ctx.quadraticCurveTo(cx + 8, cy, cx + 68, cy + 54); ctx.stroke();
        ctx.setLineDash([]);
        drawShadedSphere(ctx, cx, cy, 19, '#fde68a', '#f59e0b', '#b45309');
        [[-64,-62],[64,-62],[-68,62],[68,62]].forEach(([dx, dy]) => drawShadedSphere(ctx, cx + dx, cy + dy, 9, '#bbf7d0', '#16a34a', '#166534'));
        ctx.restore();
        if (st.showLabels) {
          tag(ctx, 'NST kép kì giữa (đóng xoắn cực đại ~1400 nm)', W / 2, 62, '#6d28d9');
          tag(ctx, 'Telomere (đầu mút)', cx - 156, cy - 56, '#15803d', '#dcfce7');
          tag(ctx, 'Tâm động', cx + 128, cy + 4, '#b45309', '#fef3c7');
          tag(ctx, 'Mỗi chromatid dày ~700 nm', cx + 150, cy + 52, '#6d28d9');
        }
      }
    }

    function syncUI() {
      const idx = Math.max(0, B7_STAGES.findIndex(s => st.t >= s.start && st.t < s.end));
      const cur = B7_STAGES[idx === -1 ? B7_STAGES.length - 1 : idx];
      if (scrub) scrub.value = String(Math.round(st.t));
      if (pctEl) pctEl.textContent = `${Math.round(st.t / 10)}%`;
      if (btnToggle) btnToggle.textContent = st.running ? '⏸ Dừng' : '▶ Chạy';
      if (btnLabels) btnLabels.classList.toggle('active-toggle', !!st.showLabels);
      if (scaleEl) scaleEl.textContent = cur.label;
      if (capEl) capEl.innerHTML = `<strong>${cur.label}:</strong> ${cur.desc}`;
      wrap.querySelectorAll('[data-b7-st]').forEach((b, i) => b.classList.toggle('active', i === (idx === -1 ? B7_STAGES.length - 1 : idx)));
      syncPlaybackBar(wrap, st);
    }

    function tick(ts) {
      if (!document.getElementById(`${cid}-canvas`)) { stop(cid); return; }
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (st.running) {
        const prevIdx = B7_STAGES.findIndex(s => st.t >= s.start && st.t < s.end);
        st.t += dt * BASE_SPEED * (st.speed || 1);
        if (st.pauseOnStage && prevIdx >= 0 && prevIdx < B7_STAGES.length - 1 && st.t >= B7_STAGES[prevIdx].end) {
          st.t = B7_STAGES[prevIdx].end; st.running = false;
        }
        if (st.t >= 1000) { st.t = 1000; st.running = false; }
        syncUI(); draw();
      }
      loopRef.raf = requestAnimationFrame(tick);
    }

    if (btnToggle) btnToggle.onclick = () => { if (st.t >= 995) st.t = 0; st.running = !st.running; lastTs = 0; syncUI(); };
    if (btnReset) btnReset.onclick = () => { st.t = 0; st.running = false; syncUI(); draw(); };
    if (btnLabels) btnLabels.onclick = () => { st.showLabels = !st.showLabels; syncUI(); draw(); };
    if (scrub) scrub.oninput = () => { st.t = Number(scrub.value) || 0; st.running = false; syncUI(); draw(); };
    wrap.querySelectorAll('[data-b7-st]').forEach(b => { b.onclick = () => { st.t = Number(b.dataset.b7St) || 0; st.running = false; syncUI(); draw(); }; });
    bindPlaybackBar(wrap, st, () => B7_STAGES, () => { syncUI(); draw(); });
    syncUI(); draw();
    loopRef.raf = requestAnimationFrame(tick);
  }

  // ===== BÀI 8: VƯỜN ĐẬU MENDEL P→F₁→F₂ & BẢNG PUNNETT HẠT ĐẬU THẬT =====
  function drawPeaIcon(ctx, x, y, r, isYellow, isWrinkled) {
    ctx.save();
    const cL = isYellow ? '#fef08a' : '#bbf7d0';
    const cM = isYellow ? '#facc15' : '#22c55e';
    const cD = isYellow ? '#ca8a04' : '#15803d';
    if (!isWrinkled) {
      drawShadedSphere(ctx, x, y, r, cL, cM, cD);
      ctx.strokeStyle = cD; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath(); ctx.ellipse(x - r * 0.3, y - r * 0.3, r * 0.28, r * 0.16, -0.5, 0, Math.PI * 2); ctx.fill();
    } else {
      // Wrinkled pea with creased scalloped contour
      ctx.beginPath();
      const lobes = 10;
      for (let i = 0; i <= lobes * 2; i++) {
        const ang = (i / (lobes * 2)) * Math.PI * 2;
        const rr = i % 2 === 0 ? r * 1.03 : r * 0.84;
        const px = x + Math.cos(ang) * rr, py = y + Math.sin(ang) * rr;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.closePath();
      const g = ctx.createRadialGradient(x - r * 0.25, y - r * 0.25, r * 0.1, x, y, r * 1.05);
      g.addColorStop(0, cL); g.addColorStop(0.6, cM); g.addColorStop(1, cD);
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = cD; ctx.lineWidth = 1.3; ctx.stroke();
      // Inner wrinkle creases
      ctx.strokeStyle = 'rgba(113,63,18,0.45)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x - r * 0.38, y - r * 0.2); ctx.quadraticCurveTo(x, y + r * 0.15, x + r * 0.4, y - r * 0.18); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - r * 0.15, y + r * 0.42); ctx.lineTo(x + r * 0.22, y - r * 0.35); ctx.stroke();
    }
    ctx.restore();
  }

  function drawPeaFlower(ctx, x, y, r, isPurple) {
    ctx.save();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      const px = x + Math.cos(a) * r * 0.55, py = y + Math.sin(a) * r * 0.55;
      ctx.fillStyle = isPurple ? (i % 2 === 0 ? '#9333ea' : '#a855f7') : '#f8fafc';
      ctx.strokeStyle = isPurple ? '#581c87' : '#94a3b8';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(px, py, r * 0.44, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    drawShadedSphere(ctx, x, y, r * 0.26, '#fef08a', '#f59e0b', '#b45309');
    ctx.restore();
  }

  function renderMendelMarkup(p, isZoom) {
    return `
      <div class="pb-sim-card pb-sim-b08 ${isZoom ? 'is-zoom' : ''}" id="${p}-wrap">
        <div class="pb-sim-head">
          <span class="pb-sim-title-pill">🌱 Di truyền Mendel</span>
          <div class="pb-sim-head-actions">
            <button type="button" class="pb-seg-btn active" data-b8-tab="garden">Vườn đậu P→F₂</button>
            <button type="button" class="pb-seg-btn" data-b8-tab="punnett">Bảng Punnett</button>
            ${isZoom ? '' : `<button type="button" class="pb-diagram-zoom-btn pb-nowrap-btn" data-pb-sim-zoom="b08">🔍 Phóng to</button>`}
          </div>
        </div>
        <div class="pb-sim-subrow" id="${p}-b8-sub"></div>
        <div class="pb-sim-stage">
          <canvas id="${p}-canvas" width="760" height="${isZoom ? 344 : 292}"></canvas>
        </div>
        <div class="pb-step-caption" id="${p}-cap"></div>
      </div>
    `;
  }

  function mountMendel(cid, isZoom = false) {
    const wrap = document.getElementById(`${cid}-wrap`);
    if (!wrap) return;
    const canvas = document.getElementById(`${cid}-canvas`);
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const subEl = document.getElementById(`${cid}-b8-sub`);
    const capEl = document.getElementById(`${cid}-cap`);
    if (!savedStates.b08) {
      savedStates.b08 = { tab: 'garden', trait: 'shape', cross: 'di', sampleN: 100, f2Counts: null, sample20: null, punEmp: null };
    }
    const st = savedStates.b08;

    function plantGarden(n) {
      st.sampleN = n;
      let dom = 0;
      for (let i = 0; i < n; i++) if (Math.random() < 0.75) dom++;
      st.f2Counts = { dom, rec: n - dom };
      const shown = [];
      const dom20 = Math.round((dom / n) * 20);
      for (let i = 0; i < 20; i++) shown.push(i < dom20 ? 1 : 0);
      for (let i = shown.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [shown[i], shown[j]] = [shown[j], shown[i]]; }
      st.sample20 = shown;
    }

    function crossDef() {
      if (st.cross === 'test') return { title: 'Lai phân tích: Rr × rr', gM: ['R','r'], gF: ['r','r'], pheno: g => g.includes('R') ? { lbl: 'Vàng trơn', y: true, w: false, col: '#ca8a04', bg: '#fef9c3' } : { lbl: 'Vàng nhăn', y: true, w: true, col: '#b45309', bg: '#ffedd5' }, theory: '1 Trơn : 1 Nhăn' };
      if (st.cross === 'mono') return { title: 'Lai 1 cặp: Rr × Rr', gM: ['R','r'], gF: ['R','r'], pheno: g => g.includes('R') ? { lbl: 'Vàng trơn', y: true, w: false, col: '#ca8a04', bg: '#fef9c3' } : { lbl: 'Vàng nhăn', y: true, w: true, col: '#b45309', bg: '#ffedd5' }, theory: '3 Trơn : 1 Nhăn' };
      return { title: 'Lai 2 cặp PLĐL: RrYy × RrYy', gM: ['RY','Ry','rY','ry'], gF: ['RY','Ry','rY','ry'], pheno: g => { const R = g.includes('R'), Y = g.includes('Y'); if (R && Y) return { lbl: 'Vàng trơn', y: true, w: false, col: '#ca8a04', bg: '#fef9c3' }; if (R) return { lbl: 'Xanh trơn', y: false, w: false, col: '#15803d', bg: '#dcfce7' }; if (Y) return { lbl: 'Vàng nhăn', y: true, w: true, col: '#b45309', bg: '#ffedd5' }; return { lbl: 'Xanh nhăn', y: false, w: true, col: '#0f766e', bg: '#ccfbf1' }; }, theory: '9 : 3 : 3 : 1' };
    }

    function combine(a, b) {
      if (a.length === 1) return [a, b].sort((x, y) => x.toLowerCase() === y.toLowerCase() ? (x < y ? -1 : 1) : x.localeCompare(y)).join('');
      const p1 = [a[0], b[0]].sort((x, y) => x < y ? -1 : 1).join('');
      const p2 = [a[1], b[1]].sort((x, y) => x < y ? -1 : 1).join('');
      return p1 + p2;
    }

    function plantPunnett(n) {
      st.sampleN = n;
      const d = crossDef();
      const counts = {};
      for (let i = 0; i < n; i++) {
        const gm = d.gM[Math.floor(Math.random() * d.gM.length)];
        const gf = d.gF[Math.floor(Math.random() * d.gF.length)];
        const lbl = d.pheno(combine(gm, gf)).lbl;
        counts[lbl] = (counts[lbl] || 0) + 1;
      }
      st.punEmp = counts;
    }

    if (!st.f2Counts) plantGarden(100);

    function renderSub() {
      if (!subEl) return;
      if (st.tab === 'garden') {
        subEl.innerHTML = `
          <div class="pb-seg-row" style="flex-wrap:wrap">
            <button type="button" class="pb-org-btn ${st.trait === 'shape' ? 'active' : ''}" data-b8-trait="shape">Hình dạng hạt (R/r)</button>
            <button type="button" class="pb-org-btn ${st.trait === 'flower' ? 'active' : ''}" data-b8-trait="flower">Màu hoa (P/p)</button>
          </div>
          <div class="pb-seg-row" style="flex-wrap:wrap">
            ${[10,100,1000,7324].map(n => `<button type="button" class="pb-org-btn ${st.sampleN === n ? 'active' : ''}" data-b8-gn="${n}">${n === 7324 ? '7324 (Mendel)' : n}</button>`).join('')}
          </div>
        `;
        subEl.querySelectorAll('[data-b8-trait]').forEach(b => { b.onclick = () => { st.trait = b.dataset.b8Trait; syncUI(); draw(); }; });
        subEl.querySelectorAll('[data-b8-gn]').forEach(b => { b.onclick = () => { plantGarden(Number(b.dataset.b8Gn) || 100); syncUI(); draw(); }; });
      } else {
        subEl.innerHTML = `
          <div class="pb-seg-row" style="flex-wrap:wrap">
            <button type="button" class="pb-org-btn ${st.cross === 'mono' ? 'active' : ''}" data-b8-cross="mono">Rr × Rr</button>
            <button type="button" class="pb-org-btn ${st.cross === 'test' ? 'active' : ''}" data-b8-cross="test">Rr × rr</button>
            <button type="button" class="pb-org-btn ${st.cross === 'di' ? 'active' : ''}" data-b8-cross="di">RrYy × RrYy</button>
          </div>
          <div class="pb-seg-row" style="flex-wrap:wrap">
            ${[10,100,1000,7324].map(n => `<button type="button" class="pb-org-btn ${st.sampleN === n ? 'active' : ''}" data-b8-pn="${n}">Gieo ${n}</button>`).join('')}
          </div>
        `;
        subEl.querySelectorAll('[data-b8-cross]').forEach(b => { b.onclick = () => { st.cross = b.dataset.b8Cross; st.punEmp = null; syncUI(); draw(); }; });
        subEl.querySelectorAll('[data-b8-pn]').forEach(b => { b.onclick = () => { plantPunnett(Number(b.dataset.b8Pn) || 100); syncUI(); draw(); }; });
      }
    }

    function drawGarden() {
      const isShape = st.trait === 'shape';
      const drawIt = (x, y, r, isDom) => isShape ? drawPeaIcon(ctx, x, y, r, true, !isDom) : drawPeaFlower(ctx, x, y, r, isDom);

      // Left column: P → F1 → F2 (20 representative icons)
      ctx.fillStyle = '#0f766e'; ctx.font = 'bold 12px "Be Vietnam Pro", Arial, sans-serif'; ctx.textAlign = 'left';
      ctx.fillText('P', 30, 56); ctx.fillText('F₁', 30, 126); ctx.fillText('F₂', 30, 210);
      drawIt(155, 50, 21, true);
      ctx.fillStyle = '#475569'; ctx.font = 'bold 11px ui-monospace, Consolas, monospace'; ctx.textAlign = 'center';
      ctx.fillText(isShape ? 'RR (trơn)' : 'PP (tím)', 155, 84);
      ctx.fillStyle = '#0f766e'; ctx.font = 'bold 18px Arial'; ctx.fillText('×', 230, 56);
      drawIt(305, 50, 21, false);
      ctx.fillStyle = '#475569'; ctx.font = 'bold 11px ui-monospace, Consolas, monospace';
      ctx.fillText(isShape ? 'rr (nhăn)' : 'pp (trắng)', 305, 84);
      arrow(ctx, 230, 74, 230, 96, '#0f766e');

      drawIt(230, 122, 21, true);
      ctx.fillStyle = '#0f172a'; ctx.font = 'bold 11px "Be Vietnam Pro", Arial, sans-serif';
      ctx.fillText(isShape ? 'Rr: 100% hạt trơn (tự thụ phấn)' : 'Pp: 100% hoa tím (tự thụ phấn)', 230, 155);
      arrow(ctx, 230, 162, 230, 178, '#0f766e');

      // 20-icon sample grid (2 rows × 10)
      (st.sample20 || []).forEach((isDom, idx) => {
        const col = idx % 10, row = Math.floor(idx / 10);
        drawIt(76 + col * 34, 196 + row * 34, 13, !!isDom);
      });
      ctx.fillStyle = '#475569'; ctx.font = '10px "Be Vietnam Pro", Arial, sans-serif';
      ctx.fillText(`Minh hoạ ngẫu nhiên 20 / ${st.sampleN.toLocaleString('vi-VN')} cá thể F₂`, 230, 260);

      // Right panel: Ratio comparison bars vs 3:1 & Mendel historical (2.96:1 or 3.15:1)
      const rx = 445, rw = W - rx - 28;
      const { dom, rec } = st.f2Counts;
      const domPct = (dom / st.sampleN) * 100, recPct = (rec / st.sampleN) * 100;
      const ratio = rec > 0 ? (dom / rec).toFixed(2).replace('.', ',') : '∞';
      const mendelHist = isShape ? '2,96 : 1' : '3,15 : 1';
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1.4;
      rRect(ctx, rx - 14, 24, rw + 26, H - 46, 12); ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#0f172a'; ctx.font = 'bold 12px "Be Vietnam Pro", Arial, sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(`Thống kê F₂ (N = ${st.sampleN.toLocaleString('vi-VN')}):`, rx, 50);

      // Dominant bar
      const domLbl = isShape ? 'Hạt trơn (R-)' : 'Hoa tím (P-)';
      const recLbl = isShape ? 'Hạt nhăn (rr)' : 'Hoa trắng (pp)';
      ctx.font = 'bold 11px "Be Vietnam Pro", Arial, sans-serif'; ctx.fillStyle = '#334155';
      ctx.fillText(`${domLbl}: ${dom.toLocaleString('vi-VN')} (${domPct.toFixed(1)}%)`, rx, 84);
      ctx.fillStyle = '#e2e8f0'; rRect(ctx, rx, 92, rw, 18, 6); ctx.fill();
      ctx.fillStyle = isShape ? '#eab308' : '#9333ea'; rRect(ctx, rx, 92, (rw * domPct) / 100, 18, 6); ctx.fill();
      // Expected 75% marker line
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2; ctx.setLineDash([3, 2]);
      ctx.beginPath(); ctx.moveTo(rx + rw * 0.75, 88); ctx.lineTo(rx + rw * 0.75, 114); ctx.stroke(); ctx.setLineDash([]);

      // Recessive bar
      ctx.fillStyle = '#334155';
      ctx.fillText(`${recLbl}: ${rec.toLocaleString('vi-VN')} (${recPct.toFixed(1)}%)`, rx, 140);
      ctx.fillStyle = '#e2e8f0'; rRect(ctx, rx, 148, rw, 18, 6); ctx.fill();
      ctx.fillStyle = isShape ? '#b45309' : '#94a3b8'; rRect(ctx, rx, 148, (rw * recPct) / 100, 18, 6); ctx.fill();
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2; ctx.setLineDash([3, 2]);
      ctx.beginPath(); ctx.moveTo(rx + rw * 0.25, 144); ctx.lineTo(rx + rw * 0.25, 170); ctx.stroke(); ctx.setLineDash([]);

      // Summary ratios
      ctx.fillStyle = '#ecfdf5'; rRect(ctx, rx, 190, rw, 66, 8); ctx.fill();
      ctx.fillStyle = '#065f46'; ctx.font = 'bold 12px "Be Vietnam Pro", Arial, sans-serif';
      ctx.fillText(`Tỉ lệ mẫu:  ${ratio} : 1`, rx + 12, 212);
      ctx.font = '10.5px "Be Vietnam Pro", Arial, sans-serif'; ctx.fillStyle = '#047857';
      ctx.fillText(`• Lí thuyết Mendel:  3,00 : 1`, rx + 12, 231);
      ctx.fillText(`• Số liệu lịch sử (1866):  ${mendelHist}`, rx + 12, 248);
    }

    function drawPunnett() {
      const d = crossDef();
      const n = d.gM.length;
      const cellW = n === 2 ? 128 : 78;
      const cellH = n === 2 ? 90 : 54;
      const x0 = 62, y0 = 48;

      ctx.font = `bold ${n === 2 ? 13 : 11}px "Be Vietnam Pro", Arial, sans-serif`; ctx.textAlign = 'center';
      ctx.fillStyle = '#0f766e'; ctx.fillText('♀\\♂', x0 - 24, y0 - 12);
      for (let c = 0; c < n; c++) {
        ctx.fillStyle = '#0f766e'; rRect(ctx, x0 + c * cellW + 2, y0 - 28, cellW - 4, 24, 5); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.fillText(d.gM[c], x0 + c * cellW + cellW / 2, y0 - 12);
      }
      for (let r = 0; r < n; r++) {
        ctx.fillStyle = '#0284c7'; rRect(ctx, x0 - 44, y0 + r * cellH + 2, 40, cellH - 4, 5); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.fillText(d.gF[r], x0 - 24, y0 + r * cellH + cellH / 2 + 4);
        for (let c = 0; c < n; c++) {
          const g = combine(d.gM[c], d.gF[r]);
          const ph = d.pheno(g);
          ctx.fillStyle = ph.bg; ctx.strokeStyle = ph.col; ctx.lineWidth = 1.6;
          rRect(ctx, x0 + c * cellW + 2, y0 + r * cellH + 2, cellW - 4, cellH - 4, 6);
          ctx.fill(); ctx.stroke();
          // Real pea icon inside EVERY Punnett cell!
          const peaR = n === 2 ? 18 : 11;
          drawPeaIcon(ctx, x0 + c * cellW + cellW / 2, y0 + r * cellH + (n === 2 ? 28 : 18), peaR, ph.y, ph.w);
          ctx.fillStyle = '#0f172a'; ctx.font = `bold ${n === 2 ? 13 : 9.5}px ui-monospace, Consolas, monospace`;
          ctx.fillText(g, x0 + c * cellW + cellW / 2, y0 + r * cellH + (n === 2 ? 62 : 41));
          if (n === 2) {
            ctx.fillStyle = ph.col; ctx.font = 'bold 9.5px "Be Vietnam Pro", Arial, sans-serif';
            ctx.fillText(ph.lbl, x0 + c * cellW + cellW / 2, y0 + r * cellH + 77);
          }
        }
      }

      // Right bar chart comparing theoretical vs planted sample
      const rx = 408, rw = W - rx - 26;
      const tally = {};
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        const ph = d.pheno(combine(d.gM[c], d.gF[r]));
        if (!tally[ph.lbl]) tally[ph.lbl] = { count: 0, col: ph.col, y: ph.y, w: ph.w };
        tally[ph.lbl].count++;
      }
      const total = n * n;
      ctx.fillStyle = '#0f172a'; ctx.font = 'bold 11.5px "Be Vietnam Pro", Arial, sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(st.punEmp ? `Lí thuyết vs Gieo N = ${st.sampleN.toLocaleString('vi-VN')}:` : 'Tỉ lệ kiểu hình lí thuyết (%):', rx, 36);
      Object.entries(tally).forEach(([lbl, info], idx) => {
        const by = 60 + idx * 54;
        const pct = (info.count / total) * 100;
        const empN = st.punEmp ? (st.punEmp[lbl] || 0) : null;
        const empPct = empN !== null ? (empN / st.sampleN) * 100 : null;
        drawPeaIcon(ctx, rx + 8, by - 2, 7.5, info.y, info.w);
        ctx.fillStyle = '#334155'; ctx.font = 'bold 10px "Be Vietnam Pro", Arial, sans-serif';
        ctx.fillText(`${lbl} (${info.count}/${total} = ${pct.toFixed(0)}%${empPct !== null ? ` • thực: ${empPct.toFixed(1)}%` : ''})`, rx + 21, by + 1);
        ctx.fillStyle = '#e2e8f0'; rRect(ctx, rx, by + 7, rw, 13, 5); ctx.fill();
        ctx.fillStyle = info.col; rRect(ctx, rx, by + 7, (rw * pct) / 100, 13, 5); ctx.fill();
        if (empPct !== null) {
          ctx.fillStyle = 'rgba(15,23,42,0.72)'; rRect(ctx, rx, by + 22, (rw * empPct) / 100, 7, 3); ctx.fill();
        }
      });
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#f2f8f7';
      ctx.fillRect(0, 0, W, H);
      if (st.tab === 'garden') drawGarden();
      else drawPunnett();
    }

    function syncUI() {
      wrap.querySelectorAll('[data-b8-tab]').forEach(b => b.classList.toggle('active', b.dataset.b8Tab === st.tab));
      renderSub();
      if (capEl) {
        if (st.tab === 'garden') {
          capEl.innerHTML = `<strong>Vườn đậu Mendel (P → F₁ → F₂):</strong> Cỡ mẫu nhỏ dễ lệch xa 3:1; thử tăng lên <strong>1000</strong> hoặc <strong>7324 cây</strong> để thấy tỉ lệ hội tụ về <strong>3 : 1</strong> đúng số liệu lịch sử 1866!`;
        } else {
          capEl.innerHTML = `<strong>${crossDef().title}:</strong> Mỗi ô hiển thị trực tiếp hạt đậu kiểu hình tương ứng (vàng/xanh, trơn/nhăn) kèm thanh so sánh % thực nghiệm vs lí thuyết.`;
        }
      }
    }

    wrap.querySelectorAll('[data-b8-tab]').forEach(b => { b.onclick = () => { st.tab = b.dataset.b8Tab; syncUI(); draw(); }; });
    syncUI(); draw();
  }

  // ===== BÀI 11: GIẢM PHÂN 4 CHROMATID (TRAO ĐỔI CHÉO 2 MÀU) & TẦN SỐ f =====
  const B11_MEI_STAGES = [
    { id: 0, start: 0, end: 190, label: '1. Kì đầu I', desc: 'Cặp NST tương đồng (mẹ xanh ngọc M1–M2, bố cam đất P1–P2) tiếp hợp tạo bộ bốn chromatid mang allele A–B và a–b.' },
    { id: 1, start: 190, end: 420, label: '2. Trao đổi chéo', desc: 'Hai chromatid không chị em ở giữa (M2 và P1) bắt chéo tại điểm chiasma (vàng) và trao đổi đoạn mang allele B ↔ b.' },
    { id: 2, start: 420, end: 640, label: '3. Giảm phân I', desc: 'Cặp NST tương đồng tách nhau về 2 tế bào con (n kép, 2c). M2 và P1 giờ mang 2 đoạn màu khảm (tái tổ hợp)!' },
    { id: 3, start: 640, end: 840, label: '4. Giảm phân II', desc: 'Hai chromatid chị em trong mỗi tế bào tách nhau tại tâm động, phân li đồng đều về 2 cực.' },
    { id: 4, start: 840, end: 1000, label: '5. 4 giao tử (n)', desc: 'Kết quả: 2 giao tử liên kết (giống bố/mẹ: AB, ab) + 2 giao tử hoán vị tái tổ hợp 2 màu khảm (Ab, aB).' }
  ];

  function renderLinkageMarkup(p, isZoom) {
    return `
      <div class="pb-sim-card pb-sim-b11 ${isZoom ? 'is-zoom' : ''}" id="${p}-wrap">
        <div class="pb-sim-head">
          <span class="pb-sim-title-pill">🔗 Liên kết &amp; Hoán vị</span>
          <div class="pb-sim-head-actions">
            <button type="button" class="pb-seg-btn active" data-b11-tab="meiosis">Giảm phân &amp; Chéo</button>
            <button type="button" class="pb-seg-btn" data-b11-tab="freq">Tần số f &amp; Bản đồ</button>
            ${isZoom ? '' : `<button type="button" class="pb-diagram-zoom-btn pb-nowrap-btn" data-pb-sim-zoom="b11">🔍 Phóng to</button>`}
          </div>
        </div>
        <div class="pb-sim-subrow" id="${p}-b11-sub"></div>
        <div class="pb-sim-stage">
          <canvas id="${p}-canvas" width="760" height="${isZoom ? 336 : 284}"></canvas>
          <div class="pb-sim-ov left" id="${p}-ov-l">
            <button type="button" class="pb-sim-btn primary" data-act="toggle">▶ Chạy</button>
            <button type="button" class="pb-sim-btn" data-act="reset" title="Về đầu">↺</button>
          </div>
          <div class="pb-sim-ov right" id="${p}-ov-r">
            <button type="button" class="pb-sim-btn active-toggle" data-act="labels">🏷 Nhãn</button>
          </div>
        </div>
        <div id="${p}-mei-controls">
          <div class="pb-timeline-row">
            <input type="range" id="${p}-scrub" min="0" max="1000" value="310" aria-label="Thanh thời gian giảm phân trao đổi chéo" />
            <span class="pb-tl-pct" id="${p}-pct">31%</span>
          </div>
          ${renderPlaybackBarHtml(p)}
          <div class="pb-step-bar">
            ${B11_MEI_STAGES.map(s => `<button type="button" class="pb-step-chip" data-b11-st="${Math.round((s.start + s.end) / 2)}">${s.label}</button>`).join('')}
          </div>
        </div>
        <div class="pb-step-caption" id="${p}-cap"></div>
      </div>
    `;
  }

  function mountLinkage(cid, isZoom = false) {
    const wrap = document.getElementById(`${cid}-wrap`);
    if (!wrap) return;
    const canvas = document.getElementById(`${cid}-canvas`);
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const subEl = document.getElementById(`${cid}-b11-sub`);
    const scrub = document.getElementById(`${cid}-scrub`);
    const pctEl = document.getElementById(`${cid}-pct`);
    const capEl = document.getElementById(`${cid}-cap`);
    const meiCtrl = document.getElementById(`${cid}-mei-controls`);
    const ovL = document.getElementById(`${cid}-ov-l`);
    const ovR = document.getElementById(`${cid}-ov-r`);
    const btnToggle = wrap.querySelector('[data-act="toggle"]');
    const btnReset = wrap.querySelector('[data-act="reset"]');
    const btnLabels = wrap.querySelector('[data-act="labels"]');

    // Harmonized Emerald-Academic colors (user specifically asked for app-matched palette!)
    const C_MAT = '#0f766e'; // Xanh ngọc đậm (M1, M2 - mẹ)
    const C_PAT = '#ea580c'; // Cam đất ấm (P1, P2 - bố)
    const C_CHI = '#eab308'; // Vàng hổ phách (chiasma)

    if (!savedStates.b11) savedStates.b11 = { tab: 'meiosis', t: 310, running: false, showLabels: true, speed: 1, pauseOnStage: false, crossoverOn: true, cfg: 'cis', f: 20 };
    const st = savedStates.b11;
    let lastTs = 0;
    const loopRef = { raf: null };
    activeLoops.set(cid, loopRef);

    function drawChromatid(x, yTop, len, topCol, botCol, splitRatio, alleleTop, alleleBot, lbl) {
      const yMid = yTop + len * splitRatio;
      ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 11;
      ctx.strokeStyle = topCol;
      ctx.beginPath(); ctx.moveTo(x, yTop); ctx.lineTo(x, yMid); ctx.stroke();
      ctx.strokeStyle = botCol;
      ctx.beginPath(); ctx.moveTo(x, yMid); ctx.lineTo(x, yTop + len); ctx.stroke();
      // Allele dots
      ctx.fillStyle = '#fff'; ctx.strokeStyle = topCol; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, yTop + len * 0.24, 9.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = topCol; ctx.font = 'bold 10px ui-monospace, Consolas, monospace'; ctx.textAlign = 'center';
      ctx.fillText(alleleTop, x, yTop + len * 0.24 + 3.5);

      ctx.fillStyle = '#fff'; ctx.strokeStyle = botCol; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, yTop + len * 0.78, 9.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = botCol;
      ctx.fillText(alleleBot, x, yTop + len * 0.78 + 3.5);

      if (st.showLabels && lbl) {
        ctx.fillStyle = '#475569'; ctx.font = 'bold 9.5px "Be Vietnam Pro", Arial, sans-serif';
        ctx.fillText(lbl, x, yTop - 10);
      }
      ctx.restore();
    }

    function drawMeiosis() {
      const t = st.t;
      const xo = st.crossoverOn;
      const stage = t < 190 ? 0 : t < 420 ? 1 : t < 640 ? 2 : t < 840 ? 3 : 4;
      const swapped = xo && t >= 300;

      if (stage <= 1) {
        // 4 chromatids side-by-side in Prophase I tetrad (M1, M2 | P1, P2)
        const xs = [260, 310, 450, 500];
        const y0 = 84, len = 148;
        // Centromere bridges between sister chromatids
        ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(xs[0], y0 + len * 0.48); ctx.lineTo(xs[1], y0 + len * 0.48); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(xs[2], y0 + len * 0.48); ctx.lineTo(xs[3], y0 + len * 0.48); ctx.stroke();
        // Chiasma X glow between M2 and P1!
        if (xo && stage === 1) {
          ctx.strokeStyle = C_CHI; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(xs[1], y0 + len * 0.52); ctx.lineTo(xs[2], y0 + len * 0.7); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(xs[2], y0 + len * 0.52); ctx.lineTo(xs[1], y0 + len * 0.7); ctx.stroke();
          tag(ctx, '⚡ Chiasma (B ↔ b)', (xs[1] + xs[2]) / 2, y0 + len * 0.61, '#92400e', '#fef08a');
        }
        drawChromatid(xs[0], y0, len, C_MAT, C_MAT, 0.58, 'A', 'B', 'M1');
        drawChromatid(xs[1], y0, len, C_MAT, swapped ? C_PAT : C_MAT, 0.58, 'A', swapped ? 'b' : 'B', 'M2');
        drawChromatid(xs[2], y0, len, C_PAT, swapped ? C_MAT : C_PAT, 0.58, 'a', swapped ? 'B' : 'b', 'P1');
        drawChromatid(xs[3], y0, len, C_PAT, C_PAT, 0.58, 'a', 'b', 'P2');
        if (st.showLabels) {
          tag(ctx, 'Mẹ (2 chromatid chị em)', 285, H - 22, C_MAT, '#ccfbf1');
          tag(ctx, 'Bố (2 chromatid chị em)', 475, H - 22, C_PAT, '#ffedd5');
        }
      } else if (stage === 2) {
        // Meiosis I: 2 haploid secondary cells (still duplicated X pairs)
        [235, 525].forEach((cx, ci) => {
          ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.arc(cx, 152, 86, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(cx - 26, 152); ctx.lineTo(cx + 26, 152); ctx.stroke();
          if (ci === 0) {
            drawChromatid(cx - 26, 90, 124, C_MAT, C_MAT, 0.58, 'A', 'B', 'M1');
            drawChromatid(cx + 26, 90, 124, C_MAT, swapped ? C_PAT : C_MAT, 0.58, 'A', swapped ? 'b' : 'B', 'M2');
          } else {
            drawChromatid(cx - 26, 90, 124, C_PAT, swapped ? C_MAT : C_PAT, 0.58, 'a', swapped ? 'B' : 'b', 'P1');
            drawChromatid(cx + 26, 90, 124, C_PAT, C_PAT, 0.58, 'a', 'b', 'P2');
          }
        });
        if (st.showLabels) tag(ctx, 'Sau Giảm phân I: 2 tế bào con (n kép, 2c)', W / 2, H - 20, '#0f766e');
      } else {
        // Meiosis II / 4 haploid gametes with clear Parental vs Recombinant coloring!
        const gXs = [132, 300, 468, 636];
        const defs = [
          { lbl: 'AB', sub: 'Liên kết', cT: C_MAT, cB: C_MAT, aT: 'A', aB: 'B', badge: '#ccfbf1', bFg: C_MAT },
          { lbl: swapped ? 'Ab' : 'AB', sub: swapped ? 'Hoán vị' : 'Liên kết', cT: C_MAT, cB: swapped ? C_PAT : C_MAT, aT: 'A', aB: swapped ? 'b' : 'B', badge: swapped ? '#fef08a' : '#ccfbf1', bFg: swapped ? '#92400e' : C_MAT },
          { lbl: swapped ? 'aB' : 'ab', sub: swapped ? 'Hoán vị' : 'Liên kết', cT: C_PAT, cB: swapped ? C_MAT : C_PAT, aT: 'a', aB: swapped ? 'B' : 'b', badge: swapped ? '#fef08a' : '#ffedd5', bFg: swapped ? '#92400e' : C_PAT },
          { lbl: 'ab', sub: 'Liên kết', cT: C_PAT, cB: C_PAT, aT: 'a', aB: 'b', badge: '#ffedd5', bFg: C_PAT }
        ];
        defs.forEach((d, i) => {
          const gx = gXs[i];
          ctx.fillStyle = '#ffffff'; ctx.strokeStyle = d.sub === 'Hoán vị' ? C_CHI : '#94a3b8';
          ctx.lineWidth = d.sub === 'Hoán vị' ? 3 : 2;
          ctx.beginPath(); ctx.arc(gx, 148, 56, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          drawChromatid(gx, 106, 84, d.cT, d.cB, 0.56, d.aT, d.aB, '');
          tag(ctx, `${d.lbl} • ${d.sub}`, gx, 224, d.bFg, d.badge);
        });
        if (st.showLabels) {
          tag(ctx, swapped ? '4 giao tử đơn bội (n, 1c): 2 liên kết + 2 tái tổ hợp khảm 2 màu!' : 'Không có hoán vị: 4 giao tử đều giống hệt bố/mẹ (50% AB : 50% ab)', W / 2, H - 18, swapped ? '#92400e' : '#0f766e', swapped ? '#fef9c3' : '#e6f4f1');
        }
      }
    }

    function drawFreq() {
      const isCis = st.cfg === 'cis';
      const f = st.f;
      const lkPct = (100 - f) / 2, hvPct = f / 2;
      // Compact 4-chromatid preview left
      const xs = [72, 108, 174, 210];
      const y0 = 66, len = 148;
      if (f > 0) {
        ctx.strokeStyle = C_CHI; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(xs[1], y0 + 82); ctx.lineTo(xs[2], y0 + 106); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(xs[2], y0 + 82); ctx.lineTo(xs[1], y0 + 106); ctx.stroke();
      }
      drawChromatid(xs[0], y0, len, C_MAT, C_MAT, 0.58, 'A', isCis ? 'B' : 'b', 'M1');
      drawChromatid(xs[1], y0, len, C_MAT, f > 0 ? C_PAT : C_MAT, 0.58, 'A', f > 0 ? (isCis ? 'b' : 'B') : (isCis ? 'B' : 'b'), 'M2');
      drawChromatid(xs[2], y0, len, C_PAT, f > 0 ? C_MAT : C_PAT, 0.58, 'a', f > 0 ? (isCis ? 'B' : 'b') : (isCis ? 'b' : 'B'), 'P1');
      drawChromatid(xs[3], y0, len, C_PAT, C_PAT, 0.58, 'a', isCis ? 'b' : 'B', 'P2');
      tag(ctx, isCis ? 'AB/ab (đều)' : 'Ab/aB (chéo)', 141, H - 22, '#0f766e');

      // Right: 4 gamete bars
      const gametes = isCis
        ? [{ g: 'AB', pct: lkPct, kind: 'Liên kết', col: C_MAT }, { g: 'ab', pct: lkPct, kind: 'Liên kết', col: C_PAT }, { g: 'Ab', pct: hvPct, kind: 'Hoán vị', col: C_CHI }, { g: 'aB', pct: hvPct, kind: 'Hoán vị', col: '#d97706' }]
        : [{ g: 'Ab', pct: lkPct, kind: 'Liên kết', col: C_MAT }, { g: 'aB', pct: lkPct, kind: 'Liên kết', col: C_PAT }, { g: 'AB', pct: hvPct, kind: 'Hoán vị', col: C_CHI }, { g: 'ab', pct: hvPct, kind: 'Hoán vị', col: '#d97706' }];
      const rx = 290, rw = W - rx - 30;
      ctx.fillStyle = '#0f172a'; ctx.font = 'bold 12px "Be Vietnam Pro", Arial, sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(`Tỉ lệ 4 loại giao tử (f = ${f}% = ${f} cM):`, rx, 56);
      gametes.forEach((gm, i) => {
        const y = 84 + i * 44;
        ctx.fillStyle = '#334155'; ctx.font = 'bold 11.5px "Be Vietnam Pro", Arial, sans-serif';
        ctx.fillText(`${gm.g}  •  ${gm.kind}  —  ${gm.pct.toFixed(0)}%`, rx, y);
        ctx.fillStyle = '#e2e8f0'; rRect(ctx, rx, y + 6, rw, 16, 6); ctx.fill();
        if (gm.pct > 0) { ctx.fillStyle = gm.col; rRect(ctx, rx, y + 6, Math.max(8, (rw * gm.pct) / 50), 16, 6); ctx.fill(); }
      });
    }

    function renderSub() {
      if (!subEl) return;
      if (st.tab === 'meiosis') {
        subEl.innerHTML = `
          <div class="pb-seg-row" style="flex-wrap:wrap">
            <button type="button" class="pb-org-btn ${st.crossoverOn ? 'active' : ''}" data-b11-xo="on">Có trao đổi chéo</button>
            <button type="button" class="pb-org-btn ${!st.crossoverOn ? 'active' : ''}" data-b11-xo="off">Liên kết hoàn toàn</button>
          </div>
          <span class="pb-sim-mini-note">Ngọc = Mẹ • Cam = Bố • Vàng = Chiasma</span>
        `;
        subEl.querySelectorAll('[data-b11-xo]').forEach(b => { b.onclick = () => { st.crossoverOn = b.dataset.b11Xo === 'on'; syncUI(); draw(); }; });
      } else {
        subEl.innerHTML = `
          <div class="pb-seg-row" style="flex-wrap:wrap">
            <button type="button" class="pb-org-btn ${st.cfg === 'cis' ? 'active' : ''}" data-b11-cfg="cis">Đều (AB/ab)</button>
            <button type="button" class="pb-org-btn ${st.cfg === 'trans' ? 'active' : ''}" data-b11-cfg="trans">Chéo (Ab/aB)</button>
          </div>
          <label style="display:flex;align-items:center;gap:6px;font-size:0.72rem;font-weight:700;color:#0f172a;flex:1;min-width:160px">
            f = <strong>${st.f}%</strong>:
            <input type="range" id="${cid}-fslider" min="0" max="50" step="2" value="${st.f}" style="flex:1" />
          </label>
        `;
        subEl.querySelectorAll('[data-b11-cfg]').forEach(b => { b.onclick = () => { st.cfg = b.dataset.b11Cfg; syncUI(); draw(); }; });
        const sl = document.getElementById(`${cid}-fslider`);
        if (sl) sl.oninput = () => { st.f = Number(sl.value) || 0; syncUI(); draw(); };
      }
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#f2f8f7';
      ctx.fillRect(0, 0, W, H);
      if (st.tab === 'meiosis') drawMeiosis();
      else drawFreq();
    }

    function syncUI() {
      wrap.querySelectorAll('[data-b11-tab]').forEach(b => b.classList.toggle('active', b.dataset.b11Tab === st.tab));
      const isMei = st.tab === 'meiosis';
      if (meiCtrl) meiCtrl.classList.toggle('hidden', !isMei);
      if (ovL) ovL.classList.toggle('hidden', !isMei);
      if (ovR) ovR.classList.toggle('hidden', !isMei);
      renderSub();
      if (isMei) {
        const idx = Math.max(0, B11_MEI_STAGES.findIndex(s => st.t >= s.start && st.t < s.end));
        const cur = B11_MEI_STAGES[idx === -1 ? B11_MEI_STAGES.length - 1 : idx];
        if (scrub) scrub.value = String(Math.round(st.t));
        if (pctEl) pctEl.textContent = `${Math.round(st.t / 10)}%`;
        if (btnToggle) btnToggle.textContent = st.running ? '⏸ Dừng' : '▶ Chạy';
        if (btnLabels) btnLabels.classList.toggle('active-toggle', !!st.showLabels);
        if (capEl) capEl.innerHTML = `<strong>${cur.label}:</strong> ${cur.desc}`;
        wrap.querySelectorAll('[data-b11-st]').forEach((b, i) => b.classList.toggle('active', i === (idx === -1 ? B11_MEI_STAGES.length - 1 : idx)));
        syncPlaybackBar(wrap, st);
      } else {
        const lk = ((100 - st.f) / 2).toFixed(0), hv = (st.f / 2).toFixed(0);
        if (capEl) capEl.innerHTML = st.f === 0
          ? `<strong>f = 0% (Liên kết hoàn toàn):</strong> Chỉ tạo 2 loại giao tử (${st.cfg === 'cis' ? 'AB, ab' : 'Ab, aB'}) mỗi loại 50%.`
          : `<strong>f = ${st.f}% (${st.f} cM):</strong> Giao tử liên kết = <strong>${lk}%</strong>; giao tử hoán vị = <strong>${hv}%</strong> (luôn ≤ 50%).`;
      }
    }

    function tick(ts) {
      if (!document.getElementById(`${cid}-canvas`)) { stop(cid); return; }
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (st.running && st.tab === 'meiosis') {
        const prevIdx = B11_MEI_STAGES.findIndex(s => st.t >= s.start && st.t < s.end);
        st.t += dt * BASE_SPEED * (st.speed || 1);
        if (st.pauseOnStage && prevIdx >= 0 && prevIdx < B11_MEI_STAGES.length - 1 && st.t >= B11_MEI_STAGES[prevIdx].end) {
          st.t = B11_MEI_STAGES[prevIdx].end; st.running = false;
        }
        if (st.t >= 1000) { st.t = 1000; st.running = false; }
        syncUI(); draw();
      }
      loopRef.raf = requestAnimationFrame(tick);
    }

    wrap.querySelectorAll('[data-b11-tab]').forEach(b => { b.onclick = () => { st.tab = b.dataset.b11Tab; st.running = false; syncUI(); draw(); }; });
    if (btnToggle) btnToggle.onclick = () => { if (st.t >= 995) st.t = 0; st.running = !st.running; lastTs = 0; syncUI(); };
    if (btnReset) btnReset.onclick = () => { st.t = 0; st.running = false; syncUI(); draw(); };
    if (btnLabels) btnLabels.onclick = () => { st.showLabels = !st.showLabels; syncUI(); draw(); };
    if (scrub) scrub.oninput = () => { st.t = Number(scrub.value) || 0; st.running = false; syncUI(); draw(); };
    wrap.querySelectorAll('[data-b11-st]').forEach(b => { b.onclick = () => { st.t = Number(b.dataset.b11St) || 0; st.running = false; syncUI(); draw(); }; });
    bindPlaybackBar(wrap, st, () => B11_MEI_STAGES, () => { syncUI(); draw(); });
    syncUI(); draw();
    loopRef.raf = requestAnimationFrame(tick);
  }

  // ===== BÀI 13: PHÂN TÍCH PHẢ HỆ NGƯỜI TƯƠNG TÁC =====
  const B13_CASES = {
    albinism: {
      name: 'Bạch tạng (Lặn NST thường)',
      affected: ['III-2'],
      genotypes: { 'I-1':'Aa','I-2':'aa','II-1':'Aa','II-2':'Aa','II-3':'A-','III-1':'A-','III-2':'aa','III-3':'A-' },
      hint: 'Bố mẹ II-1 & II-2 bình thường nhưng sinh con III-2 bị bệnh ⇒ bệnh do allele LẶN. Con gái III-2 bệnh mà bố II-1 bình thường ⇒ KHÔNG thể là lặn trên X ⇒ NST thường!'
    },
    colorblind: {
      name: 'Mù màu (Lặn trên X)',
      affected: ['I-1', 'III-1'],
      genotypes: { 'I-1':'XᵃY','I-2':'XᴬXᴬ','II-1':'XᴬY','II-2':'XᴬXᵃ','II-3':'XᴬXᵃ','III-1':'XᵃY','III-2':'XᴬX-','III-3':'XᴬY' },
      hint: 'Di truyền chéo đặc trưng: Ông ngoại I-1 bị bệnh truyền Xᵃ cho con gái II-2 (mang gene), rồi II-2 truyền Xᵃ cho cháu trai III-1 bị bệnh!'
    },
    hemo: {
      name: 'Máu khó đông (Lặn trên X)',
      affected: ['II-1', 'III-2'],
      genotypes: { 'I-1':'XᴬY','I-2':'XᴬXᵃ','II-1':'XᵃY','II-2':'XᴬXᵃ','II-3':'XᴬY','III-1':'XᴬX-','III-2':'XᵃY','III-3':'XᴬX-' },
      hint: 'Bố mẹ I-1, I-2 bình thường sinh con trai II-1 bệnh; chị gái II-2 mang gene truyền tiếp sang cháu trai III-2 → ưu thế rõ ở nam giới.'
    },
    ylink: {
      name: 'Tật dính ngón (Trên Y)',
      affected: ['I-1', 'II-1', 'III-1', 'III-3'],
      genotypes: { 'I-1':'XYᵃ','I-2':'XX','II-1':'XYᵃ','II-2':'XX','II-3':'XX','III-1':'XYᵃ','III-2':'XX','III-3':'XYᵃ' },
      hint: 'Chỉ nam giới mắc và truyền THẲNG 100% từ bố sang mọi con trai (I-1 → II-1 → III-1, III-3); không bao giờ truyền cho nữ.'
    }
  };

  function renderPedigreeSimMarkup(p, isZoom) {
    return `
      <div class="pb-sim-card pb-sim-b13 ${isZoom ? 'is-zoom' : ''}" id="${p}-wrap">
        <div class="pb-sim-head">
          <span class="pb-sim-title-pill">👨‍👩‍👧‍👦 Phân tích phả hệ</span>
          <div class="pb-sim-head-actions">
            <button type="button" class="pb-seg-btn active" data-b13-case="albinism">Bạch tạng</button>
            <button type="button" class="pb-seg-btn" data-b13-case="colorblind">Mù màu (X)</button>
            <button type="button" class="pb-seg-btn" data-b13-case="ylink">Trên Y</button>
            ${isZoom ? '' : `<button type="button" class="pb-diagram-zoom-btn pb-nowrap-btn" data-pb-sim-zoom="b13">🔍 Phóng to</button>`}
          </div>
        </div>
        <div class="pb-sim-subrow">
          <button type="button" class="pb-org-btn" data-b13-geno>🧬 Hiện kiểu gene</button>
          <span class="pb-sim-mini-note" id="${p}-b13-note">□ Nam • ○ Nữ • Đặc = Bệnh</span>
        </div>
        <div class="pb-sim-stage">
          <canvas id="${p}-canvas" width="760" height="${isZoom ? 320 : 275}"></canvas>
        </div>
        <div class="pb-step-caption" id="${p}-cap"></div>
      </div>
    `;
  }

  function mountPedigreeSim(cid, isZoom = false) {
    const wrap = document.getElementById(`${cid}-wrap`);
    if (!wrap) return;
    const canvas = document.getElementById(`${cid}-canvas`);
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const capEl = document.getElementById(`${cid}-cap`);
    const genoBtn = wrap.querySelector('[data-b13-geno]');
    if (!savedStates.b13) savedStates.b13 = { cid: 'albinism', showGeno: false };
    const st = savedStates.b13;

    function drawNode(x, y, shape, affected, lbl, geno) {
      const r = 20;
      ctx.fillStyle = affected ? '#0f766e' : '#ffffff';
      ctx.strokeStyle = affected ? '#064e3b' : '#0f766e';
      ctx.lineWidth = 2.6;
      if (shape === 'sq') {
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
        ctx.strokeRect(x - r, y - r, r * 2, r * 2);
      } else {
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = affected ? '#fff' : '#0f172a';
      ctx.font = 'bold 9.5px "Be Vietnam Pro", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(lbl, x, y + 3.5);
      if (st.showGeno && geno) {
        tag(ctx, geno, x, y + r + 15, affected ? '#b91c1c' : '#0369a1', '#fef9c3');
      }
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#f2f8f7';
      ctx.fillRect(0, 0, W, H);
      const data = B13_CASES[st.cid] || B13_CASES.albinism;
      const isAff = (id) => data.affected.includes(id);

      // Generation labels
      ctx.fillStyle = '#64748b'; ctx.font = 'bold 12px "Be Vietnam Pro", Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('I', 58, 62); ctx.fillText('II', 58, 146); ctx.fillText('III', 58, 232);

      // Lines
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 2;
      // I-1 -- I-2
      ctx.beginPath(); ctx.moveTo(280, 58); ctx.lineTo(440, 58); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(360, 58); ctx.lineTo(360, 98); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(230, 98); ctx.lineTo(540, 98); ctx.stroke();
      [230, 390, 540].forEach(x => { ctx.beginPath(); ctx.moveTo(x, 98); ctx.lineTo(x, 122); ctx.stroke(); });
      // II-1 -- II-2
      ctx.beginPath(); ctx.moveTo(250, 142); ctx.lineTo(370, 142); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(310, 142); ctx.lineTo(310, 184); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(190, 184); ctx.lineTo(430, 184); ctx.stroke();
      [190, 310, 430].forEach(x => { ctx.beginPath(); ctx.moveTo(x, 184); ctx.lineTo(x, 208); ctx.stroke(); });

      // Nodes
      drawNode(280, 58, 'sq', isAff('I-1'), 'I-1', data.genotypes['I-1']);
      drawNode(440, 58, 'ci', isAff('I-2'), 'I-2', data.genotypes['I-2']);
      drawNode(230, 142, 'sq', isAff('II-1'), 'II-1', data.genotypes['II-1']);
      drawNode(390, 142, 'ci', isAff('II-2'), 'II-2', data.genotypes['II-2']);
      drawNode(540, 142, 'ci', isAff('II-3'), 'II-3', data.genotypes['II-3']);
      drawNode(190, 228, 'sq', isAff('III-1'), 'III-1', data.genotypes['III-1']);
      drawNode(310, 228, 'ci', isAff('III-2'), 'III-2', data.genotypes['III-2']);
      drawNode(430, 228, 'sq', isAff('III-3'), 'III-3', data.genotypes['III-3']);

      // Legend right
      ctx.fillStyle = '#334155'; ctx.font = 'bold 10px "Be Vietnam Pro", Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Chú thích:', 605, 62);
      ctx.strokeStyle = '#0f766e'; ctx.lineWidth = 2; ctx.fillStyle = '#fff';
      ctx.fillRect(605, 76, 16, 16); ctx.strokeRect(605, 76, 16, 16);
      ctx.fillStyle = '#334155'; ctx.fillText('Nam bình thường', 628, 88);
      ctx.beginPath(); ctx.arc(613, 108, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillText('Nữ bình thường', 628, 112);
      ctx.fillStyle = '#0f766e'; ctx.fillRect(605, 126, 16, 16);
      ctx.fillStyle = '#334155'; ctx.fillText('Bị bệnh (tô đặc)', 628, 138);
    }

    function syncUI() {
      const data = B13_CASES[st.cid] || B13_CASES.albinism;
      wrap.querySelectorAll('[data-b13-case]').forEach(b => b.classList.toggle('active', b.dataset.b13Case === st.cid));
      if (genoBtn) {
        genoBtn.classList.toggle('active', !!st.showGeno);
        genoBtn.textContent = st.showGeno ? '🙈 Ẩn kiểu gene' : '🧬 Hiện kiểu gene';
      }
      if (capEl) capEl.innerHTML = `<strong>${data.name}:</strong> ${data.hint}`;
    }

    wrap.querySelectorAll('[data-b13-case]').forEach(b => { b.onclick = () => { st.cid = b.dataset.b13Case; syncUI(); draw(); }; });
    if (genoBtn) genoBtn.onclick = () => { st.showGeno = !st.showGeno; syncUI(); draw(); };
    syncUI(); draw();
  }


  // ===== BÀI 15: DI TRUYỀN GENE NGOÀI NHÂN (CORRENS — HOA PHẤN & mtDNA) =====
  function drawLeaf(ctx, x, y, s, mode) {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(0, -s * 1.15);
    ctx.bezierCurveTo(s * 0.95, -s * 0.5, s * 0.95, s * 0.75, 0, s);
    ctx.bezierCurveTo(-s * 0.95, s * 0.75, -s * 0.95, -s * 0.5, 0, -s * 1.15);
    ctx.closePath();
    if (mode === 'green') {
      ctx.fillStyle = '#16a34a'; ctx.strokeStyle = '#14532d';
    } else if (mode === 'white') {
      ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#64748b';
    } else {
      ctx.fillStyle = '#fefce8'; ctx.strokeStyle = '#15803d';
    }
    ctx.lineWidth = 2; ctx.fill(); ctx.stroke();
    if (mode === 'variegated') {
      ctx.fillStyle = '#16a34a';
      [[-s*0.26,-s*0.22,s*0.28],[s*0.22,s*0.18,s*0.32],[-s*0.16,s*0.44,s*0.22],[s*0.24,-s*0.45,s*0.18]].forEach(([dx,dy,r]) => {
        ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
      });
    }
    ctx.strokeStyle = mode === 'green' ? 'rgba(255,255,255,0.55)' : 'rgba(20,83,45,0.45)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(0, -s * 0.9); ctx.lineTo(0, s * 1.05); ctx.stroke();
    ctx.restore();
  }

  function renderExtranucMarkup(p, isZoom) {
    return `
      <div class="pb-sim-card pb-sim-b15 ${isZoom ? 'is-zoom' : ''}" id="${p}-wrap">
        <div class="pb-sim-head">
          <span class="pb-sim-title-pill">🍃 Di truyền ngoài nhân</span>
          <div class="pb-sim-head-actions">
            <button type="button" class="pb-seg-btn active" data-b15-tab="correns">Hoa phấn (Correns)</button>
            <button type="button" class="pb-seg-btn" data-b15-tab="mtdna">Phả hệ mtDNA</button>
            ${isZoom ? '' : `<button type="button" class="pb-diagram-zoom-btn pb-nowrap-btn" data-pb-sim-zoom="b15">🔍 Phóng to</button>`}
          </div>
        </div>
        <div class="pb-sim-subrow" id="${p}-b15-sub"></div>
        <div class="pb-sim-stage">
          <canvas id="${p}-canvas" width="760" height="${isZoom ? 328 : 278}"></canvas>
        </div>
        <div class="pb-step-caption" id="${p}-cap"></div>
      </div>
    `;
  }

  function mountExtranuc(cid, isZoom = false) {
    const wrap = document.getElementById(`${cid}-wrap`);
    if (!wrap) return;
    const canvas = document.getElementById(`${cid}-canvas`);
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const subEl = document.getElementById(`${cid}-b15-sub`);
    const capEl = document.getElementById(`${cid}-cap`);
    if (!savedStates.b15) savedStates.b15 = { tab: 'correns', cross: 'gxw', motherSick: true };
    const st = savedStates.b15;

    function drawCorrens() {
      const c = st.cross;
      const mom = c === 'gxw' ? 'green' : c === 'wxg' ? 'white' : 'variegated';
      const dad = c === 'gxw' ? 'white' : 'green';
      const lblMap = { green: 'Lá xanh lục', white: 'Lá trắng', variegated: 'Lá đốm xanh–trắng' };

      // Maternal large egg cell packed with plastids vs tiny pollen grain
      ctx.fillStyle = '#0f766e'; ctx.font = 'bold 11.5px "Be Vietnam Pro", Arial, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(`♀ Cây mẹ (${lblMap[mom]})`, 162, 34);
      ctx.fillText(`♂ Cây bố (${lblMap[dad]})`, 400, 34);
      drawLeaf(ctx, 162, 82, 30, mom);
      drawLeaf(ctx, 400, 82, 30, dad);

      // Large egg cell (bottom-left)
      ctx.fillStyle = mom === 'white' ? '#f8fafc' : '#ecfdf5';
      ctx.strokeStyle = '#0f766e'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(162, 186, 46, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(162, 186, 10, 0, Math.PI * 2); ctx.fill();
      // Plastids in egg cytoplasm
      const pCols = mom === 'green' ? ['#16a34a','#16a34a','#16a34a','#16a34a','#16a34a','#16a34a']
                  : mom === 'white' ? ['#cbd5e1','#cbd5e1','#cbd5e1','#cbd5e1','#cbd5e1','#cbd5e1']
                  : ['#16a34a','#cbd5e1','#16a34a','#cbd5e1','#16a34a','#cbd5e1'];
      [[136,168],[188,168],[132,198],[192,198],[152,216],[174,214]].forEach(([px, py], i) => {
        ctx.fillStyle = pCols[i]; ctx.strokeStyle = '#475569'; ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.ellipse(px, py, 7, 4.5, i * 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      tag(ctx, 'Trứng (nhiều TBC & lục lạp)', 162, 249, '#0f766e');

      // Tiny pollen nucleus (almost NO cytoplasm!)
      ctx.fillStyle = '#fff7ed'; ctx.strokeStyle = '#ea580c'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(400, 186, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ea580c'; ctx.beginPath(); ctx.arc(400, 186, 7, 0, Math.PI * 2); ctx.fill();
      tag(ctx, 'Hạt phấn (chủ yếu nhân)', 400, 224, '#c2410c', '#ffedd5');

      ctx.fillStyle = '#0f766e'; ctx.font = 'bold 20px Arial'; ctx.fillText('×', 284, 92);
      arrow(ctx, 214, 186, 378, 186, '#94a3b8');
      arrow(ctx, 430, 150, 520, 150, '#0f766e');

      // Right: F1 Progeny leaves
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1.5;
      rRect(ctx, 526, 26, 206, H - 52, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0f172a'; ctx.font = 'bold 12px "Be Vietnam Pro", Arial, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('Đời con F₁', 629, 52);
      if (mom === 'variegated') {
        drawLeaf(ctx, 574, 126, 24, 'green');
        drawLeaf(ctx, 629, 126, 24, 'variegated');
        drawLeaf(ctx, 684, 126, 24, 'white');
        tag(ctx, 'Cả 3 dạng lá (ngẫu nhiên)', 629, 184, '#0f766e');
        ctx.fillStyle = '#475569'; ctx.font = '10px "Be Vietnam Pro", Arial, sans-serif';
        ctx.fillText('Do lục lạp xanh & trắng', 629, 212);
        ctx.fillText('phân chia ngẫu nhiên!', 629, 227);
      } else {
        drawLeaf(ctx, 588, 128, 28, mom);
        drawLeaf(ctx, 670, 128, 28, mom);
        tag(ctx, `100% ${lblMap[mom]}`, 629, 190, mom === 'green' ? '#15803d' : '#475569', mom === 'green' ? '#dcfce7' : '#f1f5f9');
        ctx.fillStyle = '#0f766e'; ctx.font = 'bold 10.5px "Be Vietnam Pro", Arial, sans-serif';
        ctx.fillText('Giống hệt cây mẹ!', 629, 220);
      }
    }

    function drawMtDna() {
      const mSick = st.motherSick;
      // Left: mitochondrion with circular mtDNA
      ctx.fillStyle = '#ffedd5'; ctx.strokeStyle = '#ea580c'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.ellipse(132, 134, 86, 46, -0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Inner cristae
      ctx.strokeStyle = '#c2410c'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(76, 134); ctx.bezierCurveTo(96, 102, 122, 166, 142, 128); ctx.bezierCurveTo(156, 102, 174, 156, 194, 134); ctx.stroke();
      // Circular mtDNA
      ctx.strokeStyle = '#0f766e'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(132, 134, 18, 0, Math.PI * 2); ctx.stroke();
      tag(ctx, 'mtDNA vòng kép', 132, 196, '#0f766e');
      tag(ctx, 'Ti thể (trong TBC)', 132, 74, '#c2410c', '#ffedd5');

      // Right: 3-generation maternal inheritance pedigree
      const px = 310;
      ctx.fillStyle = '#0f172a'; ctx.font = 'bold 11.5px "Be Vietnam Pro", Arial, sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(mSick ? 'Trường hợp: Mẹ mang mtDNA bệnh (bố lành)' : 'Trường hợp: Bố mang mtDNA bệnh (mẹ lành)', px, 38);

      const drawP = (x, y, shape, sick, lbl) => {
        ctx.fillStyle = sick ? '#ea580c' : '#fff';
        ctx.strokeStyle = sick ? '#9a3412' : '#0f766e'; ctx.lineWidth = 2.4;
        if (shape === 'sq') { ctx.fillRect(x - 18, y - 18, 36, 36); ctx.strokeRect(x - 18, y - 18, 36, 36); }
        else { ctx.beginPath(); ctx.arc(x, y, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
        ctx.fillStyle = sick ? '#fff' : '#0f172a'; ctx.font = 'bold 9.5px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'center'; ctx.fillText(lbl, x, y + 3.5);
      };
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(430, 88); ctx.lineTo(570, 88); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(500, 88); ctx.lineTo(500, 128); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(360, 128); ctx.lineTo(640, 128); ctx.stroke();
      [360, 454, 546, 640].forEach(x => { ctx.beginPath(); ctx.moveTo(x, 128); ctx.lineTo(x, 152); ctx.stroke(); });

      drawP(430, 88, 'sq', !mSick, 'Bố');
      drawP(570, 88, 'ci', mSick, 'Mẹ');
      drawP(360, 170, 'sq', mSick, 'Trai');
      drawP(454, 170, 'ci', mSick, 'Gái');
      drawP(546, 170, 'sq', mSick, 'Trai');
      drawP(640, 170, 'ci', mSick, 'Gái');
      tag(ctx, mSick ? '100% con (trai & gái) mang mtDNA bệnh từ mẹ!' : '0% con bị bệnh (tinh trùng không truyền ti thể)!', 500, 224, mSick ? '#9a3412' : '#15803d', mSick ? '#ffedd5' : '#dcfce7');
    }

    function renderSub() {
      if (!subEl) return;
      if (st.tab === 'correns') {
        subEl.innerHTML = `
          <div class="pb-seg-row" style="flex-wrap:wrap">
            <button type="button" class="pb-org-btn ${st.cross === 'gxw' ? 'active' : ''}" data-b15-c="gxw">♀ Xanh × ♂ Trắng</button>
            <button type="button" class="pb-org-btn ${st.cross === 'wxg' ? 'active' : ''}" data-b15-c="wxg">♀ Trắng × ♂ Xanh</button>
            <button type="button" class="pb-org-btn ${st.cross === 'vxg' ? 'active' : ''}" data-b15-c="vxg">♀ Đốm × ♂ Xanh</button>
          </div>
          <span class="pb-sim-mini-note">Con theo dòng mẹ</span>
        `;
        subEl.querySelectorAll('[data-b15-c]').forEach(b => { b.onclick = () => { st.cross = b.dataset.b15C; syncUI(); draw(); }; });
      } else {
        subEl.innerHTML = `
          <div class="pb-seg-row" style="flex-wrap:wrap">
            <button type="button" class="pb-org-btn ${st.motherSick ? 'active' : ''}" data-b15-m="1">Mẹ bệnh, bố lành</button>
            <button type="button" class="pb-org-btn ${!st.motherSick ? 'active' : ''}" data-b15-m="0">Bố bệnh, mẹ lành</button>
          </div>
          <span class="pb-sim-mini-note">mtDNA vòng kép</span>
        `;
        subEl.querySelectorAll('[data-b15-m]').forEach(b => { b.onclick = () => { st.motherSick = b.dataset.b15M === '1'; syncUI(); draw(); }; });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#f2f8f7';
      ctx.fillRect(0, 0, W, H);
      if (st.tab === 'correns') drawCorrens();
      else drawMtDna();
    }

    function syncUI() {
      wrap.querySelectorAll('[data-b15-tab]').forEach(b => b.classList.toggle('active', b.dataset.b15Tab === st.tab));
      renderSub();
      if (capEl) {
        capEl.innerHTML = st.tab === 'correns'
          ? '<strong>Thí nghiệm Correns (1909):</strong> Giao tử cái lớn chứa đầy lục lạp; đổi vai trò bố/mẹ (lai thuận – nghịch) làm F₁ luôn đổi theo đúng kiểu hình cây mẹ.'
          : (st.motherSick ? '<strong>Mẹ mang mtDNA bệnh:</strong> 100% con trai và con gái đều nhận tế bào chất chứa ti thể bệnh từ mẹ.' : '<strong>Bố mang mtDNA bệnh:</strong> Tinh trùng gần như chỉ truyền nhân → không con nào thừa hưởng bệnh ti thể của bố.');
      }
    }

    wrap.querySelectorAll('[data-b15-tab]').forEach(b => { b.onclick = () => { st.tab = b.dataset.b15Tab; syncUI(); draw(); }; });
    syncUI(); draw();
  }

  // ===== BÀI 18: HARDY–WEINBERG & PHIÊU BẠT DI TRUYỀN =====
  function renderHardyMarkup(p, isZoom) {
    return `
      <div class="pb-sim-card pb-sim-b18 ${isZoom ? 'is-zoom' : ''}" id="${p}-wrap">
        <div class="pb-sim-head">
          <span class="pb-sim-title-pill">📊 Hardy–Weinberg</span>
          <div class="pb-sim-head-actions">
            <button type="button" class="pb-seg-btn active" data-b18-tab="hw">Cân bằng H–W</button>
            <button type="button" class="pb-seg-btn" data-b18-tab="drift">Phiêu bạt di truyền</button>
            ${isZoom ? '' : `<button type="button" class="pb-diagram-zoom-btn pb-nowrap-btn" data-pb-sim-zoom="b18">🔍 Phóng to</button>`}
          </div>
        </div>
        <div class="pb-sim-subrow" id="${p}-b18-sub"></div>
        <div class="pb-sim-stage">
          <canvas id="${p}-canvas" width="760" height="${isZoom ? 330 : 282}"></canvas>
        </div>
        <div class="pb-step-caption" id="${p}-cap"></div>
      </div>
    `;
  }

  function mountHardy(cid, isZoom = false) {
    const wrap = document.getElementById(`${cid}-wrap`);
    if (!wrap) return;
    const canvas = document.getElementById(`${cid}-canvas`);
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const subEl = document.getElementById(`${cid}-b18-sub`);
    const capEl = document.getElementById(`${cid}-cap`);
    if (!savedStates.b18) savedStates.b18 = { tab: 'hw', p: 0.6, N: 20, lines: null };
    const st = savedStates.b18;

    function runDrift() {
      const N = st.N;
      const lines = [];
      for (let k = 0; k < 5; k++) {
        let pCur = 0.5;
        const pts = [pCur];
        for (let g = 1; g <= 20; g++) {
          let aCount = 0;
          const total = N * 2;
          for (let i = 0; i < total; i++) if (Math.random() < pCur) aCount++;
          pCur = aCount / total;
          pts.push(pCur);
        }
        lines.push(pts);
      }
      st.lines = lines;
    }
    if (!st.lines) runDrift();

    function drawHW() {
      const p = st.p, q = 1 - p;
      const AA = p * p, Aa = 2 * p * q, aa = q * q;

      // Left: Area-scaled Punnett Square (p² | pq | pq | q²)
      const sx = 46, sy = 44, sz = 196;
      const pw = sz * p, qw = sz * q;
      ctx.fillStyle = '#0f766e'; ctx.fillRect(sx, sy, pw, pw);
      ctx.fillStyle = '#0284c7'; ctx.fillRect(sx + pw, sy, qw, pw);
      ctx.fillRect(sx, sy + pw, pw, qw);
      ctx.fillStyle = '#ea580c'; ctx.fillRect(sx + pw, sy + pw, qw, qw);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(sx + pw, sy); ctx.lineTo(sx + pw, sy + sz); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sx, sy + pw); ctx.lineTo(sx + sz, sy + pw); ctx.stroke();
      ctx.strokeStyle = '#334155'; ctx.strokeRect(sx, sy, sz, sz);

      ctx.fillStyle = '#fff'; ctx.font = 'bold 11px "Be Vietnam Pro", Arial, sans-serif'; ctx.textAlign = 'center';
      if (pw > 38) ctx.fillText(`AA (${(AA*100).toFixed(0)}%)`, sx + pw/2, sy + pw/2 + 4);
      if (qw > 38) ctx.fillText(`aa (${(aa*100).toFixed(0)}%)`, sx + pw + qw/2, sy + pw + qw/2 + 4);
      if (pw > 30 && qw > 28) ctx.fillText('pq', sx + pw + qw/2, sy + pw/2 + 4);
      if (qw > 30 && pw > 28) ctx.fillText('pq', sx + pw/2, sy + pw + qw/2 + 4);

      ctx.fillStyle = '#0f766e'; ctx.font = 'bold 11px ui-monospace, Consolas, monospace';
      ctx.fillText(`p = ${p.toFixed(2)}`, sx + pw/2, sy - 10);
      ctx.fillStyle = '#ea580c'; ctx.fillText(`q = ${q.toFixed(2)}`, sx + pw + qw/2, sy - 10);
      ctx.fillStyle = '#334155'; ctx.font = 'bold 10px "Be Vietnam Pro", Arial, sans-serif';
      ctx.fillText(`p² + 2pq + q² = 1  (${(AA*100).toFixed(1)}% + ${(Aa*100).toFixed(1)}% + ${(aa*100).toFixed(1)}%)`, sx + sz/2, sy + sz + 22);

      // Right: Classic Hardy–Weinberg Parabola Curves (0 → 1)
      const gx = 320, gy = 38, gw = 408, gh = 196;
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1.5;
      rRect(ctx, gx, gy, gw, gh, 10); ctx.fill(); ctx.stroke();
      // Axes labels
      ctx.fillStyle = '#64748b'; ctx.font = 'bold 9.5px ui-monospace, Consolas, monospace';
      ctx.textAlign = 'right'; ctx.fillText('1,0', gx - 6, gy + 12); ctx.fillText('0,5', gx - 6, gy + gh/2 + 4); ctx.fillText('0', gx - 6, gy + gh - 4);
      ctx.textAlign = 'center'; ctx.fillText('p = 0', gx + 14, gy + gh + 16); ctx.fillText('p = 0,5', gx + gw/2, gy + gh + 16); ctx.fillText('p = 1', gx + gw - 14, gy + gh + 16);

      const drawCurve = (fn, col) => {
        ctx.strokeStyle = col; ctx.lineWidth = 2.8; ctx.beginPath();
        for (let i = 0; i <= 60; i++) {
          const pv = i / 60;
          const x = gx + 8 + pv * (gw - 16);
          const y = gy + gh - 8 - fn(pv) * (gh - 18);
          i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
      };
      drawCurve(x => x * x, '#0f766e');
      drawCurve(x => 2 * x * (1 - x), '#0284c7');
      drawCurve(x => (1 - x) * (1 - x), '#ea580c');

      // Vertical marker at current p
      const mx = gx + 8 + p * (gw - 16);
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.6; ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(mx, gy + 6); ctx.lineTo(mx, gy + gh - 6); ctx.stroke(); ctx.setLineDash([]);
      [[AA,'#0f766e'],[Aa,'#0284c7'],[aa,'#ea580c']].forEach(([val, col]) => {
        const my = gy + gh - 8 - val * (gh - 18);
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(mx, my, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
      });
      // Legend top (aligned strictly over each curve: left=q² orange, mid=2pq blue, right=p² teal)
      tag(ctx, 'q² (aa)', gx + 52, gy + 20, '#ea580c', '#ffedd5');
      tag(ctx, '2pq (Aa max 0,5)', gx + gw/2, gy + 20, '#0284c7');
      tag(ctx, 'p² (AA)', gx + gw - 52, gy + 20, '#0f766e');
    }

    function drawDrift() {
      const gx = 56, gy = 30, gw = W - 92, gh = H - 72;
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1.5;
      rRect(ctx, gx, gy, gw, gh, 10); ctx.fill(); ctx.stroke();
      // Baseline p = 0.5
      ctx.strokeStyle = 'rgba(100,116,139,0.5)'; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(gx, gy + gh/2); ctx.lineTo(gx + gw, gy + gh/2); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#64748b'; ctx.font = 'bold 9.5px ui-monospace, Consolas, monospace';
      ctx.textAlign = 'right'; ctx.fillText('1,0', gx - 6, gy + 10); ctx.fillText('0,5', gx - 6, gy + gh/2 + 4); ctx.fillText('0', gx - 6, gy + gh - 4);
      ctx.textAlign = 'center'; ctx.fillText('Thế hệ 0', gx + 20, gy + gh + 16); ctx.fillText('Thế hệ 10', gx + gw/2, gy + gh + 16); ctx.fillText('Thế hệ 20', gx + gw - 20, gy + gh + 16);

      const cols = ['#0f766e','#0284c7','#ea580c','#7c3aed','#eab308'];
      (st.lines || []).forEach((pts, li) => {
        ctx.strokeStyle = cols[li % cols.length]; ctx.lineWidth = 2.6; ctx.beginPath();
        pts.forEach((pv, g) => {
          const x = gx + 10 + (g / 20) * (gw - 20);
          const y = gy + gh - 8 - pv * (gh - 18);
          g === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        });
        ctx.stroke();
      });
      tag(ctx, `5 quần thể mô phỏng • Kích thước N = ${st.N.toLocaleString('vi-VN')} cá thể (p₀ = 0,50)`, W / 2, gy + 20, '#0f766e');
    }

    function renderSub() {
      if (!subEl) return;
      if (st.tab === 'hw') {
        subEl.innerHTML = `
          <label style="display:flex;align-items:center;gap:8px;font-size:0.74rem;font-weight:700;color:#0f172a;flex:1;min-width:170px">
            Tần số allele A: <strong>p = ${st.p.toFixed(2)}</strong>
            <input type="range" id="${cid}-pslider" min="0.05" max="0.95" step="0.05" value="${st.p}" style="flex:1" />
          </label>
          <span class="pb-sim-mini-note">q = ${(1 - st.p).toFixed(2)} • Aa = ${(2*st.p*(1-st.p)*100).toFixed(1)}%</span>
        `;
        const sl = document.getElementById(`${cid}-pslider`);
        if (sl) sl.oninput = () => { st.p = Number(sl.value) || 0.5; syncUI(); draw(); };
      } else {
        subEl.innerHTML = `
          <div class="pb-seg-row" style="flex-wrap:wrap">
            ${[20, 200, 2000].map(n => `<button type="button" class="pb-org-btn ${st.N === n ? 'active' : ''}" data-b18-n="${n}">N = ${n}</button>`).join('')}
          </div>
          <button type="button" class="pb-org-btn active" data-b18-run>🎲 Chạy lại 20 thế hệ</button>
        `;
        subEl.querySelectorAll('[data-b18-n]').forEach(b => { b.onclick = () => { st.N = Number(b.dataset.b18N) || 20; runDrift(); syncUI(); draw(); }; });
        const rb = subEl.querySelector('[data-b18-run]');
        if (rb) rb.onclick = () => { runDrift(); syncUI(); draw(); };
      }
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#f2f8f7';
      ctx.fillRect(0, 0, W, H);
      if (st.tab === 'hw') drawHW();
      else drawDrift();
    }

    function syncUI() {
      wrap.querySelectorAll('[data-b18-tab]').forEach(b => b.classList.toggle('active', b.dataset.b18Tab === st.tab));
      renderSub();
      if (capEl) {
        capEl.innerHTML = st.tab === 'hw'
          ? '<strong>Cân bằng Hardy–Weinberg:</strong> Kéo thanh <strong>p</strong> để thấy diện tích 3 kiểu gene (AA, Aa, aa) luôn có tổng 100%; dị hợp <strong>2pq</strong> đạt cực đại <strong>50%</strong> tại <strong>p = q = 0,5</strong>.'
          : (st.N === 20 ? '<strong>Quần thể nhỏ (N = 20):</strong> Phiêu bạt di truyền cực mạnh! Các đường tần số dao động dữ dội, dễ chạm mốc cố định (1,0) hoặc mất allele (0).' : `<strong>Quần thể N = ${st.N}:</strong> Kích thước càng lớn, yếu tố ngẫu nhiên càng yếu và tần số allele càng giữ ổn định quanh 0,50.`);
      }
    }

    wrap.querySelectorAll('[data-b18-tab]').forEach(b => { b.onclick = () => { st.tab = b.dataset.b18Tab; syncUI(); draw(); }; });
    syncUI(); draw();
  }

  // ===== BÀI 21: CHỌN LỌC TỰ NHIÊN & 5 NHÂN TỐ TIẾN HOÁ =====
  function renderEvolutionSimMarkup(p, isZoom) {
    return `
      <div class="pb-sim-card pb-sim-b21 ${isZoom ? 'is-zoom' : ''}" id="${p}-wrap">
        <div class="pb-sim-head">
          <span class="pb-sim-title-pill">🦋 Chọn lọc &amp; Tiến hoá</span>
          <div class="pb-sim-head-actions">
            <button type="button" class="pb-seg-btn active" data-b21-tab="moth">Chọn lọc bướm</button>
            <button type="button" class="pb-seg-btn" data-b21-tab="factors">5 Nhân tố</button>
            ${isZoom ? '' : `<button type="button" class="pb-diagram-zoom-btn pb-nowrap-btn" data-pb-sim-zoom="b21">🔍 Phóng to</button>`}
          </div>
        </div>
        <div class="pb-sim-subrow" id="${p}-b21-sub"></div>
        <div class="pb-sim-stage">
          <canvas id="${p}-canvas" width="760" height="${isZoom ? 330 : 284}"></canvas>
        </div>
        <div class="pb-step-caption" id="${p}-cap"></div>
      </div>
    `;
  }

  function mountEvolutionSim(cid, isZoom = false) {
    const wrap = document.getElementById(`${cid}-wrap`);
    if (!wrap) return;
    const canvas = document.getElementById(`${cid}-canvas`);
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const subEl = document.getElementById(`${cid}-b21-sub`);
    const capEl = document.getElementById(`${cid}-cap`);
    if (!savedStates.b21) {
      savedStates.b21 = {
        tab: 'moth',
        soot: 20,      // 0..100 (% bồ hóng phủ thân cây)
        gen: 0,
        pDark: 0.25,   // tần số allele cánh đen trội (D)
        hist: [0.25],
        factor: 'cltn' // mut | flow | cltn | drift | nonrand
      };
    }
    const st = savedStates.b21;

    function seeded(i) {
      const x = Math.sin((i + 1) * 127.1 + st.gen * 31.7) * 43758.5453;
      return x - Math.floor(x);
    }

    function stepGen(count = 1) {
      for (let k = 0; k < count; k++) {
        const s = st.soot / 100;
        // Khi rừng sạch (s=0): sáng sống tốt (wLight=1, wDark=0.45). Khi ô nhiễm (s=1): đen sống tốt (wDark=1, wLight=0.42).
        const wDark = 0.45 + 0.55 * s;
        const wLight = 1.0 - 0.58 * s;
        const p = st.pDark;
        const q = 1 - p;
        const fDD = p * p * wDark;
        const fDd = 2 * p * q * wDark;
        const fdd = q * q * wLight;
        const meanW = Math.max(0.001, fDD + fDd + fdd);
        const nextP = Math.max(0.02, Math.min(0.98, (fDD + 0.5 * fDd) / meanW));
        st.pDark = nextP;
        st.gen += 1;
        st.hist.push(nextP);
        if (st.hist.length > 26) st.hist.shift();
      }
      renderSub();
      draw();
    }

    function drawMoth(x, y, ang, isDark, scale = 1) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      ctx.scale(scale, scale);
      // Bóng đổ nổi khối 3D trên vỏ cây
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath(); ctx.ellipse(1.5, 4.5, 19, 8.5, 0, 0, Math.PI * 2); ctx.fill();
      const gWing = ctx.createLinearGradient(-20, -10, 20, 10);
      if (isDark) { gWing.addColorStop(0, '#475569'); gWing.addColorStop(0.5, '#1e293b'); gWing.addColorStop(1, '#0f172a'); }
      else { gWing.addColorStop(0, '#ffffff'); gWing.addColorStop(0.55, '#e2e8f0'); gWing.addColorStop(1, '#cbd5e1'); }
      ctx.fillStyle = gWing;
      ctx.strokeStyle = isDark ? '#94a3b8' : '#64748b';
      ctx.lineWidth = 1.25;
      // Cánh trước & sau có lượn sóng dạng Biston betularia thật
      [-1, 1].forEach(dir => {
        ctx.beginPath();
        ctx.moveTo(0, -4);
        ctx.quadraticCurveTo(dir * 16, -13, dir * 21, 1);
        ctx.quadraticCurveTo(dir * 16, 7, dir * 11, 5);
        ctx.quadraticCurveTo(dir * 9, 12, dir * 2, 7);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Đốm hoa văn cẩm thạch trên cánh
        ctx.fillStyle = isDark ? 'rgba(203,213,225,0.28)' : 'rgba(51,65,85,0.38)';
        ctx.beginPath();
        ctx.ellipse(dir * 9, 0, 3.6, 1.5, dir * 0.25, 0, Math.PI * 2);
        ctx.ellipse(dir * 13, 3.2, 2.2, 1.0, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = gWing;
      });
      // Râu lông vũ & thân nổi khối
      ctx.strokeStyle = isDark ? '#cbd5e1' : '#475569';
      ctx.lineWidth = 1.05;
      ctx.beginPath(); ctx.moveTo(-1, -5); ctx.quadraticCurveTo(-5, -11, -8, -12); ctx.moveTo(1, -5); ctx.quadraticCurveTo(5, -11, 8, -12); ctx.stroke();
      ctx.fillStyle = isDark ? '#334155' : '#475569';
      ctx.beginPath(); ctx.ellipse(0, 1.5, 2.7, 7.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.32)';
      ctx.beginPath(); ctx.ellipse(-0.8, 0, 0.9, 4.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    function drawMothTab() {
      ctx.fillStyle = '#f2f8f7';
      ctx.fillRect(0, 0, W, H);

      // Cột trái: Thân cây bạch dương (rừng sạch ↔ phủ bồ hóng)
      const barkX = 20, barkY = 18, barkW = 390, barkH = H - 36;
      const s = st.soot / 100;
      const r1 = Math.round(226 - s * 185);
      const g1 = Math.round(222 - s * 179);
      const b1 = Math.round(212 - s * 168);
      const grad = ctx.createLinearGradient(barkX, 0, barkX + barkW, 0);
      grad.addColorStop(0, `rgb(${Math.max(15, r1 - 24)},${Math.max(15, g1 - 24)},${Math.max(15, b1 - 24)})`);
      grad.addColorStop(0.5, `rgb(${r1},${g1},${b1})`);
      grad.addColorStop(1, `rgb(${Math.max(12, r1 - 28)},${Math.max(12, g1 - 28)},${Math.max(12, b1 - 28)})`);
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(barkX, barkY, barkW, barkH, 12);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.clip();

      // Vân vỏ cây & rêu địa y (mờ dần khi ô nhiễm tăng)
      ctx.fillStyle = `rgba(30, 41, 59, ${0.22 + s * 0.35})`;
      for (let i = 0; i < 18; i++) {
        const y = barkY + 12 + i * 16;
        const w = 36 + (i * 29) % 85;
        const x = barkX + ((i * 73) % (barkW - 50));
        ctx.fillRect(x, y, w, 3 + (i % 3));
      }
      if (s < 0.65) {
        ctx.fillStyle = `rgba(22, 163, 74, ${(0.65 - s) * 0.42})`;
        for (let i = 0; i < 8; i++) {
          ctx.beginPath();
          ctx.ellipse(barkX + 45 + (i * 51) % 300, barkY + 35 + (i * 43) % (barkH - 60), 16, 8, (i % 3) * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Đàn 20 con bướm theo tỉ lệ kiểu hình trội (D- = 1 - q²)
      const p = st.pDark, q = 1 - p;
      const darkShare = 1 - q * q;
      const total = 20;
      const nDark = Math.round(total * darkShare);
      for (let i = 0; i < total; i++) {
        const col = i % 5, row = Math.floor(i / 5);
        const mx = barkX + 46 + col * 74 + (seeded(i) - 0.5) * 26;
        const my = barkY + 42 + row * 56 + (seeded(i + 50) - 0.5) * 18;
        const ang = (seeded(i + 90) - 0.5) * 0.9;
        drawMoth(mx, my, ang, i < nDark, 0.95);
      }
      ctx.restore();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(barkX, barkY, barkW, barkH, 12);
      ctx.stroke();

      // Pill chú thích góc dưới thân cây
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.beginPath();
      ctx.roundRect(barkX + 12, barkY + barkH - 34, 232, 24, 999);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 11px "Be Vietnam Pro", Arial, sans-serif';
      ctx.textAlign = 'left';
      const darkPct = Math.round(darkShare * 100);
      ctx.fillText(`Đen (D-): ${darkPct}% • Sáng (dd): ${100 - darkPct}%`, barkX + 24, barkY + barkH - 18);

      // Cột phải: Đồ thị tần số allele qua các thế hệ
      const gx = 442, gy = 30, gw = 296, gh = H - 82;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(gx - 12, gy - 12, gw + 24, gh + 54, 12);
      ctx.fill(); ctx.stroke();

      // Lưới
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      [0, 0.25, 0.5, 0.75, 1].forEach(v => {
        const y = gy + gh - v * gh;
        ctx.beginPath(); ctx.moveTo(gx + 26, y); ctx.lineTo(gx + gw - 6, y); ctx.stroke();
        ctx.fillStyle = '#64748b';
        ctx.font = '600 9.5px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(`${Math.round(v * 100)}%`, gx + 22, y + 3.5);
      });

      const plotX = gx + 26, plotW = gw - 32;
      const steps = Math.max(1, st.hist.length - 1);
      // Đường p(D) cánh đen (#0f766e)
      ctx.strokeStyle = '#0f766e';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      st.hist.forEach((pv, idx) => {
        const x = plotX + (idx / Math.max(5, steps)) * plotW;
        const y = gy + gh - pv * gh;
        if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // Đường q(d) cánh sáng (#ea580c)
      ctx.strokeStyle = '#ea580c';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([5, 3]);
      ctx.beginPath();
      st.hist.forEach((pv, idx) => {
        const x = plotX + (idx / Math.max(5, steps)) * plotW;
        const y = gy + gh - (1 - pv) * gh;
        if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.setLineDash([]);

      // Chú giải gọn
      ctx.textAlign = 'left';
      ctx.font = '700 10.5px "Be Vietnam Pro", Arial, sans-serif';
      ctx.fillStyle = '#0f766e';
      ctx.fillText(`● p(D) đen = ${st.pDark.toFixed(2)}`, gx + 24, gy + gh + 18);
      ctx.fillStyle = '#ea580c';
      ctx.fillText(`-- q(d) sáng = ${(1 - st.pDark).toFixed(2)}`, gx + 150, gy + gh + 18);
      ctx.fillStyle = '#475569';
      ctx.font = '600 10px "Be Vietnam Pro", Arial, sans-serif';
      ctx.fillText(`Thế hệ hiện tại: F${st.gen} • Ô nhiễm bồ hóng: ${st.soot}%`, gx + 24, gy + gh + 34);

      if (capEl) {
        capEl.textContent = st.soot >= 55
          ? `Rừng ô nhiễm (${st.soot}%): thân cây tối màu → bướm đen ngụy trang tốt hơn, tần số allele D tăng lên ${st.pDark.toFixed(2)} sau ${st.gen} thế hệ.`
          : `Rừng sạch (${st.soot}%): thân cây sáng màu & còn địa y → bướm sáng dễ ẩn mình hơn, chim ăn thịt dễ phát hiện bướm đen.`;
      }
    }

    function computeFactorSeries(kind) {
      let p = 0.5, d = 0.25, h = 0.5, r = 0.25;
      const pArr = [p], hArr = [h];
      for (let g = 1; g <= 15; g++) {
        if (kind === 'mut') {
          p = p * 0.985 + (1 - p) * 0.002;
          const q = 1 - p; d = p * p; h = 2 * p * q; r = q * q;
        } else if (kind === 'flow') {
          // Dòng gene nhập từ QT có pM = 0.9
          p = p + 0.14 * (0.9 - p);
          const q = 1 - p; d = p * p; h = 2 * p * q; r = q * q;
        } else if (kind === 'cltn') {
          const w1 = 1.0, w2 = 0.95, w3 = 0.65;
          const q = 1 - p;
          const mean = p * p * w1 + 2 * p * q * w2 + q * q * w3;
          p = (p * p * w1 + p * q * w2) / mean;
          const q2 = 1 - p; d = p * p; h = 2 * p * q2; r = q2 * q2;
        } else if (kind === 'drift') {
          // Chuỗi ngẫu nhiên tất định đẹp minh hoạ QT nhỏ
          const delta = [0.09, -0.13, 0.11, -0.07, -0.14, 0.05, -0.11, -0.08, 0.06, -0.09, -0.05, -0.04, 0.02, -0.03, 0][g - 1] || 0;
          p = Math.max(0.05, Math.min(0.95, p + delta));
          const q = 1 - p; d = p * p; h = 2 * p * q; r = q * q;
        } else if (kind === 'nonrand') {
          // Tự thụ phấn: p giữ nguyên, dị hợp h giảm 1/2 mỗi thế hệ
          const nextH = h * 0.5;
          d = d + h * 0.25;
          r = r + h * 0.25;
          h = nextH;
          p = d + h * 0.5;
        }
        pArr.push(p);
        hArr.push(h);
      }
      return { pArr, hArr };
    }

    function drawFactorsTab() {
      ctx.fillStyle = '#f2f8f7';
      ctx.fillRect(0, 0, W, H);

      const metaMap = {
        mut: { name: 'Đột biến', dir: 'Vô hướng', allele: 'Đổi rất chậm', div: 'Tăng allele mới', note: 'Nguồn nguyên liệu SƠ CẤP tạo allele mới cho tiến hoá.' },
        flow: { name: 'Di – nhập gene', dir: 'Vô hướng', allele: 'Đổi (kéo về QT nguồn)', div: 'Tăng/giảm tuỳ nguồn', note: 'Dòng gene (p nguồn = 0,90) làm tần số p dịch dần về phía QT cho.' },
        cltn: { name: 'Chọn lọc tự nhiên', dir: 'CÓ HƯỚNG (duy nhất)', allele: 'Đổi có hướng', div: 'Thường giảm', note: 'Ưu thế kiểu hình trội → p(A) tăng ổn định, hình thành thích nghi.' },
        drift: { name: 'Phiêu bạt di truyền', dir: 'Vô hướng (ngẫu nhiên)', allele: 'Dao động mạnh (QT nhỏ)', div: 'Giảm (nghèo vốn gene)', note: 'Yếu tố ngẫu nhiên dễ làm mất cả allele có lợi ở quần thể nhỏ.' },
        nonrand: { name: 'Giao phối không ngẫu nhiên', dir: 'Không định hướng', allele: 'KHÔNG ĐỔI (p = 0,50)', div: 'Giảm mạnh dị hợp 2pq', note: 'Tự thụ phấn giữ nguyên đường p(A) nhưng kéo tụt dị hợp Aa xuống 0!' }
      };
      const info = metaMap[st.factor] || metaMap.cltn;
      const { pArr, hArr } = computeFactorSeries(st.factor);

      // Đồ thị lớn bên trái
      const gx = 54, gy = 30, gw = 408, gh = H - 82;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(gx - 34, gy - 12, gw + 52, gh + 54, 12);
      ctx.fill(); ctx.stroke();

      [0, 0.25, 0.5, 0.75, 1].forEach(v => {
        const y = gy + gh - v * gh;
        ctx.strokeStyle = '#e2e8f0';
        ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx + gw, y); ctx.stroke();
        ctx.fillStyle = '#64748b';
        ctx.font = '600 9.5px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(v.toFixed(2), gx - 6, y + 3.5);
      });
      [0, 5, 10, 15].forEach(g => {
        const x = gx + (g / 15) * gw;
        ctx.fillStyle = '#64748b';
        ctx.textAlign = 'center';
        ctx.fillText(`F${g}`, x, gy + gh + 16);
      });

      // Đường p(A)
      ctx.strokeStyle = '#0f766e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      pArr.forEach((v, i) => {
        const x = gx + (i / 15) * gw;
        const y = gy + gh - v * gh;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // Đường dị hợp Aa
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 2.6;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      hArr.forEach((v, i) => {
        const x = gx + (i / 15) * gw;
        const y = gy + gh - v * gh;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.textAlign = 'left';
      ctx.font = '700 10.5px "Be Vietnam Pro", Arial, sans-serif';
      ctx.fillStyle = '#0f766e';
      ctx.fillText(`● Tần số allele p(A): 0,50 → ${pArr[pArr.length - 1].toFixed(2)}`, gx, gy + gh + 34);
      ctx.fillStyle = '#b45309';
      ctx.fillText(`-- Dị hợp Aa: 0,50 → ${hArr[hArr.length - 1].toFixed(2)}`, gx + 225, gy + gh + 34);

      // Thẻ tóm tắt bên phải
      const cx = 496, cy = 18, cw = 244, ch = H - 36;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#0f766e';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(cx, cy, cw, ch, 12);
      ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#0f766e';
      ctx.beginPath();
      ctx.roundRect(cx, cy, cw, 38, [12, 12, 0, 0]);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 13px "Be Vietnam Pro", Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(info.name, cx + 14, cy + 24);

      const rows = [
        ['Chiều hướng', info.dir],
        ['Tần số allele', info.allele],
        ['Đa dạng DT', info.div]
      ];
      rows.forEach(([k, v], i) => {
        const ry = cy + 62 + i * 48;
        ctx.fillStyle = '#64748b';
        ctx.font = '700 10px "Be Vietnam Pro", Arial, sans-serif';
        ctx.fillText(k.toUpperCase(), cx + 14, ry);
        ctx.fillStyle = '#0f172a';
        ctx.font = '800 12px "Be Vietnam Pro", Arial, sans-serif';
        ctx.fillText(v, cx + 14, ry + 18);
      });

      ctx.fillStyle = '#f0fdfa';
      ctx.strokeStyle = '#99f6e4';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(cx + 12, cy + ch - 60, cw - 24, 48, 8);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#115e59';
      ctx.font = '600 10.2px "Be Vietnam Pro", Arial, sans-serif';
      const words = info.note.split(' ');
      let line = '', ly = cy + ch - 42;
      words.forEach(w => {
        const test = line ? `${line} ${w}` : w;
        if (ctx.measureText(test).width > cw - 40) {
          ctx.fillText(line, cx + 20, ly);
          line = w; ly += 15;
        } else line = test;
      });
      if (line) ctx.fillText(line, cx + 20, ly);

      if (capEl) capEl.textContent = `${info.name}: ${info.note}`;
    }

    function draw() {
      if (st.tab === 'moth') drawMothTab();
      else drawFactorsTab();
    }

    function renderSub() {
      if (!subEl) return;
      if (st.tab === 'moth') {
        subEl.innerHTML = `
          <label class="pb-inline-lbl">Ô nhiễm bồ hóng: <strong>${st.soot}%</strong>
            <input type="range" min="0" max="100" step="5" value="${st.soot}" data-b21-soot style="width:110px;vertical-align:middle" />
          </label>
          <div class="pb-org-switch">
            <button type="button" class="pb-org-btn" data-b21-preset="10">Rừng sạch</button>
            <button type="button" class="pb-org-btn" data-b21-preset="85">Công nghiệp</button>
          </div>
          <button type="button" class="pb-org-btn active" data-b21-step="1">▶ +1 thế hệ</button>
          <button type="button" class="pb-org-btn" data-b21-step="5">⏩ +5 thế hệ</button>
          <button type="button" class="pb-org-btn" data-b21-reset>↺</button>
        `;
        const rng = subEl.querySelector('[data-b21-soot]');
        if (rng) rng.oninput = () => { st.soot = Number(rng.value); renderSub(); draw(); };
        subEl.querySelectorAll('[data-b21-preset]').forEach(b => {
          b.onclick = () => { st.soot = Number(b.dataset.b21Preset); renderSub(); draw(); };
        });
        subEl.querySelectorAll('[data-b21-step]').forEach(b => {
          b.onclick = () => stepGen(Number(b.dataset.b21Step));
        });
        const rb = subEl.querySelector('[data-b21-reset]');
        if (rb) rb.onclick = () => { st.gen = 0; st.pDark = 0.25; st.hist = [0.25]; renderSub(); draw(); };
      } else {
        const items = [
          ['mut', 'Đột biến'],
          ['flow', 'Di–nhập'],
          ['cltn', 'CLTN'],
          ['drift', 'Phiêu bạt'],
          ['nonrand', 'GP không ngẫu nhiên']
        ];
        subEl.innerHTML = `<div class="pb-org-switch">${items.map(([k, lbl]) =>
          `<button type="button" class="pb-org-btn ${st.factor === k ? 'active' : ''}" data-b21-f="${k}">${lbl}</button>`
        ).join('')}</div>`;
        subEl.querySelectorAll('[data-b21-f]').forEach(b => {
          b.onclick = () => { st.factor = b.dataset.b21F; renderSub(); draw(); };
        });
      }
      wrap.querySelectorAll('[data-b21-tab]').forEach(b => b.classList.toggle('active', b.dataset.b21Tab === st.tab));
    }

    wrap.querySelectorAll('[data-b21-tab]').forEach(b => {
      b.onclick = () => { st.tab = b.dataset.b21Tab; renderSub(); draw(); };
    });
    renderSub();
    draw();
  }

  // ===== BÀI 22: CÂY PHÁT SINH CHỦNG LOẠI (CLADOGRAM) & HÌNH THÀNH LOÀI =====
  function renderSpeciationMarkup(p, isZoom) {
    return `
      <div class="pb-sim-card pb-sim-b22 ${isZoom ? 'is-zoom' : ''}" id="${p}-wrap">
        <div class="pb-sim-head">
          <span class="pb-sim-title-pill">🌿 Cladogram &amp; Loài mới</span>
          <div class="pb-sim-head-actions">
            <button type="button" class="pb-seg-btn active" data-b22-tab="clado">Cladogram</button>
            <button type="button" class="pb-seg-btn" data-b22-tab="spec">Hình thành loài</button>
            ${isZoom ? '' : `<button type="button" class="pb-diagram-zoom-btn pb-nowrap-btn" data-pb-sim-zoom="b22">🔍 Phóng to</button>`}
          </div>
        </div>
        <div class="pb-sim-subrow" id="${p}-b22-sub"></div>
        <div class="pb-sim-stage">
          <canvas id="${p}-canvas" width="760" height="${isZoom ? 330 : 284}"></canvas>
        </div>
        <div class="pb-step-caption" id="${p}-cap"></div>
      </div>
    `;
  }

  function mountSpeciation(cid, isZoom = false) {
    const wrap = document.getElementById(`${cid}-wrap`);
    if (!wrap) return;
    const canvas = document.getElementById(`${cid}-canvas`);
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const subEl = document.getElementById(`${cid}-b22-sub`);
    const capEl = document.getElementById(`${cid}-cap`);
    if (!savedStates.b22) {
      savedStates.b22 = {
        tab: 'clado',
        flipped: false,      // Xoay nhánh Chim–Cá sấu & Thằn lằn để chứng minh thứ tự ngang không đổi họ hàng
        pair: 'bird-croc',   // 'bird-croc' | 'bird-lizard' | 'bird-mammal'
        specMode: 'allo',    // 'allo' (khác khu địa lí) | 'poly' (đa bội hoá)
        step: 0              // 0..3
      };
    }
    const st = savedStates.b22;

    function drawCladogram() {
      ctx.fillStyle = '#f2f8f7';
      ctx.fillRect(0, 0, W, H);

      // Cấu trúc cây động vật có xương sống:
      // ((Cá), (Lưỡng cư, (Thú, (Thằn lằn, (Cá sấu, Chim)))))
      const yTop = 58, yBot = H - 36;
      const nodeColors = {
        root: '#475569',
        tetrapod: '#0284c7',
        amniote: '#0f766e',
        diapsid: '#d97706',
        archosaur: '#ea580c'
      };
      const leaves = st.flipped
        ? [
          { id: 'fish', lbl: 'Cá', icon: '🐟', x: 78 },
          { id: 'amph', lbl: 'Lưỡng cư', icon: '🐸', x: 204 },
          { id: 'bird', lbl: 'Chim', icon: '🐦', x: 332 },
          { id: 'croc', lbl: 'Cá sấu', icon: '🐊', x: 446 },
          { id: 'liz', lbl: 'Thằn lằn', icon: '🦎', x: 562 },
          { id: 'mam', lbl: 'Thú', icon: '🦊', x: 678 }
        ]
        : [
          { id: 'fish', lbl: 'Cá', icon: '🐟', x: 78 },
          { id: 'amph', lbl: 'Lưỡng cư', icon: '🐸', x: 204 },
          { id: 'mam', lbl: 'Thú', icon: '🦊', x: 332 },
          { id: 'liz', lbl: 'Thằn lằn', icon: '🦎', x: 446 },
          { id: 'croc', lbl: 'Cá sấu', icon: '🐊', x: 562 },
          { id: 'bird', lbl: 'Chim', icon: '🐦', x: 678 }
        ];
      const lx = Object.fromEntries(leaves.map(l => [l.id, l.x]));

      // Toạ độ các nút phân nhánh
      const yArch = 112, yDiap = 152, yAmn = 194, yTet = 232, yRoot = 258;
      const xArch = (lx.croc + lx.bird) / 2;
      const xDiap = (xArch + lx.liz) / 2;
      const xAmn = (xDiap + lx.mam) / 2;
      const xTet = (xAmn + lx.amph) / 2;
      const xRoot = (xTet + lx.fish) / 2;

      const drawSeg = (x1, y1, x2, y2, col = '#334155', w = 3.2) => {
        ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      };

      // Highlight nhánh theo cặp loài đang chọn
      const hiMap = {
        'bird-croc': { mrca: [xArch, yArch], ids: ['bird', 'croc'], label: 'Nút MRCA: Tổ tiên có lỗ trước mắt (Archosauria) — GẦN NHẤT!' },
        'bird-lizard': { mrca: [xDiap, yDiap], ids: ['bird', 'liz'], label: 'Nút MRCA: Tổ tiên bò sát (Diapsida) — Xa hơn Chim–Cá sấu.' },
        'bird-mammal': { mrca: [xAmn, yAmn], ids: ['bird', 'mam'], label: 'Nút MRCA: Tổ tiên có màng ối (Amniota) — Xa nhất trong 3 cặp.' }
      };
      const hi = hiMap[st.pair] || hiMap['bird-croc'];

      // Vẽ khung nhánh chính
      drawSeg(xRoot, yBot - 2, xRoot, yRoot, '#475569', 3.4);
      drawSeg(lx.fish, yRoot, xTet, yRoot);
      drawSeg(lx.fish, yRoot, lx.fish, yTop);
      drawSeg(xTet, yRoot, xTet, yTet);

      drawSeg(lx.amph, yTet, xAmn, yTet);
      drawSeg(lx.amph, yTet, lx.amph, yTop);
      drawSeg(xAmn, yTet, xAmn, yAmn);

      drawSeg(lx.mam, yAmn, xDiap, yAmn);
      drawSeg(lx.mam, yAmn, lx.mam, yTop);
      drawSeg(xDiap, yAmn, xDiap, yDiap);

      drawSeg(lx.liz, yDiap, xArch, yDiap);
      drawSeg(lx.liz, yDiap, lx.liz, yTop);
      drawSeg(xArch, yDiap, xArch, yArch);

      drawSeg(lx.croc, yArch, lx.bird, yArch);
      drawSeg(lx.croc, yArch, lx.croc, yTop);
      drawSeg(lx.bird, yArch, lx.bird, yTop);

      // Tô sáng đường nối về nút MRCA
      const hiCol = '#ea580c';
      if (st.pair === 'bird-croc') {
        drawSeg(lx.croc, yTop, lx.croc, yArch, hiCol, 4.5);
        drawSeg(lx.bird, yTop, lx.bird, yArch, hiCol, 4.5);
        drawSeg(lx.croc, yArch, lx.bird, yArch, hiCol, 4.5);
      } else if (st.pair === 'bird-lizard') {
        drawSeg(lx.bird, yTop, lx.bird, yArch, hiCol, 4.5);
        drawSeg(lx.bird, yArch, xArch, yArch, hiCol, 4.5);
        drawSeg(xArch, yArch, xArch, yDiap, hiCol, 4.5);
        drawSeg(xArch, yDiap, lx.liz, yDiap, hiCol, 4.5);
        drawSeg(lx.liz, yDiap, lx.liz, yTop, hiCol, 4.5);
      } else {
        drawSeg(lx.bird, yTop, lx.bird, yArch, hiCol, 4.5);
        drawSeg(lx.bird, yArch, xArch, yArch, hiCol, 4.5);
        drawSeg(xArch, yArch, xArch, yDiap, hiCol, 4.5);
        drawSeg(xArch, yDiap, xDiap, yDiap, hiCol, 4.5);
        drawSeg(xDiap, yDiap, xDiap, yAmn, hiCol, 4.5);
        drawSeg(xDiap, yAmn, lx.mam, yAmn, hiCol, 4.5);
        drawSeg(lx.mam, yAmn, lx.mam, yTop, hiCol, 4.5);
      }

      // Đánh dấu các đặc điểm dẫn xuất dùng chung (synapomorphies)
      const traits = [
        [xRoot, yRoot - 11, 'Xương sống', nodeColors.root],
        [xTet, yTet + 14, '4 chi', nodeColors.tetrapod],
        [xAmn, yAmn + 14, 'Màng ối', nodeColors.amniote],
        [xDiap, yDiap + 14, 'Vảy sừng', nodeColors.diapsid],
        [lx.bird, yArch - 24, 'Lông vũ', '#0f766e']
      ];
      traits.forEach(([tx, ty, txt, col]) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.roundRect(tx - 34, ty - 9, 68, 17, 5);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 9px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(txt, tx, ty + 3);
      });

      // Vẽ nút tổ tiên chung MRCA nổi bật
      ctx.beginPath();
      ctx.arc(hi.mrca[0], hi.mrca[1], 11, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(234, 179, 8, 0.35)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(hi.mrca[0], hi.mrca[1], 6.5, 0, Math.PI * 2);
      ctx.fillStyle = '#eab308';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 2;
      ctx.fill(); ctx.stroke();

      // Vẽ các lá (loài)
      const sprMap = { fish: 'fish', amph: 'frog', mam: 'fox', liz: 'lizard', croc: 'croc', bird: 'bird' };
      leaves.forEach(l => {
        const isSel = hi.ids.includes(l.id);
        ctx.fillStyle = isSel ? '#fff7ed' : '#ffffff';
        ctx.strokeStyle = isSel ? '#ea580c' : '#94a3b8';
        ctx.lineWidth = isSel ? 2.4 : 1.3;
        ctx.beginPath();
        ctx.roundRect(l.x - 42, 8, 84, 50, 10);
        ctx.fill(); ctx.stroke();
        if (window.APP_PB_SPRITES) {
          window.APP_PB_SPRITES.draw(ctx, sprMap[l.id] || 'bird', l.x, 26, 0.72);
        }
        ctx.textAlign = 'center';
        ctx.fillStyle = isSel ? '#9a3412' : '#0f172a';
        ctx.font = '800 10.2px "Be Vietnam Pro", Arial, sans-serif';
        ctx.fillText(l.lbl, l.x, 51);
      });

      if (capEl) capEl.textContent = `${hi.label}${st.flipped ? ' (Đã xoay nhánh — thứ tự ngang đổi nhưng nút MRCA KHÔNG đổi!)' : ''}`;
    }

    function drawAllopatric() {
      ctx.fillStyle = '#f2f8f7';
      ctx.fillRect(0, 0, W, H);
      const cx = W / 2, cy = H / 2 + 12;

      // Bãi cỏ nền
      ctx.fillStyle = '#dcfce7';
      ctx.strokeStyle = '#86efac';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(24, 24, W - 48, H - 48, 16);
      ctx.fill(); ctx.stroke();

      const dot = (x, y, col, r = 10) => {
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = col; ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
      };

      const step = st.step;
      if (step >= 1 && step <= 2) {
        // Dãy núi chia cắt ở giữa
        ctx.fillStyle = '#64748b';
        ctx.beginPath();
        ctx.moveTo(cx - 48, H - 24);
        ctx.lineTo(cx - 14, 52);
        ctx.lineTo(cx + 6, 98);
        ctx.lineTo(cx + 28, 42);
        ctx.lineTo(cx + 52, H - 24);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.moveTo(cx + 28, 42);
        ctx.lineTo(cx + 18, 72);
        ctx.lineTo(cx + 38, 74);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 10.5px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('RÀO CẢN', cx, H - 56);
        ctx.fillText('ĐỊA LÍ', cx, H - 42);
      }

      const leftCol = step >= 2 ? '#0f766e' : '#0284c7';
      const rightCol = step >= 2 ? '#ea580c' : '#0284c7';
      const spread = step === 0 ? 0 : 120;

      // Vẽ quần thể trái & phải bằng hình 3D-shaded thật (Thỏ / Cáo khác hoá!)
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        const rad = 38 + (i % 2) * 18;
        const lx = cx - spread + Math.cos(ang) * rad;
        const ly = cy + Math.sin(ang) * rad * 0.76;
        if (window.APP_PB_SPRITES) window.APP_PB_SPRITES.draw(ctx, 'rabbit', lx, ly, 0.72);
        else dot(lx, ly, leftCol, 11);
      }
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + 0.35;
        const rad = 38 + (i % 2) * 18;
        const rx = cx + spread + Math.cos(ang) * rad;
        const ry = cy + Math.sin(ang) * rad * 0.76;
        if (window.APP_PB_SPRITES) window.APP_PB_SPRITES.draw(ctx, step >= 2 ? 'fox' : 'rabbit', rx, ry, 0.72);
        else dot(rx, ry, rightCol, 11);
      }

      // Nhãn trạng thái
      ctx.font = '800 12px "Be Vietnam Pro", Arial, sans-serif';
      ctx.textAlign = 'center';
      if (step === 0) {
        ctx.fillStyle = '#075985';
        ctx.fillText('1 Quần thể gốc giao phối tự do (Dòng gene liên tục)', cx, 50);
      } else if (step === 1) {
        ctx.fillStyle = '#0f172a';
        ctx.fillText('Quần thể A (bị tách)', cx - 180, 50);
        ctx.fillText('Quần thể B (bị tách)', cx + 180, 50);
      } else if (step === 2) {
        ctx.fillStyle = '#0f766e';
        ctx.fillText('Thích nghi môi trường ẩm', cx - 180, 50);
        ctx.fillStyle = '#c2410c';
        ctx.fillText('Thích nghi môi trường khô', cx + 180, 50);
      } else {
        ctx.fillStyle = '#dc2626';
        ctx.font = '800 12.5px "Be Vietnam Pro", Arial, sans-serif';
        ctx.fillText('✕ CÁCH LI SINH SẢN → 2 loài mới!', cx, 50);
        ctx.fillStyle = '#0f766e'; ctx.fillText('Loài 1', cx - 180, H - 40);
        ctx.fillStyle = '#ea580c'; ctx.fillText('Loài 2', cx + 180, H - 40);
      }

      const caps = [
        'Bước 1: Một quần thể thống nhất, các cá thể giao phối tự do (chung vốn gene).',
        'Bước 2: Núi/sông hình thành chia cắt 2 quần thể → ngăn cản hoàn toàn dòng gene.',
        'Bước 3: Đột biến, CLTN & phiêu bạt tích luỹ khác biệt di truyền theo 2 hướng khác nhau.',
        'Bước 4: Dù rào cản biến mất, 2 nhóm không còn giao phối được → 2 loài sinh học mới!'
      ];
      if (capEl) capEl.textContent = caps[step];
    }

    function drawPolyploid() {
      ctx.fillStyle = '#f2f8f7';
      ctx.fillRect(0, 0, W, H);
      const cy = H / 2 + 8;

      const drawCell = (x, y, r, label, sub, chrA, chrB, bg = '#ffffff', border = '#0f766e') => {
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = bg; ctx.fill();
        ctx.strokeStyle = border; ctx.lineWidth = 2.6; ctx.stroke();
        // Vẽ que NST bên trong
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#0f766e'; ctx.lineWidth = 4;
        for (let i = 0; i < chrA; i++) {
          const ox = -14 - (chrA > 1 ? (i - (chrA - 1) / 2) * 10 : 0);
          ctx.beginPath(); ctx.moveTo(x + ox, y - 16); ctx.lineTo(x + ox, y + 12); ctx.stroke();
        }
        ctx.strokeStyle = '#ea580c'; ctx.lineWidth = 4;
        for (let i = 0; i < chrB; i++) {
          const ox = 14 + (chrB > 1 ? (i - (chrB - 1) / 2) * 10 : 0);
          ctx.beginPath(); ctx.moveTo(x + ox, y - 16); ctx.lineTo(x + ox, y + 12); ctx.stroke();
        }
        ctx.fillStyle = '#0f172a'; ctx.font = '800 11.5px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(label, x, y + r + 20);
        ctx.fillStyle = '#475569'; ctx.font = '600 10px "Be Vietnam Pro", Arial, sans-serif';
        ctx.fillText(sub, x, y + r + 35);
      };

      const step = st.step;
      drawCell(102, cy - 10, 44, 'Loài A (2n = 14)', 'Hữu thụ (bộ AA)', 2, 0, '#f0fdfa', '#0f766e');
      ctx.fillStyle = '#334155'; ctx.font = '800 22px Arial'; ctx.textAlign = 'center'; ctx.fillText('×', 176, cy - 4);
      drawCell(250, cy - 10, 44, 'Loài B (2n = 14)', 'Hữu thụ (bộ BB)', 0, 2, '#fff7ed', '#ea580c');

      if (step >= 1) {
        ctx.fillStyle = '#0f766e'; ctx.font = '800 20px Arial'; ctx.fillText('→', 324, cy - 4);
        drawCell(410, cy - 10, 44, 'Con lai AB (nA+nB)', step >= 2 ? 'Bất thụ (lệch cặp!)' : 'Mỗi NST chỉ 1 chiếc', 1, 1, '#fee2e2', '#dc2626');
      }
      if (step >= 2) {
        ctx.fillStyle = '#0f766e'; ctx.font = '800 20px Arial'; ctx.fillText('→', 494, cy - 4);
        ctx.fillStyle = '#b45309'; ctx.font = '700 10px "Be Vietnam Pro", Arial, sans-serif';
        ctx.fillText('Đa bội hoá', 494, cy - 26);
        drawCell(612, cy - 10, 54, 'Loài mới AABB (2n=28)', 'Hữu thụ • Cách li gốc!', 2, 2, '#dcfce7', '#15803d');
      }

      const caps = [
        'Bước 1: Hai loài thực vật khác nhau (2n = 14) giao phấn tự nhiên hoặc nhân tạo.',
        'Bước 2: Tạo con lai khác loài (AB) — mỗi NST chỉ có 1 chiếc nên KHÔNG giảm phân được (bất thụ).',
        'Bước 3: Đột biến đa bội hoá (2×) giúp mọi NST đều có cặp tương đồng (AABB, 2n = 28) → HỮU THỤ!',
        'Kết luận: Loài mới song nhị bội cách li sinh sản tức thì với cả loài A và B (vd: Lúa mì 6n).'
      ];
      if (capEl) capEl.textContent = caps[step];
    }

    function draw() {
      if (st.tab === 'clado') drawCladogram();
      else if (st.specMode === 'allo') drawAllopatric();
      else drawPolyploid();
    }

    function renderSub() {
      if (!subEl) return;
      if (st.tab === 'clado') {
        subEl.innerHTML = `
          <div class="pb-org-switch">
            <button type="button" class="pb-org-btn ${st.pair === 'bird-croc' ? 'active' : ''}" data-b22-pair="bird-croc">Chim – Cá sấu</button>
            <button type="button" class="pb-org-btn ${st.pair === 'bird-lizard' ? 'active' : ''}" data-b22-pair="bird-lizard">Chim – Thằn lằn</button>
            <button type="button" class="pb-org-btn ${st.pair === 'bird-mammal' ? 'active' : ''}" data-b22-pair="bird-mammal">Chim – Thú</button>
          </div>
          <button type="button" class="pb-org-btn ${st.flipped ? 'active' : ''}" data-b22-flip>🔄 Xoay nhánh</button>
        `;
        subEl.querySelectorAll('[data-b22-pair]').forEach(b => {
          b.onclick = () => { st.pair = b.dataset.b22Pair; renderSub(); draw(); };
        });
        const fb = subEl.querySelector('[data-b22-flip]');
        if (fb) fb.onclick = () => { st.flipped = !st.flipped; renderSub(); draw(); };
      } else {
        subEl.innerHTML = `
          <div class="pb-org-switch">
            <button type="button" class="pb-org-btn ${st.specMode === 'allo' ? 'active' : ''}" data-b22-sm="allo">Khác khu địa lí</button>
            <button type="button" class="pb-org-btn ${st.specMode === 'poly' ? 'active' : ''}" data-b22-sm="poly">Đa bội hoá</button>
          </div>
          <div class="pb-org-switch">
            ${[0, 1, 2, 3].map(s => `<button type="button" class="pb-org-btn ${st.step === s ? 'active' : ''}" data-b22-st="${s}">B${s + 1}</button>`).join('')}
          </div>
        `;
        subEl.querySelectorAll('[data-b22-sm]').forEach(b => {
          b.onclick = () => { st.specMode = b.dataset.b22Sm; st.step = 0; renderSub(); draw(); };
        });
        subEl.querySelectorAll('[data-b22-st]').forEach(b => {
          b.onclick = () => { st.step = Number(b.dataset.b22St); renderSub(); draw(); };
        });
      }
      wrap.querySelectorAll('[data-b22-tab]').forEach(b => b.classList.toggle('active', b.dataset.b22Tab === st.tab));
    }

    wrap.querySelectorAll('[data-b22-tab]').forEach(b => {
      b.onclick = () => { st.tab = b.dataset.b22Tab; renderSub(); draw(); };
    });
    renderSub();
    draw();
  }

  // ===== BÀI 24: SINH THÁI HỌC QUẦN THỂ (J/S, THÁP TUỔI, BẮT–ĐÁNH DẤU–BẮT LẠI) =====
  function renderPopulationSimMarkup(p, isZoom) {
    return `
      <div class="pb-sim-card pb-sim-b24 ${isZoom ? 'is-zoom' : ''}" id="${p}-wrap">
        <div class="pb-sim-head">
          <span class="pb-sim-title-pill">📈 Quần thể sinh vật</span>
          <div class="pb-sim-head-actions">
            <button type="button" class="pb-seg-btn active" data-b24-tab="growth">J vs S</button>
            <button type="button" class="pb-seg-btn" data-b24-tab="pyramid">Tháp tuổi</button>
            <button type="button" class="pb-seg-btn" data-b24-tab="mark">Bắt–Đánh dấu</button>
            ${isZoom ? '' : `<button type="button" class="pb-diagram-zoom-btn pb-nowrap-btn" data-pb-sim-zoom="b24">🔍 Phóng to</button>`}
          </div>
        </div>
        <div class="pb-sim-subrow" id="${p}-b24-sub"></div>
        <div class="pb-sim-stage">
          <canvas id="${p}-canvas" width="760" height="${isZoom ? 330 : 284}"></canvas>
        </div>
        <div class="pb-step-caption" id="${p}-cap"></div>
      </div>
    `;
  }

  function mountPopulationSim(cid, isZoom = false) {
    const wrap = document.getElementById(`${cid}-wrap`);
    if (!wrap) return;
    const canvas = document.getElementById(`${cid}-canvas`);
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const subEl = document.getElementById(`${cid}-b24-sub`);
    const capEl = document.getElementById(`${cid}-cap`);
    if (!savedStates.b24) {
      savedStates.b24 = {
        tab: 'growth',
        r: 0.55,
        K: 600,
        pyr: 'grow',     // 'grow' | 'stable' | 'decline'
        trueN: 160,
        M: 40,
        nSample: 40,
        mMarked: 10,
        runs: 0
      };
    }
    const st = savedStates.b24;

    function sampleFish() {
      // Lấy mẫu ngẫu nhiên không hoàn lại (hypergeometric) từ ao có trueN cá gồm M cá mang dấu
      let markedLeft = st.M, totalLeft = st.trueN, hit = 0;
      for (let i = 0; i < st.nSample && totalLeft > 0; i++) {
        if (Math.random() < markedLeft / totalLeft) { hit++; markedLeft--; }
        totalLeft--;
      }
      st.mMarked = Math.max(1, hit);
      st.runs += 1;
      renderSub();
      draw();
    }

    function drawGrowthTab() {
      ctx.fillStyle = '#f2f8f7';
      ctx.fillRect(0, 0, W, H);
      const gx = 56, gy = 30, gw = 468, gh = H - 78;
      const yMax = 1100;
      const T = 14;
      const N0 = 25;

      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(gx - 38, gy - 12, gw + 56, gh + 50, 12);
      ctx.fill(); ctx.stroke();

      // Lưới ngang
      [0, 250, 500, 750, 1000].forEach(v => {
        const y = gy + gh - (v / yMax) * gh;
        ctx.strokeStyle = '#e2e8f0';
        ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx + gw, y); ctx.stroke();
        ctx.fillStyle = '#64748b';
        ctx.font = '600 9.5px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(String(v), gx - 6, y + 3.5);
      });
      [0, 4, 8, 12].forEach(t => {
        const x = gx + (t / T) * gw;
        ctx.fillStyle = '#64748b';
        ctx.textAlign = 'center';
        ctx.fillText(`t=${t}`, x, gy + gh + 16);
      });

      // Vạch sức chứa K
      const yK = gy + gh - (st.K / yMax) * gh;
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.moveTo(gx, yK); ctx.lineTo(gx + gw, yK); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#b91c1c';
      ctx.font = '800 10px "Be Vietnam Pro", Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`Sức chứa K = ${st.K}`, gx + 8, Math.max(gy + 12, yK - 6));

      // Đường cong J (tiềm năng không giới hạn)
      ctx.strokeStyle = '#ea580c';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      let started = false;
      for (let i = 0; i <= 140; i++) {
        const t = (i / 140) * T;
        const nj = N0 * Math.exp(st.r * t);
        if (nj > yMax * 1.04) break;
        const x = gx + (t / T) * gw;
        const y = gy + gh - (nj / yMax) * gh;
        if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Đường cong S (logistic)
      let ns = N0;
      const dt = T / 140;
      let tHalf = 0, yHalf = gy + gh - (st.K / 2 / yMax) * gh, foundHalf = false;
      ctx.strokeStyle = '#0f766e';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      for (let i = 0; i <= 140; i++) {
        const t = i * dt;
        const x = gx + (t / T) * gw;
        const y = gy + gh - (ns / yMax) * gh;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        if (!foundHalf && ns >= st.K / 2) { tHalf = t; yHalf = y; foundHalf = true; }
        ns += st.r * ns * (1 - ns / st.K) * dt;
      }
      ctx.stroke();

      // Điểm uốn K/2 (khai thác bền vững tối đa)
      if (foundHalf) {
        const xHalf = gx + (tHalf / T) * gw;
        ctx.beginPath();
        ctx.arc(xHalf, yHalf, 7, 0, Math.PI * 2);
        ctx.fillStyle = '#eab308';
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 2;
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#92400e';
        ctx.font = '800 9.8px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`K/2 = ${Math.round(st.K / 2)} (tăng nhanh nhất)`, Math.min(gx + gw - 140, xHalf + 10), yHalf + 4);
      }

      // Chú giải dưới biểu đồ
      ctx.textAlign = 'left';
      ctx.font = '700 10.5px "Be Vietnam Pro", Arial, sans-serif';
      ctx.fillStyle = '#0f766e';
      ctx.fillText('— Logistic chữ S (thực tế)', gx, gy + gh + 32);
      ctx.fillStyle = '#ea580c';
      ctx.fillText('-- Chữ J (không giới hạn)', gx + 190, gy + gh + 32);

      // Thẻ tóm tắt bên phải
      const cx = 562, cy = 18, cw = 180, ch = H - 36;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#0f766e';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(cx, cy, cw, ch, 12);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0f766e';
      ctx.beginPath();
      ctx.roundRect(cx, cy, cw, 34, [12, 12, 0, 0]);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = '800 11.5px "Be Vietnam Pro", Arial, sans-serif';
      ctx.fillText('Thông số quần thể', cx + 12, cy + 21);

      const cards = [
        ['Tốc độ r', st.r.toFixed(2)],
        ['Sức chứa K', `${st.K} cá thể`],
        ['Mức tối ưu K/2', `${Math.round(st.K / 2)} cá thể`],
        ['Cực đại dN/dt', `${Math.round(st.r * st.K / 4)} / kỳ`]
      ];
      cards.forEach(([k, v], i) => {
        const ry = cy + 56 + i * 44;
        ctx.fillStyle = '#64748b';
        ctx.font = '700 9.5px "Be Vietnam Pro", Arial, sans-serif';
        ctx.fillText(k.toUpperCase(), cx + 12, ry);
        ctx.fillStyle = '#0f172a';
        ctx.font = '800 13px "Be Vietnam Pro", Arial, sans-serif';
        ctx.fillText(v, cx + 12, ry + 18);
      });

      if (capEl) capEl.textContent = `Với r = ${st.r.toFixed(2)} và sức chứa K = ${st.K}: tốc độ tăng thực tế đạt cực đại tại N = K/2 = ${Math.round(st.K / 2)} cá thể (mức khai thác bền vững tối đa).`;
    }

    function drawPyramidTab() {
      ctx.fillStyle = '#f2f8f7';
      ctx.fillRect(0, 0, W, H);

      const configs = {
        grow: {
          title: 'Quần thể đang phát triển (Trẻ)',
          trend: 'Số lượng TĂNG mạnh trong tương lai',
          pre: 56, repro: 30, post: 14,
          col: '#0f766e',
          note: 'Đáy rất rộng: nhóm trước sinh sản chiếm ưu thế tuyệt đối → tỉ lệ sinh cao.'
        },
        stable: {
          title: 'Quần thể ổn định',
          trend: 'Số lượng DUY TRÌ tương đối ổn định',
          pre: 36, repro: 36, post: 28,
          col: '#0284c7',
          note: 'Đáy và thân xấp xỉ nhau → số cá thể bổ sung cân bằng với số tử vong.'
        },
        decline: {
          title: 'Quần thể suy thoái (Già)',
          trend: 'Số lượng GIẢM dần (nguy cơ suy thoái)',
          pre: 18, repro: 38, post: 44,
          col: '#ea580c',
          note: 'Đáy thu hẹp: ít cá thể non kế cận → dễ rơi vào già hoá hoặc suy giảm.'
        }
      };
      const cfg = configs[st.pyr] || configs.grow;
      const cx = 240, baseY = H - 46, tierH = 52;

      const tiers = [
        { pct: cfg.pre, lbl: 'Trước sinh sản', fill: '#0f766e', y: baseY - tierH },
        { pct: cfg.repro, lbl: 'Sinh sản', fill: '#0284c7', y: baseY - tierH * 2 - 6 },
        { pct: cfg.post, lbl: 'Sau sinh sản', fill: '#eab308', y: baseY - tierH * 3 - 12 }
      ];

      tiers.forEach(tr => {
        const w = (tr.pct / 60) * 320;
        ctx.fillStyle = tr.fill;
        ctx.beginPath();
        ctx.roundRect(cx - w / 2, tr.y, w, tierH, 8);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.75)';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Trục giữa chia 2 giới
        ctx.beginPath(); ctx.moveTo(cx, tr.y + 4); ctx.lineTo(cx, tr.y + tierH - 4); ctx.stroke();

        ctx.fillStyle = tr.fill === '#eab308' ? '#422006' : '#ffffff';
        ctx.font = '800 11.5px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'center';
        const half = Math.round(tr.pct / 2);
        ctx.fillText(`${half}%`, cx - w / 4, tr.y + tierH / 2 + 4);
        ctx.fillText(`${half}%`, cx + w / 4, tr.y + tierH / 2 + 4);

        // Chú nhãn tầng bên trái/phải
        ctx.fillStyle = '#0f172a';
        ctx.font = '700 10.5px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(tr.lbl, cx + 178, tr.y + tierH / 2 + 4);
      });

      ctx.fillStyle = '#475569';
      ctx.font = '700 10.5px "Be Vietnam Pro", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('♀ Cá thể cái', cx - 64, baseY + 20);
      ctx.fillText('♂ Cá thể đực', cx + 64, baseY + 20);

      // Thẻ nhận định bên phải
      const px = 528, py = 36, pw = 212, ph = H - 72;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = cfg.col;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 12); ctx.fill(); ctx.stroke();

      ctx.fillStyle = cfg.col;
      ctx.font = '800 12.5px "Be Vietnam Pro", Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('PHÂN TÍCH', px + 16, py + 28);
      ctx.fillStyle = '#0f172a';
      ctx.font = '800 13px "Be Vietnam Pro", Arial, sans-serif';
      const w1 = cfg.title.split(' ');
      let l1 = '', y1 = py + 52;
      w1.forEach(w => {
        const t = l1 ? `${l1} ${w}` : w;
        if (ctx.measureText(t).width > pw - 32) { ctx.fillText(l1, px + 16, y1); l1 = w; y1 += 18; }
        else l1 = t;
      });
      if (l1) ctx.fillText(l1, px + 16, y1);

      ctx.fillStyle = '#0f766e';
      ctx.font = '700 11px "Be Vietnam Pro", Arial, sans-serif';
      const wTrend = cfg.trend.split(' ');
      let lt = '', yt = y1 + 24;
      wTrend.forEach(w => {
        const t = lt ? `${lt} ${w}` : w;
        if (ctx.measureText(t).width > pw - 32) { ctx.fillText(lt, px + 16, yt); lt = w; yt += 16; }
        else lt = t;
      });
      if (lt) ctx.fillText(lt, px + 16, yt);

      ctx.fillStyle = '#475569';
      ctx.font = '600 10.5px "Be Vietnam Pro", Arial, sans-serif';
      const w2 = cfg.note.split(' ');
      let l2 = '', y2 = yt + 24;
      w2.forEach(w => {
        const t = l2 ? `${l2} ${w}` : w;
        if (ctx.measureText(t).width > pw - 32) { ctx.fillText(l2, px + 16, y2); l2 = w; y2 += 16; }
        else l2 = t;
      });
      if (l2) ctx.fillText(l2, px + 16, y2);

      if (capEl) capEl.textContent = `${cfg.title}: ${cfg.note}`;
    }

    function drawFish(x, y, marked) {
      if (window.APP_PB_SPRITES) {
        if (marked) window.APP_PB_SPRITES.draw(ctx, 'fish', x, y, 0.92, true, '#fed7aa', '#ea580c', '#9a3412');
        else window.APP_PB_SPRITES.draw(ctx, 'fish', x, y, 0.92, false, '#bae6fd', '#0284c7', '#0c4a6e');
        return;
      }
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = marked ? '#ea580c' : '#0284c7';
      ctx.beginPath(); ctx.ellipse(0, 0, 12, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(-18, -6); ctx.lineTo(-18, 6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(6, -1.8, 1.8, 0, Math.PI * 2); ctx.fill();
      if (marked) {
        ctx.fillStyle = '#fef08a';
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(-2, -1, 3.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }

    function drawMarkTab() {
      ctx.fillStyle = '#f2f8f7';
      ctx.fillRect(0, 0, W, H);

      // Ao cá bên trái
      const px = 22, py = 20, pw = 420, ph = H - 40;
      const wg = ctx.createLinearGradient(0, py, 0, py + ph);
      wg.addColorStop(0, '#bae6fd');
      wg.addColorStop(1, '#0284c7');
      ctx.fillStyle = wg;
      ctx.strokeStyle = '#0369a1';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 22); ctx.fill(); ctx.stroke();

      // Vẽ 24 con cá đại diện (6 con mang dấu cam-vàng)
      for (let i = 0; i < 24; i++) {
        const col = i % 6, row = Math.floor(i / 6);
        const fx = px + 46 + col * 64 + Math.sin(i * 3.1 + st.runs) * 14;
        const fy = py + 48 + row * 52 + Math.cos(i * 2.3 + st.runs) * 10;
        drawFish(fx, fy, i < 6);
      }

      // Chú giải ao
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.beginPath(); ctx.roundRect(px + 14, py + ph - 32, 290, 22, 999); ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 10.5px "Be Vietnam Pro", Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('● Cam có chấm: đã đánh dấu (M)  •  ● Xanh: chưa dấu', px + 24, py + ph - 17);

      // Bảng kết quả bên phải
      const bx = 468, by = 20, bw = 270, bh = H - 40;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#0f766e';
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 12); ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#0f766e';
      ctx.beginPath(); ctx.roundRect(bx, by, bw, 36, [12, 12, 0, 0]); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = '800 12px "Be Vietnam Pro", Arial, sans-serif';
      ctx.fillText('Lincoln–Petersen: N̂ = (M × n) / m', bx + 14, by + 23);

      const estN = Math.round((st.M * st.nSample) / Math.max(1, st.mMarked));
      const errPct = Math.round(((estN - st.trueN) / st.trueN) * 100);
      const rows = [
        ['Số cá đánh dấu (M)', `${st.M} con`, '#ea580c'],
        ['Cỡ mẫu bắt lại (n)', `${st.nSample} con`, '#0284c7'],
        ['Con có dấu bắt lại (m)', `${st.mMarked} con`, '#b45309'],
        ['Kích thước ước tính (N̂)', `${estN} con`, '#0f766e'],
        ['Số cá thật trong ao (N)', `${st.trueN} con`, '#334155']
      ];
      rows.forEach(([k, v, col], i) => {
        const ry = by + 62 + i * 33;
        ctx.fillStyle = '#475569';
        ctx.font = '600 10.8px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(k, bx + 14, ry);
        ctx.fillStyle = col;
        ctx.font = '800 12.5px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(v, bx + bw - 14, ry);
      });

      ctx.fillStyle = Math.abs(errPct) <= 15 ? '#dcfce7' : '#fef3c7';
      ctx.beginPath(); ctx.roundRect(bx + 14, by + bh - 38, bw - 28, 26, 8); ctx.fill();
      ctx.fillStyle = Math.abs(errPct) <= 15 ? '#166534' : '#92400e';
      ctx.font = '800 10.8px "Be Vietnam Pro", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`Sai lệch lấy mẫu: ${errPct >= 0 ? '+' : ''}${errPct}% (lần thử #${Math.max(1, st.runs)})`, bx + bw / 2, by + bh - 21);

      if (capEl) capEl.textContent = `N̂ = (${st.M} × ${st.nSample}) / ${st.mMarked} = ${estN} con (thật: ${st.trueN} con). Bấm nhiều lần để thấy sai số ngẫu nhiên khi lấy mẫu!`;
    }

    function draw() {
      if (st.tab === 'growth') drawGrowthTab();
      else if (st.tab === 'pyramid') drawPyramidTab();
      else drawMarkTab();
    }

    function renderSub() {
      if (!subEl) return;
      if (st.tab === 'growth') {
        subEl.innerHTML = `
          <label class="pb-inline-lbl">r = <strong>${st.r.toFixed(2)}</strong>
            <input type="range" min="0.2" max="1.0" step="0.05" value="${st.r}" data-b24-r style="width:92px" />
          </label>
          <label class="pb-inline-lbl">K = <strong>${st.K}</strong>
            <input type="range" min="200" max="1000" step="50" value="${st.K}" data-b24-k style="width:96px" />
          </label>
        `;
        const rr = subEl.querySelector('[data-b24-r]');
        const rk = subEl.querySelector('[data-b24-k]');
        if (rr) rr.oninput = () => { st.r = Number(rr.value); renderSub(); draw(); };
        if (rk) rk.oninput = () => { st.K = Number(rk.value); renderSub(); draw(); };
      } else if (st.tab === 'pyramid') {
        subEl.innerHTML = `<div class="pb-org-switch">
          <button type="button" class="pb-org-btn ${st.pyr === 'grow' ? 'active' : ''}" data-b24-pyr="grow">Đang phát triển</button>
          <button type="button" class="pb-org-btn ${st.pyr === 'stable' ? 'active' : ''}" data-b24-pyr="stable">Ổn định</button>
          <button type="button" class="pb-org-btn ${st.pyr === 'decline' ? 'active' : ''}" data-b24-pyr="decline">Suy thoái</button>
        </div>`;
        subEl.querySelectorAll('[data-b24-pyr]').forEach(b => {
          b.onclick = () => { st.pyr = b.dataset.b24Pyr; renderSub(); draw(); };
        });
      } else {
        subEl.innerHTML = `
          <button type="button" class="pb-org-btn active" data-b24-sample>🎣 Bắt mẫu n = ${st.nSample}</button>
          <span class="pb-inline-lbl">M = ${st.M} đã đánh dấu • N thật = ${st.trueN}</span>
        `;
        const sb = subEl.querySelector('[data-b24-sample]');
        if (sb) sb.onclick = sampleFish;
      }
      wrap.querySelectorAll('[data-b24-tab]').forEach(b => b.classList.toggle('active', b.dataset.b24Tab === st.tab));
    }

    wrap.querySelectorAll('[data-b24-tab]').forEach(b => {
      b.onclick = () => { st.tab = b.dataset.b24Tab; renderSub(); draw(); };
    });
    renderSub();
    draw();
  }

  // ===== BÀI 26: QUẦN XÃ SINH VẬT (LOTKA–VOLTERRA & QUAN HỆ +/−/0) =====
  function renderCommunitySimMarkup(p, isZoom) {
    return `
      <div class="pb-sim-card pb-sim-b26 ${isZoom ? 'is-zoom' : ''}" id="${p}-wrap">
        <div class="pb-sim-head">
          <span class="pb-sim-title-pill">🐇 Quần xã sinh vật</span>
          <div class="pb-sim-head-actions">
            <button type="button" class="pb-seg-btn active" data-b26-tab="lv">Thỏ – Cáo</button>
            <button type="button" class="pb-seg-btn" data-b26-tab="rel">Quan hệ +/−/0</button>
            ${isZoom ? '' : `<button type="button" class="pb-diagram-zoom-btn pb-nowrap-btn" data-pb-sim-zoom="b26">🔍 Phóng to</button>`}
          </div>
        </div>
        <div class="pb-sim-subrow" id="${p}-b26-sub"></div>
        <div class="pb-sim-stage">
          <canvas id="${p}-canvas" width="760" height="${isZoom ? 330 : 284}"></canvas>
        </div>
        <div class="pb-step-caption" id="${p}-cap"></div>
      </div>
    `;
  }

  function mountCommunitySim(cid, isZoom = false) {
    const wrap = document.getElementById(`${cid}-wrap`);
    if (!wrap) return;
    const canvas = document.getElementById(`${cid}-canvas`);
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const subEl = document.getElementById(`${cid}-b26-sub`);
    const capEl = document.getElementById(`${cid}-cap`);
    if (!savedStates.b26) {
      savedStates.b26 = { tab: 'lv', alpha: 1.0, beta: 0.04, rel: 'cong_sinh' };
    }
    const st = savedStates.b26;

    function solveLV() {
      const a = st.alpha, b = st.beta, d = 0.02, g = 0.65;
      let x = 40, y = 12;
      const dt = 0.04, steps = 550;
      const xs = [], ys = [];
      for (let i = 0; i <= steps; i++) {
        xs.push(x); ys.push(y);
        const dx1 = (a * x - b * x * y);
        const dy1 = (d * x * y - g * y);
        const mx = Math.max(1, x + dx1 * dt * 0.5);
        const my = Math.max(1, y + dy1 * dt * 0.5);
        x = Math.max(2, Math.min(180, x + (a * mx - b * mx * my) * dt));
        y = Math.max(1, Math.min(140, y + (d * mx * my - g * my) * dt));
      }
      return { xs, ys };
    }

    function drawLVTab() {
      ctx.fillStyle = '#f2f8f7';
      ctx.fillRect(0, 0, W, H);
      const { xs, ys } = solveLV();
      const maxV = Math.max(80, ...xs, ...ys);

      const gx = 54, gy = 30, gw = 490, gh = H - 78;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(gx - 34, gy - 12, gw + 52, gh + 52, 12); ctx.fill(); ctx.stroke();

      [0, 0.25, 0.5, 0.75, 1].forEach(f => {
        const y = gy + gh - f * gh;
        ctx.strokeStyle = '#e2e8f0';
        ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx + gw, y); ctx.stroke();
        ctx.fillStyle = '#64748b';
        ctx.font = '600 9.5px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(String(Math.round(f * maxV)), gx - 6, y + 3.5);
      });

      // Sóng Thỏ (#0f766e)
      ctx.strokeStyle = '#0f766e'; ctx.lineWidth = 2.8;
      ctx.beginPath();
      xs.forEach((v, i) => {
        const px = gx + (i / xs.length) * gw;
        const py = gy + gh - (v / maxV) * gh;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
      ctx.stroke();

      // Sóng Cáo (#ea580c)
      ctx.strokeStyle = '#ea580c'; ctx.lineWidth = 2.6;
      ctx.beginPath();
      ys.forEach((v, i) => {
        const px = gx + (i / ys.length) * gw;
        const py = gy + gh - (v / maxV) * gh;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.font = '700 10.5px "Be Vietnam Pro", Arial, sans-serif';
      ctx.fillStyle = '#0f766e'; ctx.fillText('● Con mồi (Thỏ)', gx, gy + gh + 28);
      ctx.fillStyle = '#ea580c'; ctx.fillText('● Vật ăn thịt (Cáo)', gx + 132, gy + gh + 28);
      ctx.fillStyle = '#475569'; ctx.fillText('→ Thời gian (lệch pha chu kì)', gx + 280, gy + gh + 28);

      // Thẻ tóm tắt bên phải
      const bx = 576, by = 18, bw = 166, bh = H - 36;
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#0f766e'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0f766e';
      ctx.beginPath(); ctx.roundRect(bx, by, bw, 34, [12, 12, 0, 0]); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '800 11px "Be Vietnam Pro", Arial, sans-serif';
      ctx.fillText('Động thái cân bằng', bx + 12, by + 21);

      const maxR = Math.round(Math.max(...xs));
      const minR = Math.round(Math.min(...xs));
      const maxF = Math.round(Math.max(...ys));
      const rows = [
        ['Thỏ cao nhất', `${maxR} con`, '#0f766e'],
        ['Thỏ thấp nhất', `${minR} con`, '#0284c7'],
        ['Cáo cao nhất', `${maxF} con`, '#ea580c'],
        ['Khống chế SH', 'Tự cân bằng', '#15803d']
      ];
      rows.forEach(([k, v, c], i) => {
        const ry = by + 50 + i * 38;
        ctx.fillStyle = '#64748b'; ctx.font = '700 9.5px "Be Vietnam Pro", Arial, sans-serif';
        ctx.fillText(k, bx + 12, ry);
        ctx.fillStyle = c; ctx.font = '800 12.5px "Be Vietnam Pro", Arial, sans-serif';
        ctx.fillText(v, bx + 12, ry + 16);
      });
      if (window.APP_PB_SPRITES) {
        window.APP_PB_SPRITES.draw(ctx, 'rabbit', bx + 48, by + bh - 20, 0.62);
        window.APP_PB_SPRITES.draw(ctx, 'fox', bx + 118, by + bh - 20, 0.62);
      }

      if (capEl) capEl.textContent = 'Đỉnh đàn Cáo luôn đến SAU đỉnh đàn Thỏ (dao động lệch pha): Thỏ tăng → thức ăn dồi dào → Cáo tăng → Cáo săn mạnh làm Thỏ giảm → Cáo giảm theo.';
    }

    const RELS = {
      cong_sinh: { name: 'Cộng sinh', group: 'HỖ TRỢ (bắt buộc)', sym: ['+', '+'], col: '#15803d', bg: '#dcfce7', desc: 'Cả hai loài đều có lợi và phải sống gắn bó chặt chẽ.', ex: 'Nấm & tảo (địa y); vi khuẩn Rhizobium & rễ cây họ Đậu.' },
      hop_tac: { name: 'Hợp tác', group: 'HỖ TRỢ (không BB)', sym: ['+', '+'], col: '#0f766e', bg: '#ccfbf1', desc: 'Cả hai loài đều có lợi nhưng có thể tách sống độc lập.', ex: 'Chim sáo bắt rận cho trâu; cò và cá; ong thụ phấn hoa.' },
      hoi_sinh: { name: 'Hội sinh', group: 'HỖ TRỢ', sym: ['+', '0'], col: '#0284c7', bg: '#e0f2fe', desc: 'Một loài hưởng lợi, loài kia không lợi cũng không hại.', ex: 'Phong lan bám thân cây gỗ lớn; cá ép bám thân cá mập.' },
      canh_tranh: { name: 'Cạnh tranh', group: 'ĐỐI KHÁNG', sym: ['−', '−'], col: '#b45309', bg: '#fef3c7', desc: 'Hai loài tranh giành thức ăn, ánh sáng hoặc nơi ở → cả hai cùng bị ảnh hưởng.', ex: 'Cỏ dại và lúa trên ruộng; sư tử và linh cẩu tranh mồi.' },
      ki_sinh: { name: 'Kí sinh – vật chủ', group: 'ĐỐI KHÁNG', sym: ['+', '−'], col: '#ea580c', bg: '#ffedd5', desc: 'Loài kí sinh sống nhờ và hút dinh dưỡng của vật chủ (thường không giết ngay).', ex: 'Giun đũa kí sinh ruột người; dây tơ hồng bám cây bụi.' },
      an_thit: { name: 'Sinh vật ăn sinh vật', group: 'ĐỐI KHÁNG', sym: ['+', '−'], col: '#dc2626', bg: '#fee2e2', desc: 'Loài này sử dụng loài kia làm thức ăn trực tiếp (khống chế sinh học).', ex: 'Cáo ăn thỏ; chim sâu ăn sâu hại; cây bắt ruồi ăn côn trùng.' },
      uc_che: { name: 'Ức chế – cảm nhiễm', group: 'ĐỐI KHÁNG', sym: ['0', '−'], col: '#64748b', bg: '#f1f5f9', desc: 'Một loài vô tình tiết chất gây hại cho loài khác mà không thu lợi trực tiếp.', ex: 'Tảo giáp nở hoa (thuỷ triều đỏ) tiết độc tố làm chết cá.' }
    };

    function drawRelTab() {
      ctx.fillStyle = '#f2f8f7';
      ctx.fillRect(0, 0, W, H);
      const r = RELS[st.rel] || RELS.cong_sinh;

      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = r.col; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.roundRect(36, 26, W - 72, H - 52, 16); ctx.fill(); ctx.stroke();

      ctx.fillStyle = r.bg;
      ctx.beginPath(); ctx.roundRect(36, 26, W - 72, 54, [16, 16, 0, 0]); ctx.fill();
      ctx.fillStyle = r.col; ctx.font = '800 18px "Be Vietnam Pro", Arial, sans-serif';
      ctx.textAlign = 'left'; ctx.fillText(r.name, 60, 60);
      ctx.font = '800 11px "Be Vietnam Pro", Arial, sans-serif';
      ctx.textAlign = 'right'; ctx.fillText(r.group, W - 60, 58);

      // 2 vòng biểu tượng Loài A & Loài B kèm hình 3D-shaded loài thật!
      const pairSpr = {
        cong_sinh: ['mushroom', 'algae', 'Nấm', 'Tảo'],
        hop_tac: ['buffalo', 'bird', 'Trâu', 'Chim sáo'],
        hoi_sinh: ['orchid', 'tree', 'Phong lan', 'Cây gỗ'],
        canh_tranh: ['algae', 'algae', 'Cỏ dại', 'Cây lúa'],
        ki_sinh: ['worm', 'buffalo', 'Giun đũa', 'Vật chủ'],
        an_thit: ['fox', 'rabbit', 'Cáo', 'Thỏ'],
        uc_che: ['redTide', 'fish', 'Tảo giáp', 'Cá biển']
      };
      const ps = pairSpr[st.rel] || pairSpr.cong_sinh;
      const drawBadge = (x, label, s, spKey) => {
        const sCol = s === '+' ? '#15803d' : (s === '−' ? '#dc2626' : '#475569');
        const sBg = s === '+' ? '#dcfce7' : (s === '−' ? '#fee2e2' : '#e2e8f0');
        ctx.beginPath(); ctx.arc(x, 140, 42, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = sCol; ctx.lineWidth = 3; ctx.stroke();
        if (window.APP_PB_SPRITES) window.APP_PB_SPRITES.draw(ctx, spKey, x, 138, 1.06);
        // Huy hiệu +/- góc trên phải vòng tròn
        ctx.beginPath(); ctx.arc(x + 30, 108, 15, 0, Math.PI * 2);
        ctx.fillStyle = sBg; ctx.fill(); ctx.strokeStyle = sCol; ctx.lineWidth = 2.2; ctx.stroke();
        ctx.fillStyle = sCol; ctx.font = '800 18px Arial, sans-serif';
        ctx.textAlign = 'center'; ctx.fillText(s, x + 30, 114);
        ctx.fillStyle = '#0f172a'; ctx.font = '800 11.2px "Be Vietnam Pro", Arial, sans-serif';
        ctx.fillText(label, x, 198);
      };
      drawBadge(240, ps[2], r.sym[0], ps[0]);
      ctx.fillStyle = '#94a3b8'; ctx.font = '800 22px Arial'; ctx.textAlign = 'center'; ctx.fillText('⇄', W / 2, 146);
      drawBadge(W - 240, ps[3], r.sym[1], ps[1]);

      ctx.fillStyle = '#0f172a'; ctx.font = '700 12.5px "Be Vietnam Pro", Arial, sans-serif';
      ctx.textAlign = 'center'; ctx.fillText(r.desc, W / 2, 224);
      ctx.fillStyle = '#0f766e'; ctx.font = '700 11.5px "Be Vietnam Pro", Arial, sans-serif';
      ctx.fillText(`Ví dụ: ${r.ex}`, W / 2, 246);

      if (capEl) capEl.textContent = `${r.name} (${r.sym[0]} / ${r.sym[1]}) — ${r.ex}`;
    }

    function draw() { if (st.tab === 'lv') drawLVTab(); else drawRelTab(); }
    function renderSub() {
      if (!subEl) return;
      if (st.tab === 'lv') {
        subEl.innerHTML = `
          <label class="pb-inline-lbl">Sinh sản thỏ: <strong>${st.alpha.toFixed(1)}</strong>
            <input type="range" min="0.5" max="1.6" step="0.1" value="${st.alpha}" data-b26-a style="width:86px" />
          </label>
          <label class="pb-inline-lbl">Cáo săn mồi: <strong>${st.beta.toFixed(2)}</strong>
            <input type="range" min="0.02" max="0.08" step="0.01" value="${st.beta}" data-b26-b style="width:86px" />
          </label>
        `;
        const ra = subEl.querySelector('[data-b26-a]');
        const rb = subEl.querySelector('[data-b26-b]');
        if (ra) ra.oninput = () => { st.alpha = Number(ra.value); renderSub(); draw(); };
        if (rb) rb.oninput = () => { st.beta = Number(rb.value); renderSub(); draw(); };
      } else {
        const keys = [['cong_sinh','Cộng sinh'],['hop_tac','Hợp tác'],['hoi_sinh','Hội sinh'],['canh_tranh','Cạnh tranh'],['ki_sinh','Kí sinh'],['an_thit','SV ăn SV'],['uc_che','Ức chế']];
        subEl.innerHTML = `<div class="pb-org-switch">${keys.map(([k, lbl]) =>
          `<button type="button" class="pb-org-btn ${st.rel === k ? 'active' : ''}" data-b26-r="${k}">${lbl}</button>`
        ).join('')}</div>`;
        subEl.querySelectorAll('[data-b26-r]').forEach(b => {
          b.onclick = () => { st.rel = b.dataset.b26R; renderSub(); draw(); };
        });
      }
      wrap.querySelectorAll('[data-b26-tab]').forEach(b => b.classList.toggle('active', b.dataset.b26Tab === st.tab));
    }
    wrap.querySelectorAll('[data-b26-tab]').forEach(b => {
      b.onclick = () => { st.tab = b.dataset.b26Tab; renderSub(); draw(); };
    });
    renderSub(); draw();
  }

  // ===== BÀI 29: THÁP NĂNG LƯỢNG 10% & LƯỚI THỨC ĂN / TÍCH TỤ SINH HỌC =====
  function renderEnergySimMarkup(p, isZoom) {
    return `
      <div class="pb-sim-card pb-sim-b29 ${isZoom ? 'is-zoom' : ''}" id="${p}-wrap">
        <div class="pb-sim-head">
          <span class="pb-sim-title-pill">⚡ Năng lượng &amp; Lưới</span>
          <div class="pb-sim-head-actions">
            <button type="button" class="pb-seg-btn active" data-b29-tab="pyr">Tháp năng lượng</button>
            <button type="button" class="pb-seg-btn" data-b29-tab="web">Lưới &amp; DDT</button>
            ${isZoom ? '' : `<button type="button" class="pb-diagram-zoom-btn pb-nowrap-btn" data-pb-sim-zoom="b29">🔍 Phóng to</button>`}
          </div>
        </div>
        <div class="pb-sim-subrow" id="${p}-b29-sub"></div>
        <div class="pb-sim-stage">
          <canvas id="${p}-canvas" width="760" height="${isZoom ? 330 : 284}"></canvas>
        </div>
        <div class="pb-step-caption" id="${p}-cap"></div>
      </div>
    `;
  }

  function mountEnergySim(cid, isZoom = false) {
    const wrap = document.getElementById(`${cid}-wrap`);
    if (!wrap) return;
    const canvas = document.getElementById(`${cid}-canvas`);
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const subEl = document.getElementById(`${cid}-b29-sub`);
    const capEl = document.getElementById(`${cid}-cap`);
    if (!savedStates.b29) savedStates.b29 = { tab: 'pyr', eff: 10, e1: 10000, ddt: true };
    const st = savedStates.b29;

    function drawPyrTab() {
      ctx.fillStyle = '#f2f8f7'; ctx.fillRect(0, 0, W, H);
      const eff = st.eff / 100;
      const e1 = st.e1, e2 = e1 * eff, e3 = e2 * eff, e4 = e3 * eff;
      const tiers = [
        { lbl: 'Bậc 1 • SV Sản xuất (Cỏ, tảo)', val: e1, w: 410, col: '#15803d', y: 204 },
        { lbl: 'Bậc 2 • TT bậc 1 (Thỏ, châu chấu)', val: e2, w: 300, col: '#0f766e', y: 148 },
        { lbl: 'Bậc 3 • TT bậc 2 (Rắn, cá lớn)', val: e3, w: 204, col: '#0284c7', y: 92 },
        { lbl: 'Bậc 4 • TT bậc 3 (Đại bàng)', val: e4, w: 120, col: '#ea580c', y: 36 }
      ];
      const cx = 250;
      const pyrSpr = ['algae', 'rabbit', 'lizard', 'eagle'];
      tiers.forEach((tr, i) => {
        ctx.fillStyle = tr.col;
        ctx.beginPath(); ctx.roundRect(cx - tr.w / 2, tr.y, tr.w, 46, 8); ctx.fill();
        if (window.APP_PB_SPRITES) window.APP_PB_SPRITES.draw(ctx, pyrSpr[i], 470, tr.y + 23, 0.72);
        ctx.fillStyle = '#ffffff'; ctx.font = '800 12.5px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'center';
        const fmt = tr.val >= 100 ? Math.round(tr.val).toLocaleString('vi-VN') : tr.val.toFixed(1);
        ctx.fillText(`${fmt} kcal`, cx, tr.y + 27);
        ctx.fillStyle = '#0f172a'; ctx.font = '700 10.5px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(tr.lbl, 502, tr.y + 20);
        if (i > 0) {
          ctx.fillStyle = '#dc2626'; ctx.font = '700 9.6px "Be Vietnam Pro", Arial, sans-serif';
          ctx.fillText(`Hao hụt nhiệt: ${100 - st.eff}%`, 502, tr.y + 36);
        } else {
          ctx.fillStyle = '#15803d'; ctx.font = '700 9.6px "Be Vietnam Pro", Arial, sans-serif';
          ctx.fillText('Cố định năng lượng Mặt Trời', 502, tr.y + 36);
        }
      });

      if (capEl) capEl.textContent = `Hiệu suất H = ${st.eff}%/bậc: từ ${e1.toLocaleString('vi-VN')} kcal ở SV sản xuất chỉ còn ${e4 >= 1 ? e4.toFixed(1) : e4.toFixed(2)} kcal tới bậc 4 — nên chuỗi thức ăn luôn ngắn!`;
    }

    function drawWebTab() {
      ctx.fillStyle = '#f2f8f7'; ctx.fillRect(0, 0, W, H);
      const nodes = [
        { x: 108, y: 142, lbl: 'Nước / Tảo', sp: 'algae', lvl: '1×', bg: '#dcfce7', bd: '#15803d' },
        { x: 278, y: 78, lbl: 'ĐV phù du', sp: 'shrimp', lvl: '50×', bg: '#e0f2fe', bd: '#0284c7' },
        { x: 278, y: 206, lbl: 'Ốc nước', sp: 'snail', lvl: '40×', bg: '#e0f2fe', bd: '#0284c7' },
        { x: 468, y: 142, lbl: 'Cá lớn', sp: 'fish', lvl: '800×', bg: '#fef3c7', bd: '#d97706' },
        { x: 648, y: 142, lbl: 'Đại bàng', sp: 'eagle', lvl: '10 000×', bg: st.ddt ? '#fee2e2' : '#ffedd5', bd: st.ddt ? '#dc2626' : '#ea580c' }
      ];
      const edges = [[0,1],[0,2],[1,3],[2,3],[3,4]];
      edges.forEach(([a, b]) => {
        ctx.strokeStyle = st.ddt ? '#dc2626' : '#0f766e';
        ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(nodes[a].x, nodes[a].y); ctx.lineTo(nodes[b].x, nodes[b].y); ctx.stroke();
      });
      nodes.forEach(n => {
        ctx.fillStyle = n.bg; ctx.strokeStyle = n.bd; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.roundRect(n.x - 56, n.y - 40, 112, 80, 12); ctx.fill(); ctx.stroke();
        if (window.APP_PB_SPRITES) window.APP_PB_SPRITES.draw(ctx, n.sp, n.x, n.y - 12, 0.92);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#0f172a'; ctx.font = '800 10.5px "Be Vietnam Pro", Arial, sans-serif';
        ctx.fillText(n.lbl, n.x, n.y + 18);
        if (st.ddt) {
          ctx.fillStyle = '#dc2626'; ctx.font = '800 10px "Be Vietnam Pro", Arial, sans-serif';
          ctx.fillText(`DDT: ${n.lvl}`, n.x, n.y + 33);
        }
      });

      if (capEl) capEl.textContent = st.ddt
        ? 'Khuếch đại sinh học: DDT không phân huỷ được → tích tụ tăng vọt tới 10 000× ở đại bàng đỉnh chuỗi!'
        : 'Bật công tắc 🧪 Nhiễm độc DDT để quan sát sự tích tụ chất độc qua các bậc dinh dưỡng.';
    }

    function draw() { if (st.tab === 'pyr') drawPyrTab(); else drawWebTab(); }
    function renderSub() {
      if (!subEl) return;
      if (st.tab === 'pyr') {
        subEl.innerHTML = `
          <label class="pb-inline-lbl">Hiệu suất H: <strong>${st.eff}%</strong>
            <input type="range" min="5" max="20" step="1" value="${st.eff}" data-b29-eff style="width:98px" />
          </label>
          <div class="pb-org-switch">
            ${[10000, 50000].map(v => `<button type="button" class="pb-org-btn ${st.e1 === v ? 'active' : ''}" data-b29-e1="${v}">E₁=${(v/1000)}k</button>`).join('')}
          </div>
        `;
        const re = subEl.querySelector('[data-b29-eff]');
        if (re) re.oninput = () => { st.eff = Number(re.value); renderSub(); draw(); };
        subEl.querySelectorAll('[data-b29-e1]').forEach(b => { b.onclick = () => { st.e1 = Number(b.dataset.b29E1); renderSub(); draw(); }; });
      } else {
        subEl.innerHTML = `<button type="button" class="pb-org-btn ${st.ddt ? 'active' : ''}" data-b29-ddt>${st.ddt ? '🧪 Nhiễm độc DDT: BẬT' : '🧪 Nhiễm độc DDT: TẮT'}</button>`;
        const db = subEl.querySelector('[data-b29-ddt]');
        if (db) db.onclick = () => { st.ddt = !st.ddt; renderSub(); draw(); };
      }
      wrap.querySelectorAll('[data-b29-tab]').forEach(b => b.classList.toggle('active', b.dataset.b29Tab === st.tab));
    }
    wrap.querySelectorAll('[data-b29-tab]').forEach(b => {
      b.onclick = () => { st.tab = b.dataset.b29Tab; renderSub(); draw(); };
    });
    renderSub(); draw();
  }

  // ===== BÀI 31: CHU TRÌNH CARBON & NITƠ TƯƠNG TÁC =====
  function renderCyclesSimMarkup(p, isZoom) {
    return `
      <div class="pb-sim-card pb-sim-b31 ${isZoom ? 'is-zoom' : ''}" id="${p}-wrap">
        <div class="pb-sim-head">
          <span class="pb-sim-title-pill">🌍 Chu trình C &amp; N</span>
          <div class="pb-sim-head-actions">
            <button type="button" class="pb-seg-btn active" data-b31-tab="c">Carbon (CO₂)</button>
            <button type="button" class="pb-seg-btn" data-b31-tab="n">Nitơ (N₂)</button>
            ${isZoom ? '' : `<button type="button" class="pb-diagram-zoom-btn pb-nowrap-btn" data-pb-sim-zoom="b31">🔍 Phóng to</button>`}
          </div>
        </div>
        <div class="pb-sim-subrow" id="${p}-b31-sub"></div>
        <div class="pb-sim-stage">
          <canvas id="${p}-canvas" width="760" height="${isZoom ? 330 : 284}"></canvas>
        </div>
        <div class="pb-step-caption" id="${p}-cap"></div>
      </div>
    `;
  }

  function mountCyclesSim(cid, isZoom = false) {
    const wrap = document.getElementById(`${cid}-wrap`);
    if (!wrap) return;
    const canvas = document.getElementById(`${cid}-canvas`);
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const subEl = document.getElementById(`${cid}-b31-sub`);
    const capEl = document.getElementById(`${cid}-cap`);
    if (!savedStates.b31) savedStates.b31 = { tab: 'c', fossil: true, excessN: false };
    const st = savedStates.b31;

    function box(x, y, w, h, title, sub, bg, bd, col) {
      ctx.fillStyle = bg; ctx.strokeStyle = bd; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = col; ctx.font = '800 11.5px "Be Vietnam Pro", Arial, sans-serif';
      ctx.textAlign = 'center'; ctx.fillText(title, x + w / 2, y + h / 2 - 2);
      if (sub) { ctx.fillStyle = '#334155'; ctx.font = '600 9.6px "Be Vietnam Pro", Arial, sans-serif'; ctx.fillText(sub, x + w / 2, y + h / 2 + 14); }
    }
    function arrow(x1, y1, x2, y2, col, lbl, lx, ly) {
      ctx.strokeStyle = col; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      const ang = Math.atan2(y2 - y1, x2 - x1);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - 9 * Math.cos(ang - 0.4), y2 - 9 * Math.sin(ang - 0.4));
      ctx.lineTo(x2 - 9 * Math.cos(ang + 0.4), y2 - 9 * Math.sin(ang + 0.4));
      ctx.closePath(); ctx.fill();
      if (lbl) {
        ctx.fillStyle = '#0f172a'; ctx.font = '700 9.5px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'center'; ctx.fillText(lbl, lx, ly);
      }
    }

    function drawCarbonTab() {
      ctx.fillStyle = st.fossil ? '#fff7ed' : '#f2f8f7';
      ctx.fillRect(0, 0, W, H);
      box(260, 18, 240, 54, 'Khí quyển CO₂', st.fossil ? '≈ 425 ppm (TĂNG CAO!)' : '≈ 280 ppm (Cân bằng)', st.fossil ? '#fee2e2' : '#e0f2fe', st.fossil ? '#dc2626' : '#0284c7', st.fossil ? '#991b1b' : '#075985');
      box(34, 146, 184, 62, 'Rừng & Thực vật', 'Hấp thụ CO₂ quang hợp', '#dcfce7', '#15803d', '#14532d');
      box(290, 146, 180, 62, 'Động vật & SV PG', 'Hô hấp trả CO₂', '#fef3c7', '#d97706', '#92400e');
      box(544, 146, 182, 62, 'Đại dương', st.fossil ? 'Axit hoá nhẹ!' : 'Trao đổi cân bằng', '#e0f2fe', '#0284c7', '#075985');
      box(260, 228, 240, 42, 'Nhiên liệu hoá thạch', 'Than đá, dầu mỏ, khí đốt', '#e2e8f0', '#475569', '#0f172a');
      if (window.APP_PB_SPRITES) {
        window.APP_PB_SPRITES.draw(ctx, 'tree', 62, 134, 0.85);
        window.APP_PB_SPRITES.draw(ctx, 'rabbit', 320, 134, 0.72);
        window.APP_PB_SPRITES.draw(ctx, 'mushroom', 438, 134, 0.72);
        window.APP_PB_SPRITES.draw(ctx, 'wave', 694, 134, 0.72);
        if (st.fossil) window.APP_PB_SPRITES.draw(ctx, 'factory', 536, 246, 0.72);
      }

      arrow(280, 72, 140, 146, '#15803d', 'Quang hợp', 180, 100);
      arrow(218, 177, 290, 177, '#0f766e', 'Ăn', 254, 169);
      arrow(380, 146, 380, 72, '#d97706', 'Hô hấp', 410, 114);
      arrow(480, 72, 620, 146, '#0284c7', 'Hoà tan CO₂', 580, 100);
      if (st.fossil) {
        arrow(500, 244, 500, 72, '#dc2626', 'ĐỐT HOÁ THẠCH (+CO₂!)', 632, 236);
      }

      if (capEl) capEl.textContent = st.fossil
        ? 'Khi đốt nhiên liệu hoá thạch: giải phóng nhanh CO₂ tích tụ hàng triệu năm → tăng hiệu ứng nhà kính (~425 ppm) & axit hoá đại dương.'
        : 'Khi cân bằng tự nhiên: quang hợp và đại dương giữ ổn định CO₂ khí quyển quanh ~280 ppm.';
    }

    function drawNitrogenTab() {
      ctx.fillStyle = st.excessN ? '#fef3c7' : '#f2f8f7';
      ctx.fillRect(0, 0, W, H);
      box(256, 18, 248, 52, 'Khí quyển N₂ (~78%)', 'Cây KHÔNG hấp thụ trực tiếp!', '#e0f2fe', '#0284c7', '#075985');
      box(34, 134, 188, 62, 'Cố định đạm', 'Rhizobium: N₂ → NH₄⁺', '#dcfce7', '#15803d', '#14532d');
      box(288, 134, 184, 62, 'Đất (NH₄⁺ / NO₃⁻)', 'Nitrat hoá → Cây dùng', '#f0fdfa', '#0f766e', '#0f766e');
      box(538, 134, 186, 62, 'Thực vật & ĐV', 'Protein, DNA, RNA', '#dcfce7', '#15803d', '#14532d');
      box(288, 224, 184, 46, st.excessN ? 'Ao hồ PHÚ DƯỠNG!' : 'Ao hồ sạch', st.excessN ? 'Tảo nở hoa, thiếu O₂' : 'Cân bằng dinh dưỡng', st.excessN ? '#fee2e2' : '#e0f2fe', st.excessN ? '#dc2626' : '#0284c7', st.excessN ? '#991b1b' : '#075985');
      if (window.APP_PB_SPRITES) {
        window.APP_PB_SPRITES.draw(ctx, 'rootNodule', 62, 122, 0.92);
        window.APP_PB_SPRITES.draw(ctx, 'tree', 694, 122, 0.78);
        window.APP_PB_SPRITES.draw(ctx, st.excessN ? 'redTide' : 'wave', 260, 246, 0.78);
      }

      arrow(280, 70, 130, 134, '#15803d', 'Cố định đạm', 176, 94);
      arrow(220, 165, 288, 165, '#0f766e', 'NH₄⁺', 254, 156);
      arrow(472, 165, 538, 165, '#15803d', 'Hấp thụ', 505, 156);
      arrow(380, 134, 380, 70, '#ea580c', 'Phản nitrat (N₂)', 438, 108);
      if (st.excessN) {
        arrow(380, 196, 380, 224, '#dc2626', 'Rửa trôi!', 428, 214);
      }

      if (capEl) capEl.textContent = st.excessN
        ? 'Bón thừa phân đạm hoá học → NO₃⁻/NH₄⁺ rửa trôi xuống ao hồ gây phú dưỡng hoá, tảo nở hoa và làm cá chết ngạt!'
        : 'Nhờ vi khuẩn cố định đạm (N₂ → NH₄⁺) và nitrat hoá (→ NO₃⁻), cây hấp thụ được đạm để tổng hợp protein và DNA.';
    }

    function draw() { if (st.tab === 'c') drawCarbonTab(); else drawNitrogenTab(); }
    function renderSub() {
      if (!subEl) return;
      if (st.tab === 'c') {
        subEl.innerHTML = `<button type="button" class="pb-org-btn ${st.fossil ? 'active' : ''}" data-b31-f>${st.fossil ? '🏭 Đốt hoá thạch: BẬT' : '🏭 Đốt hoá thạch: TẮT'}</button>`;
        const fb = subEl.querySelector('[data-b31-f]');
        if (fb) fb.onclick = () => { st.fossil = !st.fossil; renderSub(); draw(); };
      } else {
        subEl.innerHTML = `<button type="button" class="pb-org-btn ${st.excessN ? 'active' : ''}" data-b31-n>${st.excessN ? '⚗️ Bón thừa đạm: BẬT' : '⚗️ Bón thừa đạm: TẮT'}</button>`;
        const nb = subEl.querySelector('[data-b31-n]');
        if (nb) nb.onclick = () => { st.excessN = !st.excessN; renderSub(); draw(); };
      }
      wrap.querySelectorAll('[data-b31-tab]').forEach(b => b.classList.toggle('active', b.dataset.b31Tab === st.tab));
    }
    wrap.querySelectorAll('[data-b31-tab]').forEach(b => {
      b.onclick = () => { st.tab = b.dataset.b31Tab; renderSub(); draw(); };
    });
    renderSub(); draw();
  }

  // ===== BÀI 34: DẤU CHÂN SINH THÁI & KỊCH BẢN BỀN VỮNG 2025–2050 =====
  function renderFootprintSimMarkup(p, isZoom) {
    return `
      <div class="pb-sim-card pb-sim-b34 ${isZoom ? 'is-zoom' : ''}" id="${p}-wrap">
        <div class="pb-sim-head">
          <span class="pb-sim-title-pill">🌱 Dấu chân sinh thái</span>
          <div class="pb-sim-head-actions">
            <button type="button" class="pb-org-btn" data-b34-preset="bau">Hiện trạng</button>
            <button type="button" class="pb-org-btn active" data-b34-preset="netzero">Net Zero 2050</button>
            ${isZoom ? '' : `<button type="button" class="pb-diagram-zoom-btn pb-nowrap-btn" data-pb-sim-zoom="b34">🔍 Phóng to</button>`}
          </div>
        </div>
        <div class="pb-sim-subrow" id="${p}-b34-sub"></div>
        <div class="pb-sim-stage">
          <canvas id="${p}-canvas" width="760" height="${isZoom ? 320 : 276}"></canvas>
        </div>
        <div class="pb-step-caption" id="${p}-cap"></div>
      </div>
    `;
  }

  function mountFootprintSim(cid, isZoom = false) {
    const wrap = document.getElementById(`${cid}-wrap`);
    if (!wrap) return;
    const canvas = document.getElementById(`${cid}-canvas`);
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const subEl = document.getElementById(`${cid}-b34-sub`);
    const capEl = document.getElementById(`${cid}-cap`);
    if (!savedStates.b34) savedStates.b34 = { cleanEnergy: 45, forest: 40, greenLife: 35 };
    const st = savedStates.b34;

    function computeCurve() {
      const target2050 = Math.max(0.68, 1.85 - (st.cleanEnergy * 0.0068 + st.forest * 0.003 + st.greenLife * 0.0042));
      const pts = [];
      for (let i = 0; i <= 5; i++) {
        const yr = 2025 + i * 5;
        const frac = i / 5;
        // Nội suy mượt từ 1.72 Trái Đất (2025) → mục tiêu 2050
        const val = 1.72 + (target2050 - 1.72) * Math.pow(frac, 0.85);
        pts.push({ yr, val });
      }
      return { pts, endVal: target2050 };
    }

    function draw() {
      ctx.fillStyle = '#f2f8f7'; ctx.fillRect(0, 0, W, H);
      const { pts, endVal } = computeCurve();
      const gx = 54, gy = 28, gw = 460, gh = H - 76;
      const yMax = 2.2;

      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(gx - 34, gy - 12, gw + 52, gh + 50, 12); ctx.fill(); ctx.stroke();

      [0.5, 1.0, 1.5, 2.0].forEach(v => {
        const y = gy + gh - (v / yMax) * gh;
        ctx.strokeStyle = v === 1.0 ? '#15803d' : '#e2e8f0';
        ctx.lineWidth = v === 1.0 ? 2 : 1;
        if (v === 1.0) ctx.setLineDash([6, 4]);
        ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx + gw, y); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = v === 1.0 ? '#15803d' : '#64748b';
        ctx.font = `${v === 1.0 ? '800' : '600'} 9.5px "Be Vietnam Pro", Arial, sans-serif`;
        ctx.textAlign = 'right';
        ctx.fillText(`${v.toFixed(1)} TĐ`, gx - 6, y + 3.5);
      });
      ctx.fillStyle = '#15803d'; ctx.font = '800 9.5px "Be Vietnam Pro", Arial, sans-serif';
      ctx.textAlign = 'left'; ctx.fillText('Ngưỡng bền vững (1,0 Trái Đất)', gx + 8, gy + gh - (1.0 / yMax) * gh - 6);

      pts.forEach((p, i) => {
        const x = gx + (i / 5) * gw;
        ctx.fillStyle = '#64748b'; ctx.font = '700 9.5px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'center'; ctx.fillText(String(p.yr), x, gy + gh + 16);
      });

      const lineCol = endVal <= 1.0 ? '#15803d' : (endVal <= 1.3 ? '#d97706' : '#dc2626');
      ctx.strokeStyle = lineCol; ctx.lineWidth = 3.2;
      ctx.beginPath();
      pts.forEach((p, i) => {
        const x = gx + (i / 5) * gw;
        const y = gy + gh - (p.val / yMax) * gh;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();

      pts.forEach((p, i) => {
        const x = gx + (i / 5) * gw;
        const y = gy + gh - (p.val / yMax) * gh;
        ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = lineCol; ctx.fill();
      });

      // Thẻ đánh giá bên phải
      const bx = 548, by = 16, bw = 192, bh = H - 32;
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = lineCol; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = lineCol;
      ctx.beginPath(); ctx.roundRect(bx, by, bw, 34, [12, 12, 0, 0]); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '800 11px "Be Vietnam Pro", Arial, sans-serif';
      ctx.textAlign = 'left'; ctx.fillText('Dự báo năm 2050', bx + 12, by + 21);

      if (window.APP_PB_SPRITES) {
        window.APP_PB_SPRITES.draw(ctx, 'earth', bx + bw - 22, by + 17, 0.74);
        window.APP_PB_SPRITES.draw(ctx, 'solar', bx + 38, by + bh - 26, 0.82);
        window.APP_PB_SPRITES.draw(ctx, 'turbine', bx + 96, by + bh - 28, 0.88);
        window.APP_PB_SPRITES.draw(ctx, 'tree', bx + 152, by + bh - 28, 0.72);
      }
      ctx.fillStyle = lineCol; ctx.font = '800 26px "Be Vietnam Pro", Arial, sans-serif';
      ctx.textAlign = 'center'; ctx.fillText(`${endVal.toFixed(2)}`, bx + bw / 2, by + 72);
      ctx.fillStyle = '#475569'; ctx.font = '700 10.2px "Be Vietnam Pro", Arial, sans-serif';
      ctx.fillText('số Trái Đất cần có', bx + bw / 2, by + 90);

      const status = endVal <= 1.0 ? 'BỀN VỮNG (Net Zero)' : (endVal <= 1.3 ? 'ĐANG CẢI THIỆN' : 'VƯỢT NGƯỠNG NẶNG');
      ctx.fillStyle = endVal <= 1.0 ? '#dcfce7' : (endVal <= 1.3 ? '#fef3c7' : '#fee2e2');
      ctx.beginPath(); ctx.roundRect(bx + 12, by + 104, bw - 24, 28, 8); ctx.fill();
      ctx.fillStyle = lineCol; ctx.font = '800 10px "Be Vietnam Pro", Arial, sans-serif';
      ctx.fillText(status, bx + bw / 2, by + 122);

      ctx.textAlign = 'left'; ctx.fillStyle = '#334155'; ctx.font = '600 9.8px "Be Vietnam Pro", Arial, sans-serif';
      ctx.fillText(`• NL sạch: ${st.cleanEnergy}%`, bx + 14, by + 150);
      ctx.fillText(`• Rừng: ${st.forest}%`, bx + 14, by + 166);
      ctx.fillText(`• Sống xanh 3R: ${st.greenLife}%`, bx + 14, by + 182);

      if (capEl) capEl.textContent = endVal <= 1.0
        ? `Tuyệt vời! Đến 2050 dấu chân sinh thái giảm về ${endVal.toFixed(2)} ≤ 1,0 Trái Đất — đạt cân bằng bền vững.`
        : `Năm 2050 vẫn cần ${endVal.toFixed(2)} Trái Đất! Hãy tăng thêm năng lượng sạch, trồng rừng và lối sống 3R để kéo xuống ≤ 1,0.`;
    }

    function renderSub() {
      if (!subEl) return;
      subEl.innerHTML = `
        <label class="pb-inline-lbl">⚡ NL sạch: <strong>${st.cleanEnergy}%</strong><input type="range" min="0" max="100" step="5" value="${st.cleanEnergy}" data-b34-e style="width:70px" /></label>
        <label class="pb-inline-lbl">🌳 Rừng: <strong>${st.forest}%</strong><input type="range" min="0" max="100" step="5" value="${st.forest}" data-b34-f style="width:70px" /></label>
        <label class="pb-inline-lbl">♻ 3R: <strong>${st.greenLife}%</strong><input type="range" min="0" max="100" step="5" value="${st.greenLife}" data-b34-g style="width:70px" /></label>
      `;
      const re = subEl.querySelector('[data-b34-e]');
      const rf = subEl.querySelector('[data-b34-f]');
      const rg = subEl.querySelector('[data-b34-g]');
      if (re) re.oninput = () => { st.cleanEnergy = Number(re.value); renderSub(); draw(); };
      if (rf) rf.oninput = () => { st.forest = Number(rf.value); renderSub(); draw(); };
      if (rg) rg.oninput = () => { st.greenLife = Number(rg.value); renderSub(); draw(); };
    }
    wrap.querySelectorAll('[data-b34-preset]').forEach(b => {
      b.onclick = () => {
        if (b.dataset.b34Preset === 'bau') { st.cleanEnergy = 15; st.forest = 15; st.greenLife = 15; }
        else { st.cleanEnergy = 80; st.forest = 70; st.greenLife = 65; }
        renderSub(); draw();
      };
    });
    renderSub(); draw();
  }

  function renderMarkup(lid, p, isZoom = false) {
    if (lid === 'b01') return renderDnaMarkup(p, isZoom);
    if (lid === 'b02') return renderDogmaMarkup(p, isZoom);
    if (lid === 'b03') return renderOperonMarkup(p, isZoom);
    if (lid === 'b04') return renderMutationMarkup(p, isZoom);
    if (lid === 'b05') return renderBiotechMarkup(p, isZoom);
    if (lid === 'b07') return renderChromMarkup(p, isZoom);
    if (lid === 'b08') return renderMendelMarkup(p, isZoom);
    if (lid === 'b11') return renderLinkageMarkup(p, isZoom);
    if (lid === 'b13') return renderPedigreeSimMarkup(p, isZoom);
    if (lid === 'b15') return renderExtranucMarkup(p, isZoom);
    if (lid === 'b18') return renderHardyMarkup(p, isZoom);
    if (lid === 'b21') return renderEvolutionSimMarkup(p, isZoom);
    if (lid === 'b22') return renderSpeciationMarkup(p, isZoom);
    if (lid === 'b24') return renderPopulationSimMarkup(p, isZoom);
    if (lid === 'b26') return renderCommunitySimMarkup(p, isZoom);
    if (lid === 'b29') return renderEnergySimMarkup(p, isZoom);
    if (lid === 'b31') return renderCyclesSimMarkup(p, isZoom);
    if (lid === 'b34') return renderFootprintSimMarkup(p, isZoom);
    return '';
  }
  function mount(lid, p, isZoom = false) {
    if (lid === 'b01') mountDna(p, isZoom);
    else if (lid === 'b02') mountDogma(p, isZoom);
    else if (lid === 'b03') mountOperon(p, isZoom);
    else if (lid === 'b04') mountMutation(p, isZoom);
    else if (lid === 'b05') mountBiotech(p, isZoom);
    else if (lid === 'b07') mountChrom(p, isZoom);
    else if (lid === 'b08') mountMendel(p, isZoom);
    else if (lid === 'b11') mountLinkage(p, isZoom);
    else if (lid === 'b13') mountPedigreeSim(p, isZoom);
    else if (lid === 'b15') mountExtranuc(p, isZoom);
    else if (lid === 'b18') mountHardy(p, isZoom);
    else if (lid === 'b21') mountEvolutionSim(p, isZoom);
    else if (lid === 'b22') mountSpeciation(p, isZoom);
    else if (lid === 'b24') mountPopulationSim(p, isZoom);
    else if (lid === 'b26') mountCommunitySim(p, isZoom);
    else if (lid === 'b29') mountEnergySim(p, isZoom);
    else if (lid === 'b31') mountCyclesSim(p, isZoom);
    else if (lid === 'b34') mountFootprintSim(p, isZoom);
  }
  return { hasSim, renderMarkup, mount, stop, stopAll };
})();
