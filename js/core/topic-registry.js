/**
 * Sổ đăng ký Chuyên đề Sinh học 12 (Kết nối tri thức với cuộc sống).
 * Định nghĩa lộ trình 6 chuyên đề chuẩn SGK và giao diện plugin cho từng chuyên đề.
 */
window.APP_TOPICS = (function () {
  const ROADMAP = [
    {
      id: 'molecular',
      order: 1,
      icon: '🧬',
      title: 'Di truyền phân tử',
      shortTitle: '1. Phân tử',
      sgkUnit: 'Chương 1 • Cơ chế di truyền & Biến dị phân tử',
      summary: 'Tái bản DNA, phiên mã, dịch mã, bảng mã 64 codon tương tác, thử nghiệm đột biến điểm (HbA → HbS) & công tắc Operon lac SVG.',
      plannedFeatures: ['Mô phỏng DNA → mRNA → Polypeptide', 'Thử nghiệm đột biến mất/thêm/thay thế nu', 'Công tắc Operon lac'],
      status: 'ready'
    },
    {
      id: 'inheritance',
      order: 2,
      icon: '🧫',
      title: 'Nhiễm sắc thể & Quy luật di truyền',
      shortTitle: '2. NST & Quy luật',
      sgkUnit: 'Chương 2 • Di truyền học Mendel, Hoán vị & NST',
      summary: 'Mô phỏng phép lai 1–2–3 cặp tính trạng, kéo thanh trượt tần số hoán vị f (0–50%), tương tác gene 9:7/9:6:1, liên kết X, đột biến NST & tứ bội 4n.',
      plannedFeatures: ['Thanh trượt tần số hoán vị f', 'Tương tác gene & Liên kết giới tính', 'Đột biến số lượng/cấu trúc NST'],
      status: 'ready'
    },
    {
      id: 'population',
      order: 3,
      icon: '📊',
      title: 'Di truyền học quần thể',
      shortTitle: '3. Quần thể',
      sgkUnit: 'Chương 3 • Cấu trúc di truyền quần thể',
      summary: 'Kiểm định cân bằng Hardy–Weinberg với đồ thị p, q trực quan, mô phỏng tự thụ phấn vs ngẫu phối qua nhiều thế hệ & tính tỉ lệ dị hợp từ bệnh lặn.',
      plannedFeatures: ['Thanh trượt p, q trực quan', 'So sánh ngẫu phối & tự thụ phấn', 'Tính tần số allele từ kiểu hình lặn'],
      status: 'ready'
    },
    {
      id: 'pedigree',
      order: 4,
      icon: '🩺',
      title: 'Di truyền học người & Phả hệ',
      shortTitle: '4. Phả hệ',
      sgkUnit: 'Chương 3 • Di truyền học người (40 sơ đồ chuẩn)',
      summary: 'Giải mã 40 sơ đồ phả hệ (10 bệnh × 4 biến thể), Con dự kiến, lưới Punnett, Tự tạo SVG trực tiếp & TN THPT.',
      plannedFeatures: ['40 sơ đồ phả hệ 6 quy luật', 'Con dự kiến & Lưới Punnett', 'Tự tạo & sửa trực tiếp trên SVG'],
      status: 'ready'
    },
    {
      id: 'evolution',
      order: 5,
      icon: '🦴',
      title: 'Tiến hóa',
      shortTitle: '5. Tiến hóa',
      sgkUnit: 'Chương 4 • Bằng chứng & Cơ chế tiến hóa',
      summary: 'Mô phỏng 20 thế hệ 5 nhân tố tiến hóa lên tần số allele p, q, phân biệt bằng chứng tiến hóa (Cytochrome c, tương đồng/tương tự) & cơ chế hình thành loài.',
      plannedFeatures: ['Đồ thị biến đổi p, q theo thế hệ', 'So sánh các nhân tố tiến hóa', 'Cơ chế hình thành loài mới'],
      status: 'ready'
    },
    {
      id: 'ecology',
      order: 6,
      icon: '🌿',
      title: 'Sinh thái học',
      shortTitle: '6. Sinh thái',
      sgkUnit: 'Chương 5 • Quần thể, Quần xã & Hệ sinh thái',
      summary: 'Mô phỏng tăng trưởng quần thể chữ J/S (K/2), lưới thức ăn tương tác loại bỏ loài, tháp năng lượng hiệu suất 10%, diễn thế & chu trình sinh địa hóa.',
      plannedFeatures: ['Lưới thức ăn tương tác loại bỏ loài', 'Tháp năng lượng & sinh khối', 'Chuỗi thức ăn & Hiệu suất sinh thái'],
      status: 'ready'
    },
    {
      id: 'review-hk1',
      order: 7,
      icon: '📝',
      title: 'Ôn tập cuối kỳ I (Khối 10 • 11 • 12)',
      shortTitle: '7. Ôn HK I (10-11-12)',
      sgkUnit: 'Tổng hợp Học kỳ I • Sinh học 10, 11, 12 (KNTT)',
      summary: 'Ôn tập & Thi thử Cuối kỳ I cho cả 3 khối 10, 11, 12; tùy biến cấu trúc đề theo từng khối/trường & Trợ lý AI tách đề từ Word/PDF.',
      plannedFeatures: ['3 khối 10 • 11 • 12 KNTT', 'Tùy biến cấu trúc & điểm theo trường', 'Bảng tổng hợp đáp án & Đồng hồ nổi'],
      status: 'ready'
    }
  ];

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
    register,
    listRoadmap,
    getDefaultRoadmap,
    setLabelOverrides,
    get,
    isReady,
    getReadyTopics
  };
})();
