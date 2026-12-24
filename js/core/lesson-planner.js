/**
 * Xưởng Soạn Kế hoạch bài dạy (KHBD) chuẩn 2026 — Sinhhocthuvi-KNTT
 * Tuân thủ Công văn 5512/BGDĐT-GDTrH + Tích hợp Năng lực số (Thông tư 02/2025/TT-BGDĐT) + AI.
 */
window.APP_LESSON_PLANNER = (function () {
  const LS_KEY = 'sh12_lesson_plans_v1';
  const GEMINI_KEY_STORAGE = 'sh12_hub_gemini_key_v1';
  const GEMINI_MODEL_STORAGE = 'sh12_hub_gemini_model_v1';
  const DEFAULT_MODEL = 'gemini-3.5-flash-lite';

  let overlayEl = null;
  let activeTab = 'list'; // list | setup | edit | preview
  let plans = [];
  let currentPlan = null;
  let previewLayout = 'linear'; // linear | twocol
  let previewSubtab = 'khbd'; // khbd | pht | cloze | ppt | quiz
  let clozeTeacherKey = false;
  let statusMsg = '';
  let statusKind = 'info';
  let isBusy = false;

  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const CUR = () => window.APP_LESSON_CURRICULUM;
  const KIT = () => window.APP_LESSON_KIT;
  const CLOUD = () => window.APP_CLOUD;

  function loadLocal() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      plans = Array.isArray(arr) ? arr : [];
    } catch (e) {
      plans = [];
    }
  }

  function saveLocal() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(plans)); } catch (e) {}
  }

  function setStatus(msg, kind = 'info') {
    statusMsg = msg || '';
    statusKind = kind;
  }

  function getGeminiKey() {
    try { return (localStorage.getItem(GEMINI_KEY_STORAGE) || '').trim(); } catch (e) { return ''; }
  }

  function getGeminiModel() {
    try { return (localStorage.getItem(GEMINI_MODEL_STORAGE) || DEFAULT_MODEL).trim() || DEFAULT_MODEL; } catch (e) { return DEFAULT_MODEL; }
  }

  async function callGeminiText(prompt) {
    const key = getGeminiKey();
    if (!key) throw new Error('Chưa cấu hình Gemini API Key (có thể nhập tại Tab 4 AI Studio trong Chuyên đề 7).');
    const model = getGeminiModel();
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`;
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.55 }
      })
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) throw new Error((data.error && data.error.message) || `Lỗi Gemini API (${resp.status})`);
    const txt = (((data.candidates || [])[0] || {}).content || {}).parts;
    return Array.isArray(txt) ? txt.map(p => p.text || '').join('\n').trim() : '';
  }

  function buildDefaultPlan({ grade = 12, lessonId = '', title = '', periods = 2, room = 'projector', nlsLevel = 'standard', planMode = 'cv5512', school = '', dept = 'Tổ Sinh học', teacher = '', refText = '' } = {}) {
    const cur = CUR();
    const lesson = (cur && lessonId) ? cur.getLessonById(lessonId) : null;
    const g = Number(lesson ? lesson.grade : grade) || 12;
    const isStem = planMode === 'stem' || planMode === 'steam';
    const isSteam = planMode === 'steam';
    const finalTitle = title || (lesson ? lesson.title : `Bài học Sinh học ${g} (KNTT)`);
    const pCount = Math.max(1, Math.min(4, Number(periods) || (lesson ? lesson.periods : (isStem ? 3 : 2))));
    const totalMin = pCount * 45;
    const nlsCodes = lesson && lesson.nls ? [...lesson.nls] : ['1.2', '3.1'];
    if (nlsLevel === 'advanced' && !nlsCodes.includes('6.1')) nlsCodes.push('6.1');
    const nlsDesc = cur ? cur.getNlsByCodes(nlsCodes).map(n => `[${n.code}] ${n.domain}: ${n.desc}`).join('\n') : '';
    const roomText = room === 'lab'
      ? 'Phòng máy tính / Internet, máy chiếu, bộ thí nghiệm.'
      : (room === 'mobile' ? 'Máy chiếu/Tivi, điện thoại thông minh học nhóm theo quy định nhà trường.' : 'Máy tính GV, máy chiếu/Tivi, bảng phụ, mã QR học liệu số.');

    const act1Min = Math.round(totalMin * 0.12);
    const act2Min = Math.round(totalMin * 0.50);
    const act3Min = Math.round(totalMin * 0.24);
    const act4Min = Math.max(5, totalMin - act1Min - act2Min - act3Min);

    const stemActivities = (() => {
      const m1 = Math.round(totalMin * 0.10);
      const m2 = Math.round(totalMin * 0.22);
      const m3 = Math.round(totalMin * 0.20);
      const m4 = Math.round(totalMin * 0.30);
      const m5 = Math.max(5, totalMin - m1 - m2 - m3 - m4);
      const artNote = isSteam ? ' Chú trọng tính thẩm mỹ, bố cục màu sắc, khả năng truyền thông trực quan (yếu tố Art).' : '';
      return [
        {
          id: 'act_1',
          name: 'Hoạt động 1: Xác định vấn đề (Yêu cầu thiết kế sản phẩm)',
          minutes: m1,
          objective: 'HS tiếp nhận nhiệm vụ thực tiễn, hiểu rõ yêu cầu thiết kế/chế tạo sản phẩm gắn với kiến thức bài học.',
          content: `GV nêu tình huống thực tiễn liên quan đến "${finalTitle}" và giao thử thách ${isSteam ? 'STEAM' : 'STEM'}: thiết kế mô hình/sản phẩm học tập đáp ứng bộ tiêu chí định sẵn.${artNote}`,
          product: 'Bản ghi nhận nhiệm vụ thiết kế và tiêu chí đánh giá sản phẩm của từng nhóm.',
          steps: `• Chuyển giao nhiệm vụ: GV chiếu tình huống mở đầu, công bố bảng tiêu chí sản phẩm & thời hạn hoàn thành.\n• Thực hiện nhiệm vụ: HS đọc hiểu tiêu chí, thảo luận nhóm đặt câu hỏi làm rõ yêu cầu.\n• Báo cáo, thảo luận: Đại diện nhóm nhắc lại mục tiêu sản phẩm và các ràng buộc vật liệu/chi phí.\n• Kết luận, nhận định: GV chốt nhiệm vụ thiết kế và bộ tiêu chí chấm điểm Rubric.`
        },
        {
          id: 'act_2',
          name: 'Hoạt động 2: Nghiên cứu kiến thức nền & đề xuất giải pháp',
          minutes: m2,
          objective: 'HS huy động kiến thức Sinh học cốt lõi và tra cứu học liệu số/AI có kiểm chứng để đề xuất phương án chế tạo khả thi.',
          content: `Nhóm HS nghiên cứu SGK KNTT, thực hiện thí nghiệm/mô phỏng nhỏ liên quan "${finalTitle}" và đề xuất 2 ý tưởng giải pháp khả thi kèm danh mục vật liệu (ưu tiên vật liệu tái chế/giá rẻ).`,
          product: 'Bản tóm tắt kiến thức nền và phiếu đề xuất giải pháp ban đầu của nhóm.',
          steps: `• Chuyển giao nhiệm vụ: GV phát phiếu nghiên cứu kiến thức nền & hướng dẫn nguồn tra cứu tin cậy.\n• Thực hiện nhiệm vụ: HS đọc SGK, ghi chú nguyên lí khoa học áp dụng và so sánh các ý tưởng.\n• Báo cáo, thảo luận: Nhóm trình bày ngắn gọn giải pháp; các nhóm phản biện tính khả thi.\n• Kết luận, nhận định: GV chuẩn hóa kiến thức nền và định hướng cải tiến trước khi vẽ bản thiết kế.`
        },
        {
          id: 'act_3',
          name: 'Hoạt động 3: Lựa chọn giải pháp & lập bản thiết kế',
          minutes: m3,
          objective: 'HS hoàn thiện bản vẽ thiết kế chi tiết có ghi rõ kích thước, tỉ lệ, vật liệu và phân công nhiệm vụ nhóm.',
          content: `Các nhóm thống nhất 1 giải pháp tối ưu, vẽ bản thiết kế (giấy A3 hoặc Canva/sơ đồ số) có chú thích nguyên lí sinh học, số đo/tỉ lệ${isSteam ? ', phối màu & phong cách trình bày thẩm mỹ' : ''}.`,
          product: 'Bản thiết kế hoàn chỉnh (kèm dự trù vật liệu và bảng phân công thành viên).',
          steps: `• Chuyển giao nhiệm vụ: GV hướng dẫn mẫu bản vẽ kỹ thuật và tiêu chí phản biện bản thiết kế.\n• Thực hiện nhiệm vụ: HS phác thảo, tính toán kích thước/tỉ lệ và hoàn thiện bản vẽ.\n• Báo cáo, thảo luận: Các nhóm trưng bày bản thiết kế, góp ý chéo để giảm rủi ro khi chế tạo.\n• Kết luận, nhận định: GV phê duyệt bản thiết kế đủ điều kiện bước sang giai đoạn chế tạo.`
        },
        {
          id: 'act_4',
          name: 'Hoạt động 4: Chế tạo mẫu, thử nghiệm & đánh giá',
          minutes: m4,
          objective: 'HS chế tạo được sản phẩm mẫu theo đúng bản thiết kế, tiến hành thử nghiệm và ghi nhận dữ liệu điều chỉnh.',
          content: `HS chế tạo mô hình/sản phẩm, thử nghiệm theo từng tiêu chí đã đề ra và chụp ảnh/quay clip minh chứng quá trình thực hiện để rèn luyện kỹ năng số.`,
          product: 'Sản phẩm mẫu hoàn chỉnh và bảng ghi kết quả thử nghiệm/điều chỉnh.',
          steps: `• Chuyển giao nhiệm vụ: GV nhắc quy tắc an toàn khi thao tác vật liệu/dụng cụ và thời gian hoàn thiện.\n• Thực hiện nhiệm vụ: HS lắp ráp, thử nghiệm, đo đạc kết quả và sửa lỗi tại chỗ.\n• Báo cáo, thảo luận: Nhóm ghi nhận điểm đạt/chưa đạt so với bản thiết kế ban đầu.\n• Kết luận, nhận định: GV hỗ trợ kỹ thuật, ghi nhận sự sáng tạo và tinh thần hợp tác nhóm.`
        },
        {
          id: 'act_5',
          name: 'Hoạt động 5: Chia sẻ, thảo luận & điều chỉnh',
          minutes: m5,
          objective: 'HS báo cáo thuyết minh sản phẩm, vận dụng kiến thức giải thích nguyên lí và rút kinh nghiệm cải tiến.',
          content: `Triển lãm sản phẩm ${isSteam ? 'STEAM' : 'STEM'} trước lớp${isSteam ? ' (thuyết trình bằng poster/slide/infographic thẩm mỹ)' : ''}; các nhóm tự đánh giá và đánh giá chéo theo bảng Rubric.`,
          product: 'Bài thuyết trình sản phẩm, phiếu đánh giá chéo và đề xuất cải tiến phiên bản tiếp theo.',
          steps: `• Chuyển giao nhiệm vụ: GV nêu quy tắc báo cáo (3 phút/nhóm) và phát phiếu chấm Rubric.\n• Thực hiện nhiệm vụ: Đại diện nhóm trình bày, giải thích nguyên lí Sinh học & phản hồi câu hỏi.\n• Báo cáo, thảo luận: Lớp bình chọn sản phẩm sáng tạo, đúng khoa học và khả thi nhất.\n• Kết luận, nhận định: GV tổng kết, chốt lại kiến thức trọng tâm và công bố điểm nhóm/tổ.`
        }
      ];
    })();

    const stemMatrix = isStem ? {
      S: `Kiến thức Sinh học cốt lõi trong bài "${finalTitle}" (nguyên lí, cơ chế, cấu trúc – chức năng).`,
      T: `Công cụ số/mô phỏng tương tác (Sinhhocthuvi-KNTT), tra cứu nguồn chính thống & kiểm chứng AI.`,
      E: `Quy trình thiết kế kĩ thuật: xác định vấn đề → phác thảo bản vẽ → chế tạo mẫu → thử nghiệm → cải tiến.`,
      A: isSteam ? `Thẩm mỹ thiết kế sản phẩm: phối màu, tỉ lệ hài hòa, poster/infographic truyền thông trực quan.` : '',
      M: `Đo đạc kích thước, lập tỉ lệ mô hình, thống kê dữ liệu thử nghiệm và tính chi phí vật liệu tối ưu.`
    } : null;

    const productCriteria = isStem
      ? `1. Đúng nguyên lí khoa học Sinh học (40 điểm).\n2. Hoạt động/trình bày rõ ràng, dễ quan sát (25 điểm).\n3. Vật liệu an toàn, tiết kiệm, thân thiện môi trường (20 điểm).\n4. ${isSteam ? 'Tính thẩm mỹ, sáng tạo và thuyết trình truyền cảm hứng (15 điểm).' : 'Bản thiết kế đầy đủ, làm việc nhóm hiệu quả (15 điểm).'}`
      : '';

    const sgkSections = (lesson && Array.isArray(lesson.sections) && lesson.sections.length)
      ? lesson.sections.map(s => ({ ...s }))
      : [{ code: 'I', title: 'Khái niệm cơ bản' }, { code: 'II', title: 'Nội dung trọng tâm' }];
    const sgkOutlineText = sgkSections.map(s => `- ${s.code}. ${s.title}${s.summary ? `: ${s.summary}` : ''}`).join('\n');
    const sgkSteps2 = sgkSections.map(s => `- ${s.code}. ${s.title}: GV giao nhiệm vụ đọc SGK, HS thảo luận nhóm hoàn thành phiếu học tập và báo cáo.`).join('\n');
    const sgkProduct2 = sgkSections.map(s => `- Nội dung cốt lõi mục ${s.code}. ${s.title}.`).join('\n');
    const base = {
      id: `lp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      planMode,
      stemMatrix,
      productCriteria,
      sgkSections,
      sgkImages: [],
      grade: g,
      lessonId: lesson ? lesson.id : '',
      title: finalTitle,
      periods: pCount,
      room,
      nlsLevel,
      nlsCodes,
      school: school || 'Trường THPT ...',
      dept: dept || 'Tổ Sinh học',
      teacher: teacher || '',
      refText: String(refText || '').slice(0, 6000),
      updatedMs: Date.now(),
      objectives: {
        knowledge: (lesson ? lesson.yccd : 'Trình bày các kiến thức trọng tâm theo yêu cầu cần đạt của bài học.'),
        generalCompetence: '- Tự chủ và tự học: chủ động nghiên cứu sách giáo khoa, hoàn thành phiếu học tập.\n- Giao tiếp và hợp tác: trao đổi nhóm hiệu quả, lắng nghe và phản biện tích cực.\n- Giải quyết vấn đề và sáng tạo: vận dụng kiến thức giải thích hiện tượng thực tiễn.',
        bioCompetence: '- Nhận thức sinh học: trình bày, phân biệt khái niệm và cơ chế cốt lõi của bài học.\n- Tìm hiểu thế giới sống: quan sát hình ảnh, sơ đồ, số liệu và rút ra nhận xét khoa học.\n- Vận dụng kiến thức, kĩ năng đã học vào đời sống, sức khỏe, môi trường.',
        digitalCompetence: nlsDesc || '- Khai thác và kiểm chứng thông tin học liệu số.\n- Sáng tạo sản phẩm học tập số.',
        qualities: '- Chăm chỉ, trung thực trong học tập và báo cáo kết quả nhóm.\n- Trách nhiệm, tuân thủ đạo đức số và bản quyền khi khai thác học liệu.'
      },
      equipment: {
        teacher: `Sách giáo khoa, sách giáo viên Sinh học ${g}, kế hoạch bài dạy, ${roomText}\nHình ảnh, sơ đồ minh họa trích từ sách giáo khoa và bài giảng trình chiếu.`,
        student: `Sách giáo khoa Sinh học ${g}, vở ghi, phiếu học tập.\nChuẩn bị trước câu hỏi gợi mở theo yêu cầu của giáo viên.`
      },
      activities: isStem ? stemActivities : [
        {
          id: 'act_1',
          name: 'Hoạt động 1: Xác định vấn đề / Khởi động',
          minutes: act1Min,
          objective: 'Tạo hứng thú học tập, huy động kiến thức nền và dẫn dắt vào nội dung bài mới.',
          content: `HS quan sát hình ảnh hoặc tình huống thực tiễn liên quan đến "${finalTitle}" và trả lời câu hỏi gợi mở.`,
          product: 'Câu trả lời ngắn và dự đoán ban đầu của HS về vấn đề cần tìm hiểu.',
          steps: `- Chuyển giao nhiệm vụ: GV chiếu hình ảnh/tình huống và nêu câu hỏi khởi động.\n- Thực hiện nhiệm vụ: HS suy nghĩ cá nhân hoặc trao đổi cặp đôi.\n- Báo cáo, thảo luận: GV mời 2–3 HS chia sẻ ý kiến; HS khác nhận xét, bổ sung.\n- Kết luận, nhận định: GV nhận xét và dẫn dắt vào bài mới "${finalTitle}".`
        },
        {
          id: 'act_2',
          name: 'Hoạt động 2: Hình thành kiến thức mới',
          minutes: act2Min,
          objective: `HS chủ động nghiên cứu sách giáo khoa và hoàn thành các nhiệm vụ tìm hiểu ${sgkSections.map(s => `${s.code}. ${s.title}`).join('; ')}.`,
          content: `Chia lớp thành các nhóm 4–6 HS thực hiện nhiệm vụ khám phá lần lượt theo đúng đề mục sách giáo khoa:\n${sgkOutlineText}`,
          product: `Nội dung ghi bài và phiếu học tập đã hoàn thành:\n${sgkProduct2}`,
          steps: `- Chuyển giao nhiệm vụ: GV giao phiếu học tập và phân công tìm hiểu theo từng mục sách giáo khoa.\n- Thực hiện nhiệm vụ:\n${sgkSteps2}\n- Báo cáo, thảo luận: Đại diện nhóm trình bày; các nhóm khác đặt câu hỏi, phản biện.\n- Kết luận, nhận định: GV chốt lại kiến thức chuẩn xác cho từng mục.`
        },
        {
          id: 'act_3',
          name: 'Hoạt động 3: Luyện tập',
          minutes: act3Min,
          objective: 'Củng cố kiến thức trọng tâm và rèn kĩ năng vận dụng qua hệ thống câu hỏi trắc nghiệm và tự luận.',
          content: `HS giải quyết bộ câu hỏi luyện tập 4 phần (nhiều lựa chọn, đúng/sai, trả lời ngắn, tự luận) bám sát nội dung "${finalTitle}".`,
          product: 'Câu trả lời, bài giải và phần giải thích cơ sở khoa học của HS.',
          steps: `- Chuyển giao nhiệm vụ: GV phát phiếu câu hỏi hoặc trình chiếu từng câu và quy định thời gian.\n- Thực hiện nhiệm vụ: HS làm việc cá nhân, sau đó đối chiếu với bạn cùng bàn.\n- Báo cáo, thảo luận: GV mời HS trình bày đáp án và giải thích các câu khó.\n- Kết luận, nhận định: GV chuẩn hóa đáp án và khắc sâu kiến thức dễ nhầm lẫn.`
        },
        {
          id: 'act_4',
          name: 'Hoạt động 4: Vận dụng',
          minutes: act4Min,
          objective: 'Vận dụng kiến thức đã học để giải thích hiện tượng hoặc vấn đề thực tiễn tại gia đình và địa phương.',
          content: `HS thực hiện nhiệm vụ về nhà: tìm hiểu 1 ứng dụng thực tiễn liên quan đến "${finalTitle}" và trình bày ngắn gọn bằng sơ đồ hoặc bài viết.`,
          product: 'Báo cáo ngắn hoặc sản phẩm minh họa của HS nộp vào tiết học tiếp theo.',
          steps: `- Chuyển giao nhiệm vụ: GV nêu rõ yêu cầu sản phẩm, tiêu chí đánh giá và thời hạn nộp.\n- Thực hiện nhiệm vụ: HS tự tìm hiểu ngoài giờ lên lớp, có ghi rõ nguồn tư liệu.\n- Báo cáo, thảo luận: Đại diện HS trình bày sản phẩm tiêu biểu ở đầu tiết sau.\n- Kết luận, nhận định: GV nhận xét, đánh giá theo tiêu chí và động viên HS.`
        }
      ]
    };
    return base;
  }

  function auditPlan(plan) {
    if (!plan) return { score: 0, checks: [] };
    const checks = [];
    let pts = 0;
    const isStem = plan.planMode === 'stem' || plan.planMode === 'steam';
    const isSteam = plan.planMode === 'steam';
    const totalTarget = (Number(plan.periods) || 1) * 45;
    const sumMin = (plan.activities || []).reduce((s, a) => s + (Number(a.minutes) || 0), 0);

    const needActs = isStem ? 5 : 4;
    const hasActs = (plan.activities || []).length >= needActs;
    checks.push({
      ok: hasActs,
      label: hasActs
        ? `Đủ ${needActs} hoạt động chuẩn ${isStem ? 'CV 3089 (' + (isSteam ? 'STEAM' : 'STEM') + ')' : 'CV 5512'}`
        : `Cần đủ ${needActs} hoạt động chuẩn ${isStem ? 'CV 3089' : 'CV 5512'}`
    });
    if (hasActs) pts += 25;

    const allHaveAbcd = (plan.activities || []).every(a => a.objective && a.content && a.product && a.steps);
    checks.push({ ok: allHaveAbcd, label: allHaveAbcd ? 'Mọi hoạt động đủ 4 mục a/b/c/d' : 'Còn hoạt động thiếu mục a/b/c/d' });
    if (allHaveAbcd) pts += 20;

    if (isStem) {
      const m = plan.stemMatrix || {};
      const okMatrix = Boolean(m.S && m.T && m.E && m.M && (!isSteam || m.A) && String(plan.productCriteria || '').trim());
      checks.push({ ok: okMatrix, label: okMatrix ? `Đủ bảng ${isSteam ? 'S–T–E–A–M' : 'S–T–E–M'} & tiêu chí sản phẩm` : `Thiếu nội dung bảng ${isSteam ? 'S–T–E–A–M' : 'S–T–E–M'} hoặc tiêu chí sản phẩm` });
      if (okMatrix) pts += 20;
    } else {
      const allHave4Steps = (plan.activities || []).every(a => {
        const t = String(a.steps || '').toLowerCase();
        return t.includes('chuyển giao') && t.includes('thực hiện') && t.includes('báo cáo') && t.includes('kết luận');
      });
      checks.push({ ok: allHave4Steps, label: allHave4Steps ? 'Đủ 4 bước Chuyển giao → Thực hiện → Báo cáo → Kết luận' : 'Có hoạt động thiếu tên 1 trong 4 bước tổ chức' });
      if (allHave4Steps) pts += 20;
    }

    const nlsCount = (plan.nlsCodes || []).length;
    const okNls = nlsCount >= 2;
    checks.push({ ok: okNls, label: okNls ? `Đã gắn ${nlsCount} chỉ báo Năng lực số (TT 02/2025)` : 'Nên gắn tối thiểu 2 chỉ báo Năng lực số TT 02/2025' });
    if (okNls) pts += 20;

    const okTime = Math.abs(sumMin - totalTarget) <= 2;
    checks.push({ ok: okTime, label: okTime ? `Thời lượng khớp chuẩn (${sumMin}/${totalTarget} phút)` : `Thời lượng lệch (${sumMin}/${totalTarget} phút)` });
    if (okTime) pts += 15;

    return { score: pts, sumMin, totalTarget, checks };
  }

  function renderExportHtml(plan, layout) {
    const mode = layout || previewLayout || 'linear';
    const cur = CUR();
    const nlsBadges = (plan.nlsCodes || []).map(c => {
      const item = cur ? cur.getNlsByCodes([c])[0] : null;
      return item ? `[${c}] ${item.domain}` : `[${c}]`;
    }).join('; ');

    const isStem = plan.planMode === 'stem' || plan.planMode === 'steam';
    const isSteam = plan.planMode === 'steam';
    const modeTitle = isSteam ? 'KẾ HOẠCH BÀI DẠY CHỦ ĐỀ STEAM' : (isStem ? 'KẾ HOẠCH BÀI DẠY CHỦ ĐỀ STEM' : 'KẾ HOẠCH BÀI DẠY');
    const cleanBullets = str => esc(String(str || '').replace(/^•\s*/gm, '- ')).replace(/\n/g, '<br/>');
    const headerHtml = `
      <div style="border-bottom:1.5px solid #0f172a;padding-bottom:6px;margin-bottom:10px;display:flex;justify-content:space-between;font-size:13px">
        <div>
          <div style="font-weight:bold;text-transform:uppercase">${esc(plan.school || 'TRƯỜNG THPT ...')}</div>
          <div>${esc(plan.dept || 'Tổ Sinh học')}</div>
        </div>
        <div style="text-align:right">
          <div><strong>Môn:</strong> Sinh học ${plan.grade}</div>
          <div><strong>Thời lượng:</strong> ${plan.periods} tiết (${plan.periods * 45} phút)</div>
        </div>
      </div>
      <div style="text-align:center;margin:8px 0 12px">
        <div style="font-size:16px;font-weight:bold;text-transform:uppercase">${modeTitle}</div>
        <div style="font-size:15px;font-weight:bold;margin-top:4px">${esc(plan.title)}</div>
        ${plan.teacher ? `<div><em>Giáo viên: ${esc(plan.teacher)}</em></div>` : ''}
      </div>
    `;
    const lessonObj = cur && plan.lessonId ? cur.getLessonById(plan.lessonId) : null;
    const svgDiagram = (lessonObj && lessonObj.gold && lessonObj.gold.diagramFn) ? lessonObj.gold.diagramFn() : '';
    const customImgsHtml = (plan.sgkImages || []).map(src => `<div style="text-align:center;margin:8px 0"><img src="${src}" style="max-width:92%;max-height:260px;border:1px solid #cbd5e1;border-radius:6px" /></div>`).join('');
    const visualInsertHtml = (svgDiagram || customImgsHtml)
      ? `<div style="margin:8px 0;text-align:center">${customImgsHtml || svgDiagram}<div style="font-size:11.5px;color:#475569"><em>Hình minh họa: ${esc(plan.title)} (ưu tiên hình từ sách giáo khoa)</em></div></div>`
      : '';

    const nl2Html = cleanBullets;
    const stemBlockHtml = isStem && plan.stemMatrix ? `
      <h4 style="margin:12px 0 4px">PHÂN TÍCH TÍCH HỢP ${isSteam ? 'S – T – E – A – M' : 'S – T – E – M'} &amp; TIÊU CHÍ SẢN PHẨM</h4>
      <table>
        <tr><th style="width:26%;background:#f1f5f9">Yếu tố</th><th style="background:#f1f5f9">Nội dung tích hợp trong bài dạy</th></tr>
        <tr><td><strong>S — Science (Khoa học)</strong></td><td>${nl2Html(plan.stemMatrix.S || '')}</td></tr>
        <tr><td><strong>T — Technology (Công nghệ)</strong></td><td>${nl2Html(plan.stemMatrix.T || '')}</td></tr>
        <tr><td><strong>E — Engineering (Kĩ thuật)</strong></td><td>${nl2Html(plan.stemMatrix.E || '')}</td></tr>
        ${isSteam ? `<tr><td><strong>A — Art (Nghệ thuật/Thẩm mỹ)</strong></td><td>${nl2Html(plan.stemMatrix.A || '')}</td></tr>` : ''}
        <tr><td><strong>M — Mathematics (Toán học)</strong></td><td>${nl2Html(plan.stemMatrix.M || '')}</td></tr>
      </table>
      ${plan.productCriteria ? `<div style="margin-top:6px"><strong>Tiêu chí đánh giá sản phẩm mẫu:</strong><br/>${nl2Html(plan.productCriteria)}</div>` : ''}
    ` : '';
    const sec12 = `
      <h4 style="margin:10px 0 4px">I. MỤC TIÊU</h4>
      <div><strong>1. Về kiến thức:</strong><br/>${nl2Html(plan.objectives.knowledge)}</div>
      <div style="margin-top:4px"><strong>2. Về năng lực:</strong></div>
      <div style="margin-left:10px"><em>a) Năng lực chung:</em><br/>${nl2Html(plan.objectives.generalCompetence)}</div>
      <div style="margin-left:10px;margin-top:3px"><em>b) Năng lực đặc thù Sinh học:</em><br/>${nl2Html(plan.objectives.bioCompetence)}</div>
      <div style="margin-left:10px;margin-top:3px"><em>c) Năng lực số:</em><br/>${nl2Html(plan.objectives.digitalCompetence)}</div>
      <div style="margin-top:4px"><strong>3. Về phẩm chất:</strong><br/>${nl2Html(plan.objectives.qualities)}</div>
      ${stemBlockHtml}

      <h4 style="margin:12px 0 4px">II. THIẾT BỊ DẠY HỌC VÀ HỌC LIỆU</h4>
      <div><strong>1. Đối với giáo viên:</strong><br/>${nl2Html(plan.equipment.teacher)}</div>
      <div style="margin-top:4px"><strong>2. Đối với học sinh:</strong><br/>${nl2Html(plan.equipment.student)}</div>

      <h4 style="margin:12px 0 6px">III. TIẾN TRÌNH DẠY HỌC</h4>
      ${visualInsertHtml}
    `;

    const actsHtml = (plan.activities || []).map(a => {
      if (mode === 'twocol') {
        return `
          <div style="margin-top:10px">
            <strong>${esc(a.name)}</strong> <em>(${Number(a.minutes) || 0} phút)</em>
            <div><strong>a) Mục tiêu:</strong> ${nl2Html(a.objective)}</div>
            <table>
              <tr>
                <th style="width:58%;background:#f1f5f9">Hoạt động của GV – HS (Nội dung &amp; Tổ chức thực hiện)</th>
                <th style="width:42%;background:#f1f5f9">Sản phẩm dự kiến</th>
              </tr>
              <tr>
                <td>
                  <strong>b) Nội dung:</strong><br/>${nl2Html(a.content)}<br/><br/>
                  <strong>d) Tổ chức thực hiện:</strong><br/>${nl2Html(a.steps)}
                </td>
                <td><strong>c) Sản phẩm:</strong><br/>${nl2Html(a.product)}</td>
              </tr>
            </table>
          </div>
        `;
      }
      return `
        <div style="margin-top:10px">
          <div style="font-weight:bold">${esc(a.name)} <em>(${Number(a.minutes) || 0} phút)</em></div>
          <div><strong>a) Mục tiêu:</strong> ${nl2Html(a.objective)}</div>
          <div><strong>b) Nội dung:</strong> ${nl2Html(a.content)}</div>
          <div><strong>c) Sản phẩm:</strong> ${nl2Html(a.product)}</div>
          <div><strong>d) Tổ chức thực hiện:</strong><br/>${nl2Html(a.steps)}</div>
        </div>
      `;
    }).join('');

    const footerHtml = `
      <table style="border:none;margin-top:24px">
        <tr>
          <td style="border:none;text-align:center;width:50%"><strong>TỔ TRƯỞNG CHUYÊN MÔN</strong><br/><em>(Ký và ghi rõ họ tên)</em><br/><br/><br/></td>
          <td style="border:none;text-align:center;width:50%"><strong>GIÁO VIÊN BỘ MÔN</strong><br/><em>(Ký và ghi rõ họ tên)</em><br/><br/><br/>${esc(plan.teacher || '')}</td>
        </tr>
      </table>
    `;

    return `${headerHtml}${sec12}${actsHtml}${footerHtml}`;
  }

  function exportDocxFile(plan) {
    const inner = renderExportHtml(plan, previewLayout);
    const fullHtml = `<!DOCTYPE html><html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>${esc(plan.title)}</title><style>body{font-family:"Times New Roman",serif;font-size:13pt;line-height:1.45;}table{border-collapse:collapse;width:100%;}th,td{border:1px solid #333;padding:6px;vertical-align:top;}</style></head><body>${inner}</body></html>`;
    const blob = new Blob(['\ufeff' + fullHtml], { type: 'application/msword;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `KHBD-${plan.grade}-${String(plan.title).replace(/[^a-zA-Z0-9À-ỹ]+/g, '-').slice(0, 40)}.doc`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  function printPdf(plan) {
    const inner = renderExportHtml(plan, previewLayout);
    const win = window.open('', '_blank');
    if (!win) { alert('Vui lòng cho phép mở cửa sổ mới để in PDF.'); return; }
    win.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(plan.title)}</title><style>body{font-family:"Times New Roman",serif;font-size:13.5px;line-height:1.48;margin:18mm;}table{border-collapse:collapse;width:100%;}th,td{border:1px solid #334155;padding:6px;vertical-align:top;}@media print{body{margin:12mm;}}</style></head><body>${inner}<script>window.onload=function(){window.print();}</script></body></html>`);
    win.document.close();
  }

  function upsertCurrentPlan() {
    if (!currentPlan) return;
    currentPlan.updatedMs = Date.now();
    const idx = plans.findIndex(p => p.id === currentPlan.id);
    if (idx >= 0) plans[idx] = currentPlan;
    else plans.unshift(currentPlan);
    saveLocal();
  }

  async function syncToCloud() {
    upsertCurrentPlan();
    const c = CLOUD();
    if (!c || !c.isReady() || !c.saveLessonPlansData) {
      setStatus('💻 Đã lưu trên máy (Local). Đăng nhập Giáo viên để đồng bộ Cloud.', 'info');
      render();
      return;
    }
    isBusy = true; render();
    const res = await c.saveLessonPlansData(plans);
    isBusy = false;
    setStatus(res.ok ? '☁️ Đã đồng bộ danh sách KHBD lên Firebase Cloud!' : `❌ ${res.error || 'Lỗi đồng bộ Cloud'}`, res.ok ? 'success' : 'error');
    render();
  }

  async function loadFromCloud() {
    const c = CLOUD();
    if (!c || !c.isReady() || !c.loadLessonPlansData) return;
    const res = await c.loadLessonPlansData();
    if (res.ok && Array.isArray(res.data) && res.data.length) {
      const byId = new Map();
      [...plans, ...res.data].forEach(p => {
        if (!p || !p.id) return;
        const prev = byId.get(p.id);
        if (!prev || Number(p.updatedMs || 0) >= Number(prev.updatedMs || 0)) byId.set(p.id, p);
      });
      plans = Array.from(byId.values()).sort((a, b) => Number(b.updatedMs || 0) - Number(a.updatedMs || 0));
      saveLocal();
      render();
    }
  }

  async function aiEnhanceActivity(actIdx, mode) {
    if (!currentPlan || !currentPlan.activities[actIdx]) return;
    const act = currentPlan.activities[actIdx];
    isBusy = true;
    setStatus(`⏳ AI Gemini đang xử lý "${act.name}"...`, 'info');
    render();
    try {
      const cur = CUR();
      const nlsList = (cur ? cur.getNlsByCodes(currentPlan.nlsCodes) : []).map(n => `[${n.code}] ${n.domain}`).join(', ');
      const taskNote = mode === 'nls'
        ? 'Tăng cường hoạt động ứng dụng Năng lực số (Thông tư 02/2025) và gợi ý 1 câu lệnh Prompt AI + yêu cầu HS kiểm chứng chéo với SGK KNTT.'
        : 'Viết lại sinh động, súc tích, thực tế lớp học Việt Nam, đảm bảo đủ 4 bước Chuyển giao – Thực hiện – Báo cáo, thảo luận – Kết luận, nhận định.';
      const prompt = `Bạn là chuyên gia sư phạm Sinh học THPT (sách Kết nối tri thức với cuộc sống).
Hãy hoàn thiện hoạt động trong Kế hoạch bài dạy chuẩn Công văn 5512:
- Bài dạy: ${currentPlan.title} (Sinh học ${currentPlan.grade})
- Hoạt động: ${act.name} (${act.minutes} phút)
- Chỉ báo Năng lực số TT 02/2025: ${nlsList || '1.2, 3.1'}
- Nội dung hiện tại: ${act.content}
Yêu cầu: ${taskNote}
CHỈ trả về đúng JSON hợp lệ (không markdown): {"objective":"...","content":"...","product":"...","steps":"• Chuyển giao nhiệm vụ: ...\\n• Thực hiện nhiệm vụ: ...\\n• Báo cáo, thảo luận: ...\\n• Kết luận, nhận định: ..."}`;
      const raw = await callGeminiText(prompt);
      const cleanJson = raw.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
      const parsed = JSON.parse(cleanJson);
      if (parsed.objective) act.objective = String(parsed.objective).trim();
      if (parsed.content) act.content = String(parsed.content).trim();
      if (parsed.product) act.product = String(parsed.product).trim();
      if (parsed.steps) act.steps = String(parsed.steps).trim();
      upsertCurrentPlan();
      setStatus(`✨ Đã cập nhật "${act.name}" bằng Gemini AI!`, 'success');
    } catch (err) {
      setStatus(`⚠️ ${err.message || 'Không gọi được AI.'}`, 'error');
    } finally {
      isBusy = false;
      render();
    }
  }

  async function aiGenerateWholePlan() {
    if (!currentPlan) return;
    isBusy = true;
    setStatus('⏳ AI Gemini đang biên soạn trọn bộ KHBD chuẩn CV 5512 + TT 02/2025...', 'info');
    render();
    try {
      const cur = CUR();
      const nlsList = (cur ? cur.getNlsByCodes(currentPlan.nlsCodes) : []).map(n => `[${n.code}] ${n.domain}: ${n.desc}`).join('\n');
      const isStem = currentPlan.planMode === 'stem' || currentPlan.planMode === 'steam';
      const isSteam = currentPlan.planMode === 'steam';
      const modeSpec = isStem
        ? `Mô hình ${isSteam ? 'STEAM' : 'STEM'} chuẩn Công văn 3089/BGDĐT-GDTrH (5 hoạt động thiết kế kĩ thuật${isSteam ? ' + yếu tố Nghệ thuật/Thẩm mỹ Art' : ''})`
        : 'Chuẩn Công văn 5512/BGDĐT-GDTrH (4 hoạt động)';
      const prompt = `Bạn là chuyên gia Sinh học THPT (bộ Kết nối tri thức với cuộc sống). Hãy soạn Kế hoạch bài dạy theo ${modeSpec} tích hợp Thông tư 02/2025/TT-BGDĐT (Khung Năng lực số) cho:
- Tên bài: ${currentPlan.title} (Sinh học ${currentPlan.grade})
- Số tiết: ${currentPlan.periods} tiết (${currentPlan.periods * 45} phút)
- Yêu cầu cần đạt: ${currentPlan.objectives.knowledge}
- Chỉ báo Năng lực số: ${nlsList}
${currentPlan.refText ? `- Tài liệu/giáo án cũ tham khảo:\n${currentPlan.refText.slice(0, 3000)}` : ''}
CHỈ trả về đúng JSON hợp lệ (không giải thích ngoài JSON):
{
  "knowledge": "...",
  "digitalCompetence": "...",
  "activities": [
    {"name":"Hoạt động 1: Xác định vấn đề / Khởi động","minutes":5,"objective":"...","content":"...","product":"...","steps":"• Chuyển giao nhiệm vụ: ...\\n• Thực hiện nhiệm vụ: ...\\n• Báo cáo, thảo luận: ...\\n• Kết luận, nhận định: ..."},
    {"name":"Hoạt động 2: Hình thành kiến thức mới","minutes":23,"objective":"...","content":"...","product":"...","steps":"..."},
    {"name":"Hoạt động 3: Luyện tập","minutes":11,"objective":"...","content":"...","product":"...","steps":"..."},
    {"name":"Hoạt động 4: Vận dụng","minutes":6,"objective":"...","content":"...","product":"...","steps":"..."}
  ]
}`;
      const raw = await callGeminiText(prompt);
      const cleanJson = raw.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
      const parsed = JSON.parse(cleanJson);
      if (parsed.knowledge) currentPlan.objectives.knowledge = String(parsed.knowledge).trim();
      if (parsed.digitalCompetence) currentPlan.objectives.digitalCompetence = String(parsed.digitalCompetence).trim();
      if (Array.isArray(parsed.activities) && parsed.activities.length >= 4) {
        currentPlan.activities = parsed.activities.slice(0, 6).map((a, idx) => ({
          id: `act_${idx + 1}`,
          name: String(a.name || `Hoạt động ${idx + 1}`),
          minutes: Number(a.minutes) || 10,
          objective: String(a.objective || ''),
          content: String(a.content || ''),
          product: String(a.product || ''),
          steps: String(a.steps || '')
        }));
      }
      upsertCurrentPlan();
      activeTab = 'edit';
      setStatus('✨ Đã biên soạn xong KHBD chuẩn 2026! Thầy/cô rà soát và tinh chỉnh từng khối bên dưới.', 'success');
    } catch (err) {
      setStatus(`⚠️ ${err.message || 'Chưa gọi được Gemini — bạn vẫn có thể dùng khung mẫu chuẩn 5512 sẵn có.'}`, 'error');
      activeTab = 'edit';
    } finally {
      isBusy = false;
      render();
    }
  }

  function ensureOverlay() {
    if (overlayEl) return;
    overlayEl = document.createElement('div');
    overlayEl.id = 'lp-overlay';
    overlayEl.className = 'lp-overlay hidden';
    document.body.appendChild(overlayEl);
  }

  function render() {
    ensureOverlay();
    const cur = CUR();
    const statusHtml = statusMsg ? `<div class="feedback-box ${statusKind}" style="margin-bottom:10px">${esc(statusMsg)}</div>` : '';

    let bodyHtml = '';
    if (activeTab === 'list') {
      bodyHtml = `
        <div class="lp-shell">
          ${statusHtml}
          <div class="lp-card" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
            <div>
              <h3 style="margin:0">📘 Thư viện Kế hoạch bài dạy (KHBD) chuẩn 2026</h3>
              <div style="font-size:0.84rem;color:#475569;margin-top:2px">Chuẩn Công văn 5512/BGDĐT-GDTrH + Khung Năng lực số Thông tư 02/2025/TT-BGDĐT.</div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" class="small-btn primary-outline" id="lp-btn-sync">☁️ Đồng bộ Cloud</button>
              <button type="button" class="ctrl-btn export-primary" id="lp-btn-new">➕ Tạo KHBD mới</button>
            </div>
          </div>
          ${plans.length ? `
            <div class="lp-plan-grid">
              ${plans.map(p => {
                const aud = auditPlan(p);
                return `
                  <div class="lp-plan-item">
                    <div style="display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap">
                      <span class="badge purple">Sinh ${p.grade}</span>
                      <span class="badge ${p.planMode === 'steam' ? 'amber' : (p.planMode === 'stem' ? 'blue' : 'green')}">${p.planMode === 'steam' ? '🎨 STEAM' : (p.planMode === 'stem' ? '🧪 STEM' : '📘 CV 5512')}</span>
                      <span class="badge ${aud.score >= 85 ? 'green' : 'amber'}">Chuẩn ${aud.score}/100</span>
                    </div>
                    <strong style="font-size:0.95rem">${esc(p.title)}</strong>
                    <div style="font-size:0.8rem;color:#475569">${p.periods} tiết (${p.periods * 45}p) • ${(p.nlsCodes || []).length} chỉ báo NLS</div>
                    <div class="lp-plan-item-actions">
                      <button type="button" class="small-btn primary-outline" data-lp-open="${esc(p.id)}">✏️ Mở sửa</button>
                      <button type="button" class="small-btn accent-outline" data-lp-preview="${esc(p.id)}">👁️ Xem / Xuất</button>
                      <button type="button" class="small-btn danger-outline" data-lp-del="${esc(p.id)}" title="Xóa giáo án">🗑️</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          ` : `
            <div class="lp-card" style="text-align:center;padding:30px">
              <div style="font-size:2rem;margin-bottom:6px">📘</div>
              <strong>Chưa có Kế hoạch bài dạy nào.</strong>
              <p class="helper-text">Bấm <strong>"➕ Tạo KHBD mới"</strong> để khởi tạo nhanh từ mục lục SGK Sinh học 10/11/12 (Kết nối tri thức)!</p>
            </div>
          `}
        </div>
      `;
    } else if (activeTab === 'setup') {
      const gSel = Number((currentPlan && currentPlan.grade) || 12);
      const lessons = cur ? cur.listLessons(gSel) : [];
      bodyHtml = `
        <div class="lp-shell">
          ${statusHtml}
          <div class="lp-card">
            <h3 style="margin:0 0 10px">Bước 1: Khởi tạo Kế hoạch bài dạy (chuẩn 2026)</h3>
            <div class="lp-grid-3">
              <label class="lp-field">Khối lớp
                <select id="lp-su-grade">
                  ${[10, 11, 12].map(g => `<option value="${g}" ${gSel === g ? 'selected' : ''}>Sinh học ${g} (KNTT)</option>`).join('')}
                </select>
              </label>
              <label class="lp-field">Chọn bài từ mục lục SGK KNTT
                <select id="lp-su-lesson">
                  <option value="">-- Tự nhập tên bài khác --</option>
                  ${lessons.map(l => `<option value="${esc(l.id)}">${esc(l.title)}</option>`).join('')}
                </select>
              </label>
              <label class="lp-field">Số tiết thực hiện
                <select id="lp-su-periods">
                  <option value="1">1 tiết (45 phút)</option>
                  <option value="2" selected>2 tiết (90 phút)</option>
                  <option value="3">3 tiết (135 phút)</option>
                </select>
              </label>
            </div>
            <div class="lp-grid-2">
              <label class="lp-field">Mô hình bài dạy (áp dụng 2026)
                <select id="lp-su-mode">
                  <option value="cv5512">📘 Chuẩn CV 5512 (4 hoạt động)</option>
                  <option value="stem">🧪 Chủ đề STEM — CV 3089 (5 hoạt động + S-T-E-M)</option>
                  <option value="steam">🎨 Chủ đề STEAM — CV 3089 (5 hoạt động + S-T-E-A-M)</option>
                </select>
              </label>
              <label class="lp-field">Điều kiện phòng học
                <select id="lp-su-room">
                  <option value="projector">Máy chiếu / Tivi + Internet GV</option>
                  <option value="mobile">HS có điện thoại thông minh (nhóm)</option>
                  <option value="lab">Phòng máy tính / Thực hành</option>
                </select>
              </label>
            </div>
            <label class="lp-field">Tên bài dạy
              <input type="text" id="lp-su-title" placeholder="VD: Bài 1: DNA và cơ chế tái bản DNA" value="${esc(lessons[0] ? lessons[0].title : '')}" />
            </label>
            <div class="lp-grid-3">
              <label class="lp-field">Tên trường / Đơn vị
                <input type="text" id="lp-su-school" value="Trường THPT ..." />
              </label>
              <label class="lp-field">Tổ chuyên môn
                <input type="text" id="lp-su-dept" value="Tổ Sinh học" />
              </label>
              <label class="lp-field">Giáo viên biên soạn
                <input type="text" id="lp-su-teacher" placeholder="Họ và tên GV" />
              </label>
            </div>
            <label class="lp-field">Dán nội dung giáo án cũ hoặc tài liệu tham khảo (tùy chọn — để AI nâng cấp lên chuẩn 2026)
              <textarea id="lp-su-ref" rows="3" placeholder="Không bắt buộc. Dán nhanh giáo án cũ hoặc ghi chú riêng của trường..."></textarea>
            </label>
            <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;margin-top:8px">
              <button type="button" class="small-btn" id="lp-su-cancel">← Quay lại</button>
              <button type="button" class="small-btn primary-outline" id="lp-su-create-tpl">📋 Tạo khung chuẩn 5512 (Nhanh)</button>
              <button type="button" class="ctrl-btn export-primary" id="lp-su-create-ai" ${isBusy ? 'disabled' : ''}>✨ Tạo &amp; Soạn bằng Gemini AI</button>
            </div>
          </div>
        </div>
      `;
    } else if (activeTab === 'edit' && currentPlan) {
      const aud = auditPlan(currentPlan);
      const nlsAll = cur ? cur.NLS_FRAMEWORK : [];
      bodyHtml = `
        <div class="lp-shell">
          ${statusHtml}
          <div class="lp-editor-layout">
            <aside class="lp-sidebar">
              <div class="lp-score-ring">
                <div style="font-size:0.78rem;color:#475569;font-weight:700">ĐIỂM KIỂM ĐỊNH 2026</div>
                <div class="lp-score-num" style="color:${aud.score >= 85 ? '#15803d' : '#b45309'}">${aud.score}/100</div>
                <div style="font-size:0.76rem;color:#64748b">Tổng: ${aud.sumMin}/${aud.totalTarget} phút</div>
              </div>
              <div style="margin-bottom:10px">
                ${aud.checks.map(c => `<div class="lp-check-item ${c.ok ? 'ok' : 'warn'}"><span>${c.ok ? '✅' : '⚠️'}</span><span>${esc(c.label)}</span></div>`).join('')}
              </div>
              <div style="display:grid;gap:6px">
                <button type="button" class="ctrl-btn export-primary" id="lp-ed-ai-all" style="justify-content:center" ${isBusy ? 'disabled' : ''}>✨ AI soạn trọn bài</button>
                <button type="button" class="small-btn primary-outline" id="lp-ed-save" style="justify-content:center">💾 Lưu &amp; Đồng bộ</button>
                <button type="button" class="small-btn accent-outline" id="lp-ed-to-preview" style="justify-content:center">👁️ Xem trước &amp; Xuất Word</button>
              </div>
            </aside>

            <div>
              <div class="lp-card">
                <div class="lp-grid-2">
                  <label class="lp-field">Tên bài dạy
                    <input type="text" id="lp-ed-title" value="${esc(currentPlan.title)}" />
                  </label>
                  <label class="lp-field">Số tiết
                    <input type="number" id="lp-ed-periods" min="1" max="6" value="${currentPlan.periods}" />
                  </label>
                </div>
                <div style="font-size:0.82rem;font-weight:700;color:#1e293b;margin-top:4px">Chỉ báo Năng lực số (Thông tư 02/2025/TT-BGDĐT — bấm để bật/tắt):</div>
                <div class="lp-nls-chips">
                  ${nlsAll.map(n => {
                    const on = (currentPlan.nlsCodes || []).includes(n.code);
                    return `<button type="button" class="lp-nls-chip ${on ? 'active' : ''}" data-lp-nls="${esc(n.code)}" title="${esc(n.desc)}">${on ? '✓ ' : ''}${esc(n.code)} ${esc(n.domain)}</button>`;
                  }).join('')}
                </div>
              </div>

              <div class="lp-card">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">
                  <strong style="font-size:0.86rem">🖼️ Hình ảnh minh họa từ Sách giáo khoa (dùng chung cho KHBD, PHT &amp; Slide PowerPoint)</strong>
                  <label class="small-btn primary-outline" style="cursor:pointer">
                    ➕ Chọn ảnh SGK
                    <input type="file" id="lp-ed-img-file" accept="image/*" style="display:none" />
                  </label>
                </div>
                <div id="lp-ed-img-paste" tabindex="0" style="border:1.5px dashed #94a3b8;border-radius:10px;padding:8px 12px;font-size:0.8rem;color:#475569;background:#f8fafc;cursor:pointer">
                  Bấm vào đây rồi nhấn <strong>Ctrl+V</strong> để dán ảnh chụp trực tiếp từ SGK PDF/Word (tự nhúng vào KHBD, PHT &amp; Slide!).
                </div>
                ${(currentPlan.sgkImages && currentPlan.sgkImages.length) ? `
                  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
                    ${currentPlan.sgkImages.map((src, i) => `
                      <div style="position:relative;border:1px solid #cbd5e1;border-radius:8px;padding:4px;background:#fff">
                        <img src="${src}" style="height:68px;max-width:140px;object-fit:contain;display:block" />
                        <button type="button" data-lp-del-img="${i}" style="position:absolute;top:-6px;right:-6px;border:none;background:#dc2626;color:#fff;border-radius:999px;width:20px;height:20px;cursor:pointer;font-size:11px">✕</button>
                      </div>
                    `).join('')}
                  </div>
                ` : ''}
              </div>

              <div class="lp-card">
                <h4 style="margin:0 0 8px">I. Mục tiêu &amp; II. Thiết bị dạy học</h4>
                <label class="lp-field">1. Kiến thức (YCCĐ)
                  <textarea id="lp-obj-know" rows="2">${esc(currentPlan.objectives.knowledge)}</textarea>
                </label>
                <label class="lp-field">2c. Năng lực số (Thông tư 02/2025)
                  <textarea id="lp-obj-nls" rows="2">${esc(currentPlan.objectives.digitalCompetence)}</textarea>
                </label>
                <label class="lp-field">3. Phẩm chất &amp; đạo đức số
                  <textarea id="lp-obj-qual" rows="2">${esc(currentPlan.objectives.qualities)}</textarea>
                </label>
                <label class="lp-field">Thiết bị dạy học &amp; Học liệu số (GV)
                  <textarea id="lp-eq-gv" rows="2">${esc(currentPlan.equipment.teacher)}</textarea>
                </label>
              </div>

              ${(currentPlan.planMode === 'stem' || currentPlan.planMode === 'steam') ? `
                <div class="lp-card" style="border-color:#2563eb;background:#f8fafc">
                  <h4 style="margin:0 0 8px">${currentPlan.planMode === 'steam' ? '🎨 Phân tích tích hợp S – T – E – A – M &amp; Tiêu chí sản phẩm (CV 3089)' : '🧪 Phân tích tích hợp S – T – E – M &amp; Tiêu chí sản phẩm (CV 3089)'}</h4>
                  <div class="lp-grid-2">
                    <label class="lp-field">S — Science (Khoa học)<textarea data-lp-stem="S" rows="2">${esc((currentPlan.stemMatrix && currentPlan.stemMatrix.S) || '')}</textarea></label>
                    <label class="lp-field">T — Technology (Công nghệ)<textarea data-lp-stem="T" rows="2">${esc((currentPlan.stemMatrix && currentPlan.stemMatrix.T) || '')}</textarea></label>
                    <label class="lp-field">E — Engineering (Kĩ thuật)<textarea data-lp-stem="E" rows="2">${esc((currentPlan.stemMatrix && currentPlan.stemMatrix.E) || '')}</textarea></label>
                    ${currentPlan.planMode === 'steam' ? `<label class="lp-field">A — Art (Nghệ thuật / Thẩm mỹ)<textarea data-lp-stem="A" rows="2">${esc((currentPlan.stemMatrix && currentPlan.stemMatrix.A) || '')}</textarea></label>` : ''}
                    <label class="lp-field">M — Mathematics (Toán học)<textarea data-lp-stem="M" rows="2">${esc((currentPlan.stemMatrix && currentPlan.stemMatrix.M) || '')}</textarea></label>
                  </div>
                  <label class="lp-field">Tiêu chí đánh giá sản phẩm mẫu<textarea id="lp-stem-criteria" rows="3">${esc(currentPlan.productCriteria || '')}</textarea></label>
                </div>
              ` : ''}

              ${(currentPlan.activities || []).map((a, idx) => `
                <div class="lp-act-card">
                  <div class="lp-act-head">
                    <strong style="color:#0f172a">${esc(a.name)}</strong>
                    <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
                      <label style="font-size:0.8rem;display:inline-flex;align-items:center;gap:4px">Phút:
                        <input type="number" data-lp-act-min="${idx}" value="${Number(a.minutes) || 0}" min="1" max="120" style="width:62px;padding:3px 6px;border:1px solid #cbd5e1;border-radius:6px" />
                      </label>
                      <button type="button" class="small-btn" data-lp-ai-act="${idx}" data-lp-ai-mode="rewrite" ${isBusy ? 'disabled' : ''}>✨ Viết lại</button>
                      <button type="button" class="small-btn primary-outline" data-lp-ai-act="${idx}" data-lp-ai-mode="nls" ${isBusy ? 'disabled' : ''}>💻 Tăng NLS/AI</button>
                    </div>
                  </div>
                  <label class="lp-field">a) Mục tiêu <textarea data-lp-act-f="objective" data-lp-act-i="${idx}" rows="2">${esc(a.objective)}</textarea></label>
                  <label class="lp-field">b) Nội dung <textarea data-lp-act-f="content" data-lp-act-i="${idx}" rows="2">${esc(a.content)}</textarea></label>
                  <label class="lp-field">c) Sản phẩm <textarea data-lp-act-f="product" data-lp-act-i="${idx}" rows="2">${esc(a.product)}</textarea></label>
                  <label class="lp-field">d) Tổ chức thực hiện (4 bước) <textarea data-lp-act-f="steps" data-lp-act-i="${idx}" rows="4">${esc(a.steps)}</textarea></label>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;
    } else if (activeTab === 'preview' && currentPlan) {
      const kit = KIT();
      const exportCustomHtml = (html, fileSuffix) => {
        const fullHtml = `<!DOCTYPE html><html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>${esc(currentPlan.title)}</title><style>body{font-family:"Times New Roman",serif;font-size:13pt;line-height:1.45;}table{border-collapse:collapse;width:100%;}th,td{border:1px solid #333;padding:6px;vertical-align:top;}</style></head><body>${html}</body></html>`;
        const blob = new Blob(['\ufeff' + fullHtml], { type: 'application/msword;charset=utf-8' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `${fileSuffix}-${currentPlan.grade}-${String(currentPlan.title).replace(/[^a-zA-Z0-9À-ỹ]+/g, '-').slice(0, 32)}.doc`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      };
      const printCustomHtml = html => {
        const win = window.open('', '_blank');
        if (!win) { alert('Vui lòng cho phép mở cửa sổ mới để in PDF.'); return; }
        win.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(currentPlan.title)}</title><style>body{font-family:"Times New Roman",serif;font-size:13.5px;line-height:1.48;margin:18mm;}table{border-collapse:collapse;width:100%;}th,td{border:1px solid #334155;padding:6px;vertical-align:top;}@media print{body{margin:12mm;}}</style></head><body>${html}<script>window.onload=function(){window.print();}</script></body></html>`);
        win.document.close();
      };
      window.__LP_EXPORT_CUSTOM__ = exportCustomHtml;
      window.__LP_PRINT_CUSTOM__ = printCustomHtml;

      let subHtml = '';
      if (previewSubtab === 'khbd') {
        subHtml = `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px">
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" class="small-btn ${previewLayout === 'linear' ? 'primary-outline' : ''}" id="lp-pv-linear">📄 Dạng Tuyến tính (CV 5512)</button>
              <button type="button" class="small-btn ${previewLayout === 'twocol' ? 'primary-outline' : ''}" id="lp-pv-twocol">📑 Dạng 2 cột (GV–HS | Sản phẩm)</button>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" class="small-btn" id="lp-pv-journal">📓 Ghi Nhật ký dạy học</button>
              <button type="button" class="small-btn accent-outline" id="lp-pv-pdf">🖨️ In / PDF A4</button>
              <button type="button" class="ctrl-btn export-primary" id="lp-pv-docx">📥 Tải Word (.doc)</button>
            </div>
          </div>
          <div class="lp-preview-sheet">${renderExportHtml(currentPlan, previewLayout)}</div>
        `;
      } else if (previewSubtab === 'pht' && kit) {
        const phtHtml = kit.renderPhtAndRubricHtml(currentPlan);
        subHtml = `
          <div style="display:flex;justify-content:flex-end;gap:6px;flex-wrap:wrap;margin-bottom:10px">
            <button type="button" class="small-btn accent-outline" id="lp-pht-pdf">🖨️ In PHT &amp; Rubric</button>
            <button type="button" class="ctrl-btn export-primary" id="lp-pht-docx">📥 Tải Word PHT &amp; Rubric</button>
          </div>
          <div class="lp-preview-sheet">${phtHtml}</div>
        `;
      } else if (previewSubtab === 'cloze' && kit) {
        const clozeHtml = kit.renderClozeNotesHtml(currentPlan, clozeTeacherKey);
        subHtml = `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px">
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" class="small-btn ${!clozeTeacherKey ? 'primary-outline' : ''}" id="lp-clz-hs">👨‍🎓 Bản Học sinh (Điền khuyết)</button>
              <button type="button" class="small-btn ${clozeTeacherKey ? 'primary-outline' : ''}" id="lp-clz-gv">👩‍🏫 Bản Giáo viên (Đáp án)</button>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" class="small-btn accent-outline" id="lp-clz-pdf">🖨️ In / PDF</button>
              <button type="button" class="ctrl-btn export-primary" id="lp-clz-docx">📥 Tải Word Vở ghi</button>
            </div>
          </div>
          <div class="lp-preview-sheet">${clozeHtml}</div>
        `;
      } else if (previewSubtab === 'ppt' && kit) {
        const slides = kit.buildSlides(currentPlan);
        subHtml = `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px">
            <strong>📊 Dàn bài giảng PowerPoint (${slides.length} slide • tỉ lệ 16:9)</strong>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" class="small-btn primary-outline" id="lp-ppt-show">📽️ Chiếu ngay trên web</button>
              <button type="button" class="ctrl-btn export-primary" id="lp-ppt-export">📥 Xuất PowerPoint (.pptx)</button>
            </div>
          </div>
          <div class="lp-plan-grid">
            ${slides.map((sl, i) => `
              <div class="lp-plan-item" style="border-top:4px solid ${i === 0 ? '#f59e0b' : '#1d4ed8'}">
                <span class="badge blue" style="align-self:flex-start">Slide ${i + 1}</span>
                <strong style="font-size:0.92rem">${esc(sl.title)}</strong>
                ${sl.subtitle ? `<div style="font-size:0.78rem;color:#475569">${esc(sl.subtitle)}</div>` : ''}
                <ul style="margin:4px 0 0;padding-left:18px;font-size:0.8rem;color:#334155">
                  ${sl.bullets.map(b => `<li>${esc(b)}</li>`).join('')}
                </ul>
              </div>
            `).join('')}
          </div>
        `;
      } else if (previewSubtab === 'quiz' && kit) {
        if (!Array.isArray(currentPlan.generatedQuestions) || !currentPlan.generatedQuestions.length) {
          currentPlan.generatedQuestions = kit.buildDefaultQuestions(currentPlan);
          upsertCurrentPlan();
        }
        const qs = currentPlan.generatedQuestions;
        const appCnt = qs.filter(q => q.approved !== false).length;
        const countBy = type => {
          const arr = qs.filter(q => q.type === type);
          const c = { nb: 0, th: 0, vd: 0, vdc: 0 };
          arr.forEach(q => { const k = String(q.level || 'th').toLowerCase(); if (c[k] !== undefined) c[k] += 1; });
          return { total: arr.length, ...c };
        };
        const mcqC = countBy('mcq');
        const shortC = countBy('short');
        const essayC = countBy('essay');
        const typeLabel = t => t === 'mcq' ? 'Phần I • TN 4 lựa chọn' : (t === 'tf' ? 'Phần II • Đúng / Sai' : (t === 'short' ? 'Phần III • Trả lời ngắn' : 'Phần IV • Tự luận'));
        subHtml = `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
            <strong>❓ Thẩm định câu hỏi 4 phần (${appCnt}/${qs.length} câu đã chọn)</strong>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" class="small-btn primary-outline" id="lp-qz-ai" ${isBusy ? 'disabled' : ''}>✨ AI sinh đủ bộ 4:3:2:1</button>
              <button type="button" class="ctrl-btn export-primary" id="lp-qz-push">☁️ Đẩy câu đã duyệt vào Kho GV</button>
            </div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;font-size:0.78rem">
            <span class="badge blue">TN (${mcqC.total}): ${mcqC.nb} NB • ${mcqC.th} TH • ${mcqC.vd} VD • ${mcqC.vdc} VDC</span>
            <span class="badge green">Trả lời ngắn (${shortC.total}): ${shortC.nb} NB • ${shortC.th} TH • ${shortC.vd} VD • ${shortC.vdc} VDC</span>
            <span class="badge purple">Tự luận (${essayC.total}): ${essayC.nb} NB • ${essayC.th} TH • ${essayC.vd} VD • ${essayC.vdc} VDC</span>
          </div>
          <div style="display:grid;gap:8px">
            ${qs.map((q, i) => `
              <div class="lp-card" style="margin:0;border-left:4px solid ${q.approved !== false ? '#16a34a' : '#94a3b8'};opacity:${q.approved !== false ? 1 : 0.68}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">
                  <label style="display:inline-flex;align-items:center;gap:6px;font-weight:700;cursor:pointer">
                    <input type="checkbox" data-lp-qz-chk="${i}" ${q.approved !== false ? 'checked' : ''} />
                    <span>Câu ${i + 1} — ${typeLabel(q.type)}</span>
                  </label>
                  <span class="badge purple">${String(q.level || 'th').toUpperCase()}</span>
                </div>
                <textarea data-lp-qz-txt="${i}" rows="2" style="width:100%;border:1px solid #cbd5e1;border-radius:8px;padding:6px 8px;font-family:inherit;font-size:0.86rem">${esc(q.question || '')}</textarea>
                ${Array.isArray(q.options) ? `<div style="font-size:0.82rem;color:#334155;margin-top:4px">${q.options.map((o, oi) => `<span style="display:inline-block;margin-right:12px;${oi === q.answer ? 'color:#15803d;font-weight:700' : ''}">${['A', 'B', 'C', 'D'][oi]}. ${esc(o)}</span>`).join('')}</div>` : ''}
                ${Array.isArray(q.statements) ? `<div style="font-size:0.82rem;color:#334155;margin-top:4px">${q.statements.map(st => `<div><strong>${st.label})</strong> ${esc(st.text)} — <em style="color:${st.answer ? '#15803d' : '#b91c1c'}">${st.answer ? 'Đúng' : 'Sai'}</em></div>`).join('')}</div>` : ''}
                ${q.type === 'short' ? `<div style="font-size:0.82rem;color:#15803d;margin-top:4px"><strong>Đáp án đúng:</strong> ${esc(q.answer || '')}</div>` : ''}
                ${q.explanation ? `<div style="font-size:0.79rem;color:#475569;margin-top:4px">💡 ${esc(q.explanation)}</div>` : ''}
              </div>
            `).join('')}
          </div>
        `;
      }

      bodyHtml = `
        <div class="lp-shell">
          ${statusHtml}
          <div class="lp-card" style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding:10px 12px">
            <button type="button" class="small-btn ${previewSubtab === 'khbd' ? 'primary-outline' : ''}" data-lp-pvtab="khbd">📘 KHBD</button>
            <button type="button" class="small-btn ${previewSubtab === 'pht' ? 'primary-outline' : ''}" data-lp-pvtab="pht">📋 PHT &amp; Rubric</button>
            <button type="button" class="small-btn ${previewSubtab === 'cloze' ? 'primary-outline' : ''}" data-lp-pvtab="cloze">📒 Vở ghi điền khuyết</button>
            <button type="button" class="small-btn ${previewSubtab === 'ppt' ? 'primary-outline' : ''}" data-lp-pvtab="ppt">📊 Bài giảng PowerPoint</button>
            <button type="button" class="small-btn ${previewSubtab === 'quiz' ? 'primary-outline' : ''}" data-lp-pvtab="quiz">❓ Câu hỏi 4 phần</button>
            <button type="button" class="small-btn" id="lp-pv-back" style="margin-left:auto">← Quay lại sửa</button>
          </div>
          ${subHtml}
        </div>
      `;
    }

    overlayEl.innerHTML = `
      <div class="lp-topbar">
        <div class="lp-topbar-title">📘 Xưởng Soạn KHBD 2026 <span class="badge amber" style="font-size:0.7rem">CV 5512 • TT 02/2025</span></div>
        <button type="button" class="lp-tab-btn ${activeTab === 'list' ? 'active' : ''}" data-lp-nav="list">📚 Thư viện (${plans.length})</button>
        <button type="button" class="lp-tab-btn ${activeTab === 'setup' ? 'active' : ''}" data-lp-nav="setup">➕ Tạo mới</button>
        ${currentPlan ? `<button type="button" class="lp-tab-btn ${activeTab === 'edit' ? 'active' : ''}" data-lp-nav="edit">✏️ Soạn thảo</button>` : ''}
        ${currentPlan ? `<button type="button" class="lp-tab-btn ${activeTab === 'preview' ? 'active' : ''}" data-lp-nav="preview">👁️ Xem &amp; Xuất</button>` : ''}
        <button type="button" class="cls-header-btn cls-close" id="lp-close">✕ Đóng</button>
      </div>
      <div class="lp-body">${bodyHtml}</div>
    `;

    overlayEl.querySelector('#lp-close').onclick = close;
    overlayEl.querySelectorAll('[data-lp-nav]').forEach(b => {
      b.onclick = () => { activeTab = b.dataset.lpNav; setStatus(''); render(); };
    });

    if (activeTab === 'list') {
      const btnNew = overlayEl.querySelector('#lp-btn-new');
      if (btnNew) btnNew.onclick = () => { activeTab = 'setup'; setStatus(''); render(); };
      const btnSync = overlayEl.querySelector('#lp-btn-sync');
      if (btnSync) btnSync.onclick = syncToCloud;
      overlayEl.querySelectorAll('[data-lp-open]').forEach(b => {
        b.onclick = () => {
          currentPlan = plans.find(p => p.id === b.dataset.lpOpen) || null;
          if (currentPlan) { activeTab = 'edit'; setStatus(''); render(); }
        };
      });
      overlayEl.querySelectorAll('[data-lp-preview]').forEach(b => {
        b.onclick = () => {
          currentPlan = plans.find(p => p.id === b.dataset.lpPreview) || null;
          if (currentPlan) { activeTab = 'preview'; setStatus(''); render(); }
        };
      });
      overlayEl.querySelectorAll('[data-lp-del]').forEach(b => {
        b.onclick = () => {
          const id = b.dataset.lpDel;
          if (!window.confirm('Xóa Kế hoạch bài dạy này?')) return;
          plans = plans.filter(p => p.id !== id);
          if (currentPlan && currentPlan.id === id) currentPlan = null;
          saveLocal();
          render();
        };
      });
    } else if (activeTab === 'setup') {
      const gSelEl = overlayEl.querySelector('#lp-su-grade');
      const lSelEl = overlayEl.querySelector('#lp-su-lesson');
      const tInpEl = overlayEl.querySelector('#lp-su-title');
      const pSelEl = overlayEl.querySelector('#lp-su-periods');
      if (gSelEl) {
        gSelEl.onchange = () => {
          const g = Number(gSelEl.value) || 12;
          const ls = cur ? cur.listLessons(g) : [];
          if (lSelEl) lSelEl.innerHTML = `<option value="">-- Tự nhập tên bài khác --</option>${ls.map(l => `<option value="${esc(l.id)}">${esc(l.title)}</option>`).join('')}`;
          if (tInpEl && ls[0]) tInpEl.value = ls[0].title;
        };
      }
      if (lSelEl) {
        lSelEl.onchange = () => {
          const l = cur ? cur.getLessonById(lSelEl.value) : null;
          if (l) {
            if (tInpEl) tInpEl.value = l.title;
            if (pSelEl) pSelEl.value = String(l.periods || 2);
          }
        };
      }
      const makeFromForm = () => buildDefaultPlan({
        grade: gSelEl ? Number(gSelEl.value) : 12,
        lessonId: lSelEl ? lSelEl.value : '',
        title: tInpEl ? tInpEl.value.trim() : '',
        periods: pSelEl ? Number(pSelEl.value) : 2,
        planMode: overlayEl.querySelector('#lp-su-mode') ? overlayEl.querySelector('#lp-su-mode').value : 'cv5512',
        room: overlayEl.querySelector('#lp-su-room').value,
        school: overlayEl.querySelector('#lp-su-school').value.trim(),
        dept: overlayEl.querySelector('#lp-su-dept').value.trim(),
        teacher: overlayEl.querySelector('#lp-su-teacher').value.trim(),
        refText: overlayEl.querySelector('#lp-su-ref').value
      });
      overlayEl.querySelector('#lp-su-cancel').onclick = () => { activeTab = 'list'; render(); };
      overlayEl.querySelector('#lp-su-create-tpl').onclick = () => {
        currentPlan = makeFromForm();
        upsertCurrentPlan();
        activeTab = 'edit';
        setStatus('✅ Đã khởi tạo khung KHBD chuẩn CV 5512 + TT 02/2025. Thầy/cô có thể chỉnh sửa trực tiếp hoặc bấm "✨ Viết lại" trên từng hoạt động.', 'success');
        render();
      };
      overlayEl.querySelector('#lp-su-create-ai').onclick = async () => {
        currentPlan = makeFromForm();
        upsertCurrentPlan();
        await aiGenerateWholePlan();
      };
    } else if (activeTab === 'edit' && currentPlan) {
      const bindVal = (sel, setter) => {
        const el = overlayEl.querySelector(sel);
        if (el) el.oninput = () => { setter(el.value); saveLocal(); };
      };
      bindVal('#lp-ed-title', v => { currentPlan.title = v; });
      bindVal('#lp-ed-periods', v => { currentPlan.periods = Math.max(1, Number(v) || 1); });
      bindVal('#lp-obj-know', v => { currentPlan.objectives.knowledge = v; });
      bindVal('#lp-obj-nls', v => { currentPlan.objectives.digitalCompetence = v; });
      bindVal('#lp-obj-qual', v => { currentPlan.objectives.qualities = v; });
      bindVal('#lp-eq-gv', v => { currentPlan.equipment.teacher = v; });
      bindVal('#lp-stem-criteria', v => { currentPlan.productCriteria = v; });
      overlayEl.querySelectorAll('[data-lp-stem]').forEach(ta => {
        ta.oninput = () => {
          if (!currentPlan.stemMatrix) currentPlan.stemMatrix = {};
          currentPlan.stemMatrix[ta.dataset.lpStem] = ta.value;
          saveLocal();
        };
      });
      const imgFileInp = overlayEl.querySelector('#lp-ed-img-file');
      const pushImgFile = file => {
        if (!file || !file.type.startsWith('image/')) return;
        const r = new FileReader();
        r.onload = () => {
          if (!Array.isArray(currentPlan.sgkImages)) currentPlan.sgkImages = [];
          currentPlan.sgkImages.push(String(r.result));
          upsertCurrentPlan();
          setStatus('🖼️ Đã thêm ảnh SGK — sẽ tự chèn vào KHBD, PHT & Slide PowerPoint!', 'success');
          render();
        };
        r.readAsDataURL(file);
      };
      if (imgFileInp) imgFileInp.onchange = () => { if (imgFileInp.files && imgFileInp.files[0]) pushImgFile(imgFileInp.files[0]); };
      const pasteBox = overlayEl.querySelector('#lp-ed-img-paste');
      if (pasteBox) {
        pasteBox.onpaste = e => {
          const items = (e.clipboardData || {}).items || [];
          for (const it of items) {
            if (it.type && it.type.startsWith('image/')) { pushImgFile(it.getAsFile()); break; }
          }
        };
      }
      overlayEl.querySelectorAll('[data-lp-del-img]').forEach(btn => {
        btn.onclick = () => {
          const i = Number(btn.dataset.lpDelImg);
          if (Array.isArray(currentPlan.sgkImages)) {
            currentPlan.sgkImages.splice(i, 1);
            upsertCurrentPlan();
            render();
          }
        };
      });
      overlayEl.querySelectorAll('[data-lp-nls]').forEach(btn => {
        btn.onclick = () => {
          const code = btn.dataset.lpNls;
          const set = new Set(currentPlan.nlsCodes || []);
          if (set.has(code)) set.delete(code); else set.add(code);
          currentPlan.nlsCodes = Array.from(set);
          upsertCurrentPlan();
          render();
        };
      });
      overlayEl.querySelectorAll('[data-lp-act-min]').forEach(inp => {
        inp.onchange = () => {
          const idx = Number(inp.dataset.lpActMin);
          if (currentPlan.activities[idx]) {
            currentPlan.activities[idx].minutes = Math.max(1, Number(inp.value) || 5);
            upsertCurrentPlan();
            render();
          }
        };
      });
      overlayEl.querySelectorAll('[data-lp-act-f]').forEach(ta => {
        ta.oninput = () => {
          const idx = Number(ta.dataset.lpActI);
          const f = ta.dataset.lpActF;
          if (currentPlan.activities[idx]) {
            currentPlan.activities[idx][f] = ta.value;
            upsertCurrentPlan();
          }
        };
      });
      overlayEl.querySelectorAll('[data-lp-ai-act]').forEach(btn => {
        btn.onclick = () => aiEnhanceActivity(Number(btn.dataset.lpAiAct), btn.dataset.lpAiMode);
      });
      overlayEl.querySelector('#lp-ed-ai-all').onclick = aiGenerateWholePlan;
      overlayEl.querySelector('#lp-ed-save').onclick = syncToCloud;
      overlayEl.querySelector('#lp-ed-to-preview').onclick = () => { upsertCurrentPlan(); activeTab = 'preview'; setStatus(''); render(); };
    } else if (activeTab === 'preview' && currentPlan) {
      const kit = KIT();
      overlayEl.querySelectorAll('[data-lp-pvtab]').forEach(b => {
        b.onclick = () => { previewSubtab = b.dataset.lpPvtab; setStatus(''); render(); };
      });
      const btnBack = overlayEl.querySelector('#lp-pv-back');
      if (btnBack) btnBack.onclick = () => { activeTab = 'edit'; render(); };
      if (overlayEl.querySelector('#lp-pv-linear')) overlayEl.querySelector('#lp-pv-linear').onclick = () => { previewLayout = 'linear'; render(); };
      if (overlayEl.querySelector('#lp-pv-twocol')) overlayEl.querySelector('#lp-pv-twocol').onclick = () => { previewLayout = 'twocol'; render(); };
      if (overlayEl.querySelector('#lp-pv-pdf')) overlayEl.querySelector('#lp-pv-pdf').onclick = () => printPdf(currentPlan);
      if (overlayEl.querySelector('#lp-pv-docx')) overlayEl.querySelector('#lp-pv-docx').onclick = () => exportDocxFile(currentPlan);
      if (overlayEl.querySelector('#lp-pv-journal') && kit) {
        overlayEl.querySelector('#lp-pv-journal').onclick = () => {
          const ok = kit.pushToTeachingJournal(currentPlan);
          setStatus(ok ? '📓 Đã ghi nhận bài dạy vào Nhật ký dạy học (mở trong Công cụ lớp → Nhật ký)!' : '⚠️ Không ghi được vào Nhật ký.', ok ? 'success' : 'error');
          render();
        };
      }
      if (overlayEl.querySelector('#lp-pht-pdf') && kit) overlayEl.querySelector('#lp-pht-pdf').onclick = () => window.__LP_PRINT_CUSTOM__(kit.renderPhtAndRubricHtml(currentPlan));
      if (overlayEl.querySelector('#lp-pht-docx') && kit) overlayEl.querySelector('#lp-pht-docx').onclick = () => window.__LP_EXPORT_CUSTOM__(kit.renderPhtAndRubricHtml(currentPlan), 'PHT-Rubric');
      if (overlayEl.querySelector('#lp-clz-hs')) overlayEl.querySelector('#lp-clz-hs').onclick = () => { clozeTeacherKey = false; render(); };
      if (overlayEl.querySelector('#lp-clz-gv')) overlayEl.querySelector('#lp-clz-gv').onclick = () => { clozeTeacherKey = true; render(); };
      if (overlayEl.querySelector('#lp-clz-pdf') && kit) overlayEl.querySelector('#lp-clz-pdf').onclick = () => window.__LP_PRINT_CUSTOM__(kit.renderClozeNotesHtml(currentPlan, clozeTeacherKey));
      if (overlayEl.querySelector('#lp-clz-docx') && kit) overlayEl.querySelector('#lp-clz-docx').onclick = () => window.__LP_EXPORT_CUSTOM__(kit.renderClozeNotesHtml(currentPlan, clozeTeacherKey), clozeTeacherKey ? 'Vo-ghi-GV' : 'Vo-ghi-HS');
      if (overlayEl.querySelector('#lp-ppt-show') && kit) overlayEl.querySelector('#lp-ppt-show').onclick = () => kit.openSlidePresenter(currentPlan);
      if (overlayEl.querySelector('#lp-ppt-export') && kit) {
        overlayEl.querySelector('#lp-ppt-export').onclick = async () => {
          try {
            setStatus('⏳ Đang tạo file PowerPoint (.pptx) 16:9...', 'info'); render();
            await kit.exportPptxFile(currentPlan);
            setStatus('✅ Đã xuất xong file PowerPoint (.pptx)!', 'success');
          } catch (err) {
            setStatus(`⚠️ ${err.message || 'Không xuất được .pptx — bạn có thể dùng "📽️ Chiếu ngay trên web".'}`, 'error');
          }
          render();
        };
      }
      overlayEl.querySelectorAll('[data-lp-qz-chk]').forEach(chk => {
        chk.onchange = () => {
          const i = Number(chk.dataset.lpQzChk);
          if (currentPlan.generatedQuestions[i]) {
            currentPlan.generatedQuestions[i].approved = chk.checked;
            upsertCurrentPlan();
            render();
          }
        };
      });
      overlayEl.querySelectorAll('[data-lp-qz-txt]').forEach(ta => {
        ta.oninput = () => {
          const i = Number(ta.dataset.lpQzTxt);
          if (currentPlan.generatedQuestions[i]) {
            currentPlan.generatedQuestions[i].question = ta.value;
            saveLocal();
          }
        };
      });
      if (overlayEl.querySelector('#lp-qz-push') && kit) {
        overlayEl.querySelector('#lp-qz-push').onclick = async () => {
          try {
            const res = await kit.pushQuestionsToTeacherBank(currentPlan);
            setStatus(`✅ Đã đẩy ${res.set.questions.length} câu đã duyệt vào ${res.isCloud ? 'Kho đề riêng (Cloud)' : 'Kho đề trên máy'} — dùng ngay ở Tạo đề, Chiếu slide & Trò chơi!`, 'success');
          } catch (err) {
            setStatus(`⚠️ ${err.message}`, 'error');
          }
          render();
        };
      }
      if (overlayEl.querySelector('#lp-qz-ai')) {
        overlayEl.querySelector('#lp-qz-ai').onclick = async () => {
          isBusy = true; setStatus('⏳ AI Gemini đang sinh bộ câu hỏi 4 phần bám sát bài dạy...', 'info'); render();
          try {
            const prompt = `Soạn đúng 5 câu hỏi Sinh học ${currentPlan.grade} (KNTT) cho bài "${currentPlan.title}" gồm:
- 2 câu trắc nghiệm nhiều lựa chọn (type: "mcq", options mảng 4 chuỗi, answer là số 0..3)
- 1 câu Đúng/Sai (type: "tf", statements mảng 4 object {label:"a",text:"...",answer:true/false})
- 1 câu trả lời ngắn (type: "short", answer là chuỗi ngắn)
- 1 câu tự luận (type: "essay", explanation là hướng dẫn chấm)
CHỈ trả về JSON array hợp lệ (không markdown). Mỗi câu có: type, level ("nb"|"th"|"vd"), question, explanation.`;
            const raw = await callGeminiText(prompt);
            const arr = JSON.parse(raw.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim());
            if (Array.isArray(arr) && arr.length) {
              currentPlan.generatedQuestions = arr.map((q, i) => ({
                ...q,
                id: `lpq_ai_${Date.now().toString(36)}_${i}`,
                grade: Number(currentPlan.grade) || 12,
                approved: true
              }));
              upsertCurrentPlan();
              setStatus(`✨ Đã sinh ${arr.length} câu hỏi 4 phần bằng Gemini AI! Thầy/cô thẩm định rồi đẩy vào Kho GV.`, 'success');
            }
          } catch (err) {
            setStatus(`⚠️ ${err.message || 'Chưa gọi được AI.'}`, 'error');
          } finally {
            isBusy = false; render();
          }
        };
      }
    }
  }

  function open() {
    loadLocal();
    ensureOverlay();
    overlayEl.classList.remove('hidden');
    activeTab = plans.length ? 'list' : 'setup';
    setStatus('');
    render();
    loadFromCloud();
  }

  function close() {
    if (overlayEl) overlayEl.classList.add('hidden');
  }

  return { open, close };
})();
