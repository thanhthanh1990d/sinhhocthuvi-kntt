/**
 * Mô-đun Chuyên đề 6: Sinh thái học — Sinh học 12 (Kết nối tri thức với cuộc sống).
 * Bao gồm:
 *  - Tab 1: Đường cong tăng trưởng Quần thể (Chữ J vs Chữ S, điểm K/2) & 3 kiểu phân bố cá thể
 *  - Tab 2: Lưới thức ăn tương tác (loại bỏ loài xem biến động chuỗi) & Bài tập 7 mối quan hệ quần xã
 *  - Tab 3: Tháp năng lượng hiệu suất sinh thái (10% / tùy biến), Diễn thế & Chu trình Sinh địa hóa
 *  - Tab 4: Luyện tập Chương VI–VIII chuẩn TN THPT 2025
 *  - Tích hợp Thử thách theo seed & Xuất phiếu bài tập
 */
(function () {
  const DATA = window.ECOLOGY_DATA;
  const TOPICS = window.APP_TOPICS;
  if (!DATA || !TOPICS) return;

  const $ = id => document.getElementById(id);
  let shellCtx = null;
  let mountContainer = null;

  const state = {
    activeSubtab: 'formulas', // 'formulas' | 'growth' | 'foodweb' | 'pyramid' | 'quiz'

    // Tab 1 growth
    N0: 40,
    r: 0.35,
    K: 1000,
    distId: 'clumped',

    // Tab 2 foodweb & interactions
    removedSpeciesId: null,
    interAnswers: {},

    // Tab 3 pyramid
    baseEnergy: 100000,
    effPercent: 10,
    pyrLevels: 4,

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

  function fmtNum(n) {
    return Number(n || 0).toLocaleString('vi-VN');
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

  function checkNumericMatch(userVal, targetAns, tol = 0.05) {
    const u = parseNumericInput(userVal);
    const t = Number(targetAns);
    if (!Number.isFinite(u) || !Number.isFinite(t)) return { valid: false, isCorrect: false };
    return { valid: true, isCorrect: Math.abs(u - t) <= Math.max(0.01, Number(tol) || 0.05), parsed: u };
  }

  /* ================= SUBTAB 1: POPULATION GROWTH (J VS S) ================= */
  function buildGrowthSvg(sim) {
    const W = 640, H = 240, padL = 54, padR = 24, padT = 46, padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxT = Math.max(1, sim.rows.length - 1);
    const yMax = Math.round(sim.K * 1.25);

    const toX = t => padL + (t / maxT) * plotW;
    const toY = v => padT + (1 - Math.min(1, Math.max(0, v / yMax))) * plotH;

    const ptsS = sim.rows.map(row => `${toX(row.t).toFixed(1)},${toY(row.s).toFixed(1)}`).join(' ');
    const ptsJ = sim.rows
      .filter(row => row.j <= yMax * 1.05)
      .map(row => `${toX(row.t).toFixed(1)},${toY(Math.min(yMax, row.j)).toFixed(1)}`)
      .join(' ');
    const yK = toY(sim.K);
    const yHalf = toY(sim.K / 2);

    return `
      <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Đồ thị tăng trưởng quần thể đường cong chữ J và chữ S">
        <rect x="0" y="0" width="${W}" height="${H}" rx="10" fill="#f8fafc"/>
        <!-- Legend cleanly above chart area -->
        <rect x="135" y="10" width="380" height="24" rx="7" fill="#ffffff" stroke="#cbd5e1"/>
        <circle cx="155" cy="22" r="4.5" fill="#16a34a"/><text x="164" y="26" font-size="11" font-weight="700" fill="#166534">Chữ S (Thực tế)</text>
        <circle cx="272" cy="22" r="4.5" fill="#dc2626"/><text x="281" y="26" font-size="11" font-weight="700" fill="#991b1b">Chữ J (Tiềm năng)</text>
        <circle cx="404" cy="22" r="4.5" fill="#0284c7"/><text x="413" y="26" font-size="11" font-weight="700" fill="#0369a1">Sức chứa K</text>

        ${[0, 0.25, 0.5, 0.75, 1].map(f => {
          const val = Math.round(yMax * f);
          const y = toY(val);
          return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#e2e8f0"/>
                  <text x="${padL - 6}" y="${y + 4}" text-anchor="end" fill="#64748b" font-size="10">${val}</text>`;
        }).join('')}

        <!-- K & K/2 guide lines -->
        <line x1="${padL}" y1="${yK}" x2="${W - padR}" y2="${yK}" stroke="#0284c7" stroke-width="1.8" stroke-dasharray="6 4"/>
        <text x="${W - padR - 4}" y="${yK - 5}" text-anchor="end" fill="#0369a1" font-size="10.5" font-weight="800">K = ${sim.K}</text>

        <line x1="${padL}" y1="${yHalf}" x2="${W - padR}" y2="${yHalf}" stroke="#94a3b8" stroke-width="1" stroke-dasharray="3 3"/>
        <text x="${padL + 6}" y="${yHalf - 4}" fill="#475569" font-size="10" font-weight="700">K/2 = ${Math.round(sim.K / 2)} (Tăng nhanh nhất)</text>

        <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" stroke="#94a3b8" stroke-width="1.5"/>
        <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="#94a3b8" stroke-width="1.5"/>

        ${ptsJ ? `<polyline fill="none" stroke="#dc2626" stroke-width="2.5" stroke-dasharray="5 3" points="${ptsJ}"/>` : ''}
        <polyline fill="none" stroke="#16a34a" stroke-width="3.2" points="${ptsS}"/>

        ${[0, 4, 8, 12, 16].filter(t => t <= maxT).map(t => `
          <text x="${toX(t)}" y="${H - 10}" text-anchor="middle" fill="#475569" font-size="10.5">t=${t}</text>
        `).join('')}
      </svg>
    `;
  }

  function renderGrowthTab() {
    const box = $('eco-growth-panel');
    if (!box) return;

    const sim = DATA.simulateGrowth({ N0: state.N0, r: state.r, K: state.K, steps: 16 });
    const dist = DATA.POP_DISTRIBUTIONS.find(d => d.id === state.distId) || DATA.POP_DISTRIBUTIONS[0];
    const peakRow = sim.rows.reduce((best, cur) => (cur.growthSpeedS > best.growthSpeedS ? cur : best), sim.rows[0]);

    box.innerHTML = `
      <div class="section-box">
        <div class="section-title-row" style="margin-bottom:8px">
          <div>
            <strong>📈 Mô phỏng Đường cong Tăng trưởng Quần thể (Chữ J vs Chữ S)</strong>
            <div class="helper-text" style="margin:2px 0 0">Điều chỉnh tốc độ tăng trưởng nội tại <code>r</code> và sức chứa môi trường <code>K</code> để quan sát điểm uốn <code>K/2</code> (tốc độ sinh trưởng đạt cực đại).</div>
          </div>
          <span class="badge green">K/2 = ${Math.round(state.K / 2)} cá thể</span>
        </div>

        <div class="hk1-filters-grid" style="margin-bottom:10px">
          <label class="export-field">
            <span>Số lượng ban đầu N₀:</span>
            <select id="eco-n0" class="compact-select">
              ${[20, 40, 80, 150].map(v => `<option value="${v}" ${state.N0 === v ? 'selected' : ''}>N₀ = ${v} cá thể</option>`).join('')}
            </select>
          </label>
          <label class="export-field">
            <span>Tốc độ tăng trưởng r:</span>
            <select id="eco-r" class="compact-select">
              ${[0.2, 0.35, 0.5, 0.65].map(v => `<option value="${v}" ${state.r === v ? 'selected' : ''}>r = ${String(v).replace('.', ',')}</option>`).join('')}
            </select>
          </label>
          <label class="export-field">
            <span>Sức chứa môi trường K:</span>
            <select id="eco-k" class="compact-select">
              ${[600, 1000, 1400, 1800].map(v => `<option value="${v}" ${state.K === v ? 'selected' : ''}>K = ${v} cá thể</option>`).join('')}
            </select>
          </label>
        </div>

        <div class="eco-svg-box">
          ${buildGrowthSvg(sim)}
        </div>

        <div class="feedback-box info" style="margin-top:10px">
          <strong>Nhận xét:</strong> Ở đường cong chữ S, tốc độ tăng số lượng đạt cực đại quanh thời điểm <strong>t = ${peakRow.t}</strong> (N ≈ <strong>${peakRow.s}</strong> cá thể, gần mức <code>K/2 = ${Math.round(state.K / 2)}</code>), sau đó chậm dần khi tiệm cận sức chứa <code>K = ${state.K}</code>.
        </div>
      </div>

      <div class="section-box">
        <strong style="display:block;margin-bottom:8px">🧭 3 Kiểu Phân bố Cá thể trong Quần thể (KNTT)</strong>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
          ${DATA.POP_DISTRIBUTIONS.map(d => `
            <button type="button" class="small-btn ${state.distId === d.id ? 'primary-outline' : ''}" data-eco-dist="${d.id}" style="${state.distId === d.id ? 'background:#e0f2fe;border-width:2px' : ''}">${escapeHtml(d.name)}</button>
          `).join('')}
        </div>
        <div class="feedback-box info">
          <div><strong>Điều kiện xuất hiện:</strong> ${escapeHtml(dist.cond)}</div>
          <div style="margin-top:4px"><strong>Ý nghĩa sinh thái & Ví dụ:</strong> ${escapeHtml(dist.meaning)}</div>
        </div>
      </div>
    `;

    $('eco-n0').onchange = e => { state.N0 = Number(e.target.value); renderGrowthTab(); };
    $('eco-r').onchange = e => { state.r = Number(e.target.value); renderGrowthTab(); };
    $('eco-k').onchange = e => { state.K = Number(e.target.value); renderGrowthTab(); };
    box.querySelectorAll('[data-eco-dist]').forEach(btn => {
      btn.onclick = () => { state.distId = btn.dataset.ecoDist; renderGrowthTab(); };
    });
  }

  /* ================= SUBTAB 2: FOOD WEB & INTERACTIONS ================= */
  function buildFoodWebSvg(analysis) {
    const W = 680, H = 258;
    const nodeMap = new Map(DATA.FOOD_WEB.nodes.map(n => [n.id, n]));

    return `
      <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sơ đồ lưới thức ăn tương tác hệ sinh thái đồng cỏ">
        <defs>
          <marker id="eco-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 1 L 7 4 L 0 7 Z" fill="#0369a1"/>
          </marker>
          <marker id="eco-arrow-dead" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 1 L 7 4 L 0 7 Z" fill="#cbd5e1"/>
          </marker>
        </defs>
        <rect x="0" y="0" width="${W}" height="${H}" rx="12" fill="#f8fafc"/>

        <!-- Trophic Edges -->
        ${DATA.FOOD_WEB.edges.map(([u, v]) => {
          const n1 = nodeMap.get(u);
          const n2 = nodeMap.get(v);
          if (!n1 || !n2) return '';
          const alive = analysis.activeNodes.has(u) && analysis.activeNodes.has(v);
          const x1 = n1.x, y1 = n1.y - 17;
          const x2 = n2.x, y2 = n2.y + 19;
          return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${alive ? '#0ea5e9' : '#cbd5e1'}" stroke-width="${alive ? '2.2' : '1.5'}" ${alive ? '' : 'stroke-dasharray="4 4"'} marker-end="url(#${alive ? 'eco-arrow' : 'eco-arrow-dead'})"/>`;
        }).join('')}

        <!-- Species Nodes -->
        ${DATA.FOOD_WEB.nodes.map(n => {
          const isRemoved = state.removedSpeciesId === n.id;
          const fill = isRemoved ? '#e2e8f0' : n.color;
          const stroke = isRemoved ? '#dc2626' : '#ffffff';
          const textCol = isRemoved ? '#64748b' : '#ffffff';
          return `
            <g class="eco-svg-node" data-fw-node="${n.id}" style="cursor:pointer">
              <rect x="${n.x - 76}" y="${n.y - 18}" width="152" height="36" rx="18" fill="${fill}" stroke="${stroke}" stroke-width="${isRemoved ? '2.5' : '1.5'}" ${isRemoved ? 'stroke-dasharray="4 3"' : ''}/>
              <text x="${n.x}" y="${n.y + 5}" text-anchor="middle" fill="${textCol}" font-size="12" font-weight="800">${escapeHtml(n.name)}${isRemoved ? ' (✕)' : ''}</text>
            </g>
          `;
        }).join('')}
      </svg>
    `;
  }

  function renderFoodWebTab() {
    const box = $('eco-foodweb-panel');
    if (!box) return;

    const analysis = DATA.analyzeFoodWeb(state.removedSpeciesId);
    const solvedInter = DATA.INTERACTION_ITEMS.filter(it => state.interAnswers[it.id] === it.kind).length;

    box.innerHTML = `
      <div class="section-box">
        <div class="section-title-row" style="margin-bottom:8px">
          <div>
            <strong>🕸️ Lưới Thức ăn Tương tác (Thử nghiệm Loại bỏ Loài)</strong>
            <div class="helper-text" style="margin:2px 0 0">Bấm trực tiếp vào một loài trên sơ đồ hoặc nút bên dưới để giả lập loại bỏ loài đó khỏi quần xã và quan sát các chuỗi thức ăn bị ảnh hưởng.</div>
          </div>
          <span class="badge blue">${analysis.chains.length} chuỗi hoạt động</span>
        </div>

        <div class="eco-species-bar">
          <button type="button" class="small-btn ${!state.removedSpeciesId ? 'primary-outline' : ''}" data-fw-pick="">✅ Đủ cả 7 loài</button>
          ${DATA.FOOD_WEB.nodes.map(n => `
            <button type="button" class="small-btn ${state.removedSpeciesId === n.id ? 'danger-outline' : ''}" data-fw-pick="${n.id}">${escapeHtml(n.name)}</button>
          `).join('')}
        </div>

        <div class="eco-svg-box">
          ${buildFoodWebSvg(analysis)}
        </div>

        <div class="feedback-box ${state.removedSpeciesId === 'grass' ? 'error' : (state.removedSpeciesId ? 'info' : 'success')}" style="margin-top:10px">
          <strong>Phân tích biến động quần xã:</strong> ${escapeHtml(analysis.impactMsg)}
        </div>

        <div style="margin-top:10px">
          <strong style="font-size:0.88rem">🔗 Các chuỗi thức ăn còn tồn tại (${analysis.chains.length} chuỗi):</strong>
          <div class="eco-chain-list">
            ${analysis.chains.length
              ? analysis.chains.map((ch, idx) => `<div class="eco-chain-pill">${idx + 1}. ${ch.map(escapeHtml).join(' → ')}</div>`).join('')
              : '<div class="feedback-box error">Không còn chuỗi thức ăn hoàn chỉnh nào do thiếu sinh vật sản xuất!</div>'}
          </div>
        </div>
      </div>

      <div class="section-box">
        <div class="section-title-row" style="margin-bottom:8px">
          <div>
            <strong>🤝 Thực hành Phân biệt các Mối quan hệ Sinh học trong Quần xã</strong>
            <div class="helper-text" style="margin:2px 0 0">Phân loại chính xác quan hệ Hỗ trợ vs Đối kháng (cộng XP).</div>
          </div>
          <span class="pill sync-pill">Đúng: ${solvedInter}/${DATA.INTERACTION_ITEMS.length}</span>
        </div>

        ${DATA.INTERACTION_ITEMS.map((it, idx) => {
          const picked = state.interAnswers[it.id];
          const ok = picked === it.kind;
          return `
            <div class="evo-sort-card">
              <div style="font-weight:700;margin-bottom:6px">${idx + 1}. ${escapeHtml(it.pair)}</div>
              <div style="display:flex;gap:6px;flex-wrap:wrap">
                ${[
                  { k: 'mutualism', lbl: 'Cộng sinh' },
                  { k: 'cooperation', lbl: 'Hợp tác' },
                  { k: 'commensalism', lbl: 'Hội sinh' },
                  { k: 'amensalism', lbl: 'Ức chế – cảm nhiễm' },
                  { k: 'parasitism', lbl: 'Kí sinh' }
                ].map(opt => {
                  let cls = 'small-btn';
                  if (picked === opt.k) cls += ok ? ' primary-outline' : ' danger-outline';
                  return `<button type="button" class="${cls}" data-int-id="${it.id}" data-int-kind="${opt.k}">${opt.lbl}</button>`;
                }).join('')}
              </div>
              ${picked ? `
                <div class="feedback-box ${ok ? 'success' : 'error'}" style="margin-top:8px">
                  ${ok ? '✅ Chính xác!' : `❌ Chưa đúng (Đây là <strong>${escapeHtml(it.label)}</strong>).`} ${escapeHtml(it.explain)}
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>
    `;

    const toggleSpecies = id => {
      state.removedSpeciesId = id ? (state.removedSpeciesId === id ? null : id) : null;
      renderFoodWebTab();
    };
    box.querySelectorAll('[data-fw-pick]').forEach(btn => { btn.onclick = () => toggleSpecies(btn.dataset.fwPick); });
    box.querySelectorAll('[data-fw-node]').forEach(g => { g.onclick = () => toggleSpecies(g.dataset.fwNode); });

    box.querySelectorAll('[data-int-id]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.intId;
        const kind = btn.dataset.intKind;
        const item = DATA.INTERACTION_ITEMS.find(x => x.id === id);
        if (!item) return;
        state.interAnswers[id] = kind;
        const isCorrect = kind === item.kind;
        if (shellCtx) {
          shellCtx.recordOutcome({
            topicId: 'ecology', area: 'practice', itemId: id, itemLabel: 'Mối quan hệ quần xã',
            detailKey: `eco:int:${id}`, xpAmount: 8, reason: 'Phân biệt đúng mối quan hệ sinh thái',
            isCorrect, completedTag: isCorrect ? `eco:${id}` : null, targetEl: btn
          });
        }
        renderFoodWebTab();
      };
    });
  }

  /* ================= SUBTAB 3: PYRAMID & CYCLES ================= */
  function buildPyramidSvg(pyr) {
    const W = 680, rowH = 38, padT = 18;
    const H = padT + pyr.rows.length * rowH + 14;
    const colors = ['#16a34a', '#0ea5e9', '#f59e0b', '#ea580c', '#dc2626'];
    const cx = 165;
    const n = pyr.rows.length;

    return `
      <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Tháp năng lượng sinh thái theo các bậc dinh dưỡng">
        <rect x="0" y="0" width="${W}" height="${H}" rx="10" fill="#f8fafc"/>
        ${pyr.rows.slice().reverse().map((r, revIdx) => {
          const actualIdx = n - 1 - revIdx; // 0 = Bậc 1 (bottom), n-1 = top predator
          const y = padT + revIdx * rowH;
          const barW = 64 + (n - 1 - actualIdx) * 44; // Bậc 1 widest at bottom!
          const x = cx - barW / 2;
          const col = colors[actualIdx % colors.length];
          return `
            <rect x="${x}" y="${y}" width="${barW}" height="${rowH - 6}" rx="6" fill="${col}"/>
            <text x="${cx}" y="${y + 20}" text-anchor="middle" fill="#ffffff" font-size="11.5" font-weight="800">Bậc ${r.level}</text>
            <text x="305" y="${y + 20}" fill="#0f172a" font-size="12" font-weight="700">${escapeHtml(r.label)}: ${fmtNum(r.energy)} kcal (${r.pctOfBase}%)</text>
          `;
        }).join('')}
      </svg>
    `;
  }

  function renderPyramidTab() {
    const box = $('eco-pyramid-panel');
    if (!box) return;

    const pyr = DATA.calcEnergyPyramid(state.baseEnergy, state.effPercent, state.pyrLevels);

    box.innerHTML = `
      <div class="section-box">
        <div class="section-title-row" style="margin-bottom:8px">
          <div>
            <strong>🔺 Tháp Năng lượng & Hiệu suất Sinh thái (Quy tắc 10%)</strong>
            <div class="helper-text" style="margin:2px 0 0">Nhập năng lượng ở Bậc 1 (Sinh vật sản xuất) và hiệu suất truyền qua mỗi bậc để tính ngay năng lượng lên các bậc trên.</div>
          </div>
          <span class="badge purple">H = ${pyr.effPercent}% / bậc</span>
        </div>

        <div class="hk1-filters-grid" style="margin-bottom:10px">
          <label class="export-field">
            <span>Năng lượng Bậc 1 (kcal):</span>
            <input type="number" id="eco-e1" step="10000" min="1000" value="${state.baseEnergy}" />
          </label>
          <label class="export-field">
            <span>Hiệu suất sinh thái qua mỗi bậc (%):</span>
            <select id="eco-eff" class="compact-select">
              ${[5, 8, 10, 12, 15, 20].map(v => `<option value="${v}" ${state.effPercent === v ? 'selected' : ''}>${v}%${v === 10 ? ' (Chuẩn SGK)' : ''}</option>`).join('')}
            </select>
          </label>
          <label class="export-field">
            <span>Số bậc dinh dưỡng:</span>
            <select id="eco-lvls" class="compact-select">
              ${[3, 4, 5].map(v => `<option value="${v}" ${state.pyrLevels === v ? 'selected' : ''}>${v} bậc dinh dưỡng</option>`).join('')}
            </select>
          </label>
        </div>

        <div class="eco-svg-box">
          ${buildPyramidSvg(pyr)}
        </div>
      </div>

      <div class="info-grid">
        <div class="section-box" style="margin:0">
          <strong>🌱 Diễn thế Sinh thái (Nguyên sinh vs Thứ sinh)</strong>
          <ul class="guide-list">
            <li><strong>Diễn thế nguyên sinh:</strong> Khởi đầu ở môi trường <em>trống trơn, chưa có sinh vật</em> (đảo núi lửa mới, bãi bồi) → kết quả hình thành quần xã đỉnh cực tương đối ổn định.</li>
            <li><strong>Diễn thế thứ sinh:</strong> Khởi đầu ở môi trường <em>đã từng có quần xã sống</em> nay bị suy thoái (rừng cháy, nương rẫy bỏ hoang) → có thể phục hồi đỉnh cực hoặc suy thoái nếu tác động xấu kéo dài.</li>
          </ul>
        </div>
        <div class="section-box" style="margin:0">
          <strong>🌍 Chu trình Sinh địa hóa (Carbon & Nitrogen)</strong>
          <ul class="guide-list">
            <li><strong>Chu trình Carbon:</strong> Thực vật quang hợp hấp thụ CO₂; hô hấp của SV, phân giải và đốt nhiên liệu hóa thạch trả lại CO₂.</li>
            <li><strong>Chu trình Nitrogen:</strong> Vi khuẩn cố định đạm (N₂ → NH₃/NH₄⁺), vi khuẩn nitrat hóa (→ NO₃⁻ để cây hấp thụ) và vi khuẩn phản nitrat hóa trả lại N₂ về khí quyển.</li>
          </ul>
        </div>
      </div>
    `;

    $('eco-e1').onchange = e => { state.baseEnergy = Math.max(100, Number(e.target.value) || 100000); renderPyramidTab(); };
    $('eco-eff').onchange = e => { state.effPercent = Number(e.target.value); renderPyramidTab(); };
    $('eco-lvls').onchange = e => { state.pyrLevels = Number(e.target.value); renderPyramidTab(); };
  }

  /* ================= SUBTAB 4: QUIZ ================= */
  function renderQuizTab() {
    const box = $('eco-quiz-panel');
    if (!box) return;

    const BANK = window.APP_TEACHER_BANK;
    const PRAC = window.APP_PRACTICE;
    if (window.APP_QSTATS) window.APP_QSTATS.registerCatalogQuestions('ecology', DATA.QUIZZES);
    const isTeacher = shellCtx && shellCtx.getRole && shellCtx.getRole() === 'teacher';
    const merged = BANK ? BANK.getMergedTopicQuestions('ecology', DATA.QUIZZES, state.quizSource) : DATA.QUIZZES;
    const list = merged.filter(q => state.quizScope === 'all' || q.scope === state.quizScope || (q.isCustomTeacher && state.quizSource !== 'all' && state.quizSource !== 'builtin'));
    const scopeKey = `${state.quizSource}_${state.quizScope}`;
    const sessInfo = PRAC
      ? PRAC.buildSessionList('ecology', scopeKey, list)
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
      ${BANK ? BANK.renderTopicControlBarHtml({ topicId: 'ecology', activeSource: state.quizSource, builtinCount: DATA.QUIZZES.length, isTeacher }) : ''}
      <div class="section-box">
        <div class="section-title-row" style="margin-bottom:8px">
          <div>
            <strong>📝 Luyện tập Chương VI–VIII: Sinh thái học (Chuẩn TN THPT 2025)</strong>
            <div class="helper-text" style="margin:2px 0 0">Gồm Trắc nghiệm 4 lựa chọn, Đúng/Sai 4 ý và Trả lời ngắn số.</div>
          </div>
          <span class="pill sync-pill">Đúng lượt này: ${solved}/${displayList.length}</span>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <select id="eco-quiz-scope" class="compact-select">
            <option value="all" ${state.quizScope === 'all' ? 'selected' : ''}>Tất cả Chương VI–VIII (${list.length} câu)</option>
            <option value="pop" ${state.quizScope === 'pop' ? 'selected' : ''}>Quần thể sinh vật (Mật độ, Tăng trưởng)</option>
            <option value="comm" ${state.quizScope === 'comm' ? 'selected' : ''}>Quần xã, Mối quan hệ & Diễn thế</option>
            <option value="eco" ${state.quizScope === 'eco' ? 'selected' : ''}>Hệ sinh thái, Tháp năng lượng & Chu trình</option>
          </select>
          <button type="button" id="btn-eco-quiz-reset" class="small-btn">↺ Xóa đáp án đang hiện</button>
          <button type="button" id="btn-eco-challenge" class="small-btn accent-outline">⏱️ Thử thách Sinh thái →</button>
        </div>
      </div>

      ${PRAC ? PRAC.renderSessionBarHtml({ topicId: 'ecology', scopeKey, fullList: list, sessionInfo: sessInfo, answerStateMap: state.quizAnswers }) : ''}

      <div class="hk1-question-list">
        ${displayList.map((q, idx) => renderQuizCard(q, idx, showKey)).join('')}
      </div>

      ${PRAC ? PRAC.renderSessionFooterHtml({ topicId: 'ecology', sessionInfo: sessInfo }) : ''}
    `;

    $('eco-quiz-scope').onchange = e => { state.quizScope = e.target.value; renderQuizTab(); };
    $('btn-eco-quiz-reset').onclick = () => {
      displayList.forEach(q => { delete state.quizAnswers[q.id]; });
      renderQuizTab();
    };
    $('btn-eco-challenge').onclick = () => {
      if (shellCtx) shellCtx.openChallengeForTopic('ecology', 'all');
    };
    if (PRAC) {
      PRAC.bindSessionBar({
        topicId: 'ecology',
        scopeKey,
        fullList: list,
        onRerender: renderQuizTab,
        onClearAnswers: () => { list.forEach(q => { delete state.quizAnswers[q.id]; }); }
      });
    }
    if (BANK) {
      BANK.bindTopicControlBar({
        topicId: 'ecology',
        topicTitle: 'Sinh thái học (Chương VI–VIII)',
        builtinQuestions: DATA.QUIZZES,
        getDisplayedQuestions: () => list,
        onSourceChange: src => { state.quizSource = src; renderQuizTab(); },
        onUpdated: () => renderQuizTab()
      });
    }

    const byId = new Map(displayList.map(q => [q.id, q]));

    box.querySelectorAll('[data-eco-mcq]').forEach(btn => {
      btn.onclick = () => {
        const q = byId.get(btn.dataset.ecoMcq);
        if (!q) return;
        const chosen = Number(btn.dataset.opt);
        const isCorrect = chosen === q.answer;
        state.quizAnswers[q.id] = { chosen, isCorrect };
        if (PRAC) PRAC.markAttempt('ecology', scopeKey, q.id, isCorrect);
        if (shellCtx) {
          shellCtx.recordOutcome({
            topicId: 'ecology', area: 'quiz', itemId: q.id, itemLabel: 'Câu hỏi Sinh thái',
            detailKey: `eco:q:${q.id}`, xpAmount: 10, reason: 'Trả lời đúng câu Sinh thái học',
            isCorrect, completedTag: isCorrect ? `eco:${q.id}` : null, targetEl: btn
          });
        }
        renderQuizTab();
      };
    });

    box.querySelectorAll('[data-eco-tf]').forEach(btn => {
      btn.onclick = () => {
        const q = byId.get(btn.dataset.ecoTf);
        if (!q) return;
        const si = Number(btn.dataset.si);
        const val = btn.dataset.val === 'true';
        const st = q.statements[si];
        if (!st) return;
        const isCorrect = val === Boolean(st.answer);
        state.quizAnswers[q.id] = { ...(state.quizAnswers[q.id] || {}), [`s_${si}`]: { chosen: val, isCorrect } };
        const allDone = q.statements.every((_, k) => state.quizAnswers[q.id][`s_${k}`] && state.quizAnswers[q.id][`s_${k}`].isCorrect);
        const allTouched = q.statements.every((_, k) => Boolean(state.quizAnswers[q.id][`s_${k}`]));
        if (PRAC && (allTouched || isCorrect)) PRAC.markAttempt('ecology', scopeKey, q.id, allDone);
        if (shellCtx) {
          shellCtx.recordOutcome({
            topicId: 'ecology', area: 'quiz', itemId: q.id, itemLabel: 'Đúng/Sai Sinh thái',
            detailKey: `eco:tf:${q.id}:${si}`, xpAmount: 6, reason: 'Trả lời đúng ý Đúng/Sai Sinh thái',
            isCorrect, completedTag: allDone ? `eco:${q.id}` : null, targetEl: btn
          });
        }
        renderQuizTab();
      };
    });

    const submitShort = qid => {
      const q = byId.get(qid);
      const inp = box.querySelector(`[data-eco-short-inp="${qid}"]`);
      if (!q || !inp) return;
      const chk = checkNumericMatch(inp.value, q.answer, q.tolerance);
      state.quizAnswers[qid] = { rawInput: inp.value, checked: true, valid: chk.valid, isCorrect: chk.isCorrect };
      if (chk.valid && PRAC) PRAC.markAttempt('ecology', scopeKey, q.id, chk.isCorrect);
      if (chk.valid && shellCtx) {
        shellCtx.recordOutcome({
          topicId: 'ecology', area: 'practice', itemId: q.id, itemLabel: 'Tính toán Sinh thái',
          detailKey: `eco:short:${q.id}`, xpAmount: 12, reason: 'Giải đúng bài toán Sinh thái',
          isCorrect: chk.isCorrect, completedTag: chk.isCorrect ? `eco:${q.id}` : null, targetEl: inp
        });
      }
      renderQuizTab();
    };

    box.querySelectorAll('[data-eco-short-chk]').forEach(btn => { btn.onclick = () => submitShort(btn.dataset.ecoShortChk); });
    box.querySelectorAll('[data-eco-short-inp]').forEach(inp => {
      inp.addEventListener('keydown', e => {
        if (e.key === 'Enter') { e.preventDefault(); submitShort(inp.dataset.ecoShortInp); }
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
              return `<button type="button" class="${cls}" data-eco-mcq="${escapeHtml(q.id)}" data-opt="${oi}"><strong>${String.fromCharCode(65 + oi)}.</strong> ${escapeHtml(o)}</button>`;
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
                  <button type="button" class="tf-btn ${sa && sa.chosen === true ? (sa.isCorrect ? 'correct' : 'wrong') : (showKey && stmt.answer === true ? 'correct' : '')}" data-eco-tf="${escapeHtml(q.id)}" data-si="${si}" data-val="true">Đúng</button>
                  <button type="button" class="tf-btn ${sa && sa.chosen === false ? (sa.isCorrect ? 'correct' : 'wrong') : (showKey && stmt.answer === false ? 'correct' : '')}" data-eco-tf="${escapeHtml(q.id)}" data-si="${si}" data-val="false">Sai</button>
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
          <input type="text" class="practice-input" data-eco-short-inp="${escapeHtml(q.id)}" value="${escapeHtml((st && st.rawInput) || '')}" placeholder="Nhập đáp án số..." />
          <button type="button" class="small-btn primary-outline" data-eco-short-chk="${escapeHtml(q.id)}">Kiểm tra</button>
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
    if (kind === 'energy_eff') {
      const e1 = pick([100000, 200000, 500000, 1000000]);
      const eff = pick([10, 8, 12]);
      const e3 = Math.round(e1 * (eff / 100) * (eff / 100));
      return {
        topicId: 'ecology',
        qKind: 'eco_eff',
        kindLabel: 'Hiệu suất Sinh thái',
        timeLimit: 50,
        caseName: `H = ${eff}%`,
        prompt: `Trong một hệ sinh thái, năng lượng tích lũy ở sinh vật sản xuất (Bậc 1) là <strong>${fmtNum(e1)} kcal</strong>. Biết hiệu suất sinh thái qua mỗi bậc dinh dưỡng là <strong>${eff}%</strong>. Năng lượng tích lũy ở sinh vật tiêu thụ bậc 2 (Bậc dinh dưỡng số 3) là bao nhiêu kcal?`,
        inputType: 'short_answer',
        placeholder: 'Nhập số kcal...',
        targetNumber: e3,
        tolerance: 0.5,
        correctValue: String(e3),
        correctLabel: `${fmtNum(e3)} kcal`,
        explain: `Bậc 2 = ${eff}% × ${fmtNum(e1)} = ${fmtNum(e1 * eff / 100)} kcal; Bậc 3 = ${eff}% × bậc 2 = ${fmtNum(e3)} kcal.`
      };
    }

    const kVal = pick([800, 1200, 2000, 2400]);
    const optN = Math.round(kVal / 2);
    return {
      topicId: 'ecology',
      qKind: 'eco_s_curve',
      kindLabel: 'Tăng trưởng chữ S',
      timeLimit: 45,
      caseName: `Sức chứa K = ${kVal}`,
      prompt: `Một quần thể cá tăng trưởng theo đường cong chữ S trong hồ có sức chứa tối đa <strong>K = ${kVal}</strong> cá thể. Mật độ cá thể tại thời điểm tốc độ tăng trưởng quần thể đạt cực đại là bao nhiêu?`,
      inputType: 'short_answer',
      placeholder: 'Nhập số cá thể...',
      targetNumber: optN,
      tolerance: 0.5,
      correctValue: String(optN),
      correctLabel: `${optN} cá thể`,
      explain: `Tốc độ tăng trưởng chữ S đạt cực đại tại điểm uốn N = K / 2 = ${kVal} / 2 = ${optN} cá thể.`
    };
  }

  function renderWorksheetExercise(ex, { exerciseNumber, totalExercises, isTeacherKey, incQuiz }) {
    const title = ex.fullName || ex.label;
    let html = `
      <div class="ws-exercise-block">
        ${totalExercises > 1 ? `<div style="font-size:1.02rem;font-weight:800;color:#0369a1;margin-bottom:6px">PHẦN ${exerciseNumber}: ${escapeHtml(title)}</div>` : ''}
    `;

    if (ex.id === 'eco_pyramid_10') {
      const pyr = DATA.calcEnergyPyramid(100000, 10, 4);
      html += `
        <p style="margin:0 0 6px">Cho chuỗi thức ăn: <strong>Cỏ (100.000 kcal) → Châu chấu → Ếch đồng → Rắn</strong>, biết hiệu suất sinh thái qua mỗi bậc bằng 10%. Tính năng lượng qua từng bậc:</p>
        <table class="ws-geno-table">
          <thead><tr><th>Bậc dinh dưỡng</th><th>Sinh vật đại diện</th><th>Năng lượng tích lũy (kcal)</th></tr></thead>
          <tbody>
            ${pyr.rows.map((r, i) => `
              <tr>
                <td>Bậc ${r.level}</td>
                <td>${['Cỏ', 'Châu chấu', 'Ếch đồng', 'Rắn'][i]}</td>
                <td>${isTeacherKey ? `<strong>${fmtNum(r.energy)} kcal</strong> (${r.pctOfBase}%)` : '.................... kcal'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    } else if (incQuiz !== false) {
      const wQs = DATA.QUIZZES.slice(0, 6);
      if (window.APP_EXPORT && window.APP_EXPORT.collectExportedQuestions) {
        window.APP_EXPORT.collectExportedQuestions('ecology', wQs);
      }
      if (window.APP_TEACHER_BANK && window.APP_TEACHER_BANK.buildQuestionsWorksheetHtml) {
        html += window.APP_TEACHER_BANK.buildQuestionsWorksheetHtml(wQs, { isTeacherKey });
      }
    }

    html += `</div>`;
    return html;
  }

  function renderFormulasTab() {
    const box = $('eco-formulas-panel');
    if (!box) return;
    box.innerHTML = window.APP_PRACTICE
      ? window.APP_PRACTICE.renderKnowledgeCardsHtml(DATA.KNOWLEDGE_CARDS, '📚 Kiến thức trọng tâm & Công thức — Chương VI–VIII: Sinh thái học (KNTT)')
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
    mountContainer.querySelectorAll('.eco-tab-panel').forEach(p => {
      p.classList.toggle('active', p.id === `eco-${tabName}-panel`);
    });
    if (tabName === 'growth') renderGrowthTab();
    else if (tabName === 'foodweb') renderFoodWebTab();
    else if (tabName === 'pyramid') renderPyramidTab();
    else if (tabName === 'quiz') renderQuizTab();
    else if (tabName === 'formulas') renderFormulasTab();
  }

  function buildTemplateHtml() {
    return `
      <div class="eco-workspace">
        <div class="card">
          <div class="eco-hero-head">
            <div class="title-row">
              <h2 style="margin:0;font-size:1.25rem">🌿 Chuyên đề 6: Sinh thái học — Sinh học 12 (KNTT)</h2>
              <span class="badge green">Chương VI–VIII</span>
              <span class="badge purple">Lưới thức ăn & Tháp sinh thái</span>
            </div>
            <p class="helper-text" style="margin:4px 0 0">Mô phỏng tăng trưởng quần thể chữ J/S, lưới thức ăn tương tác loại bỏ loài, tháp năng lượng hiệu suất 10% & chu trình sinh địa hóa.</p>
          </div>

          <div class="subtabs" role="tablist">
            <button class="subtab active" data-tab="formulas" role="tab">1. Kiến thức trọng tâm</button>
            <button class="subtab" data-tab="growth" role="tab">2. Quần thể &amp; Tăng trưởng</button>
            <button class="subtab" data-tab="foodweb" role="tab">3. Lưới thức ăn &amp; Quan hệ</button>
            <button class="subtab" data-tab="pyramid" role="tab">4. Tháp năng lượng &amp; Chu trình</button>
            <button class="subtab" data-tab="quiz" role="tab">5. Luyện tập Chương VI–VIII</button>
          </div>

          <div id="eco-formulas-panel" class="eco-tab-panel active"></div>
          <div id="eco-growth-panel" class="eco-tab-panel"></div>
          <div id="eco-foodweb-panel" class="eco-tab-panel"></div>
          <div id="eco-pyramid-panel" class="eco-tab-panel"></div>
          <div id="eco-quiz-panel" class="eco-tab-panel"></div>
        </div>
      </div>
    `;
  }

  TOPICS.register({
    id: 'ecology',
    status: 'ready',

    mount(containerEl, ctx) {
      mountContainer = containerEl;
      shellCtx = ctx;
      containerEl.innerHTML = buildTemplateHtml();
      containerEl.querySelectorAll('.subtab').forEach(btn => {
        btn.addEventListener('click', () => switchSubtab(btn.dataset.tab));
      });
      if (ctx && ctx.trackView) ctx.trackView('ecology', 'home', 0, 'Sinh thái học');
      if (window.APP_TEACHER_BANK) {
        window.APP_TEACHER_BANK.refreshCloudForTopic('ecology').then(() => {
          if (mountContainer && state.activeSubtab === 'quiz') renderQuizTab();
        });
        window.APP_TEACHER_BANK.resolvePendingSetForTopic('ecology', ctx).then(found => {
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
      const done = STUDENT ? STUDENT.getCompletedByTopic('ecology').length : 0;
      const total = DATA.QUIZZES.length + DATA.INTERACTION_ITEMS.length;
      return {
        label: 'Hoạt động Sinh thái',
        done,
        total,
        pct: total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0
      };
    },

    getChallengeScopes() {
      return [
        { id: 'all', label: '🎲 Tổng hợp Sinh thái học (Chương VI–VIII KNTT)' },
        { id: 'pop', label: '📈 Quần thể & Tăng trưởng chữ S (K/2)' },
        { id: 'eco', label: '🔺 Hệ sinh thái, Lưới thức ăn & Hiệu suất 10%' }
      ];
    },

    generateChallengeQuestions(rng, { count = 6, scopeId = 'all' }) {
      const qs = [];
      let bankPool = DATA.QUIZZES.filter(q => q.type !== 'tf');
      if (scopeId === 'pop') bankPool = bankPool.filter(q => q.scope === 'pop');
      else if (scopeId === 'eco') bankPool = bankPool.filter(q => q.scope === 'eco' || q.scope === 'comm');

      const shuffledBank = window.APP_CHALLENGE ? window.APP_CHALLENGE.shuffle(bankPool, rng) : bankPool;
      let bankIdx = 0;

      for (let i = 0; i < count; i++) {
        if (i % 2 === 0) {
          const kind = scopeId === 'pop' ? 's_curve' : (scopeId === 'eco' ? 'energy_eff' : (i % 4 === 0 ? 'energy_eff' : 's_curve'));
          qs.push(generateSeededQuestion(rng, kind));
        } else {
          const q = shuffledBank[bankIdx % shuffledBank.length];
          bankIdx++;
          if (q.type === 'short') {
            qs.push({
              topicId: 'ecology',
              qKind: 'eco_short',
              kindLabel: 'Bài toán Sinh thái',
              timeLimit: 50,
              caseName: 'Chương VI–VIII KNTT',
              prompt: q.question,
              inputType: 'short_answer',
              placeholder: 'Nhập con số...',
              targetNumber: q.answer,
              tolerance: q.tolerance || 0.05,
              correctValue: String(q.answer),
              correctLabel: String(q.answer),
              explain: q.explanation || ''
            });
          } else {
            qs.push({
              topicId: 'ecology',
              qKind: 'eco_mcq',
              kindLabel: 'Sinh thái học',
              timeLimit: 45,
              caseName: 'Chương VI–VIII KNTT',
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
        { id: 'eco_pyramid_10', label: '🔺 Bài tập Tháp năng lượng (10%)', fullName: 'Tính năng lượng các bậc dinh dưỡng trong chuỗi thức ăn', variantCount: 1 },
        { id: 'eco_quiz_ch5', label: '📝 Trắc nghiệm Sinh thái học (Chương VI–VIII)', fullName: 'Bộ câu hỏi Chương VI–VIII — Sinh thái học KNTT', variantCount: 1 }
      ];
    },

    getCurrentExportKey() {
      return 'ecology:eco_pyramid_10';
    },

    renderWorksheetExercise,

    getGuideHtml() {
      return `
        <ul class="guide-list">
          <li><strong>Tab 1 (Tăng trưởng Quần thể):</strong> Thay đổi <code>r</code> và <code>K</code> để thấy đường cong chữ S tiệm cận sức chứa <code>K</code> và tốc độ tăng nhanh nhất tại <code>K/2</code>.</li>
          <li><strong>Tab 2 (Lưới thức ăn):</strong> Chạm vào loài bất kỳ trên sơ đồ lưới thức ăn để loại bỏ loài đó và xem chuỗi thức ăn nào bị đứt gãy.</li>
          <li><strong>Tab 3 (Tháp năng lượng):</strong> Nhập năng lượng Bậc 1 và hiệu suất <code>H%</code> để xem mô hình tháp 3–5 bậc dinh dưỡng.</li>
        </ul>
      `;
    }
  });
})();
