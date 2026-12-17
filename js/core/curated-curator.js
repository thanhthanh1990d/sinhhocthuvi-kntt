/**
 * Bộ phân tích & đề xuất phân bổ Kho Nguồn Chung 2 cấp (Cơ bản vs Tài nguyên cấp cao):
 * - Kết hợp Heuristic GDPT 2018 (miễn phí tại chỗ) + tùy chọn Gemini AI (Hybrid).
 * - Tự động lọc câu trùng lặp (qua APP_TEACHER_BANK), chấm điểm chất lượng (0-100),
 *   phân loại 4 mức độ nhận thức: Biết / Hiểu / Vận dụng (VD) / Vận dụng cao (VDC).
 * - Đề xuất phân bổ theo Cách A:
 *     + Kho Cơ bản: ~60% câu Biết-Hiểu + ~40% câu Vận dụng (nền tảng vững + nhận thức vừa phải)
 *     + Kho tài nguyên cấp cao: ~60% câu Vận dụng cao hơn & toàn bộ câu VDC tinh túy chất lượng cao
 * - Hỗ trợ cơ chế Trao đổi câu hỏi 1:1 giữa kho riêng Giáo viên và Kho tài nguyên cấp cao.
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
    return /\b(tính|tỉ lệ|xác suất|phần trăm|tần số|chu kì|liên kết hydrogen|chiều dài|nm|å|angstrom|kilobase|f\s*=|p\s*=|q\s*=|aa\s*=|hoán vị|lai phân tích|phả hệ|f1|f2|cặp vợ chồng|sinh con)\b/i.test(t)
      || /\d+\s*(%|nu|nucleotide|bp|cặp|bộ ba|amino acid|aa|cá thể|thế hệ|kcal)/i.test(t);
  }

  function hasHighCognitiveSignals(text, q) {
    const t = String(text || '').toLowerCase();
    let hits = 0;
    if (/(giả sử|biện luận|tổ hợp|tính xác suất|ít nhất một|không mắc|sinh đứa con|mang hai cặp|tương tác|liên kết giới tính|từ 2 cặp|đột biến dịch khung|đa bội|tứ bội)/i.test(t)) hits += 2;
    if (/(bảng sau|sơ đồ sau|thí nghiệm sau|kết luận nào sau đây đúng nhất)/i.test(t)) hits += 1;
    if (q && q.type === 'tf' && Array.isArray(q.statements) && q.statements.length >= 4 && hasNumericProblemSignals(t)) hits += 1;
    if (String(q && q.question || '').length >= 260 && hasNumericProblemSignals(t)) hits += 1;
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

    let level = 'biet';
    const highHits = hasHighCognitiveSignals(combined, q);
    const hasNum = hasNumericProblemSignals(combined);
    const lowerStem = stem.toLowerCase();
    const isMultiClause = /\(1\).*\(2\)/.test(stem) || (q && q.type === 'tf') || /(bao nhiêu phát biểu|bao nhiêu nhận định|bao nhiêu bằng chứng|vì sao|giải thích|phân biệt|khác nhau|nguyên nhân|ý nghĩa)/i.test(lowerStem);

    if (highHits >= 3) {
      level = 'vdc';
    } else if (highHits >= 1 || hasNum) {
      level = 'vd';
    } else if (isMultiClause || stem.length >= 135) {
      level = 'hieu';
    } else {
      level = 'biet';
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

  function normalizeStemHash(text) {
    const clean = String(text || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]/g, '');
    let h = 2166136261;
    for (let i = 0; i < clean.length; i += 1) {
      h ^= clean.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36);
  }

  async function synthesizeEquivalentWithGemini({ apiKey, model, question, topicId, grade, levelMeta }) {
    const PARSER = window.HK1_PARSER;
    if (!PARSER || !apiKey) return null;
    const qType = question && question.type ? question.type : 'mcq';
    const topicNames = {
      molecular: 'Di truyền học phân tử',
      inheritance: 'Nhiễm sắc thể & Quy luật di truyền',
      population: 'Di truyền học quần thể',
      pedigree: 'Di truyền học người & Phả hệ',
      evolution: 'Tiến hóa',
      ecology: 'Sinh thái học',
      'review-hk1': 'Ôn tập Sinh học (KNTT)'
    };
    const topicName = topicNames[topicId] || 'Sinh học 12 (Kết nối tri thức)';
    const typeRule = qType === 'tf'
      ? 'Dạng Đúng/Sai gồm 4 mệnh đề a, b, c, d: {"type":"tf","question":"...","statements":[{"text":"...","answer":true,"explain":"..."},...],"explanation":"..."}'
      : (qType === 'short'
        ? 'Dạng Trả lời ngắn (đáp án là một con số): {"type":"short","question":"...","answer":12,"explanation":"..."}'
        : 'Dạng Trắc nghiệm 4 lựa chọn A/B/C/D: {"type":"mcq","question":"...","options":["...","...","...","..."],"answer":0,"explanation":"..."}');

    const promptText = `Bạn là chuyên gia biên soạn đề thi Sinh học THPT (SGK Kết nối tri thức với cuộc sống).
Hãy sáng tạo MỘT câu hỏi MỚI HOÀN TOÀN (không lặp lại ngữ liệu đề mẫu) có chất lượng sư phạm và mức độ nhận thức TƯƠNG ĐƯƠNG với câu hỏi tham chiếu sau:
- Chuyên đề: ${topicName} (Khối ${grade || 12})
- Mức độ nhận thức: ${levelMeta ? levelMeta.label : 'Vận dụng'}
- Định dạng yêu cầu: ${typeRule}
- Câu tham chiếu (chỉ để tham khảo độ khó, KHÔNG chép lại): "${String(question && question.question || '').slice(0, 220)}"

Trả về DUY NHẤT 1 đối tượng JSON hợp lệ (không thêm markdown).`;

    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model || PARSER.DEFAULT_MODEL)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptText }] }],
          generationConfig: { temperature: 0.65, responseMimeType: 'application/json' }
        })
      });
      if (!resp.ok) return null;
      const data = await resp.json();
      const raw = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts
        ? data.candidates[0].content.parts.map(p => p.text || '').join('')
        : '';
      const objMatch = raw.match(/\{[\s\S]*\}/);
      if (!objMatch) return null;
      const q = JSON.parse(objMatch[0]);
      if (!q || !q.question) return null;
      q.type = qType;
      q.topic = topicId || 'review-hk1';
      return q;
    } catch (e) {
      return null;
    }
  }

  function buildLocalEquivalentQuestion({ topicId, grade, level, qType, excludeSet }) {
    const BANK = window.APP_TEACHER_BANK;
    const isExcluded = (cand) => {
      if (!cand || !cand.question) return true;
      if (BANK && BANK.analyzeDuplicates && excludeSet && excludeSet.length) {
        const res = BANK.analyzeDuplicates([cand], { topicId: topicId || 'ex', builtinQuestions: excludeSet, extraSets: [] });
        const d = res.questions[0] && res.questions[0].dupInfo;
        if (d && (d.status === 'exact' || d.status === 'near')) return true;
      }
      return false;
    };

    const seedNum = Math.floor(Math.random() * 900) + 100;
    const g = Number(grade) || 12;
    const aPairs = [180, 240, 300, 360, 420][seedNum % 5];
    const gPairs = [220, 260, 340, 400, 480][(seedNum >> 1) % 5];
    const totalNu = (aPairs + gPairs) * 2;
    const totalH = 2 * aPairs + 3 * gPairs;

    const templates = [
      {
        grade: 10,
        topic: 'review-hk1',
        type: 'mcq',
        level: 'th',
        question: `Trong cơ chế truyền tin giữa các tế bào ở cơ thể đa bào, tế bào đích tiếp nhận thông tin từ phân tử tín hiệu nhờ cấu trúc nào sau đây?`,
        options: [
          'Thụ thể đặc hiệu trên màng sinh chất hoặc trong tế bào chất.',
          'Kênh protein vận chuyển thụ động các ion qua màng.',
          'Bơm Na+/K+ sử dụng năng lượng ATP.',
          'Lớp kép phospholipid của màng tế bào.'
        ],
        answer: 0,
        explanation: 'Tế bào đích chỉ đáp ứng với tín hiệu khi có thụ thể đặc hiệu gắn kết với phân tử tín hiệu.'
      },
      {
        grade: 10,
        topic: 'review-hk1',
        type: 'mcq',
        level: 'vd',
        question: `Một tế bào sinh dưỡng có bộ NST 2n = 24 đang ở kì sau của nguyên phân. Số NST đơn và số tâm động có trong tế bào tại thời điểm này lần lượt là bao nhiêu?`,
        options: [
          '48 NST đơn và 48 tâm động.',
          '24 NST đơn và 24 tâm động.',
          '48 NST kép và 24 tâm động.',
          '24 NST kép và 48 tâm động.'
        ],
        answer: 0,
        explanation: 'Ở kì sau nguyên phân, các chromatid tách nhau ở tâm động thành 4n = 48 NST đơn, tương ứng 48 tâm động.'
      },
      {
        grade: 11,
        topic: 'review-hk1',
        type: 'mcq',
        level: 'th',
        question: `Trong chu kì hoạt động của tim người trưởng thành (75 nhịp/phút), pha nào chiếm thời gian dài nhất giúp tim được nghỉ ngơi và hồi phục?`,
        options: [
          'Pha dãn chung (0,4 giây).',
          'Pha co tâm nhĩ (0,1 giây).',
          'Pha co tâm thất (0,3 giây).',
          'Pha đóng van bán nguyệt (0,05 giây).'
        ],
        answer: 0,
        explanation: 'Chu kì tim 0,8 giây gồm: co nhĩ (0,1s) → co thất (0,3s) → dãn chung (0,4s).'
      },
      {
        grade: 11,
        topic: 'review-hk1',
        type: 'mcq',
        level: 'vd',
        question: `Vì sao ở cá xương, dòng nước chảy qua mang ngược chiều với dòng máu chảy trong mao mạch mang?`,
        options: [
          'Giúp duy trì sự chênh lệch phân áp O2 giữa nước và máu, tối ưu hóa hiệu quả trao đổi khí.',
          'Giúp tăng tốc độ lưu thông máu trong động mạch chủ.',
          'Giúp cá tiết kiệm năng lượng khi đóng mở nắp mang.',
          'Giúp ngăn cản CO2 khuếch tán từ máu ra môi trường nước.'
        ],
        answer: 0,
        explanation: 'Cơ chế trao đổi khí ngược dòng giúp hiệu suất hấp thụ O2 từ nước đạt tới ~80%.'
      },
      {
        topic: 'molecular',
        type: 'short',
        level: 'vd',
        question: `[Đề xuất cấp cao #${seedNum}] Một đoạn phân tử DNA mạch kép ở sinh vật nhân sơ có ${aPairs} cặp nucleotide loại A-T và ${gPairs} cặp nucleotide loại G-C. Tổng số liên kết hydrogen của đoạn DNA này là bao nhiêu?`,
        answer: totalH,
        explanation: `Số liên kết hydrogen H = 2A + 3G = 2×${aPairs} + 3×${gPairs} = ${totalH} (Tổng N = ${totalNu} nucleotide).`
      },
      {
        grade: 10,
        topic: 'review-hk1',
        type: 'mcq',
        level: 'th',
        question: `Trong cơ chế truyền tin giữa các tế bào ở cơ thể đa bào, tế bào đích tiếp nhận thông tin từ phân tử tín hiệu nhờ cấu trúc nào sau đây?`,
        options: [
          'Thụ thể đặc hiệu trên màng sinh chất hoặc trong tế bào chất.',
          'Kênh protein vận chuyển thụ động các ion qua màng.',
          'Bơm Na+/K+ sử dụng năng lượng ATP.',
          'Lớp kép phospholipid của màng tế bào.'
        ],
        answer: 0,
        explanation: 'Tế bào đích chỉ đáp ứng với tín hiệu khi có thụ thể đặc hiệu gắn kết với phân tử tín hiệu.'
      },
      {
        grade: 10,
        topic: 'review-hk1',
        type: 'mcq',
        level: 'vd',
        question: `Một tế bào sinh dưỡng có bộ NST 2n = 24 đang ở kì sau của nguyên phân. Số NST đơn và số tâm động có trong tế bào tại thời điểm này lần lượt là bao nhiêu?`,
        options: [
          '48 NST đơn và 48 tâm động.',
          '24 NST đơn và 24 tâm động.',
          '48 NST kép và 24 tâm động.',
          '24 NST kép và 48 tâm động.'
        ],
        answer: 0,
        explanation: 'Ở kì sau nguyên phân, các chromatid tách nhau ở tâm động thành 4n = 48 NST đơn, tương ứng 48 tâm động.'
      },
      {
        grade: 11,
        topic: 'review-hk1',
        type: 'mcq',
        level: 'th',
        question: `Trong chu kì hoạt động của tim người trưởng thành (75 nhịp/phút), pha nào chiếm thời gian dài nhất giúp tim được nghỉ ngơi và hồi phục?`,
        options: [
          'Pha dãn chung (0,4 giây).',
          'Pha co tâm nhĩ (0,1 giây).',
          'Pha co tâm thất (0,3 giây).',
          'Pha đóng van bán nguyệt (0,05 giây).'
        ],
        answer: 0,
        explanation: 'Chu kì tim 0,8 giây gồm: co nhĩ (0,1s) → co thất (0,3s) → dãn chung (0,4s).'
      },
      {
        grade: 11,
        topic: 'review-hk1',
        type: 'mcq',
        level: 'vd',
        question: `Vì sao ở cá xương, dòng nước chảy qua mang ngược chiều với dòng máu chảy trong mao mạch mang?`,
        options: [
          'Giúp duy trì sự chênh lệch phân áp O2 giữa nước và máu, tối ưu hóa hiệu quả trao đổi khí.',
          'Giúp tăng tốc độ lưu thông máu trong động mạch chủ.',
          'Giúp cá tiết kiệm năng lượng khi đóng mở nắp mang.',
          'Giúp ngăn cản CO2 khuếch tán từ máu ra môi trường nước.'
        ],
        answer: 0,
        explanation: 'Cơ chế trao đổi khí ngược dòng giúp hiệu suất hấp thụ O2 từ nước đạt tới ~80%.'
      },
      {
        topic: 'molecular',
        type: 'mcq',
        level: 'vdc',
        question: `[Đề xuất cấp cao #${seedNum}] Ở vi khuẩn E. coli, một đột biến làm vùng vận hành (O) của Operon lac mất khả năng liên kết với protein ức chế. Trong môi trường không có lactose, phát biểu nào sau đây đúng?`,
        options: [
          'Các gene cấu trúc lacZ, lacY, lacA vẫn được phiên mã liên tục.',
          'Protein ức chế bám chặt vào vùng khởi động P ngăn cản phiên mã.',
          'RNA polymerase không thể trượt qua vùng mã hóa của gene lacZ.',
          'Operon lac bị bất hoạt hoàn toàn ngay cả khi bổ sung lactose.'
        ],
        answer: 0,
        explanation: 'Khi vùng O mất khả năng gắn protein ức chế, RNA polymerase luôn khởi động phiên mã các gene cấu trúc ngay cả khi không có lactose.'
      },
      {
        topic: 'population',
        type: 'short',
        level: 'vd',
        question: `[Đề xuất cấp cao #${seedNum}] Một quần thể thực vật tự thụ phấn có cấu trúc di truyền ở thế hệ xuất phát (P): 0,4 AA : 0,4 Aa : 0,2 aa. Theo lí thuyết, tỉ lệ kiểu gene đồng hợp lặn (aa) ở thế hệ F2 là bao nhiêu phần trăm (%)?`,
        answer: 35,
        explanation: 'Sau 2 thế hệ tự thụ phấn, Aa còn 0,4 × (1/2)^2 = 0,1. Tỉ lệ aa = 0,2 + (0,4 - 0,1)/2 = 0,35 = 35%.'
      },
      {
        topic: 'inheritance',
        type: 'tf',
        level: 'vdc',
        question: `[Đề xuất cấp cao #${seedNum}] Ở một loài thực vật, xét phép lai P: AaBb × AaBb, biết các gene phân li độc lập, trội hoàn toàn và không có đột biến. Các nhận định sau đây về F1 đúng hay sai?`,
        statements: [
          { text: 'Tỉ lệ kiểu hình mang 2 tính trạng trội ở F1 chiếm 56,25%.', answer: true, explain: '3/4 × 3/4 = 9/16 = 56,25%.' },
          { text: 'Trong số các cá thể mang 2 tính trạng trội, tỉ lệ cá thể thuần chủng chiếm 1/9.', answer: true, explain: 'AABB = 1/16 trong tổng 9/16 A-B- nên chiếm 1/9.' },
          { text: 'F1 có tối đa 9 loại kiểu gene và 4 loại kiểu hình.', answer: true, explain: '3 × 3 = 9 kiểu gene; 2 × 2 = 4 kiểu hình.' },
          { text: 'Cá thể có kiểu gene dị hợp 1 cặp chiếm tỉ lệ 25%.', answer: false, explain: 'Dị hợp 1 cặp = AABb + AaBB + Aabb + aaBb = 4/16 + 4/16? Thực tế: 2×(1/4×1/2) + 2×(1/4×1/2) = 4/16 + 4/16 = 8/16 = 50%.' }
        ],
        explanation: 'Áp dụng quy luật phân li độc lập của Mendel cho 2 cặp gene dị hợp.'
      },
      {
        topic: 'ecology',
        type: 'mcq',
        level: 'vd',
        question: `[Đề xuất cấp cao #${seedNum}] Trong một hệ sinh thái đồng cỏ, hiệu suất sinh thái của sinh vật tiêu thụ bậc 1 là 10% và của sinh vật tiêu thụ bậc 2 là 12%. Nếu sản lượng sinh vật sản xuất đạt 50.000 kcal, năng lượng tích lũy ở sinh vật tiêu thụ bậc 2 là bao nhiêu?`,
        options: ['600 kcal', '5.000 kcal', '6.000 kcal', '500 kcal'],
        answer: 0,
        explanation: 'Bậc 2 = 50.000 × 10% = 5.000 kcal; Bậc 3 (tiêu thụ bậc 2) = 5.000 × 12% = 600 kcal.'
      }
    ];

    const pool = templates.filter(t => (!topicId || t.topic === topicId) && (!qType || t.type === qType));
    const ordered = pool.length ? pool : templates.filter(t => !topicId || t.topic === topicId).concat(templates);
    for (let i = 0; i < ordered.length; i += 1) {
      if (!isExcluded(ordered[i])) {
        return { ...ordered[i], grade: g, exchangedGenerated: true };
      }
    }
    return { ...ordered[0], grade: g, exchangedGenerated: true };
  }

  /**
   * Cơ chế Trao đổi câu hỏi 1:1 với Kho tài nguyên cấp cao:
   * - Kiểm tra chất lượng + mức độ nhận thức + chống trùng lặp với Kho tài nguyên cấp cao.
   * - Tìm câu tương đương trong Kho tài nguyên cấp cao; nếu chưa có sẽ phân tích & tạo câu tương đương.
   */
  async function evaluateAndExchangeQuestion({
    question,
    topicId = 'review-hk1',
    grade = 12,
    teacherSetQuestions = [],
    vipPoolSets = [],
    vipCatalogHashes = [],
    apiKey = '',
    model = ''
  } = {}) {
    const BANK = window.APP_TEACHER_BANK;
    if (!question || !String(question.question || '').trim()) {
      return { ok: false, error: 'Câu hỏi không hợp lệ hoặc bị trống.' };
    }

    const curation = classifyQuestionCognitive(question);
    if (!curation.hasAnswer || curation.qualityScore < 65) {
      return {
        ok: false,
        audit: curation,
        error: `Câu hỏi chưa đạt chuẩn trao đổi (Điểm CL: ${curation.qualityScore}/100). Lý do: ${(curation.qualityReasons || []).join('; ') || 'Thiếu đáp án/giải thích'}.`
      };
    }

    // Kiểm tra trùng lặp với Kho tài nguyên cấp cao (qua tập đề đọc được + stemHashes công khai)
    const stemHash = normalizeStemHash(question.question);
    if (Array.isArray(vipCatalogHashes) && vipCatalogHashes.includes(stemHash)) {
      return {
        ok: false,
        audit: curation,
        error: 'Câu hỏi này đã có trong Kho tài nguyên cấp cao. Vui lòng chọn một câu hỏi mới khác từ kho riêng của bạn!'
      };
    }

    const vipQuestions = [];
    (vipPoolSets || []).forEach(ps => {
      if (grade && ps.grade && Number(ps.grade) !== Number(grade)) return;
      (ps.questions || []).forEach(q => vipQuestions.push({ ...q, __setTitle: ps.title, __topicId: ps.topicId || topicId }));
    });

    if (BANK && BANK.analyzeDuplicates && vipQuestions.length) {
      const dupRes = BANK.analyzeDuplicates([question], {
        topicId: `vip_ex_${topicId}`,
        builtinQuestions: vipQuestions,
        extraSets: []
      });
      const d = dupRes.questions[0] && dupRes.questions[0].dupInfo;
      if (d && (d.status === 'exact' || d.status === 'near')) {
        return {
          ok: false,
          audit: curation,
          error: 'Câu hỏi này trùng hoặc gần giống câu đã có trong Kho tài nguyên cấp cao. Hãy chọn câu khác để trao đổi!'
        };
      }
    }

    // 1. Tìm câu tương đương từ Kho tài nguyên cấp cao (cùng chuyên đề + mức độ tương đương, chưa có trong kho GV)
    const excludeTeacherQs = Array.isArray(teacherSetQuestions) ? teacherSetQuestions : [];
    const targetWeight = curation.levelMeta.weight;
    const isInTeacherSet = (cand) => {
      if (!BANK || !BANK.analyzeDuplicates || !excludeTeacherQs.length) return false;
      const r = BANK.analyzeDuplicates([cand], { topicId: `ex_chk_${topicId}`, builtinQuestions: excludeTeacherQs, extraSets: [] });
      const d = r.questions[0] && r.questions[0].dupInfo;
      return Boolean(d && (d.status === 'exact' || d.status === 'near'));
    };

    const candidates = vipQuestions
      .filter(q => (q.__topicId === topicId || topicId === 'review-hk1') && !isInTeacherSet(q))
      .map(q => {
        const c = classifyQuestionCognitive(q);
        return { q, diff: Math.abs(c.levelMeta.weight - targetWeight), score: c.qualityScore };
      })
      .sort((a, b) => (a.diff - b.diff) || (b.score - a.score));

    if (candidates.length > 0 && candidates[0].diff <= 1) {
      const picked = { ...candidates[0].q };
      delete picked.__setTitle;
      delete picked.__topicId;
      return {
        ok: true,
        sourceType: 'vip_pool',
        sourceLabel: 'Trích xuất trực tiếp từ Kho tài nguyên cấp cao',
        audit: curation,
        receivedQuestion: picked
      };
    }

    // 2. Nếu Kho cấp cao chưa có câu phù hợp -> Phân tích & tạo câu mới chất lượng tương đương
    if (apiKey) {
      const aiQ = await synthesizeEquivalentWithGemini({
        apiKey,
        model,
        question,
        topicId,
        grade,
        levelMeta: curation.levelMeta
      });
      if (aiQ && !isInTeacherSet(aiQ)) {
        return {
          ok: true,
          sourceType: 'ai_synthesized',
          sourceLabel: 'Kho cấp cao chưa có câu khớp → AI phân tích & biên soạn câu tương đương',
          audit: curation,
          receivedQuestion: aiQ
        };
      }
    }

    const fallbackQ = buildLocalEquivalentQuestion({
      topicId,
      grade,
      level: curation.level,
      qType: question.type || 'mcq',
      excludeSet: excludeTeacherQs
    });
    return {
      ok: true,
      sourceType: 'curated_synthesized',
      sourceLabel: 'Hệ thống phân tích & tạo câu hỏi tương đương chuẩn KNTT',
      audit: curation,
      receivedQuestion: fallbackQ
    };
  }

  /**
   * Trao đổi hàng loạt (N câu hỏi cùng lúc, VD 15 câu -> tìm 15 câu tương ứng).
   * Trả về danh sách các cặp { index, ok, error, contributedQuestion, receivedQuestion, sourceType, sourceLabel, audit, accepted }
   */
  async function evaluateAndPrepareBatchExchange({
    questions = [],
    topicId = 'review-hk1',
    grade = 12,
    teacherSetQuestions = [],
    vipPoolSets = [],
    vipCatalogHashes = [],
    apiKey = '',
    model = ''
  } = {}) {
    const runningExclude = Array.isArray(teacherSetQuestions) ? teacherSetQuestions.slice() : [];
    const results = [];
    for (let i = 0; i < questions.length; i += 1) {
      const q = questions[i];
      const res = await evaluateAndExchangeQuestion({
        question: q,
        topicId,
        grade,
        teacherSetQuestions: runningExclude,
        vipPoolSets,
        vipCatalogHashes,
        apiKey,
        model
      });
      if (res.ok && res.receivedQuestion) {
        runningExclude.push(res.receivedQuestion);
        results.push({
          uid: `pair_${i}_${Math.random().toString(36).slice(2, 6)}`,
          ok: true,
          accepted: true,
          contributedQuestion: q,
          receivedQuestion: res.receivedQuestion,
          sourceType: res.sourceType,
          sourceLabel: res.sourceLabel,
          audit: res.audit
        });
      } else {
        results.push({
          uid: `pair_${i}_${Math.random().toString(36).slice(2, 6)}`,
          ok: false,
          accepted: false,
          contributedQuestion: q,
          error: res.error || 'Không đủ điều kiện trao đổi.',
          audit: res.audit || null
        });
      }
    }
    return results;
  }

  return {
    LEVEL_META,
    classifyQuestionCognitive,
    analyzeAndDistribute,
    summarizeProposal,
    normalizeStemHash,
    evaluateAndExchangeQuestion,
    evaluateAndPrepareBatchExchange
  };
})();
