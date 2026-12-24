/* =====================================================================
 * APP_CLASSROOM_TOOLS — Bộ Công Cụ Đứng Lớp & Trình Chiếu Câu Hỏi (GV)
 *   - 5 tab liên thông: Danh sách lớp · Gọi tên · Đồng hồ · Chia nhóm · Ghi điểm
 *   - Lưu localStorage tức thời + Đồng bộ Cloud Firebase (hub_teachers/{uid}.classroomTools)
 *   - Xuất / Nhập JSON sao lưu
 *   - Trình chiếu câu hỏi 1 câu/slide (phím tắt ←/→, Space, mini Đồng hồ/Gọi tên/Điểm tổ/QR)
 * ===================================================================== */
(function () {
  const STORAGE_KEY = 'sh12_classroom_tools_v1';
  const TEAM_COLORS = ['#2563eb', '#059669', '#d97706', '#dc2626', '#7c3aed', '#0891b2', '#be185d', '#475569'];
  const WHEEL_COLORS = ['#0284c7', '#059669', '#f59e0b', '#e11d48', '#7c3aed', '#0d9488', '#ea580c', '#4f46e5'];

  const SAMPLE_STUDENTS = [
    'Nguyễn Minh Anh', 'Trần Quốc Bảo', 'Lê Gia Hân', 'Phạm Đức Huy',
    'Hoàng Thu Thảo', 'Vũ Tuấn Kiệt', 'Đặng Khánh Linh', 'Bùi Hoàng Nam',
    'Đỗ Ngọc Mai', 'Ngô Nhật Minh', 'Dương Phương Nga', 'Hồ Trọng Nhân',
    'Lý Thanh Phong', 'Phan Thảo Quyên', 'Võ Minh Quân', 'Trương Ngọc Vy'
  ].map((name, i) => ({
    id: `sample_${i + 1}`,
    name,
    gender: i % 2 === 0 ? 'Nữ' : 'Nam',
    absent: false,
    tickets: 0
  }));

  function defaultData() {
    return {
      updatedAtMs: Date.now(),
      activeClassId: 'cls_sample',
      classes: [
        { id: 'cls_sample', name: '12A1 (Danh sách mẫu)', students: SAMPLE_STUDENTS.map(s => ({ ...s })) }
      ],
      calledIdsByClass: { cls_sample: [] },
      seatingByClass: {},
      journal: [],
      scoreboard: {
        teams: [
          { id: 't1', name: 'Tổ 1', score: 0, color: TEAM_COLORS[0] },
          { id: 't2', name: 'Tổ 2', score: 0, color: TEAM_COLORS[1] },
          { id: 't3', name: 'Tổ 3', score: 0, color: TEAM_COLORS[2] },
          { id: 't4', name: 'Tổ 4', score: 0, color: TEAM_COLORS[3] }
        ],
        history: []
      },
      settings: {
        sound: true,
        noRepeat: true,
        reverseSpin: true,
        suspense: 'medium',
        pickerMode: 'wheel',
        slideScale: 1
      }
    };
  }

  let data = loadLocal();
  let activeTab = 'picker';
  let overlayEl = null;
  let audioCtx = null;

  // Picker state
  let wheelAngle = 0;
  let wheelSpinning = false;
  let lastWinner = null;
  let revealedCardIds = new Set();
  let duckRacers = [];
  let duckRacing = false;
  let duckCount = 8;
  let duckRafId = null;

  // Timer state
  let timerDurationSec = 180;
  let timerRemainingSec = 180;
  let timerRunning = false;
  let timerMode = 'countdown'; // countdown | stopwatch
  let timerInterval = null;

  // Groups state
  let generatedGroups = [];
  let presentationOrder = [];

  // Slide presenter state
  let slideEl = null;
  let slideState = {
    open: false,
    title: '',
    questions: [],
    idx: 0,
    showAnswer: false,
    onShareQr: null,
    activePop: '', // '' | 'jump' | 'timer' | 'score'
    miniTimerSec: 60,
    miniTimerRunning: false,
    miniTimerIv: null
  };

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function loadLocal() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultData();
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.classes) || !parsed.classes.length) return defaultData();
      const d = defaultData();
      return {
        ...d,
        ...parsed,
        settings: { ...d.settings, ...(parsed.settings || {}) },
        scoreboard: {
          teams: (parsed.scoreboard && Array.isArray(parsed.scoreboard.teams) && parsed.scoreboard.teams.length)
            ? parsed.scoreboard.teams
            : d.scoreboard.teams,
          history: (parsed.scoreboard && Array.isArray(parsed.scoreboard.history)) ? parsed.scoreboard.history.slice(-40) : []
        },
        calledIdsByClass: parsed.calledIdsByClass || {}
      };
    } catch (e) {
      return defaultData();
    }
  }

  function saveLocal() {
    data.updatedAtMs = Date.now();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {}
  }

  function getActiveClass() {
    let c = data.classes.find(x => x.id === data.activeClassId);
    if (!c) {
      c = data.classes[0];
      data.activeClassId = c ? c.id : '';
    }
    return c;
  }

  function getPresentStudents(cls) {
    const c = cls || getActiveClass();
    if (!c) return [];
    return (c.students || []).filter(s => !s.absent);
  }

  function getCalledSet(clsId) {
    const arr = data.calledIdsByClass[clsId] || [];
    return new Set(arr);
  }

  function getEligibleForPicker() {
    const c = getActiveClass();
    if (!c) return [];
    const present = getPresentStudents(c);
    if (!data.settings.noRepeat) return present;
    const called = getCalledSet(c.id);
    return present.filter(s => !called.has(s.id));
  }

  function beep(freq = 660, dur = 0.08, type = 'sine', vol = 0.08) {
    if (!data.settings.sound) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.value = vol;
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch (e) {}
  }

  function fanfare() {
    if (!data.settings.sound) return;
    [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.14, 'triangle', 0.1), i * 95));
  }

  function showToast(msg, ms = 3200) {
    const t = document.createElement('div');
    t.className = 'cls-slide-toast';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => { if (t.parentNode) t.parentNode.removeChild(t); }, ms);
  }

  /* Lightweight 2D ambient Biology canvas (DNA helix + bokeh cells) */
  function createAmbientBioBg(container) {
    if (!container) return () => {};
    let canvas = container.querySelector(':scope > .cls-ambient-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'cls-ambient-canvas';
      container.insertBefore(canvas, container.firstChild);
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return () => {};
    let raf = null;
    let active = true;
    let t = 0;

    const bubbles = Array.from({ length: 24 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: 8 + Math.random() * 34,
      vx: (Math.random() - 0.5) * 0.00035,
      vy: -(0.0002 + Math.random() * 0.00045),
      hue: i % 2 === 0 ? '56, 189, 248' : '52, 211, 153',
      alpha: 0.06 + Math.random() * 0.11
    }));

    const resize = () => {
      canvas.width = container.clientWidth || window.innerWidth;
      canvas.height = container.clientHeight || window.innerHeight;
    };
    resize();

    const drawHelix = (cx, tilt, scale, phaseShift) => {
      const h = canvas.height;
      const steps = 26;
      ctx.save();
      ctx.translate(cx, h / 2);
      ctx.rotate(tilt);
      for (let i = -steps / 2; i <= steps / 2; i++) {
        const y = i * (h / 20) * scale;
        const angle = i * 0.42 + t + phaseShift;
        const x1 = Math.sin(angle) * 44 * scale;
        const x2 = Math.sin(angle + Math.PI) * 44 * scale;
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.18)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.stroke();

        ctx.fillStyle = 'rgba(56, 189, 248, 0.34)';
        ctx.beginPath(); ctx.arc(x1, y, 4.5 * scale, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(52, 211, 153, 0.34)';
        ctx.beginPath(); ctx.arc(x2, y, 4.5 * scale, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    };

    const tick = () => {
      if (!active || container.classList.contains('hidden')) return;
      if (data.settings.ambientBg === false) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
      }
      if (canvas.width !== (container.clientWidth || window.innerWidth)) resize();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      bubbles.forEach(b => {
        b.x += b.vx; b.y += b.vy;
        if (b.y < -0.1) { b.y = 1.1; b.x = Math.random(); }
        if (b.x < -0.1) b.x = 1.1;
        if (b.x > 1.1) b.x = -0.1;
        const grad = ctx.createRadialGradient(b.x * canvas.width, b.y * canvas.height, 2, b.x * canvas.width, b.y * canvas.height, b.r);
        grad.addColorStop(0, `rgba(${b.hue}, ${b.alpha})`);
        grad.addColorStop(1, `rgba(${b.hue}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(b.x * canvas.width, b.y * canvas.height, b.r, 0, Math.PI * 2);
        ctx.fill();
      });
      drawHelix(canvas.width * 0.1, -0.22, 1.05, 0);
      drawHelix(canvas.width * 0.9, 0.18, 0.95, 1.7);
      t += 0.016;
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => { active = false; if (raf) cancelAnimationFrame(raf); };
  }

  function fmtMMSS(sec) {
    const s = Math.max(0, Math.floor(sec));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  /* ================= CLOUD SYNC ================= */
  async function syncToCloud() {
    const CLOUD = window.APP_CLOUD;
    if (!CLOUD || !CLOUD.saveClassroomToolsData) {
      showToast('Chưa kết nối Cloud Firebase.');
      return;
    }
    const res = await CLOUD.saveClassroomToolsData(data);
    if (res && res.ok) showToast('✅ Đã đồng bộ Công cụ lớp lên Cloud!');
    else showToast(`⚠️ ${(res && res.error) || 'Không đồng bộ được Cloud.'}`);
  }

  async function pullFromCloud() {
    const CLOUD = window.APP_CLOUD;
    if (!CLOUD || !CLOUD.loadClassroomToolsData) {
      showToast('Chưa kết nối Cloud Firebase.');
      return;
    }
    const res = await CLOUD.loadClassroomToolsData();
    if (res && res.ok && res.data && Array.isArray(res.data.classes) && res.data.classes.length) {
      data = { ...defaultData(), ...res.data, settings: { ...defaultData().settings, ...(res.data.settings || {}) } };
      saveLocal();
      renderModalBody();
      showToast('✅ Đã tải dữ liệu lớp từ Cloud!');
    } else if (res && res.ok) {
      showToast('Chưa có bản sao lưu lớp nào trên Cloud.');
    } else {
      showToast(`⚠️ ${(res && res.error) || 'Lỗi tải Cloud.'}`);
    }
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cong-cu-lop-sinhhocthuvi-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('📤 Đã tải file sao lưu JSON.');
  }

  function importJsonFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (!parsed || !Array.isArray(parsed.classes) || !parsed.classes.length) {
          showToast('⚠️ File JSON không hợp lệ.');
          return;
        }
        data = { ...defaultData(), ...parsed, settings: { ...defaultData().settings, ...(parsed.settings || {}) } };
        saveLocal();
        renderModal();
        showToast('✅ Đã khôi phục dữ liệu lớp học!');
      } catch (e) {
        showToast('⚠️ Không đọc được file JSON.');
      }
    };
    reader.readAsText(file, 'utf-8');
  }

  /* ================= MODAL SHELL ================= */
  function ensureOverlay() {
    if (overlayEl) return overlayEl;
    overlayEl = document.createElement('div');
    overlayEl.id = 'cls-tools-overlay';
    overlayEl.className = 'cls-overlay hidden';
    overlayEl.addEventListener('click', e => {
      if (e.target === overlayEl) close();
    });
    document.body.appendChild(overlayEl);
    return overlayEl;
  }

  function open(tab) {
    if (tab) activeTab = tab;
    ensureOverlay();
    overlayEl.classList.remove('hidden');
    renderModal();
  }

  function close() {
    if (overlayEl) overlayEl.classList.add('hidden');
  }

  function isOpen() {
    return Boolean(overlayEl && !overlayEl.classList.contains('hidden'));
  }

  function renderModal() {
    if (!overlayEl) return;
    const clsOptions = data.classes.map(c =>
      `<option value="${esc(c.id)}" ${c.id === data.activeClassId ? 'selected' : ''}>${esc(c.name)} (${(c.students || []).length})</option>`
    ).join('');
    const tabs = [
      { id: 'roster', label: '👥 Danh sách lớp' },
      { id: 'seating', label: '🪑 Sơ đồ chỗ ngồi' },
      { id: 'picker', label: '🎯 Gọi tên' },
      { id: 'timer', label: '⏱️ Đồng hồ' },
      { id: 'groups', label: '🧩 Chia nhóm' },
      { id: 'scoreboard', label: '🏆 Ghi điểm tổ' },
      { id: 'games', label: '🎮 Trò chơi lớp' },
      { id: 'journal', label: '📓 Nhật ký dạy học' }
    ];
    overlayEl.innerHTML = `
      <div class="cls-dialog" role="dialog" aria-label="Công cụ đứng lớp">
        <div class="cls-header">
          <div class="cls-title">🧰 Công cụ đứng lớp</div>
          <label style="font-size:0.8rem;opacity:0.9">Lớp:</label>
          <select id="cls-class-picker" class="cls-class-select">${clsOptions}</select>
          <button type="button" class="cls-header-btn" id="cls-btn-sound">${data.settings.sound ? '🔊 Âm thanh' : '🔇 Tắt tiếng'}</button>
          <button type="button" class="cls-header-btn" id="cls-btn-fs" title="Toàn màn hình (F)">⛶ Toàn màn hình</button>
          <button type="button" class="cls-header-btn cls-close" id="cls-btn-close">✕ Đóng</button>
        </div>
        <div class="cls-tabs">
          ${tabs.map(t => `<button type="button" class="cls-tab ${activeTab === t.id ? 'active' : ''}" data-cls-tab="${t.id}">${t.label}</button>`).join('')}
        </div>
        <div id="cls-body" class="cls-body"></div>
      </div>
    `;
    overlayEl.querySelector('#cls-class-picker').onchange = e => {
      data.activeClassId = e.target.value;
      lastWinner = null;
      revealedCardIds.clear();
      generatedGroups = [];
      saveLocal();
      renderModalBody();
    };
    overlayEl.querySelector('#cls-btn-sound').onclick = () => {
      data.settings.sound = !data.settings.sound;
      saveLocal();
      overlayEl.querySelector('#cls-btn-sound').textContent = data.settings.sound ? '🔊 Âm thanh' : '🔇 Tắt tiếng';
    };
    overlayEl.querySelector('#cls-btn-fs').onclick = toggleFs;
    overlayEl.querySelector('#cls-btn-close').onclick = close;
    overlayEl.querySelectorAll('[data-cls-tab]').forEach(btn => {
      btn.onclick = () => {
        activeTab = btn.dataset.clsTab;
        overlayEl.querySelectorAll('[data-cls-tab]').forEach(b => b.classList.toggle('active', b === btn));
        renderModalBody();
      };
    });
    renderModalBody();
  }

  function toggleFs() {
    try {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
    } catch (e) {}
  }

  function renderModalBody() {
    const body = overlayEl && overlayEl.querySelector('#cls-body');
    if (!body) return;
    if (activeTab === 'roster') renderRosterTab(body);
    else if (activeTab === 'seating') {
      if (window.APP_CLASSROOM_SEATING && window.APP_CLASSROOM_SEATING.renderSeatingTab) {
        window.APP_CLASSROOM_SEATING.renderSeatingTab(body);
      }
    }
    else if (activeTab === 'picker') renderPickerTab(body);
    else if (activeTab === 'timer') renderTimerTab(body);
    else if (activeTab === 'groups') renderGroupsTab(body);
    else if (activeTab === 'scoreboard') renderScoreboardTab(body);
    else if (activeTab === 'games') {
      if (window.APP_CLASSROOM_GAMES && window.APP_CLASSROOM_GAMES.renderGamesTab) {
        window.APP_CLASSROOM_GAMES.renderGamesTab(body);
      }
    } else if (activeTab === 'journal') {
      if (window.APP_CLASSROOM_JOURNAL && window.APP_CLASSROOM_JOURNAL.renderJournalTab) {
        window.APP_CLASSROOM_JOURNAL.renderJournalTab(body);
      }
    }
  }

  /* ================= TAB 1: ROSTER & CLOUD SYNC ================= */
  function renderRosterTab(body) {
    const cls = getActiveClass();
    const students = (cls && cls.students) || [];
    const presentCount = students.filter(s => !s.absent).length;
    body.innerHTML = `
      <div class="cls-grid-2">
        <div class="cls-card">
          <h3 style="margin:0 0 8px;font-size:1rem">Quản lý lớp &amp; Dán từ Excel</h3>
          <div class="cls-row" style="margin-bottom:10px">
            <button type="button" class="cls-btn primary" id="cls-add-class">➕ Thêm lớp</button>
            <button type="button" class="cls-btn" id="cls-ren-class">✏️ Đổi tên</button>
            <button type="button" class="cls-btn danger" id="cls-del-class">🗑️ Xóa lớp</button>
          </div>
          <label style="font-size:0.82rem;font-weight:700;display:block;margin-bottom:4px">Dán nhanh từ Excel (hỗ trợ 1 cột, 2 cột Họ đệm + Tên, kèm STT / Giới tính):</label>
          <textarea id="cls-paste-box" class="cls-textarea" placeholder="Dán trực tiếp từ Excel (SMAS/vnEdu), ví dụ:&#10;Đặng Thị Trâm&#9;Anh&#10;Trần Hạo&#9;Nam&#10;hoặc kèm cột Giới tính:&#10;Đặng Thị Trâm&#9;Anh&#9;Nữ"></textarea>
          <div id="cls-paste-preview" style="font-size:0.78rem;color:#0369a1;margin-top:4px;min-height:18px"></div>
          <div class="cls-row" style="margin-top:8px">
            <button type="button" class="cls-btn emerald" id="cls-paste-replace">📥 Thay thế danh sách</button>
            <button type="button" class="cls-btn" id="cls-paste-append">➕ Nối thêm</button>
          </div>
          <hr style="border:none;border-top:1px solid #e2e8f0;margin:14px 0" />
          <h4 style="margin:0 0 8px;font-size:0.9rem">Đồng bộ &amp; Sao lưu dữ liệu lớp</h4>
          <div class="cls-row">
            <button type="button" class="cls-btn primary" id="cls-cloud-save">☁️ Lưu Cloud</button>
            <button type="button" class="cls-btn" id="cls-cloud-load">⬇️ Tải từ Cloud</button>
            <button type="button" class="cls-btn" id="cls-json-export">📤 Xuất JSON</button>
            <label class="cls-btn" style="cursor:pointer">📥 Nhập JSON<input id="cls-json-import" type="file" accept=".json" style="display:none" /></label>
          </div>
        </div>
        <div class="cls-card">
          <div class="cls-row" style="justify-content:space-between;margin-bottom:6px">
            <div>
              <h3 style="margin:0;font-size:1.05rem">${esc(cls ? cls.name : '')}</h3>
              <div style="font-size:0.82rem;color:#475569">Có mặt: <b>${presentCount}/${students.length}</b> bạn • Chạm vào tên để điểm danh vắng hôm nay (tự loại khỏi Gọi tên &amp; Chia nhóm).</div>
            </div>
            <button type="button" class="cls-btn" id="cls-all-present">✅ Đủ sĩ số</button>
          </div>
          <div class="cls-student-list">
            ${students.map((s, idx) => `
              <div class="cls-student-item ${s.absent ? 'absent' : ''}" data-stu-toggle="${esc(s.id)}" title="Chạm để đánh dấu vắng / có mặt">
                <span><b>${idx + 1}.</b> ${esc(s.name)} ${s.gender ? `<small style="color:#64748b">(${esc(s.gender)})</small>` : ''}</span>
                <span>
                  ${s.tickets > 0 ? `<span class="cls-badge ticket">🎟 ${s.tickets}</span>` : ''}
                  ${s.absent ? `<span class="cls-badge" style="background:#fee2e2;color:#b91c1c">Vắng</span>` : ''}
                </span>
              </div>
            `).join('') || '<div style="color:#64748b;padding:12px">Chưa có học sinh nào. Hãy dán danh sách ở cột trái.</div>'}
          </div>
        </div>
      </div>
    `;

    body.querySelector('#cls-add-class').onclick = () => {
      const name = prompt('Nhập tên lớp mới (ví dụ: 12A2):');
      if (!name || !name.trim()) return;
      const id = `cls_${Date.now().toString(36)}`;
      data.classes.push({ id, name: name.trim(), students: [] });
      data.activeClassId = id;
      saveLocal();
      renderModal();
    };
    body.querySelector('#cls-ren-class').onclick = () => {
      if (!cls) return;
      const name = prompt('Đổi tên lớp:', cls.name);
      if (!name || !name.trim()) return;
      cls.name = name.trim();
      saveLocal();
      renderModal();
    };
    body.querySelector('#cls-del-class').onclick = () => {
      if (!cls) return;
      if (data.classes.length <= 1) { showToast('Cần giữ lại ít nhất 1 lớp.'); return; }
      if (!confirm(`Xóa lớp "${cls.name}"?`)) return;
      data.classes = data.classes.filter(c => c.id !== cls.id);
      data.activeClassId = data.classes[0].id;
      saveLocal();
      renderModal();
    };

    const parsePaste = () => {
      const txt = body.querySelector('#cls-paste-box').value || '';
      const rawRows = txt.split(/\r?\n/)
        .map(line => line.split(/\t|;/).map(p => p.trim()))
        .filter(cols => cols.some(c => c.length > 0));
      if (!rawRows.length) return [];

      // Bỏ qua dòng tiêu đề nếu có (STT / Họ và tên / Họ đệm / Tên...)
      const firstJoined = rawRows[0].join(' ').toLowerCase();
      let rows = rawRows;
      if (rawRows.length > 1 && /(họ\s*(và|&)?\s*tên|họ\s*đệm|giới\s*tính|^stt\b)/i.test(firstJoined)) {
        rows = rawRows.slice(1);
      }

      const maxCols = rows.reduce((m, r) => Math.max(m, r.length), 0);
      const isGenderVal = v => /^(nam|nữ|nu|m|f|boy|girl|n\/a)$/i.test(String(v || '').trim());
      const normalizeGender = v => {
        const l = String(v || '').trim().toLowerCase();
        if (l === 'nam' || l === 'm' || l === 'boy') return 'Nam';
        if (l === 'nữ' || l === 'nu' || l === 'f' || l === 'girl') return 'Nữ';
        return '';
      };

      // Xác định cột STT (toàn số ở đa số dòng)
      let startCol = 0;
      if (maxCols >= 2) {
        const col0Vals = rows.map(r => r[0] || '').filter(Boolean);
        const numRatio = col0Vals.filter(v => /^\d{1,3}[\.\)]?$/.test(v)).length / Math.max(1, col0Vals.length);
        if (numRatio >= 0.7) startCol = 1;
      }

      // Xác định cột Giới tính CHỈ KHI đa số (>= 70%) giá trị trong cột là Nam/Nữ
      // => tránh nhận nhầm học sinh tên "Nam" ở cột Tên!
      let genderCol = -1;
      if (maxCols - startCol >= 2) {
        for (let c = startCol + 1; c < maxCols; c++) {
          const vals = rows.map(r => r[c] || '').filter(Boolean);
          if (!vals.length) continue;
          const gCount = vals.filter(isGenderVal).length;
          const uniqueNorm = new Set(vals.map(normalizeGender).filter(Boolean));
          if (gCount / vals.length >= 0.7 && (uniqueNorm.size >= 2 || vals.length === 1 || (c >= startCol + 2 && gCount === vals.length))) {
            genderCol = c;
            break;
          }
        }
      }

      // Ghép các cột tên (1 cột hoặc 2 cột Họ đệm + Tên)
      const nameEndCol = genderCol >= 0 ? genderCol : Math.min(maxCols, startCol + 2);
      return rows.map((cols, i) => {
        const nameParts = [];
        for (let c = startCol; c < nameEndCol; c++) {
          const part = (cols[c] || '').trim();
          if (part) nameParts.push(part);
        }
        let fullName = nameParts.join(' ').replace(/\s+/g, ' ').trim();
        if (startCol === 0) fullName = fullName.replace(/^\d+[\.\)\s-]+/, '').trim();
        const gender = genderCol >= 0 ? normalizeGender(cols[genderCol]) : '';
        return fullName
          ? { id: `s_${Date.now().toString(36)}_${i}_${Math.random().toString(36).slice(2, 5)}`, name: fullName, gender, absent: false, tickets: 0 }
          : null;
      }).filter(Boolean);
    };

    const pasteBox = body.querySelector('#cls-paste-box');
    const previewEl = body.querySelector('#cls-paste-preview');
    if (pasteBox && previewEl) {
      pasteBox.oninput = () => {
        const list = parsePaste();
        if (!list.length) { previewEl.textContent = ''; return; }
        const sample = list.slice(0, 3).map(s => `${s.name}${s.gender ? ` (${s.gender})` : ''}`).join(', ');
        previewEl.textContent = `Nhận diện ${list.length} HS: ${sample}${list.length > 3 ? '…' : ''}`;
      };
    }

    body.querySelector('#cls-paste-replace').onclick = () => {
      if (!cls) return;
      const list = parsePaste();
      if (!list.length) { showToast('Hãy dán ít nhất 1 tên học sinh.'); return; }
      cls.students = list;
      data.calledIdsByClass[cls.id] = [];
      saveLocal();
      renderModal();
      showToast(`✅ Đã nhập ${list.length} học sinh vào ${cls.name}.`);
    };
    body.querySelector('#cls-paste-append').onclick = () => {
      if (!cls) return;
      const list = parsePaste();
      if (!list.length) { showToast('Hãy dán ít nhất 1 tên học sinh.'); return; }
      cls.students = [...(cls.students || []), ...list];
      saveLocal();
      renderModal();
      showToast(`➕ Đã thêm ${list.length} học sinh.`);
    };
    body.querySelector('#cls-all-present').onclick = () => {
      if (!cls) return;
      cls.students.forEach(s => { s.absent = false; });
      saveLocal();
      renderModalBody();
    };
    body.querySelector('#cls-cloud-save').onclick = syncToCloud;
    body.querySelector('#cls-cloud-load').onclick = pullFromCloud;
    body.querySelector('#cls-json-export').onclick = exportJson;
    body.querySelector('#cls-json-import').onchange = e => importJsonFile(e.target.files && e.target.files[0]);

    body.querySelectorAll('[data-stu-toggle]').forEach(el => {
      el.onclick = () => {
        const s = (cls.students || []).find(x => x.id === el.dataset.stuToggle);
        if (!s) return;
        s.absent = !s.absent;
        saveLocal();
        renderModalBody();
      };
    });
  }

  /* ================= TAB 2: RANDOM PICKER (WHEEL + CARDS) ================= */
  function renderPickerTab(body) {
    const cls = getActiveClass();
    const present = getPresentStudents(cls);
    const eligible = getEligibleForPicker();
    const mode = data.settings.pickerMode || 'wheel';
    const calledSet = cls ? getCalledSet(cls.id) : new Set();

    body.innerHTML = `
      <div class="cls-card" style="margin-bottom:12px">
        <div class="cls-row" style="justify-content:space-between">
          <div class="cls-row">
            <button type="button" class="cls-btn ${mode === 'wheel' ? 'primary' : ''}" id="cls-mode-wheel">🎡 Vòng quay</button>
            <button type="button" class="cls-btn ${mode === 'cards' ? 'primary' : ''}" id="cls-mode-cards">🃏 Lật thẻ bí ẩn</button>
            <button type="button" class="cls-btn ${mode === 'ducks' ? 'primary' : ''}" id="cls-mode-ducks">🦆 Đua vịt</button>
            <button type="button" class="cls-btn ${mode === 'balloons' ? 'primary' : ''}" id="cls-mode-balloons">🎈 Bóng bay</button>
            <select id="cls-suspense" class="cls-select" title="Mức độ hồi hộp">
              <option value="fast" ${data.settings.suspense === 'fast' ? 'selected' : ''}>Nhanh (2s)</option>
              <option value="medium" ${data.settings.suspense === 'medium' ? 'selected' : ''}>Vừa (4s)</option>
              <option value="high" ${data.settings.suspense === 'high' ? 'selected' : ''}>Rất hồi hộp (6s)</option>
            </select>
            <label style="font-size:0.84rem;display:flex;align-items:center;gap:4px"><input type="checkbox" id="cls-opt-norepeat" ${data.settings.noRepeat ? 'checked' : ''} /> Không gọi lặp</label>
            <label style="font-size:0.84rem;display:flex;align-items:center;gap:4px"><input type="checkbox" id="cls-opt-reverse" ${data.settings.reverseSpin ? 'checked' : ''} /> Đảo chiều bất ngờ</label>
          </div>
          <div class="cls-row">
            <span style="font-size:0.83rem;color:#475569">Còn <b>${eligible.length}/${present.length}</b> bạn</span>
            <button type="button" class="cls-btn" id="cls-open-tickets">🎟 Vé an toàn</button>
            <button type="button" class="cls-btn" id="cls-reset-called">🔄 Làm mới lượt</button>
          </div>
        </div>
      </div>

      <div class="cls-card cls-picker-stage">
        ${mode === 'wheel' ? `
          <div class="cls-wheel-wrap">
            <div class="cls-wheel-pointer"></div>
            <canvas id="cls-wheel-canvas" class="cls-wheel-canvas" width="520" height="520"></canvas>
          </div>
          <div class="cls-row" style="margin-top:14px">
            <button type="button" class="cls-btn amber" id="cls-btn-spin" style="font-size:1.05rem;padding:10px 26px">🎯 Quay gọi tên! (Space)</button>
          </div>
        ` : mode === 'ducks' ? `
          <div class="cls-row" style="margin-bottom:10px">
            <label style="font-size:0.84rem;font-weight:700">Số vịt đua:</label>
            <select id="cls-duck-count" class="cls-select" style="width:92px">
              ${[4, 6, 8, 10].map(n => `<option value="${n}" ${duckCount === n ? 'selected' : ''}>${n} bạn</option>`).join('')}
            </select>
            <button type="button" class="cls-btn amber" id="cls-btn-duck-go" ${duckRacing ? 'disabled' : ''}>🏁 Xuất phát! (Space)</button>
            <button type="button" class="cls-btn" id="cls-btn-duck-reroll" ${duckRacing ? 'disabled' : ''}>🔀 Chọn lại vịt</button>
          </div>
          <div class="cls-duck-track" id="cls-duck-track">
            <div class="cls-duck-finish"></div>
            ${(() => {
              if (!duckRacers.length || duckRacers.some(r => !eligible.some(e => e.id === r.id))) {
                duckRacers = shuffleCopy(eligible).slice(0, duckCount);
              }
              return duckRacers.map((r, i) => `
                <div class="cls-duck-lane">
                  <div class="cls-duck-racer" id="cls-duck-r-${i}" style="left:0%">
                    <span class="cls-duck-emoji">🦆</span>
                    <span class="cls-duck-label">${esc(r.name.split(/\s+/).slice(-2).join(' '))}</span>
                  </div>
                </div>
              `).join('') || '<div style="color:#fff;padding:18px;text-align:center">Tất cả học sinh có mặt đã được gọi. Bấm "Làm mới lượt"!</div>';
            })()}
          </div>
        ` : mode === 'balloons' ? `
          <div class="cls-row" style="margin-bottom:10px">
            <button type="button" class="cls-btn amber" id="cls-btn-pop-rand">🎈 Làm nổ ngẫu nhiên 1 bóng (Space)</button>
            <button type="button" class="cls-btn" id="cls-btn-balloon-reset">🔄 Thổi lại bóng mới</button>
          </div>
          <div class="cls-balloons-grid">
            ${shuffleCopy(eligible).map((s, idx) => `
              <div class="cls-balloon ${revealedCardIds.has(s.id) ? 'popped' : ''}" data-balloon-stu="${esc(s.id)}" style="background:${WHEEL_COLORS[idx % WHEEL_COLORS.length]}">
                ${revealedCardIds.has(s.id) ? esc(s.name) : `#${idx + 1}`}
              </div>
            `).join('') || '<div style="color:#64748b">Tất cả học sinh có mặt đã được gọi. Bấm "Làm mới lượt"!</div>'}
          </div>
        ` : `
          <div class="cls-row" style="margin-bottom:10px">
            <button type="button" class="cls-btn amber" id="cls-btn-pick-card">🎲 Chọn ngẫu nhiên 1 thẻ (Space)</button>
            <button type="button" class="cls-btn" id="cls-btn-shuffle-cards">🔀 Úp &amp; xáo lại</button>
          </div>
          <div id="cls-cards-grid" class="cls-cards-grid">
            ${shuffleCopy(eligible).map((s, idx) => `
              <div class="cls-flip-card ${revealedCardIds.has(s.id) ? 'revealed' : ''}" data-card-stu="${esc(s.id)}">
                ${revealedCardIds.has(s.id) ? esc(s.name) : `❓ #${idx + 1}`}
              </div>
            `).join('') || '<div style="color:#64748b">Tất cả học sinh có mặt đã được gọi. Bấm "Làm mới lượt"!</div>'}
          </div>
        `}
        ${lastWinner ? `
          <div class="cls-winner-banner" id="cls-winner-box">
            🎉 Mời bạn: ${esc(lastWinner.name)}
            ${lastWinner.tickets > 0 ? `<button type="button" class="cls-btn" id="cls-use-ticket" style="margin-left:10px;font-size:0.82rem">🎟 Dùng vé miễn gọi (${lastWinner.tickets})</button>` : ''}
          </div>
        ` : ''}
      </div>
      <div id="cls-ticket-modal-slot"></div>
    `;

    body.querySelector('#cls-mode-wheel').onclick = () => { stopDuckRace(); data.settings.pickerMode = 'wheel'; saveLocal(); renderModalBody(); };
    body.querySelector('#cls-mode-cards').onclick = () => { stopDuckRace(); data.settings.pickerMode = 'cards'; saveLocal(); renderModalBody(); };
    body.querySelector('#cls-mode-ducks').onclick = () => { stopDuckRace(); duckRacers = []; data.settings.pickerMode = 'ducks'; saveLocal(); renderModalBody(); };
    body.querySelector('#cls-mode-balloons').onclick = () => { stopDuckRace(); data.settings.pickerMode = 'balloons'; saveLocal(); renderModalBody(); };
    body.querySelector('#cls-suspense').onchange = e => { data.settings.suspense = e.target.value; saveLocal(); };
    body.querySelector('#cls-opt-norepeat').onchange = e => { data.settings.noRepeat = e.target.checked; saveLocal(); renderModalBody(); };
    body.querySelector('#cls-opt-reverse').onchange = e => { data.settings.reverseSpin = e.target.checked; saveLocal(); };
    body.querySelector('#cls-reset-called').onclick = () => {
      if (cls) data.calledIdsByClass[cls.id] = [];
      lastWinner = null;
      revealedCardIds.clear();
      saveLocal();
      renderModalBody();
      showToast('🔄 Đã làm mới danh sách lượt gọi.');
    };
    body.querySelector('#cls-open-tickets').onclick = () => openTicketModal(body.querySelector('#cls-ticket-modal-slot'));

    if (body.querySelector('#cls-use-ticket')) {
      body.querySelector('#cls-use-ticket').onclick = () => {
        if (!cls || !lastWinner) return;
        const target = cls.students.find(s => s.id === lastWinner.id);
        if (target && target.tickets > 0) {
          target.tickets -= 1;
          saveLocal();
          showToast(`🎟 ${target.name} đã dùng 1 vé an toàn!`);
          lastWinner = null;
          renderModalBody();
        }
      };
    }

    if (mode === 'wheel') {
      drawWheel(body.querySelector('#cls-wheel-canvas'), eligible, wheelAngle);
      body.querySelector('#cls-btn-spin').onclick = () => spinWheel();
    } else if (mode === 'ducks') {
      body.querySelector('#cls-duck-count').onchange = e => {
        duckCount = Number(e.target.value) || 8;
        duckRacers = shuffleCopy(eligible).slice(0, duckCount);
        renderModalBody();
      };
      body.querySelector('#cls-btn-duck-reroll').onclick = () => {
        duckRacers = shuffleCopy(eligible).slice(0, duckCount);
        lastWinner = null;
        renderModalBody();
      };
      body.querySelector('#cls-btn-duck-go').onclick = () => startDuckRace();
    } else if (mode === 'balloons') {
      body.querySelector('#cls-btn-balloon-reset').onclick = () => {
        revealedCardIds.clear();
        lastWinner = null;
        renderModalBody();
      };
      body.querySelector('#cls-btn-pop-rand').onclick = () => {
        beep(240, 0.06, 'sawtooth', 0.1);
        pickRandomCard();
      };
      body.querySelectorAll('[data-balloon-stu]').forEach(el => {
        el.onclick = () => {
          beep(240, 0.06, 'sawtooth', 0.1);
          revealStudentById(el.dataset.balloonStu);
        };
      });
    } else {
      body.querySelector('#cls-btn-shuffle-cards').onclick = () => {
        revealedCardIds.clear();
        lastWinner = null;
        renderModalBody();
      };
      body.querySelector('#cls-btn-pick-card').onclick = () => pickRandomCard();
      body.querySelectorAll('[data-card-stu]').forEach(el => {
        el.onclick = () => revealStudentById(el.dataset.cardStu);
      });
    }
    void calledSet;
  }

  function shuffleCopy(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function drawWheel(canvas, list, angle) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height, cx = w / 2, cy = h / 2, r = w / 2 - 8;
    ctx.clearRect(0, 0, w, h);
    if (!list.length) {
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#475569';
      ctx.font = 'bold 22px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('Đã gọi hết!', cx, cy + 8);
      return;
    }
    const step = (Math.PI * 2) / list.length;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    list.forEach((s, i) => {
      const a0 = i * step;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, a0, a0 + step);
      ctx.closePath();
      ctx.fillStyle = WHEEL_COLORS[i % WHEEL_COLORS.length];
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.save();
      ctx.rotate(a0 + step / 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#fff';
      const fSize = list.length > 28 ? 13 : list.length > 16 ? 16 : 19;
      ctx.font = `bold ${fSize}px system-ui`;
      const shortName = s.name.length > 18 ? s.name.split(/\s+/).slice(-2).join(' ') : s.name;
      ctx.fillText(shortName, r - 18, 6);
      ctx.restore();
    });
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }

  function spinWheel() {
    if (wheelSpinning) return;
    const list = getEligibleForPicker();
    if (!list.length) { showToast('Tất cả học sinh có mặt đã được gọi. Bấm "Làm mới lượt"!'); return; }
    wheelSpinning = true;
    const canvas = overlayEl && overlayEl.querySelector('#cls-wheel-canvas');
    const dur = data.settings.suspense === 'fast' ? 2000 : data.settings.suspense === 'high' ? 5800 : 3800;
    const doReverse = data.settings.reverseSpin && Math.random() < 0.35;
    const startAngle = wheelAngle;
    const totalDelta = (Math.PI * 2) * (5 + Math.random() * 4);
    const t0 = performance.now();
    let lastSlice = -1;

    const frame = now => {
      const p = Math.min(1, (now - t0) / dur);
      const ease = 1 - Math.pow(1 - p, 3.2);
      let extra = 0;
      if (doReverse && p > 0.78 && p < 0.96) {
        extra = -0.22 * Math.sin(((p - 0.78) / 0.18) * Math.PI);
      }
      wheelAngle = startAngle + totalDelta * ease + extra;
      drawWheel(canvas, list, wheelAngle);
      const norm = ((-Math.PI / 2 - wheelAngle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      const sliceIdx = Math.floor((norm / (Math.PI * 2)) * list.length) % list.length;
      if (sliceIdx !== lastSlice) {
        lastSlice = sliceIdx;
        beep(480 + (1 - p) * 280, 0.03, 'square', 0.03);
      }
      if (p < 1) {
        requestAnimationFrame(frame);
      } else {
        wheelSpinning = false;
        const winner = list[sliceIdx];
        markPicked(winner);
      }
    };
    requestAnimationFrame(frame);
  }

  function stopDuckRace() {
    duckRacing = false;
    if (duckRafId) { cancelAnimationFrame(duckRafId); duckRafId = null; }
  }

  function startDuckRace() {
    if (duckRacing) return;
    if (!duckRacers.length) {
      showToast('Tất cả học sinh có mặt đã được gọi. Bấm "Làm mới lượt"!');
      return;
    }
    duckRacing = true;
    const goBtn = overlayEl && overlayEl.querySelector('#cls-btn-duck-go');
    if (goBtn) goBtn.disabled = true;
    const pos = duckRacers.map(() => 0);
    const speedBase = data.settings.suspense === 'fast' ? 0.85 : data.settings.suspense === 'high' ? 0.38 : 0.55;
    let tickSound = 0;

    const step = () => {
      if (!duckRacing) return;
      let winnerIdx = -1;
      for (let i = 0; i < duckRacers.length; i++) {
        const surge = Math.random() < 0.1 ? (Math.random() * 1.15) : (Math.random() * 0.72);
        pos[i] += speedBase * surge;
        const el = overlayEl && overlayEl.querySelector(`#cls-duck-r-${i}`);
        if (el) {
          el.style.left = `${Math.min(78, pos[i]).toFixed(2)}%`;
          el.style.transform = `translateY(${Math.sin(pos[i] * 0.6 + i) * 3}px)`;
        }
        if (pos[i] >= 78 && winnerIdx < 0) winnerIdx = i;
      }
      tickSound++;
      if (tickSound % 10 === 0) beep(520 + Math.random() * 180, 0.03, 'triangle', 0.03);
      if (winnerIdx >= 0) {
        const winner = duckRacers[winnerIdx];
        stopDuckRace();
        duckRacers = [];
        markPicked(winner);
        return;
      }
      duckRafId = requestAnimationFrame(step);
    };
    duckRafId = requestAnimationFrame(step);
  }

  function pickRandomCard() {
    const list = getEligibleForPicker().filter(s => !revealedCardIds.has(s.id));
    if (!list.length) { showToast('Không còn thẻ úp. Bấm "Làm mới lượt"!'); return; }
    const pick = list[Math.floor(Math.random() * list.length)];
    revealStudentById(pick.id);
  }

  function revealStudentById(stuId) {
    const cls = getActiveClass();
    if (!cls) return;
    const stu = (cls.students || []).find(s => s.id === stuId);
    if (!stu) return;
    revealedCardIds.add(stu.id);
    markPicked(stu);
  }

  function markPicked(stu) {
    const cls = getActiveClass();
    if (!cls || !stu) return;
    lastWinner = stu;
    if (data.settings.noRepeat) {
      const arr = data.calledIdsByClass[cls.id] || [];
      if (!arr.includes(stu.id)) arr.push(stu.id);
      data.calledIdsByClass[cls.id] = arr;
    }
    saveLocal();
    fanfare();
    if (window.APP_FUN_FX && window.APP_FUN_FX.burstConfetti) window.APP_FUN_FX.burstConfetti(32);
    renderModalBody();
  }

  function openTicketModal(slot) {
    const cls = getActiveClass();
    if (!slot || !cls) return;
    slot.innerHTML = `
      <div class="cls-overlay" style="z-index:12200">
        <div class="cls-card" style="width:min(94vw,660px);max-height:80vh;overflow-y:auto">
          <div class="cls-row" style="justify-content:space-between;margin-bottom:10px">
            <h3 style="margin:0">🎟 Vé an toàn — ${esc(cls.name)}</h3>
            <div class="cls-row">
              <button type="button" class="cls-btn danger" id="cls-tk-clear">Thu hồi tất cả</button>
              <button type="button" class="cls-btn" id="cls-tk-close">Đóng</button>
            </div>
          </div>
          <div class="cls-student-list" style="grid-template-columns:repeat(auto-fill,minmax(260px,1fr))">
            ${(cls.students || []).map(s => `
              <div class="cls-student-item" style="cursor:default">
                <span>${esc(s.name)}</span>
                <span class="cls-row" style="gap:4px">
                  <button type="button" class="cls-btn" data-tk-dec="${esc(s.id)}" style="padding:2px 8px">−</button>
                  <b style="min-width:20px;text-align:center">${s.tickets || 0}</b>
                  <button type="button" class="cls-btn emerald" data-tk-inc="${esc(s.id)}" style="padding:2px 8px">+</button>
                </span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
    const ov = slot.querySelector('.cls-overlay');
    ov.onclick = e => { if (e.target === ov) { slot.innerHTML = ''; renderModalBody(); } };
    slot.querySelector('#cls-tk-close').onclick = () => { slot.innerHTML = ''; renderModalBody(); };
    slot.querySelector('#cls-tk-clear').onclick = () => {
      cls.students.forEach(s => { s.tickets = 0; });
      saveLocal();
      openTicketModal(slot);
    };
    slot.querySelectorAll('[data-tk-inc]').forEach(b => {
      b.onclick = () => {
        const s = cls.students.find(x => x.id === b.dataset.tkInc);
        if (s) { s.tickets = (s.tickets || 0) + 1; saveLocal(); openTicketModal(slot); }
      };
    });
    slot.querySelectorAll('[data-tk-dec]').forEach(b => {
      b.onclick = () => {
        const s = cls.students.find(x => x.id === b.dataset.tkDec);
        if (s) { s.tickets = Math.max(0, (s.tickets || 0) - 1); saveLocal(); openTicketModal(slot); }
      };
    });
  }

  /* ================= TAB 3: CLASS TIMER ================= */
  function renderTimerTab(body) {
    const pct = timerMode === 'countdown' && timerDurationSec > 0
      ? Math.max(0, Math.min(1, timerRemainingSec / timerDurationSec))
      : 1;
    const circ = 2 * Math.PI * 124;
    const danger = timerMode === 'countdown' && timerRemainingSec <= 10 && timerRemainingSec > 0 && timerRunning;
    const presets = [
      { label: '30 giây', sec: 30 }, { label: '1 phút', sec: 60 }, { label: '2 phút', sec: 120 },
      { label: '3 phút', sec: 180 }, { label: '5 phút', sec: 300 }, { label: '10 phút', sec: 600 },
      { label: '15 phút', sec: 900 }, { label: '20 phút', sec: 1200 }
    ];
    body.innerHTML = `
      <div class="cls-card cls-timer-display">
        <div class="cls-row" style="margin-bottom:12px">
          <button type="button" class="cls-btn ${timerMode === 'countdown' ? 'primary' : ''}" id="cls-tm-cd">⏳ Đếm ngược</button>
          <button type="button" class="cls-btn ${timerMode === 'stopwatch' ? 'primary' : ''}" id="cls-tm-sw">⏱️ Bấm giờ</button>
        </div>
        <div class="cls-timer-ring">
          <svg width="280" height="280" viewBox="0 0 280 280">
            <circle cx="140" cy="140" r="124" fill="none" stroke="#e2e8f0" stroke-width="18"></circle>
            <circle id="cls-tm-arc" cx="140" cy="140" r="124" fill="none" stroke="${danger ? '#dc2626' : '#0284c7'}" stroke-width="18" stroke-linecap="round"
              stroke-dasharray="${circ}" stroke-dashoffset="${circ * (1 - pct)}" transform="rotate(-90 140 140)"></circle>
          </svg>
          <div id="cls-tm-text" class="cls-timer-time ${danger ? 'danger' : ''}">${fmtMMSS(timerRemainingSec)}</div>
        </div>
        <div class="cls-row" style="margin-top:16px">
          <button type="button" class="cls-btn amber" id="cls-tm-start" style="font-size:1.05rem;padding:10px 24px">${timerRunning ? '⏸ Tạm dừng (Space)' : '▶ Bắt đầu (Space)'}</button>
          <button type="button" class="cls-btn" id="cls-tm-reset">🔄 Đặt lại (R)</button>
        </div>
        ${timerMode === 'countdown' ? `
          <div class="cls-row" style="margin-top:14px;justify-content:center">
            ${presets.map(p => `<button type="button" class="cls-btn ${timerDurationSec === p.sec ? 'primary' : ''}" data-tm-preset="${p.sec}">${p.label}</button>`).join('')}
          </div>
          <div class="cls-row" style="margin-top:10px">
            <span style="font-size:0.84rem">Tùy chỉnh (phút):</span>
            <input type="number" id="cls-tm-custom" class="cls-input" min="1" max="120" value="${Math.max(1, Math.round(timerDurationSec / 60))}" style="width:74px" />
            <button type="button" class="cls-btn" id="cls-tm-apply">Đặt</button>
          </div>
        ` : ''}
      </div>
    `;
    body.querySelector('#cls-tm-cd').onclick = () => { stopTimer(); timerMode = 'countdown'; timerRemainingSec = timerDurationSec; renderModalBody(); };
    body.querySelector('#cls-tm-sw').onclick = () => { stopTimer(); timerMode = 'stopwatch'; timerRemainingSec = 0; renderModalBody(); };
    body.querySelector('#cls-tm-start').onclick = toggleTimer;
    body.querySelector('#cls-tm-reset').onclick = resetTimer;
    body.querySelectorAll('[data-tm-preset]').forEach(b => {
      b.onclick = () => { stopTimer(); timerDurationSec = Number(b.dataset.tmPreset); timerRemainingSec = timerDurationSec; renderModalBody(); };
    });
    if (body.querySelector('#cls-tm-apply')) {
      body.querySelector('#cls-tm-apply').onclick = () => {
        const m = Math.max(1, Math.min(120, Number(body.querySelector('#cls-tm-custom').value) || 1));
        stopTimer();
        timerDurationSec = m * 60;
        timerRemainingSec = timerDurationSec;
        renderModalBody();
      };
    }
  }

  function stopTimer() {
    timerRunning = false;
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
  }

  function resetTimer() {
    stopTimer();
    timerRemainingSec = timerMode === 'countdown' ? timerDurationSec : 0;
    if (isOpen() && activeTab === 'timer') renderModalBody();
  }

  function toggleTimer() {
    if (timerRunning) {
      stopTimer();
      if (isOpen() && activeTab === 'timer') renderModalBody();
      return;
    }
    if (timerMode === 'countdown' && timerRemainingSec <= 0) timerRemainingSec = timerDurationSec;
    timerRunning = true;
    timerInterval = setInterval(() => {
      if (timerMode === 'countdown') {
        timerRemainingSec -= 1;
        if (timerRemainingSec <= 10 && timerRemainingSec > 0) beep(880, 0.06, 'sine', 0.07);
        if (timerRemainingSec <= 0) {
          timerRemainingSec = 0;
          stopTimer();
          fanfare();
          showToast('⏰ Hết giờ!');
        }
      } else {
        timerRemainingSec += 1;
      }
      updateTimerDom();
    }, 1000);
    if (isOpen() && activeTab === 'timer') renderModalBody();
  }

  function updateTimerDom() {
    if (!overlayEl || !isOpen() || activeTab !== 'timer') return;
    const txt = overlayEl.querySelector('#cls-tm-text');
    const arc = overlayEl.querySelector('#cls-tm-arc');
    if (txt) {
      txt.textContent = fmtMMSS(timerRemainingSec);
      const danger = timerMode === 'countdown' && timerRemainingSec <= 10 && timerRemainingSec > 0;
      txt.classList.toggle('danger', danger);
      if (arc) {
        const circ = 2 * Math.PI * 124;
        const pct = timerMode === 'countdown' && timerDurationSec > 0 ? Math.max(0, timerRemainingSec / timerDurationSec) : 1;
        arc.setAttribute('stroke-dashoffset', String(circ * (1 - pct)));
        arc.setAttribute('stroke', danger ? '#dc2626' : '#0284c7');
      }
    }
    const startBtn = overlayEl.querySelector('#cls-tm-start');
    if (startBtn) startBtn.textContent = timerRunning ? '⏸ Tạm dừng (Space)' : '▶ Bắt đầu (Space)';
  }

  /* ================= TAB 4: GROUP GENERATOR ================= */
  function renderGroupsTab(body) {
    const cls = getActiveClass();
    const present = getPresentStudents(cls);
    body.innerHTML = `
      <div class="cls-card" style="margin-bottom:12px">
        <div class="cls-row" style="justify-content:space-between">
          <div class="cls-row">
            <label style="font-size:0.85rem;font-weight:700">Số nhóm:</label>
            <input type="number" id="cls-grp-num" class="cls-input" min="2" max="12" value="${generatedGroups.length || 4}" style="width:70px" />
            <label style="font-size:0.84rem;display:flex;align-items:center;gap:4px"><input type="checkbox" id="cls-grp-gender" checked /> Cân bằng Nam/Nữ</label>
            <label style="font-size:0.84rem;display:flex;align-items:center;gap:4px"><input type="checkbox" id="cls-grp-roles" checked /> Chọn Nhóm trưởng &amp; Thư kí</label>
            <button type="button" class="cls-btn amber" id="cls-grp-run">🎲 Chia nhóm (${present.length} bạn có mặt)</button>
          </div>
          <div class="cls-row">
            ${generatedGroups.length ? `
              <button type="button" class="cls-btn primary" id="cls-grp-order">🎤 Bốc thứ tự trình bày</button>
              <button type="button" class="cls-btn" id="cls-grp-copy">📋 Sao chép</button>
            ` : ''}
          </div>
        </div>
        ${presentationOrder.length ? `<div style="margin-top:8px;padding:8px 12px;border-radius:8px;background:#fef3c7;color:#78350f;font-size:0.88rem"><b>Thứ tự trình bày:</b> ${presentationOrder.map((g, i) => `${i + 1}. Nhóm ${g}`).join('  →  ')}</div>` : ''}
      </div>
      <div class="cls-groups-grid">
        ${generatedGroups.map((g, i) => `
          <div class="cls-group-card">
            <div class="cls-group-head" style="background:${TEAM_COLORS[i % TEAM_COLORS.length]}">
              <span>Nhóm ${i + 1}</span>
              <span>${g.members.length} bạn</span>
            </div>
            <div class="cls-group-body">
              ${g.members.map(m => `
                <div>• ${esc(m.name)}
                  ${g.leaderId === m.id ? '<span class="cls-badge ticket">👑 Nhóm trưởng</span>' : ''}
                  ${g.secretaryId === m.id ? '<span class="cls-badge called">✍️ Thư kí</span>' : ''}
                </div>
              `).join('')}
            </div>
          </div>
        `).join('') || '<div class="cls-card" style="color:#64748b">Bấm <b>Chia nhóm</b> để tự động chia các học sinh có mặt.</div>'}
      </div>
    `;
    body.querySelector('#cls-grp-run').onclick = () => {
      const k = Math.max(2, Math.min(12, Number(body.querySelector('#cls-grp-num').value) || 4));
      const balGender = body.querySelector('#cls-grp-gender').checked;
      const pickRoles = body.querySelector('#cls-grp-roles').checked;
      const groups = Array.from({ length: k }, () => ({ members: [], leaderId: '', secretaryId: '' }));
      let ordered;
      if (balGender) {
        const males = shuffleCopy(present.filter(s => s.gender === 'Nam'));
        const females = shuffleCopy(present.filter(s => s.gender === 'Nữ'));
        const others = shuffleCopy(present.filter(s => s.gender !== 'Nam' && s.gender !== 'Nữ'));
        ordered = [...females, ...males, ...others];
      } else {
        ordered = shuffleCopy(present);
      }
      ordered.forEach((s, idx) => groups[idx % k].members.push(s));
      if (pickRoles) {
        groups.forEach(g => {
          const sh = shuffleCopy(g.members);
          if (sh[0]) g.leaderId = sh[0].id;
          if (sh[1]) g.secretaryId = sh[1].id;
        });
      }
      generatedGroups = groups;
      presentationOrder = [];
      beep(660, 0.1);
      renderModalBody();
    };
    if (body.querySelector('#cls-grp-order')) {
      body.querySelector('#cls-grp-order').onclick = () => {
        presentationOrder = shuffleCopy(generatedGroups.map((_, i) => i + 1));
        fanfare();
        renderModalBody();
      };
    }
    if (body.querySelector('#cls-grp-copy')) {
      body.querySelector('#cls-grp-copy').onclick = () => {
        const text = generatedGroups.map((g, i) => `Nhóm ${i + 1}:\n` + g.members.map(m => `- ${m.name}${g.leaderId === m.id ? ' (Nhóm trưởng)' : ''}${g.secretaryId === m.id ? ' (Thư kí)' : ''}`).join('\n')).join('\n\n');
        navigator.clipboard.writeText(text).then(() => showToast('📋 Đã sao chép kết quả chia nhóm!'));
      };
    }
  }

  /* ================= TAB 5: TEAM SCOREBOARD ================= */
  function adjustTeamScore(teamIdx, delta) {
    const teams = data.scoreboard.teams;
    const t = teams[teamIdx];
    if (!t) return;
    t.score = Number(t.score || 0) + delta;
    data.scoreboard.history.push({ teamId: t.id, delta, ts: Date.now() });
    if (data.scoreboard.history.length > 40) data.scoreboard.history.shift();
    saveLocal();
    beep(delta > 0 ? 740 : 320, 0.08, 'triangle', 0.08);
    if (isOpen() && activeTab === 'scoreboard') renderModalBody();
  }

  function undoTeamScore() {
    const last = data.scoreboard.history.pop();
    if (!last) { showToast('Không có thao tác để hoàn tác.'); return; }
    const t = data.scoreboard.teams.find(x => x.id === last.teamId);
    if (t) t.score = Number(t.score || 0) - last.delta;
    saveLocal();
    if (isOpen() && activeTab === 'scoreboard') renderModalBody();
  }

  function renderScoreboardTab(body) {
    const teams = data.scoreboard.teams;
    body.innerHTML = `
      <div class="cls-card" style="margin-bottom:12px">
        <div class="cls-row" style="justify-content:space-between">
          <div class="cls-row">
            <button type="button" class="cls-btn primary" id="cls-sc-add">➕ Thêm tổ</button>
            <button type="button" class="cls-btn" id="cls-sc-undo">↩️ Hoàn tác (Ctrl+Z)</button>
            <button type="button" class="cls-btn amber" id="cls-sc-podium">🏆 Bục vinh quang</button>
            <button type="button" class="cls-btn danger" id="cls-sc-reset">🔄 Đặt điểm về 0</button>
          </div>
          <span style="font-size:0.8rem;color:#475569">Phím nhanh: <b>1–${teams.length}</b> (+1) • <b>Shift + 1–${teams.length}</b> (−1)</span>
        </div>
      </div>
      <div class="cls-teams-grid">
        ${teams.map((t, i) => `
          <div class="cls-team-card" style="border-color:${t.color}">
            <div class="cls-team-head" style="background:${t.color}">
              <span data-sc-ren="${i}" style="cursor:pointer" title="Bấm để đổi tên">${esc(t.name)}</span>
              <span style="font-size:0.75rem;opacity:0.9">[${i + 1}]</span>
            </div>
            <div class="cls-team-score">${t.score}</div>
            <div class="cls-team-actions">
              <button type="button" class="cls-btn danger" data-sc-act="${i}:-1">−1</button>
              <button type="button" class="cls-btn emerald" data-sc-act="${i}:1">+1</button>
              <button type="button" class="cls-btn primary" data-sc-act="${i}:2">+2</button>
              <button type="button" class="cls-btn amber" data-sc-act="${i}:5">+5</button>
              ${teams.length > 2 ? `<button type="button" class="cls-btn" data-sc-del="${i}" title="Xóa tổ">✕</button>` : ''}
            </div>
          </div>
        `).join('')}
      </div>
      <div id="cls-podium-slot"></div>
    `;
    body.querySelector('#cls-sc-add').onclick = () => {
      if (teams.length >= 8) { showToast('Tối đa 8 tổ/đội.'); return; }
      const idx = teams.length;
      teams.push({ id: `t_${Date.now().toString(36)}`, name: `Tổ ${idx + 1}`, score: 0, color: TEAM_COLORS[idx % TEAM_COLORS.length] });
      saveLocal();
      renderModalBody();
    };
    body.querySelector('#cls-sc-undo').onclick = undoTeamScore;
    body.querySelector('#cls-sc-reset').onclick = () => {
      if (!confirm('Đặt điểm tất cả các tổ về 0?')) return;
      teams.forEach(t => { t.score = 0; });
      data.scoreboard.history = [];
      saveLocal();
      renderModalBody();
    };
    body.querySelector('#cls-sc-podium').onclick = () => {
      const slot = body.querySelector('#cls-podium-slot');
      const ranked = [...teams].sort((a, b) => b.score - a.score);
      const top = [ranked[1], ranked[0], ranked[2]];
      const heights = ['120px', '170px', '96px'];
      const medals = ['🥈 Hạng 2', '🥇 Hạng 1', '🥉 Hạng 3'];
      fanfare();
      if (window.APP_FUN_FX && window.APP_FUN_FX.burstConfetti) window.APP_FUN_FX.burstConfetti(70);
      slot.innerHTML = `
        <div class="cls-overlay" style="z-index:12200">
          <div class="cls-card" style="width:min(94vw,540px);text-align:center">
            <h2 style="margin:0 0 6px">🏆 Bục vinh quang thi đua</h2>
            <div class="cls-podium">
              ${top.map((t, i) => t ? `<div class="cls-podium-col" style="height:${heights[i]};background:${t.color}"><div>${medals[i]}</div><div style="font-size:1.1rem;margin-top:4px">${esc(t.name)}</div><div style="font-size:1.6rem">${t.score}đ</div></div>` : '').join('')}
            </div>
            <button type="button" class="cls-btn primary" id="cls-pod-close" style="margin-top:14px">Đóng</button>
          </div>
        </div>
      `;
      const ov = slot.querySelector('.cls-overlay');
      ov.onclick = e => { if (e.target === ov) slot.innerHTML = ''; };
      slot.querySelector('#cls-pod-close').onclick = () => { slot.innerHTML = ''; };
    };
    body.querySelectorAll('[data-sc-act]').forEach(b => {
      b.onclick = () => {
        const [i, d] = b.dataset.scAct.split(':').map(Number);
        adjustTeamScore(i, d);
      };
    });
    body.querySelectorAll('[data-sc-ren]').forEach(el => {
      el.onclick = () => {
        const i = Number(el.dataset.scRen);
        const nm = prompt('Đổi tên tổ/đội:', teams[i].name);
        if (nm && nm.trim()) { teams[i].name = nm.trim(); saveLocal(); renderModalBody(); }
      };
    });
    body.querySelectorAll('[data-sc-del]').forEach(b => {
      b.onclick = () => {
        teams.splice(Number(b.dataset.scDel), 1);
        saveLocal();
        renderModalBody();
      };
    });
  }

  /* ================= SLIDE PRESENTER (PROJECTOR MODE) ================= */
  function ensureSlideEl() {
    if (slideEl) return slideEl;
    slideEl = document.createElement('div');
    slideEl.id = 'cls-slide-overlay';
    slideEl.className = 'cls-slide-overlay hidden';
    document.body.appendChild(slideEl);
    return slideEl;
  }

  function openSlidePresenter({ title, questions, onShareQr }) {
    const qs = Array.isArray(questions) ? questions.filter(Boolean) : [];
    if (!qs.length) {
      showToast('⚠️ Bộ đề này chưa có câu hỏi để trình chiếu.');
      return;
    }
    ensureSlideEl();
    stopMiniTimer();
    slideState = {
      open: true,
      title: title || 'Trình chiếu câu hỏi',
      questions: qs,
      idx: 0,
      showAnswer: false,
      onShareQr: typeof onShareQr === 'function' ? onShareQr : null,
      showJump: false,
      showTimer: false,
      showScore: false,
      pickedBanner: '',
      miniTimerSec: 60,
      miniTimerRunning: false,
      miniTimerIv: null
    };
    slideEl.classList.remove('hidden');
    slideEl.style.setProperty('--cls-slide-scale', String(data.settings.slideScale || 1));
    renderSlide();
    if (slideState.stopAmbient) slideState.stopAmbient();
    slideState.stopAmbient = createAmbientBioBg(slideEl);
    // Attempt native fullscreen on laptop/PC
    if (window.innerWidth > 768 && document.documentElement.requestFullscreen && !document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  }

  function closeSlidePresenter() {
    stopMiniTimer();
    if (slideState.stopAmbient) { slideState.stopAmbient(); slideState.stopAmbient = null; }
    slideState.open = false;
    if (slideEl) slideEl.classList.add('hidden');
  }

  function stopMiniTimer() {
    slideState.miniTimerRunning = false;
    if (slideState.miniTimerIv) { clearInterval(slideState.miniTimerIv); slideState.miniTimerIv = null; }
  }

  function formatRichText(text) {
    return esc(text || '').replace(/\n/g, '<br/>');
  }

  function renderSlideQuestionBody(q) {
    const imgs = (q.imageDataUrls && q.imageDataUrls.length) ? q.imageDataUrls : (q.imageDataUrl ? [q.imageDataUrl] : []);
    const tbl = q.tableHtml ? `<div style="overflow-x:auto;margin:10px 0">${q.tableHtml}</div>` : '';
    const imgsHtml = imgs.length ? `<div style="display:flex;gap:10px;flex-wrap:wrap;margin:10px 0">${imgs.map(src => `<img src="${src}" style="max-width:100%;max-height:360px;border-radius:10px;border:1px solid #cbd5e1" alt="Hình minh họa" />`).join('')}</div>` : '';
    return `<div>${formatRichText(q.question || q.stem || '')}</div>${tbl}${imgsHtml}`;
  }

  function renderSlide() {
    if (!slideEl || !slideState.open) return;
    const q = slideState.questions[slideState.idx];
    const total = slideState.questions.length;
    const showAns = slideState.showAnswer;
    const typeLabel = q.type === 'tf' ? 'Phần II • Đúng / Sai'
      : q.type === 'short' ? 'Phần III • Trả lời ngắn'
        : q.type === 'essay' ? 'Phần IV • Tự luận'
          : 'Phần I • Trắc nghiệm';

    let bodyHtml = '';
    if (q.type === 'tf' && Array.isArray(q.statements)) {
      const letters = ['a', 'b', 'c', 'd'];
      bodyHtml = `<div class="cls-slide-opts" style="grid-template-columns:1fr">
        ${q.statements.map((st, i) => {
          const isT = Boolean(st.answer === true || st.answer === 'Đ' || st.isTrue === true);
          return `<div class="cls-slide-opt ${showAns ? (isT ? 'is-correct' : '') : ''}">
            <b>${letters[i] || (i + 1)})</b> ${formatRichText(st.text || st.content || '')}
            ${showAns ? `<span class="cls-badge" style="margin-left:10px;background:${isT ? '#16a34a' : '#dc2626'};color:#fff">${isT ? 'ĐÚNG' : 'SAI'}</span>` : ''}
          </div>`;
        }).join('')}
      </div>`;
    } else if (q.type === 'short' || q.type === 'essay') {
      bodyHtml = showAns
        ? `<div class="cls-slide-explain"><b>✅ ${q.type === 'essay' ? 'Hướng dẫn chấm' : 'Đáp án đúng'}:</b> ${formatRichText(q.answer ?? q.correctAnswer ?? q.rubric ?? '(Chưa có đáp án)')}</div>`
        : `<div style="margin-top:14px;padding:14px;border:2px dashed #94a3b8;border-radius:12px;color:#475569;text-align:center">HS suy nghĩ &amp; trả lời — Bấm <b>Space</b> để hiện ${q.type === 'essay' ? 'hướng dẫn chấm' : 'đáp án'}.</div>`;
    } else if (Array.isArray(q.options)) {
      const letters = ['A', 'B', 'C', 'D'];
      const ansIdx = typeof q.answer === 'number' ? q.answer
        : (typeof q.answerIndex === 'number' ? q.answerIndex
          : letters.indexOf(String(q.answer || q.correctAnswer || '').trim().toUpperCase()));
      bodyHtml = `<div class="cls-slide-opts">
        ${q.options.map((opt, i) => `
          <div class="cls-slide-opt ${showAns && i === ansIdx ? 'is-correct' : ''}">
            <b>${letters[i] || (i + 1)}.</b> ${formatRichText(typeof opt === 'object' ? (opt.text || '') : opt)}
          </div>
        `).join('')}
      </div>`;
    }

    const expText = q.explain || q.explanation || '';
    const explainHtml = (showAns && expText)
      ? `<div class="cls-slide-explain"><b>💡 Giải thích:</b> ${formatRichText(expText)}</div>`
      : '';

    let widgetsHtml = '';
    if (slideState.showJump) {
      widgetsHtml += `<div class="cls-slide-pop" style="width:min(90vw,540px)">
        <div class="cls-row" style="justify-content:space-between;margin-bottom:8px"><b>Chuyển nhanh đến câu:</b><button type="button" class="cls-pin-close" id="cls-sl-close-jump">✕</button></div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          ${slideState.questions.map((_, i) => `<button type="button" class="cls-btn ${i === slideState.idx ? 'primary' : ''}" data-sl-jump="${i}" style="min-width:44px">${i + 1}</button>`).join('')}
        </div>
      </div>`;
    }
    if (slideState.showTimer) {
      widgetsHtml += `<div class="cls-pin-widget cls-pin-timer">
        <div class="cls-row" style="justify-content:space-between;margin-bottom:2px"><span style="font-size:0.76rem;font-weight:800;color:#0369a1">⏱️ ĐỒNG HỒ</span><button type="button" class="cls-pin-close" id="cls-sl-close-timer">✕</button></div>
        <div id="cls-sl-mt" style="font-size:2.3rem;font-weight:900;font-variant-numeric:tabular-nums;color:${slideState.miniTimerSec <= 10 && slideState.miniTimerRunning ? '#dc2626' : '#0f172a'}">${fmtMMSS(slideState.miniTimerSec)}</div>
        <div class="cls-row" style="justify-content:center;gap:4px;margin-top:6px">
          <button type="button" class="cls-btn" data-sl-mset="30" style="padding:3px 7px;font-size:0.76rem">30s</button>
          <button type="button" class="cls-btn" data-sl-mset="60" style="padding:3px 7px;font-size:0.76rem">1p</button>
          <button type="button" class="cls-btn" data-sl-mset="120" style="padding:3px 7px;font-size:0.76rem">2p</button>
          <button type="button" class="cls-btn" data-sl-mset="300" style="padding:3px 7px;font-size:0.76rem">5p</button>
        </div>
        <button type="button" class="cls-btn amber" id="cls-sl-mt-toggle" style="width:100%;margin-top:6px;padding:4px 10px">${slideState.miniTimerRunning ? '⏸ Dừng' : '▶ Bắt đầu'}</button>
      </div>`;
    }
    if (slideState.showScore) {
      widgetsHtml += `<div class="cls-pin-widget cls-pin-score">
        <div class="cls-row" style="justify-content:space-between;margin-bottom:6px"><span style="font-size:0.76rem;font-weight:800;color:#0369a1">🏆 ĐIỂM TỔ (bấm +1)</span><button type="button" class="cls-pin-close" id="cls-sl-close-score">✕</button></div>
        <div style="display:flex;gap:5px;flex-wrap:wrap">
          ${data.scoreboard.teams.map((t, i) => `
            <button type="button" class="cls-btn" data-sl-sc="${i}:1" style="background:${t.color};border-color:${t.color};color:#fff;padding:4px 9px;font-size:0.8rem">
              ${esc(t.name)}: <b>${t.score}</b>
            </button>
          `).join('')}
        </div>
      </div>`;
    }
    if (slideState.pickedBanner) {
      widgetsHtml += `<div class="cls-pin-widget cls-pin-picker">
        <div class="cls-row" style="justify-content:space-between;gap:8px">
          <span>🎯 ${esc(slideState.pickedBanner)}</span>
          <button type="button" class="cls-pin-close" id="cls-sl-close-pick" style="color:#78350f">✕</button>
        </div>
      </div>`;
    }

    const oldCanvas = slideEl.querySelector(':scope > .cls-ambient-canvas');
    slideEl.innerHTML = `
      <div class="cls-slide-topbar">
        <div style="font-weight:800;margin-right:auto">📽️ ${esc(slideState.title)}</div>
        <span class="cls-badge" style="background:#334155;color:#f8fafc;font-size:0.8rem">Câu ${slideState.idx + 1} / ${total}</span>
        <button type="button" class="cls-header-btn" id="cls-sl-bg" title="Bật/tắt nền động ADN">${data.settings.ambientBg === false ? '🌙 Nền tĩnh' : '✨ Nền động'}</button>
        <button type="button" class="cls-header-btn" id="cls-sl-zout" title="Thu nhỏ chữ">A−</button>
        <button type="button" class="cls-header-btn" id="cls-sl-zin" title="Phóng to chữ">A+</button>
        ${slideState.onShareQr ? `<button type="button" class="cls-header-btn" id="cls-sl-qr">📲 QR mở đề</button>` : ''}
        <button type="button" class="cls-header-btn" id="cls-sl-fs">⛶</button>
        <button type="button" class="cls-header-btn cls-close" id="cls-sl-close">✕ Thoát</button>
      </div>
      <div class="cls-slide-main">
        <div class="cls-slide-card">
          <div class="cls-slide-meta">
            <span class="cls-badge" style="background:#dbeafe;color:#1e40af;font-size:0.82rem;padding:4px 10px">${typeLabel}</span>
            ${q.level ? `<span class="cls-badge" style="background:#fef3c7;color:#92400e;font-size:0.82rem;padding:4px 10px">${esc(q.level)}</span>` : ''}
            ${q.topic ? `<span class="cls-badge" style="background:#f1f5f9;color:#334155;font-size:0.82rem;padding:4px 10px">${esc(q.topic)}</span>` : ''}
          </div>
          <div class="cls-slide-q">Câu ${slideState.idx + 1}. ${renderSlideQuestionBody(q)}</div>
          ${bodyHtml}
          ${explainHtml}
        </div>
      </div>
      ${widgetsHtml}
      <div class="cls-slide-dock">
        <button type="button" class="cls-btn" id="cls-sl-prev" ${slideState.idx === 0 ? 'disabled' : ''}>◀ Trước</button>
        <button type="button" class="cls-btn ${slideState.showJump ? 'primary' : ''}" id="cls-sl-jump-btn">${slideState.idx + 1} / ${total}</button>
        <button type="button" class="cls-btn" id="cls-sl-next" ${slideState.idx >= total - 1 ? 'disabled' : ''}>Sau ▶</button>
        <button type="button" class="cls-btn amber" id="cls-sl-ans">${showAns ? '🙈 Ẩn đáp án' : '👁️ Đáp án (Space)'}</button>
        <button type="button" class="cls-btn ${slideState.showTimer ? 'primary' : ''}" id="cls-sl-timer-btn">⏱️ ${slideState.miniTimerRunning ? fmtMMSS(slideState.miniTimerSec) : 'Đồng hồ'}</button>
        <button type="button" class="cls-btn ${slideState.pickedBanner ? 'primary' : ''}" id="cls-sl-pick-btn">🎯 Gọi tên</button>
        <button type="button" class="cls-btn ${slideState.showScore ? 'primary' : ''}" id="cls-sl-score-btn">🏆 Điểm tổ</button>
      </div>
    `;
    if (oldCanvas) slideEl.insertBefore(oldCanvas, slideEl.firstChild);

    slideEl.querySelector('#cls-sl-close').onclick = closeSlidePresenter;
    slideEl.querySelector('#cls-sl-fs').onclick = toggleFs;
    slideEl.querySelector('#cls-sl-bg').onclick = () => {
      data.settings.ambientBg = data.settings.ambientBg === false ? true : false;
      saveLocal();
      if (slideState.stopAmbient) slideState.stopAmbient();
      slideState.stopAmbient = createAmbientBioBg(slideEl);
      renderSlide();
    };
    slideEl.querySelector('#cls-sl-zout').onclick = () => {
      data.settings.slideScale = Math.max(0.75, Math.round(((data.settings.slideScale || 1) - 0.1) * 10) / 10);
      saveLocal();
      slideEl.style.setProperty('--cls-slide-scale', String(data.settings.slideScale));
    };
    slideEl.querySelector('#cls-sl-zin').onclick = () => {
      data.settings.slideScale = Math.min(1.6, Math.round(((data.settings.slideScale || 1) + 0.1) * 10) / 10);
      saveLocal();
      slideEl.style.setProperty('--cls-slide-scale', String(data.settings.slideScale));
    };
    if (slideEl.querySelector('#cls-sl-qr')) {
      slideEl.querySelector('#cls-sl-qr').onclick = () => {
        const fn = slideState.onShareQr;
        if (fn) fn();
      };
    }
    slideEl.querySelector('#cls-sl-prev').onclick = () => { if (slideState.idx > 0) { slideState.idx--; slideState.showAnswer = false; renderSlide(); } };
    slideEl.querySelector('#cls-sl-next').onclick = () => { if (slideState.idx < total - 1) { slideState.idx++; slideState.showAnswer = false; renderSlide(); } };
    slideEl.querySelector('#cls-sl-ans').onclick = () => { slideState.showAnswer = !slideState.showAnswer; renderSlide(); };
    slideEl.querySelector('#cls-sl-jump-btn').onclick = () => { slideState.showJump = !slideState.showJump; renderSlide(); };
    slideEl.querySelector('#cls-sl-timer-btn').onclick = () => { slideState.showTimer = !slideState.showTimer; renderSlide(); };
    slideEl.querySelector('#cls-sl-score-btn').onclick = () => { slideState.showScore = !slideState.showScore; renderSlide(); };
    if (slideEl.querySelector('#cls-sl-close-jump')) slideEl.querySelector('#cls-sl-close-jump').onclick = () => { slideState.showJump = false; renderSlide(); };
    if (slideEl.querySelector('#cls-sl-close-timer')) slideEl.querySelector('#cls-sl-close-timer').onclick = () => { slideState.showTimer = false; renderSlide(); };
    if (slideEl.querySelector('#cls-sl-close-score')) slideEl.querySelector('#cls-sl-close-score').onclick = () => { slideState.showScore = false; renderSlide(); };
    if (slideEl.querySelector('#cls-sl-close-pick')) slideEl.querySelector('#cls-sl-close-pick').onclick = () => { slideState.pickedBanner = ''; renderSlide(); };
    slideEl.querySelector('#cls-sl-pick-btn').onclick = () => {
      const list = getEligibleForPicker();
      const cls = getActiveClass();
      if (!list.length) { showToast('Đã gọi hết lớp! Mở Công cụ lớp để làm mới lượt.'); return; }
      const pick = list[Math.floor(Math.random() * list.length)];
      if (data.settings.noRepeat && cls) {
        const arr = data.calledIdsByClass[cls.id] || [];
        if (!arr.includes(pick.id)) arr.push(pick.id);
        data.calledIdsByClass[cls.id] = arr;
        saveLocal();
      }
      fanfare();
      slideState.pickedBanner = `Mời: ${pick.name}${cls ? ` (${cls.name})` : ''}`;
      renderSlide();
    };

    slideEl.querySelectorAll('[data-sl-jump]').forEach(b => {
      b.onclick = () => { slideState.idx = Number(b.dataset.slJump); slideState.showAnswer = false; slideState.showJump = false; renderSlide(); };
    });
    slideEl.querySelectorAll('[data-sl-mset]').forEach(b => {
      b.onclick = () => { stopMiniTimer(); slideState.miniTimerSec = Number(b.dataset.slMset); renderSlide(); };
    });
    if (slideEl.querySelector('#cls-sl-mt-toggle')) {
      slideEl.querySelector('#cls-sl-mt-toggle').onclick = () => {
        if (slideState.miniTimerRunning) {
          stopMiniTimer();
        } else {
          if (slideState.miniTimerSec <= 0) slideState.miniTimerSec = 60;
          slideState.miniTimerRunning = true;
          slideState.miniTimerIv = setInterval(() => {
            slideState.miniTimerSec -= 1;
            if (slideState.miniTimerSec <= 5 && slideState.miniTimerSec > 0) beep(880, 0.06);
            if (slideState.miniTimerSec <= 0) {
              slideState.miniTimerSec = 0;
              stopMiniTimer();
              fanfare();
              showToast('⏰ Hết giờ!');
            }
            const mt = slideEl && slideEl.querySelector('#cls-sl-mt');
            if (mt) mt.textContent = fmtMMSS(slideState.miniTimerSec);
            const btn = slideEl && slideEl.querySelector('#cls-sl-timer-btn');
            if (btn) btn.textContent = `⏱️ ${slideState.miniTimerRunning ? fmtMMSS(slideState.miniTimerSec) : 'Đồng hồ'}`;
          }, 1000);
        }
        renderSlide();
      };
    }
    slideEl.querySelectorAll('[data-sl-sc]').forEach(b => {
      b.onclick = () => {
        const [i, d] = b.dataset.slSc.split(':').map(Number);
        adjustTeamScore(i, d);
        const t = data.scoreboard.teams[i];
        showToast(`🏆 ${t.name}: ${t.score} điểm (+${d})`);
        renderSlide();
      };
    });
  }

  /* ================= GLOBAL HOTKEYS ================= */
  document.addEventListener('keydown', e => {
    const tag = (e.target && e.target.tagName) || '';
    const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable);

    // Ctrl+K opens classroom tools for Teacher/Admin
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      const btn = document.getElementById('btn-classroom-tools');
      if (btn && btn.offsetParent !== null) {
        e.preventDefault();
        open();
      }
      return;
    }

    if (slideState.open) {
      if (e.key === 'Escape') { e.preventDefault(); closeSlidePresenter(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); if (slideState.idx < slideState.questions.length - 1) { slideState.idx++; slideState.showAnswer = false; renderSlide(); } }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); if (slideState.idx > 0) { slideState.idx--; slideState.showAnswer = false; renderSlide(); } }
      else if (e.key === ' ' && !typing) { e.preventDefault(); slideState.showAnswer = !slideState.showAnswer; renderSlide(); }
      return;
    }

    if (!isOpen() || typing) return;
    if (e.key === 'Escape') { close(); return; }
    if (e.key.toLowerCase() === 'f') { toggleFs(); return; }
    if (activeTab === 'picker' && e.key === ' ') {
      e.preventDefault();
      const pm = data.settings.pickerMode || 'wheel';
      if (pm === 'wheel') spinWheel();
      else if (pm === 'ducks') startDuckRace();
      else pickRandomCard();
    } else if (activeTab === 'timer') {
      if (e.key === ' ') { e.preventDefault(); toggleTimer(); }
      else if (e.key.toLowerCase() === 'r') { e.preventDefault(); resetTimer(); }
    } else if (activeTab === 'scoreboard') {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undoTeamScore(); }
      else if (/^[1-8]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx < data.scoreboard.teams.length) adjustTeamScore(idx, e.shiftKey ? -1 : 1);
      }
    }
  });

  function getSharedApi() {
    return {
      getTeams: () => data.scoreboard.teams,
      adjustTeamScore,
      pickRandomStudent: () => {
        const list = getEligibleForPicker();
        const cls = getActiveClass();
        if (!list.length) return null;
        const pick = list[Math.floor(Math.random() * list.length)];
        if (data.settings.noRepeat && cls) {
          const arr = data.calledIdsByClass[cls.id] || [];
          if (!arr.includes(pick.id)) arr.push(pick.id);
          data.calledIdsByClass[cls.id] = arr;
          saveLocal();
        }
        return { ...pick, className: cls ? cls.name : '' };
      },
      beep,
      fanfare,
      showToast,
      createAmbientBioBg
    };
  }

  function getSeatingApi() {
    return {
      getActiveClass,
      getSeatingMap: () => {
        if (!data.seatingByClass || typeof data.seatingByClass !== 'object') data.seatingByClass = {};
        return data.seatingByClass;
      },
      save: saveLocal,
      beep,
      showToast
    };
  }

  function getJournalApi() {
    return {
      getClasses: () => data.classes || [],
      getActiveClass,
      getJournalList: () => {
        if (!Array.isArray(data.journal)) data.journal = [];
        return data.journal;
      },
      save: saveLocal,
      beep,
      showToast
    };
  }

  window.APP_CLASSROOM_TOOLS = {
    open,
    close,
    openSlidePresenter,
    closeSlidePresenter,
    getSharedApi,
    getSeatingApi,
    getJournalApi
  };
})();
