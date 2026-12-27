/**
 * pocket-book-bridge.js — Cầu nối Dữ liệu & Điều hướng 2 chiều (Single Source of Truth)
 * giữa Sách đúc túi Sinh học 12 (KNTT) và 6 Chuyên đề chính (CĐ 1–6).
 *
 * 1. Bổ sung bộ câu hỏi chuẩn mục 5.5 từ APP_PB_QUIZZES vào từng DATA.QUIZZES
 *    (giữ nguyên ID gốc, thêm ID ổn định pb_bXX_..., gắn sẵn lv + lesson + source:'pocketbook',
 *    tự khử trùng theo nội dung câu hỏi).
 * 2. Sinh cụm nút gọn "📖 Đọc Sách Bài X" / "🧪 Mô phỏng" trong KNOWLEDGE_CARDS
 *    (tự ẩn khi !APP_POCKET_BOOK.canAccess() để tôn trọng cổng phân quyền Admin).
 */
(function () {
  const LESSON_META = {
    b01: { topic: 'molecular', scope: 'replication', sim: true, num: 1 },
    b02: { topic: 'molecular', scope: 'transcription', sim: true, num: 2 },
    b03: { topic: 'molecular', scope: 'operon', sim: true, num: 3 },
    b04: { topic: 'molecular', scope: 'mutation', sim: true, num: 4 },
    b05: { topic: 'molecular', scope: 'biotech', sim: true, num: 5 },
    b07: { topic: 'inheritance', scope: 'chrom', sim: true, num: 7 },
    b08: { topic: 'inheritance', scope: 'mendel', sim: true, num: 8 },
    b09: { topic: 'inheritance', scope: 'mendel', sim: false, num: 9 },
    b10: { topic: 'inheritance', scope: 'linkage', sim: false, num: 10 },
    b11: { topic: 'inheritance', scope: 'linkage', sim: true, num: 11 },
    b12: { topic: 'inheritance', scope: 'chrom', sim: false, num: 12 },
    b13: { topic: 'inheritance', scope: 'linkage', sim: true, num: 13 },
    b15: { topic: 'inheritance', scope: 'mendel', sim: true, num: 15 },
    b16: { topic: 'inheritance', scope: 'mendel', sim: false, num: 16 },
    b18: { topic: 'population', scope: 'hardy', sim: true, num: 18 },
    b19: { topic: 'evolution', scope: 'evidence', sim: false, num: 19 },
    b20: { topic: 'evolution', scope: 'factors', sim: false, num: 20 },
    b21: { topic: 'evolution', scope: 'factors', sim: true, num: 21 },
    b22: { topic: 'evolution', scope: 'speciation', sim: true, num: 22 },
    b23: { topic: 'ecology', scope: 'pop', sim: false, num: 23 },
    b24: { topic: 'ecology', scope: 'pop', sim: true, num: 24 },
    b25: { topic: 'ecology', scope: 'pop', sim: false, num: 25 },
    b26: { topic: 'ecology', scope: 'comm', sim: true, num: 26 },
    b27: { topic: 'ecology', scope: 'comm', sim: false, num: 27 },
    b28: { topic: 'ecology', scope: 'eco', sim: false, num: 28 },
    b29: { topic: 'ecology', scope: 'eco', sim: true, num: 29 },
    b30: { topic: 'ecology', scope: 'comm', sim: false, num: 30 },
    b31: { topic: 'ecology', scope: 'eco', sim: true, num: 31 },
    b32: { topic: 'ecology', scope: 'eco', sim: false, num: 32 },
    b33: { topic: 'ecology', scope: 'eco', sim: false, num: 33 },
    b34: { topic: 'ecology', scope: 'eco', sim: true, num: 34 },
    b35: { topic: 'ecology', scope: 'eco', sim: false, num: 35 }
  };

  const TOPIC_LINKS = {
    molecular: ['b01', 'b02', 'b03', 'b04', 'b05'],
    inheritance: ['b07', 'b08', 'b09', 'b11', 'b12', 'b13'],
    population: ['b18'],
    pedigree: ['b13', 'b15'],
    evolution: ['b19', 'b20', 'b21', 'b22'],
    ecology: ['b23', 'b24', 'b26', 'b29', 'b31', 'b34']
  };

  function norm(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9à-ỹ]+/g, ' ').trim();
  }

  function buildTopicItems(topicId) {
    const QZ = window.APP_POCKET_BOOK_QUIZZES;
    if (!QZ || !QZ.getQuiz) return [];
    const out = [];
    Object.keys(LESSON_META).forEach(lid => {
      const m = LESSON_META[lid];
      if (m.topic !== topicId) return;
      const qz = QZ.getQuiz(lid);
      if (!qz) return;
      const lessonLabel = `Bài ${m.num}`;

      (qz.mcq || []).forEach((it, idx) => {
        out.push({
          id: `pb_${lid}_m${idx}`,
          type: 'mcq',
          scope: m.scope,
          lv: it.lv || 'TH',
          lesson: lessonLabel,
          source: 'pocketbook',
          question: it.q,
          options: (it.opts || []).slice(),
          answer: it.ans,
          explain: it.exp || ''
        });
      });

      const tfs = qz.tf ? (Array.isArray(qz.tf) ? qz.tf : [qz.tf]) : [];
      tfs.forEach((tfObj, tfi) => {
        const stmts = (tfObj.items || []).map(st => ({
          text: `${st.label}) ${st.text}`,
          answer: !!st.ans,
          explain: tfObj.exp || ''
        }));
        if (stmts.length === 4) {
          out.push({
            id: `pb_${lid}_tf${tfi}`,
            type: 'tf',
            scope: m.scope,
            lv: 'VD',
            lesson: lessonLabel,
            source: 'pocketbook',
            question: tfObj.stem,
            statements: stmts
          });
        }
      });

      (qz.short || []).forEach((it, idx) => {
        const numVal = Number(String(it.ans).replace(',', '.'));
        if (!Number.isFinite(numVal)) return;
        out.push({
          id: `pb_${lid}_s${idx}`,
          type: 'short',
          scope: m.scope,
          lv: it.lv || 'VD',
          lesson: lessonLabel,
          source: 'pocketbook',
          question: it.q,
          answer: numVal,
          tolerance: 0.05,
          explanation: it.exp || ''
        });
      });
    });
    return out;
  }

  function injectInto(globalName, topicId) {
    const DATA = window[globalName];
    if (!DATA || !Array.isArray(DATA.QUIZZES)) return 0;
    const seen = new Set(DATA.QUIZZES.map(q => `${q.type}:${norm(q.question)}`));
    const items = buildTopicItems(topicId);
    let added = 0;
    items.forEach(it => {
      const key = `${it.type}:${norm(it.question)}`;
      if (seen.has(key)) return;
      seen.add(key);
      DATA.QUIZZES.push(it);
      added++;
    });
    return added;
  }

  function detectTopicFromHeading(heading) {
    const h = norm(heading);
    if (h.includes('di truyền phân tử') || h.includes('chương 1')) return 'molecular';
    if (h.includes('phả hệ') || h.includes('di truyền người')) return 'pedigree';
    if (h.includes('nst') || h.includes('quy luật') || h.includes('chương 2')) return 'inheritance';
    if (h.includes('quần thể') || h.includes('hardy') || h.includes('chương 3')) return 'population';
    if (h.includes('tiến hóa') || h.includes('tiến hoá') || h.includes('chương 4')) return 'evolution';
    if (h.includes('sinh thái') || h.includes('chương 5')) return 'ecology';
    return null;
  }

  function canShowLinks() {
    return !!(window.APP_POCKET_BOOK && typeof window.APP_POCKET_BOOK.canAccess === 'function' && window.APP_POCKET_BOOK.canAccess());
  }

  function renderLinksHtml(heading) {
    if (!canShowLinks()) return '';
    const tid = detectTopicFromHeading(heading);
    const list = tid ? TOPIC_LINKS[tid] : null;
    if (!list || !list.length) return '';
    const chips = list.map(lid => {
      const m = LESSON_META[lid];
      if (!m) return '';
      const simBtn = m.sim
        ? `<button type="button" class="pb-bridge-chip is-sim" data-pb-open-lesson="${lid}" data-pb-open-mode="sim" title="Mở mô phỏng Bài ${m.num}">🧪 B${m.num}</button>`
        : '';
      return `<button type="button" class="pb-bridge-chip" data-pb-open-lesson="${lid}" data-pb-open-mode="read" title="Đọc Sách đúc túi Bài ${m.num}">📖 Bài ${m.num}</button>${simBtn}`;
    }).join('');
    return `<div class="pb-bridge-row"><span class="pb-bridge-lbl">Liên kết Sách đúc túi:</span>${chips}</div>`;
  }

  // Ủy quyền click mở thẳng bài/mô phỏng trong Sách đúc túi
  document.addEventListener('click', (e) => {
    const btn = e.target && e.target.closest ? e.target.closest('[data-pb-open-lesson]') : null;
    if (!btn) return;
    if (!window.APP_POCKET_BOOK || typeof window.APP_POCKET_BOOK.openLesson !== 'function') return;
    e.preventDefault();
    window.APP_POCKET_BOOK.openLesson(btn.dataset.pbOpenLesson, btn.dataset.pbOpenMode || 'read');
  });

  // Tiêm tự động câu hỏi chuẩn vàng (chỉ chạy 1 lần lúc khởi động trang)
  const injectedCounts = {
    molecular: injectInto('MOLECULAR_DATA', 'molecular'),
    inheritance: injectInto('INHERITANCE_DATA', 'inheritance'),
    population: injectInto('POPULATION_DATA', 'population'),
    evolution: injectInto('EVOLUTION_DATA', 'evolution'),
    ecology: injectInto('ECOLOGY_DATA', 'ecology')
  };

  window.APP_PB_BRIDGE = {
    LESSON_META,
    injectedCounts,
    getBridgedQuestions: buildTopicItems,
    renderLinksHtml
  };
})();
