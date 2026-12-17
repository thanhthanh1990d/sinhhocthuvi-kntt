/**
 * Mô-đun Chuyên đề 3: Di truyền học Quần thể — Sinh học 12 (Kết nối tri thức với cuộc sống).
 * Bao gồm:
 *  - Tab 1: Kiểm định cân bằng Hardy–Weinberg & Thanh trượt p, q trực quan
 *  - Tab 2: Mô phỏng Tự thụ phấn vs Ngẫu phối vs Chọn lọc + Biểu đồ SVG qua các thế hệ & Liên kết X
 *  - Tab 3: Máy tính tần số người lành mang gene bệnh & Luyện tập Chương 3
 *  - Tab 4: Hệ thống công thức giải nhanh Di truyền học quần thể
 *  - Tích hợp Thử thách theo seed & Xuất phiếu bài tập
 */
(function () {
  const DATA = window.POPULATION_DATA;
  const TOPICS = window.APP_TOPICS;
  if (!DATA || !TOPICS) return;

  const $ = id => document.getElementById(id);
  let shellCtx = null;
  let mountContainer = null;

  const state = {
    activeSubtab: 'formulas', // 'formulas' | 'hw' | 'sim' | 'quiz'

    // Tab 1 Hardy-Weinberg
    presetId: 'hw_eq',
    inAA: 0.36,
    inAa: 0.48,
    inaa: 0.16,
    sliderP: 0.6,

    // Tab 2 Multi-generation simulation
    simMode: 'selfing', // 'selfing' | 'random' | 'selection'
    simGen: 5,
    sexPf: 0.2,
    sexPm: 0.8,

    // Tab 3 Recessive calculator + Quiz
    recessiveInput: '0.01',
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

  function fmtDec(n, digits = 4) {
    const f = Math.pow(10, digits);
    return String(Math.round((Number(n) || 0) * f) / f).replace('.', ',');
  }

  function fmtPct(n) {
    return `${String(Math.round((Number(n) || 0) * 10000) / 100).replace('.', ',')}%`;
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

  /* ================= SUBTAB 1: HARDY-WEINBERG & P/Q SLIDER ================= */
  function buildHwParabolaSvg(pVal) {
    const W = 620, H = 226, padL = 46, padR = 20, padT = 44, padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const toX = p => padL + p * plotW;
    const toY = val => padT + (1 - val) * plotH;

    const ptsAA = [], ptsAa = [], ptsaa = [];
    for (let i = 0; i <= 40; i++) {
      const p = i / 40;
      const q = 1 - p;
      ptsAA.push(`${toX(p).toFixed(1)},${toY(p * p).toFixed(1)}`);
      ptsAa.push(`${toX(p).toFixed(1)},${toY(2 * p * q).toFixed(1)}`);
      ptsaa.push(`${toX(p).toFixed(1)},${toY(q * q).toFixed(1)}`);
    }

    const p = Math.max(0, Math.min(1, Number(pVal) || 0));
    const q = 1 - p;
    const cx = toX(p);

    return `
      <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Đồ thị Hardy-Weinberg theo tần số p(A)">
        <rect x="0" y="0" width="${W}" height="${H}" rx="10" fill="#f8fafc"/>
        <!-- Legend strictly above chart area -->
        <rect x="175" y="10" width="280" height="24" rx="7" fill="#ffffff" stroke="#cbd5e1"/>
        <circle cx="195" cy="22" r="4.5" fill="#2563eb"/><text x="204" y="26" font-size="11" font-weight="700" fill="#1e3a8a">p² (AA)</text>
        <circle cx="282" cy="22" r="4.5" fill="#f59e0b"/><text x="291" y="26" font-size="11" font-weight="700" fill="#92400e">2pq (Aa)</text>
        <circle cx="378" cy="22" r="4.5" fill="#dc2626"/><text x="387" y="26" font-size="11" font-weight="700" fill="#991b1b">q² (aa)</text>

        <!-- Grid lines -->
        ${[0, 0.25, 0.5, 0.75, 1].map(v => {
          const y = toY(v);
          return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#e2e8f0" stroke-width="1"/>
                  <text x="${padL - 6}" y="${y + 4}" text-anchor="end" fill="#64748b" font-size="10">${Math.round(v * 100)}%</text>`;
        }).join('')}
        <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" stroke="#94a3b8" stroke-width="1.5"/>
        <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="#94a3b8" stroke-width="1.5"/>

        <!-- Curves -->
        <polyline fill="none" stroke="#2563eb" stroke-width="3" points="${ptsAA.join(' ')}"/>
        <polyline fill="none" stroke="#f59e0b" stroke-width="3" points="${ptsAa.join(' ')}"/>
        <polyline fill="none" stroke="#dc2626" stroke-width="3" points="${ptsaa.join(' ')}"/>

        <!-- Active vertical marker at p -->
        <line x1="${cx}" y1="${padT}" x2="${cx}" y2="${H - padB}" stroke="#0f172a" stroke-dasharray="4 3" stroke-width="1.5"/>
        <circle cx="${cx}" cy="${toY(p * p)}" r="5" fill="#2563eb" stroke="#fff" stroke-width="1.5"/>
        <circle cx="${cx}" cy="${toY(2 * p * q)}" r="5" fill="#f59e0b" stroke="#fff" stroke-width="1.5"/>
        <circle cx="${cx}" cy="${toY(q * q)}" r="5" fill="#dc2626" stroke="#fff" stroke-width="1.5"/>

        <!-- X labels -->
        <text x="${toX(0)}" y="${H - 10}" text-anchor="middle" fill="#475569" font-size="10">p=0</text>
        <text x="${toX(0.5)}" y="${H - 10}" text-anchor="middle" fill="#475569" font-size="10">p=0,5 (Aa max 50%)</text>
        <text x="${toX(1)}" y="${H - 10}" text-anchor="middle" fill="#475569" font-size="10">p=1</text>
      </svg>
    `;
  }

  function renderHwTab() {
    const box = $('pop-hw-panel');
    if (!box) return;

    const st = DATA.analyzeStructure(state.inAA, state.inAa, state.inaa);
    const pSlider = Math.max(0, Math.min(1, Number(state.sliderP)));
    const qSlider = DATA.round4(1 - pSlider);

    box.innerHTML = `
      <div class="section-box">
        <div class="section-title-row" style="margin-bottom:8px">
          <div>
            <strong>⚖️ Kiểm định Cân bằng Di truyền Quần thể (Hardy–Weinberg)</strong>
            <div class="helper-text" style="margin:2px 0 0">Nhập số cá thể hoặc tỉ lệ 3 kiểu gene <code>AA : Aa : aa</code> để tính <code>p(A), q(a)</code> và kiểm tra điều kiện cân bằng <code>x·z = (y/2)²</code>.</div>
          </div>
          <span class="badge ${st.isEquilibrium ? 'green' : 'amber'}">${st.isEquilibrium ? '✅ Đạt cân bằng H–W' : '⚠️ Chưa cân bằng'}</span>
        </div>

        <label class="export-field" style="margin-bottom:10px">
          <span>Chọn mẫu quần thể nhanh:</span>
          <select id="pop-preset-sel" class="compact-select">
            ${DATA.PRESET_POPS.map(pr => `<option value="${pr.id}" ${state.presetId === pr.id ? 'selected' : ''}>${escapeHtml(pr.label)}</option>`).join('')}
            <option value="custom" ${state.presetId === 'custom' ? 'selected' : ''}>✏️ Tự nhập cấu trúc quần thể</option>
          </select>
        </label>

        <div class="hk1-filters-grid">
          <label class="export-field">
            <span>Kiểu gene <strong>AA</strong> (tỉ lệ hoặc số lượng):</span>
            <input type="number" id="pop-in-aa" step="0.01" min="0" value="${state.inAA}" />
          </label>
          <label class="export-field">
            <span>Kiểu gene <strong>Aa</strong> (tỉ lệ hoặc số lượng):</span>
            <input type="number" id="pop-in-het" step="0.01" min="0" value="${state.inAa}" />
          </label>
          <label class="export-field">
            <span>Kiểu gene <strong>aa</strong> (tỉ lệ hoặc số lượng):</span>
            <input type="number" id="pop-in-rec" step="0.01" min="0" value="${state.inaa}" />
          </label>
        </div>

        <div class="mol-kpi-grid">
          <div class="mol-kpi"><div class="mol-kpi-label">Tỉ lệ chuẩn hóa hiện tại</div><div class="mol-kpi-val">${fmtDec(st.x, 3)} AA : ${fmtDec(st.y, 3)} Aa : ${fmtDec(st.z, 3)} aa</div></div>
          <div class="mol-kpi"><div class="mol-kpi-label">Tần số allele p(A) & q(a)</div><div class="mol-kpi-val">p(A) = ${fmtDec(st.p, 3)} • q(a) = ${fmtDec(st.q, 3)}</div></div>
          <div class="mol-kpi"><div class="mol-kpi-label">Cấu trúc cân bằng H–W (F₁ ngẫu phối)</div><div class="mol-kpi-val">${fmtDec(st.eqAA, 3)} AA : ${fmtDec(st.eqAa, 3)} Aa : ${fmtDec(st.eqaa, 3)} aa</div></div>
        </div>

        <div class="pop-status-card ${st.isEquilibrium ? 'eq' : 'uneq'}">
          <strong>${st.isEquilibrium ? '✅ Quần thể ĐANG CÂN BẰNG di truyền Hardy–Weinberg!' : '⚖️ Quần thể CHƯA CÂN BẰNG di truyền!'}</strong>
          <div style="font-size:0.86rem;margin-top:4px">
            Kiểm tra đẳng thức <code>x · z = (y / 2)²</code>: ta có <code>${fmtDec(st.x * st.z, 4)}</code> ${st.isEquilibrium ? '≈' : '≠'} <code>${fmtDec((st.y / 2) * (st.y / 2), 4)}</code>.
            ${st.isEquilibrium ? ' Nếu tiếp tục ngẫu phối (không có các nhân tố tiến hóa), thành phần kiểu gene sẽ giữ nguyên qua các thế hệ.' : ` Sau 1 thế hệ ngẫu phối, quần thể sẽ tự động đạt cân bằng ở tỉ lệ <strong>${fmtDec(st.eqAA, 3)} AA : ${fmtDec(st.eqAa, 3)} Aa : ${fmtDec(st.eqaa, 3)} aa</strong>.`}
          </div>
        </div>
      </div>

      <div class="section-box">
        <div class="section-title-row" style="margin-bottom:8px">
          <div>
            <strong>🎚️ Thanh trượt Trực quan Đồ thị Hardy–Weinberg (p + q = 1)</strong>
            <div class="helper-text" style="margin:2px 0 0">Kéo thanh trượt tần số allele <code>p(A)</code> để quan sát tỉ lệ 3 kiểu gene khi quần thể cân bằng (dị hợp <code>Aa</code> đạt cực đại 50% tại <code>p = q = 0,5</code>).</div>
          </div>
        </div>

        <div class="inh-slider-row" style="margin-bottom:10px">
          <strong>Tần số allele p(A):</strong>
          <input type="range" id="pop-p-slider" min="0" max="1" step="0.02" value="${pSlider}" />
          <span class="pill sync-pill" id="pop-pq-pill">p = ${fmtDec(pSlider, 2)} • q = ${fmtDec(qSlider, 2)}</span>
          <button type="button" class="small-btn" id="btn-pop-apply-p">Áp dụng lên máy tính</button>
        </div>

        <div id="pop-hw-svg-wrap" class="pop-svg-box">
          ${buildHwParabolaSvg(pSlider)}
        </div>
      </div>
    `;

    $('pop-preset-sel').onchange = e => {
      const val = e.target.value;
      state.presetId = val;
      const found = DATA.PRESET_POPS.find(p => p.id === val);
      if (found) {
        state.inAA = found.aa;
        state.inAa = found.het;
        state.inaa = found.rec;
        const nextSt = DATA.analyzeStructure(found.aa, found.het, found.rec);
        state.sliderP = nextSt.p;
      }
      renderHwTab();
    };

    const readCustomInputs = () => {
      state.presetId = 'custom';
      state.inAA = Number($('pop-in-aa').value) || 0;
      state.inAa = Number($('pop-in-het').value) || 0;
      state.inaa = Number($('pop-in-rec').value) || 0;
      const nextSt = DATA.analyzeStructure(state.inAA, state.inAa, state.inaa);
      state.sliderP = nextSt.p;
      renderHwTab();
    };

    $('pop-in-aa').onchange = readCustomInputs;
    $('pop-in-het').onchange = readCustomInputs;
    $('pop-in-rec').onchange = readCustomInputs;

    $('pop-p-slider').oninput = e => {
      state.sliderP = Number(e.target.value);
      const qVal = DATA.round4(1 - state.sliderP);
      if ($('pop-pq-pill')) $('pop-pq-pill').textContent = `p = ${fmtDec(state.sliderP, 2)} • q = ${fmtDec(qVal, 2)}`;
      if ($('pop-hw-svg-wrap')) $('pop-hw-svg-wrap').innerHTML = buildHwParabolaSvg(state.sliderP);
    };

    $('btn-pop-apply-p').onclick = () => {
      const p = state.sliderP;
      const q = 1 - p;
      state.presetId = 'custom';
      state.inAA = DATA.round4(p * p);
      state.inAa = DATA.round4(2 * p * q);
      state.inaa = DATA.round4(q * q);
      renderHwTab();
    };
  }

  /* ================= SUBTAB 2: SELFING VS RANDOM MATING SVG ================= */
  function buildTrajectorySvg(rows) {
    const W = 640, H = 236, padL = 46, padR = 20, padT = 44, padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxG = Math.max(1, rows.length - 1);
    const toX = g => padL + (g / maxG) * plotW;
    const toY = v => padT + (1 - v) * plotH;

    const ptsAA = rows.map(r => `${toX(r.gen).toFixed(1)},${toY(r.x).toFixed(1)}`).join(' ');
    const ptsAa = rows.map(r => `${toX(r.gen).toFixed(1)},${toY(r.y).toFixed(1)}`).join(' ');
    const ptsaa = rows.map(r => `${toX(r.gen).toFixed(1)},${toY(r.z).toFixed(1)}`).join(' ');

    return `
      <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Biểu đồ biến đổi tỉ lệ kiểu gene qua các thế hệ">
        <rect x="0" y="0" width="${W}" height="${H}" rx="10" fill="#f8fafc"/>
        <!-- Legend strictly above chart area -->
        <rect x="200" y="10" width="245" height="24" rx="7" fill="#ffffff" stroke="#cbd5e1"/>
        <circle cx="222" cy="22" r="4.5" fill="#2563eb"/><text x="231" y="26" font-size="11" font-weight="700" fill="#1e3a8a">AA</text>
        <circle cx="294" cy="22" r="4.5" fill="#f59e0b"/><text x="303" y="26" font-size="11" font-weight="700" fill="#92400e">Aa</text>
        <circle cx="366" cy="22" r="4.5" fill="#dc2626"/><text x="375" y="26" font-size="11" font-weight="700" fill="#991b1b">aa</text>

        ${[0, 0.25, 0.5, 0.75, 1].map(v => {
          const y = toY(v);
          return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#e2e8f0"/>
                  <text x="${padL - 6}" y="${y + 4}" text-anchor="end" fill="#64748b" font-size="10">${Math.round(v * 100)}%</text>`;
        }).join('')}
        <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" stroke="#94a3b8" stroke-width="1.5"/>
        <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="#94a3b8" stroke-width="1.5"/>

        <polyline fill="none" stroke="#2563eb" stroke-width="3" points="${ptsAA}"/>
        <polyline fill="none" stroke="#f59e0b" stroke-width="3" points="${ptsAa}"/>
        <polyline fill="none" stroke="#dc2626" stroke-width="3" points="${ptsaa}"/>

        ${rows.map(r => `
          <circle cx="${toX(r.gen)}" cy="${toY(r.x)}" r="4" fill="#2563eb"/>
          <circle cx="${toX(r.gen)}" cy="${toY(r.y)}" r="4" fill="#f59e0b"/>
          <circle cx="${toX(r.gen)}" cy="${toY(r.z)}" r="4" fill="#dc2626"/>
          <text x="${toX(r.gen)}" y="${H - 10}" text-anchor="middle" fill="#475569" font-size="10.5">${r.gen === 0 ? 'P' : `F${r.gen}`}</text>
        `).join('')}
      </svg>
    `;
  }

  function renderSimTab() {
    const box = $('pop-sim-panel');
    if (!box) return;

    const sim = DATA.simulateGenerations({
      x: state.inAA,
      y: state.inAa,
      z: state.inaa,
      mode: state.simMode,
      generations: state.simGen
    });
    const sexSim = DATA.simulateSexLinked(state.sexPf, state.sexPm, 5);

    const modeDesc = state.simMode === 'selfing'
      ? 'Tự thụ phấn / Giao phối gần: dị hợp Aa giảm một nửa sau mỗi thế hệ (Hₙ = H₀ × (1/2)ⁿ), đồng hợp AA và aa tăng đều, tần số allele p & q KHÔNG đổi!'
      : (state.simMode === 'random'
        ? 'Ngẫu phối (không có nhân tố tiến hóa): đạt cân bằng p² : 2pq : q² ngay ở F₁ và giữ nguyên cấu trúc ổn định suốt các thế hệ sau!'
        : 'Chọn lọc tự nhiên loại bỏ hoàn toàn kiểu hình lặn aa trước tuổi sinh sản: tần số allele lặn q(a) giảm dần qua các thế hệ (nhưng không biến mất hoàn toàn vì vẫn ẩn trong Aa).');

    box.innerHTML = `
      <div class="section-box">
        <div class="section-title-row" style="margin-bottom:8px">
          <div>
            <strong>📈 Mô phỏng Biến đổi Cấu trúc Di truyền qua nhiều Thế hệ</strong>
            <div class="helper-text" style="margin:2px 0 0">Sử dụng cấu trúc xuất phát từ Tab 1: <code>${fmtDec(sim.start.x, 2)} AA : ${fmtDec(sim.start.y, 2)} Aa : ${fmtDec(sim.start.z, 2)} aa</code>.</div>
          </div>
          <span class="badge blue">${state.simGen} thế hệ</span>
        </div>

        <div class="hk1-filters-grid" style="margin-bottom:10px">
          <label class="export-field">
            <span>Chế độ sinh sản / Tác động:</span>
            <select id="pop-sim-mode" class="compact-select">
              <option value="selfing" ${state.simMode === 'selfing' ? 'selected' : ''}>🌱 Tự thụ phấn / Giao phối gần</option>
              <option value="random" ${state.simMode === 'random' ? 'selected' : ''}>🦋 Ngẫu phối (Không có nhân tố tiến hóa)</option>
              <option value="selection" ${state.simMode === 'selection' ? 'selected' : ''}>🦅 Chọn lọc chống lại kiểu hình lặn (aa chết)</option>
            </select>
          </label>
          <label class="export-field">
            <span>Số thế hệ mô phỏng (n):</span>
            <select id="pop-sim-gen" class="compact-select">
              ${[3, 4, 5, 6, 8].map(n => `<option value="${n}" ${state.simGen === n ? 'selected' : ''}>${n} thế hệ (P → F${n})</option>`).join('')}
            </select>
          </label>
          <div class="export-field" style="justify-content:flex-end">
            <span>Đặt nhanh cấu trúc P:</span>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" class="small-btn" id="btn-sim-100het">100% Aa</button>
              <button type="button" class="small-btn" id="btn-sim-442">0,4 AA : 0,4 Aa : 0,2 aa</button>
            </div>
          </div>
        </div>

        <div class="feedback-box info" style="margin-bottom:10px">${escapeHtml(modeDesc)}</div>

        <div class="pop-svg-box" style="margin-bottom:12px">
          ${buildTrajectorySvg(sim.rows)}
        </div>

        <div class="pop-gen-table-wrap">
          <table class="pop-gen-table">
            <thead>
              <tr>
                <th>Thế hệ</th>
                <th>Tỉ lệ AA</th>
                <th>Tỉ lệ Aa (Dị hợp)</th>
                <th>Tỉ lệ aa</th>
                <th>Tần số p(A)</th>
                <th>Tần số q(a)</th>
              </tr>
            </thead>
            <tbody>
              ${sim.rows.map(r => `
                <tr>
                  <td><strong>${escapeHtml(r.label)}</strong></td>
                  <td>${fmtPct(r.x)}</td>
                  <td style="font-weight:700;color:#b45309">${fmtPct(r.y)}</td>
                  <td>${fmtPct(r.z)}</td>
                  <td>${fmtDec(r.p, 3)}</td>
                  <td>${fmtDec(r.q, 3)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="section-box">
        <div class="section-title-row" style="margin-bottom:8px">
          <div>
            <strong>⚧ Quần thể Gene nằm trên NST giới tính X (Cân bằng lệch giới)</strong>
            <div class="helper-text" style="margin:2px 0 0">Khi tần số allele ở giới cái <code>p_f</code> ≠ giới đực <code>p_m</code>, sau nhiều thế hệ ngẫu phối tần số sẽ dao động tắt dần về giá trị cân bằng <code>p* = (2·p_f + p_m) / 3</code>.</div>
          </div>
          <span class="badge purple">p* = ${fmtDec(sexSim.pEq, 3)}</span>
        </div>

        <div class="hk1-filters-grid" style="grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));margin-bottom:10px">
          <label class="export-field">
            <span>Tần số p(A) ở giới cái (XX) tại P:</span>
            <input type="number" id="pop-sex-pf" step="0.05" min="0" max="1" value="${state.sexPf}" />
          </label>
          <label class="export-field">
            <span>Tần số p(A) ở giới đực (XY) tại P:</span>
            <input type="number" id="pop-sex-pm" step="0.05" min="0" max="1" value="${state.sexPm}" />
          </label>
        </div>

        <div class="pop-gen-table-wrap">
          <table class="pop-gen-table">
            <thead>
              <tr><th>Thế hệ</th><th>p_f (Giới cái XX)</th><th>p_m (Giới đực XY)</th><th>Độ lệch |p_f − p_m|</th></tr>
            </thead>
            <tbody>
              ${sexSim.rows.map(r => `
                <tr>
                  <td><strong>${r.label}</strong></td>
                  <td>${fmtDec(r.pf, 4)}</td>
                  <td>${fmtDec(r.pm, 4)}</td>
                  <td>${fmtDec(r.diff, 4)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    $('pop-sim-mode').onchange = e => { state.simMode = e.target.value; renderSimTab(); };
    $('pop-sim-gen').onchange = e => { state.simGen = Number(e.target.value); renderSimTab(); };
    $('btn-sim-100het').onclick = () => { state.inAA = 0; state.inAa = 1; state.inaa = 0; state.presetId = 'pure_het'; renderSimTab(); };
    $('btn-sim-442').onclick = () => { state.inAA = 0.4; state.inAa = 0.4; state.inaa = 0.2; state.presetId = 'not_eq'; renderSimTab(); };
    $('pop-sex-pf').onchange = e => { state.sexPf = Math.max(0, Math.min(1, Number(e.target.value) || 0)); renderSimTab(); };
    $('pop-sex-pm').onchange = e => { state.sexPm = Math.max(0, Math.min(1, Number(e.target.value) || 0)); renderSimTab(); };
  }

  /* ================= SUBTAB 3: QUIZ & RECESSIVE CARRIER CALCULATOR ================= */
  function renderQuizTab() {
    const box = $('pop-quiz-panel');
    if (!box) return;

    const aaRaw = parseNumericInput(state.recessiveInput);
    const aaFreq = Number.isFinite(aaRaw) && aaRaw > 0 && aaRaw < 1 ? aaRaw : 0.01;
    const q = Math.sqrt(aaFreq);
    const p = 1 - q;
    const aaRatio = 2 * p * q;
    const carrierHealthy = aaRatio / (p * p + aaRatio);

    const BANK = window.APP_TEACHER_BANK;
    const PRAC = window.APP_PRACTICE;
    if (window.APP_QSTATS) window.APP_QSTATS.registerCatalogQuestions('population', DATA.QUIZZES);
    const isTeacher = shellCtx && shellCtx.getRole && shellCtx.getRole() === 'teacher';
    const merged = BANK ? BANK.getMergedTopicQuestions('population', DATA.QUIZZES, state.quizSource) : DATA.QUIZZES;
    const list = merged.filter(qItem => state.quizScope === 'all' || qItem.scope === state.quizScope || (qItem.isCustomTeacher && state.quizSource !== 'all' && state.quizSource !== 'builtin'));
    const scopeKey = `${state.quizSource}_${state.quizScope}`;
    const sessInfo = PRAC
      ? PRAC.buildSessionList('population', scopeKey, list)
      : { items: list, totalPool: list.length, seenCount: 0, unseenCount: list.length, wrongCount: 0, session: { limit: 0, finished: false } };
    const displayList = sessInfo.items;

    const solved = displayList.filter(qItem => {
      const st = state.quizAnswers[qItem.id];
      if (!st) return false;
      if (qItem.type === 'tf') return (qItem.statements || []).every((_, si) => st[`s_${si}`] && st[`s_${si}`].isCorrect);
      return Boolean(st.isCorrect);
    }).length;
    const showKey = shellCtx && shellCtx.isTeacherMode();

    box.innerHTML = `
      ${BANK ? BANK.renderTopicControlBarHtml({ topicId: 'population', activeSource: state.quizSource, builtinCount: DATA.QUIZZES.length, isTeacher }) : ''}
      <div class="section-box">
        <div class="section-title-row" style="margin-bottom:6px">
          <strong>🧮 Máy tính Nhanh: Xác suất Người lành mang Allele gây bệnh (từ tỉ lệ bệnh lặn aa)</strong>
        </div>
        <div class="practice-input-row" style="margin-bottom:8px">
          <input type="text" id="pop-rec-calc-inp" class="practice-input" value="${escapeHtml(state.recessiveInput)}" placeholder="Nhập tỉ lệ bệnh aa (VD: 0.01 hoặc 1/10000)..." style="max-width:260px" />
          <button type="button" id="btn-pop-rec-calc" class="small-btn primary-outline">Tính ngay</button>
          <button type="button" class="small-btn" id="btn-pop-rec-100">1% (0,01)</button>
          <button type="button" class="small-btn" id="btn-pop-rec-10k">1/10.000 (Bạch tạng)</button>
        </div>
        <div class="feedback-box info">
          Với <strong>aa = q² = ${fmtDec(aaFreq, 5)}</strong> ⇒ <code>q(a) = ${fmtDec(q, 4)}</code>, <code>p(A) = ${fmtDec(p, 4)}</code>.
          Tỉ lệ dị hợp <code>Aa = 2pq = ${fmtPct(aaRatio)}</code>.
          <strong>Xác suất một người bình thường ngẫu nhiên mang gene bệnh (Aa):</strong> <code>2q / (1 + q) = ${fmtPct(carrierHealthy)}</code>!
        </div>
      </div>

      <div class="section-box">
        <div class="section-title-row" style="margin-bottom:8px">
          <div>
            <strong>📝 Luyện tập Chương 3: Di truyền học Quần thể</strong>
            <div class="helper-text" style="margin:2px 0 0">Gồm Trắc nghiệm 4 lựa chọn, Đúng/Sai 4 ý và Trả lời ngắn tính toán.</div>
          </div>
          <span class="pill sync-pill">Đúng lượt này: ${solved}/${displayList.length}</span>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <select id="pop-quiz-scope" class="compact-select">
            <option value="all" ${state.quizScope === 'all' ? 'selected' : ''}>Tất cả Chương 3 (${list.length} câu)</option>
            <option value="hardy" ${state.quizScope === 'hardy' ? 'selected' : ''}>Tần số allele & Cân bằng Hardy–Weinberg</option>
            <option value="selfing" ${state.quizScope === 'selfing' ? 'selected' : ''}>Tự thụ phấn, Giao phối gần & Liên kết X</option>
            <option value="random" ${state.quizScope === 'random' ? 'selected' : ''}>Ngẫu phối & Bài toán Y học quần thể</option>
          </select>
          <button type="button" id="btn-pop-quiz-reset" class="small-btn">↺ Xóa đáp án đang hiện</button>
          <button type="button" id="btn-pop-challenge" class="small-btn accent-outline">⏱️ Thử thách Chương 3 →</button>
        </div>
      </div>

      ${PRAC ? PRAC.renderSessionBarHtml({ topicId: 'population', scopeKey, fullList: list, sessionInfo: sessInfo, answerStateMap: state.quizAnswers }) : ''}

      <div class="hk1-question-list">
        ${displayList.map((qItem, idx) => renderQuizCard(qItem, idx, showKey)).join('')}
      </div>

      ${PRAC ? PRAC.renderSessionFooterHtml({ topicId: 'population', sessionInfo: sessInfo }) : ''}
    `;

    const applyRecCalc = () => {
      state.recessiveInput = $('pop-rec-calc-inp').value;
      renderQuizTab();
    };
    $('btn-pop-rec-calc').onclick = applyRecCalc;
    $('pop-rec-calc-inp').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); applyRecCalc(); } });
    $('btn-pop-rec-100').onclick = () => { state.recessiveInput = '0.01'; renderQuizTab(); };
    $('btn-pop-rec-10k').onclick = () => { state.recessiveInput = '1/10000'; renderQuizTab(); };

    $('pop-quiz-scope').onchange = e => { state.quizScope = e.target.value; renderQuizTab(); };
    $('btn-pop-quiz-reset').onclick = () => {
      displayList.forEach(qItem => { delete state.quizAnswers[qItem.id]; });
      renderQuizTab();
    };
    $('btn-pop-challenge').onclick = () => {
      if (shellCtx) shellCtx.openChallengeForTopic('population', 'all');
    };
    if (PRAC) {
      PRAC.bindSessionBar({
        topicId: 'population',
        scopeKey,
        fullList: list,
        onRerender: renderQuizTab,
        onClearAnswers: () => { list.forEach(qItem => { delete state.quizAnswers[qItem.id]; }); }
      });
    }
    if (BANK) {
      BANK.bindTopicControlBar({
        topicId: 'population',
        topicTitle: 'Di truyền học Quần thể (Chương 3)',
        builtinQuestions: DATA.QUIZZES,
        getDisplayedQuestions: () => list,
        onSourceChange: src => { state.quizSource = src; renderQuizTab(); },
        onUpdated: () => renderQuizTab()
      });
    }

    const byId = new Map(displayList.map(qItem => [qItem.id, qItem]));

    box.querySelectorAll('[data-pop-mcq]').forEach(btn => {
      btn.onclick = () => {
        const qItem = byId.get(btn.dataset.popMcq);
        if (!qItem) return;
        const chosen = Number(btn.dataset.opt);
        const isCorrect = chosen === qItem.answer;
        state.quizAnswers[qItem.id] = { chosen, isCorrect };
        if (PRAC) PRAC.markAttempt('population', scopeKey, qItem.id, isCorrect);
        if (shellCtx) {
          shellCtx.recordOutcome({
            topicId: 'population', area: 'quiz', itemId: qItem.id, itemLabel: 'Câu hỏi Quần thể',
            detailKey: `pop:q:${qItem.id}`, xpAmount: 10, reason: 'Trả lời đúng câu Di truyền quần thể',
            isCorrect, completedTag: isCorrect ? `pop:${qItem.id}` : null, targetEl: btn
          });
        }
        renderQuizTab();
      };
    });

    box.querySelectorAll('[data-pop-tf]').forEach(btn => {
      btn.onclick = () => {
        const qItem = byId.get(btn.dataset.popTf);
        if (!qItem) return;
        const si = Number(btn.dataset.si);
        const val = btn.dataset.val === 'true';
        const stmt = qItem.statements[si];
        if (!stmt) return;
        const isCorrect = val === Boolean(stmt.answer);
        state.quizAnswers[qItem.id] = { ...(state.quizAnswers[qItem.id] || {}), [`s_${si}`]: { chosen: val, isCorrect } };
        const allDone = qItem.statements.every((_, k) => state.quizAnswers[qItem.id][`s_${k}`] && state.quizAnswers[qItem.id][`s_${k}`].isCorrect);
        const allTouched = qItem.statements.every((_, k) => Boolean(state.quizAnswers[qItem.id][`s_${k}`]));
        if (PRAC && (allTouched || isCorrect)) PRAC.markAttempt('population', scopeKey, qItem.id, allDone);
        if (shellCtx) {
          shellCtx.recordOutcome({
            topicId: 'population', area: 'quiz', itemId: qItem.id, itemLabel: 'Đúng/Sai Quần thể',
            detailKey: `pop:tf:${qItem.id}:${si}`, xpAmount: 6, reason: 'Trả lời đúng ý Đúng/Sai Quần thể',
            isCorrect, completedTag: allDone ? `pop:${qItem.id}` : null, targetEl: btn
          });
        }
        renderQuizTab();
      };
    });

    const submitShort = qid => {
      const qItem = byId.get(qid);
      const inp = box.querySelector(`[data-pop-short-inp="${qid}"]`);
      if (!qItem || !inp) return;
      const chk = checkNumericMatch(inp.value, qItem.answer, qItem.tolerance);
      state.quizAnswers[qid] = { rawInput: inp.value, checked: true, valid: chk.valid, isCorrect: chk.isCorrect };
      if (chk.valid && PRAC) PRAC.markAttempt('population', scopeKey, qItem.id, chk.isCorrect);
      if (chk.valid && shellCtx) {
        shellCtx.recordOutcome({
          topicId: 'population', area: 'practice', itemId: qItem.id, itemLabel: 'Tính toán Quần thể',
          detailKey: `pop:short:${qItem.id}`, xpAmount: 12, reason: 'Giải đúng bài toán Di truyền quần thể',
          isCorrect: chk.isCorrect, completedTag: chk.isCorrect ? `pop:${qItem.id}` : null, targetEl: inp
        });
      }
      renderQuizTab();
    };

    box.querySelectorAll('[data-pop-short-chk]').forEach(btn => { btn.onclick = () => submitShort(btn.dataset.popShortChk); });
    box.querySelectorAll('[data-pop-short-inp]').forEach(inp => {
      inp.addEventListener('keydown', e => {
        if (e.key === 'Enter') { e.preventDefault(); submitShort(inp.dataset.popShortInp); }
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
              return `<button type="button" class="${cls}" data-pop-mcq="${escapeHtml(q.id)}" data-opt="${oi}"><strong>${String.fromCharCode(65 + oi)}.</strong> ${escapeHtml(o)}</button>`;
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
                  <button type="button" class="tf-btn ${sa && sa.chosen === true ? (sa.isCorrect ? 'correct' : 'wrong') : (showKey && stmt.answer === true ? 'correct' : '')}" data-pop-tf="${escapeHtml(q.id)}" data-si="${si}" data-val="true">Đúng</button>
                  <button type="button" class="tf-btn ${sa && sa.chosen === false ? (sa.isCorrect ? 'correct' : 'wrong') : (showKey && stmt.answer === false ? 'correct' : '')}" data-pop-tf="${escapeHtml(q.id)}" data-si="${si}" data-val="false">Sai</button>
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
          <input type="text" class="practice-input" data-pop-short-inp="${escapeHtml(q.id)}" value="${escapeHtml((st && st.rawInput) || '')}" placeholder="Nhập đáp án số..." />
          <button type="button" class="small-btn primary-outline" data-pop-short-chk="${escapeHtml(q.id)}">Kiểm tra</button>
        </div>
        ${st && st.checked ? (
          !st.valid
            ? '<div class="feedback-box error">⚠️ Vui lòng nhập một con số hợp lệ.</div>'
            : `<div class="feedback-box ${st.isCorrect ? 'success' : 'error'}">${st.isCorrect ? '✅ Chính xác!' : `❌ Chưa đúng (Đáp án: <strong>${q.answer}</strong>).`} ${escapeHtml(q.explanation || '')}</div>`
        ) : (showKey ? `<div class="feedback-box info">👩‍🏫 Đáp án: <strong>${q.answer}</strong> — ${escapeHtml(q.explanation || '')}</div>` : '')}
      </article>
    `;
  }

  /* ================= SUBTAB 4: FORMULAS ================= */
  function renderFormulasTab() {
    const box = $('pop-formulas-panel');
    if (!box) return;
    box.innerHTML = `
      <div class="section-box">
        <h3 style="margin:0 0 10px">📐 Công thức Giải nhanh — Di truyền học Quần thể (KNTT)</h3>
        <div class="info-grid">
          <div class="section-box" style="margin:0">
            <strong>1. Tần số kiểu gene & Tần số allele</strong>
            <ul class="guide-list">
              <li>Với cấu trúc <code>x AA : y Aa : z aa</code> (<code>x + y + z = 1</code>):</li>
              <li><code>p(A) = x + y/2</code> &nbsp;|&nbsp; <code>q(a) = z + y/2</code> (luôn có <code>p + q = 1</code>).</li>
              <li>Điều kiện cân bằng Hardy–Weinberg: <code>x · z = (y / 2)²</code> (tức <code>p² AA : 2pq Aa : q² aa</code>).</li>
            </ul>
          </div>
          <div class="section-box" style="margin:0">
            <strong>2. Quần thể Tự thụ phấn / Giao phối gần</strong>
            <ul class="guide-list">
              <li>Xuất phát <code>D₀ AA : H₀ Aa : R₀ aa</code>, sau <code>n</code> thế hệ:</li>
              <li><code>Hₙ = H₀ · (1/2)ⁿ</code></li>
              <li><code>Dₙ = D₀ + H₀ · [1 − (1/2)ⁿ] / 2</code></li>
              <li><code>Rₙ = R₀ + H₀ · [1 − (1/2)ⁿ] / 2</code></li>
              <li>Tần số allele <code>p, q</code> <strong>không đổi</strong> qua tự thụ phấn.</li>
            </ul>
          </div>
          <div class="section-box" style="margin:0">
            <strong>3. Quần thể Ngẫu phối & Liên kết X</strong>
            <ul class="guide-list">
              <li><strong>NST thường:</strong> Chỉ cần <strong>1 thế hệ</strong> ngẫu phối để đạt cân bằng <code>p² AA : 2pq Aa : q² aa</code>.</li>
              <li><strong>NST X:</strong> Tần số allele cân bằng tiến tới <code>p* = (2p_cái + p_đực) / 3</code>.</li>
              <li>Ở giới đực XY, tần số kiểu hình lặn <code>XᵃY</code> bằng đúng tần số allele <code>q(a)</code>!</li>
            </ul>
          </div>
          <div class="section-box" style="margin:0">
            <strong>4. Xác suất Người lành mang Gene bệnh</strong>
            <ul class="guide-list">
              <li>Biết tỉ lệ bệnh lặn <code>aa = q²</code> ⇒ <code>q = √(aa)</code>; <code>p = 1 − q</code>.</li>
              <li>Trong nhóm bình thường (<code>p² AA + 2pq Aa</code>), tỉ lệ người mang gene bệnh <code>Aa</code> là: <code>2pq / (p² + 2pq) = 2q / (1 + q)</code>.</li>
            </ul>
          </div>
        </div>
      </div>
      ${window.APP_PRACTICE ? window.APP_PRACTICE.renderKnowledgeCardsHtml(DATA.KNOWLEDGE_CARDS, '📖 Kiến thức mở rộng & Lưu ý trọng tâm — Di truyền học Quần thể') : ''}
    `;
  }

  /* ================= CHALLENGE GENERATOR (SEEDED) ================= */
  function generateSeededQuestion(rng, kind) {
    const pick = arr => arr[Math.floor(rng() * arr.length)];
    if (kind === 'hw_het') {
      const p = pick([0.2, 0.3, 0.4, 0.6, 0.7, 0.8]);
      const q = DATA.round4(1 - p);
      const het = DATA.round4(2 * p * q);
      return {
        topicId: 'population',
        qKind: 'pop_hw_het',
        kindLabel: 'Cân bằng Hardy–Weinberg',
        timeLimit: 45,
        caseName: `p(A) = ${String(p).replace('.', ',')}`,
        prompt: `Một quần thể ngẫu phối đạt trạng thái cân bằng Hardy–Weinberg có tần số allele <strong>p(A) = ${String(p).replace('.', ',')}</strong>. Tỉ lệ kiểu gene dị hợp <strong>Aa</strong> trong quần thể là bao nhiêu? (Nhập số thập phân, VD: 0,42)`,
        inputType: 'short_answer',
        placeholder: 'Nhập tỉ lệ thập phân...',
        targetNumber: het,
        tolerance: 0.01,
        correctValue: String(het),
        correctLabel: String(het).replace('.', ','),
        explain: `q(a) = 1 − ${p} = ${q}. Ở trạng thái cân bằng, Aa = 2pq = 2 × ${p} × ${q} = ${het}.`
      };
    }

    if (kind === 'selfing_gen') {
      const h0 = pick([0.4, 0.6, 0.8, 1.0]);
      const n = pick([2, 3, 4]);
      const hn = DATA.round4(h0 * Math.pow(0.5, n));
      return {
        topicId: 'population',
        qKind: 'pop_selfing_gen',
        kindLabel: 'Quần thể Tự thụ phấn',
        timeLimit: 50,
        caseName: `n = ${n} thế hệ`,
        prompt: `Một quần thể thực vật tự thụ phấn xuất phát có tỉ lệ kiểu gene dị hợp <code>Aa</code> bằng <strong>${String(h0).replace('.', ',')}</strong>. Sau <strong>${n} thế hệ</strong> tự thụ phấn liên tiếp (F${n}), tỉ lệ kiểu gene dị hợp <code>Aa</code> còn lại là bao nhiêu?`,
        inputType: 'short_answer',
        placeholder: 'Nhập số thập phân...',
        targetNumber: hn,
        tolerance: 0.005,
        correctValue: String(hn),
        correctLabel: String(hn).replace('.', ','),
        explain: `H${n} = H₀ × (1/2)^${n} = ${h0} × 1/${Math.pow(2, n)} = ${hn}.`
      };
    }

    // Dynamic Hardy-Weinberg equilibrium identification
    const eqP = pick([0.3, 0.4, 0.6, 0.7]);
    const eqQ = DATA.round4(1 - eqP);
    const eqStr = `${fmtDec(eqP * eqP, 2)} AA : ${fmtDec(2 * eqP * eqQ, 2)} Aa : ${fmtDec(eqQ * eqQ, 2)} aa`;
    const opts = [
      { value: 'ok', label: eqStr },
      { value: 'w1', label: '0,40 AA : 0,40 Aa : 0,20 aa' },
      { value: 'w2', label: '0,25 AA : 0,25 Aa : 0,50 aa' },
      { value: 'w3', label: '0,50 AA : 0,20 Aa : 0,30 aa' }
    ].sort(() => rng() - 0.5);

    return {
      topicId: 'population',
      qKind: 'pop_eq_check',
      kindLabel: 'Kiểm định Hardy–Weinberg',
      timeLimit: 45,
      caseName: 'Nhận diện cân bằng',
      prompt: 'Quần thể nào sau đây đang ở trạng thái <strong>cân bằng di truyền Hardy–Weinberg</strong>?',
      inputType: 'choices',
      options: opts,
      correctValue: 'ok',
      correctLabel: eqStr,
      explain: `Kiểm tra x·z = (y/2)²: chỉ ${eqStr} thỏa mãn p² AA : 2pq Aa : q² aa (với p = ${eqP}, q = ${eqQ}).`
    };
  }

  /* ================= WORKSHEET EXPORT ================= */
  function renderWorksheetExercise(ex, { exerciseNumber, totalExercises, isTeacherKey, incQuiz }) {
    const title = ex.fullName || ex.label;
    let html = `
      <div class="ws-exercise-block">
        ${totalExercises > 1 ? `<div style="font-size:1.02rem;font-weight:800;color:#0369a1;margin-bottom:6px">PHẦN ${exerciseNumber}: ${escapeHtml(title)}</div>` : ''}
    `;

    if (ex.id === 'pop_selfing_sheet') {
      const sim = DATA.simulateGenerations({ x: 0.4, y: 0.4, z: 0.2, mode: 'selfing', generations: 3 });
      html += `
        <p style="margin:0 0 6px">Một quần thể thực vật tự thụ phấn xuất phát ở P có cấu trúc: <strong>0,40 AA : 0,40 Aa : 0,20 aa</strong>. Hãy hoàn thành bảng thành phần kiểu gene qua 3 thế hệ:</p>
        <table class="ws-geno-table">
          <thead><tr><th>Thế hệ</th><th>AA</th><th>Aa</th><th>aa</th><th>p(A) / q(a)</th></tr></thead>
          <tbody>
            ${sim.rows.map(r => `
              <tr>
                <td><strong>${r.label}</strong></td>
                <td>${isTeacherKey ? fmtDec(r.x, 3) : '............'}</td>
                <td>${isTeacherKey ? fmtDec(r.y, 3) : '............'}</td>
                <td>${isTeacherKey ? fmtDec(r.z, 3) : '............'}</td>
                <td>${isTeacherKey ? `${fmtDec(r.p, 2)} / ${fmtDec(r.q, 2)}` : '............'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    } else if (incQuiz !== false) {
      const wQs = DATA.QUIZZES.slice(0, 6);
      if (window.APP_EXPORT && window.APP_EXPORT.collectExportedQuestions) {
        window.APP_EXPORT.collectExportedQuestions('population', wQs);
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
    mountContainer.querySelectorAll('.pop-tab-panel').forEach(p => {
      p.classList.toggle('active', p.id === `pop-${tabName}-panel`);
    });
    if (tabName === 'hw') renderHwTab();
    else if (tabName === 'sim') renderSimTab();
    else if (tabName === 'quiz') renderQuizTab();
    else if (tabName === 'formulas') renderFormulasTab();
  }

  function buildTemplateHtml() {
    return `
      <div class="pop-workspace">
        <div class="card">
          <div class="pop-hero-head">
            <div class="title-row">
              <h2 style="margin:0;font-size:1.25rem">📊 Chuyên đề 3: Di truyền học Quần thể — Sinh học 12 (KNTT)</h2>
              <span class="badge green">Chương 3</span>
              <span class="badge purple">Hardy–Weinberg & Đa thế hệ</span>
            </div>
            <p class="helper-text" style="margin:4px 0 0">Kiểm định cân bằng Hardy–Weinberg với thanh trượt p, q trực quan, mô phỏng tự thụ phấn vs ngẫu phối và máy tính người lành mang gene bệnh.</p>
          </div>

          <div class="subtabs" role="tablist">
            <button class="subtab active" data-tab="formulas" role="tab">1. Kiến thức &amp; Công thức</button>
            <button class="subtab" data-tab="hw" role="tab">2. Cân bằng H–W</button>
            <button class="subtab" data-tab="sim" role="tab">3. Tự thụ vs Ngẫu phối</button>
            <button class="subtab" data-tab="quiz" role="tab">4. Luyện tập Chương 3</button>
          </div>

          <div id="pop-formulas-panel" class="pop-tab-panel active"></div>
          <div id="pop-hw-panel" class="pop-tab-panel"></div>
          <div id="pop-sim-panel" class="pop-tab-panel"></div>
          <div id="pop-quiz-panel" class="pop-tab-panel"></div>
        </div>
      </div>
      ${window.APP_PRACTICE ? window.APP_PRACTICE.renderKnowledgeCardsHtml(DATA.KNOWLEDGE_CARDS, '📖 Kiến thức mở rộng & Lưu ý trọng tâm — Di truyền học Quần thể') : ''}
    `;
  }

  TOPICS.register({
    id: 'population',
    status: 'ready',

    mount(containerEl, ctx) {
      mountContainer = containerEl;
      shellCtx = ctx;
      containerEl.innerHTML = buildTemplateHtml();
      containerEl.querySelectorAll('.subtab').forEach(btn => {
        btn.addEventListener('click', () => switchSubtab(btn.dataset.tab));
      });
      if (ctx && ctx.trackView) ctx.trackView('population', 'home', 0, 'Di truyền học quần thể');
      if (window.APP_TEACHER_BANK) {
        window.APP_TEACHER_BANK.refreshCloudForTopic('population').then(() => {
          if (mountContainer && state.activeSubtab === 'quiz') renderQuizTab();
        });
        window.APP_TEACHER_BANK.resolvePendingSetForTopic('population', ctx).then(found => {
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
      const done = STUDENT ? STUDENT.getCompletedByTopic('population').length : 0;
      const total = DATA.QUIZZES.length;
      return {
        label: 'Câu quần thể đã giải',
        done,
        total,
        pct: total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0
      };
    },

    getChallengeScopes() {
      return [
        { id: 'all', label: '🎲 Tổng hợp Di truyền học Quần thể' },
        { id: 'hardy', label: '⚖️ Định luật Hardy–Weinberg & Xác suất bệnh' },
        { id: 'selfing', label: '🌱 Quần thể Tự thụ phấn & Liên kết giới tính X' }
      ];
    },

    generateChallengeQuestions(rng, { count = 6, scopeId = 'all' }) {
      const qs = [];
      let bankPool = DATA.QUIZZES.filter(q => q.type !== 'tf');
      if (scopeId === 'hardy') bankPool = bankPool.filter(q => q.scope === 'hardy' || q.scope === 'random');
      else if (scopeId === 'selfing') bankPool = bankPool.filter(q => q.scope === 'selfing');

      const shuffledBank = window.APP_CHALLENGE ? window.APP_CHALLENGE.shuffle(bankPool, rng) : bankPool;
      let bankIdx = 0;

      for (let i = 0; i < count; i++) {
        if (i % 2 === 0) {
          const kind = scopeId === 'selfing' ? 'selfing_gen' : (scopeId === 'hardy' ? (i % 4 === 0 ? 'hw_het' : 'eq_check') : ['hw_het', 'selfing_gen', 'eq_check'][i % 3]);
          qs.push(generateSeededQuestion(rng, kind));
        } else {
          const q = shuffledBank[bankIdx % shuffledBank.length];
          bankIdx++;
          if (q.type === 'short') {
            qs.push({
              topicId: 'population',
              qKind: 'pop_short',
              kindLabel: 'Bài toán Quần thể',
              timeLimit: 55,
              caseName: 'Chương 3 KNTT',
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
              topicId: 'population',
              qKind: 'pop_mcq',
              kindLabel: 'Di truyền Quần thể',
              timeLimit: 45,
              caseName: 'Chương 3 KNTT',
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
        { id: 'pop_selfing_sheet', label: '🌱 Bảng biến đổi Tự thụ phấn (P → F₃)', fullName: 'Biến đổi cấu trúc di truyền quần thể Tự thụ phấn', variantCount: 1 },
        { id: 'pop_quiz_ch3', label: '📝 Trắc nghiệm Di truyền học Quần thể', fullName: 'Bộ câu hỏi Chương 3 — Di truyền Quần thể', variantCount: 1 }
      ];
    },

    getCurrentExportKey() {
      return 'population:pop_selfing_sheet';
    },

    renderWorksheetExercise,

    getGuideHtml() {
      return `
        <ul class="guide-list">
          <li><strong>Tab 1 (Cân bằng H–W):</strong> Nhập cấu trúc <code>AA : Aa : aa</code> để tự tính <code>p, q</code> và kiểm định xem quần thể đã cân bằng chưa, hoặc kéo thanh trượt <code>p</code> quan sát đồ thị <code>p² : 2pq : q²</code>.</li>
          <li><strong>Tab 2 (Tự thụ vs Ngẫu phối):</strong> Xem đồ thị biến đổi tỉ lệ kiểu gene qua các thế hệ và bảng dao động tần số gene trên NST X.</li>
          <li><strong>Tab 3 (Luyện tập & Máy tính bệnh lặn):</strong> Tính nhanh tỉ lệ người lành mang allele bệnh từ tần số bệnh lặn <code>aa</code> và luyện tập câu hỏi Chương 3.</li>
        </ul>
      `;
    }
  });
})();
