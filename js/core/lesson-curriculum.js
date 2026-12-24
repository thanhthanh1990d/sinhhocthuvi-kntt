/**
 * Mục lục SGK Sinh học 10 / 11 / 12 (Kết nối tri thức với cuộc sống)
 * kèm đề mục khớp SGK, Yêu cầu cần đạt (YCCĐ), chỉ báo Năng lực số TT 02/2025,
 * sơ đồ SVG minh họa và bộ dữ liệu chuẩn vàng cho Bài 1 Sinh học 12.
 */
window.APP_LESSON_CURRICULUM = (function () {
  const NLS_FRAMEWORK = [
    { code: '1.1', domain: 'Khai thác dữ liệu số', desc: 'Tìm kiếm, chọn lọc tài liệu sinh học từ nguồn chính thống.' },
    { code: '1.2', domain: 'Kiểm chứng thông tin số', desc: 'Đối chiếu thông tin số/AI với sách giáo khoa để đảm bảo độ chính xác.' },
    { code: '2.1', domain: 'Giao tiếp & hợp tác số', desc: 'Trao đổi, chia sẻ sản phẩm học tập nhóm qua môi trường số an toàn.' },
    { code: '2.2', domain: 'Chia sẻ & trích dẫn nguồn', desc: 'Ghi rõ nguồn tư liệu, hình ảnh khoa học khi trình bày báo cáo.' },
    { code: '3.1', domain: 'Sáng tạo nội dung số', desc: 'Thiết kế sơ đồ, infographic hoặc video ngắn minh họa cơ chế sinh học.' },
    { code: '4.1', domain: 'An toàn & đạo đức số', desc: 'Tôn trọng bản quyền, bảo vệ dữ liệu cá nhân trong môi trường số.' },
    { code: '5.1', domain: 'Xử lí dữ liệu & mô phỏng', desc: 'Khai thác mô phỏng trực quan, bảng số liệu để rút ra quy luật sinh học.' },
    { code: '6.1', domain: 'Sử dụng AI có trách nhiệm', desc: 'Đặt câu lệnh rõ ràng, phản biện kết quả do AI cung cấp.' }
  ];

  // Sơ đồ vector DNA sắc nét (dùng được offline cả trong KHBD, PHT và Slide Canva)
  function getDnaReplicationSvg() {
    return `<svg viewBox="0 0 640 200" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:600px;height:auto;display:block;margin:6px auto;background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px">
      <text x="320" y="24" text-anchor="middle" font-family="Arial,sans-serif" font-size="14" font-weight="bold" fill="#0f172a">SƠ ĐỒ CẤU TRÚC XOẮN KÉP &amp; TÁI BẢN DNA (NGUYÊN TẮC BÁN BẢO TOÀN)</text>
      <!-- Mạch khuôn gốc -->
      <path d="M 35 72 L 260 72 C 300 72, 320 50, 380 50 L 605 50" stroke="#1d4ed8" stroke-width="5" fill="none"/>
      <path d="M 35 128 L 260 128 C 300 128, 320 150, 380 150 L 605 150" stroke="#1d4ed8" stroke-width="5" fill="none"/>
      <!-- Mạch mới tổng hợp -->
      <path d="M 330 78 L 605 78" stroke="#dc2626" stroke-width="4" stroke-dasharray="10,5" fill="none"/>
      <path d="M 330 122 L 605 122" stroke="#dc2626" stroke-width="4" stroke-dasharray="10,5" fill="none"/>
      <!-- Các cặp base A-T, G-C -->
      <g font-family="Arial,sans-serif" font-size="11" font-weight="bold" fill="#334155" text-anchor="middle">
        <line x1="75" y1="74" x2="75" y2="126" stroke="#64748b" stroke-width="2"/><text x="75" y="64">A</text><text x="75" y="143">T</text>
        <line x1="120" y1="74" x2="120" y2="126" stroke="#64748b" stroke-width="2"/><text x="120" y="64">G</text><text x="120" y="143">C</text>
        <line x1="165" y1="74" x2="165" y2="126" stroke="#64748b" stroke-width="2"/><text x="165" y="64">T</text><text x="165" y="143">A</text>
        <line x1="210" y1="74" x2="210" y2="126" stroke="#64748b" stroke-width="2"/><text x="210" y="64">C</text><text x="210" y="143">G</text>
        <line x1="420" y1="52" x2="420" y2="76" stroke="#ef4444" stroke-width="2"/><line x1="470" y1="52" x2="470" y2="76" stroke="#ef4444" stroke-width="2"/><line x1="520" y1="52" x2="520" y2="76" stroke="#ef4444" stroke-width="2"/>
        <line x1="420" y1="124" x2="420" y2="148" stroke="#ef4444" stroke-width="2"/><line x1="470" y1="124" x2="470" y2="148" stroke="#ef4444" stroke-width="2"/><line x1="520" y1="124" x2="520" y2="148" stroke="#ef4444" stroke-width="2"/>
      </g>
      <!-- Chú thích -->
      <circle cx="290" cy="100" r="17" fill="#f59e0b" opacity="0.9"/>
      <text x="290" y="104" text-anchor="middle" font-family="Arial,sans-serif" font-size="9" font-weight="bold" fill="#0f172a">Tháo</text>
      <text x="115" y="176" text-anchor="middle" font-family="Arial,sans-serif" font-size="11" fill="#1d4ed8" font-weight="bold">Phân tử DNA mẹ (2 mạch cũ)</text>
      <text x="480" y="176" text-anchor="middle" font-family="Arial,sans-serif" font-size="11" fill="#b91c1c" font-weight="bold">2 phân tử DNA con (1 mạch cũ + 1 mạch mới)</text>
    </svg>`;
  }

  // Dữ liệu chuẩn vàng cho Bài 1 Sinh học 12 (KNTT)
  const GOLD_SH12_01 = {
    sections: [
      {
        code: 'I',
        title: 'Chức năng của DNA',
        summary: 'DNA là vật chất di truyền chủ yếu ở hầu hết sinh vật, có chức năng lưu giữ, bảo quản và truyền đạt thông tin di truyền qua các thế hệ tế bào và cơ thể.',
        discoveryTask: 'Quan sát hiện tượng con sinh ra giống bố mẹ về màu mắt, nhóm máu. Dựa vào SGK, hãy nêu 3 chức năng chính của phân tử DNA và giải thích vì sao thông tin di truyền trên DNA có thể được bảo quản tương đối ổn định.'
      },
      {
        code: 'II',
        title: 'Cấu trúc hoá học của DNA',
        summary: 'DNA cấu tạo theo nguyên tắc đa phân, đơn phân là 4 loại nucleotide (A, T, G, C). Phân tử DNA gồm 2 mạch polynucleotide xoắn kép, ngược chiều nhau (5\'→3\' và 3\'→5\'), liên kết bằng liên kết hydrogen theo nguyên tắc bổ sung: A liên kết với T bằng 2 liên kết hydrogen, G liên kết với C bằng 3 liên kết hydrogen.',
        discoveryTask: 'Hoàn thành bảng so sánh cấu trúc 4 loại nucleotide (A, T, G, C) và xác định số liên kết hydrogen giữa các cặp base bổ sung. Cho biết chiều của 2 mạch polynucleotide trong phân tử DNA.'
      },
      {
        code: 'III',
        title: 'Quá trình tái bản DNA',
        summary: 'Quá trình tái bản DNA diễn ra theo nguyên tắc bổ sung và nguyên tắc bán bảo toàn nhờ sự tham gia của nhiều enzyme (enzyme tháo xoắn, RNA polymerase tổng hợp đoạn mồi, DNA polymerase tổng hợp mạch mới theo chiều 5\'→3\', DNA ligase nối các đoạn Okazaki). Kết quả: từ 1 phân tử DNA mẹ tạo thành 2 phân tử DNA con giống hệt nhau và giống DNA mẹ.',
        discoveryTask: 'Quan sát sơ đồ tái bản DNA, điền vai trò của từng enzyme (tháo xoắn, DNA polymerase, DNA ligase) và phân biệt cách tổng hợp mạch mới trên 2 mạch khuôn 3\'→5\' và 5\'→3\'.'
      }
    ],
    cloze: [
      { sec: 'I. Chức năng của DNA', text: 'DNA có chức năng lưu giữ, bảo quản và truyền đạt thông tin di truyền qua các thế hệ tế bào và cơ thể.', answer: 'truyền đạt thông tin di truyền' },
      { sec: 'I. Chức năng của DNA', text: 'Nhờ có khả năng tái bản chính xác, thông tin di truyền được sao chép ổn định từ tế bào mẹ sang tế bào con.', answer: 'tái bản chính xác' },
      { sec: 'II. Cấu trúc hoá học của DNA', text: 'DNA được cấu tạo theo nguyên tắc đa phân, đơn phân gồm 4 loại nucleotide là A, T, G và C.', answer: 'nucleotide' },
      { sec: 'II. Cấu trúc hoá học của DNA', text: 'Trong phân tử DNA xoắn kép, hai mạch polynucleotide xếp song song và ngược chiều nhau (5\'→3\' và 3\'→5\').', answer: 'ngược chiều nhau' },
      { sec: 'II. Cấu trúc hoá học của DNA', text: 'Theo nguyên tắc bổ sung, A liên kết với T bằng 2 liên kết hydrogen, G liên kết với C bằng 3 liên kết hydrogen.', answer: 'nguyên tắc bổ sung' },
      { sec: 'III. Quá trình tái bản DNA', text: 'Quá trình tái bản DNA diễn ra theo nguyên tắc bổ sung và nguyên tắc bán bảo toàn.', answer: 'bán bảo toàn' },
      { sec: 'III. Quá trình tái bản DNA', text: 'Enzyme DNA polymerase chỉ có thể tổng hợp mạch polynucleotide mới theo chiều 5\'→3\'.', answer: 'DNA polymerase' },
      { sec: 'III. Quá trình tái bản DNA', text: 'Trên mạch khuôn 5\'→3\', mạch mới được tổng hợp gián đoạn tạo các đoạn Okazaki rồi được nối lại nhờ enzyme ligase.', answer: 'Okazaki' }
    ],
    questions: [
      // PHẦN I: 10 câu TN (tỉ lệ 4 NB : 3 TH : 2 VD : 1 VDC)
      { type: 'mcq', level: 'nb', question: 'Đơn phân cấu tạo nên phân tử DNA là loại nào sau đây?', options: ['Amino acid.', 'Nucleotide.', 'Glucose.', 'Acid béo.'], answer: 1, explanation: 'DNA được cấu tạo theo nguyên tắc đa phân, đơn phân là nucleotide (A, T, G, C).' },
      { type: 'mcq', level: 'nb', question: 'Loại base nào sau đây KHÔNG có trong cấu trúc của DNA?', options: ['Adenine (A).', 'Thymine (T).', 'Uracil (U).', 'Cytosine (C).'], answer: 2, explanation: 'Uracil (U) chỉ có ở RNA; DNA chứa 4 loại base là A, T, G, C.' },
      { type: 'mcq', level: 'nb', question: 'Trong phân tử DNA xoắn kép, cặp base nào liên kết với nhau bằng 2 liên kết hydrogen?', options: ['A và T.', 'G và C.', 'A và G.', 'T và C.'], answer: 0, explanation: 'Theo nguyên tắc bổ sung, A liên kết với T bằng 2 liên kết hydrogen; G liên kết với C bằng 3 liên kết hydrogen.' },
      { type: 'mcq', level: 'nb', question: 'Enzyme nào có chức năng nối các đoạn Okazaki trong quá trình tái bản DNA?', options: ['DNA polymerase.', 'Enzyme tháo xoắn.', 'DNA ligase.', 'RNA polymerase.'], answer: 2, explanation: 'DNA ligase xúc tác nối các đoạn Okazaki tạo thành mạch polynucleotide hoàn chỉnh.' },
      { type: 'mcq', level: 'th', question: 'Phát biểu nào sau đây đúng về nguyên tắc bán bảo toàn trong tái bản DNA?', options: ['Mỗi DNA con gồm 2 mạch hoàn toàn mới.', 'Mỗi DNA con gồm 1 mạch cũ của mẹ và 1 mạch mới tổng hợp.', 'Một DNA con gồm 2 mạch cũ, DNA con kia gồm 2 mạch mới.', 'Cả 2 DNA con đều không có mạch nào giống DNA mẹ.'], answer: 1, explanation: 'Bán bảo toàn nghĩa là mỗi phân tử DNA con giữ lại một nửa (1 mạch) từ DNA mẹ ban đầu.' },
      { type: 'mcq', level: 'th', question: 'Vì sao trong tái bản DNA, một mạch mới được tổng hợp liên tục còn mạch kia tổng hợp gián đoạn?', options: ['Do DNA chỉ có 1 loại enzyme tháo xoắn.', 'Do DNA polymerase chỉ tổng hợp mạch mới theo chiều 5\'→3\' trên 2 mạch khuôn ngược chiều.', 'Do số lượng nucleotide A và G không bằng nhau.', 'Do đoạn mồi chỉ gắn được trên mạch khuôn 3\'→5\'.'], answer: 1, explanation: 'Vì hai mạch khuôn ngược chiều nhau mà DNA polymerase chỉ kéo dài theo chiều 5\'→3\'.' },
      { type: 'mcq', level: 'th', question: 'Chức năng chính của đoạn mồi RNA trong quá trình tái bản DNA là gì?', options: ['Tháo xoắn phân tử DNA mẹ.', 'Cung cấp đầu 3\'-OH tự do cho DNA polymerase bắt đầu tổng hợp mạch mới.', 'Cắt bỏ các nucleotide bị gắn sai.', 'Nối các đoạn Okazaki thành mạch liên tục.'], answer: 1, explanation: 'DNA polymerase không thể tự khởi đầu mạch mới nên cần đoạn mồi RNA cung cấp đầu 3\'-OH tự do.' },
      { type: 'mcq', level: 'vd', question: 'Một đoạn phân tử DNA có trình tự 1 mạch là 3\'-A-T-G-C-C-A-5\'. Trình tự của mạch bổ sung tương ứng là:', options: ['5\'-T-A-C-G-G-T-3\'.', '3\'-T-A-C-G-G-T-5\'.', '5\'-U-A-C-G-G-U-3\'.', '5\'-A-T-G-C-C-A-3\'.'], answer: 0, explanation: 'Áp dụng nguyên tắc bổ sung (A–T, G–C) và chiều ngược nhau: 5\'-T-A-C-G-G-T-3\'.' },
      { type: 'mcq', level: 'vd', question: 'Một phân tử DNA nhân đôi liên tiếp 3 lần tạo ra tổng cộng bao nhiêu phân tử DNA con?', options: ['3.', '6.', '8.', '16.'], answer: 2, explanation: 'Số phân tử DNA con sau k lần nhân đôi là 2^k = 2^3 = 8 phân tử.' },
      { type: 'mcq', level: 'vdc', question: 'Một đoạn DNA dài 3400 Å có số nucleotide loại A chiếm 20% tổng số nucleotide. Tổng số liên kết hydrogen của đoạn DNA này là:', options: ['2400.', '2600.', '2800.', '3000.'], answer: 1, explanation: 'N = (3400 × 2) / 3,4 = 2000 nu. A = T = 400; G = C = 600. Số liên kết H = 2A + 3G = 800 + 1800 = 2600.' },
      // PHẦN II: Đúng / Sai (4 mức: NB/TH/VD/VDC trong từng ý a/b/c/d)
      {
        type: 'tf', level: 'th',
        question: 'Khi nói về cấu trúc và quá trình tái bản của phân tử DNA, xét các nhận định sau:',
        statements: [
          { label: 'a', text: '[NB] DNA được cấu tạo theo nguyên tắc đa phân từ 4 loại đơn phân A, T, G, C.', answer: true },
          { label: 'b', text: '[TH] Hai mạch của phân tử DNA xoắn kép xếp song song và cùng chiều nhau.', answer: false },
          { label: 'c', text: '[VD] Từ 1 phân tử DNA mẹ nhân đôi 4 lần sẽ tạo ra 16 phân tử DNA con.', answer: true },
          { label: 'd', text: '[VDC] Trong 16 DNA con tạo ra từ DNA mẹ ban đầu đánh dấu 15N chuyển sang môi trường 14N, chỉ có 2 DNA con chứa hoàn toàn 15N.', answer: false }
        ],
        explanation: 'a Đúng; b Sai (ngược chiều); c Đúng (2^4 = 16); d Sai (chỉ có 2 DNA con chứa 1 mạch 15N và 1 mạch 14N).'
      },
      // PHẦN III: Trả lời ngắn (4:3:2:1 theo độ khó khi GV sinh thêm; bộ chuẩn 4 câu đủ 4 mức)
      { type: 'short', level: 'nb', question: 'Phân tử DNA được cấu tạo từ bao nhiêu loại nucleotide?', answer: '4', explanation: 'Gồm 4 loại nucleotide là A, T, G và C.' },
      { type: 'short', level: 'th', question: 'Cặp base G – C trong phân tử DNA liên kết với nhau bằng bao nhiêu liên kết hydrogen?', answer: '3', explanation: 'G và C liên kết bằng 3 liên kết hydrogen.' },
      { type: 'short', level: 'vd', question: 'Từ 1 phân tử DNA mẹ tái bản liên tiếp 5 lần sẽ tạo ra bao nhiêu phân tử DNA con?', answer: '32', explanation: '2^5 = 32 phân tử DNA con.' },
      { type: 'short', level: 'vdc', question: 'Một đoạn DNA có A = 300, G = 450. Tổng số liên kết hydrogen của đoạn DNA này là bao nhiêu?', answer: '1950', explanation: 'H = 2A + 3G = 2×300 + 3×450 = 600 + 1350 = 1950.' },
      // PHẦN IV: Tự luận (4 câu đủ 4 mức NB / TH / VD / VDC)
      { type: 'essay', level: 'nb', question: 'Nêu 3 chức năng sinh học chính của phân tử DNA.', explanation: 'Lưu giữ thông tin di truyền (1,0đ); bảo quản thông tin di truyền (0,5đ); truyền đạt thông tin di truyền qua các thế hệ (1,0đ).' },
      { type: 'essay', level: 'th', question: 'Giải thích vì sao cấu trúc xoắn kép theo nguyên tắc bổ sung giúp DNA bảo quản thông tin di truyền ổn định.', explanation: 'Liên kết hydrogen số lượng lớn giúp phân tử bền vững nhưng dễ tách mạch khi tái bản (1,0đ); liên kết hóa học bền trên khung đường–phosphate (0,75đ); sửa sai dễ nhờ mạch khuôn đối diện (0,75đ).' },
      { type: 'essay', level: 'vd', question: 'Phân biệt quá trình tổng hợp mạch mới trên mạch khuôn 3\'→5\' và mạch khuôn 5\'→3\' trong tái bản DNA.', explanation: 'Mạch khuôn 3\'→5\': tổng hợp liên tục, cùng chiều tháo xoắn (1,25đ); Mạch khuôn 5\'→3\': tổng hợp gián đoạn thành các đoạn Okazaki, ngược chiều tháo xoắn, cần DNA ligase nối (1,25đ).' },
      { type: 'essay', level: 'vdc', question: 'Nếu một sai sót xảy ra làm enzyme DNA ligase bị bất hoạt trong tế bào đang phân chia, quá trình tái bản DNA sẽ bị ảnh hưởng như thế nào? Giải thích.', explanation: 'Mạch dẫn đầu vẫn tổng hợp bình thường (0,5đ); trên mạch ra chậm, các đoạn Okazaki không thể nối liền với nhau → tạo nhiều đứt gãy trên mạch mới (1,25đ); dẫn tới DNA con không hoàn chỉnh và cản trở phân bào (0,75đ).' }
    ],
    diagramFn: getDnaReplicationSvg
  };

  const CURRICULUM = {
    10: [
      { id: 'sh10_01', title: 'Bài 1: Giới thiệu khái quát chương trình môn Sinh học', periods: 2, yccd: 'Nêu đối tượng, lĩnh vực nghiên cứu và vai trò của Sinh học đối với đời sống, phát triển bền vững.', nls: ['1.1', '3.1'], sections: [{ code: 'I', title: 'Đối tượng và các lĩnh vực nghiên cứu' }, { code: 'II', title: 'Mục tiêu môn Sinh học' }, { code: 'III', title: 'Vai trò của Sinh học trong đời sống' }] },
      { id: 'sh10_02', title: 'Bài 2: Phương pháp nghiên cứu và học tập môn Sinh học', periods: 2, yccd: 'Trình bày các phương pháp nghiên cứu (quan sát, làm việc trong phòng thí nghiệm, thực nghiệm) và giới thiệu Tin sinh học.', nls: ['1.1', '1.2', '6.1'], sections: [{ code: 'I', title: 'Phương pháp nghiên cứu Sinh học' }, { code: 'II', title: 'Vật liệu, thiết bị nghiên cứu' }, { code: 'III', title: 'Tin sinh học' }] },
      { id: 'sh10_04', title: 'Bài 4: Các nguyên tố hóa học và nước', periods: 2, yccd: 'Nêu vai trò của các nguyên tố hóa học và cấu trúc, tính chất, vai trò sinh học của nước.', nls: ['1.1', '3.1'], sections: [{ code: 'I', title: 'Các nguyên tố hóa học' }, { code: 'II', title: 'Nước và vai trò sinh học' }] },
      { id: 'sh10_05', title: 'Bài 5: Các phân tử sinh học', periods: 3, yccd: 'Phân tích cấu tạo và chức năng của carbohydrate, lipid, protein và nucleic acid.', nls: ['1.2', '3.1', '5.1'], sections: [{ code: 'I', title: 'Carbohydrate' }, { code: 'II', title: 'Lipid' }, { code: 'III', title: 'Protein' }, { code: 'IV', title: 'Nucleic acid' }] },
      { id: 'sh10_08', title: 'Bài 8: Tế bào nhân thực', periods: 3, yccd: 'Mô tả cấu trúc và chức năng các bào quan chủ yếu trong tế bào nhân thực; so sánh TB động vật và thực vật.', nls: ['2.1', '3.1', '5.1'], sections: [{ code: 'I', title: 'Đặc điểm chung tế bào nhân thực' }, { code: 'II', title: 'Cấu tạo tế bào nhân thực' }] },
      { id: 'sh10_11', title: 'Bài 11: Vận chuyển các chất qua màng sinh chất', periods: 2, yccd: 'Phân biệt vận chuyển thụ động, chủ động và xuất – nhập bào qua màng sinh chất.', nls: ['1.2', '5.1'], sections: [{ code: 'I', title: 'Vận chuyển thụ động' }, { code: 'II', title: 'Vận chuyển chủ động' }, { code: 'III', title: 'Xuất bào và nhập bào' }] },
      { id: 'sh10_14', title: 'Bài 14: Phân giải và tổng hợp các chất trong tế bào', periods: 3, yccd: 'Trình bày cơ chế hô hấp tế bào, lên men và quang hợp; giải thích vai trò chuyển hóa năng lượng.', nls: ['1.2', '3.1', '6.1'], sections: [{ code: 'I', title: 'Phân giải các chất trong tế bào' }, { code: 'II', title: 'Tổng hợp các chất trong tế bào' }] },
      { id: 'sh10_16', title: 'Bài 16: Chu kì tế bào và nguyên phân', periods: 2, yccd: 'Mô tả các pha chu kì tế bào, diễn biến và ý nghĩa của nguyên phân; liên hệ bệnh ung thư.', nls: ['1.1', '3.1', '4.1'], sections: [{ code: 'I', title: 'Chu kì tế bào' }, { code: 'II', title: 'Nguyên phân' }, { code: 'III', title: 'Ung thư và cách phòng tránh' }] },
      { id: 'sh10_17', title: 'Bài 17: Giảm phân', periods: 2, yccd: 'Trình bày diễn biến, kết quả và ý nghĩa di truyền của giảm phân.', nls: ['3.1', '5.1'], sections: [{ code: 'I', title: 'Cơ chế giảm phân' }, { code: 'II', title: 'Các yếu tố ảnh hưởng đến giảm phân' }] },
      { id: 'sh10_21', title: 'Bài 21: Trao đổi chất, sinh trưởng và sinh sản ở vi sinh vật', periods: 3, yccd: 'Phân tích các kiểu dinh dưỡng, sinh trưởng và sinh sản ở vi sinh vật; ứng dụng trong đời sống.', nls: ['1.2', '2.2', '6.1'], sections: [{ code: 'I', title: 'Trao đổi chất ở vi sinh vật' }, { code: 'II', title: 'Sinh trưởng của vi sinh vật' }, { code: 'III', title: 'Sinh sản ở vi sinh vật' }] },
      { id: 'sh10_24', title: 'Bài 24: Khái quát về virus', periods: 2, yccd: 'Mô tả cấu tạo, chu trình nhân lên của virus và các biện pháp phòng chống bệnh do virus.', nls: ['1.1', '4.1', '3.1'], sections: [{ code: 'I', title: 'Khái niệm và cấu tạo virus' }, { code: 'II', title: 'Quá trình nhân lên của virus' }] }
    ],
    11: [
      { id: 'sh11_01', title: 'Bài 1: Khái quát về trao đổi chất và chuyển hóa năng lượng', periods: 2, yccd: 'Nêu vai trò, dấu hiệu đặc trưng và các giai đoạn chuyển hóa năng lượng ở sinh vật.', nls: ['1.1', '3.1'], sections: [{ code: 'I', title: 'Vai trò trao đổi chất & chuyển hóa năng lượng' }, { code: 'II', title: 'Các dấu hiệu đặc trưng' }, { code: 'III', title: 'Các phương thức trao đổi chất' }] },
      { id: 'sh11_02', title: 'Bài 2: Trao đổi nước và khoáng ở thực vật', periods: 3, yccd: 'Trình bày con đường hấp thụ, vận chuyển nước – khoáng và cơ chế đóng mở khí khổng.', nls: ['1.2', '5.1', '6.1'], sections: [{ code: 'I', title: 'Vai trò của nước và khoáng' }, { code: 'II', title: 'Quá trình hấp thụ nước và khoáng' }, { code: 'III', title: 'Vận chuyển nước và thoát hơi nước' }] },
      { id: 'sh11_04', title: 'Bài 4: Quang hợp ở thực vật', periods: 3, yccd: 'Phân tích cơ chế quang hợp ở thực vật C3, C4, CAM và các yếu tố ảnh hưởng đến quang hợp.', nls: ['1.2', '3.1', '5.1'], sections: [{ code: 'I', title: 'Khái quát về quang hợp' }, { code: 'II', title: 'Cơ chế quang hợp (pha sáng, pha tối)' }, { code: 'III', title: 'Các yếu tố ảnh hưởng đến quang hợp' }] },
      { id: 'sh11_06', title: 'Bài 6: Hô hấp ở thực vật', periods: 2, yccd: 'Trình bày các con đường hô hấp tế bào ở thực vật và ứng dụng trong bảo quản nông sản.', nls: ['1.1', '2.1', '6.1'], sections: [{ code: 'I', title: 'Khái quát hô hấp ở thực vật' }, { code: 'II', title: 'Các con đường hô hấp' }, { code: 'III', title: 'Ứng dụng bảo quản nông sản' }] },
      { id: 'sh11_08', title: 'Bài 8: Dinh dưỡng và tiêu hóa ở động vật', periods: 2, yccd: 'So sánh các hình thức tiêu hóa ở động vật và vận dụng xây dựng chế độ dinh dưỡng hợp lí.', nls: ['1.1', '3.1', '4.1'], sections: [{ code: 'I', title: 'Quá trình dinh dưỡng' }, { code: 'II', title: 'Các hình thức tiêu hóa ở động vật' }] },
      { id: 'sh11_09', title: 'Bài 9: Hô hấp ở động vật', periods: 2, yccd: 'Phân biệt các hình thức trao đổi khí ở động vật và biện pháp bảo vệ hệ hô hấp.', nls: ['1.2', '3.1'], sections: [{ code: 'I', title: 'Vai trò hô hấp ở động vật' }, { code: 'II', title: 'Các hình thức trao đổi khí' }] },
      { id: 'sh11_10', title: 'Bài 10: Tuần hoàn ở động vật', periods: 3, yccd: 'So sánh hệ tuần hoàn hở – kín, đơn – kép; giải thích hoạt động tim mạch và điều hòa huyết áp.', nls: ['1.2', '5.1', '6.1'], sections: [{ code: 'I', title: 'Các dạng hệ tuần hoàn' }, { code: 'II', title: 'Cấu tạo và hoạt động của tim' }, { code: 'III', title: 'Hoạt động của hệ mạch' }] },
      { id: 'sh11_12', title: 'Bài 12: Miễn dịch ở người và động vật', periods: 2, yccd: 'Phân biệt miễn dịch không đặc hiệu và đặc hiệu; giải thích cơ chế tiêm chủng vaccine.', nls: ['1.1', '4.1', '6.1'], sections: [{ code: 'I', title: 'Khái niệm miễn dịch' }, { code: 'II', title: 'Miễn dịch không đặc hiệu và đặc hiệu' }] },
      { id: 'sh11_17', title: 'Bài 17: Cảm ứng ở động vật', periods: 3, yccd: 'Trình bày cơ chế dẫn truyền xung thần kinh qua neuron, synapse và phản xạ.', nls: ['3.1', '5.1'], sections: [{ code: 'I', title: 'Các hình thức cảm ứng' }, { code: 'II', title: 'Tế bào thần kinh và truyền tin qua synapse' }, { code: 'III', title: 'Phản xạ' }] },
      { id: 'sh11_20', title: 'Bài 20: Sinh trưởng và phát triển ở thực vật', periods: 2, yccd: 'Nêu vai trò hormone thực vật và ứng dụng trong trồng trọt.', nls: ['1.2', '2.2'], sections: [{ code: 'I', title: 'Đặc điểm sinh trưởng và phát triển' }, { code: 'II', title: 'Hormone thực vật' }] }
    ],
    12: [
      { id: 'sh12_01', title: 'Bài 1: DNA và cơ chế tái bản DNA', periods: 2, yccd: 'Phân tích cấu trúc hóa học của DNA và cơ chế tái bản theo nguyên tắc bổ sung, bán bảo toàn.', nls: ['1.2', '3.1', '5.1'], gold: GOLD_SH12_01, sections: GOLD_SH12_01.sections },
      { id: 'sh12_02', title: 'Bài 2: Gene, quá trình truyền đạt thông tin di truyền và hệ gene', periods: 3, yccd: 'Trình bày cơ chế phiên mã, dịch mã, mã di truyền và khái niệm hệ gene.', nls: ['1.2', '3.1', '6.1'], sections: [{ code: 'I', title: 'Gene và hệ gene' }, { code: 'II', title: 'Quá trình phiên mã và dịch mã' }, { code: 'III', title: 'Mã di truyền' }] },
      { id: 'sh12_03', title: 'Bài 3: Điều hòa biểu hiện gene', periods: 2, yccd: 'Mô tả cơ chế điều hòa hoạt động operon Lac ở E. coli và ý nghĩa sinh học.', nls: ['1.1', '5.1'], sections: [{ code: 'I', title: 'Thí nghiệm phát hiện operon Lac' }, { code: 'II', title: 'Cơ chế điều hòa biểu hiện gene' }, { code: 'III', title: 'Ý nghĩa điều hòa biểu hiện gene' }] },
      { id: 'sh12_04', title: 'Bài 4: Đột biến gene', periods: 2, yccd: 'Phân loại, nguyên nhân, cơ chế phát sinh và hậu quả của đột biến gene.', nls: ['1.2', '3.1', '6.1'], sections: [{ code: 'I', title: 'Khái niệm và các dạng đột biến gene' }, { code: 'II', title: 'Nguyên nhân và cơ chế phát sinh' }, { code: 'III', title: 'Vai trò của đột biến gene' }] },
      { id: 'sh12_07', title: 'Bài 7: Cấu trúc và chức năng của nhiễm sắc thể', periods: 2, yccd: 'Mô tả cấu trúc siêu hiển vi NST và vai trò trong lưu giữ, truyền đạt thông tin di truyền.', nls: ['1.1', '3.1'], sections: [{ code: 'I', title: 'Cấu trúc nhiễm sắc thể' }, { code: 'II', title: 'Chức năng nhiễm sắc thể' }] },
      { id: 'sh12_08', title: 'Bài 8: Học thuyết di truyền của Mendel', periods: 3, yccd: 'Giải thích quy luật phân li, phân li độc lập và vận dụng giải bài tập lai.', nls: ['2.1', '5.1', '6.1'], sections: [{ code: 'I', title: 'Bối cảnh ra đời thí nghiệm Mendel' }, { code: 'II', title: 'Quy luật phân li' }, { code: 'III', title: 'Quy luật phân li độc lập' }] },
      { id: 'sh12_10', title: 'Bài 10: Di truyền giới tính và di truyền liên kết với giới tính', periods: 2, yccd: 'Phân tích cơ chế xác định giới tính, di truyền liên kết X/Y và ứng dụng thực tiễn.', nls: ['1.2', '5.1'], sections: [{ code: 'I', title: 'Di truyền giới tính' }, { code: 'II', title: 'Di truyền liên kết với giới tính' }] },
      { id: 'sh12_11', title: 'Bài 11: Liên kết gene và hoán vị gene', periods: 2, yccd: 'Giải thích cơ sở tế bào học của liên kết, hoán vị gene và lập bản đồ di truyền.', nls: ['5.1', '6.1'], sections: [{ code: 'I', title: 'Liên kết gene' }, { code: 'II', title: 'Hoán vị gene' }, { code: 'III', title: 'Bản đồ di truyền' }] },
      { id: 'sh12_12', title: 'Bài 12: Đột biến nhiễm sắc thể', periods: 2, yccd: 'Phân biệt đột biến cấu trúc và số lượng NST; nêu ý nghĩa trong tiến hóa và chọn giống.', nls: ['1.2', '3.1', '4.1'], sections: [{ code: 'I', title: 'Đột biến cấu trúc NST' }, { code: 'II', title: 'Đột biến số lượng NST' }] },
      { id: 'sh12_15', title: 'Bài 15: Di truyền học quần thể', periods: 2, yccd: 'Trình bày định luật Hardy – Weinberg, cấu trúc di truyền quần thể tự thụ phấn và ngẫu phối.', nls: ['5.1', '6.1'], sections: [{ code: 'I', title: 'Cấu trúc di truyền quần thể' }, { code: 'II', title: 'Định luật Hardy – Weinberg' }] },
      { id: 'sh12_17', title: 'Bài 17: Di truyền học người', periods: 2, yccd: 'Phân tích phả hệ, tư vấn di truyền và phòng tránh bệnh tật di truyền ở người.', nls: ['1.2', '4.1', '5.1'], sections: [{ code: 'I', title: 'Phương pháp nghiên cứu phả hệ' }, { code: 'II', title: 'Y học tư vấn và liệu pháp gene' }] },
      { id: 'sh12_20', title: 'Bài 20: Bằng chứng tiến hóa & học thuyết Darwin', periods: 2, yccd: 'Phân tích các bằng chứng tiến hóa và cơ chế chọn lọc tự nhiên theo Darwin.', nls: ['1.1', '2.1', '3.1'], sections: [{ code: 'I', title: 'Các bằng chứng tiến hóa' }, { code: 'II', title: 'Học thuyết tiến hóa Darwin' }] },
      { id: 'sh12_24', title: 'Bài 24: Hệ sinh thái', periods: 2, yccd: 'Phân tích cấu trúc hệ sinh thái, chuỗi – lưới thức ăn và dòng năng lượng qua các bậc dinh dưỡng.', nls: ['1.2', '3.1', '5.1'], sections: [{ code: 'I', title: 'Khái niệm và cấu trúc hệ sinh thái' }, { code: 'II', title: 'Trao đổi vật chất và năng lượng' }] }
    ]
  };

  function listLessons(grade) {
    return CURRICULUM[Number(grade)] || CURRICULUM[12];
  }

  function getLessonById(id) {
    for (const g of [10, 11, 12]) {
      const hit = CURRICULUM[g].find(x => x.id === id);
      if (hit) return { ...hit, grade: g };
    }
    return null;
  }

  function getNlsByCodes(codes) {
    const set = new Set(Array.isArray(codes) ? codes : []);
    return NLS_FRAMEWORK.filter(item => set.has(item.code));
  }

  return {
    NLS_FRAMEWORK,
    listLessons,
    getLessonById,
    getNlsByCodes,
    getDnaReplicationSvg
  };
})();
