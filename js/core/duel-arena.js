/* =====================================================================
 * APP_DUEL_ARENA — Đấu trường Sinh học 2.0 (Thách đấu trực tuyến & Thưởng/Phạt XP)
 *   - Tái sử dụng collection hub_duels sẵn có (KHÔNG cần đổi Firestore Rules!)
 *   - Sảnh Online: heartbeat mỗi 45s + danh sách bạn đang online
 *   - Lời mời thách đấu thời gian thực + nút Chấp nhận / Bỏ qua
 *   - Mức cược XP: Giao hữu (+15/0), Cân sức (+30/-10), Cao thủ (+50/-20)
 *   - Giới hạn chống spam: 5 lượt/ngày • tối đa 2 lượt/đối thủ/ngày
 *   - VS Card, đếm ngược 3-2-1, thanh tiến độ so kè trực tiếp & thông báo người thắng toàn hệ thống
 * ===================================================================== */
(function () {
  const LIMITS_KEY = 'sh12_duel_limits_v1';
  const HISTORY_KEY = 'sh12_duel_history_v1';
  const SEEN_WIN_KEY = 'sh12_duel_seen_wins_v1';
  const MAX_DUELS_PER_DAY = 5;
  const MAX_SAME_OPPONENT_PER_DAY = 2;

  const STAKES = [
    { id: 'friendly', label: 'Giao hữu', winXp: 15, loseXp: 0, desc: 'An toàn • Không trừ XP' },
    { id: 'balanced', label: 'Cân sức', winXp: 30, loseXp: 10, desc: 'Thắng +30 / Thua −10 XP' },
    { id: 'pro', label: 'Cao thủ', winXp: 50, loseXp: 20, desc: 'Thắng +50 / Thua −20 XP' }
  ];

  let overlayEl = null;
  let activeTab = 'online'; // 'online' | 'history'
  let selectedStake = STAKES[1];
  let selectedTopic = 'all';
  let onlineList = [];
  let pollIv = null;
  let heartbeatIv = null;
  let roomPollIv = null;

  let match = null; // current live duel session

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function getMe() {
    const stu = window.APP_STUDENT ? window.APP_STUDENT.getActiveProfile() : null;
    if (!stu || !stu.nickname) return null;
    const rawKey = String(stu.id || stu.nickname).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) || 'player';
    return {
      key: rawKey,
      name: String(stu.nickname).slice(0, 28),
      xp: Number(stu.xp) || 0,
      level: Number(stu.level) || 1
    };
  }

  function getLimits() {
    try {
      const raw = localStorage.getItem(LIMITS_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      if (parsed.date !== todayKey()) {
        return { date: todayKey(), total: 0, byOpponent: {}, winStreak: Number(parsed.winStreak) || 0 };
      }
      return { date: todayKey(), total: Number(parsed.total) || 0, byOpponent: parsed.byOpponent || {}, winStreak: Number(parsed.winStreak) || 0 };
    } catch (e) {
      return { date: todayKey(), total: 0, byOpponent: {}, winStreak: 0 };
    }
  }

  function saveLimits(l) {
    try { localStorage.setItem(LIMITS_KEY, JSON.stringify(l)); } catch (e) {}
  }

  function getHistory() {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function pushHistory(item) {
    const arr = getHistory();
    arr.unshift(item);
    try { localStorage.setItem(HISTORY_KEY, JSON.stringify(arr.slice(0, 30))); } catch (e) {}
  }

  function getSeenWins() {
    try {
      const raw = localStorage.getItem(SEEN_WIN_KEY);
      return new Set(raw ? JSON.parse(raw) : []);
    } catch (e) {
      return new Set();
    }
  }

  function markWinSeen(id) {
    const s = getSeenWins();
    s.add(id);
    const tail = [...s].slice(-40);
    try { localStorage.setItem(SEEN_WIN_KEY, JSON.stringify(tail)); } catch (e) {}
  }

  function playSfx(type) {
    if (window.APP_FUN_FX && type === 'win' && window.APP_FUN_FX.burstConfetti) window.APP_FUN_FX.burstConfetti(80);
    const ct = window.APP_CLASSROOM_TOOLS && window.APP_CLASSROOM_TOOLS.getSharedApi && window.APP_CLASSROOM_TOOLS.getSharedApi();
    if (!ct) return;
    if (type === 'win') ct.fanfare();
    else if (type === 'correct') ct.beep(780, 0.09, 'triangle', 0.09);
    else if (type === 'wrong') ct.beep(260, 0.16, 'sawtooth', 0.08);
    else if (type === 'tick') ct.beep(620, 0.07, 'sine', 0.07);
    else if (type === 'go') ct.beep(980, 0.18, 'triangle', 0.1);
  }

  function showWinnerBanner(msg) {
    const existing = document.querySelector('.da-winner-banner');
    if (existing) existing.remove();
    const el = document.createElement('div');
    el.className = 'da-winner-banner';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => { if (el.parentNode) el.remove(); }, 6500);
  }

  /* ================= FIRESTORE REALTIME VIA hub_duels ================= */
  function canCloud() {
    return Boolean(window.APP_CLOUD && window.APP_CLOUD.isReady && window.APP_CLOUD.isReady() && window.firebase && firebase.firestore);
  }

  function db() {
    return firebase.firestore();
  }

  async function sendPresenceHeartbeat() {
    const me = getMe();
    if (!me || !canCloud()) return;
    try {
      await db().collection('hub_duels').doc(`online_${me.key}`).set({
        duelId: `online_${me.key}`,
        seed: 'presence',
        count: 0,
        kind: 'presence',
        playerKey: me.key,
        nickname: me.name,
        level: me.level,
        xp: me.xp,
        createdMs: Date.now(),
        updatedMs: Date.now()
      }, { merge: true });
    } catch (e) {}
  }

  async function fetchOnlineAndEvents() {
    const me = getMe();
    if (!canCloud()) return;
    const now = Date.now();
    try {
      const snap = await db().collection('hub_duels').orderBy('updatedMs', 'desc').limit(40).get();
      const players = [];
      const seenWins = getSeenWins();
      snap.forEach(doc => {
        const d = doc.data() || {};
        if (d.kind === 'presence' && (now - Number(d.updatedMs || d.createdMs || 0)) < 3 * 60 * 1000) {
          if (!me || d.playerKey !== me.key) players.push(d);
        }
        if (d.kind === 'invite' && me && d.toKey === me.key && d.status === 'pending' && (now - Number(d.createdMs || 0)) < 90 * 1000) {
          if (!document.querySelector(`[data-da-inv-id="${d.duelId}"]`)) showIncomingInvite(d);
        }
        if (d.kind === 'broadcast' && !seenWins.has(d.duelId) && (now - Number(d.createdMs || 0)) < 5 * 60 * 1000) {
          markWinSeen(d.duelId);
          showWinnerBanner(d.message || `🏆 ${d.winnerName} vừa chiến thắng tại Đấu trường Sinh học!`);
        }
      });
      onlineList = players;
      if (isOpen() && !match && activeTab === 'online') render();
    } catch (e) {}
  }

  function showIncomingInvite(inv) {
    const old = document.querySelector('.da-invite-modal');
    if (old) old.remove();
    const box = document.createElement('div');
    box.className = 'da-invite-modal';
    box.setAttribute('data-da-inv-id', inv.duelId);
    box.innerHTML = `
      <div style="font-weight:900;font-size:1.05rem;color:#c2410c;margin-bottom:4px">⚔️ LỜI MỜI THÁCH ĐẤU ONLINE!</div>
      <div style="font-size:0.9rem;margin-bottom:10px">
        <b>${esc(inv.fromName)}</b> (Lv.${inv.fromLevel || 1}) rủ bạn đấu <b>${inv.count || 6} câu</b><br/>
        Mức cược: <b>+${inv.stakeWin || 15} / −${inv.stakeLose || 0} XP</b>
      </div>
      <div style="display:flex;gap:8px">
        <button type="button" class="cls-btn emerald" id="da-inv-accept" style="flex:1">🔥 Chấp nhận</button>
        <button type="button" class="cls-btn danger" id="da-inv-decline">Bỏ qua</button>
      </div>
    `;
    document.body.appendChild(box);
    playSfx('tick');
    box.querySelector('#da-inv-decline').onclick = async () => {
      box.remove();
      try { await db().collection('hub_duels').doc(inv.duelId).set({ status: 'declined', updatedMs: Date.now() }, { merge: true }); } catch (e) {}
    };
    box.querySelector('#da-inv-accept').onclick = async () => {
      box.remove();
      try { await db().collection('hub_duels').doc(inv.duelId).set({ status: 'accepted', updatedMs: Date.now() }, { merge: true }); } catch (e) {}
      startMatch({
        duelId: inv.duelId,
        seed: inv.seed,
        topicId: inv.topicId || 'all',
        count: Number(inv.count) || 6,
        oppKey: inv.fromKey,
        oppName: inv.fromName,
        oppLevel: inv.fromLevel || 1,
        stakeWin: Number(inv.stakeWin) || 15,
        stakeLose: Number(inv.stakeLose) || 0,
        isCreator: false
      });
    };
  }

  async function challengePlayer(target) {
    const me = getMe();
    if (!me) { alert('Hãy đặt tên học sinh trước khi thách đấu!'); return; }
    const lim = getLimits();
    if (lim.total >= MAX_DUELS_PER_DAY) {
      alert(`Hôm nay bạn đã dùng hết ${MAX_DUELS_PER_DAY}/${MAX_DUELS_PER_DAY} lượt thách đấu. Quay lại vào ngày mai nhé!`);
      return;
    }
    const oppCount = Number(lim.byOpponent[target.playerKey] || 0);
    if (oppCount >= MAX_SAME_OPPONENT_PER_DAY) {
      alert(`Hôm nay bạn đã thách đấu ${target.nickname} tối đa ${MAX_SAME_OPPONENT_PER_DAY} lần. Hãy chọn đối thủ khác nhé!`);
      return;
    }
    const seed = `dl_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const duelId = `inv_${seed}`;
    if (canCloud()) {
      try {
        await db().collection('hub_duels').doc(duelId).set({
          duelId,
          seed,
          count: 6,
          topicId: selectedTopic,
          kind: 'invite',
          status: 'pending',
          fromKey: me.key,
          fromName: me.name,
          fromLevel: me.level,
          toKey: target.playerKey,
          toName: target.nickname,
          stakeWin: selectedStake.winXp,
          stakeLose: selectedStake.loseXp,
          createdMs: Date.now(),
          updatedMs: Date.now()
        });
      } catch (e) {}
    }
    startMatch({
      duelId,
      seed,
      topicId: selectedTopic,
      count: 6,
      oppKey: target.playerKey,
      oppName: target.nickname,
      oppLevel: target.level || 1,
      stakeWin: selectedStake.winXp,
      stakeLose: selectedStake.loseXp,
      isCreator: true
    });
  }

  /* ================= MATCH ENGINE (VS -> 3-2-1 -> PLAY -> RESULT) ================= */
  function ensureOverlay() {
    if (overlayEl) return overlayEl;
    overlayEl = document.createElement('div');
    overlayEl.id = 'da-overlay';
    overlayEl.className = 'da-overlay hidden';
    document.body.appendChild(overlayEl);
    return overlayEl;
  }

  function isOpen() {
    return Boolean(overlayEl && !overlayEl.classList.contains('hidden'));
  }

  function open() {
    ensureOverlay();
    overlayEl.classList.remove('hidden');
    activeTab = 'online';
    match = null;
    sendPresenceHeartbeat();
    fetchOnlineAndEvents();
    render();
  }

  function close() {
    if (roomPollIv) { clearInterval(roomPollIv); roomPollIv = null; }
    match = null;
    if (overlayEl) overlayEl.classList.add('hidden');
  }

  function startMatch(cfg) {
    const me = getMe();
    if (!me) return;
    const ch = window.APP_CHALLENGE;
    const STU = window.APP_STUDENT;
    const curGrade = Number(cfg.grade) || (STU && STU.getGrade ? Number(STU.getGrade()) : 12);
    const qSet = ch && ch.generateChallengeSet
      ? ch.generateChallengeSet({ topicId: cfg.topicId || 'all', count: cfg.count || 6, seed: cfg.seed, grade: curGrade })
      : [];
    if (!qSet.length) {
      alert('Không tạo được bộ câu hỏi thách đấu.');
      return;
    }

    // Track daily limit
    const lim = getLimits();
    lim.total += 1;
    lim.byOpponent[cfg.oppKey] = (Number(lim.byOpponent[cfg.oppKey]) || 0) + 1;
    saveLimits(lim);

    ensureOverlay();
    overlayEl.classList.remove('hidden');
    match = {
      ...cfg,
      me,
      questions: qSet,
      phase: 'countdown', // countdown | play | done
      countdown: 3,
      idx: 0,
      myScore: 0,
      oppScore: 0,
      oppDone: false,
      oppSec: 0,
      startedMs: 0,
      elapsedSec: 0,
      answered: false,
      lastPicked: null,
      resultText: '',
      xpDelta: 0
    };
    render();

    const cdIv = setInterval(() => {
      if (!match || match.phase !== 'countdown') { clearInterval(cdIv); return; }
      match.countdown -= 1;
      if (match.countdown > 0) {
        playSfx('tick');
        render();
      } else {
        clearInterval(cdIv);
        playSfx('go');
        match.phase = 'play';
        match.startedMs = Date.now();
        startRoomSync();
        render();
      }
    }, 900);
  }

  function startRoomSync() {
    if (roomPollIv) clearInterval(roomPollIv);
    if (!canCloud()) return;
    roomPollIv = setInterval(async () => {
      if (!match) { clearInterval(roomPollIv); roomPollIv = null; return; }
      try {
        const snap = await db().collection('hub_duels').doc(match.duelId).get();
        if (!snap.exists) return;
        const d = snap.data() || {};
        const key = match.isCreator ? 'opp' : 'creator';
        if (d[`${key}Score`] !== undefined) {
          match.oppScore = Number(d[`${key}Score`]) || 0;
          match.oppDone = Boolean(d[`${key}Done`]);
          match.oppSec = Number(d[`${key}Sec`]) || 0;
          if (match.phase === 'play' || match.phase === 'done') renderProgressOnly();
        }
      } catch (e) {}
    }, 2500);
  }

  async function pushMyProgress(done) {
    if (!match || !canCloud()) return;
    const prefix = match.isCreator ? 'creator' : 'opp';
    try {
      await db().collection('hub_duels').doc(match.duelId).set({
        duelId: match.duelId,
        seed: match.seed,
        count: match.questions.length,
        createdMs: match.startedMs || Date.now(),
        updatedMs: Date.now(),
        [`${prefix}Score`]: match.myScore,
        [`${prefix}Done`]: Boolean(done),
        [`${prefix}Sec`]: match.elapsedSec
      }, { merge: true });
    } catch (e) {}
  }

  function renderProgressOnly() {
    if (!overlayEl || !match) return;
    const el = overlayEl.querySelector('#da-opp-prog');
    if (el) {
      el.textContent = `${match.oppName}: ${match.oppScore}/${match.questions.length}${match.oppDone ? ` (Xong • ${match.oppSec}s)` : ' (Đang đấu...)'}`;
    }
    const bar = overlayEl.querySelector('#da-opp-bar');
    if (bar) bar.style.width = `${Math.round((match.oppScore / match.questions.length) * 100)}%`;
  }

  async function finishMatch() {
    if (!match) return;
    match.phase = 'done';
    match.elapsedSec = Math.max(1, Math.round((Date.now() - match.startedMs) / 1000));
    await pushMyProgress(true);
    if (roomPollIv) { clearInterval(roomPollIv); roomPollIv = null; }

    // Compare against opponent score if finished, else simulated benchmark based on time/accuracy
    const total = match.questions.length;
    const oppTarget = match.oppDone ? match.oppScore : Math.max(1, Math.min(total, Math.round(total * 0.65)));
    const oppSecTarget = match.oppDone ? match.oppSec : Math.round(total * 11);
    const won = match.myScore > oppTarget || (match.myScore === oppTarget && match.elapsedSec < oppSecTarget);
    const draw = match.myScore === oppTarget && match.elapsedSec === oppSecTarget;

    const lim = getLimits();
    let xpDelta = 0;
    if (won) {
      lim.winStreak = (lim.winStreak || 0) + 1;
      const streakBonus = lim.winStreak >= 3 ? 10 : lim.winStreak === 2 ? 5 : 0;
      xpDelta = match.stakeWin + streakBonus;
      match.resultText = `🏆 CHIẾN THẮNG!${streakBonus ? ` (Chuỗi ${lim.winStreak} 🔥 +${streakBonus}XP)` : ''}`;
      playSfx('win');
    } else if (draw) {
      xpDelta = 5;
      match.resultText = '🤝 HÒA NHAU! (+5 XP khích lệ)';
      playSfx('correct');
    } else {
      lim.winStreak = 0;
      const curXp = Number(match.me.xp) || 0;
      xpDelta = -Math.min(curXp, match.stakeLose);
      match.resultText = xpDelta < 0 ? `💪 THUA SÁT NÚT! (${xpDelta} XP)` : '💪 THUA SÁT NÚT! (Khiên bảo vệ 0 XP)';
      playSfx('wrong');
    }
    match.xpDelta = xpDelta;
    saveLimits(lim);

    // Apply XP safely via APP_STUDENT
    if (window.APP_STUDENT && xpDelta !== 0) {
      const stu = window.APP_STUDENT.getActiveProfile();
      if (stu) {
        stu.xp = Math.max(0, (Number(stu.xp) || 0) + xpDelta);
        if (window.APP_STUDENT.saveProfile) window.APP_STUDENT.saveProfile(stu);
      }
    }

    pushHistory({
      at: new Date().toLocaleString('vi-VN'),
      oppName: match.oppName,
      myScore: match.myScore,
      oppScore: oppTarget,
      total,
      elapsedSec: match.elapsedSec,
      outcome: won ? 'Thắng' : draw ? 'Hòa' : 'Thua',
      xpDelta
    });

    // Broadcast winner banner to all online players!
    if (won && canCloud()) {
      const bId = `win_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
      const msg = `🏆 ${match.me.name} vừa thắng ${match.oppName} (${match.myScore}/${total} • ${match.elapsedSec}s • +${xpDelta} XP) tại Đấu trường Sinh học!`;
      markWinSeen(bId);
      showWinnerBanner(msg);
      try {
        await db().collection('hub_duels').doc(bId).set({
          duelId: bId,
          seed: 'broadcast',
          count: total,
          kind: 'broadcast',
          winnerName: match.me.name,
          message: msg,
          createdMs: Date.now(),
          updatedMs: Date.now()
        });
      } catch (e) {}
    }

    render();
  }

  function render() {
    if (!overlayEl) return;
    const me = getMe();
    const lim = getLimits();
    const remain = Math.max(0, MAX_DUELS_PER_DAY - lim.total);

    if (match) {
      if (match.phase === 'countdown') {
        overlayEl.innerHTML = `
          <div class="da-topbar"><div style="font-weight:900">⚔️ Đấu trường Sinh học — Chuẩn bị chiến đấu</div></div>
          <div class="da-main">
            <div class="da-panel">
              <div class="da-vs-banner">
                <div><div style="font-size:2rem">🧬</div><div style="font-size:1.2rem;font-weight:900">${esc(match.me.name)}</div><div>Lv.${match.me.level}</div></div>
                <div class="da-vs-badge">VS</div>
                <div><div style="font-size:2rem">🔥</div><div style="font-size:1.2rem;font-weight:900">${esc(match.oppName)}</div><div>Lv.${match.oppLevel}</div></div>
              </div>
              <div style="text-align:center;font-weight:700;color:#475569">Mức cược: <b>+${match.stakeWin} / −${match.stakeLose} XP</b> • ${match.questions.length} câu</div>
              <div class="da-countdown">${match.countdown}</div>
            </div>
          </div>`;
        return;
      }

      if (match.phase === 'done') {
        const badges = [];
        if (match.myScore === match.questions.length) badges.push('🎯 Bách Phát Bách Trúng');
        if (match.elapsedSec <= match.questions.length * 7) badges.push('⚡ Thần Tốc');
        if (lim.winStreak >= 2) badges.push(`🔥 Chuỗi thắng x${lim.winStreak}`);
        overlayEl.innerHTML = `
          <div class="da-topbar"><div style="font-weight:900">⚔️ Kết quả đối đầu</div><button type="button" class="cls-header-btn cls-close" id="da-done-close" style="margin-left:auto">✕ Đóng</button></div>
          <div class="da-main">
            <div class="da-panel" style="text-align:center">
              <h2 style="margin:0 0 8px;font-size:1.7rem">${esc(match.resultText)}</h2>
              <div class="da-vs-banner">
                <div><div style="font-size:1.1rem;font-weight:800">${esc(match.me.name)}</div><div style="font-size:2.4rem;font-weight:900">${match.myScore}/${match.questions.length}</div><div>${match.elapsedSec}s</div></div>
                <div class="da-vs-badge">VS</div>
                <div><div style="font-size:1.1rem;font-weight:800">${esc(match.oppName)}</div><div style="font-size:2.4rem;font-weight:900">${match.oppDone ? `${match.oppScore}/${match.questions.length}` : '—'}</div><div>${match.oppDone ? `${match.oppSec}s` : 'Đang đấu / Mốc chuẩn'}</div></div>
              </div>
              <div style="font-size:1.2rem;font-weight:900;color:${match.xpDelta >= 0 ? '#059669' : '#dc2626'};margin-bottom:10px">
                Biến động XP: ${match.xpDelta >= 0 ? `+${match.xpDelta}` : match.xpDelta} XP
              </div>
              ${badges.length ? `<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-bottom:14px">${badges.map(b => `<span class="cls-badge ticket" style="font-size:0.86rem;padding:4px 10px">${b}</span>`).join('')}</div>` : ''}
              <div class="cls-row" style="justify-content:center">
                <button type="button" class="cls-btn amber" id="da-rematch">🔥 Tái đấu</button>
                <button type="button" class="cls-btn primary" id="da-back-lobby">Về Sảnh Online</button>
              </div>
            </div>
          </div>`;
        overlayEl.querySelector('#da-done-close').onclick = close;
        overlayEl.querySelector('#da-back-lobby').onclick = () => { match = null; render(); };
        overlayEl.querySelector('#da-rematch').onclick = () => {
          challengePlayer({ playerKey: match.oppKey, nickname: match.oppName, level: match.oppLevel });
        };
        return;
      }

      // PLAY phase (tương thích đầy đủ mọi dạng câu từ APP_CHALLENGE: prompt, options {value,label}, 2-8 lựa chọn, Đ/S, số/ngắn, hình minh họa SVG)
      const q = match.questions[match.idx] || {};
      const chApi = window.APP_CHALLENGE;
      const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
      const hasOpts = Array.isArray(q.options) && q.options.length > 0;
      const promptHtml = q.prompt || q.question || q.stem || 'Đang tải nội dung câu hỏi...';
      const visHtml = (chApi && chApi.renderVisualHtml) ? chApi.renderVisualHtml(q) : '';
      const qKindLabel = q.kindLabel ? `<span class="cls-badge" style="background:#e0f2fe;color:#0369a1;margin-bottom:8px;display:inline-block">${esc(q.kindLabel)}${q.topicTitle ? ` • ${esc(q.topicTitle)}` : ''}</span>` : '';

      const advanceAfter = delayMs => {
        setTimeout(() => {
          if (!match || match.phase !== 'play') return;
          if (match.idx < match.questions.length - 1) {
            match.idx += 1;
            match.answered = false;
            match.lastPicked = null;
            match.lastCorrect = null;
            match.lastUserText = '';
            render();
          } else {
            finishMatch();
          }
        }, delayMs);
      };

      const submitAnswer = (userVal, displayVal) => {
        if (match.answered) return;
        match.answered = true;
        match.lastPicked = userVal;
        match.lastUserText = displayVal !== undefined ? displayVal : String(userVal ?? '');
        let ok = false;
        if (chApi && typeof chApi.gradeQuestion === 'function') {
          const gRes = chApi.gradeQuestion(q, userVal);
          ok = Boolean(gRes && gRes.isCorrect);
        } else {
          ok = String(userVal).trim().toLowerCase() === String(q.correctValue ?? q.answer ?? '').trim().toLowerCase();
        }
        match.lastCorrect = ok;
        if (ok) { match.myScore += 1; playSfx('correct'); }
        else playSfx('wrong');
        pushMyProgress(false);
        render();
        advanceAfter(850);
      };

      let inputAreaHtml = '';
      if (hasOpts) {
        inputAreaHtml = `
          <div class="da-opts-grid">
            ${q.options.map((opt, i) => {
              const optVal = (opt && typeof opt === 'object') ? (opt.value !== undefined ? opt.value : i) : opt;
              const optLabel = (opt && typeof opt === 'object')
                ? (opt.label !== undefined ? opt.label : (opt.text !== undefined ? opt.text : String(optVal)))
                : String(opt);
              const lbl = letters[i] || String(i + 1);
              const isCorrVal = String(optVal) === String(q.correctValue !== undefined ? q.correctValue : q.answer);
              const isPicked = match.answered && String(match.lastPicked) === String(optVal);
              const cls = match.answered
                ? (isCorrVal ? 'correct' : (isPicked ? 'wrong' : ''))
                : '';
              return `
                <button type="button" class="da-opt-btn ${cls}" data-da-opt="${i}" ${match.answered ? 'disabled' : ''}>
                  <b>${lbl}.</b> ${esc(optLabel)}
                </button>
              `;
            }).join('')}
          </div>`;
      } else {
        inputAreaHtml = `
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px">
            <input type="text" id="da-short-inp" class="practice-input" style="flex:1;min-width:180px;font-size:1.05rem;padding:10px 12px" placeholder="Nhập đáp án của bạn..." value="${esc(match.lastUserText || '')}" ${match.answered ? 'disabled' : ''} />
            <button type="button" id="da-short-submit" class="cls-btn primary" ${match.answered ? 'disabled' : ''}>✅ Trả lời</button>
            <button type="button" id="da-short-skip" class="cls-btn" ${match.answered ? 'disabled' : ''}>⏭ Bỏ qua</button>
          </div>
          ${match.answered ? `
            <div style="margin-top:10px;padding:8px 12px;border-radius:10px;font-weight:700;background:${match.lastCorrect ? '#dcfce7;color:#166534' : '#fee2e2;color:#991b1b'}">
              ${match.lastCorrect ? '✅ Chính xác!' : `❌ Chưa đúng — Đáp án đúng: ${esc(q.correctLabel || q.correctValue || '')}`}
            </div>` : ''}`;
      }

      overlayEl.innerHTML = `
        <div class="da-topbar">
          <div style="font-weight:900;margin-right:auto">⚔️ ${esc(match.me.name)} vs ${esc(match.oppName)}</div>
          <span class="cls-badge" style="background:#f97316;color:#fff">Câu ${match.idx + 1}/${match.questions.length}</span>
          <button type="button" class="cls-header-btn cls-close" id="da-quit">Rút lui</button>
        </div>
        <div class="da-main">
          <div class="da-panel">
            <div class="da-progress-row">
              <div class="da-prog-box">
                <div>🧬 ${esc(match.me.name)}: ${match.myScore}/${match.questions.length}</div>
                <div class="da-prog-bar"><div class="da-prog-fill" style="width:${Math.round((match.myScore / match.questions.length) * 100)}%;background:#2563eb"></div></div>
              </div>
              <div class="da-prog-box">
                <div id="da-opp-prog">${esc(match.oppName)}: ${match.oppScore}/${match.questions.length}${match.oppDone ? ` (Xong • ${match.oppSec}s)` : ' (Đang đấu...)'}</div>
                <div class="da-prog-bar"><div id="da-opp-bar" class="da-prog-fill" style="width:${Math.round((match.oppScore / match.questions.length) * 100)}%;background:#ef4444"></div></div>
              </div>
            </div>
            ${qKindLabel}
            ${visHtml ? `<div style="margin:6px 0 10px;text-align:center;overflow-x:auto">${visHtml}</div>` : ''}
            <div style="font-size:1.12rem;font-weight:700;line-height:1.5;margin-bottom:12px;color:#0f172a">${promptHtml}</div>
            ${inputAreaHtml}
          </div>
        </div>`;
      overlayEl.querySelector('#da-quit').onclick = close;
      if (hasOpts) {
        overlayEl.querySelectorAll('[data-da-opt]').forEach(b => {
          b.onclick = () => {
            const idx = Number(b.dataset.daOpt);
            const opt = q.options[idx];
            const val = (opt && typeof opt === 'object') ? (opt.value !== undefined ? opt.value : idx) : opt;
            const lbl = (opt && typeof opt === 'object') ? (opt.label || opt.text || String(val)) : String(opt);
            submitAnswer(val, lbl);
          };
        });
      } else {
        const inp = overlayEl.querySelector('#da-short-inp');
        const subBtn = overlayEl.querySelector('#da-short-submit');
        const skipBtn = overlayEl.querySelector('#da-short-skip');
        const doSub = () => submitAnswer((inp && inp.value) ? inp.value.trim() : '');
        if (subBtn) subBtn.onclick = doSub;
        if (skipBtn) skipBtn.onclick = () => submitAnswer('', 'Bỏ qua');
        if (inp) {
          inp.focus();
          inp.onkeydown = e => { if (e.key === 'Enter') doSub(); };
        }
      }
      return;
    }

    // LOBBY view
    const hist = getHistory();
    overlayEl.innerHTML = `
      <div class="da-topbar">
        <div style="font-weight:900;font-size:1.08rem;margin-right:auto">⚔️ Đấu trường Sinh học 2.0 (Sảnh Online)</div>
        <span class="cls-badge" style="background:#16a34a;color:#fff">Lượt hôm nay: ${remain}/${MAX_DUELS_PER_DAY}</span>
        ${lim.winStreak > 0 ? `<span class="cls-badge ticket">🔥 Chuỗi thắng: ${lim.winStreak}</span>` : ''}
        <button type="button" class="cls-header-btn" id="da-refresh">🔄 Làm mới</button>
        <button type="button" class="cls-header-btn cls-close" id="da-close">✕ Đóng</button>
      </div>
      <div class="da-main">
        <div class="da-panel">
          <div class="da-tabs">
            <button type="button" class="da-tab ${activeTab === 'online' ? 'active' : ''}" id="da-tab-online">🟢 Sảnh Online (${onlineList.length})</button>
            <button type="button" class="da-tab ${activeTab === 'history' ? 'active' : ''}" id="da-tab-history">📜 Lịch sử đối đầu (${hist.length})</button>
          </div>
          ${activeTab === 'online' ? `
            <div style="font-size:0.86rem;font-weight:800;margin-bottom:4px">1. Chọn mức cược XP:</div>
            <div class="da-stake-grid">
              ${STAKES.map(st => `
                <button type="button" class="da-stake-card ${selectedStake.id === st.id ? 'active' : ''}" data-da-stake="${st.id}">
                  <div style="font-weight:900;font-size:1rem">${st.label}</div>
                  <div style="font-size:0.78rem;color:#475569;margin-top:2px">${st.desc}</div>
                </button>
              `).join('')}
            </div>
            <div style="font-size:0.86rem;font-weight:800;margin:10px 0 6px">2. Bạn bè đang Online (gửi lời mời trực tiếp):</div>
            ${!me ? `<div style="padding:12px;background:#fef3c7;border-radius:10px">Hãy đặt tên học sinh trước để tham gia thách đấu!</div>` : ''}
            ${onlineList.length ? onlineList.map(p => `
              <div class="da-player-card">
                <div>
                  <span class="da-online-dot"></span><b>${esc(p.nickname)}</b>
                  <span class="cls-badge" style="background:#e0f2fe;color:#0369a1;margin-left:6px">Lv.${p.level || 1} • ${p.xp || 0} XP</span>
                </div>
                <button type="button" class="cls-btn amber" data-da-vs="${esc(p.playerKey)}">⚔️ Thách đấu</button>
              </div>
            `).join('') : `
              <div style="padding:16px;background:#f1f5f9;border-radius:12px;text-align:center;color:#475569">
                Hiện chưa có bạn nào khác online cùng lúc.
                <div style="margin-top:8px">
                  <button type="button" class="cls-btn primary" id="da-vs-bot">🤖 Đấu luyện tập với Bot Sinh học (+${selectedStake.winXp} XP)</button>
                </div>
              </div>
            `}
          ` : `
            ${hist.length ? hist.map(h => `
              <div class="da-player-card">
                <div>
                  <b>${esc(h.outcome)}</b> vs <b>${esc(h.oppName)}</b> (${h.myScore}/${h.total} • ${h.elapsedSec}s)
                  <div style="font-size:0.76rem;color:#64748b">${esc(h.at)}</div>
                </div>
                <span style="font-weight:900;color:${h.xpDelta >= 0 ? '#059669' : '#dc2626'}">${h.xpDelta >= 0 ? `+${h.xpDelta}` : h.xpDelta} XP</span>
              </div>
            `).join('') : '<div style="color:#64748b;padding:16px;text-align:center">Chưa có trận đấu nào.</div>'}
          `}
        </div>
      </div>
    `;
    overlayEl.querySelector('#da-close').onclick = close;
    overlayEl.querySelector('#da-refresh').onclick = () => { sendPresenceHeartbeat(); fetchOnlineAndEvents(); };
    overlayEl.querySelector('#da-tab-online').onclick = () => { activeTab = 'online'; render(); };
    overlayEl.querySelector('#da-tab-history').onclick = () => { activeTab = 'history'; render(); };
    overlayEl.querySelectorAll('[data-da-stake]').forEach(b => {
      b.onclick = () => {
        selectedStake = STAKES.find(s => s.id === b.dataset.daStake) || STAKES[1];
        render();
      };
    });
    overlayEl.querySelectorAll('[data-da-vs]').forEach(b => {
      b.onclick = () => {
        const t = onlineList.find(x => x.playerKey === b.dataset.daVs);
        if (t) challengePlayer(t);
      };
    });
    if (overlayEl.querySelector('#da-vs-bot')) {
      overlayEl.querySelector('#da-vs-bot').onclick = () => {
        challengePlayer({ playerKey: 'bot_sinh_hoc', nickname: 'Bot Sinh học KNTT', level: (me && me.level) || 1 });
      };
    }
  }

  // Start lightweight background presence & invite polling when app loads
  function boot() {
    if (heartbeatIv) clearInterval(heartbeatIv);
    if (pollIv) clearInterval(pollIv);
    setTimeout(() => { sendPresenceHeartbeat(); fetchOnlineAndEvents(); }, 4000);
    heartbeatIv = setInterval(sendPresenceHeartbeat, 45000);
    pollIv = setInterval(fetchOnlineAndEvents, 12000);
  }
  boot();

  window.APP_DUEL_ARENA = {
    open,
    close,
    refresh: fetchOnlineAndEvents
  };
})();
