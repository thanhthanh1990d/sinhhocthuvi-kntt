/**
 * Mục lục CHÍNH XÁC 100% theo Sách giáo khoa Sinh học 12 (Kết nối tri thức với cuộc sống)
 * Đối chiếu trực tiếp trang 4 PDF (3 Phần • 8 Chương • 35 Bài + Bảng thuật ngữ)
 */
window.APP_POCKET_BOOK_TOC = (function () {
  const PARTS = [
    { id: 'p4', label: 'Phần bốn: DI TRUYỀN HỌC', page: 5 },
    { id: 'p5', label: 'Phần năm: TIẾN HOÁ', page: 97 },
    { id: 'p6', label: 'Phần sáu: SINH THÁI HỌC VÀ MÔI TRƯỜNG', page: 122 }
  ];

  const CHAPTERS = [
    { id: 'ch1', part: 'p4', code: 'Chương I', title: 'DI TRUYỀN PHÂN TỬ', page: 5 },
    { id: 'ch2', part: 'p4', code: 'Chương II', title: 'DI TRUYỀN NHIỄM SẮC THỂ', page: 36 },
    { id: 'ch3', part: 'p4', code: 'Chương III', title: 'MỞ RỘNG HỌC THUYẾT DI TRUYỀN NHIỄM SẮC THỂ', page: 78 },
    { id: 'ch4', part: 'p4', code: 'Chương IV', title: 'DI TRUYỀN QUẦN THỂ', page: 91 },
    { id: 'ch5', part: 'p5', code: 'Chương V', title: 'BẰNG CHỨNG VÀ CÁC HỌC THUYẾT TIẾN HOÁ', page: 97 },
    { id: 'ch6', part: 'p6', code: 'Chương VI', title: 'MÔI TRƯỜNG VÀ SINH THÁI HỌC QUẦN THỂ', page: 122 },
    { id: 'ch7', part: 'p6', code: 'Chương VII', title: 'SINH THÁI HỌC QUẦN XÃ', page: 141 },
    { id: 'ch8', part: 'p6', code: 'Chương VIII', title: 'SINH THÁI HỌC PHỤC HỒI, BẢO TỒN VÀ PHÁT TRIỂN BỀN VỮNG', page: 175 }
  ];

  // Đủ 35 bài chuẩn theo PDF SGK Sinh học 12 KNTT
  const LESSONS_LIST = [
    // Chương I: Di truyền phân tử
    { num: 1, id: 'b01', ch: 'ch1', part: 'p4', page: 5, topicId: 'molecular', title: 'DNA và cơ chế tái bản DNA' },
    { num: 2, id: 'b02', ch: 'ch1', part: 'p4', page: 9, topicId: 'molecular', title: 'Gene, quá trình truyền đạt thông tin di truyền và hệ gene' },
    { num: 3, id: 'b03', ch: 'ch1', part: 'p4', page: 18, topicId: 'molecular', title: 'Điều hoà biểu hiện gene' },
    { num: 4, id: 'b04', ch: 'ch1', part: 'p4', page: 23, topicId: 'molecular', title: 'Đột biến gene' },
    { num: 5, id: 'b05', ch: 'ch1', part: 'p4', page: 27, topicId: 'molecular', title: 'Công nghệ di truyền' },
    { num: 6, id: 'b06', ch: 'ch1', part: 'p4', page: 34, topicId: 'molecular', title: 'Thực hành: Tách chiết DNA', isLab: true },

    // Chương II: Di truyền nhiễm sắc thể
    { num: 7, id: 'b07', ch: 'ch2', part: 'p4', page: 36, topicId: 'inheritance', title: 'Cấu trúc và chức năng của nhiễm sắc thể' },
    { num: 8, id: 'b08', ch: 'ch2', part: 'p4', page: 40, topicId: 'inheritance', title: 'Học thuyết di truyền của Mendel' },
    { num: 9, id: 'b09', ch: 'ch2', part: 'p4', page: 46, topicId: 'inheritance', title: 'Mở rộng học thuyết Mendel' },
    { num: 10, id: 'b10', ch: 'ch2', part: 'p4', page: 50, topicId: 'inheritance', title: 'Di truyền giới tính và di truyền liên kết với giới tính' },
    { num: 11, id: 'b11', ch: 'ch2', part: 'p4', page: 54, topicId: 'inheritance', title: 'Liên kết gene và hoán vị gene' },
    { num: 12, id: 'b12', ch: 'ch2', part: 'p4', page: 60, topicId: 'inheritance', title: 'Đột biến nhiễm sắc thể' },
    { num: 13, id: 'b13', ch: 'ch2', part: 'p4', page: 68, topicId: 'pedigree', title: 'Di truyền học người và di truyền y học' },
    { num: 14, id: 'b14', ch: 'ch2', part: 'p4', page: 75, topicId: 'inheritance', title: 'Thực hành: Quan sát một số dạng đột biến nhiễm sắc thể', isLab: true },

    // Chương III: Mở rộng học thuyết di truyền NST
    { num: 15, id: 'b15', ch: 'ch3', part: 'p4', page: 78, topicId: 'inheritance', title: 'Di truyền gene ngoài nhân' },
    { num: 16, id: 'b16', ch: 'ch3', part: 'p4', page: 83, topicId: 'inheritance', title: 'Tương tác giữa kiểu gene với môi trường và thành tựu chọn giống' },
    { num: 17, id: 'b17', ch: 'ch3', part: 'p4', page: 88, topicId: 'inheritance', title: 'Thực hành: Thí nghiệm về thường biến ở cây trồng', isLab: true },

    // Chương IV: Di truyền quần thể
    { num: 18, id: 'b18', ch: 'ch4', part: 'p4', page: 91, topicId: 'population', title: 'Di truyền quần thể' },

    // Chương V: Bằng chứng và các học thuyết tiến hoá
    { num: 19, id: 'b19', ch: 'ch5', part: 'p5', page: 97, topicId: 'evolution', title: 'Các bằng chứng tiến hoá' },
    { num: 20, id: 'b20', ch: 'ch5', part: 'p5', page: 101, topicId: 'evolution', title: 'Quan niệm của Darwin về chọn lọc tự nhiên và hình thành loài' },
    { num: 21, id: 'b21', ch: 'ch5', part: 'p5', page: 106, topicId: 'evolution', title: 'Học thuyết tiến hoá tổng hợp hiện đại' },
    { num: 22, id: 'b22', ch: 'ch5', part: 'p5', page: 113, topicId: 'evolution', title: 'Tiến hoá lớn và quá trình phát sinh chủng loại' },

    // Chương VI: Môi trường và sinh thái học quần thể
    { num: 23, id: 'b23', ch: 'ch6', part: 'p6', page: 122, topicId: 'ecology', title: 'Môi trường và các nhân tố sinh thái' },
    { num: 24, id: 'b24', ch: 'ch6', part: 'p6', page: 128, topicId: 'ecology', title: 'Sinh thái học quần thể' },
    { num: 25, id: 'b25', ch: 'ch6', part: 'p6', page: 138, topicId: 'ecology', title: 'Thực hành: Xác định khu vực phân bố, kiểu phân bố cá thể và ước tính kích thước mật độ của quần thể thực vật hoặc động vật ít di chuyển', isLab: true },

    // Chương VII: Sinh thái học quần xã
    { num: 26, id: 'b26', ch: 'ch7', part: 'p6', page: 141, topicId: 'ecology', title: 'Quần xã sinh vật' },
    { num: 27, id: 'b27', ch: 'ch7', part: 'p6', page: 150, topicId: 'ecology', title: 'Thực hành: Tìm hiểu một số đặc trưng cơ bản của quần xã trong tự nhiên', isLab: true },
    { num: 28, id: 'b28', ch: 'ch7', part: 'p6', page: 152, topicId: 'ecology', title: 'Hệ sinh thái' },
    { num: 29, id: 'b29', ch: 'ch7', part: 'p6', page: 155, topicId: 'ecology', title: 'Trao đổi vật chất và chuyển hoá năng lượng trong hệ sinh thái' },
    { num: 30, id: 'b30', ch: 'ch7', part: 'p6', page: 161, topicId: 'ecology', title: 'Diễn thế' },
    { num: 31, id: 'b31', ch: 'ch7', part: 'p6', page: 165, topicId: 'ecology', title: 'Sinh quyển, khu sinh học và chu trình sinh - địa - hoá' },
    { num: 32, id: 'b32', ch: 'ch7', part: 'p6', page: 172, topicId: 'ecology', title: 'Thực hành: Thiết kế một hệ sinh thái nhân tạo', isLab: true },

    // Chương VIII: Sinh thái học phục hồi, bảo tồn và phát triển bền vững
    { num: 33, id: 'b33', ch: 'ch8', part: 'p6', page: 175, topicId: 'ecology', title: 'Sinh thái học phục hồi và bảo tồn đa dạng' },
    { num: 34, id: 'b34', ch: 'ch8', part: 'p6', page: 180, topicId: 'ecology', title: 'Phát triển bền vững' },
    { num: 35, id: 'b35', ch: 'ch8', part: 'p6', page: 188, topicId: 'ecology', title: 'Dự án: Tìm hiểu thực trạng bảo tồn sinh thái tại địa phương và đề xuất giải pháp bảo tồn', isProject: true }
  ];

  const GLOSSARY_TERMS = [
    { term: 'Allele', def: 'Các trạng thái khác nhau của cùng một gene nằm trên cùng một locus của cặp NST tương đồng.' },
    { term: 'Codon (Bộ ba mã hoá)', def: 'Trình tự 3 nucleotide liên tiếp trên mRNA quy định một amino acid hoặc tín hiệu kết thúc dịch mã.' },
    { term: 'Enzyme DNA polymerase', def: 'Enzyme xúc tác tổng hợp mạch polynucleotide mới theo chiều 5\'→3\' dựa trên mạch khuôn DNA.' },
    { term: 'Hệ gene (Genome)', def: 'Toàn bộ lượng vật chất di truyền (DNA) chứa trong tế bào của một sinh vật.' },
    { term: 'Hoán vị gene', def: 'Sự trao đổi đoạn tương ứng giữa 2 chromatid không chị em của cặp NST tương đồng ở kì đầu giảm phân I.' },
    { term: 'Liên kết gene', def: 'Hiện tượng các gene nằm trên cùng một NST di truyền cùng nhau thành nhóm liên kết.' },
    { term: 'Nucleosome', def: 'Đơn vị cấu trúc cơ bản của sợi cơ bản NST gồm đoạn DNA ~147 cặp nu quấn quanh lõi 8 phân tử histone.' },
    { term: 'Operon Lac', def: 'Cụm gồm vùng khởi động (P), vùng vận hành (O) và các gene cấu trúc Z, Y, A chịu sự điều hoà chung ở vi khuẩn E. coli.' },
    { term: 'Thường biến', def: 'Những biến đổi kiểu hình phát sinh trong đời sống cá thể dưới tác động trực tiếp của môi trường, không biến đổi kiểu gene.' },
    { term: 'Vốn gene', def: 'Tập hợp tất cả các allele của tất cả các gene trong một quần thể tại một thời điểm xác định.' }
  ];

  function getChapterById(chId) {
    return CHAPTERS.find(c => c.id === chId) || CHAPTERS[0];
  }

  return {
    PARTS,
    CHAPTERS,
    LESSONS_LIST,
    GLOSSARY_TERMS,
    getChapterById
  };
})();
