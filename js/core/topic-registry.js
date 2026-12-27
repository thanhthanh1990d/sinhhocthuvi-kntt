/**
 * Sổ đăng ký Chuyên đề & Khung chương trình Sinh học 10–11–12 (KNTT).
 * Đồng bộ đánh số Chương I–VIII SGK Sinh học 12 KNTT với Sách đúc túi.
 */
window.APP_TOPICS = (function () {
  const ROADMAP = [
    {
      id: 'molecular',
      order: 1,
      icon: '🧬',
      title: 'Di truyền phân tử',
      shortTitle: '1. Phân tử',
      sgkUnit: 'Phần 4 • Chương I (Bài 1–6)',
      metaBadge: '5 mô phỏng',
      summary: 'Tái bản DNA, phiên mã, dịch mã, bảng mã 64 codon, đột biến điểm (HbA → HbS), Operon lac & công nghệ di truyền.',
      plannedFeatures: ['Mô phỏng DNA → mRNA → Polypeptide', 'Thử nghiệm đột biến mất/thêm/thay thế nu', 'Công tắc Operon lac'],
      status: 'ready'
    },
    {
      id: 'inheritance',
      order: 2,
      icon: '🧫',
      title: 'Nhiễm sắc thể & Quy luật DT',
      shortTitle: '2. NST & Quy luật',
      sgkUnit: 'Phần 4 • Chương II (Bài 7–12, 14–17)',
      metaBadge: 'Mô phỏng lai',
      summary: 'Cấu trúc NST, quy luật Mendel, tương tác gene, liên kết giới tính, hoán vị gene (f), đột biến NST & di truyền ngoài nhân.',
      plannedFeatures: ['Thanh trượt tần số hoán vị f', 'Tương tác gene & Liên kết giới tính', 'Đột biến số lượng/cấu trúc NST'],
      status: 'ready'
    },
    {
      id: 'population',
      order: 3,
      icon: '📊',
      title: 'Di truyền học quần thể',
      shortTitle: '3. Quần thể',
      sgkUnit: 'Phần 4 • Chương III (Bài 18)',
      metaBadge: 'Hardy–Weinberg',
      summary: 'Kiểm định cân bằng Hardy–Weinberg với đồ thị p, q trực quan, tự thụ phấn vs ngẫu phối & tính tỉ lệ dị hợp từ bệnh lặn.',
      plannedFeatures: ['Thanh trượt p, q trực quan', 'So sánh ngẫu phối & tự thụ phấn', 'Tính tần số allele từ kiểu hình lặn'],
      status: 'ready'
    },
    {
      id: 'pedigree',
      order: 4,
      icon: '🩺',
      title: 'Di truyền người & Phả hệ',
      shortTitle: '4. Phả hệ',
      sgkUnit: 'Phần 4 • Chương II (Bài 13–15)',
      metaBadge: '40 sơ đồ SVG',
      summary: 'Giải mã 40 sơ đồ phả hệ (10 bệnh × 4 biến thể), Con dự kiến, lưới Punnett, Tự tạo SVG trực tiếp & bài tập TN THPT.',
      plannedFeatures: ['40 sơ đồ phả hệ 6 quy luật', 'Con dự kiến & Lưới Punnett', 'Tự tạo & sửa trực tiếp trên SVG'],
      status: 'ready'
    },
    {
      id: 'evolution',
      order: 5,
      icon: '🦴',
      title: 'Tiến hóa',
      shortTitle: '5. Tiến hóa',
      sgkUnit: 'Phần 5 • Chương V (Bài 19–22)',
      metaBadge: '20 thế hệ p, q',
      summary: 'Bằng chứng tiến hóa (Cytochrome c, tương đồng/tương tự), Darwin, mô phỏng 5 nhân tố tiến hóa & cơ chế hình thành loài.',
      plannedFeatures: ['Đồ thị biến đổi p, q theo thế hệ', 'So sánh các nhân tố tiến hóa', 'Cơ chế hình thành loài mới'],
      status: 'ready'
    },
    {
      id: 'ecology',
      order: 6,
      icon: '🌿',
      title: 'Sinh thái học',
      shortTitle: '6. Sinh thái',
      sgkUnit: 'Phần 6 • Chương VI–VIII (Bài 23–35)',
      metaBadge: 'Lưới thức ăn',
      summary: 'Quần thể chữ J/S, quần xã & lưới thức ăn tương tác, tháp năng lượng 10%, diễn thế, sinh quyển & bảo tồn bền vững.',
      plannedFeatures: ['Lưới thức ăn tương tác loại bỏ loài', 'Tháp năng lượng & sinh khối', 'Chuỗi thức ăn & Hiệu suất sinh thái'],
      status: 'ready'
    },
    {
      id: 'review-hk1',
      order: 7,
      icon: '📝',
      title: 'Ôn tập cuối kỳ I (Khối 10 • 11 • 12)',
      shortTitle: 'Ôn HK I',
      sgkUnit: 'Tổng hợp Học kỳ I • Sinh học 10, 11, 12 (KNTT)',
      metaBadge: '3 khối 10–12',
      summary: 'Ôn tập & Thi thử Cuối kỳ I cho cả 3 khối 10, 11, 12; tùy biến cấu trúc đề theo trường & Trợ lý AI tách đề Word/PDF.',
      plannedFeatures: ['3 khối 10 • 11 • 12 KNTT', 'Tùy biến cấu trúc & điểm theo trường', 'Bảng tổng hợp đáp án & Đồng hồ nổi'],
      status: 'ready'
    }
  ];

  // Khung chương trình chuẩn SGK KNTT cho Khối 10 & Khối 11 (để hiển thị lộ trình mở rộng trung thực)
  const GRADE_CHAPTER_ROADMAPS = {
    10: [
      { icon: '⚗️', unit: 'Chương I', title: 'Thành phần hoá học của tế bào', desc: 'Nguyên tố hoá học, nước, carbohydrate, lipid, protein và nucleic acid.', lessons: 'Bài 4–6' },
      { icon: '🔬', unit: 'Chương II', title: 'Cấu trúc tế bào', desc: 'Tế bào nhân sơ, tế bào nhân thực và các bào quan trọng điểm.', lessons: 'Bài 7–9' },
      { icon: '🫧', unit: 'Chương III', title: 'Trao đổi chất qua màng & truyền tin', desc: 'Vận chuyển thụ động, chủ động, xuất – nhập bào và truyền tin tế bào.', lessons: 'Bài 10–12' },
      { icon: '⚡', unit: 'Chương IV', title: 'Chuyển hoá năng lượng tế bào', desc: 'ATP, enzyme, hô hấp tế bào, quang hợp và hoá tổng hợp.', lessons: 'Bài 13–15' },
      { icon: '🧫', unit: 'Chương V', title: 'Chu kì tế bào & phân bào', desc: 'Nguyên phân, giảm phân, điều hoà chu kì tế bào và công nghệ tế bào.', lessons: 'Bài 16–19' },
      { icon: '🦠', unit: 'Chương VI–VII', title: 'Vi sinh vật & Virus', desc: 'Dinh dưỡng, sinh trưởng vi sinh vật, ứng dụng và cấu trúc virus.', lessons: 'Bài 20–26' }
    ],
    11: [
      { icon: '🌱', unit: 'Chương I', title: 'Trao đổi chất & năng lượng ở sinh vật', desc: 'Trao đổi nước, quang hợp, hô hấp ở thực vật; tiêu hoá, hô hấp, tuần hoàn, miễn dịch ở động vật.', lessons: 'Bài 1–13' },
      { icon: '🧭', unit: 'Chương II', title: 'Cảm ứng ở sinh vật', desc: 'Cảm ứng ở thực vật, hệ thần kinh, điện thế hoạt động, synapse và phản xạ ở động vật.', lessons: 'Bài 14–18' },
      { icon: '📈', unit: 'Chương III', title: 'Sinh trưởng & phát triển ở sinh vật', desc: 'Mô phân sinh, hormone thực vật, biến thái và yếu tố ảnh hưởng ở động vật.', lessons: 'Bài 19–22' },
      { icon: '🌸', unit: 'Chương IV', title: 'Sinh sản ở sinh vật', desc: 'Sinh sản vô tính, hữu tính ở thực vật và động vật; điều hoà sinh sản.', lessons: 'Bài 23–26' },
      { icon: '🔗', unit: 'Chương V', title: 'Mối quan hệ giữa các quá trình sinh lí', desc: 'Sự phối hợp thống nhất giữa trao đổi chất, cảm ứng, sinh trưởng và sinh sản.', lessons: 'Bài 27–28' }
    ]
  };

  const modules = new Map();
  let labelOverrides = {};

  function applyTopicOverride(item) {
    if (!item || !item.id) return item;
    const ovTitle = labelOverrides[`topic_${item.id}_title`];
    const ovShort = labelOverrides[`topic_${item.id}_short`];
    if (!ovTitle && !ovShort) return item;
    return {
      ...item,
      ...(ovTitle ? { title: ovTitle } : {}),
      ...(ovShort ? { shortTitle: ovShort } : {})
    };
  }

  function setLabelOverrides(map) {
    labelOverrides = (map && typeof map === 'object') ? { ...map } : {};
  }

  function getDefaultRoadmap() {
    return ROADMAP.map(item => ({ ...item })).sort((a, b) => (a.order || 99) - (b.order || 99));
  }

  function register(spec) {
    if (!spec || !spec.id) throw new Error('Topic module requires an id');
    const base = ROADMAP.find(t => t.id === spec.id) || {};
    const merged = {
      ...base,
      ...spec,
      status: spec.status || 'ready'
    };
    modules.set(spec.id, merged);
    return merged;
  }

  function listRoadmap() {
    return ROADMAP.map(item => applyTopicOverride(modules.get(item.id) || item)).sort((a, b) => (a.order || 99) - (b.order || 99));
  }

  function getGradeChapters(grade) {
    const g = Number(grade);
    return (GRADE_CHAPTER_ROADMAPS[g] || []).map(ch => ({ ...ch }));
  }

  function get(topicId) {
    return applyTopicOverride(modules.get(topicId) || ROADMAP.find(t => t.id === topicId) || null);
  }

  function isReady(topicId) {
    const mod = modules.get(topicId);
    return Boolean(mod && mod.status === 'ready' && typeof mod.mount === 'function');
  }

  function getReadyTopics() {
    return listRoadmap().filter(t => isReady(t.id));
  }

  return {
    ROADMAP,
    GRADE_CHAPTER_ROADMAPS,
    register,
    listRoadmap,
    getGradeChapters,
    getDefaultRoadmap,
    setLabelOverrides,
    get,
    isReady,
    getReadyTopics
  };
})();
