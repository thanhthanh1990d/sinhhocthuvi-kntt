/**
 * Hệ thống Quản lý Kho Câu hỏi Giáo viên Theo Chuyên đề & Chống Trùng Lặp (APP_TEACHER_BANK).
 * Tính năng:
 *  - Kiểm tra trùng lặp thông minh (Trùng 100% & Gần giống >= 85% bằng Jaccard token + chuẩn hóa tiếng Việt)
 *    trong phạm vi: (a) nội bộ file đang tải, (b) bộ đề của chính GV, (c) ngân hàng chuẩn & Kho nguồn chung.
 *  - Cho phép Giáo viên nạp file Word (.docx bắt chữ đỏ/gạch chân), PDF, hoặc dán trực tiếp vào từng Chuyên đề (1–7).
 *  - Đồng bộ bộ câu hỏi riêng theo topicId trên máy & Firebase Cloud (hub_review_sets), tạo Link/QR chia sẻ.
 *  - Kết xuất bộ câu hỏi / đề thi thử / đề thử thách sang định dạng Word (.docx) & PDF (In A4).
 */
window.APP_TEACHER_BANK = (function () {
  const LOCAL_TOPIC_SETS_KEY = 'sh12_topic_custom_sets_v1';
  const $ = id => document.getElementById(id);

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ================= DUPLICATE DETECTION ENGINE ================= */
  function stripVietnameseTones(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D');
  }

  function normalizeQuestionStem(text) {
    return stripVietnameseTones(String(text || ''))
      .toLowerCase()
      .replace(/\[\[marked:[^\]]*\]\]/gi, ' ')
      .replace(/^(?:câu|bài)\s*\d{1,3}\s*[\.\:\-\)]\s*/i, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function getQuestionTokens(normStr) {
    const words = normStr.split(' ').filter(w => w.length >= 2);
    const set = new Set(words);
    for (let i = 0; i < words.length - 1; i++) {
      set.add(`${words[i]}_${words[i + 1]}`);
    }
    return set;
  }

  function jaccardSim(setA, setB) {
    if (!setA.size || !setB.size) return 0;
    let inter = 0;
    setA.forEach(t => { if (setB.has(t)) inter += 1; });
    const union = setA.size + setB.size - inter;
    return union > 0 ? inter / union : 0;
  }

  function buildReferenceEntries({ topicId, builtinQuestions = [], extraSets = [], skipSetIds = [] }) {
    const refs = [];
    const skip = new Set(skipSetIds);
    const addEntry = (q, sourceLabel) => {
      if (!q || !q.question) return;
      const norm = normalizeQuestionStem(q.question);
      if (norm.length < 10) return;
      refs.push({
        norm,
        tokens: getQuestionTokens(norm),
        sourceLabel,
        preview: String(q.question).slice(0, 80)
      });
    };

    (builtinQuestions || []).forEach((q, idx) => {
      addEntry(q, `Ngân hàng chuẩn (Câu #${idx + 1})`);
    });

    (extraSets || []).forEach(s => {
      if (!s || skip.has(s.id) || !Array.isArray(s.questions)) return;
      if (topicId && s.topicId && s.topicId !== topicId) return;
      const prefix = s.isCuratedPool ? 'Kho Nguồn Chung' : 'Bộ đề của bạn';
      s.questions.forEach((q, idx) => {
        addEntry(q, `${prefix} "${s.title}" (Câu #${idx + 1})`);
      });
    });

    return refs;
  }

  /**
   * Kiểm tra trùng lặp danh sách câu hỏi mới.
   * Giữ nguyên quyền riêng tư: chỉ so với nội bộ file + ngân hàng chuẩn + kho chung + bộ đề của chính GV.
   */
  function analyzeDuplicates(questions, opts = {}) {
    const refs = buildReferenceEntries(opts);
    const seenInternal = []; // [{ norm, tokens, idx }]
    let exactCount = 0;
    let nearCount = 0;

    const analyzed = (questions || []).map((q, idx) => {
      const norm = normalizeQuestionStem(q.question);
      const tokens = getQuestionTokens(norm);
      let dupInfo = { status: 'unique', similarity: 0, matchSource: '' };

      if (norm.length >= 10) {
        // 1. Kiểm tra trùng trong chính file đang nạp
        for (const prev of seenInternal) {
          if (prev.norm === norm) {
            dupInfo = {
              status: 'exact',
              similarity: 1,
              matchSource: `Trùng ngay trong tài liệu này (Câu #${prev.idx + 1})`
            };
            break;
          }
          const sim = jaccardSim(tokens, prev.tokens);
          if (sim >= 0.85 && sim > dupInfo.similarity) {
            dupInfo = {
              status: 'near',
              similarity: Math.round(sim * 100) / 100,
              matchSource: `Gần giống (${Math.round(sim * 100)}%) với Câu #${prev.idx + 1} trong tài liệu`
            };
          }
        }

        // 2. Nếu chưa trùng tuyệt đối nội bộ, kiểm tra với kho tham chiếu
        if (dupInfo.status !== 'exact') {
          for (const ref of refs) {
            if (ref.norm === norm) {
              dupInfo = {
                status: 'exact',
                similarity: 1,
                matchSource: `Trùng 100% với ${ref.sourceLabel}`
              };
              break;
            }
            const sim = jaccardSim(tokens, ref.tokens);
            if (sim >= 0.85 && sim > dupInfo.similarity) {
              dupInfo = {
                status: 'near',
                similarity: Math.round(sim * 100) / 100,
                matchSource: `Gần giống (${Math.round(sim * 100)}%) với ${ref.sourceLabel}`
              };
            }
          }
        }
      }

      seenInternal.push({ norm, tokens, idx });
      if (dupInfo.status === 'exact') exactCount += 1;
      else if (dupInfo.status === 'near') nearCount += 1;

      return { ...q, dupInfo };
    });

    return {
      questions: analyzed,
      exactCount,
      nearCount,
      totalDupCount: exactCount + nearCount
    };
  }

  function removeDuplicates(questions, includeNear = true) {
    return (questions || []).filter(q => {
      const st = q.dupInfo && q.dupInfo.status;
      if (st === 'exact') return false;
      if (includeNear && st === 'near') return false;
      return true;
    });
  }

  function stripTransientFields(questions) {
    return (questions || []).map(q => {
      const item = { ...q };
      delete item.dupInfo;
      if (item.type === 'mcq') {
        item.answer = typeof item.answer === 'number' && Number.isFinite(item.answer) ? item.answer : 0;
      } else if (item.type === 'short') {
        item.answer = Number.isFinite(Number(item.answer)) ? Number(item.answer) : 0;
      } else {
        delete item.answer;
      }
      Object.keys(item).forEach(k => {
        if (item[k] === undefined) delete item[k];
      });
      return item;
    });
  }

  /* ================= PER-TOPIC CUSTOM SETS STORAGE ================= */
  let localTopicSets = loadLocalTopicSets();
  let cloudTopicCache = [];
  let vipCatalogCache = [];
  let activeSharedByTopic = {}; // topicId -> setObj loaded from ?set=...

  function loadLocalTopicSets() {
    try {
      const raw = localStorage.getItem(LOCAL_TOPIC_SETS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveLocalTopicSets() {
    try {
      localStorage.setItem(LOCAL_TOPIC_SETS_KEY, JSON.stringify(localTopicSets));
    } catch (e) {}
  }

  function getTopicSets(topicId) {
    const map = new Map();
    if (activeSharedByTopic[topicId]) map.set(activeSharedByTopic[topicId].id, activeSharedByTopic[topicId]);
    localTopicSets.filter(s => s.topicId === topicId).forEach(s => map.set(s.id, s));
    cloudTopicCache.filter(s => s.topicId === topicId).forEach(s => map.set(s.id, s));
    return Array.from(map.values()).sort((a, b) => (b.updatedMs || 0) - (a.updatedMs || 0));
  }

  function getTopicVipCatalog(topicId) {
    const unlockedIds = new Set(getTopicSets(topicId).map(s => s.id));
    return vipCatalogCache.filter(c => (!topicId || (c.topicId || 'review-hk1') === topicId) && !unlockedIds.has(c.id));
  }

  async function refreshCloudForTopic(topicId) {
    const CLOUD = window.APP_CLOUD;
    if (!CLOUD || !CLOUD.isReady()) return getTopicSets(topicId);
    const [poolRes, myRes] = await Promise.all([
      CLOUD.fetchSharedPoolSets(),
      CLOUD.fetchMyReviewSets()
    ]);
    const merged = [
      ...(poolRes.ok ? poolRes.items || [] : []),
      ...(myRes.ok ? myRes.items || [] : [])
    ];
    if (Array.isArray(poolRes.vipCatalog)) {
      vipCatalogCache = poolRes.vipCatalog;
    }
    const map = new Map(cloudTopicCache.map(s => [s.id, s]));
    merged.forEach(s => map.set(s.id, s));
    cloudTopicCache = Array.from(map.values());
    return getTopicSets(topicId);
  }

  async function resolvePendingSetForTopic(topicId, ctx) {
    const pendingSetId = ctx && ctx.getPendingSetId ? ctx.getPendingSetId() : '';
    const CLOUD = window.APP_CLOUD;
    if (!pendingSetId || !CLOUD) return null;
    if (!CLOUD.isReady() && ctx.getAdminConfig) {
      await CLOUD.init(ctx.getAdminConfig().firebaseConfigJson);
    }
    const res = await CLOUD.fetchReviewSetById(pendingSetId);
    if (res.ok && res.set && (!res.set.topicId || res.set.topicId === topicId)) {
      activeSharedByTopic[topicId] = res.set;
      if (ctx.clearPendingSetId) ctx.clearPendingSetId();
      return res.set;
    }
    return null;
  }

  function normalizeQuizQuestion(q, prefix = 'custom') {
    const exp = q.explain || q.explanation || '';
    return {
      ...q,
      id: q.id || `${prefix}_${Math.random().toString(36).slice(2, 7)}`,
      explain: exp,
      explanation: exp,
      isCustomTeacher: prefix !== 'builtin'
    };
  }

  function getMergedTopicQuestions(topicId, builtinQuizzes = [], sourceFilter = 'all') {
    const builtin = (builtinQuizzes || []).map(q => normalizeQuizQuestion(q, 'builtin'));
    const sets = getTopicSets(topicId);

    if (sourceFilter === 'builtin') return builtin;

    if (sourceFilter === 'teacher') {
      const list = [];
      sets.forEach(s => {
        (s.questions || []).forEach((q, idx) => list.push(normalizeQuizQuestion(q, `${s.id}_${idx}`)));
      });
      return list;
    }

    if (sourceFilter && sourceFilter !== 'all') {
      const picked = sets.find(s => s.id === sourceFilter);
      if (picked) {
        return (picked.questions || []).map((q, idx) => normalizeQuizQuestion(q, `${picked.id}_${idx}`));
      }
    }

    // 'all': gộp Ngân hàng chuẩn + Câu hỏi Giáo viên tự nạp
    const extra = [];
    sets.forEach(s => {
      (s.questions || []).forEach((q, idx) => extra.push(normalizeQuizQuestion(q, `${s.id}_${idx}`)));
    });
    return [...builtin, ...extra];
  }

  /* ================= RENDER QUESTIONS FOR WORKSHEET / WORD / PDF ================= */
  function formatStatementTextHtml(rawText) {
    const clean = escapeHtml(String(rawText || '').trim());
    const m = clean.match(/^([a-dA-D]\))\s*(.+)$/);
    if (m) return `<strong>${m[1]}</strong> ${m[2]}`;
    return clean;
  }

  function formatPointVn(num) {
    const r = Math.round((Number(num) || 0) * 100) / 100;
    return String(r).replace('.', ',');
  }

  function normalizeCognitiveTier(q) {
    const raw = String((q && (q.level || q.cogLevel)) || '').trim().toUpperCase();
    if (raw === 'NB' || raw === 'BIET') return 'nb';
    if (raw === 'TH' || raw === 'HIEU') return 'th';
    if (raw === 'VD' || raw === 'VDC') return 'vd';
    if (window.APP_CURATOR && typeof window.APP_CURATOR.classifyQuestionCognitive === 'function') {
      const lv = window.APP_CURATOR.classifyQuestionCognitive(q).level;
      if (lv === 'hieu') return 'th';
      if (lv === 'vd' || lv === 'vdc') return 'vd';
    }
    return 'nb';
  }

  function shuffleQuestionsForVariant(questions, seedVal = 101, { shuffleMcqOptions = true } = {}) {
    let s = (Number(seedVal) || 101) >>> 0;
    const rng = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
    const shuffleArr = arr => {
      const a = [...arr];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    };
    const all = Array.isArray(questions) ? questions : [];
    const cloneQ = q => {
      const copy = { ...q };
      if (shuffleMcqOptions && copy.type === 'mcq' && Array.isArray(copy.options) && copy.options.length === 4 && typeof copy.answer === 'number') {
        const order = shuffleArr([0, 1, 2, 3]);
        copy.options = order.map(idx => copy.options[idx]);
        copy.answer = order.indexOf(copy.answer);
      }
      return copy;
    };
    const mcqs = shuffleArr(all.filter(q => q && (q.type === 'mcq' || q.inputType === 'choices'))).map(cloneQ);
    const tfs = shuffleArr(all.filter(q => q && q.type === 'tf')).map(q => ({ ...q }));
    const shorts = shuffleArr(all.filter(q => q && q.type !== 'mcq' && q.inputType !== 'choices' && q.type !== 'tf' && q.type !== 'essay')).map(q => ({ ...q }));
    const essays = shuffleArr(all.filter(q => q && q.type === 'essay')).map(q => ({ ...q }));
    return [...mcqs, ...tfs, ...shorts, ...essays];
  }

  function buildExamMatrixHtml(questions, { grade = 12, chapters = null, scoreConfig = null, title = '' } = {}) {
    const all = Array.isArray(questions) ? questions : [];
    const cfg = scoreConfig && typeof scoreConfig === 'object' ? scoreConfig : {};
    const mcqPts = Number(cfg.mcqPts) > 0 ? Number(cfg.mcqPts) : 0.25;
    const tfPts = Number(cfg.tfPts) > 0 ? Number(cfg.tfPts) : 1.0;
    const shortPts = Number(cfg.shortPts) > 0 ? Number(cfg.shortPts) : 0.25;

    const chList = Array.isArray(chapters) && chapters.length
      ? chapters.map((c, idx) => ({ id: Number(c.id) || (idx + 1), label: c.short || c.title || `Chương ${idx + 1}` }))
      : [...new Set(all.map(q => Number(q.chapter) || 1))].sort((a, b) => a - b).map(id => ({ id, label: `Chương ${id}` }));

    const counts = {};
    chList.forEach(c => {
      counts[c.id] = { mcq: { nb: 0, th: 0, vd: 0 }, tf: { nb: 0, th: 0, vd: 0 }, short: { nb: 0, th: 0, vd: 0 }, pts: 0, total: 0 };
    });

    const totals = { mcq: { nb: 0, th: 0, vd: 0 }, tf: { nb: 0, th: 0, vd: 0 }, short: { nb: 0, th: 0, vd: 0 }, pts: 0, total: 0 };
    let essayCount = 0;
    all.forEach(q => {
      if (q && q.type === 'essay') { essayCount += 1; return; }
      const chId = counts[Number(q.chapter)] ? Number(q.chapter) : chList[0].id;
      const tier = normalizeCognitiveTier(q);
      const tKey = (q.type === 'tf') ? 'tf' : ((q.type === 'mcq' || q.inputType === 'choices') ? 'mcq' : 'short');
      const qPts = tKey === 'mcq' ? mcqPts : (tKey === 'tf' ? tfPts : shortPts);
      counts[chId][tKey][tier] += 1;
      counts[chId].total += 1;
      counts[chId].pts += qPts;
      totals[tKey][tier] += 1;
      totals.total += 1;
      totals.pts += qPts;
    });

    const nbAll = totals.mcq.nb + totals.tf.nb + totals.short.nb;
    const thAll = totals.mcq.th + totals.tf.th + totals.short.th;
    const vdAll = totals.mcq.vd + totals.tf.vd + totals.short.vd;
    const pct = n => (totals.total > 0 ? Math.round((n / totals.total) * 100) : 0);

    return `
      <div class="ws-section" style="margin-bottom:12px">
        <div class="ws-part-title" style="text-align:center;margin-bottom:6px">BẢNG MA TRẬN ĐỀ KIỂM TRA SINH HỌC ${Number(grade) || 12} (CHUẨN BỘ GD&amp;ĐT)${title ? ` — ${escapeHtml(title)}` : ''}</div>
        <table class="ws-geno-table">
          <thead>
            <tr>
              <th rowspan="2" style="text-align:left">Chủ đề / Chương</th>
              <th colspan="3" style="text-align:center">Phần I (MCQ)</th>
              <th colspan="3" style="text-align:center">Phần II (Đ/S)</th>
              <th colspan="3" style="text-align:center">Phần III (Số)</th>
              <th rowspan="2" style="text-align:center">Tổng câu</th>
              <th rowspan="2" style="text-align:center">Điểm (%)</th>
            </tr>
            <tr>
              <th style="text-align:center">NB</th><th style="text-align:center">TH</th><th style="text-align:center">VD</th>
              <th style="text-align:center">NB</th><th style="text-align:center">TH</th><th style="text-align:center">VD</th>
              <th style="text-align:center">NB</th><th style="text-align:center">TH</th><th style="text-align:center">VD</th>
            </tr>
          </thead>
          <tbody>
            ${chList.map(c => {
              const r = counts[c.id];
              const rowPct = totals.pts > 0 ? Math.round((r.pts / totals.pts) * 100) : 0;
              return `
                <tr>
                  <td>${escapeHtml(c.label)}</td>
                  <td style="text-align:center">${r.mcq.nb || '–'}</td><td style="text-align:center">${r.mcq.th || '–'}</td><td style="text-align:center">${r.mcq.vd || '–'}</td>
                  <td style="text-align:center">${r.tf.nb || '–'}</td><td style="text-align:center">${r.tf.th || '–'}</td><td style="text-align:center">${r.tf.vd || '–'}</td>
                  <td style="text-align:center">${r.short.nb || '–'}</td><td style="text-align:center">${r.short.th || '–'}</td><td style="text-align:center">${r.short.vd || '–'}</td>
                  <td style="text-align:center"><strong>${r.total}</strong></td>
                  <td style="text-align:center">${formatPointVn(r.pts)}đ (${rowPct}%)</td>
                </tr>
              `;
            }).join('')}
            <tr>
              <td><strong>Tổng cộng</strong></td>
              <td style="text-align:center"><strong>${totals.mcq.nb}</strong></td><td style="text-align:center"><strong>${totals.mcq.th}</strong></td><td style="text-align:center"><strong>${totals.mcq.vd}</strong></td>
              <td style="text-align:center"><strong>${totals.tf.nb}</strong></td><td style="text-align:center"><strong>${totals.tf.th}</strong></td><td style="text-align:center"><strong>${totals.tf.vd}</strong></td>
              <td style="text-align:center"><strong>${totals.short.nb}</strong></td><td style="text-align:center"><strong>${totals.short.th}</strong></td><td style="text-align:center"><strong>${totals.short.vd}</strong></td>
              <td style="text-align:center"><strong>${totals.total}</strong></td>
              <td style="text-align:center"><strong>${formatPointVn(totals.pts)}đ</strong></td>
            </tr>
          </tbody>
        </table>
        <div class="ws-part-note" style="margin-top:4px">Tỉ lệ mức độ nhận thức thực tế: <strong>Nhận biết: ${nbAll} câu (${pct(nbAll)}%)</strong> • <strong>Thông hiểu: ${thAll} câu (${pct(thAll)}%)</strong> • <strong>Vận dụng: ${vdAll} câu (${pct(vdAll)}%)</strong>.${essayCount ? ` <strong>Phần IV (Tự luận): ${essayCount} câu</strong>.` : ''}</div>
      </div>
    `;
  }

  const SPEC_OUTCOMES = {
    10: {
      1: {
        unit: 'Thành phần hóa học của tế bào',
        nb: 'Nêu được các nguyên tố hóa học chủ yếu, vai trò của nước và cấu tạo đại phân tử sinh học (carbohydrate, lipid, protein, nucleic acid).',
        th: 'Giải thích được liên kết cộng hóa trị của Carbon, liên kết hydrogen của nước và mối liên hệ giữa cấu trúc với chức năng đại phân tử.',
        vd: 'Vận dụng kiến thức về thành phần hóa học để giải thích các hiện tượng dinh dưỡng, bảo quản thực phẩm và chăm sóc sức khỏe.'
      },
      2: {
        unit: 'Cấu trúc tế bào & Trao đổi chất qua màng',
        nb: 'Mô tả được cấu tạo, chức năng các thành phần của tế bào nhân sơ và tế bào nhân thực (màng sinh chất, ti thể, lục lạp, ribosome...).',
        th: 'Phân biệt được vận chuyển thụ động, chủ động, xuất/nhập bào và vai trò của protein kênh, bơm ion qua màng.',
        vd: 'Giải thích được hiện tượng co nguyên sinh, thẩm thấu trong đời sống (muối dưa, bón phân, truyền dịch y tế).'
      },
      3: {
        unit: 'Chuyển hóa năng lượng, Enzyme, Hô hấp & Quang hợp',
        nb: 'Trình bày được cấu trúc ATP, bản chất enzyme và phương trình khái quát của hô hấp tế bào, quang hợp.',
        th: 'Phân tích được các yếu tố ảnh hưởng đến hoạt động enzyme, chu trình hô hấp và pha sáng/tối của quang hợp.',
        vd: 'Tính toán năng lượng ATP hoặc giải thích các biện pháp nâng cao năng suất cây trồng, bảo quản nông sản dựa trên chuyển hóa vật chất.'
      }
    },
    11: {
      1: {
        unit: 'Trao đổi chất và chuyển hóa năng lượng ở sinh vật',
        nb: 'Nêu được cơ quan, con đường hấp thụ nước – khoáng ở rễ, thoát hơi nước, quang hợp/hô hấp ở thực vật và tiêu hóa, tuần hoàn, hô hấp ở động vật.',
        th: 'Giải thích được vai trò đai Caspary, cơ chế đóng mở khí khổng, cân bằng nội môi, miễn dịch và sự phối hợp các hệ cơ quan.',
        vd: 'Vận dụng kiến thức dinh dưỡng, tuần hoàn, hô hấp, cân bằng pH/huyết áp để giải thích số liệu thí nghiệm và phòng tránh bệnh lí.'
      },
      2: {
        unit: 'Cảm ứng ở sinh vật',
        nb: 'Phân biệt được hướng động, ứng động ở thực vật và các hình thức cảm ứng, tập tính ở động vật.',
        th: 'Mô tả được cung phản xạ, cơ chế truyền tin qua synapse hóa học và phân biệt phản xạ có/không điều kiện.',
        vd: 'Vận dụng cơ chế cảm ứng, hormone thực vật hoặc tập tính động vật vào thực tiễn trồng trọt, chăn nuôi và bảo vệ hệ thần kinh.'
      }
    },
    12: {
      1: {
        unit: 'Di truyền phân tử (DNA, Gene, Tái bản, Phiên mã, Dịch mã, Đột biến gene)',
        nb: 'Trình bày được cấu trúc DNA/RNA, mã di truyền, cơ chế tái bản DNA, phiên mã, dịch mã, điều hòa operon lac và các dạng đột biến gene.',
        th: 'Phân tích được nguyên tắc bổ sung, bán bảo toàn, chiều tổng hợp 5\'→3\' và hậu quả của đột biến điểm lên chuỗi polypeptide.',
        vd: 'Tính số nucleotide, liên kết hydrogen, amino acid, ứng dụng công nghệ gene/DNA tái tổ hợp và giải thích cơ chế bệnh di truyền phân tử.'
      },
      2: {
        unit: 'Nhiễm sắc thể & Các quy luật di truyền (Mendel, Liên kết, Hoán vị, Giới tính, Đột biến NST)',
        nb: 'Nêu được cấu trúc siêu hiển vi của NST, quy luật phân li, phân li độc lập, tương tác gene, liên kết hoàn toàn, di truyền ngoài nhân và đột biến NST.',
        th: 'Phân biệt được kiểu gene dị hợp đều/chéo, nhận biết thể lệch bội/đa bội qua bộ NST và giải thích cơ chế hoán vị gene, thường biến.',
        vd: 'Giải bài toán lai phân tích, tính tần số hoán vị gene, tỉ lệ kiểu hình/kiểu gene và dự đoán kết quả bất thường số lượng NST.'
      },
      3: {
        unit: 'Di truyền học quần thể & Di truyền học người (Phả hệ)',
        nb: 'Phát biểu được khái niệm vốn gene, tần số allele/kiểu gene, định luật Hardy–Weinberg và mục đích nghiên cứu phả hệ.',
        th: 'Phân biệt được quần thể tự thụ phấn với quần thể ngẫu phối và suy luận quy luật di truyền (trội/lặn, NST thường/X) từ sơ đồ phả hệ.',
        vd: 'Tính tần số allele, xác suất sinh con mang bệnh ở người qua phả hệ và đề xuất biện pháp tư vấn di truyền.'
      }
    }
  };

  function buildExamSpecTableHtml(questions, { grade = 12, chapters = null, scoreConfig = null, title = '' } = {}) {
    const all = Array.isArray(questions) ? questions : [];
    const g = [10, 11, 12].includes(Number(grade)) ? Number(grade) : 12;
    const chList = Array.isArray(chapters) && chapters.length
      ? chapters.map((c, idx) => ({ id: Number(c.id) || (idx + 1), label: c.name || c.short || `Chương ${idx + 1}` }))
      : [...new Set(all.map(q => Number(q.chapter) || 1))].sort((a, b) => a - b).map(id => ({ id, label: `Chương ${id}` }));

    const buckets = {};
    chList.forEach(c => {
      buckets[c.id] = {
        mcq: { nb: [], th: [], vd: [] },
        tf: { nb: [], th: [], vd: [] },
        short: { nb: [], th: [], vd: [] },
        outlineCnt: 0,
        bankCnt: 0
      };
    });

    const seqCounters = { mcq: 0, tf: 0, short: 0 };
    const prefixMap = { mcq: 'I', tf: 'II', short: 'III' };
    let essaySpecCount = 0;
    all.forEach(q => {
      if (q && q.type === 'essay') { essaySpecCount += 1; return; }
      const chId = buckets[Number(q.chapter)] ? Number(q.chapter) : chList[0].id;
      const tier = normalizeCognitiveTier(q);
      const tKey = (q.type === 'tf') ? 'tf' : ((q.type === 'mcq' || q.inputType === 'choices') ? 'mcq' : 'short');
      seqCounters[tKey] += 1;
      const refLabel = `${prefixMap[tKey]}.C${seqCounters[tKey]}`;
      buckets[chId][tKey][tier].push(refLabel);
      if (q._srcTag === 'outline') buckets[chId].outlineCnt += 1;
      else buckets[chId].bankCnt += 1;
    });

    const fmtCell = arr => (arr && arr.length ? `<strong>${arr.length}</strong><br><span style="font-size:11px;color:#334155">(${arr.join(', ')})</span>` : '–');
    const gradeOutcomes = SPEC_OUTCOMES[g] || SPEC_OUTCOMES[12];

    const sumCell = (tKey, tier) => chList.reduce((s, c) => s + buckets[c.id][tKey][tier].length, 0);
    const hasSrcTags = all.some(q => q._srcTag === 'outline' || q._srcTag === 'bank');
    const totalOutline = chList.reduce((s, c) => s + buckets[c.id].outlineCnt, 0);
    const totalBank = chList.reduce((s, c) => s + buckets[c.id].bankCnt, 0);

    return `
      <div class="ws-section" style="margin-top:12px;margin-bottom:12px">
        <div class="ws-part-title" style="text-align:center;margin-bottom:6px">BẢNG ĐẶC TẢ ĐỀ KIỂM TRA SINH HỌC ${g} (CHUẨN CV 7991)${title ? ` — ${escapeHtml(title)}` : ''}</div>
        <table class="ws-geno-table">
          <thead>
            <tr>
              <th rowspan="2" style="text-align:center;width:36px">TT</th>
              <th rowspan="2" style="text-align:left">Chương / Đơn vị kiến thức</th>
              <th rowspan="2" style="text-align:left">Yêu cầu cần đạt (GDPT 2018 — KNTT)</th>
              <th colspan="3" style="text-align:center">Phần I (MCQ)</th>
              <th colspan="3" style="text-align:center">Phần II (Đ/S)</th>
              <th colspan="3" style="text-align:center">Phần III (Số)</th>
            </tr>
            <tr>
              <th style="text-align:center">NB</th><th style="text-align:center">TH</th><th style="text-align:center">VD</th>
              <th style="text-align:center">NB</th><th style="text-align:center">TH</th><th style="text-align:center">VD</th>
              <th style="text-align:center">NB</th><th style="text-align:center">TH</th><th style="text-align:center">VD</th>
            </tr>
          </thead>
          <tbody>
            ${chList.map((c, idx) => {
              const b = buckets[c.id];
              const oc = gradeOutcomes[c.id] || {
                unit: c.label,
                nb: 'Nhận biết các khái niệm, đặc điểm và quy luật cơ bản của chuyên đề.',
                th: 'Phân tích, so sánh và giải thích cơ chế, hiện tượng sinh học liên quan.',
                vd: 'Vận dụng kiến thức để giải quyết bài toán định lượng và tình huống thực tiễn.'
              };
              const nbCnt = b.mcq.nb.length + b.tf.nb.length + b.short.nb.length;
              const thCnt = b.mcq.th.length + b.tf.th.length + b.short.th.length;
              const vdCnt = b.mcq.vd.length + b.tf.vd.length + b.short.vd.length;
              return `
                <tr>
                  <td style="text-align:center">${idx + 1}</td>
                  <td><strong>${escapeHtml(c.label)}</strong>${hasSrcTags ? `<div style="font-size:11px;color:#475569;margin-top:3px">ĐC: ${b.outlineCnt} • Ngoài ĐC: ${b.bankCnt}</div>` : ''}</td>
                  <td style="font-size:12px;line-height:1.38">
                    ${nbCnt ? `<div><strong>• Nhận biết:</strong> ${escapeHtml(oc.nb)}</div>` : ''}
                    ${thCnt ? `<div><strong>• Thông hiểu:</strong> ${escapeHtml(oc.th)}</div>` : ''}
                    ${vdCnt ? `<div><strong>• Vận dụng:</strong> ${escapeHtml(oc.vd)}</div>` : ''}
                    ${(!nbCnt && !thCnt && !vdCnt) ? `<em>Không phân bổ câu trong đề này.</em>` : ''}
                  </td>
                  <td style="text-align:center">${fmtCell(b.mcq.nb)}</td><td style="text-align:center">${fmtCell(b.mcq.th)}</td><td style="text-align:center">${fmtCell(b.mcq.vd)}</td>
                  <td style="text-align:center">${fmtCell(b.tf.nb)}</td><td style="text-align:center">${fmtCell(b.tf.th)}</td><td style="text-align:center">${fmtCell(b.tf.vd)}</td>
                  <td style="text-align:center">${fmtCell(b.short.nb)}</td><td style="text-align:center">${fmtCell(b.short.th)}</td><td style="text-align:center">${fmtCell(b.short.vd)}</td>
                </tr>
              `;
            }).join('')}
            <tr>
              <td colspan="3"><strong>Tổng số câu theo Phần &amp; Mức độ</strong></td>
              <td style="text-align:center"><strong>${sumCell('mcq', 'nb')}</strong></td><td style="text-align:center"><strong>${sumCell('mcq', 'th')}</strong></td><td style="text-align:center"><strong>${sumCell('mcq', 'vd')}</strong></td>
              <td style="text-align:center"><strong>${sumCell('tf', 'nb')}</strong></td><td style="text-align:center"><strong>${sumCell('tf', 'th')}</strong></td><td style="text-align:center"><strong>${sumCell('tf', 'vd')}</strong></td>
              <td style="text-align:center"><strong>${sumCell('short', 'nb')}</strong></td><td style="text-align:center"><strong>${sumCell('short', 'th')}</strong></td><td style="text-align:center"><strong>${sumCell('short', 'vd')}</strong></td>
            </tr>
          </tbody>
        </table>
        <div class="ws-part-note" style="margin-top:4px">Kí hiệu trong ngoặc là vị trí câu trong đề (VD: <strong>I.C1</strong> = Phần I Câu 1; <strong>II.C2</strong> = Phần II Câu 2; <strong>III.C1</strong> = Phần III Câu 1).${hasSrcTags ? ` Tổng nguồn đề: <strong>${totalOutline} câu Trong Đề cương</strong> • <strong>${totalBank} câu Ngoài Đề cương</strong>.` : ''}${essaySpecCount ? ` Phần IV (Tự luận): <strong>${essaySpecCount} câu</strong>.` : ''}</div>
      </div>
    `;
  }

  function buildQuestionsWorksheetHtml(questions, { isTeacherKey = false, showHeaderMeta = false, subtitle = '', scoreConfig = null, essayQuestions = null, includeMatrix = false, includeSpec = false, matrixHtml = '', grade = 12, chapters = null } = {}) {
    const all = Array.isArray(questions) ? questions : [];
    const mcqs = all.filter(q => q && (q.type === 'mcq' || q.inputType === 'choices'));
    const tfs = all.filter(q => q && q.type === 'tf');
    const essaysInAll = all.filter(q => q && q.type === 'essay');
    const shorts = all.filter(q => q && q.type !== 'mcq' && q.inputType !== 'choices' && q.type !== 'tf' && q.type !== 'essay');

    const cfg = scoreConfig && typeof scoreConfig === 'object' ? scoreConfig : null;
    const p1TotalPts = cfg ? mcqs.length * (Number(cfg.mcqPts) || 0.25) : 0;
    const p2TotalPts = cfg ? tfs.length * (Number(cfg.tfPts) || 1) : 0;
    const p3TotalPts = cfg ? shorts.length * (Number(cfg.shortPts) || 0.25) : 0;
    const essayPts = cfg ? (Number(cfg.essayNotePts) || 0) : 0;

    let html = '';
    if (includeMatrix) {
      html += matrixHtml || buildExamMatrixHtml(all, { grade, chapters, scoreConfig: cfg });
    }
    if (includeSpec) {
      html += buildExamSpecTableHtml(all, { grade, chapters, scoreConfig: cfg });
    }
    if (showHeaderMeta && subtitle) {
      html += `<p style="margin:0 0 8px;color:#475569;font-size:13px;font-style:italic">${escapeHtml(subtitle)}</p>`;
    }

    if (mcqs.length) {
      const ptsLabel = cfg ? ` (${formatPointVn(p1TotalPts)} điểm)` : '';
      const perQNote = cfg ? ` (${formatPointVn(cfg.mcqPts || 0.25)} điểm/câu)` : '';
      html += `<div class="ws-part-title">PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn${ptsLabel}</div>`;
      html += `<div class="ws-part-note">Thí sinh trả lời từ câu 1 đến câu ${mcqs.length}. Mỗi câu hỏi thí sinh chỉ chọn một phương án${perQNote}.</div>`;
      mcqs.forEach((q, qi) => {
        const explainText = q.explain || q.explanation || '';
        const opts = Array.isArray(q.options) ? q.options : [];
        const hasLabelObjs = opts.length && typeof opts[0] === 'object';
        const rawTexts = opts.map(o => (hasLabelObjs ? String(o.label || '') : String(o || '')));
        const maxLen = rawTexts.reduce((m, s) => Math.max(m, s.length), 0);
        const gridCls = maxLen <= 20 ? 'ws-opts-4col' : (maxLen <= 46 ? 'ws-opts-2col' : 'ws-opts-1col');

        html += `
          <div class="ws-quiz-block">
            <p style="margin:0 0 3px"><strong>Câu ${qi + 1}:</strong> ${hasLabelObjs ? (q.prompt || escapeHtml(q.question)) : escapeHtml(q.question || q.prompt)}</p>
            ${q.tableHtml || ''}
            <div class="${gridCls}">
              ${opts.map((o, oi) => {
                if (hasLabelObjs) {
                  const lbl = String(o.label || '');
                  const m = lbl.match(/^([A-D]\.)\s*(.*)$/);
                  return m ? `<div><strong>${escapeHtml(m[1])}</strong> ${escapeHtml(m[2])}</div>` : `<div><strong>${String.fromCharCode(65 + oi)}.</strong> ${escapeHtml(lbl)}</div>`;
                }
                return `<div><strong>${String.fromCharCode(65 + oi)}.</strong> ${escapeHtml(o)}</div>`;
              }).join('')}
            </div>
            ${isTeacherKey ? `<div class="ws-ans-box"><strong>Đáp án: ${escapeHtml(q.correctLabel || String.fromCharCode(65 + (q.answer || 0)))}.</strong> ${escapeHtml(explainText)}</div>` : ''}
          </div>
        `;
      });
    }

    if (tfs.length) {
      const ptsLabel = cfg ? ` (${formatPointVn(p2TotalPts)} điểm)` : '';
      html += `<div class="ws-part-title">PHẦN II. Câu trắc nghiệm đúng sai${ptsLabel}</div>`;
      html += `<div class="ws-part-note">Trong mỗi ý a), b), c), d) ở mỗi câu, thí sinh chọn Đúng hoặc Sai.</div>`;
      tfs.forEach((q, qi) => {
        html += `
          <div class="ws-quiz-block">
            <p style="margin:0 0 4px"><strong>Câu ${qi + 1}:</strong> ${escapeHtml(q.question)}</p>
            ${q.tableHtml || ''}
            <table class="ws-geno-table">
              <thead>
                <tr>
                  <th data-w-pct="4000">Nội dung nhận định</th>
                  ${isTeacherKey
                    ? '<th data-w-pct="1000" style="width:120px;text-align:center">Đáp án</th>'
                    : '<th data-w-pct="500" style="width:60px;text-align:center">Đúng</th><th data-w-pct="500" style="width:60px;text-align:center">Sai</th>'}
                </tr>
              </thead>
              <tbody>
                ${(q.statements || []).map(st => `
                  <tr>
                    <td>${formatStatementTextHtml(st.text)}${isTeacherKey && st.explain ? `<div style="font-size:12px;color:#14532d;margin-top:2px"><em>→ ${escapeHtml(st.explain)}</em></div>` : ''}</td>
                    ${isTeacherKey
                      ? `<td style="text-align:center"><strong>${st.answer ? 'Đúng' : 'Sai'}</strong></td>`
                      : '<td style="text-align:center">☐</td><td style="text-align:center">☐</td>'}
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `;
      });
    }

    if (shorts.length) {
      const ptsLabel = cfg ? ` (${formatPointVn(p3TotalPts)} điểm)` : '';
      const perQNote = cfg ? ` (${formatPointVn(cfg.shortPts || 0.25)} điểm/câu)` : '';
      html += `<div class="ws-part-title">PHẦN III. Câu trắc nghiệm trả lời ngắn${ptsLabel}</div>`;
      html += `<div class="ws-part-note">Đáp án là số ngắn gọn điền vào ô trống và tô đáp án vào phiếu trả lời trắc nghiệm${perQNote}.</div>`;
      shorts.forEach((q, qi) => {
        const explainText = q.explain || q.explanation || '';
        const ansVal = q.correctLabel !== undefined ? q.correctLabel : q.answer;
        html += `
          <div class="ws-quiz-block">
            <p style="margin:0 0 3px"><strong>Câu ${qi + 1}:</strong> ${q.prompt ? q.prompt : escapeHtml(q.question)}</p>
            ${q.tableHtml || ''}
            ${isTeacherKey
              ? `<div class="ws-ans-box"><strong>Đáp án: ${escapeHtml(String(ansVal))}.</strong> ${escapeHtml(explainText)}</div>`
              : '<p style="margin:0 0 4px"><strong>Đáp án:</strong> ...................................................</p>'}
          </div>
        `;
      });
    }

    if (essayPts > 0 || (Array.isArray(essayQuestions) && essayQuestions.length) || essaysInAll.length) {
      const eList = Array.isArray(essayQuestions) && essayQuestions.length
        ? essayQuestions
        : (essaysInAll.length ? essaysInAll : [
            { prompt: 'Câu tự luận tổng hợp kiến thức trọng tâm (Giáo viên tự chọn hoặc điền nội dung tại đây khi chỉnh sửa bản Word).', pts: essayPts }
          ]);
      html += `<div class="ws-part-title">PHẦN IV. Tự luận${essayPts > 0 ? ` (${formatPointVn(essayPts)} điểm)` : ''}</div>`;
      html += `<div class="ws-part-note">Thí sinh trình bày câu trả lời tự luận cho ${eList.length} câu hỏi sau.</div>`;
      eList.forEach((eq, ei) => {
        const explainText = eq.explanation || eq.explain || '';
        html += `
          <div class="ws-quiz-block">
            <p style="margin:0 0 4px"><strong>Câu ${ei + 1}${eq.pts ? ` (${formatPointVn(eq.pts)} điểm)` : ''}:</strong> ${escapeHtml(eq.prompt || eq.question || '')}</p>
            ${eq.tableHtml || ''}
            ${isTeacherKey && explainText
              ? `<div class="ws-ans-box"><strong>Hướng dẫn chấm / Gợi ý:</strong> ${escapeHtml(explainText)}</div>`
              : (!isTeacherKey ? '<p style="margin:0 0 4px">................................................................................................................................................</p>' : '')}
          </div>
        `;
      });
    }

    return html;
  }

  /* ================= REUSABLE TOPIC QUIZ & EXPORT CONTROL BAR ================= */
  function formatSetOptionLabel(s) {
    const cnt = (s.questions || []).length;
    if (s.isCuratedPool && s.poolTier === 'vip') return `👑 Kho tài nguyên cấp cao: ${s.title} (${cnt} câu)`;
    if (s.isCuratedPool) return `🌐 Kho Cơ bản: ${s.title} (${cnt} câu)`;
    return `📄 ${s.title} (${cnt} câu)`;
  }

  function renderTopicControlBarHtml({ topicId, activeSource = 'all', builtinCount = 0, isTeacher = false }) {
    if (!isTeacher) return '';
    const sets = getTopicSets(topicId);
    const lockedVip = getTopicVipCatalog(topicId);
    const CLOUD = window.APP_CLOUD;
    const tState = CLOUD && CLOUD.getCachedTeacherState ? CLOUD.getCachedTeacherState() : { isVipActive: false, isAdmin: false };
    const customTotal = sets.reduce((acc, s) => acc + ((s.questions && s.questions.length) || 0), 0);
    const collapsed = typeof document !== 'undefined' && document.body && document.body.classList.contains('focus-practice-mode');
    return `
      <details class="section-box tbank-collapse-box" ${collapsed ? '' : 'open'} style="background:#f8fafc;border-color:#bae6fd">
        <summary style="cursor:pointer;font-weight:800;font-size:0.84rem;color:#0f172a;list-style:none;display:flex;justify-content:space-between;align-items:center">
          <span>⚙️ Nguồn câu hỏi &amp; Tùy chọn (${builtinCount} chuẩn${customTotal > 0 ? ` + ${customTotal} bổ sung` : ''})</span>
          <span style="font-size:0.74rem;color:#0369a1">Bấm mở / thu gọn ▾</span>
        </summary>
        <div class="section-title-row" style="gap:8px;flex-wrap:wrap;margin-top:8px">
          <label style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:0.86rem">
            <strong>📚 Nguồn câu hỏi:</strong>
            <select id="tbank-src-${escapeHtml(topicId)}" class="compact-select">
              <option value="all" ${activeSource === 'all' ? 'selected' : ''}>Tất cả (${builtinCount} chuẩn + ${customTotal} bổ sung)</option>
              <option value="builtin" ${activeSource === 'builtin' ? 'selected' : ''}>Chỉ Ngân hàng chuẩn (${builtinCount} câu)</option>
              ${customTotal > 0 ? `<option value="teacher" ${activeSource === 'teacher' ? 'selected' : ''}>Tất cả nguồn bổ sung Cơ bản/Cấp cao/GV (${customTotal} câu)</option>` : ''}
              ${sets.map(s => `<option value="${escapeHtml(s.id)}" ${activeSource === s.id ? 'selected' : ''}>${escapeHtml(formatSetOptionLabel(s))}</option>`).join('')}
            </select>
          </label>
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
            ${isTeacher ? `<button type="button" id="btn-tbank-upload-${escapeHtml(topicId)}" class="small-btn accent-outline">📥 Nạp câu hỏi (Word/PDF)</button>` : ''}
            ${isTeacher ? `<button type="button" id="btn-tbank-exchange-${escapeHtml(topicId)}" class="small-btn accent-outline">🔄 Đổi câu 1:1</button>` : ''}
            <button type="button" id="btn-tbank-export-${escapeHtml(topicId)}" class="small-btn primary-outline">🖨️ Tải Word / PDF</button>
            ${isTeacher && (sets.length || lockedVip.length) ? `<button type="button" id="btn-tbank-manage-${escapeHtml(topicId)}" class="small-btn">⚙️ Kho đề (${sets.length})${lockedVip.length && !tState.isVipActive && !tState.isAdmin ? ` • 👑 ${lockedVip.length} Cấp cao` : ''}</button>` : ''}
          </div>
        </div>
        ${isTeacher && lockedVip.length && !tState.isVipActive && !tState.isAdmin ? `
          <div style="margin-top:8px;padding:6px 10px;background:#fffbeb;border:1px solid #fcd34d;border-radius:8px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;font-size:0.82rem">
            <span>👑 Có <strong>${lockedVip.length} bộ đề Kho tài nguyên cấp cao</strong> (câu Vận dụng cao & chọn lọc) cho chuyên đề này.</span>
            <button type="button" id="btn-tbank-reqvip-${escapeHtml(topicId)}" class="small-btn accent-outline">${tState.vipRequested ? '⏳ Đã gửi yêu cầu' : '👑 Xin mở Kho tài nguyên cấp cao'}</button>
          </div>
        ` : ''}
      </details>
    `;
  }

  function bindTopicControlBar({ topicId, topicTitle, builtinQuestions, getDisplayedQuestions, onSourceChange, onUpdated }) {
    const sel = $(`tbank-src-${topicId}`);
    if (sel) {
      sel.onchange = () => {
        if (typeof onSourceChange === 'function') onSourceChange(sel.value);
      };
    }

    const upBtn = $(`btn-tbank-upload-${topicId}`);
    if (upBtn) {
      upBtn.onclick = () => {
        openTopicUploadModal({
          topicId,
          topicTitle,
          builtinQuestions,
          onSaved: () => { if (typeof onUpdated === 'function') onUpdated(); }
        });
      };
    }

    const exBtn = $(`btn-tbank-exchange-${topicId}`);
    if (exBtn) {
      exBtn.onclick = () => {
        openQuestionExchangeModal({
          defaultTopicId: topicId,
          defaultGrade: 12,
          onExchanged: () => { if (typeof onUpdated === 'function') onUpdated(); }
        });
      };
    }

    const expBtn = $(`btn-tbank-export-${topicId}`);
    if (expBtn && window.APP_EXPORT && typeof window.APP_EXPORT.openDirectSheet === 'function') {
      expBtn.onclick = () => {
        const qs = typeof getDisplayedQuestions === 'function' ? getDisplayedQuestions() : builtinQuestions;
        window.APP_EXPORT.openDirectSheet({
          title: `PHIẾU BÀI TẬP: ${topicTitle.toUpperCase()}`,
          subtitle: `Chuyên đề ${topicTitle} • Tổng số ${qs.length} câu hỏi`,
          fileBaseName: `phieu-${topicId}`,
          topicId,
          questions: qs,
          renderBody: isTeacherKey => buildQuestionsWorksheetHtml(qs, { isTeacherKey })
        });
      };
    }

    const mgrBtn = $(`btn-tbank-manage-${topicId}`);
    if (mgrBtn) {
      mgrBtn.onclick = () => {
        openTopicManageModal({ topicId, topicTitle, onChanged: onUpdated });
      };
    }

    const vipBtn = $(`btn-tbank-reqvip-${topicId}`);
    if (vipBtn && window.APP_CLOUD && window.APP_CLOUD.requestVipAccess) {
      vipBtn.onclick = async () => {
        const note = window.prompt('Nhập lời nhắn gửi Admin xin kích hoạt Kho tài nguyên cấp cao (mặc định 1 năm):', 'Xin kích hoạt Kho tài nguyên cấp cao Sinh học 12');
        if (note === null) return;
        const res = await window.APP_CLOUD.requestVipAccess(note);
        if (res.ok) {
          vipBtn.textContent = '✅ Đã gửi yêu cầu';
          vipBtn.disabled = true;
        } else {
          alert(`❌ ${res.error || 'Không gửi được yêu cầu'}`);
        }
      };
    }
  }

  /* ================= MODAL QUẢN LÝ BỘ ĐỀ RIÊNG THEO CHUYÊN ĐỀ ================= */
  function ensureBankModal() {
    let modal = $('tbank-upload-modal');
    if (modal) return modal;
    modal = document.createElement('div');
    modal.id = 'tbank-upload-modal';
    modal.className = 'modal hidden';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = `
      <div class="modal-card" style="max-width:min(1100px, 96vw)">
        <div class="modal-header">
          <h2 id="tbank-modal-title">📥 Nạp câu hỏi vào chuyên đề</h2>
          <button type="button" id="btn-close-tbank-modal" class="small-btn">✕ Đóng</button>
        </div>
        <div class="modal-body" id="tbank-modal-body" style="max-height:82vh;overflow-y:auto"></div>
      </div>
    `;
    document.body.appendChild(modal);
    $('btn-close-tbank-modal').onclick = () => modal.classList.add('hidden');
    modal.onclick = e => { if (e.target === modal) modal.classList.add('hidden'); };
    return modal;
  }

  function openTopicManageModal({ topicId, topicTitle, onChanged }) {
    const modal = ensureBankModal();
    $('tbank-modal-title').textContent = `⚙️ Kho đề & Nguồn chung — ${topicTitle}`;
    const body = $('tbank-modal-body');

    const renderList = () => {
      const sets = getTopicSets(topicId);
      const lockedVip = getTopicVipCatalog(topicId);
      const CLOUD = window.APP_CLOUD;
      const curUser = CLOUD ? CLOUD.getCurrentUser() : null;
      const tState = CLOUD && CLOUD.getCachedTeacherState ? CLOUD.getCachedTeacherState() : {};
      const adminContact = (CLOUD && CLOUD.getCachedPlatformSettings && CLOUD.getCachedPlatformSettings().renewalContact)
        || 'lythanhthanh1990d@gmail.com';

      body.innerHTML = `
        ${sets.length ? `
          <div class="hk1-set-grid">
            ${sets.map(s => {
              const isCloud = Boolean(s.ownerUid);
              const isPool = Boolean(s.isCuratedPool);
              const isVip = s.poolTier === 'vip';
              const isMine = !isPool && (!isCloud || (curUser && s.ownerUid === curUser.uid));
              return `
                <div class="hk1-set-card" style="${isVip ? 'border-color:#c084fc;background:#faf5ff' : ''}">
                  <div class="section-title-row">
                    <strong>${escapeHtml(s.title)}</strong>
                    <span class="badge ${isVip ? 'purple' : (isPool ? 'green' : (isCloud ? 'blue' : 'amber'))}">
                      ${isVip ? '👑 Kho tài nguyên cấp cao' : (isPool ? '🌐 Kho Cơ bản' : (isCloud ? '☁️ Của bạn' : '💻 Máy'))}
                    </span>
                  </div>
                  <div style="font-size:0.8rem;color:#475569;margin-bottom:8px">${(s.questions || []).length} câu hỏi</div>
                  <div style="display:flex;gap:6px;flex-wrap:wrap">
                    ${isVip ? `<button type="button" class="small-btn primary-outline" data-tbm-assign-vip="${escapeHtml(s.id)}">📲 Tạo Link/QR giao lớp (HS)</button>` : ''}
                    ${isCloud && !isVip ? `<button type="button" class="small-btn accent-outline" data-tbm-share="${escapeHtml(s.id)}">📲 Link / QR</button>` : ''}
                    ${isMine || (CLOUD && CLOUD.isSuperAdmin()) ? `<button type="button" class="small-btn danger-outline" data-tbm-del="${escapeHtml(s.id)}" data-tbm-cloud="${isCloud ? '1' : '0'}">🗑️ Xóa</button>` : ''}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        ` : '<div class="feedback-box info">Chưa có bộ câu hỏi nào mở cho chuyên đề này.</div>'}

        ${lockedVip.length && !tState.isVipActive && !tState.isAdmin ? `
          <div class="section-box" style="margin-top:14px;border:2px solid #c084fc;background:#faf5ff">
            <div class="section-title-row" style="margin-bottom:8px">
              <strong>🔒 Kho Tài Nguyên Cấp Cao (Cần Admin kích hoạt — mặc định 1 năm)</strong>
              <button type="button" id="btn-tbm-modal-reqvip" class="small-btn accent-outline" ${tState.vipRequested ? 'disabled' : ''}>
                ${tState.vipRequested ? '⏳ Đã gửi yêu cầu' : '👑 Gửi yêu cầu mở Kho tài nguyên cấp cao'}
              </button>
            </div>
            <p class="helper-text" style="margin:0 0 8px">Liên hệ Admin: <strong>${escapeHtml(adminContact)}</strong></p>
            <div class="hk1-set-grid">
              ${lockedVip.map(c => `
                <div class="hk1-set-card" style="opacity:0.92;background:#fff">
                  <div class="section-title-row">
                    <strong>🔒 ${escapeHtml(c.title)}</strong>
                    <span class="badge purple">👑 Cấp cao</span>
                  </div>
                  <div style="font-size:0.8rem;color:#475569">${Number(c.questionCount) || 0} câu Vận dụng &amp; VDC • ${escapeHtml(c.description || '')}</div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      `;

      if ($('btn-tbm-modal-reqvip') && CLOUD) {
        $('btn-tbm-modal-reqvip').onclick = async () => {
          const note = window.prompt('Lời nhắn gửi Admin xin kích hoạt Kho tài nguyên cấp cao:', `Xin mở Kho tài nguyên cấp cao cho chuyên đề ${topicTitle}`);
          if (note === null) return;
          const res = await CLOUD.requestVipAccess(note);
          if (res.ok) renderList();
          else alert(`❌ ${res.error}`);
        };
      }

      body.querySelectorAll('[data-tbm-assign-vip]').forEach(btn => {
        btn.onclick = async () => {
          const s = getTopicSets(topicId).find(x => x.id === btn.dataset.tbmAssignVip);
          if (!s || !CLOUD || !CLOUD.assignVipSetForClass) return;
          btn.disabled = true;
          btn.textContent = '⏳ Đang tạo link giao lớp...';
          const res = await CLOUD.assignVipSetForClass(s);
          btn.disabled = false;
          btn.textContent = '📲 Tạo Link/QR giao lớp (HS)';
          if (!res.ok || !res.set) {
            alert(`❌ ${res.error || 'Không tạo được link giao lớp'}`);
            return;
          }
          const base = window.location.protocol === 'https:' && !/localhost|127\.0\.0\.1/i.test(window.location.hostname)
            ? (window.location.origin + window.location.pathname)
            : 'https://thanhthanh1990d.github.io/sinhhocthuvi-kntt/';
          const rawUrl = `${base}?tpc=${encodeURIComponent(topicId)}&set=${encodeURIComponent(res.set.id)}`;
          const url = CLOUD.appendTeacherParam ? CLOUD.appendTeacherParam(rawUrl) : rawUrl;
          modal.classList.add('hidden');
          if (window.APP_SHELL && window.APP_SHELL.openShareModal) {
            window.APP_SHELL.openShareModal({
              customUrl: url,
              customTitle: `👑 Link bài Kho tài nguyên cấp cao giao lớp: ${res.set.title}`,
              customInviteText: `📝 Thầy/cô gửi các em bài luyện tập từ Kho tài nguyên cấp cao "${res.set.title}" (${(res.set.questions || []).length} câu — đáp án ẩn khi làm bài): ${url}`
            });
          }
        };
      });

      body.querySelectorAll('[data-tbm-share]').forEach(btn => {
        btn.onclick = () => {
          const s = getTopicSets(topicId).find(x => x.id === btn.dataset.tbmShare);
          if (!s) return;
          const base = window.location.protocol === 'https:' && !/localhost|127\.0\.0\.1/i.test(window.location.hostname)
            ? (window.location.origin + window.location.pathname)
            : 'https://thanhthanh1990d.github.io/sinhhocthuvi-kntt/';
          const rawUrl = `${base}?tpc=${encodeURIComponent(topicId)}&set=${encodeURIComponent(s.id)}`;
          const url = (window.APP_CLOUD && window.APP_CLOUD.appendTeacherParam) ? window.APP_CLOUD.appendTeacherParam(rawUrl) : rawUrl;
          modal.classList.add('hidden');
          if (window.APP_SHELL && window.APP_SHELL.openShareModal) {
            window.APP_SHELL.openShareModal({
              customUrl: url,
              customTitle: `📲 Chia sẻ bộ câu hỏi: ${s.title}`,
              customInviteText: `📝 Mời các em luyện tập bộ câu hỏi "${s.title}" (${(s.questions || []).length} câu) tại: ${url}`
            });
          }
        };
      });

      body.querySelectorAll('[data-tbm-del]').forEach(btn => {
        btn.onclick = async () => {
          const sid = btn.dataset.tbmDel;
          const isCloud = btn.dataset.tbmCloud === '1';
          localTopicSets = localTopicSets.filter(x => x.id !== sid);
          saveLocalTopicSets();
          if (isCloud && window.APP_CLOUD && window.APP_CLOUD.isReady()) {
            await window.APP_CLOUD.deleteReviewSet(sid);
            cloudTopicCache = cloudTopicCache.filter(x => x.id !== sid);
          }
          renderList();
          if (typeof onChanged === 'function') onChanged();
        };
      });
    };

    renderList();
    modal.classList.remove('hidden');
  }

  /* ================= MODAL NẠP FILE VÀO TỪNG CHUYÊN ĐỀ + CHỐNG TRÙNG ================= */
  function openTopicUploadModal({ topicId, topicTitle, builtinQuestions = [], onSaved }) {
    const PARSER = window.HK1_PARSER;
    const CLOUD = window.APP_CLOUD;
    if (!PARSER) {
      alert('Thiếu bộ đọc tài liệu Word/PDF.');
      return;
    }

    const modal = ensureBankModal();
    $('tbank-modal-title').textContent = `📥 Bổ sung câu hỏi vào: ${topicTitle}`;
    const body = $('tbank-modal-body');

    const mState = {
      rawText: '',
      fileName: '',
      fileBuffer: null,
      fileMime: '',
      title: `Bộ câu hỏi bổ sung — ${topicTitle}`,
      draftQuestions: [],
      dupReport: null,
      statusMsg: '',
      statusKind: 'info',
      busy: false
    };

    const runDupCheck = () => {
      const rep = analyzeDuplicates(mState.draftQuestions, {
        topicId,
        builtinQuestions,
        extraSets: getTopicSets(topicId)
      });
      mState.draftQuestions = rep.questions;
      mState.dupReport = rep;
    };

    const renderBody = () => {
      const savedKey = PARSER.getSavedApiKey();
      const rep = mState.dupReport;
      const missingCount = mState.draftQuestions.filter(q => q.needsAiSolve || q.needsAiExplain).length;

      body.innerHTML = `
        <div class="section-box">
          <div class="section-title-row">
            <strong>📄 Bước 1: Chọn file Word (.docx), PDF hoặc dán nội dung câu hỏi</strong>
            <span class="badge ${savedKey ? 'green' : 'amber'}">${savedKey ? '✅ Đã có Gemini Key' : 'Không có Key (dùng Tách nhanh tại chỗ)'}</span>
          </div>
          <p class="helper-text" style="margin:4px 0 8px">Hỗ trợ bắt chữ <strong>tô đỏ / gạch chân</strong> trong Word và tự động <strong>kiểm tra chống trùng lặp</strong> với kho hiện có của thầy/cô.</p>
          <div class="hk1-upload-row" style="margin-bottom:8px">
            <label class="small-btn primary-outline hk1-file-btn">
              📁 Chọn file (.docx / .pdf / .txt)
              <input type="file" id="tbm-file-inp" accept=".docx,.pdf,.txt" style="display:none" />
            </label>
            <span class="pill">${mState.fileName ? `📎 ${escapeHtml(mState.fileName)}` : 'Chưa chọn file'}</span>
          </div>
          <div id="tbm-paste-box" class="hk1-rich-paste" contenteditable="true" data-placeholder="Dán (Ctrl+V) các câu hỏi từ Word vào đây hoặc gõ trực tiếp...">${escapeHtml(mState.rawText)}</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
            <button type="button" id="btn-tbm-parse-local" class="small-btn primary-outline" ${mState.busy ? 'disabled' : ''}>⚡ Tách nhanh tại chỗ (Không cần Key)</button>
            <button type="button" id="btn-tbm-parse-ai" class="ctrl-btn export-primary" ${mState.busy ? 'disabled' : ''}>✨ Phân tích & Giải bằng Gemini AI</button>
          </div>
          ${mState.statusMsg ? `<div class="feedback-box ${mState.statusKind}" style="margin-top:8px">${escapeHtml(mState.statusMsg)}</div>` : ''}
        </div>

        ${mState.draftQuestions.length ? `
          <div class="section-box">
            <div class="section-title-row" style="margin-bottom:6px">
              <strong>🔍 Bước 2: Rà soát Trùng lặp & Lưu vào ${escapeHtml(topicTitle)} (${mState.draftQuestions.length} câu)</strong>
              <div style="display:flex;gap:6px;flex-wrap:wrap">
                ${rep && rep.totalDupCount > 0 ? `<span class="badge red">⚠️ Phát hiện ${rep.exactCount} trùng 100%, ${rep.nearCount} gần giống</span>` : '<span class="badge green">✅ Không trùng lặp</span>'}
                ${missingCount > 0 ? `<span class="badge amber">⚠️ ${missingCount} câu thiếu đáp án</span>` : ''}
              </div>
            </div>

            ${rep && rep.totalDupCount > 0 ? `
              <div class="feedback-box error" style="margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
                <span>Phát hiện <strong>${rep.totalDupCount} câu</strong> bị trùng hoặc gần giống nội dung sẵn có (được đánh dấu đỏ/vàng bên dưới).</span>
                <button type="button" id="btn-tbm-dedup" class="small-btn danger-outline">🧹 Bỏ nhanh ${rep.totalDupCount} câu trùng</button>
              </div>
            ` : ''}

            <label class="export-field" style="margin-bottom:8px">
              <span>Tên bộ câu hỏi lưu cho chuyên đề:</span>
              <input type="text" id="tbm-title-inp" value="${escapeHtml(mState.title)}" />
            </label>

            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
              ${missingCount > 0 ? `<button type="button" id="btn-tbm-ai-missing" class="small-btn accent-outline" ${mState.busy ? 'disabled' : ''}>🤖 Nhờ AI giải ${missingCount} câu còn thiếu</button>` : ''}
              <button type="button" id="btn-tbm-save-local" class="small-btn primary-outline">💾 Lưu trên máy & Dùng ngay</button>
              <button type="button" id="btn-tbm-save-cloud" class="ctrl-btn export-primary">☁️ Lưu Cloud & Tạo QR cho HS</button>
            </div>

            <div class="hk1-draft-list" style="max-height:280px;overflow-y:auto">
              ${mState.draftQuestions.map((q, i) => {
                const st = q.dupInfo ? q.dupInfo.status : 'unique';
                return `
                  <div class="hk1-draft-card ${st === 'exact' ? 'dup-exact' : (st === 'near' ? 'dup-near' : '')}" style="${st === 'exact' ? 'border-color:#dc2626;background:#fef2f2' : (st === 'near' ? 'border-color:#f59e0b;background:#fffbeb' : '')}">
                    <div class="section-title-row">
                      <div class="title-row">
                        <strong>Câu ${i + 1}</strong>
                        ${st === 'exact' ? '<span class="badge red">🔁 Trùng 100%</span>' : (st === 'near' ? '<span class="badge amber">🔍 Gần giống</span>' : '<span class="badge green">✓ Mới</span>')}
                      </div>
                      <button type="button" class="small-btn danger-outline" data-tbm-del-q="${i}">✕ Bỏ</button>
                    </div>
                    <div style="font-size:0.86rem;margin-top:4px">${escapeHtml(q.question)}</div>
                    ${q.dupInfo && q.dupInfo.matchSource ? `<div style="font-size:0.78rem;color:#b91c1c;margin-top:3px">↳ ${escapeHtml(q.dupInfo.matchSource)}</div>` : ''}
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}
      `;

      const pasteEl = $('tbm-paste-box');
      pasteEl.addEventListener('paste', e => {
        const html = e.clipboardData && e.clipboardData.getData('text/html');
        if (html) {
          e.preventDefault();
          mState.rawText = PARSER.extractRichHtmlToMarkedText(html);
          pasteEl.innerText = mState.rawText;
        }
      });
      pasteEl.addEventListener('input', () => { mState.rawText = pasteEl.innerText || ''; });

      $('tbm-file-inp').onchange = async e => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        mState.fileName = file.name;
        const lower = file.name.toLowerCase();
        try {
          const buf = await file.arrayBuffer();
          mState.fileBuffer = buf;
          if (lower.endsWith('.docx')) {
            const xml = await PARSER.extractDocxXml(buf);
            mState.rawText = PARSER.parseDocxXmlToMarkedText(xml);
            mState.statusMsg = `✅ Đã đọc file Word "${file.name}". Bấm "Tách nhanh" hoặc "Phân tích AI"!`;
            mState.statusKind = 'success';
          } else if (lower.endsWith('.pdf')) {
            mState.fileMime = 'application/pdf';
            try {
              mState.rawText = await PARSER.extractPdfText(buf);
              mState.statusMsg = `✅ Đã đọc chữ từ PDF "${file.name}".`;
              mState.statusKind = 'success';
            } catch (pe) {
              mState.statusMsg = 'ℹ️ Hãy bấm "Phân tích & Giải bằng Gemini AI" để AI đọc thẳng PDF này.';
              mState.statusKind = 'info';
            }
          } else {
            mState.rawText = new TextDecoder('utf-8').decode(buf);
            mState.statusMsg = `✅ Đã đọc file "${file.name}".`;
            mState.statusKind = 'success';
          }
        } catch (err) {
          mState.statusMsg = `❌ Lỗi đọc file: ${err.message}`;
          mState.statusKind = 'error';
        }
        renderBody();
      };

      $('btn-tbm-parse-local').onclick = () => {
        const txt = (pasteEl.innerText || mState.rawText || '').trim();
        mState.rawText = txt;
        if (!txt) {
          mState.statusMsg = '⚠️ Vui lòng chọn file hoặc dán nội dung trước.';
          mState.statusKind = 'error';
          renderBody();
          return;
        }
        const parsed = PARSER.parseLocalTextToQuestions(txt, 12);
        if (!parsed.length) {
          mState.statusMsg = '⚠️ Không nhận diện được cấu trúc "Câu 1...". Hãy thử nút "✨ Phân tích & Giải bằng Gemini AI"!';
          mState.statusKind = 'error';
        } else {
          mState.draftQuestions = parsed;
          runDupCheck();
          mState.statusMsg = `✅ Đã tách ${parsed.length} câu! ${mState.dupReport.totalDupCount ? `Phát hiện ${mState.dupReport.totalDupCount} câu trùng/gần giống.` : 'Không có câu trùng.'}`;
          mState.statusKind = 'success';
        }
        renderBody();
      };

      $('btn-tbm-parse-ai').onclick = async () => {
        const txt = (pasteEl.innerText || mState.rawText || '').trim();
        const apiKey = PARSER.getSavedApiKey();
        if (!txt && !mState.fileBuffer) {
          mState.statusMsg = '⚠️ Vui lòng chọn file hoặc dán nội dung trước.';
          mState.statusKind = 'error';
          renderBody();
          return;
        }
        mState.busy = true;
        mState.statusMsg = '🤖 Gemini AI đang phân tích câu hỏi & kiểm tra trùng lặp...';
        mState.statusKind = 'info';
        renderBody();
        try {
          const usePdf = mState.fileBuffer && mState.fileMime === 'application/pdf';
          const res = await PARSER.parseAndSolveWithGemini({
            apiKey,
            model: PARSER.getSavedModel(),
            text: txt,
            fileBase64: usePdf ? PARSER.arrayBufferToBase64(mState.fileBuffer) : null,
            mimeType: usePdf ? 'application/pdf' : null,
            grade: 12
          });
          mState.draftQuestions = res.questions || [];
          runDupCheck();
          mState.statusMsg = `✅ AI đã tách ${mState.draftQuestions.length} câu!`;
          mState.statusKind = 'success';
        } catch (err) {
          mState.statusMsg = `❌ ${err.message}`;
          mState.statusKind = 'error';
        } finally {
          mState.busy = false;
        }
        renderBody();
      };

      if ($('btn-tbm-dedup')) {
        $('btn-tbm-dedup').onclick = () => {
          const before = mState.draftQuestions.length;
          mState.draftQuestions = removeDuplicates(mState.draftQuestions, true);
          runDupCheck();
          mState.statusMsg = `🧹 Đã loại bỏ ${before - mState.draftQuestions.length} câu trùng/gần giống! Còn ${mState.draftQuestions.length} câu sạch.`;
          mState.statusKind = 'success';
          renderBody();
        };
      }

      if ($('btn-tbm-ai-missing')) {
        $('btn-tbm-ai-missing').onclick = async () => {
          mState.busy = true;
          renderBody();
          try {
            mState.draftQuestions = await PARSER.solveMissingWithGemini({
              apiKey: PARSER.getSavedApiKey(),
              model: PARSER.getSavedModel(),
              questions: mState.draftQuestions,
              grade: 12
            });
            runDupCheck();
            mState.statusMsg = '✅ AI đã giải bổ sung xong!';
            mState.statusKind = 'success';
          } catch (err) {
            mState.statusMsg = `❌ ${err.message}`;
            mState.statusKind = 'error';
          } finally {
            mState.busy = false;
          }
          renderBody();
        };
      }

      if ($('tbm-title-inp')) $('tbm-title-inp').oninput = e => { mState.title = e.target.value; };

      body.querySelectorAll('[data-tbm-del-q]').forEach(btn => {
        btn.onclick = () => {
          mState.draftQuestions.splice(Number(btn.dataset.tbmDelQ), 1);
          runDupCheck();
          renderBody();
        };
      });

      const buildCleanSetObj = () => ({
        id: `tset_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
        topicId,
        grade: 12,
        title: (mState.title || topicTitle).trim(),
        questions: stripTransientFields(mState.draftQuestions),
        updatedMs: Date.now()
      });

      if ($('btn-tbm-save-local')) {
        $('btn-tbm-save-local').onclick = () => {
          const setObj = buildCleanSetObj();
          localTopicSets.unshift(setObj);
          saveLocalTopicSets();
          modal.classList.add('hidden');
          if (typeof onSaved === 'function') onSaved(setObj);
        };
      }

      if ($('btn-tbm-save-cloud')) {
        $('btn-tbm-save-cloud').onclick = async () => {
          const setObj = buildCleanSetObj();
          localTopicSets.unshift(setObj);
          saveLocalTopicSets();
          if (!CLOUD || !CLOUD.isReady()) {
            mState.statusMsg = '⚠️ Chưa kết nối Firebase Cloud (đã lưu trên máy).';
            mState.statusKind = 'error';
            renderBody();
            return;
          }
          mState.busy = true;
          renderBody();
          const res = await CLOUD.saveReviewSet(setObj);
          mState.busy = false;
          if (res.ok && res.set) {
            cloudTopicCache.unshift(res.set);
            modal.classList.add('hidden');
            if (typeof onSaved === 'function') onSaved(res.set);
          } else {
            mState.statusMsg = `❌ ${res.error || 'Lỗi lưu Cloud'}`;
            mState.statusKind = 'error';
            renderBody();
          }
        };
      }
    };

    renderBody();
    modal.classList.remove('hidden');
  }

  function renderCuratorQuestionPreviewHtml(q) {
    if (!q) return '';
    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
    const tfLetters = ['a', 'b', 'c', 'd'];
    let detailHtml = '';
    if (q.type === 'mcq' && Array.isArray(q.options)) {
      detailHtml = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:4px 10px;margin-top:6px;font-size:0.82rem">
        ${q.options.map((opt, idx) => {
          const isOk = Number(q.answer) === idx;
          return `<div style="padding:4px 8px;border-radius:6px;border:1px solid ${isOk ? '#16a34a' : '#e2e8f0'};background:${isOk ? '#f0fdf4' : '#fff'};color:${isOk ? '#15803d' : '#334155'};font-weight:${isOk ? '700' : '400'}">${letters[idx] || (idx + 1)}. ${escapeHtml(opt)}${isOk ? ' ✓' : ''}</div>`;
        }).join('')}
      </div>`;
    } else if (q.type === 'tf' && Array.isArray(q.statements)) {
      detailHtml = `<div style="display:flex;flex-direction:column;gap:4px;margin-top:6px;font-size:0.81rem">
        ${q.statements.map((st, idx) => {
          const ansText = st.answer === true ? 'Đúng' : (st.answer === false ? 'Sai' : '?');
          const bg = st.answer === true ? '#f0fdf4' : (st.answer === false ? '#fef2f2' : '#f8fafc');
          const clr = st.answer === true ? '#15803d' : (st.answer === false ? '#b91c1c' : '#475569');
          return `<div style="padding:4px 8px;border-radius:6px;border:1px solid #e2e8f0;background:${bg};display:flex;justify-content:space-between;gap:8px">
            <span><strong>${tfLetters[idx] || (idx + 1)})</strong> ${escapeHtml(st.text || '')}</span>
            <span style="font-weight:700;color:${clr};white-space:nowrap">${ansText}</span>
          </div>`;
        }).join('')}
      </div>`;
    } else if (q.type === 'short') {
      detailHtml = `<div style="margin-top:6px;font-size:0.82rem;color:#0f766e;font-weight:700">✓ Đáp án số: ${escapeHtml(q.answer !== undefined && q.answer !== null ? String(q.answer) : '(chưa có)')}</div>`;
    }
    const exp = String(q.explanation || q.explain || '').trim();
    const expHtml = exp ? `<div style="margin-top:6px;padding:6px 8px;background:#f8fafc;border-left:3px solid #0284c7;border-radius:4px;font-size:0.79rem;color:#334155"><strong>💡 Giải thích:</strong> ${escapeHtml(exp)}</div>` : '';
    return detailHtml + expHtml;
  }

  /* ================= ADMIN CURATOR WORKBENCH (2-TIER BASIC / TÀI NGUYÊN CẤP CAO) ================= */
  function openCuratorWorkbenchModal({ defaultTopicId = 'all', defaultGrade = 0, focusSetId = '', onPublished = null } = {}) {
    const CLOUD = window.APP_CLOUD;
    const CURATOR = window.APP_CURATOR;
    const TOPICS = window.APP_TOPICS;
    const PARSER = window.HK1_PARSER;
    if (!CLOUD || !CURATOR || !CLOUD.isSuperAdmin()) {
      alert('Chỉ Quản trị viên Admin mới được mở Bảng duyệt & phân bổ Kho Cơ bản / Kho tài nguyên cấp cao.');
      return;
    }

    const modal = ensureBankModal();
    $('tbank-modal-title').textContent = '👑 Duyệt từng câu & Phân bổ Kho Dùng Chung (Cơ bản • Tài nguyên cấp cao)';
    const body = $('tbank-modal-body');

    const wState = {
      activeTab: 'curator',
      topicId: defaultTopicId || 'all',
      grade: Number(defaultGrade) || 0,
      focusSetId: String(focusSetId || ''),
      useAi: false,
      busy: false,
      statusMsg: '',
      statusKind: 'info',
      allSourceSets: [],
      editingPoolSet: null,
      items: [],
      meta: null,
      basicTitle: 'Kho Cơ bản Chọn lọc — Sinh học KNTT',
      vipTitle: 'Kho Tài nguyên cấp cao (VD & VDC) — Sinh học KNTT',
      filterTier: 'all',
      showReviewed: false,
      tempLogs: [],
      tempLoaded: false
    };

    const topicOptions = [
      { id: 'all', title: 'Tất cả 7 Chuyên đề (Gom toàn bộ)' },
      ...(TOPICS ? TOPICS.listRoadmap().map(t => ({ id: t.id, title: `Chuyên đề ${t.order}: ${t.title}` })) : [])
    ];

    const loadTempLogs = async () => {
      if (!CLOUD || !CLOUD.fetchExchangeLogs) return;
      const res = await CLOUD.fetchExchangeLogs(100);
      const now = Date.now();
      wState.tempLogs = (res.ok ? (res.items || []) : []).filter(
        x => x.status === 'temp_7d_pending' && (!x.expiresAtMs || x.expiresAtMs > now) && x.receivedQuestion
      );
      wState.tempLoaded = true;
      renderWorkbench();
    };

    const runScan = async () => {
      wState.busy = true;
      wState.statusMsg = '⏳ Đang tải các bộ đề, lọc trùng và phân tích từng câu hỏi...';
      wState.statusKind = 'info';
      renderWorkbench();
      try {
        const [allRes, poolRes] = await Promise.all([
          CLOUD.fetchAllTeacherReviewSets(true),
          CLOUD.fetchSharedPoolSets()
        ]);
        const rawAll = allRes.ok ? (allRes.items || []) : [];
        if (window.HK1_CURATED_EXAMS && typeof window.HK1_CURATED_EXAMS.getAll === 'function') {
          const curatedList = window.HK1_CURATED_EXAMS.getAll() || [];
          curatedList.forEach(ex => {
            if (ex && Array.isArray(ex.questions) && ex.questions.length) {
              rawAll.push({
                id: `curated_${ex.id || Math.random().toString(36).slice(2, 8)}`,
                title: `[Đề sưu tầm] ${ex.title || ex.school || 'Đề HK1'}`,
                topicId: 'review-hk1',
                grade: Number(ex.grade) || 12,
                ownerName: '30 Đề Sưu Tầm 2026-2027',
                questions: ex.questions
              });
            }
          });
        }
        wState.allSourceSets = rawAll;
        const poolSets = poolRes.ok ? (poolRes.items || []) : [];
        const focusedObj = wState.focusSetId ? (rawAll.find(s => s.id === wState.focusSetId) || poolSets.find(s => s.id === wState.focusSetId) || null) : null;

        if (focusedObj && focusedObj.isCuratedPool) {
          wState.editingPoolSet = focusedObj;
          const fixedTier = focusedObj.poolTier === 'vip' ? 'vip' : 'basic';
          wState.items = (focusedObj.questions || []).map((q, idx) => {
            const cleanQ = { ...q };
            delete cleanQ.dupInfo;
            return {
              uid: `pool_${idx}_${Math.random().toString(36).slice(2, 7)}`,
              question: cleanQ,
              sourceSetId: focusedObj.id,
              sourceSetTitle: focusedObj.title || 'Kho chuẩn',
              sourceOwner: focusedObj.ownerName || 'Admin',
              topicId: focusedObj.topicId || 'review-hk1',
              grade: Number(focusedObj.grade) || 12,
              curation: CURATOR.classifyQuestionCognitive(cleanQ),
              selected: true,
              assignedTier: fixedTier
            };
          });
          wState.meta = { duplicateRemoved: 0, totalScanned: wState.items.length };
          wState.statusMsg = `✏️ Đang mở chế độ Chỉnh sửa & Điều chuyển trực tiếp trên "${focusedObj.title}" (${wState.items.length} câu). Đổi sang ${fixedTier === 'vip' ? '🌐 Cơ bản' : '👑 Cấp cao'} sẽ CHUYỂN câu hỏi sang kho kia; bấm ✕ Bỏ sẽ GỠ khỏi kho này.`;
          wState.statusKind = 'info';
        } else {
          wState.editingPoolSet = null;
          const selectedSets = focusedObj ? [focusedObj] : rawAll.filter(s => !s.isCuratedPool);
          const res = await CURATOR.analyzeAndDistribute({
            sourceSets: selectedSets,
            existingPoolSets: poolSets,
            topicId: focusedObj ? 'all' : wState.topicId,
            grade: focusedObj ? 0 : wState.grade,
            useAi: wState.useAi,
            apiKey: PARSER ? PARSER.getSavedApiKey() : '',
            model: PARSER ? PARSER.getSavedModel() : ''
          });
          wState.items = res.items;
          wState.meta = res;
          wState.statusMsg = res.items.length
            ? `✅ Đã quét ${res.totalScanned} câu (tự loại ${res.duplicateRemoved} câu đã có trong Kho chuẩn). Còn ${res.items.length} câu mới: đề xuất ${res.summary.basicCount} câu Kho Cơ bản (${res.summary.basicHighPct}% VD) • ${res.summary.vipCount} câu Kho tài nguyên cấp cao.`
            : `ℹ️ Toàn bộ ${res.totalScanned} câu trong bộ đề này đã có sẵn trong Kho chuẩn (hoặc không có câu mới nào).`;
          wState.statusKind = res.items.length ? 'success' : 'info';
        }
      } catch (err) {
        wState.statusMsg = `❌ ${err.message}`;
        wState.statusKind = 'error';
      } finally {
        wState.busy = false;
        renderWorkbench();
      }
    };

    const renderWorkbench = () => {
      const savedScrollTop = body.scrollTop || 0;
      const summary = CURATOR.summarizeProposal(wState.items);
      const hasAiKey = Boolean(PARSER && PARSER.getSavedApiKey());
      const shown = wState.items.filter(it => {
        if (wState.filterTier === 'basic') return it.selected && it.assignedTier === 'basic';
        if (wState.filterTier === 'vip') return it.selected && it.assignedTier === 'vip';
        if (wState.filterTier === 'excluded') return !it.selected || it.assignedTier === 'excluded';
        return true;
      });

      body.innerHTML = `
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
          <button type="button" class="small-btn ${wState.activeTab === 'curator' ? 'primary-outline' : ''}" id="btn-cur-tab-main">📋 Duyệt từng câu nguồn (500 GV)</button>
          <button type="button" class="small-btn ${wState.activeTab === 'temp7d' ? 'primary-outline' : ''}" id="btn-cur-tab-temp7d">🕒 Câu hỏi đề xuất tạm (7 ngày)${wState.tempLoaded ? ` (${wState.tempLogs.length})` : ''}</button>
        </div>

        ${wState.activeTab === 'temp7d' ? `
          <div class="section-box" style="border-color:#c084fc;background:#faf5ff">
            <div class="section-title-row">
              <strong>🕒 Kho đề xuất tạm 7 ngày (Từ các lượt Đổi 1:1 chưa được GV duyệt)</strong>
              <button type="button" id="btn-cur-refresh-temp" class="small-btn primary-outline">🔄 Làm mới</button>
            </div>
            <p class="helper-text" style="margin:4px 0 0">Các câu hỏi do hệ thống/AI biên soạn khi giáo viên đổi câu nhưng chưa chọn nhận sẽ lưu tạm 7 ngày tại đây để Admin xem xét đưa vào Kho Cơ bản hoặc Kho tài nguyên cấp cao.</p>
          </div>
          ${!wState.tempLogs.length ? '<div class="feedback-box info">Hiện không có câu hỏi đề xuất tạm nào đang chờ duyệt.</div>' : `
            <div class="hk1-draft-list">
              ${wState.tempLogs.map((lg, idx) => {
                const daysLeft = lg.expiresAtMs ? Math.max(1, Math.ceil((lg.expiresAtMs - Date.now()) / 86400000)) : 7;
                return `
                  <div class="hk1-draft-card" style="padding:10px">
                    <div class="section-title-row" style="margin-bottom:6px;gap:6px;flex-wrap:wrap">
                      <div class="title-row">
                        <span class="pill">#${idx + 1}</span>
                        <span class="badge blue">${escapeHtml(lg.topicId || 'review-hk1')} • K${Number(lg.grade) || 12}</span>
                        <span class="pill">⏳ Còn ${daysLeft} ngày</span>
                        <span class="pill">Từ lượt đổi của: ${escapeHtml(lg.teacherName || 'GV')}</span>
                      </div>
                      <div style="display:flex;gap:4px">
                        <button type="button" class="small-btn primary-outline" data-temp-act="basic" data-temp-id="${escapeHtml(lg.id)}">🌐 Đưa vào Cơ bản</button>
                        <button type="button" class="small-btn accent-outline" data-temp-act="vip" data-temp-id="${escapeHtml(lg.id)}">👑 Đưa vào Cấp cao</button>
                        <button type="button" class="small-btn danger-outline" data-temp-act="delete" data-temp-id="${escapeHtml(lg.id)}">✕ Xóa</button>
                      </div>
                    </div>
                    <div style="font-size:0.88rem;font-weight:700">${escapeHtml(lg.receivedQuestion.question)}</div>
                    ${renderCuratorQuestionPreviewHtml(lg.receivedQuestion)}
                  </div>
                `;
              }).join('')}
            </div>
          `}
        ` : `
          <div class="section-box">
            <div class="admin-form-grid">
              <label class="export-field">
                <span>Chọn bộ đề cần xem &amp; duyệt câu hỏi:</span>
                <select id="cur-source-set-sel" class="compact-select">
                  ${(() => {
                    let revMap = {};
                    try { revMap = JSON.parse(localStorage.getItem('sh_curator_reviewed_sets') || '{}'); } catch {}
                    const isRev = s => Boolean(s.curatedDone || revMap[s.id]);
                    const rawList = wState.allSourceSets.filter(s => !s.isCuratedPool && (wState.showReviewed || !isRev(s)));
                    return `<option value="" ${!wState.focusSetId ? 'selected' : ''}>Tất cả bộ đề chưa duyệt (${rawList.length} bộ)</option>
                      <optgroup label="📂 Bộ đề thô của Giáo viên &amp; Đề sưu tầm">
                        ${rawList.map(s => `<option value="${escapeHtml(s.id)}" ${wState.focusSetId === s.id ? 'selected' : ''}>${isRev(s) ? '✅ ' : ''}${escapeHtml(s.title)} (${(s.questions || []).length} câu • ${escapeHtml(s.ownerName || 'GV')})</option>`).join('')}
                      </optgroup>`;
                  })()}
                  <optgroup label="🌐👑 Kho chuẩn đang xuất bản (Chỉnh sửa &amp; Điều chuyển)">
                    ${wState.allSourceSets.filter(s => s.isCuratedPool).map(s => `<option value="${escapeHtml(s.id)}" ${wState.focusSetId === s.id ? 'selected' : ''}>${s.poolTier === 'vip' ? '👑' : '🌐'} ${escapeHtml(s.title)} (${(s.questions || []).length} câu)</option>`).join('')}
                  </optgroup>
                </select>
                <label style="display:inline-flex;align-items:center;gap:5px;font-size:0.78rem;margin-top:4px;cursor:pointer">
                  <input type="checkbox" id="cur-show-reviewed" ${wState.showReviewed ? 'checked' : ''} /> 👁️ Hiện cả đề đã duyệt
                </label>
              </label>
              <label class="export-field">
                <span>Phạm vi Chuyên đề (khi quét tất cả):</span>
                <select id="cur-topic-sel" class="compact-select" ${wState.focusSetId ? 'disabled' : ''}>
                  ${topicOptions.map(t => `<option value="${escapeHtml(t.id)}" ${wState.topicId === t.id ? 'selected' : ''}>${escapeHtml(t.title)}</option>`).join('')}
                </select>
              </label>
              <label class="export-field">
                <span>Khối lớp (khi quét tất cả):</span>
                <select id="cur-grade-sel" class="compact-select" ${wState.focusSetId ? 'disabled' : ''}>
                  <option value="0" ${wState.grade === 0 ? 'selected' : ''}>Tất cả các khối (10 • 11 • 12)</option>
                  <option value="12" ${wState.grade === 12 ? 'selected' : ''}>Khối 12</option>
                  <option value="11" ${wState.grade === 11 ? 'selected' : ''}>Khối 11</option>
                  <option value="10" ${wState.grade === 10 ? 'selected' : ''}>Khối 10</option>
                </select>
              </label>
            </div>

            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:8px">
              <label class="toggle-chip">
                <input type="checkbox" id="cur-use-ai" ${wState.useAi ? 'checked' : ''} ${!hasAiKey ? 'disabled' : ''} />
                <span>✨ Kết hợp Gemini AI chấm mức độ sâu ${hasAiKey ? '(Đã có Key)' : '(Cần nhập Gemini Key ở Chuyên đề 7 Tab 3)'}</span>
              </label>
              <button type="button" id="btn-cur-analyze" class="ctrl-btn export-primary" ${wState.busy ? 'disabled' : ''}>🔍 Tải &amp; Phân tích câu hỏi</button>
            </div>
            ${wState.statusMsg ? `<div class="feedback-box ${wState.statusKind}" style="margin-top:8px">${escapeHtml(wState.statusMsg)}</div>` : ''}
          </div>

          ${wState.items.length ? `
            <div class="section-box" style="position:sticky;top:-1px;z-index:5;background:#ffffff;box-shadow:0 4px 12px rgba(15,23,42,0.06)">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">
                <div style="display:flex;gap:6px;flex-wrap:wrap">
                  <button type="button" class="small-btn ${wState.filterTier === 'all' ? 'primary-outline' : ''}" data-cur-flt="all">Tất cả (${wState.items.length})</button>
                  <button type="button" class="small-btn ${wState.filterTier === 'basic' ? 'primary-outline' : ''}" data-cur-flt="basic">🌐 Cơ bản (${summary.basicCount} • ${summary.basicHighPct}% VD)</button>
                  <button type="button" class="small-btn ${wState.filterTier === 'vip' ? 'primary-outline' : ''}" data-cur-flt="vip">👑 Cấp cao (${summary.vipCount})</button>
                  <button type="button" class="small-btn ${wState.filterTier === 'excluded' ? 'primary-outline' : ''}" data-cur-flt="excluded">Loại (${summary.excludedCount})</button>
                </div>
                <button type="button" id="btn-cur-publish" class="ctrl-btn" style="background:linear-gradient(135deg,#7e22ce,#0284c7)" ${wState.busy || (!wState.editingPoolSet && !summary.basicCount && !summary.vipCount) ? 'disabled' : ''}>
                  ${wState.editingPoolSet ? '💾 Lưu thay đổi &amp; Điều chuyển giữa 2 Kho' : '☁️ Đưa câu mới vào Kho chuẩn'}
                </button>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
                <span style="font-size:0.78rem;color:#475569;font-weight:700">Thao tác nhanh (${shown.length} câu đang lọc):</span>
                <button type="button" id="btn-cur-bulk-basic" class="small-btn">🌐 Đưa tất cả vào Cơ bản</button>
                <button type="button" id="btn-cur-bulk-vip" class="small-btn">👑 Đưa tất cả vào Cấp cao</button>
                <button type="button" id="btn-cur-bulk-excl" class="small-btn danger-outline">✕ Bỏ tất cả</button>
              </div>
            </div>

            <div class="hk1-draft-list">
              ${shown.map((it, idx) => {
                const lv = it.curation.levelMeta;
                const isVip = it.selected && it.assignedTier === 'vip';
                const isBasic = it.selected && it.assignedTier === 'basic';
                return `
                  <div class="hk1-draft-card" style="padding:10px;border-color:${isVip ? '#c084fc' : (isBasic ? '#86efac' : '#e2e8f0')}">
                    <div class="section-title-row" style="margin-bottom:6px;gap:6px;flex-wrap:wrap">
                      <div class="title-row">
                        <span class="pill" style="font-weight:700">#${idx + 1}</span>
                        <select class="compact-select" data-cur-lvl="${escapeHtml(it.uid)}" style="padding:2px 6px;font-size:0.78rem">
                          <option value="biet" ${lv.id === 'biet' ? 'selected' : ''}>Nhận biết</option>
                          <option value="hieu" ${lv.id === 'hieu' ? 'selected' : ''}>Thông hiểu</option>
                          <option value="vd" ${lv.id === 'vd' ? 'selected' : ''}>Vận dụng</option>
                          <option value="vdc" ${lv.id === 'vdc' ? 'selected' : ''}>Vận dụng cao</option>
                        </select>
                        <span class="pill">CL: ${it.curation.qualityScore}/100</span>
                        <span class="pill">${escapeHtml(it.topicId)} • K${it.grade}</span>
                      </div>
                      <div style="display:flex;gap:4px">
                        <button type="button" class="small-btn ${isBasic ? 'primary-outline' : ''}" data-cur-set="${escapeHtml(it.uid)}" data-tier="basic">🌐 Cơ bản</button>
                        <button type="button" class="small-btn ${isVip ? 'accent-outline' : ''}" style="${isVip ? 'border-color:#9333ea;color:#7e22ce;font-weight:700' : ''}" data-cur-set="${escapeHtml(it.uid)}" data-tier="vip">👑 Cấp cao</button>
                        <button type="button" class="small-btn ${!it.selected || it.assignedTier === 'excluded' ? 'danger-outline' : ''}" data-cur-set="${escapeHtml(it.uid)}" data-tier="excluded">✕ Bỏ</button>
                      </div>
                    </div>
                    <div style="font-size:0.88rem;font-weight:700;color:#0f172a">${escapeHtml(it.question.question)}</div>
                    ${renderCuratorQuestionPreviewHtml(it.question)}
                    <div style="font-size:0.76rem;color:#64748b;margin-top:6px">
                      Nguồn: ${escapeHtml(it.sourceSetTitle)} (${escapeHtml(it.sourceOwner)})
                      ${it.curation.aiReason ? ` • 🤖 AI: ${escapeHtml(it.curation.aiReason)}` : ''}
                      ${it.curation.qualityReasons && it.curation.qualityReasons.length ? ` • ⚠️ ${escapeHtml(it.curation.qualityReasons.join(', '))}` : ''}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          ` : ''}
        `}
      `;

      // Giữ nguyên vị trí cuộn, không nhảy về câu #1
      body.scrollTop = savedScrollTop;

      if ($('btn-cur-tab-main')) {
        $('btn-cur-tab-main').onclick = () => { wState.activeTab = 'curator'; renderWorkbench(); };
      }
      if ($('btn-cur-tab-temp7d')) {
        $('btn-cur-tab-temp7d').onclick = () => {
          wState.activeTab = 'temp7d';
          if (!wState.tempLoaded) loadTempLogs();
          else renderWorkbench();
        };
      }
      if ($('btn-cur-refresh-temp')) $('btn-cur-refresh-temp').onclick = loadTempLogs;

      body.querySelectorAll('[data-temp-act]').forEach(btn => {
        btn.onclick = async () => {
          const id = btn.dataset.tempId;
          const act = btn.dataset.tempAct;
          const logItem = wState.tempLogs.find(x => x.id === id);
          if (!logItem) return;
          btn.disabled = true;
          if (act === 'basic' || act === 'vip') {
            await CLOUD.publishToCanonicalPool({
              poolTier: act,
              topicId: logItem.topicId || 'review-hk1',
              grade: Number(logItem.grade) || 12,
              newQuestions: [stripTransientFields([logItem.receivedQuestion])[0]]
            });
            await CLOUD.updateExchangeLogStatus(id, `approved_${act}`);
          } else if (act === 'delete') {
            await CLOUD.deleteExchangeLog(id);
          }
          wState.tempLogs = wState.tempLogs.filter(x => x.id !== id);
          renderWorkbench();
          if (typeof onPublished === 'function') onPublished();
        };
      });

      if ($('cur-show-reviewed')) {
        $('cur-show-reviewed').onchange = e => {
          wState.showReviewed = Boolean(e.target.checked);
          renderWorkbench();
        };
      }
      if ($('cur-source-set-sel')) {
        $('cur-source-set-sel').onchange = e => {
          wState.focusSetId = e.target.value;
          runScan();
        };
      }
      if ($('cur-topic-sel')) $('cur-topic-sel').onchange = e => { wState.topicId = e.target.value; };
      if ($('cur-grade-sel')) $('cur-grade-sel').onchange = e => { wState.grade = Number(e.target.value) || 0; };
      if ($('cur-use-ai')) $('cur-use-ai').onchange = e => { wState.useAi = e.target.checked; };
      if ($('btn-cur-analyze')) $('btn-cur-analyze').onclick = runScan;

      body.querySelectorAll('[data-cur-flt]').forEach(btn => {
        btn.onclick = () => {
          wState.filterTier = btn.dataset.curFlt;
          renderWorkbench();
        };
      });

      body.querySelectorAll('[data-cur-lvl]').forEach(sel => {
        sel.onchange = () => {
          const it = wState.items.find(x => x.uid === sel.dataset.curLvl);
          if (!it || !CURATOR.LEVEL_META[sel.value]) return;
          it.curation.level = sel.value;
          it.curation.levelMeta = CURATOR.LEVEL_META[sel.value];
          // Không cần render lại toàn bộ DOM để tuyệt đối không mất vị trí cuộn
        };
      });

      body.querySelectorAll('[data-cur-set]').forEach(btn => {
        btn.onclick = () => {
          const it = wState.items.find(x => x.uid === btn.dataset.curSet);
          if (!it) return;
          const tier = btn.dataset.tier;
          if (tier === 'excluded') {
            it.selected = false;
            it.assignedTier = 'excluded';
          } else {
            it.selected = true;
            it.assignedTier = tier;
          }
          renderWorkbench();
        };
      });

      const applyBulk = (tier) => {
        shown.forEach(it => {
          if (tier === 'excluded') { it.selected = false; it.assignedTier = 'excluded'; }
          else { it.selected = true; it.assignedTier = tier; }
        });
        renderWorkbench();
      };
      if ($('btn-cur-bulk-basic')) $('btn-cur-bulk-basic').onclick = () => applyBulk('basic');
      if ($('btn-cur-bulk-vip')) $('btn-cur-bulk-vip').onclick = () => applyBulk('vip');
      if ($('btn-cur-bulk-excl')) $('btn-cur-bulk-excl').onclick = () => applyBulk('excluded');

      if ($('btn-cur-publish')) {
        $('btn-cur-publish').onclick = async () => {
          const basicItems = wState.items.filter(i => i.selected && i.assignedTier === 'basic');
          const vipItems = wState.items.filter(i => i.selected && i.assignedTier === 'vip');

          wState.busy = true;
          wState.statusMsg = '☁️ Đang gộp & xuất bản vào Kho Cơ bản và Kho tài nguyên cấp cao chuẩn...';
          wState.statusKind = 'info';
          renderWorkbench();

          try {
            if (wState.editingPoolSet && CLOUD.syncCuratedPoolChanges) {
              const rSync = await CLOUD.syncCuratedPoolChanges({
                sourcePoolSet: wState.editingPoolSet,
                basicQuestions: stripTransientFields(basicItems.map(i => i.question)),
                vipQuestions: stripTransientFields(vipItems.map(i => i.question))
              });
              if (!rSync.ok) throw new Error(rSync.error || 'Lỗi cập nhật kho chuẩn');
              wState.items = [];
              wState.statusMsg = `✅ Đã cập nhật kho "${wState.editingPoolSet.title}": giữ ${rSync.stayed} câu tại kho này${rSync.moved ? `, điều chuyển ${rSync.moved} câu sang kho đối diện` : ''}. Không có bản sao trùng lặp!`;
              wState.statusKind = 'success';
              wState.editingPoolSet = null;
              if (typeof onPublished === 'function') onPublished();
            } else {
              const groupAndPublish = async (items, poolTier) => {
                const groups = new Map();
                items.forEach(it => {
                  const t = it.topicId || 'review-hk1';
                  const g = Number(it.grade) || 12;
                  const k = `${t}__${g}`;
                  if (!groups.has(k)) groups.set(k, { topicId: t, grade: g, qs: [] });
                  groups.get(k).qs.push(it.question);
                });
                for (const grp of groups.values()) {
                  const r = await CLOUD.publishToCanonicalPool({
                    poolTier,
                    topicId: grp.topicId,
                    grade: grp.grade,
                    newQuestions: stripTransientFields(grp.qs)
                  });
                  if (!r.ok) throw new Error(r.error || 'Lỗi xuất bản kho chuẩn');
                }
              };

              if (basicItems.length) await groupAndPublish(basicItems, 'basic');
              if (vipItems.length) await groupAndPublish(vipItems, 'vip');
              if (wState.focusSetId) {
                try {
                  const revMap = JSON.parse(localStorage.getItem('sh_curator_reviewed_sets') || '{}');
                  revMap[wState.focusSetId] = Date.now();
                  localStorage.setItem('sh_curator_reviewed_sets', JSON.stringify(revMap));
                } catch {}
                const targetSet = wState.allSourceSets.find(s => s.id === wState.focusSetId);
                if (targetSet) targetSet.curatedDone = true;
              }
              if (wState.focusSetId && CLOUD.markTeacherSetCurated) {
                await CLOUD.markTeacherSetCurated(wState.focusSetId, `${basicItems.length} Cơ bản, ${vipItems.length} Cấp cao`);
              }

              wState.items = [];
              wState.statusMsg = `✅ Đã đưa ${basicItems.length} câu vào 🌐 Kho Cơ bản và ${vipItems.length} câu vào 👑 Kho tài nguyên cấp cao (mỗi chuyên đề/khối gom chung 1 kho duy nhất)!`;
              wState.statusKind = 'success';
              if (typeof onPublished === 'function') onPublished();
            }
          } catch (err) {
            wState.statusMsg = `❌ ${err.message}`;
            wState.statusKind = 'error';
          } finally {
            wState.busy = false;
            renderWorkbench();
          }
        };
      }
    };

    renderWorkbench();
    modal.classList.remove('hidden');
    if (wState.focusSetId) {
      runScan();
    }
  }

  /* ================= BATCH 1:1 QUESTION EXCHANGE WITH KHO TÀI NGUYÊN CẤP CAO ================= */
  function openQuestionExchangeModal({ defaultTopicId = 'review-hk1', defaultGrade = 12, onExchanged = null } = {}) {
    const CLOUD = window.APP_CLOUD;
    const CURATOR = window.APP_CURATOR;
    const PARSER = window.HK1_PARSER;
    if (!CURATOR || !CURATOR.evaluateAndPrepareBatchExchange) return;

    const modal = ensureBankModal();
    $('tbank-modal-title').textContent = '🔄 Trao đổi câu hỏi 1:1 (Hàng loạt) với Kho tài nguyên cấp cao';
    const body = $('tbank-modal-body');

    let localSets = [];
    try {
      const raw = localStorage.getItem('hk1_custom_sets_v1');
      if (raw) localSets = JSON.parse(raw) || [];
    } catch (e) {}

    const exState = {
      busy: false,
      mySets: localSets.filter(s => !s.isCuratedPool),
      vipPoolSets: [],
      vipCatalogHashes: [],
      selectedSetId: '',
      checkedIndices: new Set(),
      proposals: [],
      statusMsg: '',
      statusKind: 'info'
    };

    const loadCloudData = async () => {
      if (CLOUD && CLOUD.isReady()) {
        try {
          const [myRes, catRes, vipRes] = await Promise.all([
            CLOUD.fetchMyReviewSets ? CLOUD.fetchMyReviewSets() : Promise.resolve({ ok: false }),
            CLOUD.fetchVipCatalog ? CLOUD.fetchVipCatalog() : Promise.resolve({ ok: false }),
            CLOUD.fetchVipPoolSets ? CLOUD.fetchVipPoolSets() : Promise.resolve({ ok: false })
          ]);
          const merged = [];
          const seen = new Set();
          (myRes.ok ? (myRes.items || []) : []).concat(localSets).forEach(s => {
            if (!s || s.isCuratedPool || seen.has(s.id)) return;
            seen.add(s.id);
            merged.push(s);
          });
          exState.mySets = merged;
          exState.vipPoolSets = vipRes.ok ? (vipRes.items || []) : [];
          const hashes = [];
          (catRes.ok ? (catRes.items || []) : []).forEach(c => {
            if (Array.isArray(c.stemHashes)) hashes.push(...c.stemHashes);
          });
          exState.vipCatalogHashes = hashes;
        } catch (e) {}
      }
      if (!exState.selectedSetId && exState.mySets.length) {
        const match = exState.mySets.find(s => (s.topicId || 'review-hk1') === defaultTopicId) || exState.mySets[0];
        exState.selectedSetId = match ? match.id : '';
      }
      renderExchange();
    };

    const renderExchange = () => {
      const savedScrollTop = body.scrollTop || 0;
      const curSet = exState.mySets.find(s => s.id === exState.selectedSetId) || exState.mySets[0] || null;
      const allQs = curSet && Array.isArray(curSet.questions) ? curSet.questions : [];
      const normStem = s => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ').slice(0, 120);
      let exMap = {};
      try { exMap = JSON.parse(localStorage.getItem('sh_exchanged_stems') || '{}'); } catch {}
      const todayKey = `sh_exchange_daily_${new Date().toISOString().slice(0, 10)}`;
      const dailyUsed = Number(localStorage.getItem(todayKey) || 0);
      const dailyRemain = Math.max(0, 50 - dailyUsed);
      const qs = allQs.filter(q => !exMap[normStem(q.question)]);
      const okProposals = exState.proposals.filter(p => p.ok);
      const acceptedCount = okProposals.filter(p => p.accepted).length;

      body.innerHTML = `
        <div class="section-box" style="border-color:#c084fc;background:#faf5ff">
          <p class="helper-text" style="margin:0">
            <strong>Trao đổi 1:1 theo lô (1–15+ câu):</strong> Chọn câu từ kho riêng → Hệ thống tìm câu tương ứng cùng khối lớp &amp; chủ đề từ <strong>Kho tài nguyên cấp cao</strong>. <span class="badge purple" style="margin-left:4px">Hôm nay đã đổi: ${dailyUsed}/50 câu (còn ${dailyRemain})</span>
          </p>
        </div>

        ${!exState.mySets.length ? `
          <div class="feedback-box info">Thầy/cô chưa có bộ câu hỏi riêng nào. Hãy nạp câu hỏi từ Word/PDF ở Chuyên đề bất kỳ hoặc Chuyên đề 7 Tab 3 trước khi thực hiện trao đổi 1:1.</div>
        ` : `
          <div class="section-box">
            <label class="export-field">
              <span>1. Chọn bộ đề từ kho riêng của bạn:</span>
              <select id="ex-set-sel" class="compact-select">
                ${exState.mySets.map(s => `<option value="${escapeHtml(s.id)}" ${curSet && curSet.id === s.id ? 'selected' : ''}>${escapeHtml(s.title)} (${(s.questions || []).length} câu)</option>`).join('')}
              </select>
            </label>

            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:10px 0">
              <span style="font-size:0.82rem;font-weight:700">2. Chọn số lượng câu muốn đổi (Đã chọn ${exState.checkedIndices.size}/${qs.length}):</span>
              <button type="button" class="small-btn" data-ex-quick="5">Chọn 5 câu</button>
              <button type="button" class="small-btn" data-ex-quick="10">Chọn 10 câu</button>
              <button type="button" class="small-btn" data-ex-quick="15">Chọn 15 câu</button>
              <button type="button" class="small-btn" data-ex-quick="all">Tất cả</button>
              <button type="button" class="small-btn danger-outline" data-ex-quick="none">Bỏ chọn</button>
            </div>

            <div style="max-height:220px;overflow-y:auto;border:1px solid #e2e8f0;border-radius:8px;padding:6px;background:#f8fafc">
              ${qs.map((q, i) => {
                const audit = CURATOR.classifyQuestionCognitive(q);
                const checked = exState.checkedIndices.has(i);
                return `
                  <label style="display:flex;align-items:flex-start;gap:8px;padding:5px 6px;border-bottom:1px solid #e2e8f0;cursor:pointer;font-size:0.82rem">
                    <input type="checkbox" data-ex-chk="${i}" ${checked ? 'checked' : ''} />
                    <span style="flex:1"><strong>Câu ${i + 1}:</strong> ${escapeHtml(String(q.question || '').slice(0, 110))}</span>
                    <span class="badge ${audit.levelMeta.badgeClass}" style="font-size:0.72rem">${escapeHtml(audit.levelMeta.short)} • ${audit.qualityScore}đ</span>
                  </label>
                `;
              }).join('')}
            </div>

            <div style="display:flex;justify-content:flex-end;margin-top:10px">
              <button type="button" id="btn-ex-prepare" class="ctrl-btn" style="background:linear-gradient(135deg,#7e22ce,#0284c7)" ${exState.busy || !exState.checkedIndices.size ? 'disabled' : ''}>
                ${exState.busy ? '⏳ Đang tìm &amp; phân tích câu tương ứng...' : `🔄 Tìm ${exState.checkedIndices.size} câu tương ứng từ Kho tài nguyên cấp cao`}
              </button>
            </div>
            ${exState.statusMsg ? `<div class="feedback-box ${exState.statusKind}" style="margin-top:10px">${escapeHtml(exState.statusMsg)}</div>` : ''}
          </div>
        `}

        ${exState.proposals.length ? `
          <div class="section-box" style="border:2px solid #0284c7">
            <div class="section-title-row" style="margin-bottom:8px;flex-wrap:wrap;gap:8px">
              <strong>3. Xem &amp; Duyệt các cặp câu hỏi đề xuất (${acceptedCount}/${okProposals.length} cặp sẽ nhận)</strong>
              <button type="button" id="btn-ex-commit" class="ctrl-btn export-primary" ${exState.busy || !okProposals.length ? 'disabled' : ''}>
                ✅ Xác nhận Duyệt Đổi (${acceptedCount} câu nhận • ${okProposals.length - acceptedCount} câu từ chối)
              </button>
            </div>
            <div class="hk1-draft-list">
              ${exState.proposals.map((p, idx) => `
                <div class="hk1-draft-card" style="padding:10px;border-color:${!p.ok ? '#fca5a5' : (p.accepted ? '#16a34a' : '#cbd5e1')};background:${!p.ok ? '#fef2f2' : (p.accepted ? '#f0fdf4' : '#f8fafc')}">
                  <div class="section-title-row" style="margin-bottom:6px;gap:6px;flex-wrap:wrap">
                    <strong>Cặp #${idx + 1} (${p.audit ? escapeHtml(p.audit.levelMeta.label) : 'N/A'})</strong>
                    ${p.ok ? `
                      <label class="toggle-chip" style="background:#fff">
                        <input type="checkbox" data-ex-acc="${escapeHtml(p.uid)}" ${p.accepted ? 'checked' : ''} />
                        <span>${p.accepted ? '✅ Chấp nhận đổi cặp này' : '⏭️ Không nhận câu đề xuất'}</span>
                      </label>
                    ` : `<span class="badge red">❌ ${escapeHtml(p.error)}</span>`}
                  </div>
                  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:10px;margin-top:6px">
                    <div style="padding:10px;background:#fff;border-radius:8px;border:1px solid #e2e8f0">
                      <div style="font-size:0.78rem;color:#64748b;font-weight:700;margin-bottom:4px">📤 Câu của bạn (Đem đổi)</div>
                      <div style="font-size:0.93rem;color:#1e293b;line-height:1.45">${escapeHtml(String(p.contributedQuestion.question || ''))}</div>
                    </div>
                    ${p.ok && p.receivedQuestion ? `
                      <div style="padding:10px;background:#fff;border-radius:8px;border:1px solid #86efac">
                        <div style="font-size:0.78rem;color:#15803d;font-weight:700;margin-bottom:4px">📥 Câu nhận về (Tương đương)</div>
                        <div style="font-size:0.94rem;font-weight:600;color:#0f172a;line-height:1.45">${escapeHtml(String(p.receivedQuestion.question || '').replace(/^\[Đề xuất cấp cao #\d+\]\s*/i, ''))}</div>
                        ${renderCuratorQuestionPreviewHtml(p.receivedQuestion)}
                      </div>
                    ` : ''}
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      `;

      body.scrollTop = savedScrollTop;

      if ($('ex-set-sel')) {
        $('ex-set-sel').onchange = e => {
          exState.selectedSetId = e.target.value;
          exState.checkedIndices = new Set();
          exState.proposals = [];
          exState.statusMsg = '';
          renderExchange();
        };
      }

      body.querySelectorAll('[data-ex-quick]').forEach(btn => {
        btn.onclick = () => {
          const mode = btn.dataset.exQuick;
          exState.checkedIndices = new Set();
          if (mode === 'all') {
            qs.forEach((_, i) => exState.checkedIndices.add(i));
          } else if (mode !== 'none') {
            const lim = Math.min(qs.length, Number(mode) || 0);
            for (let i = 0; i < lim; i += 1) exState.checkedIndices.add(i);
          }
          renderExchange();
        };
      });

      body.querySelectorAll('[data-ex-chk]').forEach(chk => {
        chk.onchange = () => {
          const idx = Number(chk.dataset.exChk);
          if (chk.checked) exState.checkedIndices.add(idx);
          else exState.checkedIndices.delete(idx);
          const btnPrep = $('btn-ex-prepare');
          if (btnPrep) {
            btnPrep.disabled = !exState.checkedIndices.size;
            btnPrep.textContent = `🔄 Tìm ${exState.checkedIndices.size} câu tương ứng từ Kho tài nguyên cấp cao`;
          }
        };
      });

      body.querySelectorAll('[data-ex-acc]').forEach(chk => {
        chk.onchange = () => {
          const p = exState.proposals.find(x => x.uid === chk.dataset.exAcc);
          if (p) p.accepted = chk.checked;
          renderExchange();
        };
      });

      if ($('btn-ex-prepare') && curSet) {
        $('btn-ex-prepare').onclick = async () => {
          const selectedQs = Array.from(exState.checkedIndices).sort((a, b) => a - b).map(i => qs[i]).filter(Boolean);
          if (!selectedQs.length) return;
          exState.busy = true;
          exState.proposals = [];
          exState.statusMsg = `⏳ Đang thẩm định ${selectedQs.length} câu hỏi và tìm ${selectedQs.length} câu tương ứng...`;
          exState.statusKind = 'info';
          renderExchange();

          const resList = await CURATOR.evaluateAndPrepareBatchExchange({
            questions: selectedQs,
            topicId: curSet.topicId || defaultTopicId || 'review-hk1',
            grade: Number(curSet.grade) || defaultGrade || 12,
            teacherSetQuestions: qs,
            vipPoolSets: exState.vipPoolSets,
            vipCatalogHashes: exState.vipCatalogHashes,
            apiKey: PARSER ? PARSER.getSavedApiKey() : '',
            model: PARSER ? PARSER.getSavedModel() : ''
          });

          exState.busy = false;
          exState.proposals = resList;
          const okCount = resList.filter(p => p.ok).length;
          exState.statusMsg = `✅ Đã chuẩn bị xong ${okCount}/${selectedQs.length} cặp câu hỏi tương ứng. Thầy/cô xem nội dung bên dưới và bấm "Xác nhận Duyệt Đổi"!`;
          exState.statusKind = okCount ? 'success' : 'error';
          renderExchange();
        };
      }

      if ($('btn-ex-commit') && curSet) {
        $('btn-ex-commit').onclick = async () => {
          const approvedPairs = exState.proposals.filter(p => p.ok && p.accepted && p.receivedQuestion);
          const rejectedSynthesized = exState.proposals.filter(
            p => p.ok && !p.accepted && p.receivedQuestion && (p.sourceType === 'ai_synthesized' || p.sourceType === 'curated_synthesized')
          );

          exState.busy = true;
          exState.statusMsg = '☁️ Đang lưu câu hỏi đã duyệt vào kho của bạn và ghi nhận đề xuất tạm 7 ngày...';
          exState.statusKind = 'info';
          renderExchange();

          if (approvedPairs.length) {
            try {
              const exMapSave = JSON.parse(localStorage.getItem('sh_exchanged_stems') || '{}');
              const normS = s => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ').slice(0, 120);
              approvedPairs.forEach(p => {
                if (p.contributedQuestion) exMapSave[normS(p.contributedQuestion.question)] = Date.now();
                if (p.receivedQuestion) exMapSave[normS(p.receivedQuestion.question)] = Date.now();
              });
              localStorage.setItem('sh_exchanged_stems', JSON.stringify(exMapSave));
              const tKey = `sh_exchange_daily_${new Date().toISOString().slice(0, 10)}`;
              localStorage.setItem(tKey, String(Number(localStorage.getItem(tKey) || 0) + approvedPairs.length));
            } catch {}
            const addedQs = stripTransientFields(approvedPairs.map(p => p.receivedQuestion));
            const updatedQuestions = [...allQs, ...addedQs];
            curSet.questions = updatedQuestions;
            if (CLOUD && CLOUD.isReady() && CLOUD.saveReviewSet && curSet.ownerUid) {
              await CLOUD.saveReviewSet({ ...curSet, questions: updatedQuestions });
            } else {
              try {
                const allLoc = JSON.parse(localStorage.getItem('hk1_custom_sets_v1') || '[]');
                const idxLoc = allLoc.findIndex(x => x.id === curSet.id);
                if (idxLoc >= 0) allLoc[idxLoc].questions = updatedQuestions;
                localStorage.setItem('hk1_custom_sets_v1', JSON.stringify(allLoc));
              } catch (e) {}
            }
          }

          if (CLOUD && CLOUD.recordExchangeLog) {
            for (const p of approvedPairs) {
              await CLOUD.recordExchangeLog({
                contributedQuestion: stripTransientFields([p.contributedQuestion])[0],
                receivedQuestion: stripTransientFields([p.receivedQuestion])[0],
                topicId: curSet.topicId || defaultTopicId,
                grade: Number(curSet.grade) || defaultGrade,
                sourceType: p.sourceType,
                audit: p.audit,
                status: 'approved'
              });
            }
            const exp7d = Date.now() + 7 * 86400000;
            for (const p of rejectedSynthesized) {
              await CLOUD.recordExchangeLog({
                contributedQuestion: stripTransientFields([p.contributedQuestion])[0],
                receivedQuestion: stripTransientFields([p.receivedQuestion])[0],
                topicId: curSet.topicId || defaultTopicId,
                grade: Number(curSet.grade) || defaultGrade,
                sourceType: p.sourceType,
                audit: p.audit,
                status: 'temp_7d_pending',
                expiresAtMs: exp7d
              });
            }
          }

          exState.busy = false;
          exState.proposals = [];
          exState.checkedIndices = new Set();
          exState.statusMsg = `✅ Hoàn tất! Đã nhận ${approvedPairs.length} câu vào "${curSet.title}"${rejectedSynthesized.length ? ` và lưu tạm 7 ngày ${rejectedSynthesized.length} câu hệ thống tự tạo chưa duyệt để Admin xem xét.` : '.'}`;
          exState.statusKind = 'success';
          if (typeof onExchanged === 'function') onExchanged({ approvedCount: approvedPairs.length });
          renderExchange();
        };
      }
    };

    renderExchange();
    modal.classList.remove('hidden');
    loadCloudData();
  }

  return {
    normalizeQuestionStem,
    analyzeDuplicates,
    removeDuplicates,
    stripTransientFields,
    getTopicSets,
    getTopicVipCatalog,
    refreshCloudForTopic,
    resolvePendingSetForTopic,
    getMergedTopicQuestions,
    normalizeCognitiveTier,
    shuffleQuestionsForVariant,
    buildExamMatrixHtml,
    buildExamSpecTableHtml,
    buildQuestionsWorksheetHtml,
    renderTopicControlBarHtml,
    bindTopicControlBar,
    openTopicUploadModal,
    openTopicManageModal,
    openCuratorWorkbenchModal,
    openQuestionExchangeModal
  };
})();
