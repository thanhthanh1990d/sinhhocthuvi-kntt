/* =====================================================================
 * APP_DUEL_ARENA 3.0 — Đấu trường Sinh học Trực tuyến & Phòng Thi Đấu
 *   - 100% tương thích Firestore hub_duels sẵn có (KHÔNG đổi Rules!)
 *   - 4 tab Sảnh: Phòng đấu (1v1 / Nhóm 2–8, mã 6 kí tự, QR) • Online • Đấu Bot (3 cấp, không trừ lượt PvP) • Lịch sử
 *   - Đồng bộ real-time qua onSnapshot (fallback polling 2.5s)
 *   - Nhạc nền BGM + SFX offline (APP_DUEL_AUDIO) & 12 Avatar SVG + Khung cấp bậc (APP_DUEL_AVATARS)
 *   - Đồng hồ mỗi câu (20/30/45s) + điểm thưởng tốc độ & Combo + Xem lại đáp án & giải thích
 * ===================================================================== */
(function () {
  const LIMITS_KEY = 'sh12_duel_limits_v1';
  const HISTORY_KEY = 'sh12_duel_history_v1';
  const BOUNTY_KEY = 'sh12_bounty_claims_v1';
  const EMOTES = ['🔥 Sẵn sàng!', '⚔️ Đấu nhanh!', '😎 Thử sức nào!', '🤝 Chơi vui!'];
  const BOUNTY_REWARDS = [25, 15, 10]; // Top 1, 2, 3 (max 1/day/target)
  const SEEN_WIN_KEY = 'sh12_duel_seen_wins_v1';
  const MAX_DUELS_PER_DAY = 5;
  const MAX_SAME_OPPONENT_PER_DAY = 2;

  const STAKES = [
    { id: 'friendly', label: 'Giao hữu', winXp: 15, loseXp: 0, desc: '+15 / 0 XP • An toàn' },
    { id: 'balanced', label: 'Cân sức', winXp: 30, loseXp: 10, desc: '+30 / −10 XP' },
    { id: 'pro', label: 'Cao thủ', winXp: 50, loseXp: 20, desc: '+50 / −20 XP' }
  ];

  const BOT_LEVELS = [
    { id: 'easy', label: 'Bot Tập sự', acc: 0.50, minS: 9, maxS: 16, winXp: 6, desc: 'Đúng ~50% • Dễ làm quen' },
    { id: 'medium', label: 'Bot Học bá', acc: 0.72, minS: 6, maxS: 12, winXp: 10, desc: 'Đúng ~72% • Cân sức' },
    { id: 'hard', label: 'Bot Thủ khoa', acc: 0.88, minS: 4, maxS: 9, winXp: 15, desc: 'Đúng ~88% • Rất căng' }
  ];

  let overlayEl = null;
  let activeTab = 'rooms'; // 'rooms' | 'online' | 'bot' | 'history'
  let showAvatarPicker = false;
  let showReview = false;
  let selectedStake = STAKES[1];
  let selectedTopic = 'all';
  let selectedCount = 6;
  let selectedTimePerQ = 30;
  let selectedMaxPlayers = 8;
  let selectedBot = BOT_LEVELS[1];

  let onlineList = [];
  let publicRooms = [];
  let offlineTop10 = [];
  let pollIv = null;
  let heartbeatIv = null;
  let roomUnsub = null;
  let roomPollIv = null;
  let qTimerIv = null;
  let botTimer = null;
  let cdIv = null;
  let noticeMsg = '';

  let match = null;

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function stripOptPrefix(label) {
    return String(label ?? '').replace(/^\s*[A-Ha-h]\s*[.):]\s+/, '').trim();
  }

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function getActiveGrade() {
    return window.APP_STUDENT && window.APP_STUDENT.getGrade ? Number(window.APP_STUDENT.getGrade()) || 12 : 12;
  }

  function getAvatarId() {
    return window.APP_DUEL_AVATARS ? window.APP_DUEL_AVATARS.getSelectedId() : 'dna';
  }

  function renderAvatar(id, opts) {
    if (window.APP_DUEL_AVATARS) return window.APP_DUEL_AVATARS.render(id, opts);
    return `<span style="font-size:${(opts && opts.size) ? Math.round(opts.size * 0.6) : 24}px">${id === 'bot' ? '🤖' : '🧬'}</span>`;
  }

  function audio() {
    return window.APP_DUEL_AUDIO || { unlock() {}, setMood() {}, stop() {}, sfx() {}, toggleBgm() { return false; }, setVolume() {}, getPrefs() { return { bgmOn: false, volume: 0.45 }; } };
  }

  function resolveTrueLevel(xp, fallbackLevel) {
    if (window.APP_STUDENT && typeof window.APP_STUDENT.getRankForXp === 'function') {
      const r = window.APP_STUDENT.getRankForXp(Number(xp) || 0);
      if (r && r.level) return Number(r.level);
    }
    return Number(fallbackLevel) || 1;
  }

  function getMe() {
    const stu = window.APP_STUDENT ? window.APP_STUDENT.getActiveProfile() : null;
    if (!stu || !stu.nickname) return null;
    const rawKey = String(stu.id || stu.nickname).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) || 'player';
    const lim = getLimits();
    const xpVal = Number(stu.xp) || 0;
    const lvlVal = Number((stu.rank && stu.rank.level) || resolveTrueLevel(xpVal, stu.level)) || 1;
    return {
      key: rawKey,
      name: String(stu.nickname).slice(0, 28),
      xp: xpVal,
      level: lvlVal,
      avatar: getAvatarId(),
      streak: Number(lim.winStreak) || 0
    };
  }

  function getLimits() {
    try {
      const raw = localStorage.getItem(LIMITS_KEY);
      const p = raw ? JSON.parse(raw) : {};
      if (p.date !== todayKey()) return { date: todayKey(), total: 0, byOpponent: {}, winStreak: Number(p.winStreak) || 0 };
      return { date: todayKey(), total: Number(p.total) || 0, byOpponent: p.byOpponent || {}, winStreak: Number(p.winStreak) || 0 };
    } catch (e) {
      return { date: todayKey(), total: 0, byOpponent: {}, winStreak: 0 };
    }
  }

  function saveLimits(l) { try { localStorage.setItem(LIMITS_KEY, JSON.stringify(l)); } catch (e) {} }
  function getHistory() { try { const a = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function pushHistory(item) { const a = getHistory(); a.unshift(item); try { localStorage.setItem(HISTORY_KEY, JSON.stringify(a.slice(0, 30))); } catch (e) {} }
  function getBountyStore() {
    try {
      const raw = JSON.parse(localStorage.getItem(BOUNTY_KEY) || '{}');
      return raw.date === todayKey() ? raw : { date: todayKey(), claimed: {} };
    } catch (e) {
      return { date: todayKey(), claimed: {} };
    }
  }
  function getBountyInfo(targetName, rankIdx) {
    const idx = Number(rankIdx);
    const reward = (idx >= 0 && idx < BOUNTY_REWARDS.length) ? BOUNTY_REWARDS[idx] : 0;
    const key = String(targetName || '').trim().toLowerCase();
    const store = getBountyStore();
    const claimed = Boolean(key && store.claimed && store.claimed[key]);
    return { reward, claimed, available: reward > 0 && !claimed };
  }
  function claimBounty(targetName, rankIdx) {
    const info = getBountyInfo(targetName, rankIdx);
    if (!info.available) return 0;
    const key = String(targetName || '').trim().toLowerCase();
    const store = getBountyStore();
    store.claimed = store.claimed || {};
    store.claimed[key] = true;
    try { localStorage.setItem(BOUNTY_KEY, JSON.stringify(store)); } catch (e) {}
    return info.reward;
  }
  function recordDuelOutcome(won) {
    const lim = getLimits();
    lim.winStreak = won ? (Number(lim.winStreak) || 0) + 1 : 0;
    saveLimits(lim);
    return lim.winStreak;
  }
  function getSeenWins() { try { return new Set(JSON.parse(localStorage.getItem(SEEN_WIN_KEY) || '[]')); } catch (e) { return new Set(); } }
  function markWinSeen(id) { const s = getSeenWins(); s.add(id); try { localStorage.setItem(SEEN_WIN_KEY, JSON.stringify([...s].slice(-40))); } catch (e) {} }

  function canCloud() {
    return Boolean(window.APP_CLOUD && window.APP_CLOUD.isReady && window.APP_CLOUD.isReady() && window.firebase && firebase.firestore);
  }
  function db() { return firebase.firestore(); }

  function makeRoomCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let s = '';
    for (let i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return `BIO-${s}`;
  }

  function makeSeed() {
    return `dl_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function getTopicOptions() {
    const g = getActiveGrade();
    const list = [{ id: 'all', title: `Tổng hợp Lớp ${g}` }];
    const T = window.APP_TOPICS;
    if (T && T.getReadyTopics) {
      T.getReadyTopics().forEach(t => {
        if (g === 10 || g === 11) {
          if (t.id === 'review-hk1') list.push({ id: t.id, title: `Ôn tập HK I (Lớp ${g})` });
        } else {
          list.push({ id: t.id, title: `${t.icon || '📘'} ${t.title}` });
        }
      });
    }
    return list;
  }

  function topicTitleById(id) {
    const found = getTopicOptions().find(x => x.id === id);
    return found ? found.title : `Lớp ${getActiveGrade()}`;
  }

  function showWinnerBanner(msg) {
    const old = document.querySelector('.da-winner-banner');
    if (old) old.remove();
    const el = document.createElement('div');
    el.className = 'da-winner-banner';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => { if (el.parentNode) el.remove(); }, 6500);
  }

  function notify(txt) {
    noticeMsg = txt;
    render();
    setTimeout(() => {
      if (noticeMsg === txt) { noticeMsg = ''; if (isOpen() && !match) render(); }
    }, 3500);
  }

  /* ================= CLEANUP TIMERS & SUBSCRIPTIONS ================= */
  function clearMatchTimers() {
    if (roomUnsub) { try { roomUnsub(); } catch (e) {} roomUnsub = null; }
    if (roomPollIv) { clearInterval(roomPollIv); roomPollIv = null; }
    if (qTimerIv) { clearInterval(qTimerIv); qTimerIv = null; }
    if (botTimer) { clearTimeout(botTimer); botTimer = null; }
    if (cdIv) { clearInterval(cdIv); cdIv = null; }
  }

  /* ================= FIRESTORE PRESENCE & LOBBY FETCH ================= */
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
        avatar: me.avatar,
        streak: me.streak,
        grade: getActiveGrade(),
        createdMs: Date.now(),
        updatedMs: Date.now()
      }, { merge: true });
    } catch (e) {}
  }

  async function fetchOfflineTop10() {
    if (!window.APP_SHELL || typeof window.APP_SHELL.fetchMergedTop10 !== 'function') return;
    try {
      const res = await window.APP_SHELL.fetchMergedTop10('total');
      const items = (res && Array.isArray(res.items)) ? res.items : [];
      const me = getMe();
      const onlineNames = new Set((onlineList || []).map(x => String(x.nickname || '').trim().toLowerCase()));
      offlineTop10 = items.filter(it => {
        const nm = String(it.nickname || '').trim().toLowerCase();
        if (!nm) return false;
        if (me && nm === String(me.name || '').trim().toLowerCase()) return false;
        if (onlineNames.has(nm)) return false;
        return true;
      }).slice(0, 8);
      if (isOpen() && !match && activeTab === 'online') render();
    } catch (e) {}
  }

  async function fetchOnlineAndEvents() {
    const me = getMe();
    if (!canCloud()) return;
    const now = Date.now();
    try {
      const snap = await db().collection('hub_duels').orderBy('updatedMs', 'desc').limit(50).get();
      const players = [];
      const rooms = [];
      const seenWins = getSeenWins();
      snap.forEach(doc => {
        const d = doc.data() || {};
        const age = now - Number(d.updatedMs || d.createdMs || 0);
        if (d.kind === 'presence' && age < 3 * 60 * 1000) {
          if (!me || d.playerKey !== me.key) players.push(d);
        }
        if (d.kind === 'room' && d.status === 'waiting' && age < 20 * 60 * 1000) {
          const pMap = d.participants || {};
          const pCount = Object.keys(pMap).length;
          if (pCount < (Number(d.maxPlayers) || 8)) rooms.push(d);
        }
        if (d.kind === 'invite' && me && d.toKey === me.key && d.status === 'pending' && age < 90 * 1000) {
          if (!document.querySelector(`[data-da-inv-id="${d.duelId}"]`)) showIncomingInvite(d);
        }
        if (d.kind === 'broadcast' && !seenWins.has(d.duelId) && age < 5 * 60 * 1000) {
          markWinSeen(d.duelId);
          showWinnerBanner(d.message || `🏆 ${d.winnerName} vừa vô địch Đấu trường Sinh học!`);
        }
      });
      onlineList = players;
      publicRooms = rooms;
      fetchOfflineTop10();
      if (isOpen() && !match && (activeTab === 'online' || activeTab === 'rooms')) render();
    } catch (e) {}
  }

  function showIncomingInvite(inv) {
    const old = document.querySelector('.da-invite-modal');
    if (old) old.remove();
    const box = document.createElement('div');
    box.className = 'da-invite-modal';
    box.setAttribute('data-da-inv-id', inv.duelId);
    box.innerHTML = `
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
        ${renderAvatar(inv.fromAvatar || 'dna', { size: 44, xp: inv.fromXp || 0 })}
        <div>
          <div style="font-weight:900;font-size:0.98rem;color:#c2410c">⚔️ LỜI MỜI ĐẤU ONLINE!</div>
          <div style="font-size:0.84rem"><b>${esc(inv.fromName)}</b> (Lv.${inv.fromLevel || 1}) • ${inv.count || 6} câu</div>
          <div style="font-size:0.78rem;color:#475569">Cược: <b>+${inv.stakeWin || 15} / −${inv.stakeLose || 0} XP</b></div>
        </div>
      </div>
      <div style="display:flex;gap:8px">
        <button type="button" class="cls-btn emerald" id="da-inv-accept" style="flex:1">🔥 Chấp nhận</button>
        <button type="button" class="cls-btn danger" id="da-inv-decline">Bỏ qua</button>
      </div>`;
    document.body.appendChild(box);
    audio().sfx('invite');
    box.querySelector('#da-inv-decline').onclick = async () => {
      box.remove();
      try { await db().collection('hub_duels').doc(inv.duelId).set({ status: 'declined', updatedMs: Date.now() }, { merge: true }); } catch (e) {}
    };
    box.querySelector('#da-inv-accept').onclick = async () => {
      box.remove();
      const me = getMe();
      if (!me) { alert('Hãy đặt tên học sinh trước!'); return; }
      const roomId = inv.roomId || inv.duelId;
      try { await db().collection('hub_duels').doc(inv.duelId).set({ status: 'accepted', updatedMs: Date.now() }, { merge: true }); } catch (e) {}
      await joinRoomByCode(roomId);
    };
  }

  /* ================= ROOM CREATION / JOIN / REALTIME SYNC ================= */
  async function createOnlineRoom(cfg = {}) {
    const me = getMe();
    if (!me) { alert('Hãy đặt tên học sinh trước khi tạo phòng!'); return; }
    if (!canCloud()) { alert('Hiện chưa kết nối Cloud. Hãy thử chế độ Đấu Bot nhé!'); return; }

    const code = makeRoomCode();
    const seed = makeSeed();
    const roomDoc = {
      duelId: code,
      seed,
      count: Number(cfg.count || selectedCount) || 6,
      timePerQ: Number(cfg.timePerQ || selectedTimePerQ) || 30,
      topicId: cfg.topicId || selectedTopic || 'all',
      grade: Number(cfg.grade || getActiveGrade()) || 12,
      maxPlayers: Number(cfg.maxPlayers || selectedMaxPlayers) || 8,
      stakeWin: cfg.stakeWin !== undefined ? cfg.stakeWin : selectedStake.winXp,
      stakeLose: cfg.stakeLose !== undefined ? cfg.stakeLose : selectedStake.loseXp,
      kind: 'room',
      status: 'waiting',
      hostKey: me.key,
      hostName: me.name,
      participants: {
        [me.key]: {
          key: me.key, name: me.name, level: me.level, xp: me.xp,
          avatar: me.avatar, streak: me.streak, ready: true,
          score: 0, correct: 0, done: false, sec: 0, isBot: false
        }
      },
      createdMs: Date.now(),
      updatedMs: Date.now()
    };

    try {
      await db().collection('hub_duels').doc(code).set(roomDoc);
    } catch (e) {
      alert('Không tạo được phòng (lỗi mạng). Vui lòng thử lại!');
      return null;
    }

    audio().sfx('join');
    enterWaitingRoom(roomDoc, true);
    return code;
  }

  async function joinRoomByCode(rawCode) {
    const me = getMe();
    if (!me) { alert('Hãy đặt tên học sinh trước khi vào phòng!'); return; }
    if (!canCloud()) { alert('Hiện chưa kết nối Cloud.'); return; }
    let code = String(rawCode || '').trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
    if (/^[A-Z0-9]{4}$/.test(code)) code = `BIO-${code}`;
    if (!code) { notify('⚠️ Nhập mã phòng hợp lệ (VD: BIO-AB12)'); return; }

    try {
      const ref = db().collection('hub_duels').doc(code);
      const snap = await ref.get();
      if (!snap.exists) { notify(`❌ Không tìm thấy phòng ${code}`); return; }
      const d = snap.data() || {};
      if (d.status === 'closed') { notify('Phòng này đã đóng.'); return; }
      const pMap = { ...(d.participants || {}) };
      if (!pMap[me.key] && Object.keys(pMap).length >= (Number(d.maxPlayers) || 8)) {
        notify('Phòng đã đủ người chơi!'); return;
      }
      if (!pMap[me.key]) {
        pMap[me.key] = {
          key: me.key, name: me.name, level: me.level, xp: me.xp,
          avatar: me.avatar, streak: me.streak, ready: true,
          score: 0, correct: 0, done: false, sec: 0, isBot: false
        };
        await ref.set({ participants: pMap, updatedMs: Date.now() }, { merge: true });
      }
      d.participants = pMap;
      audio().sfx('join');
      ensureOverlay();
      overlayEl.classList.remove('hidden');
      document.body.classList.add('da-open');
      if (d.status === 'playing' || d.status === 'countdown') {
        startRoomMatch(d);
      } else {
        enterWaitingRoom(d, d.hostKey === me.key);
      }
    } catch (e) {
      notify('❌ Lỗi khi vào phòng. Thử lại nhé!');
    }
  }

  async function inviteOnlinePlayer(target) {
    const me = getMe();
    if (!me) { alert('Hãy đặt tên học sinh trước!'); return; }
    const lim = getLimits();
    if (lim.total >= MAX_DUELS_PER_DAY) { notify(`Bạn đã dùng hết ${MAX_DUELS_PER_DAY}/${MAX_DUELS_PER_DAY} lượt PvP hôm nay!`); return; }
    if (Number(lim.byOpponent[target.playerKey] || 0) >= MAX_SAME_OPPONENT_PER_DAY) {
      notify(`Hôm nay đã đấu ${target.nickname} đủ ${MAX_SAME_OPPONENT_PER_DAY} lần!`); return;
    }
    const code = await createOnlineRoom({ maxPlayers: 2 });
    if (!code) return;
    const invId = `inv_${makeSeed()}`;
    try {
      await db().collection('hub_duels').doc(invId).set({
        duelId: invId, roomId: code, seed: code, count: selectedCount,
        topicId: selectedTopic, kind: 'invite', status: 'pending',
        fromKey: me.key, fromName: me.name, fromLevel: me.level, fromAvatar: me.avatar, fromXp: me.xp,
        toKey: target.playerKey, toName: target.nickname,
        stakeWin: selectedStake.winXp, stakeLose: selectedStake.loseXp,
        createdMs: Date.now(), updatedMs: Date.now()
      });
      notify(`📨 Đã gửi lời mời tới ${target.nickname}! Đang chờ bạn vào phòng...`);
    } catch (e) {}
  }

  function enterWaitingRoom(roomDoc, isHost) {
    clearMatchTimers();
    const me = getMe();
    match = {
      mode: 'room',
      duelId: roomDoc.duelId,
      seed: roomDoc.seed,
      topicId: roomDoc.topicId || 'all',
      grade: Number(roomDoc.grade) || getActiveGrade(),
      count: Number(roomDoc.count) || 6,
      timePerQ: Number(roomDoc.timePerQ) || 30,
      maxPlayers: Number(roomDoc.maxPlayers) || 8,
      stakeWin: Number(roomDoc.stakeWin) || 15,
      stakeLose: Number(roomDoc.stakeLose) || 0,
      hostKey: roomDoc.hostKey,
      isHost: Boolean(isHost || (me && roomDoc.hostKey === me.key)),
      participants: roomDoc.participants || {},
      phase: 'waiting',
      me
    };
    audio().setMood('lobby');
    subscribeRoom(roomDoc.duelId);
    render();
  }

  function subscribeRoom(code) {
    if (roomUnsub) { try { roomUnsub(); } catch (e) {} roomUnsub = null; }
    if (!canCloud()) return;
    const applySnap = d => {
      if (!match || match.duelId !== code) return;
      const oldCount = Object.keys(match.participants || {}).length;
      if (d.participants) {
        match.participants = d.participants;
        const newCount = Object.keys(match.participants).length;
        if (newCount > oldCount && match.phase === 'waiting') audio().sfx('join');
      }
      if (d.status === 'closed' && match.phase === 'waiting') {
        clearMatchTimers(); match = null;
        notify('Chủ phòng đã đóng phòng.');
        return;
      }
      if ((d.status === 'countdown' || d.status === 'playing') && match.phase === 'waiting') {
        startRoomMatch(d);
        return;
      }
      if (match.phase === 'waiting' || match.phase === 'play' || match.phase === 'done') {
        renderLiveParticipantsOnly();
      }
    };
    try {
      roomUnsub = db().collection('hub_duels').doc(code).onSnapshot(snap => {
        if (snap && snap.exists) applySnap(snap.data() || {});
      }, () => {
        if (!roomPollIv) {
          roomPollIv = setInterval(async () => {
            if (!match || match.duelId !== code) { clearInterval(roomPollIv); roomPollIv = null; return; }
            try {
              const s = await db().collection('hub_duels').doc(code).get();
              if (s.exists) applySnap(s.data() || {});
            } catch (e) {}
          }, 2500);
        }
      });
    } catch (e) {}
  }

  async function hostStartRoom() {
    if (!match || !match.isHost) return;
    const pKeys = Object.keys(match.participants || {});
    if (pKeys.length < 2) {
      notify('⚠️ Cần ít nhất 2 người (hoặc bấm "Thêm Bot" để lấp chỗ).');
      return;
    }
    try {
      await db().collection('hub_duels').doc(match.duelId).set({
        status: 'countdown', startedMs: Date.now(), updatedMs: Date.now()
      }, { merge: true });
    } catch (e) {}
  }

  async function addBotToRoom() {
    if (!match || !match.isHost) return;
    const pMap = { ...(match.participants || {}) };
    if (Object.keys(pMap).length >= match.maxPlayers) { notify('Phòng đã đầy!'); return; }
    const bKey = `bot_${Math.random().toString(36).slice(2, 6)}`;
    pMap[bKey] = {
      key: bKey, name: `${selectedBot.label}`, level: (match.me && match.me.level) || 1, xp: 0,
      avatar: 'bot', botDiff: selectedBot.id, streak: 0, ready: true,
      score: 0, correct: 0, done: false, sec: 0, isBot: true
    };
    match.participants = pMap;
    try {
      await db().collection('hub_duels').doc(match.duelId).set({ participants: pMap, updatedMs: Date.now() }, { merge: true });
    } catch (e) {}
    render();
  }

  async function leaveOrCloseRoom() {
    if (!match) return;
    const cur = match;
    clearMatchTimers();
    match = null;
    if (cur.mode === 'room' && canCloud()) {
      try {
        if (cur.isHost && cur.phase === 'waiting') {
          await db().collection('hub_duels').doc(cur.duelId).set({ status: 'closed', updatedMs: Date.now() }, { merge: true });
        } else if (cur.me) {
          const pMap = { ...(cur.participants || {}) };
          delete pMap[cur.me.key];
          await db().collection('hub_duels').doc(cur.duelId).set({ participants: pMap, updatedMs: Date.now() }, { merge: true });
        }
      } catch (e) {}
    }
    audio().setMood('lobby');
    render();
  }

  /* ================= MATCH ENGINE (BOT & ONLINE ROOM) ================= */
  function generateQs(cfg) {
    const ch = window.APP_CHALLENGE;
    return ch && ch.generateChallengeSet
      ? ch.generateChallengeSet({ topicId: cfg.topicId || 'all', count: cfg.count || 6, seed: cfg.seed, grade: cfg.grade || getActiveGrade() })
      : [];
  }

  function startBotDuel() {
    const me = getMe();
    if (!me) { alert('Hãy đặt tên học sinh trước khi đấu Bot!'); return; }
    const seed = makeSeed();
    const qs = generateQs({ topicId: selectedTopic, count: selectedCount, seed, grade: getActiveGrade() });
    if (!qs.length) { alert('Không tạo được bộ câu hỏi.'); return; }

    clearMatchTimers();
    const bKey = 'bot_ai';
    match = {
      mode: 'bot',
      duelId: `bot_${seed}`,
      seed,
      topicId: selectedTopic,
      grade: getActiveGrade(),
      count: qs.length,
      timePerQ: selectedTimePerQ,
      stakeWin: selectedBot.winXp,
      stakeLose: 0,
      botCfg: selectedBot,
      me,
      isHost: true,
      questions: qs,
      participants: {
        [me.key]: { key: me.key, name: me.name, level: me.level, xp: me.xp, avatar: me.avatar, streak: me.streak, score: 0, correct: 0, done: false, sec: 0, isBot: false },
        [bKey]: { key: bKey, name: selectedBot.label, level: me.level, xp: 0, avatar: 'bot', botDiff: selectedBot.id, streak: 0, score: 0, correct: 0, done: false, sec: 0, isBot: true }
      },
      phase: 'countdown',
      countdown: 3,
      idx: 0,
      timeLeft: selectedTimePerQ,
      startedMs: 0,
      elapsedSec: 0,
      streak: 0,
      answered: false,
      reviewItems: [],
      moodMe: 'idle',
      moodOpp: 'idle',
      powerUps: { fifty: true, freeze: true, double: true },
      doubleArmed: false,
      eliminatedOpts: []
    };
    showReview = false;
    beginCountdown();
  }

  function startRoomMatch(d) {
    const me = getMe();
    if (!me) return;
    const qs = generateQs({ topicId: d.topicId || 'all', count: Number(d.count) || 6, seed: d.seed, grade: Number(d.grade) || getActiveGrade() });
    if (!qs.length) { notify('Không tạo được bộ câu hỏi cho phòng.'); return; }

    // Count PvP daily limit once per room match
    const lim = getLimits();
    lim.total += 1;
    Object.keys(d.participants || {}).forEach(k => {
      if (k !== me.key && !d.participants[k].isBot) lim.byOpponent[k] = (Number(lim.byOpponent[k]) || 0) + 1;
    });
    saveLimits(lim);

    const prevUnsub = roomUnsub;
    if (qTimerIv) clearInterval(qTimerIv);
    if (botTimer) clearTimeout(botTimer);
    if (cdIv) clearInterval(cdIv);

    match = {
      mode: 'room',
      duelId: d.duelId,
      seed: d.seed,
      topicId: d.topicId || 'all',
      grade: Number(d.grade) || getActiveGrade(),
      count: qs.length,
      timePerQ: Number(d.timePerQ) || 30,
      stakeWin: Number(d.stakeWin) || 15,
      stakeLose: Number(d.stakeLose) || 0,
      hostKey: d.hostKey,
      isHost: d.hostKey === me.key,
      botCfg: selectedBot,
      me,
      questions: qs,
      participants: d.participants || {},
      phase: 'countdown',
      countdown: 3,
      idx: 0,
      timeLeft: Number(d.timePerQ) || 30,
      startedMs: 0,
      elapsedSec: 0,
      streak: 0,
      answered: false,
      reviewItems: [],
      moodMe: 'idle',
      moodOpp: 'idle',
      powerUps: { fifty: true, freeze: true, double: true },
      doubleArmed: false,
      eliminatedOpts: []
    };
    showReview = false;
    if (!prevUnsub) subscribeRoom(d.duelId);
    beginCountdown();
  }

  function beginCountdown() {
    audio().setMood('countdown');
    audio().sfx('tick');
    render();
    cdIv = setInterval(() => {
      if (!match || match.phase !== 'countdown') { clearInterval(cdIv); cdIv = null; return; }
      match.countdown -= 1;
      if (match.countdown > 0) {
        audio().sfx('tick');
        render();
      } else {
        clearInterval(cdIv); cdIv = null;
        audio().sfx('go');
        audio().setMood('battle');
        match.phase = 'play';
        match.startedMs = Date.now();
        startQuestionTimer();
        scheduleBots();
        render();
      }
    }, 900);
  }

  function startQuestionTimer() {
    if (qTimerIv) clearInterval(qTimerIv);
    if (!match) return;
    match.timeLeft = match.timePerQ;
    qTimerIv = setInterval(() => {
      if (!match || match.phase !== 'play' || match.answered) return;
      match.timeLeft = Math.max(0, match.timeLeft - 0.25);
      const fill = overlayEl && overlayEl.querySelector('#da-q-timer-fill');
      const txt = overlayEl && overlayEl.querySelector('#da-q-timer-txt');
      const pct = Math.round((match.timeLeft / match.timePerQ) * 100);
      if (fill) {
        fill.style.width = `${pct}%`;
        fill.className = `da-q-timer-fill${match.timeLeft <= 5 ? ' danger' : match.timeLeft <= 10 ? ' warn' : ''}`;
      }
      const secInt = Math.ceil(match.timeLeft);
      if (txt) {
        const prev = Number(txt.dataset.sec || -1);
        txt.textContent = `⏱️ ${secInt}s`;
        if (secInt !== prev && secInt <= 5 && secInt > 0) audio().sfx('urgent');
        txt.dataset.sec = String(secInt);
      }
      if (match.timeLeft <= 0) {
        clearInterval(qTimerIv); qTimerIv = null;
        handleAnswer(null, 'Hết giờ', true);
      }
    }, 250);
  }

  function scheduleBots() {
    if (!match || !match.isHost) return;
    const bots = Object.values(match.participants || {}).filter(p => p.isBot && !p.done);
    if (!bots.length) return;
    const runNextBot = () => {
      if (!match || match.phase !== 'play') return;
      const alive = Object.values(match.participants || {}).filter(p => p.isBot && !p.done);
      if (!alive.length) return;
      const curBot = alive[Math.floor(Math.random() * alive.length)];
      const cfg = BOT_LEVELS.find(b => b.id === curBot.botDiff) || selectedBot;
      const delayMs = (cfg.minS + Math.random() * (cfg.maxS - cfg.minS)) * 650;
      botTimer = setTimeout(() => {
        if (!match || match.phase !== 'play') return;
        const p = match.participants[curBot.key];
        if (!p || p.done) { runNextBot(); return; }
        const stepCount = (p._step || 0) + 1;
        p._step = stepCount;
        const hit = Math.random() < cfg.acc;
        if (hit) {
          p.correct = (Number(p.correct) || 0) + 1;
          const speed = Math.round((0.35 + Math.random() * 0.5) * 50);
          p.score = (Number(p.score) || 0) + 100 + speed;
          match.moodOpp = 'happy';
        } else {
          match.moodOpp = 'sad';
        }
        p.sec = Math.max(1, Math.round((Date.now() - match.startedMs) / 1000));
        if (stepCount >= match.questions.length) p.done = true;
        if (match.mode === 'room' && canCloud()) {
          db().collection('hub_duels').doc(match.duelId).set({ participants: match.participants, updatedMs: Date.now() }, { merge: true }).catch(() => {});
        }
        renderLiveParticipantsOnly();
        runNextBot();
      }, delayMs);
    };
    runNextBot();
  }

  function pushMyState(done) {
    if (!match || !match.me) return;
    const p = match.participants[match.me.key];
    if (!p) return;
    p.done = Boolean(done);
    p.sec = match.elapsedSec || Math.max(1, Math.round((Date.now() - match.startedMs) / 1000));
    if (match.mode === 'room' && canCloud()) {
      db().collection('hub_duels').doc(match.duelId).set({
        [`participants.${match.me.key}`]: p,
        updatedMs: Date.now()
      }, { merge: true }).catch(() => {});
    }
  }

  function handleAnswer(userVal, displayVal, isTimeout = false) {
    if (!match || match.answered) return;
    match.answered = true;
    if (qTimerIv) { clearInterval(qTimerIv); qTimerIv = null; }
    const q = match.questions[match.idx] || {};
    const chApi = window.APP_CHALLENGE;
    let ok = false;
    if (!isTimeout) {
      if (chApi && typeof chApi.gradeQuestion === 'function') {
        ok = Boolean((chApi.gradeQuestion(q, userVal) || {}).isCorrect);
      } else {
        ok = String(userVal).trim().toLowerCase() === String(q.correctValue ?? q.answer ?? '').trim().toLowerCase();
      }
    }
    let earned = 0;
    const meP = match.participants[match.me.key];
    if (ok) {
      match.streak += 1;
      const speedBonus = Math.round((match.timeLeft / match.timePerQ) * 50);
      const comboBonus = Math.min(5, match.streak) * 10;
      const mult = match.doubleArmed ? 2 : 1;
      earned = (100 + speedBonus + comboBonus) * mult;
      match.doubleArmed = false;
      if (meP) { meP.correct = (Number(meP.correct) || 0) + 1; meP.score = (Number(meP.score) || 0) + earned; }
      match.moodMe = 'happy';
      audio().sfx('correct', match.streak);
    } else {
      match.streak = 0;
      match.doubleArmed = false;
      match.moodMe = 'hit';
      audio().sfx(isTimeout ? 'timeout' : 'wrong');
    }

    match.lastPicked = userVal;
    match.lastCorrect = ok;
    match.lastEarned = earned;
    match.lastUserText = displayVal !== undefined ? displayVal : String(userVal ?? '');
    const correctDisplay = q.correctLabel || (Array.isArray(q.options)
      ? (() => {
          const hitOpt = q.options.find(o => String(typeof o === 'object' ? o.value : o) === String(q.correctValue ?? q.answer));
          return hitOpt ? stripOptPrefix(typeof hitOpt === 'object' ? (hitOpt.label || hitOpt.text || hitOpt.value) : hitOpt) : String(q.correctValue ?? '');
        })()
      : String(q.correctValue ?? ''));

    match.reviewItems.push({
      num: match.idx + 1,
      prompt: q.prompt || q.question || '',
      userText: stripOptPrefix(match.lastUserText || 'Bỏ trống'),
      correctText: correctDisplay,
      explanation: q.explanation || q.explain || q.exp || '',
      ok,
      earned
    });

    pushMyState(false);
    render();

    setTimeout(() => {
      if (!match || match.phase !== 'play') return;
      if (match.idx < match.questions.length - 1) {
        match.idx += 1;
        match.answered = false;
        match.lastPicked = null;
        match.doubleArmed = false;
        match.eliminatedOpts = [];
        match.moodMe = 'idle';
        match.moodOpp = 'idle';
        startQuestionTimer();
        render();
      } else {
        finishMatch();
      }
    }, 950);
  }

  async function finishMatch() {
    if (!match) return;
    if (qTimerIv) { clearInterval(qTimerIv); qTimerIv = null; }
    if (botTimer) { clearTimeout(botTimer); botTimer = null; }
    match.elapsedSec = Math.max(1, Math.round((Date.now() - match.startedMs) / 1000));
    match.phase = 'done';

    // Finalize unfinished bots fairly so result podium NEVER shows '—'
    Object.values(match.participants || {}).forEach(p => {
      if (p.isBot && !p.done) {
        const cfg = BOT_LEVELS.find(b => b.id === p.botDiff) || selectedBot;
        const left = match.questions.length - (p._step || 0);
        for (let i = 0; i < left; i++) {
          if (Math.random() < cfg.acc) {
            p.correct = (Number(p.correct) || 0) + 1;
            p.score = (Number(p.score) || 0) + 100 + Math.round(Math.random() * 35);
          }
        }
        p.done = true;
        p.sec = Math.max(match.elapsedSec + 2, Math.round(match.questions.length * ((cfg.minS + cfg.maxS) / 2)));
      }
    });

    pushMyState(true);
    if (match.mode === 'room' && canCloud() && match.isHost) {
      db().collection('hub_duels').doc(match.duelId).set({ status: 'finished', updatedMs: Date.now() }, { merge: true }).catch(() => {});
    }

    const ranking = Object.values(match.participants || {}).sort((a, b) =>
      (b.score - a.score) || (b.correct - a.correct) || ((a.sec || 999) - (b.sec || 999))
    );
    const myRank = ranking.findIndex(p => p.key === match.me.key) + 1;
    const won = myRank === 1 && ranking.length > 1 && !(ranking[1] && ranking[1].score === ranking[0].score && ranking[1].sec === ranking[0].sec);
    const draw = ranking.length > 1 && ranking[0].score === ranking[1].score && ranking[0].sec === ranking[1].sec && myRank <= 2;

    const lim = getLimits();
    let xpDelta = 0;
    if (won) {
      if (match.mode === 'room') lim.winStreak = (lim.winStreak || 0) + 1;
      const bonus = match.mode === 'room' ? (lim.winStreak >= 3 ? 10 : lim.winStreak === 2 ? 5 : 0) : 0;
      xpDelta = match.stakeWin + bonus;
      match.resultText = `🏆 HẠNG 1 — CHIẾN THẮNG!${bonus ? ` (Chuỗi ${lim.winStreak} 🔥 +${bonus} XP)` : ''}`;
      audio().sfx('win');
    } else if (draw) {
      xpDelta = 5;
      match.resultText = '🤝 HÒA NHAU! (+5 XP khích lệ)';
      audio().sfx('correct', 2);
    } else {
      if (match.mode === 'room') lim.winStreak = 0;
      const curXp = Number(match.me.xp) || 0;
      xpDelta = match.mode === 'bot' ? 2 : -Math.min(curXp, match.stakeLose);
      match.resultText = match.mode === 'bot'
        ? `💪 HẠNG ${myRank}/${ranking.length} — CỐ LÊN! (+2 XP luyện tập)`
        : (xpDelta < 0 ? `💪 HẠNG ${myRank}/${ranking.length} (${xpDelta} XP)` : `💪 HẠNG ${myRank}/${ranking.length} (Khiên bảo vệ 0 XP)`);
      audio().sfx('lose');
    }
    match.xpDelta = xpDelta;
    match.ranking = ranking;
    saveLimits(lim);

    if (window.APP_STUDENT && (xpDelta !== 0 || won)) {
      if (typeof window.APP_STUDENT.adjustXp === 'function') {
        window.APP_STUDENT.adjustXp(xpDelta, `Đấu trường (${match.mode})`, { duelWon: won });
      } else if (xpDelta > 0 && typeof window.APP_STUDENT.recordChallengeBonus === 'function') {
        window.APP_STUDENT.recordChallengeBonus(xpDelta, `Đấu trường (${match.mode})`, { duelWon: won });
      }
      if (window.APP_SHELL && typeof window.APP_SHELL.renderStudentPill === 'function') window.APP_SHELL.renderStudentPill();
      if (window.APP_CLOUD && window.APP_CLOUD.isReady && window.APP_CLOUD.isReady() && window.APP_CLOUD.syncUserSnapshot) {
        window.APP_CLOUD.syncUserSnapshot();
      }
    }

    const oppName = ranking.find(p => p.key !== match.me.key)?.name || 'Bot';
    const meFinal = match.participants[match.me.key] || { correct: 0, score: 0 };
    pushHistory({
      at: new Date().toLocaleString('vi-VN'),
      mode: match.mode === 'bot' ? 'Bot' : 'Online',
      oppName: ranking.length > 2 ? `Phòng ${ranking.length} người` : oppName,
      myScore: meFinal.correct,
      myPts: meFinal.score,
      total: match.questions.length,
      elapsedSec: match.elapsedSec,
      outcome: won ? 'Thắng' : draw ? 'Hòa' : `Hạng ${myRank}`,
      xpDelta
    });

    if (won && match.mode === 'room' && canCloud()) {
      const bId = `win_${makeSeed()}`;
      const msg = `🏆 ${match.me.name} vừa vô địch phòng ${match.duelId} (${meFinal.score}đ • ${meFinal.correct}/${match.questions.length} • +${xpDelta} XP)!`;
      markWinSeen(bId);
      showWinnerBanner(msg);
      db().collection('hub_duels').doc(bId).set({
        duelId: bId, seed: 'broadcast', count: match.questions.length,
        kind: 'broadcast', winnerName: match.me.name, message: msg,
        createdMs: Date.now(), updatedMs: Date.now()
      }).catch(() => {});
    }

    audio().setMood('lobby');
    render();
  }

  function renderLiveParticipantsOnly() {
    if (!overlayEl || !match) return;
    if (match.phase === 'waiting') { render(); return; }
    if (match.phase === 'done') {
      const ranking = Object.values(match.participants || {}).sort((a, b) =>
        (b.score - a.score) || (b.correct - a.correct) || ((a.sec || 999) - (b.sec || 999))
      );
      match.ranking = ranking;
      render();
      return;
    }
    const list = Object.values(match.participants || {}).sort((a, b) => b.score - a.score);
    if (list.length === 2) {
      const opp = list.find(p => p.key !== match.me.key) || list[1];
      const oBar = overlayEl.querySelector('#da-opp-bar');
      const oTxt = overlayEl.querySelector('#da-opp-txt');
      if (oBar) oBar.style.width = `${Math.round(((opp.correct || 0) / match.questions.length) * 100)}%`;
      if (oTxt) oTxt.textContent = `${opp.score || 0}đ • ${opp.correct || 0}/${match.questions.length}`;
    } else {
      const lb = overlayEl.querySelector('#da-mini-lb');
      if (lb) {
        lb.innerHTML = list.map((p, i) => `
          <span class="da-lb-chip ${p.key === match.me.key ? 'me' : ''}">
            #${i + 1} ${renderAvatar(p.avatar || 'dna', { size: 22, isBot: p.isBot, botDiff: p.botDiff, xp: p.xp })} ${esc(p.name)}: ${p.score || 0}đ
          </span>`).join('');
      }
    }
  }

  /* ================= RENDERERS ================= */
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

  function open(opts = {}) {
    ensureOverlay();
    overlayEl.classList.remove('hidden');
    document.body.classList.add('da-open');
    audio().unlock();
    if (!match) {
      activeTab = opts.tab || 'rooms';
      audio().setMood('lobby');
    }
    sendPresenceHeartbeat();
    fetchOnlineAndEvents();
    fetchOfflineTop10();
    render();
    if (opts.roomCode) joinRoomByCode(opts.roomCode);
  }

  function close() {
    if (match && match.phase === 'waiting') {
      leaveOrCloseRoom();
    } else {
      clearMatchTimers();
      match = null;
    }
    audio().stop();
    document.body.classList.remove('da-open');
    if (overlayEl) overlayEl.classList.add('hidden');
  }

  function renderTopbar(titleText, rightBtnsHtml) {
    const ap = audio().getPrefs();
    return `
      <div class="da-topbar">
        <div class="da-title">${titleText}</div>
        <div class="da-top-ctrl">
          <button type="button" class="da-icon-btn ${ap.bgmOn ? 'active' : ''}" id="da-bgm-toggle" title="Bật/tắt nhạc nền">${ap.bgmOn ? '🎵' : '🔇'}</button>
          <input type="range" min="0" max="100" value="${Math.round(ap.volume * 100)}" class="da-vol" id="da-vol-slider" aria-label="Âm lượng" />
          ${rightBtnsHtml}
        </div>
      </div>`;
  }

  function bindTopbarAudio() {
    const b = overlayEl.querySelector('#da-bgm-toggle');
    if (b) b.onclick = () => { const on = audio().toggleBgm(); b.textContent = on ? '🎵' : '🔇'; b.classList.toggle('active', on); };
    const s = overlayEl.querySelector('#da-vol-slider');
    if (s) s.oninput = () => audio().setVolume(Number(s.value) / 100);
  }

  function render() {
    if (!overlayEl) return;
    const me = getMe();
    const lim = getLimits();
    const remain = Math.max(0, MAX_DUELS_PER_DAY - lim.total);

    if (match && match.phase === 'waiting') {
      const pList = Object.values(match.participants || {});
      const shareUrl = `${location.origin}${location.pathname}?room=${encodeURIComponent(match.duelId)}`;
      const qrSvg = window.APP_QR && window.APP_QR.toSvg ? window.APP_QR.toSvg(shareUrl, 132) : '';
      overlayEl.innerHTML = `
        ${renderTopbar(`🏠 Phòng chờ • ${esc(match.duelId)}`, `<button type="button" class="da-icon-btn danger" id="da-leave-room">↩ Rời phòng</button>`)}
        <div class="da-main">
          <div class="da-panel da-dark-stage">
            <div class="da-room-code-box">
              <div>
                <div style="font-size:0.78rem;color:#99f6e4;font-weight:700">MÃ PHÒNG THI ĐẤU (gửi bạn bè)</div>
                <div class="da-room-code">${esc(match.duelId)}</div>
                <div style="font-size:0.8rem;color:#cbd5e1;margin-top:2px">${esc(topicTitleById(match.topicId))} • ${match.count} câu • ${match.timePerQ}s/câu • Cược +${match.stakeWin}/−${match.stakeLose} XP</div>
                <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap">
                  <button type="button" class="da-icon-btn active" id="da-copy-code">📋 Copy mã</button>
                  <button type="button" class="da-icon-btn" id="da-copy-link">🔗 Copy link mời</button>
                </div>
              </div>
              ${qrSvg ? `<div class="da-qr-box" title="Quét QR vào phòng">${qrSvg}</div>` : ''}
            </div>
            ${noticeMsg ? `<div style="padding:8px 12px;border-radius:10px;background:rgba(245,158,11,.2);border:1px solid #fde047;margin-bottom:10px;font-weight:700;font-size:.86rem">${esc(noticeMsg)}</div>` : ''}
            <div style="font-size:0.84rem;font-weight:800;color:#99f6e4;margin-bottom:8px">Người chơi trong phòng (${pList.length}/${match.maxPlayers}):</div>
            <div class="da-roster-grid">
              ${pList.map(p => {
                const showEmote = p.emote && (Date.now() - Number(p.emoteAt || 0) < 12000);
                return `
                <div class="da-roster-card ready">
                  ${renderAvatar(p.avatar || 'dna', { size: 58, isBot: p.isBot, botDiff: p.botDiff, xp: p.xp, streak: p.streak })}
                  <div style="font-weight:800;font-size:0.88rem">${esc(p.name)}${p.key === match.hostKey ? ' 👑' : ''}</div>
                  <div style="font-size:0.74rem;color:#a7f3d0">${p.isBot ? '🤖 Sẵn sàng' : '✅ Đã sẵn sàng'}</div>
                  ${showEmote ? `<span class="da-emote-bubble">${esc(p.emote)}</span>` : ''}
                </div>`;
              }).join('')}
              ${pList.length < 2 ? `
                <div class="da-roster-card waiting-slot">
                  <div style="font-size:2rem">⏳</div>
                  <div style="font-weight:800;font-size:0.84rem">Đang chờ đối thủ...</div>
                  <div style="font-size:0.72rem;color:#cbd5e1">Gửi mã <b>${esc(match.duelId)}</b> hoặc thêm Bot</div>
                </div>` : ''}
            </div>
            <div class="da-emote-bar">
              ${EMOTES.map(em => `<button type="button" class="da-emote-chip" data-da-emote="${esc(em)}">${esc(em)}</button>`).join('')}
            </div>
            <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
              ${match.isHost ? `
                <button type="button" class="cls-btn emerald" id="da-host-start" style="font-size:1rem;padding:10px 22px">🚀 Bắt đầu ngay (${pList.length} người)</button>
                ${pList.length < match.maxPlayers ? `<button type="button" class="cls-btn amber" id="da-add-bot">➕ Thêm Bot (${selectedBot.label})</button>` : ''}
                <button type="button" class="da-icon-btn active" id="da-broadcast-room">📢 Phát kèo toàn sảnh</button>
              ` : `<div style="font-weight:700;color:#fde047;padding:8px">⏳ Đang chờ chủ phòng bấm Bắt đầu...</div>`}
            </div>
          </div>
        </div>`;
      bindTopbarAudio();
      overlayEl.querySelector('#da-leave-room').onclick = leaveOrCloseRoom;
      overlayEl.querySelector('#da-copy-code').onclick = () => { navigator.clipboard?.writeText(match.duelId).catch(() => {}); notify(`✅ Đã copy mã phòng ${match.duelId}`); };
      overlayEl.querySelector('#da-copy-link').onclick = () => { navigator.clipboard?.writeText(shareUrl).catch(() => {}); notify('✅ Đã copy link mời vào phòng!'); };
      const stBtn = overlayEl.querySelector('#da-host-start');
      if (stBtn) stBtn.onclick = hostStartRoom;
      const abBtn = overlayEl.querySelector('#da-add-bot');
      if (abBtn) abBtn.onclick = addBotToRoom;
      const bcBtn = overlayEl.querySelector('#da-broadcast-room');
      if (bcBtn) {
        bcBtn.onclick = () => {
          if (canCloud()) {
            const bId = `win_${makeSeed()}`;
            const msg = `⚔️ ${match.me.name} đang mở phòng ${match.duelId} (${match.count} câu • +${match.stakeWin} XP) — vào chiến ngay!`;
            markWinSeen(bId);
            db().collection('hub_duels').doc(bId).set({
              duelId: bId, seed: 'broadcast', count: match.count, kind: 'broadcast',
              winnerName: match.me.name, message: msg, createdMs: Date.now(), updatedMs: Date.now()
            }).catch(() => {});
          }
          notify('📢 Đã phát kèo tới toàn sảnh Đấu trường!');
          audio().sfx('join');
        };
      }
      overlayEl.querySelectorAll('[data-da-emote]').forEach(eb => {
        eb.onclick = () => {
          const em = eb.dataset.daEmote;
          if (!match || !match.me) return;
          const pKey = match.participants[match.me.key] ? match.me.key : (match.hostKey && match.participants[match.hostKey] ? match.hostKey : Object.keys(match.participants)[0]);
          if (!pKey || !match.participants[pKey]) return;
          const nowTs = Date.now();
          match.participants[pKey].emote = em;
          match.participants[pKey].emoteAt = nowTs;
          const pCopy = { ...match.participants[pKey] };
          if (canCloud()) {
            db().collection('hub_duels').doc(match.duelId).set({
              participants: { [pKey]: pCopy },
              updatedMs: nowTs
            }, { merge: true }).catch(() => {});
          }
          audio().sfx('tick');
          render();
        };
      });
      return;
    }

    if (match && match.phase === 'countdown') {
      const pList = Object.values(match.participants || {});
      const opp = pList.find(p => p.key !== match.me.key) || { name: 'Đấu thủ', level: 1, avatar: 'bot', isBot: true, botDiff: selectedBot.id };
      overlayEl.innerHTML = `
        ${renderTopbar('⚔️ Chuẩn bị chiến đấu!', '')}
        <div class="da-main">
          <div class="da-panel da-dark-stage">
            <div class="da-vs-banner">
              <div class="da-vs-fighter">
                ${renderAvatar(match.me.avatar, { size: 78, xp: match.me.xp, streak: match.me.streak })}
                <div class="da-vs-name">${esc(match.me.name)}</div>
                <span class="da-pill emerald">Lv.${match.me.level}</span>
              </div>
              <div class="da-vs-badge">VS</div>
              <div class="da-vs-fighter">
                ${pList.length > 2
                  ? `<div style="font-size:2.4rem">👥</div><div class="da-vs-name">${pList.length} Đấu thủ</div><span class="da-pill amber">Đua Top 1</span>`
                  : `${renderAvatar(opp.avatar || 'dna', { size: 78, isBot: opp.isBot, botDiff: opp.botDiff, xp: opp.xp || 0 })}<div class="da-vs-name">${esc(opp.name)}</div><span class="da-pill amber">Lv.${opp.level || 1}</span>`}
              </div>
            </div>
            <div style="text-align:center;color:#ccfbf1;font-weight:700;font-size:0.9rem">
              ${esc(topicTitleById(match.topicId))} • ${match.count} câu • ${match.timePerQ}s/câu • Thưởng +${match.stakeWin} XP
            </div>
            <div class="da-countdown">${match.countdown}</div>
            <div style="text-align:center;color:#94a3b8;font-size:0.84rem;font-weight:700">Trả lời càng nhanh & Combo càng cao → điểm càng bứt phá!</div>
          </div>
        </div>`;
      bindTopbarAudio();
      return;
    }

    if (match && match.phase === 'done') {
      const ranking = match.ranking || Object.values(match.participants || {}).sort((a, b) => b.score - a.score);
      const badges = [];
      const meP = match.participants[match.me.key] || { correct: 0, score: 0 };
      if (meP.correct === match.questions.length) badges.push('🎯 Bách Phát Bách Trúng');
      if (match.elapsedSec <= match.questions.length * 7) badges.push('⚡ Thần Tốc');
      if (lim.winStreak >= 2 && match.mode === 'room') badges.push(`🔥 Chuỗi thắng x${lim.winStreak}`);
      const medal = i => i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`;
      overlayEl.innerHTML = `
        ${renderTopbar('🏆 Kết quả đối đầu', `<button type="button" class="da-icon-btn danger" id="da-done-close">✕ Đóng</button>`)}
        <div class="da-main">
          <div class="da-panel da-dark-stage" style="text-align:center">
            <h2 style="margin:0 0 8px;font-size:1.45rem;color:#fde047">${esc(match.resultText)}</h2>
            <div style="font-size:1.05rem;font-weight:900;color:${match.xpDelta >= 0 ? '#6ee7b7' : '#fca5a5'};margin-bottom:8px">
              XP: ${match.xpDelta >= 0 ? `+${match.xpDelta}` : match.xpDelta} XP • Tổng điểm: ${meP.score}đ (${meP.correct}/${match.questions.length} • ${match.elapsedSec}s)
            </div>
            ${badges.length ? `<div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-bottom:10px">${badges.map(b => `<span class="da-pill amber">${b}</span>`).join('')}</div>` : ''}
            <div class="da-podium-list">
              ${ranking.map((p, i) => `
                <div class="da-podium-row ${i === 0 ? 'rank-1' : ''} ${p.key === match.me.key ? 'is-me' : ''}">
                  <span style="font-size:1.25rem;width:30px;text-align:center;font-weight:900">${medal(i)}</span>
                  ${renderAvatar(p.avatar || 'dna', { size: 42, isBot: p.isBot, botDiff: p.botDiff, xp: p.xp || 0 })}
                  <div style="text-align:left;flex:1;min-width:0">
                    <div style="font-weight:800;font-size:0.94rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.name)}${p.key === match.me.key ? ' (Bạn)' : ''}</div>
                    <div style="font-size:0.78rem;color:#cbd5e1">${p.correct || 0}/${match.questions.length} đúng • ${p.sec || '—'}s</div>
                  </div>
                  <div style="font-weight:900;font-size:1.05rem;color:#fde047">${p.score || 0}đ</div>
                </div>`).join('')}
            </div>
            <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px">
              <button type="button" class="cls-btn amber" id="da-rematch">🔥 Tái đấu</button>
              <button type="button" class="cls-btn primary" id="da-toggle-review">${showReview ? '🙈 Ẩn đáp án' : '📋 Xem lại đáp án'}</button>
              <button type="button" class="cls-btn" id="da-back-lobby">🏠 Về Sảnh</button>
            </div>
            ${showReview ? `
              <div class="da-review-list">
                ${(match.reviewItems || []).map(r => `
                  <div class="da-review-item ${r.ok ? 'ok' : 'bad'}">
                    <div style="font-weight:800;margin-bottom:3px">Câu ${r.num} ${r.ok ? `✅ (+${r.earned}đ)` : '❌'} — ${r.prompt}</div>
                    <div>Bạn chọn: <b>${esc(r.userText)}</b> • Đáp án đúng: <b style="color:#15803d">${esc(r.correctText)}</b></div>
                    ${r.explanation ? `<div style="color:#475569;margin-top:3px;font-size:0.8rem">💡 ${esc(r.explanation)}</div>` : ''}
                  </div>`).join('')}
              </div>` : ''}
          </div>
        </div>`;
      bindTopbarAudio();
      overlayEl.querySelector('#da-done-close').onclick = close;
      overlayEl.querySelector('#da-back-lobby').onclick = () => { clearMatchTimers(); match = null; showReview = false; render(); };
      overlayEl.querySelector('#da-toggle-review').onclick = () => { showReview = !showReview; render(); };
      overlayEl.querySelector('#da-rematch').onclick = () => {
        if (match.mode === 'bot') startBotDuel();
        else { clearMatchTimers(); match = null; createOnlineRoom(); }
      };
      return;
    }

    if (match && match.phase === 'play') {
      const q = match.questions[match.idx] || {};
      const chApi = window.APP_CHALLENGE;
      const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
      const hasOpts = Array.isArray(q.options) && q.options.length > 0;
      const promptHtml = q.prompt || q.question || q.stem || 'Đang tải...';
      const visHtml = (chApi && chApi.renderVisualHtml) ? chApi.renderVisualHtml(q) : '';
      const list = Object.values(match.participants || {}).sort((a, b) => b.score - a.score);
      const meP = match.participants[match.me.key] || { score: 0, correct: 0 };
      const oppP = list.find(p => p.key !== match.me.key);
      const pctTime = Math.round((match.timeLeft / match.timePerQ) * 100);

      let inputHtml = '';
      if (hasOpts) {
        inputHtml = `<div class="da-opts-grid">
          ${q.options.map((opt, i) => {
            const optVal = (opt && typeof opt === 'object') ? (opt.value !== undefined ? opt.value : i) : opt;
            const rawLbl = (opt && typeof opt === 'object') ? (opt.label ?? opt.text ?? String(optVal)) : String(opt);
            const cleanLbl = stripOptPrefix(rawLbl);
            const isCorr = String(optVal) === String(q.correctValue !== undefined ? q.correctValue : q.answer);
            const isPick = match.answered && String(match.lastPicked) === String(optVal);
            const isElim = !match.answered && Array.isArray(match.eliminatedOpts) && match.eliminatedOpts.includes(i);
            const cls = match.answered ? (isCorr ? 'correct' : (isPick ? 'wrong' : '')) : (isElim ? 'eliminated' : '');
            return `<button type="button" class="da-opt-btn ${cls}" data-da-opt="${i}" ${(match.answered || isElim) ? 'disabled' : ''}><b>${letters[i] || i + 1}.</b> ${esc(cleanLbl)}</button>`;
          }).join('')}
        </div>`;
      } else {
        inputHtml = `
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px">
            <input type="text" id="da-short-inp" class="da-input" style="flex:1;min-width:160px;font-size:1rem;padding:10px" placeholder="Nhập đáp án..." value="${esc(match.lastUserText || '')}" ${match.answered ? 'disabled' : ''} />
            <button type="button" id="da-short-sub" class="cls-btn primary" ${match.answered ? 'disabled' : ''}>✅ Gửi</button>
            <button type="button" id="da-short-skip" class="cls-btn" ${match.answered ? 'disabled' : ''}>⏭ Bỏ qua</button>
          </div>`;
      }

      const progressHud = list.length <= 2 && oppP ? `
        <div class="da-progress-row">
          <div class="da-prog-box">
            ${renderAvatar(match.me.avatar, { size: 40, xp: match.me.xp, mood: match.moodMe })}
            <div class="da-prog-meta">
              <div class="da-prog-top"><span class="da-prog-name">${esc(match.me.name)}</span><span>${meP.score || 0}đ • ${meP.correct || 0}/${match.questions.length}</span></div>
              <div class="da-prog-bar"><div class="da-prog-fill" style="width:${Math.round(((meP.correct || 0) / match.questions.length) * 100)}%;background:#0d9488"></div></div>
            </div>
          </div>
          <div class="da-prog-box">
            ${renderAvatar(oppP.avatar || 'dna', { size: 40, isBot: oppP.isBot, botDiff: oppP.botDiff, xp: oppP.xp || 0, mood: match.moodOpp })}
            <div class="da-prog-meta">
              <div class="da-prog-top"><span class="da-prog-name">${esc(oppP.name)}</span><span id="da-opp-txt">${oppP.score || 0}đ • ${oppP.correct || 0}/${match.questions.length}</span></div>
              <div class="da-prog-bar"><div id="da-opp-bar" class="da-prog-fill" style="width:${Math.round(((oppP.correct || 0) / match.questions.length) * 100)}%;background:#ef4444"></div></div>
            </div>
          </div>
        </div>` : `
        <div class="da-mini-lb" id="da-mini-lb">
          ${list.map((p, i) => `<span class="da-lb-chip ${p.key === match.me.key ? 'me' : ''}">#${i + 1} ${renderAvatar(p.avatar || 'dna', { size: 22, isBot: p.isBot, botDiff: p.botDiff })} ${esc(p.name)}: ${p.score || 0}đ</span>`).join('')}
        </div>`;

      overlayEl.innerHTML = `
        ${renderTopbar(
          `⚔️ Câu ${match.idx + 1}/${match.questions.length}`,
          `<span class="da-pill amber" id="da-q-timer-txt" data-sec="${Math.ceil(match.timeLeft)}">⏱️ ${Math.ceil(match.timeLeft)}s</span>
           ${match.streak >= 2 ? `<span class="da-pill fire">🔥 x${match.streak}</span>` : ''}
           <button type="button" class="da-icon-btn danger" id="da-quit">Rút lui</button>`
        )}
        <div class="da-main">
          <div class="da-panel">
            ${progressHud}
            <div class="da-q-timer-wrap"><div id="da-q-timer-fill" class="da-q-timer-fill${match.timeLeft <= 5 ? ' danger' : match.timeLeft <= 10 ? ' warn' : ''}" style="width:${pctTime}%"></div></div>
            ${q.kindLabel ? `<span class="da-pill" style="background:#e0f2fe;color:#0369a1;border:none;margin-bottom:6px">${esc(q.kindLabel)}${(q.topicTitle && !String(q.kindLabel).includes(q.topicTitle)) ? ` • ${esc(q.topicTitle)}` : ''}</span>` : ''}
            <div class="da-powerups-row">
              <button type="button" class="da-pw-btn" id="da-pw-fifty" ${(!match.powerUps?.fifty || match.answered || !hasOpts || q.options.length < 4) ? 'disabled' : ''}>✂️ 50/50</button>
              <button type="button" class="da-pw-btn" id="da-pw-freeze" ${(!match.powerUps?.freeze || match.answered) ? 'disabled' : ''}>🧊 +10s</button>
              <button type="button" class="da-pw-btn ${match.doubleArmed ? 'armed' : ''}" id="da-pw-double" ${(!match.powerUps?.double || match.answered) ? 'disabled' : ''}>${match.doubleArmed ? '⚡ x2 Đang bật!' : '⚡ x2 điểm'}</button>
            </div>
            ${visHtml ? `<div class="da-visual-wrap">${visHtml}</div>` : ''}
            <div class="da-prompt">${promptHtml}</div>
            ${inputHtml}
            ${match.answered ? `<div style="margin-top:8px;padding:7px 12px;border-radius:10px;font-weight:800;font-size:.88rem;background:${match.lastCorrect ? '#dcfce7;color:#166534' : '#fee2e2;color:#991b1b'}">${match.lastCorrect ? `✅ Chính xác! +${match.lastEarned}đ${match.streak >= 2 ? ` (Combo x${match.streak}!)` : ''}` : `❌ Chưa đúng — Đáp án đúng: ${esc((match.reviewItems[match.reviewItems.length - 1] || {}).correctText || '')}`}</div>` : ''}
          </div>
        </div>`;
      bindTopbarAudio();
      const pwF = overlayEl.querySelector('#da-pw-fifty');
      if (pwF) pwF.onclick = () => {
        if (!match || !match.powerUps.fifty || match.answered || !hasOpts || q.options.length < 4) return;
        const wrongs = [];
        q.options.forEach((opt, i) => {
          const val = (opt && typeof opt === 'object') ? (opt.value !== undefined ? opt.value : i) : opt;
          if (String(val) !== String(q.correctValue !== undefined ? q.correctValue : q.answer)) wrongs.push(i);
        });
        wrongs.sort(() => Math.random() - 0.5);
        match.eliminatedOpts = wrongs.slice(0, 2);
        match.powerUps.fifty = false;
        audio().sfx('tick');
        render();
      };
      const pwFr = overlayEl.querySelector('#da-pw-freeze');
      if (pwFr) pwFr.onclick = () => {
        if (!match || !match.powerUps.freeze || match.answered) return;
        match.timeLeft = Math.min(match.timePerQ + 10, match.timeLeft + 10);
        match.powerUps.freeze = false;
        audio().sfx('join');
        render();
      };
      const pwD = overlayEl.querySelector('#da-pw-double');
      if (pwD) pwD.onclick = () => {
        if (!match || !match.powerUps.double || match.answered) return;
        match.doubleArmed = true;
        match.powerUps.double = false;
        audio().sfx('go');
        render();
      };
      overlayEl.querySelector('#da-quit').onclick = () => {
        if (confirm('Rút lui khỏi trận đấu và quay về Sảnh?')) leaveOrCloseRoom();
      };
      if (hasOpts) {
        overlayEl.querySelectorAll('[data-da-opt]').forEach(b => {
          b.onclick = () => {
            const idx = Number(b.dataset.daOpt);
            const opt = q.options[idx];
            const val = (opt && typeof opt === 'object') ? (opt.value !== undefined ? opt.value : idx) : opt;
            const lbl = (opt && typeof opt === 'object') ? (opt.label ?? opt.text ?? String(val)) : String(opt);
            handleAnswer(val, lbl);
          };
        });
      } else {
        const inp = overlayEl.querySelector('#da-short-inp');
        const sub = overlayEl.querySelector('#da-short-sub');
        const skp = overlayEl.querySelector('#da-short-skip');
        const doSub = () => handleAnswer(inp ? inp.value.trim() : '');
        if (sub) sub.onclick = doSub;
        if (skp) skp.onclick = () => handleAnswer('', 'Bỏ qua', true);
        if (inp) { inp.focus(); inp.onkeydown = e => { if (e.key === 'Enter') doSub(); }; }
      }
      return;
    }

    // LOBBY VIEW
    const hist = getHistory();
    const topicOpts = getTopicOptions();
    if (!topicOpts.some(x => x.id === selectedTopic)) selectedTopic = 'all';
    const rank = window.APP_DUEL_AVATARS ? window.APP_DUEL_AVATARS.getRank(me ? me.xp : 0, lim.winStreak) : { label: 'Đồng' };
    const avList = window.APP_DUEL_AVATARS ? window.APP_DUEL_AVATARS.AVATARS : [];

    overlayEl.innerHTML = `
      ${renderTopbar('<span class="da-title-long">⚔️ Đấu trường Sinh học 3.0</span><span class="da-title-short">⚔️ Đấu trường</span>', `<span class="da-pill emerald">PvP: ${remain}/${MAX_DUELS_PER_DAY}</span><button type="button" class="da-icon-btn" id="da-refresh">🔄</button><button type="button" class="da-icon-btn danger" id="da-close">✕ Đóng</button>`)}
      <div class="da-main">
        <div class="da-panel">
          ${me ? `
            <div class="da-me-strip">
              <div class="da-me-left">
                ${renderAvatar(me.avatar, { size: 52, xp: me.xp, streak: lim.winStreak })}
                <div>
                  <div class="da-me-name">${esc(me.name)}</div>
                  <div class="da-me-sub">Lv.${me.level} • ${me.xp} XP • Hạng ${rank.label}${lim.winStreak > 0 ? ` • 🔥 Chuỗi ${lim.winStreak}` : ''}</div>
                </div>
              </div>
              <button type="button" class="da-icon-btn active" id="da-toggle-av">${showAvatarPicker ? '✓ Xong' : '🎭 Đổi Avatar'}</button>
            </div>
            ${showAvatarPicker ? `
              <div style="background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:14px;padding:10px;margin-bottom:12px">
                <div style="font-size:.8rem;font-weight:800;color:#0f766e">Chọn nhân vật Sinh học đại diện (Khung viền tự nâng hạng theo XP & Chuỗi thắng):</div>
                <div class="da-avatar-grid">
                  ${avList.map(a => `
                    <button type="button" class="da-avatar-pick ${me.avatar === a.id ? 'active' : ''}" data-da-av="${a.id}">
                      ${renderAvatar(a.id, { size: 48, xp: me.xp, streak: lim.winStreak })}
                      <span>${esc(a.name)}</span>
                    </button>`).join('')}
                </div>
              </div>` : ''}
          ` : `<div style="padding:10px 12px;background:#fef3c7;border-radius:10px;margin-bottom:10px;font-weight:700">Hãy đặt tên học sinh trước khi vào phòng thi đấu!</div>`}

          ${noticeMsg ? `<div style="padding:8px 12px;border-radius:10px;background:#fef3c7;border:1px solid #f59e0b;margin-bottom:10px;font-weight:700;font-size:.85rem">${esc(noticeMsg)}</div>` : ''}

          <div class="da-tabs">
            <button type="button" class="da-tab ${activeTab === 'rooms' ? 'active' : ''}" id="da-tab-rooms">🏠 Phòng đấu (${publicRooms.length})</button>
            <button type="button" class="da-tab ${activeTab === 'online' ? 'active' : ''}" id="da-tab-online">🟢 Online (${onlineList.length})</button>
            <button type="button" class="da-tab ${activeTab === 'bot' ? 'active' : ''}" id="da-tab-bot">🤖 Đấu Bot</button>
            <button type="button" class="da-tab ${activeTab === 'history' ? 'active' : ''}" id="da-tab-history">📜 Lịch sử (${hist.length})</button>
          </div>

          ${activeTab !== 'history' ? `
            <div class="da-cfg-bar">
              <label class="da-cfg-field">Chuyên đề (Lớp ${getActiveGrade()})
                <select id="da-cfg-topic">${topicOpts.map(t => `<option value="${esc(t.id)}" ${selectedTopic === t.id ? 'selected' : ''}>${esc(t.title)}</option>`).join('')}</select>
              </label>
              <label class="da-cfg-field">Số câu
                <select id="da-cfg-count">${[6, 10, 15].map(c => `<option value="${c}" ${selectedCount === c ? 'selected' : ''}>${c} câu</option>`).join('')}</select>
              </label>
              <label class="da-cfg-field">Thời gian/câu
                <select id="da-cfg-time">${[20, 30, 45].map(t => `<option value="${t}" ${selectedTimePerQ === t ? 'selected' : ''}>${t} giây</option>`).join('')}</select>
              </label>
            </div>` : ''}

          ${activeTab === 'rooms' ? `
            <div style="font-size:.8rem;font-weight:800;margin-bottom:4px">Mức cược XP phòng mới:</div>
            <div class="da-stake-grid">
              ${STAKES.map(st => `<button type="button" class="da-stake-card ${selectedStake.id === st.id ? 'active' : ''}" data-da-stake="${st.id}"><div style="font-weight:900;font-size:.92rem">${st.label}</div><div style="font-size:.74rem;color:#475569">${st.desc}</div></button>`).join('')}
            </div>
            <div class="da-room-actions">
              <div class="da-action-box">
                <div style="font-weight:900;font-size:.9rem">➕ Tạo phòng thi đấu mới</div>
                <div style="font-size:.76rem;color:#475569;margin:3px 0 8px">Tự sinh mã <b>BIO-XXXX</b> & mã QR mời bạn (1v1 hoặc nhóm 2–8)</div>
                <div style="display:flex;gap:6px">
                  <button type="button" class="cls-btn primary" id="da-create-1v1" style="flex:1">1v1</button>
                  <button type="button" class="cls-btn emerald" id="da-create-group" style="flex:1">Nhóm (8)</button>
                </div>
              </div>
              <div class="da-action-box">
                <div style="font-weight:900;font-size:.9rem">🔑 Vào bằng mã phòng</div>
                <div style="font-size:.76rem;color:#475569;margin:3px 0 4px">Nhập 4 kí tự cuối hoặc cả mã <b>BIO-XXXX</b></div>
                <div class="da-join-row">
                  <input type="text" id="da-join-code" class="da-input" placeholder="VD: AB12" maxlength="8" style="text-transform:uppercase;font-weight:800" />
                  <button type="button" class="cls-btn amber" id="da-join-btn">Vào →</button>
                </div>
              </div>
            </div>
            <div style="font-size:.82rem;font-weight:800;margin-bottom:6px">Phòng đang chờ người chơi:</div>
            ${publicRooms.length ? publicRooms.map(r => {
              const cnt = Object.keys(r.participants || {}).length;
              return `<div class="da-room-card">
                <div class="da-room-left">
                  ${renderAvatar((Object.values(r.participants || {})[0] || {}).avatar || 'dna', { size: 42 })}
                  <div>
                    <div><b>${esc(r.duelId)}</b> • Chủ phòng: <b>${esc(r.hostName)}</b></div>
                    <div style="font-size:.76rem;color:#475569">${esc(topicTitleById(r.topicId))} • ${r.count} câu • ${cnt}/${r.maxPlayers || 8} người</div>
                  </div>
                </div>
                <button type="button" class="cls-btn emerald" data-da-join="${esc(r.duelId)}">Vào phòng</button>
              </div>`;
            }).join('') : `<div style="padding:14px;background:#f1f5f9;border-radius:12px;text-align:center;color:#475569;font-size:.86rem">Chưa có phòng công khai đang chờ — bấm <b>Tạo phòng</b> hoặc chuyển sang tab <b>🤖 Đấu Bot</b> luyện ngay!</div>`}
          ` : activeTab === 'online' ? `
            <div style="font-size:.82rem;font-weight:800;margin-bottom:6px">Bạn bè đang Online (bấm mời tự động tạo phòng chờ 1v1):</div>
            ${onlineList.length ? onlineList.map(p => `
              <div class="da-player-card">
                <div class="da-player-left">
                  ${renderAvatar(p.avatar || 'dna', { size: 44, xp: p.xp || 0, streak: p.streak || 0 })}
                  <div>
                    <div><span class="da-online-dot"></span><b>${esc(p.nickname)}</b></div>
                    <div style="font-size:.76rem;color:#475569">Lv.${resolveTrueLevel(p.xp, p.level)} • ${p.xp || 0} XP • Lớp ${p.grade || 12}</div>
                  </div>
                </div>
                <button type="button" class="cls-btn amber" data-da-inv="${esc(p.playerKey)}">⚔️ Mời đấu</button>
              </div>`).join('') : `<div style="padding:14px;background:#f1f5f9;border-radius:12px;text-align:center;color:#475569;font-size:.85rem">Chưa có bạn nào khác online cùng lúc.<br/><button type="button" class="cls-btn primary" id="da-go-bot" style="margin-top:8px">🤖 Đấu luyện tập với Bot ngay</button></div>`}
            ${offlineTop10.length ? `
              <div class="da-ghost-strip">
                <div style="font-size:.82rem;font-weight:800;color:#9a3412;margin-bottom:4px">🏅 Thách đấu kỷ lục — Top 10 đang offline (Ghost • Săn Bounty!):</div>
                ${offlineTop10.map((p, idx) => {
                  const hasRec = typeof p.bestChallengeScore === 'number' && p.bestChallengeTotal;
                  const estPct = Math.min(85, Math.max(67, 60 + Math.floor((resolveTrueLevel(p.xp, p.level)) * 3)));
                  const recTxt = hasRec
                    ? `Kỷ lục ${p.bestChallengeScore}/${p.bestChallengeTotal}${p.bestChallengeSec ? ` • ${p.bestChallengeSec}s` : ''}`
                    : `Mốc mục tiêu ~${estPct}% • ${p.xp || 0} XP`;
                  const bi = getBountyInfo(p.nickname, idx);
                  const bHtml = bi.reward > 0
                    ? (bi.claimed ? `<span class="da-bounty-badge claimed">✅ Đã săn</span>` : `<span class="da-bounty-badge">💰 +${bi.reward} XP</span>`)
                    : '';
                  return `<div class="da-ghost-card">
                    <div class="da-player-left">
                      ${renderAvatar('dna', { size: 40, xp: p.xp || 0 })}
                      <div style="min-width:0">
                        <div><b>#${idx + 1} ${esc(p.nickname)}</b>${bHtml}</div>
                        <div style="font-size:.75rem;color:#475569">Lv.${resolveTrueLevel(p.xp, p.level)} • ${esc(recTxt)}</div>
                      </div>
                    </div>
                    <button type="button" class="cls-btn primary" data-da-ghost="${idx}" style="font-size:.78rem;padding:6px 10px">👻 Thách đấu kỷ lục</button>
                  </div>`;
                }).join('')}
              </div>
            ` : ''}
          ` : activeTab === 'bot' ? `
            <div style="font-size:.82rem;font-weight:800;color:#0f766e">Đấu luyện với AI — KHÔNG trừ lượt PvP ngày, KHÔNG mất XP!</div>
            <div class="da-bot-grid">
              ${BOT_LEVELS.map(b => `
                <button type="button" class="da-bot-card ${selectedBot.id === b.id ? 'active' : ''}" data-da-bot="${b.id}">
                  ${renderAvatar('bot', { size: 58, isBot: true, botDiff: b.id })}
                  <div style="font-weight:900;font-size:.94rem">${b.label}</div>
                  <div style="font-size:.76rem;color:#475569">${b.desc}</div>
                  <span class="da-pill emerald" style="font-size:.72rem">Thắng +${b.winXp} XP</span>
                </button>`).join('')}
            </div>
            <div style="text-align:center">
              <button type="button" class="cls-btn emerald" id="da-start-bot" style="font-size:1rem;padding:11px 28px">🚀 Bắt đầu đấu với ${esc(selectedBot.label)}</button>
            </div>
          ` : `
            ${hist.length ? hist.map(h => {
              const modeLabel = (String(h.oppName || '').includes('Bot') && (!h.mode || h.mode === 'PvP' || h.mode === 'Online')) ? 'Bot' : (h.mode || 'PvP');
              const ptsTxt = (h.mode === 'Thách đấu')
                ? ''
                : `${Number(h.myPts) || 0}đ • `;
              return `
              <div class="da-player-card">
                <div style="min-width:0;flex:1 1 180px">
                  <b>${esc(h.outcome)}</b> vs <b>${esc(h.oppName)}</b> (${ptsTxt}${h.myScore}/${h.total} • ${h.elapsedSec}s)
                  <div style="font-size:.74rem;color:#64748b">${esc(modeLabel)} • ${esc(h.at)}</div>
                </div>
                <span style="font-weight:900;color:${h.xpDelta >= 0 ? '#059669' : '#dc2626'}">${h.xpDelta >= 0 ? `+${h.xpDelta}` : h.xpDelta} XP</span>
              </div>`;
            }).join('') : '<div style="color:#64748b;padding:16px;text-align:center">Chưa có trận đấu nào.</div>'}
          `}
        </div>
      </div>`;

    bindTopbarAudio();
    overlayEl.querySelector('#da-close').onclick = close;
    overlayEl.querySelector('#da-refresh').onclick = () => { sendPresenceHeartbeat(); fetchOnlineAndEvents(); notify('🔄 Đã làm mới sảnh đấu'); };
    overlayEl.querySelector('#da-tab-rooms').onclick = () => { activeTab = 'rooms'; render(); };
    overlayEl.querySelector('#da-tab-online').onclick = () => { activeTab = 'online'; render(); };
    overlayEl.querySelector('#da-tab-bot').onclick = () => { activeTab = 'bot'; render(); };
    overlayEl.querySelector('#da-tab-history').onclick = () => { activeTab = 'history'; render(); };

    const tAv = overlayEl.querySelector('#da-toggle-av');
    if (tAv) tAv.onclick = () => { showAvatarPicker = !showAvatarPicker; render(); };
    overlayEl.querySelectorAll('[data-da-av]').forEach(b => {
      b.onclick = () => { if (window.APP_DUEL_AVATARS) window.APP_DUEL_AVATARS.setSelectedId(b.dataset.daAv); audio().sfx('tick'); render(); };
    });

    const ct = overlayEl.querySelector('#da-cfg-topic'); if (ct) ct.onchange = () => { selectedTopic = ct.value; };
    const cc = overlayEl.querySelector('#da-cfg-count'); if (cc) cc.onchange = () => { selectedCount = Number(cc.value) || 6; };
    const ctm = overlayEl.querySelector('#da-cfg-time'); if (ctm) ctm.onchange = () => { selectedTimePerQ = Number(ctm.value) || 30; };

    overlayEl.querySelectorAll('[data-da-stake]').forEach(b => {
      b.onclick = () => { selectedStake = STAKES.find(s => s.id === b.dataset.daStake) || STAKES[1]; render(); };
    });
    const c1 = overlayEl.querySelector('#da-create-1v1'); if (c1) c1.onclick = () => createOnlineRoom({ maxPlayers: 2 });
    const cg = overlayEl.querySelector('#da-create-group'); if (cg) cg.onclick = () => createOnlineRoom({ maxPlayers: 8 });
    const jb = overlayEl.querySelector('#da-join-btn');
    const ji = overlayEl.querySelector('#da-join-code');
    if (jb && ji) {
      jb.onclick = () => joinRoomByCode(ji.value);
      ji.onkeydown = e => { if (e.key === 'Enter') joinRoomByCode(ji.value); };
    }
    overlayEl.querySelectorAll('[data-da-join]').forEach(b => { b.onclick = () => joinRoomByCode(b.dataset.daJoin); });
    overlayEl.querySelectorAll('[data-da-inv]').forEach(b => {
      b.onclick = () => { const t = onlineList.find(x => x.playerKey === b.dataset.daInv); if (t) inviteOnlinePlayer(t); };
    });
    overlayEl.querySelectorAll('[data-da-ghost]').forEach(b => {
      b.onclick = () => {
        const gIdx = Number(b.dataset.daGhost);
        const target = offlineTop10[gIdx];
        if (target && window.APP_SHELL && typeof window.APP_SHELL.startTop10Duel === 'function') {
          close();
          window.APP_SHELL.startTop10Duel(target, { rankIdx: gIdx });
        }
      };
    });
    const gb = overlayEl.querySelector('#da-go-bot'); if (gb) gb.onclick = () => { activeTab = 'bot'; render(); };
    overlayEl.querySelectorAll('[data-da-bot]').forEach(b => {
      b.onclick = () => { selectedBot = BOT_LEVELS.find(x => x.id === b.dataset.daBot) || BOT_LEVELS[1]; render(); };
    });
    const sb = overlayEl.querySelector('#da-start-bot'); if (sb) sb.onclick = startBotDuel;
  }

  function boot() {
    if (heartbeatIv) clearInterval(heartbeatIv);
    if (pollIv) clearInterval(pollIv);
    setTimeout(() => {
      sendPresenceHeartbeat();
      fetchOnlineAndEvents();
      try {
        const params = new URLSearchParams(location.search);
        const rm = params.get('room');
        if (rm) open({ tab: 'rooms', roomCode: rm });
      } catch (e) {}
    }, 3500);
    heartbeatIv = setInterval(sendPresenceHeartbeat, 45000);
    pollIv = setInterval(fetchOnlineAndEvents, 12000);
  }
  boot();

  window.APP_DUEL_ARENA = {
    open,
    close,
    refresh: fetchOnlineAndEvents,
    createRoom: createOnlineRoom,
    joinRoom: joinRoomByCode,
    pushHistory,
    getBountyInfo,
    claimBounty,
    recordDuelOutcome
  };
})();
