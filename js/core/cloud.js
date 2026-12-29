/**
 * Mô-đun Cloud (Firebase sinhhoc12ab) cho nền tảng Sinhhocthuvi-KNTT:
 * - Thiết kế chịu tải quy mô 500 Giáo viên + 5.000 Học sinh/Khách:
 *   + Tách collection hub_teachers (vòng đời 365 ngày, tạm khóa 7 ngày đối soát, khóa vĩnh viễn)
 *   + Tách collection hub_class_stats (khóa ghép teacherUid_clientId_profileId, chống chồng chéo 100%)
 *   + Gắn định danh liên kết (?gv=teacherCode) & gom lô đồng bộ (debounce + flush) tiết kiệm quota Spark
 *   + Lưu cấu hình liên hệ gia hạn công khai tại hub_settings/platform
 */
window.APP_CLOUD = (function () {
  const BUILTIN_FIREBASE_CONFIG = {
    apiKey: "AIzaSyCMcutXJjjS0MbU2f5B0UuUHcyNeSblQIE",
    authDomain: "sinhhoc12ab.firebaseapp.com",
    projectId: "sinhhoc12ab",
    storageBucket: "sinhhoc12ab.firebasestorage.app",
    messagingSenderId: "621887603397",
    appId: "1:621887603397:web:bffae432274982520366ac",
    measurementId: "G-382LG1MS0T"
  };

  const COLLECTIONS = {
    users: 'hub_users',
    visits: 'hub_visits',
    teachers: 'hub_teachers',
    teacherBadges: 'hub_teacher_badges',
    classStats: 'hub_class_stats',
    settings: 'hub_settings',
    vipCatalog: 'hub_vip_catalog',
    qstats: 'hub_qstats',
    exchangeLogs: 'hub_exchange_logs',
    adminKeyPool: 'hub_admin_key_pool',
    keyLeases: 'hub_key_leases',
    leaderboard: 'hub_leaderboard',
    dailyLeaderboard: 'hub_daily_leaderboard',
    duels: 'hub_duels',
    reviewSets: 'hub_review_sets'
  };

  const SUPER_ADMIN_EMAIL = 'lythanhthanh1990d@gmail.com';
  const DEFAULT_DURATION_DAYS = 365;
  const RENEWAL_WARN_DAYS = 30;
  const LOCK_GRACE_DAYS = 7;

  const CLIENT_ID_KEY = 'sh12_hub_device_client_id_v1';
  const ACTIVE_TEACHER_REF_KEY = 'sh12_hub_active_teacher_ref_v1';
  const VISIT_DAILY_MARK_KEY = 'sh12_hub_visit_daily_mark_v1';
  const PLATFORM_SETTINGS_CACHE_KEY = 'sh12_hub_platform_settings_v1';

  let fbApp = null;
  let fbAuth = null;
  let fbDb = null;
  let currentUser = null;
  let initPromise = null;
  let authListeners = [];
  let lastLoggedSessionKey = null;
  let syncDebounceTimer = null;
  let hasPendingSync = false;
  let cachedTeacherRecord = null;
  let cachedPlatformSettings = loadCachedPlatformSettings();

  function getOrCreateClientId() {
    try {
      let id = localStorage.getItem(CLIENT_ID_KEY);
      if (!id) {
        id = 'dev_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
        localStorage.setItem(CLIENT_ID_KEY, id);
      }
      return id;
    } catch (e) {
      return 'dev_' + Math.random().toString(36).slice(2, 10);
    }
  }

  function todayDateKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function isPermissionErr(e) {
    const msg = String((e && (e.code || e.message)) || '').toLowerCase();
    return msg.includes('permission') || msg.includes('missing or insufficient');
  }

  function loadCachedPlatformSettings() {
    try {
      const raw = localStorage.getItem(PLATFORM_SETTINGS_CACHE_KEY);
      return raw ? JSON.parse(raw) : { renewalContact: 'Email Admin: lythanhthanh1990d@gmail.com' };
    } catch (e) {
      return { renewalContact: 'Email Admin: lythanhthanh1990d@gmail.com' };
    }
  }

  function detectDeviceMeta() {
    const ua = navigator.userAgent || '';
    let os = 'Khác';
    if (/Android/i.test(ua)) os = 'Android';
    else if (/iPhone|iPad|iPod/i.test(ua)) os = 'iOS';
    else if (/Windows/i.test(ua)) os = 'Windows';
    else if (/Macintosh|Mac OS/i.test(ua)) os = 'macOS';
    else if (/Linux/i.test(ua)) os = 'Linux';

    let formFactor = 'Máy tính';
    // Chỉ phân loại là Điện thoại/Máy tính bảng dựa theo User-Agent thiết bị thật
    // (tránh gán nhầm Windows/macOS thành "Điện thoại" khi thu nhỏ cửa sổ trình duyệt trên PC)
    if (/Mobi|Android.*Mobile|iPhone|iPod/i.test(ua)) {
      formFactor = 'Điện thoại';
    } else if (/iPad|Tablet|Android(?!.*Mobile)/i.test(ua)) {
      formFactor = 'Máy tính bảng';
    }

    return {
      os,
      formFactor,
      deviceLabel: `${os} (${formFactor})`,
      screen: `${window.innerWidth || 0}x${window.innerHeight || 0}`
    };
  }

  function parseFirebaseConfig(rawInput) {
    if (BUILTIN_FIREBASE_CONFIG && BUILTIN_FIREBASE_CONFIG.apiKey && BUILTIN_FIREBASE_CONFIG.projectId) {
      return BUILTIN_FIREBASE_CONFIG;
    }
    if (!rawInput) return null;
    if (typeof rawInput === 'object' && rawInput.apiKey && rawInput.projectId) return rawInput;
    const text = String(rawInput).trim();
    if (!text) return null;
    try {
      const parsed = JSON.parse(text);
      if (parsed && parsed.apiKey && parsed.projectId) return parsed;
    } catch (e) {
      try {
        const match = text.match(/\{[\s\S]*\}/);
        if (match) {
          const jsonified = match[0]
            .replace(/([{,]\s*)([a-zA-Z0-9_]+)\s*:/g, '$1"$2":')
            .replace(/'/g, '"')
            .replace(/,\s*}/g, '}');
          const parsed = JSON.parse(jsonified);
          if (parsed && parsed.apiKey && parsed.projectId) return parsed;
        }
      } catch (e2) {}
    }
    return null;
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) {
        resolve();
        return;
      }
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error(`Không tải được ${src}`));
      document.head.appendChild(s);
    });
  }

  function onAuthChange(cb) {
    if (typeof cb === 'function') authListeners.push(cb);
  }

  function notifyAuthChange(user) {
    currentUser = user || null;
    if (!currentUser) cachedTeacherRecord = null;
    authListeners.forEach(cb => {
      try { cb(currentUser); } catch (e) {}
    });
  }

  /* ================= TEACHER CODE & LINK ATTRIBUTION (?gv=...) ================= */
  function generateTeacherCode(fullName, uid) {
    const cleanSlug = String(fullName || 'gv').trim().toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '')
      .slice(0, 8) || 'gv';
    const uidPart = String(uid || Math.random().toString(36).slice(2)).replace(/[^a-zA-Z0-9]/g, '').toLowerCase().slice(-4);
    return `gv_${cleanSlug}_${uidPart}`;
  }

  function getActiveTeacherRef() {
    try {
      const raw = localStorage.getItem(ACTIVE_TEACHER_REF_KEY);
      if (!raw) return { teacherUid: 'organic', teacherCode: 'organic', teacherName: '', school: '' };
      const parsed = JSON.parse(raw);
      if (parsed && (parsed.teacherUid || parsed.teacherCode)) {
        return {
          teacherUid: parsed.teacherUid || 'organic',
          teacherCode: parsed.teacherCode || 'organic',
          teacherName: parsed.teacherName || '',
          school: parsed.school || '',
          linkedAtMs: parsed.linkedAtMs || 0
        };
      }
    } catch (e) {}
    return { teacherUid: 'organic', teacherCode: 'organic', teacherName: '', school: '' };
  }

  function setActiveTeacherRef(refObj) {
    if (!refObj || (!refObj.teacherUid && !refObj.teacherCode)) return;
    try {
      localStorage.setItem(ACTIVE_TEACHER_REF_KEY, JSON.stringify({
        teacherUid: refObj.teacherUid || 'organic',
        teacherCode: refObj.teacherCode || 'organic',
        teacherName: String(refObj.teacherName || '').slice(0, 80),
        school: String(refObj.school || '').slice(0, 120),
        linkedAtMs: Date.now()
      }));
    } catch (e) {}
  }

  async function restoreStudentProgressForUser(userOverride) {
    const user = userOverride || currentUser;
    if (!fbDb || !user || !user.uid || !window.APP_STUDENT || typeof window.APP_STUDENT.importAndMergeCloudSnapshot !== 'function') {
      return { ok: false, restored: false };
    }
    let bestSnap = null;
    try {
      const lbDocId = `uid_${user.uid}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
      const lbSnap = await fbDb.collection(COLLECTIONS.leaderboard).doc(lbDocId).get();
      if (lbSnap.exists) {
        const d = lbSnap.data() || {};
        if (d.studentProgress && typeof d.studentProgress === 'object') {
          bestSnap = d.studentProgress;
        } else if (typeof d.xp === 'number') {
          bestSnap = {
            nickname: d.nickname || '',
            xp: d.xp || 0,
            dailyXp: d.dailyXp || 0,
            dailyDate: d.updatedDate || todayDateKey(),
            correctActions: d.correctActions || 0,
            totalActions: d.totalActions || 0,
            completedItems: [],
            awardedKeys: []
          };
        }
      }
    } catch (e) {}
    try {
      const uSnap = await fbDb.collection(COLLECTIONS.users).doc(user.uid).get();
      if (uSnap.exists) {
        const uData = uSnap.data() || {};
        if (uData.studentProgress && typeof uData.studentProgress === 'object') {
          if (!bestSnap || (Number(uData.studentProgress.xp) || 0) > (Number(bestSnap.xp) || 0)) {
            bestSnap = uData.studentProgress;
          }
        }
      }
    } catch (e) {}
    const fallbackName = user.displayName || (user.email ? user.email.split('@')[0] : 'Học sinh');
    const merged = window.APP_STUDENT.importAndMergeCloudSnapshot(user.uid, bestSnap, fallbackName);
    try { await syncUserSnapshot(user); } catch (e) {}
    return { ok: true, restored: Boolean(bestSnap), profile: merged };
  }

  function clearActiveTeacherRef() {
    try {
      localStorage.removeItem(ACTIVE_TEACHER_REF_KEY);
    } catch (e) {}
  }

  async function restoreStudentProgressForUser(userOverride) {
    const user = userOverride || currentUser;
    if (!fbDb || !user || !user.uid || !window.APP_STUDENT || typeof window.APP_STUDENT.importAndMergeCloudSnapshot !== 'function') {
      return { ok: false, restored: false };
    }
    let bestSnap = null;
    try {
      const lbDocId = `uid_${user.uid}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
      const lbSnap = await fbDb.collection(COLLECTIONS.leaderboard).doc(lbDocId).get();
      if (lbSnap.exists) {
        const d = lbSnap.data() || {};
        if (d.studentProgress && typeof d.studentProgress === 'object') {
          bestSnap = d.studentProgress;
        } else if (typeof d.xp === 'number') {
          bestSnap = {
            nickname: d.nickname || '',
            xp: d.xp || 0,
            dailyXp: d.dailyXp || 0,
            dailyDate: d.updatedDate || todayDateKey(),
            correctActions: d.correctActions || 0,
            totalActions: d.totalActions || 0,
            completedItems: [],
            awardedKeys: []
          };
        }
      }
    } catch (e) {}
    try {
      const uSnap = await fbDb.collection(COLLECTIONS.users).doc(user.uid).get();
      if (uSnap.exists) {
        const uData = uSnap.data() || {};
        if (uData.studentProgress && typeof uData.studentProgress === 'object') {
          if (!bestSnap || (Number(uData.studentProgress.xp) || 0) > (Number(bestSnap.xp) || 0)) {
            bestSnap = uData.studentProgress;
          }
        }
      }
    } catch (e) {}
    const fallbackName = user.displayName || (user.email ? user.email.split('@')[0] : 'Học sinh');
    const merged = window.APP_STUDENT.importAndMergeCloudSnapshot(user.uid, bestSnap, fallbackName);
    try { await syncUserSnapshot(user); } catch (e) {}
    return { ok: true, restored: Boolean(bestSnap), profile: merged };
  }

  function parseTeacherCodeFromUrl(searchStr) {
    try {
      const sp = new URLSearchParams(typeof searchStr === 'string' ? searchStr : window.location.search);
      const gv = (sp.get('gv') || '').trim();
      if (!gv || gv === 'organic') return '';
      return gv.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40);
    } catch (e) {
      return '';
    }
  }

  async function resolveTeacherFromUrl(searchStr) {
    const code = parseTeacherCodeFromUrl(searchStr);
    if (!code) return getActiveTeacherRef();

    // Lưu trước mã tạm để không mất dấu vết ngay cả trước khi DB query hoàn tất
    const cur = getActiveTeacherRef();
    if (cur.teacherCode !== code) {
      setActiveTeacherRef({ teacherUid: cur.teacherUid === 'organic' ? `code:${code}` : cur.teacherUid, teacherCode: code, teacherName: '' });
    }
    if (!fbDb) return getActiveTeacherRef();

    try {
      // Đọc thẻ công khai không chứa PII (chỉ uid, teacherCode, fullName, school)
      const badgeDoc = await fbDb.collection(COLLECTIONS.teacherBadges).doc(code).get();
      if (badgeDoc.exists) {
        const d = badgeDoc.data();
        const ref = {
          teacherUid: d.uid || '',
          teacherCode: d.teacherCode || code,
          teacherName: d.fullName || 'Giáo viên',
          school: d.school || ''
        };
        if (ref.teacherUid) {
          setActiveTeacherRef(ref);
          return ref;
        }
      }
      const snap = await fbDb.collection(COLLECTIONS.teacherBadges)
        .where('uid', '==', code)
        .limit(1)
        .get();
      if (!snap.empty) {
        const d = snap.docs[0].data();
        const ref = {
          teacherUid: d.uid || snap.docs[0].id,
          teacherCode: d.teacherCode || code,
          teacherName: d.fullName || 'Giáo viên',
          school: d.school || ''
        };
        setActiveTeacherRef(ref);
        return ref;
      }
    } catch (e) {}
    return getActiveTeacherRef();
  }

  function appendTeacherParam(url, explicitCode) {
    const tState = getCachedTeacherState();
    const code = explicitCode || (tState && tState.teacherCode) || '';
    if (!code || code === 'organic') return url;
    try {
      const u = new URL(url, window.location.href);
      u.searchParams.set('gv', code);
      return u.toString();
    } catch (e) {
      const sep = String(url).includes('?') ? '&' : '?';
      return `${url}${sep}gv=${encodeURIComponent(code)}`;
    }
  }

  /* ================= INIT & AUTH ================= */
  async function init(rawConfig) {
    const cfg = parseFirebaseConfig(rawConfig);
    if (!cfg) return { enabled: false, reason: 'Chưa cấu hình Firebase' };
    if (fbApp && fbAuth && fbDb) return { enabled: true, user: currentUser };
    if (initPromise) return initPromise;

    initPromise = (async () => {
      const BASE = 'https://www.gstatic.com/firebasejs/10.14.1';
      await loadScript(`${BASE}/firebase-app-compat.js`);
      await loadScript(`${BASE}/firebase-auth-compat.js`);
      await loadScript(`${BASE}/firebase-firestore-compat.js`);

      if (!window.firebase) throw new Error('Firebase SDK chưa sẵn sàng');
      fbApp = window.firebase.apps && window.firebase.apps.length
        ? window.firebase.app()
        : window.firebase.initializeApp(cfg);
      fbAuth = window.firebase.auth();
      fbDb = window.firebase.firestore();

      await resolveTeacherFromUrl(window.location.search);
      fetchPlatformSettings().catch(() => {});

      await new Promise(resolve => {
        let resolved = false;
        fbAuth.onAuthStateChanged(user => {
          notifyAuthChange(user);
          if (user) fetchPlatformSettings().catch(() => {});
          logVisitAndProfile(user);
          if (!resolved) {
            resolved = true;
            resolve();
          }
        });
      });

      return { enabled: true, user: currentUser };
    })().catch(err => {
      initPromise = null;
      return { enabled: false, reason: err.message };
    });

    return initPromise;
  }

  function isReady() {
    return Boolean(fbApp && fbAuth && fbDb);
  }

  function getCurrentUser() {
    return currentUser;
  }

  function isSuperAdmin(userOverride) {
    const u = userOverride !== undefined ? userOverride : currentUser;
    return Boolean(u && u.email && u.email.toLowerCase() === SUPER_ADMIN_EMAIL);
  }

  function isInAppWebView() {
    const ua = navigator.userAgent || '';
    return /Zalo|FBAN|FBAV|FB_IAB|Messenger|Instagram|Line\/|TikTok|BytedanceWebview|;\s*wv\)/i.test(ua);
  }

  async function signInWithGoogle() {
    if (!fbAuth) return { ok: false, error: 'Chưa kết nối Firebase Auth trong mục Quản trị.' };
    const provider = new window.firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      const res = await fbAuth.signInWithPopup(provider);
      return { ok: true, user: res.user };
    } catch (e) {
      if (e && e.code === 'auth/unauthorized-domain') {
        const host = window.location.hostname || 'hiện tại';
        return {
          ok: false,
          code: e.code,
          error: `Tên miền "${host}" chưa được cấp quyền Google OAuth trong Firebase. Nếu đang thử nghiệm cục bộ hãy mở bằng "http://localhost:${window.location.port || '8822'}/", hoặc thêm "${host}" vào Firebase Console → Authentication → Settings → Authorized domains, hoặc dùng tab Đăng nhập/Đăng ký Email.`
        };
      }
      if (e && (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment')) {
        await fbAuth.signInWithRedirect(provider);
        return { ok: true, redirecting: true };
      }
      return { ok: false, error: e.message || 'Đăng nhập Google thất bại.' };
    }
  }

  async function registerWithEmail(email, password, displayName) {
    if (!fbAuth) return { ok: false, error: 'Chưa kết nối Firebase Auth trong mục Quản trị.' };
    try {
      const cred = await fbAuth.createUserWithEmailAndPassword(String(email).trim(), String(password));
      if (displayName && cred.user) {
        await cred.user.updateProfile({ displayName: String(displayName).trim() });
        notifyAuthChange(fbAuth.currentUser);
      }
      return { ok: true, user: fbAuth.currentUser };
    } catch (e) {
      return { ok: false, error: e.message || 'Đăng ký tài khoản thất bại.' };
    }
  }

  async function signInWithEmail(email, password) {
    if (!fbAuth) return { ok: false, error: 'Chưa kết nối Firebase Auth.' };
    try {
      const cred = await fbAuth.signInWithEmailAndPassword(String(email).trim(), String(password));
      return { ok: true, user: cred.user };
    } catch (e) {
      return { ok: false, error: e.message || 'Sai email hoặc mật khẩu.' };
    }
  }

  async function signOut() {
    if (!fbAuth) return;
    cachedTeacherRecord = null;
    await fbAuth.signOut();
    notifyAuthChange(null);
  }

  /* ================= QUOTA-SAFE VISITS & PER-TEACHER CLASS STATS ================= */
  async function logVisitAndProfile(user) {
    if (!fbDb) return;
    const clientId = getOrCreateClientId();
    const actorId = (user && user.uid) ? user.uid : clientId;
    const ref = getActiveTeacherRef();
    const tUid = ref.teacherUid || 'organic';
    const today = todayDateKey();
    const dailyMark = `${today}_${actorId}_${tUid}`;

    let alreadyToday = false;
    try {
      alreadyToday = localStorage.getItem(VISIT_DAILY_MARK_KEY) === dailyMark;
    } catch (e) {}

    if (lastLoggedSessionKey !== dailyMark && !alreadyToday) {
      lastLoggedSessionKey = dailyMark;
      try { localStorage.setItem(VISIT_DAILY_MARK_KEY, dailyMark); } catch (e) {}
      const dev = detectDeviceMeta();
      const stu = window.APP_STUDENT ? window.APP_STUDENT.getActiveProfile() : null;
      try {
        await fbDb.collection(COLLECTIONS.visits).add({
          clientId,
          uid: actorId,
          teacherUid: tUid,
          teacherCode: ref.teacherCode || 'organic',
          isAuthenticated: Boolean(user),
          displayName: (user && user.displayName) || (stu && stu.nickname) || 'Khách',
          os: dev.os,
          formFactor: dev.formFactor,
          deviceLabel: dev.deviceLabel,
          screen: dev.screen,
          dateKey: today,
          tsMs: Date.now(),
          createdAt: new Date().toISOString()
        });
      } catch (e) {}
    }

    await syncUserSnapshot(user);
    await syncLeaderboardEntry({ skipIfZero: true });
  }

  async function syncLeaderboardEntry(extraStats = {}) {
    if (!fbDb) return { ok: false, error: 'offline' };
    const stu = window.APP_STUDENT ? window.APP_STUDENT.getActiveProfile() : null;
    if (!stu || !stu.nickname) return { ok: false, error: 'no_profile' };
    if (extraStats.skipIfZero && !(stu.xp > 0) && !(extraStats.duelWins > 0)) {
      return { ok: false, error: 'zero_xp' };
    }
    const clientId = getOrCreateClientId();
    const uidPart = (currentUser && currentUser.uid) ? `uid_${currentUser.uid}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) : '';
    const docId = uidPart || (stu.id ? `${clientId}_${stu.id}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) : clientId);
    const today = todayDateKey();
    const dailyXp = stu.dailyDate === today ? (Number(stu.dailyXp) || 0) : 0;
    const progressSnapshot = window.APP_STUDENT && typeof window.APP_STUDENT.exportCloudSnapshot === 'function'
      ? window.APP_STUDENT.exportCloudSnapshot()
      : null;

    const payload = {
      docId,
      clientId,
      uid: (currentUser && currentUser.uid) || '',
      nickname: String(stu.nickname).slice(0, 28),
      xp: Math.max(0, Math.min(500000, Number(stu.xp) || 0)),
      dailyXp: Math.max(0, Math.min(50000, dailyXp)),
      level: stu.rank ? Math.max(1, Math.min(12, Number(stu.rank.level) || 1)) : 1,
      rankTitle: String((stu.rank && stu.rank.title) || 'Tập sự Sinh học').slice(0, 60),
      rankBadge: String((stu.rank && stu.rank.icon) || '🌱').slice(0, 8),
      completedCount: Array.isArray(stu.completedItems) ? stu.completedItems.length : 0,
      correctActions: Number(stu.correctActions) || 0,
      totalActions: Number(stu.totalActions) || 0,
      updatedDate: today,
      updatedMs: Date.now(),
      updatedIso: new Date().toISOString()
    };
    if (progressSnapshot) payload.studentProgress = progressSnapshot;
    if (typeof extraStats.duelWins === 'number') payload.duelWins = extraStats.duelWins;
    if (typeof extraStats.bestChallengeScore === 'number') payload.bestChallengeScore = extraStats.bestChallengeScore;
    if (typeof extraStats.bestChallengeTotal === 'number') payload.bestChallengeTotal = extraStats.bestChallengeTotal;
    if (typeof extraStats.bestChallengeSec === 'number') payload.bestChallengeSec = extraStats.bestChallengeSec;

    try {
      await fbDb.collection(COLLECTIONS.leaderboard).doc(docId).set(payload, { merge: true });
      if (dailyXp > 0) {
        await fbDb.collection(COLLECTIONS.dailyLeaderboard).doc(today).collection('entries').doc(docId).set({
          ...payload,
          dateKey: today
        }, { merge: true });
      }
      return { ok: true, entry: payload };
    } catch (e) {
      return { ok: false, isPermissionError: isPermissionErr(e), error: e.message || 'sync_failed' };
    }
  }

  async function fetchTop10Leaderboard(mode = 'daily') {
    if (!fbDb) return { ok: false, items: [], isPermissionError: false, error: 'Chưa kết nối Firebase.' };
    const today = todayDateKey();
    try {
      if (mode === 'daily') {
        const snap = await fbDb
          .collection(COLLECTIONS.dailyLeaderboard)
          .doc(today)
          .collection('entries')
          .orderBy('dailyXp', 'desc')
          .limit(10)
          .get();
        const items = [];
        snap.forEach(doc => items.push(doc.data()));
        return { ok: true, mode: 'daily', items, fetchedAtMs: Date.now() };
      }
      const snap = await fbDb
        .collection(COLLECTIONS.leaderboard)
        .orderBy('xp', 'desc')
        .limit(10)
        .get();
      const items = [];
      snap.forEach(doc => items.push(doc.data()));
      return { ok: true, mode: 'total', items, fetchedAtMs: Date.now() };
    } catch (e) {
      return {
        ok: false,
        mode,
        items: [],
        isPermissionError: isPermissionErr(e),
        error: e.message || 'Không thể tải Bảng xếp hạng Cloud.'
      };
    }
  }

  function encodeDuelUrl(baseUrl, duelMeta) {
    const cleanBase = String(baseUrl || window.location.href).split('#')[0].split('?')[0];
    const params = new URLSearchParams();
    const idVal = String(duelMeta.duelId || duelMeta.seed || '');
    const seedVal = String(duelMeta.seed || duelMeta.duelId || '');
    params.set('duel', idVal);
    // Không lặp lại tham số seed nếu trùng hệt mã phòng duel để URL ngắn & QR thưa hơn
    if (seedVal && seedVal !== idVal) params.set('seed', seedVal);
    if (duelMeta.topicId && duelMeta.topicId !== 'all') params.set('tpc', String(duelMeta.topicId));
    const cntNum = Number(duelMeta.count) || 6;
    if (cntNum !== 6) params.set('cnt', String(cntNum));
    const scpVal = String(duelMeta.scopeId || duelMeta.scopeCaseId || 'all');
    if (scpVal && scpVal !== 'all') params.set('scp', scpVal);
    if (duelMeta.grade && String(duelMeta.grade) !== '12') params.set('grade', String(duelMeta.grade));
    if (duelMeta.setId) params.set('set', String(duelMeta.setId));
    const tState = getCachedTeacherState();
    const gvCode = duelMeta.teacherCode || (tState && tState.teacherCode) || '';
    if (gvCode && gvCode !== 'organic') params.set('gv', String(gvCode));
    const rawFrom = String(duelMeta.creatorName || '').trim();
    if (rawFrom && rawFrom !== 'Bạn cùng lớp' && rawFrom !== 'Người thách đấu') {
      params.set('from', rawFrom.slice(0, 24));
    }
    if (typeof duelMeta.creatorScore === 'number') params.set('sc', String(duelMeta.creatorScore));
    if (typeof duelMeta.creatorTotal === 'number') params.set('tot', String(duelMeta.creatorTotal));
    if (typeof duelMeta.creatorSec === 'number') params.set('sec', String(duelMeta.creatorSec));
    return `${cleanBase}?${params.toString()}`;
  }

  function parseDuelFromUrl(searchStr) {
    try {
      const sp = new URLSearchParams(typeof searchStr === 'string' ? searchStr : window.location.search);
      const duelId = sp.get('duel');
      if (!duelId) return null;
      const seed = sp.get('seed') || duelId;
      const topicId = sp.get('tpc') || 'all';
      const count = Math.max(4, Math.min(15, parseInt(sp.get('cnt') || '6', 10) || 6));
      const scopeId = sp.get('scp') || 'all';
      const grade = sp.get('grade') || '';
      const setId = sp.get('set') || '';
      const creatorName = sp.get('from') || '';
      const creatorScore = sp.has('sc') ? parseInt(sp.get('sc'), 10) : null;
      const creatorTotal = sp.has('tot') ? parseInt(sp.get('tot'), 10) : null;
      const creatorSec = sp.has('sec') ? parseInt(sp.get('sec'), 10) : null;
      return {
        duelId,
        seed,
        topicId,
        count,
        scopeId,
        grade,
        setId,
        creatorName,
        creatorScore: Number.isFinite(creatorScore) ? creatorScore : null,
        creatorTotal: Number.isFinite(creatorTotal) ? creatorTotal : null,
        creatorSec: Number.isFinite(creatorSec) ? creatorSec : null
      };
    } catch (e) {
      return null;
    }
  }

  async function saveDuelRoom(duelMeta, creatorEntry) {
    if (!fbDb || !duelMeta || !duelMeta.duelId) return { ok: false };
    const cleanId = String(duelMeta.duelId).replace(/[^a-zA-Z0-9_-]/g, '');
    if (!cleanId) return { ok: false };
    const docData = {
      duelId: cleanId,
      seed: String(duelMeta.seed || cleanId),
      topicId: String(duelMeta.topicId || 'all'),
      count: Number(duelMeta.count) || 6,
      scopeId: String(duelMeta.scopeId || duelMeta.scopeCaseId || 'all'),
      creatorName: String(duelMeta.creatorName || 'Người thách đấu').slice(0, 28),
      createdDate: todayDateKey(),
      createdMs: Date.now()
    };
    if (creatorEntry) docData.entries = [creatorEntry];
    try {
      await fbDb.collection(COLLECTIONS.duels).doc(cleanId).set(docData, { merge: true });
      return { ok: true, room: docData };
    } catch (e) {
      return { ok: false, isPermissionError: isPermissionErr(e) };
    }
  }

  async function fetchDuelRoom(duelId) {
    if (!fbDb || !duelId) return { ok: false };
    const cleanId = String(duelId).replace(/[^a-zA-Z0-9_-]/g, '');
    try {
      const snap = await fbDb.collection(COLLECTIONS.duels).doc(cleanId).get();
      if (!snap.exists) return { ok: false, notFound: true };
      return { ok: true, room: snap.data() };
    } catch (e) {
      return { ok: false, isPermissionError: isPermissionErr(e) };
    }
  }

  async function submitDuelEntry(duelMeta, entry) {
    if (!fbDb || !duelMeta || !duelMeta.duelId || !entry) return { ok: false };
    const cleanId = String(duelMeta.duelId).replace(/[^a-zA-Z0-9_-]/g, '');
    try {
      const ref = fbDb.collection(COLLECTIONS.duels).doc(cleanId);
      const snap = await ref.get();
      const existing = snap.exists ? snap.data() : {
        duelId: cleanId,
        seed: String(duelMeta.seed || cleanId),
        topicId: String(duelMeta.topicId || 'all'),
        count: Number(duelMeta.count) || 6,
        scopeId: String(duelMeta.scopeId || 'all'),
        creatorName: String(duelMeta.creatorName || entry.nickname || '').slice(0, 28),
        createdDate: todayDateKey(),
        createdMs: Date.now(),
        entries: []
      };
      const entries = Array.isArray(existing.entries) ? existing.entries.slice() : [];
      const key = entry.playerKey || entry.nickname;
      const idx = entries.findIndex(item => (item.playerKey || item.nickname) === key);
      if (idx >= 0) {
        const prev = entries[idx];
        const better = entry.score > prev.score || (entry.score === prev.score && entry.elapsedSec < prev.elapsedSec);
        if (better) entries[idx] = entry;
      } else {
        entries.push(entry);
      }
      entries.sort((a, b) => (b.score - a.score) || (a.elapsedSec - b.elapsedSec));
      await ref.set({ ...existing, entries, updatedMs: Date.now() }, { merge: true });
      return { ok: true, entries };
    } catch (e) {
      return { ok: false, isPermissionError: isPermissionErr(e) };
    }
  }

  async function syncUserSnapshot(userOverride) {
    const user = userOverride !== undefined ? userOverride : currentUser;
    if (!fbDb) return;
    hasPendingSync = false;
    const clientId = getOrCreateClientId();
    const docId = (user && user.uid) ? user.uid : clientId;
    const dev = detectDeviceMeta();
    const stu = window.APP_STUDENT ? window.APP_STUDENT.getActiveProfile() : null;
    const st = window.APP_ANALYTICS ? window.APP_ANALYTICS.getStats() : null;
    const tRef = getActiveTeacherRef();
    const today = todayDateKey();
    const studentProgress = (window.APP_STUDENT && typeof window.APP_STUDENT.exportCloudSnapshot === 'function')
      ? window.APP_STUDENT.exportCloudSnapshot()
      : null;

    try {
      const userDocPayload = {
        docId,
        clientId,
        uid: (user && user.uid) || '',
        isAuthenticated: Boolean(user),
        email: (user && user.email) || '',
        displayName: (user && user.displayName) || (stu && stu.nickname) || (user && user.email) || 'Khách (Thiết bị)',
        teacherUid: tRef.teacherUid || 'organic',
        teacherCode: tRef.teacherCode || 'organic',
        xp: stu ? (stu.xp || 0) : 0,
        dailyXp: stu ? (stu.dailyDate === today ? (stu.dailyXp || 0) : 0) : 0,
        level: stu ? stu.rank.level : 1,
        rankTitle: stu ? stu.rank.title : 'Tập sự Sinh học',
        completedCount: stu ? (stu.completedItems || []).length : 0,
        correctActions: stu ? (stu.correctActions || 0) : 0,
        totalActions: stu ? (stu.totalActions || 0) : 0,
        localSessions: st ? (st.sessions || 1) : 1,
        lastDevice: dev.deviceLabel,
        lastSeenMs: Date.now(),
        lastSeenIso: new Date().toISOString()
      };
      if (user && user.uid && studentProgress) {
        userDocPayload.studentProgress = studentProgress;
      }
      await fbDb.collection(COLLECTIONS.users).doc(docId).set(userDocPayload, { merge: true });

      // Nếu học sinh đã đăng nhập Google/Email: lưu thêm bản sao tiến độ vào hub_leaderboard/uid_{uid} để tự khôi phục đa thiết bị
      if (user && user.uid && studentProgress) {
        const lbDocId = `uid_${user.uid}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
        await fbDb.collection(COLLECTIONS.leaderboard).doc(lbDocId).set({
          docId: lbDocId,
          clientId,
          uid: user.uid,
          nickname: String(studentProgress.nickname || user.displayName || (user.email ? user.email.split('@')[0] : 'Học sinh')).slice(0, 28),
          xp: Math.max(0, Math.min(500000, Number(studentProgress.xp) || 0)),
          dailyXp: Math.max(0, Math.min(50000, Number(studentProgress.dailyXp) || 0)),
          level: stu && stu.rank ? stu.rank.level : 1,
          rankTitle: String((stu && stu.rank && stu.rank.title) || 'Tập sự Sinh học').slice(0, 60),
          rankBadge: String((stu && stu.rank && stu.rank.icon) || '🌱').slice(0, 8),
          completedCount: (studentProgress.completedItems || []).length,
          correctActions: Number(studentProgress.correctActions) || 0,
          totalActions: Number(studentProgress.totalActions) || 0,
          studentProgress,
          updatedDate: today,
          updatedMs: Date.now(),
          updatedIso: new Date().toISOString()
        }, { merge: true });
      }

      // Ghi tách riêng vào hub_class_stats theo cặp (teacherUid + clientId + profileId) để không chồng chéo giữa các GV
      if (tRef.teacherUid && tRef.teacherUid !== 'organic' && !String(tRef.teacherUid).startsWith('code:')) {
        const profilePart = stu && stu.id ? stu.id : 'guest';
        const classDocId = `${tRef.teacherUid}_${clientId}_${profilePart}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 96);
        await fbDb.collection(COLLECTIONS.classStats).doc(classDocId).set({
          docId: classDocId,
          teacherUid: tRef.teacherUid,
          teacherCode: tRef.teacherCode || '',
          clientId,
          profileId: profilePart,
          nickname: String((stu && stu.nickname) || (user && user.displayName) || 'Học sinh').slice(0, 48),
          xp: stu ? (stu.xp || 0) : 0,
          dailyXp: stu ? (stu.dailyDate === today ? (stu.dailyXp || 0) : 0) : 0,
          level: stu ? stu.rank.level : 1,
          rankTitle: stu ? stu.rank.title : 'Tập sự Sinh học',
          completedCount: stu ? (stu.completedItems || []).length : 0,
          correctActions: stu ? (stu.correctActions || 0) : 0,
          totalActions: stu ? (stu.totalActions || 0) : 0,
          localSessions: st ? (st.sessions || 1) : 1,
          lastDevice: dev.deviceLabel,
          updatedDate: today,
          lastSeenMs: Date.now(),
          lastSeenIso: new Date().toISOString()
        }, { merge: true });
      }
    } catch (e) {}
  }

  async function restoreStudentProgressForUser(userOverride) {
    const user = userOverride || currentUser;
    if (!fbDb || !user || !user.uid || !window.APP_STUDENT || typeof window.APP_STUDENT.importAndMergeCloudSnapshot !== 'function') {
      return { ok: false, restored: false };
    }
    let bestSnap = null;
    try {
      const lbDocId = `uid_${user.uid}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
      const lbSnap = await fbDb.collection(COLLECTIONS.leaderboard).doc(lbDocId).get();
      if (lbSnap.exists) {
        const d = lbSnap.data() || {};
        if (d.studentProgress && typeof d.studentProgress === 'object') {
          bestSnap = d.studentProgress;
        } else if (typeof d.xp === 'number') {
          bestSnap = {
            nickname: d.nickname || '',
            xp: d.xp || 0,
            dailyXp: d.dailyXp || 0,
            dailyDate: d.updatedDate || todayDateKey(),
            correctActions: d.correctActions || 0,
            totalActions: d.totalActions || 0,
            completedItems: [],
            awardedKeys: []
          };
        }
      }
    } catch (e) {}
    try {
      const uSnap = await fbDb.collection(COLLECTIONS.users).doc(user.uid).get();
      if (uSnap.exists) {
        const uData = uSnap.data() || {};
        if (uData.studentProgress && typeof uData.studentProgress === 'object') {
          if (!bestSnap || (Number(uData.studentProgress.xp) || 0) > (Number(bestSnap.xp) || 0)) {
            bestSnap = uData.studentProgress;
          }
        }
      }
    } catch (e) {}
    const fallbackName = user.displayName || (user.email ? user.email.split('@')[0] : 'Học sinh');
    const merged = window.APP_STUDENT.importAndMergeCloudSnapshot(user.uid, bestSnap, fallbackName);
    try { await syncUserSnapshot(user); } catch (e) {}
    return { ok: true, restored: Boolean(bestSnap), profile: merged };
  }

  function scheduleUserSync(delayMs = 20000) {
    hasPendingSync = true;
    if (syncDebounceTimer) return;
    syncDebounceTimer = setTimeout(() => {
      syncDebounceTimer = null;
      syncUserSnapshot();
    }, delayMs);
  }

  function flushSyncNow() {
    if (syncDebounceTimer) {
      clearTimeout(syncDebounceTimer);
      syncDebounceTimer = null;
    }
    if (hasPendingSync && fbDb) {
      syncUserSnapshot();
    }
  }

  /* ================= PLATFORM SETTINGS (ADMIN CONTACT INFO) ================= */
  async function fetchPlatformSettings() {
    if (!fbDb) return cachedPlatformSettings;
    try {
      const snap = await fbDb.collection(COLLECTIONS.settings).doc('platform').get();
      if (snap.exists) {
        cachedPlatformSettings = { ...cachedPlatformSettings, ...snap.data() };
        try { localStorage.setItem(PLATFORM_SETTINGS_CACHE_KEY, JSON.stringify(cachedPlatformSettings)); } catch (e) {}
        if (window.APP_SHELL && typeof window.APP_SHELL.applyPlatformLabels === 'function') {
          window.APP_SHELL.applyPlatformLabels();
        }
      }
    } catch (e) {}
    return cachedPlatformSettings;
  }

  function getCachedPlatformSettings() {
    return cachedPlatformSettings;
  }

  async function savePlatformSettings(settingsObj) {
    if (!fbDb) return { ok: false, error: 'Chưa kết nối Firebase.' };
    if (!isSuperAdmin()) return { ok: false, error: 'Chỉ Admin mới được chỉnh thông tin hệ thống.' };
    const clean = {
      updatedMs: Date.now(),
      updatedIso: new Date().toISOString()
    };
    if (settingsObj && settingsObj.renewalContact !== undefined) {
      clean.renewalContact = String(settingsObj.renewalContact || '').trim().slice(0, 300);
    }
    if (settingsObj && settingsObj.pocketBookVisibility !== undefined) {
      const v = String(settingsObj.pocketBookVisibility || '').trim();
      clean.pocketBookVisibility = ['admin', 'teachers', 'public'].includes(v) ? v : 'admin';
    }
    if (settingsObj && settingsObj.uiLabels && typeof settingsObj.uiLabels === 'object') {
      const safeLabels = {};
      Object.entries(settingsObj.uiLabels).forEach(([k, v]) => {
        const cleanK = String(k || '').replace(/[^a-zA-Z0-9_.-]/g, '').slice(0, 64);
        const cleanV = String(v || '').trim().slice(0, 180);
        if (cleanK && cleanV) safeLabels[cleanK] = cleanV;
      });
      clean.uiLabels = safeLabels;
    }
    try {
      await fbDb.collection(COLLECTIONS.settings).doc('platform').set(clean, { merge: true });
      cachedPlatformSettings = { ...cachedPlatformSettings, ...clean };
      try { localStorage.setItem(PLATFORM_SETTINGS_CACHE_KEY, JSON.stringify(cachedPlatformSettings)); } catch (e) {}
      if (window.APP_SHELL && typeof window.APP_SHELL.applyPlatformLabels === 'function') {
        window.APP_SHELL.applyPlatformLabels();
      }
      return { ok: true, settings: cachedPlatformSettings };
    } catch (e) {
      return { ok: false, isPermissionError: isPermissionErr(e), error: e.message };
    }
  }

  /* ================= TEACHER LIFECYCLE, 365-DAY EXPIRY & 7-DAY LOCK APPEAL ================= */
  function evaluateTeacherAccountState(docData, userOverride) {
    const user = userOverride !== undefined ? userOverride : currentUser;
    const adminFlag = isSuperAdmin(user);
    if (adminFlag) {
      return {
        exists: true,
        isAdmin: true,
        isLocked: false,
        isPermanentlyLocked: false,
        inLockGrace: false,
        lockGraceDaysLeft: 0,
        isExpired: false,
        daysRemaining: 9999,
        showRenewalWarning: false,
        canUseTeacherTools: true,
        isVipActive: true,
        vipRequested: false,
        vipIsExpired: false,
        vipDaysRemaining: 9999,
        vipExpiresAtMs: 0,
        vipStatusLabel: '👑 Toàn quyền Kho tài nguyên cấp cao (Admin)',
        teacherCode: (docData && docData.teacherCode) || 'gv_admin',
        statusLabel: '👑 Quản trị viên Cấp cao',
        badgeColor: 'purple',
        record: docData || null
      };
    }

    if (!docData || !docData.fullName) {
      return {
        exists: false,
        isAdmin: false,
        canUseTeacherTools: false,
        isVipActive: false,
        vipRequested: false,
        vipIsExpired: false,
        vipDaysRemaining: 0,
        vipExpiresAtMs: 0,
        vipStatusLabel: 'Chưa khai báo',
        teacherCode: '',
        statusLabel: 'Chưa khai báo hồ sơ Giáo viên',
        badgeColor: 'amber',
        record: null
      };
    }

    const now = Date.now();
    const isLocked = Boolean(docData.isLocked);
    const permLockedFlag = Boolean(docData.permLocked || docData.status === 'perm_locked');
    const lockGraceUntilMs = Number(docData.lockGraceUntilMs) || 0;
    const expiresAtMs = Number(docData.expiresAtMs) || 0;
    const vipEnabled = Boolean(docData.vipEnabled);
    const vipExpiresAtMs = Number(docData.vipExpiresAtMs) || 0;
    const vipRequested = Boolean(docData.vipRequested);
    const vipIsExpired = vipEnabled && vipExpiresAtMs > 0 && now > vipExpiresAtMs;
    const vipActiveRaw = vipEnabled && vipExpiresAtMs > now;
    const vipDaysRemaining = vipActiveRaw ? Math.max(1, Math.ceil((vipExpiresAtMs - now) / 86400000)) : 0;
    const vipStatusLabel = vipActiveRaw
      ? `👑 Kho tài nguyên cấp cao đang mở (còn ${vipDaysRemaining} ngày)`
      : (vipIsExpired
        ? '⏰ Kho tài nguyên cấp cao đã hết hạn'
        : (vipRequested ? '⏳ Đang chờ Admin duyệt Kho tài nguyên cấp cao' : '🌐 Đang dùng Kho Cơ bản (Chưa mở Kho tài nguyên cấp cao)'));

    if (isLocked) {
      const graceExpired = lockGraceUntilMs > 0 && now > lockGraceUntilMs;
      const isPermanentlyLocked = permLockedFlag || graceExpired || lockGraceUntilMs === 0;
      const inLockGrace = !isPermanentlyLocked && lockGraceUntilMs > now;
      const lockGraceDaysLeft = inLockGrace ? Math.max(1, Math.ceil((lockGraceUntilMs - now) / 86400000)) : 0;
      return {
        exists: true,
        isAdmin: false,
        isLocked: true,
        isPermanentlyLocked,
        inLockGrace,
        lockGraceDaysLeft,
        isExpired: false,
        daysRemaining: 0,
        showRenewalWarning: false,
        expiresAtMs,
        lockedAtMs: Number(docData.lockedAtMs) || 0,
        lockGraceUntilMs,
        canUseTeacherTools: false,
        isVipActive: false,
        vipRequested,
        vipIsExpired,
        vipDaysRemaining: 0,
        vipExpiresAtMs,
        vipStatusLabel: '🔒 Đã khóa quyền VIP',
        teacherCode: docData.teacherCode || '',
        statusLabel: isPermanentlyLocked
          ? '⛔ Đã khóa vĩnh viễn'
          : `🔒 Đang tạm khóa (còn ${lockGraceDaysLeft} ngày phản hồi)`,
        badgeColor: 'red',
        record: docData
      };
    }

    const isExpired = expiresAtMs > 0 && now > expiresAtMs;
    const daysRemaining = expiresAtMs > 0
      ? Math.max(0, Math.ceil((expiresAtMs - now) / 86400000))
      : DEFAULT_DURATION_DAYS;
    const showRenewalWarning = !isExpired && daysRemaining <= RENEWAL_WARN_DAYS;
    const isVipActive = !isExpired && vipActiveRaw;

    return {
      exists: true,
      isAdmin: false,
      isLocked: false,
      isPermanentlyLocked: false,
      inLockGrace: false,
      lockGraceDaysLeft: 0,
      isExpired,
      daysRemaining,
      showRenewalWarning,
      expiresAtMs,
      canUseTeacherTools: !isExpired,
      isVipActive,
      vipRequested,
      vipIsExpired,
      vipDaysRemaining,
      vipExpiresAtMs,
      vipStatusLabel,
      teacherCode: docData.teacherCode || '',
      statusLabel: isExpired
        ? '⏰ Hết hạn sử dụng'
        : (showRenewalWarning ? `⏳ Sắp hết hạn (còn ${daysRemaining} ngày)` : `✅ Đang hoạt động (còn ${daysRemaining} ngày)`),
      badgeColor: isExpired ? 'red' : (showRenewalWarning ? 'amber' : 'green'),
      record: docData
    };
  }

  function getCachedTeacherState() {
    return evaluateTeacherAccountState(cachedTeacherRecord, currentUser);
  }

  function getLocalTeacherProfile(uid) {
    if (!uid) return null;
    try {
      const raw = localStorage.getItem(`sh12_hub_teacher_profile_${uid}`);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function setLocalTeacherProfile(uid, profile) {
    if (!uid || !profile) return;
    try {
      localStorage.setItem(`sh12_hub_teacher_profile_${uid}`, JSON.stringify(profile));
    } catch (e) {}
  }

  async function restoreStudentProgressForUser(userOverride) {
    const user = userOverride || currentUser;
    if (!fbDb || !user || !user.uid || !window.APP_STUDENT || typeof window.APP_STUDENT.importAndMergeCloudSnapshot !== 'function') {
      return { ok: false, restored: false };
    }
    let bestSnap = null;
    try {
      const lbDocId = `uid_${user.uid}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
      const lbSnap = await fbDb.collection(COLLECTIONS.leaderboard).doc(lbDocId).get();
      if (lbSnap.exists) {
        const d = lbSnap.data() || {};
        if (d.studentProgress && typeof d.studentProgress === 'object') {
          bestSnap = d.studentProgress;
        } else if (typeof d.xp === 'number') {
          bestSnap = {
            nickname: d.nickname || '',
            xp: d.xp || 0,
            dailyXp: d.dailyXp || 0,
            dailyDate: d.updatedDate || todayDateKey(),
            correctActions: d.correctActions || 0,
            totalActions: d.totalActions || 0,
            completedItems: [],
            awardedKeys: []
          };
        }
      }
    } catch (e) {}
    try {
      const uSnap = await fbDb.collection(COLLECTIONS.users).doc(user.uid).get();
      if (uSnap.exists) {
        const uData = uSnap.data() || {};
        if (uData.studentProgress && typeof uData.studentProgress === 'object') {
          if (!bestSnap || (Number(uData.studentProgress.xp) || 0) > (Number(bestSnap.xp) || 0)) {
            bestSnap = uData.studentProgress;
          }
        }
      }
    } catch (e) {}
    const fallbackName = user.displayName || (user.email ? user.email.split('@')[0] : 'Học sinh');
    const merged = window.APP_STUDENT.importAndMergeCloudSnapshot(user.uid, bestSnap, fallbackName);
    try { await syncUserSnapshot(user); } catch (e) {}
    return { ok: true, restored: Boolean(bestSnap), profile: merged };
  }

  async function getTeacherAccountRecord(userOverride, forceRefresh = false) {
    const user = userOverride || currentUser;
    if (!user || !user.uid) return null;
    if (!forceRefresh && cachedTeacherRecord && cachedTeacherRecord.uid === user.uid) {
      return cachedTeacherRecord;
    }
    if (fbDb) {
      try {
        const doc = await fbDb.collection(COLLECTIONS.teachers).doc(user.uid).get();
        if (doc.exists) {
          cachedTeacherRecord = doc.data();
          setLocalTeacherProfile(user.uid, cachedTeacherRecord);
          return cachedTeacherRecord;
        }
        // Fallback di trú từ hub_users cũ nếu trước đây GV đã đăng ký
        const legacyDoc = await fbDb.collection(COLLECTIONS.users).doc(user.uid).get();
        if (legacyDoc.exists) {
          const ld = legacyDoc.data();
          if (ld && ld.teacherProfile && ld.teacherProfile.fullName) {
            const now = Date.now();
            const migrated = {
              uid: user.uid,
              email: user.email || ld.email || '',
              fullName: ld.teacherProfile.fullName,
              school: ld.teacherProfile.school || '',
              province: ld.teacherProfile.province || '',
              subject: ld.teacherProfile.subject || 'Sinh học 12 — KNTT',
              phone: ld.teacherProfile.phone || '',
              teacherCode: generateTeacherCode(ld.teacherProfile.fullName, user.uid),
              status: 'active',
              isLocked: false,
              permLocked: false,
              createdAtMs: now,
              expiresAtMs: now + DEFAULT_DURATION_DAYS * 86400000,
              updatedMs: now
            };
            await fbDb.collection(COLLECTIONS.teachers).doc(user.uid).set(migrated);
            cachedTeacherRecord = migrated;
            setLocalTeacherProfile(user.uid, migrated);
            return migrated;
          }
        }
      } catch (e) {}
    }
    const local = getLocalTeacherProfile(user.uid);
    if (local && local.fullName) {
      cachedTeacherRecord = local;
      return local;
    }
    return null;
  }

  async function getTeacherProfile(userOverride) {
    return getTeacherAccountRecord(userOverride, false);
  }

  async function saveClassroomToolsData(payload) {
    if (!fbDb) return { ok: false, error: 'Chưa kết nối Firebase Cloud.' };
    if (!currentUser || !currentUser.uid) return { ok: false, error: 'Vui lòng đăng nhập tài khoản Giáo viên để đồng bộ Cloud.' };
    try {
      const clean = sanitizeForFirestore({
        updatedAtMs: Date.now(),
        activeClassId: String((payload && payload.activeClassId) || ''),
        classes: Array.isArray(payload && payload.classes) ? payload.classes : [],
        calledIdsByClass: (payload && payload.calledIdsByClass) || {},
        seatingByClass: (payload && payload.seatingByClass) || {},
        journal: Array.isArray(payload && payload.journal) ? payload.journal : [],
        scoreboard: (payload && payload.scoreboard) || { teams: [], history: [] },
        settings: (payload && payload.settings) || {}
      });
      await fbDb.collection(COLLECTIONS.teachers).doc(currentUser.uid).set({
        classroomTools: clean,
        updatedMs: Date.now()
      }, { merge: true });
      return { ok: true };
    } catch (e) {
      return { ok: false, error: (e && e.message) || 'Không lưu được dữ liệu lớp lên Cloud.' };
    }
  }

  async function loadClassroomToolsData() {
    if (!fbDb) return { ok: false, error: 'Chưa kết nối Firebase Cloud.' };
    if (!currentUser || !currentUser.uid) return { ok: false, error: 'Vui lòng đăng nhập tài khoản Giáo viên.' };
    try {
      const snap = await fbDb.collection(COLLECTIONS.teachers).doc(currentUser.uid).get();
      if (!snap.exists) return { ok: true, data: null };
      const d = snap.data() || {};
      return { ok: true, data: d.classroomTools || null };
    } catch (e) {
      return { ok: false, error: (e && e.message) || 'Không tải được dữ liệu lớp từ Cloud.' };
    }
  }

  async function saveLessonPlansData(plansArr) {
    if (!fbDb) return { ok: false, error: 'Chưa kết nối Firebase Cloud.' };
    if (!currentUser || !currentUser.uid) return { ok: false, error: 'Vui lòng đăng nhập tài khoản Giáo viên để đồng bộ Cloud.' };
    try {
      const clean = sanitizeForFirestore(Array.isArray(plansArr) ? plansArr.slice(0, 60) : []);
      await fbDb.collection(COLLECTIONS.teachers).doc(currentUser.uid).set({
        lessonPlans: clean,
        updatedMs: Date.now()
      }, { merge: true });
      return { ok: true };
    } catch (e) {
      return { ok: false, error: (e && e.message) || 'Không lưu được KHBD lên Cloud.' };
    }
  }

  async function loadLessonPlansData() {
    if (!fbDb) return { ok: false, error: 'Chưa kết nối Firebase Cloud.' };
    if (!currentUser || !currentUser.uid) return { ok: false, error: 'Vui lòng đăng nhập tài khoản Giáo viên.' };
    try {
      const snap = await fbDb.collection(COLLECTIONS.teachers).doc(currentUser.uid).get();
      if (!snap.exists) return { ok: true, data: [] };
      const d = snap.data() || {};
      return { ok: true, data: Array.isArray(d.lessonPlans) ? d.lessonPlans : [] };
    } catch (e) {
      return { ok: false, error: (e && e.message) || 'Không tải được KHBD từ Cloud.' };
    }
  }

  async function saveTeacherProfile(profileData) {
    const user = currentUser;
    if (!user || !user.uid) return { ok: false, error: 'Chưa đăng nhập tài khoản.' };
    const now = Date.now();
    const stu = window.APP_STUDENT ? window.APP_STUDENT.getActiveProfile() : null;
    const hadPriorStudentXp = Boolean(stu && Number(stu.xp) > 0 && !isSuperAdmin(user));

    const cleanFields = {
      fullName: String(profileData.fullName || '').trim().slice(0, 80),
      school: String(profileData.school || '').trim().slice(0, 140),
      province: String(profileData.province || '').trim().slice(0, 80),
      subject: String(profileData.subject || 'Sinh học 12 — KNTT').trim().slice(0, 100),
      phone: String(profileData.phone || '').trim().slice(0, 30),
      email: user.email || ''
    };
    if (!cleanFields.fullName || !cleanFields.school || !cleanFields.province) {
      return { ok: false, error: 'Vui lòng điền đầy đủ Họ tên, Trường/Đơn vị và Tỉnh/Thành phố.' };
    }

    try {
      if (user.updateProfile) {
        await user.updateProfile({ displayName: cleanFields.fullName });
      }
    } catch (e) {}

    let savedRecord = null;
    if (fbDb) {
      const dev = detectDeviceMeta();
      const clientId = getOrCreateClientId();
      try {
        const ref = fbDb.collection(COLLECTIONS.teachers).doc(user.uid);
        const snap = await ref.get();
        if (snap.exists) {
          // Chỉ cập nhật thông tin cá nhân, KHÔNG đụng tới expiresAtMs/isLocked/teacherCode để khớp Firestore Rules
          const updateData = {
            ...cleanFields,
            lastDevice: dev.deviceLabel,
            updatedMs: now
          };
          await ref.update(updateData);
          savedRecord = { ...snap.data(), ...updateData };
        } else {
          const initialRecord = {
            uid: user.uid,
            ...cleanFields,
            teacherCode: generateTeacherCode(cleanFields.fullName, user.uid),
            status: 'active',
            isLocked: false,
            permLocked: false,
            lockedAtMs: 0,
            lockGraceUntilMs: 0,
            vipEnabled: false,
            vipRequested: false,
            vipExpiresAtMs: 0,
            vipNote: '',
            hadPriorStudentXp,
            clientId,
            lastDevice: dev.deviceLabel,
            createdAtMs: now,
            expiresAtMs: now + DEFAULT_DURATION_DAYS * 86400000,
            updatedMs: now,
            registeredAt: new Date().toISOString()
          };
          await ref.set(initialRecord);
          savedRecord = initialRecord;
        }

        // Các ghi nhận phụ (hub_users & hub_teacher_badges) bọc riêng để không chặn đăng ký giáo viên
        try {
          await fbDb.collection(COLLECTIONS.users).doc(user.uid).set({
            docId: user.uid,
            clientId,
            uid: user.uid,
            isAuthenticated: true,
            isTeacher: true,
            email: user.email || '',
            displayName: cleanFields.fullName,
            lastDevice: dev.deviceLabel,
            lastSeenMs: now,
            lastSeenIso: new Date().toISOString()
          }, { merge: true });
        } catch (eUser) {}

        if (savedRecord && savedRecord.teacherCode) {
          try {
            await fbDb.collection(COLLECTIONS.teacherBadges).doc(savedRecord.teacherCode).set({
              teacherCode: savedRecord.teacherCode,
              uid: user.uid,
              fullName: cleanFields.fullName,
              school: cleanFields.school,
              updatedMs: now
            }, { merge: true });
          } catch (eBadge) {}
        }
      } catch (e) {
        const perm = isPermissionErr(e);
        return {
          ok: false,
          isPermissionError: perm,
          error: perm
            ? 'Không đủ quyền ghi hồ sơ giáo viên (Firestore Rules). Vui lòng báo Quản trị viên (Admin) vào mục 🔐 Quản trị → Bảo mật Firestore để sao chép và Publish lại Rules mới nhất lên Firebase Console.'
            : (e.message || 'Không lưu được hồ sơ lên Firebase.')
        };
      }
    } else {
      savedRecord = {
        uid: user.uid,
        ...cleanFields,
        teacherCode: generateTeacherCode(cleanFields.fullName, user.uid),
        status: 'active',
        isLocked: false,
        permLocked: false,
        createdAtMs: now,
        expiresAtMs: now + DEFAULT_DURATION_DAYS * 86400000
      };
    }

    cachedTeacherRecord = savedRecord;
    setLocalTeacherProfile(user.uid, savedRecord);
    return { ok: true, profile: savedRecord };
  }

  async function requestTeacherRenewal(note = '') {
    if (!fbDb || !currentUser || !currentUser.uid) return { ok: false, error: 'Chưa đăng nhập.' };
    try {
      const patch = {
        renewalRequested: true,
        renewalRequestedAtMs: Date.now(),
        renewalNote: String(note || 'Xin gia hạn thêm 1 năm sử dụng').trim().slice(0, 240),
        updatedMs: Date.now()
      };
      await fbDb.collection(COLLECTIONS.teachers).doc(currentUser.uid).update(patch);
      if (cachedTeacherRecord) cachedTeacherRecord = { ...cachedTeacherRecord, ...patch };
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e.message || 'Không gửi được yêu cầu gia hạn.' };
    }
  }

  async function submitTeacherLockAppeal(message) {
    if (!fbDb || !currentUser || !currentUser.uid) return { ok: false, error: 'Chưa đăng nhập.' };
    const clean = String(message || '').trim();
    if (clean.length < 10) return { ok: false, error: 'Vui lòng nhập nội dung chứng minh (ít nhất 10 ký tự, VD: tên trường, SĐT, email công tác...).' };
    try {
      const patch = {
        appealStatus: 'submitted',
        appealMessage: clean.slice(0, 500),
        appealSentAtMs: Date.now(),
        updatedMs: Date.now()
      };
      await fbDb.collection(COLLECTIONS.teachers).doc(currentUser.uid).update(patch);
      if (cachedTeacherRecord) cachedTeacherRecord = { ...cachedTeacherRecord, ...patch };
      return { ok: true };
    } catch (e) {
      return { ok: false, isPermissionError: isPermissionErr(e), error: e.message || 'Không gửi được phản hồi (có thể đã quá hạn 7 ngày).' };
    }
  }

  async function requestVipAccess(note = '') {
    if (!fbDb || !currentUser || !currentUser.uid) return { ok: false, error: 'Vui lòng đăng nhập tài khoản Giáo viên trước.' };
    try {
      const patch = {
        vipRequested: true,
        vipRequestedAtMs: Date.now(),
        vipNote: String(note || 'Xin kích hoạt quyền Kho tài nguyên cấp cao (1 năm)').trim().slice(0, 300),
        updatedMs: Date.now()
      };
      await fbDb.collection(COLLECTIONS.teachers).doc(currentUser.uid).update(patch);
      if (cachedTeacherRecord) cachedTeacherRecord = { ...cachedTeacherRecord, ...patch };
      return { ok: true };
    } catch (e) {
      return { ok: false, isPermissionError: isPermissionErr(e), error: e.message || 'Không gửi được yêu cầu kích hoạt VIP.' };
    }
  }

  /* ================= QUERIES FOR TEACHER CLASS STATS & ADMIN PANEL ================= */
  async function fetchMyClassReport() {
    if (!fbDb) return { ok: false, error: 'Chưa kết nối Firebase.' };
    if (!currentUser || !currentUser.uid) return { ok: false, error: 'Vui lòng đăng nhập tài khoản Giáo viên.' };
    const tUid = currentUser.uid;
    try {
      const [statsSnap, visitsSnap] = await Promise.all([
        fbDb.collection(COLLECTIONS.classStats).where('teacherUid', '==', tUid).limit(600).get(),
        fbDb.collection(COLLECTIONS.visits).where('teacherUid', '==', tUid).limit(600).get()
      ]);

      const students = [];
      statsSnap.forEach(doc => students.push(doc.data()));
      students.sort((a, b) => (b.xp || 0) - (a.xp || 0));

      const visits = [];
      const deviceCounts = {};
      const osCounts = {};
      visitsSnap.forEach(doc => {
        const d = doc.data();
        visits.push(d);
        const ff = d.formFactor || 'Khác';
        deviceCounts[ff] = (deviceCounts[ff] || 0) + 1;
        const os = d.os || 'Khác';
        osCounts[os] = (osCounts[os] || 0) + 1;
      });
      visits.sort((a, b) => (b.tsMs || 0) - (a.tsMs || 0));

      return {
        ok: true,
        teacherUid: tUid,
        totalVisits: visits.length,
        uniqueUsers: students.length,
        deviceCounts,
        osCounts,
        users: students,
        recentVisits: visits.slice(0, 25)
      };
    } catch (e) {
      const permErr = isPermissionErr(e);
      return {
        ok: false,
        isPermissionError: permErr,
        error: permErr
          ? `Firebase (sinhhoc12ab) chưa cập nhật Firestore Rules mới cho hub_class_stats / hub_visits. Admin hãy mở "🔐 Quản trị → 🌐 Thống kê Toàn hệ thống → 📋 Sao chép Rules" và Publish lên Firebase Console.`
          : (e.message || 'Không thể tải thống kê lớp học.')
      };
    }
  }

  async function fetchAllTeachersAdmin() {
    if (!fbDb) return { ok: false, items: [], error: 'Chưa kết nối Firebase.' };
    if (!isSuperAdmin()) return { ok: false, items: [], error: 'Chỉ Admin mới có quyền quản lý danh sách Giáo viên.' };
    try {
      const snap = await fbDb.collection(COLLECTIONS.teachers).limit(1000).get();
      const items = [];
      snap.forEach(doc => items.push(doc.data()));
      items.sort((a, b) => (b.updatedMs || b.createdAtMs || 0) - (a.updatedMs || a.createdAtMs || 0));
      return { ok: true, items };
    } catch (e) {
      return { ok: false, items: [], isPermissionError: isPermissionErr(e), error: e.message };
    }
  }

  async function adminUpdateTeacherLifecycle(targetUid, action, payload = {}) {
    if (!fbDb || !targetUid) return { ok: false, error: 'Thiếu dữ liệu.' };
    if (!isSuperAdmin()) return { ok: false, error: 'Chỉ Admin mới có quyền này.' };
    const now = Date.now();
    const ref = fbDb.collection(COLLECTIONS.teachers).doc(targetUid);
    try {
      const snap = await ref.get();
      if (!snap.exists) return { ok: false, error: 'Không tìm thấy hồ sơ giáo viên.' };
      const cur = snap.data();
      let patch = { updatedMs: now };

      if (action === 'extend_365') {
        const base = Math.max(now, Number(cur.expiresAtMs) || now);
        patch = {
          ...patch,
          expiresAtMs: base + DEFAULT_DURATION_DAYS * 86400000,
          renewalRequested: false,
          status: cur.isLocked ? cur.status : 'active'
        };
      } else if (action === 'set_days') {
        const days = Math.max(1, Math.min(3650, Number(payload.days) || 365));
        patch = {
          ...patch,
          expiresAtMs: now + days * 86400000,
          renewalRequested: false,
          status: cur.isLocked ? cur.status : 'active'
        };
      } else if (action === 'temp_lock') {
        patch = {
          ...patch,
          isLocked: true,
          permLocked: false,
          status: 'temp_locked',
          lockedAtMs: now,
          lockGraceUntilMs: now + LOCK_GRACE_DAYS * 86400000,
          lockReason: String(payload.reason || 'Tạm khóa để đối soát thông tin Giáo viên').slice(0, 240),
          appealStatus: 'pending',
          appealMessage: '',
          appealSentAtMs: 0
        };
      } else if (action === 'unlock') {
        const curExp = Number(cur.expiresAtMs) || 0;
        patch = {
          ...patch,
          isLocked: false,
          permLocked: false,
          status: 'active',
          lockedAtMs: 0,
          lockGraceUntilMs: 0,
          lockReason: '',
          appealStatus: 'resolved',
          expiresAtMs: curExp > now ? curExp : (now + DEFAULT_DURATION_DAYS * 86400000)
        };
      } else if (action === 'perm_lock') {
        patch = {
          ...patch,
          isLocked: true,
          permLocked: true,
          status: 'perm_locked',
          lockedAtMs: cur.lockedAtMs || now,
          lockGraceUntilMs: cur.lockGraceUntilMs || now,
          lockReason: String(payload.reason || cur.lockReason || 'Khóa vĩnh viễn do không xác minh đúng đối tượng Giáo viên').slice(0, 240)
        };
      } else if (action === 'grant_vip' || action === 'set_vip_days') {
        const days = Math.max(1, Math.min(3650, Number(payload.days) || DEFAULT_DURATION_DAYS));
        const curVipExp = Number(cur.vipExpiresAtMs) || 0;
        const base = action === 'grant_vip' ? Math.max(now, curVipExp) : now;
        patch = {
          ...patch,
          vipEnabled: true,
          vipRequested: false,
          vipGrantedAtMs: cur.vipGrantedAtMs || now,
          vipExpiresAtMs: base + days * 86400000
        };
      } else if (action === 'revoke_vip') {
        patch = {
          ...patch,
          vipEnabled: false,
          vipRequested: false,
          vipExpiresAtMs: 0
        };
      }

      await ref.update(patch);
      return { ok: true, teacher: { ...cur, ...patch } };
    } catch (e) {
      return { ok: false, isPermissionError: isPermissionErr(e), error: e.message || 'Thao tác thất bại.' };
    }
  }

  function cleanTeacherCodeForReport(rawCode) {
    const s = String(rawCode || '').trim();
    if (!s || s === 'organic') return '';
    if (/^gv_[a-z0-9_]+$/i.test(s)) return s;
    return '';
  }

  function formatVnDateTime(isoOrMs) {
    if (!isoOrMs) return '';
    const d = new Date(isoOrMs);
    if (!Number.isFinite(d.getTime())) return String(isoOrMs);
    try {
      return d.toLocaleString('vi-VN', {
        timeZone: 'Asia/Ho_Chi_Minh',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      });
    } catch {
      return d.toLocaleString('vi-VN');
    }
  }

  function normalizeReportDevice(rawDev) {
    const s = String(rawDev || '').trim();
    if (/^Windows\s*\(Điện thoại\)/i.test(s)) return 'Windows (Máy tính)';
    if (/^macOS\s*\(Điện thoại\)/i.test(s)) return 'macOS (Máy tính)';
    return s || 'Không rõ';
  }

  function inferReportEvalTag(u) {
    const total = Number(u.totalActions || 0);
    const correct = Number(u.correctActions || 0);
    if (total === 0) return 'Chưa làm bài';
    const pct = Math.round((correct / total) * 100);
    if (pct < 50) return 'Cần hỗ trợ';
    if (total >= 10 && pct >= 70) return 'Tích cực';
    return 'Đang học';
  }

  function deduplicateAndEnrichReportUsers(rawUsers, teacherEmailSet, teacherCodeNameMap) {
    const adminEmails = new Set(['lythanhthanh1990d@gmail.com']);
    const enriched = (rawUsers || []).map(u => {
      const email = String(u.email || '').trim().toLowerCase();
      const nick = String(u.nickname || u.displayName || '').trim();
      const isGuest = !nick || /^khách(\s*\(thiết bị\))?$/i.test(nick);
      let role = 'Học sinh';
      if (email && adminEmails.has(email)) role = 'Admin';
      else if (email && teacherEmailSet.has(email)) role = 'Giáo viên';
      else if (isGuest && !email) role = 'Khách';
      const cleanCode = cleanTeacherCodeForReport(u.teacherCode || u.teacherUid);
      const lastDevice = normalizeReportDevice(u.lastDevice);
      const lastSeenMs = u.lastSeenIso ? (Date.parse(u.lastSeenIso) || 0) : (Number(u.lastSeenMs) || 0);
      return {
        ...u,
        _docId: u._docId || u.docId || '',
        email,
        nickname: isGuest ? 'Khách (Thiết bị)' : nick,
        role,
        teacherCodeClean: cleanCode,
        teacherLabel: cleanCode
          ? (teacherCodeNameMap.get(cleanCode.toLowerCase()) || cleanCode)
          : 'Tự do (Không qua link GV)',
        lastDevice,
        lastSeenMs,
        xp: Number(u.xp || 0),
        dailyXp: Number(u.dailyXp || 0),
        completedCount: Number(u.completedCount || 0),
        correctActions: Number(u.correctActions || 0),
        totalActions: Number(u.totalActions || 0),
        level: Number(u.level || 1),
        mergedCount: 1,
        duplicateDocIds: []
      };
    });

    const mergeInto = (target, src) => {
      if (src._docId && src._docId !== target._docId) {
        target.duplicateDocIds.push(src._docId);
      }
      if (Array.isArray(src.duplicateDocIds)) {
        target.duplicateDocIds.push(...src.duplicateDocIds);
      }
      target.mergedCount += Number(src.mergedCount || 1);
      if (!target.email && src.email) target.email = src.email;
      if (target.role === 'Khách' && src.role !== 'Khách') target.role = src.role;
      else if (target.role === 'Học sinh' && (src.role === 'Giáo viên' || src.role === 'Admin')) target.role = src.role;
      if (!target.teacherCodeClean && src.teacherCodeClean) {
        target.teacherCodeClean = src.teacherCodeClean;
        target.teacherLabel = src.teacherLabel;
      }
      target.xp = Math.max(target.xp, src.xp);
      target.dailyXp = Math.max(target.dailyXp, src.dailyXp);
      target.level = Math.max(target.level, src.level);
      target.completedCount = Math.max(target.completedCount, src.completedCount);
      target.correctActions = Math.max(target.correctActions, src.correctActions);
      target.totalActions = Math.max(target.totalActions, src.totalActions);
      if (src.rankTitle && src.xp >= target.xp) target.rankTitle = src.rankTitle;
      if (src.lastSeenMs > target.lastSeenMs) {
        target.lastSeenMs = src.lastSeenMs;
        target.lastSeenIso = src.lastSeenIso || target.lastSeenIso;
        target.lastDevice = src.lastDevice || target.lastDevice;
      }
    };

    const byKey = new Map();
    const out = [];

    // 1) Ưu tiên gộp bản ghi có Email trước để làm bản gốc chuẩn
    enriched.sort((a, b) => {
      const aHasEmail = a.email ? 1 : 0;
      const bHasEmail = b.email ? 1 : 0;
      if (aHasEmail !== bHasEmail) return bHasEmail - aHasEmail;
      if (b.xp !== a.xp) return b.xp - a.xp;
      return b.lastSeenMs - a.lastSeenMs;
    });

    enriched.forEach(item => {
      let key = '';
      if (item.email) {
        key = `email::${item.email}`;
      } else if (item.role === 'Khách') {
        const osKey = (item.lastDevice.split('(')[0] || '').trim().toLowerCase();
        key = `guest::${item.teacherCodeClean || 'organic'}::${osKey}`;
      } else {
        // Nếu người dùng không email nhưng trùng khớp chính xác XP + tổng câu + HĐH với 1 người đã có email -> gộp luôn!
        const osKey = (item.lastDevice.split('(')[0] || '').trim().toLowerCase();
        const emailMatch = item.xp > 0 ? out.find(x =>
          x.email &&
          x.xp === item.xp &&
          x.totalActions === item.totalActions &&
          ((x.lastDevice.split('(')[0] || '').trim().toLowerCase() === osKey)
        ) : null;
        if (emailMatch) {
          mergeInto(emailMatch, item);
          return;
        }
        key = `name::${item.nickname.toLowerCase()}`;
      }

      if (byKey.has(key)) {
        mergeInto(byKey.get(key), item);
      } else {
        byKey.set(key, item);
        out.push(item);
      }
    });

    out.forEach(u => {
      u.accuracyPct = u.totalActions > 0 ? Math.round((u.correctActions / u.totalActions) * 100) : null;
      u.evalTag = inferReportEvalTag(u);
      u.lastSeenVn = formatVnDateTime(u.lastSeenMs || u.lastSeenIso);
    });

    const roleRank = { Admin: 0, 'Giáo viên': 1, 'Học sinh': 2, 'Khách': 3 };
    out.sort((a, b) => {
      if (b.xp !== a.xp) return b.xp - a.xp;
      const ra = roleRank[a.role] ?? 9;
      const rb = roleRank[b.role] ?? 9;
      if (ra !== rb) return ra - rb;
      return b.lastSeenMs - a.lastSeenMs;
    });
    return out;
  }

  async function deleteUserDocsAdmin(docIds = []) {
    if (!fbDb || !isSuperAdmin()) return { ok: false, error: 'Chỉ Admin mới có quyền dọn dữ liệu.' };
    const cleanIds = [...new Set((docIds || []).filter(Boolean))];
    if (!cleanIds.length) return { ok: true, deleted: 0 };
    let deleted = 0;
    try {
      for (const id of cleanIds) {
        await fbDb.collection(COLLECTIONS.users).doc(String(id)).delete();
        deleted += 1;
      }
      return { ok: true, deleted };
    } catch (e) {
      const permErr = isPermissionErr(e);
      const msg = permErr
        ? 'Firebase chưa cấp quyền xóa trên "hub_users". Anh/chị vào Quản trị → Bảo mật Firestore, sao chép Rules mới (đã thêm dòng "allow delete: if isAdmin();") và bấm Publish trên Firebase Console rồi thử lại nhé.'
        : (e.message || 'Lỗi xóa bản ghi trùng.');
      return { ok: false, isPermissionError: permErr, deleted, error: msg };
    }
  }

  async function fetchCrossDeviceReport({ teacherUid = 'all' } = {}) {
    if (!fbDb) return { ok: false, error: 'Chưa kết nối Firebase.' };
    if (!currentUser) return { ok: false, error: 'Vui lòng đăng nhập tài khoản trước khi tải báo cáo.' };
    if (!isSuperAdmin()) {
      return fetchMyClassReport();
    }

    try {
      let visits = [];
      let rawUsers = [];
      const teacherEmailSet = new Set();
      const teacherCodeNameMap = new Map();

      try {
        const tSnap = await fbDb.collection(COLLECTIONS.teachers).limit(600).get();
        tSnap.forEach(doc => {
          const td = doc.data() || {};
          if (td.email) teacherEmailSet.add(String(td.email).trim().toLowerCase());
          if (td.teacherCode) {
            const label = td.fullName ? `${td.fullName} (${td.teacherCode})` : td.teacherCode;
            teacherCodeNameMap.set(String(td.teacherCode).trim().toLowerCase(), label);
          }
        });
      } catch (e) {}

      if (teacherUid && teacherUid !== 'all' && teacherUid !== 'organic') {
        const [vSnap, sSnap] = await Promise.all([
          fbDb.collection(COLLECTIONS.visits).where('teacherUid', '==', teacherUid).limit(1200).get(),
          fbDb.collection(COLLECTIONS.classStats).where('teacherUid', '==', teacherUid).limit(1200).get()
        ]);
        vSnap.forEach(doc => visits.push(doc.data()));
        sSnap.forEach(doc => rawUsers.push({ _docId: doc.id, ...(doc.data() || {}) }));
      } else {
        const [vSnap, uSnap] = await Promise.all([
          fbDb.collection(COLLECTIONS.visits).orderBy('tsMs', 'desc').limit(1500).get(),
          fbDb.collection(COLLECTIONS.users).orderBy('xp', 'desc').limit(1500).get()
        ]);
        vSnap.forEach(doc => visits.push(doc.data()));
        uSnap.forEach(doc => rawUsers.push({ _docId: doc.id, ...(doc.data() || {}) }));

        if (teacherUid === 'organic') {
          visits = visits.filter(v => !v.teacherUid || v.teacherUid === 'organic');
          rawUsers = rawUsers.filter(u => !u.teacherUid || u.teacherUid === 'organic');
        }
      }

      visits.sort((a, b) => (b.tsMs || 0) - (a.tsMs || 0));
      const users = deduplicateAndEnrichReportUsers(rawUsers, teacherEmailSet, teacherCodeNameMap);
      const duplicateDocIds = users.flatMap(u => u.duplicateDocIds || []);

      const deviceCounts = {};
      const osCounts = {};
      visits.forEach(d => {
        const devClean = normalizeReportDevice(`${d.os || 'Khác'} (${d.formFactor || 'Khác'})`);
        const ff = (devClean.match(/\(([^)]+)\)/) || [])[1] || d.formFactor || 'Khác';
        deviceCounts[ff] = (deviceCounts[ff] || 0) + 1;
        const os = d.os || 'Khác';
        osCounts[os] = (osCounts[os] || 0) + 1;
      });

      const roleCounts = { Admin: 0, 'Giáo viên': 0, 'Học sinh': 0, 'Khách': 0 };
      let activeLearners = 0;
      let needSupport = 0;
      users.forEach(u => {
        roleCounts[u.role] = (roleCounts[u.role] || 0) + 1;
        if (u.totalActions > 0 && u.role === 'Học sinh') activeLearners += 1;
        if (u.evalTag === 'Cần hỗ trợ') needSupport += 1;
      });

      return {
        ok: true,
        scopeTeacherUid: teacherUid,
        totalVisits: visits.length,
        rawUsersCount: rawUsers.length,
        uniqueUsers: users.length,
        duplicateDocIds,
        roleCounts,
        activeLearners,
        needSupport,
        deviceCounts,
        osCounts,
        users,
        recentVisits: visits.slice(0, 25)
      };
    } catch (e) {
      return {
        ok: false,
        error: `${e.message || 'Không có quyền đọc báo cáo.'} Hãy kiểm tra Firestore Rules trên Firebase sinhhoc12ab.`
      };
    }
  }

  function exportCloudReportCsv(rep, filenamePrefix = 'bao-cao-da-thiet-bi-sinhhocthuvi', filteredUsers = null) {
    if (!rep || !rep.ok) return;
    const rows = Array.isArray(filteredUsers) ? filteredUsers : (rep.users || []);
    const rc = rep.roleCounts || {};
    const lines = [
      ['Báo cáo Thống kê Đa Thiết Bị — Sinhhocthuvi-KNTT (Đã gộp trùng & chuẩn hóa giờ VN)'],
      ['Thời điểm xuất', formatVnDateTime(Date.now())],
      ['Tổng lượt truy cập (Cloud)', rep.totalVisits || 0, 'Số bản ghi gốc', rep.rawUsersCount || rep.uniqueUsers || 0, 'Số người/nhóm sau gộp', rep.uniqueUsers || 0],
      ['Tóm tắt vai trò', `Học sinh: ${rc['Học sinh'] || 0} (có làm bài: ${rep.activeLearners || 0}) | Giáo viên: ${rc['Giáo viên'] || 0} | Admin: ${rc['Admin'] || 0} | Nhóm Khách: ${rc['Khách'] || 0}`],
      ['Phân bố thiết bị', Object.entries(rep.deviceCounts || {}).map(([k, v]) => `${k}: ${v}`).join(' | ')],
      ['Hệ điều hành', Object.entries(rep.osCounts || {}).map(([k, v]) => `${k}: ${v}`).join(' | ')],
      [],
      ['Vai trò', 'Họ tên / Nickname', 'Email', 'GV liên kết', 'Cấp độ', 'Danh hiệu', 'Tổng XP', 'XP hôm nay', 'Bài hoàn thành', 'Số câu đúng', 'Tổng câu đã làm', 'Tỉ lệ đúng (%)', 'Đánh giá tự động', 'Số lượt/bản ghi gộp', 'Thiết bị gần nhất', 'Hoạt động gần nhất (Giờ VN)']
    ];
    rows.forEach(u => {
      const correct = Number(u.correctActions || 0);
      const total = Number(u.totalActions || 0);
      const pct = total > 0 ? Math.round((correct / total) * 100) : '';
      lines.push([
        u.role || 'Học sinh',
        u.nickname || u.displayName || '',
        u.email || '',
        u.teacherLabel || cleanTeacherCodeForReport(u.teacherCode || u.teacherUid) || 'Tự do (Không qua link GV)',
        `Lv.${u.level || 1}`,
        u.rankTitle || '',
        u.xp || 0,
        u.dailyXp || 0,
        u.completedCount || 0,
        correct,
        total,
        pct === '' ? '' : `${pct}%`,
        u.evalTag || inferReportEvalTag(u),
        u.mergedCount || 1,
        normalizeReportDevice(u.lastDevice || ''),
        u.lastSeenVn || formatVnDateTime(u.lastSeenMs || u.lastSeenIso)
      ]);
    });
    const csvText = '\uFEFF' + lines.map(row => row.map(cell => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filenamePrefix}-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* ================= REVIEW SETS (CLOUD LIBRARY) ================= */
  function sanitizeForFirestore(value) {
    if (value === undefined) return undefined;
    if (value === null) return null;
    if (typeof value === 'number') return Number.isFinite(value) ? value : null;
    if (Array.isArray(value)) {
      return value
        .map(v => sanitizeForFirestore(v))
        .map(v => (v === undefined ? null : v));
    }
    if (typeof value === 'object') {
      const out = {};
      Object.keys(value).forEach(k => {
        const cleaned = sanitizeForFirestore(value[k]);
        if (cleaned !== undefined) out[k] = cleaned;
      });
      return out;
    }
    return value;
  }

  async function saveReviewSet(setData) {
    if (!fbDb) return { ok: false, error: 'Chưa kết nối Firebase Cloud.' };
    if (!currentUser || !currentUser.uid) return { ok: false, error: 'Vui lòng đăng nhập tài khoản Giáo viên để lưu lên Cloud.' };
    const cleanId = String(setData.id || `set_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`).replace(/[^a-zA-Z0-9_-]/g, '');
    const rawQuestions = Array.isArray(setData.questions) ? setData.questions : [];
    const tCode = (cachedTeacherRecord && cachedTeacherRecord.teacherCode) || '';
    const payload = sanitizeForFirestore({
      id: cleanId,
      title: String(setData.title || 'Bộ đề Ôn tập').slice(0, 120),
      description: String(setData.description || '').slice(0, 280),
      topicId: String(setData.topicId || 'review-hk1'),
      grade: Number(setData.grade) || 12,
      examConfig: setData.examConfig && typeof setData.examConfig === 'object' ? setData.examConfig : null,
      ownerUid: currentUser.uid,
      ownerEmail: currentUser.email || '',
      ownerName: (cachedTeacherRecord && cachedTeacherRecord.fullName) || currentUser.displayName || currentUser.email || 'Giáo viên',
      ownerSchool: String(setData.ownerSchool || (cachedTeacherRecord && cachedTeacherRecord.school) || '').slice(0, 120),
      teacherCode: tCode,
      publishToStudents: Boolean(setData.publishToStudents),
      publishScope: setData.publishScope === 'class' ? 'class' : 'public',
      assignType: (setData.assignType === 'practice' || setData.assignType === 'exam') ? setData.assignType : 'both',
      matrixParam: String(setData.matrixParam || '').slice(0, 1200),
      dueAtMs: Number(setData.dueAtMs) || 0,
      poolTier: isSuperAdmin() && setData.isCuratedPool
        ? (setData.poolTier === 'vip' ? 'vip' : 'basic')
        : (setData.fromVipPoolId ? 'class_assign' : 'private'),
      fromVipPoolId: String(setData.fromVipPoolId || ''),
      isPublicShare: setData.isCuratedPool && setData.poolTier === 'vip'
        ? false
        : Boolean(setData.isPublicShare !== false),
      isCuratedPool: isSuperAdmin() ? Boolean(setData.isCuratedPool) : false,
      questions: rawQuestions,
      questionCount: rawQuestions.length,
      createdMs: Number(setData.createdMs) || Date.now(),
      updatedMs: Date.now(),
      updatedIso: new Date().toISOString()
    });
    try {
      await fbDb.collection(COLLECTIONS.reviewSets).doc(cleanId).set(payload, { merge: true });
      if (isSuperAdmin() && payload.isCuratedPool && payload.poolTier === 'vip') {
        const CURATOR = window.APP_CURATOR;
        const stemHashes = CURATOR && CURATOR.normalizeStemHash
          ? rawQuestions.map(q => CURATOR.normalizeStemHash(q && q.question)).filter(Boolean)
          : [];
        await fbDb.collection(COLLECTIONS.vipCatalog).doc(cleanId).set({
          id: cleanId,
          title: payload.title,
          description: payload.description || 'Bộ câu hỏi chọn lọc thuộc Kho tài nguyên cấp cao',
          topicId: payload.topicId,
          grade: payload.grade,
          questionCount: payload.questionCount,
          stemHashes,
          updatedMs: payload.updatedMs
        }, { merge: true });
      }
      return { ok: true, set: payload };
    } catch (e) {
      const permErr = isPermissionErr(e);
      let msg = e.message || 'Không thể lưu bộ đề lên Cloud.';
      if (permErr) {
        msg = isSuperAdmin()
          ? `Firebase chưa cập nhật Firestore Rules mới cho "${COLLECTIONS.reviewSets}". Mở Quản trị → Thống kê trực tuyến để sao chép Rules.`
          : `Tài khoản chưa đủ quyền ghi Cloud (có thể đang tạm khóa/hết hạn hoặc Quản trị viên chưa Publish Rules mới trên sinhhoc12ab).`;
      }
      return { ok: false, isPermissionError: permErr, error: msg };
    }
  }

  async function updateReviewSetPublishMeta(setId, meta = {}) {
    if (!fbDb) return { ok: false, error: 'Chưa kết nối Firebase Cloud.' };
    if (!currentUser || !currentUser.uid) return { ok: false, error: 'Vui lòng đăng nhập tài khoản Giáo viên.' };
    const cleanId = String(setId || '').replace(/[^a-zA-Z0-9_-]/g, '');
    if (!cleanId) return { ok: false, error: 'Thiếu mã bộ đề.' };
    const tCode = (cachedTeacherRecord && cachedTeacherRecord.teacherCode) || '';
    const school = String(meta.ownerSchool || (cachedTeacherRecord && cachedTeacherRecord.school) || '').slice(0, 120);
    const patch = sanitizeForFirestore({
      publishToStudents: Boolean(meta.publishToStudents),
      publishScope: meta.publishScope === 'class' ? 'class' : 'public',
      assignType: (meta.assignType === 'practice' || meta.assignType === 'exam') ? meta.assignType : 'both',
      dueAtMs: meta.publishToStudents
        ? (Number(meta.dueAtMs) || (Date.now() + 7 * 86400000))
        : 0,
      ownerSchool: school,
      ownerName: (cachedTeacherRecord && cachedTeacherRecord.fullName) || currentUser.displayName || currentUser.email || 'Giáo viên',
      teacherCode: tCode,
      isPublicShare: true,
      updatedMs: Date.now(),
      updatedIso: new Date().toISOString()
    });
    if ([10, 11, 12].includes(Number(meta.grade))) {
      patch.grade = Number(meta.grade);
    }
    if (typeof meta.matrixParam === 'string') {
      patch.matrixParam = meta.matrixParam.slice(0, 1200);
    }
    try {
      await fbDb.collection(COLLECTIONS.reviewSets).doc(cleanId).set(patch, { merge: true });
      return { ok: true, id: cleanId, patch };
    } catch (e) {
      return { ok: false, isPermissionError: isPermissionErr(e), error: e.message || 'Không thể cập nhật trạng thái phát hành.' };
    }
  }

  async function fetchPublishedStudentSets({ grade = 12, teacherCode = '' } = {}) {
    if (!fbDb) return { ok: false, myClassSets: [], otherPublicSets: [] };
    try {
      const snap = await fbDb.collection(COLLECTIONS.reviewSets)
        .where('publishToStudents', '==', true)
        .get();
      const now = Date.now();
      const targetGrade = [10, 11, 12].includes(Number(grade)) ? Number(grade) : 12;
      const myRef = getActiveTeacherRef();
      const myGv = String(teacherCode || (myRef && myRef.teacherCode) || '').trim().toLowerCase();
      const myClassSets = [];
      const otherPublicSets = [];
      snap.forEach(doc => {
        const d = doc.data() || {};
        if (d.isCuratedPool) return;
        if (!d.publishToStudents) return;
        if (Number(d.grade || 12) !== targetGrade) return;
        const due = Number(d.dueAtMs) || 0;
        // Tự ẩn khi hết hạn
        if (due > 0 && due <= now) return;
        const dGv = String(d.teacherCode || '').trim().toLowerCase();
        const isMyClass = Boolean(myGv && dGv && dGv === myGv);
        const item = {
          id: doc.id,
          title: d.title || 'Đề ôn luyện',
          description: d.description || '',
          topicId: d.topicId || 'review-hk1',
          grade: Number(d.grade || 12),
          questionCount: Number(d.questionCount || (Array.isArray(d.questions) ? d.questions.length : 0)),
          ownerName: d.ownerName || 'Giáo viên',
          ownerSchool: d.ownerSchool || '',
          teacherCode: d.teacherCode || '',
          publishScope: d.publishScope === 'class' ? 'class' : 'public',
          assignType: (d.assignType === 'practice' || d.assignType === 'exam') ? d.assignType : 'both',
          matrixParam: String(d.matrixParam || ''),
          dueAtMs: due,
          updatedMs: Number(d.updatedMs) || 0
        };
        if (isMyClass) {
          myClassSets.push(item);
        } else if (item.publishScope !== 'class') {
          otherPublicSets.push(item);
        }
      });
      const sortFn = (a, b) => (a.dueAtMs || Infinity) - (b.dueAtMs || Infinity) || (b.updatedMs - a.updatedMs);
      myClassSets.sort(sortFn);
      otherPublicSets.sort(sortFn);
      return { ok: true, myClassSets, otherPublicSets };
    } catch (e) {
      return { ok: false, isPermissionError: isPermissionErr(e), error: e.message || 'Không tải được danh sách đề từ Giáo viên.', myClassSets: [], otherPublicSets: [] };
    }
  }

  async function fetchMyReviewSets() {
    if (!fbDb || !currentUser || !currentUser.uid) return { ok: false, items: [] };
    try {
      const snap = await fbDb.collection(COLLECTIONS.reviewSets).where('ownerUid', '==', currentUser.uid).get();
      const items = [];
      snap.forEach(doc => {
        const d = doc.data();
        if (!d.isCuratedPool) items.push(d);
      });
      items.sort((a, b) => (b.updatedMs || 0) - (a.updatedMs || 0));
      return { ok: true, items };
    } catch (e) {
      return { ok: false, items: [], isPermissionError: isPermissionErr(e), error: e.message };
    }
  }

  async function fetchBasicPoolSets(topicId = '') {
    if (!fbDb) return { ok: false, items: [] };
    try {
      const snap = await fbDb.collection(COLLECTIONS.reviewSets).where('poolTier', '==', 'basic').get();
      const items = [];
      snap.forEach(doc => {
        const d = doc.data();
        if (!topicId || (d.topicId || 'review-hk1') === topicId) items.push(d);
      });
      items.sort((a, b) => (b.updatedMs || 0) - (a.updatedMs || 0));
      return { ok: true, items };
    } catch (e) {
      return { ok: false, items: [], isPermissionError: isPermissionErr(e), error: e.message };
    }
  }

  async function fetchVipPoolSets(topicId = '') {
    const tState = getCachedTeacherState();
    if (!fbDb) return { ok: false, items: [] };
    if (!tState.isAdmin && !tState.isVipActive) {
      return { ok: false, items: [], locked: true, error: 'Yêu cầu tài khoản Giáo viên VIP đang hoạt động.' };
    }
    try {
      const snap = await fbDb.collection(COLLECTIONS.reviewSets).where('poolTier', '==', 'vip').get();
      const items = [];
      snap.forEach(doc => {
        const d = doc.data();
        if (!topicId || (d.topicId || 'review-hk1') === topicId) items.push(d);
      });
      items.sort((a, b) => (b.updatedMs || 0) - (a.updatedMs || 0));
      return { ok: true, items };
    } catch (e) {
      return { ok: false, items: [], isPermissionError: isPermissionErr(e), error: e.message };
    }
  }

  async function fetchVipCatalog(topicId = '') {
    if (!fbDb) return { ok: false, items: [] };
    try {
      const snap = await fbDb.collection(COLLECTIONS.vipCatalog).limit(200).get();
      const items = [];
      snap.forEach(doc => {
        const d = doc.data();
        if (!topicId || (d.topicId || 'review-hk1') === topicId) items.push({ ...d, isVipCatalogPreview: true, poolTier: 'vip' });
      });
      items.sort((a, b) => (b.updatedMs || 0) - (a.updatedMs || 0));
      return { ok: true, items };
    } catch (e) {
      const perm = isPermissionErr(e);
      return {
        ok: false,
        items: [],
        error: perm
          ? 'Chưa Publish Firestore Rules mới cho "hub_key_leases". Hãy sang tab "🌐 Thống kê & Cloud" → bấm "📋 Copy Rules" và Publish lên Firebase Console.'
          : e.message
      };
    }
  }

  async function fetchSharedPoolSets(topicId = '') {
    if (!fbDb) return { ok: false, items: [], basicItems: [], vipItems: [], vipCatalog: [] };
    const tState = getCachedTeacherState();
    const canVip = Boolean(tState.isAdmin || tState.isVipActive);
    const [basicRes, vipRes, catRes] = await Promise.all([
      fetchBasicPoolSets(topicId),
      canVip ? fetchVipPoolSets(topicId) : Promise.resolve({ ok: false, items: [] }),
      fetchVipCatalog(topicId)
    ]);
    const basicItems = basicRes.ok ? (basicRes.items || []) : [];
    const vipItems = vipRes.ok ? (vipRes.items || []) : [];
    const vipCatalog = catRes.ok ? (catRes.items || []) : [];
    const items = [...vipItems, ...basicItems].sort((a, b) => (b.updatedMs || 0) - (a.updatedMs || 0));
    return { ok: basicRes.ok || vipRes.ok, items, basicItems, vipItems, vipCatalog };
  }

  async function assignVipSetForClass(vipSetObj, customTitle = '') {
    if (!fbDb || !currentUser || !currentUser.uid) {
      return { ok: false, error: 'Vui lòng đăng nhập tài khoản Giáo viên VIP.' };
    }
    const tState = getCachedTeacherState();
    if (!tState.isAdmin && !tState.isVipActive) {
      return { ok: false, error: 'Chỉ Giáo viên đã kích hoạt VIP mới có thể giao bộ đề VIP cho lớp.' };
    }
    if (!vipSetObj || !Array.isArray(vipSetObj.questions) || !vipSetObj.questions.length) {
      return { ok: false, error: 'Bộ đề VIP không có câu hỏi.' };
    }
    return saveReviewSet({
      title: (customTitle || `[Giao lớp] ${vipSetObj.title}`).slice(0, 120),
      description: `Bài tập giao lớp từ Kho tài nguyên cấp cao • ${vipSetObj.title}`,
      topicId: vipSetObj.topicId || 'review-hk1',
      grade: Number(vipSetObj.grade) || 12,
      examConfig: vipSetObj.examConfig || null,
      questions: vipSetObj.questions,
      isPublicShare: true,
      isCuratedPool: false,
      fromVipPoolId: vipSetObj.id
    });
  }

  async function fetchAllTeacherReviewSets(includeCurated = false) {
    if (!fbDb) return { ok: false, items: [], error: 'Chưa kết nối Firebase.' };
    if (!isSuperAdmin()) return { ok: false, items: [], error: `Chỉ tài khoản quản trị (${SUPER_ADMIN_EMAIL}) mới có quyền truy xuất nguồn từ mọi giáo viên.` };
    try {
      const snap = await fbDb.collection(COLLECTIONS.reviewSets).limit(500).get();
      const items = [];
      snap.forEach(doc => {
        const d = doc.data();
        if (includeCurated || !d.isCuratedPool) items.push(d);
      });
      items.sort((a, b) => (b.updatedMs || 0) - (a.updatedMs || 0));
      return { ok: true, items };
    } catch (e) {
      return { ok: false, items: [], isPermissionError: isPermissionErr(e), error: e.message || 'Không thể tải kho giáo viên.' };
    }
  }

  async function fetchReviewSetById(setId) {
    if (!fbDb || !setId) return { ok: false, error: 'Thiếu mã bộ đề.' };
    const cleanId = String(setId).replace(/[^a-zA-Z0-9_-]/g, '');
    try {
      const snap = await fbDb.collection(COLLECTIONS.reviewSets).doc(cleanId).get();
      if (!snap.exists) return { ok: false, notFound: true, error: 'Không tìm thấy bộ đề trên Cloud.' };
      return { ok: true, set: snap.data() };
    } catch (e) {
      return { ok: false, isPermissionError: isPermissionErr(e), error: e.message };
    }
  }

  async function deleteReviewSet(setId) {
    if (!fbDb || !setId || !currentUser) return { ok: false };
    const cleanId = String(setId).replace(/[^a-zA-Z0-9_-]/g, '');
    try {
      await fbDb.collection(COLLECTIONS.reviewSets).doc(cleanId).delete();
      if (isSuperAdmin()) {
        await fbDb.collection(COLLECTIONS.vipCatalog).doc(cleanId).delete().catch(() => {});
      }
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  }

  /* ================= QUESTION FREQUENCY STATS PER TEACHER ================= */
  async function syncTopicQuestionStats(topicId, countsMap) {
    if (!fbDb || !topicId || !countsMap || typeof countsMap !== 'object') return { ok: false };
    const tRef = getActiveTeacherRef();
    // Nếu đang đăng nhập tài khoản Giáo viên thì ghi về chính uid của GV đó; nếu HS học qua ?gv= thì ghi về teacherUid của GV đó
    const targetTeacherUid = (currentUser && currentUser.uid && cachedTeacherRecord && cachedTeacherRecord.teacherCode)
      ? currentUser.uid
      : (tRef && tRef.teacherUid && tRef.teacherUid !== 'organic' && !String(tRef.teacherUid).startsWith('code:') ? tRef.teacherUid : (isSuperAdmin() && currentUser ? currentUser.uid : ''));
    if (!targetTeacherUid) return { ok: false, reason: 'no_teacher_scope' };

    const cleanTopic = String(topicId).replace(/[^a-zA-Z0-9_-]/g, '');
    const docId = `${targetTeacherUid}__${cleanTopic}`.slice(0, 96);
    try {
      await fbDb.collection(COLLECTIONS.qstats).doc(docId).set({
        docId,
        teacherUid: targetTeacherUid,
        topicId: cleanTopic,
        counts: sanitizeForFirestore(countsMap),
        updatedMs: Date.now()
      }, { merge: true });
      return { ok: true };
    } catch (e) {
      return { ok: false, isPermissionError: isPermissionErr(e) };
    }
  }

  async function fetchTopicQuestionStats() {
    if (!fbDb || !currentUser || !currentUser.uid) return { ok: false, items: [], error: 'Vui lòng đăng nhập tài khoản Giáo viên.' };
    try {
      const snap = await fbDb.collection(COLLECTIONS.qstats)
        .where('teacherUid', '==', currentUser.uid)
        .limit(30)
        .get();
      const items = [];
      snap.forEach(doc => items.push(doc.data()));
      return { ok: true, items };
    } catch (e) {
      return { ok: false, items: [], isPermissionError: isPermissionErr(e), error: e.message || 'Chưa tải được thống kê câu hỏi.' };
    }
  }

  async function publishToCanonicalPool({ poolTier = 'basic', topicId = 'review-hk1', grade = 12, title = '', description = '', newQuestions = [] } = {}) {
    if (!fbDb || !isSuperAdmin()) return { ok: false, error: 'Chỉ Admin mới được xuất bản vào Kho nguồn chung.' };
    if (!Array.isArray(newQuestions) || !newQuestions.length) return { ok: true, count: 0, mergedCount: 0 };

    const cleanTier = poolTier === 'vip' ? 'vip' : 'basic';
    const cleanTopic = String(topicId || 'review-hk1');
    const cleanGrade = Number(grade) || 12;
    const canonicalId = `curated_${cleanTier}_${cleanTopic.replace(/[^a-zA-Z0-9_-]/g, '_')}_g${cleanGrade}`;

    const existingPoolRes = cleanTier === 'vip' ? await fetchVipPoolSets(cleanTopic) : await fetchBasicPoolSets(cleanTopic);
    const matchingExisting = (existingPoolRes.ok ? (existingPoolRes.items || []) : []).filter(s => Number(s.grade || 12) === cleanGrade);
    const targetDoc = matchingExisting.find(s => s.id === canonicalId) || matchingExisting[0] || null;

    const BANK = window.APP_TEACHER_BANK;
    const merged = [];
    const seen = new Set();
    const pushUnique = (q) => {
      if (!q || !q.question) return;
      const key = BANK && BANK.normalizeQuestionStem ? BANK.normalizeQuestionStem(q.question) : String(q.question).trim().toLowerCase();
      if (!key || seen.has(key)) return;
      seen.add(key);
      merged.push(q);
    };

    if (targetDoc && Array.isArray(targetDoc.questions)) {
      targetDoc.questions.forEach(pushUnique);
    }
    newQuestions.forEach(pushUnique);

    const targetId = targetDoc ? targetDoc.id : canonicalId;
    const defaultTitle = cleanTier === 'vip'
      ? `Kho Tài nguyên cấp cao — ${cleanTopic} (Khối ${cleanGrade})`
      : `Kho Cơ bản Chọn lọc — ${cleanTopic} (Khối ${cleanGrade})`;

    return saveReviewSet({
      id: targetId,
      title: (title && title.trim()) || (targetDoc && targetDoc.title) || defaultTitle,
      description: description || (targetDoc && targetDoc.description) || (cleanTier === 'vip' ? 'Kho tài nguyên cấp cao tổng hợp' : 'Kho dùng chung Cơ bản tổng hợp'),
      topicId: cleanTopic,
      grade: cleanGrade,
      questions: merged,
      isCuratedPool: true,
      poolTier: cleanTier,
      isPublicShare: cleanTier !== 'vip',
      createdMs: (targetDoc && targetDoc.createdMs) || Date.now()
    });
  }

  async function syncCuratedPoolChanges({ sourcePoolSet, basicQuestions = [], vipQuestions = [] } = {}) {
    if (!fbDb || !isSuperAdmin() || !sourcePoolSet || !sourcePoolSet.id) {
      return { ok: false, error: 'Thiếu thông tin kho cần cập nhật.' };
    }
    const curTier = sourcePoolSet.poolTier === 'vip' ? 'vip' : 'basic';
    const topicId = sourcePoolSet.topicId || 'review-hk1';
    const grade = Number(sourcePoolSet.grade) || 12;
    const stayQuestions = curTier === 'vip' ? vipQuestions : basicQuestions;
    const movedQuestions = curTier === 'vip' ? basicQuestions : vipQuestions;
    const targetOtherTier = curTier === 'vip' ? 'basic' : 'vip';

    // 1. Thay thế danh sách câu hỏi trên chính kho đang sửa (loại câu đã bỏ hoặc đã chuyển sang kho kia)
    const rStay = await saveReviewSet({
      ...sourcePoolSet,
      questions: stayQuestions,
      isCuratedPool: true,
      poolTier: curTier,
      isPublicShare: curTier !== 'vip'
    });
    if (!rStay.ok) return rStay;

    // 2. Nếu có câu chuyển sang kho đối diện, gộp vào kho chuẩn của tier đó
    if (movedQuestions.length) {
      const rMove = await publishToCanonicalPool({
        poolTier: targetOtherTier,
        topicId,
        grade,
        newQuestions: movedQuestions
      });
      if (!rMove.ok) return rMove;
    }

    return { ok: true, stayed: stayQuestions.length, moved: movedQuestions.length };
  }

  async function markTeacherSetCurated(setId, curatedNote = '') {
    if (!fbDb || !isSuperAdmin() || !setId) return { ok: false };
    try {
      await fbDb.collection(COLLECTIONS.reviewSets).doc(String(setId)).update({
        curatedDone: true,
        curatedAtMs: Date.now(),
        curatedNote: String(curatedNote || '').slice(0, 160)
      });
      return { ok: true };
    } catch (e) {
      return { ok: false };
    }
  }

  async function recordExchangeLog({ contributedQuestion, receivedQuestion, topicId, grade, sourceType, audit, status = 'approved', expiresAtMs = 0 } = {}) {
    if (!fbDb || !currentUser || !currentUser.uid) return { ok: false, error: 'Chưa kết nối Cloud hoặc chưa đăng nhập.' };
    const docId = `ex_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const now = Date.now();
    const payload = sanitizeForFirestore({
      id: docId,
      teacherUid: currentUser.uid,
      teacherEmail: currentUser.email || '',
      teacherName: (cachedTeacherRecord && cachedTeacherRecord.fullName) || currentUser.displayName || currentUser.email || 'Giáo viên',
      topicId: String(topicId || 'review-hk1'),
      grade: Number(grade) || 12,
      sourceType: String(sourceType || 'curated_synthesized'),
      level: audit && audit.level ? audit.level : 'vd',
      qualityScore: audit && Number.isFinite(audit.qualityScore) ? audit.qualityScore : 75,
      contributedQuestion: contributedQuestion || null,
      receivedQuestion: receivedQuestion || null,
      status: String(status || 'approved'),
      expiresAtMs: Number(expiresAtMs) || 0,
      createdMs: now,
      createdIso: new Date(now).toISOString()
    });
    try {
      await fbDb.collection(COLLECTIONS.exchangeLogs).doc(docId).set(payload);
      return { ok: true, id: docId };
    } catch (e) {
      return { ok: false, error: e.message || 'Không ghi được lịch sử trao đổi.' };
    }
  }

  async function fetchExchangeLogs(limitCount = 80) {
    if (!fbDb || !isSuperAdmin()) return { ok: false, items: [] };
    try {
      const snap = await fbDb.collection(COLLECTIONS.exchangeLogs).orderBy('createdMs', 'desc').limit(limitCount).get();
      const items = [];
      snap.forEach(d => items.push({ id: d.id, ...d.data() }));
      return { ok: true, items };
    } catch (e) {
      const perm = isPermissionErr(e);
      return {
        ok: false,
        items: [],
        error: perm
          ? 'Chưa Publish Firestore Rules mới cho "hub_key_leases". Hãy sang tab "🌐 Thống kê & Cloud" → bấm "📋 Copy Rules" và Publish lên Firebase Console.'
          : e.message
      };
    }
  }

  async function updateExchangeLogStatus(docId, newStatus) {
    if (!fbDb || !isSuperAdmin() || !docId) return { ok: false };
    try {
      await fbDb.collection(COLLECTIONS.exchangeLogs).doc(docId).update({
        status: String(newStatus || 'reviewed'),
        reviewedMs: Date.now()
      });
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  }

  async function deleteExchangeLog(docId) {
    if (!fbDb || !isSuperAdmin() || !docId) return { ok: false };
    try {
      await fbDb.collection(COLLECTIONS.exchangeLogs).doc(docId).delete();
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  }

  /* ================= ADMIN SUPPORT API KEY POOL (20-MIN LEASE, 1/DAY) ================= */
  const TEMP_LEASE_DURATION_MS = 20 * 60 * 1000;

  function obfuscateLeaseKey(rawKey, seedStr) {
    const k = String(rawKey || '');
    const s = String(seedStr || 'sinhhocthuvi');
    let out = '';
    for (let i = 0; i < k.length; i += 1) {
      out += String.fromCharCode(k.charCodeAt(i) ^ s.charCodeAt(i % s.length));
    }
    return btoa(unescape(encodeURIComponent(out)));
  }

  function deobfuscateLeaseKey(encoded, seedStr) {
    try {
      const bin = decodeURIComponent(escape(atob(String(encoded || ''))));
      const s = String(seedStr || 'sinhhocthuvi');
      let out = '';
      for (let i = 0; i < bin.length; i += 1) {
        out += String.fromCharCode(bin.charCodeAt(i) ^ s.charCodeAt(i % s.length));
      }
      return out;
    } catch (e) {
      return '';
    }
  }

  async function saveAdminSupportKeyPool(keysList = []) {
    if (!fbDb || !isSuperAdmin()) return { ok: false, error: 'Chỉ Admin mới được lưu kho API Key hỗ trợ.' };
    const cleanKeys = (Array.isArray(keysList) ? keysList : String(keysList || '').split(/\r?\n/))
      .map(s => String(s || '').trim())
      .filter(s => s.length >= 20);
    try {
      await fbDb.collection(COLLECTIONS.adminKeyPool).doc('pool_v1').set({
        keys: cleanKeys,
        count: cleanKeys.length,
        updatedMs: Date.now(),
        updatedBy: currentUser ? currentUser.email : SUPER_ADMIN_EMAIL
      }, { merge: true });
      return { ok: true, count: cleanKeys.length };
    } catch (e) {
      const perm = isPermissionErr(e);
      return {
        ok: false,
        error: perm
          ? 'Chưa cấp quyền cho bảng "hub_admin_key_pool" trên Firebase. Vui lòng sang tab "🌐 Thống kê & Cloud" ngay trong cửa sổ này → bấm "📋 Copy Rules" → dán và bấm Publish trên Firebase Console rồi quay lại bấm Lưu!'
          : (e.message || 'Không lưu được kho Key.')
      };
    }
  }

  async function fetchAdminSupportKeyPool() {
    if (!fbDb || !isSuperAdmin()) return { ok: false, keys: [] };
    try {
      const snap = await fbDb.collection(COLLECTIONS.adminKeyPool).doc('pool_v1').get();
      const d = snap.exists ? snap.data() : {};
      return { ok: true, keys: Array.isArray(d.keys) ? d.keys : [], rrIndex: Number(d.rrIndex) || 0 };
    } catch (e) {
      return { ok: false, keys: [], error: e.message };
    }
  }

  async function requestTempSupportKey(reason = '') {
    if (!fbDb || !currentUser || !currentUser.uid) {
      return { ok: false, error: 'Vui lòng đăng nhập tài khoản Giáo viên trước khi đề nghị cấp Key hỗ trợ.' };
    }
    const dateKey = todayDateKey();
    const docId = `${currentUser.uid}__${dateKey}`;
    const ref = fbDb.collection(COLLECTIONS.keyLeases).doc(docId);
    const now = Date.now();
    try {
      const snap = await ref.get();
      if (snap.exists) {
        const d = snap.data();
        if (d.status === 'approved' && Number(d.expiresAtMs) > now) {
          const decoded = deobfuscateLeaseKey(d.encryptedKey, docId);
          if (decoded && window.HK1_PARSER && window.HK1_PARSER.setTemporaryAdminLease) {
            window.HK1_PARSER.setTemporaryAdminLease({ key: decoded, expiresAtMs: Number(d.expiresAtMs) });
          }
          return { ok: true, status: 'approved', expiresAtMs: Number(d.expiresAtMs) };
        }
        if (d.status === 'approved' && Number(d.expiresAtMs) <= now) {
          return { ok: false, error: 'Thầy/cô đã sử dụng hết 1 lượt Key hỗ trợ tạm (20 phút) trong hôm nay. Vui lòng thử lại vào ngày mai hoặc dùng nút "⚡ Tách nhanh tại chỗ".' };
        }
        if (d.status === 'pending') {
          return { ok: true, status: 'pending', message: 'Yêu cầu cấp Key tạm 20 phút đang chờ Admin duyệt.' };
        }
      }
      await ref.set({
        id: docId,
        teacherUid: currentUser.uid,
        teacherEmail: currentUser.email || '',
        teacherName: (cachedTeacherRecord && cachedTeacherRecord.fullName) || currentUser.displayName || currentUser.email || 'Giáo viên',
        dateKey,
        reason: String(reason || 'Hết hạn mức miễn phí trong ngày').slice(0, 200),
        status: 'pending',
        requestedAtMs: now,
        grantedAtMs: 0,
        expiresAtMs: 0,
        encryptedKey: ''
      });
      return { ok: true, status: 'pending', message: 'Đã gửi đề nghị cấp Key hỗ trợ tạm (20 phút) tới Admin!' };
    } catch (e) {
      return { ok: false, error: e.message || 'Không gửi được đề nghị cấp Key tạm.' };
    }
  }

  async function fetchMyTodayKeyLease() {
    if (!fbDb || !currentUser || !currentUser.uid) return { ok: false, status: 'none' };
    const dateKey = todayDateKey();
    const docId = `${currentUser.uid}__${dateKey}`;
    try {
      const snap = await fbDb.collection(COLLECTIONS.keyLeases).doc(docId).get();
      if (!snap.exists) return { ok: true, status: 'none' };
      const d = snap.data();
      const now = Date.now();
      if (d.status === 'approved' && Number(d.expiresAtMs) > now) {
        const decoded = deobfuscateLeaseKey(d.encryptedKey, docId);
        if (decoded && window.HK1_PARSER && window.HK1_PARSER.setTemporaryAdminLease) {
          window.HK1_PARSER.setTemporaryAdminLease({ key: decoded, expiresAtMs: Number(d.expiresAtMs) });
        }
        return { ok: true, status: 'approved', expiresAtMs: Number(d.expiresAtMs) };
      }
      if (d.status === 'approved' && Number(d.expiresAtMs) <= now) {
        if (window.HK1_PARSER && window.HK1_PARSER.clearTemporaryAdminLease) {
          window.HK1_PARSER.clearTemporaryAdminLease();
        }
        return { ok: true, status: 'expired' };
      }
      return { ok: true, status: d.status || 'none' };
    } catch (e) {
      return { ok: false, status: 'none', error: e.message };
    }
  }

  async function fetchPendingKeyLeases(limitCount = 50) {
    if (!fbDb || !isSuperAdmin()) return { ok: false, items: [] };
    try {
      const snap = await fbDb.collection(COLLECTIONS.keyLeases).orderBy('requestedAtMs', 'desc').limit(limitCount).get();
      const items = [];
      snap.forEach(d => items.push({ id: d.id, ...d.data() }));
      return { ok: true, items };
    } catch (e) {
      const perm = isPermissionErr(e);
      return {
        ok: false,
        items: [],
        error: perm
          ? 'Chưa Publish Firestore Rules mới cho "hub_key_leases". Hãy sang tab "🌐 Thống kê & Cloud" → bấm "📋 Copy Rules" và Publish lên Firebase Console.'
          : e.message
      };
    }
  }

  async function adminGrantTempKeyLease(leaseId) {
    if (!fbDb || !isSuperAdmin() || !leaseId) return { ok: false, error: 'Thiếu quyền Admin hoặc mã yêu cầu.' };
    try {
      const poolRes = await fetchAdminSupportKeyPool();
      if (!poolRes.ok || !poolRes.keys.length) {
        return { ok: false, error: 'Kho API Key hỗ trợ của Admin đang trống. Hãy dán ít nhất 1 Gemini API Key vào mục Quản trị trước!' };
      }
      const pickIdx = (poolRes.rrIndex || 0) % poolRes.keys.length;
      const pickedKey = poolRes.keys[pickIdx];
      const now = Date.now();
      const expiresAtMs = now + TEMP_LEASE_DURATION_MS;
      await fbDb.collection(COLLECTIONS.keyLeases).doc(leaseId).update({
        status: 'approved',
        grantedAtMs: now,
        expiresAtMs,
        keySlot: pickIdx + 1,
        encryptedKey: obfuscateLeaseKey(pickedKey, leaseId)
      });
      await fbDb.collection(COLLECTIONS.adminKeyPool).doc('pool_v1').set({
        rrIndex: pickIdx + 1
      }, { merge: true });
      return { ok: true, expiresAtMs };
    } catch (e) {
      return { ok: false, error: e.message || 'Không cấp được Key tạm.' };
    }
  }

  async function adminRejectKeyLease(leaseId) {
    if (!fbDb || !isSuperAdmin() || !leaseId) return { ok: false };
    try {
      await fbDb.collection(COLLECTIONS.keyLeases).doc(leaseId).update({
        status: 'rejected',
        rejectedAtMs: Date.now()
      });
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  }

  return {
    COLLECTIONS,
    SUPER_ADMIN_EMAIL,
    DEFAULT_DURATION_DAYS,
    RENEWAL_WARN_DAYS,
    LOCK_GRACE_DAYS,
    isSuperAdmin,
    todayDateKey,
    detectDeviceMeta,
    parseFirebaseConfig,
    init,
    isReady,
    getCurrentUser,
    onAuthChange,
    isInAppWebView,
    signInWithGoogle,
    registerWithEmail,
    signInWithEmail,
    signOut,
    getActiveTeacherRef,
    setActiveTeacherRef,
    clearActiveTeacherRef,
    parseTeacherCodeFromUrl,
    resolveTeacherFromUrl,
    appendTeacherParam,
    syncUserSnapshot,
    restoreStudentProgressForUser,
    scheduleUserSync,
    flushSyncNow,
    syncLeaderboardEntry,
    fetchTop10Leaderboard,
    encodeDuelUrl,
    parseDuelFromUrl,
    saveDuelRoom,
    fetchDuelRoom,
    submitDuelEntry,
    fetchPlatformSettings,
    getCachedPlatformSettings,
    savePlatformSettings,
    evaluateTeacherAccountState,
    getCachedTeacherState,
    getTeacherAccountRecord,
    getTeacherProfile,
    saveTeacherProfile,
    saveClassroomToolsData,
    loadClassroomToolsData,
    saveLessonPlansData,
    loadLessonPlansData,
    requestTeacherRenewal,
    submitTeacherLockAppeal,
    requestVipAccess,
    fetchMyClassReport,
    fetchAllTeachersAdmin,
    adminUpdateTeacherLifecycle,
    fetchCrossDeviceReport,
    deleteUserDocsAdmin,
    exportCloudReportCsv,
    saveReviewSet,
    updateReviewSetPublishMeta,
    fetchPublishedStudentSets,
    fetchMyReviewSets,
    fetchBasicPoolSets,
    fetchVipPoolSets,
    fetchVipCatalog,
    fetchSharedPoolSets,
    assignVipSetForClass,
    fetchAllTeacherReviewSets,
    fetchReviewSetById,
    deleteReviewSet,
    syncTopicQuestionStats,
    fetchTopicQuestionStats,
    publishToCanonicalPool,
    syncCuratedPoolChanges,
    markTeacherSetCurated,
    recordExchangeLog,
    fetchExchangeLogs,
    updateExchangeLogStatus,
    deleteExchangeLog,
    saveAdminSupportKeyPool,
    fetchAdminSupportKeyPool,
    requestTempSupportKey,
    fetchMyTodayKeyLease,
    fetchPendingKeyLeases,
    adminGrantTempKeyLease,
    adminRejectKeyLease
  };
})();
