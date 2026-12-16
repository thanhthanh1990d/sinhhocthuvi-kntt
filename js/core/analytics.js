/**
 * Mô-đun Quản trị & Thống kê Đa Chuyên Đề (lưu cục bộ + GA4 + Webhook + Firebase).
 */
window.APP_ANALYTICS = (function () {
  const STATS_KEY = 'sh12_hub_stats_v1';
  const ADMIN_KEY = 'sh12_hub_admin_v1';
  const TEACHER_PIN_KEY = 'sh12_hub_teacher_local_pin_v1';

  const DEFAULT_PIN_SHA256 = 'e892c2f1b66108810c920748fbe66e3f97e47653c41970b0eb32f1c3bf5a9cf5';
  const DEFAULT_PIN_FNV = 'fnv_ad154b62';

  const DEFAULT_ADMIN = {
    pinEnabled: true,
    pinHash: DEFAULT_PIN_SHA256,
    pinExplicitlyDisabled: false,
    examMode: false,
    teacherName: '',
    schoolName: 'Sinhhocthuvi-KNTT • Sinh học 12 Kết nối tri thức',
    footerNote: 'Nền tảng mô hình tương tác & luyện thi Sinh học 12',
    ga4Id: 'G-382LG1MS0T',
    webhookUrl: '',
    firebaseConfigJson: '',
    requireAuth: false,
    teacherEmail: 'lythanhthanh1990d@gmail.com',
    renewalContact: 'Email Admin: lythanhthanh1990d@gmail.com (Thầy/cô cấu hình thêm Zalo/SĐT tại đây)'
  };

  function createEmptyStats() {
    return {
      sessions: 0,
      totalSeconds: 0,
      firstVisit: new Date().toISOString(),
      lastVisit: new Date().toISOString(),
      viewedItems: [],
      byDevice: {},
      totals: {
        practiceAttempts: 0,
        practiceCorrect: 0,
        quizAttempts: 0,
        quizCorrect: 0,
        exportCount: 0,
        customEditCount: 0,
        shareCount: 0,
        challengeCount: 0
      },
      byTopic: {} // topicId -> { views, attempts, correct, quizAttempts, quizCorrect, items: { itemId -> { label, views, attempts, correct, quizAttempts, quizCorrect } } }
    };
  }

  function safeGet(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function safeSet(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {}
  }

  let stats = { ...createEmptyStats(), ...safeGet(STATS_KEY, {}) };
  if (!stats.byTopic) stats.byTopic = {};
  if (!stats.viewedItems) stats.viewedItems = [];
  if (!stats.totals) stats.totals = createEmptyStats().totals;

  let adminCfg = { ...DEFAULT_ADMIN, ...safeGet(ADMIN_KEY, {}) };
  if (!adminCfg.pinHash && !adminCfg.pinExplicitlyDisabled) {
    adminCfg.pinEnabled = true;
    adminCfg.pinHash = DEFAULT_PIN_SHA256;
  }
  let sessionUnlocked = false;
  let teacherLocalPinCfg = { enabled: false, hash: '', ...safeGet(TEACHER_PIN_KEY, {}) };
  let teacherLocalUnlocked = false;
  let timerStarted = false;

  function ensureTopicBucket(topicId) {
    const tid = topicId || 'general';
    if (!stats.byTopic[tid]) {
      stats.byTopic[tid] = {
        views: 0,
        attempts: 0,
        correct: 0,
        quizAttempts: 0,
        quizCorrect: 0,
        items: {}
      };
    }
    return stats.byTopic[tid];
  }

  function ensureItemBucket(topicId, itemId, itemLabel) {
    const tb = ensureTopicBucket(topicId);
    const iid = itemId || 'default';
    if (!tb.items[iid]) {
      tb.items[iid] = {
        label: itemLabel || iid,
        views: 0,
        attempts: 0,
        correct: 0,
        quizAttempts: 0,
        quizCorrect: 0
      };
    } else if (itemLabel) {
      tb.items[iid].label = itemLabel;
    }
    return tb.items[iid];
  }

  function saveStats() {
    safeSet(STATS_KEY, stats);
  }

  function saveAdminCfg() {
    safeSet(ADMIN_KEY, adminCfg);
  }

  async function hashPin(pin) {
    const str = `sh12_salt_${String(pin || '').trim()}`;
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      try {
        const buf = new TextEncoder().encode(str);
        const digest = await window.crypto.subtle.digest('SHA-256', buf);
        return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
      } catch (e) {}
    }
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'fnv_' + (h >>> 0).toString(16);
  }

  function getStudentMeta() {
    const dev = window.APP_CLOUD ? window.APP_CLOUD.detectDeviceMeta() : { os: 'Unknown', formFactor: 'Unknown', deviceLabel: 'Unknown' };
    const authUser = window.APP_CLOUD ? window.APP_CLOUD.getCurrentUser() : null;
    const p = window.APP_STUDENT ? window.APP_STUDENT.getActiveProfile() : null;
    return {
      nickname: (authUser && authUser.displayName) || (p && p.nickname) || 'Khách',
      auth_email: authUser ? (authUser.email || '') : '',
      auth_uid: authUser ? authUser.uid : '',
      device_os: dev.os,
      device_type: dev.formFactor,
      student_level: p ? p.rank.level : 1,
      student_rank: p ? p.rank.title : 'Tập sự Sinh học',
      student_xp: p ? (p.xp || 0) : 0
    };
  }

  function sendCloudEvent(eventName, payload) {
    const fullPayload = { ...getStudentMeta(), ...payload };
    if (adminCfg.ga4Id && typeof window.gtag === 'function') {
      try {
        window.gtag('event', eventName, fullPayload);
      } catch (e) {}
    }
    if (adminCfg.webhookUrl && /^https?:\/\//i.test(adminCfg.webhookUrl)) {
      try {
        const body = JSON.stringify({
          event: eventName,
          timestamp: new Date().toISOString(),
          ...fullPayload
        });
        if (navigator.sendBeacon) {
          navigator.sendBeacon(adminCfg.webhookUrl, new Blob([body], { type: 'text/plain' }));
        } else {
          fetch(adminCfg.webhookUrl, { method: 'POST', mode: 'no-cors', body, keepalive: true }).catch(() => {});
        }
      } catch (e) {}
    }
  }

  function loadGa4IfConfigured() {
    const id = (adminCfg.ga4Id || '').trim();
    if (!id || !/^G-[A-Z0-9]+$/i.test(id) || window.__ga4LoadedId === id) return;
    window.__ga4LoadedId = id;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', id);
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(s);
  }

  function initSession() {
    stats.sessions = (stats.sessions || 0) + 1;
    stats.lastVisit = new Date().toISOString();
    if (!stats.byDevice) stats.byDevice = {};
    if (window.APP_CLOUD) {
      const dev = window.APP_CLOUD.detectDeviceMeta();
      stats.byDevice[dev.deviceLabel] = (stats.byDevice[dev.deviceLabel] || 0) + 1;
      window.APP_CLOUD.init(adminCfg.firebaseConfigJson);
    }
    saveStats();
    loadGa4IfConfigured();
    sendCloudEvent('session_start', { sessions: stats.sessions });

    if (!timerStarted) {
      timerStarted = true;
      setInterval(() => {
        if (document.visibilityState === 'visible') {
          stats.totalSeconds = (stats.totalSeconds || 0) + 15;
          stats.lastVisit = new Date().toISOString();
          saveStats();
        }
      }, 15000);
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden' && window.APP_CLOUD && window.APP_CLOUD.flushSyncNow) {
          window.APP_CLOUD.flushSyncNow();
        }
      });
      window.addEventListener('pagehide', () => {
        if (window.APP_CLOUD && window.APP_CLOUD.flushSyncNow) {
          window.APP_CLOUD.flushSyncNow();
        }
      });
    }
  }

  function trackView(topicId, itemId, variantIndex, itemLabel) {
    const tb = ensureTopicBucket(topicId);
    const ib = ensureItemBucket(topicId, itemId, itemLabel);
    tb.views += 1;
    ib.views += 1;
    const tag = `${topicId}:${itemId}#${variantIndex || 0}`;
    if (!stats.viewedItems.includes(tag)) {
      stats.viewedItems.push(tag);
    }
    saveStats();
    sendCloudEvent('view_topic_item', {
      topic_id: topicId,
      item_id: itemId,
      variant: (variantIndex || 0) + 1
    });
  }

  function trackAttempt(topicId, area, itemId, isCorrect, itemLabel) {
    const tb = ensureTopicBucket(topicId);
    const ib = ensureItemBucket(topicId, itemId, itemLabel);
    const isQuiz = area === 'quiz' || area === 'tab3';

    if (isQuiz) {
      stats.totals.quizAttempts += 1;
      tb.quizAttempts += 1;
      ib.quizAttempts += 1;
      if (isCorrect) {
        stats.totals.quizCorrect += 1;
        tb.quizCorrect += 1;
        ib.quizCorrect += 1;
      }
    } else {
      stats.totals.practiceAttempts += 1;
      tb.attempts += 1;
      ib.attempts += 1;
      if (isCorrect) {
        stats.totals.practiceCorrect += 1;
        tb.correct += 1;
        ib.correct += 1;
      }
    }

    saveStats();
    sendCloudEvent(`practice_${area}`, {
      topic_id: topicId,
      item_id: itemId,
      correct: Boolean(isCorrect)
    });
    if (window.APP_CLOUD && window.APP_CLOUD.isReady()) {
      if (window.APP_CLOUD.scheduleUserSync) window.APP_CLOUD.scheduleUserSync();
      else window.APP_CLOUD.syncUserSnapshot();
    }
  }

  function trackExport(count, topicScope) {
    stats.totals.exportCount = (stats.totals.exportCount || 0) + 1;
    saveStats();
    sendCloudEvent('export_worksheet', { exercise_count: count, scope: topicScope || 'multi' });
  }

  function trackCustomEdit(topicId) {
    stats.totals.customEditCount = (stats.totals.customEditCount || 0) + 1;
    saveStats();
    sendCloudEvent('custom_edit', { topic_id: topicId || 'pedigree' });
  }

  function trackShare(channel) {
    stats.totals.shareCount = (stats.totals.shareCount || 0) + 1;
    saveStats();
    sendCloudEvent('share_app', { channel: channel || 'copy' });
  }

  function trackChallengeResult(score, total, topicId, scopeId) {
    stats.totals.challengeCount = (stats.totals.challengeCount || 0) + 1;
    saveStats();
    sendCloudEvent('challenge_complete', {
      score,
      total,
      accuracy_pct: total > 0 ? Math.round((score / total) * 100) : 0,
      topic_id: topicId || 'all',
      scope: scopeId || 'all'
    });
  }

  function resetStats() {
    stats = createEmptyStats();
    stats.sessions = 1;
    saveStats();
  }

  function getStats() {
    return stats;
  }

  function getAdminConfig() {
    return adminCfg;
  }

  async function updateAdminConfig(partial) {
    const extra = {};
    if (Object.prototype.hasOwnProperty.call(partial, 'pinEnabled')) {
      extra.pinExplicitlyDisabled = !partial.pinEnabled;
    }
    adminCfg = { ...adminCfg, ...partial, ...extra };
    saveAdminCfg();
    loadGa4IfConfigured();
    if (window.APP_CLOUD && adminCfg.firebaseConfigJson) {
      await window.APP_CLOUD.init(adminCfg.firebaseConfigJson);
    }
    return adminCfg;
  }

  async function setPin(newPin) {
    const hash = await hashPin(newPin);
    adminCfg.pinHash = hash;
    adminCfg.pinEnabled = true;
    adminCfg.pinExplicitlyDisabled = false;
    sessionUnlocked = true;
    saveAdminCfg();
    return true;
  }

  async function verifyPin(pin) {
    if (!adminCfg.pinEnabled || !adminCfg.pinHash) {
      sessionUnlocked = true;
      return true;
    }
    const h = await hashPin(pin);
    if (h === adminCfg.pinHash || (adminCfg.pinHash === DEFAULT_PIN_SHA256 && h === DEFAULT_PIN_FNV)) {
      sessionUnlocked = true;
      return true;
    }
    return false;
  }

  function isAdminAuthorized() {
    if (!adminCfg.pinEnabled || !adminCfg.pinHash) return true;
    return sessionUnlocked;
  }

  function lockAdminSession() {
    sessionUnlocked = false;
  }

  function hasTeacherLocalPin() {
    return Boolean(teacherLocalPinCfg.enabled && teacherLocalPinCfg.hash);
  }

  async function setTeacherLocalPin(newPin) {
    const clean = String(newPin || '').trim();
    if (clean.length < 4) return false;
    teacherLocalPinCfg = { enabled: true, hash: await hashPin(clean) };
    teacherLocalUnlocked = true;
    safeSet(TEACHER_PIN_KEY, teacherLocalPinCfg);
    return true;
  }

  function disableTeacherLocalPin() {
    teacherLocalPinCfg = { enabled: false, hash: '' };
    teacherLocalUnlocked = false;
    safeSet(TEACHER_PIN_KEY, teacherLocalPinCfg);
  }

  async function verifyTeacherLocalPin(pin) {
    if (!hasTeacherLocalPin()) {
      teacherLocalUnlocked = true;
      return true;
    }
    const h = await hashPin(pin);
    if (h === teacherLocalPinCfg.hash) {
      teacherLocalUnlocked = true;
      return true;
    }
    return false;
  }

  function isTeacherLocalPinAuthorized() {
    if (!hasTeacherLocalPin()) return true;
    return teacherLocalUnlocked;
  }

  function lockTeacherLocalPin() {
    teacherLocalUnlocked = false;
  }

  function buildCsvReport(topicsList) {
    const pct = (ok, tot) => (tot > 0 ? `${Math.round((ok / tot) * 100)}%` : '0%');
    const lines = [
      ['Báo cáo Thống kê Luyện tập — Sinhhocthuvi-KNTT (Sinh học 12)'],
      ['Giáo viên / Đơn vị', `${adminCfg.teacherName || 'Chưa đặt'} - ${adminCfg.schoolName || ''}`],
      ['Số lượt truy cập', stats.sessions, 'Thời gian luyện tập (phút)', Math.round((stats.totalSeconds || 0) / 60)],
      ['Nội dung đã mở', stats.viewedItems.length, 'Lượt xuất phiếu', stats.totals.exportCount],
      [],
      ['Chuyên đề', 'Lượt mở', 'Thực hành (Đúng/Tổng)', 'Tỉ lệ Thực hành', 'Trắc nghiệm (Đúng/Tổng)', 'Tỉ lệ Trắc nghiệm']
    ];

    (topicsList || []).forEach(t => {
      const tb = stats.byTopic[t.id] || { views: 0, attempts: 0, correct: 0, quizAttempts: 0, quizCorrect: 0 };
      lines.push([
        t.title,
        tb.views,
        `${tb.correct}/${tb.attempts}`,
        pct(tb.correct, tb.attempts),
        `${tb.quizCorrect}/${tb.quizAttempts}`,
        pct(tb.quizCorrect, tb.quizAttempts)
      ]);
    });

    lines.push([]);
    lines.push(['Chi tiết theo Bài / Mô hình', 'Chuyên đề', 'Lượt mở', 'Thực hành (Đúng/Tổng)', 'Trắc nghiệm (Đúng/Tổng)']);
    Object.entries(stats.byTopic || {}).forEach(([tid, tb]) => {
      const tMeta = (topicsList || []).find(x => x.id === tid);
      Object.entries(tb.items || {}).forEach(([, ib]) => {
        lines.push([
          ib.label || '',
          tMeta ? tMeta.title : tid,
          ib.views,
          `${ib.correct}/${ib.attempts}`,
          `${ib.quizCorrect}/${ib.quizAttempts}`
        ]);
      });
    });

    if (window.APP_STUDENT) {
      const profiles = window.APP_STUDENT.getAllProfiles();
      if (profiles.length) {
        lines.push([]);
        lines.push(['Bảng Thành tích & Danh hiệu Học sinh']);
        lines.push(['Nickname', 'Cấp độ', 'Danh hiệu', 'Tổng XP', 'XP hôm nay', 'Chuỗi đúng tốt nhất', 'Nội dung hoàn thành']);
        profiles.forEach(p => {
          lines.push([
            p.displayName,
            `Lv.${p.rank.level}`,
            p.rank.title,
            p.xp,
            p.dailyXp || 0,
            p.bestStreak || 0,
            (p.completedItems || []).length
          ]);
        });
      }
    }

    const csvText = '\uFEFF' + lines.map(row => row.map(cell => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `thong-ke-sinhhocthuvi-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return {
    initSession,
    trackView,
    trackAttempt,
    trackExport,
    trackCustomEdit,
    trackShare,
    trackChallengeResult,
    resetStats,
    getStats,
    getAdminConfig,
    updateAdminConfig,
    setPin,
    verifyPin,
    isAdminAuthorized,
    lockAdminSession,
    hasTeacherLocalPin,
    setTeacherLocalPin,
    disableTeacherLocalPin,
    verifyTeacherLocalPin,
    isTeacherLocalPinAuthorized,
    lockTeacherLocalPin,
    buildCsvReport
  };
})();
