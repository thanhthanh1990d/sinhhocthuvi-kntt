/**
 * Mô-đun Chuyên đề 1: Di truyền phân tử — Sinh học 12 (Kết nối tri thức với cuộc sống).
 * Bao gồm:
 *  - Tab 1: Mô phỏng DNA → mRNA → Polypeptide + Thống kê phân tử + Bảng 64 bộ ba mã di truyền tương tác
 *  - Tab 2: Phòng thí nghiệm Đột biến điểm & Mô phỏng SVG Công tắc Operon lac (Jacob–Monod)
 *  - Tab 3: Luyện tập & Tính toán (MCQ, Đúng/Sai 4 ý, Trả lời ngắn số)
 *  - Tab 4: Hồ sơ & Hệ thống công thức giải nhanh Chương 1
 *  - Tích hợp Thử thách theo seed & Xuất phiếu bài tập (bản HS / GV)
 */
(function () {
  const DATA = window.MOLECULAR_DATA;
  const TOPICS = window.APP_TOPICS;
  if (!DATA || !TOPICS) return;

  const $ = id => document.getElementById(id);
  let shellCtx = null;
  let mountContainer = null;

  const state = {
    activeSubtab: 'formulas', // 'formulas' | 'central' | 'mutation' | 'quiz'
    presetId: DATA.PRESET_GENES[0].id,
    templateSeq: DATA.PRESET_GENES[0].template3to5,
    requireStartAug: true,
    selectedCodon: 'AUG',
    codonFilter: '',

    // Point mutation lab state
    mutPos: 19,
    mutType: 'sub', // 'sub' | 'del' | 'ins'
    mutNewBase: 'A',

    // Operon lac state
    operon: {
      hasLactose: false,
      highGlucose: false,
      lacIMut: 'normal', // 'normal' | 'loss' | 'super'
      pMut: 'normal',    // 'normal' | 'broken'
      oMut: 'normal',    // 'normal' | 'broken'
      zMut: 'normal'     // 'normal' | 'broken'
    },
    operonGuess: null,

    // Quiz state
    quizScope: 'all',
    quizSource: 'all',
    quizAnswers: {}
  };

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatNum(n) {
    return String(Math.round((Number(n) || 0) * 1000) / 1000).replace('.', ',');
  }

  function parseNumericInput(val) {
    if (val === null || val === undefined) return NaN;
    const cleaned = String(val).trim().replace(/\s+/g, '').replace(',', '.');
    if (!cleaned) return NaN;
    if (/^-?\d+(\.\d+)?\/-?\d+(\.\d+)?$/.test(cleaned)) {
      const [a, b] = cleaned.split('/').map(Number);
      return b !== 0 ? a / b : NaN;
    }
    return Number(cleaned);
  }

  function checkNumericMatch(userVal, targetAns, tol = 0.01) {
    const u = parseNumericInput(userVal);
    const t = Number(targetAns);
    if (!Number.isFinite(u) || !Number.isFinite(t)) return { valid: false, isCorrect: false };
    const diff = Math.abs(u - t);
    return { valid: true, isCorrect: diff <= Math.max(0.0001, Number(tol) || 0.01), parsed: u };
  }

  function buildTripletAlignmentHtml(templateSeq, opts = {}) {
    const clean = DATA.sanitizeDnaSeq(templateSeq);
    if (!clean.length) return '<p class="helper-text">Hãy nhập ít nhất 3 nucleotide (A, T, G, C).</p>';
    const coding = DATA.complementDna(clean);
    const mrna = DATA.transcribeTemplateToMrna(clean);
    const prot = DATA.translateMrna(mrna, { requireStartAug: opts.requireStartAug !== false });
    const aaMap = new Map();
    (prot.codons || []).forEach(c => aaMap.set(c.ntStart, c));

    const interactive = Boolean(opts.interactive);
    const selectedPos = typeof opts.selectedPos === 'number' ? opts.selectedPos : -1;
    const compareMap = opts.compareAaMap || null;

    const cols = [];
    for (let i = 0; i < clean.length; i += 3) {
      const tSlice = clean.slice(i, i + 3);
      const cSlice = coding.slice(i, i + 3);
      const rSlice = mrna.slice(i, i + 3);
      const aaInfo = aaMap.get(i);
      const hasSel = selectedPos >= i && selectedPos < i + 3;

      let aaHtml = '<div class="mol-aa-chip" style="opacity:0.45">—</div>';
      if (aaInfo) {
        let cls = 'mol-aa-chip';
        if (aaInfo.aa === 'STOP') cls += ' stop';
        else if (aaInfo.index === 1 && aaInfo.aa === 'Met') cls += ' start';
        if (compareMap) {
          const origAA = compareMap.get(i);
          if (!origAA || origAA.aa !== aaInfo.aa) cls += ' changed';
        }
        aaHtml = `<div class="${cls}" title="${escapeHtml(aaInfo.name)}">${escapeHtml(aaInfo.aa)}</div>`;
      }

      const renderBases = (str, isClickable) => str.split('').map((b, bi) => {
        const absIdx = i + bi;
        const selCls = absIdx === selectedPos ? (opts.markMutated ? ' mutated' : ' selected') : '';
        return `<span class="mol-base-pill mol-b-${b}${selCls}" ${isClickable ? `data-base-idx="${absIdx}" role="button" tabindex="0" title="Vị trí nu #${absIdx + 1} (${b}) — bấm để chọn"` : ''}>${b}</span>`;
      }).join('');

      cols.push(`
        <div class="mol-triplet-col ${hasSel ? 'has-mut' : ''}">
          <div class="mol-triplet-num">Bộ ba #${Math.floor(i / 3) + 1} (nu ${i + 1}–${Math.min(i + 3, clean.length)})</div>
          <div class="mol-track-lbl">3' Khuôn</div>
          <div class="mol-base-row">${renderBases(tSlice, interactive)}</div>
          <div class="mol-track-lbl">5' Mã hóa</div>
          <div class="mol-base-row">${renderBases(cSlice, false)}</div>
          <div class="mol-track-lbl">5' mRNA</div>
          <div class="mol-base-row">${renderBases(rSlice, false)}</div>
          <div class="mol-track-lbl">Polypeptide</div>
          ${aaHtml}
        </div>
      `);
    }

    return `<div class="mol-track-scroll"><div class="mol-triplet-row">${cols.join('')}</div></div>`;
  }

  /* ================= SUBTAB 1: CENTRAL DOGMA & CODON TABLE ================= */
  function renderCentralTab() {
    const box = $('mol-central-panel');
    if (!box) return;

    const clean = DATA.sanitizeDnaSeq(state.templateSeq);
    const stats = DATA.calcDnaStats(clean);
    const mrna = DATA.transcribeTemplateToMrna(clean);
    const prot = DATA.translateMrna(mrna, { requireStartAug: state.requireStartAug });
    const presetMeta = DATA.PRESET_GENES.find(g => g.id === state.presetId);
    const selCodonInfo = DATA.CODON_TABLE[state.selectedCodon] || DATA.CODON_TABLE.AUG;

    box.innerHTML = `
      <div class="section-box">
        <div class="section-title-row" style="margin-bottom:8px">
          <div>
            <strong>🧬 Chuỗi Phiên mã & Dịch mã (3' DNA khuôn → 5' mRNA → Polypeptide)</strong>
            <div class="helper-text" style="margin:2px 0 0">${presetMeta ? escapeHtml(presetMeta.note) : 'Nhập trình tự mạch khuôn DNA bất kỳ (A, T, G, C) để xem kết quả theo thời gian thực.'}</div>
          </div>
          <span class="badge blue">${stats.L} cặp nu • ${prot.aminoAcids.length} amino acid</span>
        </div>

        <div class="hk1-filters-grid" style="grid-template-columns: repeat(auto-fit, minmax(230px, 1fr))">
          <label class="export-field">
            <span>Chọn gene mẫu SGK / Sinh học 12:</span>
            <select id="mol-preset-sel" class="compact-select">
              ${DATA.PRESET_GENES.map(g => `<option value="${escapeHtml(g.id)}" ${state.presetId === g.id ? 'selected' : ''}>${escapeHtml(g.name)}</option>`).join('')}
              <option value="custom" ${state.presetId === 'custom' ? 'selected' : ''}>✏️ Tự nhập trình tự DNA riêng</option>
            </select>
          </label>
          <label class="export-field">
            <span>Mạch khuôn DNA (3' → 5', chỉ gồm A, T, G, C):</span>
            <input type="text" id="mol-seq-input" class="practice-input" value="${escapeHtml(clean)}" placeholder="VD: TACGGATTCCCAAAGATT" style="font-family:monospace;letter-spacing:0.08em;font-weight:700" />
          </label>
          <label class="export-field">
            <span>Quy tắc dịch mã:</span>
            <select id="mol-aug-mode" class="compact-select">
              <option value="aug" ${state.requireStartAug ? 'selected' : ''}>Sinh học chuẩn (Bắt đầu từ AUG → Dừng tại UAA/UAG/UGA)</option>
              <option value="pos0" ${!state.requireStartAug ? 'selected' : ''}>Luyện tập từng bộ ba (Dịch ngay từ nucleotide #1)</option>
            </select>
          </label>
        </div>

        <div style="margin-top:12px">
          ${buildTripletAlignmentHtml(clean, { requireStartAug: state.requireStartAug })}
        </div>

        <div class="feedback-box ${prot.aminoAcids.length ? 'success' : 'info'}" style="margin-top:10px">
          <strong>🔗 Chuỗi Polypeptide tổng hợp:</strong> ${escapeHtml(prot.proteinText)}
        </div>

        <div class="mol-kpi-grid">
          <div class="mol-kpi"><div class="mol-kpi-label">Tổng nucleotide (N)</div><div class="mol-kpi-val">${stats.N} nu</div></div>
          <div class="mol-kpi"><div class="mol-kpi-label">Chiều dài (L)</div><div class="mol-kpi-val">${formatNum(stats.lengthAngstrom)} Å (${formatNum(stats.lengthNm)} nm)</div></div>
          <div class="mol-kpi"><div class="mol-kpi-label">Chu kì xoắn (C)</div><div class="mol-kpi-val">${formatNum(stats.turns)} vòng</div></div>
          <div class="mol-kpi"><div class="mol-kpi-label">Liên kết Hydrogen (H)</div><div class="mol-kpi-val">${stats.hBonds} lk (2A+3G)</div></div>
          <div class="mol-kpi"><div class="mol-kpi-label">Thành phần 2 mạch</div><div class="mol-kpi-val">A=T=${stats.A} (${stats.pctA}%) • G=C=${stats.G} (${stats.pctG}%)</div></div>
          <div class="mol-kpi"><div class="mol-kpi-label">Liên kết cộng hóa trị giữa các nu</div><div class="mol-kpi-val">${stats.covalentLinks} lk (N − 2)</div></div>
        </div>
      </div>

      <div class="section-box">
        <div class="section-title-row" style="margin-bottom:8px">
          <div>
            <strong>📖 Bảng 64 Bộ ba Mã di truyền (5' mRNA → 3')</strong>
            <div class="helper-text" style="margin:2px 0 0">Chạm vào một codon bất kỳ để tra nhanh amino acid tương ứng.</div>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <input type="text" id="mol-codon-search" class="practice-input" value="${escapeHtml(state.codonFilter)}" placeholder="Tìm codon/aa (VD: AUG, Glu, STOP)..." style="max-width:210px" />
          </div>
        </div>

        <div class="feedback-box info" style="margin-bottom:10px">
          Đang chọn codon <strong>5'–${escapeHtml(state.selectedCodon)}–3'</strong> → Mã hóa: <strong>${escapeHtml(selCodonInfo.aa)}</strong> (${escapeHtml(selCodonInfo.name)}) &nbsp;|&nbsp; Anticodon trên tRNA: <strong>3'–${escapeHtml(state.selectedCodon.split('').map(b => ({ A: 'U', U: 'A', G: 'C', C: 'G' }[b])).join(''))}–5'</strong>
        </div>

        ${renderCodonGridHtml()}
      </div>
    `;

    $('mol-preset-sel').onchange = e => {
      const val = e.target.value;
      state.presetId = val;
      const found = DATA.PRESET_GENES.find(g => g.id === val);
      if (found) state.templateSeq = found.template3to5;
      renderCentralTab();
    };

    $('mol-seq-input').oninput = e => {
      const sanitized = DATA.sanitizeDnaSeq(e.target.value);
      state.templateSeq = sanitized;
      state.presetId = 'custom';
      renderCentralTab();
    };

    $('mol-aug-mode').onchange = e => {
      state.requireStartAug = e.target.value === 'aug';
      renderCentralTab();
    };

    $('mol-codon-search').oninput = e => {
      state.codonFilter = e.target.value;
      renderCentralTab();
      const el = $('mol-codon-search');
      if (el) {
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      }
    };

    box.querySelectorAll('[data-codon-pick]').forEach(btn => {
      btn.onclick = () => {
        state.selectedCodon = btn.dataset.codonPick;
        renderCentralTab();
      };
    });
  }

  function renderCodonGridHtml() {
    const bases = ['U', 'C', 'A', 'G'];
    const filter = (state.codonFilter || '').trim().toLowerCase();
    const blocks = [];

    bases.forEach(b1 => {
      bases.forEach(b2 => {
        const cells = bases.map(b3 => {
          const codon = `${b1}${b2}${b3}`;
          const info = DATA.CODON_TABLE[codon];
          const match = !filter || codon.toLowerCase().includes(filter) || info.aa.toLowerCase().includes(filter) || info.name.toLowerCase().includes(filter);
          if (!match) return '';
          let grpCls = '';
          if (info.group === 'start') grpCls = ' grp-start';
          else if (info.group === 'stop') grpCls = ' grp-stop';
          const actCls = state.selectedCodon === codon ? ' active' : '';
          return `
            <button type="button" class="mol-codon-cell${grpCls}${actCls}" data-codon-pick="${codon}">
              <strong>${codon}</strong>
              <span>${escapeHtml(info.aa)}</span>
            </button>
          `;
        }).filter(Boolean).join('');
        if (cells) blocks.push(`<div class="mol-codon-block">${cells}</div>`);
      });
    });

    return blocks.length
      ? `<div class="mol-codon-grid">${blocks.join('')}</div>`
      : '<p class="helper-text">Không tìm thấy codon/amino acid khớp từ khóa.</p>';
  }

  /* ================= SUBTAB 2: POINT MUTATIONS & OPERON LAC SVG ================= */
  function buildOperonSvg(evalRes) {
    const { hasLactose, highGlucose, lacIMut, pMut, oMut, zMut, repressorBoundToO, canTranscribe, level } = evalRes;
    const pColor = pMut === 'broken' ? '#ef4444' : '#3b82f6';
    const oColor = oMut === 'broken' ? '#ef4444' : '#f59e0b';
    const iColor = lacIMut === 'normal' ? '#6366f1' : (lacIMut === 'loss' ? '#94a3b8' : '#7e22ce');
    const zColor = zMut === 'broken' ? '#94a3b8' : '#10b981';

    // Repressor circle position: either locked on O (x=282, y=78) or floating detached (x=150, y=148)
    const repX = repressorBoundToO ? 286 : 145;
    const repY = repressorBoundToO ? 78 : 155;
    const repShow = lacIMut !== 'loss';

    // RNA polymerase position: blocked at P (x=225) or transcribing on lacZ (x=375)
    const polyX = canTranscribe ? 380 : 210;
    const polyY = 76;

    return `
      <svg viewBox="0 0 760 230" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sơ đồ mô phỏng Operon lac ở E. coli">
        <rect x="0" y="0" width="760" height="230" rx="12" fill="#f8fafc"/>
        <!-- DNA Backbone -->
        <line x1="20" y1="100" x2="740" y2="100" stroke="#334155" stroke-width="5" stroke-linecap="round"/>

        <!-- Gene điều hòa lacI -->
        <rect x="16" y="82" width="126" height="36" rx="8" fill="${iColor}"/>
        <text x="79" y="104" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">lacI ${lacIMut === 'loss' ? '(Hỏng)' : (lacIMut === 'super' ? '(Siêu ức chế)' : '')}</text>
        <text x="79" y="134" text-anchor="middle" fill="#475569" font-size="11" font-weight="600">Gene điều hòa</text>

        <!-- Cụm Operon lac bracket -->
        <rect x="190" y="18" width="540" height="196" rx="12" fill="none" stroke="#94a3b8" stroke-dasharray="6 4" stroke-width="1.5"/>
        <text x="460" y="34" text-anchor="middle" fill="#0369a1" font-size="12" font-weight="800">OPERON LAC (Vùng điều hòa P–O + Nhóm gene cấu trúc Z, Y, A)</text>

        <!-- Promoter P -->
        <rect x="200" y="82" width="56" height="36" rx="6" fill="${pColor}"/>
        <text x="228" y="105" text-anchor="middle" fill="#fff" font-size="14" font-weight="800">P</text>
        <text x="228" y="134" text-anchor="middle" fill="#475569" font-size="11">${pMut === 'broken' ? 'P hỏng' : 'Khởi động'}</text>

        <!-- Operator O -->
        <rect x="262" y="82" width="56" height="36" rx="6" fill="${oColor}"/>
        <text x="290" y="105" text-anchor="middle" fill="#fff" font-size="14" font-weight="800">O</text>
        <text x="290" y="134" text-anchor="middle" fill="#475569" font-size="11">${oMut === 'broken' ? 'O hỏng' : 'Vận hành'}</text>

        <!-- Structural genes lacZ, lacY, lacA -->
        <rect x="330" y="82" width="125" height="36" rx="8" fill="${zColor}"/>
        <text x="392" y="105" text-anchor="middle" fill="#fff" font-size="14" font-weight="800">lacZ ${zMut === 'broken' ? '(ĐB)' : ''}</text>

        <rect x="464" y="82" width="120" height="36" rx="8" fill="#0d9488"/>
        <text x="524" y="105" text-anchor="middle" fill="#fff" font-size="14" font-weight="800">lacY</text>

        <rect x="593" y="82" width="120" height="36" rx="8" fill="#0284c7"/>
        <text x="653" y="105" text-anchor="middle" fill="#fff" font-size="14" font-weight="800">lacA</text>

        <!-- RNA polymerase -->
        ${pMut !== 'broken' ? `
          <g transform="translate(${polyX}, ${polyY})">
            <ellipse cx="0" cy="-16" rx="34" ry="18" fill="${canTranscribe ? '#0ea5e9' : '#94a3b8'}" stroke="#0369a1" stroke-width="2"/>
            <text x="0" y="-12" text-anchor="middle" fill="#fff" font-size="11" font-weight="800">RNA pol</text>
            ${canTranscribe ? `<path d="M 38 -16 L 68 -16 L 60 -22 M 68 -16 L 60 -10" stroke="#0284c7" stroke-width="2.5" fill="none"/>` : ''}
          </g>
        ` : `
          <text x="228" y="64" text-anchor="middle" fill="#dc2626" font-size="11" font-weight="800">✕ RNA pol không bám được</text>
        `}

        <!-- Repressor Protein -->
        ${repShow ? `
          <g transform="translate(${repX}, ${repY})">
            <path d="M -22 -14 C -22 -26, 22 -26, 22 -14 L 22 4 C 22 12, 8 12, 6 2 C 4 -6, -4 -6, -6 2 C -8 12, -22 12, -22 4 Z"
                  fill="${repressorBoundToO ? '#dc2626' : '#f97316'}" stroke="#7c2d12" stroke-width="1.5"/>
            <text x="0" y="-6" text-anchor="middle" fill="#fff" font-size="9.5" font-weight="800">Ức chế</text>
            ${(hasLactose && lacIMut === 'normal') ? `
              <circle cx="-18" cy="8" r="8" fill="#facc15" stroke="#a16207" stroke-width="1.5"/>
              <text x="-18" y="11" text-anchor="middle" fill="#713f12" font-size="8.5" font-weight="800">Lac</text>
            ` : ''}
          </g>
        ` : `
          <text x="77" y="164" text-anchor="middle" fill="#64748b" font-size="11" font-weight="700">✕ Không tạo protein ức chế</text>
        `}

        <!-- mRNA & Enzyme output -->
        ${canTranscribe ? `
          <path d="M 335 148 Q 375 138 415 148 T 495 148 T 575 148 T 655 148" fill="none" stroke="${level === 'weak' ? '#f59e0b' : '#16a34a'}" stroke-width="3"/>
          <text x="510" y="170" text-anchor="middle" fill="${level === 'weak' ? '#b45309' : '#15803d'}" font-size="12" font-weight="800">
            ${level === 'weak' ? 'mRNA (Phiên mã yếu do nhiều Glucose)' : 'mRNA lacZ – lacY – lacA (Phiên mã mạnh!)'}
          </text>
          <rect x="360" y="180" width="90" height="22" rx="11" fill="${zMut === 'broken' ? '#cbd5e1' : '#dcfce7'}" stroke="${zMut === 'broken' ? '#64748b' : '#16a34a'}"/>
          <text x="405" y="195" text-anchor="middle" fill="${zMut === 'broken' ? '#475569' : '#166534'}" font-size="11" font-weight="700">${zMut === 'broken' ? 'lacZ hỏng' : 'Enzyme lacZ ✓'}</text>
          <rect x="464" y="180" width="90" height="22" rx="11" fill="#dcfce7" stroke="#16a34a"/>
          <text x="509" y="195" text-anchor="middle" fill="#166534" font-size="11" font-weight="700">Enzyme lacY ✓</text>
          <rect x="568" y="180" width="90" height="22" rx="11" fill="#dcfce7" stroke="#16a34a"/>
          <text x="613" y="195" text-anchor="middle" fill="#166534" font-size="11" font-weight="700">Enzyme lacA ✓</text>
        ` : `
          <rect x="345" y="150" width="335" height="36" rx="10" fill="#fee2e2" stroke="#fca5a5"/>
          <text x="512" y="173" text-anchor="middle" fill="#991b1b" font-size="12.5" font-weight="800">⛔ Không phiên mã → Không tạo enzyme phân giải lactose</text>
        `}

        ${highGlucose ? `
          <rect x="572" y="40" width="144" height="22" rx="6" fill="#fef3c7" stroke="#f59e0b"/>
          <text x="644" y="55" text-anchor="middle" fill="#92400e" font-size="10.5" font-weight="700">Glucose cao (cAMP thấp)</text>
        ` : ''}
      </svg>
    `;
  }

  function renderMutationTab() {
    const box = $('mol-mutation-panel');
    if (!box) return;

    const clean = DATA.sanitizeDnaSeq(state.templateSeq);
    if (state.mutPos >= clean.length) state.mutPos = Math.max(0, clean.length - 1);

    const mutRes = DATA.analyzePointMutation(clean, {
      type: state.mutType,
      index: state.mutPos,
      newBase: state.mutNewBase
    });

    const origMrna = DATA.transcribeTemplateToMrna(clean);
    const origProt = DATA.translateMrna(origMrna, { requireStartAug: true });
    const origAaMap = new Map();
    (origProt.codons || []).forEach(c => origAaMap.set(c.ntStart, c));

    const opEval = DATA.evaluateOperonLac(state.operon);

    box.innerHTML = `
      <div class="section-box">
        <div class="section-title-row" style="margin-bottom:8px">
          <div>
            <strong>🧪 Phần A: Phòng thí nghiệm Đột biến điểm (Thay thế / Mất / Thêm 1 cặp nu)</strong>
            <div class="helper-text" style="margin:2px 0 0">Chạm trực tiếp lên bất kỳ nucleotide nào ở <strong>Mạch gốc 3'</strong> bên dưới để thử gây đột biến tại vị trí đó!</div>
          </div>
          <button type="button" id="btn-mol-sickle-demo" class="small-btn accent-outline">🩸 Thử đột biến Hồng cầu hình liềm (HbA → HbS)</button>
        </div>

        <div class="hk1-filters-grid" style="margin-bottom:10px">
          <label class="export-field">
            <span>Vị trí nucleotide trên mạch khuôn (1–${clean.length}):</span>
            <select id="mol-mut-pos" class="compact-select">
              ${clean.split('').map((b, i) => `<option value="${i}" ${state.mutPos === i ? 'selected' : ''}>Vị trí #${i + 1} (${b}–${DATA.COMP_DNA[b]}) • Bộ ba #${Math.floor(i / 3) + 1}</option>`).join('')}
            </select>
          </label>
          <label class="export-field">
            <span>Dạng đột biến điểm:</span>
            <select id="mol-mut-type" class="compact-select">
              <option value="sub" ${state.mutType === 'sub' ? 'selected' : ''}>🔄 Thay thế 1 cặp nucleotide</option>
              <option value="del" ${state.mutType === 'del' ? 'selected' : ''}>✂️ Mất 1 cặp nucleotide (Dịch khung)</option>
              <option value="ins" ${state.mutType === 'ins' ? 'selected' : ''}>➕ Thêm 1 cặp nucleotide (Dịch khung)</option>
            </select>
          </label>
          <label class="export-field ${state.mutType === 'del' ? 'hidden' : ''}">
            <span>Nucleotide mới trên mạch khuôn:</span>
            <select id="mol-mut-base" class="compact-select">
              ${['A', 'T', 'G', 'C'].map(b => `<option value="${b}" ${state.mutNewBase === b ? 'selected' : ''}>${b} (bắt cặp với ${DATA.COMP_DNA[b]})</option>`).join('')}
            </select>
          </label>
        </div>

        <div class="mol-compare-grid">
          <div>
            <div style="font-weight:700;font-size:0.86rem;margin-bottom:4px">📘 Chuỗi gốc bình thường (Bấm nucleotide để chọn vị trí):</div>
            ${buildTripletAlignmentHtml(clean, { interactive: true, selectedPos: state.mutPos })}
          </div>
          <div>
            <div style="font-weight:700;font-size:0.86rem;margin-bottom:4px">🧬 Chuỗi sau đột biến:</div>
            ${mutRes && mutRes.mutTemplate ? buildTripletAlignmentHtml(mutRes.mutTemplate, { selectedPos: state.mutType === 'ins' ? state.mutPos + 1 : state.mutPos, markMutated: mutRes.changed, compareAaMap: origAaMap }) : ''}
          </div>
        </div>

        ${mutRes ? `
          <div class="feedback-box ${mutRes.badgeClass === 'green' ? 'success' : (mutRes.badgeClass === 'red' ? 'error' : 'info')}" style="margin-top:10px">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:4px">
              <strong>Kết quả phân tích: ${escapeHtml(mutRes.kindLabel)}</strong>
              <span class="badge ${mutRes.badgeClass}">${escapeHtml(mutRes.kindLabel)}</span>
            </div>
            <div>${escapeHtml(mutRes.desc)}</div>
            ${mutRes.changed ? `<div style="margin-top:4px">${escapeHtml(mutRes.impactDetail)}</div>` : ''}
          </div>
        ` : ''}
      </div>

      <div class="section-box">
        <div class="section-title-row" style="margin-bottom:8px">
          <div>
            <strong>🎛️ Phần B: Mô phỏng Công tắc Operon lac (Jacob & Monod — E. coli)</strong>
            <div class="helper-text" style="margin:2px 0 0">Thay đổi điều kiện môi trường hoặc gây đột biến các vùng <code>lacI</code>, <code>P</code>, <code>O</code>, <code>lacZ</code> để quan sát sơ đồ phản ứng tức thì.</div>
          </div>
          <button type="button" id="btn-mol-op-reset" class="small-btn">↺ Đặt về trạng thái chuẩn</button>
        </div>

        <div class="mol-operon-controls" style="margin-bottom:12px">
          <label class="export-field">
            <span>Môi trường Lactose (Chất cảm ứng):</span>
            <select id="op-lactose" class="compact-select">
              <option value="0" ${!state.operon.hasLactose ? 'selected' : ''}>🥛 Không có Lactose</option>
              <option value="1" ${state.operon.hasLactose ? 'selected' : ''}>🥛 Có Lactose (Tạo Allolactose)</option>
            </select>
          </label>
          <label class="export-field">
            <span>Nồng độ Glucose (Ưu tiên dùng Glucose):</span>
            <select id="op-glucose" class="compact-select">
              <option value="0" ${!state.operon.highGlucose ? 'selected' : ''}>Thấp / Không có Glucose (cAMP cao)</option>
              <option value="1" ${state.operon.highGlucose ? 'selected' : ''}>🍬 Nhiều Glucose (Ức chế dị hóa nhẹ)</option>
            </select>
          </label>
          <label class="export-field">
            <span>Gene điều hòa (lacI):</span>
            <select id="op-laci" class="compact-select">
              <option value="normal" ${state.operon.lacIMut === 'normal' ? 'selected' : ''}>✅ Bình thường</option>
              <option value="loss" ${state.operon.lacIMut === 'loss' ? 'selected' : ''}>⚠️ Đột biến hỏng lacI (Mất protein ức chế)</option>
              <option value="super" ${state.operon.lacIMut === 'super' ? 'selected' : ''}>🔒 Đột biến siêu ức chế lacIˢ (Không gắn lactose)</option>
            </select>
          </label>
          <label class="export-field">
            <span>Vùng khởi động (P) & Vận hành (O):</span>
            <select id="op-po" class="compact-select">
              <option value="norm_norm" ${state.operon.pMut === 'normal' && state.operon.oMut === 'normal' ? 'selected' : ''}>✅ P bình thường • O bình thường</option>
              <option value="p_broken" ${state.operon.pMut === 'broken' ? 'selected' : ''}>❌ Đột biến hỏng Promoter P</option>
              <option value="o_broken" ${state.operon.oMut === 'broken' ? 'selected' : ''}>🔓 Đột biến hỏng Operator O (Không bám ức chế)</option>
            </select>
          </label>
          <label class="export-field">
            <span>Gene cấu trúc lacZ:</span>
            <select id="op-z" class="compact-select">
              <option value="normal" ${state.operon.zMut === 'normal' ? 'selected' : ''}>✅ Bình thường</option>
              <option value="broken" ${state.operon.zMut === 'broken' ? 'selected' : ''}>⚠️ Đột biến hỏng vùng mã hóa lacZ</option>
            </select>
          </label>
        </div>

        <div class="mol-svg-wrap">
          ${buildOperonSvg(opEval)}
        </div>

        <div class="feedback-box ${opEval.canTranscribe ? (opEval.level === 'weak' ? 'info' : 'success') : 'error'}" style="margin-top:10px">
          <strong>${escapeHtml(opEval.statusTitle)}</strong>
          <div style="margin-top:3px">${escapeHtml(opEval.statusExplain)}</div>
          <div style="margin-top:3px;font-size:0.84rem"><strong>Sản phẩm enzyme:</strong> ${escapeHtml(opEval.enzymeDetail)}</div>
        </div>
      </div>
    `;

    $('btn-mol-sickle-demo').onclick = () => {
      const hbb = DATA.PRESET_GENES[0];
      state.presetId = hbb.id;
      state.templateSeq = hbb.template3to5;
      state.mutPos = hbb.sickleIdx;
      state.mutType = 'sub';
      state.mutNewBase = hbb.sickleBase;
      if (shellCtx) {
        shellCtx.recordOutcome({
          topicId: 'molecular', area: 'practice', itemId: 'sickle_demo',
          itemLabel: 'Mô phỏng HbA → HbS', detailKey: 'mol:sickle',
          xpAmount: 10, reason: 'Thực hành đột biến Hồng cầu hình liềm', isCorrect: true,
          targetEl: $('btn-mol-sickle-demo')
        });
      }
      renderMutationTab();
    };

    box.querySelectorAll('[data-base-idx]').forEach(el => {
      el.onclick = () => {
        state.mutPos = Number(el.dataset.baseIdx);
        renderMutationTab();
      };
    });

    $('mol-mut-pos').onchange = e => { state.mutPos = Number(e.target.value); renderMutationTab(); };
    $('mol-mut-type').onchange = e => { state.mutType = e.target.value; renderMutationTab(); };
    if ($('mol-mut-base')) {
      $('mol-mut-base').onchange = e => {
        state.mutNewBase = e.target.value;
        if (shellCtx) {
          shellCtx.recordOutcome({
            topicId: 'molecular', area: 'practice', itemId: 'mut_lab',
            itemLabel: 'Thí nghiệm đột biến điểm', detailKey: `mol:mut:${state.mutPos}:${state.mutType}:${state.mutNewBase}`,
            xpAmount: 6, reason: 'Thử nghiệm mô phỏng đột biến điểm', isCorrect: true
          });
        }
        renderMutationTab();
      };
    }

    $('btn-mol-op-reset').onclick = () => {
      state.operon = { hasLactose: false, highGlucose: false, lacIMut: 'normal', pMut: 'normal', oMut: 'normal', zMut: 'normal' };
      renderMutationTab();
    };

    const onOperonChange = () => {
      if (shellCtx) {
        shellCtx.recordOutcome({
          topicId: 'molecular', area: 'practice', itemId: 'operon_lab',
          itemLabel: 'Công tắc Operon lac',
          detailKey: `mol:op:${state.operon.hasLactose}:${state.operon.lacIMut}:${state.operon.pMut}:${state.operon.oMut}`,
          xpAmount: 6, reason: 'Khám phá mô hình điều hòa Operon lac', isCorrect: true
        });
      }
      renderMutationTab();
    };

    $('op-lactose').onchange = e => { state.operon.hasLactose = e.target.value === '1'; onOperonChange(); };
    $('op-glucose').onchange = e => { state.operon.highGlucose = e.target.value === '1'; onOperonChange(); };
    $('op-laci').onchange = e => { state.operon.lacIMut = e.target.value; onOperonChange(); };
    $('op-po').onchange = e => {
      const v = e.target.value;
      state.operon.pMut = v === 'p_broken' ? 'broken' : 'normal';
      state.operon.oMut = v === 'o_broken' ? 'broken' : 'normal';
      onOperonChange();
    };
    $('op-z').onchange = e => { state.operon.zMut = e.target.value; onOperonChange(); };
  }

  /* ================= SUBTAB 3: QUIZ & CALCULATIONS ================= */
  function renderQuizTab() {
    const box = $('mol-quiz-panel');
    if (!box) return;

    const BANK = window.APP_TEACHER_BANK;
    const PRAC = window.APP_PRACTICE;
    if (window.APP_QSTATS) window.APP_QSTATS.registerCatalogQuestions('molecular', DATA.QUIZZES);
    const isTeacher = shellCtx && shellCtx.getRole && shellCtx.getRole() === 'teacher';
    const merged = BANK ? BANK.getMergedTopicQuestions('molecular', DATA.QUIZZES, state.quizSource) : DATA.QUIZZES;
    const list = merged.filter(q => {
      if (q.isCustomTeacher && state.quizSource !== 'all' && state.quizSource !== 'builtin') return true;
      if (state.quizScope === 'all') return true;
      if (state.quizScope === 'tx_tl') return q.scope === 'transcription' || q.scope === 'translation';
      return q.scope === state.quizScope;
    });
    const scopeKey = `${state.quizSource}_${state.quizScope}`;
    const sessInfo = PRAC
      ? PRAC.buildSessionList('molecular', scopeKey, list)
      : { items: list, totalPool: list.length, seenCount: 0, unseenCount: list.length, wrongCount: 0, session: { limit: 0, finished: false } };
    const displayList = sessInfo.items;

    const solved = displayList.filter(q => {
      const st = state.quizAnswers[q.id];
      if (!st) return false;
      if (q.type === 'tf') return (q.statements || []).every((_, si) => st[`s_${si}`] && st[`s_${si}`].isCorrect);
      return Boolean(st.isCorrect);
    }).length;

    const showKey = shellCtx && shellCtx.isTeacherMode();

    box.innerHTML = `
      ${BANK ? BANK.renderTopicControlBarHtml({ topicId: 'molecular', activeSource: state.quizSource, builtinCount: DATA.QUIZZES.length, isTeacher }) : ''}
      <div class="section-box">
        <div class="section-title-row" style="margin-bottom:8px">
          <div>
            <strong>📝 Luyện tập & Bài tập tính toán Di truyền phân tử</strong>
            <div class="helper-text" style="margin:2px 0 0">Gồm Trắc nghiệm nhiều lựa chọn, Đúng/Sai 4 ý và Trả lời ngắn tính toán DNA/mRNA/Polypeptide.</div>
          </div>
          <span class="pill sync-pill">Đúng lượt này: ${solved}/${displayList.length}</span>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <select id="mol-quiz-scope" class="compact-select">
            <option value="all" ${state.quizScope === 'all' ? 'selected' : ''}>Tất cả chủ đề Chương 1 (${merged.length} câu)</option>
            <option value="replication" ${state.quizScope === 'replication' ? 'selected' : ''}>Tái bản DNA & Công thức tính</option>
            <option value="tx_tl" ${state.quizScope === 'tx_tl' ? 'selected' : ''}>Phiên mã, Mã DT & Dịch mã (Bài 2)</option>
            <option value="transcription" ${state.quizScope === 'transcription' ? 'selected' : ''}>Phiên mã DNA → mRNA</option>
            <option value="translation" ${state.quizScope === 'translation' ? 'selected' : ''}>Mã di truyền & Dịch mã</option>
            <option value="mutation" ${state.quizScope === 'mutation' ? 'selected' : ''}>Đột biến điểm</option>
            <option value="operon" ${state.quizScope === 'operon' ? 'selected' : ''}>Điều hòa Operon lac</option>
            <option value="biotech" ${state.quizScope === 'biotech' ? 'selected' : ''}>Công nghệ di truyền (Bài 5)</option>
          </select>
          <button type="button" id="btn-mol-quiz-reset" class="small-btn">↺ Xóa đáp án đang hiện</button>
          <button type="button" id="btn-mol-challenge" class="small-btn accent-outline">⏱️ Thử thách Di truyền phân tử →</button>
        </div>
      </div>

      ${PRAC ? PRAC.renderSessionBarHtml({ topicId: 'molecular', scopeKey, fullList: list, sessionInfo: sessInfo, answerStateMap: state.quizAnswers }) : ''}

      <div class="hk1-question-list">
        ${displayList.map((q, idx) => renderQuizCard(q, idx, showKey)).join('')}
      </div>

      ${PRAC ? PRAC.renderSessionFooterHtml({ topicId: 'molecular', sessionInfo: sessInfo }) : ''}
    `;

    $('mol-quiz-scope').onchange = e => { state.quizScope = e.target.value; renderQuizTab(); };
    $('btn-mol-quiz-reset').onclick = () => {
      displayList.forEach(q => { delete state.quizAnswers[q.id]; });
      renderQuizTab();
    };
    $('btn-mol-challenge').onclick = () => {
      if (shellCtx) shellCtx.openChallengeForTopic('molecular', 'all');
    };
    if (PRAC) {
      PRAC.bindSessionBar({
        topicId: 'molecular',
        scopeKey,
        fullList: list,
        onRerender: renderQuizTab,
        onClearAnswers: () => { list.forEach(q => { delete state.quizAnswers[q.id]; }); }
      });
    }
    if (BANK) {
      BANK.bindTopicControlBar({
        topicId: 'molecular',
        topicTitle: 'Di truyền phân tử (Chương 1)',
        builtinQuestions: DATA.QUIZZES,
        getDisplayedQuestions: () => list,
        onSourceChange: src => { state.quizSource = src; renderQuizTab(); },
        onUpdated: () => renderQuizTab()
      });
    }

    const byId = new Map(displayList.map(q => [q.id, q]));

    box.querySelectorAll('[data-mol-mcq]').forEach(btn => {
      btn.onclick = () => {
        const q = byId.get(btn.dataset.molMcq);
        if (!q) return;
        const chosen = Number(btn.dataset.opt);
        const isCorrect = chosen === q.answer;
        state.quizAnswers[q.id] = { chosen, isCorrect };
        if (PRAC) PRAC.markAttempt('molecular', scopeKey, q.id, isCorrect);
        if (shellCtx) {
          shellCtx.recordOutcome({
            topicId: 'molecular', area: 'quiz', itemId: q.id, itemLabel: 'Câu hỏi Phân tử',
            detailKey: `mol:q:${q.id}`, xpAmount: 10, reason: 'Trả lời đúng câu Di truyền phân tử',
            isCorrect, completedTag: isCorrect ? `mol:${q.id}` : null, targetEl: btn
          });
        }
        renderQuizTab();
      };
    });

    box.querySelectorAll('[data-mol-tf]').forEach(btn => {
      btn.onclick = () => {
        const q = byId.get(btn.dataset.molTf);
        if (!q) return;
        const si = Number(btn.dataset.si);
        const val = btn.dataset.val === 'true';
        const st = q.statements[si];
        if (!st) return;
        const isCorrect = val === Boolean(st.answer);
        state.quizAnswers[q.id] = { ...(state.quizAnswers[q.id] || {}), [`s_${si}`]: { chosen: val, isCorrect } };
        const allDone = q.statements.every((_, k) => state.quizAnswers[q.id][`s_${k}`] && state.quizAnswers[q.id][`s_${k}`].isCorrect);
        const allTouched = q.statements.every((_, k) => Boolean(state.quizAnswers[q.id][`s_${k}`]));
        if (PRAC && (allTouched || isCorrect)) PRAC.markAttempt('molecular', scopeKey, q.id, allDone);
        if (shellCtx) {
          shellCtx.recordOutcome({
            topicId: 'molecular', area: 'quiz', itemId: q.id, itemLabel: 'Đúng/Sai Phân tử',
            detailKey: `mol:tf:${q.id}:${si}`, xpAmount: 6, reason: 'Trả lời đúng ý Đúng/Sai Phân tử',
            isCorrect, completedTag: allDone ? `mol:${q.id}` : null, targetEl: btn
          });
        }
        renderQuizTab();
      };
    });

    const submitShort = qid => {
      const q = byId.get(qid);
      const inp = box.querySelector(`[data-mol-short-inp="${qid}"]`);
      if (!q || !inp) return;
      const chk = checkNumericMatch(inp.value, q.answer, q.tolerance);
      state.quizAnswers[qid] = { rawInput: inp.value, checked: true, valid: chk.valid, isCorrect: chk.isCorrect };
      if (chk.valid && PRAC) PRAC.markAttempt('molecular', scopeKey, q.id, chk.isCorrect);
      if (chk.valid && shellCtx) {
        shellCtx.recordOutcome({
          topicId: 'molecular', area: 'practice', itemId: q.id, itemLabel: 'Tính toán Phân tử',
          detailKey: `mol:short:${q.id}`, xpAmount: 12, reason: 'Giải đúng bài tập tính toán Di truyền phân tử',
          isCorrect: chk.isCorrect, completedTag: chk.isCorrect ? `mol:${q.id}` : null, targetEl: inp
        });
      }
      renderQuizTab();
    };

    box.querySelectorAll('[data-mol-short-chk]').forEach(btn => { btn.onclick = () => submitShort(btn.dataset.molShortChk); });
    box.querySelectorAll('[data-mol-short-inp]').forEach(inp => {
      inp.addEventListener('keydown', e => {
        if (e.key === 'Enter') { e.preventDefault(); submitShort(inp.dataset.molShortInp); }
      });
    });
  }

  function renderQuizCard(q, idx, showKey) {
    const st = state.quizAnswers[q.id];
    if (q.type === 'mcq') {
      return `
        <article class="quiz-item hk1-q-card">
          <div class="section-title-row" style="margin-bottom:6px">
            <strong>Câu ${idx + 1}</strong>
            <span class="badge blue">Trắc nghiệm 4 lựa chọn</span>
          </div>
          <p class="quiz-q">${escapeHtml(q.question)}</p>
          <div class="quiz-options">
            ${q.options.map((o, oi) => {
              let cls = 'choice-btn';
              if (st && st.chosen === oi) cls += st.isCorrect ? ' correct' : ' wrong';
              else if (showKey && q.answer === oi) cls += ' correct';
              return `<button type="button" class="${cls}" data-mol-mcq="${escapeHtml(q.id)}" data-opt="${oi}"><strong>${String.fromCharCode(65 + oi)}.</strong> ${escapeHtml(o)}</button>`;
            }).join('')}
          </div>
          ${(st || showKey) ? `<div class="feedback-box ${st ? (st.isCorrect ? 'success' : 'error') : 'info'}">${st ? (st.isCorrect ? '✅ Chính xác!' : `❌ Chưa đúng (Đáp án: ${String.fromCharCode(65 + q.answer)}).`) : `👩‍🏫 Đáp án: <strong>${String.fromCharCode(65 + q.answer)}</strong>.`} ${escapeHtml(q.explain || q.explanation || '')}</div>` : ''}
        </article>
      `;
    }
    if (q.type === 'tf') {
      const tfState = st || {};
      return `
        <article class="quiz-item hk1-q-card">
          <div class="section-title-row" style="margin-bottom:6px">
            <strong>Câu ${idx + 1}</strong>
            <span class="badge purple">Đúng / Sai (4 ý)</span>
          </div>
          <p class="quiz-q">${escapeHtml(q.question)}</p>
          ${q.statements.map((stmt, si) => {
            const sa = tfState[`s_${si}`];
            return `
              <div class="tf-row">
                <div>${escapeHtml(stmt.text)}</div>
                <div class="tf-actions">
                  <button type="button" class="tf-btn ${sa && sa.chosen === true ? (sa.isCorrect ? 'correct' : 'wrong') : (showKey && stmt.answer === true ? 'correct' : '')}" data-mol-tf="${escapeHtml(q.id)}" data-si="${si}" data-val="true">Đúng</button>
                  <button type="button" class="tf-btn ${sa && sa.chosen === false ? (sa.isCorrect ? 'correct' : 'wrong') : (showKey && stmt.answer === false ? 'correct' : '')}" data-mol-tf="${escapeHtml(q.id)}" data-si="${si}" data-val="false">Sai</button>
                </div>
                ${(sa || showKey) ? `<div class="feedback-box ${sa ? (sa.isCorrect ? 'success' : 'error') : 'info'}">${escapeHtml(stmt.explain || '')}</div>` : ''}
              </div>
            `;
          }).join('')}
        </article>
      `;
    }
    return `
      <article class="quiz-item hk1-q-card">
        <div class="section-title-row" style="margin-bottom:6px">
          <strong>Câu ${idx + 1}</strong>
          <span class="badge amber">Trả lời ngắn (Số)</span>
        </div>
        <p class="quiz-q">${escapeHtml(q.question)}</p>
        <div class="practice-input-row">
          <input type="text" class="practice-input" data-mol-short-inp="${escapeHtml(q.id)}" value="${escapeHtml((st && st.rawInput) || '')}" placeholder="Nhập con số đáp án..." />
          <button type="button" class="small-btn primary-outline" data-mol-short-chk="${escapeHtml(q.id)}">Kiểm tra</button>
        </div>
        ${st && st.checked ? (
          !st.valid
            ? '<div class="feedback-box error">⚠️ Vui lòng nhập một con số hợp lệ.</div>'
            : `<div class="feedback-box ${st.isCorrect ? 'success' : 'error'}">${st.isCorrect ? '✅ Chính xác!' : `❌ Chưa đúng (Đáp án: <strong>${q.answer}</strong>).`} ${escapeHtml(q.explanation || '')}</div>`
        ) : (showKey ? `<div class="feedback-box info">👩‍🏫 Đáp án: <strong>${q.answer}</strong> — ${escapeHtml(q.explanation || '')}</div>` : '')}
      </article>
    `;
  }

  /* ================= SUBTAB 4: FORMULAS & SUMMARY ================= */
  function renderFormulasTab() {
    const box = $('mol-formulas-panel');
    if (!box) return;
    box.innerHTML = `
      <div class="section-box">
        <h3 style="margin:0 0 10px">📐 Hệ thống Công thức Giải nhanh — Chương 1: Di truyền phân tử (KNTT)</h3>
        <div class="info-grid">
          <div class="section-box" style="margin:0">
            <strong>1. Cấu trúc & Kích thước DNA mạch kép</strong>
            <ul class="guide-list">
              <li>Tổng nucleotide: <code>N = 2A + 2G = (2 × L) / 3,4 Å</code></li>
              <li>Chiều dài gene: <code>L = (N / 2) × 3,4 Å = (N / 2) × 0,34 nm</code></li>
              <li>Số chu kì xoắn: <code>C = N / 20 = L / 34 Å</code></li>
              <li>Liên kết hydrogen: <code>H = 2A + 3G</code></li>
              <li>Khối lượng phân tử: <code>M = N × 300 đvC</code></li>
            </ul>
          </div>
          <div class="section-box" style="margin:0">
            <strong>2. Tái bản DNA, Phiên mã & Dịch mã</strong>
            <ul class="guide-list">
              <li>Tái bản <code>k</code> lần tạo <code>2^k</code> DNA con; hoàn toàn mạch mới = <code>2^k − 2</code>.</li>
              <li>Nucleotide môi trường cung cấp: <code>N_mt = N × (2^k − 1)</code>.</li>
              <li>Số ribonucleotide trên mRNA: <code>rN = N / 2 = rA + rU + rG + rC</code>.</li>
              <li>Số bộ ba mã hóa: <code>rN / 3</code> (gồm 1 bộ ba kết thúc không mã hóa aa).</li>
              <li>Số aa trong chuỗi polypeptide hoàn chỉnh (bỏ Met mở đầu) = <code>(rN / 3) − 2</code>.</li>
            </ul>
          </div>
          <div class="section-box" style="margin:0">
            <strong>3. Phân loại Đột biến điểm</strong>
            <ul class="guide-list">
              <li><strong>Đồng nghĩa (câm):</strong> Đổi base nhưng codon mới cùng mã hóa 1 loại amino acid.</li>
              <li><strong>Sai nghĩa (missense):</strong> Đổi 1 amino acid (VD: bệnh hồng cầu hình liềm Glu → Val).</li>
              <li><strong>Vô nghĩa (nonsense):</strong> Tạo codon kết thúc sớm (UAA, UAG, UGA).</li>
              <li><strong>Dịch khung (frameshift):</strong> Mất hoặc thêm 1 cặp nu làm lệch toàn bộ khung đọc từ vị trí ĐB trở về cuối.</li>
            </ul>
          </div>
          <div class="section-box" style="margin:0">
            <strong>4. Quy tắc Operon lac (Jacob & Monod)</strong>
            <ul class="guide-list">
              <li><strong>Không Lactose:</strong> Protein ức chế bám vùng <code>O</code> → Operon TẮT.</li>
              <li><strong>Có Lactose:</strong> Allolactose bất hoạt protein ức chế → <code>O</code> trống → Phiên mã <code>lacZ, lacY, lacA</code>.</li>
              <li><strong>Hỏng lacI hoặc hỏng O:</strong> Mất khóa <code>O</code> → Mở liên tục cả khi không có lactose.</li>
              <li><strong>Hỏng Promoter P hoặc siêu ức chế lacIˢ:</strong> Luôn TẮT cả khi có lactose.</li>
            </ul>
          </div>
        </div>
      </div>
      ${window.APP_PRACTICE ? window.APP_PRACTICE.renderKnowledgeCardsHtml(DATA.KNOWLEDGE_CARDS, '📖 Kiến thức mở rộng & Lưu ý quan trọng — Di truyền phân tử') : ''}
    `;
  }

  /* ================= CHALLENGE GENERATOR (SEEDED) ================= */
  function generateSeededDnaQuestion(rng, kind) {
    const pick = arr => arr[Math.floor(rng() * arr.length)];
    if (kind === 'transcribe') {
      const bases = ['A', 'T', 'G', 'C'];
      const seq = 'TAC' + Array.from({ length: 6 }, () => pick(bases)).join('');
      const mrna = DATA.transcribeTemplateToMrna(seq);
      const wrong1 = seq.replace(/T/g, 'U');
      const wrong2 = DATA.complementDna(seq);
      const wrong3 = mrna.split('').reverse().join('');
      const opts = [mrna, wrong1, wrong2, wrong3].map((s, idx) => ({
        val: idx === 0 ? 'correct' : `w${idx}`,
        label: `5'–${s.match(/.{1,3}/g).join(' ')}–3'`
      }));
      const shuffled = window.APP_CHALLENGE ? window.APP_CHALLENGE.shuffle(opts, rng) : opts;
      return {
        topicId: 'molecular',
        qKind: 'mol_transcribe',
        kindLabel: 'Phiên mã DNA → mRNA',
        timeLimit: 45,
        caseName: 'Tổng hợp mRNA',
        prompt: `Cho đoạn mạch khuôn của một gene có trình tự: <strong>3'–${seq.match(/.{1,3}/g).join(' ')}–5'</strong>. Đoạn mRNA được phiên mã từ mạch khuôn trên là:`,
        inputType: 'choices',
        options: shuffled.map(o => ({ value: o.val, label: o.label })),
        correctValue: 'correct',
        correctLabel: `5'–${mrna.match(/.{1,3}/g).join(' ')}–3'`,
        explain: 'mRNA tổng hợp theo chiều 5\'→3\' bổ sung với mạch khuôn 3\'→5\' theo nguyên tắc A khuôn → U, T → A, G → C, C → G.'
      };
    }

    if (kind === 'hbonds') {
      const totalPairs = pick([1000, 1200, 1500, 1800]);
      const N = totalPairs * 2;
      const pctA = pick([20, 25, 30, 35]);
      const A = Math.round((pctA / 100) * N);
      const G = totalPairs - A;
      const H = 2 * A + 3 * G;
      return {
        topicId: 'molecular',
        qKind: 'mol_calc',
        kindLabel: 'Tính toán cấu trúc DNA',
        timeLimit: 60,
        caseName: 'Liên kết Hydrogen',
        prompt: `Một phân tử DNA mạch kép có tổng số <strong>${N} nucleotide</strong>, trong đó nucleotide loại A chiếm <strong>${pctA}%</strong>. Số liên kết hydrogen giữa hai mạch của DNA là bao nhiêu?`,
        inputType: 'short_answer',
        placeholder: 'Nhập số liên kết hydrogen...',
        targetNumber: H,
        tolerance: 0.01,
        correctValue: String(H),
        correctLabel: String(H),
        explain: `A = ${pctA}% × ${N} = ${A}; G = N/2 − A = ${totalPairs} − ${A} = ${G}. Số liên kết hydrogen H = 2A + 3G = 2×${A} + 3×${G} = ${H}.`
      };
    }

    // Operon lac dynamic scenario
    const scenarios = [
      { hasLac: false, lacI: 'loss', p: 'normal', o: 'normal', ans: 'on', ansLabel: 'Mở (vẫn phiên mã bình thường)', ex: 'Đột biến hỏng lacI khiến tế bào không có protein ức chế bám vùng O → Operon lac tự mở liên tục kể cả khi không có lactose.' },
      { hasLac: true, lacI: 'normal', p: 'broken', o: 'normal', ans: 'off', ansLabel: 'Tắt (không phiên mã)', ex: 'Promoter P bị hỏng nên RNA polymerase không bám vào khởi đầu phiên mã được dù môi trường có lactose.' },
      { hasLac: false, lacI: 'normal', p: 'normal', o: 'broken', ans: 'on', ansLabel: 'Mở (vẫn phiên mã bình thường)', ex: 'Vùng vận hành O bị đột biến không bám được protein ức chế → RNA polymerase vẫn phiên mã dù không có lactose.' },
      { hasLac: true, lacI: 'super', p: 'normal', o: 'normal', ans: 'off', ansLabel: 'Tắt (không phiên mã)', ex: 'Đột biến siêu ức chế lacIˢ khiến protein ức chế không gắn được allolactose nên luôn khóa chặt vùng O.' }
    ];
    const sc = pick(scenarios);
    return {
      topicId: 'molecular',
      qKind: 'mol_operon',
      kindLabel: 'Điều hòa Operon lac',
      timeLimit: 50,
      caseName: 'Jacob–Monod',
      prompt: `Ở vi khuẩn E. coli: Môi trường <strong>${sc.hasLac ? 'CÓ lactose' : 'KHÔNG có lactose'}</strong>, trạng thái vùng: <code>lacI</code> ${sc.lacI === 'normal' ? 'bình thường' : (sc.lacI === 'loss' ? 'bị đột biến hỏng' : 'bị đột biến siêu ức chế')}, <code>P</code> ${sc.p === 'normal' ? 'bình thường' : 'bị hỏng'}, <code>O</code> ${sc.o === 'normal' ? 'bình thường' : 'bị hỏng'}. Cụm gene cấu trúc Z, Y, A sẽ ở trạng thái nào?`,
      inputType: 'choices',
      options: [
        { value: 'on', label: '🟢 Mở (Phiên mã tạo enzyme Z, Y, A)' },
        { value: 'off', label: '🔴 Tắt (Không phiên mã)' }
      ],
      correctValue: sc.ans,
      correctLabel: sc.ansLabel,
      explain: sc.ex
    };
  }

  /* ================= WORKSHEET EXPORT RENDERER ================= */
  function renderWorksheetExercise(ex, { exerciseNumber, totalExercises, isTeacherKey, incQuiz, incInfo }) {
    const title = ex.fullName || ex.label;
    let html = `
      <div class="ws-exercise-block">
        ${totalExercises > 1 ? `<div style="font-size:1.02rem;font-weight:800;color:#0369a1;margin-bottom:6px">PHẦN ${exerciseNumber}: ${escapeHtml(title)}</div>` : ''}
    `;

    if (ex.id === 'mol_gene_hbb') {
      const gene = DATA.PRESET_GENES[0];
      const mrna = DATA.transcribeTemplateToMrna(gene.template3to5);
      const prot = DATA.translateMrna(mrna);
      const mut = DATA.analyzePointMutation(gene.template3to5, { type: 'sub', index: gene.sickleIdx, newBase: gene.sickleBase });
      html += `
        <p style="margin:0 0 6px">Cho đoạn mạch khuôn của gene mã hóa đầu chuỗi β-globin ở người (HbA):</p>
        <div style="font-family:monospace;font-size:13px;background:#f8fafc;border:1px solid #cbd5e1;padding:8px 10px;border-radius:8px;margin-bottom:8px">
          <strong>3' – ${gene.template3to5.match(/.{1,3}/g).join(' ')} – 5'</strong>
        </div>
        ${incInfo !== false ? `<p style="font-size:12.5px;color:#475569;margin:0 0 8px"><em>Gợi ý mã di truyền: AUG=Met, GUG=Val, CAC=His, CUG=Leu, ACU=Thr, CCU=Pro, GAG=Glu, UAA=Kết thúc.</em></p>` : ''}
        <ol style="margin:0 0 8px;padding-left:20px;font-size:13px">
          <li>Viết trình tự phân tử mRNA (5'→3') và chuỗi polypeptide tương ứng.</li>
          <li>Nếu cặp nucleotide thứ ${gene.sickleIdx + 1} trên mạch khuôn đổi từ <strong>T–A thành A–T</strong> (gây bệnh hồng cầu hình liềm HbS), chuỗi polypeptide thay đổi thế nào? Đây là dạng đột biến điểm gì?</li>
        </ol>
        ${isTeacherKey ? `
          <div class="ws-ans-box">
            <div><strong>1. mRNA chuẩn:</strong> 5'–${mrna.match(/.{1,3}/g).join(' ')}–3' → <strong>${escapeHtml(prot.proteinText)}</strong></div>
            <div><strong>2. Sau đột biến:</strong> ${escapeHtml(mut.impactDetail)} (<strong>${escapeHtml(mut.kindLabel)}</strong>).</div>
          </div>
        ` : ''}
      `;
    } else if (ex.id === 'mol_operon') {
      html += `
        <p style="margin:0 0 6px">Hoàn thành bảng phân tích trạng thái hoạt động của Operon lac (E. coli) trong các tình huống sau:</p>
        <table class="ws-geno-table">
          <thead>
            <tr>
              <th>Tình huống</th>
              <th>Lactose</th>
              <th>Đột biến vùng</th>
              <th>Trạng thái Z, Y, A</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>1</td><td>Không có</td><td>Không đột biến</td><td>${isTeacherKey ? '<strong>Tắt</strong> (Protein ức chế bám O)' : '....................'}</td></tr>
            <tr><td>2</td><td>Có lactose</td><td>Không đột biến</td><td>${isTeacherKey ? '<strong>Mở</strong> (Allolactose bất hoạt protein ức chế)' : '....................'}</td></tr>
            <tr><td>3</td><td>Không có</td><td>Hỏng gene <code>lacI</code></td><td>${isTeacherKey ? '<strong>Mở liên tục</strong> (Không có protein ức chế)' : '....................'}</td></tr>
            <tr><td>4</td><td>Có lactose</td><td>Hỏng vùng <code>P</code></td><td>${isTeacherKey ? '<strong>Tắt</strong> (RNA polymerase không bám được P)' : '....................'}</td></tr>
          </tbody>
        </table>
      `;
    } else if (incQuiz !== false) {
      const wQs = DATA.QUIZZES.slice(0, 6);
      if (window.APP_EXPORT && window.APP_EXPORT.collectExportedQuestions) {
        window.APP_EXPORT.collectExportedQuestions('molecular', wQs);
      }
      if (window.APP_TEACHER_BANK && window.APP_TEACHER_BANK.buildQuestionsWorksheetHtml) {
        html += window.APP_TEACHER_BANK.buildQuestionsWorksheetHtml(wQs, { isTeacherKey });
      }
    }

    html += `</div>`;
    return html;
  }

  /* ================= SHELL TEMPLATE & REGISTRATION ================= */
  function switchSubtab(tabName) {
    state.activeSubtab = tabName;
    if (!mountContainer) return;
    mountContainer.querySelectorAll('.subtab').forEach(b => {
      const ok = b.dataset.tab === tabName;
      b.classList.toggle('active', ok);
      b.setAttribute('aria-selected', ok ? 'true' : 'false');
    });
    mountContainer.querySelectorAll('.mol-tab-panel').forEach(p => {
      p.classList.toggle('active', p.id === `mol-${tabName}-panel`);
    });
    if (tabName === 'central') renderCentralTab();
    else if (tabName === 'mutation') renderMutationTab();
    else if (tabName === 'quiz') renderQuizTab();
    else if (tabName === 'formulas') renderFormulasTab();
  }

  function buildTemplateHtml() {
    return `
      <div class="mol-workspace">
        <div class="card">
          <div class="mol-hero-head">
            <div class="title-row">
              <h2 style="margin:0;font-size:1.25rem">🧬 Chuyên đề 1: Di truyền phân tử — Sinh học 12 (KNTT)</h2>
              <span class="badge green">Chương 1</span>
              <span class="badge purple">Tương tác trực quan</span>
            </div>
            <p class="helper-text" style="margin:4px 0 0">Mô phỏng DNA → mRNA → Polypeptide, Bảng mã 64 codon, Thử nghiệm Đột biến điểm, Công tắc Operon lac & Bài tập tính toán.</p>
          </div>

          <div class="subtabs" role="tablist">
            <button class="subtab active" data-tab="formulas" role="tab">1. Kiến thức &amp; Công thức</button>
            <button class="subtab" data-tab="central" role="tab">2. DNA → Protein &amp; Mã DT</button>
            <button class="subtab" data-tab="mutation" role="tab">3. Đột biến &amp; Operon lac</button>
            <button class="subtab" data-tab="quiz" role="tab">4. Luyện tập &amp; Tính toán</button>
          </div>

          <div id="mol-formulas-panel" class="mol-tab-panel active"></div>
          <div id="mol-central-panel" class="mol-tab-panel"></div>
          <div id="mol-mutation-panel" class="mol-tab-panel"></div>
          <div id="mol-quiz-panel" class="mol-tab-panel"></div>
        </div>
      </div>
      ${window.APP_PRACTICE ? window.APP_PRACTICE.renderKnowledgeCardsHtml(DATA.KNOWLEDGE_CARDS, '📖 Kiến thức mở rộng & Lưu ý quan trọng — Di truyền phân tử') : ''}
    `;
  }

  TOPICS.register({
    id: 'molecular',
    status: 'ready',

    mount(containerEl, ctx) {
      mountContainer = containerEl;
      shellCtx = ctx;
      containerEl.innerHTML = buildTemplateHtml();
      containerEl.querySelectorAll('.subtab').forEach(btn => {
        btn.addEventListener('click', () => switchSubtab(btn.dataset.tab));
      });
      if (ctx && ctx.trackView) ctx.trackView('molecular', 'home', 0, 'Di truyền phân tử');
      if (window.APP_TEACHER_BANK) {
        window.APP_TEACHER_BANK.refreshCloudForTopic('molecular').then(() => {
          if (mountContainer && state.activeSubtab === 'quiz') renderQuizTab();
        });
        window.APP_TEACHER_BANK.resolvePendingSetForTopic('molecular', ctx).then(found => {
          if (found) {
            state.quizSource = found.id;
            if (mountContainer) switchSubtab('quiz');
          }
        });
      }
      switchSubtab(state.activeSubtab || 'formulas');
    },

    unmount() {
      mountContainer = null;
    },

    onShellStateChange(ctx) {
      shellCtx = ctx;
      if (mountContainer) switchSubtab(state.activeSubtab || 'formulas');
    },

    getProgressSummary(STUDENT) {
      const done = STUDENT ? STUDENT.getCompletedByTopic('molecular').length : 0;
      const total = DATA.QUIZZES.length;
      return {
        label: 'Câu phân tử đã giải',
        done,
        total,
        pct: total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0
      };
    },

    getChallengeScopes() {
      return [
        { id: 'all', label: '🎲 Tổng hợp Di truyền phân tử (Phiên mã, Tính toán, Đột biến, Operon)' },
        { id: 'dna_rna', label: '🧬 Tái bản, Phiên mã, Dịch mã & Công thức DNA' },
        { id: 'mutation', label: '🧪 Đột biến điểm (Đồng nghĩa / Sai nghĩa / Vô nghĩa / Dịch khung)' },
        { id: 'operon', label: '🎛️ Điều hòa biểu hiện gene Operon lac' },
        { id: 'biotech', label: '✂️ Công nghệ di truyền (DNA tái tổ hợp, PCR, CRISPR)' }
      ];
    },

    generateChallengeQuestions(rng, { count = 6, scopeId = 'all' }) {
      const qs = [];
      let bankPool = DATA.QUIZZES.filter(q => q.type !== 'tf');
      if (scopeId === 'dna_rna') bankPool = bankPool.filter(q => ['replication', 'transcription', 'translation'].includes(q.scope));
      else if (scopeId === 'mutation') bankPool = bankPool.filter(q => q.scope === 'mutation');
      else if (scopeId === 'operon') bankPool = bankPool.filter(q => q.scope === 'operon');
      else if (scopeId === 'biotech') bankPool = bankPool.filter(q => q.scope === 'biotech');

      const shuffledBank = window.APP_CHALLENGE ? window.APP_CHALLENGE.shuffle(bankPool, rng) : bankPool;
      let bankIdx = 0;

      for (let i = 0; i < count; i++) {
        // Mix seeded algorithmic questions + bank questions
        if (i % 2 === 0 && (scopeId === 'all' || scopeId === 'dna_rna' || scopeId === 'operon')) {
          const kind = scopeId === 'operon' ? 'operon' : (scopeId === 'dna_rna' ? (i % 4 === 0 ? 'transcribe' : 'hbonds') : ['transcribe', 'hbonds', 'operon'][i % 3]);
          qs.push(generateSeededDnaQuestion(rng, kind));
        } else {
          const q = shuffledBank[bankIdx % shuffledBank.length];
          bankIdx++;
          if (q.type === 'short') {
            qs.push({
              topicId: 'molecular',
              qKind: 'mol_short',
              kindLabel: 'Tính toán Di truyền phân tử',
              timeLimit: 60,
              caseName: 'Công thức DNA/RNA',
              prompt: q.question,
              inputType: 'short_answer',
              placeholder: 'Nhập con số...',
              targetNumber: q.answer,
              tolerance: q.tolerance || 0.01,
              correctValue: String(q.answer),
              correctLabel: String(q.answer),
              explain: q.explanation || ''
            });
          } else {
            qs.push({
              topicId: 'molecular',
              qKind: 'mol_mcq',
              kindLabel: 'Di truyền phân tử',
              timeLimit: 45,
              caseName: 'Chương 1 KNTT',
              prompt: q.question,
              inputType: 'choices',
              options: q.options.map((o, oi) => ({ value: String(oi), label: `${String.fromCharCode(65 + oi)}. ${o}` })),
              correctValue: String(q.answer),
              correctLabel: `${String.fromCharCode(65 + q.answer)}. ${q.options[q.answer]}`,
              explain: q.explain || ''
            });
          }
        }
      }
      return qs;
    },

    gradeChallengeAnswer(q, userAnswer) {
      if (q.inputType === 'short_answer') {
        const chk = checkNumericMatch(userAnswer, q.targetNumber, q.tolerance);
        return {
          isCorrect: chk.valid && chk.isCorrect,
          timedOutOrEmpty: false,
          userDisplay: String(userAnswer).trim()
        };
      }
      return null;
    },

    getExportables() {
      return [
        { id: 'mol_gene_hbb', label: '🩸 Bài tập DNA → mRNA → Protein & HbS', fullName: 'Phiên mã, Dịch mã & Đột biến Hồng cầu hình liềm', variantCount: 1 },
        { id: 'mol_operon', label: '🎛️ Bảng phân tích điều hòa Operon lac', fullName: 'Điều hòa biểu hiện gene Operon lac (E. coli)', variantCount: 1 },
        { id: 'mol_quiz_calc', label: '📝 Trắc nghiệm Di truyền phân tử (Chương 1)', fullName: 'Bộ câu hỏi Chương 1 — Di truyền phân tử', variantCount: 1 }
      ];
    },

    getCurrentExportKey() {
      return 'molecular:mol_gene_hbb';
    },

    renderWorksheetExercise,

    getGuideHtml() {
      return `
        <ul class="guide-list">
          <li><strong>Tab 1 (DNA → Protein & Mã DT):</strong> Chọn gene mẫu KNTT hoặc nhập trình tự mạch khuôn <code>3'→5'</code> để xem thẳng mRNA, chuỗi polypeptide, thông số <code>N, L, H</code> và tra nhanh bảng 64 bộ ba.</li>
          <li><strong>Tab 2 (Đột biến & Operon lac):</strong> Bấm trực tiếp lên từng nucleotide để thử thay thế/mất/thêm 1 cặp nu và bật/tắt lactose hay đột biến vùng <code>lacI, P, O, lacZ</code> trên sơ đồ SVG động.</li>
          <li><strong>Tab 3 (Luyện tập) & Thử thách:</strong> Làm câu hỏi chuẩn TN THPT 2025 và thi đấu sinh đề tự động theo <code>seed</code>.</li>
        </ul>
      `;
    }
  });
})();
