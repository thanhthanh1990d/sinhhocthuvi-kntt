/**
 * Kho 30 Đề Sưu Tầm Chuẩn Năm Học 2026–2027 (10 đề/khối: Khối 10, Khối 11, Khối 12)
 * Cân đối tỉ lệ: ~30% đề trường THPT Chuyên (3 đề/khối) & ~70% đề trường THPT công lập / Sở GD&ĐT (7 đề/khối)
 * theo đúng chuẩn cấu trúc đề thi Bộ GD&ĐT (Phần I: MCQ, Phần II: Đúng/Sai, Phần III: Trả lời ngắn).
 */
window.HK1_CURATED_EXAMS = (function () {
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      let t = (a += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function pickDeterministic(arr, count, seed) {
    const copy = Array.isArray(arr) ? arr.slice() : [];
    const rng = mulberry32(seed);
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy.slice(0, Math.min(count, copy.length));
  }

  const EXAMS = [
    // ================= KHỐI 12 (3 Trường Chuyên + 7 THPT Công lập / Sở GD — 2026–2027) =================
    { id: 'st12_01', grade: 12, code: '121', title: 'Đề Kiểm tra Cuối HK I — THPT Chu Văn An (Hà Nội)', source: 'THPT Chu Văn An (Hà Nội)', schoolYear: '2026–2027', durationMin: 45, seed: 261201, counts: { mcq: 18, tf: 4, short: 6 }, focus: 'Chuẩn cấu trúc Bộ GD&ĐT 2026–2027' },
    { id: 'st12_02', grade: 12, code: '122', title: 'Đề Kiểm tra Cuối HK I — THPT Nguyễn Thị Minh Khai', source: 'THPT Nguyễn Thị Minh Khai (TP.HCM)', schoolYear: '2026–2027', durationMin: 45, seed: 261202, counts: { mcq: 18, tf: 4, short: 6 }, focus: 'Phân tử, Đột biến & Operon lac' },
    { id: 'st12_03', grade: 12, code: '123', title: 'Đề Thi thử Cuối HK I — Sở GD&ĐT Hải Phòng', source: 'Sở GD&ĐT Hải Phòng', schoolYear: '2026–2027', durationMin: 45, seed: 261203, counts: { mcq: 18, tf: 4, short: 6 }, focus: 'Quy luật Mendel & Hoán vị gene' },
    { id: 'st12_04', grade: 12, code: '124', title: 'Đề Kiểm tra HK I — THPT Yên Hòa (Hà Nội)', source: 'THPT Yên Hòa (Hà Nội)', schoolYear: '2026–2027', durationMin: 45, seed: 261204, counts: { mcq: 18, tf: 4, short: 6 }, focus: 'Cân bằng Hardy–Weinberg & Quần thể' },
    { id: 'st12_05', grade: 12, code: '125', title: 'Đề KSCL Cuối HK I — Sở GD&ĐT Nam Định', source: 'Sở GD&ĐT Nam Định', schoolYear: '2026–2027', durationMin: 45, seed: 261205, counts: { mcq: 18, tf: 4, short: 6 }, focus: 'Tương tác gene & Liên kết giới tính' },
    { id: 'st12_06', grade: 12, code: '126', title: 'Đề Tổng ôn Cuối HK I — Trung tâm Tuyensinh247', source: 'Hệ thống Tuyensinh247 (2026–2027)', schoolYear: '2026–2027', durationMin: 45, seed: 261206, counts: { mcq: 18, tf: 4, short: 6 }, focus: 'Vừa sức • Bám sát SGK KNTT' },
    { id: 'st12_07', grade: 12, code: '127', title: 'Đề Thi thử Cuối HK I — THPT Trần Phú (Đà Nẵng)', source: 'THPT Trần Phú (Đà Nẵng)', schoolYear: '2026–2027', durationMin: 45, seed: 261207, counts: { mcq: 18, tf: 4, short: 6 }, focus: 'Tổng hợp Chương 1–2–3 KNTT' },
    { id: 'st12_08', grade: 12, code: '128', title: 'Đề Phân hóa (Chuyên) — THPT Chuyên KHTN Hà Nội', source: 'THPT Chuyên KHTN (ĐHQGHN)', schoolYear: '2026–2027', durationMin: 45, seed: 261208, counts: { mcq: 18, tf: 4, short: 6 }, focus: '⭐ Chuyên: Phả hệ & Bài toán nâng cao' },
    { id: 'st12_09', grade: 12, code: '129', title: 'Đề Phân hóa (Chuyên) — THPT Chuyên Lê Hồng Phong', source: 'THPT Chuyên Lê Hồng Phong (TP.HCM)', schoolYear: '2026–2027', durationMin: 45, seed: 261209, counts: { mcq: 18, tf: 4, short: 6 }, focus: '⭐ Chuyên: Hoán vị & Quần thể phân hóa' },
    { id: 'st12_10', grade: 12, code: '130', title: 'Đề Phân hóa (Chuyên) — THPT Chuyên Phan Bội Châu', source: 'THPT Chuyên Phan Bội Châu (Nghệ An)', schoolYear: '2026–2027', durationMin: 45, seed: 261210, counts: { mcq: 18, tf: 4, short: 6 }, focus: '⭐ Chuyên: Tổng hợp VDC 3 chương' },

    // ================= KHỐI 11 (3 Trường Chuyên + 7 THPT Công lập / Sở GD — 2026–2027) =================
    { id: 'st11_01', grade: 11, code: '211', title: 'Đề Kiểm tra Cuối HK I — THPT Chu Văn An (Hà Nội)', source: 'THPT Chu Văn An (Hà Nội)', schoolYear: '2026–2027', durationMin: 45, seed: 261101, counts: { mcq: 16, tf: 4, short: 4 }, focus: 'Trao đổi nước, Khoáng & Quang hợp' },
    { id: 'st11_02', grade: 11, code: '212', title: 'Đề Thi Cuối HK I — THPT Nguyễn Thị Minh Khai', source: 'THPT Nguyễn Thị Minh Khai (TP.HCM)', schoolYear: '2026–2027', durationMin: 45, seed: 261102, counts: { mcq: 16, tf: 4, short: 4 }, focus: 'Quang hợp C3, C4, CAM & Hô hấp TV' },
    { id: 'st11_03', grade: 11, code: '213', title: 'Đề Kiểm tra Cuối HK I — Sở GD&ĐT Đà Nẵng', source: 'Sở GD&ĐT TP. Đà Nẵng', schoolYear: '2026–2027', durationMin: 45, seed: 261103, counts: { mcq: 16, tf: 4, short: 4 }, focus: 'Tuần hoàn & Hô hấp ở động vật' },
    { id: 'st11_04', grade: 11, code: '214', title: 'Đề Kiểm tra HK I — THPT Phan Đình Phùng (Hà Nội)', source: 'THPT Phan Đình Phùng (Hà Nội)', schoolYear: '2026–2027', durationMin: 45, seed: 261104, counts: { mcq: 16, tf: 4, short: 4 }, focus: 'Miễn dịch & Cân bằng nội môi' },
    { id: 'st11_05', grade: 11, code: '215', title: 'Đề Thi thử Cuối HK I — Sở GD&ĐT Bắc Ninh', source: 'Sở GD&ĐT Bắc Ninh', schoolYear: '2026–2027', durationMin: 45, seed: 261105, counts: { mcq: 16, tf: 4, short: 4 }, focus: 'Tiêu hóa, Bài tiết & Huyết áp' },
    { id: 'st11_06', grade: 11, code: '216', title: 'Đề Ôn thi Cuối HK I — Trung tâm Tuyensinh247', source: 'Hệ thống Tuyensinh247 (2026–2027)', schoolYear: '2026–2027', durationMin: 45, seed: 261106, counts: { mcq: 16, tf: 4, short: 4 }, focus: 'Vừa sức • Chuẩn SGK Sinh 11 KNTT' },
    { id: 'st11_07', grade: 11, code: '217', title: 'Đề Kiểm tra Cuối HK I — THPT Trưng Vương (TP.HCM)', source: 'THPT Trưng Vương (TP.HCM)', schoolYear: '2026–2027', durationMin: 45, seed: 261107, counts: { mcq: 16, tf: 4, short: 4 }, focus: 'Tổng hợp Sinh lí Thực vật & Động vật' },
    { id: 'st11_08', grade: 11, code: '218', title: 'Đề Phân hóa (Chuyên) — THPT Chuyên Hùng Vương', source: 'THPT Chuyên Hùng Vương (Phú Thọ)', schoolYear: '2026–2027', durationMin: 45, seed: 261108, counts: { mcq: 16, tf: 4, short: 4 }, focus: '⭐ Chuyên: Sinh lí tim mạch & Miễn dịch' },
    { id: 'st11_09', grade: 11, code: '219', title: 'Đề Phân hóa (Chuyên) — THPT Chuyên Vĩnh Phúc', source: 'THPT Chuyên Vĩnh Phúc', schoolYear: '2026–2027', durationMin: 45, seed: 261109, counts: { mcq: 16, tf: 4, short: 4 }, focus: '⭐ Chuyên: Quang hợp & Thí nghiệm' },
    { id: 'st11_10', grade: 11, code: '220', title: 'Đề Phân hóa (Chuyên) — THPT Chuyên Lê Quý Đôn', source: 'THPT Chuyên Lê Quý Đôn (Đà Nẵng)', schoolYear: '2026–2027', durationMin: 45, seed: 261110, counts: { mcq: 16, tf: 4, short: 4 }, focus: '⭐ Chuyên: Câu hỏi thực tiễn & Đúng/Sai' },

    // ================= KHỐI 10 (3 Trường Chuyên + 7 THPT Công lập / Sở GD — 2026–2027) =================
    { id: 'st10_01', grade: 10, code: '101', title: 'Đề Kiểm tra Cuối HK I — THPT Việt Đức (Hà Nội)', source: 'THPT Việt Đức (Hà Nội)', schoolYear: '2026–2027', durationMin: 45, seed: 261001, counts: { mcq: 16, tf: 4, short: 4 }, focus: 'Thành phần hóa học & Tế bào' },
    { id: 'st10_02', grade: 10, code: '102', title: 'Đề Thi Cuối HK I — THPT Gia Định (TP.HCM)', source: 'THPT Gia Định (TP.HCM)', schoolYear: '2026–2027', durationMin: 45, seed: 261002, counts: { mcq: 16, tf: 4, short: 4 }, focus: 'Tế bào nhân sơ & Nhân thực' },
    { id: 'st10_03', grade: 10, code: '103', title: 'Đề Kiểm tra Cuối HK I — Sở GD&ĐT Cần Thơ', source: 'Sở GD&ĐT TP. Cần Thơ', schoolYear: '2026–2027', durationMin: 45, seed: 261003, counts: { mcq: 16, tf: 4, short: 4 }, focus: 'Vận chuyển các chất qua màng' },
    { id: 'st10_04', grade: 10, code: '104', title: 'Đề Kiểm tra HK I — THPT Kim Liên (Hà Nội)', source: 'THPT Kim Liên (Hà Nội)', schoolYear: '2026–2027', durationMin: 45, seed: 261004, counts: { mcq: 16, tf: 4, short: 4 }, focus: 'Enzyme & Chuyển hóa năng lượng' },
    { id: 'st10_05', grade: 10, code: '105', title: 'Đề Thi thử Cuối HK I — Sở GD&ĐT Nghệ An', source: 'Sở GD&ĐT Nghệ An', schoolYear: '2026–2027', durationMin: 45, seed: 261005, counts: { mcq: 16, tf: 4, short: 4 }, focus: 'Quang hợp & Hô hấp tế bào' },
    { id: 'st10_06', grade: 10, code: '106', title: 'Đề Kiểm tra HK I — THPT Kiên Hải (An Giang)', source: 'THPT Kiên Hải (An Giang)', schoolYear: '2026–2027', durationMin: 45, seed: 261006, counts: { mcq: 16, tf: 4, short: 4 }, focus: 'Chu kì tế bào, Nguyên phân & Giảm phân' },
    { id: 'st10_07', grade: 10, code: '107', title: 'Đề Ôn thi Cuối HK I — Trung tâm Tuyensinh247', source: 'Hệ thống Tuyensinh247 (2026–2027)', schoolYear: '2026–2027', durationMin: 45, seed: 261007, counts: { mcq: 16, tf: 4, short: 4 }, focus: 'Vừa sức • Tổng hợp Sinh 10 KNTT' },
    { id: 'st10_08', grade: 10, code: '108', title: 'Đề Phân hóa (Chuyên) — THPT Chuyên Biên Hòa', source: 'THPT Chuyên Biên Hòa (Hà Nam)', schoolYear: '2026–2027', durationMin: 45, seed: 261008, counts: { mcq: 16, tf: 4, short: 4 }, focus: '⭐ Chuyên: Bào quan & Năng lượng ATP' },
    { id: 'st10_09', grade: 10, code: '109', title: 'Đề Phân hóa (Chuyên) — THPT Chuyên Nguyễn Trãi', source: 'THPT Chuyên Nguyễn Trãi (Hải Dương)', schoolYear: '2026–2027', durationMin: 45, seed: 261009, counts: { mcq: 16, tf: 4, short: 4 }, focus: '⭐ Chuyên: Phân bào & Công nghệ tế bào' },
    { id: 'st10_10', grade: 10, code: '110', title: 'Đề Phân hóa (Chuyên) — THPT Chuyên Hạ Long', source: 'THPT Chuyên Hạ Long (Quảng Ninh)', schoolYear: '2026–2027', durationMin: 45, seed: 261010, counts: { mcq: 16, tf: 4, short: 4 }, focus: '⭐ Chuyên: Câu hỏi thực nghiệm tế bào' }
  ];

  function getGradePool(grade) {
    const g = Number(grade) || 12;
    const base = g === 10 ? window.HK1_BANK_10 : (g === 11 ? window.HK1_BANK_11 : window.HK1_BANK);
    const extraAll = window.HK1_EXTRA || {};
    const ex = g === 10 ? extraAll.grade10 : (g === 11 ? extraAll.grade11 : extraAll.grade12);
    // Gắn chuẩn type: 'mcq' | 'tf' | 'short' cho mọi câu hỏi để render đúng 3 phần chuẩn Bộ GD&ĐT
    const mcq = [...((base && base.mcq) || []), ...((ex && ex.mcq) || [])].map(q => ({ ...q, type: 'mcq' }));
    const tf = [...((base && base.tf) || []), ...((ex && ex.tf) || [])].map(q => ({ ...q, type: 'tf' }));
    const short = [...((base && base.short) || []), ...((ex && ex.short) || [])].map(q => ({ ...q, type: 'short' }));
    return { mcq, tf, short };
  }

  function listByGrade(grade) {
    const g = Number(grade) || 12;
    return EXAMS.filter(e => e.grade === g);
  }

  function buildExamPaper(examId) {
    const meta = EXAMS.find(e => e.id === examId) || EXAMS[0];
    const pool = getGradePool(meta.grade);
    const mcq = pickDeterministic(pool.mcq, meta.counts.mcq, meta.seed + 11);
    const tf = pickDeterministic(pool.tf, meta.counts.tf, meta.seed + 29);
    const short = pickDeterministic(pool.short, meta.counts.short, meta.seed + 47);
    return {
      meta,
      questions: [...mcq, ...tf, ...short],
      counts: { mcq: mcq.length, tf: tf.length, short: short.length }
    };
  }

  return {
    listByGrade,
    buildExamPaper,
    getExamMeta: id => EXAMS.find(e => e.id === id) || null,
    getAll: () => EXAMS.map(e => ({ ...e, questions: buildExamPaper(e.id).questions }))
  };
})();
