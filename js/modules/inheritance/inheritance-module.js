/**
 * Mô-đun Chuyên đề 2: Nhiễm sắc thể & Quy luật di truyền — Sinh học 12 (Kết nối tri thức với cuộc sống).
 * Bao gồm:
 *  - Tab 1: Mô phỏng Phép lai Mendel 1–2–3 cặp tính trạng & Lưới Punnett phân số tối giản
 *  - Tab 2: Thanh trượt Tần số Hoán vị gene f (0–50%) + SVG Trao đổi chéo + Tương tác gene & Liên kết X
 *  - Tab 3: Đột biến cấu trúc NST (Mất/Lặp/Đảo/Chuyển đoạn) & Máy tính Phép lai Tứ bội (4n)
 *  - Tab 4: Luyện tập trắc nghiệm/Đúng-Sai/Tính toán & Công thức giải nhanh Chương 2
 *  - Tích hợp Thử thách theo seed & Xuất phiếu bài tập
 */
(function () {
  const DATA = window.INHERITANCE_DATA;
  const TOPICS = window.APP_TOPICS;
  if (!DATA || !TOPICS) return;

  const $ = id => document.getElementById(id);
  let shellCtx = null;
  let mountContainer = null;

  const state = {
    activeSubtab: 'formulas', // 'formulas' | 'mendel' | 'linkage' | 'chrom' | 'quiz'

    // Tab 1: Mendel
    numPairs: 2,
    incompleteDom: false,
    p1Pairs: ['Aa', 'Bb', 'Dd'],
    p2Pairs: ['Aa', 'Bb', 'Dd'],

    // Tab 2: Linkage & Special
    linkP1: 'AB_ab',
    linkP2: 'AB_ab',
    fPercent: 20,
    bothSexesCross: true,
    specialModeId: DATA.SPECIAL_MODES[0].id,

    // Tab 3: Chromosome Mut & 4n
    chromMutId: 'deletion',
    tetraP1: 'AAaa',
    tetraP2: 'AAaa',

    // Tab 4: Quiz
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

  function formatPct(p) {
    return `${String(Math.round((Number(p) || 0) * 10000) / 100).replace('.', ',')}%`;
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
    return { valid: true, isCorrect: Math.abs(u - t) <= Math.max(0.001, Number(tol) || 0.05), parsed: u };
  }

  /* ================= SUBTAB 1: MENDEL 1-2-3 PAIRS ================= */
  function renderMendelTab() {
    const box = $('inh-mendel-panel');
    if (!box) return;

    const res = DATA.solveIndependentCross(state.p1Pairs, state.p2Pairs, state.numPairs, state.incompleteDom);
    const p1Text = state.p1Pairs.slice(0, state.numPairs).join('');
    const p2Text = state.p2Pairs.slice(0, state.numPairs).join('');

    box.innerHTML = `
      <div class="section-box">
        <div class="section-title-row" style="margin-bottom:8px">
          <div>
            <strong>🌱 Mô phỏng Phép lai Mendel — Phân li & Phân li độc lập</strong>
            <div class="helper-text" style="margin:2px 0 0">Chọn số cặp tính trạng (1–3), kiểu trội hoàn toàn / trung gian và kiểu gene của P để tính tức thì giao tử, kiểu gene, kiểu hình F₁.</div>
          </div>
          <span class="badge green">${res.genoCount} KG • ${res.phenoCount} KH</span>
        </div>

        <div class="hk1-filters-grid" style="margin-bottom:10px">
          <label class="export-field">
            <span>Số cặp gene phân li độc lập:</span>
            <select id="inh-num-pairs" class="compact-select">
              <option value="1" ${state.numPairs === 1 ? 'selected' : ''}>1 cặp tính trạng (VD: Aa × Aa)</option>
              <option value="2" ${state.numPairs === 2 ? 'selected' : ''}>2 cặp tính trạng (VD: AaBb × AaBb)</option>
              <option value="3" ${state.numPairs === 3 ? 'selected' : ''}>3 cặp tính trạng (VD: AaBbDd × AaBbDd)</option>
            </select>
          </label>
          <label class="export-field">
            <span>Quan hệ trội – lặn:</span>
            <select id="inh-dom-mode" class="compact-select">
              <option value="0" ${!state.incompleteDom ? 'selected' : ''}>Trội hoàn toàn (A– trội hoàn toàn so với aa)</option>
              <option value="1" ${state.incompleteDom ? 'selected' : ''}>Trội không hoàn toàn (Aa biểu hiện trung gian)</option>
            </select>
          </label>
          <div class="export-field" style="justify-content:flex-end">
            <span>Mẫu nhanh hay gặp:</span>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" class="small-btn" id="btn-inh-m-het">Dị hợp × Dị hợp</button>
              <button type="button" class="small-btn" id="btn-inh-m-test">Lai phân tích</button>
            </div>
          </div>
        </div>

        <div class="mol-compare-grid">
          <div class="section-box" style="margin:0;background:#f8fafc">
            <strong>👨 Bố (♂ P): <code>${escapeHtml(p1Text)}</code></strong>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
              ${Array.from({ length: state.numPairs }, (_, i) => {
                const l = DATA.LOCI[i];
                const opts = [l.dom + l.dom, l.dom + l.rec, l.rec + l.rec];
                return `
                  <label style="font-size:0.84rem">
                    ${l.dom}/${l.rec}:
                    <select class="compact-select" data-p1-pair="${i}">
                      ${opts.map(o => `<option value="${o}" ${state.p1Pairs[i] === o ? 'selected' : ''}>${o}</option>`).join('')}
                    </select>
                  </label>
                `;
              }).join('')}
            </div>
            <div class="helper-text" style="margin:8px 0 0">Giao tử ♂: ${res.gametes1.map(g => `<strong>${g.seq}</strong> (${DATA.formatFrac(g)})`).join(' • ')}</div>
          </div>

          <div class="section-box" style="margin:0;background:#f8fafc">
            <strong>👩 Mẹ (♀ P): <code>${escapeHtml(p2Text)}</code></strong>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
              ${Array.from({ length: state.numPairs }, (_, i) => {
                const l = DATA.LOCI[i];
                const opts = [l.dom + l.dom, l.dom + l.rec, l.rec + l.rec];
                return `
                  <label style="font-size:0.84rem">
                    ${l.dom}/${l.rec}:
                    <select class="compact-select" data-p2-pair="${i}">
                      ${opts.map(o => `<option value="${o}" ${state.p2Pairs[i] === o ? 'selected' : ''}>${o}</option>`).join('')}
                    </select>
                  </label>
                `;
              }).join('')}
            </div>
            <div class="helper-text" style="margin:8px 0 0">Giao tử ♀: ${res.gametes2.map(g => `<strong>${g.seq}</strong> (${DATA.formatFrac(g)})`).join(' • ')}</div>
          </div>
        </div>
      </div>

      ${state.numPairs <= 2 ? `
        <div class="section-box">
          <strong>📊 Lưới Punnett F₁ (${res.gametes1.length} × ${res.gametes2.length} = ${res.gametes1.length * res.gametes2.length} tổ hợp)</strong>
          <div class="inh-punnett-wrap" style="margin-top:8px">
            <table class="inh-punnett">
              <thead>
                <tr>
                  <th>♂ \\ ♀</th>
                  ${res.gametes2.map(g => `<th>${escapeHtml(g.seq)}<br><small>(${DATA.formatFrac(g)})</small></th>`).join('')}
                </tr>
              </thead>
              <tbody>
                ${res.cells.map((row, ri) => `
                  <tr>
                    <th>${escapeHtml(res.gametes1[ri].seq)}<br><small>(${DATA.formatFrac(res.gametes1[ri])})</small></th>
                    ${row.map(c => {
                      const cls = !c.pheno.includes(DATA.LOCI[0].dom) ? 'cell-rec' : (c.geno.includes(DATA.LOCI[0].rec) ? 'cell-mid' : 'cell-dom');
                      return `<td class="${cls}"><strong>${escapeHtml(c.geno)}</strong><div style="font-size:0.75rem">${escapeHtml(c.pheno)} • ${DATA.formatFrac(c.prob)}</div></td>`;
                    }).join('')}
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : `
        <div class="feedback-box info" style="margin-bottom:12px">
          <strong>💡 Phương pháp nhân xác suất (3 cặp tính trạng):</strong> Với 3 cặp phân li độc lập (<code>${escapeHtml(p1Text)} × ${escapeHtml(p2Text)}</code>), tách từng cặp tính trạng riêng biệt rồi nhân tỉ lệ lại để tìm nhanh bất kì kiểu gene / kiểu hình nào ở F₁!
        </div>
      `}

      <div class="mol-compare-grid">
        <div class="section-box" style="margin:0">
          <strong>🎯 Phân bố Kiểu hình F₁ (${res.phenoCount} loại)</strong>
          <div style="margin-top:8px">
            ${res.phenos.map(p => {
              const pct = Math.round((p.num / p.den) * 10000) / 100;
              return `
                <div class="inh-bar-row">
                  <span><strong>${escapeHtml(p.key)}</strong></span>
                  <div class="inh-bar-track"><div class="inh-bar-fill" style="width:${pct}%;background:#0284c7"></div></div>
                  <span style="text-align:right"><strong>${DATA.formatFrac(p)}</strong> (${String(pct).replace('.', ',')}%)</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="section-box" style="margin:0">
          <strong>🧬 Phân bố Kiểu gene F₁ (${res.genoCount} loại)</strong>
          <div style="margin-top:8px;max-height:240px;overflow-y:auto">
            ${res.genos.map(g => {
              const pct = Math.round((g.num / g.den) * 10000) / 100;
              return `
                <div class="inh-bar-row">
                  <span><code>${escapeHtml(g.key)}</code></span>
                  <div class="inh-bar-track"><div class="inh-bar-fill" style="width:${pct}%;background:#10b981"></div></div>
                  <span style="text-align:right"><strong>${DATA.formatFrac(g)}</strong></span>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    $('inh-num-pairs').onchange = e => { state.numPairs = Number(e.target.value); renderMendelTab(); };
    $('inh-dom-mode').onchange = e => { state.incompleteDom = e.target.value === '1'; renderMendelTab(); };
    $('btn-inh-m-het').onclick = () => {
      state.p1Pairs = ['Aa', 'Bb', 'Dd'];
      state.p2Pairs = ['Aa', 'Bb', 'Dd'];
      renderMendelTab();
    };
    $('btn-inh-m-test').onclick = () => {
      state.p1Pairs = ['Aa', 'Bb', 'Dd'];
      state.p2Pairs = ['aa', 'bb', 'dd'];
      renderMendelTab();
    };
    box.querySelectorAll('[data-p1-pair]').forEach(sel => {
      sel.onchange = () => { state.p1Pairs[Number(sel.dataset.p1Pair)] = sel.value; renderMendelTab(); };
    });
    box.querySelectorAll('[data-p2-pair]').forEach(sel => {
      sel.onchange = () => { state.p2Pairs[Number(sel.dataset.p2Pair)] = sel.value; renderMendelTab(); };
    });
  }

  /* ================= SUBTAB 2: LINKAGE, CROSSING OVER & SPECIAL ================= */
  function buildCrossoverSvg(p1Id, fPercent) {
    const meta = DATA.LINKED_GENOS.find(g => g.id === p1Id) || DATA.LINKED_GENOS[0];
    const isCross = fPercent > 0 && meta.g1[0] !== meta.g2[0] && meta.g1[1] !== meta.g2[1];
    return `
      <svg viewBox="0 0 640 160" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sơ đồ trao đổi chéo giữa hai NST tương đồng">
        <rect x="0" y="0" width="640" height="160" rx="10" fill="#f8fafc"/>
        <text x="16" y="24" fill="#0f172a" font-size="13" font-weight="800">Cặp NST kép tại kì đầu giảm phân I (P₁: ${meta.g1}/${meta.g2})</text>
        <text x="16" y="42" fill="#475569" font-size="11.5">Tần số hoán vị f = ${fPercent}% → ${isCross ? `Trao đổi chéo tạo ${fPercent / 2}% mỗi loại giao tử hoán vị` : (fPercent === 0 ? 'Liên kết hoàn toàn (f = 0%)' : 'Cặp đồng hợp 1 bên nên hoán vị không tạo giao tử mới')}</text>

        <!-- Chromosome 1 (blue) -->
        <line x1="40" y1="74" x2="250" y2="74" stroke="#2563eb" stroke-width="10" stroke-linecap="round"/>
        <circle cx="85" cy="74" r="12" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/>
        <text x="85" y="79" text-anchor="middle" fill="#1e3a8a" font-size="13" font-weight="800">${meta.g1[0]}</text>
        <circle cx="205" cy="74" r="12" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/>
        <text x="205" y="79" text-anchor="middle" fill="#1e3a8a" font-size="13" font-weight="800">${meta.g1[1]}</text>

        <!-- Chromosome 2 (red/orange) -->
        <line x1="40" y1="118" x2="250" y2="118" stroke="#ea580c" stroke-width="10" stroke-linecap="round"/>
        <circle cx="85" cy="118" r="12" fill="#ffedd5" stroke="#c2410c" stroke-width="2"/>
        <text x="85" y="123" text-anchor="middle" fill="#9a3412" font-size="13" font-weight="800">${meta.g2[0]}</text>
        <circle cx="205" cy="118" r="12" fill="#ffedd5" stroke="#c2410c" stroke-width="2"/>
        <text x="205" y="123" text-anchor="middle" fill="#9a3412" font-size="13" font-weight="800">${meta.g2[1]}</text>

        ${isCross ? `
          <line x1="135" y1="74" x2="155" y2="118" stroke="#0f172a" stroke-width="2.5" stroke-dasharray="4 3"/>
          <line x1="135" y1="118" x2="155" y2="74" stroke="#0f172a" stroke-width="2.5" stroke-dasharray="4 3"/>
          <text x="145" y="146" text-anchor="middle" fill="#b91c1c" font-size="11" font-weight="700">✕ Trao đổi chéo (f = ${fPercent}%)</text>
        ` : ''}

        <!-- Arrow to Gametes -->
        <path d="M 275 96 L 325 96 L 315 88 M 325 96 L 315 104" stroke="#0284c7" stroke-width="3" fill="none"/>

        <!-- Resulting Gametes Box -->
        <rect x="345" y="54" width="275" height="86" rx="10" fill="#ffffff" stroke="#bae6fd" stroke-width="1.5"/>
        <text x="360" y="75" fill="#0369a1" font-size="12" font-weight="800">Giao tử liên kết (1 − f)/2:</text>
        <text x="360" y="94" fill="#0f172a" font-size="12.5" font-weight="700">${meta.g1} = ${(100 - fPercent) / 2}%   •   ${meta.g2} = ${(100 - fPercent) / 2}%</text>
        <text x="360" y="116" fill="#b45309" font-size="12" font-weight="800">Giao tử hoán vị (f/2):</text>
        <text x="360" y="132" fill="#92400e" font-size="12" font-weight="700">${isCross ? `${meta.g1[0] + meta.g2[1]} = ${fPercent / 2}%   •   ${meta.g2[0] + meta.g1[1]} = ${fPercent / 2}%` : 'Không phát sinh giao tử hoán vị mới (0%)'}</text>
      </svg>
    `;
  }

  function renderLinkageTab() {
    const box = $('inh-linkage-panel');
    if (!box) return;

    const res = DATA.solveLinkageCross(state.linkP1, state.linkP2, state.fPercent, state.bothSexesCross);
    const sp = DATA.SPECIAL_MODES.find(m => m.id === state.specialModeId) || DATA.SPECIAL_MODES[0];

    box.innerHTML = `
      <div class="section-box">
        <div class="section-title-row" style="margin-bottom:8px">
          <div>
            <strong>🧬 Phần A: Mô phỏng Hoán vị gene & Liên kết hoàn toàn (Morgan)</strong>
            <div class="helper-text" style="margin:2px 0 0">Kéo thanh trượt tần số hoán vị <code>f</code> để thấy ngay sự dịch chuyển tỉ lệ 4 kiểu hình ở F₁ (và công thức <code>A–B– = 50% + aabb</code>).</div>
          </div>
          <span class="badge purple">f = ${state.fPercent}% • ${res.genoCount} KG F₁</span>
        </div>

        <div class="hk1-filters-grid" style="margin-bottom:10px">
          <label class="export-field">
            <span>Kiểu gene ♀ (hoặc P₁):</span>
            <select id="inh-link-p1" class="compact-select">
              ${DATA.LINKED_GENOS.map(g => `<option value="${g.id}" ${state.linkP1 === g.id ? 'selected' : ''}>${escapeHtml(g.label)}</option>`).join('')}
            </select>
          </label>
          <label class="export-field">
            <span>Kiểu gene ♂ (hoặc P₂):</span>
            <select id="inh-link-p2" class="compact-select">
              ${DATA.LINKED_GENOS.map(g => `<option value="${g.id}" ${state.linkP2 === g.id ? 'selected' : ''}>${escapeHtml(g.label)}</option>`).join('')}
            </select>
          </label>
          <label class="export-field">
            <span>Phạm vi hoán vị gene:</span>
            <select id="inh-link-both" class="compact-select">
              <option value="1" ${state.bothSexesCross ? 'selected' : ''}>Hoán vị ở cả 2 giới (VD: Thực vật)</option>
              <option value="0" ${!state.bothSexesCross ? 'selected' : ''}>Chỉ hoán vị ở ♀ P₁ (VD: Ruồi giấm đực liên kết)</option>
            </select>
          </label>
        </div>

        <div class="inh-slider-row" style="margin-bottom:12px">
          <strong style="min-width:165px">Tần số hoán vị gene f:</strong>
          <input type="range" id="inh-f-slider" min="0" max="50" step="2" value="${state.fPercent}" />
          <span class="pill sync-pill" id="inh-f-val-pill">${state.fPercent}%</span>
          <button type="button" class="small-btn" id="btn-inh-f0">f = 0% (Liên kết)</button>
          <button type="button" class="small-btn" id="btn-inh-f20">f = 20%</button>
          <button type="button" class="small-btn" id="btn-inh-f50">f = 50% (PLĐL)</button>
        </div>

        <div id="inh-link-dynamic">
          ${renderLinkageDynamicHtml(res)}
        </div>
      </div>

      <div class="section-box">
        <div class="section-title-row" style="margin-bottom:8px">
          <div>
            <strong>🌸 Phần B: Tương tác gene không allele & Liên kết NST giới tính X</strong>
            <div class="helper-text" style="margin:2px 0 0">Chọn quy luật mở rộng chuẩn SGK KNTT để xem cơ chế hình thành tỉ lệ kiểu hình đặc biệt.</div>
          </div>
          <span class="badge blue">${escapeHtml(sp.ratioLabel)}</span>
        </div>

        <label class="export-field" style="margin-bottom:10px">
          <span>Chọn mô hình di truyền mở rộng:</span>
          <select id="inh-special-sel" class="compact-select">
            ${DATA.SPECIAL_MODES.map(m => `<option value="${m.id}" ${state.specialModeId === m.id ? 'selected' : ''}>${escapeHtml(m.name)}</option>`).join('')}
          </select>
        </label>

        <div class="feedback-box info" style="margin-bottom:10px">${escapeHtml(sp.rule)}</div>

        <div>
          ${sp.groups.map(gr => `
            <div class="inh-bar-row">
              <span><strong>${escapeHtml(gr.label)}</strong></span>
              <div class="inh-bar-track"><div class="inh-bar-fill" style="width:${gr.pct}%;background:${gr.color}"></div></div>
              <span style="text-align:right"><strong>${escapeHtml(gr.frac)}</strong> (${String(gr.pct).replace('.', ',')}%)</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    const refreshDynamicOnly = () => {
      const nextRes = DATA.solveLinkageCross(state.linkP1, state.linkP2, state.fPercent, state.bothSexesCross);
      const pill = $('inh-f-val-pill');
      if (pill) pill.textContent = `${state.fPercent}%`;
      const dyn = $('inh-link-dynamic');
      if (dyn) dyn.innerHTML = renderLinkageDynamicHtml(nextRes);
    };

    $('inh-link-p1').onchange = e => { state.linkP1 = e.target.value; renderLinkageTab(); };
    $('inh-link-p2').onchange = e => { state.linkP2 = e.target.value; renderLinkageTab(); };
    $('inh-link-both').onchange = e => { state.bothSexesCross = e.target.value === '1'; renderLinkageTab(); };
    $('inh-f-slider').oninput = e => { state.fPercent = Number(e.target.value); refreshDynamicOnly(); };
    $('btn-inh-f0').onclick = () => { state.fPercent = 0; $('inh-f-slider').value = 0; refreshDynamicOnly(); };
    $('btn-inh-f20').onclick = () => { state.fPercent = 20; $('inh-f-slider').value = 20; refreshDynamicOnly(); };
    $('btn-inh-f50').onclick = () => { state.fPercent = 50; $('inh-f-slider').value = 50; refreshDynamicOnly(); };
    $('inh-special-sel').onchange = e => { state.specialModeId = e.target.value; renderLinkageTab(); };
  }

  function renderLinkageDynamicHtml(res) {
    return `
      <div class="inh-svg-box" style="margin-bottom:12px">
        ${buildCrossoverSvg(res.p1Id, res.fPercent)}
      </div>

      <div class="mol-compare-grid">
        <div>
          <strong style="font-size:0.9rem">🎯 Tỉ lệ 4 nhóm kiểu hình ở F₁</strong>
          <div style="margin-top:8px">
            ${res.phenos.map(p => `
              <div class="inh-bar-row">
                <span><strong>${escapeHtml(p.key)}</strong></span>
                <div class="inh-bar-track"><div class="inh-bar-fill" style="width:${p.pct}%;background:${p.key === 'aabb' ? '#dc2626' : (p.key === 'A–B–' ? '#16a34a' : '#0284c7')}"></div></div>
                <span style="text-align:right"><strong>${formatPct(p.prob)}</strong></span>
              </div>
            `).join('')}
          </div>
          <div class="helper-text" style="margin-top:6px">
            • Ghi nhớ nhanh (khi P dị hợp 2 cặp): <code>A–B– = 50% + aabb</code>; <code>A–bb = aaB– = 25% − aabb</code>.
          </div>
        </div>

        <div class="inh-punnett-wrap">
          <table class="inh-punnett">
            <thead>
              <tr>
                <th>♀ \\ ♂</th>
                ${res.gam2.map(g => `<th>${g.gam}<br><small>${formatPct(g.prob)}</small></th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${res.grid.map((row, ri) => `
                <tr>
                  <th>${res.gam1[ri].gam}<br><small>${formatPct(res.gam1[ri].prob)}</small></th>
                  ${row.map(c => `<td class="${c.pheno === 'aabb' ? 'cell-rec' : (c.pheno === 'A–B–' ? 'cell-dom' : 'cell-mid')}"><strong>${c.dip}</strong><div style="font-size:0.74rem">${c.pheno} • ${formatPct(c.prob)}</div></td>`).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  /* ================= SUBTAB 3: CHROMOSOME MUTATIONS & TETRAPLOID ================= */
  function renderChromStrip(arr, highlightSet = new Set(), isOther = false) {
    return `
      <div class="inh-chrom-strip">
        ${arr.map(seg => {
          const isCen = seg === '•';
          const cls = isCen ? 'centromere' : (highlightSet.has(seg) ? (isOther ? 'mut-other' : 'mut-hi') : '');
          return `<span class="inh-gene-seg ${cls}">${escapeHtml(seg)}</span>`;
        }).join('')}
      </div>
    `;
  }

  function renderChromTab() {
    const box = $('inh-chrom-panel');
    if (!box) return;

    const mut = DATA.CHROM_STRUCT_MUTS.find(m => m.id === state.chromMutId) || DATA.CHROM_STRUCT_MUTS[0];
    const hiBefore = new Set(mut.id === 'deletion' || mut.id === 'duplication' ? ['C', 'D'] : (mut.id === 'inversion' ? ['B', 'C', 'D'] : ['E', 'F']));
    const hiOther = new Set(['Q', 'R']);

    const tetra = DATA.solveTetraploidCross(state.tetraP1, state.tetraP2);

    box.innerHTML = `
      <div class="section-box">
        <div class="section-title-row" style="margin-bottom:8px">
          <div>
            <strong>✂️ Phần A: Mô phỏng 4 dạng Đột biến Cấu trúc Nhiễm sắc thể</strong>
            <div class="helper-text" style="margin:2px 0 0">Chọn dạng đột biến để quan sát sự sắp xếp lại các đoạn gene quanh tâm động (●) và hậu quả sinh học.</div>
          </div>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
          ${DATA.CHROM_STRUCT_MUTS.map(m => `
            <button type="button" class="small-btn ${state.chromMutId === m.id ? 'primary-outline' : ''}" data-chrom-mut="${m.id}" style="${state.chromMutId === m.id ? 'background:#e0f2fe;border-width:2px' : ''}">${escapeHtml(m.name)}</button>
          `).join('')}
        </div>

        <div class="mol-compare-grid">
          <div>
            <div style="font-weight:700;font-size:0.86rem;margin-bottom:4px">📘 NST Bình thường trước đột biến:</div>
            ${renderChromStrip(mut.before, hiBefore)}
            ${mut.other ? `<div style="margin-top:6px"><small>NST không tương đồng số 2:</small>${renderChromStrip(mut.other, hiOther, true)}</div>` : ''}
          </div>
          <div>
            <div style="font-weight:700;font-size:0.86rem;margin-bottom:4px">🧬 NST Sau ${escapeHtml(mut.name)}:</div>
            ${renderChromStrip(mut.after, mut.id === 'translocation' ? hiOther : hiBefore, mut.id === 'translocation')}
            ${mut.afterOther ? `<div style="margin-top:6px"><small>NST không tương đồng số 2 sau chuyển đoạn:</small>${renderChromStrip(mut.afterOther, hiBefore)}</div>` : ''}
          </div>
        </div>

        <div class="feedback-box info" style="margin-top:10px">
          <div><strong>Cơ chế:</strong> ${escapeHtml(mut.mechanism)}</div>
          <div style="margin-top:4px"><strong>Hậu quả & Ứng dụng (KNTT):</strong> ${escapeHtml(mut.effect)}</div>
        </div>
      </div>

      <div class="section-box">
        <div class="section-title-row" style="margin-bottom:8px">
          <div>
            <strong>🧮 Phần B: Máy tính Phép lai Cơ thể Tứ bội (4n × 4n)</strong>
            <div class="helper-text" style="margin:2px 0 0">Cơ thể tứ bội giảm phân bình thường tạo giao tử lưỡng bội 2n (quy tắc tứ giác: <code>AAaa → 1/6 AA : 4/6 Aa : 1/6 aa</code>).</div>
          </div>
          <span class="badge purple">${escapeHtml(tetra.ratioText)}</span>
        </div>

        <div class="hk1-filters-grid" style="grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));margin-bottom:12px">
          <label class="export-field">
            <span>Cây Bố tứ bội (♂ 4n):</span>
            <select id="inh-tetra-p1" class="compact-select">
              ${DATA.TETRA_PARENTS.map(p => `<option value="${p}" ${state.tetraP1 === p ? 'selected' : ''}>${p}</option>`).join('')}
            </select>
          </label>
          <label class="export-field">
            <span>Cây Mẹ tứ bội (♀ 4n):</span>
            <select id="inh-tetra-p2" class="compact-select">
              ${DATA.TETRA_PARENTS.map(p => `<option value="${p}" ${state.tetraP2 === p ? 'selected' : ''}>${p}</option>`).join('')}
            </select>
          </label>
          <div class="export-field" style="justify-content:flex-end">
            <span>Phép lai kinh điển:</span>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" class="small-btn" id="btn-tetra-35">AAaa × AAaa (35:1)</button>
              <button type="button" class="small-btn" id="btn-tetra-11">AAaa × Aaaa (11:1)</button>
            </div>
          </div>
        </div>

        <div class="mol-compare-grid">
          <div class="inh-punnett-wrap">
            <table class="inh-punnett">
              <thead>
                <tr>
                  <th>♂ \\ ♀</th>
                  ${tetra.g2.map(g => `<th>${g.g} (${DATA.formatFrac(g)})</th>`).join('')}
                </tr>
              </thead>
              <tbody>
                ${tetra.cells.map((row, ri) => `
                  <tr>
                    <th>${tetra.g1[ri].g} (${DATA.formatFrac(tetra.g1[ri])})</th>
                    ${row.map(c => `<td class="${c.isRec ? 'cell-rec' : 'cell-dom'}"><strong>${c.geno}</strong><div style="font-size:0.76rem">${c.isRec ? 'Lặn' : 'Trội'} • ${DATA.formatFrac(c.prob)}</div></td>`).join('')}
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <div>
            <strong>📊 Tổng hợp tỉ lệ Đời con F₁ (${escapeHtml(tetra.ratioText)})</strong>
            <div style="margin-top:8px">
              ${tetra.genos.map(g => {
                const pct = Math.round((g.num / g.den) * 10000) / 100;
                return `
                  <div class="inh-bar-row">
                    <span><code>${g.key}</code> (${g.isRec ? 'Lặn' : 'Trội'})</span>
                    <div class="inh-bar-track"><div class="inh-bar-fill" style="width:${pct}%;background:${g.isRec ? '#dc2626' : '#16a34a'}"></div></div>
                    <span style="text-align:right"><strong>${DATA.formatFrac(g)}</strong></span>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </div>

      <div class="section-box">
        <strong>📌 Ghi nhớ nhanh Đột biến số lượng NST (Lệch bội & Đa bội):</strong>
        <ul class="guide-list" style="margin-top:6px">
          <li><strong>Lệch bội (2n ± 1, 2n ± 2):</strong> Phát sinh do 1 hoặc vài cặp NST không phân li trong giảm phân (giao tử n+1, n−1). Ví dụ ở người: <strong>Down</strong> (3 NST 21, 2n+1=47), <strong>Klinefelter</strong> (XXY), <strong>Turner</strong> (XO, 2n−1=45).</li>
          <li><strong>Tự đa bội (3n, 4n...):</strong> Tăng bội toàn bộ bộ NST đơn bội cùng loài (hóa chất <em>colchicine</em> ức chế thoi phân bào). Thể đa bội lẻ (3n) thường bất thụ tạo giống không hạt (dưa hấu 3n).</li>
          <li><strong>Dị đa bội (Song nhị bội 2n_A + 2n_B):</strong> Lai xa giữa 2 loài khác nhau rồi đa bội hóa (VD: cải bắp × cải củ → Raphanobrassica hữu thụ).</li>
        </ul>
      </div>
    `;

    box.querySelectorAll('[data-chrom-mut]').forEach(btn => {
      btn.onclick = () => { state.chromMutId = btn.dataset.chromMut; renderChromTab(); };
    });
    $('inh-tetra-p1').onchange = e => { state.tetraP1 = e.target.value; renderChromTab(); };
    $('inh-tetra-p2').onchange = e => { state.tetraP2 = e.target.value; renderChromTab(); };
    $('btn-tetra-35').onclick = () => { state.tetraP1 = 'AAaa'; state.tetraP2 = 'AAaa'; renderChromTab(); };
    $('btn-tetra-11').onclick = () => { state.tetraP1 = 'AAaa'; state.tetraP2 = 'Aaaa'; renderChromTab(); };
  }

  /* ================= SUBTAB 4: QUIZ & FORMULAS ================= */
  function renderQuizTab() {
    const box = $('inh-quiz-panel');
    if (!box) return;

    const BANK = window.APP_TEACHER_BANK;
    const PRAC = window.APP_PRACTICE;
    if (window.APP_QSTATS) window.APP_QSTATS.registerCatalogQuestions('inheritance', DATA.QUIZZES);
    const isTeacher = shellCtx && shellCtx.getRole && shellCtx.getRole() === 'teacher';
    const merged = BANK ? BANK.getMergedTopicQuestions('inheritance', DATA.QUIZZES, state.quizSource) : DATA.QUIZZES;
    const list = merged.filter(q => state.quizScope === 'all' || q.scope === state.quizScope || (q.isCustomTeacher && state.quizSource !== 'all' && state.quizSource !== 'builtin'));
    const scopeKey = `${state.quizSource}_${state.quizScope}`;
    const sessInfo = PRAC
      ? PRAC.buildSessionList('inheritance', scopeKey, list)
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
      ${BANK ? BANK.renderTopicControlBarHtml({ topicId: 'inheritance', activeSource: state.quizSource, builtinCount: DATA.QUIZZES.length, isTeacher }) : ''}
      <div class="section-box">
        <div class="section-title-row" style="margin-bottom:8px">
          <div>
            <strong>📝 Luyện tập Chương 2: NST & Quy luật di truyền</strong>
            <div class="helper-text" style="margin:2px 0 0">Gồm Trắc nghiệm 4 lựa chọn, Đúng/Sai 4 ý và Trả lời ngắn tính tỉ lệ kiểu hình.</div>
          </div>
          <span class="pill sync-pill">Đúng lượt này: ${solved}/${displayList.length}</span>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <select id="inh-quiz-scope" class="compact-select">
            <option value="all" ${state.quizScope === 'all' ? 'selected' : ''}>Tất cả Chương 2 (${list.length} câu)</option>
            <option value="mendel" ${state.quizScope === 'mendel' ? 'selected' : ''}>Quy luật Mendel & Phân li độc lập</option>
            <option value="linkage" ${state.quizScope === 'linkage' ? 'selected' : ''}>Hoán vị gene, Tương tác & Liên kết X</option>
            <option value="chrom" ${state.quizScope === 'chrom' ? 'selected' : ''}>Đột biến Cấu trúc & Số lượng NST</option>
          </select>
          <button type="button" id="btn-inh-quiz-reset" class="small-btn">↺ Xóa đáp án đang hiện</button>
          <button type="button" id="btn-inh-challenge" class="small-btn accent-outline">⏱️ Thử thách Chương 2 →</button>
        </div>
      </div>

      ${PRAC ? PRAC.renderSessionBarHtml({ topicId: 'inheritance', scopeKey, fullList: list, sessionInfo: sessInfo, answerStateMap: state.quizAnswers }) : ''}

      <div class="hk1-question-list">
        ${displayList.map((q, idx) => renderQuizCard(q, idx, showKey)).join('')}
      </div>

      ${PRAC ? PRAC.renderSessionFooterHtml({ topicId: 'inheritance', sessionInfo: sessInfo }) : ''}
    `;

    $('inh-quiz-scope').onchange = e => { state.quizScope = e.target.value; renderQuizTab(); };
    $('btn-inh-quiz-reset').onclick = () => {
      displayList.forEach(q => { delete state.quizAnswers[q.id]; });
      renderQuizTab();
    };
    $('btn-inh-challenge').onclick = () => {
      if (shellCtx) shellCtx.openChallengeForTopic('inheritance', 'all');
    };
    if (PRAC) {
      PRAC.bindSessionBar({
        topicId: 'inheritance',
        scopeKey,
        fullList: list,
        onRerender: renderQuizTab,
        onClearAnswers: () => { list.forEach(q => { delete state.quizAnswers[q.id]; }); }
      });
    }
    if (BANK) {
      BANK.bindTopicControlBar({
        topicId: 'inheritance',
        topicTitle: 'NST & Quy luật di truyền (Chương 2)',
        builtinQuestions: DATA.QUIZZES,
        getDisplayedQuestions: () => list,
        onSourceChange: src => { state.quizSource = src; renderQuizTab(); },
        onUpdated: () => renderQuizTab()
      });
    }

    const byId = new Map(displayList.map(q => [q.id, q]));

    box.querySelectorAll('[data-inh-mcq]').forEach(btn => {
      btn.onclick = () => {
        const q = byId.get(btn.dataset.inhMcq);
        if (!q) return;
        const chosen = Number(btn.dataset.opt);
        const isCorrect = chosen === q.answer;
        state.quizAnswers[q.id] = { chosen, isCorrect };
        if (PRAC) PRAC.markAttempt('inheritance', scopeKey, q.id, isCorrect);
        if (shellCtx) {
          shellCtx.recordOutcome({
            topicId: 'inheritance', area: 'quiz', itemId: q.id, itemLabel: 'Câu hỏi Quy luật DT',
            detailKey: `inh:q:${q.id}`, xpAmount: 10, reason: 'Trả lời đúng câu Quy luật di truyền',
            isCorrect, completedTag: isCorrect ? `inh:${q.id}` : null, targetEl: btn
          });
        }
        renderQuizTab();
      };
    });

    box.querySelectorAll('[data-inh-tf]').forEach(btn => {
      btn.onclick = () => {
        const q = byId.get(btn.dataset.inhTf);
        if (!q) return;
        const si = Number(btn.dataset.si);
        const val = btn.dataset.val === 'true';
        const st = q.statements[si];
        if (!st) return;
        const isCorrect = val === Boolean(st.answer);
        state.quizAnswers[q.id] = { ...(state.quizAnswers[q.id] || {}), [`s_${si}`]: { chosen: val, isCorrect } };
        const allDone = q.statements.every((_, k) => state.quizAnswers[q.id][`s_${k}`] && state.quizAnswers[q.id][`s_${k}`].isCorrect);
        const allTouched = q.statements.every((_, k) => Boolean(state.quizAnswers[q.id][`s_${k}`]));
        if (PRAC && (allTouched || isCorrect)) PRAC.markAttempt('inheritance', scopeKey, q.id, allDone);
        if (shellCtx) {
          shellCtx.recordOutcome({
            topicId: 'inheritance', area: 'quiz', itemId: q.id, itemLabel: 'Đúng/Sai Quy luật DT',
            detailKey: `inh:tf:${q.id}:${si}`, xpAmount: 6, reason: 'Trả lời đúng ý Đúng/Sai Chương 2',
            isCorrect, completedTag: allDone ? `inh:${q.id}` : null, targetEl: btn
          });
        }
        renderQuizTab();
      };
    });

    const submitShort = qid => {
      const q = byId.get(qid);
      const inp = box.querySelector(`[data-inh-short-inp="${qid}"]`);
      if (!q || !inp) return;
      const chk = checkNumericMatch(inp.value, q.answer, q.tolerance);
      state.quizAnswers[qid] = { rawInput: inp.value, checked: true, valid: chk.valid, isCorrect: chk.isCorrect };
      if (chk.valid && PRAC) PRAC.markAttempt('inheritance', scopeKey, q.id, chk.isCorrect);
      if (chk.valid && shellCtx) {
        shellCtx.recordOutcome({
          topicId: 'inheritance', area: 'practice', itemId: q.id, itemLabel: 'Bài tập Quy luật DT',
          detailKey: `inh:short:${q.id}`, xpAmount: 12, reason: 'Giải đúng bài toán Quy luật di truyền',
          isCorrect: chk.isCorrect, completedTag: chk.isCorrect ? `inh:${q.id}` : null, targetEl: inp
        });
      }
      renderQuizTab();
    };

    box.querySelectorAll('[data-inh-short-chk]').forEach(btn => { btn.onclick = () => submitShort(btn.dataset.inhShortChk); });
    box.querySelectorAll('[data-inh-short-inp]').forEach(inp => {
      inp.addEventListener('keydown', e => {
        if (e.key === 'Enter') { e.preventDefault(); submitShort(inp.dataset.inhShortInp); }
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
              return `<button type="button" class="${cls}" data-inh-mcq="${escapeHtml(q.id)}" data-opt="${oi}"><strong>${String.fromCharCode(65 + oi)}.</strong> ${escapeHtml(o)}</button>`;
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
                  <button type="button" class="tf-btn ${sa && sa.chosen === true ? (sa.isCorrect ? 'correct' : 'wrong') : (showKey && stmt.answer === true ? 'correct' : '')}" data-inh-tf="${escapeHtml(q.id)}" data-si="${si}" data-val="true">Đúng</button>
                  <button type="button" class="tf-btn ${sa && sa.chosen === false ? (sa.isCorrect ? 'correct' : 'wrong') : (showKey && stmt.answer === false ? 'correct' : '')}" data-inh-tf="${escapeHtml(q.id)}" data-si="${si}" data-val="false">Sai</button>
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
          <input type="text" class="practice-input" data-inh-short-inp="${escapeHtml(q.id)}" value="${escapeHtml((st && st.rawInput) || '')}" placeholder="Nhập đáp án số..." />
          <button type="button" class="small-btn primary-outline" data-inh-short-chk="${escapeHtml(q.id)}">Kiểm tra</button>
        </div>
        ${st && st.checked ? (
          !st.valid
            ? '<div class="feedback-box error">⚠️ Vui lòng nhập một con số hợp lệ.</div>'
            : `<div class="feedback-box ${st.isCorrect ? 'success' : 'error'}">${st.isCorrect ? '✅ Chính xác!' : `❌ Chưa đúng (Đáp án: <strong>${q.answer}</strong>).`} ${escapeHtml(q.explanation || '')}</div>`
        ) : (showKey ? `<div class="feedback-box info">👩‍🏫 Đáp án: <strong>${q.answer}</strong> — ${escapeHtml(q.explanation || '')}</div>` : '')}
      </article>
    `;
  }

  /* ================= CHALLENGE GENERATOR (SEEDED) ================= */
  function generateSeededQuestion(rng, kind) {
    const pick = arr => arr[Math.floor(rng() * arr.length)];
    if (kind === 'linkage_calc') {
      const f = pick([10, 20, 30, 40]);
      const isCis = rng() < 0.6;
      const gName = isCis ? 'AB/ab' : 'Ab/aB';
      const gamAb = isCis ? (100 - f) / 2 : f / 2;
      const aabbPct = Math.round(((gamAb / 100) * (gamAb / 100)) * 10000) / 100;
      const abDomPct = Math.round((50 + aabbPct) * 100) / 100;
      return {
        topicId: 'inheritance',
        qKind: 'inh_link_calc',
        kindLabel: 'Tính toán Hoán vị gene',
        timeLimit: 60,
        caseName: `Hoán vị f = ${f}%`,
        prompt: `Cho phép lai P: <strong>${gName} × ${gName}</strong> (hoán vị gene xảy ra ở cả 2 giới với tần số <strong>f = ${f}%</strong>). Theo lí thuyết, tỉ lệ kiểu hình trội cả 2 tính trạng (<strong>A–B–</strong>) ở F₁ là bao nhiêu phần trăm? (Nhập số, VD: 66 hoặc 52,25)`,
        inputType: 'short_answer',
        placeholder: 'Nhập phần trăm (không cần %)...',
        targetNumber: abDomPct,
        tolerance: 0.05,
        correctValue: String(abDomPct),
        correctLabel: `${String(abDomPct).replace('.', ',')}%`,
        explain: `Giao tử ab = ${isCis ? `(1 − ${f/100})/2 = ${gamAb}%` : `f/2 = ${gamAb}%`} ⇒ aabb = ${aabbPct}%. Công thức nhanh: A–B– = 50% + aabb = ${abDomPct}%.`
      };
    }

    if (kind === 'tetra_calc') {
      const pairs = [
        { p1: 'AAaa', p2: 'AAaa', ans: 35, den: 36, ex: '1/6 aa × 1/6 aa = 1/36 aaaa ⇒ Trội A– = 35/36 ≈ 97,22%.' },
        { p1: 'AAaa', p2: 'Aaaa', ans: 11, den: 12, ex: '1/6 aa × 1/2 aa = 1/12 aaaa ⇒ Trội A– = 11/12 ≈ 91,67%.' },
        { p1: 'AAaa', p2: 'aaaa', ans: 5, den: 6, ex: '1/6 aa × 1 aa = 1/6 aaaa ⇒ Trội A– = 5/6 ≈ 83,33%.' }
      ];
      const p = pick(pairs);
      const pct = Math.round((p.ans / p.den) * 10000) / 100;
      return {
        topicId: 'inheritance',
        qKind: 'inh_tetra_calc',
        kindLabel: 'Phép lai Tứ bội (4n)',
        timeLimit: 55,
        caseName: `${p.p1} × ${p.p2}`,
        prompt: `Cho phép lai cơ thể tứ bội: <strong>${p.p1} × ${p.p2}</strong> (giảm phân bình thường tạo giao tử 2n). Tỉ lệ kiểu hình lặn (<code>aaaa</code>) ở đời con F₁ là phân số tối giản nào?`,
        inputType: 'choices',
        options: [
          { value: 'ok', label: `1/${p.den}` },
          { value: 'w1', label: `1/${p.den === 36 ? 12 : 36}` },
          { value: 'w2', label: `1/${p.den === 6 ? 4 : 6}` },
          { value: 'w3', label: `${p.ans}/${p.den}` }
        ].sort(() => rng() - 0.5),
        correctValue: 'ok',
        correctLabel: `1/${p.den} (Kiểu hình trội ${pct}%)`,
        explain: p.ex
      };
    }

    // Mendel 3 pairs genotype count
    const nHet1 = pick([1, 2, 3]);
    const nHet2 = pick([1, 2]);
    const totalGeno = Math.pow(3, Math.min(nHet1, nHet2)) * Math.pow(2, Math.abs(nHet1 - nHet2));
    return {
      topicId: 'inheritance',
      qKind: 'inh_mendel_gam',
      kindLabel: 'Phân li độc lập',
      timeLimit: 45,
      caseName: 'Số loại giao tử',
      prompt: `Một cơ thể có ${nHet1} cặp gene dị hợp và ${3 - nHet1} cặp gene đồng hợp (các gene nằm trên các NST khác nhau). Khi giảm phân bình thường tạo ra tối đa bao nhiêu loại giao tử?`,
      inputType: 'short_answer',
      placeholder: 'Nhập số loại giao tử...',
      targetNumber: Math.pow(2, nHet1),
      tolerance: 0.01,
      correctValue: String(Math.pow(2, nHet1)),
      correctLabel: `${Math.pow(2, nHet1)} loại (tổ hợp lai ${totalGeno} KG khi lai với ${nHet2} cặp dị hợp)`,
      explain: `Với n = ${nHet1} cặp gene dị hợp phân li độc lập, số loại giao tử = 2^${nHet1} = ${Math.pow(2, nHet1)}.`
    };
  }

  /* ================= WORKSHEET EXPORT ================= */
  function renderWorksheetExercise(ex, { exerciseNumber, totalExercises, isTeacherKey, incQuiz }) {
    const title = ex.fullName || ex.label;
    let html = `
      <div class="ws-exercise-block">
        ${totalExercises > 1 ? `<div style="font-size:1.02rem;font-weight:800;color:#0369a1;margin-bottom:6px">PHẦN ${exerciseNumber}: ${escapeHtml(title)}</div>` : ''}
    `;

    if (ex.id === 'inh_linkage_20') {
      const res = DATA.solveLinkageCross('AB_ab', 'AB_ab', 20, true);
      html += `
        <p style="margin:0 0 6px">Cho phép lai ở thực vật: <strong>P: AB/ab × AB/ab</strong> (hoán vị gene xảy ra ở cả 2 giới với tần số f = 20%, trội hoàn toàn).</p>
        <ol style="margin:0 0 8px;padding-left:20px;font-size:13px">
          <li>Viết tỉ lệ các loại giao tử do mỗi cơ thể P tạo ra.</li>
          <li>Tính tỉ lệ 4 loại kiểu hình (<code>A–B–</code>, <code>A–bb</code>, <code>aaB–</code>, <code>aabb</code>) ở đời F₁.</li>
        </ol>
        ${isTeacherKey ? `
          <div class="ws-ans-box">
            <div><strong>1. Giao tử:</strong> AB = ab = 40%; Ab = aB = 10%.</div>
            <div><strong>2. Kiểu hình F₁:</strong> ${res.phenos.map(p => `${p.key}: ${formatPct(p.prob)}`).join(' • ')}.</div>
          </div>
        ` : ''}
      `;
    } else if (ex.id === 'inh_tetra_4n') {
      const t1 = DATA.solveTetraploidCross('AAaa', 'AAaa');
      const t2 = DATA.solveTetraploidCross('AAaa', 'Aaaa');
      html += `
        <p style="margin:0 0 6px">Xác định tỉ lệ giao tử (2n) và tỉ lệ kiểu hình đời con F₁ cho 2 phép lai tứ bội sau:</p>
        <table class="ws-geno-table">
          <thead><tr><th>Phép lai</th><th>Giao tử P</th><th>Tỉ lệ kiểu hình F₁</th></tr></thead>
          <tbody>
            <tr><td>a) AAaa × AAaa</td><td>${isTeacherKey ? '1/6 AA : 4/6 Aa : 1/6 aa' : '..................'}</td><td>${isTeacherKey ? `<strong>${t1.ratioText}</strong>` : '..................'}</td></tr>
            <tr><td>b) AAaa × Aaaa</td><td>${isTeacherKey ? '(1/6 AA:4/6 Aa:1/6 aa) × (1/2 Aa:1/2 aa)' : '..................'}</td><td>${isTeacherKey ? `<strong>${t2.ratioText}</strong>` : '..................'}</td></tr>
          </tbody>
        </table>
      `;
    } else if (incQuiz !== false) {
      const wQs = DATA.QUIZZES.slice(0, 6);
      if (window.APP_EXPORT && window.APP_EXPORT.collectExportedQuestions) {
        window.APP_EXPORT.collectExportedQuestions('inheritance', wQs);
      }
      if (window.APP_TEACHER_BANK && window.APP_TEACHER_BANK.buildQuestionsWorksheetHtml) {
        html += window.APP_TEACHER_BANK.buildQuestionsWorksheetHtml(wQs, { isTeacherKey });
      }
    }

    html += `</div>`;
    return html;
  }

  function renderFormulasTab() {
    const box = $('inh-formulas-panel');
    if (!box) return;
    box.innerHTML = window.APP_PRACTICE
      ? window.APP_PRACTICE.renderKnowledgeCardsHtml(DATA.KNOWLEDGE_CARDS, '📚 Kiến thức trọng tâm & Công thức Giải nhanh — Chương 2: NST & Quy luật di truyền')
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
    mountContainer.querySelectorAll('.inh-tab-panel').forEach(p => {
      p.classList.toggle('active', p.id === `inh-${tabName}-panel`);
    });
    if (tabName === 'mendel') renderMendelTab();
    else if (tabName === 'linkage') renderLinkageTab();
    else if (tabName === 'chrom') renderChromTab();
    else if (tabName === 'quiz') renderQuizTab();
    else if (tabName === 'formulas') renderFormulasTab();
  }

  function buildTemplateHtml() {
    return `
      <div class="inh-workspace">
        <div class="card">
          <div class="inh-hero-head">
            <div class="title-row">
              <h2 style="margin:0;font-size:1.25rem">🧫 Chuyên đề 2: Nhiễm sắc thể & Quy luật di truyền — Sinh học 12 (KNTT)</h2>
              <span class="badge green">Chương 2</span>
              <span class="badge purple">Punnett & Hoán vị gene f%</span>
            </div>
            <p class="helper-text" style="margin:4px 0 0">Mô phỏng phép lai 1–2–3 cặp Mendel, kéo thanh trượt tần số hoán vị f, tương tác gene, liên kết X, đột biến NST & máy tính tứ bội 4n.</p>
          </div>

          <div class="subtabs" role="tablist">
            <button class="subtab active" data-tab="formulas" role="tab">1. Kiến thức &amp; Công thức</button>
            <button class="subtab" data-tab="mendel" role="tab">2. Lai Mendel &amp; Punnett</button>
            <button class="subtab" data-tab="linkage" role="tab">3. Hoán vị, Tương tác &amp; X</button>
            <button class="subtab" data-tab="chrom" role="tab">4. Đột biến NST &amp; Tứ bội</button>
            <button class="subtab" data-tab="quiz" role="tab">5. Luyện tập Chương 2</button>
          </div>

          <div id="inh-formulas-panel" class="inh-tab-panel active"></div>
          <div id="inh-mendel-panel" class="inh-tab-panel"></div>
          <div id="inh-linkage-panel" class="inh-tab-panel"></div>
          <div id="inh-chrom-panel" class="inh-tab-panel"></div>
          <div id="inh-quiz-panel" class="inh-tab-panel"></div>
        </div>
      </div>
    `;
  }

  TOPICS.register({
    id: 'inheritance',
    status: 'ready',

    mount(containerEl, ctx) {
      mountContainer = containerEl;
      shellCtx = ctx;
      containerEl.innerHTML = buildTemplateHtml();
      containerEl.querySelectorAll('.subtab').forEach(btn => {
        btn.addEventListener('click', () => switchSubtab(btn.dataset.tab));
      });
      if (ctx && ctx.trackView) ctx.trackView('inheritance', 'home', 0, 'NST & Quy luật di truyền');
      if (window.APP_TEACHER_BANK) {
        window.APP_TEACHER_BANK.refreshCloudForTopic('inheritance').then(() => {
          if (mountContainer && state.activeSubtab === 'quiz') renderQuizTab();
        });
        window.APP_TEACHER_BANK.resolvePendingSetForTopic('inheritance', ctx).then(found => {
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
      const done = STUDENT ? STUDENT.getCompletedByTopic('inheritance').length : 0;
      const total = DATA.QUIZZES.length;
      return {
        label: 'Câu quy luật DT đã giải',
        done,
        total,
        pct: total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0
      };
    },

    getChallengeScopes() {
      return [
        { id: 'all', label: '🎲 Tổng hợp NST & Quy luật di truyền' },
        { id: 'mendel', label: '🌱 Mendel & Phân li độc lập' },
        { id: 'linkage', label: '🧬 Hoán vị gene f%, Tương tác & Liên kết X' },
        { id: 'chrom', label: '✂️ Đột biến Cấu trúc & Số lượng NST (4n)' }
      ];
    },

    generateChallengeQuestions(rng, { count = 6, scopeId = 'all' }) {
      const qs = [];
      let bankPool = DATA.QUIZZES.filter(q => q.type !== 'tf');
      if (scopeId === 'mendel') bankPool = bankPool.filter(q => q.scope === 'mendel');
      else if (scopeId === 'linkage') bankPool = bankPool.filter(q => q.scope === 'linkage');
      else if (scopeId === 'chrom') bankPool = bankPool.filter(q => q.scope === 'chrom');

      const shuffledBank = window.APP_CHALLENGE ? window.APP_CHALLENGE.shuffle(bankPool, rng) : bankPool;
      let bankIdx = 0;

      for (let i = 0; i < count; i++) {
        if (i % 2 === 0) {
          const kind = scopeId === 'linkage' ? 'linkage_calc' : (scopeId === 'chrom' ? 'tetra_calc' : (scopeId === 'mendel' ? 'mendel_gam' : ['linkage_calc', 'tetra_calc', 'mendel_gam'][i % 3]));
          qs.push(generateSeededQuestion(rng, kind));
        } else {
          const q = shuffledBank[bankIdx % shuffledBank.length];
          bankIdx++;
          if (q.type === 'short') {
            qs.push({
              topicId: 'inheritance',
              qKind: 'inh_short',
              kindLabel: 'Bài toán Quy luật di truyền',
              timeLimit: 60,
              caseName: 'Chương 2 KNTT',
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
              topicId: 'inheritance',
              qKind: 'inh_mcq',
              kindLabel: 'NST & Quy luật di truyền',
              timeLimit: 45,
              caseName: 'Chương 2 KNTT',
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
        { id: 'inh_linkage_20', label: '🧬 Bài toán Hoán vị gene f = 20%', fullName: 'Hoán vị gene AB/ab × AB/ab (f = 20%)', variantCount: 1 },
        { id: 'inh_tetra_4n', label: '🧮 Bài tập Phép lai Tứ bội (4n)', fullName: 'Phép lai Cơ thể Tứ bội (AAaa × AAaa & AAaa × Aaaa)', variantCount: 1 },
        { id: 'inh_quiz_ch2', label: '📝 Bộ câu hỏi NST & Quy luật di truyền', fullName: 'Trắc nghiệm Chương 2 — Sinh học 12 KNTT', variantCount: 1 }
      ];
    },

    getCurrentExportKey() {
      return 'inheritance:inh_linkage_20';
    },

    renderWorksheetExercise,

    getGuideHtml() {
      return `
        <ul class="guide-list">
          <li><strong>Tab 1 (Lai Mendel):</strong> Chọn 1–3 cặp tính trạng và kiểu gene Bố/Mẹ để tạo ngay lưới Punnett phân số tối giản và phân bố kiểu hình/kiểu gene.</li>
          <li><strong>Tab 2 (Hoán vị, Tương tác & X):</strong> Kéo thanh trượt <code>f</code> từ 0% đến 50% để xem sơ đồ trao đổi chéo, lưới Punnett và sự thay đổi % các kiểu hình F₁; hoặc chuyển sang mô hình Tương tác 9:7 / 9:6:1 / Cộng gộp / Liên kết X.</li>
          <li><strong>Tab 3 (Đột biến NST & Tứ bội):</strong> Quan sát trực quan 4 dạng đột biến cấu trúc NST quanh tâm động và giải nhanh phép lai tứ bội <code>4n</code>.</li>
        </ul>
      `;
    }
  });
})();
