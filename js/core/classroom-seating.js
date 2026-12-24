/* =====================================================================
 * APP_CLASSROOM_SEATING — Sơ đồ chỗ ngồi lớp học (chuẩn THPT Việt Nam)
 *   - Dùng chung Danh sách lớp & Điểm danh vắng từ APP_CLASSROOM_TOOLS
 *   - Lưu trực tiếp trong data.seatingByClass[classId] (localStorage + Cloud + JSON)
 *   - Tùy chỉnh: Số dãy (2–4), Bàn/dãy (4–8), Ghế/bàn (2|4), góc nhìn Bảng/Cuối lớp
 *   - Hỗ trợ kéo-thả & chạm chọn đổi chỗ (mobile), Khóa ghế 🔒, Xen kẽ Nam–Nữ
 *   - Xuất ảnh PNG nét cao (Canvas offline) & In PDF A4 ngang
 * ===================================================================== */
(function () {
  let panelTab = 'arrange'; // 'arrange' | 'layout' | 'info'
  let selectedSource = null; // { type: 'seat', key } | { type: 'student', id }
  let dragSource = null;

  function api() {
    return window.APP_CLASSROOM_TOOLS && window.APP_CLASSROOM_TOOLS.getSeatingApi
      ? window.APP_CLASSROOM_TOOLS.getSeatingApi()
      : null;
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function defaultChart() {
    return {
      aisles: 3,       // Số dãy bàn (2..4)
      rows: 6,         // Số bàn mỗi dãy (4..8)
      seatsPerDesk: 2, // 2 hoặc 4 ghế/bàn
      viewFrom: 'front', // 'front' (Từ bảng xuống) | 'back' (Từ cuối lớp lên)
      skipAbsent: false,
      school: '',
      year: '2026 - 2027',
      teacher: '',
      seats: {},       // seatKey -> studentId
      locked: {}       // seatKey -> true
    };
  }

  function ensureChart(a) {
    const cls = a.getActiveClass();
    if (!cls) return { cls: null, chart: defaultChart() };
    const map = a.getSeatingMap();
    if (!map[cls.id] || typeof map[cls.id] !== 'object') {
      map[cls.id] = defaultChart();
    }
    const c = map[cls.id];
    const def = defaultChart();
    c.aisles = Math.max(2, Math.min(4, Number(c.aisles) || def.aisles));
    c.rows = Math.max(4, Math.min(8, Number(c.rows) || def.rows));
    c.seatsPerDesk = Number(c.seatsPerDesk) === 4 ? 4 : 2;
    c.viewFrom = c.viewFrom === 'back' ? 'back' : 'front';
    if (!c.seats || typeof c.seats !== 'object') c.seats = {};
    if (!c.locked || typeof c.locked !== 'object') c.locked = {};
    // Dọn studentId không còn trong danh sách lớp
    const validIds = new Set((cls.students || []).map(s => s.id));
    Object.keys(c.seats).forEach(k => {
      if (!validIds.has(c.seats[k])) {
        delete c.seats[k];
        delete c.locked[k];
      }
    });
    return { cls, chart: c };
  }

  function seatKey(aIdx, rIdx, sIdx) {
    return `${aIdx}_${rIdx}_${sIdx}`;
  }

  function allSeatKeys(chart) {
    const keys = [];
    for (let r = 0; r < chart.rows; r++) {
      for (let a = 0; a < chart.aisles; a++) {
        for (let s = 0; s < chart.seatsPerDesk; s++) {
          keys.push(seatKey(a, r, s));
        }
      }
    }
    return keys;
  }

  function shuffle(arr) {
    const out = [...arr];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function shortDisplayName(fullName) {
    const parts = String(fullName || '').trim().split(/\s+/);
    if (parts.length <= 2) return parts.join(' ');
    return parts.slice(-2).join(' ');
  }

  function assignSeats(a, cls, chart, mode) {
    const students = (cls && cls.students) || [];
    const lockedIds = new Set();
    Object.keys(chart.locked).forEach(k => {
      if (chart.locked[k] && chart.seats[k]) lockedIds.add(chart.seats[k]);
    });

    const pool = students.filter(s => !lockedIds.has(s.id) && (!chart.skipAbsent || !s.absent));
    let ordered;
    if (mode === 'random') {
      ordered = shuffle(pool);
    } else if (mode === 'order') {
      ordered = [...pool];
    } else {
      // alternate: xen kẽ Nam – Nữ
      const boys = shuffle(pool.filter(s => s.gender === 'Nam'));
      const girls = shuffle(pool.filter(s => s.gender === 'Nữ'));
      const others = shuffle(pool.filter(s => s.gender !== 'Nam' && s.gender !== 'Nữ'));
      ordered = [];
      const maxLen = Math.max(boys.length, girls.length);
      for (let i = 0; i < maxLen; i++) {
        if (girls[i]) ordered.push(girls[i]);
        if (boys[i]) ordered.push(boys[i]);
      }
      ordered.push(...others);
    }

    const keys = allSeatKeys(chart);
    keys.forEach(k => {
      if (!chart.locked[k]) delete chart.seats[k];
    });
    let idx = 0;
    for (const k of keys) {
      if (chart.locked[k]) continue;
      if (idx >= ordered.length) break;
      chart.seats[k] = ordered[idx++].id;
    }
    selectedSource = null;
    a.save();
  }

  function applyMove(a, chart, from, toKey) {
    if (!from || !toKey) return;
    if (from.type === 'seat') {
      if (from.key === toKey) return;
      const fromStu = chart.seats[from.key];
      const toStu = chart.seats[toKey];
      if (!fromStu) return;
      if (toStu) chart.seats[from.key] = toStu;
      else delete chart.seats[from.key];
      chart.seats[toKey] = fromStu;
    } else if (from.type === 'student') {
      // Nếu HS đang ngồi ở ghế khác thì gỡ ra trước
      Object.keys(chart.seats).forEach(k => {
        if (chart.seats[k] === from.id) delete chart.seats[k];
      });
      chart.seats[toKey] = from.id;
    }
    selectedSource = null;
    a.save();
  }

  /* ================= RENDER TAB ================= */
  function renderSeatingTab(body) {
    const a = api();
    if (!a) return;
    const { cls, chart } = ensureChart(a);
    if (!cls) {
      body.innerHTML = '<div class="cls-card">Chưa có lớp học nào. Hãy vào tab <b>Danh sách lớp</b> để thêm.</div>';
      return;
    }

    const students = cls.students || [];
    const stuById = new Map(students.map(s => [s.id, s]));
    const seatedIds = new Set(Object.values(chart.seats));
    const unseated = students.filter(s => !seatedIds.has(s.id));
    const totalSeats = chart.aisles * chart.rows * chart.seatsPerDesk;
    const absentCount = students.filter(s => s.absent).length;

    const aisleOrder = chart.viewFrom === 'back'
      ? Array.from({ length: chart.aisles }, (_, i) => chart.aisles - 1 - i)
      : Array.from({ length: chart.aisles }, (_, i) => i);
    const rowOrder = chart.viewFrom === 'back'
      ? Array.from({ length: chart.rows }, (_, i) => chart.rows - 1 - i)
      : Array.from({ length: chart.rows }, (_, i) => i);

    const frontBarHtml = `
      <div class="cs-front-bar">
        <div class="cs-marker">🚪 Cửa</div>
        <div class="cs-marker board">📋 BẢNG</div>
        <div class="cs-marker teacher">👨‍🏫 Bàn GV</div>
      </div>
    `;

    const gridHtml = `
      <div class="cs-aisle-grid" style="grid-template-columns:repeat(${chart.aisles}, minmax(170px, 1fr))">
        ${aisleOrder.map(aIdx => `
          <div class="cs-col-block">
            <div class="cs-col-title">Dãy ${aIdx + 1}</div>
            ${rowOrder.map(rIdx => `
              <div class="cs-desk" style="grid-template-columns:repeat(${chart.seatsPerDesk === 4 ? 2 : 2}, 1fr)" title="Bàn ${rIdx + 1} - Dãy ${aIdx + 1}">
                ${Array.from({ length: chart.seatsPerDesk }, (_, sIdx) => {
                  const k = seatKey(aIdx, rIdx, sIdx);
                  const sid = chart.seats[k];
                  const stu = sid ? stuById.get(sid) : null;
                  const isLocked = Boolean(chart.locked[k]);
                  const isSel = selectedSource && selectedSource.type === 'seat' && selectedSource.key === k;
                  const clsList = ['cs-seat'];
                  if (stu) clsList.push('filled');
                  if (stu && stu.gender === 'Nữ') clsList.push('female');
                  if (stu && stu.absent) clsList.push('absent');
                  if (isLocked) clsList.push('locked');
                  if (isSel) clsList.push('selected');
                  return `
                    <div class="${clsList.join(' ')}" data-cs-seat="${k}" ${stu ? 'draggable="true"' : ''}>
                      ${stu ? `
                        <div class="cs-seat-tools">
                          <button type="button" class="cs-seat-mini" data-cs-lock="${k}" title="${isLocked ? 'Mở khóa ghế' : 'Khóa ghế cố định'}">${isLocked ? '🔒' : '🔓'}</button>
                          <button type="button" class="cs-seat-mini" data-cs-clear="${k}" title="Gỡ khỏi ghế">✕</button>
                        </div>
                        <div class="cs-seat-name">${esc(shortDisplayName(stu.name))}</div>
                        ${stu.absent ? `<span style="font-size:0.62rem;color:#dc2626;font-weight:800">VẮNG</span>` : ''}
                      ` : `<span style="color:#94a3b8;font-size:0.7rem">Trống</span>`}
                    </div>
                  `;
                }).join('')}
              </div>
            `).join('')}
          </div>
        `).join('')}
      </div>
    `;

    let leftPanelHtml = '';
    if (panelTab === 'arrange') {
      leftPanelHtml = `
        <div class="cls-row" style="flex-direction:column;align-items:stretch;gap:6px;margin-bottom:10px">
          <button type="button" class="cls-btn amber" id="cs-auto-random">🎲 Xếp ngẫu nhiên (giữ ghế 🔒)</button>
          <button type="button" class="cls-btn primary" id="cs-auto-alt">⚖️ Xen kẽ Nam – Nữ</button>
          <button type="button" class="cls-btn" id="cs-auto-order">📋 Xếp theo thứ tự DS lớp</button>
          <button type="button" class="cls-btn danger" id="cs-clear-open">🧹 Dọn các ghế chưa khóa</button>
        </div>
        <label style="font-size:0.8rem;display:flex;align-items:center;gap:5px;margin-bottom:10px">
          <input type="checkbox" id="cs-skip-absent" ${chart.skipAbsent ? 'checked' : ''} /> Bỏ qua HS đang vắng khi xếp tự động
        </label>
        <div style="font-size:0.8rem;font-weight:700;color:#334155;border-top:1px solid #e2e8f0;padding-top:8px">
          Chưa xếp chỗ (${unseated.length})
          <div style="font-weight:400;color:#64748b;font-size:0.74rem">Kéo-thả vào ghế, hoặc chạm chọn tên → chạm ghế.</div>
        </div>
        <div class="cs-unseated-list">
          ${unseated.map(s => {
            const isSel = selectedSource && selectedSource.type === 'student' && selectedSource.id === s.id;
            return `<div class="cs-chip ${s.absent ? 'absent' : ''} ${isSel ? 'selected' : ''}" draggable="true" data-cs-stu="${esc(s.id)}">${esc(s.name)}</div>`;
          }).join('') || '<div style="font-size:0.8rem;color:#059669;padding:6px 0">✅ Đã xếp đủ học sinh!</div>'}
        </div>
      `;
    } else if (panelTab === 'layout') {
      leftPanelHtml = `
        <div class="cs-field">
          <label>Số dãy bàn</label>
          <select id="cs-aisles">
            ${[2, 3, 4].map(n => `<option value="${n}" ${chart.aisles === n ? 'selected' : ''}>${n} dãy</option>`).join('')}
          </select>
        </div>
        <div class="cs-field">
          <label>Số bàn mỗi dãy</label>
          <select id="cs-rows">
            ${[4, 5, 6, 7, 8].map(n => `<option value="${n}" ${chart.rows === n ? 'selected' : ''}>${n} bàn</option>`).join('')}
          </select>
        </div>
        <div class="cs-field">
          <label>Số học sinh mỗi bàn</label>
          <select id="cs-spd">
            <option value="2" ${chart.seatsPerDesk === 2 ? 'selected' : ''}>2 ghế / bàn</option>
            <option value="4" ${chart.seatsPerDesk === 4 ? 'selected' : ''}>4 ghế / bàn (bàn đôi)</option>
          </select>
        </div>
        <div class="cs-field">
          <label>Góc nhìn sơ đồ</label>
          <select id="cs-view">
            <option value="front" ${chart.viewFrom === 'front' ? 'selected' : ''}>Từ bảng nhìn xuống</option>
            <option value="back" ${chart.viewFrom === 'back' ? 'selected' : ''}>Từ cuối lớp nhìn lên</option>
          </select>
        </div>
        <div style="font-size:0.78rem;color:#475569;padding:8px;background:#f1f5f9;border-radius:8px">
          Tổng sức chứa: <b>${totalSeats}</b> ghế • Sĩ số lớp: <b>${students.length}</b> bạn${totalSeats < students.length ? '<br/><span style="color:#dc2626">⚠️ Số ghế đang ít hơn sĩ số lớp!</span>' : ''}
        </div>
      `;
    } else {
      leftPanelHtml = `
        <div class="cs-field"><label>Trường / Đơn vị (hiển thị khi in)</label><input type="text" id="cs-school" value="${esc(chart.school)}" placeholder="VD: THPT An Biên" /></div>
        <div class="cs-field"><label>Năm học</label><input type="text" id="cs-year" value="${esc(chart.year)}" placeholder="2026 - 2027" /></div>
        <div class="cs-field"><label>Giáo viên chủ nhiệm / bộ môn</label><input type="text" id="cs-teacher" value="${esc(chart.teacher)}" placeholder="Tên giáo viên" /></div>
        <button type="button" class="cls-btn emerald" id="cs-save-info" style="width:100%">💾 Lưu thông tin in</button>
      `;
    }

    body.innerHTML = `
      <div class="cs-layout">
        <div class="cls-card">
          <div class="cs-panel-tabs">
            <button type="button" class="cs-ptab ${panelTab === 'arrange' ? 'active' : ''}" data-cs-ptab="arrange">Xếp chỗ</button>
            <button type="button" class="cs-ptab ${panelTab === 'layout' ? 'active' : ''}" data-cs-ptab="layout">Bố cục</button>
            <button type="button" class="cs-ptab ${panelTab === 'info' ? 'active' : ''}" data-cs-ptab="info">In ấn</button>
          </div>
          ${leftPanelHtml}
          <hr style="border:none;border-top:1px solid #e2e8f0;margin:12px 0" />
          <div class="cls-row">
            <button type="button" class="cls-btn emerald" id="cs-export-png" style="flex:1">🖼️ Tải PNG</button>
            <button type="button" class="cls-btn primary" id="cs-print-pdf" style="flex:1">🖨️ In PDF A4</button>
          </div>
        </div>

        <div class="cs-room-wrap">
          <div class="cs-room-header">
            <div style="font-size:1.08rem;font-weight:900;color:#0f172a">SƠ ĐỒ CHỖ NGỒI — LỚP ${esc(cls.name)}</div>
            <div style="font-size:0.79rem;color:#475569">
              ${chart.school ? `${esc(chart.school)} • ` : ''}Năm học ${esc(chart.year || '2026 - 2027')}
              • Sĩ số: <b>${students.length}</b> (${absentCount > 0 ? `<span style="color:#dc2626">Vắng ${absentCount}</span>` : 'Đủ'})
              • Đã xếp: <b>${seatedIds.size}/${students.length}</b>
            </div>
          </div>
          ${chart.viewFrom === 'front' ? frontBarHtml + gridHtml : gridHtml + '<div style="margin-top:12px">' + frontBarHtml + '</div>'}
        </div>
      </div>
    `;

    // Wire panel tabs
    body.querySelectorAll('[data-cs-ptab]').forEach(b => {
      b.onclick = () => { panelTab = b.dataset.csPtab; renderSeatingTab(body); };
    });

    // Wire arrange buttons
    if (body.querySelector('#cs-auto-random')) {
      body.querySelector('#cs-auto-random').onclick = () => { assignSeats(a, cls, chart, 'random'); a.beep(660, 0.08); renderSeatingTab(body); };
      body.querySelector('#cs-auto-alt').onclick = () => { assignSeats(a, cls, chart, 'alternate'); a.beep(660, 0.08); renderSeatingTab(body); };
      body.querySelector('#cs-auto-order').onclick = () => { assignSeats(a, cls, chart, 'order'); a.beep(660, 0.08); renderSeatingTab(body); };
      body.querySelector('#cs-clear-open').onclick = () => {
        if (!confirm('Dọn tất cả các ghế chưa khóa?')) return;
        allSeatKeys(chart).forEach(k => { if (!chart.locked[k]) delete chart.seats[k]; });
        selectedSource = null;
        a.save();
        renderSeatingTab(body);
      };
      body.querySelector('#cs-skip-absent').onchange = e => { chart.skipAbsent = e.target.checked; a.save(); };
    }

    // Wire layout selects
    if (body.querySelector('#cs-aisles')) {
      body.querySelector('#cs-aisles').onchange = e => { chart.aisles = Number(e.target.value); a.save(); renderSeatingTab(body); };
      body.querySelector('#cs-rows').onchange = e => { chart.rows = Number(e.target.value); a.save(); renderSeatingTab(body); };
      body.querySelector('#cs-spd').onchange = e => { chart.seatsPerDesk = Number(e.target.value); a.save(); renderSeatingTab(body); };
      body.querySelector('#cs-view').onchange = e => { chart.viewFrom = e.target.value; a.save(); renderSeatingTab(body); };
    }

    // Wire print info
    if (body.querySelector('#cs-save-info')) {
      body.querySelector('#cs-save-info').onclick = () => {
        chart.school = (body.querySelector('#cs-school').value || '').trim();
        chart.year = (body.querySelector('#cs-year').value || '').trim();
        chart.teacher = (body.querySelector('#cs-teacher').value || '').trim();
        a.save();
        a.showToast('✅ Đã lưu thông tin in sơ đồ.');
        renderSeatingTab(body);
      };
    }

    // Wire Export PNG & Print PDF
    body.querySelector('#cs-export-png').onclick = () => exportPng(a, cls, chart);
    body.querySelector('#cs-print-pdf').onclick = () => printA4(cls, chart);

    // Wire unseated chips (drag + tap-select)
    body.querySelectorAll('[data-cs-stu]').forEach(el => {
      const id = el.dataset.csStu;
      el.addEventListener('dragstart', e => {
        dragSource = { type: 'student', id };
        try { e.dataTransfer.setData('text/plain', id); } catch (err) {}
      });
      el.addEventListener('click', () => {
        if (selectedSource && selectedSource.type === 'student' && selectedSource.id === id) selectedSource = null;
        else selectedSource = { type: 'student', id };
        renderSeatingTab(body);
      });
    });

    // Wire seat lock & remove
    body.querySelectorAll('[data-cs-lock]').forEach(b => {
      b.onclick = e => {
        e.stopPropagation();
        const k = b.dataset.csLock;
        if (chart.locked[k]) delete chart.locked[k];
        else chart.locked[k] = true;
        a.save();
        renderSeatingTab(body);
      };
    });
    body.querySelectorAll('[data-cs-clear]').forEach(b => {
      b.onclick = e => {
        e.stopPropagation();
        const k = b.dataset.csClear;
        delete chart.seats[k];
        delete chart.locked[k];
        a.save();
        renderSeatingTab(body);
      };
    });

    // Wire seats (drag + drop + tap-to-swap)
    body.querySelectorAll('[data-cs-seat]').forEach(el => {
      const k = el.dataset.csSeat;
      el.addEventListener('dragstart', e => {
        if (!chart.seats[k]) { e.preventDefault(); return; }
        dragSource = { type: 'seat', key: k };
        try { e.dataTransfer.setData('text/plain', k); } catch (err) {}
      });
      el.addEventListener('dragover', e => {
        e.preventDefault();
        el.classList.add('drag-over');
      });
      el.addEventListener('dragleave', () => el.classList.remove('drag-over'));
      el.addEventListener('drop', e => {
        e.preventDefault();
        el.classList.remove('drag-over');
        if (dragSource) {
          applyMove(a, chart, dragSource, k);
          dragSource = null;
          renderSeatingTab(body);
        }
      });
      el.addEventListener('click', () => {
        if (!selectedSource) {
          if (chart.seats[k]) {
            selectedSource = { type: 'seat', key: k };
            renderSeatingTab(body);
          }
          return;
        }
        if (selectedSource.type === 'seat' && selectedSource.key === k) {
          selectedSource = null;
          renderSeatingTab(body);
          return;
        }
        applyMove(a, chart, selectedSource, k);
        renderSeatingTab(body);
      });
    });
  }

  /* ================= EXPORT PNG (OFFLINE CANVAS) ================= */
  function exportPng(a, cls, chart) {
    const students = cls.students || [];
    const stuById = new Map(students.map(s => [s.id, s]));
    const W = 1800;
    const padX = 56;
    const topY = 128;
    const aisleGap = 36;
    const deskW = (W - padX * 2 - aisleGap * (chart.aisles - 1)) / chart.aisles;
    const seatGap = 8;
    const seatW = (deskW - seatGap) / 2;
    const deskRowsInner = chart.seatsPerDesk === 4 ? 2 : 1;
    const seatH = 56;
    const deskH = deskRowsInner * seatH + (deskRowsInner - 1) * seatGap + 14;
    const rowGap = 16;
    const frontH = 58;
    const gridH = 34 + chart.rows * deskH + (chart.rows - 1) * rowGap;
    const H = topY + frontH + 24 + gridH + 56;

    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 30px system-ui, Arial';
    ctx.textAlign = 'center';
    ctx.fillText(`SƠ ĐỒ CHỖ NGỒI — LỚP ${cls.name}`, W / 2, 54);
    ctx.fillStyle = '#475569';
    ctx.font = '18px system-ui, Arial';
    const sub = [chart.school, `Năm học ${chart.year || '2026 - 2027'}`, `Sĩ số: ${students.length}`, chart.teacher ? `GV: ${chart.teacher}` : ''].filter(Boolean).join('  •  ');
    ctx.fillText(sub, W / 2, 88);

    const drawFront = y => {
      ctx.fillStyle = '#f1f5f9'; ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2;
      ctx.fillRect(padX, y, 160, frontH); ctx.strokeRect(padX, y, 160, frontH);
      ctx.fillStyle = '#334155'; ctx.font = 'bold 20px system-ui, Arial';
      ctx.fillText('CỬA', padX + 80, y + 36);

      ctx.fillStyle = '#14532d';
      ctx.fillRect(padX + 200, y, W - padX * 2 - 460, frontH);
      ctx.fillStyle = '#ecfdf5';
      ctx.fillText('BẢNG', padX + 200 + (W - padX * 2 - 460) / 2, y + 36);

      ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = '#d97706';
      ctx.fillRect(W - padX - 220, y, 220, frontH); ctx.strokeRect(W - padX - 220, y, 220, frontH);
      ctx.fillStyle = '#78350f';
      ctx.fillText('BÀN GIÁO VIÊN', W - padX - 110, y + 36);
    };

    const aisleOrder = chart.viewFrom === 'back'
      ? Array.from({ length: chart.aisles }, (_, i) => chart.aisles - 1 - i)
      : Array.from({ length: chart.aisles }, (_, i) => i);
    const rowOrder = chart.viewFrom === 'back'
      ? Array.from({ length: chart.rows }, (_, i) => chart.rows - 1 - i)
      : Array.from({ length: chart.rows }, (_, i) => i);

    const frontY = chart.viewFrom === 'front' ? topY : topY + gridH + 22;
    const gridStartY = chart.viewFrom === 'front' ? topY + frontH + 22 : topY;
    drawFront(frontY);

    aisleOrder.forEach((aIdx, ai) => {
      const x0 = padX + ai * (deskW + aisleGap);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(x0, gridStartY, deskW, 28);
      ctx.fillStyle = '#0369a1';
      ctx.font = 'bold 16px system-ui, Arial';
      ctx.fillText(`Dãy ${aIdx + 1}`, x0 + deskW / 2, gridStartY + 20);

      rowOrder.forEach((rIdx, ri) => {
        const y0 = gridStartY + 34 + ri * (deskH + rowGap);
        ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2;
        ctx.fillRect(x0, y0, deskW, deskH); ctx.strokeRect(x0, y0, deskW, deskH);

        for (let sIdx = 0; sIdx < chart.seatsPerDesk; sIdx++) {
          const col = sIdx % 2;
          const row = Math.floor(sIdx / 2);
          const sx = x0 + 4 + col * (seatW + seatGap - 4);
          const sy = y0 + 7 + row * (seatH + seatGap);
          const k = seatKey(aIdx, rIdx, sIdx);
          const stu = chart.seats[k] ? stuById.get(chart.seats[k]) : null;
          ctx.fillStyle = !stu ? '#ffffff' : chart.locked[k] ? '#fffbeb' : stu.gender === 'Nữ' ? '#fdf2f8' : '#eff6ff';
          ctx.strokeStyle = !stu ? '#cbd5e1' : chart.locked[k] ? '#d97706' : stu.gender === 'Nữ' ? '#f472b6' : '#60a5fa';
          ctx.lineWidth = chart.locked[k] ? 2.5 : 1.5;
          ctx.fillRect(sx, sy, seatW - 4, seatH);
          ctx.strokeRect(sx, sy, seatW - 4, seatH);
          ctx.fillStyle = stu ? '#0f172a' : '#94a3b8';
          ctx.font = stu ? 'bold 16px system-ui, Arial' : '14px system-ui, Arial';
          ctx.fillText(stu ? shortDisplayName(stu.name) : 'Trống', sx + (seatW - 4) / 2, sy + 34);
        }
      });
    });

    canvas.toBlob(blob => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `so-do-lop-${String(cls.name).replace(/[^a-zA-Z0-9_-]/g, '_')}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      a.showToast('🖼️ Đã tải ảnh PNG sơ đồ chỗ ngồi!');
    }, 'image/png');
  }

  /* ================= PRINT A4 LANDSCAPE ================= */
  function printA4(cls, chart) {
    const students = cls.students || [];
    const stuById = new Map(students.map(s => [s.id, s]));
    const aisleOrder = chart.viewFrom === 'back'
      ? Array.from({ length: chart.aisles }, (_, i) => chart.aisles - 1 - i)
      : Array.from({ length: chart.aisles }, (_, i) => i);
    const rowOrder = chart.viewFrom === 'back'
      ? Array.from({ length: chart.rows }, (_, i) => chart.rows - 1 - i)
      : Array.from({ length: chart.rows }, (_, i) => i);

    const frontHtml = `<div class="front"><div class="box">CỬA</div><div class="box board">BẢNG</div><div class="box tdesk">BÀN GIÁO VIÊN</div></div>`;
    const gridHtml = `<div class="grid" style="grid-template-columns:repeat(${chart.aisles}, 1fr)">
      ${aisleOrder.map(aIdx => `<div><div class="col-h">Dãy ${aIdx + 1}</div>
        ${rowOrder.map(rIdx => `<div class="desk">
          ${Array.from({ length: chart.seatsPerDesk }, (_, sIdx) => {
            const k = seatKey(aIdx, rIdx, sIdx);
            const stu = chart.seats[k] ? stuById.get(chart.seats[k]) : null;
            return `<div class="seat ${chart.locked[k] ? 'lock' : ''}">${stu ? esc(stu.name) : '&nbsp;'}</div>`;
          }).join('')}
        </div>`).join('')}
      </div>`).join('')}
    </div>`;

    const win = window.open('', '_blank', 'width=1100,height=780');
    if (!win) return;
    win.document.write(`<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Sơ đồ lớp ${esc(cls.name)}</title>
      <style>
        @page { size: A4 landscape; margin: 10mm; }
        body { font-family: "Times New Roman", serif; margin: 0; color: #000; }
        h1 { text-align: center; font-size: 18pt; margin: 0 0 4px; }
        .sub { text-align: center; font-size: 11pt; margin-bottom: 10px; }
        .front { display: grid; grid-template-columns: 90px 1fr 160px; gap: 10px; margin: 8px 0; }
        .box { border: 1.5px solid #000; text-align: center; padding: 6px; font-weight: bold; }
        .board { background: #eef2f6; }
        .grid { display: grid; gap: 12px; }
        .col-h { text-align: center; font-weight: bold; border: 1px solid #000; background: #f1f5f9; padding: 3px; margin-bottom: 4px; }
        .desk { display: grid; grid-template-columns: 1fr 1fr; gap: 3px; border: 1.2px solid #000; padding: 3px; margin-bottom: 5px; }
        .seat { border: 0.8px solid #666; padding: 5px 3px; text-align: center; font-size: 9.5pt; min-height: 22px; }
        .seat.lock { border: 1.6px solid #000; font-weight: bold; }
      </style></head><body>
      <h1>SƠ ĐỒ CHỖ NGỒI — LỚP ${esc(cls.name)}</h1>
      <div class="sub">${esc([chart.school, `Năm học ${chart.year || '2026 - 2027'}`, `Sĩ số: ${students.length}`, chart.teacher ? `GV: ${chart.teacher}` : ''].filter(Boolean).join(' • '))}</div>
      ${chart.viewFrom === 'front' ? frontHtml + gridHtml : gridHtml + frontHtml}
      <script>window.onload = function(){ window.print(); };<\/script>
      </body></html>`);
    win.document.close();
  }

  window.APP_CLASSROOM_SEATING = {
    renderSeatingTab
  };
})();
