/**
 * Động cơ Thử thách & Thách đấu Đa Chuyên Đề (Sinhhocthuvi-KNTT).
 * Hỗ trợ sinh bộ đề đồng nhất từ seed (mulberry32 + FNV-1a) cho 1 chuyên đề hoặc tổng hợp toàn Sinh học 12.
 */
window.APP_CHALLENGE = (function () {
  function hashString(str) {
    let h = 2166136261 >>> 0;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function createSeededRng(seedStr) {
    let a = hashString(seedStr) || 1;
    return function () {
      let t = (a += 0x6D2B79F5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeDuelSeed() {
    const num = Math.floor(Math.random() * 0xFFFFFF).toString(36).toUpperCase();
    const ts = Date.now().toString(36).slice(-4).toUpperCase();
    return `SH12-${ts}${num}`;
  }

  function pickRandom(arr, rng) {
    if (!arr || !arr.length) return null;
    const r = rng || Math.random;
    return arr[Math.floor(r() * arr.length)];
  }

  function shuffle(arr, rng) {
    const r = rng || Math.random;
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function generateChallengeSet({ topicId = 'all', scopeId = 'all', count = 6, seed = '' } = {}) {
    const TOPICS = window.APP_TOPICS;
    if (!TOPICS) return [];
    const rng = seed ? createSeededRng(seed) : Math.random;
    const ready = TOPICS.getReadyTopics();
    if (!ready.length) return [];

    let chosenTopics = ready;
    if (topicId && topicId !== 'all') {
      const target = ready.find(t => t.id === topicId);
      if (target) chosenTopics = [target];
    }

    const perTopicCounts = new Map();
    for (let i = 0; i < count; i++) {
      const t = chosenTopics[i % chosenTopics.length];
      perTopicCounts.set(t.id, (perTopicCounts.get(t.id) || 0) + 1);
    }

    const pool = [];
    chosenTopics.forEach(t => {
      const need = perTopicCounts.get(t.id) || 0;
      if (need <= 0 || typeof t.generateChallengeQuestions !== 'function') return;
      const qs = t.generateChallengeQuestions(rng, {
        count: need,
        scopeId: chosenTopics.length === 1 ? scopeId : 'all'
      }) || [];
      qs.forEach(q => {
        pool.push({
          ...q,
          topicId: q.topicId || t.id,
          topicTitle: q.topicTitle || t.title
        });
      });
    });

    if (chosenTopics.length > 1) {
      return shuffle(pool, rng).slice(0, count);
    }
    return pool.slice(0, count);
  }

  function gradeQuestion(q, userAnswer) {
    if (userAnswer === null || userAnswer === undefined || String(userAnswer).trim() === '') {
      return { isCorrect: false, timedOutOrEmpty: true, userDisplay: 'Chưa trả lời' };
    }
    const TOPICS = window.APP_TOPICS;
    const mod = TOPICS ? TOPICS.get(q.topicId) : null;
    if (mod && typeof mod.gradeChallengeAnswer === 'function') {
      const customRes = mod.gradeChallengeAnswer(q, userAnswer);
      if (customRes) return customRes;
    }

    const chosenStr = String(userAnswer).trim();
    const opt = (q.options || []).find(o => String(o.value) === chosenStr);
    return {
      isCorrect: chosenStr === String(q.correctValue),
      timedOutOrEmpty: false,
      userDisplay: opt ? opt.label : chosenStr
    };
  }

  function renderVisualHtml(q) {
    const TOPICS = window.APP_TOPICS;
    const mod = TOPICS ? TOPICS.get(q.topicId) : null;
    if (mod && typeof mod.renderChallengeVisual === 'function') {
      return mod.renderChallengeVisual(q);
    }
    return '';
  }

  return {
    hashString,
    createSeededRng,
    makeDuelSeed,
    pickRandom,
    shuffle,
    generateChallengeSet,
    gradeQuestion,
    renderVisualHtml
  };
})();
