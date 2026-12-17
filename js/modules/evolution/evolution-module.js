/**
 * Mô-đun Chuyên đề 5: Tiến hóa — Sinh học 12 (Kết nối tri thức với cuộc sống).
 * Bao gồm:
 *  - Tab 1: Mô phỏng 20 thế hệ 5 nhân tố tiến hóa (Đột biến, Di–nhập gene, CLTN, Phiêu bạt di truyền, Giao phối không ngẫu nhiên)
 *  - Tab 2: Bằng chứng Tiến hóa (Cytochrome c phân tử & Thực hành phân biệt Tương đồng / Tương tự / Thoái hóa)
 *  - Tab 3: Cơ chế hình thành loài mới (SVG Cách li địa lí vs Lai xa đa bội hóa) & Phân loại Cách li sinh sản
 *  - Tab 4: Luyện tập Chương 4 chuẩn TN THPT 2025
 *  - Tích hợp Thử thách theo seed & Xuất phiếu bài tập
 */
(function () {
  const DATA = window.EVOLUTION_DATA;
  const TOPICS = window.APP_TOPICS;
  if (!DATA || !TOPICS) return;

  const $ = id => document.getElementById(id);
  let shellCtx = null;
  let mountContainer = null;

  const state = {
    activeSubtab: 'formulas', // 'formulas' | 'factors' | 'evidence' | 'speciation' | 'quiz'

    // Tab 1 simulation
    p0: 0.5,
    selectionMode: 'against_aa',
    driftMode: 'off', // 'off' | 'small' | 'large'
    migrationRate: 0,
    mutationRate: 0,
    driftSeed: 4242,

    // Tab 2 anatomy sorting
    anatomyAnswers: {},

    // Tab 3 speciation & isolation
    specView: 'allopatric', // 'allopatric' | 'polyploidy'
    isoAnswers: {},

    // Tab 4 quiz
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

  function fmtDec(n, d = 3) {
    const f = Math.pow(10, d);
    return String(Math.round((Number(n) || 0) * f) / f).replace('.', ',');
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

  function checkNumericMatch(userVal, targetAns, tol = 0.02) {
    const u = parseNumericInput(userVal);
    const t = Number(targetAns);
    if (!Number.isFinite(u) || !Number.isFinite(t)) return { valid: false, isCorrect: false };
    return { valid: true, isCorrect: Math.abs(u - t) <= Math.max(0.001, Number(tol) || 0.02), parsed: u };
  }

  /* ================= SUBTAB 1: 5 EVOLUTIONARY FACTORS ================= */
  function buildFactorsSvg(rows) {
    const W = 640, H = 238, padL = 46, padR = 20, padT = 46, padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxG = Math.max(1, rows.length - 1);
    const toX = g => padL + (g / maxG) * plotW;
    const toY = v => padT + (1 - v) * plotH;

    const ptsP = rows.map(r => `${toX(r.gen).toFixed(1)},${toY(r.p).toFixed(1)}`).join(' ');
    const ptsQ = rows.map(r => `${toX(r.gen).toFixed(1)},${toY(r.q).toFixed(1)}`).join(' ');
    const ptsH = rows.map(r => `${toX(r.gen).toFixed(1)},${toY(r.het).toFixed(1)}`).join(' ');

    return `
      <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Đồ thị biến đổi tần số allele theo các nhân tố tiến hóa">
        <rect x="0" y="0" width="${W}" height="${H}" rx="10" fill="#f8fafc"/>
        <!-- Legend strip strictly above chart area -->
        <rect x="175" y="10" width="320" height="24" rx="7" fill="#ffffff" stroke="#cbd5e1"/>
        <circle cx="195" cy="22" r="4.5" fill="#16a34a"/><text x="204" y="26" font-size="11" font-weight="700" fill="#166534">p(A)</text>
        <circle cx="272" cy="22" r="4.5" fill="#dc2626"/><text x="281" y="26" font-size="11" font-weight="700" fill="#991b1b">q(a)</text>
        <circle cx="354" cy="22" r="4.5" fill="#f59e0b"/><text x="363" y="26" font-size="11" font-weight="700" fill="#92400e">Dị hợp (2pq)</text>

        ${[0, 0.25, 0.5, 0.75, 1].map(v => {
          const y = toY(v);
          return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#e2e8f0"/>
                  <text x="${padL - 6}" y="${y + 4}" text-anchor="end" fill="#64748b" font-size="10">${fmtDec(v, 2)}</text>`;
        }).join('')}
        <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" stroke="#94a3b8" stroke-width="1.5"/>
        <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="#94a3b8" stroke-width="1.5"/>

        <polyline fill="none" stroke="#16a34a" stroke-width="3" points="${ptsP}"/>
        <polyline fill="none" stroke="#dc2626" stroke-width="3" points="${ptsQ}"/>
        <polyline fill="none" stroke="#f59e0b" stroke-width="2" stroke-dasharray="5 3" points="${ptsH}"/>

        ${[0, 5, 10, 15, 20].filter(g => g <= maxG).map(g => `
          <text x="${toX(g)}" y="${H - 10}" text-anchor="middle" fill="#475569" font-size="10.5">F${g}</text>
        `).join('')}
      </svg>
    `;
  }

  function renderFactorsTab() {
    const box = $('evo-factors-panel');
    if (!box) return;

    const enableDrift = state.driftMode !== 'off';
    const popSize = state.driftMode === 'small' ? 20 : 2000;
    const sim = DATA.simulateEvolutionFactors({
      p0: state.p0,
      popSize,
      enableDrift,
      selectionMode: state.selectionMode,
      migrationRate: state.migrationRate,
      migrationDonorP: 0.9,
      mutationRate: state.mutationRate,
      generations: 20,
      driftSeed: state.driftSeed
    });

    box.innerHTML = `
      <div class="section-box">
        <div class="section-title-row" style="margin-bottom:8px">
          <div>
            <strong>📉 Mô phỏng 20 Thế hệ: Tác động của các Nhân tố Tiến hóa lên Tần số Allele</strong>
            <div class="helper-text" style="margin:2px 0 0">Bật/tắt Chọn lọc tự nhiên, Phiêu bạt di truyền (kích thước quần thể nhỏ vs lớn), Di–nhập gene hoặc Đột biến để quan sát đường đi của <code>p(A)</code> và <code>q(a)</code>.</div>
          </div>
          <span class="badge green">p₀=${fmtDec(sim.startP, 2)} → p₂₀=${fmtDec(sim.endP, 2)}</span>
        </div>

        <div class="hk1-filters-grid" style="margin-bottom:10px">
          <label class="export-field">
            <span>Tần số p₀(A) xuất phát:</span>
            <select id="evo-p0" class="compact-select">
              ${[0.2, 0.4, 0.5, 0.6, 0.8].map(v => `<option value="${v}" ${state.p0 === v ? 'selected' : ''}>p₀ = ${fmtDec(v, 1)} (q₀ = ${fmtDec(1 - v, 1)})</option>`).join('')}
            </select>
          </label>
          <label class="export-field">
            <span>Chọn lọc tự nhiên (CLTN):</span>
            <select id="evo-sel-mode" class="compact-select">
              <option value="none" ${state.selectionMode === 'none' ? 'selected' : ''}>Không chọn lọc (Trung tính)</option>
              <option value="against_aa" ${state.selectionMode === 'against_aa' ? 'selected' : ''}>🦅 CLTN chống lại kiểu hình lặn (aa yếu)</option>
              <option value="against_dom" ${state.selectionMode === 'against_dom' ? 'selected' : ''}>🦅 CLTN chống lại kiểu hình trội (A– yếu)</option>
              <option value="het_adv" ${state.selectionMode === 'het_adv' ? 'selected' : ''}>🌟 Ưu thế dị hợp tử (Aa sống tốt nhất)</option>
            </select>
          </label>
          <label class="export-field">
            <span>Phiêu bạt di truyền (Ngẫu nhiên):</span>
            <select id="evo-drift-mode" class="compact-select">
              <option value="off" ${state.driftMode === 'off' ? 'selected' : ''}>Tắt (Quần thể rất lớn)</option>
              <option value="small" ${state.driftMode === 'small' ? 'selected' : ''}>🎲 Bật — Quần thể NHỎ (N = 20, dao động mạnh!)</option>
              <option value="large" ${state.driftMode === 'large' ? 'selected' : ''}>Bật — Quần thể LỚN (N = 2000, ổn định hơn)</option>
            </select>
          </label>
          <label class="export-field">
            <span>Di – Nhập gene (từ QT có p = 0,9):</span>
            <select id="evo-mig" class="compact-select">
              <option value="0" ${state.migrationRate === 0 ? 'selected' : ''}>Không di – nhập gene (m = 0)</option>
              <option value="0.05" ${state.migrationRate === 0.05 ? 'selected' : ''}>Nhập cư nhẹ (m = 5%/thế hệ)</option>
              <option value="0.2" ${state.migrationRate === 0.2 ? 'selected' : ''}>Nhập cư mạnh (m = 20%/thế hệ)</option>
            </select>
          </label>
          <label class="export-field">
            <span>Đột biến thuận (A → a):</span>
            <select id="evo-mut" class="compact-select">
              <option value="0" ${state.mutationRate === 0 ? 'selected' : ''}>Không xét (rất nhỏ 10⁻⁶)</option>
              <option value="0.02" ${state.mutationRate === 0.02 ? 'selected' : ''}>Tác nhân gây đột biến mạnh (u = 0,02)</option>
            </select>
          </label>
          <div class="export-field" style="justify-content:flex-end">
            <span>Thử lại ngẫu nhiên:</span>
            <button type="button" id="btn-evo-reroll" class="small-btn primary-outline">🎲 Lắc ngẫu nhiên Phiêu bạt</button>
          </div>
        </div>

        <div class="evo-svg-box">
          ${buildFactorsSvg(sim.rows)}
        </div>
      </div>

      <div class="section-box">
        <strong style="display:block;margin-bottom:8px">📋 Bảng So sánh Tổng hợp 5 Nhân tố Tiến hóa (Chuẩn SGK KNTT)</strong>
        <div class="evo-table-wrap">
          <table class="evo-table">
            <thead>
              <tr>
                <th>Nhân tố tiến hóa</th>
                <th>Đổi tần số allele?</th>
                <th>Đổi thành phần KG?</th>
                <th>Hướng tác động</th>
                <th>Ảnh hưởng vốn gene</th>
              </tr>
            </thead>
            <tbody>
              ${DATA.FIVE_FACTORS_TABLE.map(r => `
                <tr>
                  <td><strong>${escapeHtml(r.name)}</strong></td>
                  <td>${escapeHtml(r.changeAllele)}</td>
                  <td>${escapeHtml(r.changeGeno)}</td>
                  <td>${escapeHtml(r.direction)}</td>
                  <td>${escapeHtml(r.diversity)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    $('evo-p0').onchange = e => { state.p0 = Number(e.target.value); renderFactorsTab(); };
    $('evo-sel-mode').onchange = e => { state.selectionMode = e.target.value; renderFactorsTab(); };
    $('evo-drift-mode').onchange = e => { state.driftMode = e.target.value; renderFactorsTab(); };
    $('evo-mig').onchange = e => { state.migrationRate = Number(e.target.value); renderFactorsTab(); };
    $('evo-mut').onchange = e => { state.mutationRate = Number(e.target.value); renderFactorsTab(); };
    $('btn-evo-reroll').onclick = () => {
      state.driftSeed = Math.floor(Math.random() * 100000);
      if (state.driftMode === 'off') state.driftMode = 'small';
      renderFactorsTab();
    };
  }

  /* ================= SUBTAB 2: EVOLUTIONARY EVIDENCE ================= */
  function renderEvidenceTab() {
    const box = $('evo-evidence-panel');
    if (!box) return;

    const solvedCount = DATA.ANATOMY_ITEMS.filter(it => state.anatomyAnswers[it.id] === it.kind).length;

    box.innerHTML = `
      <div class="section-box">
        <div class="section-title-row" style="margin-bottom:8px">
          <div>
            <strong>🧬 Bằng chứng Sinh học phân tử: Sai khác Amino Acid của Cytochrome c so với Người</strong>
            <div class="helper-text" style="margin:2px 0 0">Các loài càng có quan hệ họ hàng gần gũi thì trình tự DNA và protein (như Cytochrome c gồm 104 amino acid) càng giống nhau!</div>
          </div>
          <span class="badge blue">So sánh 104 amino acid</span>
        </div>

        <div>
          ${DATA.CYTOCHROME_C.map(sp => {
            const pct = Math.min(100, Math.round((sp.diff / 44) * 100));
            return `
              <div class="inh-bar-row">
                <span><strong>${escapeHtml(sp.species)}</strong></span>
                <div class="inh-bar-track"><div class="inh-bar-fill" style="width:${pct}%;background:${sp.diff === 0 ? '#16a34a' : (sp.diff <= 13 ? '#0284c7' : '#f59e0b')}"></div></div>
                <span style="text-align:right"><strong>${sp.diff} aa khác</strong></span>
              </div>
              <div style="font-size:0.78rem;color:#475569;margin:-2px 0 6px">${escapeHtml(sp.note)}</div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="section-box">
        <div class="section-title-row" style="margin-bottom:8px">
          <div>
            <strong>🦴 Thực hành Phân biệt Bằng chứng Giải phẫu So sánh</strong>
            <div class="helper-text" style="margin:2px 0 0">Chọn phân loại đúng cho mỗi ví dụ kinh điển: <em>Tương đồng</em> (cùng nguồn gốc), <em>Tương tự</em> (khác nguồn gốc, cùng chức năng) hay <em>Thoái hóa</em>.</div>
          </div>
          <span class="pill sync-pill">Đúng: ${solvedCount}/${DATA.ANATOMY_ITEMS.length}</span>
        </div>

        ${DATA.ANATOMY_ITEMS.map((it, idx) => {
          const picked = state.anatomyAnswers[it.id];
          const ok = picked === it.kind;
          return `
            <div class="evo-sort-card">
              <div style="font-weight:700;margin-bottom:6px">${idx + 1}. ${escapeHtml(it.pair)}</div>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                ${[
                  { k: 'homologous', lbl: '🔗 Cơ quan tương đồng' },
                  { k: 'analogous', lbl: '🦋 Cơ quan tương tự' },
                  { k: 'vestigial', lbl: '🦴 Cơ quan thoái hóa' }
                ].map(opt => {
                  let cls = 'small-btn';
                  if (picked === opt.k) cls += ok ? ' primary-outline' : ' danger-outline';
                  return `<button type="button" class="${cls}" data-anat-id="${it.id}" data-anat-kind="${opt.k}">${opt.lbl}</button>`;
                }).join('')}
              </div>
              ${picked ? `
                <div class="feedback-box ${ok ? 'success' : 'error'}" style="margin-top:8px">
                  ${ok ? '✅ Chính xác!' : `❌ Chưa đúng (Đây là <strong>${escapeHtml(it.answerLabel)}</strong>).`} ${escapeHtml(it.explain)}
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>
    `;

    box.querySelectorAll('[data-anat-id]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.anatId;
        const kind = btn.dataset.anatKind;
        const item = DATA.ANATOMY_ITEMS.find(x => x.id === id);
        if (!item) return;
        state.anatomyAnswers[id] = kind;
        const isCorrect = kind === item.kind;
        if (shellCtx) {
          shellCtx.recordOutcome({
            topicId: 'evolution', area: 'practice', itemId: id, itemLabel: 'Giải phẫu so sánh',
            detailKey: `evo:anat:${id}`, xpAmount: 8, reason: 'Phân biệt đúng bằng chứng giải phẫu',
            isCorrect, completedTag: isCorrect ? `evo:${id}` : null, targetEl: btn
          });
        }
        renderEvidenceTab();
      };
    });
  }

  /* ================= SUBTAB 3: SPECIATION & ISOLATION ================= */
  function buildSpeciationSvg(mode) {
    if (mode === 'polyploidy') {
      return `
        <svg viewBox="0 0 680 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sơ đồ hình thành loài bằng lai xa và đa bội hóa">
          <rect x="0" y="0" width="680" height="180" rx="10" fill="#f8fafc"/>
          <text x="18" y="24" fill="#0f172a" font-size="13" font-weight="800">Con đường nhanh ở thực vật: Lai xa + Đa bội hóa (Không cần cách li địa lí)</text>

          <rect x="18" y="50" width="114" height="44" rx="8" fill="#dbeafe" stroke="#2563eb"/>
          <text x="75" y="70" text-anchor="middle" font-size="12" font-weight="800" fill="#1e3a8a">Loài A (2n_A)</text>
          <text x="75" y="86" text-anchor="middle" font-size="10.5" fill="#1d4ed8">Giao tử n_A</text>

          <rect x="18" y="112" width="114" height="44" rx="8" fill="#fce7f3" stroke="#db2777"/>
          <text x="75" y="132" text-anchor="middle" font-size="12" font-weight="800" fill="#9d174d">Loài B (2n_B)</text>
          <text x="75" y="148" text-anchor="middle" font-size="10.5" fill="#be185d">Giao tử n_B</text>

          <path d="M 136 72 L 204 103 M 136 134 L 204 103" stroke="#475569" stroke-width="2"/>
          <text x="168" y="58" text-anchor="middle" font-size="11" font-weight="700" fill="#334155">Lai xa</text>

          <rect x="208" y="74" width="156" height="58" rx="10" fill="#fef3c7" stroke="#f59e0b"/>
          <text x="286" y="98" text-anchor="middle" font-size="12" font-weight="800" fill="#92400e">Con lai (n_A + n_B)</text>
          <text x="286" y="116" text-anchor="middle" font-size="11" fill="#b45309">⛔ Bất thụ (NST lệch cặp)</text>

          <path d="M 368 103 L 456 103 L 446 96 M 456 103 L 446 110" stroke="#16a34a" stroke-width="2.5" fill="none"/>
          <text x="412" y="88" text-anchor="middle" font-size="11" font-weight="800" fill="#15803d">Đa bội hóa</text>

          <rect x="462" y="64" width="200" height="78" rx="10" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
          <text x="562" y="88" text-anchor="middle" font-size="12.5" font-weight="800" fill="#166534">Thể Song Nhị Bội</text>
          <text x="562" y="106" text-anchor="middle" font-size="12" font-weight="700" fill="#14532d">2n_A + 2n_B (Loài mới!)</text>
          <text x="562" y="124" text-anchor="middle" font-size="10.5" fill="#166534">✅ Hữu thụ & Cách li sinh sản</text>
        </svg>
      `;
    }

    return `
      <svg viewBox="0 0 680 185" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sơ đồ hình thành loài khác khu vực địa lí">
        <rect x="0" y="0" width="680" height="185" rx="10" fill="#f8fafc"/>
        <text x="18" y="24" fill="#0f172a" font-size="13" font-weight="800">Con đường chậm phổ biến: Hình thành loài khác khu vực địa lí</text>

        <rect x="18" y="78" width="122" height="58" rx="10" fill="#dbeafe" stroke="#2563eb"/>
        <text x="79" y="102" text-anchor="middle" font-size="12" font-weight="800" fill="#1e3a8a">Quần thể gốc</text>
        <text x="79" y="120" text-anchor="middle" font-size="10.5" fill="#1d4ed8">Chung vốn gene</text>

        <!-- Dedicated non-overlapping barrier pill above the branch arrows -->
        <rect x="142" y="38" width="126" height="22" rx="6" fill="#fef3c7" stroke="#f59e0b"/>
        <text x="205" y="53" text-anchor="middle" font-size="10.5" font-weight="700" fill="#b45309">⛰️ Chướng ngại địa lí</text>
        <path d="M 144 107 L 266 82 M 144 107 L 266 138" stroke="#475569" stroke-width="2"/>

        <rect x="272" y="58" width="194" height="46" rx="8" fill="#fef3c7" stroke="#f59e0b"/>
        <text x="369" y="77" text-anchor="middle" font-size="11.5" font-weight="700" fill="#92400e">Quần thể A (Môi trường 1)</text>
        <text x="369" y="94" text-anchor="middle" font-size="10" fill="#78350f">Đột biến + CLTN hướng 1</text>

        <rect x="272" y="116" width="194" height="46" rx="8" fill="#e0f2fe" stroke="#0284c7"/>
        <text x="369" y="135" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0c4a6e">Quần thể B (Môi trường 2)</text>
        <text x="369" y="152" text-anchor="middle" font-size="10" fill="#0369a1">Đột biến + CLTN 2 + Phiêu bạt</text>

        <path d="M 470 81 L 502 81 M 470 139 L 502 139" stroke="#16a34a" stroke-width="2"/>
        <rect x="506" y="62" width="156" height="96" rx="10" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
        <text x="584" y="90" text-anchor="middle" font-size="12" font-weight="800" fill="#166534">🔒 Cách li sinh sản</text>
        <text x="584" y="112" text-anchor="middle" font-size="11.5" font-weight="700" fill="#14532d">Loài A ≠ Loài B</text>
        <text x="584" y="132" text-anchor="middle" font-size="10" fill="#166534">(VD: Chim sẻ Galápagos)</text>
      </svg>
    `;
  }

  function renderSpeciationTab() {
    const box = $('evo-speciation-panel');
    if (!box) return;

    const solvedIso = DATA.ISOLATION_ITEMS.filter(it => state.isoAnswers[it.id] === it.kind).length;

    box.innerHTML = `
      <div class="section-box">
        <div class="section-title-row" style="margin-bottom:8px">
          <div>
            <strong>🌿 Cơ chế Hình thành Loài mới (Tiến hóa nhỏ → Loài mới)</strong>
            <div class="helper-text" style="margin:2px 0 0">So sánh hai con đường hình thành loài đặc trưng trong SGK Sinh học 12 KNTT.</div>
          </div>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
          <button type="button" class="small-btn ${state.specView === 'allopatric' ? 'primary-outline' : ''}" id="btn-spec-allo" style="${state.specView === 'allopatric' ? 'background:#e0f2fe;border-width:2px' : ''}">⛰️ Khác khu vực địa lí (Cách li địa lí)</button>
          <button type="button" class="small-btn ${state.specView === 'polyploidy' ? 'primary-outline' : ''}" id="btn-spec-poly" style="${state.specView === 'polyploidy' ? 'background:#dcfce7;border-width:2px' : ''}">🌾 Cùng khu vực: Lai xa & Đa bội hóa</button>
        </div>

        <div class="evo-svg-box">
          ${buildSpeciationSvg(state.specView)}
        </div>
      </div>

      <div class="section-box">
        <div class="section-title-row" style="margin-bottom:8px">
          <div>
            <strong>🔒 Thực hành Phân loại Cơ chế Cách li Sinh sản</strong>
            <div class="helper-text" style="margin:2px 0 0">Xác định mỗi tình huống là <em>Cách li trước hợp tử</em> (ngăn cản thụ tinh) hay <em>Cách li sau hợp tử</em> (đã tạo hợp tử nhưng chết/con lai bất thụ).</div>
          </div>
          <span class="pill sync-pill">Đúng: ${solvedIso}/${DATA.ISOLATION_ITEMS.length}</span>
        </div>

        ${DATA.ISOLATION_ITEMS.map((it, idx) => {
          const picked = state.isoAnswers[it.id];
          const ok = picked === it.kind;
          return `
            <div class="evo-sort-card">
              <div style="font-weight:700;margin-bottom:6px">${idx + 1}. ${escapeHtml(it.desc)}</div>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <button type="button" class="small-btn ${picked === 'pre' ? (ok ? 'primary-outline' : 'danger-outline') : ''}" data-iso-id="${it.id}" data-iso-kind="pre">🚧 Cách li trước hợp tử</button>
                <button type="button" class="small-btn ${picked === 'post' ? (ok ? 'primary-outline' : 'danger-outline') : ''}" data-iso-id="${it.id}" data-iso-kind="post">⛔ Cách li sau hợp tử</button>
              </div>
              ${picked ? `
                <div class="feedback-box ${ok ? 'success' : 'error'}" style="margin-top:8px">
                  ${ok ? `✅ Chính xác! (${escapeHtml(it.label)})` : `❌ Chưa đúng — Đáp án đúng: <strong>${escapeHtml(it.label)}</strong>.`}
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>
    `;

    $('btn-spec-allo').onclick = () => { state.specView = 'allopatric'; renderSpeciationTab(); };
    $('btn-spec-poly').onclick = () => { state.specView = 'polyploidy'; renderSpeciationTab(); };

    box.querySelectorAll('[data-iso-id]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.isoId;
        const kind = btn.dataset.isoKind;
        const item = DATA.ISOLATION_ITEMS.find(x => x.id === id);
        if (!item) return;
        state.isoAnswers[id] = kind;
        const isCorrect = kind === item.kind;
        if (shellCtx) {
          shellCtx.recordOutcome({
            topicId: 'evolution', area: 'practice', itemId: id, itemLabel: 'Cách li sinh sản',
            detailKey: `evo:iso:${id}`, xpAmount: 8, reason: 'Phân biệt đúng cơ chế cách li sinh sản',
            isCorrect, completedTag: isCorrect ? `evo:${id}` : null, targetEl: btn
          });
        }
        renderSpeciationTab();
      };
    });
  }

  /* ================= SUBTAB 4: QUIZ ================= */
  function renderQuizTab() {
    const box = $('evo-quiz-panel');
    if (!box) return;

    const BANK = window.APP_TEACHER_BANK;
    const PRAC = window.APP_PRACTICE;
    if (window.APP_QSTATS) window.APP_QSTATS.registerCatalogQuestions('evolution', DATA.QUIZZES);
    const isTeacher = shellCtx && shellCtx.getRole && shellCtx.getRole() === 'teacher';
    const merged = BANK ? BANK.getMergedTopicQuestions('evolution', DATA.QUIZZES, state.quizSource) : DATA.QUIZZES;
    const list = merged.filter(q => state.quizScope === 'all' || q.scope === state.quizScope || (q.isCustomTeacher && state.quizSource !== 'all' && state.quizSource !== 'builtin'));
    const scopeKey = `${state.quizSource}_${state.quizScope}`;
    const sessInfo = PRAC
      ? PRAC.buildSessionList('evolution', scopeKey, list)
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
      ${BANK ? BANK.renderTopicControlBarHtml({ topicId: 'evolution', activeSource: state.quizSource, builtinCount: DATA.QUIZZES.length, isTeacher }) : ''}
      <div class="section-box">
        <div class="section-title-row" style="margin-bottom:8px">
          <div>
            <strong>📝 Luyện tập Chương 4: Tiến hóa (Chuẩn TN THPT 2025)</strong>
            <div class="helper-text" style="margin:2px 0 0">Gồm Trắc nghiệm 4 lựa chọn, Đúng/Sai 4 ý và Trả lời ngắn số.</div>
          </div>
          <span class="pill sync-pill">Đúng lượt này: ${solved}/${displayList.length}</span>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <select id="evo-quiz-scope" class="compact-select">
            <option value="all" ${state.quizScope === 'all' ? 'selected' : ''}>Tất cả Chương 4 (${list.length} câu)</option>
            <option value="evidence" ${state.quizScope === 'evidence' ? 'selected' : ''}>Bằng chứng Tiến hóa</option>
            <option value="factors" ${state.quizScope === 'factors' ? 'selected' : ''}>5 Nhân tố Tiến hóa & Chọn lọc</option>
            <option value="speciation" ${state.quizScope === 'speciation' ? 'selected' : ''}>Cách li & Hình thành loài mới</option>
          </select>
          <button type="button" id="btn-evo-quiz-reset" class="small-btn">↺ Xóa đáp án đang hiện</button>
          <button type="button" id="btn-evo-challenge" class="small-btn accent-outline">⏱️ Thử thách Tiến hóa →</button>
        </div>
      </div>

      ${PRAC ? PRAC.renderSessionBarHtml({ topicId: 'evolution', scopeKey, fullList: list, sessionInfo: sessInfo, answerStateMap: state.quizAnswers }) : ''}

      <div class="hk1-question-list">
        ${displayList.map((q, idx) => renderQuizCard(q, idx, showKey)).join('')}
      </div>

      ${PRAC ? PRAC.renderSessionFooterHtml({ topicId: 'evolution', sessionInfo: sessInfo }) : ''}
    `;

    $('evo-quiz-scope').onchange = e => { state.quizScope = e.target.value; renderQuizTab(); };
    $('btn-evo-quiz-reset').onclick = () => {
      displayList.forEach(q => { delete state.quizAnswers[q.id]; });
      renderQuizTab();
    };
    $('btn-evo-challenge').onclick = () => {
      if (shellCtx) shellCtx.openChallengeForTopic('evolution', 'all');
    };
    if (PRAC) {
      PRAC.bindSessionBar({
        topicId: 'evolution',
        scopeKey,
        fullList: list,
        onRerender: renderQuizTab,
        onClearAnswers: () => { list.forEach(q => { delete state.quizAnswers[q.id]; }); }
      });
    }
    if (BANK) {
      BANK.bindTopicControlBar({
        topicId: 'evolution',
        topicTitle: 'Tiến hóa (Chương 4)',
        builtinQuestions: DATA.QUIZZES,
        getDisplayedQuestions: () => list,
        onSourceChange: src => { state.quizSource = src; renderQuizTab(); },
        onUpdated: () => renderQuizTab()
      });
    }

    const byId = new Map(displayList.map(q => [q.id, q]));

    box.querySelectorAll('[data-evo-mcq]').forEach(btn => {
      btn.onclick = () => {
        const q = byId.get(btn.dataset.evoMcq);
        if (!q) return;
        const chosen = Number(btn.dataset.opt);
        const isCorrect = chosen === q.answer;
        state.quizAnswers[q.id] = { chosen, isCorrect };
        if (PRAC) PRAC.markAttempt('evolution', scopeKey, q.id, isCorrect);
        if (shellCtx) {
          shellCtx.recordOutcome({
            topicId: 'evolution', area: 'quiz', itemId: q.id, itemLabel: 'Câu hỏi Tiến hóa',
            detailKey: `evo:q:${q.id}`, xpAmount: 10, reason: 'Trả lời đúng câu Tiến hóa',
            isCorrect, completedTag: isCorrect ? `evo:${q.id}` : null, targetEl: btn
          });
        }
        renderQuizTab();
      };
    });

    box.querySelectorAll('[data-evo-tf]').forEach(btn => {
      btn.onclick = () => {
        const q = byId.get(btn.dataset.evoTf);
        if (!q) return;
        const si = Number(btn.dataset.si);
        const val = btn.dataset.val === 'true';
        const st = q.statements[si];
        if (!st) return;
        const isCorrect = val === Boolean(st.answer);
        state.quizAnswers[q.id] = { ...(state.quizAnswers[q.id] || {}), [`s_${si}`]: { chosen: val, isCorrect } };
        const allDone = q.statements.every((_, k) => state.quizAnswers[q.id][`s_${k}`] && state.quizAnswers[q.id][`s_${k}`].isCorrect);
        const allTouched = q.statements.every((_, k) => Boolean(state.quizAnswers[q.id][`s_${k}`]));
        if (PRAC && (allTouched || isCorrect)) PRAC.markAttempt('evolution', scopeKey, q.id, allDone);
        if (shellCtx) {
          shellCtx.recordOutcome({
            topicId: 'evolution', area: 'quiz', itemId: q.id, itemLabel: 'Đúng/Sai Tiến hóa',
            detailKey: `evo:tf:${q.id}:${si}`, xpAmount: 6, reason: 'Trả lời đúng ý Đúng/Sai Tiến hóa',
            isCorrect, completedTag: allDone ? `evo:${q.id}` : null, targetEl: btn
          });
        }
        renderQuizTab();
      };
    });

    const submitShort = qid => {
      const q = byId.get(qid);
      const inp = box.querySelector(`[data-evo-short-inp="${qid}"]`);
      if (!q || !inp) return;
      const chk = checkNumericMatch(inp.value, q.answer, q.tolerance);
      state.quizAnswers[qid] = { rawInput: inp.value, checked: true, valid: chk.valid, isCorrect: chk.isCorrect };
      if (chk.valid && PRAC) PRAC.markAttempt('evolution', scopeKey, q.id, chk.isCorrect);
      if (chk.valid && shellCtx) {
        shellCtx.recordOutcome({
          topicId: 'evolution', area: 'practice', itemId: q.id, itemLabel: 'Tính toán Tiến hóa',
          detailKey: `evo:short:${q.id}`, xpAmount: 12, reason: 'Giải đúng bài toán Tiến hóa',
          isCorrect: chk.isCorrect, completedTag: chk.isCorrect ? `evo:${q.id}` : null, targetEl: inp
        });
      }
      renderQuizTab();
    };

    box.querySelectorAll('[data-evo-short-chk]').forEach(btn => { btn.onclick = () => submitShort(btn.dataset.evoShortChk); });
    box.querySelectorAll('[data-evo-short-inp]').forEach(inp => {
      inp.addEventListener('keydown', e => {
        if (e.key === 'Enter') { e.preventDefault(); submitShort(inp.dataset.evoShortInp); }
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
              return `<button type="button" class="${cls}" data-evo-mcq="${escapeHtml(q.id)}" data-opt="${oi}"><strong>${String.fromCharCode(65 + oi)}.</strong> ${escapeHtml(o)}</button>`;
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
                  <button type="button" class="tf-btn ${sa && sa.chosen === true ? (sa.isCorrect ? 'correct' : 'wrong') : (showKey && stmt.answer === true ? 'correct' : '')}" data-evo-tf="${escapeHtml(q.id)}" data-si="${si}" data-val="true">Đúng</button>
                  <button type="button" class="tf-btn ${sa && sa.chosen === false ? (sa.isCorrect ? 'correct' : 'wrong') : (showKey && stmt.answer === false ? 'correct' : '')}" data-evo-tf="${escapeHtml(q.id)}" data-si="${si}" data-val="false">Sai</button>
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
          <input type="text" class="practice-input" data-evo-short-inp="${escapeHtml(q.id)}" value="${escapeHtml((st && st.rawInput) || '')}" placeholder="Nhập đáp án số..." />
          <button type="button" class="small-btn primary-outline" data-evo-short-chk="${escapeHtml(q.id)}">Kiểm tra</button>
        </div>
        ${st && st.checked ? (
          !st.valid
            ? '<div class="feedback-box error">⚠️ Vui lòng nhập một con số hợp lệ.</div>'
            : `<div class="feedback-box ${st.isCorrect ? 'success' : 'error'}">${st.isCorrect ? '✅ Chính xác!' : `❌ Chưa đúng (Đáp án: <strong>${q.answer}</strong>).`} ${escapeHtml(q.explanation || '')}</div>`
        ) : (showKey ? `<div class="feedback-box info">👩‍🏫 Đáp án: <strong>${q.answer}</strong> — ${escapeHtml(q.explanation || '')}</div>` : '')}
      </article>
    `;
  }

  /* ================= CHALLENGE & WORKSHEET EXPORT ================= */
  function generateSeededQuestion(rng, kind) {
    const pick = arr => arr[Math.floor(rng() * arr.length)];
    if (kind === 'migration') {
      const p0 = pick([0.2, 0.3, 0.4, 0.5]);
      const m = pick([0.1, 0.2, 0.25]);
      const pDonor = pick([0.8, 0.9, 1.0]);
      const pNext = Math.round(((1 - m) * p0 + m * pDonor) * 1000) / 1000;
      return {
        topicId: 'evolution',
        qKind: 'evo_mig',
        kindLabel: 'Di – Nhập gene',
        timeLimit: 50,
        caseName: `m = ${m}`,
        prompt: `Một quần thể có tần số allele A ban đầu là <strong>p₀ = ${fmtDec(p0, 2)}</strong>. Có <strong>m = ${fmtDec(m * 100, 0)}%</strong> cá thể từ quần thể khác nhập cư vào (với p_nhập cư = ${fmtDec(pDonor, 2)}). Tần số allele A mới ở thế hệ tiếp theo là bao nhiêu?`,
        inputType: 'short_answer',
        placeholder: 'Nhập số thập phân...',
        targetNumber: pNext,
        tolerance: 0.01,
        correctValue: String(pNext),
        correctLabel: fmtDec(pNext, 3),
        explain: `p' = (1 − m)·p₀ + m·p_cho = ${1 - m}×${p0} + ${m}×${pDonor} = ${pNext}.`
      };
    }
    const nA = pick([14, 16, 18, 20]);
    const nB = pick([18, 20, 22, 24]);
    const total = nA + nB;
    return {
      topicId: 'evolution',
      qKind: 'evo_allo',
      kindLabel: 'Lai xa & Đa bội hóa',
      timeLimit: 45,
      caseName: `${nA} + ${nB} NST`,
      prompt: `Lai xa giữa loài thực vật A (<strong>2n = ${nA}</strong>) với loài B (<strong>2n = ${nB}</strong>) rồi đa bội hóa thành công tạo ra thể song nhị bội hữu thụ. Bộ NST lưỡng bội của loài mới này là bao nhiêu?`,
      inputType: 'short_answer',
      placeholder: 'Nhập số lượng NST...',
      targetNumber: total,
      tolerance: 0.01,
      correctValue: String(total),
      correctLabel: `${total} NST`,
      explain: `Thể song nhị bội có bộ NST = 2n_A + 2n_B = ${nA} + ${nB} = ${total}.`
    };
  }

  function renderWorksheetExercise(ex, { exerciseNumber, totalExercises, isTeacherKey, incQuiz }) {
    const title = ex.fullName || ex.label;
    let html = `
      <div class="ws-exercise-block">
        ${totalExercises > 1 ? `<div style="font-size:1.02rem;font-weight:800;color:#0369a1;margin-bottom:6px">PHẦN ${exerciseNumber}: ${escapeHtml(title)}</div>` : ''}
    `;
    if (ex.id === 'evo_5factors_table') {
      html += `
        <p style="margin:0 0 6px">Hoàn thành bảng so sánh tác động của 5 nhân tố tiến hóa theo thuyết tiến hóa tổng hợp hiện đại:</p>
        <table class="ws-geno-table">
          <thead><tr><th>Nhân tố</th><th>Đổi tần số allele?</th><th>Đổi thành phần KG?</th><th>Hướng tác động</th></tr></thead>
          <tbody>
            ${DATA.FIVE_FACTORS_TABLE.map(r => `
              <tr>
                <td><strong>${escapeHtml(r.name)}</strong></td>
                <td>${isTeacherKey ? escapeHtml(r.changeAllele) : '............'}</td>
                <td>${isTeacherKey ? escapeHtml(r.changeGeno) : '............'}</td>
                <td>${isTeacherKey ? escapeHtml(r.direction) : '............'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    } else if (incQuiz !== false) {
      const wQs = DATA.QUIZZES.slice(0, 6);
      if (window.APP_EXPORT && window.APP_EXPORT.collectExportedQuestions) {
        window.APP_EXPORT.collectExportedQuestions('evolution', wQs);
      }
      if (window.APP_TEACHER_BANK && window.APP_TEACHER_BANK.buildQuestionsWorksheetHtml) {
        html += window.APP_TEACHER_BANK.buildQuestionsWorksheetHtml(wQs, { isTeacherKey });
      }
    }
    html += `</div>`;
    return html;
  }

  function renderFormulasTab() {
    const box = $('evo-formulas-panel');
    if (!box) return;
    box.innerHTML = window.APP_PRACTICE
      ? window.APP_PRACTICE.renderKnowledgeCardsHtml(DATA.KNOWLEDGE_CARDS, '📚 Kiến thức trọng tâm — Chương 4: Tiến hóa (KNTT)')
      : '<div class="feedback-box info">Đang tải tài liệu kiến thức...</div>';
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
    mountContainer.querySelectorAll('.evo-tab-panel').forEach(p => {
      p.classList.toggle('active', p.id === `evo-${tabName}-panel`);
    });
    if (tabName === 'factors') renderFactorsTab();
    else if (tabName === 'evidence') renderEvidenceTab();
    else if (tabName === 'speciation') renderSpeciationTab();
    else if (tabName === 'quiz') renderQuizTab();
    else if (tabName === 'formulas') renderFormulasTab();
  }

  function buildTemplateHtml() {
    return `
      <div class="evo-workspace">
        <div class="card">
          <div class="evo-hero-head">
            <div class="title-row">
              <h2 style="margin:0;font-size:1.25rem">🦴 Chuyên đề 5: Tiến hóa — Sinh học 12 (KNTT)</h2>
              <span class="badge green">Chương 4</span>
              <span class="badge purple">5 Nhân tố & Hình thành loài</span>
            </div>
            <p class="helper-text" style="margin:4px 0 0">Mô phỏng 20 thế hệ 5 nhân tố tiến hóa lên tần số p, q, phân biệt bằng chứng giải phẫu – phân tử và cơ chế hình thành loài mới.</p>
          </div>

          <div class="subtabs" role="tablist">
            <button class="subtab active" data-tab="formulas" role="tab">1. Kiến thức trọng tâm</button>
            <button class="subtab" data-tab="factors" role="tab">2. Mô phỏng 5 Nhân tố</button>
            <button class="subtab" data-tab="evidence" role="tab">3. Bằng chứng tiến hóa</button>
            <button class="subtab" data-tab="speciation" role="tab">4. Hình thành loài &amp; Cách li</button>
            <button class="subtab" data-tab="quiz" role="tab">5. Luyện tập Chương 4</button>
          </div>

          <div id="evo-formulas-panel" class="evo-tab-panel active"></div>
          <div id="evo-factors-panel" class="evo-tab-panel"></div>
          <div id="evo-evidence-panel" class="evo-tab-panel"></div>
          <div id="evo-speciation-panel" class="evo-tab-panel"></div>
          <div id="evo-quiz-panel" class="evo-tab-panel"></div>
        </div>
      </div>
    `;
  }

  TOPICS.register({
    id: 'evolution',
    status: 'ready',

    mount(containerEl, ctx) {
      mountContainer = containerEl;
      shellCtx = ctx;
      containerEl.innerHTML = buildTemplateHtml();
      containerEl.querySelectorAll('.subtab').forEach(btn => {
        btn.addEventListener('click', () => switchSubtab(btn.dataset.tab));
      });
      if (ctx && ctx.trackView) ctx.trackView('evolution', 'home', 0, 'Tiến hóa');
      if (window.APP_TEACHER_BANK) {
        window.APP_TEACHER_BANK.refreshCloudForTopic('evolution').then(() => {
          if (mountContainer && state.activeSubtab === 'quiz') renderQuizTab();
        });
        window.APP_TEACHER_BANK.resolvePendingSetForTopic('evolution', ctx).then(found => {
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
      const done = STUDENT ? STUDENT.getCompletedByTopic('evolution').length : 0;
      const total = DATA.QUIZZES.length + DATA.ANATOMY_ITEMS.length + DATA.ISOLATION_ITEMS.length;
      return {
        label: 'Hoạt động Tiến hóa',
        done,
        total,
        pct: total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0
      };
    },

    getChallengeScopes() {
      return [
        { id: 'all', label: '🎲 Tổng hợp Tiến hóa (Chương 4 KNTT)' },
        { id: 'factors', label: '📉 5 Nhân tố Tiến hóa & Di–nhập gene' },
        { id: 'speciation', label: '🌿 Hình thành loài & Cách li sinh sản' }
      ];
    },

    generateChallengeQuestions(rng, { count = 6, scopeId = 'all' }) {
      const qs = [];
      let bankPool = DATA.QUIZZES.filter(q => q.type !== 'tf');
      if (scopeId === 'factors') bankPool = bankPool.filter(q => q.scope === 'factors');
      else if (scopeId === 'speciation') bankPool = bankPool.filter(q => q.scope === 'speciation');

      const shuffledBank = window.APP_CHALLENGE ? window.APP_CHALLENGE.shuffle(bankPool, rng) : bankPool;
      let bankIdx = 0;

      for (let i = 0; i < count; i++) {
        if (i % 2 === 0) {
          const kind = scopeId === 'speciation' ? 'allo' : (scopeId === 'factors' ? 'migration' : (i % 4 === 0 ? 'migration' : 'allo'));
          qs.push(generateSeededQuestion(rng, kind));
        } else {
          const q = shuffledBank[bankIdx % shuffledBank.length];
          bankIdx++;
          if (q.type === 'short') {
            qs.push({
              topicId: 'evolution',
              qKind: 'evo_short',
              kindLabel: 'Bài toán Tiến hóa',
              timeLimit: 50,
              caseName: 'Chương 4 KNTT',
              prompt: q.question,
              inputType: 'short_answer',
              placeholder: 'Nhập con số...',
              targetNumber: q.answer,
              tolerance: q.tolerance || 0.02,
              correctValue: String(q.answer),
              correctLabel: String(q.answer),
              explain: q.explanation || ''
            });
          } else {
            qs.push({
              topicId: 'evolution',
              qKind: 'evo_mcq',
              kindLabel: 'Tiến hóa',
              timeLimit: 45,
              caseName: 'Chương 4 KNTT',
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
        { id: 'evo_5factors_table', label: '📉 Bảng so sánh 5 Nhân tố tiến hóa', fullName: 'So sánh 5 Nhân tố Tiến hóa (Thuyết Tổng hợp)', variantCount: 1 },
        { id: 'evo_quiz_ch4', label: '📝 Trắc nghiệm Tiến hóa (Chương 4)', fullName: 'Bộ câu hỏi Chương 4 — Tiến hóa KNTT', variantCount: 1 }
      ];
    },

    getCurrentExportKey() {
      return 'evolution:evo_5factors_table';
    },

    renderWorksheetExercise,

    getGuideHtml() {
      return `
        <ul class="guide-list">
          <li><strong>Tab 1 (Mô phỏng 5 Nhân tố):</strong> Thử kết hợp Chọn lọc tự nhiên, Phiêu bạt di truyền (N=20 vs N=2000) và Di–nhập gene để thấy đồ thị 20 thế hệ của <code>p(A)</code> và <code>q(a)</code>.</li>
          <li><strong>Tab 2 (Bằng chứng) & Tab 3 (Hình thành loài):</strong> Làm trực tiếp bài tập kéo/chọn phân biệt <em>Tương đồng / Tương tự / Thoái hóa</em> và <em>Cách li trước / sau hợp tử</em> để tích XP.</li>
        </ul>
      `;
    }
  });
})();
