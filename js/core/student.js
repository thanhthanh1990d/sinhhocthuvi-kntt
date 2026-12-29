/**
 * Mô-đun Hồ sơ Học sinh (Sinhhocthuvi-KNTT):
 * Lưu Nickname, tích lũy XP tổng & XP hằng ngày, thăng cấp qua 12 Danh hiệu Sinh học 12.
 */
window.APP_STUDENT = (function () {
  const STORAGE_KEY = 'sh12_hub_profiles_v1';

  const RANKS = [
    { level: 1, minXp: 0, icon: '🌱', title: 'Tập sự Sinh học', desc: 'Bước đầu làm quen nền tảng tương tác Sinh học 12 — KNTT.' },
    { level: 2, minXp: 40, icon: '🔬', title: 'Quan sát viên Tế bào', desc: 'Nắm vững quy ước ký hiệu, cấu trúc cơ bản và phân tích dữ liệu.' },
    { level: 3, minXp: 100, icon: '🧬', title: 'Kỹ thuật viên Phân tử', desc: 'Giải mã thành thạo cơ chế di truyền ở cấp độ phân tử & tế bào.' },
    { level: 4, minXp: 180, icon: '⚗️', title: 'Chuyên viên Đột biến', desc: 'Phân biệt chính xác các dạng đột biến và cơ chế điều hòa gene.' },
    { level: 5, minXp: 300, icon: '📊', title: 'Bậc thầy Quy luật Lai', desc: 'Xử lý nhanh các phép lai phân tích, hoán vị gene và tương tác.' },
    { level: 6, minXp: 460, icon: '🧪', title: 'Nhà Phân tích Xác suất', desc: 'Thành thạo lưới Punnett, tính xác suất phân số và dự đoán con.' },
    { level: 7, minXp: 680, icon: '🔎', title: 'Thám tử Phả hệ', desc: 'Suy luận chuẩn xác quy luật di truyền và kiểu gene qua nhiều thế hệ.' },
    { level: 8, minXp: 950, icon: '🩺', title: 'Cố vấn Di truyền Y học', desc: 'Vận dụng thành thạo kiến thức bệnh di truyền người và tư vấn di truyền.' },
    { level: 9, minXp: 1280, icon: '🌿', title: 'Nhà Thống kê Quần thể', desc: 'Làm chủ cân bằng Hardy–Weinberg và cấu trúc di truyền quần thể.' },
    { level: 10, minXp: 1650, icon: '🦴', title: 'Nhà Nghiên cứu Tiến hóa', desc: 'Hiểu sâu sắc tác động của các nhân tố tiến hóa và hình thành loài.' },
    { level: 11, minXp: 2100, icon: '🌍', title: 'Chuyên gia Hệ sinh thái', desc: 'Phân tích nhạy bén lưới thức ăn, tháp sinh thái và chu trình vật chất.' },
    { level: 12, minXp: 2600, icon: '🏆', title: 'Thủ khoa Sinh học 12', desc: 'Danh hiệu cao nhất — Chinh phục toàn diện Sinh học 12 Kết nối tri thức!' }
  ];

  function todayDateKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function createEmptyStore() {
    return {
      activeId: null,
      profiles: {}
    };
  }

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createEmptyStore();
      const parsed = JSON.parse(raw);
      return {
        activeId: parsed.activeId || null,
        profiles: parsed.profiles && typeof parsed.profiles === 'object' ? parsed.profiles : {}
      };
    } catch (e) {
      return createEmptyStore();
    }
  }

  let store = loadStore();

  function saveStore() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch (e) {}
  }

  function normalizeDailyFields(p) {
    const today = todayDateKey();
    if (p.dailyDate !== today) {
      p.dailyDate = today;
      p.dailyXp = 0;
    } else if (typeof p.dailyXp !== 'number' || p.dailyXp < 0) {
      p.dailyXp = 0;
    }
    if (!Array.isArray(p.completedItems)) {
      p.completedItems = Array.isArray(p.completedVariants) ? p.completedVariants.slice() : [];
    }
    if (!Array.isArray(p.awardedKeys)) p.awardedKeys = [];
    return p;
  }

  function makeProfileId(nickname) {
    const clean = String(nickname || '').trim().toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    return 'stu_' + (clean || 'hs') + '_' + Math.random().toString(36).slice(2, 6);
  }

  function getRankForXp(xp) {
    const val = Math.max(0, Number(xp) || 0);
    let current = RANKS[0];
    for (let i = 0; i < RANKS.length; i++) {
      if (val >= RANKS[i].minXp) current = RANKS[i];
    }
    const idx = RANKS.findIndex(r => r.level === current.level);
    const next = idx < RANKS.length - 1 ? RANKS[idx + 1] : null;
    const span = next ? (next.minXp - current.minXp) : 1;
    const gained = next ? (val - current.minXp) : span;
    const progressPct = next ? Math.min(100, Math.max(0, Math.round((gained / span) * 100))) : 100;
    const xpToNext = next ? Math.max(0, next.minXp - val) : 0;
    return { ...current, next, progressPct, xpToNext };
  }

  function createProfileObject(id, nickname, isGuest) {
    return {
      id,
      nickname,
      isGuest: Boolean(isGuest),
      xp: 0,
      dailyXp: 0,
      dailyDate: todayDateKey(),
      streak: 0,
      bestStreak: 0,
      correctActions: 0,
      totalActions: 0,
      completedItems: [],
      awardedKeys: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }

  function ensureActiveProfile() {
    if (store.activeId && store.profiles[store.activeId]) {
      return normalizeDailyFields(store.profiles[store.activeId]);
    }
    if (!store.profiles.__guest__) {
      store.profiles.__guest__ = createProfileObject('__guest__', '', true);
    }
    store.activeId = '__guest__';
    return normalizeDailyFields(store.profiles.__guest__);
  }

  function formatProfile(p) {
    normalizeDailyFields(p);
    return {
      ...p,
      completedCount: p.completedItems.length,
      displayName: p.nickname ? p.nickname : 'Khách (Chưa đặt tên)',
      rank: getRankForXp(p.xp)
    };
  }

  function inferGradeFromName(rawName) {
    const s = String(rawName || '').toUpperCase();
    if (/(?:^|[\s\-_.,(])10(?:\s*[A-Z]\d*|$|[\s\-_.,)])/.test(s)) return 10;
    if (/(?:^|[\s\-_.,(])11(?:\s*[A-Z]\d*|$|[\s\-_.,)])/.test(s)) return 11;
    if (/(?:^|[\s\-_.,(])12(?:\s*[A-Z]\d*|$|[\s\-_.,)])/.test(s)) return 12;
    return null;
  }

  function getGrade() {
    const cur = ensureActiveProfile();
    const g = Number(cur.grade);
    if ([10, 11, 12].includes(g)) return g;
    const inferred = inferGradeFromName(cur.nickname);
    return inferred || 12;
  }

  function setGrade(grade) {
    const g = [10, 11, 12].includes(Number(grade)) ? Number(grade) : 12;
    const cur = ensureActiveProfile();
    cur.grade = g;
    cur.updatedAt = new Date().toISOString();
    saveStore();
    return g;
  }

  function getActiveProfile() {
    const p = ensureActiveProfile();
    if (![10, 11, 12].includes(Number(p.grade))) {
      p.grade = inferGradeFromName(p.nickname) || 12;
    }
    return formatProfile(p);
  }

  function findProfileByNickname(nickname) {
    const target = String(nickname || '').trim().toLowerCase();
    if (!target) return null;
    return Object.values(store.profiles).find(
      p => !p.isGuest && p.nickname && p.nickname.trim().toLowerCase() === target
    ) || null;
  }

  function saveNickname(rawName) {
    const nickname = String(rawName || '').trim().slice(0, 32);
    if (!nickname) return { ok: false, error: 'Vui lòng nhập nickname hoặc tên học sinh.' };

    const cur = ensureActiveProfile();
    const existing = findProfileByNickname(nickname);

    if (existing && existing.id !== cur.id) {
      normalizeDailyFields(existing);
      if (cur.isGuest && cur.xp > 0) {
        existing.xp += cur.xp;
        if (cur.dailyDate === existing.dailyDate) {
          existing.dailyXp += cur.dailyXp || 0;
        }
        existing.correctActions += cur.correctActions || 0;
        existing.totalActions += cur.totalActions || 0;
        existing.bestStreak = Math.max(existing.bestStreak || 0, cur.bestStreak || 0);
        (cur.completedItems || []).forEach(v => {
          if (!existing.completedItems.includes(v)) existing.completedItems.push(v);
        });
        (cur.awardedKeys || []).forEach(k => {
          if (!existing.awardedKeys.includes(k)) existing.awardedKeys.push(k);
        });
        delete store.profiles.__guest__;
      }
      existing.updatedAt = new Date().toISOString();
      store.activeId = existing.id;
      saveStore();
      return { ok: true, switched: true, profile: getActiveProfile() };
    }

    const inferredG = inferGradeFromName(nickname);
    if (cur.isGuest) {
      const newId = makeProfileId(nickname);
      const promoted = {
        ...cur,
        id: newId,
        nickname,
        grade: inferredG || cur.grade || 12,
        isGuest: false,
        updatedAt: new Date().toISOString()
      };
      delete store.profiles.__guest__;
      store.profiles[newId] = promoted;
      store.activeId = newId;
    } else {
      cur.nickname = nickname;
      if (inferredG) cur.grade = inferredG;
      cur.updatedAt = new Date().toISOString();
    }

    saveStore();
    return { ok: true, switched: false, profile: getActiveProfile() };
  }

  function switchOrCreateStudent(rawName) {
    const nickname = String(rawName || '').trim().slice(0, 32);
    if (!nickname) return { ok: false, error: 'Vui lòng nhập nickname cho học sinh mới.' };

    const existing = findProfileByNickname(nickname);
    if (existing) {
      normalizeDailyFields(existing);
      existing.updatedAt = new Date().toISOString();
      store.activeId = existing.id;
      saveStore();
      return { ok: true, existed: true, profile: getActiveProfile() };
    }

    const newId = makeProfileId(nickname);
    store.profiles[newId] = createProfileObject(newId, nickname, false);
    store.activeId = newId;
    saveStore();
    return { ok: true, existed: false, profile: getActiveProfile() };
  }

  function selectProfileById(id) {
    if (!store.profiles[id]) return false;
    store.activeId = id;
    normalizeDailyFields(store.profiles[id]);
    saveStore();
    return true;
  }

  function deleteProfileById(id) {
    if (!store.profiles[id]) return false;
    delete store.profiles[id];
    if (store.activeId === id) {
      const remaining = getAllProfiles();
      store.activeId = remaining.length ? remaining[0].id : null;
    }
    saveStore();
    return true;
  }

  function clearAllProfiles() {
    store = createEmptyStore();
    saveStore();
  }

  function addXpToProfile(p, amount) {
    normalizeDailyFields(p);
    const val = Math.max(0, Number(amount) || 0);
    p.xp = (p.xp || 0) + val;
    p.dailyXp = (p.dailyXp || 0) + val;
    p.dailyDate = todayDateKey();
  }

  function recordProgress({ rewardKey, xpAmount, isCorrect, reason, completedTag }) {
    const p = ensureActiveProfile();
    p.totalActions = (p.totalActions || 0) + 1;

    if (!isCorrect) {
      p.streak = 0;
      p.updatedAt = new Date().toISOString();
      saveStore();
      return { awarded: false, xpAdded: 0, leveledUp: false, profile: getActiveProfile() };
    }

    p.correctActions = (p.correctActions || 0) + 1;
    p.streak = (p.streak || 0) + 1;
    p.bestStreak = Math.max(p.bestStreak || 0, p.streak);

    if (completedTag && !p.completedItems.includes(completedTag)) {
      p.completedItems.push(completedTag);
    }

    if (!rewardKey || p.awardedKeys.includes(rewardKey)) {
      p.updatedAt = new Date().toISOString();
      saveStore();
      return { awarded: false, xpAdded: 0, leveledUp: false, profile: getActiveProfile() };
    }

    const oldRank = getRankForXp(p.xp);
    let bonus = 0;
    let streakBonusReason = '';
    if (p.streak > 0 && p.streak % 5 === 0) {
      bonus = 10;
      streakBonusReason = ` (+${bonus} XP chuỗi ${p.streak} đúng liên tiếp 🔥)`;
    }

    const totalAdded = Math.max(0, Number(xpAmount) || 0) + bonus;
    p.awardedKeys.push(rewardKey);
    addXpToProfile(p, totalAdded);
    p.updatedAt = new Date().toISOString();
    saveStore();

    const newRank = getRankForXp(p.xp);
    return {
      awarded: totalAdded > 0,
      xpAdded: totalAdded,
      reason: (reason || 'Hoàn thành chính xác!') + streakBonusReason,
      oldRank,
      newRank,
      leveledUp: newRank.level > oldRank.level,
      profile: getActiveProfile()
    };
  }

  function getLastNamedProfile() {
    const named = Object.values(store.profiles)
      .filter(p => !p.isGuest && p.nickname)
      .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
    if (store.activeId && store.profiles[store.activeId] && !store.profiles[store.activeId].isGuest) {
      return formatProfile(store.profiles[store.activeId]);
    }
    if (named.length) {
      return formatProfile(named[0]);
    }
    return null;
  }

  function recordChallengeBonus(xpAmount, reason, meta = {}) {
    const p = ensureActiveProfile();
    const oldRank = getRankForXp(p.xp);
    const gain = Math.max(0, Number(xpAmount) || 0);
    addXpToProfile(p, gain);
    p.challengesCompleted = (p.challengesCompleted || 0) + 1;
    if (meta.duelWon) {
      p.duelWins = (p.duelWins || 0) + 1;
    }
    if (typeof meta.score === 'number' && typeof meta.total === 'number' && meta.total > 0) {
      const pct = Math.round((meta.score / meta.total) * 100);
      const prevPct = typeof p.bestChallengePct === 'number' ? p.bestChallengePct : -1;
      const better = pct > prevPct || (pct === prevPct && typeof meta.secsUsed === 'number' && (!p.bestChallengeSec || meta.secsUsed < p.bestChallengeSec));
      if (better) {
        p.bestChallengePct = pct;
        p.bestChallengeScore = meta.score;
        p.bestChallengeTotal = meta.total;
        if (typeof meta.secsUsed === 'number') p.bestChallengeSec = meta.secsUsed;
      }
    }
    p.updatedAt = new Date().toISOString();
    saveStore();
    const newRank = getRankForXp(p.xp);
    return {
      awarded: gain > 0,
      xpAdded: gain,
      reason: reason || 'Hoàn thành bài Thử thách!',
      oldRank,
      newRank,
      leveledUp: newRank.level > oldRank.level,
      profile: getActiveProfile()
    };
  }

  function getAllProfiles() {
    return Object.values(store.profiles)
      .filter(p => !p.isGuest || p.xp > 0)
      .map(formatProfile)
      .sort((a, b) => (b.xp - a.xp) || String(b.updatedAt).localeCompare(String(a.updatedAt)));
  }

  function getCompletedByTopic(topicId) {
    const p = ensureActiveProfile();
    const prefix = `${topicId}:`;
    return (p.completedItems || []).filter(tag => tag.startsWith(prefix));
  }

  function exportCloudSnapshot() {
    const p = ensureActiveProfile();
    return {
      nickname: p.nickname || '',
      xp: Math.max(0, Number(p.xp) || 0),
      dailyXp: p.dailyDate === todayDateKey() ? (Number(p.dailyXp) || 0) : 0,
      dailyDate: p.dailyDate || todayDateKey(),
      streak: Math.max(0, Number(p.streak) || 0),
      bestStreak: Math.max(0, Number(p.bestStreak) || 0),
      correctActions: Math.max(0, Number(p.correctActions) || 0),
      totalActions: Math.max(0, Number(p.totalActions) || 0),
      challengesCompleted: Math.max(0, Number(p.challengesCompleted) || 0),
      duelWins: Math.max(0, Number(p.duelWins) || 0),
      bestChallengePct: typeof p.bestChallengePct === 'number' ? p.bestChallengePct : null,
      bestChallengeScore: typeof p.bestChallengeScore === 'number' ? p.bestChallengeScore : null,
      bestChallengeTotal: typeof p.bestChallengeTotal === 'number' ? p.bestChallengeTotal : null,
      bestChallengeSec: typeof p.bestChallengeSec === 'number' ? p.bestChallengeSec : null,
      completedItems: (p.completedItems || []).slice(-2000),
      awardedKeys: (p.awardedKeys || []).slice(-2000),
      updatedAt: p.updatedAt || new Date().toISOString()
    };
  }

  function importAndMergeCloudSnapshot(uid, snap, fallbackName) {
    if (!uid && !snap) return getActiveProfile();
    const cur = ensureActiveProfile();
    const profileKey = uid ? `stu_cloud_${String(uid).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 28)}` : cur.id;
    let target = store.profiles[profileKey];
    const cleanName = String((snap && snap.nickname) || fallbackName || cur.nickname || 'Học sinh').trim().slice(0, 32);

    if (!target) {
      target = createProfileObject(profileKey, cleanName, false);
      if (cur && (cur.isGuest || cur.xp > 0) && cur.id !== profileKey) {
        target.xp = Math.max(0, Number(cur.xp) || 0);
        if (cur.dailyDate === todayDateKey()) target.dailyXp = Math.max(0, Number(cur.dailyXp) || 0);
        target.streak = Math.max(0, Number(cur.streak) || 0);
        target.bestStreak = Math.max(0, Number(cur.bestStreak) || 0);
        target.correctActions = Math.max(0, Number(cur.correctActions) || 0);
        target.totalActions = Math.max(0, Number(cur.totalActions) || 0);
        target.challengesCompleted = Math.max(0, Number(cur.challengesCompleted) || 0);
        target.duelWins = Math.max(0, Number(cur.duelWins) || 0);
        target.completedItems = [...new Set(cur.completedItems || [])];
        target.awardedKeys = [...new Set(cur.awardedKeys || [])];
      }
      store.profiles[profileKey] = target;
    }

    normalizeDailyFields(target);
    if (!target.nickname && cleanName) target.nickname = cleanName;
    target.isGuest = false;
    target.cloudUid = uid || target.cloudUid || '';

    if (snap && typeof snap === 'object') {
      target.xp = Math.max(target.xp || 0, Number(snap.xp) || 0);
      const today = todayDateKey();
      if (snap.dailyDate === today) {
        target.dailyDate = today;
        target.dailyXp = Math.max(target.dailyXp || 0, Number(snap.dailyXp) || 0);
      }
      target.streak = Math.max(target.streak || 0, Number(snap.streak) || 0);
      target.bestStreak = Math.max(target.bestStreak || 0, Number(snap.bestStreak) || 0);
      target.correctActions = Math.max(target.correctActions || 0, Number(snap.correctActions) || 0);
      target.totalActions = Math.max(target.totalActions || 0, Number(snap.totalActions) || 0);
      target.challengesCompleted = Math.max(target.challengesCompleted || 0, Number(snap.challengesCompleted) || 0);
      target.duelWins = Math.max(target.duelWins || 0, Number(snap.duelWins) || 0);
      if (typeof snap.bestChallengePct === 'number') {
        const curPct = typeof target.bestChallengePct === 'number' ? target.bestChallengePct : -1;
        if (snap.bestChallengePct > curPct) {
          target.bestChallengePct = snap.bestChallengePct;
          target.bestChallengeScore = snap.bestChallengeScore;
          target.bestChallengeTotal = snap.bestChallengeTotal;
          target.bestChallengeSec = snap.bestChallengeSec;
        }
      }
      const compSet = new Set([...(target.completedItems || []), ...(Array.isArray(snap.completedItems) ? snap.completedItems : [])]);
      target.completedItems = [...compSet].slice(-2500);
      const keySet = new Set([...(target.awardedKeys || []), ...(Array.isArray(snap.awardedKeys) ? snap.awardedKeys : [])]);
      target.awardedKeys = [...keySet].slice(-2500);
    }

    target.updatedAt = new Date().toISOString();
    store.activeId = target.id;
    saveStore();
    return getActiveProfile();
  }

  function adjustXp(delta, reason, meta = {}) {
    const p = ensureActiveProfile();
    const d = Number(delta) || 0;
    const oldRank = getRankForXp(p.xp);
    if (d >= 0) {
      addXpToProfile(p, d);
    } else {
      p.xp = Math.max(0, (Number(p.xp) || 0) + d);
    }
    if (meta.duelWon) p.duelWins = (p.duelWins || 0) + 1;
    p.updatedAt = new Date().toISOString();
    saveStore();
    return { xpDelta: d, newXp: p.xp, leveledUp: getRankForXp(p.xp).level > oldRank.level, profile: getActiveProfile(), reason: reason || '' };
  }

  return {
    RANKS,
    todayDateKey,
    getRankForXp,
    getGrade,
    setGrade,
    inferGradeFromName,
    getActiveProfile,
    getLastNamedProfile,
    saveNickname,
    switchOrCreateStudent,
    selectProfileById,
    deleteProfileById,
    clearAllProfiles,
    recordProgress,
    recordChallengeBonus,
    adjustXp,
    getAllProfiles,
    getCompletedByTopic,
    exportCloudSnapshot,
    importAndMergeCloudSnapshot
  };
})();
