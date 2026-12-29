/**
 * Mô-đun Chuyên đề 7: Ôn tập cuối kỳ I — Sinh học 10, 11, 12 (Kết nối tri thức với cuộc sống).
 * Bao gồm:
 *  - Chuyển đổi 3 khối (Khối 10 • Khối 11 • Khối 12 KNTT) ngay đầu trang.
 *  - Tab 1: Luyện tập theo chương & 3 dạng (MCQ, Đúng/Sai 4 ý, Trả lời ngắn số) + Bảng nhảy câu bên phải (PC).
 *  - Tab 2: Luyện đề / Thi thử với Cấu trúc đề tùy biến theo khối/trường + Đồng hồ nổi khi cuộn + Khung tổng hợp đáp án theo câu bên phải (PC).
 *  - Tab 3: AI Studio & Tải đề cương (Word .docx bắt tô đỏ/gạch chân, PDF, Copy-Paste + Gemini AI theo đúng khối).
 *  - Tab 4: Kho Bộ đề cá nhân, Chia sẻ QR cho học sinh & Kho nguồn chung (Quản trị lythanhthanh1990d@gmail.com).
 */
(function () {
  const PARSER = window.HK1_PARSER;
  const TOPICS = window.APP_TOPICS;
  const CLOUD = window.APP_CLOUD;
  if (!PARSER || !TOPICS || !window.HK1_BANK) return;

  const LOCAL_SETS_KEY = 'sh12_hk1_custom_sets_v1';
  const GRADE_CFG_KEY = 'sh12_hk1_grade_exam_cfg_v1';
  const $ = id => document.getElementById(id);

  const GRADE_META = {
    10: {
      grade: 10,
      icon: '📗',
      short: 'Khối 10',
      label: 'Sinh học 10 (KNTT)',
      scopeBadge: 'Chương 1 • 2 • 3',
      scopeDesc: 'Thành phần hóa học, Cấu trúc tế bào & Chuyển hóa năng lượng',
      defaultPreset: 'cv7991_25'
    },
    11: {
      grade: 11,
      icon: '📘',
      short: 'Khối 11',
      label: 'Sinh học 11 (KNTT)',
      scopeBadge: 'Chương 1 • 2',
      scopeDesc: 'Trao đổi chất & Năng lượng (TV/ĐV) và Cảm ứng ở sinh vật',
      defaultPreset: 'cv7991_25'
    },
    12: {
      grade: 12,
      icon: '📙',
      short: 'Khối 12',
      label: 'Sinh học 12 (KNTT)',
      scopeBadge: 'Chương 1 • 2 • 3',
      scopeDesc: 'Di truyền phân tử, NST & Quy luật di truyền, Quần thể & Phả hệ',
      defaultPreset: 'std28'
    }
  };

  const EXAM_PRESETS = {
    std28: {
      id: 'std28',
      label: '🎯 Chuẩn TN THPT 2025 (18 TN + 4 Đ/S + 6 Số = 28 câu • 45 phút)',
      mcqCount: 18, mcqPts: 0.25,
      tfCount: 4, tfPts: 1.0,
      shortCount: 6, shortPts: 0.25,
      durationMin: 45,
      essayNotePts: 0
    },
    cv7991_25: {
      id: 'cv7991_25',
      label: '📘 Mẫu Khối 10–11 (16 TN + 3 Đ/S + 6 Số = 25 câu • 45 phút • 10đ)',
      mcqCount: 16, mcqPts: 0.25,
      tfCount: 3, tfPts: 1.0,
      shortCount: 6, shortPts: 0.5,
      durationMin: 45,
      essayNotePts: 0
    },
    school_7_3: {
      id: 'school_7_3',
      label: '🏫 Trường thi 7đ Trắc nghiệm + 3đ Tự luận giấy (12 TN + 2 Đ/S + 4 Số = 7,0đ)',
      mcqCount: 12, mcqPts: 0.25,
      tfCount: 2, tfPts: 1.0,
      shortCount: 4, shortPts: 0.5,
      durationMin: 35,
      essayNotePts: 3
    },
    classic_28_2: {
      id: 'classic_28_2',
      label: '📝 Mẫu 70% TN + 30% Đúng/Sai (28 TN + 3 Đ/S + 0 Số)',
      mcqCount: 28, mcqPts: 0.25,
      tfCount: 3, tfPts: 1.0,
      shortCount: 0, shortPts: 0.25,
      durationMin: 45,
      essayNotePts: 0
    },
    pure_mcq: {
      id: 'pure_mcq',
      label: '📋 100% Trắc nghiệm 4 lựa chọn (tối đa 40 câu)',
      mcqCount: 40, mcqPts: 0.25,
      tfCount: 0, tfPts: 1.0,
      shortCount: 0, shortPts: 0.25,
      durationMin: 45,
      essayNotePts: 0
    },
    quick12: {
      id: 'quick12',
      label: '⚡ Đề ôn nhanh (6 TN + 2 Đ/S + 4 Số = 12 câu • 15 phút)',
      mcqCount: 6, mcqPts: 0.25,
      tfCount: 2, tfPts: 1.0,
      shortCount: 4, shortPts: 0.5,
      durationMin: 15,
      essayNotePts: 0
    },
    custom: {
      id: 'custom',
      label: '⚙️ Tự tùy biến cấu trúc & điểm theo trường đang dạy...',
      mcqCount: 16, mcqPts: 0.25,
      tfCount: 3, tfPts: 1.0,
      shortCount: 4, shortPts: 0.5,
      durationMin: 45,
      essayNotePts: 0
    }
  };

  let shellCtx = null;
  let mountContainer = null;
  let examTimerId = null;

  const savedGradeConfigs = loadGradeConfigs();

  function getBankForGrade(grade) {
    const g = Number(grade) || 12;
    if (g === 10 && window.HK1_BANK_10) return window.HK1_BANK_10;
    if (g === 11 && window.HK1_BANK_11) return window.HK1_BANK_11;
    return window.HK1_BANK;
  }

  function loadGradeConfigs() {
    try {
      const raw = localStorage.getItem(GRADE_CFG_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function saveGradeConfigs() {
    try {
      localStorage.setItem(GRADE_CFG_KEY, JSON.stringify(savedGradeConfigs));
    } catch (e) {}
  }

  function getDefaultChapterWeights(grade) {
    const g = Number(grade) || 12;
    if (g === 11) return { 1: 50, 2: 50 };
    return { 1: 35, 2: 35, 3: 30 };
  }

  function getDefaultConfigForGrade(grade) {
    const g = Number(grade) || 12;
    const presetKey = (GRADE_META[g] && GRADE_META[g].defaultPreset) || 'std28';
    const base = EXAM_PRESETS[presetKey] || EXAM_PRESETS.std28;
    const saved = savedGradeConfigs[String(g)];
    const defLabel = `ĐỀ KIỂM TRA CUỐI HỌC KÌ I — SINH HỌC ${g}`;
    if (saved && typeof saved === 'object') {
      return {
        preset: saved.preset || presetKey,
        schoolName: String(saved.schoolName || ''),
        examLabel: String(saved.examLabel || defLabel),
        outlinePct: clampInt(saved.outlinePct, 0, 100, 0),
        mcqCount: clampInt(saved.mcqCount, 0, 100, base.mcqCount),
        mcqPts: clampNum(saved.mcqPts, 0.05, 5, base.mcqPts),
        tfCount: clampInt(saved.tfCount, 0, 30, base.tfCount),
        tfPts: clampNum(saved.tfPts, 0.1, 5, base.tfPts),
        shortCount: clampInt(saved.shortCount, 0, 40, base.shortCount),
        shortPts: clampNum(saved.shortPts, 0.05, 5, base.shortPts),
        durationMin: clampInt(saved.durationMin, 5, 180, base.durationMin),
        essayNotePts: clampNum(saved.essayNotePts, 0, 10, base.essayNotePts || 0),
        essayCount: clampInt(saved.essayCount, 0, 15, base.essayCount || 0),
        cogWeights: saved.cogWeights && typeof saved.cogWeights === 'object'
          ? { nb: clampInt(saved.cogWeights.nb, 0, 100, 40), th: clampInt(saved.cogWeights.th, 0, 100, 30), vd: clampInt(saved.cogWeights.vd, 0, 100, 30) }
          : { nb: 40, th: 30, vd: 30 },
        outsideCogMode: saved.outsideCogMode === 'custom' ? 'custom' : 'same',
        outsideCogWeights: saved.outsideCogWeights && typeof saved.outsideCogWeights === 'object'
          ? { nb: clampInt(saved.outsideCogWeights.nb, 0, 100, 0), th: clampInt(saved.outsideCogWeights.th, 0, 100, 50), vd: clampInt(saved.outsideCogWeights.vd, 0, 100, 50) }
          : { nb: 0, th: 50, vd: 50 },
        chapterWeights: saved.chapterWeights && typeof saved.chapterWeights === 'object'
          ? { ...getDefaultChapterWeights(g), ...saved.chapterWeights }
          : getDefaultChapterWeights(g)
      };
    }
    return {
      preset: presetKey,
      schoolName: '',
      examLabel: defLabel,
      outlinePct: 0,
      mcqCount: base.mcqCount,
      mcqPts: base.mcqPts,
      tfCount: base.tfCount,
      tfPts: base.tfPts,
      shortCount: base.shortCount,
      shortPts: base.shortPts,
      durationMin: base.durationMin,
      essayNotePts: base.essayNotePts || 0,
      essayCount: base.essayCount || 0,
      cogWeights: { nb: 40, th: 30, vd: 30 },
      outsideCogMode: 'same',
      outsideCogWeights: { nb: 0, th: 50, vd: 50 },
      chapterWeights: getDefaultChapterWeights(g)
    };
  }

  function clampInt(val, min, max, fallback) {
    const n = Math.round(Number(val));
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, n));
  }

  function clampNum(val, min, max, fallback) {
    const n = Number(String(val ?? '').replace(',', '.'));
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, Math.round(n * 100) / 100));
  }

  const initialGradeCfg = getDefaultConfigForGrade(12);

  const state = {
    activeGrade: 12, // 10 | 11 | 12
    activeSubtab: 'exam', // 'exam' | 'practice' | 'curated' | 'studio' | 'library'
    // Tab 1 filters & answers
    filterChapter: 'all',
    filterType: 'all',
    activeSetId: 'builtin',
    sharedSetLoadError: null,
    matrixPracticePool: null,
    matrixPracticeKey: '',
    matrixPracticeNonce: 0,
    lockedAssignMode: 'both',
    practiceAnswers: {},

    // Tab 2 Exam Simulator + Teacher 3-Step Exam Designer
    exam: {
      phase: 'setup',     // 'setup' | 'running' | 'finished'
      preset: initialGradeCfg.preset,
      sourceSetId: 'builtin',
      config: { ...initialGradeCfg },
      questions: [],
      answers: {},
      durationSec: initialGradeCfg.durationMin * 60,
      timeLeft: 0,
      startedAt: 0,
      finishedAt: 0,
      scoreReport: null,
      onlyUnansweredFilter: false,
      designerStep: 1,
      schoolName: initialGradeCfg.schoolName || '',
      examLabel: initialGradeCfg.examLabel || '',
      outlineSetId: '',
      outlinePct: initialGradeCfg.outlinePct || 0,
      extraPoolId: 'builtin',
      cogWeights: { ...initialGradeCfg.cogWeights },
      outsideCogMode: initialGradeCfg.outsideCogMode || 'same',
      outsideCogWeights: { ...(initialGradeCfg.outsideCogWeights || { nb: 0, th: 50, vd: 50 }) },
      chapterWeights: { ...initialGradeCfg.chapterWeights },
      draftExamQuestions: [],
      draftFilter: 'all',
      draftCompactView: false,
      swapTargetIdx: null,
      swapSourceFilter: 'all',
      exportIncludeMatrix: true,
      exportVariantsCount: 1,
      assignMode: 'fixed',
      assignType: 'both',
      assignShuffle: true,
      pendingMatrixSpec: null,
      pendingShuffleFlag: false
    },

    // Tab 3 AI & Document Studio
    studio: {
      rawText: '',
      fileName: '',
      fileBuffer: null,
      fileMime: '',
      draftTitle: 'Bộ đề cương Ôn tập Cuối kỳ I — Sinh học 12',
      draftQuestions: [],
      appendMode: false,
      gradeMismatch: null,
      batchProgress: null,
      statusMsg: '',
      statusKind: 'info',
      busy: false,
      editingIdx: null
    },

    // Tab 4 Library & Admin Shared Pool
    library: {
      localSets: loadLocalSets(),
      cloudMySets: [],
      cloudPoolSets: [],
      vipCatalog: [],
      adminAllSets: [],
      curatedDraftQuestions: [],
      curatedTitle: 'Bộ Nguồn Chung Cuối Kỳ I — Sinhhocthuvi-KNTT',
      curatedTier: 'basic',
      activeSharedSet: null,
      activeOutlineSet: null,
      cloudLoaded: false,
      cloudLoadedUid: '',
      teacherMergeOpen: false,
      teacherMergeGrade: 12,
      teacherMergeIds: [],
      teacherMergeTitle: '',
      teacherMergeDeleteOld: true,
      teacherMergeStatus: '',
      teacherMergeStatusKind: 'info',
      teacherMergeBusy: false
    }
  };

  const QUESTION_VISUAL_HINT_RE = /(hình\s*(?:\d+[a-z]?|[a-z](?=\s|\.|,|:|\))|vẽ|bên|dưới|trên|sau|minh\s*họa|ảnh)|(?:dựa\s*(?:vào|trên)|quan\s*sát|theo|ở|trong|từ|xem)\s+(?:hình|ảnh|bảng|sơ\s*đồ|đồ\s*thị|biểu\s*đồ)|đồ\s*thị|biểu\s*đồ|sơ\s*đồ|bảng\s*(?:sau|số\s*liệu|dưới|trên|kết\s*quả|\d+)|bộ\s*nst\s*(?:bất\s*thường|dưới\s*đây|trên|sau|ở\s*hình)|tế\s*bào\s*trên|cơ\s*thể\s*lai|phả\s*hệ)/i;

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const BIO_FRAC_STOP = new Set(['DNA', 'RNA', 'MRNA', 'TRNA', 'RRNA', 'ATP', 'ADP', 'NADH', 'FADH', 'NADP', 'PCR', 'GV', 'HS', 'MCQ', 'TF', 'VD', 'TH', 'NB', 'VDC', 'HK', 'KG', 'MG', 'MM', 'CM', 'NM', 'ML', 'HA', 'KM', 'PH', 'G', 'L', 'H', 'S', 'M']);

  function formatBioRichHtml(str) {
    let s = escapeHtml(str);
    // Loại bỏ cặp dấu bao LaTeX \(...\) hoặc $...$ nếu AI vô tình trả về
    s = s.replace(/\\\(([\s\S]*?)\\\)/g, '$1').replace(/\$([^$\n]{1,120})\$/g, '$1');
    s = s.replace(/\\times\b/g, ' × ').replace(/\\cdot\b/g, ' · ').replace(/\\rightarrow\b|\\to\b/g, ' → ').replace(/\\ge\b/g, '≥').replace(/\\le\b/g, '≤');
    // Phân số LaTeX \frac{a}{b} -> phân số xếp tầng
    s = s.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '<span class="hk1-frac"><span class="hk1-num">$1</span><span class="hk1-den">$2</span></span>');
    // Phân số kiểu gene liên kết dạng AB/ab, Aa/Bb, Ab/aB, AB/AB, ab/ab
    s = s.replace(/\b([A-Za-z]{1,4})\/([A-Za-z]{1,4})\b/g, (full, num, den) => {
      if (BIO_FRAC_STOP.has(num.toUpperCase()) || BIO_FRAC_STOP.has(den.toUpperCase())) return full;
      const isAllelePair = num.toLowerCase() === den.toLowerCase() || (num.length === den.length && /^[A-Ga-g]{2,4}$/.test(num + den));
      if (!isAllelePair) return full;
      return `<span class="hk1-frac"><span class="hk1-num">${num}</span><span class="hk1-den">${den}</span></span>`;
    });
    // Chỉ số mũ ^h, ^{...} và chỉ số dưới _2, _{...}
    s = s.replace(/([A-Za-z0-9\)])\^\{([^{}]+)\}/g, '$1<sup>$2</sup>').replace(/([A-Za-z0-9\)])\^([A-Za-z0-9+\-])/g, '$1<sup>$2</sup>');
    s = s.replace(/([A-Za-z])_\{([^{}]+)\}/g, '$1<sub>$2</sub>').replace(/([A-Za-z])_([0-9]+)/g, '$1<sub>$2</sub>');
    return s.replace(/\s{2,}/g, ' ');
  }

  function renderQuestionStemWithTables(txt, skipMdTables = false) {
    const lines = String(txt || '').split('\n');
    let out = '';
    let tblRows = [];
    const flushTbl = () => {
      if (!tblRows.length) return;
      if (!skipMdTables) {
        out += `<div class="hk1-table-wrap"><table class="ws-geno-table hk1-word-table"><tbody>${tblRows.map(r => `<tr>${r.map(c => `<td>${formatBioRichHtml(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      }
      tblRows = [];
    };
    lines.forEach(ln => {
      const t = ln.trim();
      if (t.startsWith('|') && t.endsWith('|')) {
        const cells = t.slice(1, -1).split('|').map(c => c.trim());
        if (!cells.every(c => /^[-:]+$/.test(c))) tblRows.push(cells);
      } else {
        flushTbl();
        if (t) out += `<div>${formatBioRichHtml(ln)}</div>`;
      }
    });
    flushTbl();
    return out || formatBioRichHtml(txt || '');
  }

  function renderQuestionVisualBody(q) {
    if (!q) return '';
    const imgsList = (q.imageDataUrls && q.imageDataUrls.length) ? q.imageDataUrls : (q.imageDataUrl ? [q.imageDataUrl] : []);
    const tblHtml = q.tableHtml ? (String(q.tableHtml).includes('hk1-table-wrap') ? q.tableHtml : `<div class="hk1-table-wrap">${q.tableHtml}</div>`) : '';
    const stemHtml = renderQuestionStemWithTables(q.question, Boolean(tblHtml));
    const imgsHtml = imgsList.length
      ? `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:6px 0">${imgsList.map(src => `<img src="${src}" style="max-width:100%;max-height:240px;border-radius:8px;border:1px solid #cbd5e1;display:block" alt="Hình minh họa" />`).join('')}</div>`
      : '';
    return `${stemHtml}${tblHtml}${imgsHtml}`;
  }

  function formatPts(num) {
    return String(Math.round((Number(num) || 0) * 100) / 100).replace('.', ',');
  }

  function loadLocalSets() {
    try {
      const raw = localStorage.getItem(LOCAL_SETS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveLocalSets() {
    try {
      localStorage.setItem(LOCAL_SETS_KEY, JSON.stringify(state.library.localSets));
    } catch (e) {}
  }

  function formatClock(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function parseNumericInput(val) {
    if (val === null || val === undefined) return NaN;
    const cleaned = String(val).trim().replace(/\s+/g, '').replace(',', '.');
    if (!cleaned) return NaN;
    if (/^-?\d+(\.\d+)?\/-?\d+(\.\d+)?$/.test(cleaned)) {
      const [a, b] = cleaned.split('/').map(Number);
      return b !== 0 ? a / b : NaN;
    }
    return Number(cleaned);
  }

  function checkNumericMatch(userVal, targetAns, tol = 0.01) {
    const u = parseNumericInput(userVal);
    const t = Number(targetAns);
    if (!Number.isFinite(u) || !Number.isFinite(t)) return { valid: false, isCorrect: false };
    const diff = Math.abs(u - t);
    const ok = diff <= Math.max(0.0001, Number(tol) || 0.01);
    return { valid: true, isCorrect: ok, parsed: u };
  }

  function getBuiltinUnifiedList(gradeOverride) {
    const bank = getBankForGrade(gradeOverride || state.activeGrade);
    return [
      ...(bank.mcq || []).map(q => ({ ...q, type: 'mcq' })),
      ...(bank.tf || []).map(q => ({ ...q, type: 'tf' })),
      ...(bank.short || []).map(q => ({ ...q, type: 'short' }))
    ];
  }

  function findSetById(setId) {
    if (!setId || setId === 'builtin') return null;
    if (state.library.activeSharedSet && state.library.activeSharedSet.id === setId) {
      return state.library.activeSharedSet;
    }
    if (state.library.activeOutlineSet && state.library.activeOutlineSet.id === setId) {
      return state.library.activeOutlineSet;
    }
    return (
      state.library.localSets.find(s => s.id === setId) ||
      state.library.cloudMySets.find(s => s.id === setId) ||
      state.library.cloudPoolSets.find(s => s.id === setId) ||
      state.library.adminAllSets.find(s => s.id === setId) ||
      null
    );
  }

  function getAllAvailableCustomSets(gradeFilter = null) {
    const map = new Map();
    if (state.library.activeSharedSet) map.set(state.library.activeSharedSet.id, state.library.activeSharedSet);
    if (state.library.activeOutlineSet) map.set(state.library.activeOutlineSet.id, state.library.activeOutlineSet);
    state.library.localSets.forEach(s => map.set(s.id, s));
    state.library.cloudMySets.forEach(s => map.set(s.id, s));
    state.library.cloudPoolSets.forEach(s => map.set(s.id, s));
    const list = Array.from(map.values());
    if (!gradeFilter) return list;
    return list.filter(s => (Number(s.grade) || 12) === Number(gradeFilter));
  }

  function isStudentViewRole() {
    return !(shellCtx && shellCtx.getRole && shellCtx.getRole() === 'teacher');
  }

  function getEffectiveAssignLock() {
    if (!isStudentViewRole()) return 'both';
    return (state.lockedAssignMode === 'exam' || state.lockedAssignMode === 'practice')
      ? state.lockedAssignMode
      : 'both';
  }

  function applyModeLockUI() {
    if (!mountContainer) return;
    const lock = getEffectiveAssignLock();
    const examBtn = mountContainer.querySelector('.subtab[data-tab="exam"]');
    const pracBtn = mountContainer.querySelector('.subtab[data-tab="practice"]');
    if (examBtn) examBtn.classList.toggle('hidden', lock === 'practice');
    if (pracBtn) pracBtn.classList.toggle('hidden', lock === 'exam');
  }

  function ensureMatrixPracticePool(forceRegen = false) {
    const mSpec = state.exam.pendingMatrixSpec;
    if (!mSpec) return null;
    const key = `${encodeMatrixSpec(mSpec)}#${state.matrixPracticeNonce || 0}`;
    if (!forceRegen && state.matrixPracticeKey === key && Array.isArray(state.matrixPracticePool) && state.matrixPracticePool.length) {
      return state.matrixPracticePool;
    }
    const built = buildExamByMatrixSpec(mSpec, Math.random) || [];
    const normalized = built.map((q, idx) => ({
      ...q,
      id: q.id || `mx_${state.matrixPracticeNonce || 0}_q_${idx}`,
      type: q.type || 'mcq'
    }));
    state.matrixPracticePool = normalized;
    state.matrixPracticeKey = key;
    return normalized;
  }

  function getPracticeSourceInfo() {
    if (state.sharedSetLoadError) {
      return {
        kind: 'error',
        error: state.sharedSetLoadError,
        pool: [],
        label: 'Không tải được bộ đề',
        setObj: null
      };
    }
    if (state.exam.pendingMatrixSpec) {
      const mQs = ensureMatrixPracticePool(false) || [];
      const shared = state.library.activeSharedSet;
      const outline = state.library.activeOutlineSet;
      const lbl = (shared && shared.title)
        || (outline && `Đề Ma trận theo "${outline.title}"`)
        || `Đề Ma trận Sinh học ${state.activeGrade}`;
      return {
        kind: 'matrix',
        pool: mQs,
        label: lbl,
        setObj: shared || outline || null,
        outlinePct: Number(state.exam.pendingMatrixSpec.outlinePct) || 0
      };
    }
    const customSet = findSetById(state.activeSetId);
    if (customSet && Array.isArray(customSet.questions) && customSet.questions.length) {
      return {
        kind: 'set',
        pool: customSet.questions.map((q, idx) => ({
          ...q,
          id: q.id || `${customSet.id}_q_${idx}`,
          type: q.type || 'mcq'
        })),
        label: customSet.title || 'Bộ đề Giáo viên giao',
        setObj: customSet
      };
    }
    return {
      kind: 'builtin',
      pool: getBuiltinUnifiedList(state.activeGrade),
      label: `Ngân hàng chuẩn ${(GRADE_META[state.activeGrade] || GRADE_META[12]).label}`,
      setObj: null
    };
  }

  function getActiveQuestionPool() {
    return getPracticeSourceInfo().pool;
  }

  function pickSeeded(arr, count, rng) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, Math.min(count, copy.length));
  }

  function switchGrade(gradeNum, opts = {}) {
    const g = [10, 11, 12].includes(Number(gradeNum)) ? Number(gradeNum) : 12;
    state.activeGrade = g;
    state.filterChapter = 'all';
    state.filterType = 'all';

    const activeCustom = findSetById(state.activeSetId);
    if (activeCustom && (Number(activeCustom.grade) || 12) !== g) {
      state.activeSetId = 'builtin';
    }
    if (!opts.keepExamState) {
      stopExamTimer();
      const gCfg = getDefaultConfigForGrade(g);
      state.exam.phase = 'setup';
      state.exam.preset = gCfg.preset;
      state.exam.config = { ...gCfg };
      state.exam.schoolName = gCfg.schoolName || '';
      state.exam.examLabel = gCfg.examLabel || '';
      state.exam.outlinePct = gCfg.outlinePct || 0;
      state.exam.cogWeights = { ...(gCfg.cogWeights || { nb: 40, th: 30, vd: 30 }) };
      state.exam.outsideCogMode = gCfg.outsideCogMode || 'same';
      state.exam.outsideCogWeights = { ...(gCfg.outsideCogWeights || { nb: 0, th: 50, vd: 50 }) };
      state.exam.chapterWeights = { ...(gCfg.chapterWeights || getDefaultChapterWeights(g)) };
      state.exam.sourceSetId = state.activeSetId;
      state.exam.durationSec = gCfg.durationMin * 60;
      state.exam.draftExamQuestions = [];
      state.exam.draftFilter = 'all';
      state.exam.swapTargetIdx = null;
      state.exam.pendingMatrixSpec = null;
    }
    if (!state.studio.draftQuestions.length || opts.updateDraftTitle) {
      state.studio.draftTitle = `Bộ đề cương Ôn tập Cuối kỳ I — Sinh học ${g}`;
    }

    if (mountContainer && !opts.skipRender) {
      updateHeaderForGrade();
      let urlMode = '';
      try { urlMode = new URLSearchParams(window.location.search).get('mode') || ''; } catch (e) {}
      if (urlMode === 'practice') {
        state.activeSubtab = 'practice';
        if (shellCtx && typeof shellCtx.setTeacherMode === 'function') shellCtx.setTeacherMode(false);
      } else if (urlMode === 'exam') {
        state.activeSubtab = 'exam';
      }
      switchSubtab(state.activeSubtab || 'exam');
    }
  }

  function updateHeaderForGrade() {
    if (!mountContainer) return;
    const gm = GRADE_META[state.activeGrade] || GRADE_META[12];
    const titleEl = $('hk1-hero-title');
    const scopeEl = $('hk1-hero-scope');
    const subEl = $('hk1-hero-sub');
    if (titleEl) titleEl.textContent = `📝 Ôn tập cuối kỳ I — ${gm.label}`;
    if (scopeEl) scopeEl.textContent = gm.scopeBadge;
    if (subEl) subEl.textContent = `${gm.scopeDesc}. Tùy biến cấu trúc đề theo khối/trường hoặc nạp đề cương Word/PDF để AI nhận diện.`;
    mountContainer.querySelectorAll('.hk1-grade-btn').forEach(btn => {
      const active = Number(btn.dataset.grade) === state.activeGrade;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  /* ================= HELPER: JUMP TO QUESTION & SIDEBAR PALETTE ================= */
  function jumpToQuestionElement(domId) {
    const el = document.getElementById(domId);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.remove('hk1-q-flash');
    void el.offsetWidth;
    el.classList.add('hk1-q-flash');
    setTimeout(() => el.classList.remove('hk1-q-flash'), 1200);
  }

  function getExamQuestionChipInfo(q, idx, ans, isFinished, detail) {
    const num = idx + 1;
    if (isFinished && detail) {
      if (q.type === 'essay') {
        return { cls: 'answered', label: `${num}·TL`, title: `Câu ${num}: Tự luận (Tự đối chiếu)` };
      }
      if (q.type === 'tf') {
        const right = detail.rightCount || 0;
        const total = detail.totalStmts || (q.statements || []).length || 4;
        const cls = right === total ? 'correct' : (right > 0 ? 'partial' : 'wrong');
        return { cls, label: `${num} (${right}/${total})`, title: `Câu ${num}: Đúng ${right}/${total} ý (${detail.pts}đ)` };
      }
      return {
        cls: detail.ok ? 'correct' : 'wrong',
        label: detail.ok ? `${num} ✓` : `${num} ✕`,
        title: `Câu ${num}: ${detail.ok ? 'Đúng' : 'Chưa đúng'} (${detail.pts}đ)`
      };
    }

    if (q.type === 'mcq') {
      if (typeof ans === 'number') {
        const ch = String.fromCharCode(65 + ans);
        return { cls: 'answered', label: `${num}: ${ch}`, title: `Câu ${num}: Đã chọn ${ch}` };
      }
      return { cls: '', label: `${num}: —`, title: `Câu ${num}: Chưa chọn đáp án` };
    }
    if (q.type === 'tf') {
      const stObj = (ans && typeof ans === 'object') ? ans : {};
      const total = (q.statements || []).length || 4;
      const done = Object.keys(stObj).filter(k => typeof stObj[k] === 'boolean').length;
      if (done === 0) return { cls: '', label: `${num}: —`, title: `Câu ${num} (Đ/S): Chưa làm` };
      let tfCode = '';
      for (let si = 0; si < total; si++) {
        tfCode += typeof stObj[si] === 'boolean' ? (stObj[si] ? 'Đ' : 'S') : '-';
      }
      if (done < total) return { cls: 'partial', label: `${num}: ${tfCode}`, title: `Câu ${num} (Đ/S): ${tfCode} (${done}/${total} ý)` };
      return { cls: 'answered', label: `${num}: ${tfCode}`, title: `Câu ${num} (Đ/S): ${tfCode}` };
    }
    if (q.type === 'essay') {
      const raw = String(ans ?? '').trim();
      if (raw) return { cls: 'answered', label: `${num}: ✓`, title: `Câu ${num} (Tự luận): Đã nhập ghi chú` };
      return { cls: '', label: `${num}: TL`, title: `Câu ${num} (Tự luận): Tham khảo / tự gõ` };
    }
    const raw = String(ans ?? '').trim();
    if (raw) {
      const shortVal = raw.length > 5 ? `${raw.slice(0, 5)}…` : raw;
      return { cls: 'answered', label: `${num}: ${shortVal}`, title: `Câu ${num} (Số): Đã nhập "${raw}"` };
    }
    return { cls: '', label: `${num}: —`, title: `Câu ${num} (Số): Chưa nhập đáp án` };
  }

  function isExamQuestionDone(q, ans) {
    if (q.type === 'mcq') return typeof ans === 'number';
    if (q.type === 'tf') {
      const stObj = (ans && typeof ans === 'object') ? ans : {};
      const total = (q.statements || []).length || 4;
      return Object.keys(stObj).filter(k => typeof stObj[k] === 'boolean').length >= total;
    }
    if (q.type === 'essay') return true;
    return Boolean(String(ans ?? '').trim());
  }

  function updateExamPaletteUI() {
    const ex = state.exam;
    if (!ex.questions.length) return;
    const isFinished = ex.phase === 'finished';
    let doneCount = 0;

    ex.questions.forEach((q, idx) => {
      if (isExamQuestionDone(q, ex.answers[idx])) doneCount += 1;
      const chip = document.getElementById(`hk1-ex-chip-${idx}`);
      if (!chip) return;
      const detail = isFinished && ex.scoreReport ? ex.scoreReport.details[idx] : null;
      const info = getExamQuestionChipInfo(q, idx, ex.answers[idx], isFinished, detail);
      chip.className = `hk1-nav-chip ${info.cls}`;
      chip.textContent = info.label;
      chip.title = info.title;
    });

    const total = ex.questions.length;
    const leftCount = Math.max(0, total - doneCount);
    const progEl = $('hk1-ex-prog-text');
    if (progEl) progEl.textContent = `Đã làm ${doneCount}/${total} câu`;
    const sideDoneEl = $('hk1-side-done-badge');
    if (sideDoneEl) sideDoneEl.textContent = `Đã làm: ${doneCount}/${total}`;
    const sideLeftEl = $('hk1-side-left-badge');
    if (sideLeftEl) sideLeftEl.textContent = `Chưa làm: ${leftCount}`;
    const nextBtn = $('btn-hk1-jump-unanswered');
    if (nextBtn) {
      nextBtn.disabled = leftCount === 0;
      nextBtn.textContent = leftCount > 0 ? `🔎 Tới câu chưa làm (${leftCount})` : '✅ Đã làm hết các câu!';
    }
  }

  function getPracticeChipInfo(q, idx) {
    const num = idx + 1;
    const st = state.practiceAnswers[q.id];
    if (!st) return { cls: '', label: String(num), title: `Câu ${num}: Chưa làm` };
    if (q.type === 'mcq') {
      return {
        cls: st.isCorrect ? 'correct' : 'wrong',
        label: st.isCorrect ? `${num}·${String.fromCharCode(65 + st.chosen)}` : `${num} ✕`,
        title: `Câu ${num}: ${st.isCorrect ? 'Đúng' : 'Sai'}`
      };
    }
    if (q.type === 'tf') {
      const total = (q.statements || []).length || 4;
      let done = 0, right = 0;
      for (let i = 0; i < total; i++) {
        if (st[`s_${i}`]) {
          done += 1;
          if (st[`s_${i}`].isCorrect) right += 1;
        }
      }
      if (done === 0) return { cls: '', label: String(num), title: `Câu ${num}: Chưa làm` };
      if (done < total) return { cls: 'partial', label: `${num} (${done}/${total})`, title: `Câu ${num}: Đã làm ${done}/${total} ý` };
      return {
        cls: right === total ? 'correct' : (right > 0 ? 'partial' : 'wrong'),
        label: `${num} (${right}/${total})`,
        title: `Câu ${num}: Đúng ${right}/${total} ý`
      };
    }
    if (q.type === 'essay') {
      return st && st.checked
        ? { cls: 'correct', label: `${num} 📝`, title: `Câu ${num}: Tự luận (Đã xem gợi ý)` }
        : { cls: '', label: `${num}·TL`, title: `Câu ${num}: Tự luận` };
    }
    if (st.checked) {
      return {
        cls: st.isCorrect ? 'correct' : 'wrong',
        label: st.isCorrect ? `${num} ✓` : `${num} ✕`,
        title: `Câu ${num}: ${st.isCorrect ? 'Đúng' : 'Chưa đúng'}`
      };
    }
    return { cls: '', label: String(num), title: `Câu ${num}: Chưa kiểm tra` };
  }

  /* ================= SUBTAB 1: PRACTICE BY CHAPTER & TYPE ================= */
  function renderPracticeTab() {
    const box = $('hk1-practice-panel');
    if (!box) return;

    const PRAC = window.APP_PRACTICE;
    const bank = getBankForGrade(state.activeGrade);
    if (window.APP_QSTATS) window.APP_QSTATS.registerCatalogQuestions('review-hk1', getBuiltinUnifiedList(state.activeGrade));
    const gm = GRADE_META[state.activeGrade] || GRADE_META[12];
    const allSets = getAllAvailableCustomSets(state.activeGrade);
    const allSetsAllGrades = getAllAvailableCustomSets();
    const activeSet = findSetById(state.activeSetId);
    const srcInfo = getPracticeSourceInfo();
    const lockMode = getEffectiveAssignLock();

    if (srcInfo.kind === 'error') {
      box.innerHTML = `
        <div class="section-box" style="border-color:#fca5a5;background:#fef2f2">
          <strong style="color:#991b1b;display:block;margin-bottom:6px">⚠️ Không tải được bộ đề thầy/cô giao</strong>
          <p class="helper-text" style="margin:0 0 10px;color:#7f1d1d">${escapeHtml((srcInfo.error && srcInfo.error.message) || 'Kiểm tra kết nối mạng hoặc thử tải lại sau.')}</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" id="btn-hk1-prac-retry" class="ctrl-btn export-primary">🔄 Thử tải lại</button>
            <button type="button" id="btn-hk1-prac-fallback-builtin" class="small-btn">↩️ Tự luyện Ngân hàng chung</button>
          </div>
        </div>
      `;
      if ($('btn-hk1-prac-retry')) {
        $('btn-hk1-prac-retry').onclick = () => {
          loadAssignedFromContext({ allowUrlFallback: true }).then(() => {
            updateHeaderForGrade();
            switchSubtab(state.activeSubtab || 'practice');
          });
        };
      }
      if ($('btn-hk1-prac-fallback-builtin')) {
        $('btn-hk1-prac-fallback-builtin').onclick = () => {
          resetToBuiltinSource();
          renderPracticeTab();
        };
      }
      return;
    }

    const pool = srcInfo.pool;

    const filtered = pool.filter(q => {
      const chOk = state.filterChapter === 'all' || String(q.chapter || 1) === String(state.filterChapter);
      const tpOk = state.filterType === 'all' || q.type === state.filterType;
      return chOk && tpOk;
    });

    const scopeKey = srcInfo.kind === 'matrix'
      ? `g${state.activeGrade}_mx_${state.matrixPracticeNonce || 0}_c${state.filterChapter}_t${state.filterType}`
      : `g${state.activeGrade}_${state.activeSetId}_c${state.filterChapter}_t${state.filterType}`;
    const sessInfo = PRAC
      ? PRAC.buildSessionList('review-hk1', scopeKey, filtered)
      : { items: filtered, totalPool: filtered.length, seenCount: 0, unseenCount: filtered.length, wrongCount: 0, session: { limit: 0, finished: false } };
    const displayList = sessInfo.items;

    const solvedCount = displayList.filter(q => {
      const st = state.practiceAnswers[q.id];
      if (!st) return false;
      if (q.type === 'tf') {
        return (q.statements || []).every((_, si) => st[`s_${si}`] && st[`s_${si}`].isCorrect);
      }
      return Boolean(st.isCorrect);
    }).length;

    const displaySets = allSets.length ? allSets : allSetsAllGrades;
    const knowledgeCards = (window.HK1_KNOWLEDGE_BY_GRADE && window.HK1_KNOWLEDGE_BY_GRADE[state.activeGrade]) || [];
    const isTeacherAssigned = srcInfo.kind === 'set' || srcInfo.kind === 'matrix';

    box.innerHTML = `
      ${isTeacherAssigned ? `
        <div class="section-box" style="margin-bottom:10px;border-color:#38bdf8;background:#f0f9ff;padding:10px 12px">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
            <div style="min-width:0;flex:1">
              <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;margin-bottom:3px">
                <span class="badge blue">📌 Đề thầy/cô giao</span>
                ${srcInfo.kind === 'matrix' ? `<span class="badge amber">🎲 Theo Ma trận GV${srcInfo.outlinePct ? ` (${srcInfo.outlinePct}% Đề cương)` : ''}</span>` : ''}
                <span class="badge green">${pool.length} câu</span>
              </div>
              <strong style="display:block;font-size:0.95rem;color:#0c4a6e;word-break:break-word">${escapeHtml(srcInfo.label)}</strong>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
              ${srcInfo.kind === 'matrix' ? `<button type="button" id="btn-hk1-prac-regen-mx" class="small-btn accent-outline">🔁 Đổi mã đề luyện khác</button>` : ''}
              ${lockMode !== 'practice' ? `<button type="button" id="btn-hk1-prac-banner-exam" class="small-btn primary-outline">⏱️ Thi thử đề này</button>` : ''}
              <button type="button" id="btn-hk1-prac-exit-set" class="small-btn">↩️ Về Ngân hàng chung</button>
            </div>
          </div>
        </div>
      ` : ''}

      ${knowledgeCards.length ? `
        <details class="section-box" style="margin-bottom:10px;background:#f8fafc">
          <summary style="cursor:pointer;font-weight:700;color:#0f172a;display:flex;align-items:center;justify-content:space-between;gap:8px">
            <span>📖 Mở xem Tóm tắt Kiến thức Trọng tâm — ${escapeHtml(gm.label)} (${knowledgeCards.length} chương)</span>
            <span class="badge blue">Nhấn để mở/thu gọn</span>
          </summary>
          ${PRAC ? PRAC.renderKnowledgeCardsHtml(knowledgeCards, `Kiến thức trọng tâm Ôn thi Cuối kỳ I — ${gm.label}`) : ''}
        </details>
      ` : ''}

      <div class="section-box hk1-filter-bar" style="padding:10px 12px">
        <div class="section-title-row" style="margin-bottom:6px">
          <div>
            <strong>🎯 Luyện tập Cuối kỳ I — ${escapeHtml(gm.label)}</strong>
            <span class="pill sync-pill" style="margin-left:6px">Đúng: ${solvedCount}/${displayList.length}</span>
          </div>
          ${lockMode !== 'practice' ? `<button type="button" id="btn-hk1-to-exam" class="small-btn primary-outline">⏱️ Thi thử →</button>` : `<span class="badge blue">Chế độ GV giao: Chỉ Luyện tập</span>`}
        </div>

        <details class="prac-cfg-details" style="margin-bottom:0">
          <summary>
            <span>🔎 Bộ lọc luyện tập (Mặc định: Tất cả chương • 4 dạng)</span>
            <span class="badge blue">Thu gọn / Mở ▾</span>
          </summary>
          <div class="hk1-filters-grid">
            ${(shellCtx && shellCtx.getRole && shellCtx.getRole() === 'teacher') ? `
              <label class="export-field">
                <span>Nguồn câu hỏi (${escapeHtml(gm.short)}):</span>
                <select id="hk1-prac-source" class="compact-select">
                  <option value="builtin" ${state.activeSetId === 'builtin' ? 'selected' : ''}>📚 Ngân hàng chuẩn ${escapeHtml(gm.label)}</option>
                  ${displaySets.map(s => `<option value="${escapeHtml(s.id)}" ${state.activeSetId === s.id ? 'selected' : ''}>📄 ${escapeHtml(s.title)} (${(s.questions || []).length} câu)</option>`).join('')}
                </select>
              </label>
            ` : ''}

            <label class="export-field">
              <span>Phạm vi chương:</span>
              <select id="hk1-prac-chapter" class="compact-select">
                <option value="all" ${state.filterChapter === 'all' ? 'selected' : ''}>Tất cả các chương HK I</option>
                ${bank.CHAPTERS.map(ch => `<option value="${ch.id}" ${String(state.filterChapter) === String(ch.id) ? 'selected' : ''}>${escapeHtml(ch.name)}</option>`).join('')}
              </select>
            </label>

            <label class="export-field">
              <span>Dạng câu hỏi:</span>
              <select id="hk1-prac-type" class="compact-select">
                <option value="all" ${state.filterType === 'all' ? 'selected' : ''}>Tất cả các dạng (P.I–IV)</option>
                <option value="mcq" ${state.filterType === 'mcq' ? 'selected' : ''}>Phần I: Trắc nghiệm 4 lựa chọn</option>
                <option value="tf" ${state.filterType === 'tf' ? 'selected' : ''}>Phần II: Trắc nghiệm Đúng / Sai</option>
                <option value="short" ${state.filterType === 'short' ? 'selected' : ''}>Phần III: Trả lời ngắn (Con số)</option>
                <option value="essay" ${state.filterType === 'essay' ? 'selected' : ''}>Phần IV: Tự luận</option>
              </select>
            </label>
          </div>

          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
            <button type="button" id="btn-hk1-prac-reset" class="small-btn">↺ Xóa đáp án đang hiện</button>
            ${(shellCtx && shellCtx.getRole && shellCtx.getRole() === 'teacher') ? `
              <button type="button" id="btn-hk1-prac-export" class="small-btn accent-outline">🖨️ Tải bộ lọc (Word / PDF)</button>
              <button type="button" id="btn-hk1-prac-save-set" class="small-btn primary-outline">💾 Lưu thành Bộ đề riêng</button>
              <button type="button" id="btn-hk1-prac-assign" class="small-btn primary-outline">📤 Giao bộ lọc cho lớp</button>
            ` : ''}
          </div>
          <div id="hk1-prac-action-msg" class="feedback-box success hidden" style="margin-top:8px"></div>
        </details>
      </div>

      ${filtered.length ? `
        ${PRAC ? PRAC.renderSessionBarHtml({ topicId: 'review-hk1', scopeKey, fullList: filtered, sessionInfo: sessInfo, answerStateMap: state.practiceAnswers }) : ''}
        <div class="hk1-exam-layout">
          <div class="hk1-exam-main">
            <div class="hk1-question-list">
              ${displayList.map((q, idx) => renderPracticeQuestionCard(q, idx, bank)).join('')}
            </div>
            ${PRAC ? PRAC.renderSessionFooterHtml({ topicId: 'review-hk1', sessionInfo: sessInfo }) : ''}
          </div>

          <aside class="hk1-exam-sidebar" aria-label="Bảng tổng hợp tiến độ luyện tập">
            <div class="hk1-sidebar-head">
              <strong style="font-size:0.92rem">📋 Bảng tổng hợp câu</strong>
              <span class="badge green">${solvedCount}/${displayList.length} đúng</span>
            </div>
            <div class="hk1-nav-grid">
              ${displayList.map((q, idx) => {
                const info = getPracticeChipInfo(q, idx);
                return `<button type="button" class="hk1-nav-chip ${info.cls}" data-prac-jump="hk1-prac-q-${idx}" title="${escapeHtml(info.title)}">${escapeHtml(info.label)}</button>`;
              }).join('')}
            </div>
            <div class="hk1-legend">
              <span><i class="hk1-legend-dot" style="background:#f8fafc;border:1px solid #cbd5e1"></i>Chưa làm</span>
              <span><i class="hk1-legend-dot" style="background:#16a34a"></i>Đúng</span>
              <span><i class="hk1-legend-dot" style="background:#fef3c7;border:1px solid #f59e0b"></i>Một phần</span>
              <span><i class="hk1-legend-dot" style="background:#dc2626"></i>Chưa đúng</span>
            </div>
          </aside>
        </div>
      ` : '<div class="feedback-box info">Không có câu hỏi nào khớp với bộ lọc hiện tại.</div>'}
    `;

    if ($('hk1-prac-source')) {
      $('hk1-prac-source').onchange = e => {
        state.activeSetId = e.target.value || 'builtin';
        state.exam.pendingMatrixSpec = null;
        state.matrixPracticePool = null;
        state.matrixPracticeKey = '';
        state.sharedSetLoadError = null;
        renderPracticeTab();
      };
    }
    if ($('btn-hk1-prac-regen-mx')) {
      $('btn-hk1-prac-regen-mx').onclick = () => {
        state.matrixPracticeNonce = (state.matrixPracticeNonce || 0) + 1;
        state.matrixPracticePool = null;
        state.matrixPracticeKey = '';
        ensureMatrixPracticePool(true);
        renderPracticeTab();
      };
    }
    if ($('btn-hk1-prac-banner-exam')) {
      $('btn-hk1-prac-banner-exam').onclick = () => switchSubtab('exam');
    }
    if ($('btn-hk1-prac-exit-set')) {
      $('btn-hk1-prac-exit-set').onclick = () => {
        resetToBuiltinSource();
        renderPracticeTab();
      };
    }
    $('hk1-prac-chapter').onchange = e => {
      state.filterChapter = e.target.value || 'all';
      renderPracticeTab();
    };
    $('hk1-prac-type').onchange = e => {
      state.filterType = e.target.value || 'all';
      renderPracticeTab();
    };
    $('btn-hk1-prac-reset').onclick = () => {
      displayList.forEach(q => { delete state.practiceAnswers[q.id]; });
      renderPracticeTab();
    };
    if ($('btn-hk1-prac-export')) {
      $('btn-hk1-prac-export').onclick = () => {
        if (!window.APP_EXPORT || !window.APP_TEACHER_BANK) return;
        const srcLabel = activeSet ? activeSet.title : `Ngân hàng chuẩn ${gm.label}`;
        const maxQ = window.APP_EXPORT.MAX_QUESTIONS || 150;
        const capped = displayList.slice(0, maxQ);
        window.APP_EXPORT.openDirectSheet({
          title: `Bộ câu hỏi Ôn tập ${gm.short} (${capped.length}${displayList.length > maxQ ? `/${displayList.length}` : ''} câu)`,
          subtitle: `Nguồn: ${srcLabel}`,
          fileBaseName: `on-tap-sinh-${state.activeGrade}-hk1`,
          topicId: 'review-hk1',
          questions: displayList,
          renderBody: (isTeacherKey, opts) => {
            const listToUse = (opts && Array.isArray(opts.cappedQuestions)) ? opts.cappedQuestions : capped;
            return window.APP_TEACHER_BANK.buildQuestionsWorksheetHtml(listToUse, {
              isTeacherKey,
              showHeaderMeta: true,
              subtitle: `${gm.label} — ${srcLabel} (${listToUse.length} câu)`
            });
          }
        });
      };
    }
    const showPracMsg = (msg, isErr) => {
      const el = $('hk1-prac-action-msg');
      if (!el) return;
      el.textContent = msg;
      el.className = `feedback-box ${isErr ? 'error' : 'success'}`;
      el.classList.remove('hidden');
    };
    const saveQuestionsAsTeacherSet = async (qs, defaultTitle) => {
      const cleanQs = (qs || []).map(q => ({ ...q }));
      if (!cleanQs.length) throw new Error('Không có câu hỏi nào để lưu.');
      const curUser = CLOUD && CLOUD.getCurrentUser ? CLOUD.getCurrentUser() : null;
      const newId = `set_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      const newSet = {
        id: newId,
        title: String(defaultTitle || `Bộ đề Ôn tập ${gm.short}`).slice(0, 120),
        grade: Number(state.activeGrade) || 12,
        topicId: 'review-hk1',
        questions: cleanQs,
        ownerUid: (curUser && curUser.uid) || 'local',
        ownerName: (curUser && (curUser.displayName || curUser.email)) || 'Giáo viên',
        createdMs: Date.now()
      };
      if (CLOUD && CLOUD.isReady() && curUser) {
        const res = await CLOUD.saveReviewSet(newSet);
        if (!res.ok) throw new Error(res.error || 'Không thể lưu bộ đề lên Cloud.');
        await refreshCloudSets();
        return { set: newSet, isCloud: true };
      }
      state.library.localSets.unshift(newSet);
      saveLocalSets();
      return { set: newSet, isCloud: false };
    };
    if ($('btn-hk1-prac-save-set')) {
      $('btn-hk1-prac-save-set').onclick = async () => {
        const srcLabel = activeSet ? activeSet.title : `Ngân hàng chuẩn ${gm.short}`;
        const defTitle = `Bộ lọc ${gm.short} (${displayList.length} câu) — ${srcLabel}`.slice(0, 90);
        const title = window.prompt('Nhập tên Bộ đề riêng muốn lưu:', defTitle);
        if (!title || !title.trim()) return;
        try {
          const saved = await saveQuestionsAsTeacherSet(displayList, title.trim());
          showPracMsg(`✅ Đã lưu "${saved.set.title}" (${displayList.length} câu) vào ${saved.isCloud ? 'Bộ đề riêng (Cloud)' : 'Bộ đề trên máy'}!`);
        } catch (err) {
          showPracMsg(`❌ ${err.message || 'Lỗi khi lưu bộ đề.'}`, true);
        }
      };
    }
    if ($('btn-hk1-prac-assign')) {
      $('btn-hk1-prac-assign').onclick = async () => {
        const srcLabel = activeSet ? activeSet.title : `Ngân hàng chuẩn ${gm.short}`;
        const defTitle = `Phiếu luyện tập ${gm.short} (${displayList.length} câu) — ${srcLabel}`.slice(0, 90);
        const btn = $('btn-hk1-prac-assign');
        btn.disabled = true;
        try {
          const saved = await saveQuestionsAsTeacherSet(displayList, defTitle);
          if (saved.isCloud && shellCtx && typeof shellCtx.openTeacherPortal === 'function') {
            shellCtx.openTeacherPortal('assign', {
              topicId: 'review-hk1',
              grade: Number(saved.set.grade) || state.activeGrade || 12,
              title: saved.set.title,
              setId: saved.set.id,
              assignType: 'practice'
            });
            showPracMsg(`✅ Đã lưu "${saved.set.title}" — chọn phạm vi & hạn nộp để phát hành lên giao diện HS Khối ${saved.set.grade}!`);
          } else {
            const base = `${window.location.origin}${window.location.pathname}`;
            const assignUrl = saved.isCloud
              ? `${base}?tpc=review-hk1&grade=${saved.set.grade}&set=${saved.set.id}`
              : `${base}?tpc=review-hk1&grade=${saved.set.grade}`;
            if (shellCtx && shellCtx.openShareCustom) {
              shellCtx.openShareCustom({
                customTitle: `📤 Giao bộ lọc cho lớp — ${saved.set.title}`,
                customUrl: assignUrl,
                customInviteText: `📝 Thầy/cô giao các em luyện tập bộ "${saved.set.title}" (${displayList.length} câu):\n${assignUrl}`
              });
            }
            showPracMsg(`✅ Đã tạo & mở Link/QR giao lớp cho "${saved.set.title}"!`);
          }
        } catch (err) {
          showPracMsg(`❌ ${err.message || 'Không thể giao bộ lọc.'}`, true);
        } finally {
          btn.disabled = false;
        }
      };
    }
    if ($('btn-hk1-to-exam')) $('btn-hk1-to-exam').onclick = () => switchSubtab('exam');

    if (PRAC) {
      PRAC.bindSessionBar({
        topicId: 'review-hk1',
        scopeKey,
        fullList: filtered,
        onRerender: renderPracticeTab,
        onClearAnswers: () => { filtered.forEach(q => { delete state.practiceAnswers[q.id]; }); }
      });
    }

    box.querySelectorAll('[data-prac-jump]').forEach(btn => {
      btn.onclick = () => jumpToQuestionElement(btn.dataset.pracJump);
    });

    bindPracticeCardEvents(box, displayList, scopeKey);
  }

  function renderPracticeQuestionCard(q, idx, bank) {
    const chMeta = (bank.CHAPTERS || []).find(c => c.id === Number(q.chapter)) || (bank.CHAPTERS && bank.CHAPTERS[0]) || { short: `Ch.${q.chapter || 1}` };
    const typeBadge = q.type === 'mcq'
      ? '<span class="badge blue">Phần I • Nhiều lựa chọn</span>'
      : (q.type === 'tf'
        ? '<span class="badge purple">Phần II • Đúng / Sai (4 ý)</span>'
        : (q.type === 'essay'
          ? '<span class="badge green">Phần IV • Tự luận</span>'
          : '<span class="badge amber">Phần III • Trả lời ngắn (Số)</span>'));
    const st = state.practiceAnswers[q.id];
    const showKey = shellCtx && shellCtx.isTeacherMode();

    if (q.type === 'mcq') {
      return `
        <article id="hk1-prac-q-${idx}" class="quiz-item hk1-q-card" data-qid="${escapeHtml(q.id)}">
          <div class="section-title-row" style="margin-bottom:8px">
            <div class="title-row">
              <strong>Câu ${idx + 1}</strong>
              ${typeBadge}
              <span class="pill">${escapeHtml(chMeta.short)}</span>
            </div>
          </div>
          <div class="quiz-q">${renderQuestionVisualBody(q)}</div>
          <div class="quiz-options">
            ${(q.options || []).map((opt, oIdx) => {
              let cls = 'choice-btn';
              if (st && st.chosen === oIdx) cls += st.isCorrect ? ' correct' : ' wrong';
              else if (showKey && q.answer === oIdx) cls += ' correct';
              return `<button type="button" class="${cls}" data-hk1-mcq="${escapeHtml(q.id)}" data-opt="${oIdx}"><strong>${String.fromCharCode(65 + oIdx)}.</strong> ${formatBioRichHtml(opt)}</button>`;
            }).join('')}
          </div>
          ${(st || showKey) ? `
            <div class="feedback-box ${st ? (st.isCorrect ? 'success' : 'error') : 'info'}">
              ${st ? (st.isCorrect ? '✅ Chính xác!' : `❌ Chưa đúng (Đáp án: ${String.fromCharCode(65 + (q.answer || 0))}).`) : `👩‍🏫 Đáp án: <strong>${String.fromCharCode(65 + (q.answer || 0))}</strong>.`}
              ${formatBioRichHtml(q.explanation || '')}
            </div>
          ` : ''}
        </article>
      `;
    }

    if (q.type === 'tf') {
      const tfState = st || {};
      return `
        <article id="hk1-prac-q-${idx}" class="quiz-item hk1-q-card" data-qid="${escapeHtml(q.id)}">
          <div class="section-title-row" style="margin-bottom:8px">
            <div class="title-row">
              <strong>Câu ${idx + 1}</strong>
              ${typeBadge}
              <span class="pill">${escapeHtml(chMeta.short)}</span>
            </div>
          </div>
          <div class="quiz-q">${renderQuestionVisualBody(q)}</div>
          <div>
            ${(q.statements || []).map((stmt, sIdx) => {
              const sAns = tfState[`s_${sIdx}`];
              return `
                <div class="tf-row">
                  <div>${formatBioRichHtml(stmt.text)}</div>
                  <div class="tf-actions">
                    <button type="button" class="tf-btn ${sAns && sAns.chosen === true ? (sAns.isCorrect ? 'correct' : 'wrong') : (showKey && stmt.answer === true ? 'correct' : '')}" data-hk1-tf="${escapeHtml(q.id)}" data-si="${sIdx}" data-val="true">Đúng</button>
                    <button type="button" class="tf-btn ${sAns && sAns.chosen === false ? (sAns.isCorrect ? 'correct' : 'wrong') : (showKey && stmt.answer === false ? 'correct' : '')}" data-hk1-tf="${escapeHtml(q.id)}" data-si="${sIdx}" data-val="false">Sai</button>
                  </div>
                  ${(sAns || showKey) ? `<div class="feedback-box ${sAns ? (sAns.isCorrect ? 'success' : 'error') : 'info'}">${formatBioRichHtml(stmt.explain || (stmt.answer ? 'Đúng' : 'Sai'))}</div>` : ''}
                </div>
              `;
            }).join('')}
          </div>
        </article>
      `;
    }

    if (q.type === 'essay') {
      const hintOpen = Boolean((st && st.checked) || showKey);
      return `
        <article id="hk1-prac-q-${idx}" class="quiz-item hk1-q-card" data-qid="${escapeHtml(q.id)}">
          <div class="section-title-row" style="margin-bottom:8px">
            <div class="title-row">
              <strong>Câu ${idx + 1}</strong>
              ${typeBadge}
              <span class="pill">${escapeHtml(chMeta.short)}</span>
            </div>
            ${st && st.checked ? '<span class="pill sync-pill">📝 Đã đối chiếu</span>' : ''}
          </div>
          <div class="quiz-q">${renderQuestionVisualBody(q)}</div>
          <textarea class="practice-input" data-hk1-essay-inp="${escapeHtml(q.id)}" rows="3" placeholder="Tự tóm tắt ý trả lời tự luận của em tại đây để đối chiếu...">${escapeHtml((st && st.rawInput) || '')}</textarea>
          <div style="margin-top:8px;display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <button type="button" class="small-btn primary-outline" data-hk1-essay-chk="${escapeHtml(q.id)}">${hintOpen ? '🔽 Ẩn hướng dẫn chấm' : '💡 Xem hướng dẫn chấm / Đáp án gợi ý'}</button>
          </div>
          ${hintOpen ? `<div class="feedback-box info" style="margin-top:8px;text-align:left"><strong>💡 Hướng dẫn chấm / Gợi ý:</strong> ${q.explanation ? formatBioRichHtml(q.explanation) : '<em>Câu tự luận chưa có gợi ý chấm cụ thể.</em>'}</div>` : ''}
        </article>
      `;
    }

    return `
      <article id="hk1-prac-q-${idx}" class="quiz-item hk1-q-card" data-qid="${escapeHtml(q.id)}">
        <div class="section-title-row" style="margin-bottom:8px">
          <div class="title-row">
            <strong>Câu ${idx + 1}</strong>
            ${typeBadge}
            <span class="pill">${escapeHtml(chMeta.short)}</span>
          </div>
          ${st && st.isCorrect ? `<span class="pill sync-pill">✅ ${q.answer}</span>` : ''}
        </div>
        <div class="quiz-q">${renderQuestionVisualBody(q)}</div>
        <div class="practice-input-row">
          <input type="text" class="practice-input" data-hk1-short-inp="${escapeHtml(q.id)}" value="${escapeHtml((st && st.rawInput) || '')}" placeholder="Nhập đáp án là con số (VD: 2400 hoặc 0,48)..." />
          <button type="button" class="small-btn primary-outline" data-hk1-short-chk="${escapeHtml(q.id)}">Kiểm tra</button>
        </div>
        ${st && st.checked ? (
          !st.valid
            ? '<div class="feedback-box error">⚠️ Vui lòng nhập một con số hợp lệ (VD: <code>2400</code>, <code>0.48</code> hoặc <code>0,48</code>).</div>'
            : `<div class="feedback-box ${st.isCorrect ? 'success' : 'error'}">${st.isCorrect ? '✅ Chính xác!' : `❌ Chưa đúng (Đáp án đúng: <strong>${q.answer}</strong>).`} ${formatBioRichHtml(q.explanation || '')}</div>`
        ) : (showKey ? `<div class="feedback-box info">👩‍🏫 Đáp án: <strong>${q.answer}</strong> — ${formatBioRichHtml(q.explanation || '')}</div>` : '')}
      </article>
    `;
  }

  function bindPracticeCardEvents(box, filtered, scopeKey = 'all') {
    const byId = new Map(filtered.map(q => [q.id, q]));
    const PRAC = window.APP_PRACTICE;

    box.querySelectorAll('[data-hk1-mcq]').forEach(btn => {
      btn.onclick = () => {
        const q = byId.get(btn.dataset.hk1Mcq);
        if (!q) return;
        const chosen = Number(btn.dataset.opt);
        const isCorrect = chosen === q.answer;
        state.practiceAnswers[q.id] = { chosen, isCorrect };
        if (PRAC) PRAC.markAttempt('review-hk1', scopeKey, q.id, isCorrect);
        if (shellCtx) {
          shellCtx.recordOutcome({
            topicId: 'review-hk1',
            area: 'quiz',
            itemId: q.id,
            itemLabel: `Sinh ${state.activeGrade} Ch.${q.chapter}`,
            detailKey: `hk1:g${state.activeGrade}:prac:${q.id}`,
            xpAmount: 8,
            reason: `Trả lời đúng câu ôn tập Sinh ${state.activeGrade}`,
            isCorrect,
            completedTag: isCorrect ? `review-hk1:${q.id}` : null,
            targetEl: btn
          });
        }
        renderPracticeTab();
      };
    });

    box.querySelectorAll('[data-hk1-tf]').forEach(btn => {
      btn.onclick = () => {
        const q = byId.get(btn.dataset.hk1Tf);
        if (!q) return;
        const si = Number(btn.dataset.si);
        const val = btn.dataset.val === 'true';
        const stmt = q.statements[si];
        if (!stmt) return;
        const isCorrect = val === Boolean(stmt.answer);
        state.practiceAnswers[q.id] = {
          ...(state.practiceAnswers[q.id] || {}),
          [`s_${si}`]: { chosen: val, isCorrect }
        };
        const allDone = q.statements.every((_, k) => state.practiceAnswers[q.id][`s_${k}`] && state.practiceAnswers[q.id][`s_${k}`].isCorrect);
        const allTouched = q.statements.every((_, k) => Boolean(state.practiceAnswers[q.id][`s_${k}`]));
        if (PRAC && (allTouched || isCorrect)) PRAC.markAttempt('review-hk1', scopeKey, q.id, allDone);
        if (shellCtx) {
          shellCtx.recordOutcome({
            topicId: 'review-hk1',
            area: 'quiz',
            itemId: q.id,
            itemLabel: `Sinh ${state.activeGrade} Đ/S Ch.${q.chapter}`,
            detailKey: `hk1:g${state.activeGrade}:tf:${q.id}:${si}`,
            xpAmount: 5,
            reason: `Trả lời đúng ý Đúng/Sai Sinh ${state.activeGrade}`,
            isCorrect,
            completedTag: allDone ? `review-hk1:${q.id}` : null,
            targetEl: btn
          });
        }
        renderPracticeTab();
      };
    });

    const submitShort = qid => {
      const q = byId.get(qid);
      const inp = box.querySelector(`[data-hk1-short-inp="${qid}"]`);
      if (!q || !inp) return;
      const chk = checkNumericMatch(inp.value, q.answer, q.tolerance);
      state.practiceAnswers[qid] = {
        rawInput: inp.value,
        checked: true,
        valid: chk.valid,
        isCorrect: chk.isCorrect
      };
      if (chk.valid && PRAC) PRAC.markAttempt('review-hk1', scopeKey, q.id, chk.isCorrect);
      if (chk.valid && shellCtx) {
        shellCtx.recordOutcome({
          topicId: 'review-hk1',
          area: 'practice',
          itemId: q.id,
          itemLabel: `Sinh ${state.activeGrade} Số Ch.${q.chapter}`,
          detailKey: `hk1:g${state.activeGrade}:short:${q.id}`,
          xpAmount: 10,
          reason: `Giải đúng câu Trả lời ngắn Sinh ${state.activeGrade}`,
          isCorrect: chk.isCorrect,
          completedTag: chk.isCorrect ? `review-hk1:${q.id}` : null,
          targetEl: inp
        });
      }
      renderPracticeTab();
    };

    box.querySelectorAll('[data-hk1-short-chk]').forEach(btn => {
      btn.onclick = () => submitShort(btn.dataset.hk1ShortChk);
    });
    box.querySelectorAll('[data-hk1-short-inp]').forEach(inp => {
      inp.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
          e.preventDefault();
          submitShort(inp.dataset.hk1ShortInp);
        }
      });
    });

    box.querySelectorAll('[data-hk1-essay-inp]').forEach(ta => {
      ta.addEventListener('input', () => {
        const qid = ta.dataset.hk1EssayInp;
        state.practiceAnswers[qid] = { ...(state.practiceAnswers[qid] || {}), rawInput: ta.value };
      });
    });
    box.querySelectorAll('[data-hk1-essay-chk]').forEach(btn => {
      btn.onclick = () => {
        const qid = btn.dataset.hk1EssayChk;
        const cur = state.practiceAnswers[qid] || {};
        const nextChecked = !Boolean(cur.checked);
        const ta = box.querySelector(`[data-hk1-essay-inp="${qid}"]`);
        state.practiceAnswers[qid] = {
          rawInput: ta ? ta.value : (cur.rawInput || ''),
          checked: nextChecked,
          isCorrect: nextChecked
        };
        if (nextChecked && PRAC) PRAC.markAttempt('review-hk1', scopeKey, qid, true);
        renderPracticeTab();
      };
    });
  }

  /* ================= SUBTAB 2: CUSTOMIZABLE EXAM SIMULATOR ================= */
  function stopExamTimer() {
    if (examTimerId) {
      clearInterval(examTimerId);
      examTimerId = null;
    }
  }

  function getExamConfigSummary(cfg, availableCounts) {
    const c = cfg || state.exam.config;
    const mc = availableCounts ? Math.min(c.mcqCount, availableCounts.mcq) : c.mcqCount;
    const tc = availableCounts ? Math.min(c.tfCount, availableCounts.tf) : c.tfCount;
    const sc = availableCounts ? Math.min(c.shortCount, availableCounts.short) : c.shortCount;
    const objMax = Math.round((mc * c.mcqPts + tc * c.tfPts + sc * c.shortPts) * 100) / 100;
    return {
      totalQ: mc + tc + sc,
      mcqActual: mc,
      tfActual: tc,
      shortActual: sc,
      objMax,
      essayNotePts: Number(c.essayNotePts) || 0,
      durationMin: Number(c.durationMin) || 45
    };
  }

  function getQuestionCogTier(q) {
    if (window.APP_TEACHER_BANK && typeof window.APP_TEACHER_BANK.normalizeCognitiveTier === 'function') {
      return window.APP_TEACHER_BANK.normalizeCognitiveTier(q);
    }
    const raw = String((q && (q.level || q.cogLevel)) || '').trim().toUpperCase();
    if (raw === 'TH' || raw === 'HIEU') return 'th';
    if (raw === 'VD' || raw === 'VDC') return 'vd';
    return 'nb';
  }

  function normExamStemKey(q) {
    if (window.APP_TEACHER_BANK && typeof window.APP_TEACHER_BANK.normalizeQuestionStem === 'function') {
      return window.APP_TEACHER_BANK.normalizeQuestionStem(q && (q.question || q.prompt) || '');
    }
    return String((q && (q.question || q.prompt)) || '').toLowerCase().replace(/\s+/g, ' ').trim().slice(0, 120);
  }

  function getExamSourcePoolByKey(poolId, grade) {
    const g = Number(grade) || state.activeGrade || 12;
    const key = String(poolId || 'builtin');
    const dedupe = list => {
      const seen = new Set();
      return (list || []).filter(q => {
        if (!q) return false;
        const k = normExamStemKey(q);
        if (k && seen.has(k)) return false;
        if (k) seen.add(k);
        return true;
      });
    };
    if (key === 'pool_basic' || key === 'pool_vip') {
      const poolSets = (state.library.cloudPoolSets || []).filter(s => {
        if (Number(s.grade || 12) !== g) return false;
        return key === 'pool_basic' ? s.poolTier !== 'vip' : true;
      });
      const merged = [];
      poolSets.forEach(s => { if (Array.isArray(s.questions)) merged.push(...s.questions); });
      merged.push(...getBuiltinUnifiedList(g));
      return dedupe(merged);
    }
    if (key !== 'builtin') {
      const cs = findSetById(key);
      if (cs && Array.isArray(cs.questions) && cs.questions.length) return dedupe(cs.questions);
    }
    return dedupe(getBuiltinUnifiedList(g));
  }

  function allocateByWeights(total, keys, weightMap) {
    const n = Math.max(0, Math.round(total));
    const out = {};
    keys.forEach(k => { out[k] = 0; });
    if (n === 0 || !keys.length) return out;
    const sumW = keys.reduce((s, k) => s + Math.max(0, Number(weightMap && weightMap[k]) || 0), 0);
    const exacts = keys.map(k => {
      const w = sumW > 0 ? (Math.max(0, Number(weightMap && weightMap[k]) || 0) / sumW) : (1 / keys.length);
      const raw = n * w;
      return { k, base: Math.floor(raw), rem: raw - Math.floor(raw) };
    });
    let used = 0;
    exacts.forEach(e => { out[e.k] = e.base; used += e.base; });
    exacts.sort((a, b) => b.rem - a.rem);
    for (let i = 0; i < n - used; i++) {
      out[exacts[i % exacts.length].k] += 1;
    }
    return out;
  }

  function pickStratifiedFromPool(candidates, chTargetMap, cogTargetMap, countNeeded, usedStems, rng, srcTag) {
    if (countNeeded <= 0 || !candidates.length) return [];
    const shuffled = pickSeeded(candidates.filter(q => {
      const k = normExamStemKey(q);
      return !k || !usedStems.has(k);
    }), candidates.length, rng);
    const picked = [];
    const usedIds = new Set();

    const chKeys = Object.keys(chTargetMap).map(Number);
    const cogKeys = ['nb', 'th', 'vd'];

    const takeMatch = pred => {
      for (let i = 0; i < shuffled.length && picked.length < countNeeded; i++) {
        const q = shuffled[i];
        if (usedIds.has(i)) continue;
        const ch = chTargetMap[Number(q.chapter)] !== undefined ? Number(q.chapter) : chKeys[0];
        const cg = getQuestionCogTier(q);
        if (!pred(ch, cg)) continue;
        usedIds.add(i);
        const k = normExamStemKey(q);
        if (k) usedStems.add(k);
        if (chTargetMap[ch] > 0) chTargetMap[ch] -= 1;
        if (cogTargetMap[cg] > 0) cogTargetMap[cg] -= 1;
        picked.push({ ...q, _srcTag: srcTag, _cogTier: cg });
      }
    };

    // Pass 1: Khớp cả Chương cần & Mức độ cần
    takeMatch((ch, cg) => (chTargetMap[ch] || 0) > 0 && (cogTargetMap[cg] || 0) > 0);
    // Pass 2: Khớp Chương cần (chấp nhận mức độ còn thiếu gần nhất)
    if (picked.length < countNeeded) takeMatch(ch => (chTargetMap[ch] || 0) > 0);
    // Pass 3: Khớp Mức độ cần
    if (picked.length < countNeeded) takeMatch((_, cg) => (cogTargetMap[cg] || 0) > 0);
    // Pass 4: Bù câu còn lại cùng dạng
    if (picked.length < countNeeded) takeMatch(() => true);

    return picked;
  }

  function buildExamByMatrixSpec(spec, rng) {
    const useRng = rng || Math.random;
    const g = Number(spec && spec.grade) || state.activeGrade || 12;
    const cfg = (spec && spec.config) || state.exam.config || getDefaultConfigForGrade(g);
    const outlineSet = spec && spec.outlineSetId ? findSetById(spec.outlineSetId) : null;
    const outlineList = outlineSet && Array.isArray(outlineSet.questions) ? outlineSet.questions : [];
    const outlinePct = outlineList.length ? clampInt(spec.outlinePct, 0, 100, 0) : 0;
    const extraList = (spec && spec.extraPoolId === 'none')
      ? []
      : getExamSourcePoolByKey((spec && spec.extraPoolId) || 'builtin', g);

    const bankMeta = getBankForGrade(g);
    const chKeys = (bankMeta.CHAPTERS || [{ id: 1 }, { id: 2 }, { id: 3 }]).map(c => Number(c.id));
    const chWeights = (spec && spec.chapterWeights) || getDefaultChapterWeights(g);
    const cogWeights = (spec && spec.cogWeights) || { nb: 40, th: 30, vd: 30 };

    const targetsByType = {
      mcq: clampInt(cfg.mcqCount, 0, 100, 18),
      tf: clampInt(cfg.tfCount, 0, 30, 4),
      short: clampInt(cfg.shortCount, 0, 40, 6)
    };
    const totalAll = targetsByType.mcq + targetsByType.tf + targetsByType.short;
    const globalChRem = allocateByWeights(totalAll, chKeys, chWeights);
    const useCustomOutCog = Boolean(spec && spec.outsideCogMode === 'custom');
    const outCogWeights = (spec && spec.outsideCogWeights) || { nb: 0, th: 50, vd: 50 };

    // Tính trước tổng số câu Đề cương vs Ngoài Đề cương theo từng dạng
    let totalOutlineNeed = 0;
    let totalExtraNeed = 0;
    const perTypePlan = ['mcq', 'tf', 'short'].map(tKey => {
      const target = targetsByType[tKey];
      const oPool = outlineList.filter(q => q && q.type === tKey);
      const ePool = extraList.filter(q => q && q.type === tKey);
      const oCount = (target > 0 && oPool.length) ? Math.min(oPool.length, Math.round((target * outlinePct) / 100)) : 0;
      const eCount = Math.max(0, target - oCount);
      totalOutlineNeed += oCount;
      totalExtraNeed += eCount;
      return { tKey, target, oPool, ePool, oCount, eCount };
    });

    const globalCogRem = allocateByWeights(totalAll, ['nb', 'th', 'vd'], cogWeights);
    let outlineCogRem = { ...globalCogRem };
    let extraCogRem = { ...globalCogRem };

    if (useCustomOutCog && totalExtraNeed > 0) {
      extraCogRem = allocateByWeights(totalExtraNeed, ['nb', 'th', 'vd'], outCogWeights);
      if (totalOutlineNeed > 0) {
        const remWeights = {
          nb: Math.max(0, (globalCogRem.nb || 0) - (extraCogRem.nb || 0)),
          th: Math.max(0, (globalCogRem.th || 0) - (extraCogRem.th || 0)),
          vd: Math.max(0, (globalCogRem.vd || 0) - (extraCogRem.vd || 0))
        };
        const remSum = remWeights.nb + remWeights.th + remWeights.vd;
        outlineCogRem = remSum > 0
          ? allocateByWeights(totalOutlineNeed, ['nb', 'th', 'vd'], remWeights)
          : allocateByWeights(totalOutlineNeed, ['nb', 'th', 'vd'], cogWeights);
      }
    }

    const usedStems = new Set();
    const result = [];
    perTypePlan.forEach(({ target, oPool, ePool, oCount, eCount }) => {
      if (target <= 0) return;
      const pickedO = oCount > 0
        ? pickStratifiedFromPool(oPool, globalChRem, useCustomOutCog ? outlineCogRem : globalCogRem, oCount, usedStems, useRng, 'outline')
        : [];
      const needE = target - pickedO.length;
      const pickedE = needE > 0
        ? pickStratifiedFromPool(ePool, globalChRem, useCustomOutCog ? extraCogRem : globalCogRem, needE, usedStems, useRng, 'bank')
        : [];
      const combined = [...pickedO, ...pickedE];
      // Nếu nguồn bổ sung vẫn thiếu, bù tiếp từ đề cương nếu còn dư
      if (combined.length < target && oPool.length > pickedO.length) {
        combined.push(...pickStratifiedFromPool(oPool, globalChRem, useCustomOutCog ? outlineCogRem : globalCogRem, target - combined.length, usedStems, useRng, 'outline'));
      }
      result.push(...combined);
    });
    const essayNeed = clampInt(cfg.essayCount, 0, 15, 0);
    if (essayNeed > 0) {
      const oEssay = outlineList.filter(q => q && q.type === 'essay');
      const eEssay = extraList.filter(q => q && q.type === 'essay');
      const pickedEO = pickStratifiedFromPool(oEssay, globalChRem, globalCogRem, essayNeed, usedStems, useRng, 'outline');
      const remEssay = essayNeed - pickedEO.length;
      const pickedEE = remEssay > 0 ? pickStratifiedFromPool(eEssay, globalChRem, globalCogRem, remEssay, usedStems, useRng, 'bank') : [];
      result.push(...pickedEO, ...pickedEE);
    }
    return result;
  }

  function auditExamQuestions(questions, spec, grade) {
    const all = Array.isArray(questions) ? questions : [];
    const CURATOR = window.APP_CURATOR;
    const visRe = QUESTION_VISUAL_HINT_RE;
    const stemCounts = {};
    all.forEach(q => {
      const k = normExamStemKey(q);
      if (k) stemCounts[k] = (stemCounts[k] || 0) + 1;
    });

    const cogCounts = { nb: 0, th: 0, vd: 0 };
    const bankCogCounts = { nb: 0, th: 0, vd: 0 };
    const chCounts = {};
    let qScoreSum = 0;
    let warnCount = 0;
    let outlineCount = 0;

    const perQuestion = all.map(q => {
      const cogTier = getQuestionCogTier(q);
      cogCounts[cogTier] += 1;
      const chId = Number(q.chapter) || 1;
      chCounts[chId] = (chCounts[chId] || 0) + 1;
      const isOutline = q._srcTag === 'outline';
      if (isOutline) outlineCount += 1;
      else bankCogCounts[cogTier] += 1;

      const auditRes = q.type === 'essay'
        ? { qualityScore: q.explanation ? 90 : 78, hasAnswer: true, qualityReasons: [] }
        : ((CURATOR && typeof CURATOR.classifyQuestionCognitive === 'function')
          ? CURATOR.classifyQuestionCognitive(q)
          : { qualityScore: 80, hasAnswer: true, qualityReasons: [] });
      const warnings = [...(auditRes.qualityReasons || [])];
      const hasVis = Boolean((q.imageDataUrls && q.imageDataUrls.length) || q.imageDataUrl || q.tableHtml || /(?:^|\n)\s*\|.+\|\s*\n\s*\|.+\|/.test(q.question || ''));
      const missingVis = visRe.test(q.question || '') && !hasVis;
      if (missingVis) warnings.push('Thiếu ảnh/bảng minh họa');
      const sk = normExamStemKey(q);
      const isDup = Boolean(sk && stemCounts[sk] > 1);
      if (isDup) warnings.push('Trùng nội dung trong đề');
      if (warnings.length) warnCount += 1;
      let qScore = Number(auditRes.qualityScore) || 75;
      if (missingVis) qScore = Math.max(30, qScore - 25);
      if (isDup) qScore = Math.max(30, qScore - 15);
      qScoreSum += qScore;

      return {
        cogTier,
        qualityScore: qScore,
        warnings,
        isOutline
      };
    });

    const total = all.length;
    const bankCount = total - outlineCount;
    const pct = (n, d) => (d > 0 ? Math.round((n / d) * 100) : 0);
    // Làm tròn phần dư lớn nhất để tổng NB + TH + VD luôn đúng 100% (không bị 99% hoặc 101%)
    const pctTriplet = (a, b, c) => {
      const s = a + b + c;
      if (s <= 0) return [0, 0, 0];
      const raw = [a, b, c].map(v => (v / s) * 100);
      const fl = raw.map(v => Math.floor(v));
      let rem = 100 - (fl[0] + fl[1] + fl[2]);
      raw.map((v, i) => ({ i, f: v - fl[i] })).sort((x, y) => y.f - x.f).forEach(item => {
        if (rem > 0) { fl[item.i] += 1; rem -= 1; }
      });
      return fl;
    };
    const [nbPct, thPct, vdPct] = pctTriplet(cogCounts.nb, cogCounts.th, cogCounts.vd);
    const [bankNbPct, bankThPct, bankVdPct] = pctTriplet(bankCogCounts.nb, bankCogCounts.th, bankCogCounts.vd);
    return {
      total,
      outlineCount,
      bankCount,
      outlinePctActual: pct(outlineCount, total),
      cogCounts,
      bankCogCounts,
      nbPct,
      thPct,
      vdPct,
      bankNbPct,
      bankThPct,
      bankVdPct,
      chCounts,
      avgQuality: total > 0 ? Math.round(qScoreSum / total) : 0,
      warnCount,
      perQuestion
    };
  }

  function findSwapCandidates(targetQ, currentList, spec, grade, srcFilter = 'all') {
    if (!targetQ) return [];
    const g = Number(grade) || state.activeGrade || 12;
    const used = new Set((currentList || []).map(normExamStemKey).filter(Boolean));
    const targetCh = Number(targetQ.chapter) || 1;
    const targetCog = getQuestionCogTier(targetQ);
    const pool = [];
    if (srcFilter !== 'bank' && spec && spec.outlineSetId) {
      const os = findSetById(spec.outlineSetId);
      if (os && Array.isArray(os.questions)) os.questions.forEach(q => pool.push({ ...q, _srcTag: 'outline' }));
    }
    if (srcFilter !== 'outline') {
      getExamSourcePoolByKey((spec && spec.extraPoolId) || 'builtin', g).forEach(q => pool.push({ ...q, _srcTag: 'bank' }));
    }

    const seen = new Set();
    const candidates = [];
    pool.forEach(q => {
      if (!q || q.type !== targetQ.type) return;
      const k = normExamStemKey(q);
      if (!k || used.has(k) || seen.has(k)) return;
      seen.add(k);
      const qCog = getQuestionCogTier(q);
      const qCh = Number(q.chapter) || 1;
      let score = 0;
      if (qCh === targetCh) score += 20;
      if (qCog === targetCog) score += 10;
      if (q._srcTag === targetQ._srcTag) score += 3;
      candidates.push({ q, qCog, qCh, score });
    });
    candidates.sort((a, b) => b.score - a.score);
    return candidates.slice(0, 10);
  }

  function encodeMatrixSpec(spec) {
    try {
      const cfg = spec.config || {};
      const g = Number(spec.grade) || 12;
      const dur = clampInt(cfg.durationMin, 5, 180, 45);
      const qStr = [
        clampInt(cfg.mcqCount, 0, 100, 18),
        clampNum(cfg.mcqPts, 0.05, 5, 0.25),
        clampInt(cfg.tfCount, 0, 30, 4),
        clampNum(cfg.tfPts, 0.1, 5, 1),
        clampInt(cfg.shortCount, 0, 40, 6),
        clampNum(cfg.shortPts, 0.05, 5, 0.25),
        clampInt(cfg.essayCount, 0, 15, 0),
        clampNum(cfg.essayNotePts, 0, 10, 0)
      ].join(',');
      const op = clampInt(spec.outlinePct, 0, 100, 0);
      const mw = spec.cogWeights || { nb: 40, th: 30, vd: 30 };
      const mwStr = `${clampInt(mw.nb, 0, 100, 40)},${clampInt(mw.th, 0, 100, 30)},${clampInt(mw.vd, 0, 100, 30)}`;
      const om = spec.outsideCogMode === 'custom' ? 1 : 0;
      const ow = spec.outsideCogWeights || { nb: 0, th: 50, vd: 50 };
      const owStr = om ? `1,${clampInt(ow.nb, 0, 100, 0)},${clampInt(ow.th, 0, 100, 50)},${clampInt(ow.vd, 0, 100, 50)}` : '0';
      const oid = String(spec.outlineSetId || '').replace(/[~,;:]/g, '');
      const eid = (spec.extraPoolId && spec.extraPoolId !== 'builtin') ? String(spec.extraPoolId).replace(/[~,;:]/g, '') : '';
      const cwPairs = Object.entries(spec.chapterWeights || {})
        .filter(([k, v]) => k && Number.isFinite(Number(v)))
        .map(([k, v]) => `${String(k).replace(/[~,;:]/g, '')}:${Math.round(Number(v))}`)
        .join(';');
      // Định dạng siêu gọn v2 (~45-80 ký tự) để URL giao bài luôn tạo được mã QR dễ quét
      return ['m2', g, dur, qStr, op, mwStr, owStr, oid, eid, cwPairs].join('~');
    } catch {
      return '';
    }
  }

  function decodeMatrixSpec(rawParam) {
    try {
      if (!rawParam) return null;
      const s = String(rawParam);
      if (s.startsWith('m2~')) {
        const parts = s.split('~');
        const g = [10, 11, 12].includes(Number(parts[1])) ? Number(parts[1]) : 12;
        const dur = clampInt(parts[2], 5, 180, 45);
        const qp = (parts[3] || '').split(',');
        const def = getDefaultConfigForGrade(g);
        const cfg = {
          ...def,
          preset: 'custom',
          durationMin: dur,
          mcqCount: clampInt(qp[0], 0, 100, def.mcqCount),
          mcqPts: clampNum(qp[1], 0.05, 5, def.mcqPts),
          tfCount: clampInt(qp[2], 0, 30, def.tfCount),
          tfPts: clampNum(qp[3], 0.1, 5, def.tfPts),
          shortCount: clampInt(qp[4], 0, 40, def.shortCount),
          shortPts: clampNum(qp[5], 0.05, 5, def.shortPts),
          essayCount: clampInt(qp[6], 0, 15, def.essayCount || 0),
          essayNotePts: clampNum(qp[7], 0, 10, def.essayNotePts || 0)
        };
        const op = clampInt(parts[4], 0, 100, 0);
        const mp = (parts[5] || '').split(',');
        const cogWeights = {
          nb: clampInt(mp[0], 0, 100, 40),
          th: clampInt(mp[1], 0, 100, 30),
          vd: clampInt(mp[2], 0, 100, 30)
        };
        const op2 = (parts[6] || '0').split(',');
        const outsideCogMode = op2[0] === '1' ? 'custom' : 'same';
        const outsideCogWeights = outsideCogMode === 'custom'
          ? { nb: clampInt(op2[1], 0, 100, 0), th: clampInt(op2[2], 0, 100, 50), vd: clampInt(op2[3], 0, 100, 50) }
          : { nb: 0, th: 50, vd: 50 };
        const outlineSetId = parts[7] || '';
        const extraPoolId = parts[8] || 'builtin';
        const chapterWeights = {};
        if (parts[9]) {
          parts[9].split(';').forEach(pair => {
            const [ck, cv] = pair.split(':');
            if (ck && cv !== undefined && Number.isFinite(Number(cv))) chapterWeights[ck] = Number(cv);
          });
        }
        return {
          grade: g,
          config: cfg,
          outlinePct: op,
          outlineSetId,
          extraPoolId,
          chapterWeights: Object.keys(chapterWeights).length ? chapterWeights : null,
          cogWeights,
          outsideCogMode,
          outsideCogWeights
        };
      }
      // Tương thích ngược với link Base64 JSON cũ
      const norm = s.replace(/-/g, '+').replace(/_/g, '/');
      const bin = atob(norm);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const raw = JSON.parse(new TextDecoder('utf-8').decode(bytes));
      if (!raw || typeof raw !== 'object') return null;
      return {
        grade: [10, 11, 12].includes(Number(raw.g)) ? Number(raw.g) : 12,
        config: raw.c || null,
        outlinePct: Number(raw.op) || 0,
        outlineSetId: raw.oid || '',
        extraPoolId: raw.eid || 'builtin',
        chapterWeights: raw.cw || null,
        cogWeights: raw.mw || { nb: 40, th: 30, vd: 30 },
        outsideCogMode: raw.om ? 'custom' : 'same',
        outsideCogWeights: raw.ow || { nb: 0, th: 50, vd: 50 }
      };
    } catch {
      return null;
    }
  }

  function buildExamQuestions(preset, sourceSetId, rng, cfgOverride) {
    const useRng = rng || Math.random;
    const customSet = findSetById(sourceSetId);
    const g = state.activeGrade || 12;
    const cfg = cfgOverride || state.exam.config || getDefaultConfigForGrade(g);

    if (preset === 'custom_set' && customSet && Array.isArray(customSet.questions)) {
      return customSet.questions.map((q, i) => ({ ...q, examIdx: i }));
    }
    return buildExamByMatrixSpec({
      grade: g,
      config: cfg,
      outlineSetId: customSet ? customSet.id : '',
      outlinePct: customSet ? 100 : 0,
      extraPoolId: customSet ? 'none' : 'builtin',
      chapterWeights: getDefaultChapterWeights(g),
      cogWeights: (cfg && cfg.cogWeights) || { nb: 40, th: 30, vd: 30 }
    }, useRng);
  }

  function scoreExam(questions, answers, cfgOverride) {
    const cfg = cfgOverride || state.exam.config || {};
    const mcqUnit = Number(cfg.mcqPts) > 0 ? Number(cfg.mcqPts) : 0.25;
    const tfUnit = Number(cfg.tfPts) > 0 ? Number(cfg.tfPts) : 1.0;
    const shortUnit = Number(cfg.shortPts) > 0 ? Number(cfg.shortPts) : 0.25;

    let p1Pts = 0, p1Correct = 0, p1Total = 0;
    let p2Pts = 0, p2Full = 0, p2Total = 0;
    let p3Pts = 0, p3Correct = 0, p3Total = 0;
    let p4Total = 0;

    const details = questions.map((q, idx) => {
      const ans = answers[idx];
      if (q.type === 'essay') {
        p4Total += 1;
        return { q, ok: true, isEssay: true, pts: 0, maxPts: 0, userVal: ans ? String(ans).trim() : '' };
      }
      if (q.type === 'mcq') {
        p1Total += 1;
        const ok = typeof ans === 'number' && ans === q.answer;
        if (ok) { p1Correct += 1; p1Pts += mcqUnit; }
        return { q, ok, pts: ok ? mcqUnit : 0, maxPts: mcqUnit, userVal: typeof ans === 'number' ? String.fromCharCode(65 + ans) : 'Chưa chọn' };
      }
      if (q.type === 'tf') {
        p2Total += 1;
        const stObj = (ans && typeof ans === 'object') ? ans : {};
        const stmts = q.statements || [];
        let rightCount = 0;
        stmts.forEach((st, si) => {
          if (stObj[si] === Boolean(st.answer)) rightCount += 1;
        });
        const ratio = rightCount === 4 ? 1.0 : (rightCount === 3 ? 0.5 : (rightCount === 2 ? 0.25 : (rightCount === 1 ? 0.1 : 0)));
        const pts = Math.round(tfUnit * ratio * 100) / 100;
        p2Pts += pts;
        if (rightCount === 4) p2Full += 1;
        return { q, ok: rightCount === 4, rightCount, totalStmts: stmts.length, pts, maxPts: tfUnit, userStmts: stObj };
      }
      p3Total += 1;
      const chk = checkNumericMatch(ans, q.answer, q.tolerance);
      const ok = chk.valid && chk.isCorrect;
      if (ok) { p3Correct += 1; p3Pts += shortUnit; }
      return { q, ok, pts: ok ? shortUnit : 0, maxPts: shortUnit, userVal: ans ? String(ans).trim() : 'Chưa trả lời' };
    });

    const maxScore = p1Total * mcqUnit + p2Total * tfUnit + p3Total * shortUnit;
    const rawScore = p1Pts + p2Pts + p3Pts;
    const scale10 = maxScore > 0 ? Math.round(((rawScore / maxScore) * 10) * 100) / 100 : 0;

    return {
      rawScore: Math.round(rawScore * 100) / 100,
      maxScore: Math.round(maxScore * 100) / 100,
      scale10,
      p1Correct, p1Total, p1Pts: Math.round(p1Pts * 100) / 100,
      p2Full, p2Total, p2Pts: Math.round(p2Pts * 100) / 100,
      p3Correct, p3Total, p3Pts: Math.round(p3Pts * 100) / 100,
      p4Total,
      essayNotePts: Number(cfg.essayNotePts) || 0,
      details
    };
  }

  function startExamRun(overrideQuestions = null, overrideDurationMin = 0) {
    if (shellCtx && typeof shellCtx.enterFullscreen === 'function') {
      shellCtx.enterFullscreen();
    }
    const ex = state.exam;
    if (Array.isArray(overrideQuestions) && overrideQuestions.length) {
      ex.questions = overrideQuestions;
    } else if (ex.pendingMatrixSpec) {
      ex.questions = buildExamByMatrixSpec(ex.pendingMatrixSpec, Math.random);
    } else {
      ex.questions = buildExamQuestions(ex.preset, ex.sourceSetId, Math.random, ex.config);
    }
    if (ex.pendingShuffleFlag && !Array.isArray(overrideQuestions) && window.APP_TEACHER_BANK && typeof window.APP_TEACHER_BANK.shuffleQuestionsForVariant === 'function') {
      ex.questions = window.APP_TEACHER_BANK.shuffleQuestionsForVariant(ex.questions, Math.floor(Math.random() * 1e6) + Date.now(), { shuffleMcqOptions: true });
    }
    if (!ex.questions.length) {
      alert('Nguồn đề hiện tại chưa có câu hỏi phù hợp với cấu hình đã chọn. Vui lòng tăng số câu hoặc chọn bộ đề khác.');
      return;
    }
    ex.answers = {};
    ex.essayHintsOpen = {};
    ex.scoreReport = null;
    ex.onlyUnansweredFilter = false;
    const cfgMin = overrideDurationMin > 0
      ? overrideDurationMin
      : clampInt(ex.config && ex.config.durationMin, 5, 180, 45);
    ex.durationSec = (ex.preset === 'custom_set' && !overrideDurationMin) ? Math.max(300, ex.questions.length * 90) : (cfgMin * 60);
    ex.timeLeft = ex.durationSec;
    ex.startedAt = Date.now();
    ex.phase = 'running';

    stopExamTimer();
    examTimerId = setInterval(() => {
      ex.timeLeft -= 1;
      const clockText = `⏱️ ${formatClock(ex.timeLeft)}`;
      const isDanger = ex.timeLeft <= 120;
      const clock = $('hk1-exam-clock');
      if (clock) {
        clock.textContent = clockText;
        clock.classList.toggle('danger', isDanger);
      }
      const sideClock = $('hk1-exam-side-clock');
      if (sideClock) {
        sideClock.textContent = clockText;
        sideClock.classList.toggle('danger', isDanger);
      }
      if (ex.timeLeft <= 0) {
        finishExamRun();
      }
    }, 1000);
    renderExamTab();
  }

  function finishExamRun() {
    stopExamTimer();
    const ex = state.exam;
    ex.finishedAt = Date.now();
    ex.phase = 'finished';
    ex.scoreReport = scoreExam(ex.questions, ex.answers, ex.config);
    if (window.APP_QSTATS && Array.isArray(ex.questions)) {
      window.APP_QSTATS.recordUsage('review-hk1', ex.questions, 'exam');
    }

    const xpGain = Math.round(ex.scoreReport.scale10 * 12) + (ex.scoreReport.scale10 >= 8 ? 30 : 0);
    if (shellCtx && xpGain > 0) {
      shellCtx.recordOutcome({
        topicId: 'review-hk1',
        area: 'exam',
        itemId: `g${state.activeGrade}_${ex.preset}`,
        itemLabel: `Thi thử HK1 Sinh ${state.activeGrade}`,
        detailKey: `hk1:g${state.activeGrade}:exam:${ex.startedAt}`,
        xpAmount: xpGain,
        reason: `Hoàn thành Đề thi thử Sinh ${state.activeGrade} (${ex.scoreReport.scale10}/10 điểm)`,
        isCorrect: ex.scoreReport.scale10 >= 5
      });
    }
    renderExamTab();
  }

  function getTeacherDesignerSpec(ex, grade) {
    const g = Number(grade) || state.activeGrade || 12;
    return {
      grade: g,
      config: ex.config || getDefaultConfigForGrade(g),
      outlineSetId: ex.outlineSetId || '',
      outlinePct: ex.outlineSetId ? clampInt(ex.outlinePct, 0, 100, 50) : 0,
      extraPoolId: ex.extraPoolId || 'builtin',
      chapterWeights: ex.chapterWeights || getDefaultChapterWeights(g),
      cogWeights: ex.cogWeights || { nb: 40, th: 30, vd: 30 },
      outsideCogMode: ex.outsideCogMode === 'custom' ? 'custom' : 'same',
      outsideCogWeights: ex.outsideCogWeights || { nb: 0, th: 50, vd: 50 }
    };
  }

  function renderTeacherExamDesigner(box, { ex, gm, displaySets }) {
    const g = state.activeGrade;
    const bankMeta = getBankForGrade(g);
    const chapters = bankMeta.CHAPTERS || [{ id: 1, short: 'Ch.1' }, { id: 2, short: 'Ch.2' }, { id: 3, short: 'Ch.3' }];
    const gradeSets = displaySets.filter(s => (Number(s.grade) || 12) === g);
    // Tuyệt đối không fallback sang bộ đề của Khối khác (tránh chọn nhầm đề Khối 12 khi tạo đề Khối 11)
    const setChoices = gradeSets;
    if (ex.outlineSetId && !setChoices.some(s => s.id === ex.outlineSetId)) {
      ex.outlineSetId = '';
      ex.outlinePct = 0;
    }

    const cfg = ex.config || getDefaultConfigForGrade(g);
    const spec = getTeacherDesignerSpec(ex, g);
    const extraPool = getExamSourcePoolByKey(ex.extraPoolId || 'builtin', g);
    const outlineSetObj = ex.outlineSetId ? findSetById(ex.outlineSetId) : null;
    const outlineList = (outlineSetObj && Array.isArray(outlineSetObj.questions)) ? outlineSetObj.questions : [];
    const activeCountPool = (ex.outlineSetId && spec.outlinePct === 100)
      ? outlineList
      : ((ex.outlineSetId && spec.outlinePct > 0) ? [...outlineList, ...extraPool] : extraPool);
    const avail = {
      mcq: activeCountPool.filter(q => q.type === 'mcq').length,
      tf: activeCountPool.filter(q => q.type === 'tf').length,
      short: activeCountPool.filter(q => q.type === 'short').length,
      essay: activeCountPool.filter(q => q.type === 'essay').length
    };
    const summary = getExamConfigSummary(cfg, null);

    // Đếm sẵn có theo Mức độ & Chương để hiển thị ngay tại Bước 2
    const combinedAvailPool = activeCountPool;
    const poolCogAvail = { nb: 0, th: 0, vd: 0 };
    const extraCogAvail = { nb: 0, th: 0, vd: 0 };
    const poolChAvail = {};
    chapters.forEach(c => { poolChAvail[c.id] = 0; });
    combinedAvailPool.forEach(q => {
      const t = getQuestionCogTier(q);
      poolCogAvail[t] += 1;
      const cid = Number(q && q.chapter) || 1;
      if (poolChAvail[cid] !== undefined) poolChAvail[cid] += 1;
    });
    extraPool.forEach(q => {
      extraCogAvail[getQuestionCogTier(q)] += 1;
    });

    if (ex.designerStep === 3 && (!Array.isArray(ex.draftExamQuestions) || !ex.draftExamQuestions.length)) {
      ex.draftExamQuestions = buildExamByMatrixSpec(spec, Math.random);
    }

    const audit = ex.draftExamQuestions.length
      ? auditExamQuestions(ex.draftExamQuestions, spec, g)
      : { total: 0, outlineCount: 0, bankCount: 0, outlinePctActual: 0, nbPct: 0, thPct: 0, vdPct: 0, bankCogCounts: { nb: 0, th: 0, vd: 0 }, avgQuality: 0, warnCount: 0, perQuestion: [] };

    const tState = (CLOUD && CLOUD.getCachedTeacherState) ? CLOUD.getCachedTeacherState() : {};
    const canVip = Boolean((CLOUD && CLOUD.isSuperAdmin && CLOUD.isSuperAdmin()) || tState.isVipActive);
    const hasBasicPool = (state.library.cloudPoolSets || []).some(s => Number(s.grade || 12) === g && s.poolTier !== 'vip');
    const cog = ex.cogWeights || { nb: 40, th: 30, vd: 30 };
    const outCog = ex.outsideCogWeights || { nb: 0, th: 50, vd: 50 };
    const outMode = ex.outsideCogMode === 'custom' ? 'custom' : 'same';
    const chW = ex.chapterWeights || getDefaultChapterWeights(g);
    const cogSum = (Number(cog.nb) || 0) + (Number(cog.th) || 0) + (Number(cog.vd) || 0);
    const outCogSum = (Number(outCog.nb) || 0) + (Number(outCog.th) || 0) + (Number(outCog.vd) || 0);
    const chSum = chapters.reduce((s, c) => s + (Number(chW[c.id]) || 0), 0);

    // Ước lượng số câu quy đổi theo từng tỉ trọng
    const estOutlineQ = ex.outlineSetId ? Math.round((summary.totalQ * spec.outlinePct) / 100) : 0;
    const estOutsideQ = Math.max(0, summary.totalQ - estOutlineQ);
    const estGlobalCog = allocateByWeights(summary.totalQ, ['nb', 'th', 'vd'], cog);
    const estOutsideCog = allocateByWeights(estOutsideQ, ['nb', 'th', 'vd'], outCog);
    const estChAlloc = allocateByWeights(summary.totalQ, chapters.map(c => c.id), chW);

    const curStep = ex.designerStep || 1;
    const cogBadge = { nb: ['NB • Biết', 'blue'], th: ['TH • Hiểu', 'green'], vd: ['VD • Vận dụng', 'purple'] };
    const swapListCache = {};
    const draftFilter = ex.draftFilter || 'all';
    const swapFilter = ex.swapSourceFilter || 'all';
    const examLabelVal = ex.examLabel || `ĐỀ KIỂM TRA CUỐI HỌC KÌ I — ${gm.label.toUpperCase()}`;

    const cogRowsMeta = [
      { key: 'nb', id: 'hk1-td-cog-nb', label: 'Nhận biết (NB)', val: cog.nb || 0 },
      { key: 'th', id: 'hk1-td-cog-th', label: 'Thông hiểu (TH)', val: cog.th || 0 },
      { key: 'vd', id: 'hk1-td-cog-vd', label: 'Vận dụng / VDC (VD)', val: cog.vd || 0 }
    ];
    const outCogRowsMeta = [
      { key: 'nb', id: 'hk1-td-out-nb', label: 'Nhận biết (NB)', val: outCog.nb || 0 },
      { key: 'th', id: 'hk1-td-out-th', label: 'Thông hiểu (TH)', val: outCog.th || 0 },
      { key: 'vd', id: 'hk1-td-out-vd', label: 'Vận dụng / VDC (VD)', val: outCog.vd || 0 }
    ];

    box.innerHTML = `
      <div class="section-box" style="margin-bottom:10px">
        <div class="section-title-row" style="margin-bottom:6px">
          <div class="title-row">
            <h3 style="margin:0">📝 Xưởng Biên soạn Đề chuẩn Bộ GD&amp;ĐT — ${escapeHtml(gm.label)}</h3>
            <span class="badge green">CV 7991 • 2025</span>
          </div>
          <button type="button" id="btn-hk1-ex-preview" class="small-btn accent-outline">👁️ Xem thử như HS</button>
        </div>
        <div class="hk1-cfg-summary-pill" id="hk1-cfg-summary-pill">
          <span>📊 <strong>${summary.totalQ} câu</strong> (${summary.mcqActual} TN + ${summary.tfActual} Đ/S + ${summary.shortActual} Số) • ${summary.durationMin} phút • ${formatPts(summary.objMax)}đ${summary.essayNotePts > 0 ? ` + ${formatPts(summary.essayNotePts)}đ TL` : ''}</span>
          <span>📚 Đề cương: <strong>${spec.outlinePct}%</strong> • Ngoài ĐC: <strong>${100 - spec.outlinePct}%${outMode === 'custom' ? ` (${outCog.nb}-${outCog.th}-${outCog.vd}%)` : ''}</strong> • Chung: <strong>${cog.nb || 0}-${cog.th || 0}-${cog.vd || 0}%</strong></span>
        </div>
      </div>

      <div class="hk1-designer-wrap">
        <!-- BƯỚC 1 -->
        <div class="hk1-acc-step ${curStep === 1 ? 'is-open' : ''}">
          <button type="button" class="hk1-acc-head" data-td-step="1">
            <span class="hk1-acc-head-left">
              <span class="hk1-acc-num">1</span>
              <strong>Khung cấu trúc đề, Quy định trường &amp; Tỉ lệ Đề cương</strong>
            </span>
            <span class="badge blue">${summary.totalQ} câu • ${spec.outlinePct}% Đề cương ${curStep === 1 ? '▴' : '▾'}</span>
          </button>
          <div class="hk1-acc-body ${curStep === 1 ? '' : 'hidden'}">
            <div class="hk1-school-bar">
              <label class="export-field">
                <span>🏫 Tên Trường / Đơn vị (tự điền khi in Đề &amp; Ma trận):</span>
                <input type="text" id="hk1-td-school-name" value="${escapeHtml(ex.schoolName || '')}" placeholder="VD: TRƯỜNG THPT NGUYỄN DU (để trống nếu dùng mặc định)" />
              </label>
              <label class="export-field">
                <span>📝 Tiêu đề kỳ kiểm tra (theo quy định trường):</span>
                <input type="text" id="hk1-td-exam-label" value="${escapeHtml(examLabelVal)}" placeholder="VD: ĐỀ KIỂM TRA CUỐI HỌC KÌ I — SINH HỌC 12" />
              </label>
            </div>

            <div class="hk1-filters-grid" style="grid-template-columns:repeat(auto-fit,minmax(230px,1fr))">
              <label class="export-field">
                <span>Mẫu cấu trúc Bộ GD&amp;ĐT (${escapeHtml(gm.short)}):</span>
                <select id="hk1-ex-preset" class="compact-select">
                  ${Object.values(EXAM_PRESETS).map(p => `<option value="${p.id}" ${ex.preset === p.id ? 'selected' : ''}>${escapeHtml(p.label)}</option>`).join('')}
                </select>
              </label>
              <label class="export-field">
                <span>Đề cương ôn tập của GV (nếu muốn trộn):</span>
                <select id="hk1-td-outline-set" class="compact-select">
                  <option value="">-- Không lấy từ Đề cương (0%) --</option>
                  ${setChoices.map(s => `<option value="${escapeHtml(s.id)}" ${ex.outlineSetId === s.id ? 'selected' : ''}>📄 ${escapeHtml(s.title)} (${(s.questions || []).length} câu)</option>`).join('')}
                </select>
              </label>
              <label class="export-field">
                <span>Nguồn bổ sung câu ngoài Đề cương:</span>
                <select id="hk1-td-extra-pool" class="compact-select">
                  <option value="builtin" ${ex.extraPoolId === 'builtin' ? 'selected' : ''}>📚 Ngân hàng chuẩn ${escapeHtml(gm.short)} (100 câu)</option>
                  ${hasBasicPool ? `<option value="pool_basic" ${ex.extraPoolId === 'pool_basic' ? 'selected' : ''}>🌐 Kho dùng chung Cơ bản + Ngân hàng chuẩn</option>` : ''}
                  ${canVip ? `<option value="pool_vip" ${ex.extraPoolId === 'pool_vip' ? 'selected' : ''}>👑 Kho Tài nguyên Cấp cao + Kho chung</option>` : ''}
                </select>
              </label>
            </div>

            <div style="margin:10px 0;padding:10px 12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px">
              <div class="section-title-row" style="margin-bottom:6px">
                <strong style="font-size:0.9rem">📊 Tỉ lệ câu hỏi lấy từ Đề cương: <span id="hk1-td-pct-label" style="color:#0284c7">${spec.outlinePct}%</span></strong>
                <span class="helper-text" style="font-size:0.84rem">${ex.outlineSetId ? `(<strong>${estOutlineQ} câu</strong> Đề cương + <strong>${estOutsideQ} câu</strong> Ngoài Đề cương)` : 'Chọn một Đề cương ở trên để bật thanh kéo tỉ lệ'}</span>
              </div>
              <input type="range" id="hk1-td-outline-slider" min="0" max="100" step="5" value="${spec.outlinePct}" ${ex.outlineSetId ? '' : 'disabled'} style="width:100%" />
              <div class="hk1-pill-row" style="margin-top:6px">
                ${[0, 50, 70, 100].map(p => `<button type="button" class="hk1-pill-btn ${spec.outlinePct === p ? 'active' : ''}" data-td-pct="${p}" ${ex.outlineSetId ? '' : 'disabled'}>${p === 0 ? '0% Chỉ Ngân hàng' : (p === 100 ? '100% Đề cương' : `${p}% Đề cương`)}</button>`).join('')}
              </div>
            </div>

            <div class="hk1-custom-cfg-box" style="margin-top:8px">
              <div class="section-title-row" style="margin-bottom:4px">
                <strong style="font-size:0.88rem">Chi tiết số câu, thang điểm &amp; thời gian (sẵn có ~${avail.mcq} TN • ${avail.tf} Đ/S • ${avail.short} Số)</strong>
                <button type="button" id="btn-hk1-save-grade-cfg" class="small-btn primary-outline">💾 Lưu Mẫu quy định trường (${escapeHtml(gm.short)})</button>
              </div>
              <div class="hk1-custom-cfg-grid">
                <div class="hk1-cfg-card">
                  <div class="hk1-cfg-card-head"><span>Phần I (MCQ)</span><span class="hk1-cfg-avail">có ${avail.mcq} câu</span></div>
                  <div class="hk1-cfg-pair">
                    <label class="hk1-cfg-mini"><span>Số câu</span><input type="number" id="cfg-mcq-cnt" min="0" max="100" value="${cfg.mcqCount}" /></label>
                    <label class="hk1-cfg-mini"><span>Điểm/câu</span><input type="number" id="cfg-mcq-pts" step="0.05" min="0.05" max="5" value="${cfg.mcqPts}" /></label>
                  </div>
                </div>
                <div class="hk1-cfg-card">
                  <div class="hk1-cfg-card-head"><span>Phần II (Đ/S)</span><span class="hk1-cfg-avail">có ${avail.tf} câu</span></div>
                  <div class="hk1-cfg-pair">
                    <label class="hk1-cfg-mini"><span>Số câu</span><input type="number" id="cfg-tf-cnt" min="0" max="30" value="${cfg.tfCount}" /></label>
                    <label class="hk1-cfg-mini"><span>Điểm tối đa</span><input type="number" id="cfg-tf-pts" step="0.1" min="0.1" max="5" value="${cfg.tfPts}" /></label>
                  </div>
                </div>
                <div class="hk1-cfg-card">
                  <div class="hk1-cfg-card-head"><span>Phần III (Số)</span><span class="hk1-cfg-avail">có ${avail.short} câu</span></div>
                  <div class="hk1-cfg-pair">
                    <label class="hk1-cfg-mini"><span>Số câu</span><input type="number" id="cfg-short-cnt" min="0" max="40" value="${cfg.shortCount}" /></label>
                    <label class="hk1-cfg-mini"><span>Điểm/câu</span><input type="number" id="cfg-short-pts" step="0.05" min="0.05" max="5" value="${cfg.shortPts}" /></label>
                  </div>
                </div>
                <div class="hk1-cfg-card">
                  <div class="hk1-cfg-card-head"><span>⏱️ Thời gian &amp; Tự luận</span>${avail.essay ? `<span class="hk1-cfg-avail">có ${avail.essay} TL</span>` : ''}</div>
                  <div class="hk1-cfg-pair">
                    <label class="hk1-cfg-mini"><span>Phút</span><input type="number" id="cfg-dur-min" min="5" max="180" value="${cfg.durationMin}" /></label>
                    <label class="hk1-cfg-mini"><span>Số câu TL</span><input type="number" id="cfg-essay-cnt" min="0" max="15" value="${cfg.essayCount || 0}" /></label>
                    <label class="hk1-cfg-mini"><span>Tự luận (đ)</span><input type="number" id="cfg-essay-pts" step="0.5" min="0" max="10" value="${cfg.essayNotePts || 0}" /></label>
                  </div>
                </div>
              </div>
              <div id="hk1-cfg-saved-msg" class="feedback-box success hidden" style="margin-top:6px"></div>
            </div>

            <div style="display:flex;justify-content:flex-end;margin-top:10px">
              <button type="button" id="btn-hk1-td-next2" class="ctrl-btn export-primary">Tiếp tục Bước 2: Thiết lập Ma trận →</button>
            </div>
          </div>
        </div>

        <!-- BƯỚC 2 -->
        <div class="hk1-acc-step ${curStep === 2 ? 'is-open' : ''}">
          <button type="button" class="hk1-acc-head" data-td-step="2">
            <span class="hk1-acc-head-left">
              <span class="hk1-acc-num">2</span>
              <strong>Ma trận Chương, Mức độ Nhận thức &amp; Phân bổ Ngoài Đề cương</strong>
            </span>
            <span class="badge purple">Chung ${cog.nb || 0}-${cog.th || 0}-${cog.vd || 0}%${outMode === 'custom' ? ` • Ngoài ĐC ${outCog.nb}-${outCog.th}-${outCog.vd}%` : ''} ${curStep === 2 ? '▴' : '▾'}</span>
          </button>
          <div class="hk1-acc-body ${curStep === 2 ? '' : 'hidden'}">
            <!-- 2A: Mức độ nhận thức chung -->
            <div class="hk1-step2-section">
              <div class="hk1-step2-head">
                <span class="hk1-step2-title">🧠 1. Tỉ lệ Mức độ Nhận thức toàn đề (${summary.totalQ} câu)</span>
                <span class="badge ${cogSum === 100 ? 'green' : 'amber'}">Tổng: ${cogSum}% ${cogSum !== 100 ? '(tự chuẩn hóa 100%)' : ''}</span>
              </div>
              <div class="hk1-pill-row" style="margin-bottom:8px">
                <button type="button" class="hk1-pill-btn ${cog.nb === 40 && cog.th === 30 && cog.vd === 30 ? 'active' : ''}" data-td-cog="40,30,30">🎯 Chuẩn Bộ 40–30–30</button>
                <button type="button" class="hk1-pill-btn ${cog.nb === 50 && cog.th === 30 && cog.vd === 20 ? 'active' : ''}" data-td-cog="50,30,20">📘 Cơ bản 50–30–20</button>
                <button type="button" class="hk1-pill-btn ${cog.nb === 30 && cog.th === 40 && cog.vd === 30 ? 'active' : ''}" data-td-cog="30,40,30">🔥 Phân hóa 30–40–30</button>
                <button type="button" class="hk1-pill-btn ${cog.nb === 50 && cog.th === 50 && cog.vd === 0 ? 'active' : ''}" data-td-cog="50,50,0">⚡ Kiểm tra nhanh 50–50–0</button>
              </div>
              <div class="hk1-step2-list">
                ${cogRowsMeta.map(r => {
                  const needN = estGlobalCog[r.key] || 0;
                  const stockN = poolCogAvail[r.key] || 0;
                  const barW = cogSum > 0 ? Math.min(100, Math.round((r.val / cogSum) * 100)) : 0;
                  return `
                    <div class="hk1-step2-row">
                      <div class="hk1-step2-label-col">
                        <span class="hk1-step2-label">${r.label}</span>
                        <span class="hk1-step2-meta ${needN > stockN ? 'is-warn' : ''}">Dự kiến rút: <strong>${needN} câu</strong> • Trong nguồn sẵn: <strong>${stockN} câu</strong>${needN > stockN ? ' (thiếu nhẹ, sẽ tự bù)' : ''}</span>
                      </div>
                      <div class="hk1-pct-bar"><div class="hk1-pct-fill" style="width:${barW}%"></div></div>
                      <div class="hk1-pct-ctrl">
                        <input type="number" id="${r.id}" class="hk1-pct-input" min="0" max="100" value="${r.val}" />
                        <span class="hk1-pct-unit">%</span>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>

            <!-- 2B: Phân bổ riêng cho câu Ngoài Đề cương -->
            <div class="hk1-step2-section" style="border-color:#c4b5fd;background:#faf5ff">
              <div class="hk1-step2-head">
                <span class="hk1-step2-title">🌐 2. Mức độ riêng cho nhóm "Câu hỏi Ngoài Đề cương" (${estOutsideQ} câu)</span>
                ${outMode === 'custom' ? `<span class="badge ${outCogSum === 100 ? 'purple' : 'amber'}">Tổng Ngoài ĐC: ${outCogSum}%</span>` : '<span class="badge blue">Đang lấy theo tỉ lệ chung</span>'}
              </div>
              <div class="hk1-pill-row" style="margin-bottom:8px">
                <button type="button" class="hk1-pill-btn ${outMode === 'same' ? 'active' : ''}" data-td-out-mode="same">🔗 Theo ma trận chung toàn đề</button>
                <button type="button" class="hk1-pill-btn ${outMode === 'custom' ? 'active' : ''}" data-td-out-mode="custom">🎯 Tùy chỉnh riêng NB / TH / VD cho Ngoài Đề cương</button>
              </div>
              ${outMode === 'custom' ? `
                ${estOutsideQ === 0 ? '<div class="feedback-box info" style="margin:0 0 8px;text-align:left;font-size:0.86rem">ℹ️ Đề hiện tại đang lấy 100% từ Đề cương (0 câu ngoài ĐC). Hãy giảm thanh kéo <strong>% Đề cương</strong> ở Bước 1 xuống (VD 70%) để áp dụng tỉ lệ riêng này.</div>' : ''}
                <div class="hk1-pill-row" style="margin-bottom:8px">
                  <button type="button" class="hk1-pill-btn ${outCog.nb === 0 && outCog.th === 50 && outCog.vd === 50 ? 'active' : ''}" data-td-out-cog="0,50,50">🔥 Phân hóa 0–50–50</button>
                  <button type="button" class="hk1-pill-btn ${outCog.nb === 20 && outCog.th === 50 && outCog.vd === 30 ? 'active' : ''}" data-td-out-cog="20,50,30">📘 Thông hiểu cao 20–50–30</button>
                  <button type="button" class="hk1-pill-btn ${outCog.nb === 0 && outCog.th === 30 && outCog.vd === 70 ? 'active' : ''}" data-td-out-cog="0,30,70">🚀 Vận dụng cao 0–30–70</button>
                </div>
                <div class="hk1-step2-list">
                  ${outCogRowsMeta.map(r => {
                    const needN = estOutsideCog[r.key] || 0;
                    const stockN = extraCogAvail[r.key] || 0;
                    const barW = outCogSum > 0 ? Math.min(100, Math.round((r.val / outCogSum) * 100)) : 0;
                    return `
                      <div class="hk1-step2-row" style="background:#ffffff">
                        <div class="hk1-step2-label-col">
                          <span class="hk1-step2-label">${r.label} (Ngoài ĐC)</span>
                          <span class="hk1-step2-meta ${needN > stockN ? 'is-warn' : ''}">Dự kiến rút: <strong>${needN}/${estOutsideQ} câu</strong> • Kho ngoài ĐC có: <strong>${stockN} câu</strong></span>
                        </div>
                        <div class="hk1-pct-bar"><div class="hk1-pct-fill is-outside" style="width:${barW}%"></div></div>
                        <div class="hk1-pct-ctrl">
                          <input type="number" id="${r.id}" class="hk1-pct-input" min="0" max="100" value="${r.val}" />
                          <span class="hk1-pct-unit">%</span>
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              ` : '<div class="helper-text" style="margin:0;font-size:0.86rem">ℹ️ Bật <strong>"🎯 Tùy chỉnh riêng NB / TH / VD"</strong> nếu thầy/cô muốn phần Đề cương kiểm tra kiến thức cơ bản, còn các câu <strong>Ngoài Đề cương</strong> tập trung đánh giá Thông hiểu &amp; Vận dụng.</div>'}
            </div>

            <!-- 2C: Phân bổ theo Chương -->
            <div class="hk1-step2-section" style="margin-bottom:0">
              <div class="hk1-step2-head">
                <span class="hk1-step2-title">📚 3. Phân bổ tỉ lệ theo Chương (${escapeHtml(gm.short)})</span>
                <div style="display:flex;gap:6px;align-items:center">
                  <span class="badge ${chSum === 100 ? 'green' : 'amber'}">Tổng: ${chSum}%</span>
                  <button type="button" id="btn-hk1-td-even-ch" class="small-btn">⚖️ Chia đều</button>
                </div>
              </div>
              <div class="hk1-step2-list">
                ${chapters.map(ch => {
                  const wVal = chW[ch.id] !== undefined ? Number(chW[ch.id]) : Math.round(100 / chapters.length);
                  const needCh = estChAlloc[ch.id] || 0;
                  const stockCh = poolChAvail[ch.id] || 0;
                  const barW = chSum > 0 ? Math.min(100, Math.round((wVal / chSum) * 100)) : 0;
                  return `
                    <div class="hk1-step2-row">
                      <div class="hk1-step2-label-col">
                        <span class="hk1-step2-label">${escapeHtml(ch.name || ch.short)}</span>
                        <span class="hk1-step2-meta ${needCh > stockCh ? 'is-warn' : ''}">Dự kiến rút: <strong>${needCh} câu</strong> • Kho sẵn: <strong>${stockCh} câu</strong></span>
                      </div>
                      <div class="hk1-pct-bar"><div class="hk1-pct-fill" style="width:${barW}%"></div></div>
                      <div class="hk1-pct-ctrl">
                        <input type="number" class="hk1-pct-input" data-td-ch-inp="${ch.id}" min="0" max="100" value="${wVal}" />
                        <span class="hk1-pct-unit">%</span>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>

            <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:12px">
              <button type="button" class="small-btn" data-td-step="1">← Quay lại Bước 1</button>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <button type="button" id="btn-hk1-td-save-rule2" class="small-btn primary-outline">💾 Lưu Mẫu quy định</button>
                <button type="button" id="btn-hk1-td-generate" class="ctrl-btn export-primary">⚡ Rút đề theo Ma trận &amp; Kiểm định</button>
              </div>
            </div>
            <div id="hk1-td-step2-msg" class="feedback-box success hidden" style="margin-top:8px"></div>
          </div>
        </div>

        <!-- BƯỚC 3 -->
        <div class="hk1-acc-step ${curStep === 3 ? 'is-open' : ''}">
          <button type="button" class="hk1-acc-head" data-td-step="3">
            <span class="hk1-acc-head-left">
              <span class="hk1-acc-num">3</span>
              <strong>Kiểm định, Lọc nhanh Ngoài Đề cương &amp; Xuất Đề / Ma trận – Đặc tả</strong>
            </span>
            <span class="badge ${audit.warnCount ? 'amber' : 'green'}">${audit.total} câu • Ngoài ĐC: ${audit.bankCount} • CL ${audit.avgQuality}/100 ${curStep === 3 ? '▴' : '▾'}</span>
          </button>
          <div class="hk1-acc-body ${curStep === 3 ? '' : 'hidden'}">
            <div class="feedback-box ${audit.warnCount ? 'info' : 'success'}" style="margin-bottom:10px;text-align:left">
              <div><strong>📊 Đối soát thực tế:</strong> Khớp <strong>${audit.total}/${summary.totalQ} câu</strong> • Mức độ toàn đề: <strong>Biết ${audit.nbPct}% – Hiểu ${audit.thPct}% – Vận dụng ${audit.vdPct}%</strong> • Chất lượng TB: <strong>${audit.avgQuality}/100đ</strong></div>
              <div style="margin-top:3px">📄 Trong Đề cương: <strong>${audit.outlineCount} câu (${audit.outlinePctActual}%)</strong> • 🌐 Ngoài Đề cương: <strong>${audit.bankCount} câu (${100 - audit.outlinePctActual}%)</strong> ${audit.bankCount > 0 ? `(<em>NB ${audit.bankCogCounts.nb} • TH ${audit.bankCogCounts.th} • VD ${audit.bankCogCounts.vd}</em>)` : ''}</div>
              ${audit.warnCount ? `<div style="margin-top:3px;color:#b45309">⚠️ Có <strong>${audit.warnCount} câu</strong> cần lưu ý (thiếu giải thích/ảnh hoặc trùng ý) — bấm <strong>🔄 Đổi câu</strong> ngay trên câu đó để thay thế.</div>` : ''}
            </div>

            <div style="padding:10px 12px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;margin-bottom:10px">
              <div style="display:grid;gap:8px;margin-bottom:8px">
                <div class="hk1-pill-row">
                  <strong style="font-size:0.86rem">📤 Cách giao cho HS:</strong>
                  <button type="button" class="hk1-pill-btn ${ex.assignMode !== 'dynamic' ? 'active' : ''}" data-td-assign-mode="fixed">📌 Giao Đề cố định đã chốt</button>
                  <button type="button" class="hk1-pill-btn ${ex.assignMode === 'dynamic' ? 'active' : ''}" data-td-assign-mode="dynamic">🎲 Giao Đề động theo Ma trận (mỗi HS 1 đề)</button>
                </div>
                <div class="hk1-pill-row">
                  <strong style="font-size:0.86rem">🎯 Hình thức HS làm:</strong>
                  <button type="button" class="hk1-pill-btn ${(!ex.assignType || ex.assignType === 'both') ? 'active' : ''}" data-td-assign-type="both">⚡ Thi thử &amp; Luyện tập</button>
                  <button type="button" class="hk1-pill-btn ${ex.assignType === 'exam' ? 'active' : ''}" data-td-assign-type="exam">⏱️ Chỉ Thi thử</button>
                  <button type="button" class="hk1-pill-btn ${ex.assignType === 'practice' ? 'active' : ''}" data-td-assign-type="practice">📘 Chỉ Luyện tập</button>
                </div>
                ${ex.assignMode !== 'dynamic' ? `
                  <label style="font-size:0.84rem;display:inline-flex;align-items:center;gap:6px">
                    <input type="checkbox" id="hk1-td-assign-shuffle" ${ex.assignShuffle !== false ? 'checked' : ''} />
                    <span>🔀 Tự xáo thứ tự câu &amp; đáp án A/B/C/D cho từng học sinh khi thi online (chống quay cóp)</span>
                  </label>
                ` : '<div class="helper-text" style="margin:0;font-size:0.82rem">ℹ️ Link giao bài mang theo trọn cấu hình Ma trận (% Đề cương, % Ngoài Đề cương riêng, % Chương) để mỗi HS nhận một đề tương đương.</div>'}
                <div class="hk1-pill-row" style="border-top:1px dashed #cbd5e1;padding-top:8px">
                  <label style="font-size:0.84rem;display:inline-flex;align-items:center;gap:6px">
                    <input type="checkbox" id="hk1-td-inc-matrix" ${ex.exportIncludeMatrix !== false ? 'checked' : ''} />
                    <span>📋 Đính kèm Ma trận &amp; Bảng đặc tả ở đầu khi xuất Đề thi</span>
                  </label>
                  <label style="font-size:0.84rem;display:inline-flex;align-items:center;gap:6px;margin-left:8px">
                    <span>Số mã đề trộn:</span>
                    <select id="hk1-td-variants-cnt" class="compact-select">
                      ${[1, 2, 3, 4].map(n => `<option value="${n}" ${(Number(ex.exportVariantsCount) || 1) === n ? 'selected' : ''}>${n} mã đề (101${n > 1 ? `..${100 + n}` : ''})</option>`).join('')}
                    </select>
                  </label>
                </div>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <button type="button" id="btn-hk1-ex-assign" class="ctrl-btn export-primary">📤 Giao bài cho lớp</button>
                <button type="button" id="btn-hk1-td-export-matrix" class="small-btn primary-outline">📋 In Ma trận &amp; Bảng đặc tả</button>
                <button type="button" id="btn-hk1-ex-export" class="small-btn primary-outline">🖨️ Xuất Đề thi (Word / PDF)</button>
                <button type="button" id="btn-hk1-td-save-set" class="small-btn accent-outline">💾 Lưu thành Bộ đề riêng</button>
                <button type="button" id="btn-hk1-td-redraw" class="small-btn">🔄 Rút đề mới</button>
              </div>
              <div id="hk1-td-action-msg" class="feedback-box success hidden" style="margin-top:8px"></div>
            </div>

            <!-- Thanh lọc nhanh câu hỏi Bước 3 -->
            <div class="hk1-filter-bar">
              <div class="hk1-pill-row">
                <strong style="font-size:0.84rem">🔎 Xem nhanh:</strong>
                <button type="button" class="hk1-pill-btn ${draftFilter === 'all' ? 'active' : ''}" data-td-draft-filter="all">Tất cả (${audit.total})</button>
                <button type="button" class="hk1-pill-btn ${draftFilter === 'bank' ? 'active' : ''}" data-td-draft-filter="bank">🌐 Ngoài Đề cương (${audit.bankCount})</button>
                <button type="button" class="hk1-pill-btn ${draftFilter === 'outline' ? 'active' : ''}" data-td-draft-filter="outline">📄 Trong Đề cương (${audit.outlineCount})</button>
                ${audit.warnCount ? `<button type="button" class="hk1-pill-btn ${draftFilter === 'warn' ? 'active' : ''}" data-td-draft-filter="warn">⚠️ Cần lưu ý (${audit.warnCount})</button>` : ''}
              </div>
              <button type="button" id="btn-hk1-td-compact" class="small-btn">${ex.draftCompactView ? '👁️ Hiện đáp án chi tiết' : '⚡ Thu gọn đáp án'}</button>
            </div>

            <div class="hk1-draft-list">
              ${(() => {
                const indexed = ex.draftExamQuestions.map((q, idx) => ({
                  q,
                  idx,
                  qa: audit.perQuestion[idx] || { cogTier: 'nb', qualityScore: 80, warnings: [], isOutline: false }
                })).filter(item => {
                  if (draftFilter === 'bank') return !item.qa.isOutline;
                  if (draftFilter === 'outline') return item.qa.isOutline;
                  if (draftFilter === 'warn') return item.qa.warnings.length > 0;
                  return true;
                });
                if (!indexed.length) {
                  return '<div class="feedback-box info" style="text-align:left">ℹ️ Không có câu hỏi nào thuộc nhóm đang lọc. Bấm <strong>Tất cả</strong> để xem lại toàn bộ đề.</div>';
                }
                return indexed.map(({ q, idx, qa }) => {
                  const lvMeta = cogBadge[qa.cogTier] || cogBadge.nb;
                  const pTag = q.type === 'mcq' ? 'Phần I' : (q.type === 'tf' ? 'Phần II (Đ/S)' : (q.type === 'essay' ? 'Phần IV (Tự luận)' : 'Phần III (Số)'));
                  let swapCandidates = [];
                  if (ex.swapTargetIdx === idx) {
                    swapCandidates = findSwapCandidates(q, ex.draftExamQuestions, spec, g, swapFilter);
                    swapListCache[idx] = swapCandidates;
                  }
                  return `
                    <div class="hk1-studio-q-card ${qa.warnings.length ? 'has-warn' : ''}">
                      <div class="section-title-row" style="margin-bottom:6px">
                        <div class="title-row">
                          <strong>Câu ${idx + 1}</strong>
                          <span class="badge blue">${pTag}</span>
                          <span class="pill">Ch.${Number(q.chapter) || 1}</span>
                          <span class="badge ${lvMeta[1]}">${lvMeta[0]}</span>
                          <span class="badge ${qa.isOutline ? 'amber' : 'purple'}">${qa.isOutline ? '📄 Đề cương' : '🌐 Ngoài Đề cương'}</span>
                          <span class="pill">CL ${qa.qualityScore}đ</span>
                          ${qa.warnings.length ? `<span class="badge amber" style="background:#fee2e2;color:#b91c1c">⚠️ ${escapeHtml(qa.warnings[0])}</span>` : ''}
                        </div>
                        <button type="button" class="small-btn primary-outline" data-td-swap="${idx}">🔄 ${ex.swapTargetIdx === idx ? 'Đóng' : 'Đổi câu'}</button>
                      </div>
                      <div style="font-size:0.9rem;font-weight:600;margin-bottom:${ex.draftCompactView ? '0' : '4px'}">${renderQuestionVisualBody(q)}</div>
                      ${!ex.draftCompactView ? (q.type === 'mcq' ? `
                        <div style="font-size:0.83rem;display:grid;gap:2px;color:#334155">
                          ${(q.options || []).map((o, oi) => `<div style="${q.answer === oi ? 'color:#15803d;font-weight:700' : ''}">${q.answer === oi ? '✓ ' : ''}${String.fromCharCode(65 + oi)}. ${formatBioRichHtml(o)}</div>`).join('')}
                        </div>
                      ` : (q.type === 'tf' ? `
                        <div style="font-size:0.83rem;display:grid;gap:2px;color:#334155">
                          ${(q.statements || []).map(st => `<div>${formatBioRichHtml(st.text)} → <strong>${st.answer ? 'Đúng' : 'Sai'}</strong></div>`).join('')}
                        </div>
                      ` : (q.type === 'essay' ? `
                        <div style="font-size:0.83rem;color:#0369a1">📝 Câu Tự luận — Gợi ý: ${q.explanation ? formatBioRichHtml(q.explanation) : '<em>Chưa có hướng dẫn chấm</em>'}</div>
                      ` : `<div style="font-size:0.83rem;color:#15803d;font-weight:700">Đáp án số: ${escapeHtml(q.answer)}</div>`))) : ''}
                      ${ex.swapTargetIdx === idx ? `
                        <div class="hk1-swap-drawer">
                          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap">
                            <strong style="font-size:0.82rem;color:#0369a1">Chọn câu thay thế (cùng Dạng, ưu tiên cùng Chương &amp; Mức độ):</strong>
                            <div class="hk1-pill-row">
                              <button type="button" class="hk1-pill-btn ${swapFilter === 'all' ? 'active' : ''}" data-td-swap-src="all">Tất cả</button>
                              <button type="button" class="hk1-pill-btn ${swapFilter === 'bank' ? 'active' : ''}" data-td-swap-src="bank">🌐 Ngoài ĐC</button>
                              <button type="button" class="hk1-pill-btn ${swapFilter === 'outline' ? 'active' : ''}" data-td-swap-src="outline">📄 Đề cương</button>
                            </div>
                          </div>
                          ${swapCandidates.length ? swapCandidates.map((cand, ci) => {
                            const cm = cogBadge[cand.qCog] || cogBadge.nb;
                            return `
                              <div class="hk1-swap-item">
                                <div style="flex:1">
                                  <div><span class="pill">Ch.${cand.qCh}</span> <span class="badge ${cm[1]}">${cm[0]}</span> <span class="badge ${cand.q._srcTag === 'outline' ? 'amber' : 'purple'}">${cand.q._srcTag === 'outline' ? 'Đề cương' : 'Ngoài ĐC'}</span></div>
                                  <div style="margin-top:3px">${formatBioRichHtml(String(cand.q.question || '').slice(0, 170))}${String(cand.q.question || '').length > 170 ? '…' : ''}</div>
                                </div>
                                <button type="button" class="small-btn primary-outline" data-td-pick-swap="${idx}" data-cand-idx="${ci}">✓ Chọn</button>
                              </div>
                            `;
                          }).join('') : '<div class="helper-text" style="margin:0">Không còn câu dự phòng nào phù hợp bộ lọc trong kho.</div>'}
                        </div>
                      ` : ''}
                    </div>
                  `;
                }).join('');
              })()}
            </div>
          </div>
        </div>
      </div>
    `;

    // Bind Step 1/2/3 Accordion headers & actions
    box.querySelectorAll('[data-td-step]').forEach(el => {
      el.onclick = () => {
        ex.designerStep = Number(el.dataset.tdStep) || 1;
        ex.swapTargetIdx = null;
        renderExamTab();
      };
    });

    const syncStep1Inputs = () => {
      if ($('hk1-td-school-name')) ex.schoolName = $('hk1-td-school-name').value.trim();
      if ($('hk1-td-exam-label')) ex.examLabel = $('hk1-td-exam-label').value.trim();
      ex.config = {
        preset: ex.preset === 'custom_set' ? 'custom' : (ex.preset || 'custom'),
        schoolName: ex.schoolName || '',
        examLabel: ex.examLabel || '',
        outlinePct: clampInt(ex.outlinePct, 0, 100, 0),
        mcqCount: clampInt($('cfg-mcq-cnt') ? $('cfg-mcq-cnt').value : cfg.mcqCount, 0, 100, cfg.mcqCount),
        mcqPts: clampNum($('cfg-mcq-pts') ? $('cfg-mcq-pts').value : cfg.mcqPts, 0.05, 5, cfg.mcqPts),
        tfCount: clampInt($('cfg-tf-cnt') ? $('cfg-tf-cnt').value : cfg.tfCount, 0, 30, cfg.tfCount),
        tfPts: clampNum($('cfg-tf-pts') ? $('cfg-tf-pts').value : cfg.tfPts, 0.1, 5, cfg.tfPts),
        shortCount: clampInt($('cfg-short-cnt') ? $('cfg-short-cnt').value : cfg.shortCount, 0, 40, cfg.shortCount),
        shortPts: clampNum($('cfg-short-pts') ? $('cfg-short-pts').value : cfg.shortPts, 0.05, 5, cfg.shortPts),
        durationMin: clampInt($('cfg-dur-min') ? $('cfg-dur-min').value : cfg.durationMin, 5, 180, cfg.durationMin),
        essayCount: clampInt($('cfg-essay-cnt') ? $('cfg-essay-cnt').value : (cfg.essayCount || 0), 0, 15, cfg.essayCount || 0),
        essayNotePts: clampNum($('cfg-essay-pts') ? $('cfg-essay-pts').value : (cfg.essayNotePts || 0), 0, 10, cfg.essayNotePts || 0),
        cogWeights: { ...(ex.cogWeights || { nb: 40, th: 30, vd: 30 }) },
        outsideCogMode: ex.outsideCogMode === 'custom' ? 'custom' : 'same',
        outsideCogWeights: { ...(ex.outsideCogWeights || { nb: 0, th: 50, vd: 50 }) },
        chapterWeights: { ...(ex.chapterWeights || getDefaultChapterWeights(g)) }
      };
    };

    const syncStep2Inputs = () => {
      ex.cogWeights = {
        nb: clampInt($('hk1-td-cog-nb') ? $('hk1-td-cog-nb').value : cog.nb, 0, 100, 40),
        th: clampInt($('hk1-td-cog-th') ? $('hk1-td-cog-th').value : cog.th, 0, 100, 30),
        vd: clampInt($('hk1-td-cog-vd') ? $('hk1-td-cog-vd').value : cog.vd, 0, 100, 30)
      };
      if (ex.outsideCogMode === 'custom') {
        ex.outsideCogWeights = {
          nb: clampInt($('hk1-td-out-nb') ? $('hk1-td-out-nb').value : outCog.nb, 0, 100, 0),
          th: clampInt($('hk1-td-out-th') ? $('hk1-td-out-th').value : outCog.th, 0, 100, 50),
          vd: clampInt($('hk1-td-out-vd') ? $('hk1-td-out-vd').value : outCog.vd, 0, 100, 50)
        };
      }
      const newChW = {};
      chapters.forEach(ch => {
        const el = box.querySelector(`[data-td-ch-inp="${ch.id}"]`);
        newChW[ch.id] = clampInt(el ? el.value : chW[ch.id], 0, 100, 33);
      });
      ex.chapterWeights = newChW;
    };

    const saveSchoolRulePreset = targetMsgId => {
      syncStep1Inputs();
      syncStep2Inputs();
      syncStep1Inputs();
      savedGradeConfigs[String(g)] = { ...ex.config };
      saveGradeConfigs();
      const msg = $(targetMsgId);
      if (msg) {
        msg.textContent = `✅ Đã lưu Mẫu quy định trường (${ex.schoolName || gm.short} • Ma trận ${ex.cogWeights.nb}-${ex.cogWeights.th}-${ex.cogWeights.vd}%${ex.outsideCogMode === 'custom' ? ` • Ngoài ĐC ${ex.outsideCogWeights.nb}-${ex.outsideCogWeights.th}-${ex.outsideCogWeights.vd}%` : ''})!`;
        msg.classList.remove('hidden');
      }
    };

    if ($('hk1-td-school-name')) $('hk1-td-school-name').oninput = e => { ex.schoolName = e.target.value; };
    if ($('hk1-td-exam-label')) $('hk1-td-exam-label').oninput = e => { ex.examLabel = e.target.value; };

    if ($('hk1-ex-preset')) {
      $('hk1-ex-preset').onchange = e => {
        const val = e.target.value;
        ex.preset = val;
        if (EXAM_PRESETS[val] && val !== 'custom') {
          const p = EXAM_PRESETS[val];
          ex.config = {
            preset: val,
            schoolName: ex.schoolName || '',
            examLabel: ex.examLabel || '',
            outlinePct: ex.outlinePct || 0,
            mcqCount: p.mcqCount, mcqPts: p.mcqPts,
            tfCount: p.tfCount, tfPts: p.tfPts,
            shortCount: p.shortCount, shortPts: p.shortPts,
            durationMin: p.durationMin,
            essayNotePts: p.essayNotePts || 0,
            cogWeights: { ...(ex.cogWeights || { nb: 40, th: 30, vd: 30 }) },
            outsideCogMode: ex.outsideCogMode || 'same',
            outsideCogWeights: { ...(ex.outsideCogWeights || { nb: 0, th: 50, vd: 50 }) },
            chapterWeights: { ...(ex.chapterWeights || getDefaultChapterWeights(g)) }
          };
        }
        renderExamTab();
      };
    }

    if ($('hk1-td-outline-set')) {
      $('hk1-td-outline-set').onchange = e => {
        ex.outlineSetId = e.target.value;
        if (ex.outlineSetId && (!ex.outlinePct || ex.outlinePct === 0)) ex.outlinePct = 50;
        if (!ex.outlineSetId) ex.outlinePct = 0;
        renderExamTab();
      };
    }

    if ($('hk1-td-extra-pool')) {
      $('hk1-td-extra-pool').onchange = e => {
        ex.extraPoolId = e.target.value || 'builtin';
        renderExamTab();
      };
    }

    if ($('hk1-td-outline-slider')) {
      $('hk1-td-outline-slider').oninput = e => {
        ex.outlinePct = clampInt(e.target.value, 0, 100, 0);
        if ($('hk1-td-pct-label')) $('hk1-td-pct-label').textContent = `${ex.outlinePct}%`;
      };
      $('hk1-td-outline-slider').onchange = () => renderExamTab();
    }

    box.querySelectorAll('[data-td-pct]').forEach(btn => {
      btn.onclick = () => {
        ex.outlinePct = clampInt(btn.dataset.tdPct, 0, 100, 50);
        renderExamTab();
      };
    });

    ['cfg-mcq-cnt', 'cfg-mcq-pts', 'cfg-tf-cnt', 'cfg-tf-pts', 'cfg-short-cnt', 'cfg-short-pts', 'cfg-dur-min', 'cfg-essay-pts'].forEach(id => {
      if ($(id)) {
        $(id).addEventListener('input', () => {
          syncStep1Inputs();
          ex.preset = 'custom';
          if ($('hk1-ex-preset')) $('hk1-ex-preset').value = 'custom';
        });
      }
    });

    if ($('btn-hk1-save-grade-cfg')) {
      $('btn-hk1-save-grade-cfg').onclick = () => saveSchoolRulePreset('hk1-cfg-saved-msg');
    }
    if ($('btn-hk1-td-save-rule2')) {
      $('btn-hk1-td-save-rule2').onclick = () => saveSchoolRulePreset('hk1-td-step2-msg');
    }

    if ($('btn-hk1-td-next2')) {
      $('btn-hk1-td-next2').onclick = () => {
        syncStep1Inputs();
        ex.designerStep = 2;
        renderExamTab();
      };
    }

    box.querySelectorAll('[data-td-cog]').forEach(btn => {
      btn.onclick = () => {
        const parts = String(btn.dataset.tdCog || '40,30,30').split(',').map(Number);
        ex.cogWeights = { nb: parts[0] || 0, th: parts[1] || 0, vd: parts[2] || 0 };
        renderExamTab();
      };
    });

    box.querySelectorAll('[data-td-out-mode]').forEach(btn => {
      btn.onclick = () => {
        ex.outsideCogMode = btn.dataset.tdOutMode === 'custom' ? 'custom' : 'same';
        renderExamTab();
      };
    });

    box.querySelectorAll('[data-td-out-cog]').forEach(btn => {
      btn.onclick = () => {
        const parts = String(btn.dataset.tdOutCog || '0,50,50').split(',').map(Number);
        ex.outsideCogMode = 'custom';
        ex.outsideCogWeights = { nb: parts[0] || 0, th: parts[1] || 0, vd: parts[2] || 0 };
        renderExamTab();
      };
    });

    ['hk1-td-cog-nb', 'hk1-td-cog-th', 'hk1-td-cog-vd', 'hk1-td-out-nb', 'hk1-td-out-th', 'hk1-td-out-vd'].forEach(id => {
      if ($(id)) $(id).addEventListener('change', () => { syncStep2Inputs(); renderExamTab(); });
    });
    box.querySelectorAll('[data-td-ch-inp]').forEach(inp => {
      inp.addEventListener('change', () => { syncStep2Inputs(); renderExamTab(); });
    });

    if ($('btn-hk1-td-even-ch')) {
      $('btn-hk1-td-even-ch').onclick = () => {
        const base = Math.floor(100 / chapters.length);
        const rem = 100 - base * chapters.length;
        const evenMap = {};
        chapters.forEach((c, ci) => { evenMap[c.id] = base + (ci < rem ? 1 : 0); });
        ex.chapterWeights = evenMap;
        renderExamTab();
      };
    }

    const redrawDraftExam = () => {
      syncStep1Inputs();
      syncStep2Inputs();
      const sNow = getTeacherDesignerSpec(ex, g);
      ex.draftExamQuestions = buildExamByMatrixSpec(sNow, Math.random);
      ex.swapTargetIdx = null;
      ex.draftFilter = 'all';
      ex.designerStep = 3;
      renderExamTab();
    };

    if ($('btn-hk1-td-generate')) $('btn-hk1-td-generate').onclick = redrawDraftExam;
    if ($('btn-hk1-td-redraw')) $('btn-hk1-td-redraw').onclick = redrawDraftExam;

    box.querySelectorAll('[data-td-draft-filter]').forEach(btn => {
      btn.onclick = () => {
        const sy = window.scrollY;
        ex.draftFilter = btn.dataset.tdDraftFilter || 'all';
        ex.swapTargetIdx = null;
        renderExamTab();
        window.scrollTo(0, sy);
      };
    });

    if ($('btn-hk1-td-compact')) {
      $('btn-hk1-td-compact').onclick = () => {
        const sy = window.scrollY;
        ex.draftCompactView = !ex.draftCompactView;
        renderExamTab();
        window.scrollTo(0, sy);
      };
    }

    box.querySelectorAll('[data-td-swap-src]').forEach(btn => {
      btn.onclick = () => {
        const sy = window.scrollY;
        ex.swapSourceFilter = btn.dataset.tdSwapSrc || 'all';
        renderExamTab();
        window.scrollTo(0, sy);
      };
    });

    box.querySelectorAll('[data-td-assign-mode]').forEach(btn => {
      btn.onclick = () => {
        ex.assignMode = btn.dataset.tdAssignMode === 'dynamic' ? 'dynamic' : 'fixed';
        renderExamTab();
      };
    });
    box.querySelectorAll('[data-td-assign-type]').forEach(btn => {
      btn.onclick = () => {
        const v = btn.dataset.tdAssignType;
        ex.assignType = (v === 'exam' || v === 'practice') ? v : 'both';
        renderExamTab();
      };
    });
    if ($('hk1-td-assign-shuffle')) {
      $('hk1-td-assign-shuffle').onchange = e => { ex.assignShuffle = Boolean(e.target.checked); };
    }
    if ($('hk1-td-inc-matrix')) {
      $('hk1-td-inc-matrix').onchange = e => { ex.exportIncludeMatrix = Boolean(e.target.checked); };
    }
    if ($('hk1-td-variants-cnt')) {
      $('hk1-td-variants-cnt').onchange = e => { ex.exportVariantsCount = clampInt(e.target.value, 1, 4, 1); };
    }

    box.querySelectorAll('[data-td-swap]').forEach(btn => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.tdSwap);
        const sy = window.scrollY;
        ex.swapTargetIdx = ex.swapTargetIdx === idx ? null : idx;
        renderExamTab();
        window.scrollTo(0, sy);
      };
    });

    box.querySelectorAll('[data-td-pick-swap]').forEach(btn => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.tdPickSwap);
        const ci = Number(btn.dataset.candIdx);
        const listC = swapListCache[idx] || [];
        if (listC[ci] && listC[ci].q) {
          const sy = window.scrollY;
          ex.draftExamQuestions[idx] = { ...listC[ci].q };
          ex.swapTargetIdx = null;
          renderExamTab();
          window.scrollTo(0, sy);
        }
      };
    });

    const saveLockedDraftSet = async (extraMeta = {}) => {
      const cleanQs = (ex.draftExamQuestions || []).map(q => {
        const c = { ...q };
        delete c._srcTag;
        delete c._cogTier;
        return c;
      });
      const cleanList = window.APP_TEACHER_BANK ? window.APP_TEACHER_BANK.stripTransientFields(cleanQs) : cleanQs;
      const setObj = {
        id: `set_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
        title: String((extraMeta && extraMeta.title) || `Đề chuẩn Bộ ${gm.short} (${summary.totalQ} câu • ${spec.outlinePct}% Đề cương)`).slice(0, 120),
        grade: [10, 11, 12].includes(Number(extraMeta && extraMeta.grade)) ? Number(extraMeta.grade) : g,
        examConfig: { ...ex.config, shufflePerStudent: ex.assignShuffle !== false },
        assignType: (extraMeta && (extraMeta.assignType === 'exam' || extraMeta.assignType === 'practice')) ? extraMeta.assignType : 'both',
        matrixParam: String((extraMeta && extraMeta.matrixParam) || ''),
        questions: cleanList,
        isCuratedPool: false,
        updatedMs: Date.now()
      };
      state.library.localSets.unshift(setObj);
      saveLocalSets();
      if (CLOUD && CLOUD.isReady() && CLOUD.saveReviewSet) {
        const res = await CLOUD.saveReviewSet(setObj);
        if (res.ok && res.set) {
          await refreshCloudSets();
          return res.set;
        }
      }
      return setObj;
    };

    if ($('btn-hk1-td-save-set')) {
      $('btn-hk1-td-save-set').onclick = async () => {
        const saved = await saveLockedDraftSet();
        const msg = $('hk1-td-action-msg');
        if (msg) {
          msg.textContent = `✅ Đã lưu "${saved.title}" vào Bộ đề riêng!`;
          msg.classList.remove('hidden');
        }
      };
    }

    if ($('btn-hk1-ex-preview')) {
      $('btn-hk1-ex-preview').onclick = () => {
        const qs = ex.draftExamQuestions.length ? ex.draftExamQuestions.map(q => ({ ...q })) : buildExamByMatrixSpec(spec, Math.random);
        startExamRun(qs, ex.config.durationMin);
      };
    }

    if ($('btn-hk1-ex-assign')) {
      $('btn-hk1-ex-assign').onclick = async () => {
        if (!shellCtx || typeof shellCtx.openTeacherPortal !== 'function') return;
        const chosenAssignType = (ex.assignType === 'exam' || ex.assignType === 'practice') ? ex.assignType : 'both';
        let cachedSaved = null;
        if (ex.assignMode === 'dynamic') {
          const mParam = encodeMatrixSpec(getTeacherDesignerSpec(ex, g));
          // KHÔNG tự lưu đề rác lên Cloud trước khi GV bấm "Lưu & Phát hành" — chỉ tạo/đồng bộ khi GV xác nhận phát hành!
          shellCtx.openTeacherPortal('assign', {
            topicId: 'review-hk1',
            grade: g,
            title: `Đề Ma trận ${gm.short} (${spec.outlinePct}% Đề cương)`,
            assignType: chosenAssignType,
            matrixParam: mParam,
            onBeforePublish: async (meta = {}) => {
              if (cachedSaved) return cachedSaved;
              if (ex.outlineSetId && CLOUD && CLOUD.isReady() && CLOUD.saveReviewSet && !(state.library.cloudMySets || []).some(s => s.id === ex.outlineSetId)) {
                const locOutline = findSetById(ex.outlineSetId);
                if (locOutline) {
                  const up = await CLOUD.saveReviewSet({ ...locOutline, grade: Number(meta.grade) || g });
                  if (up.ok && up.set) ex.outlineSetId = up.set.id;
                }
              }
              const freshMatrix = encodeMatrixSpec(getTeacherDesignerSpec(ex, Number(meta.grade) || g));
              const savedSnap = await saveLockedDraftSet({
                matrixParam: freshMatrix,
                title: meta.title || `Đề Ma trận ${gm.short} (${spec.outlinePct}% Đề cương)`,
                grade: Number(meta.grade) || g,
                assignType: meta.assignType || chosenAssignType
              });
              cachedSaved = {
                setId: savedSnap && savedSnap.id ? savedSnap.id : '',
                matrixParam: freshMatrix,
                shuffle: false
              };
              return cachedSaved;
            }
          });
        } else {
          // KHÔNG tự lưu đề rác lên Cloud khi mới mở modal — chỉ lưu khi GV bấm "Lưu & Phát hành"
          shellCtx.openTeacherPortal('assign', {
            topicId: 'review-hk1',
            grade: g,
            title: `Đề chuẩn Bộ ${gm.short} (${summary.totalQ} câu • ${spec.outlinePct}% Đề cương)`,
            assignType: chosenAssignType,
            shuffle: ex.assignShuffle !== false,
            onBeforePublish: async (meta = {}) => {
              if (cachedSaved) return cachedSaved;
              const saved = await saveLockedDraftSet({
                title: meta.title || `Đề chuẩn Bộ ${gm.short} (${summary.totalQ} câu • ${spec.outlinePct}% Đề cương)`,
                grade: Number(meta.grade) || g,
                assignType: meta.assignType || chosenAssignType
              });
              cachedSaved = {
                setId: saved && saved.id ? saved.id : '',
                shuffle: ex.assignShuffle !== false
              };
              return cachedSaved;
            }
          });
        }
      };
    }

    if ($('btn-hk1-td-export-matrix')) {
      $('btn-hk1-td-export-matrix').onclick = () => {
        if (!window.APP_EXPORT || !window.APP_TEACHER_BANK) return;
        const baseQs = ex.draftExamQuestions.length ? ex.draftExamQuestions : buildExamByMatrixSpec(spec, Math.random);
        if (!baseQs.length) return;
        const sInfo = getExamConfigSummary(ex.config, null);
        window.APP_EXPORT.openDirectSheet({
          title: `MA TRẬN & BẢNG ĐẶC TẢ — ${(ex.examLabel || `KIỂM TRA CUỐI KÌ I SINH HỌC ${g}`).toUpperCase()}`,
          subtitle: `Tổng số: ${sInfo.totalQ} câu (${sInfo.mcqActual} P.I • ${sInfo.tfActual} P.II • ${sInfo.shortActual} P.III) • Thời gian: ${sInfo.durationMin} phút • Đề cương: ${spec.outlinePct}%`,
          fileBaseName: `ma-tran-dac-ta-sinh-${g}`,
          topicId: 'review-hk1',
          questions: baseQs,
          subject: gm.label.toUpperCase(),
          durationMin: sInfo.durationMin,
          schoolOverride: ex.schoolName || '',
          hideStudentMeta: true,
          hideExamFooter: true,
          renderBody: () => {
            const mHtml = window.APP_TEACHER_BANK.buildExamMatrixHtml(baseQs, { grade: g, chapters, scoreConfig: ex.config });
            const spHtml = window.APP_TEACHER_BANK.buildExamSpecTableHtml(baseQs, { grade: g, chapters, scoreConfig: ex.config });
            return `${mHtml}<div class="ws-page-break" style="page-break-before:always;border-top:2px dashed #cbd5e1;margin:14px 0"></div>${spHtml}`;
          }
        });
      };
    }

    if ($('btn-hk1-ex-export')) {
      $('btn-hk1-ex-export').onclick = () => {
        if (!window.APP_EXPORT || !window.APP_TEACHER_BANK) return;
        const baseQs = ex.draftExamQuestions.length ? ex.draftExamQuestions : buildExamByMatrixSpec(spec, Math.random);
        if (!baseQs.length) return;
        const sInfo = getExamConfigSummary(ex.config, null);
        const varCnt = clampInt(ex.exportVariantsCount, 1, 4, 1);
        window.APP_EXPORT.openDirectSheet({
          title: (ex.examLabel || `ĐỀ KIỂM TRA CUỐI HỌC KÌ I — ${gm.label}`).toUpperCase(),
          subtitle: `Cấu trúc ${sInfo.totalQ} câu (${sInfo.mcqActual} P.I • ${sInfo.tfActual} P.II • ${sInfo.shortActual} P.III) • ${sInfo.durationMin} phút`,
          fileBaseName: `de-thi-cuoi-ki-1-sinh-${g}`,
          topicId: 'review-hk1',
          questions: baseQs,
          subject: gm.label.toUpperCase(),
          durationMin: sInfo.durationMin,
          schoolOverride: ex.schoolName || '',
          allowVariants: true,
          variantsCount: varCnt,
          renderBody: (isTeacherKey, vOpts) => {
            const vIdx = vOpts && typeof vOpts.variantIdx === 'number' ? vOpts.variantIdx : 0;
            const qsForVariant = vIdx === 0
              ? baseQs
              : window.APP_TEACHER_BANK.shuffleQuestionsForVariant(baseQs, 101 + vIdx, { shuffleMcqOptions: true });
            return window.APP_TEACHER_BANK.buildQuestionsWorksheetHtml(qsForVariant, {
              isTeacherKey,
              scoreConfig: ex.config,
              includeMatrix: Boolean(ex.exportIncludeMatrix) && vIdx === 0,
              includeSpec: Boolean(ex.exportIncludeMatrix) && vIdx === 0,
              grade: g,
              chapters
            });
          }
        });
      };
    }
  }

  function renderExamTab() {
    const box = $('hk1-exam-panel');
    if (!box) return;
    const ex = state.exam;
    const gm = GRADE_META[state.activeGrade] || GRADE_META[12];
    const allSets = getAllAvailableCustomSets(state.activeGrade);
    const displaySets = allSets.length ? allSets : getAllAvailableCustomSets();
    const isTeacher = Boolean(shellCtx && shellCtx.getRole && shellCtx.getRole() === 'teacher');

    if (ex.phase === 'setup') {
      if (isTeacher) {
        renderTeacherExamDesigner(box, { ex, gm, displaySets });
        return;
      }
      if (state.sharedSetLoadError) {
        box.innerHTML = `
          <div class="section-box" style="border-color:#fca5a5;background:#fef2f2">
            <strong style="color:#991b1b;display:block;margin-bottom:6px">⚠️ Không tải được bộ đề thầy/cô giao</strong>
            <p class="helper-text" style="margin:0 0 10px;color:#7f1d1d">${escapeHtml(state.sharedSetLoadError.message || 'Kiểm tra kết nối mạng hoặc thử tải lại sau.')}</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" id="btn-hk1-ex-retry" class="ctrl-btn export-primary">🔄 Thử tải lại</button>
              <button type="button" id="btn-hk1-ex-fallback-builtin" class="small-btn">↩️ Tự làm đề Ngân hàng chung</button>
            </div>
          </div>
        `;
        if ($('btn-hk1-ex-retry')) {
          $('btn-hk1-ex-retry').onclick = () => {
            loadAssignedFromContext({ allowUrlFallback: true }).then(() => {
              updateHeaderForGrade();
              switchSubtab(state.activeSubtab || 'exam');
            });
          };
        }
        if ($('btn-hk1-ex-fallback-builtin')) {
          $('btn-hk1-ex-fallback-builtin').onclick = () => {
            resetToBuiltinSource();
            renderExamTab();
          };
        }
        return;
      }
      const customSet = findSetById(ex.sourceSetId);
      const srcPool = (customSet && Array.isArray(customSet.questions) && customSet.questions.length)
        ? customSet.questions
        : getBuiltinUnifiedList(state.activeGrade);
      const avail = {
        mcq: srcPool.filter(q => q.type === 'mcq').length,
        tf: srcPool.filter(q => q.type === 'tf').length,
        short: srcPool.filter(q => q.type === 'short').length,
        essay: srcPool.filter(q => q.type === 'essay').length
      };
      const cfg = ex.config || getDefaultConfigForGrade(state.activeGrade);
      const isCustomSetMode = ex.preset === 'custom_set' && Boolean(customSet);
      const summary = isCustomSetMode
        ? {
            totalQ: srcPool.length,
            mcqActual: avail.mcq,
            tfActual: avail.tf,
            shortActual: avail.short,
            objMax: Math.round((avail.mcq * cfg.mcqPts + avail.tf * cfg.tfPts + avail.short * cfg.shortPts) * 100) / 100,
            essayNotePts: Number(cfg.essayNotePts) || 0,
            durationMin: Math.max(5, Math.round((srcPool.length * 90) / 60))
          }
        : getExamConfigSummary(cfg, avail);
      const shortageParts = [];
      if (!isCustomSetMode && customSet && !ex.pendingMatrixSpec) {
        if (avail.mcq < cfg.mcqCount) shortageParts.push(`P.I: ${avail.mcq}/${cfg.mcqCount}`);
        if (avail.tf < cfg.tfCount) shortageParts.push(`P.II: ${avail.tf}/${cfg.tfCount}`);
        if (avail.short < cfg.shortCount) shortageParts.push(`P.III: ${avail.short}/${cfg.shortCount}`);
      }
      const pendingM = ex.pendingMatrixSpec;
      const lockMode = getEffectiveAssignLock();

      box.innerHTML = `
        <div class="section-box">
          <div class="title-row" style="margin-bottom:8px">
            <h3 style="margin:0">📝 Đề thi thử Cuối kỳ I — ${escapeHtml(gm.label)}</h3>
            <span class="badge green">${pendingM ? '🎲 Đề Ma trận GV giao' : (customSet ? '📌 Đề GV giao' : 'Chuẩn Bộ GD&ĐT')}</span>
          </div>

          ${(customSet || pendingM) ? `
            <div style="margin-bottom:10px;padding:8px 10px;border:1.5px solid #38bdf8;border-radius:10px;background:#f0f9ff;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
              <div style="font-size:0.86rem;color:#0c4a6e"><strong>📌 Bộ đề:</strong> ${escapeHtml((customSet && customSet.title) || `Đề Ma trận Sinh học ${state.activeGrade}`)}${customSet ? ` <span class="badge blue">Nguồn: ${srcPool.length} câu</span>` : ''}${lockMode === 'exam' ? ' <span class="badge purple">Chỉ Thi thử</span>' : ''}</div>
              <button type="button" id="btn-hk1-ex-exit-set" class="small-btn">↩️ Về Ngân hàng chung</button>
            </div>
          ` : ''}

          <div class="hk1-cfg-summary-pill" id="hk1-cfg-summary-pill" style="margin-bottom:${shortageParts.length ? '6px' : '10px'}">
            <span>📊 ${isCustomSetMode ? 'Thi toàn bộ đề' : 'Đề chuẩn'}: <strong>${summary.totalQ} câu</strong> (${summary.mcqActual} TN + ${summary.tfActual} Đ/S + ${summary.shortActual} Số) • Thời gian: <strong>${summary.durationMin} phút</strong></span>
            <span>🎯 Tổng điểm: <strong>${formatPts(summary.objMax)} đ</strong>${summary.essayNotePts > 0 ? ` (+ ${formatPts(summary.essayNotePts)}đ Tự luận)` : ''}</span>
          </div>
          ${shortageParts.length ? `
            <div class="helper-text" style="margin:0 0 10px;padding:6px 10px;background:#fffbeb;border:1px solid #fcd34d;border-radius:8px;color:#92400e;font-size:0.82rem">
              ℹ️ Bộ đề GV hiện chưa đủ số câu chuẩn ở: <strong>${shortageParts.join(' • ')}</strong> — hệ thống chỉ rút đúng từ bộ của GV (không tự bù Ngân hàng chung).
            </div>
          ` : ''}

          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px">
            <button type="button" id="btn-hk1-ex-start" class="ctrl-btn export-primary">🚀 Bắt đầu làm bài thi thử</button>
            ${lockMode !== 'exam' ? `<button type="button" id="btn-hk1-ex-to-practice" class="small-btn primary-outline">📘 Luyện theo dạng đề này</button>` : ''}
            <button type="button" id="btn-hk1-ex-duel" class="small-btn accent-outline">⚔️ Thách đấu bạn bè cùng mã đề</button>
          </div>

          <details class="prac-cfg-details" style="margin-bottom:0">
            <summary>
              <span>⚙️ Cấu trúc đề (Mặc định chuẩn Bộ GD&amp;ĐT • Bấm để tùy chỉnh)</span>
              <span class="badge purple">Tùy biến ▾</span>
            </summary>

            <div class="hk1-filters-grid" style="grid-template-columns: repeat(auto-fit, minmax(240px, 1fr))">
              <label class="export-field">
                <span>Mẫu cấu trúc đề thi (${escapeHtml(gm.short)}):</span>
                <select id="hk1-ex-preset" class="compact-select">
                  ${Object.values(EXAM_PRESETS).map(p => `<option value="${p.id}" ${ex.preset === p.id ? 'selected' : ''}>${escapeHtml(p.label)}</option>`).join('')}
                  ${displaySets.length ? `<option value="custom_set" ${ex.preset === 'custom_set' ? 'selected' : ''}>📄 Thi toàn bộ Bộ đề Giáo viên đã chọn${customSet ? ` (${srcPool.length} câu)` : ''}</option>` : ''}
                </select>
              </label>
              ${(shellCtx && shellCtx.getRole && shellCtx.getRole() === 'teacher') ? `
                <label class="export-field">
                  <span>Nguồn câu hỏi:</span>
                  <select id="hk1-ex-source" class="compact-select">
                    <option value="builtin" ${ex.sourceSetId === 'builtin' ? 'selected' : ''}>📚 Ngân hàng chuẩn ${escapeHtml(gm.label)} (${avail.mcq} TN • ${avail.tf} Đ/S • ${avail.short} Số)</option>
                    ${displaySets.map(s => `<option value="${escapeHtml(s.id)}" ${ex.sourceSetId === s.id ? 'selected' : ''}>📄 ${escapeHtml(s.title)} (${(s.questions || []).length} câu)</option>`).join('')}
                  </select>
                </label>
              ` : ''}
            </div>

            ${!isCustomSetMode ? `
              <div class="hk1-custom-cfg-box" style="margin-top:8px">
                <div class="section-title-row" style="margin-bottom:4px">
                  <strong style="font-size:0.86rem">Tùy biến chi tiết số câu, điểm &amp; thời gian (${escapeHtml(gm.short)})</strong>
                  <button type="button" id="btn-hk1-save-grade-cfg" class="small-btn primary-outline">💾 Lưu làm mặc định cho ${escapeHtml(gm.short)}</button>
                </div>
                <div class="hk1-custom-cfg-grid">
                  <div class="hk1-cfg-card">
                    <div class="hk1-cfg-card-head">
                      <span>Phần I (MCQ)</span>
                      <span class="hk1-cfg-avail">có ${avail.mcq} câu</span>
                    </div>
                    <div class="hk1-cfg-pair">
                      <label class="hk1-cfg-mini">
                        <span>Số câu</span>
                        <input type="number" id="cfg-mcq-cnt" min="0" max="${Math.max(avail.mcq, 100)}" value="${cfg.mcqCount}" />
                      </label>
                      <label class="hk1-cfg-mini">
                        <span>Điểm / câu</span>
                        <input type="number" id="cfg-mcq-pts" step="0.05" min="0.05" max="5" value="${cfg.mcqPts}" />
                      </label>
                    </div>
                  </div>

                  <div class="hk1-cfg-card">
                    <div class="hk1-cfg-card-head">
                      <span>Phần II (Đúng/Sai)</span>
                      <span class="hk1-cfg-avail">có ${avail.tf} câu</span>
                    </div>
                    <div class="hk1-cfg-pair">
                      <label class="hk1-cfg-mini">
                        <span>Số câu</span>
                        <input type="number" id="cfg-tf-cnt" min="0" max="${Math.max(avail.tf, 30)}" value="${cfg.tfCount}" />
                      </label>
                      <label class="hk1-cfg-mini">
                        <span>Điểm tối đa</span>
                        <input type="number" id="cfg-tf-pts" step="0.1" min="0.1" max="5" value="${cfg.tfPts}" />
                      </label>
                    </div>
                  </div>

                  <div class="hk1-cfg-card">
                    <div class="hk1-cfg-card-head">
                      <span>Phần III (Số)</span>
                      <span class="hk1-cfg-avail">có ${avail.short} câu</span>
                    </div>
                    <div class="hk1-cfg-pair">
                      <label class="hk1-cfg-mini">
                        <span>Số câu</span>
                        <input type="number" id="cfg-short-cnt" min="0" max="${Math.max(avail.short, 40)}" value="${cfg.shortCount}" />
                      </label>
                      <label class="hk1-cfg-mini">
                        <span>Điểm / câu</span>
                        <input type="number" id="cfg-short-pts" step="0.05" min="0.05" max="5" value="${cfg.shortPts}" />
                      </label>
                    </div>
                  </div>

                  <div class="hk1-cfg-card">
                    <div class="hk1-cfg-card-head">
                      <span>⏱️ Thời gian &amp; Tự luận</span>
                    </div>
                    <div class="hk1-cfg-pair">
                      <label class="hk1-cfg-mini">
                        <span>Phút làm bài</span>
                        <input type="number" id="cfg-dur-min" min="5" max="180" value="${cfg.durationMin}" />
                      </label>
                      <label class="hk1-cfg-mini">
                        <span>Tự luận (đ)</span>
                        <input type="number" id="cfg-essay-pts" step="0.5" min="0" max="10" value="${cfg.essayNotePts || 0}" />
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            ` : ''}
            <div id="hk1-cfg-saved-msg" class="feedback-box success hidden" style="margin-top:8px"></div>
          </details>
        </div>
      `;

      $('hk1-ex-preset').onchange = e => {
        const val = e.target.value;
        ex.preset = val;
        if (EXAM_PRESETS[val] && val !== 'custom') {
          const p = EXAM_PRESETS[val];
          ex.config = {
            preset: val,
            mcqCount: p.mcqCount, mcqPts: p.mcqPts,
            tfCount: p.tfCount, tfPts: p.tfPts,
            shortCount: p.shortCount, shortPts: p.shortPts,
            durationMin: p.durationMin,
            essayNotePts: p.essayNotePts || 0
          };
        }
        renderExamTab();
      };

      if ($('hk1-ex-source')) {
        $('hk1-ex-source').onchange = e => {
          ex.sourceSetId = e.target.value;
          const pickedSet = findSetById(ex.sourceSetId);
          if (pickedSet && pickedSet.examConfig) {
            ex.config = { ...pickedSet.examConfig };
            ex.preset = pickedSet.examConfig.preset || 'custom';
          }
          renderExamTab();
        };
      }

      const syncCustomInputs = () => {
        ex.config = {
          preset: 'custom',
          mcqCount: clampInt($('cfg-mcq-cnt').value, 0, 100, cfg.mcqCount),
          mcqPts: clampNum($('cfg-mcq-pts').value, 0.05, 5, cfg.mcqPts),
          tfCount: clampInt($('cfg-tf-cnt').value, 0, 30, cfg.tfCount),
          tfPts: clampNum($('cfg-tf-pts').value, 0.1, 5, cfg.tfPts),
          shortCount: clampInt($('cfg-short-cnt').value, 0, 40, cfg.shortCount),
          shortPts: clampNum($('cfg-short-pts').value, 0.05, 5, cfg.shortPts),
          durationMin: clampInt($('cfg-dur-min').value, 5, 180, cfg.durationMin),
          essayNotePts: clampNum($('cfg-essay-pts').value, 0, 10, cfg.essayNotePts || 0)
        };
        ex.preset = 'custom';
        if ($('hk1-ex-preset')) $('hk1-ex-preset').value = 'custom';
        const s = getExamConfigSummary(ex.config, avail);
        const pill = $('hk1-cfg-summary-pill');
        if (pill) {
          pill.innerHTML = `
            <span>📊 Tổng đề thực tế: <strong>${s.totalQ} câu</strong> (${s.mcqActual} TN + ${s.tfActual} Đ/S + ${s.shortActual} Số) • Thời gian: <strong>${s.durationMin} phút</strong></span>
            <span>🎯 Tổng điểm trắc nghiệm: <strong>${formatPts(s.objMax)} đ</strong>${s.essayNotePts > 0 ? ` (+ ${formatPts(s.essayNotePts)}đ Tự luận giấy)` : ''}</span>
          `;
        }
      };

      ['cfg-mcq-cnt', 'cfg-mcq-pts', 'cfg-tf-cnt', 'cfg-tf-pts', 'cfg-short-cnt', 'cfg-short-pts', 'cfg-dur-min', 'cfg-essay-pts'].forEach(id => {
        if ($(id)) $(id).addEventListener('input', syncCustomInputs);
      });

      if ($('btn-hk1-save-grade-cfg')) {
        $('btn-hk1-save-grade-cfg').onclick = () => {
          syncCustomInputs();
          savedGradeConfigs[String(state.activeGrade)] = { ...ex.config };
          saveGradeConfigs();
          const msg = $('hk1-cfg-saved-msg');
          if (msg) {
            msg.textContent = `✅ Đã lưu cấu trúc đề mặc định cho ${gm.short}! Lần sau chọn ${gm.short} sẽ áp dụng ngay cấu hình này.`;
            msg.classList.remove('hidden');
          }
        };
      }

      if ($('btn-hk1-ex-to-practice')) {
        $('btn-hk1-ex-to-practice').onclick = () => switchSubtab('practice');
      }
      if ($('btn-hk1-ex-exit-set')) {
        $('btn-hk1-ex-exit-set').onclick = () => {
          resetToBuiltinSource();
          renderExamTab();
        };
      }
      if ($('btn-hk1-ex-start')) {
        $('btn-hk1-ex-start').onclick = startExamRun;
        if (window.location.search.includes('gv=') && window.location.search.includes('tpc=')) {
          setTimeout(() => {
            const btn = $('btn-hk1-ex-start');
            if (btn && typeof btn.scrollIntoView === 'function') {
              btn.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          }, 180);
        }
      }
      if ($('btn-hk1-ex-preview')) $('btn-hk1-ex-preview').onclick = startExamRun;
      if ($('btn-hk1-ex-assign')) {
        $('btn-hk1-ex-assign').onclick = () => {
          if (shellCtx && typeof shellCtx.openTeacherPortal === 'function') {
            shellCtx.openTeacherPortal('assign', {
              topicId: 'review-hk1',
              grade: g,
              title: `Đề thi thử Cuối kỳ I — ${gm.label}`,
              setId: ex.sourceSetId && ex.sourceSetId !== 'builtin' ? ex.sourceSetId : ''
            });
          }
        };
      }
      if ($('btn-hk1-ex-export')) {
        $('btn-hk1-ex-export').onclick = () => {
          if (!window.APP_EXPORT || !window.APP_TEACHER_BANK) return;
          syncCustomInputs();
          const sampleQs = buildExamQuestions(ex.preset, ex.sourceSetId, Math.random, ex.config);
          if (!sampleQs.length) return;
          const sInfo = getExamConfigSummary(ex.config, avail);
          window.APP_EXPORT.openDirectSheet({
            title: `ĐỀ KIỂM TRA CUỐI HỌC KÌ I — ${gm.label.toUpperCase()}`,
            subtitle: `Cấu trúc ${sInfo.totalQ} câu (${sInfo.mcqActual} P.I • ${sInfo.tfActual} P.II • ${sInfo.shortActual} P.III) • ${sInfo.durationMin} phút`,
            fileBaseName: `de-thi-cuoi-ki-1-sinh-${state.activeGrade}`,
            topicId: 'review-hk1',
            questions: sampleQs,
            subject: gm.label.toUpperCase(),
            durationMin: sInfo.durationMin,
            renderBody: isTeacherKey => window.APP_TEACHER_BANK.buildQuestionsWorksheetHtml(sampleQs, {
              isTeacherKey,
              scoreConfig: ex.config
            })
          });
        };
      }
      if ($('btn-hk1-ex-duel')) {
        $('btn-hk1-ex-duel').onclick = () => {
          const gradeNum = String(ex.grade || '12');
          const setId = String(ex.selectedSetId || '');
          const suggestedCnt = Math.max(6, Math.min(15, Number(summary.totalQ) || 10));
          if (shellCtx) shellCtx.openChallengeForTopic('review-hk1', 'all', { grade: gradeNum, setId, count: suggestedCnt });
        };
      }
      return;
    }

    if (ex.phase === 'running') {
      const doneCount = ex.questions.filter((q, idx) => isExamQuestionDone(q, ex.answers[idx])).length;
      const leftCount = Math.max(0, ex.questions.length - doneCount);

      box.innerHTML = `
        <div class="hk1-exam-sticky-bar">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0">
            <span id="hk1-exam-clock" class="ch-timer-pill ${ex.timeLeft <= 120 ? 'danger' : ''}" style="font-size:0.86rem;padding:4px 10px">⏱️ ${formatClock(ex.timeLeft)}</span>
            <span id="hk1-ex-prog-text" style="font-size:0.82rem;color:#0369a1;font-weight:700;white-space:nowrap">Đã làm ${doneCount}/${ex.questions.length}</span>
          </div>
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
            <button type="button" id="btn-hk1-toggle-palette" class="hk1-palette-toggle-btn" aria-expanded="false" aria-controls="hk1-exam-sidebar-el">📋 Đáp án</button>
            <button type="button" id="btn-hk1-ex-submit" class="ctrl-btn export-primary" style="min-height:36px;padding:5px 11px;font-size:0.84rem">🏁 Nộp</button>
            <button type="button" id="btn-hk1-ex-cancel" class="small-btn danger-outline" style="min-height:36px;padding:4px 9px">✕</button>
          </div>
        </div>

        <div class="hk1-exam-layout">
          <div class="hk1-exam-main">
            <div class="hk1-question-list">
              ${ex.questions.map((q, idx) => renderExamRunningQuestion(q, idx, ex.answers[idx])).join('')}
            </div>
            <div style="margin-top:14px;display:flex;justify-content:center">
              <button type="button" id="btn-hk1-ex-submit-bottom" class="ctrl-btn export-primary">🏁 Nộp bài & Chấm điểm (${doneCount}/${ex.questions.length})</button>
            </div>
          </div>

          <aside id="hk1-exam-sidebar-el" class="hk1-exam-sidebar mobile-collapsed" aria-label="Bảng tổng hợp đáp án theo câu">
            <div class="hk1-sidebar-head">
              <strong style="font-size:0.92rem">📋 Bảng đáp án</strong>
              <span id="hk1-exam-side-clock" class="ch-timer-pill ${ex.timeLeft <= 120 ? 'danger' : ''}" style="font-size:0.84rem;padding:4px 10px">⏱️ ${formatClock(ex.timeLeft)}</span>
            </div>
            <div class="hk1-sidebar-stats">
              <span id="hk1-side-done-badge" class="badge green">Đã làm: ${doneCount}/${ex.questions.length}</span>
              <span id="hk1-side-left-badge" class="badge amber">Chưa làm: ${leftCount}</span>
            </div>
            <div class="hk1-nav-grid">
              ${ex.questions.map((q, idx) => {
                const info = getExamQuestionChipInfo(q, idx, ex.answers[idx], false, null);
                return `<button type="button" id="hk1-ex-chip-${idx}" class="hk1-nav-chip ${info.cls}" data-ex-jump="hk1-ex-q-${idx}" title="${escapeHtml(info.title)}">${escapeHtml(info.label)}</button>`;
              }).join('')}
            </div>
            <div style="display:grid;gap:6px;margin-bottom:8px">
              <button type="button" id="btn-hk1-jump-unanswered" class="small-btn primary-outline" ${leftCount === 0 ? 'disabled' : ''}>
                ${leftCount > 0 ? `🔎 Tới câu chưa làm (${leftCount})` : '✅ Đã làm hết các câu!'}
              </button>
              <button type="button" id="btn-hk1-ex-submit-side" class="ctrl-btn export-primary" style="width:100%;justify-content:center">🏁 Nộp bài ngay</button>
            </div>
            <div class="hk1-legend">
              <span><i class="hk1-legend-dot" style="background:#f8fafc;border:1px solid #cbd5e1"></i>Chưa làm</span>
              <span><i class="hk1-legend-dot" style="background:#0284c7"></i>Đã chọn</span>
              <span><i class="hk1-legend-dot" style="background:#fef3c7;border:1px solid #f59e0b"></i>Làm dở Đ/S</span>
            </div>
          </aside>
        </div>
      `;

      $('btn-hk1-ex-submit').onclick = finishExamRun;
      if ($('btn-hk1-ex-submit-bottom')) $('btn-hk1-ex-submit-bottom').onclick = finishExamRun;
      if ($('btn-hk1-ex-submit-side')) $('btn-hk1-ex-submit-side').onclick = finishExamRun;
      if ($('btn-hk1-toggle-palette') && $('hk1-exam-sidebar-el')) {
        $('btn-hk1-toggle-palette').onclick = () => {
          const sb = $('hk1-exam-sidebar-el');
          const collapsed = sb.classList.toggle('mobile-collapsed');
          $('btn-hk1-toggle-palette').classList.toggle('open', !collapsed);
          $('btn-hk1-toggle-palette').setAttribute('aria-expanded', !collapsed ? 'true' : 'false');
          if (!collapsed) sb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        };
      }
      $('btn-hk1-ex-cancel').onclick = () => {
        stopExamTimer();
        ex.phase = 'setup';
        renderExamTab();
      };

      box.querySelectorAll('[data-ex-jump]').forEach(btn => {
        btn.onclick = () => {
          if (window.innerWidth <= 860 && $('hk1-exam-sidebar-el')) {
            $('hk1-exam-sidebar-el').classList.add('mobile-collapsed');
            if ($('btn-hk1-toggle-palette')) {
              $('btn-hk1-toggle-palette').classList.remove('open');
              $('btn-hk1-toggle-palette').setAttribute('aria-expanded', 'false');
            }
          }
          jumpToQuestionElement(btn.dataset.exJump);
        };
      });

      if ($('btn-hk1-jump-unanswered')) {
        $('btn-hk1-jump-unanswered').onclick = () => {
          const firstMissing = ex.questions.findIndex((q, i) => !isExamQuestionDone(q, ex.answers[i]));
          if (firstMissing >= 0) jumpToQuestionElement(`hk1-ex-q-${firstMissing}`);
        };
      }

      box.querySelectorAll('[data-ex-mcq]').forEach(btn => {
        btn.onclick = () => {
          const qi = Number(btn.dataset.exMcq);
          const oi = Number(btn.dataset.opt);
          ex.answers[qi] = oi;
          box.querySelectorAll(`[data-ex-mcq="${qi}"]`).forEach(b => b.classList.toggle('selected-pending', b === btn));
          updateExamPaletteUI();
        };
      });

      box.querySelectorAll('[data-ex-tf]').forEach(btn => {
        btn.onclick = () => {
          const qi = Number(btn.dataset.exTf);
          const si = Number(btn.dataset.si);
          const val = btn.dataset.val === 'true';
          ex.answers[qi] = { ...(ex.answers[qi] || {}), [si]: val };
          box.querySelectorAll(`[data-ex-tf="${qi}"][data-si="${si}"]`).forEach(b => {
            b.classList.toggle('selected-pending', (b.dataset.val === 'true') === val);
          });
          updateExamPaletteUI();
        };
      });

      box.querySelectorAll('[data-ex-short]').forEach(inp => {
        inp.addEventListener('input', () => {
          const qi = Number(inp.dataset.exShort);
          ex.answers[qi] = inp.value;
          updateExamPaletteUI();
        });
      });

      box.querySelectorAll('[data-ex-essay]').forEach(ta => {
        ta.addEventListener('input', () => {
          const qi = Number(ta.dataset.exEssay);
          ex.answers[qi] = ta.value;
          updateExamPaletteUI();
        });
      });

      box.querySelectorAll('[data-ex-essay-hint]').forEach(btn => {
        btn.onclick = () => {
          const qi = Number(btn.dataset.exEssayHint);
          ex.essayHintsOpen = ex.essayHintsOpen || {};
          ex.essayHintsOpen[qi] = !Boolean(ex.essayHintsOpen[qi]);
          const panel = document.getElementById(`hk1-ex-essay-hint-box-${qi}`);
          if (panel) panel.classList.toggle('hidden', !ex.essayHintsOpen[qi]);
          btn.textContent = ex.essayHintsOpen[qi] ? '🔽 Ẩn hướng dẫn chấm' : '👁️ Xem hướng dẫn chấm';
        };
      });
      return;
    }

    // Finished
    const rep = ex.scoreReport;
    const secsUsed = Math.max(1, Math.round((ex.finishedAt - ex.startedAt) / 1000));
    box.innerHTML = `
      <div class="student-rank-hero" style="margin-bottom:14px">
        <div class="student-hero-top">
          <div>
            <div style="font-size:1.35rem;font-weight:800">🏆 Điểm phần Trắc nghiệm: ${formatPts(rep.rawScore)} / ${formatPts(rep.maxScore)}đ (Quy đổi hệ 10: ${rep.scale10}/10)</div>
            <div style="font-size:0.86rem;color:#bae6fd;margin-top:4px">
              ${escapeHtml(gm.label)} • Thời gian: ${formatClock(secsUsed)} • P.I: ${rep.p1Correct}/${rep.p1Total} (${formatPts(rep.p1Pts)}đ) • P.II: ${formatPts(rep.p2Pts)}đ • P.III: ${rep.p3Correct}/${rep.p3Total} (${formatPts(rep.p3Pts)}đ)
              ${rep.p4Total > 0 ? ` • P.IV Tự luận: ${rep.p4Total} câu (tự đối chiếu)` : ''}${rep.essayNotePts > 0 ? ` • Tự luận giấy: ${formatPts(rep.essayNotePts)}đ` : ''}
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" id="btn-hk1-ex-retry" class="ctrl-btn export-primary">🔄 Làm đề mới</button>
            <button type="button" id="btn-hk1-ex-export-done" class="small-btn primary-outline">🖨️ Tải đề vừa làm (Word / PDF)</button>
          </div>
        </div>
      </div>

      <div class="hk1-exam-layout">
        <div class="hk1-exam-main">
          <h3 style="margin:0 0 10px">🔑 Đáp án & Giải thích chi tiết từng câu</h3>
          ${rep.details.map((d, idx) => `
            <div id="hk1-ex-rev-${idx}" class="ch-review-item ${d.isEssay ? '' : (d.ok ? 'ok' : 'bad')}" style="${d.isEssay ? 'border-color:#93c5fd;background:#f8fafc' : ''}">
              <div class="section-title-row" style="margin-bottom:6px">
                <strong>Câu ${idx + 1} (${d.q.type === 'mcq' ? 'Phần I' : (d.q.type === 'tf' ? 'Phần II Đ/S' : (d.isEssay ? 'Phần IV Tự luận' : 'Phần III Số'))})</strong>
                <span class="badge ${d.isEssay ? 'blue' : (d.ok ? 'green' : 'amber')}">${d.isEssay ? 'Tự luận (Tự đối chiếu)' : `${formatPts(d.pts)}/${formatPts(d.maxPts)} điểm`}</span>
              </div>
              <div style="font-size:0.9rem;margin-bottom:6px">${renderQuestionVisualBody(d.q)}</div>
              ${d.isEssay ? `
                <div style="font-size:0.86rem;margin-bottom:4px">• Bài làm / ghi chú của bạn: <strong>${d.userVal ? formatBioRichHtml(d.userVal) : '<em>Chưa ghi</em>'}</strong></div>
                <div class="feedback-box info" style="text-align:left;margin-top:4px"><strong>💡 Hướng dẫn chấm / Đáp án gợi ý:</strong> ${d.q.explanation ? formatBioRichHtml(d.q.explanation) : '<em>Chưa có hướng dẫn chấm chi tiết.</em>'}</div>
              ` : (d.q.type === 'tf' ? `
                <div style="display:grid;gap:4px;font-size:0.85rem">
                  ${(d.q.statements || []).map((st, si) => {
                    const u = d.userStmts ? d.userStmts[si] : undefined;
                    const ok = u === Boolean(st.answer);
                    return `<div style="padding:4px 8px;background:#fff;border-radius:6px;border:1px solid ${ok ? '#86efac' : '#fca5a5'}">
                      ${formatBioRichHtml(st.text)} — Bạn: <strong>${u === true ? 'Đúng' : (u === false ? 'Sai' : 'Trống')}</strong> | Đáp án: <strong>${st.answer ? 'Đúng' : 'Sai'}</strong>
                      ${st.explain ? `<div style="color:#475569;font-size:0.8rem">💡 ${formatBioRichHtml(st.explain)}</div>` : ''}
                    </div>`;
                  }).join('')}
                </div>
              ` : `
                <div style="font-size:0.86rem;margin-bottom:4px">
                  • Bạn chọn/nhập: <strong>${formatBioRichHtml(d.userVal)}</strong> &nbsp;|&nbsp; Đáp án đúng: <strong style="color:#15803d">${d.q.type === 'mcq' ? `${String.fromCharCode(65 + d.q.answer)}. ${formatBioRichHtml((d.q.options || [])[d.q.answer])}` : d.q.answer}</strong>
                </div>
                <div style="font-size:0.85rem;color:#334155"><strong>💡 Giải thích:</strong> ${formatBioRichHtml(d.q.explanation || '')}</div>
              `)}
            </div>
          `).join('')}
        </div>

        <aside class="hk1-exam-sidebar" aria-label="Tổng hợp kết quả từng câu">
          <div class="hk1-sidebar-head">
            <strong style="font-size:0.92rem">📊 Kết quả chi tiết</strong>
            <span class="badge green">${rep.scale10}/10đ</span>
          </div>
          <div class="hk1-nav-grid">
            ${rep.details.map((d, idx) => {
              const info = getExamQuestionChipInfo(d.q, idx, ex.answers[idx], true, d);
              return `<button type="button" class="hk1-nav-chip ${info.cls}" data-ex-rev-jump="hk1-ex-rev-${idx}" title="${escapeHtml(info.title)}">${escapeHtml(info.label)}</button>`;
            }).join('')}
          </div>
          <div class="hk1-legend">
            <span><i class="hk1-legend-dot" style="background:#16a34a"></i>Đúng đủ</span>
            <span><i class="hk1-legend-dot" style="background:#fef3c7;border:1px solid #f59e0b"></i>Đúng 1 phần Đ/S</span>
            <span><i class="hk1-legend-dot" style="background:#dc2626"></i>Sai / Trống</span>
          </div>
        </aside>
      </div>
    `;

    $('btn-hk1-ex-retry').onclick = () => {
      ex.phase = 'setup';
      renderExamTab();
    };
    if ($('btn-hk1-ex-export-done')) {
      $('btn-hk1-ex-export-done').onclick = () => {
        if (!window.APP_EXPORT || !window.APP_TEACHER_BANK) return;
        window.APP_EXPORT.openDirectSheet({
          title: `ĐỀ KIỂM TRA CUỐI HỌC KÌ I — ${gm.label.toUpperCase()}`,
          subtitle: `Bộ đề ${ex.questions.length} câu vừa luyện tập`,
          fileBaseName: `de-thi-vua-lam-sinh-${state.activeGrade}`,
          topicId: 'review-hk1',
          questions: ex.questions,
          subject: gm.label.toUpperCase(),
          durationMin: ex.config ? ex.config.durationMin : 45,
          renderBody: isTeacherKey => window.APP_TEACHER_BANK.buildQuestionsWorksheetHtml(ex.questions, {
            isTeacherKey,
            scoreConfig: ex.config
          })
        });
      };
    }
    box.querySelectorAll('[data-ex-rev-jump]').forEach(btn => {
      btn.onclick = () => jumpToQuestionElement(btn.dataset.exRevJump);
    });
  }

  function renderExamRunningQuestion(q, idx, ans) {
    if (q.type === 'mcq') {
      return `
        <article id="hk1-ex-q-${idx}" class="quiz-item hk1-q-card">
          <div class="section-title-row" style="margin-bottom:6px">
            <strong>Câu ${idx + 1}</strong>
            <span class="badge blue">Phần I</span>
          </div>
          <div class="quiz-q">${renderQuestionVisualBody(q)}</div>
          <div class="quiz-options">
            ${(q.options || []).map((opt, oi) => `
              <button type="button" class="ch-option-btn ${ans === oi ? 'selected-pending' : ''}" data-ex-mcq="${idx}" data-opt="${oi}">
                <strong>${String.fromCharCode(65 + oi)}.</strong> ${formatBioRichHtml(opt)}
              </button>
            `).join('')}
          </div>
        </article>
      `;
    }
    if (q.type === 'tf') {
      const stObj = (ans && typeof ans === 'object') ? ans : {};
      return `
        <article id="hk1-ex-q-${idx}" class="quiz-item hk1-q-card">
          <div class="section-title-row" style="margin-bottom:6px">
            <strong>Câu ${idx + 1}</strong>
            <span class="badge purple">Phần II • Đúng / Sai</span>
          </div>
          <div class="quiz-q">${renderQuestionVisualBody(q)}</div>
          ${(q.statements || []).map((st, si) => `
            <div class="tf-row">
              <div>${formatBioRichHtml(st.text)}</div>
              <div class="tf-actions">
                <button type="button" class="tf-btn ${stObj[si] === true ? 'selected-pending' : ''}" data-ex-tf="${idx}" data-si="${si}" data-val="true">Đúng</button>
                <button type="button" class="tf-btn ${stObj[si] === false ? 'selected-pending' : ''}" data-ex-tf="${idx}" data-si="${si}" data-val="false">Sai</button>
              </div>
            </div>
          `).join('')}
        </article>
      `;
    }
    if (q.type === 'essay') {
      const hintOpen = Boolean(state.exam.essayHintsOpen && state.exam.essayHintsOpen[idx]);
      return `
        <article id="hk1-ex-q-${idx}" class="quiz-item hk1-q-card">
          <div class="section-title-row" style="margin-bottom:6px">
            <strong>Câu ${idx + 1}</strong>
            <span class="badge green">Phần IV • Tự luận (Tham khảo — không tính điểm tự động)</span>
          </div>
          <div class="quiz-q">${renderQuestionVisualBody(q)}</div>
          <textarea class="practice-input" data-ex-essay="${idx}" rows="3" placeholder="Tự gõ dàn ý hoặc câu trả lời tự luận của em để đối chiếu...">${escapeHtml(ans || '')}</textarea>
          <div style="margin-top:8px">
            <button type="button" class="small-btn primary-outline" data-ex-essay-hint="${idx}">${hintOpen ? '🔽 Ẩn hướng dẫn chấm' : '👁️ Xem hướng dẫn chấm'}</button>
          </div>
          <div id="hk1-ex-essay-hint-box-${idx}" class="feedback-box info ${hintOpen ? '' : 'hidden'}" style="margin-top:8px;text-align:left">
            <strong>💡 Hướng dẫn chấm / Gợi ý:</strong> ${q.explanation ? formatBioRichHtml(q.explanation) : '<em>Chưa có hướng dẫn chấm chi tiết.</em>'}
          </div>
        </article>
      `;
    }
    return `
      <article id="hk1-ex-q-${idx}" class="quiz-item hk1-q-card">
        <div class="section-title-row" style="margin-bottom:6px">
          <strong>Câu ${idx + 1}</strong>
          <span class="badge amber">Phần III • Trả lời ngắn (Số)</span>
        </div>
        <div class="quiz-q">${renderQuestionVisualBody(q)}</div>
        <input type="text" class="practice-input" data-ex-short="${idx}" value="${escapeHtml(ans || '')}" placeholder="Nhập con số (VD: 2400 hoặc 0,48)..." />
      </article>
    `;
  }

  /* ================= SUBTAB 3: TEACHER AI STUDIO & DOCUMENT UPLOADER ================= */
  const SAMPLE_DOCS_BY_GRADE = {
    10: `Câu 1. Thành phần hóa học nào tạo nên bộ khung chính của các đại phân tử hữu cơ trong tế bào?
A. Nước
B. Carbon [[MARKED:B]]
C. Phospholipid
D. Ion Na+

Câu 2. Một phân tử DNA dài 510 nm. Tổng số nucleotide của phân tử DNA này là bao nhiêu?
Đáp án: 3000

Câu 3. Khi đặt tế bào thực vật vào dung dịch ưu trương, hãy xác định Đúng/Sai cho các nhận định sau:
a) Nước di chuyển từ trong không bào ra ngoài môi trường. (Đ)
b) Khối nguyên sinh chất tách khỏi thành tế bào gây hiện tượng co nguyên sinh. (Đ)
c) Sự thẩm thấu nước tiêu tốn rất nhiều ATP. (S)
d) Khi chuyển lại vào nước cất có thể xảy ra phản co nguyên sinh.`,
    11: `Câu 1. Trong rễ cây trên cạn, cấu trúc nào buộc dòng nước và ion khoáng gian bào phải đi qua màng sinh chất để kiểm soát chọn lọc?
A. Mạch rây
B. Đai Caspary ở tế bào nội bì [[MARKED:B]]
C. Lông hút
D. Khí khổng

Câu 2. Ở người khỏe mạnh, một chu kì tim kéo dài 0,8 giây. Nhịp tim trong 1 phút là bao nhiêu?
Đáp án: 75

Câu 3. Về truyền tin qua synapse hóa học, các nhận định sau Đúng hay Sai?
a) Xung thần kinh chỉ truyền một chiều từ màng trước sang màng sau. (Đ)
b) Túi chứa chất trung gian hóa học nằm ở chùy synapse. (Đ)
c) Thụ thể tiếp nhận chất trung gian nằm ở màng trước synapse. (S)
d) Dẫn truyền nhảy cóc trên sợi có bao myelin nhanh hơn sợi không myelin.`,
    12: `Câu 1. Trong cấu trúc operon lac ở E. coli, vùng nào là nơi protein ức chế bám vào?
A. Vùng khởi động P
B. Vùng vận hành O [[MARKED:B]]
C. Gene điều hòa lacI
D. Các gene cấu trúc Z, Y, A

Câu 2. Một phân tử DNA có tổng số 2400 nucleotide, trong đó số nucleotide loại A chiếm 30%. Số liên kết hydrogen của phân tử DNA này là bao nhiêu?
Đáp án: 2880

Câu 3. Khi nói về hoán vị gene, hãy xác định Đúng/Sai cho các nhận định sau:
a) Tần số hoán vị gene luôn không vượt quá 50%. (Đ)
b) Hoán vị gene chỉ xảy ra ở giới đực của mọi loài. (S)
c) Cơ thể có kiểu gene AB/ab với tần số f = 20% tạo giao tử AB chiếm 40%. (Đ)
d) Hoán vị gene làm tăng biến dị tổ hợp trong sinh sản hữu tính.`
  };

  function setStudioStatus(msg, kind = 'info') {
    state.studio.statusMsg = msg;
    state.studio.statusKind = kind;
    if (kind === 'error' && window.APP_FUN_FX && typeof window.APP_FUN_FX.playAlert === 'function') {
      window.APP_FUN_FX.playAlert('error');
    }
  }

  function runStudioDuplicateCheck() {
    const BANK = window.APP_TEACHER_BANK;
    if (!BANK || !Array.isArray(state.studio.draftQuestions) || !state.studio.draftQuestions.length) {
      state.studio.dupSummary = { exactCount: 0, nearCount: 0, totalDupCount: 0 };
      return state.studio.dupSummary;
    }
    const res = BANK.analyzeDuplicates(state.studio.draftQuestions, {
      topicId: `review-hk1-g${state.activeGrade}`,
      builtinQuestions: getBuiltinUnifiedList(state.activeGrade),
      extraSets: [
        ...(state.library.localSets || []),
        ...(state.library.cloudMySets || []),
        ...(state.library.cloudPoolSets || [])
      ]
    });
    state.studio.draftQuestions = res.questions;
    state.studio.dupSummary = {
      exactCount: res.exactCount,
      nearCount: res.nearCount,
      totalDupCount: res.totalDupCount
    };
    return state.studio.dupSummary;
  }

  function renderStudioTab() {
    const box = $('hk1-studio-panel');
    if (!box) return;

    const isTeacher = shellCtx && shellCtx.getRole() === 'teacher';
    if (!isTeacher) {
      box.innerHTML = `
        <div class="section-box" style="text-align:center;padding:24px">
          <div style="font-size:2rem;margin-bottom:8px">👩‍🏫</div>
          <h3 style="margin:0 0 8px">Trợ lý AI & Tải đề cương dành cho Giáo viên</h3>
          <p class="helper-text" style="max-width:520px;margin:0 auto 14px">
            Khu vực này cho phép thầy/cô tải file Word (<code>.docx</code>), PDF (<code>.pdf</code>) hoặc dán đề cương để AI tự nhận diện câu hỏi theo từng khối (10, 11, 12), giải câu còn thiếu đáp án và chia sẻ mã QR cho học sinh.
          </p>
          <button type="button" id="btn-hk1-unlock-teacher" class="ctrl-btn export-primary">🔑 Mở khóa Chế độ Giáo viên</button>
        </div>
      `;
      $('btn-hk1-unlock-teacher').onclick = () => {
        if (shellCtx && shellCtx.ensureTeacherGate) {
          shellCtx.ensureTeacherGate(() => {
            const switchBtn = $('btn-switch-role');
            if (switchBtn) switchBtn.click();
          });
        }
      };
      return;
    }

    const gm = GRADE_META[state.activeGrade] || GRADE_META[12];
    const st = state.studio;
    const savedKey = PARSER.getSavedApiKey();
    const leaseInfo = PARSER.getTempLeaseInfo ? PARSER.getTempLeaseInfo() : { active: false, remainingMs: 0 };
    const leaseMinsLeft = leaseInfo.active ? Math.max(1, Math.ceil(leaseInfo.remainingMs / 60000)) : 0;
    const savedModel = PARSER.getSavedModel();
    const presetModels = ['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-3-flash-preview'];
    const isCustomModel = !presetModels.includes(savedModel);
    const missingCount = st.draftQuestions.filter(q => q.needsAiSolve || q.needsAiExplain).length;
    const dupSum = st.dupSummary || { exactCount: 0, nearCount: 0, totalDupCount: 0 };

    box.innerHTML = `
      <div class="section-box">
        <div class="section-title-row">
          <h3>🤖 Cấu hình Gemini AI (Lưu riêng trên trình duyệt của thầy/cô)</h3>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            ${leaseInfo.active ? `<span class="badge purple">🔑 Key hỗ trợ tạm Admin (còn ${leaseMinsLeft} phút • Ẩn bảo mật)</span>` : ''}
            <span class="badge ${savedKey ? 'green' : 'amber'}">${savedKey ? '✅ Đã có Gemini Key' : (leaseInfo.active ? 'Đang dùng Key tạm Admin' : 'Chưa có Key (vẫn dùng được Tách nhanh tại chỗ)')}</span>
          </div>
        </div>
        <div class="feedback-box info" style="margin-top:4px;margin-bottom:10px">
          <strong>📌 Cách lấy Gemini API Key miễn phí trong 15 giây:</strong>
          <ol style="margin:4px 0 6px;padding-left:18px;font-size:0.84rem">
            <li>Bấm nút <strong>🔗 Mở Google AI Studio</strong> bên dưới và đăng nhập Gmail của thầy/cô.</li>
            <li>Bấm <strong>Create API key</strong> (Tạo khóa API) → <strong>Copy</strong> đoạn mã bắt đầu bằng <code>AIza...</code>.</li>
            <li>Quay lại đây bấm <strong>📋 Dán nhanh Key</strong> và <strong>💾 Lưu</strong> (chỉ làm 1 lần duy nhất).</li>
          </ol>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" class="small-btn primary-outline share-link-btn">🔗 Mở Google AI Studio lấy Key miễn phí</a>
            <button type="button" id="btn-hk1-paste-key" class="small-btn accent-outline">📋 Dán nhanh Key từ Clipboard</button>
          </div>
        </div>
        <div class="admin-form-grid">
          <label class="export-field">
            <span>Gemini API Key:</span>
            <input type="password" id="hk1-ai-key" value="${escapeHtml(savedKey)}" placeholder="Dán AIzaSy... vào đây" autocomplete="off" />
          </label>
          <label class="export-field">
            <span>Mô hình AI mặc định (tự chuyển đổi nếu Google nâng cấp):</span>
            <select id="hk1-ai-model" class="compact-select">
              <option value="gemini-3.5-flash-lite" ${savedModel === 'gemini-3.5-flash-lite' ? 'selected' : ''}>gemini-3.5-flash-lite (Mặc định • Nhanh & Tiết kiệm)</option>
              <option value="gemini-3.5-flash" ${savedModel === 'gemini-3.5-flash' ? 'selected' : ''}>gemini-3.5-flash (Phân tích sâu)</option>
              <option value="gemini-3-flash-preview" ${savedModel === 'gemini-3-flash-preview' ? 'selected' : ''}>gemini-3-flash-preview</option>
              <option value="__custom__" ${isCustomModel ? 'selected' : ''}>⚙️ Tự nhập tên model khác...</option>
            </select>
          </label>
          <label class="export-field ${isCustomModel ? '' : 'hidden'}" id="hk1-ai-custom-wrap">
            <span>Tên model tùy chỉnh:</span>
            <input type="text" id="hk1-ai-model-custom" value="${escapeHtml(savedModel)}" placeholder="VD: gemini-3.5-flash-lite" />
          </label>
        </div>
        <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <button type="button" id="btn-hk1-save-key" class="small-btn primary-outline">💾 Lưu API Key & Model</button>
          <button type="button" id="btn-hk1-clear-key" class="small-btn">🗑️ Xóa Key</button>
          ${!leaseInfo.active ? `<button type="button" id="btn-hk1-req-tempkey" class="small-btn accent-outline">🆘 Đề nghị Admin cấp Key hỗ trợ tạm (20 phút/ngày)</button>` : ''}
          <button type="button" id="btn-hk1-check-tempkey" class="small-btn">🔄 Kiểm tra Key tạm đã duyệt</button>
        </div>
        ${st.tempKeyMsg ? `<div class="feedback-box ${st.tempKeyKind || 'info'}" style="margin-top:8px">${escapeHtml(st.tempKeyMsg)}</div>` : ''}
      </div>

      <div class="section-box">
        <div class="section-title-row">
          <h3>📄 Bước 1: Nạp dữ liệu nguồn (${escapeHtml(gm.short)})</h3>
          <button type="button" id="btn-hk1-load-sample" class="small-btn">📋 Nạp đề mẫu ${escapeHtml(gm.short)}</button>
        </div>
        <p class="helper-text" style="margin-top:0">
          Đang thiết lập cho <strong>${escapeHtml(gm.label)}</strong>. Hỗ trợ tự động bắt <strong>chữ tô đỏ / gạch chân</strong> trong file Word <code>.docx</code> hoặc Copy–Paste từ Word!
        </p>

        <div class="hk1-upload-row">
          <label class="small-btn primary-outline hk1-file-btn">
            📁 Chọn file Word (.docx) / PDF / TXT
            <input type="file" id="hk1-file-input" accept=".docx,.pdf,.txt,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/pdf,text/plain" style="display:none" />
          </label>
          <span class="pill">${st.fileName ? `📎 ${escapeHtml(st.fileName)}` : 'Chưa chọn file'}</span>
        </div>

        <label class="export-field" style="margin-top:10px">
          <span>Hoặc dán trực tiếp nội dung từ Word/PDF (có thể chỉnh sửa trước khi tách):</span>
          <div id="hk1-paste-rich" class="hk1-rich-paste" contenteditable="true" data-placeholder="Dán (Ctrl+V) trực tiếp đề cương từ Microsoft Word vào đây để giữ nguyên nhận diện chữ đỏ/gạch chân, hoặc gõ văn bản...">${escapeHtml(st.rawText)}</div>
        </label>
        ${(st.pastedImages && st.pastedImages.length) ? `
          <div style="margin-top:8px;padding:8px;border:1px dashed #38bdf8;border-radius:8px;background:#f0f9ff">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
              <strong style="font-size:0.82rem;color:#0369a1">🖼️ Đã nhận ${st.pastedImages.length} ảnh từ thao tác dán (tự gắn vào câu thiếu ảnh khi tách):</strong>
              <button type="button" id="btn-hk1-clear-pasted-imgs" class="small-btn danger-outline">✕ Xóa ảnh dán</button>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">${st.pastedImages.map(src => `<img src="${src}" style="height:64px;border-radius:6px;border:1px solid #bae6fd" alt="Ảnh dán" />`).join('')}</div>
          </div>
        ` : ''}

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;align-items:center">
          <button type="button" id="btn-hk1-parse-local" class="small-btn primary-outline" ${st.busy ? 'disabled' : ''}>⚡ Tách nhanh tại chỗ (Không cần Key)</button>
          <button type="button" id="btn-hk1-parse-ai" class="ctrl-btn export-primary" ${st.busy ? 'disabled' : ''}>✨ Nạp và phân tích tự động (${escapeHtml(gm.short)})</button>
          ${st.draftQuestions.length ? `
            <label style="font-size:0.84rem;display:inline-flex;align-items:center;gap:5px;padding:4px 10px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;cursor:pointer">
              <input type="checkbox" id="hk1-studio-append" ${st.appendMode ? 'checked' : ''} ${st.busy ? 'disabled' : ''} />
              <span>➕ Nạp nối tiếp vào ${st.draftQuestions.length} câu đang có</span>
            </label>
          ` : ''}
        </div>
        ${(st.gradeMismatch && !st.gradeMismatch.acknowledged) ? `
          <div data-fx-alert="${st.gradeMismatch.isNonBiology ? 'error' : 'warn'}" class="feedback-box fx-alert-box ${st.gradeMismatch.isNonBiology ? 'error' : ''}" style="margin-top:10px;text-align:left;border:2px solid ${st.gradeMismatch.isNonBiology ? '#dc2626' : '#f59e0b'};background:${st.gradeMismatch.isNonBiology ? '#fef2f2' : '#fffbeb'};color:${st.gradeMismatch.isNonBiology ? '#7f1d1d' : '#78350f'}">
            <div style="font-weight:800;font-size:0.92rem;margin-bottom:4px">
              ${st.gradeMismatch.isNonBiology
                ? `🚨 Cảnh báo nhầm môn học (${escapeHtml(st.gradeMismatch.nonBiologySubject)})!`
                : `⚠️ Cảnh báo lệch Khối lớp: Tệp nghi thuộc Sinh học ${st.gradeMismatch.detectedGrade} (đang chọn ${escapeHtml(gm.short)})`}
            </div>
            <div style="font-size:0.86rem;margin-bottom:8px">${escapeHtml(st.gradeMismatch.reason)}. Hãy xác nhận trước khi phân tích để tránh trộn sai kho câu hỏi!</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              ${!st.gradeMismatch.isNonBiology ? `<button type="button" id="btn-hk1-mismatch-switch" class="ctrl-btn fx-alert-btn">🔄 Chuyển ngay sang Sinh học ${st.gradeMismatch.detectedGrade}</button>` : ''}
              <button type="button" id="btn-hk1-mismatch-keep" class="small-btn">✅ Vẫn giữ ${escapeHtml(gm.short)} &amp; tiếp tục</button>
            </div>
          </div>
        ` : ''}
        <div id="hk1-studio-progress" class="${st.batchProgress ? '' : 'hidden'}" style="margin-top:10px;padding:10px 12px;background:#f0f9ff;border:1px solid #bae6fd;border-radius:10px">
          <div id="hk1-studio-progress-msg" style="font-size:0.86rem;font-weight:700;color:#0369a1;margin-bottom:6px">${escapeHtml((st.batchProgress && st.batchProgress.msg) || '')}</div>
          <div style="height:8px;background:#e0f2fe;border-radius:999px;overflow:hidden">
            <div id="hk1-studio-progress-bar" style="height:100%;width:${(st.batchProgress && st.batchProgress.pct) || 10}%;background:linear-gradient(90deg,#0284c7,#38bdf8);transition:width 0.2s ease"></div>
          </div>
        </div>
        ${st.statusMsg ? `<div class="feedback-box ${st.statusKind}" style="margin-top:10px">${escapeHtml(st.statusMsg)}</div>` : ''}
        ${st.offerTempKeyLease && !leaseInfo.active ? `
          <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;align-items:center">
            <button type="button" id="btn-hk1-req-tempkey-inline" class="small-btn accent-outline fx-alert-btn">🆘 Đề nghị Admin cấp Key hỗ trợ tạm (20 phút/ngày)</button>
            <button type="button" id="btn-hk1-check-tempkey-inline" class="small-btn">🔄 Kiểm tra duyệt cấp Key tạm</button>
          </div>
        ` : ''}
      </div>

      ${st.draftQuestions.length ? `
        <div class="section-box">
          ${(() => {
            const visReHdr = QUESTION_VISUAL_HINT_RE;
            let issueCnt = 0;
            let visCnt = 0;
            st.draftQuestions.forEach(q => {
              const hasVis = Boolean((q.imageDataUrls && q.imageDataUrls.length) || q.imageDataUrl || q.tableHtml || /(?:^|\n)\s*\|.+\|\s*\n\s*\|.+\|/.test(q.question || ''));
              const missVis = visReHdr.test(q.question || '') && !hasVis;
              const dup = q.dupInfo && (q.dupInfo.status === 'exact' || q.dupInfo.status === 'near');
              if (hasVis || missVis) visCnt++;
              if (q.needsAiSolve || q.needsAiExplain || q.reviewSuggestion || missVis || dup) issueCnt++;
            });
            const sm = st.draftSortMode || 'issues_first';
            return `
              <div class="section-title-row">
                <h3>🛠️ Bước 2: Rà soát Bộ câu hỏi ${escapeHtml(gm.short)} &amp; Tạo Bộ đề (${st.draftQuestions.length} câu)</h3>
                ${missingCount > 0 ? `<span class="badge amber">⚠️ ${missingCount} câu thiếu đáp án/lời giải</span>` : '<span class="badge green">✅ Đầy đủ đáp án</span>'}
              </div>
              <div class="subtabs" role="tablist" style="margin:6px 0 10px">
                <button type="button" class="subtab ${sm === 'issues_first' ? 'active' : ''} ${issueCnt > 0 ? 'fx-alert-btn' : ''}" data-draft-sort-btn="issues_first">⚠️ Cần xử lý trước (${issueCnt})</button>
                <button type="button" class="subtab ${sm === 'visual_only' ? 'active' : ''}" data-draft-sort-btn="visual_only">🖼️ Câu có ảnh / bảng (${visCnt})</button>
                <button type="button" class="subtab ${sm === 'original' ? 'active' : ''}" data-draft-sort-btn="original">📄 Thứ tự tài liệu (${st.draftQuestions.length})</button>
              </div>
            `;
          })()}

          <label class="export-field" style="margin-bottom:10px">
            <span>Tên Bộ đề cương sẽ lưu / chia sẻ cho học sinh (${escapeHtml(gm.short)}):</span>
            <input type="text" id="hk1-draft-title" value="${escapeHtml(st.draftTitle)}" />
          </label>

          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px">
            ${missingCount > 0 ? `<button type="button" id="btn-hk1-ai-solve-missing" class="ctrl-btn" style="background:linear-gradient(135deg,#7e22ce,#0284c7)" ${st.busy ? 'disabled' : ''}>🤖 Nhờ AI giải ${missingCount} câu còn thiếu</button>` : ''}
            ${dupSum.totalDupCount > 0 ? `<button type="button" id="btn-hk1-clean-dups" class="small-btn danger-outline fx-alert-btn">🧹 Bỏ nhanh ${dupSum.totalDupCount} câu trùng</button>` : ''}
            <button type="button" id="btn-hk1-recheck-dups" class="small-btn">🔍 Kiểm tra trùng lặp</button>
            <button type="button" id="btn-hk1-save-local" class="small-btn primary-outline">💾 Lưu trên máy</button>
            <button type="button" id="btn-hk1-save-cloud" class="small-btn primary-outline">☁️ Lưu Cloud</button>
            <button type="button" id="btn-hk1-make-qr" class="ctrl-btn export-primary">📱 Tạo QR đề thi</button>
            <button type="button" id="btn-hk1-practice-draft" class="small-btn">📘 Luyện thử ngay</button>
          </div>
          ${dupSum.totalDupCount > 0 ? `
            <div class="feedback-box error" style="margin:6px 0 10px">
              ⚠️ Phát hiện <strong>${dupSum.totalDupCount} câu hỏi có dấu hiệu trùng lặp</strong> (<strong>${dupSum.exactCount}</strong> câu trùng 100%, <strong>${dupSum.nearCount}</strong> câu gần giống ≥ 85%) so với nội dung trong file, ngân hàng chuẩn hoặc các bộ đề hiện có của thầy/cô. Bấm <strong>🧹 Bỏ nhanh ${dupSum.totalDupCount} câu trùng</strong> để dọn trước khi lưu!
            </div>
          ` : ''}
          <p class="helper-text" style="margin:0 0 12px;font-size:0.8rem">
            ℹ️ Bộ đề lưu lên Cloud sẽ mang nhãn <strong>${escapeHtml(gm.short)}</strong> kèm cấu trúc điểm đã cấu hình ở Tab 2, và mặc định cho phép quản trị viên (<code>lythanhthanh1990d@gmail.com</code>) truy xuất xây dựng nguồn chung.
          </p>

          <div class="hk1-draft-list">
            ${(() => {
              const sortMode = st.draftSortMode || 'issues_first';
              let idxs = st.draftQuestions.map((_, i) => i);
              const visRe = QUESTION_VISUAL_HINT_RE;
              const checkVisual = q => {
                const hasVis = Boolean((q.imageDataUrls && q.imageDataUrls.length) || q.imageDataUrl || q.tableHtml || /(?:^|\n)\s*\|.+\|\s*\n\s*\|.+\|/.test(q.question || ''));
                const missVis = visRe.test(q.question || '') && !hasVis;
                return { hasVis, missVis };
              };
              if (sortMode === 'visual_only') {
                idxs = idxs.filter(i => {
                  const v = checkVisual(st.draftQuestions[i]);
                  return v.hasVis || v.missVis;
                });
                if (!idxs.length) return '<div class="feedback-box info">Chưa phát hiện câu hỏi nào có ảnh hoặc bảng số liệu trong bộ đề này.</div>';
              } else if (sortMode === 'issues_first') {
                const hasIssue = q => {
                  const v = checkVisual(q);
                  const dup = q.dupInfo && (q.dupInfo.status === 'exact' || q.dupInfo.status === 'near');
                  return Boolean(q.needsAiSolve || q.needsAiExplain || q.reviewSuggestion || v.missVis || dup);
                };
                idxs.sort((a, b) => Number(hasIssue(st.draftQuestions[b])) - Number(hasIssue(st.draftQuestions[a])) || a - b);
              }
              return idxs.map(idx => renderDraftQuestionRow(st.draftQuestions[idx], idx)).join('');
            })()}
          </div>
        </div>
      ` : ''}
    `;

    box.querySelectorAll('[data-draft-sort-btn]').forEach(btn => {
      btn.onclick = () => {
        st.draftSortMode = btn.dataset.draftSortBtn;
        renderStudioTab();
      };
    });
    if ($('btn-hk1-clear-pasted-imgs')) {
      $('btn-hk1-clear-pasted-imgs').onclick = () => {
        st.pastedImages = [];
        renderStudioTab();
      };
    }

    const getChosenModel = () => {
      const selVal = $('hk1-ai-model') ? $('hk1-ai-model').value : PARSER.DEFAULT_MODEL;
      if (selVal === '__custom__') {
        const customVal = $('hk1-ai-model-custom') ? $('hk1-ai-model-custom').value.trim() : '';
        return customVal || PARSER.DEFAULT_MODEL;
      }
      return selVal;
    };

    if ($('hk1-ai-model')) {
      $('hk1-ai-model').onchange = () => {
        const isC = $('hk1-ai-model').value === '__custom__';
        if ($('hk1-ai-custom-wrap')) $('hk1-ai-custom-wrap').classList.toggle('hidden', !isC);
      };
    }

    if ($('btn-hk1-paste-key')) {
      $('btn-hk1-paste-key').onclick = async () => {
        try {
          const clip = await navigator.clipboard.readText();
          if (clip && clip.trim()) {
            $('hk1-ai-key').value = clip.trim();
            PARSER.saveApiKey(clip.trim());
            setStudioStatus('✅ Đã dán & lưu Gemini API Key từ Clipboard!', 'success');
            renderStudioTab();
          } else {
            setStudioStatus('⚠️ Clipboard đang trống. Hãy Copy API Key từ Google AI Studio trước.', 'error');
            renderStudioTab();
          }
        } catch (e) {
          setStudioStatus('ℹ️ Trình duyệt chưa cấp quyền đọc Clipboard — thầy/cô bấm vào ô API Key rồi nhấn Ctrl+V nhé.', 'info');
          renderStudioTab();
        }
      };
    }

    $('btn-hk1-save-key').onclick = () => {
      PARSER.saveApiKey($('hk1-ai-key').value);
      PARSER.saveModel(getChosenModel());
      setStudioStatus(`✅ Đã lưu Gemini API Key & Model (${getChosenModel()}) trên trình duyệt này.`, 'success');
      renderStudioTab();
    };
    $('btn-hk1-clear-key').onclick = () => {
      PARSER.saveApiKey('');
      setStudioStatus('ℹ️ Đã xóa API Key khỏi trình duyệt.', 'info');
      renderStudioTab();
    };

    const handleRequestTempKey = async () => {
      if (!CLOUD || !CLOUD.requestTempSupportKey) return;
      st.tempKeyMsg = '⏳ Đang gửi đề nghị cấp Key hỗ trợ tạm (20 phút) tới Admin...';
      st.tempKeyKind = 'info';
      renderStudioTab();
      const res = await CLOUD.requestTempSupportKey('Hết hạn mức miễn phí hoặc nghẽn Gemini API trong ngày');
      if (res.ok && res.status === 'approved') {
        st.tempKeyMsg = '✅ Đã kích hoạt Key hỗ trợ tạm từ Admin (hiệu lực 20 phút — ẩn bảo mật). Thầy/cô bấm "✨ Phân tích & Giải bằng Gemini AI" ngay!';
        st.tempKeyKind = 'success';
        st.offerTempKeyLease = false;
      } else if (res.ok) {
        st.tempKeyMsg = `⏳ ${res.message || 'Đã gửi yêu cầu tới Admin. Sau khi Admin duyệt, bấm "🔄 Kiểm tra Key tạm đã duyệt".'}`;
        st.tempKeyKind = 'info';
      } else {
        st.tempKeyMsg = `❌ ${res.error || 'Không gửi được yêu cầu.'}`;
        st.tempKeyKind = 'error';
      }
      renderStudioTab();
    };

    const handleCheckTempKey = async () => {
      if (!CLOUD || !CLOUD.fetchMyTodayKeyLease) return;
      const res = await CLOUD.fetchMyTodayKeyLease();
      if (res.ok && res.status === 'approved') {
        st.tempKeyMsg = '✅ Admin đã duyệt! Đang dùng Key hỗ trợ tạm (20 phút — ẩn bảo mật). Thầy/cô bấm "✨ Phân tích & Giải bằng Gemini AI" để tiếp tục!';
        st.tempKeyKind = 'success';
        st.offerTempKeyLease = false;
      } else if (res.ok && res.status === 'pending') {
        st.tempKeyMsg = '⏳ Yêu cầu của thầy/cô vẫn đang chờ Admin duyệt.';
        st.tempKeyKind = 'info';
      } else if (res.ok && res.status === 'expired') {
        st.tempKeyMsg = '⏰ Lượt Key hỗ trợ tạm 20 phút hôm nay đã hết hạn.';
        st.tempKeyKind = 'error';
      } else {
        st.tempKeyMsg = 'ℹ️ Hôm nay thầy/cô chưa có lượt Key tạm nào được cấp.';
        st.tempKeyKind = 'info';
      }
      renderStudioTab();
    };

    if ($('btn-hk1-req-tempkey')) $('btn-hk1-req-tempkey').onclick = handleRequestTempKey;
    if ($('btn-hk1-req-tempkey-inline')) $('btn-hk1-req-tempkey-inline').onclick = handleRequestTempKey;
    if ($('btn-hk1-check-tempkey')) $('btn-hk1-check-tempkey').onclick = handleCheckTempKey;
    if ($('btn-hk1-check-tempkey-inline')) $('btn-hk1-check-tempkey-inline').onclick = handleCheckTempKey;

    const pasteEl = $('hk1-paste-rich');
    pasteEl.addEventListener('paste', e => {
      const items = (e.clipboardData && e.clipboardData.items) || [];
      for (const it of items) {
        if (it.type && it.type.startsWith('image/')) {
          const f = it.getAsFile();
          if (f) {
            e.preventDefault();
            const reader = new FileReader();
            reader.onload = () => {
              if (!st.pastedImages) st.pastedImages = [];
              st.pastedImages.push(String(reader.result || ''));
              setStudioStatus(`🖼️ Đã nhận ${st.pastedImages.length} ảnh từ nội dung dán!`, 'success');
              renderStudioTab();
            };
            reader.readAsDataURL(f);
            return;
          }
        }
      }
      const html = e.clipboardData && e.clipboardData.getData('text/html');
      if (html) {
        e.preventDefault();
        const marked = PARSER.extractRichHtmlToMarkedText(html);
        st.pastedTables = PARSER.extractHtmlTablesFromString ? PARSER.extractHtmlTablesFromString(html) : [];
        st.docxMedia = null;
        st.rawText = marked;
        pasteEl.innerText = marked;
        checkStudioGradeMismatch(st.rawText, st.fileName, true);
        setStudioStatus('✅ Đã nhận diện nội dung dán từ Word (giữ nguyên bảng số liệu & đáp án tô đỏ/gạch chân).', 'success');
        renderStudioTab();
      }
    });
    pasteEl.addEventListener('input', () => {
      st.rawText = pasteEl.innerText || '';
      if (st.gradeMismatch) st.gradeMismatch = null;
    });

    const checkStudioGradeMismatch = (rawTxt, fname, resetAck = false) => {
      if (st.gradeMismatch && st.gradeMismatch.acknowledged && !resetAck) return false;
      if (!PARSER.analyzeSourceGradeAndSubject) return false;
      const res = PARSER.analyzeSourceGradeAndSubject(rawTxt || '', fname || '');
      if (res.isNonBiology) {
        st.gradeMismatch = { isNonBiology: true, nonBiologySubject: res.nonBiologySubject, detectedGrade: 0, reason: res.reason, acknowledged: false };
        return true;
      }
      if (res.detectedGrade && res.detectedGrade !== state.activeGrade) {
        st.gradeMismatch = { isNonBiology: false, detectedGrade: res.detectedGrade, nonBiologySubject: '', reason: res.reason, acknowledged: false };
        return true;
      }
      st.gradeMismatch = null;
      return false;
    };

    const mergeOrSetDraftQuestions = (incomingList) => {
      const list = Array.isArray(incomingList) ? incomingList : [];
      attachStudioMediaToDraft(list);
      st.editingIdx = null;
      if (st.appendMode && Array.isArray(st.draftQuestions) && st.draftQuestions.length) {
        const prefix = `b${Date.now().toString(36)}_`;
        const retagged = list.map((q, i) => ({ ...q, id: `${prefix}${i + 1}_${q.type}` }));
        st.draftQuestions = [...st.draftQuestions, ...retagged];
      } else {
        st.draftQuestions = list;
      }
    };

    const updateLiveBatchProgress = info => {
      const pct = info && info.totalBatches > 0
        ? Math.max(8, Math.min(98, Math.round((info.batchIdx / info.totalBatches) * 100)))
        : 15;
      st.batchProgress = { msg: (info && info.msg) || 'Đang phân tích...', pct };
      const wrap = $('hk1-studio-progress');
      const msgEl = $('hk1-studio-progress-msg');
      const barEl = $('hk1-studio-progress-bar');
      if (wrap) wrap.classList.remove('hidden');
      if (msgEl) msgEl.textContent = st.batchProgress.msg;
      if (barEl) barEl.style.width = `${pct}%`;
    };

    if ($('hk1-studio-append')) {
      $('hk1-studio-append').onchange = e => { st.appendMode = Boolean(e.target.checked); };
    }
    if ($('btn-hk1-mismatch-switch')) {
      $('btn-hk1-mismatch-switch').onclick = () => {
        const targetG = st.gradeMismatch && st.gradeMismatch.detectedGrade;
        if (!targetG) return;
        st.gradeMismatch = null;
        switchGrade(targetG, { keepExamState: true, updateDraftTitle: true });
        setStudioStatus(`✅ Đã chuyển sang Sinh học ${targetG} (KNTT)! Thầy có thể bấm "Nạp và phân tích tự động" ngay.`, 'success');
        renderStudioTab();
      };
    }
    if ($('btn-hk1-mismatch-keep')) {
      $('btn-hk1-mismatch-keep').onclick = () => {
        if (st.gradeMismatch) st.gradeMismatch.acknowledged = true;
        renderStudioTab();
      };
    }

    $('btn-hk1-load-sample').onclick = () => {
      st.rawText = SAMPLE_DOCS_BY_GRADE[state.activeGrade] || SAMPLE_DOCS_BY_GRADE[12];
      st.fileName = `De-cuong-mau-Sinh${state.activeGrade}.txt`;
      st.fileBuffer = null;
      st.gradeMismatch = null;
      setStudioStatus(`📋 Đã nạp đề cương mẫu Sinh học ${state.activeGrade} (gồm câu tô đỏ sẵn và câu chưa có đáp án để thử AI).`, 'info');
      renderStudioTab();
    };

    $('hk1-file-input').onchange = async e => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      st.fileName = file.name;
      st.fileMime = file.type || '';
      st.pastedTables = [];
      st.pastedImages = [];
      st.docxMedia = null;
      st.gradeMismatch = null;
      const lower = file.name.toLowerCase();
      setStudioStatus(`⏳ Đang đọc file ${file.name}...`, 'info');
      renderStudioTab();

      try {
        const buf = await file.arrayBuffer();
        st.fileBuffer = buf;
        if (lower.endsWith('.docx')) {
          const xml = await PARSER.extractDocxXml(buf);
          const oleMathMap = PARSER.extractDocxOleMathMap ? await PARSER.extractDocxOleMathMap(buf) : null;
          st.rawText = PARSER.parseDocxXmlToMarkedText(xml, oleMathMap);
          st.docxMedia = PARSER.extractDocxMediaMap ? await PARSER.extractDocxMediaMap(buf, oleMathMap) : null;
          const mediaCount = st.docxMedia && st.docxMedia.ordered ? st.docxMedia.ordered.length : 0;
          const oleCount = oleMathMap ? Object.keys(oleMathMap).length : 0;
          setStudioStatus(`✅ Đã đọc xong file Word "${file.name}"${mediaCount ? ` (tìm thấy ${mediaCount} ảnh nhúng sẵn sàng tự gắn)` : ''}${oleCount ? ` • giải mã công thức MathType` : ''}. Bấm "Tách nhanh tại chỗ" hoặc "Nạp và phân tích tự động"!`, 'success');
        } else if (lower.endsWith('.pdf')) {
          st.fileMime = 'application/pdf';
          try {
            const pdfText = await PARSER.extractPdfText(buf);
            st.rawText = pdfText;
            if (pdfText.trim().length > 40) {
              setStudioStatus(`✅ Đã trích xuất chữ từ PDF "${file.name}". Bấm "Tách nhanh tại chỗ" hoặc "Nạp và phân tích tự động"!`, 'success');
            } else {
              setStudioStatus(`ℹ️ PDF "${file.name}" có thể là file ảnh scan. Hãy bấm "✨ Nạp và phân tích tự động" để AI đọc trực tiếp file PDF!`, 'info');
            }
          } catch (pdfErr) {
            setStudioStatus(`ℹ️ Chưa trích chữ PDF trực tiếp (${pdfErr.message}). Hãy bấm "✨ Nạp và phân tích tự động" để AI đọc thẳng file PDF!`, 'info');
          }
        } else {
          st.rawText = new TextDecoder('utf-8').decode(buf);
          setStudioStatus(`✅ Đã đọc file văn bản "${file.name}".`, 'success');
        }
        checkStudioGradeMismatch(st.rawText, file.name, true);
      } catch (err) {
        setStudioStatus(`❌ Lỗi đọc file: ${err.message}`, 'error');
      }
      renderStudioTab();
    };

    const attachStudioMediaToDraft = list => {
      if (!Array.isArray(list) || !list.length) return;
      const usedImgUrls = new Set();
      list.forEach(q => {
        if (q && q.imageDataUrl) usedImgUrls.add(q.imageDataUrl);
        if (q && Array.isArray(q.imageDataUrls)) q.imageDataUrls.forEach(u => u && usedImgUrls.add(u));
      });
      const normSlot = s => String(s || '')
        .toLowerCase()
        .replace(/\[\[MARKED:[^\]]+\]\]/g, '')
        .replace(/^(?:câu|bài)\s+\d{1,3}\s*[\.\:\-\)]?\s*/i, '')
        .replace(/[^\p{L}\p{N}\s]/gu, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      const slotStop = new Set(['của', 'các', 'một', 'trong', 'khi', 'được', 'những', 'này', 'sau', 'đây', 'cho', 'với', 'theo', 'nào', 'hãy', 'biết', 'trên', 'dưới', 'nhận', 'định', 'đúng', 'sai', 'mỗi', 'phát', 'biểu', 'dựa', 'vào', 'hình', 'bảng', 'câu']);
      const tokSlot = s => normSlot(s).split(/\s+/).filter(w => w.length >= 2 && !slotStop.has(w));
      const typeToPartNum = q => Number(q && q._docPart) || (q && q.type === 'mcq' ? 1 : (q && q.type === 'tf' ? 2 : (q && q.type === 'essay' ? 4 : 3)));

      if (st.docxMedia && Array.isArray(st.docxMedia.blocks) && st.docxMedia.blocks.length) {
        const blocks = st.docxMedia.blocks;
        const usedBlk = new Set();
        list.forEach(q => {
          const qPart = typeToPartNum(q);
          const qNorm = normSlot(q.question || '');
          const qToks = tokSlot(q.question || '');
          const qTokSet = new Set(qToks);
          let bestBlk = null;
          let bestScore = 0;

          blocks.forEach(blk => {
            if (usedBlk.has(blk.idx)) return;
            const bNorm = blk.stemNorm || '';
            let baseScore = 0;
            if (bNorm.length >= 12 && qNorm.length >= 12 && (qNorm.includes(bNorm.slice(0, 28)) || bNorm.includes(qNorm.slice(0, 28)))) {
              baseScore = 1.0;
            } else {
              const bToks = tokSlot(bNorm);
              if (bToks.length && qToks.length) {
                const hits = bToks.filter(w => qTokSet.has(w)).length;
                const minLen = Math.min(bToks.length, qToks.length);
                const ratio = hits / Math.max(minLen, 1);
                if (hits >= 2 && ratio >= 0.55) baseScore = ratio;
              }
            }
            if (baseScore < 0.55) return;
            // Không cho ảnh Phần khác gán nhầm trừ khi câu văn trùng khít >= 0.88
            if (blk.part !== qPart && baseScore < 0.88) return;
            let score = baseScore;
            if (blk.part === qPart) score += 0.12;
            if (q.qNum && blk.qNum === q.qNum) score += 0.08;
            if (score > bestScore) {
              bestScore = score;
              bestBlk = blk;
            }
          });

          if (bestBlk) {
            usedBlk.add(bestBlk.idx);
            const imgs = (bestBlk.images || []).filter(u => u && !usedImgUrls.has(u));
            if (imgs.length && !q.imageDataUrl) {
              q.imageDataUrls = imgs;
              q.imageDataUrl = imgs[0];
              imgs.forEach(u => usedImgUrls.add(u));
            }
            if (Array.isArray(bestBlk.tables) && bestBlk.tables.length && !q.tableHtml) {
              q.tableHtml = bestBlk.tables[0];
            }
          }
        });
      } else if (st.docxMedia && st.docxMedia.byPartNum) {
        const counts = { 1: 0, 2: 0, 3: 0, 4: 0 };
        list.forEach(q => {
          const p = typeToPartNum(q);
          counts[p] = (counts[p] || 0) + 1;
          const qn = q.qNum || counts[p];
          const key = `${p}_${qn}`;
          const rawImgs = st.docxMedia.byPartNum[key];
          const imgs = (Array.isArray(rawImgs) ? rawImgs : (typeof rawImgs === 'string' && rawImgs ? [rawImgs] : []))
            .filter(u => u && !usedImgUrls.has(u));
          if (imgs.length && !q.imageDataUrl) {
            q.imageDataUrls = imgs;
            q.imageDataUrl = imgs[0];
            imgs.forEach(u => usedImgUrls.add(u));
          }
          const tbls = st.docxMedia.tablesByPartNum && st.docxMedia.tablesByPartNum[key];
          if (Array.isArray(tbls) && tbls.length && !q.tableHtml) {
            q.tableHtml = tbls[0];
          }
        });
      }
      if (st.pastedTables && st.pastedTables.length) {
        if (list.length === 1 && !list[0].tableHtml) {
          list[0].tableHtml = st.pastedTables[0];
        } else {
          let tIdx = 0;
          list.forEach(q => {
            if (tIdx >= st.pastedTables.length) return;
            if (!q.tableHtml && /(?:^|\n)\s*\|.+\|\s*\n\s*\|.+\|/.test(q.question || '')) {
              q.tableHtml = st.pastedTables[tIdx++];
            }
          });
        }
        st.pastedTables = [];
      }
      if (st.pastedImages && st.pastedImages.length) {
        const freshImgs = st.pastedImages.filter(u => u && !usedImgUrls.has(u));
        if (freshImgs.length) {
          if (list.length === 1 && !list[0].imageDataUrl) {
            list[0].imageDataUrls = [...freshImgs];
            list[0].imageDataUrl = freshImgs[0];
          } else {
            let pIdx = 0;
            const visReAttach = QUESTION_VISUAL_HINT_RE;
            list.forEach(q => {
              if (pIdx >= freshImgs.length) return;
              if (!q.imageDataUrl && visReAttach.test(q.question || '')) {
                q.imageDataUrl = freshImgs[pIdx];
                q.imageDataUrls = [freshImgs[pIdx]];
                usedImgUrls.add(freshImgs[pIdx]);
                pIdx += 1;
              }
            });
          }
        }
        st.pastedImages = [];
      }
    };

    $('btn-hk1-parse-local').onclick = () => {
      const text = (pasteEl.innerText || st.rawText || '').trim();
      st.rawText = text;
      if (!text) {
        setStudioStatus('⚠️ Vui lòng tải file hoặc dán nội dung đề cương trước.', 'error');
        renderStudioTab();
        return;
      }
      if (checkStudioGradeMismatch(text, st.fileName, false)) {
        setStudioStatus('⚠️ Vui lòng xác nhận cảnh báo Khối/Môn phía trên trước khi tách câu hỏi.', 'error');
        renderStudioTab();
        return;
      }
      const parsed = PARSER.parseLocalTextToQuestions(text, state.activeGrade);
      if (!parsed.length) {
        setStudioStatus('⚠️ Không tách được câu theo mẫu "Câu 1...". Thầy/cô hãy dùng nút "✨ Nạp và phân tích tự động" cho tài liệu tự do!', 'error');
      } else {
        mergeOrSetDraftQuestions(parsed);
        const dupInfo = runStudioDuplicateCheck();
        const needCount = parsed.filter(q => q.needsAiSolve || q.needsAiExplain).length;
        const dupNote = dupInfo.totalDupCount ? ` ⚠️ Có ${dupInfo.totalDupCount} câu trùng/gần giống.` : '';
        setStudioStatus(`✅ Đã tách ${parsed.length} câu hỏi Sinh ${state.activeGrade} tại chỗ${st.appendMode ? ` (tổng cộng ${st.draftQuestions.length} câu)` : ''}! ${needCount ? `Có ${needCount} câu chưa đủ đáp án/giải thích.` : ''}${dupNote}`, 'success');
      }
      renderStudioTab();
    };

    $('btn-hk1-parse-ai').onclick = async () => {
      const apiKey = $('hk1-ai-key').value.trim();
      PARSER.saveApiKey(apiKey);
      const model = getChosenModel();
      PARSER.saveModel(model);
      const text = (pasteEl.innerText || st.rawText || '').trim();
      st.rawText = text;

      if (!text && !st.fileBuffer) {
        setStudioStatus('⚠️ Vui lòng chọn file hoặc dán nội dung đề cương trước.', 'error');
        renderStudioTab();
        return;
      }
      if (text && checkStudioGradeMismatch(text, st.fileName, false)) {
        setStudioStatus('⚠️ Phát hiện tệp/nội dung có dấu hiệu lệch Khối hoặc khác Môn. Vui lòng chọn Chuyển Khối hoặc Xác nhận giữ Khối ở hộp cảnh báo phía trên!', 'error');
        renderStudioTab();
        return;
      }
      st.busy = true;
      st.batchProgress = { msg: `🤖 Đang chuẩn bị phân tích tài liệu Sinh học ${state.activeGrade} theo từng lô an toàn (20 câu/lô)...`, pct: 8 };
      setStudioStatus(`🤖 Gemini AI đang xử lý tài liệu Sinh học ${state.activeGrade} (tự động chia lô 20 câu để tránh lỗi JSON/quá tải)...`, 'info');
      renderStudioTab();

      try {
        const usePdfBinary = st.fileBuffer && st.fileMime === 'application/pdf';
        const extraImages = [];
        if (!usePdfBinary) {
          if (st.docxMedia && Array.isArray(st.docxMedia.ordered)) {
            st.docxMedia.ordered.forEach(m => {
              if (m && m.dataUrl) {
                const pLbl = m.part === 1 ? 'Phần I' : (m.part === 2 ? 'Phần II' : 'Phần III');
                extraImages.push({ label: `Hình minh họa ${pLbl}${m.qNum ? ` - Câu ${m.qNum}` : ''}`, dataUrl: m.dataUrl });
              }
            });
          }
          if (Array.isArray(st.pastedImages)) {
            st.pastedImages.forEach((src, pi) => {
              if (src) extraImages.push({ label: `Hình ảnh dán kèm #${pi + 1}`, dataUrl: src });
            });
          }
        }
        const res = await PARSER.parseAndSolveWithGemini({
          apiKey,
          model,
          text,
          fileBase64: usePdfBinary ? PARSER.arrayBufferToBase64(st.fileBuffer) : null,
          mimeType: usePdfBinary ? 'application/pdf' : null,
          extraImages,
          grade: state.activeGrade,
          onProgress: updateLiveBatchProgress
        });
        if (!st.appendMode) st.draftTitle = res.title || st.draftTitle;
        mergeOrSetDraftQuestions(res.questions || []);
        const dupInfo = runStudioDuplicateCheck();
        const dupNote = dupInfo.totalDupCount ? ` (Phát hiện ${dupInfo.totalDupCount} câu có thể trùng — xem ở Bước 2)` : '';
        const sugCount = st.draftQuestions.filter(q => q.reviewSuggestion).length;
        const sugNote = sugCount ? ` (💡 Có ${sugCount} câu AI gợi ý kiểm tra lại)` : '';
        const partialNote = res.failedBatches
          ? ` ⚠️ ${res.completedBatches}/${res.totalBatches} lô hoàn tất (${res.failedBatches} lô gián đoạn: ${res.partialError || 'quá tải'} — đã giữ nguyên toàn bộ câu và có thể bấm "🤖 Nhờ AI giải phần còn thiếu" ở Bước 2!).`
          : '';
        st.offerTempKeyLease = Boolean(res.failedBatches);
        setStudioStatus(
          `✅ Đã xử lý ${res.questions.length} câu hỏi Sinh ${state.activeGrade}${st.appendMode ? ` (nạp nối tiếp — tổng ${st.draftQuestions.length} câu)` : ''}!${dupNote}${sugNote}${partialNote}`,
          res.failedBatches ? 'info' : 'success'
        );
      } catch (err) {
        if (err && Array.isArray(err.partialQuestions) && err.partialQuestions.length) {
          mergeOrSetDraftQuestions(err.partialQuestions);
          runStudioDuplicateCheck();
        }
        st.offerTempKeyLease = Boolean(err && err.isQuotaOrOverload);
        const keptMsg = (err && Array.isArray(err.partialQuestions) && err.partialQuestions.length)
          ? ` Đã giữ sẵn ${err.partialQuestions.length} câu tách nguyên văn ở Bước 2 để thầy chỉnh sửa hoặc giải tiếp sau.`
          : '';
        setStudioStatus(`❌ ${err.message}${keptMsg}`, 'error');
      } finally {
        st.busy = false;
        st.batchProgress = null;
      }
      renderStudioTab();
    };

    if ($('btn-hk1-ai-solve-missing')) {
      $('btn-hk1-ai-solve-missing').onclick = async () => {
        const apiKey = $('hk1-ai-key').value.trim();
        PARSER.saveApiKey(apiKey);
        const model = getChosenModel();
        PARSER.saveModel(model);
        st.busy = true;
        st.batchProgress = { msg: `🤖 Đang giải bổ sung theo lô (20 câu/lô)...`, pct: 10 };
        setStudioStatus(`🤖 Gemini AI đang giải bổ sung các câu Sinh ${state.activeGrade} còn thiếu đáp án/lời giải theo từng lô 20 câu...`, 'info');
        renderStudioTab();
        try {
          st.draftQuestions = await PARSER.solveMissingWithGemini({
            apiKey,
            model,
            questions: st.draftQuestions,
            grade: state.activeGrade,
            onProgress: updateLiveBatchProgress
          });
          runStudioDuplicateCheck();
          const leftMissing = st.draftQuestions.filter(q => q.needsAiSolve || q.needsAiExplain).length;
          setStudioStatus(
            leftMissing ? `⚠️ Đã giải xong một phần — còn ${leftMissing} câu chưa xong do giới hạn API, thầy có thể bấm giải lại phần còn lại.` : '✅ AI đã giải xong và điền đầy đủ giải thích!',
            leftMissing ? 'info' : 'success'
          );
        } catch (err) {
          st.offerTempKeyLease = Boolean(err && err.isQuotaOrOverload);
          setStudioStatus(`❌ ${err.message}`, 'error');
        } finally {
          st.busy = false;
          st.batchProgress = null;
        }
        renderStudioTab();
      };
    }

    if ($('hk1-draft-title')) {
      $('hk1-draft-title').oninput = e => { st.draftTitle = e.target.value; };
    }

    if ($('btn-hk1-clean-dups')) {
      $('btn-hk1-clean-dups').onclick = () => {
        if (!window.APP_TEACHER_BANK) return;
        const beforeCount = st.draftQuestions.length;
        st.draftQuestions = window.APP_TEACHER_BANK.removeDuplicates(st.draftQuestions, true);
        const removedCount = Math.max(0, beforeCount - st.draftQuestions.length);
        runStudioDuplicateCheck();
        setStudioStatus(`🧹 Đã bỏ nhanh ${removedCount} câu trùng lặp! Còn lại ${st.draftQuestions.length} câu chất lượng.`, 'success');
        renderStudioTab();
      };
    }

    if ($('btn-hk1-recheck-dups')) {
      $('btn-hk1-recheck-dups').onclick = () => {
        const res = runStudioDuplicateCheck();
        setStudioStatus(res.totalDupCount ? `🔍 Phát hiện ${res.totalDupCount} câu trùng/gần giống trong danh sách.` : '✅ Không phát hiện câu nào bị trùng lặp!', res.totalDupCount ? 'error' : 'success');
        renderStudioTab();
      };
    }

    if ($('btn-hk1-save-local')) {
      $('btn-hk1-save-local').onclick = () => {
        const saved = saveDraftAsSet(false);
        setStudioStatus(`💾 Đã lưu bộ đề "${saved.title}" (Khối ${saved.grade}) vào bộ nhớ máy (${saved.questions.length} câu).`, 'success');
        renderStudioTab();
      };
    }

    const saveDraftToCloud = async (openQrAfter = false) => {
      const saved = saveDraftAsSet(false);
      if (!CLOUD || !CLOUD.isReady()) {
        setStudioStatus('⚠️ Chưa kết nối Firebase Cloud.', 'error');
        renderStudioTab();
        return;
      }
      st.busy = true;
      setStudioStatus('☁️ Đang lưu bộ đề lên Firebase sinhhoc12ab...', 'info');
      renderStudioTab();
      const res = await CLOUD.saveReviewSet(saved);
      st.busy = false;
      if (res.ok && res.set) {
        st.lastSavedCloudSet = res.set;
        setStudioStatus(`✅ Đã lưu bộ đề "${res.set.title}" lên Cloud thành công!`, 'success');
        await refreshCloudSets();
        if (openQrAfter) openShareForSet(res.set);
      } else {
        setStudioStatus(`❌ ${res.error || 'Lỗi lưu Cloud'}`, 'error');
      }
      renderStudioTab();
    };
    if ($('btn-hk1-save-cloud')) {
      $('btn-hk1-save-cloud').onclick = () => saveDraftToCloud(false);
    }
    if ($('btn-hk1-make-qr')) {
      $('btn-hk1-make-qr').onclick = () => {
        if (st.lastSavedCloudSet && st.lastSavedCloudSet.title === ($('hk1-draft-title') ? $('hk1-draft-title').value.trim() : st.draftTitle)) {
          openShareForSet(st.lastSavedCloudSet);
        } else {
          saveDraftToCloud(true);
        }
      };
    }

    if ($('btn-hk1-practice-draft')) {
      $('btn-hk1-practice-draft').onclick = () => {
        const saved = saveDraftAsSet(false);
        state.activeSetId = saved.id;
        switchSubtab('practice');
      };
    }

    const syncActiveEditBox = idx => {
      if (st.editingIdx !== idx) return;
      const q = st.draftQuestions[idx];
      if (!q) return;
      const editBox = box.querySelector('.hk1-studio-edit-box');
      if (!editBox) return;
      const qEl = editBox.querySelector(`[data-edit-q="${idx}"]`);
      const chEl = editBox.querySelector(`[data-edit-ch="${idx}"]`);
      const lvEl = editBox.querySelector(`[data-edit-level="${idx}"]`);
      const expEl = editBox.querySelector(`[data-edit-exp="${idx}"]`);
      if (qEl && qEl.value.trim()) q.question = qEl.value.trim();
      if (chEl) q.chapter = Number(chEl.value) || 1;
      if (lvEl) q.level = lvEl.value || 'NB';
      if (q.type === 'mcq') {
        q.options = [0, 1, 2, 3].map(oi => {
          const inp = editBox.querySelector(`[data-edit-opt="${idx}:${oi}"]`);
          return inp ? inp.value.trim() : ((q.options && q.options[oi]) || '');
        });
        const rSel = editBox.querySelector(`input[name="edit-mcq-ans-${idx}"]:checked`);
        if (rSel) q.answer = Number(rSel.value) || 0;
        q.needsAiSolve = !(typeof q.answer === 'number' && q.answer >= 0 && q.answer < 4);
      } else if (q.type === 'tf') {
        q.statements = (q.statements || []).map((s, si) => {
          const tInp = editBox.querySelector(`[data-edit-st-text="${idx}:${si}"]`);
          const aBtn = editBox.querySelector(`[data-edit-st-ans="${idx}:${si}"]`);
          const eInp = editBox.querySelector(`[data-edit-st-exp="${idx}:${si}"]`);
          return {
            text: tInp ? tInp.value.trim() : (s.text || ''),
            answer: aBtn ? (aBtn.dataset.val === 'true') : Boolean(s.answer),
            explain: eInp ? eInp.value.trim() : (s.explain || '')
          };
        });
        q.needsAiSolve = q.statements.some(s => s.answer === null || s.answer === undefined);
      } else if (q.type === 'short') {
        const sInp = editBox.querySelector(`[data-edit-short="${idx}"]`);
        if (sInp) {
          const val = parseNumericInput(sInp.value);
          if (Number.isFinite(val)) {
            q.answer = val;
            q.needsAiSolve = false;
          }
        }
      } else if (q.type === 'essay') {
        q.needsAiSolve = false;
      }
      if (expEl && q.type !== 'tf') {
        q.explanation = expEl.value.trim();
        q.needsAiExplain = !q.explanation;
      }
    };

    box.querySelectorAll('[data-draft-paste]').forEach(btn => {
      btn.onclick = async () => {
        const idx = Number(btn.dataset.draftPaste);
        const attachBlob = blob => {
          const reader = new FileReader();
          reader.onload = () => {
            if (st.draftQuestions[idx]) {
              const sy = window.scrollY;
              syncActiveEditBox(idx);
              const newUrl = String(reader.result || '');
              st.draftQuestions[idx].imageDataUrl = newUrl;
              st.draftQuestions[idx].imageDataUrls = newUrl ? [newUrl] : [];
              renderStudioTab();
              window.scrollTo(0, sy);
            }
          };
          reader.readAsDataURL(blob);
        };
        const attachHtmlTable = htmlStr => {
          const tmp = document.createElement('div');
          tmp.innerHTML = htmlStr;
          const tbl = tmp.querySelector('table');
          if (!tbl) return false;
          const rows = Array.from(tbl.querySelectorAll('tr')).map(tr =>
            Array.from(tr.querySelectorAll('th,td')).map(td => escapeHtml(td.textContent.replace(/\s+/g, ' ').trim()))
          ).filter(r => r.some(Boolean));
          if (!rows.length) return false;
          const sy = window.scrollY;
          syncActiveEditBox(idx);
          st.draftQuestions[idx].tableHtml = `<table class="ws-geno-table" style="margin:6px 0;width:auto"><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
          renderStudioTab();
          window.scrollTo(0, sy);
          return true;
        };
        try {
          if (navigator.clipboard && navigator.clipboard.read) {
            const items = await navigator.clipboard.read();
            for (const item of items) {
              const imgType = item.types.find(t => t.startsWith('image/'));
              if (imgType) {
                attachBlob(await item.getType(imgType));
                return;
              }
              if (item.types.includes('text/html')) {
                const htmlBlob = await item.getType('text/html');
                const htmlStr = await htmlBlob.text();
                if (htmlStr.includes('<table') && attachHtmlTable(htmlStr)) return;
              }
            }
          }
        } catch {}
        // Fallback: inline paste box so Ctrl+V works 100% without clipboard-read permission
        const card = btn.closest('.hk1-draft-card');
        if (!card) return;
        let pBox = card.querySelector('.hk1-paste-box');
        if (!pBox) {
          pBox = document.createElement('input');
          pBox.type = 'text';
          pBox.className = 'practice-input hk1-paste-box';
          pBox.placeholder = '📋 Bấm vào đây rồi nhấn Ctrl+V để dán ảnh hoặc bảng Word...';
          pBox.style.cssText = 'margin:6px 0;width:100%;border-color:#0284c7;background:#f0f9ff';
          pBox.onpaste = e => {
            const items = (e.clipboardData && e.clipboardData.items) || [];
            for (const it of items) {
              if (it.type && it.type.startsWith('image/')) {
                e.preventDefault();
                const f = it.getAsFile();
                if (f) attachBlob(f);
                return;
              }
            }
            const htmlStr = e.clipboardData && e.clipboardData.getData('text/html');
            if (htmlStr && htmlStr.includes('<table')) {
              e.preventDefault();
              attachHtmlTable(htmlStr);
            }
          };
          const head = card.querySelector('.section-title-row');
          if (head && head.nextSibling) card.insertBefore(pBox, head.nextSibling);
          else card.appendChild(pBox);
        }
        pBox.focus();
      };
    });
    box.querySelectorAll('[data-draft-img]').forEach(btn => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.draftImg);
        const inp = document.createElement('input');
        inp.type = 'file';
        inp.accept = 'image/*';
        inp.onchange = () => {
          const f = inp.files && inp.files[0];
          if (!f) return;
          const reader = new FileReader();
          reader.onload = () => {
            if (st.draftQuestions[idx]) {
              const sy = window.scrollY;
              syncActiveEditBox(idx);
              const newUrl = String(reader.result || '');
              st.draftQuestions[idx].imageDataUrl = newUrl;
              st.draftQuestions[idx].imageDataUrls = newUrl ? [newUrl] : [];
              renderStudioTab();
              window.scrollTo(0, sy);
            }
          };
          reader.readAsDataURL(f);
        };
        inp.click();
      };
    });
    box.querySelectorAll('[data-draft-del-img]').forEach(btn => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.draftDelImg);
        const q = st.draftQuestions[idx];
        if (!q) return;
        const sy = window.scrollY;
        syncActiveEditBox(idx);
        delete q.imageDataUrl;
        delete q.imageDataUrls;
        renderStudioTab();
        window.scrollTo(0, sy);
      };
    });
    box.querySelectorAll('[data-draft-del]').forEach(btn => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.draftDel);
        st.draftQuestions.splice(idx, 1);
        if (st.editingIdx === idx) st.editingIdx = null;
        else if (typeof st.editingIdx === 'number' && st.editingIdx > idx) st.editingIdx -= 1;
        runStudioDuplicateCheck();
        renderStudioTab();
      };
    });

    box.querySelectorAll('[data-draft-edit]').forEach(btn => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.draftEdit);
        const sy = window.scrollY;
        st.editingIdx = st.editingIdx === idx ? null : idx;
        renderStudioTab();
        window.scrollTo(0, sy);
      };
    });

    box.querySelectorAll('[data-draft-edit-cancel]').forEach(btn => {
      btn.onclick = () => {
        const sy = window.scrollY;
        st.editingIdx = null;
        renderStudioTab();
        window.scrollTo(0, sy);
      };
    });

    box.querySelectorAll('[data-edit-st-ans]').forEach(btn => {
      btn.onclick = () => {
        const cur = btn.dataset.val === 'true';
        const next = !cur;
        btn.dataset.val = next ? 'true' : 'false';
        btn.textContent = next ? '✓ Đúng' : '✕ Sai';
        btn.style.borderColor = next ? '#16a34a' : '#dc2626';
        btn.style.color = next ? '#15803d' : '#b91c1c';
        btn.style.background = next ? '#f0fdf4' : '#fef2f2';
      };
    });

    box.querySelectorAll('[data-draft-edit-save]').forEach(btn => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.draftEditSave);
        const q = st.draftQuestions[idx];
        if (!q) return;
        const sy = window.scrollY;
        syncActiveEditBox(idx);
        delete q.reviewSuggestion;
        st.editingIdx = null;
        runStudioDuplicateCheck();
        renderStudioTab();
        window.scrollTo(0, sy);
      };
    });

    box.querySelectorAll('[data-draft-ans]').forEach(sel => {
      sel.onchange = () => {
        const idx = Number(sel.dataset.draftAns);
        const q = st.draftQuestions[idx];
        if (!q) return;
        q.answer = Number(sel.value);
        q.needsAiSolve = false;
      };
    });

    box.querySelectorAll('[data-draft-ch]').forEach(sel => {
      sel.onchange = () => {
        const idx = Number(sel.dataset.draftCh);
        if (st.draftQuestions[idx]) st.draftQuestions[idx].chapter = Number(sel.value) || 1;
      };
    });

    box.querySelectorAll('[data-draft-short-ans]').forEach(inp => {
      inp.oninput = () => {
        const idx = Number(inp.dataset.draftShortAns);
        const q = st.draftQuestions[idx];
        if (!q) return;
        const val = parseNumericInput(inp.value);
        if (Number.isFinite(val)) {
          q.answer = val;
          q.needsAiSolve = false;
        }
      };
    });

    box.querySelectorAll('[data-draft-tf-toggle]').forEach(btn => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.draftTfToggle);
        const si = Number(btn.dataset.draftTfSi);
        const q = st.draftQuestions[idx];
        if (!q || !Array.isArray(q.statements) || !q.statements[si]) return;
        const sy = window.scrollY;
        q.statements[si].answer = !Boolean(q.statements[si].answer);
        q.needsAiSolve = q.statements.some(s => s.answer === null || s.answer === undefined);
        renderStudioTab();
        window.scrollTo(0, sy);
      };
    });

    box.querySelectorAll('[data-draft-approve-sug]').forEach(btn => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.draftApproveSug);
        const q = st.draftQuestions[idx];
        if (!q || !q.reviewSuggestion) return;
        const sug = q.reviewSuggestion;
        const sy = window.scrollY;
        if (sug.proposedQuestion) q.question = sug.proposedQuestion;
        if (q.type === 'mcq' && typeof sug.proposedAnswer === 'number' && sug.proposedAnswer >= 0 && sug.proposedAnswer < 4) {
          q.answer = sug.proposedAnswer;
        } else if (q.type === 'short' && sug.proposedAnswer !== null && sug.proposedAnswer !== undefined && Number.isFinite(Number(sug.proposedAnswer))) {
          q.answer = Number(sug.proposedAnswer);
        } else if (q.type === 'tf' && Array.isArray(sug.proposedStatements) && sug.proposedStatements.length) {
          q.statements = sug.proposedStatements.map((ps, si) => ({
            text: ps.text || (q.statements[si] && q.statements[si].text) || '',
            answer: Boolean(ps.answer),
            explain: (q.statements[si] && q.statements[si].explain) || ''
          }));
        }
        delete q.reviewSuggestion;
        q.needsAiSolve = false;
        renderStudioTab();
        window.scrollTo(0, sy);
      };
    });

    box.querySelectorAll('[data-draft-dismiss-sug]').forEach(btn => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.draftDismissSug);
        const q = st.draftQuestions[idx];
        if (!q) return;
        const sy = window.scrollY;
        delete q.reviewSuggestion;
        renderStudioTab();
        window.scrollTo(0, sy);
      };
    });
  }

  function renderDraftQuestionRow(q, idx) {
    const bank = getBankForGrade(state.activeGrade);
    const needs = q.needsAiSolve || q.needsAiExplain;
    const dup = q.dupInfo;
    const isDup = dup && (dup.status === 'exact' || dup.status === 'near');
    const typeLabel = q.type === 'mcq' ? 'Phần I (MCQ)' : (q.type === 'tf' ? 'Phần II (Đ/S)' : (q.type === 'essay' ? 'Phần IV (Tự luận)' : 'Phần III (Số)'));
    const partName = q.type === 'mcq' ? 'Phần I' : (q.type === 'tf' ? 'Phần II' : (q.type === 'essay' ? 'Phần IV' : 'Phần III'));
    const draftList = (state.studio && state.studio.draftQuestions) || [];
    let partNum = 0;
    for (let i = 0; i <= idx; i++) {
      if (draftList[i] && draftList[i].type === q.type) partNum++;
    }
    const imgsList = (q.imageDataUrls && q.imageDataUrls.length) ? q.imageDataUrls : (q.imageDataUrl ? [q.imageDataUrl] : []);
    const hasVisual = imgsList.length > 0 || Boolean(q.tableHtml) || /(?:^|\n)\s*\|.+\|\s*\n\s*\|.+\|/.test(q.question || '');
    const needsVisual = QUESTION_VISUAL_HINT_RE.test(q.question || '') && !hasVisual;
    const isAnsBoxSug = Boolean(q.reviewSuggestion && q.reviewSuggestion.kind === 'answer_box');
    const isEditing = state.studio && state.studio.editingIdx === idx;
    const cogTier = getQuestionCogTier(q);
    const cogMap = { nb: ['NB', 'blue'], th: ['TH', 'green'], vd: ['VD', 'purple'] };
    const cogMeta = cogMap[cogTier] || cogMap.nb;
    return `
      <div class="hk1-draft-card ${needs ? 'needs-ai' : ''} ${isDup ? 'hk1-dup-card' : ''}" style="${isDup ? 'border-color:#fca5a5;background:#fff7ed' : ''}">
        <div class="section-title-row" style="margin-bottom:6px">
          <div class="title-row">
            <strong>${partName} • Câu ${partNum || (idx + 1)}</strong>
            <span class="helper-text" style="font-size:0.76rem">(#${idx + 1})</span>
            <span class="badge blue">${typeLabel}</span>
            <span class="badge ${cogMeta[1]}">${cogMeta[0]}</span>
            <span class="badge ${needs ? 'amber' : 'green'}">${q.needsAiSolve ? '⚠️ Chưa có đáp án' : '✓ Đủ đáp án'}</span>
            ${q.reviewSuggestion ? '<span class="badge amber" style="background:#fef3c7;color:#92400e">💡 AI gợi ý kiểm tra</span>' : ''}
            ${needsVisual ? '<span class="badge amber" style="background:#fef3c7;color:#b45309">⚠️ Cần đính kèm ảnh/bảng</span>' : ''}
            ${hasVisual ? '<span class="badge green">🖼️ Đã có ảnh/bảng</span>' : ''}
            ${dup && dup.status === 'exact' ? '<span class="badge amber" style="background:#fee2e2;color:#b91c1c">🔁 Trùng 100%</span>' : ''}
            ${dup && dup.status === 'near' ? `<span class="badge amber">🔍 Gần giống ${Math.round((dup.similarity || 0.85) * 100)}%</span>` : ''}
          </div>
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
            ${(needsVisual || hasVisual) ? `
              <button type="button" class="small-btn accent-outline ${needsVisual ? 'fx-alert-btn' : ''}" data-draft-paste="${idx}" title="Dán ảnh hoặc bảng Word vừa copy (Ctrl+V)">📋 Dán ảnh/bảng</button>
              <button type="button" class="small-btn primary-outline ${needsVisual ? 'fx-alert-btn' : ''}" data-draft-img="${idx}" title="Chọn file ảnh từ máy">${imgsList.length ? '🖼️ Đổi ảnh' : '🖼️ Chọn ảnh'}</button>
            ` : ''}
            ${imgsList.length ? `<button type="button" class="small-btn danger-outline" data-draft-del-img="${idx}" title="Xóa hình ảnh đính kèm khỏi câu này">🗑️ Xóa ảnh</button>` : ''}
            <button type="button" class="small-btn primary-outline" data-draft-edit="${idx}">${isEditing ? '✖️ Đóng sửa' : '✏️ Sửa'}</button>
            <select data-draft-ch="${idx}" class="compact-select">
              ${bank.CHAPTERS.map(ch => `<option value="${ch.id}" ${Number(q.chapter) === ch.id ? 'selected' : ''}>${escapeHtml(ch.short)}</option>`).join('')}
            </select>
            <button type="button" class="small-btn danger-outline" data-draft-del="${idx}">✕</button>
          </div>
        </div>
        ${isEditing ? `
          <div class="hk1-studio-edit-box">
            <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
              <strong style="font-size:0.86rem;color:#0369a1">✏️ Chỉnh sửa trực tiếp câu hỏi #${idx + 1}</strong>
              <label style="font-size:0.82rem;display:inline-flex;align-items:center;gap:5px">
                <span>Chương:</span>
                <select data-edit-ch="${idx}" class="compact-select">
                  ${bank.CHAPTERS.map(ch => `<option value="${ch.id}" ${Number(q.chapter) === ch.id ? 'selected' : ''}>${escapeHtml(ch.short)}</option>`).join('')}
                </select>
              </label>
              <label style="font-size:0.82rem;display:inline-flex;align-items:center;gap:5px">
                <span>Mức độ:</span>
                <select data-edit-level="${idx}" class="compact-select" style="min-width:120px">
                  <option value="NB" ${cogTier === 'nb' ? 'selected' : ''}>NB (Nhận biết)</option>
                  <option value="TH" ${cogTier === 'th' ? 'selected' : ''}>TH (Thông hiểu)</option>
                  <option value="VD" ${cogTier === 'vd' ? 'selected' : ''}>VD (Vận dụng)</option>
                </select>
              </label>
            </div>
            <label style="display:grid;gap:4px">
              <span style="font-size:0.82rem;font-weight:700">Nội dung câu hỏi:</span>
              <textarea data-edit-q="${idx}" class="hk1-edit-textarea" rows="3">${escapeHtml(q.question || '')}</textarea>
            </label>
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;padding:6px 8px;background:#f8fafc;border:1px dashed #cbd5e1;border-radius:8px">
              <span style="font-size:0.8rem;font-weight:700;color:#475569">🖼️ Ảnh / Bảng minh họa:</span>
              <button type="button" class="small-btn accent-outline" data-draft-paste="${idx}" title="Dán ảnh hoặc bảng Word vừa copy (Ctrl+V)">📋 Dán ảnh/bảng</button>
              <button type="button" class="small-btn primary-outline" data-draft-img="${idx}" title="Chọn file ảnh từ máy">${imgsList.length ? '🖼️ Đổi ảnh' : '🖼️ Chọn ảnh'}</button>
              ${imgsList.length ? `<button type="button" class="small-btn danger-outline" data-draft-del-img="${idx}" title="Xóa hình ảnh đính kèm khỏi câu này">🗑️ Xóa ảnh (${imgsList.length})</button>` : ''}
            </div>
            ${q.type === 'mcq' ? `
              <div style="display:grid;gap:6px">
                <span style="font-size:0.82rem;font-weight:700">Các phương án A, B, C, D (chọn chấm tròn làm đáp án đúng):</span>
                ${[0, 1, 2, 3].map(oi => `
                  <div class="hk1-edit-opt-row">
                    <input type="radio" name="edit-mcq-ans-${idx}" value="${oi}" ${q.answer === oi ? 'checked' : ''} title="Chọn làm đáp án đúng" />
                    <strong style="width:18px">${String.fromCharCode(65 + oi)}.</strong>
                    <input type="text" data-edit-opt="${idx}:${oi}" class="hk1-edit-input" value="${escapeHtml((q.options && q.options[oi]) || '')}" />
                  </div>
                `).join('')}
              </div>
            ` : (q.type === 'tf' ? `
              <div style="display:grid;gap:6px">
                <span style="font-size:0.82rem;font-weight:700">Các nhận định Đúng / Sai (bấm nút để đổi Đúng/Sai):</span>
                ${(q.statements || []).map((s, si) => `
                  <div style="display:grid;gap:4px;padding:6px;background:#fff;border:1px solid #cbd5e1;border-radius:8px">
                    <div class="hk1-edit-opt-row">
                      <input type="text" data-edit-st-text="${idx}:${si}" class="hk1-edit-input" value="${escapeHtml(s.text || '')}" style="flex:1" />
                      <button type="button" class="small-btn" data-edit-st-ans="${idx}:${si}" data-val="${s.answer ? 'true' : 'false'}" style="border-color:${s.answer ? '#16a34a' : '#dc2626'};color:${s.answer ? '#15803d' : '#b91c1c'};background:${s.answer ? '#f0fdf4' : '#fef2f2'}">${s.answer ? '✓ Đúng' : '✕ Sai'}</button>
                    </div>
                    <input type="text" data-edit-st-exp="${idx}:${si}" class="hk1-edit-input" value="${escapeHtml(s.explain || '')}" placeholder="Giải thích ngắn cho ý này (nếu có)..." style="font-size:0.8rem" />
                  </div>
                `).join('')}
              </div>
            ` : (q.type === 'short' ? `
              <label style="display:grid;gap:4px;max-width:220px">
                <span style="font-size:0.82rem;font-weight:700">Đáp án số:</span>
                <input type="text" data-edit-short="${idx}" class="hk1-edit-input" value="${q.answer !== null && q.answer !== undefined ? escapeHtml(q.answer) : ''}" />
              </label>
            ` : ''))}
            ${q.type !== 'tf' ? `
              <label style="display:grid;gap:4px">
                <span style="font-size:0.82rem;font-weight:700">${q.type === 'essay' ? '💡 Hướng dẫn chấm / Đáp án gợi ý:' : '💡 Lời giải thích đáp án:'}</span>
                <textarea data-edit-exp="${idx}" class="hk1-edit-textarea" rows="${q.type === 'essay' ? 3 : 2}" placeholder="${q.type === 'essay' ? 'Nhập gợi ý trả lời / đáp án tự luận...' : 'Nhập lời giải thích ngắn gọn...'}">${escapeHtml(q.explanation || '')}</textarea>
              </label>
            ` : ''}
            <div style="display:flex;gap:8px;justify-content:flex-end">
              <button type="button" class="small-btn" data-draft-edit-cancel="${idx}">Hủy</button>
              ${imgsList.length ? `<button type="button" class="small-btn danger-outline" data-draft-del-img="${idx}">🗑️ Xóa ảnh đang gắn (${imgsList.length})</button>` : ''}
              <button type="button" class="ctrl-btn export-primary" data-draft-edit-save="${idx}">💾 Lưu câu hỏi</button>
            </div>
          </div>
        ` : ''}
        ${isDup ? `<div style="font-size:0.78rem;color:#b91c1c;margin-bottom:4px">⚠️ Khớp với: <strong>${escapeHtml(dup.matchSource || 'Câu hỏi khác')}</strong></div>` : ''}
        ${q.reviewSuggestion ? `
          <div class="feedback-box" style="margin:6px 0 8px;background:#fffbeb;border:1.5px solid #f59e0b;color:#78350f;text-align:left">
            <div style="font-weight:700;font-size:0.84rem;margin-bottom:4px">${isAnsBoxSug ? '💡 Phát hiện khung bảng đáp án ở cuối câu Trả lời ngắn (đang giữ nguyên bản gốc):' : '💡 AI đánh giá &amp; đề xuất chỉnh sửa (đang giữ nguyên đáp án/câu chữ gốc):'}</div>
            <div style="font-size:0.82rem;margin-bottom:6px">${formatBioRichHtml(q.reviewSuggestion.reason)}</div>
            ${q.type === 'tf' && Array.isArray(q.reviewSuggestion.proposedStatements) ? `
              <div style="font-size:0.79rem;background:#ffffff;border:1px solid #fde68a;border-radius:6px;padding:6px 8px;margin-bottom:6px">
                <div style="font-weight:700;margin-bottom:2px">Bản AI đề xuất:</div>
                ${q.reviewSuggestion.proposedStatements.map(ps => `<div>${formatBioRichHtml(ps.text)} → <strong>${ps.answer ? 'Đúng' : 'Sai'}</strong></div>`).join('')}
              </div>
            ` : ''}
            ${q.type === 'mcq' && typeof q.reviewSuggestion.proposedAnswer === 'number' ? `<div style="font-size:0.8rem;margin-bottom:6px">Đáp án AI đề xuất: <strong>${String.fromCharCode(65 + q.reviewSuggestion.proposedAnswer)}</strong></div>` : ''}
            ${q.type === 'short' && q.reviewSuggestion.proposedAnswer !== null && q.reviewSuggestion.proposedAnswer !== undefined ? `<div style="font-size:0.8rem;margin-bottom:6px">Đáp án số AI đề xuất: <strong>${escapeHtml(q.reviewSuggestion.proposedAnswer)}</strong></div>` : ''}
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" class="small-btn primary-outline" data-draft-approve-sug="${idx}">${isAnsBoxSug ? '🧹 Xóa khung bảng thừa (Khuyên dùng)' : '✅ Duyệt áp dụng đề xuất'}</button>
              <button type="button" class="small-btn" data-draft-dismiss-sug="${idx}">${isAnsBoxSug ? '✖️ Giữ nguyên khung bảng' : '✖️ Giữ bản gốc (Bỏ qua)'}</button>
            </div>
          </div>
        ` : ''}
        <div style="font-size:0.9rem;font-weight:600;margin-bottom:6px">${renderQuestionVisualBody(q)}</div>
        ${q.type === 'mcq' ? `
          <div style="font-size:0.84rem;display:grid;gap:2px;margin-bottom:6px">
            ${(q.options || []).map((o, oi) => `<div style="${q.answer === oi ? 'color:#15803d;font-weight:700' : ''}">${q.answer === oi ? '✅ ' : ''}${String.fromCharCode(65 + oi)}. ${formatBioRichHtml(o)}</div>`).join('')}
          </div>
          <label style="font-size:0.82rem;display:inline-flex;align-items:center;gap:6px">
            <span>Đáp án đúng:</span>
            <select data-draft-ans="${idx}" class="compact-select">
              ${['A', 'B', 'C', 'D'].map((l, oi) => `<option value="${oi}" ${q.answer === oi ? 'selected' : ''}>${l}</option>`).join('')}
            </select>
          </label>
        ` : (q.type === 'tf' ? `
          <div style="font-size:0.84rem;display:grid;gap:4px">
            ${(q.statements || []).map((s, si) => `
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
                <span style="flex:1;min-width:220px">${formatBioRichHtml(s.text)}</span>
                <button type="button" class="small-btn" style="padding:2px 10px;font-size:0.78rem;border-color:${s.answer === true ? '#16a34a' : (s.answer === false ? '#dc2626' : '#d97706')};color:${s.answer === true ? '#15803d' : (s.answer === false ? '#b91c1c' : '#b45309')};background:${s.answer === true ? '#f0fdf4' : (s.answer === false ? '#fef2f2' : '#fffbeb')}" data-draft-tf-toggle="${idx}" data-draft-tf-si="${si}" title="Bấm để đổi Đúng / Sai">${s.answer === true ? '✓ Đúng' : (s.answer === false ? '✕ Sai' : '❓ Chưa rõ')}</button>
              </div>
            `).join('')}
          </div>
        ` : (q.type === 'essay' ? `
          <div style="font-size:0.82rem;color:#0369a1;font-weight:600">📝 Câu hỏi Tự luận (HS tự tóm tắt và đối chiếu hướng dẫn chấm)</div>
        ` : `
          <div style="font-size:0.84rem;display:flex;align-items:center;gap:8px">
            <span>Đáp án số:</span>
            <input type="text" data-draft-short-ans="${idx}" value="${q.answer !== null && q.answer !== undefined ? escapeHtml(q.answer) : ''}" class="practice-input" style="max-width:140px" placeholder="Nhập số..." />
          </div>
        `))}
        ${q.explanation ? `<div style="font-size:0.8rem;color:#475569;margin-top:6px">💡 ${q.type === 'essay' ? '<strong>Hướng dẫn chấm / Gợi ý:</strong> ' : ''}${formatBioRichHtml(q.explanation)}</div>` : ''}
      </div>
    `;
  }

  function saveDraftAsSet(isCuratedPool) {
    const rawClean = state.studio.draftQuestions.map(q => {
      const item = { ...q };
      delete item.dupInfo;
      delete item.reviewSuggestion;
      delete item._docPart;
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
    const cleanQuestions = window.APP_TEACHER_BANK
      ? window.APP_TEACHER_BANK.stripTransientFields(rawClean)
      : rawClean;
    const setObj = {
      id: `set_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
      title: (state.studio.draftTitle || `Bộ đề Ôn tập HK1 — Sinh học ${state.activeGrade}`).trim(),
      grade: state.activeGrade,
      examConfig: { ...(state.exam.config || getDefaultConfigForGrade(state.activeGrade)) },
      questions: cleanQuestions,
      isCuratedPool: Boolean(isCuratedPool),
      updatedMs: Date.now()
    };
    state.library.localSets.unshift(setObj);
    saveLocalSets();
    return setObj;
  }

  function openShareForSet(setObj) {
    if (!shellCtx || !shellCtx.openShareCustom) return;
    const base = shellCtx.getShareBaseUrl ? shellCtx.getShareBaseUrl() : window.location.href.split('?')[0];
    const g = Number(setObj.grade) || state.activeGrade || 12;
    const atype = (setObj.assignType === 'practice' || setObj.assignType === 'exam') ? setObj.assignType : 'both';
    const modePart = atype !== 'both' ? `&mode=${encodeURIComponent(atype)}` : '';
    const mxPart = setObj.matrixParam ? `&matrix=${encodeURIComponent(setObj.matrixParam)}` : '';
    const rawUrl = `${base}?tpc=review-hk1&grade=${g}&set=${encodeURIComponent(setObj.id)}${mxPart}${modePart}`;
    const url = (CLOUD && CLOUD.appendTeacherParam) ? CLOUD.appendTeacherParam(rawUrl) : rawUrl;
    shellCtx.openShareCustom({
      customUrl: url,
      customTitle: `📲 Chia sẻ Bộ đề Khối ${g}: ${setObj.title}`,
      customInviteText: `📝 Thầy/cô gửi các em bộ đề ôn tập Sinh học ${g} (${setObj.title} • ${(setObj.questions || []).length} câu). Mở link hoặc quét mã QR để làm bài ngay: ${url}`
    });
  }

  /* ================= SUBTAB 4: LIBRARY, CLOUD SHARE & SUPER-ADMIN CURATION ================= */
  async function refreshCloudSets() {
    if (!CLOUD || !CLOUD.isReady()) return;
    const [poolRes, myRes] = await Promise.all([
      CLOUD.fetchSharedPoolSets(),
      CLOUD.fetchMyReviewSets()
    ]);
    if (poolRes.ok) {
      state.library.cloudPoolSets = poolRes.items || [];
      state.library.vipCatalog = poolRes.vipCatalog || [];
    }
    if (Array.isArray(poolRes.vipCatalog) && !state.library.vipCatalog.length) {
      state.library.vipCatalog = poolRes.vipCatalog;
    }
    if (myRes.ok) state.library.cloudMySets = myRes.items || [];
    if (CLOUD.isSuperAdmin() && window.APP_ANALYTICS && window.APP_ANALYTICS.isAdminAuthorized()) {
      const adminRes = await CLOUD.fetchAllTeacherReviewSets();
      if (adminRes.ok) state.library.adminAllSets = adminRes.items || [];
    }
    const curUser = CLOUD.getCurrentUser ? CLOUD.getCurrentUser() : null;
    state.library.cloudLoaded = true;
    state.library.cloudLoadedUid = (curUser && curUser.uid) ? curUser.uid : '';
  }

  function renderLibraryTab() {
    const box = $('hk1-library-panel');
    if (!box) return;

    const isSuperAdmin = CLOUD && CLOUD.isSuperAdmin();
    const isTeacher = shellCtx && shellCtx.getRole() === 'teacher';
    const curUser = CLOUD ? CLOUD.getCurrentUser() : null;
    const tState = (CLOUD && CLOUD.getCachedTeacherState) ? CLOUD.getCachedTeacherState() : {};
    const canVip = Boolean(isSuperAdmin || tState.isVipActive);
    const basicPools = state.library.cloudPoolSets.filter(s => s.poolTier !== 'vip');
    const vipPools = state.library.cloudPoolSets.filter(s => s.poolTier === 'vip');
    const unlockedIds = new Set(vipPools.map(s => s.id));
    const lockedVipCatalog = (state.library.vipCatalog || []).filter(c => !unlockedIds.has(c.id));

    const uiLbl = (k, fb) => (shellCtx && typeof shellCtx.getUiLabel === 'function') ? shellCtx.getUiLabel(k, fb) : fb;
    box.innerHTML = `
      <div class="section-box">
        <div class="section-title-row">
          <div>
            <h3 data-ui-label-key="hk1_pool_basic_title">${escapeHtml(uiLbl('hk1_pool_basic_title', '🌐 Kho Dùng Chung Cơ Bản (Miễn phí • Biết, Hiểu & ~40% Vận dụng)'))}</h3>
            <div class="helper-text" style="margin:2px 0 0" data-ui-label-key="hk1_pool_basic_desc">${escapeHtml(uiLbl('hk1_pool_basic_desc', 'Phù hợp cho mọi Giáo viên, Học sinh & Khách tự do trên toàn hệ thống.'))}</div>
          </div>
          <button type="button" id="btn-hk1-lib-refresh" class="small-btn">🔄 Đồng bộ Cloud</button>
        </div>
        ${basicPools.length ? `
          <div class="hk1-set-grid">
            ${basicPools.map(s => renderSetCardHtml(s, 'pool')).join('')}
          </div>
        ` : '<p class="helper-text">Chưa có bộ đề Kho Cơ bản được xuất bản trên Cloud (vẫn luôn sẵn có ngân hàng chuẩn <strong>Khối 10, 11 và 12</strong> ở Tab 1 &amp; 2).</p>'}
      </div>

      <div class="section-box" style="border:2px solid #c084fc;background:#faf5ff">
        <div class="section-title-row">
          <div>
            <h3 data-ui-label-key="hk1_pool_vip_title">${escapeHtml(uiLbl('hk1_pool_vip_title', '👑 Kho Tài Nguyên Cấp Cao (Chuyên sâu VD/VDC)'))}</h3>
            <div class="helper-text" style="margin:2px 0 0" ${!canVip ? 'data-ui-label-key="hk1_pool_vip_desc"' : ''}>
              ${canVip ? escapeHtml(tState.vipStatusLabel || 'Đã mở khóa toàn bộ Kho tài nguyên cấp cao') : escapeHtml(uiLbl('hk1_pool_vip_desc', 'Gồm các câu hỏi Vận dụng cao & bộ đề tuyển chọn tinh túy nhất (cần Admin duyệt theo năm hoặc đổi 1:1 từ kho riêng).'))}
            </div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            ${isTeacher ? `<button type="button" id="btn-hk1-exchange-11" class="small-btn accent-outline" data-ui-label-key="hk1_pool_exchange_btn">${escapeHtml(uiLbl('hk1_pool_exchange_btn', '🔄 Đổi câu 1:1 (Tài nguyên cấp cao)'))}</button>` : ''}
            ${isTeacher && !canVip ? `
              <button type="button" id="btn-hk1-req-vip" class="ctrl-btn" style="background:linear-gradient(135deg,#9333ea,#db2777)" ${tState.vipRequested ? 'disabled' : ''}>
                ${tState.vipRequested ? '⏳ Đã gửi yêu cầu mở Kho' : '👑 Xin mở Kho tài nguyên cấp cao'}
              </button>
            ` : ''}
          </div>
        </div>
        ${canVip ? (vipPools.length ? `
          <div class="hk1-set-grid">
            ${vipPools.map(s => renderSetCardHtml(s, 'vip_pool')).join('')}
          </div>
        ` : '<p class="helper-text">Thầy/cô đã mở quyền truy cập! Hiện chưa có bộ đề nào được Admin xuất bản thêm trong mục này.</p>') : (lockedVipCatalog.length ? `
          <div class="hk1-set-grid">
            ${lockedVipCatalog.map(c => `
              <div class="hk1-set-card" style="background:#ffffff;opacity:0.94">
                <div class="section-title-row">
                  <strong style="font-size:0.95rem">🔒 ${escapeHtml(c.title)}</strong>
                  <div style="display:flex;gap:4px">
                    <span class="badge purple">Khối ${Number(c.grade) || 12}</span>
                    <span class="badge purple">👑 Cấp cao</span>
                  </div>
                </div>
                <div style="font-size:0.8rem;color:#475569">${Number(c.questionCount) || 0} câu hỏi chuyên sâu • ${escapeHtml(c.description || 'Cần mở quyền Kho tài nguyên cấp cao hoặc Đổi 1:1')}</div>
              </div>
            `).join('')}
          </div>
        ` : '<p class="helper-text">Kho tài nguyên cấp cao đang được Admin thẩm định và bổ sung. Giáo viên có thể bấm <strong>🔄 Đổi câu 1:1</strong> hoặc xin mở toàn bộ trong <strong>📊 Lớp &amp; Link GV</strong>.</p>')}
      </div>

      <div class="section-box">
        ${(() => {
          const cloudSets = state.library.cloudMySets || [];
          const localSets = state.library.localSets || [];
          const cloudKeys = new Set(cloudSets.map(c => `${String(c.title || '').trim().toLowerCase()}__${c.grade || ''}`));
          const uniqueLocal = localSets.filter(l => !cloudKeys.has(`${String(l.title || '').trim().toLowerCase()}__${l.grade || ''}`));
          const ownCombined = [
            ...cloudSets.map(s => ({ s, ownKind: 'cloud_mine' })),
            ...uniqueLocal.map(s => ({ s, ownKind: 'local' }))
          ];
          const cloudQ = cloudSets.reduce((acc, s) => acc + ((s.questions && s.questions.length) || 0), 0);
          const localQ = localSets.reduce((acc, s) => acc + ((s.questions && s.questions.length) || 0), 0);
          const libSt = state.library;

          const countByGrade = g => ownCombined.filter(x => (Number(x.s.grade) || 12) === g).length;
          const mergeableGrades = [10, 11, 12].filter(g => countByGrade(g) >= 2);
          const canTeacherMerge = isTeacher && ownCombined.length >= 2;
          const curMergeG = mergeableGrades.includes(Number(libSt.teacherMergeGrade))
            ? Number(libSt.teacherMergeGrade)
            : (mergeableGrades[0] || state.activeGrade || 12);
          libSt.teacherMergeGrade = curMergeG;
          const setsInGrade = ownCombined.filter(x => (Number(x.s.grade) || 12) === curMergeG);
          const validIds = new Set(setsInGrade.map(x => x.s.id));
          let pickedIds = Array.isArray(libSt.teacherMergeIds) ? libSt.teacherMergeIds.filter(id => validIds.has(id)) : [];
          if (!pickedIds.length && setsInGrade.length >= 2) {
            pickedIds = setsInGrade.map(x => x.s.id);
            libSt.teacherMergeIds = pickedIds;
          }
          const pickedEntries = setsInGrade.filter(x => pickedIds.includes(x.s.id));
          const previewMerged = pickedEntries.length >= 2 ? mergeOwnQuestionSets(pickedEntries.map(x => x.s)) : null;
          if (!libSt.teacherMergeTitle && pickedEntries.length) {
            const largest = [...pickedEntries].sort((a, b) => ((b.s.questions || []).length) - ((a.s.questions || []).length))[0];
            const baseName = String((largest && largest.s.title) || `Bộ đề cương Ôn tập HK1 — Sinh học ${curMergeG}`)
              .replace(/\s*\(\d+\s*câu\)\s*$/i, '')
              .replace(/(?:\s*\(Bộ thống nhất\))+\s*$/i, '')
              .trim();
            libSt.teacherMergeTitle = `${baseName} (Bộ thống nhất)`;
          }

          return `
            <div class="section-title-row">
              <h3>📂 Bộ đề riêng của bạn (${cloudQ} câu Cloud • ${localQ} câu trên máy)</h3>
              <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
                ${canTeacherMerge ? `<button type="button" id="btn-hk1-open-teacher-merge" class="small-btn ${libSt.teacherMergeOpen ? 'primary-outline' : 'accent-outline'}">${libSt.teacherMergeOpen ? '✖️ Đóng bảng gộp' : '🧩 Gộp bộ đề'}</button>` : ''}
                ${!isTeacher ? '<span class="pill">Chuyển chế độ Giáo viên để tạo/tải đề mới</span>' : ''}
              </div>
            </div>
            ${libSt.teacherMergeStatus ? `<div class="feedback-box ${libSt.teacherMergeStatusKind || 'info'}" style="margin:6px 0 8px;text-align:left">${escapeHtml(libSt.teacherMergeStatus)}</div>` : ''}
            ${(isTeacher && libSt.teacherMergeOpen) ? `
              <div class="section-box" style="margin:8px 0 12px;border:1.5px solid #0284c7;background:#f0f9ff">
                <div class="section-title-row" style="margin-bottom:8px">
                  <strong style="color:#0369a1;font-size:0.95rem">🧩 Gộp nhiều bộ đề thành 1 bộ thống nhất (tự lọc trùng lặp)</strong>
                  <div style="display:flex;gap:6px;flex-wrap:wrap">
                    ${[10, 11, 12].map(g => {
                      const cnt = countByGrade(g);
                      return `<button type="button" class="small-btn ${curMergeG === g ? 'primary-outline' : ''}" data-tmerge-grade="${g}" ${cnt === 0 ? 'disabled' : ''}>Khối ${g} (${cnt})</button>`;
                    }).join('')}
                  </div>
                </div>
                ${setsInGrade.length < 2 ? `
                  <div class="helper-text" style="margin:0">Khối ${curMergeG} hiện chỉ có ${setsInGrade.length} bộ. Hãy chọn Khối có từ 2 bộ trở lên để gộp.</div>
                ` : `
                  <div style="display:grid;gap:6px;margin-bottom:8px">
                    <span style="font-size:0.83rem;font-weight:700">1. Chọn các bộ đề Khối ${curMergeG} cần gộp:</span>
                    ${setsInGrade.map(({ s, ownKind }) => {
                      const checked = pickedIds.includes(s.id);
                      const qLen = (s.questions || []).length;
                      return `
                        <label style="display:flex;align-items:center;gap:8px;padding:6px 10px;background:#fff;border:1px solid ${checked ? '#0284c7' : '#cbd5e1'};border-radius:8px;cursor:pointer;font-size:0.85rem">
                          <input type="checkbox" data-tmerge-chk="${escapeHtml(s.id)}" ${checked ? 'checked' : ''} />
                          <span style="flex:1;font-weight:600">${escapeHtml(s.title)}</span>
                          <span class="badge ${ownKind === 'cloud_mine' ? 'blue' : 'amber'}">${ownKind === 'cloud_mine' ? '☁️ Cloud' : '💻 Máy'}</span>
                          <span class="badge green">${qLen} câu</span>
                        </label>
                      `;
                    }).join('')}
                  </div>
                  <div style="display:grid;gap:8px;margin-bottom:8px">
                    <label class="export-field" style="margin:0">
                      <span style="font-size:0.83rem;font-weight:700">2. Tên bộ đề thống nhất sau khi gộp:</span>
                      <input type="text" id="hk1-tmerge-title" class="practice-input" value="${escapeHtml(libSt.teacherMergeTitle || '')}" placeholder="Nhập tên bộ đề thống nhất..." />
                    </label>
                    <label style="display:inline-flex;align-items:center;gap:6px;font-size:0.84rem;cursor:pointer">
                      <input type="checkbox" id="hk1-tmerge-del-old" ${libSt.teacherMergeDeleteOld !== false ? 'checked' : ''} />
                      <span>🗑️ Tự động xóa <strong>${pickedEntries.length} bộ lẻ cũ</strong> sau khi lưu bộ thống nhất thành công</span>
                    </label>
                  </div>
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
                    <div style="font-size:0.83rem;color:#0f172a">
                      ${previewMerged
                        ? `📊 Kết quả dự kiến: <strong>${previewMerged.questions.length} câu</strong> duy nhất (đã gộp từ ${previewMerged.rawTotal} câu${previewMerged.dupRemoved ? `, loại ${previewMerged.dupRemoved} câu trùng` : ''}).`
                        : '⚠️ Chọn ít nhất 2 bộ để gộp.'}
                    </div>
                    <button type="button" id="btn-hk1-tmerge-run" class="ctrl-btn export-primary" ${(!previewMerged || libSt.teacherMergeBusy) ? 'disabled' : ''}>
                      ${libSt.teacherMergeBusy ? '⏳ Đang gộp & lưu...' : '✨ Gộp ngay thành 1 bộ thống nhất'}
                    </button>
                  </div>
                `}
              </div>
            ` : ''}
            ${(cloudSets.length || uniqueLocal.length) ? `
              <div class="hk1-set-grid">
                ${cloudSets.map(s => renderSetCardHtml(s, 'cloud_mine')).join('')}
                ${uniqueLocal.map(s => renderSetCardHtml(s, 'local')).join('')}
              </div>
            ` : '<p class="helper-text">Chưa có bộ đề tự tạo nào. Hãy sang Tab <strong>3. Tạo đề AI (Word/PDF)</strong> để tải đề cương lên!</p>'}
          `;
        })()}
      </div>

      ${isTeacher && isSuperAdmin ? `
        <div class="section-box" style="border:2px solid #f59e0b;background:#fffbeb">
          <div class="section-title-row">
            <h3>👑 Quản trị &amp; Phân bổ Nguồn Chung 2 Cấp (${escapeHtml(curUser.email)})</h3>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" id="btn-hk1-open-curator" class="ctrl-btn export-primary">🤖 Duyệt từng câu &amp; Phân bổ Cơ bản / Tài nguyên cấp cao</button>
              <button type="button" id="btn-hk1-consolidate-pools" class="small-btn primary-outline">🧹 Gộp các kho trùng thành 1 kho chuẩn</button>
              <button type="button" id="btn-hk1-admin-load-all" class="small-btn accent-outline">🔐 Quản lý bài nộp GV (${state.library.adminAllSets.length})</button>
            </div>
          </div>
          <p class="helper-text" style="margin-top:0">
            Hệ thống Hybrid tự động lọc trùng lặp, phân loại mức độ (Biết / Hiểu / VD / VDC) và đề xuất chia <strong>Kho Cơ bản (60% Biết-Hiểu + 40% VD)</strong> và <strong>Kho tài nguyên cấp cao</strong> để Admin xem nội dung từng câu và duyệt trước khi xuất bản.
          </p>
          ${state.library.adminAllSets.filter(s => !s.isCuratedPool).length ? `
            <div class="hk1-set-grid" style="margin-bottom:12px">
              ${state.library.adminAllSets.filter(s => !s.isCuratedPool).map(s => renderSetCardHtml(s, 'admin_all')).join('')}
            </div>
          ` : ''}

          <div class="section-box" style="background:#ffffff">
            <div class="section-title-row">
              <strong>🧩 Giỏ ghép thủ công (${state.library.curatedDraftQuestions.length} câu đã chọn)</strong>
              ${state.library.curatedDraftQuestions.length ? '<button type="button" id="btn-hk1-clear-curated" class="small-btn danger-outline">Xóa giỏ</button>' : ''}
            </div>
            <div class="practice-input-row" style="margin-top:8px">
              <input type="text" id="hk1-curated-title" class="practice-input" value="${escapeHtml(state.library.curatedTitle)}" placeholder="Tên bộ nguồn chung..." />
              <select id="hk1-curated-tier" class="compact-select">
                <option value="basic" ${state.library.curatedTier === 'basic' ? 'selected' : ''}>🌐 Xuất bản vào Kho Cơ bản</option>
                <option value="vip" ${state.library.curatedTier === 'vip' ? 'selected' : ''}>👑 Xuất bản vào Kho tài nguyên cấp cao</option>
              </select>
              <button type="button" id="btn-hk1-publish-curated" class="ctrl-btn export-primary" ${!state.library.curatedDraftQuestions.length ? 'disabled' : ''}>☁️ Xuất bản</button>
            </div>
          </div>
        </div>
      ` : ''}
    `;

    $('btn-hk1-lib-refresh').onclick = async () => {
      await refreshCloudSets();
      renderLibraryTab();
    };

    if ($('btn-hk1-exchange-11') && window.APP_TEACHER_BANK && window.APP_TEACHER_BANK.openQuestionExchangeModal) {
      $('btn-hk1-exchange-11').onclick = () => {
        window.APP_TEACHER_BANK.openQuestionExchangeModal({
          defaultTopicId: 'review-hk1',
          defaultGrade: state.activeGrade,
          onExchanged: () => refreshCloudSets().then(renderLibraryTab)
        });
      };
    }

    if ($('btn-hk1-req-vip') && CLOUD && CLOUD.requestVipAccess) {
      $('btn-hk1-req-vip').onclick = async () => {
        const note = window.prompt('Lời nhắn gửi Admin xin kích hoạt Kho tài nguyên cấp cao (mặc định 1 năm):', 'Xin kích hoạt quyền truy cập Kho tài nguyên cấp cao Sinh học');
        if (note === null) return;
        const res = await CLOUD.requestVipAccess(note);
        if (res.ok) renderLibraryTab();
        else alert(`❌ ${res.error}`);
      };
    }

    if ($('btn-hk1-open-curator') && window.APP_TEACHER_BANK && window.APP_TEACHER_BANK.openCuratorWorkbenchModal) {
      $('btn-hk1-open-curator').onclick = () => {
        const openIt = () => window.APP_TEACHER_BANK.openCuratorWorkbenchModal({
          defaultTopicId: 'all',
          defaultGrade: state.activeGrade,
          onPublished: () => refreshCloudSets().then(renderLibraryTab)
        });
        if (shellCtx && shellCtx.ensureAdminGate) shellCtx.ensureAdminGate(openIt);
        else openIt();
      };
    }

    if ($('btn-hk1-consolidate-pools')) {
      $('btn-hk1-consolidate-pools').onclick = () => {
        const runConsolidate = async () => {
          if (!CLOUD || !CLOUD.isReady() || !CLOUD.publishToCanonicalPool) return;
          const btn = $('btn-hk1-consolidate-pools');
          btn.disabled = true;
          btn.textContent = '⏳ Đang gộp kho...';
          try {
            const allPools = [...(state.library.cloudPoolSets || []), ...(state.library.cloudVipSets || [])];
            const groups = new Map();
            allPools.forEach(s => {
              const tier = s.poolTier === 'vip' ? 'vip' : 'basic';
              const t = s.topicId || 'review-hk1';
              const g = Number(s.grade) || 12;
              const k = `${tier}__${t}__${g}`;
              if (!groups.has(k)) groups.set(k, { tier, topicId: t, grade: g, sets: [] });
              groups.get(k).sets.push(s);
            });
            let mergedSetsCount = 0;
            for (const grp of groups.values()) {
              if (grp.sets.length <= 1) continue;
              const allQs = grp.sets.flatMap(x => x.questions || []);
              const canonicalId = `curated_${grp.tier}_${grp.topicId.replace(/[^a-zA-Z0-9_-]/g, '_')}_g${grp.grade}`;
              const r = await CLOUD.publishToCanonicalPool({
                poolTier: grp.tier,
                topicId: grp.topicId,
                grade: grp.grade,
                newQuestions: allQs
              });
              if (r.ok) {
                for (const oldSet of grp.sets) {
                  if (oldSet.id !== canonicalId && oldSet.id !== (r.id || canonicalId)) {
                    await CLOUD.deleteReviewSet(oldSet.id);
                    mergedSetsCount += 1;
                  }
                }
              }
            }
            await refreshCloudSets();
            renderLibraryTab();
            alert(mergedSetsCount ? `✅ Đã gộp xong ${mergedSetsCount} kho trùng lặp thành 1 kho chuẩn duy nhất cho mỗi nhóm!` : '✅ Các kho hiện tại đã gọn, không có kho trùng lặp.');
          } finally {
            if ($('btn-hk1-consolidate-pools')) {
              $('btn-hk1-consolidate-pools').disabled = false;
              $('btn-hk1-consolidate-pools').textContent = '🧹 Gộp các kho trùng thành 1 kho chuẩn';
            }
          }
        };
        if (shellCtx && shellCtx.ensureAdminGate) shellCtx.ensureAdminGate(runConsolidate);
        else runConsolidate();
      };
    }

    if ($('hk1-curated-tier')) {
      $('hk1-curated-tier').onchange = e => { state.library.curatedTier = e.target.value; };
    }

    if ($('btn-hk1-admin-load-all')) {
      $('btn-hk1-admin-load-all').onclick = () => {
        const runLoad = async () => {
          const adminRes = await CLOUD.fetchAllTeacherReviewSets();
          if (adminRes.ok) state.library.adminAllSets = adminRes.items || [];
          renderLibraryTab();
        };
        if (shellCtx && shellCtx.ensureAdminGate) shellCtx.ensureAdminGate(runLoad);
        else runLoad();
      };
    }

    if ($('btn-hk1-clear-curated')) {
      $('btn-hk1-clear-curated').onclick = () => {
        state.library.curatedDraftQuestions = [];
        renderLibraryTab();
      };
    }

    if ($('hk1-curated-title')) {
      $('hk1-curated-title').oninput = e => { state.library.curatedTitle = e.target.value; };
    }

    if ($('btn-hk1-publish-curated')) {
      $('btn-hk1-publish-curated').onclick = () => {
        const runPublish = async () => {
          if (!CLOUD || !CLOUD.isReady()) return;
          const tier = state.library.curatedTier === 'vip' ? 'vip' : 'basic';
          const res = CLOUD.publishToCanonicalPool
            ? await CLOUD.publishToCanonicalPool({
              poolTier: tier,
              topicId: 'review-hk1',
              grade: state.activeGrade,
              title: state.library.curatedTitle || '',
              newQuestions: state.library.curatedDraftQuestions
            })
            : await CLOUD.saveReviewSet({
              title: state.library.curatedTitle || `Bộ Nguồn Chung Cuối Kỳ I (Khối ${state.activeGrade})`,
              grade: state.activeGrade,
              questions: state.library.curatedDraftQuestions,
              isPublicShare: tier !== 'vip',
              isCuratedPool: true,
              poolTier: tier
            });
          if (res.ok) {
            state.library.curatedDraftQuestions = [];
            await refreshCloudSets();
            renderLibraryTab();
          }
        };
        if (shellCtx && shellCtx.ensureAdminGate) shellCtx.ensureAdminGate(runPublish);
        else runPublish();
      };
    }

    box.querySelectorAll('[data-set-use]').forEach(btn => {
      btn.onclick = () => {
        const setObj = findSetById(btn.dataset.setUse);
        if (setObj) switchGrade(Number(setObj.grade) || 12, { keepExamState: true });
        state.activeSetId = btn.dataset.setUse;
        state.exam.sourceSetId = btn.dataset.setUse;
        state.exam.pendingMatrixSpec = null;
        state.matrixPracticePool = null;
        state.matrixPracticeKey = '';
        state.sharedSetLoadError = null;
        state.lockedAssignMode = 'both';
        // Khi bấm "Luyện tập" trên bộ tài liệu, mặc định ẩn đáp án để tự làm trước
        // (GV vẫn có thể bấm nút "👁️ Hiện/Ẩn đáp án" trên thanh công cụ nếu muốn xem nhanh).
        if (shellCtx && typeof shellCtx.setTeacherMode === 'function') {
          shellCtx.setTeacherMode(false);
        }
        if (shellCtx && typeof shellCtx.enterFullscreen === 'function') {
          shellCtx.enterFullscreen();
        }
        switchSubtab('practice');
      };
    });

    box.querySelectorAll('[data-set-slide]').forEach(btn => {
      btn.onclick = () => {
        const sid = btn.dataset.setSlide;
        const setObj = findSetById(sid);
        if (!setObj || !window.APP_CLASSROOM_TOOLS) return;
        const shareBtn = box.querySelector(`[data-set-share="${sid}"]`);
        window.APP_CLASSROOM_TOOLS.openSlidePresenter({
          title: setObj.title || 'Trình chiếu câu hỏi',
          questions: Array.isArray(setObj.questions) ? setObj.questions : [],
          onShareQr: shareBtn ? () => shareBtn.click() : null
        });
      };
    });

    if (window.APP_CLASSROOM_GAMES && window.APP_CLASSROOM_GAMES.setSetsProvider) {
      window.APP_CLASSROOM_GAMES.setSetsProvider(() => {
        const all = [
          ...(state.library.localSets || []),
          ...(state.library.cloudMine || []),
          ...(state.library.poolSets || [])
        ];
        const seen = new Set();
        return all.filter(s => s && s.id && !seen.has(s.id) && (seen.add(s.id), true));
      });
    }

    box.querySelectorAll('[data-set-game]').forEach(btn => {
      btn.onclick = () => {
        const setObj = findSetById(btn.dataset.setGame);
        if (!setObj || !window.APP_CLASSROOM_GAMES) return;
        window.APP_CLASSROOM_GAMES.openGamePickerModal({
          title: setObj.title || 'Trò chơi lớp học',
          questions: Array.isArray(setObj.questions) ? setObj.questions : []
        });
      };
    });

    box.querySelectorAll('[data-set-exam]').forEach(btn => {
      btn.onclick = () => {
        const setObj = findSetById(btn.dataset.setExam);
        if (setObj) switchGrade(Number(setObj.grade) || 12);
        const sid = btn.dataset.setExam;
        state.exam.sourceSetId = sid;
        state.activeSetId = sid;
        state.exam.pendingMatrixSpec = null;
        state.matrixPracticePool = null;
        state.matrixPracticeKey = '';
        state.sharedSetLoadError = null;
        state.lockedAssignMode = 'both';
        if (setObj && setObj.examConfig) {
          state.exam.config = { ...setObj.examConfig };
          state.exam.preset = setObj.examConfig.preset || 'custom';
        } else {
          state.exam.preset = 'custom_set';
        }
        // Khi GV mở bộ tài liệu riêng sang Tab 1 (Xưởng biên soạn), gắn đúng outlineSetId & 100% Đề cương
        // để hệ thống không gắn nhãn nhầm toàn bộ câu thành "Ngoài Đề cương".
        if (setObj && !setObj.isCuratedPool && Array.isArray(setObj.questions) && setObj.questions.length) {
          state.exam.outlineSetId = sid;
          state.exam.outlinePct = 100;
          state.exam.draftFilter = 'all';
          if (setObj.questions.length <= 50) {
            state.exam.draftExamQuestions = setObj.questions.map(q => ({ ...q, sourceTag: 'outline', isOutline: true }));
          } else {
            state.exam.draftExamQuestions = [];
          }
        } else {
          state.exam.draftExamQuestions = [];
        }
        state.exam.phase = 'setup';
        switchSubtab('exam');
      };
    });

    box.querySelectorAll('[data-set-publish]').forEach(btn => {
      btn.onclick = () => {
        const sid = btn.dataset.setPublish;
        const setObj = findSetById(sid);
        if (!setObj) return;
        let modal = document.getElementById('hk1-set-pub-modal');
        if (!modal) {
          modal = document.createElement('div');
          modal.id = 'hk1-set-pub-modal';
          modal.className = 'modal hidden';
          modal.innerHTML = '<div class="modal-card" style="max-width:480px"><div class="modal-header"><h3 style="margin:0">📢 Phát hành / Gia hạn trên giao diện Học sinh</h3><button type="button" id="btn-close-set-pub" class="small-btn">✕ Đóng</button></div><div class="modal-body" id="hk1-set-pub-body"></div></div>';
          document.body.appendChild(modal);
          modal.addEventListener('click', e => { if (e.target === modal) modal.classList.add('hidden'); });
        }
        const curDue = Number(setObj.dueAtMs) || 0;
        const defDate = curDue > Date.now()
          ? new Date(curDue).toISOString().slice(0, 10)
          : new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
        const mBody = document.getElementById('hk1-set-pub-body');
        mBody.innerHTML = `
          <div style="display:grid;gap:10px">
            <div style="font-size:0.9rem"><strong>${escapeHtml(setObj.title)}</strong></div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:8px">
              <label class="export-field">
                <span>Khối nhận đề:</span>
                <select id="inp-pub-grade" class="compact-select" style="width:100%">
                  ${[10, 11, 12].map(gv => `<option value="${gv}" ${(Number(setObj.grade) || state.activeGrade || 12) === gv ? 'selected' : ''}>Khối ${gv}</option>`).join('')}
                </select>
              </label>
              <label class="export-field">
                <span>Loại bài giao:</span>
                <select id="inp-pub-type" class="compact-select" style="width:100%">
                  <option value="both" ${(!setObj.assignType || setObj.assignType === 'both') ? 'selected' : ''}>⚡ Thi thử &amp; Luyện tập</option>
                  <option value="exam" ${setObj.assignType === 'exam' ? 'selected' : ''}>⏱️ Chỉ Thi thử</option>
                  <option value="practice" ${setObj.assignType === 'practice' ? 'selected' : ''}>📘 Chỉ Luyện tập</option>
                </select>
              </label>
              <label class="export-field">
                <span>Phạm vi hiển thị:</span>
                <select id="inp-pub-scope" class="compact-select" style="width:100%">
                  <option value="public" ${setObj.publishScope !== 'class' ? 'selected' : ''}>🌐 Công khai cùng khối</option>
                  <option value="class" ${setObj.publishScope === 'class' ? 'selected' : ''}>🏫 Chỉ lớp mình (?gv=)</option>
                </select>
              </label>
            </div>
            <label class="export-field">
              <span>Thời hạn kết thúc (tự ẩn khỏi HS sau ngày này):</span>
              <input type="date" id="inp-pub-due" class="practice-input" value="${defDate}" />
            </label>
            <div id="hk1-set-pub-fb" class="feedback-box hidden"></div>
            <div style="display:flex;gap:8px;justify-content:space-between;flex-wrap:wrap">
              ${setObj.publishToStudents ? '<button type="button" id="btn-pub-unpublish" class="small-btn danger-outline">🙈 Ẩn khỏi HS</button>' : '<span></span>'}
              <div style="display:flex;gap:8px">
                <button type="button" id="btn-cancel-set-pub" class="small-btn">Hủy</button>
                <button type="button" id="btn-save-set-pub" class="ctrl-btn export-primary">📢 Lưu &amp; Mở cho HS</button>
              </div>
            </div>
          </div>
        `;
        modal.classList.remove('hidden');
        document.getElementById('btn-close-set-pub').onclick = () => modal.classList.add('hidden');
        document.getElementById('btn-cancel-set-pub').onclick = () => modal.classList.add('hidden');
        const applyPub = async (isPub) => {
          const fb = document.getElementById('hk1-set-pub-fb');
          if (!CLOUD || !CLOUD.updateReviewSetPublishMeta) return;
          const dueVal = document.getElementById('inp-pub-due').value;
          const dueAtMs = dueVal ? new Date(`${dueVal}T23:59:59`).getTime() : (Date.now() + 7 * 86400000);
          const saveBtn = document.getElementById('btn-save-set-pub');
          saveBtn.disabled = true;
          try {
            const res = await CLOUD.updateReviewSetPublishMeta(sid, {
              publishToStudents: isPub,
              grade: Number(document.getElementById('inp-pub-grade').value) || 12,
              assignType: document.getElementById('inp-pub-type').value,
              publishScope: document.getElementById('inp-pub-scope').value,
              dueAtMs
            });
            if (!res.ok) {
              fb.className = 'feedback-box error';
              fb.textContent = `❌ ${res.error || 'Không thể cập nhật Cloud.'}`;
              fb.classList.remove('hidden');
              return;
            }
            await refreshCloudSets();
            modal.classList.add('hidden');
            renderLibraryTab();
          } finally {
            saveBtn.disabled = false;
          }
        };
        document.getElementById('btn-save-set-pub').onclick = () => applyPub(true);
        if (document.getElementById('btn-pub-unpublish')) {
          document.getElementById('btn-pub-unpublish').onclick = () => applyPub(false);
        }
      };
    });

    box.querySelectorAll('[data-set-rename]').forEach(btn => {
      btn.onclick = () => {
        const sid = btn.dataset.setRename;
        const kind = btn.dataset.setKind;
        const setObj = findSetById(sid);
        if (!setObj) return;
        let modal = document.getElementById('hk1-set-meta-modal');
        if (!modal) {
          modal = document.createElement('div');
          modal.id = 'hk1-set-meta-modal';
          modal.className = 'modal hidden';
          modal.innerHTML = '<div class="modal-card" style="max-width:480px"><div class="modal-header"><h3 style="margin:0">✏️ Chỉnh sửa tên &amp; mô tả bộ tài liệu</h3><button type="button" id="btn-close-set-meta" class="small-btn">✕ Đóng</button></div><div class="modal-body" id="hk1-set-meta-body"></div></div>';
          document.body.appendChild(modal);
          modal.addEventListener('click', e => { if (e.target === modal) modal.classList.add('hidden'); });
        }
        const mBody = document.getElementById('hk1-set-meta-body');
        mBody.innerHTML = `
          <div style="display:grid;gap:10px">
            <label class="export-field">
              <span>Tiêu đề bộ tài liệu:</span>
              <input type="text" id="inp-set-meta-title" class="practice-input" value="${escapeHtml(setObj.title || '')}" placeholder="Nhập tiêu đề..." />
            </label>
            <label class="export-field">
              <span>Mô tả ngắn (không bắt buộc):</span>
              <textarea id="inp-set-meta-desc" class="practice-input" rows="3" style="min-height:70px;resize:vertical" placeholder="Mô tả nội dung / phạm vi kiến thức...">${escapeHtml(setObj.description || '')}</textarea>
            </label>
            <div id="hk1-set-meta-fb" class="feedback-box hidden"></div>
            <div style="display:flex;gap:8px;justify-content:flex-end">
              <button type="button" id="btn-cancel-set-meta" class="small-btn">Hủy</button>
              <button type="button" id="btn-save-set-meta" class="ctrl-btn export-primary">💾 Lưu thay đổi</button>
            </div>
          </div>
        `;
        modal.classList.remove('hidden');
        document.getElementById('btn-close-set-meta').onclick = () => modal.classList.add('hidden');
        document.getElementById('btn-cancel-set-meta').onclick = () => modal.classList.add('hidden');
        document.getElementById('btn-save-set-meta').onclick = async () => {
          const trimmed = (document.getElementById('inp-set-meta-title').value || '').trim();
          const desc = (document.getElementById('inp-set-meta-desc').value || '').trim();
          const fb = document.getElementById('hk1-set-meta-fb');
          if (!trimmed) {
            fb.className = 'feedback-box error';
            fb.textContent = '⚠️ Vui lòng nhập tiêu đề bộ tài liệu.';
            fb.classList.remove('hidden');
            return;
          }
          const saveBtn = document.getElementById('btn-save-set-meta');
          saveBtn.disabled = true;
          saveBtn.textContent = '⏳ Đang lưu...';
          try {
            if (kind === 'local') {
              state.library.localSets = state.library.localSets.map(x => x.id === sid ? { ...x, title: trimmed, description: desc, updatedMs: Date.now() } : x);
              saveLocalSets();
            } else if (CLOUD && CLOUD.isReady() && CLOUD.saveReviewSet) {
              const res = await CLOUD.saveReviewSet({ ...setObj, title: trimmed, description: desc });
              if (!res || !res.ok) {
                fb.className = 'feedback-box error';
                fb.textContent = `❌ ${(res && res.error) || 'Không thể lưu lên Cloud.'}`;
                fb.classList.remove('hidden');
                return;
              }
              await refreshCloudSets();
            }
            modal.classList.add('hidden');
            renderLibraryTab();
          } finally {
            saveBtn.disabled = false;
            saveBtn.textContent = '💾 Lưu thay đổi';
          }
        };
        setTimeout(() => { const inp = document.getElementById('inp-set-meta-title'); if (inp) inp.focus(); }, 30);
      };
    });

    box.querySelectorAll('[data-set-share]').forEach(btn => {
      btn.onclick = () => {
        const setObj = findSetById(btn.dataset.setShare);
        if (setObj) openShareForSet(setObj);
      };
    });

    box.querySelectorAll('[data-set-assign-vip]').forEach(btn => {
      btn.onclick = async () => {
        const vipSet = findSetById(btn.dataset.setAssignVip);
        if (!vipSet || !CLOUD || !CLOUD.assignVipSetForClass) return;
        btn.disabled = true;
        btn.textContent = '⏳ Đang tạo link...';
        const res = await CLOUD.assignVipSetForClass(vipSet);
        btn.disabled = false;
        btn.textContent = '📲 Link/QR giao lớp';
        if (res.ok && res.set) {
          await refreshCloudSets();
          openShareForSet(res.set);
        } else {
          alert(`❌ ${res.error || 'Không thể giao bộ đề VIP này.'}`);
        }
      };
    });

    box.querySelectorAll('[data-set-add-pool]').forEach(btn => {
      btn.onclick = () => {
        const setObj = findSetById(btn.dataset.setAddPool);
        if (!setObj || !Array.isArray(setObj.questions)) return;
        const BANK = window.APP_TEACHER_BANK;
        const normFn = q => BANK ? BANK.normalizeQuestionStem(q.question || '') : String(q.question || '').trim().toLowerCase();
        const existingKeys = new Set(state.library.curatedDraftQuestions.map(normFn));
        setObj.questions.forEach(q => {
          const k = normFn(q);
          if (k && !existingKeys.has(k)) {
            const cleanItem = { ...q };
            delete cleanItem.dupInfo;
            state.library.curatedDraftQuestions.push(cleanItem);
            existingKeys.add(k);
          }
        });
        renderLibraryTab();
      };
    });

    box.querySelectorAll('[data-set-inspect]').forEach(btn => {
      btn.onclick = () => {
        const sid = btn.dataset.setInspect;
        const setObj = findSetById(sid);
        const openIt = () => {
          if (window.APP_TEACHER_BANK && window.APP_TEACHER_BANK.openCuratorWorkbenchModal) {
            window.APP_TEACHER_BANK.openCuratorWorkbenchModal({
              defaultTopicId: (setObj && setObj.topicId) || 'review-hk1',
              defaultGrade: (setObj && Number(setObj.grade)) || state.activeGrade,
              focusSetId: sid,
              onPublished: () => refreshCloudSets().then(renderLibraryTab)
            });
          }
        };
        if (shellCtx && shellCtx.ensureAdminGate) shellCtx.ensureAdminGate(openIt);
        else openIt();
      };
    });

    box.querySelectorAll('[data-set-del]').forEach(btn => {
      btn.onclick = async () => {
        const sid = btn.dataset.setDel;
        const kind = btn.dataset.setKind;
        if (kind === 'local') {
          state.library.localSets = state.library.localSets.filter(x => x.id !== sid);
          saveLocalSets();
        } else if (CLOUD && CLOUD.isReady()) {
          await CLOUD.deleteReviewSet(sid);
          await refreshCloudSets();
        }
        if (state.activeSetId === sid) state.activeSetId = 'builtin';
        renderLibraryTab();
      };
    });

    box.querySelectorAll('[data-set-to-studio]').forEach(btn => {
      btn.onclick = () => {
        const s = findSetById(btn.dataset.setToStudio);
        if (!s || !Array.isArray(s.questions)) return;
        const gSet = Number(s.grade) || state.activeGrade || 12;
        if (gSet !== state.activeGrade) switchGrade(gSet, { keepExamState: true });
        state.studio.draftQuestions = s.questions.map(q => ({ ...q }));
        state.studio.draftTitle = s.title || `Bộ đề Ôn tập HK1 — Sinh học ${gSet}`;
        state.studio.editingIdx = null;
        state.studio.lastSavedCloudSet = null;
        runStudioDuplicateCheck();
        setStudioStatus(`📥 Đã mở "${s.title}" (${s.questions.length} câu) vào Studio. Thầy có thể sửa câu, thêm ảnh hoặc bật "➕ Nạp nối tiếp" để bổ sung câu mới!`, 'info');
        switchSubtab('studio');
      };
    });

    if ($('btn-hk1-open-teacher-merge')) {
      $('btn-hk1-open-teacher-merge').onclick = () => {
        state.library.teacherMergeOpen = !state.library.teacherMergeOpen;
        state.library.teacherMergeStatus = '';
        if (state.library.teacherMergeOpen) {
          state.library.teacherMergeIds = [];
          state.library.teacherMergeTitle = '';
        }
        renderLibraryTab();
      };
    }

    box.querySelectorAll('[data-tmerge-grade]').forEach(btn => {
      btn.onclick = () => {
        state.library.teacherMergeGrade = Number(btn.dataset.tmergeGrade) || 12;
        state.library.teacherMergeIds = [];
        state.library.teacherMergeTitle = '';
        state.library.teacherMergeStatus = '';
        renderLibraryTab();
      };
    });

    box.querySelectorAll('[data-tmerge-chk]').forEach(chk => {
      chk.onchange = () => {
        const id = chk.dataset.tmergeChk;
        const cur = new Set(Array.isArray(state.library.teacherMergeIds) ? state.library.teacherMergeIds : []);
        if (chk.checked) cur.add(id);
        else cur.delete(id);
        state.library.teacherMergeIds = [...cur];
        renderLibraryTab();
      };
    });

    if ($('hk1-tmerge-title')) {
      $('hk1-tmerge-title').oninput = e => { state.library.teacherMergeTitle = e.target.value; };
    }
    if ($('hk1-tmerge-del-old')) {
      $('hk1-tmerge-del-old').onchange = e => { state.library.teacherMergeDeleteOld = Boolean(e.target.checked); };
    }

    if ($('btn-hk1-tmerge-run')) {
      $('btn-hk1-tmerge-run').onclick = async () => {
        const libSt = state.library;
        const gMerge = Number(libSt.teacherMergeGrade) || state.activeGrade || 12;
        const picked = (libSt.teacherMergeIds || []).map(id => findSetById(id)).filter(s => s && (Number(s.grade) || 12) === gMerge);
        if (picked.length < 2) return;

        const mergedInfo = mergeOwnQuestionSets(picked);
        const largest = [...picked].sort((a, b) => ((b.questions || []).length) - ((a.questions || []).length))[0];
        const finalTitle = ($('hk1-tmerge-title') ? $('hk1-tmerge-title').value : libSt.teacherMergeTitle || '').trim()
          || `Bộ đề thống nhất Sinh học ${gMerge} (${mergedInfo.questions.length} câu)`;
        const delOld = Boolean($('hk1-tmerge-del-old') ? $('hk1-tmerge-del-old').checked : libSt.teacherMergeDeleteOld);
        const newId = `set_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
        const cleanQs = window.APP_TEACHER_BANK ? window.APP_TEACHER_BANK.stripTransientFields(mergedInfo.questions) : mergedInfo.questions;
        const newSet = {
          id: newId,
          title: finalTitle,
          grade: gMerge,
          examConfig: largest && largest.examConfig ? { ...largest.examConfig } : { ...(state.exam.config || getDefaultConfigForGrade(gMerge)) },
          questions: cleanQs,
          isCuratedPool: false,
          updatedMs: Date.now()
        };

        libSt.teacherMergeBusy = true;
        renderLibraryTab();
        try {
          const hasCloudSrc = picked.some(s => (state.library.cloudMySets || []).some(cs => cs.id === s.id));
          const curCloudUser = CLOUD && CLOUD.getCurrentUser ? CLOUD.getCurrentUser() : null;
          let savedOk = false;
          if (CLOUD && CLOUD.isReady() && curCloudUser && (hasCloudSrc || (shellCtx && shellCtx.getRole && shellCtx.getRole() === 'teacher'))) {
            const res = await CLOUD.saveReviewSet(newSet);
            if (!res.ok) throw new Error(res.error || 'Lỗi lưu bộ đề thống nhất lên Cloud');
            savedOk = true;
          } else {
            state.library.localSets.unshift(newSet);
            saveLocalSets();
            savedOk = true;
          }

          let deletedCount = 0;
          if (savedOk && delOld) {
            const cloudIds = new Set((state.library.cloudMySets || []).map(cs => cs.id));
            const localIds = new Set((state.library.localSets || []).map(ls => ls.id));
            for (const oldS of picked) {
              if (oldS.id === newId) continue;
              if (cloudIds.has(oldS.id) && CLOUD && CLOUD.isReady()) {
                const dr = await CLOUD.deleteReviewSet(oldS.id);
                if (dr && dr.ok) deletedCount += 1;
              }
              if (localIds.has(oldS.id)) {
                state.library.localSets = state.library.localSets.filter(x => x.id !== oldS.id);
                deletedCount += 1;
              }
            }
            saveLocalSets();
          }

          if (CLOUD && CLOUD.isReady()) await refreshCloudSets();
          libSt.teacherMergeOpen = false;
          libSt.teacherMergeIds = [];
          libSt.teacherMergeTitle = '';
          libSt.teacherMergeStatusKind = 'success';
          libSt.teacherMergeStatus = `✅ Đã gộp ${picked.length} bộ thành "${finalTitle}" (${cleanQs.length} câu duy nhất${mergedInfo.dupRemoved ? `, loại ${mergedInfo.dupRemoved} câu trùng` : ''}${delOld ? `, đã xóa ${deletedCount} bộ lẻ cũ` : ''})!`;
        } catch (err) {
          libSt.teacherMergeStatusKind = 'error';
          libSt.teacherMergeStatus = `❌ ${err.message}`;
        } finally {
          libSt.teacherMergeBusy = false;
          renderLibraryTab();
        }
      };
    }
  }

  function mergeOwnQuestionSets(setsArr) {
    const BANK = window.APP_TEACHER_BANK;
    const normFn = q => BANK && BANK.normalizeQuestionStem
      ? BANK.normalizeQuestionStem((q && q.question) || '')
      : String((q && q.question) || '').toLowerCase().replace(/\s+/g, ' ').trim();
    const scoreQ = q => {
      if (!q) return 0;
      let sc = 0;
      if (q.imageDataUrl || (Array.isArray(q.imageDataUrls) && q.imageDataUrls.length)) sc += 12;
      if (q.tableHtml) sc += 6;
      if (String(q.explanation || '').trim()) sc += 4;
      if (!q.needsAiSolve) sc += 3;
      if (q.level) sc += 2;
      return sc;
    };
    const merged = [];
    const seenIdx = new Map();
    let rawTotal = 0;
    let dupRemoved = 0;

    // Ưu tiên bộ nhiều câu hơn lên trước để giữ thứ tự khung gốc
    const sorted = [...(setsArr || [])].sort((a, b) => ((b.questions || []).length) - ((a.questions || []).length));
    sorted.forEach(s => {
      (s && Array.isArray(s.questions) ? s.questions : []).forEach(q => {
        if (!q || !String(q.question || '').trim()) return;
        rawTotal += 1;
        const k = normFn(q);
        if (k && seenIdx.has(k)) {
          dupRemoved += 1;
          const prevIdx = seenIdx.get(k);
          if (scoreQ(q) > scoreQ(merged[prevIdx])) {
            merged[prevIdx] = { ...q };
          }
        } else {
          if (k) seenIdx.set(k, merged.length);
          merged.push({ ...q });
        }
      });
    });
    return { questions: merged, rawTotal, dupRemoved };
  }

  function renderSetCardHtml(s, kind) {
    const qCount = (s.questions || []).length;
    const isCloud = kind !== 'local';
    const isVip = kind === 'vip_pool' || s.poolTier === 'vip';
    const g = Number(s.grade) || 12;
    const fixSetText = str => String(str || '')
      .replace(/tài khoảng/gi, 'tài khoản')
      .replace(/Kho cơ bản/g, 'Kho Cơ bản')
      .replace(/\bSH\s+(10|11|12)\b/g, 'SH$1')
      .replace(/\badmin\b/g, 'Admin');
    return `
      <div class="hk1-set-card" style="${isVip ? 'border-color:#c084fc;background:#ffffff' : ''}">
        <div class="section-title-row">
          <strong style="font-size:0.95rem">${escapeHtml(fixSetText(s.title))}</strong>
          <div style="display:flex;gap:4px;flex-wrap:wrap">
            <span class="badge purple">Khối ${g}</span>
            <span class="badge ${isVip ? 'purple' : (s.isCuratedPool ? 'green' : (isCloud ? 'blue' : 'amber'))}">${isVip ? '👑 Kho tài nguyên cấp cao' : (s.isCuratedPool ? '🌐 Kho Cơ bản' : (isCloud ? '☁️ Cloud' : '💻 Trên máy'))}</span>
            ${(kind === 'cloud_mine' && s.publishToStudents) ? (() => {
              const dueMs = Number(s.dueAtMs) || 0;
              const isExp = dueMs > 0 && dueMs <= Date.now();
              const dLeft = dueMs > Date.now() ? Math.max(0, Math.ceil((dueMs - Date.now()) / 86400000)) : 0;
              return isExp
                ? '<span class="badge red">⏰ Hết hạn (đã ẩn HS)</span>'
                : `<span class="badge green">🟢 Đang mở HS${dLeft ? ` (${dLeft}n)` : ''}</span>`;
            })() : ''}
            ${(kind === 'admin_all' && s.curatedDone) ? '<span class="badge green">✅ Đã duyệt</span>' : ''}
          </div>
        </div>
        <div style="font-size:0.8rem;color:#475569;margin-bottom:8px">
          ${qCount} câu hỏi ${s.ownerName ? `• Tác giả: ${escapeHtml(s.ownerName)}` : ''}
          ${s.description ? `<div style="margin-top:3px;color:#334155">${escapeHtml(fixSetText(s.description))}</div>` : ''}
        </div>
        <div class="hk1-card-actions">
          <button type="button" class="small-btn primary-outline" data-set-use="${escapeHtml(s.id)}">📘 Luyện tập</button>
          <button type="button" class="small-btn" data-set-exam="${escapeHtml(s.id)}">⏱️ Thi thử</button>
          ${shellCtx && shellCtx.getRole && (shellCtx.getRole() === 'teacher' || shellCtx.getRole() === 'admin') ? `<button type="button" class="small-btn primary-outline" data-set-slide="${escapeHtml(s.id)}" title="Trình chiếu từng câu hỏi lên máy chiếu (←/→, Space hiện đáp án, gọi tên, đồng hồ)">📽️ Chiếu slide</button>` : ''}
          ${shellCtx && shellCtx.getRole && (shellCtx.getRole() === 'teacher' || shellCtx.getRole() === 'admin') ? `<button type="button" class="small-btn accent-outline" data-set-game="${escapeHtml(s.id)}" title="Chơi Lật thẻ câu hỏi, Đố vui ABCD hoặc Đúng/Sai chiếu trực tiếp lên lớp">🎮 Trò chơi</button>` : ''}
          ${isVip ? `<button type="button" class="small-btn accent-outline" data-set-assign-vip="${escapeHtml(s.id)}">📲 Link / QR</button>` : (isCloud ? `<button type="button" class="small-btn accent-outline" data-set-share="${escapeHtml(s.id)}">📲 Link / QR</button>` : '')}
          ${(CLOUD && CLOUD.isSuperAdmin() && isCloud) ? `<button type="button" class="small-btn accent-outline" data-set-inspect="${escapeHtml(s.id)}">${s.isCuratedPool ? '✏️ Chỉnh sửa &amp; Điều chuyển' : '🔍 Xem &amp; Duyệt từng câu'}</button>` : ''}
          ${kind === 'admin_all' ? `<button type="button" class="small-btn" data-set-add-pool="${escapeHtml(s.id)}">➕ Gộp vào Giỏ</button>` : ''}
          ${kind === 'cloud_mine' && shellCtx && shellCtx.getRole && (shellCtx.getRole() === 'teacher' || shellCtx.getRole() === 'admin') ? `<button type="button" class="small-btn primary-outline" data-set-publish="${escapeHtml(s.id)}" title="Phát hành, gia hạn hoặc ẩn khỏi giao diện học sinh">${s.publishToStudents ? '⏰ Gia hạn / Ẩn' : '📢 Mở cho HS'}</button>` : ''}
          ${(((kind === 'local' || kind === 'cloud_mine') && shellCtx && shellCtx.getRole && shellCtx.getRole() === 'teacher') || (CLOUD && CLOUD.isSuperAdmin() && (kind === 'pool' || kind === 'vip_pool'))) ? `<button type="button" class="small-btn" data-set-rename="${escapeHtml(s.id)}" data-set-kind="${kind}" title="Chỉnh sửa tiêu đề &amp; mô tả bộ tài liệu này">✏️ Đổi tên</button>` : ''}
          ${(kind === 'local' || kind === 'cloud_mine') && shellCtx && shellCtx.getRole && shellCtx.getRole() === 'teacher' ? `<button type="button" class="small-btn" data-set-to-studio="${escapeHtml(s.id)}" title="Mở lại bộ đề này vào Tab 4 Studio để sửa câu hoặc nạp thêm">📥 Studio</button>` : ''}
          ${(kind === 'local' || kind === 'cloud_mine' || kind === 'admin_all' || (CLOUD && CLOUD.isSuperAdmin() && (kind === 'pool' || kind === 'vip_pool'))) ? `<button type="button" class="small-btn danger-outline" data-set-del="${escapeHtml(s.id)}" data-set-kind="${kind}" title="Xóa bộ đề này">🗑️</button>` : ''}
        </div>
      </div>
    `;
  }

  /* ================= SUBTAB 3: CURATED EXAMS (30 EXAMS, 10 PER GRADE 2026-2027) ================= */
  function renderCuratedExamsTab() {
    const box = $('hk1-curated-panel');
    if (!box) return;
    const CURATED = window.HK1_CURATED_EXAMS;
    const gm = GRADE_META[state.activeGrade] || GRADE_META[12];
    const exams = CURATED ? CURATED.listByGrade(state.activeGrade) : [];
    const isTeacher = Boolean(shellCtx && shellCtx.getRole && shellCtx.getRole() === 'teacher');

    const curType = state.curatedFilterType || 'all';
    const curQ = String(state.curatedSearch || '').trim().toLowerCase();
    const isChuyen = ex => /chuyên/i.test(`${ex.title || ''} ${ex.source || ''}`);
    const filteredExams = exams.filter(ex => {
      if (curType === 'chuyen' && !isChuyen(ex)) return false;
      if (curType === 'standard' && isChuyen(ex)) return false;
      if (curQ) {
        const hay = `${ex.title || ''} ${ex.source || ''} ${ex.code || ''} ${ex.focus || ''}`.toLowerCase();
        if (!hay.includes(curQ)) return false;
      }
      return true;
    });

    box.innerHTML = `
      <div class="section-box">
        <div class="section-title-row">
          <div>
            <h3>📚 Bộ ${exams.length} Đề Sưu Tầm Cuối Kỳ I — ${escapeHtml(gm.label)} (Năm học 2026–2027)</h3>
            <p class="helper-text" style="margin:2px 0 0">Tổng hợp theo ma trận đề thi các trường THPT Chuyên, Sở GD&amp;ĐT và trung tâm luyện thi uy tín chuẩn chương trình GDPT 2018 (KNTT).</p>
          </div>
          <span class="badge purple">${filteredExams.length}/${exams.length} Đề</span>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px">
          <button type="button" class="small-btn ${curType === 'all' ? 'primary-outline' : ''}" data-cur-flt="all">Tất cả (${exams.length})</button>
          <button type="button" class="small-btn ${curType === 'chuyen' ? 'primary-outline' : ''}" data-cur-flt="chuyen">⭐ Trường Chuyên</button>
          <button type="button" class="small-btn ${curType === 'standard' ? 'primary-outline' : ''}" data-cur-flt="standard">📘 Chuẩn / Sở GD&amp;ĐT</button>
          <input type="search" id="hk1-curated-search" class="practice-input" style="max-width:260px;min-width:160px;padding:6px 10px" placeholder="Tìm trường, mã đề, trọng tâm..." value="${escapeHtml(state.curatedSearch || '')}" />
        </div>

        ${filteredExams.length ? `
          <div class="hk1-set-grid" style="margin-top:10px">
            ${filteredExams.map(ex => {
              const origIdx = exams.indexOf(ex);
              const titleHasSrc = ex.source && String(ex.title || '').toLowerCase().includes(String(ex.source).toLowerCase());
              return `
              <div class="hk1-set-card">
                <div class="section-title-row">
                  <strong style="font-size:0.95rem">Đề ${origIdx + 1}: ${escapeHtml(ex.title)}</strong>
                  <span class="badge blue">Mã ${escapeHtml(ex.code)}</span>
                </div>
                <div style="font-size:0.8rem;color:#475569;margin:4px 0 8px">
                  ${titleHasSrc ? '' : `<div>🏫 Nguồn: <strong>${escapeHtml(ex.source)}</strong></div>`}
                  <div>⏱️ ${ex.durationMin} phút • ${ex.counts.mcq} TN + ${ex.counts.tf} Đ/S + ${ex.counts.short} Số • Năm ${escapeHtml(ex.schoolYear)}</div>
                  <div>🎯 Trọng tâm: ${escapeHtml(ex.focus)}</div>
                </div>
                <div class="hk1-card-actions">
                  <button type="button" class="small-btn primary-outline" data-curated-exam="${escapeHtml(ex.id)}">⏱️ Thi thử ngay</button>
                  <button type="button" class="small-btn" data-curated-prac="${escapeHtml(ex.id)}">📘 Luyện từng câu</button>
                  ${isTeacher ? `
                    <button type="button" class="small-btn accent-outline" data-curated-export="${escapeHtml(ex.id)}">🖨️ Word / PDF</button>
                    <button type="button" class="small-btn" data-curated-studio="${escapeHtml(ex.id)}" title="Mở đề này vào Tab 4 Studio để chỉnh sửa câu hỏi">📥 Mở Studio</button>
                    <button type="button" class="small-btn primary-outline" data-curated-save="${escapeHtml(ex.id)}" title="Lưu bản sao vào Bộ đề riêng của thầy/cô">💾 Lưu riêng</button>
                  ` : ''}
                </div>
              </div>
              `;
            }).join('')}
          </div>
        ` : '<div class="feedback-box info" style="margin-top:10px">Không tìm thấy đề sưu tầm phù hợp bộ lọc.</div>'}
        <div id="hk1-curated-msg" class="feedback-box success hidden" style="margin-top:10px"></div>
      </div>
    `;

    box.querySelectorAll('[data-cur-flt]').forEach(btn => {
      btn.onclick = () => {
        state.curatedFilterType = btn.dataset.curFlt || 'all';
        renderCuratedExamsTab();
      };
    });
    const srch = $('hk1-curated-search');
    if (srch) {
      srch.oninput = () => {
        state.curatedSearch = srch.value;
        const pos = srch.selectionStart || srch.value.length;
        renderCuratedExamsTab();
        const nextInp = $('hk1-curated-search');
        if (nextInp) { nextInp.focus(); try { nextInp.setSelectionRange(pos, pos); } catch (e) {} }
      };
    }

    box.querySelectorAll('[data-curated-exam]').forEach(btn => {
      btn.onclick = () => {
        if (!CURATED) return;
        const paper = CURATED.buildExamPaper(btn.dataset.curatedExam);
        if (!paper || !paper.questions.length) return;
        state.exam.preset = 'custom_set';
        startExamRun(paper.questions, paper.meta.durationMin);
        switchSubtab('exam');
      };
    });

    box.querySelectorAll('[data-curated-prac]').forEach(btn => {
      btn.onclick = () => {
        if (!CURATED) return;
        const paper = CURATED.buildExamPaper(btn.dataset.curatedPrac);
        if (!paper || !paper.questions.length) return;
        const transientSet = {
          id: paper.meta.id,
          title: paper.meta.title,
          grade: paper.meta.grade,
          questions: paper.questions
        };
        state.library.activeSharedSet = transientSet;
        state.activeSetId = paper.meta.id;
        switchSubtab('practice');
      };
    });

    box.querySelectorAll('[data-curated-studio]').forEach(btn => {
      btn.onclick = () => {
        if (!CURATED) return;
        const paper = CURATED.buildExamPaper(btn.dataset.curatedStudio);
        if (!paper || !paper.questions.length) return;
        const gSet = Number(paper.meta.grade) || state.activeGrade || 12;
        if (gSet !== state.activeGrade) switchGrade(gSet, { keepExamState: true });
        state.studio.draftQuestions = paper.questions.map(q => ({ ...q }));
        state.studio.draftTitle = `${paper.meta.title} (Bản chỉnh sửa)`;
        state.studio.editingIdx = null;
        state.studio.lastSavedCloudSet = null;
        runStudioDuplicateCheck();
        setStudioStatus(`📥 Đã mở đề sưu tầm "${paper.meta.title}" (${paper.questions.length} câu) vào Studio. Thầy/cô có thể sửa câu, thêm ảnh hoặc xuất bản thành Bộ đề riêng!`, 'info');
        switchSubtab('studio');
      };
    });

    box.querySelectorAll('[data-curated-save]').forEach(btn => {
      btn.onclick = async () => {
        if (!CURATED) return;
        const paper = CURATED.buildExamPaper(btn.dataset.curatedSave);
        if (!paper || !paper.questions.length) return;
        const msgEl = $('hk1-curated-msg');
        const showMsg = (txt, isErr) => {
          if (!msgEl) return;
          msgEl.textContent = txt;
          msgEl.className = `feedback-box ${isErr ? 'error' : 'success'}`;
          msgEl.classList.remove('hidden');
        };
        const curUser = CLOUD && CLOUD.getCurrentUser ? CLOUD.getCurrentUser() : null;
        const newSet = {
          id: `set_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
          title: `${paper.meta.title} (Mã ${paper.meta.code})`,
          grade: Number(paper.meta.grade) || state.activeGrade || 12,
          topicId: 'review-hk1',
          questions: paper.questions.map(q => ({ ...q })),
          ownerUid: (curUser && curUser.uid) || 'local',
          ownerName: (curUser && (curUser.displayName || curUser.email)) || 'Giáo viên',
          createdMs: Date.now()
        };
        btn.disabled = true;
        try {
          if (CLOUD && CLOUD.isReady() && curUser) {
            const res = await CLOUD.saveReviewSet(newSet);
            if (!res.ok) throw new Error(res.error || 'Lỗi lưu Cloud');
            await refreshCloudSets();
            showMsg(`✅ Đã lưu "${newSet.title}" (${newSet.questions.length} câu) vào Bộ đề riêng trên Cloud!`);
          } else {
            state.library.localSets.unshift(newSet);
            saveLocalSets();
            showMsg(`✅ Đã lưu "${newSet.title}" (${newSet.questions.length} câu) vào Bộ đề riêng trên máy!`);
          }
        } catch (err) {
          showMsg(`❌ ${err.message || 'Không thể lưu đề sưu tầm.'}`, true);
        } finally {
          btn.disabled = false;
        }
      };
    });

    box.querySelectorAll('[data-curated-export]').forEach(btn => {
      btn.onclick = () => {
        if (!CURATED || !window.APP_EXPORT || !window.APP_TEACHER_BANK) return;
        const paper = CURATED.buildExamPaper(btn.dataset.curatedExport);
        if (!paper || !paper.questions.length) return;
        window.APP_EXPORT.openDirectSheet({
          title: paper.meta.title.toUpperCase(),
          subtitle: `${paper.meta.source} • Năm học ${paper.meta.schoolYear} • Thời gian: ${paper.meta.durationMin} phút`,
          fileBaseName: `de-suu-tam-${paper.meta.id}`,
          topicId: 'review-hk1',
          questions: paper.questions,
          renderBody: isTeacherKey => window.APP_TEACHER_BANK.buildQuestionsWorksheetHtml(paper.questions, { isTeacherKey })
        });
      };
    });
  }

  function resetToBuiltinSource() {
    state.activeSetId = 'builtin';
    state.exam.sourceSetId = 'builtin';
    state.exam.pendingMatrixSpec = null;
    state.exam.preset = getDefaultConfigForGrade(state.activeGrade).preset;
    state.matrixPracticePool = null;
    state.matrixPracticeKey = '';
    state.sharedSetLoadError = null;
    state.lockedAssignMode = 'both';
    state.library.activeSharedSet = null;
    state.library.activeOutlineSet = null;
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('set');
      url.searchParams.delete('matrix');
      url.searchParams.delete('mode');
      url.searchParams.delete('shuffle');
      window.history.replaceState({}, '', url.toString());
    } catch (e) {}
    applyModeLockUI();
  }

  async function loadAssignedFromContext({ allowUrlFallback = true } = {}) {
    const ctx = shellCtx;
    let spShuffle = false;
    let spMatrix = '';
    let spMode = '';
    let spSet = '';
    try {
      const sp = new URLSearchParams(window.location.search);
      spShuffle = sp.get('shuffle') === '1';
      spMatrix = sp.get('matrix') || '';
      spMode = sp.get('mode') || '';
      spSet = sp.get('set') || '';
    } catch (e) {}

    const pendingSetId = (ctx && ctx.getPendingSetId ? ctx.getPendingSetId() : '') || (allowUrlFallback ? spSet : '');
    if (pendingSetId && CLOUD) {
      if (!CLOUD.isReady()) {
        const cfg = ctx && ctx.getAdminConfig ? ctx.getAdminConfig() : {};
        await CLOUD.init(cfg.firebaseConfigJson);
      }
      const res = await CLOUD.fetchReviewSetById(pendingSetId);
      if (ctx && ctx.clearPendingSetId) ctx.clearPendingSetId();
      if (res.ok && res.set) {
        state.sharedSetLoadError = null;
        const setGrade = [10, 11, 12].includes(Number(res.set.grade)) ? Number(res.set.grade) : 12;
        switchGrade(setGrade, { keepExamState: false, skipRender: true });
        state.library.activeSharedSet = res.set;
        state.library.activeOutlineSet = null;
        state.activeSetId = res.set.id;
        state.exam.sourceSetId = res.set.id;
        state.matrixPracticePool = null;
        state.matrixPracticeKey = '';
        const defGradeCfg = getDefaultConfigForGrade(setGrade);
        if (res.set.examConfig && typeof res.set.examConfig === 'object') {
          state.exam.config = { ...res.set.examConfig };
          state.exam.preset = res.set.examConfig.preset || defGradeCfg.preset || 'custom';
          state.exam.pendingShuffleFlag = Boolean(spShuffle || res.set.examConfig.shufflePerStudent);
        } else {
          state.exam.config = { ...defGradeCfg };
          state.exam.preset = defGradeCfg.preset;
          state.exam.pendingShuffleFlag = Boolean(spShuffle);
        }

        // Nếu đề có kèm ma trận động (từ URL hoặc đã lưu kèm trong Cloud), giải mã & nạp đề cương gốc riêng
        const mxRaw = spMatrix || res.set.matrixParam || '';
        if (mxRaw) {
          const mSpec = decodeMatrixSpec(mxRaw);
          if (mSpec) {
            state.exam.pendingMatrixSpec = mSpec;
            if (mSpec.config) {
              state.exam.config = { ...getDefaultConfigForGrade(mSpec.grade), ...mSpec.config };
              state.exam.preset = mSpec.config.preset || 'custom';
            }
            if (mSpec.outlineSetId && mSpec.outlineSetId !== res.set.id) {
              const oRes = await CLOUD.fetchReviewSetById(mSpec.outlineSetId);
              if (oRes.ok && oRes.set) state.library.activeOutlineSet = oRes.set;
            }
            if (mSpec.extraPoolId && mSpec.extraPoolId !== 'builtin') {
              await refreshCloudSets();
            }
          }
        }

        const setAssignType = (res.set.assignType === 'practice' || res.set.assignType === 'exam') ? res.set.assignType : 'both';
        state.lockedAssignMode = setAssignType;
        if (setAssignType === 'practice') {
          state.activeSubtab = 'practice';
          if (ctx && typeof ctx.setTeacherMode === 'function') ctx.setTeacherMode(false);
        } else if (setAssignType === 'exam') {
          state.activeSubtab = 'exam';
        } else if (spMode === 'practice') {
          state.activeSubtab = 'practice';
          if (ctx && typeof ctx.setTeacherMode === 'function') ctx.setTeacherMode(false);
        } else if (spMode === 'exam') {
          state.activeSubtab = 'exam';
        }
        return true;
      }
      state.sharedSetLoadError = {
        setId: pendingSetId,
        message: res.isPermissionError
          ? 'Chưa có quyền đọc bộ đề này (Admin cần Publish lại Firestore Rules mới hoặc đề đã bị đặt riêng tư).'
          : (res.error || 'Không tìm thấy bộ đề thầy/cô giao trên Cloud.')
      };
      state.lockedAssignMode = (spMode === 'practice' || spMode === 'exam') ? spMode : 'both';
      if (spMode === 'practice') state.activeSubtab = 'practice';
      return true;
    }

    if (allowUrlFallback && spMatrix) {
      const mSpec = decodeMatrixSpec(spMatrix);
      if (mSpec) {
        state.sharedSetLoadError = null;
        switchGrade(mSpec.grade, { keepExamState: false, skipRender: true });
        state.library.activeSharedSet = null;
        state.library.activeOutlineSet = null;
        state.matrixPracticePool = null;
        state.matrixPracticeKey = '';
        if (mSpec.config) {
          state.exam.config = { ...getDefaultConfigForGrade(mSpec.grade), ...mSpec.config };
          state.exam.preset = mSpec.config.preset || 'custom';
        }
        state.exam.pendingMatrixSpec = mSpec;
        if (CLOUD) {
          if (!CLOUD.isReady()) {
            const cfg = ctx && ctx.getAdminConfig ? ctx.getAdminConfig() : {};
            await CLOUD.init(cfg.firebaseConfigJson);
          }
          if (mSpec.outlineSetId) {
            const oRes = await CLOUD.fetchReviewSetById(mSpec.outlineSetId);
            if (oRes.ok && oRes.set) {
              state.library.activeOutlineSet = oRes.set;
            } else {
              state.sharedSetLoadError = {
                setId: mSpec.outlineSetId,
                message: oRes.isPermissionError
                  ? 'Chưa có quyền đọc Đề cương đi kèm Ma trận (Admin cần Publish lại Firestore Rules mới).'
                  : (oRes.error || 'Không tải được Đề cương đi kèm Ma trận.')
              };
            }
          }
          if (mSpec.extraPoolId && mSpec.extraPoolId !== 'builtin') {
            await refreshCloudSets();
          }
        }
        state.lockedAssignMode = (spMode === 'practice' || spMode === 'exam') ? spMode : 'both';
        if (spMode === 'practice') {
          state.activeSubtab = 'practice';
          if (ctx && typeof ctx.setTeacherMode === 'function') ctx.setTeacherMode(false);
        } else if (spMode === 'exam') {
          state.activeSubtab = 'exam';
        }
        return true;
      }
    }

    if (spShuffle) state.exam.pendingShuffleFlag = true;
    return false;
  }

  /* ================= SHELL INTEGRATION & EXPORT ================= */
  function switchSubtab(tabName) {
    const lock = getEffectiveAssignLock();
    if (lock === 'exam' && tabName === 'practice') tabName = 'exam';
    if (lock === 'practice' && tabName === 'exam') tabName = 'practice';
    state.activeSubtab = tabName;
    if (!mountContainer) return;
    applyModeLockUI();
    mountContainer.querySelectorAll('.subtab').forEach(b => {
      const ok = b.dataset.tab === tabName;
      b.classList.toggle('active', ok);
      b.setAttribute('aria-selected', ok ? 'true' : 'false');
    });
    mountContainer.querySelectorAll('.hk1-tab-panel').forEach(p => {
      p.classList.toggle('active', p.id === `hk1-${tabName}-panel`);
    });
    if (tabName === 'exam') renderExamTab();
    else if (tabName === 'practice') renderPracticeTab();
    else if (tabName === 'curated') renderCuratedExamsTab();
    else if (tabName === 'studio') renderStudioTab();
    else if (tabName === 'library') {
      renderLibraryTab();
      if (CLOUD && CLOUD.isReady()) {
        const curUser = CLOUD.getCurrentUser ? CLOUD.getCurrentUser() : null;
        const curUid = (curUser && curUser.uid) ? curUser.uid : '';
        if (!state.library.cloudLoaded || (curUid && state.library.cloudLoadedUid !== curUid)) {
          refreshCloudSets().then(() => {
            if (mountContainer && state.activeSubtab === 'library') renderLibraryTab();
          });
        }
      }
    }
  }

  function buildTemplateHtml() {
    const gm = GRADE_META[state.activeGrade] || GRADE_META[12];
    return `
      <div class="hk1-workspace">
        <div class="card">
          <div class="hk1-hero-head">
            <div>
              <div class="title-row">
                <h2 id="hk1-hero-title" style="margin:0;font-size:1.25rem">📝 Ôn tập cuối kỳ I — ${escapeHtml(gm.label)}</h2>
                <button type="button" id="btn-hk1-desc-toggle" class="mobile-desc-toggle" aria-expanded="false">ℹ️ Mô tả</button>
                <span id="hk1-hero-scope" class="badge green">${escapeHtml(gm.scopeBadge)}</span>
                <span class="badge purple">Tùy biến Khối 10 • 11 • 12</span>
              </div>
              <p id="hk1-hero-sub" class="helper-text mobile-collapsible-desc" style="margin:4px 0 0">${escapeHtml(gm.scopeDesc)}. Tùy biến cấu trúc đề theo khối/trường hoặc nạp đề cương Word/PDF để AI nhận diện.</p>
              <div class="hk1-grade-bar" role="group" aria-label="Chọn khối lớp đang dạy hoặc ôn tập">
                ${[10, 11, 12].map(g => {
                  const m = GRADE_META[g];
                  const active = state.activeGrade === g;
                  return `<button type="button" class="hk1-grade-btn ${active ? 'active' : ''}" data-grade="${g}" aria-pressed="${active ? 'true' : 'false'}">${m.icon} <span class="hk1-g-full">${m.label}</span><span class="hk1-g-short">Khối ${g}</span></button>`;
                }).join('')}
              </div>
            </div>
          </div>

          <div class="subtabs hk1-subtabs" role="tablist">
            ${(() => {
              const getLbl = (k, def) => escapeHtml((window.APP_SHELL && typeof window.APP_SHELL.getUiLabel === 'function') ? window.APP_SHELL.getUiLabel(k, def) : def);
              return `
                <button class="subtab active" data-tab="exam" role="tab" data-ui-label-key="hk1_exam">${getLbl('hk1_exam', '1. Thi thử')}</button>
                <button class="subtab" data-tab="practice" role="tab" data-ui-label-key="hk1_practice">${getLbl('hk1_practice', '2. Luyện theo dạng')}</button>
                <button class="subtab" data-tab="curated" role="tab" data-ui-label-key="hk1_curated">${getLbl('hk1_curated', '3. Đề sưu tầm')}</button>
                <button class="subtab teacher-only" data-tab="studio" role="tab" data-ui-label-key="hk1_studio">${getLbl('hk1_studio', '4. Tạo đề AI (Word/PDF)')}</button>
                <button class="subtab teacher-only" data-tab="library" role="tab" data-ui-label-key="hk1_library">${getLbl('hk1_library', '5. Kho đề & Nguồn chung')}</button>
              `;
            })()}
          </div>

          <div id="hk1-exam-panel" class="hk1-tab-panel active"></div>
          <div id="hk1-practice-panel" class="hk1-tab-panel"></div>
          <div id="hk1-curated-panel" class="hk1-tab-panel"></div>
          <div id="hk1-studio-panel" class="hk1-tab-panel"></div>
          <div id="hk1-library-panel" class="hk1-tab-panel"></div>
        </div>
      </div>
    `;
  }

  function renderWorksheetExercise(ex, { exerciseNumber, totalExercises, isTeacherKey, incQuiz, maxQuestions = 150, metaOut = null }) {
    let questions = [];
    if (ex.id.startsWith('hk1_exam_g')) {
      const gNum = Number(ex.id.replace('hk1_exam_g', '')) || 12;
      const gCfg = getDefaultConfigForGrade(gNum);
      questions = buildExamQuestions(gCfg.preset, 'builtin', Math.random, gCfg);
      const bank = getBankForGrade(gNum);
      if (!questions.length) {
        questions = [...(bank.mcq || []), ...(bank.tf || []), ...(bank.short || [])];
      }
    } else if (/^hk1_g(\d+)_ch(\d+)$/.test(ex.id)) {
      const m = ex.id.match(/^hk1_g(\d+)_ch(\d+)$/);
      const gNum = Number(m[1]);
      const chNum = Number(m[2]);
      questions = getBuiltinUnifiedList(gNum).filter(q => q.chapter === chNum);
    } else {
      const customSet = findSetById(ex.id);
      questions = customSet ? (customSet.questions || []) : [];
    }

    if (!questions.length) return '';
    const cap = Math.max(0, Number(maxQuestions) || 150);
    if (metaOut) metaOut.rawQuestions = questions.length;
    const limitedQuestions = questions.slice(0, cap);
    if (metaOut) metaOut.addedQuestions = limitedQuestions.length;
    if (!limitedQuestions.length) return '';

    const title = ex.fullName || ex.label;

    let html = `
      <div class="ws-exercise-block">
        ${totalExercises > 1 ? `<div style="font-size:1.02rem;font-weight:800;color:#0369a1;margin-bottom:6px">PHẦN ${exerciseNumber}: ${escapeHtml(title)}${questions.length > limitedQuestions.length ? ` (lấy ${limitedQuestions.length}/${questions.length} câu)` : ''}</div>` : ''}
    `;

    if (incQuiz !== false) {
      if (window.APP_EXPORT && window.APP_EXPORT.collectExportedQuestions) {
        window.APP_EXPORT.collectExportedQuestions('review-hk1', limitedQuestions);
      }
      if (window.APP_TEACHER_BANK && window.APP_TEACHER_BANK.buildQuestionsWorksheetHtml) {
        html += window.APP_TEACHER_BANK.buildQuestionsWorksheetHtml(limitedQuestions, { isTeacherKey });
      }
    }

    html += `</div>`;
    return html;
  }

  TOPICS.register({
    id: 'review-hk1',
    status: 'ready',

    async mount(containerEl, ctx) {
      mountContainer = containerEl;
      shellCtx = ctx;

      try {
        const sp = new URLSearchParams(window.location.search);
        const urlGrade = Number(sp.get('grade'));
        if ([10, 11, 12].includes(urlGrade)) {
          switchGrade(urlGrade, { keepExamState: false, updateDraftTitle: true, skipRender: true });
        }
      } catch (e) {}

      containerEl.innerHTML = buildTemplateHtml();
      containerEl.querySelectorAll('.subtab').forEach(btn => {
        btn.addEventListener('click', () => switchSubtab(btn.dataset.tab));
      });
      containerEl.querySelectorAll('.hk1-grade-btn').forEach(btn => {
        btn.addEventListener('click', () => switchGrade(Number(btn.dataset.grade), { updateDraftTitle: true }));
      });
      const descToggle = containerEl.querySelector('#btn-hk1-desc-toggle');
      const descEl = containerEl.querySelector('#hk1-hero-sub');
      if (descToggle && descEl) {
        descToggle.addEventListener('click', () => {
          const isOpen = descEl.classList.toggle('open');
          descToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });
      }

      if (ctx && ctx.trackView) ctx.trackView('review-hk1', 'home', 0, `Ôn tập HK1 (Khối ${state.activeGrade})`);

      // Hiện khung chờ sạch sẽ thay vì chớp màn hình trống trong lúc nạp đề Cloud
      const hasIncomingAssigned = Boolean((ctx && ctx.getPendingSetId && ctx.getPendingSetId()) || window.location.search.includes('set=') || window.location.search.includes('matrix='));
      if (hasIncomingAssigned) {
        const exP = containerEl.querySelector('#hk1-exam-panel');
        if (exP) exP.innerHTML = '<div class="section-box" style="text-align:center;color:#475569">⏳ Đang tải bộ đề thầy/cô giao từ Cloud...</div>';
      }

      // Kiểm tra nếu mở từ link/QR bộ đề riêng (?set=...) hoặc Ma trận động (?matrix=...)
      const loadedAssigned = await loadAssignedFromContext({ allowUrlFallback: true });

      const curUserMount = CLOUD && CLOUD.getCurrentUser ? CLOUD.getCurrentUser() : null;
      const curUidMount = (curUserMount && curUserMount.uid) ? curUserMount.uid : '';
      if (CLOUD && CLOUD.isReady() && (!state.library.cloudLoaded || (curUidMount && state.library.cloudLoadedUid !== curUidMount))) {
        refreshCloudSets().then(() => {
          if (mountContainer && state.activeSubtab === 'library') renderLibraryTab();
        });
      }

      updateHeaderForGrade();
      if (!loadedAssigned) {
        let urlMode = '';
        try { urlMode = new URLSearchParams(window.location.search).get('mode') || ''; } catch (e) {}
        state.lockedAssignMode = 'both';
        if (urlMode === 'practice') {
          state.activeSubtab = 'practice';
          if (shellCtx && typeof shellCtx.setTeacherMode === 'function') shellCtx.setTeacherMode(false);
        } else if (urlMode === 'exam') {
          state.activeSubtab = 'exam';
        }
      }
      applyModeLockUI();
      switchSubtab(state.activeSubtab || 'exam');
    },

    unmount() {
      stopExamTimer();
      mountContainer = null;
    },

    onShellStateChange(ctx) {
      shellCtx = ctx;
      if (!mountContainer) return;
      const newPending = ctx && ctx.getPendingSetId ? ctx.getPendingSetId() : '';
      if (newPending) {
        loadAssignedFromContext({ allowUrlFallback: false }).then(() => {
          updateHeaderForGrade();
          applyModeLockUI();
          switchSubtab(state.activeSubtab || 'exam');
        });
        return;
      }
      applyModeLockUI();
      switchSubtab(state.activeSubtab || 'exam');
    },

    getProgressSummary(STUDENT) {
      const done = STUDENT ? STUDENT.getCompletedByTopic('review-hk1').length : 0;
      const total = getBuiltinUnifiedList(10).length + getBuiltinUnifiedList(11).length + getBuiltinUnifiedList(12).length;
      return {
        label: 'Câu ôn HK1 (10-11-12) đã giải',
        done,
        total,
        pct: total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0
      };
    },

    getChallengeScopes() {
      const bank = getBankForGrade(state.activeGrade);
      const g = state.activeGrade;
      return [
        { id: `g${g}_all`, label: `🎲 Khối ${g} — Tổng hợp HK1 (P.I, II, III)` },
        ...(bank.CHAPTERS || []).map(ch => ({ id: `g${g}_ch${ch.id}`, label: `📚 Khối ${g} — ${ch.name}` })),
        { id: 'all_grades', label: '🌐 Trộn 3 Khối (10 • 11 • 12 KNTT)' }
      ];
    },

    generateChallengeQuestions(rng, { count = 6, scopeId = 'all' }) {
      let pool = [];
      const gmMatch = String(scopeId || '').match(/^g(\d+)_(all|ch(\d+))$/);
      if (gmMatch) {
        const g = Number(gmMatch[1]);
        pool = getBuiltinUnifiedList(g);
        if (gmMatch[3]) pool = pool.filter(q => q.chapter === Number(gmMatch[3]));
      } else if (scopeId === 'all_grades') {
        pool = [...getBuiltinUnifiedList(10), ...getBuiltinUnifiedList(11), ...getBuiltinUnifiedList(12)];
      } else {
        pool = getBuiltinUnifiedList(state.activeGrade);
        if (scopeId === 'ch1') pool = pool.filter(q => q.chapter === 1);
        else if (scopeId === 'ch2') pool = pool.filter(q => q.chapter === 2);
        else if (scopeId === 'ch3') pool = pool.filter(q => q.chapter === 3);
      }

      const picked = pickSeeded(pool, count, rng);
      return picked.map(q => {
        if (q.type === 'mcq') {
          return {
            topicId: 'review-hk1',
            qKind: 'hk1_mcq',
            kindLabel: 'Phần I • Trắc nghiệm 4 lựa chọn',
            timeLimit: 45,
            caseName: `HK1 Chương ${q.chapter}`,
            prompt: q.question,
            inputType: 'choices',
            options: (q.options || []).map((o, idx) => ({ value: String(idx), label: `${String.fromCharCode(65 + idx)}. ${o}` })),
            correctValue: String(q.answer),
            correctLabel: `${String.fromCharCode(65 + q.answer)}. ${(q.options || [])[q.answer]}`,
            explain: q.explanation || ''
          };
        }
        if (q.type === 'tf') {
          const st = (q.statements || [])[Math.floor(rng() * q.statements.length)];
          return {
            topicId: 'review-hk1',
            qKind: 'hk1_tf',
            kindLabel: 'Phần II • Đúng / Sai (TN THPT)',
            timeLimit: 45,
            caseName: `HK1 Chương ${q.chapter}`,
            prompt: `${q.question}<br><div class="ch-tf-statement">${st.text}</div>`,
            inputType: 'choices',
            options: [{ value: 'true', label: '✅ Đúng' }, { value: 'false', label: '❌ Sai' }],
            correctValue: st.answer ? 'true' : 'false',
            correctLabel: st.answer ? 'Đúng' : 'Sai',
            explain: st.explain || ''
          };
        }
        return {
          topicId: 'review-hk1',
          qKind: 'hk1_short',
          kindLabel: 'Phần III • Trả lời ngắn (Số)',
          timeLimit: 60,
          caseName: `HK1 Chương ${q.chapter}`,
          prompt: q.question,
          inputType: 'short_answer',
          placeholder: 'Nhập đáp án là con số (VD: 2400 hoặc 0,48)',
          targetNumber: q.answer,
          tolerance: q.tolerance || 0.01,
          correctValue: String(q.answer),
          correctLabel: String(q.answer),
          explain: q.explanation || ''
        };
      });
    },

    gradeChallengeAnswer(q, userAnswer) {
      if (q.inputType === 'short_answer') {
        const chk = checkNumericMatch(userAnswer, q.targetNumber, q.tolerance);
        return {
          isCorrect: chk.valid && chk.isCorrect,
          timedOutOrEmpty: false,
          userDisplay: String(userAnswer).trim()
        };
      }
      return null;
    },

    getExportables() {
      const g = state.activeGrade;
      const bank = getBankForGrade(g);
      const items = [
        { id: `hk1_exam_g${g}`, label: `📝 Đề Cuối kỳ I — Khối ${g}`, fullName: `Đề Ôn tập Cuối kỳ I — Sinh học ${g} (KNTT)`, variantCount: 4 },
        ...(bank.CHAPTERS || []).map(ch => ({
          id: `hk1_g${g}_ch${ch.id}`,
          label: `📚 K${g} • ${ch.short}`,
          fullName: `Sinh học ${g} — ${ch.name}`,
          variantCount: 1
        }))
      ];
      getAllAvailableCustomSets().forEach(s => {
        const sg = Number(s.grade) || 12;
        items.push({ id: s.id, label: `📄 [K${sg}] ${s.title}`, fullName: s.title, variantCount: 1 });
      });
      return items;
    },

    getCurrentExportKey() {
      return state.activeSetId && state.activeSetId !== 'builtin'
        ? `review-hk1:${state.activeSetId}`
        : `review-hk1:hk1_exam_g${state.activeGrade}`;
    },

    renderWorksheetExercise,

    getGuideHtml() {
      return `
        <ul class="guide-list">
          <li><strong>Hỗ trợ 3 khối (Khối 10 • 11 • 12 KNTT):</strong> Bấm chọn khối lớp ngay trên thanh đầu chuyên đề để đổi ngân hàng câu hỏi, cấu trúc đề thi và trợ lý AI tương ứng.</li>
          <li><strong>Tùy biến cấu trúc đề theo trường:</strong> Ở tab <em>2. Thi thử & Tùy biến đề</em>, giáo viên có thể chọn mẫu sẵn hoặc tự chỉnh số câu Phần I/II/III, trọng số điểm, thời gian và lưu làm mặc định cho từng khối.</li>
          <li><strong>Đồng hồ nổi & Bảng tổng hợp đáp án:</strong> Khi làm bài thi thử, đồng hồ đếm ngược luôn hiển thị kể cả khi cuộn trang, kèm bảng tổng hợp đáp án bên phải màn hình PC giúp kiểm tra nhanh câu đã làm/chưa làm và nhảy tới câu bất kỳ.</li>
          <li><strong>Tải đề cương & Chia sẻ QR:</strong> Vào tab <em>3. Tạo đề AI (Word/PDF)</em> để nạp file Word/PDF, tách đáp án tô đỏ/gạch chân hoặc dùng Gemini AI giải tự động và xuất Link/QR chia sẻ cho học sinh.</li>
        </ul>
      `;
    }
  });
})();
