/**
 * Bộ phân tích & đề xuất phân bổ Kho Nguồn Chung 2 cấp (Cơ bản vs VIP):
 * - Kết hợp Heuristic GDPT 2018 (miễn phí tại chỗ) + tùy chọn Gemini AI (Hybrid).
 * - Tự động lọc câu trùng lặp (qua APP_TEACHER_BANK), chấm điểm chất lượng (0-100),
 *   phân loại 4 mức độ nhận thức: Biết / Hiểu / Vận dụng (VD) / Vận dụng cao (VDC).
 * - Đề xuất phân bổ theo Cách A:
 *     + Kho Cơ bản: ~60% câu Biết-Hiểu + ~40% câu Vận dụng (nền tảng vững + nhận thức vừa phải)
 *     + Kho VIP: ~60% câu Vận dụng cao hơn & toàn bộ câu VDC tinh túy chất lượng cao
 * - Mọi phân bổ chỉ là ĐỀ XUẤT để Admin duyệt / đổi nhãn / loại bỏ trước khi xuất bản.
 */
window.APP_CURATOR = (function () {
  const LEVEL_META = {
    biet: { id: 'biet', label: 'Nhận biết', short: 'Biết', badgeClass: 'blue', weight: 1 },
    hieu: { id: 'hieu', label: 'Thông hiểu', short: 'Hiểu', badgeClass: 'green', weight: 2 },
    vd: { id: 'vd', label: 'Vận dụng', short: 'VD', badgeClass: 'amber', weight: 3 },
    vdc: { id: 'vdc', label: 'Vận dụng cao', short: 'VDC', badgeClass: 'purple', weight: 4 }
  };

  function hasNumericProblemSignals(text) {
    const t = String(text || '').toLowerCase();
    return /\b(tính|bao nhiêu|tỉ lệ|xác suất|phần trăm|tần số|số lượng|chu kì|liên kết hydrogen|chiều dài|nm|å|angstrom|kilobase|f\s*=|p\s*=|q\s*=|aa\s*=|hoán vị|lai phân tích|phả hệ|thế hệ|cặp vợ chồng|sinh con)\b/i.test(t)
      || /\d+\s*(%|nu|nucleotide|bp|cặp|bộ ba|amino acid|aa|cá thể|thế hệ)/i.test(t);
  }

  function hasHighCognitiveSignals(text, q) {
    const t = String(text || '').toLowerCase();
    let hits = 0;
    if (/(giả sử|biện luận|tổ hợp|tính xác suất|ít nhất một|không mắc|sinh đứa con|mang hai cặp|tương tác|liên kết giới tính|từ 2 cặp|kết hợp|đột biến dịch khung|đa bội|tứ bội)/i.test(t)) hits += 2;
    if (/(bao nhiêu phát biểu đúng|có bao nhiêu nhận định đúng|trong các phát biểu sau|kết luận nào sau đây đúng nhất|bảng sau|sơ đồ sau|thí nghiệm sau)/i.test(t)) hits += 1;
    if (q && q.type === 'short') hits += 2;
    if (q && q.type === 'tf' && Array.isArray(q.statements) && q.statements.length >= 4) hits += 1;
    if (String(q && q.question || '').length >= 220) hits += 1;
    return hits;
  }

  function evaluateQuality(q) {
    let score = 40;
    const reasons = [];
    const stem = String(q && q.question || '').trim();
    const exp = String((q && (q.explanation || q.explain)) || '').trim();

    if (stem.length >= 25) {
      score += 15;
    } else {
      reasons.push('Đề bài quá ngắn');
    }

    let hasAnswer = false;
    if (q && q.type === 'mcq') {
      const opts = Array.isArray(q.options) ? q.options.filter(o => String(o || '').trim().length > 0) : [];
      if (opts.length >= 4) score += 15;
      else reasons.push('Chưa đủ 4 phương án A/B/C/D');
      if (typeof q.answer === 'number' && q.answer >= 0 && q.answer < opts.length && !q.needsAiSolve) {
        hasAnswer = true;
        score += 15;
      } else {
        reasons.push('Thiếu đáp án đúng');
      }
    } else if (q && q.type === 'tf') {
      const stmts = Array.isArray(q.statements) ? q.statements : [];
      const allResolved = stmts.length >= 2 && stmts.every(s => typeof s.answer === 'boolean');
      if (stmts.length >= 4) score += 15;
      if (allResolved && !q.needsAiSolve) {
        hasAnswer = true;
        score += 15;
      } else {
        reasons.push('Thiếu đáp án Đúng/Sai ở một số mệnh đề');
      }
    } else if (q && q.type === 'short') {
      if (q.answer !== null && q.answer !== undefined && q.answer !== '' && Number.isFinite(Number(q.answer)) && !q.needsAiSolve) {
        hasAnswer = true;
        score += 30;
      } else {
        reasons.push('Thiếu đáp án số');
      }
    }

    if (exp.length >= 18) {
      score += 15;
    } else if (q && q.type === 'tf' && (q.statements || []).some(s => String(s.explain || '').trim().length >= 10)) {
      score += 15;
    } else {
      reasons.push('Chưa có giải thích chi tiết');
    }

    return {
      qualityScore: Math.max(0, Math.min(100, score)),
      hasAnswer,
      isHighQuality: hasAnswer && score >= 70,
      qualityReasons: reasons
    };
  }

  function classifyQuestionCognitive(q) {
    const stem = String(q && q.question || '').trim();
    const exp = String((q && (q.explanation || q.explain)) || '').trim();
    const combined = `${stem} ${exp}`;
    const qMeta = evaluateQuality(q);

    let level = 'hieu';
    const highHits = hasHighCognitiveSignals(combined, q);
    const hasNum = hasNumericProblemSignals(combined);

    if (highHits >= 3 || (q && q.type === 'short' && highHits >= 2)) {
      level = 'vdc';
    } else if (highHits >= 1 || hasNum || (q && q.type === 'short')) {
      level = 'vd';
    } else if (/^(chất nào|loại |đơn phân |cơ quan |trong các |phát biểu nào|khái niệm |bản chất |nguyên tắc |ở người|một bộ ba|enzim|enzyme)/i.test(stem.toLowerCase()) && stem.length < 130 && q && q.type === 'mcq') {
      level = 'biet';
    } else {
      level = 'hieu';
    }

    return {
      level,
      levelMeta: LEVEL_META[level],
      ...qMeta
    };
  }

  async function enrichWithGemini({ apiKey, model, items, topicLabel }) {
    const PARSER = window.HK1_PARSER;
    if (!PARSER || !apiKey || !items.length) return items;

    const batch = items.slice(0, 45);
    const compactInput = batch.map((it, idx) => ({
      idx,
      type: it.question.type,
      question: String(it.question.question || '').slice(0, 260),
      hasExplain: Boolean((it.question.explanation || it.question.explain || '').length > 10)
    }));

    const promptText = `Bạn là chuyên gia thẩm định đề thi Sinh học THPT (GDPT 2018 - Kết nối tri thức).
Hãy phân tích danh sách ${compactInput.length} câu hỏi thuộc chuyên đề "${topicLabel || 'Sinh học 12'}".
Với mỗi câu, hãy phân loại mức độ nhận thức ("biet", "hieu", "vd", "vdc") và đánh giá chất lượng sư phạm (1..100).
Quy tắc gợi ý tier ("basic" hoặc "vip"):
- "basic": câu Biết, Hiểu, hoặc Vận dụng cơ bản (chiếm ~40% các câu Vận dụng).
- "vip": câu Vận dụng cao, bài toán hay/tinh túy/nhiều bước suy luận, câu Đúng/Sai phân hóa cao.

Trả về DUY NHẤT JSON array dạng:
[{"idx":0,"level":"vd","qualityScore":90,"tier":"vip","reason":"Bài toán xác suất phả hệ nhiều bước"}]

Dữ liệu:
${JSON.stringify(compactInput)}`;

    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model || PARSER.DEFAULT_MODEL)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptText }] }],
          generationConfig: { temperature: 0.15, responseMimeType: 'application/json' }
        })
      });
      if (!resp.ok) return items;
      const data = await resp.json();
      const raw = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts
        ? data.candidates[0].content.parts.map(p => p.text || '').join('')
        : '';
      const arrMatch = raw.match(/\[[\s\S]*\]/);
      if (!arrMatch) return items;
      const parsed = JSON.parse(arrMatch[0]);
      if (!Array.isArray(parsed)) return items;

      const byIdx = new Map();
      parsed.forEach(r => {
        if (r && typeof r.idx === 'number') byIdx.set(r.idx, r);
      });

      return items.map((it, idx) => {
        const ai = byIdx.get(idx);
        if (!ai) return it;
        const lv = LEVEL_META[ai.level] ? ai.level : it.curation.level;
        const qScore = Number.isFinite(Number(ai.qualityScore)) ? Math.max(0, Math.min(100, Number(ai.qualityScore))) : it.curation.qualityScore;
        return {
          ...it,
          curation: {
            ...it.curation,
            level: lv,
            levelMeta: LEVEL_META[lv],
            qualityScore: qScore,
            aiReason: String(ai.reason || '').slice(0, 120),
            aiTierHint: ai.tier === 'vip' || ai.tier === 'basic' ? ai.tier : ''
          }
        };
      });
    } catch (e) {
      return items;
    }
  }

  /**
   * Phân tích & Đề xuất phân bổ theo Cách A:
   * - Kho Cơ bản: ~60% câu Biết-Hiểu + ~40% câu Vận dụng (trên tổng quy mô Bộ Cơ bản, tối ưu hóa từ nguồn sạch)
   * - Kho VIP: các câu Vận dụng cao (VDC) + ~60% câu Vận dụng phân hóa cao còn lại
   */
  async function analyzeAndDistribute({ sourceSets = [], existingPoolSets = [], topicId = 'all', grade = 0, useAi = false, apiKey = '', model = '' } = {}) {
    const BANK = window.APP_TEACHER_BANK;
    const rawItems = [];

    (sourceSets || []).forEach(setObj => {
      if (topicId && topicId !== 'all' && (setObj.topicId || 'review-hk1') !== topicId) return;
      if (grade && Number(setObj.grade || 12) !== Number(grade)) return;
      (setObj.questions || []).forEach(q => {
        rawItems.push({
          question: q,
          sourceSetId: setObj.id,
          sourceSetTitle: setObj.title || 'Bộ đề GV',
          sourceOwner: setObj.ownerName || setObj.ownerEmail || 'Giáo viên',
          topicId: setObj.topicId || 'review-hk1',
          grade: Number(setObj.grade) || 12
        });
      });
    });

    const dupExisting = [];
    (existingPoolSets || []).forEach(ps => {
      (ps.questions || []).forEach(q => dupExisting.push(q));
    });

    // Chống trùng lặp nội bộ + với kho nguồn chung hiện hành
    let dedupInput = rawItems.map(it => ({ ...it.question, __meta: it }));
    let duplicateRemoved = 0;
    if (BANK && BANK.analyzeDuplicates) {
      const dupRes = BANK.analyzeDuplicates(dedupInput, {
        topicId: topicId === 'all' ? 'curated_all' : topicId,
        builtinQuestions: dupExisting,
        extraSets: []
      });
      dedupInput = dupRes.questions.filter(q => {
        const isDup = q.dupInfo && (q.dupInfo.status === 'exact' || q.dupInfo.status === 'near');
        if (isDup) duplicateRemoved += 1;
        return !isDup;
      });
    }

    let analyzed = dedupInput.map(qWrap => {
      const meta = qWrap.__meta;
      const cleanQ = { ...qWrap };
      delete cleanQ.__meta;
      delete cleanQ.dupInfo;
      const curation = classifyQuestionCognitive(cleanQ);
      return {
        uid: `cur_${Math.random().toString(36).slice(2, 9)}`,
        question: cleanQ,
        sourceSetId: meta.sourceSetId,
        sourceSetTitle: meta.sourceSetTitle,
        sourceOwner: meta.sourceOwner,
        topicId: meta.topicId,
        grade: meta.grade,
        curation,
        selected: curation.hasAnswer && curation.qualityScore >= 65,
        assignedTier: 'basic'
      };
    });

    if (useAi && apiKey) {
      analyzed = await enrichWithGemini({
        apiKey,
        model,
        items: analyzed,
        topicLabel: topicId === 'all' ? 'Sinh học 12 đa chuyên đề' : topicId
      });
    }

    // Áp dụng đề xuất phân bổ theo Cách A:
    // Kho Cơ bản: các câu Biết/Hiểu + khoảng 40% lượng câu mức độ nhận thức cao hơn (Vận dụng vừa phải)
    // Kho VIP: các câu Vận dụng cao (VDC) + các câu Vận dụng chất lượng cao còn lại (~60%)
    const eligible = analyzed.filter(it => it.selected);
    const lowTier = eligible.filter(it => it.curation.level === 'biet' || it.curation.level === 'hieu');
    const highTier = eligible.filter(it => it.curation.level === 'vd' || it.curation.level === 'vdc');

    // Sắp xếp nhóm nhận thức cao: đặt câu Vận dụng vừa phải lên đầu cho Kho Cơ bản (40% cơ cấu), câu VDC tinh túy cho VIP
    const highSorted = highTier.slice().sort((a, b) => {
      const wDiff = LEVEL_META[a.curation.level].weight - LEVEL_META[b.curation.level].weight;
      if (wDiff !== 0) return wDiff;
      return a.curation.qualityScore - b.curation.qualityScore;
    });

    // Theo Cách A: nếu có L câu Biết/Hiểu -> số câu VD vào Cơ bản sao cho ~40% tổng Bộ Cơ bản (tức targetBasicHigh = round(L * 40 / 60)), nhưng không lấy quá 50% tổng số câu nhận thức cao để giữ VIP phong phú
    const targetByRatio = lowTier.length > 0 ? Math.round((lowTier.length * 40) / 60) : Math.floor(highSorted.length * 0.4);
    const capForBasicHigh = Math.min(highSorted.length, Math.max(highSorted.length > 1 ? 1 : 0, Math.min(targetByRatio, Math.round(highSorted.length * 0.45))));

    const basicHighIds = new Set(highSorted.slice(0, capForBasicHigh).map(x => x.uid));

    analyzed.forEach(it => {
      if (!it.selected) {
        it.assignedTier = 'excluded';
        return;
      }
      if (it.curation.level === 'biet' || it.curation.level === 'hieu') {
        // Nếu AI đánh giá rõ ràng câu hỏi quá phân hóa cho VIP thì vẫn tôn trọng gợi ý nếu muốn, mặc định về basic
        it.assignedTier = it.curation.aiTierHint === 'vip' ? 'vip' : 'basic';
      } else if (it.curation.level === 'vdc') {
        it.assignedTier = 'vip';
      } else {
        it.assignedTier = basicHighIds.has(it.uid) && it.curation.aiTierHint !== 'vip' ? 'basic' : 'vip';
      }
    });

    return {
      items: analyzed,
      duplicateRemoved,
      totalScanned: rawItems.length,
      summary: summarizeProposal(analyzed)
    };
  }

  function summarizeProposal(items) {
    const basic = (items || []).filter(i => i.selected && i.assignedTier === 'basic');
    const vip = (items || []).filter(i => i.selected && i.assignedTier === 'vip');
    const excluded = (items || []).filter(i => !i.selected || i.assignedTier === 'excluded');

    const basicLow = basic.filter(i => i.curation.level === 'biet' || i.curation.level === 'hieu').length;
    const basicHigh = basic.length - basicLow;
    const basicHighPct = basic.length > 0 ? Math.round((basicHigh / basic.length) * 100) : 0;

    return {
      basicCount: basic.length,
      basicLowCount: basicLow,
      basicHighCount: basicHigh,
      basicHighPct,
      vipCount: vip.length,
      excludedCount: excluded.length
    };
  }

  return {
    LEVEL_META,
    classifyQuestionCognitive,
    analyzeAndDistribute,
    summarizeProposal
  };
})();
