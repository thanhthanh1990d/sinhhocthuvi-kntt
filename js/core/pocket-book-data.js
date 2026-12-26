/**
 * Dữ liệu nội dung "Sách đúc túi Sinh (10-11-12)" — Đợt 1 tập trung sâu Sinh học 12 (KNTT).
 * 13 bài học cốt lõi chia thành 4 chương, bám sát đề mục SGK Kết nối tri thức với cuộc sống.
 */
window.APP_POCKET_BOOK_DATA = (function () {
  function svgBox(title, body, height = 190) {
    return `<svg viewBox="0 0 600 ${height}" xmlns="http://www.w3.org/2000/svg" style="background:#f8fafc;border-radius:10px;border:1px solid #cbd5e1">
      <text x="300" y="24" text-anchor="middle" font-family="Be Vietnam Pro, Arial, sans-serif" font-size="13" font-weight="800" fill="#0b2e33">${title}</text>
      ${body}
    </svg>`;
  }

  const SVGS = {
    dna: () => (window.APP_LESSON_CURRICULUM && window.APP_LESSON_CURRICULUM.getDnaReplicationSvg)
      ? window.APP_LESSON_CURRICULUM.getDnaReplicationSvg()
      : svgBox('SƠ ĐỒ TÁI BẢN DNA', '<text x="300" y="100" text-anchor="middle" fill="#334155">1 DNA mẹ → 2 DNA con (bán bảo toàn)</text>'),

    centralDogma: () => svgBox('CƠ CHẾ TRUYỀN ĐẠT THÔNG TIN DI TRUYỀN', `
      <rect x="28" y="66" width="120" height="58" rx="12" fill="#0f766e"/>
      <text x="88" y="92" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">DNA</text>
      <text x="88" y="111" text-anchor="middle" font-size="10" fill="#ccfbf1">2 mạch xoắn kép</text>
      <line x1="152" y1="95" x2="226" y2="95" stroke="#0f766e" stroke-width="3"/>
      <polygon points="226,89 238,95 226,101" fill="#0f766e"/>
      <text x="195" y="84" text-anchor="middle" font-size="10" font-weight="700" fill="#0f766e">Phiên mã</text>
      <rect x="242" y="66" width="120" height="58" rx="12" fill="#0284c7"/>
      <text x="302" y="92" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">mRNA</text>
      <text x="302" y="111" text-anchor="middle" font-size="10" fill="#e0f2fe">1 mạch, có U</text>
      <line x1="366" y1="95" x2="438" y2="95" stroke="#d97706" stroke-width="3"/>
      <polygon points="438,89 450,95 438,101" fill="#d97706"/>
      <text x="406" y="84" text-anchor="middle" font-size="10" font-weight="700" fill="#b45309">Dịch mã</text>
      <rect x="454" y="66" width="120" height="58" rx="12" fill="#b45309"/>
      <text x="514" y="92" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">Protein</text>
      <text x="514" y="111" text-anchor="middle" font-size="10" fill="#fef3c7">Biểu hiện tính trạng</text>
      <path d="M 60 64 C 60 36, 116 36, 116 62" stroke="#0f766e" stroke-width="2.2" fill="none" stroke-dasharray="4,3"/>
      <text x="88" y="42" text-anchor="middle" font-size="10" font-weight="700" fill="#0f766e">Tái bản</text>
      <text x="300" y="158" text-anchor="middle" font-size="11" fill="#475569">Bộ ba mã hóa: 3 nu trên DNA (triplet) → 3 nu trên mRNA (codon) → 1 amino acid</text>
    `),

    operon: () => svgBox('CẤU TRÚC OPERON LAC Ở E. COLI', `
      <rect x="28" y="62" width="76" height="46" rx="8" fill="#64748b"/><text x="66" y="89" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">lacI</text>
      <text x="122" y="89" text-anchor="middle" font-size="16" font-weight="800" fill="#94a3b8">⋯</text>
      <rect x="142" y="62" width="74" height="46" rx="8" fill="#0284c7"/><text x="179" y="89" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">P</text>
      <rect x="220" y="62" width="74" height="46" rx="8" fill="#d97706"/><text x="257" y="89" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">O</text>
      <rect x="298" y="62" width="88" height="46" rx="8" fill="#15803d"/><text x="342" y="89" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">lacZ</text>
      <rect x="390" y="62" width="88" height="46" rx="8" fill="#16a34a"/><text x="434" y="89" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">lacY</text>
      <rect x="482" y="62" width="88" height="46" rx="8" fill="#22c55e"/><text x="526" y="89" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">lacA</text>
      <line x1="142" y1="122" x2="570" y2="122" stroke="#0f766e" stroke-width="2.5"/>
      <text x="356" y="140" text-anchor="middle" font-size="11" font-weight="700" fill="#0f766e">Vùng Operon Lac (P: Khởi động • O: Vận hành • Z-Y-A: Gene cấu trúc)</text>
      <text x="300" y="164" text-anchor="middle" font-size="11" fill="#334155">Không có lactose: Protein ức chế bám O (TẮT)  |  Có lactose: Bất hoạt protein ức chế (BẬT)</text>
    `),

    mutation: () => svgBox('3 DẠNG ĐỘT BIẾN ĐIỂM TRÊN GENE', `
      <rect x="30" y="54" width="166" height="96" rx="10" fill="#fee2e2" stroke="#ef4444"/>
      <text x="113" y="78" text-anchor="middle" font-size="12" font-weight="800" fill="#991b1b">Mất 1 cặp nu</text>
      <text x="113" y="103" text-anchor="middle" font-size="11" fill="#334155">Dịch khung đọc từ</text>
      <text x="113" y="120" text-anchor="middle" font-size="11" fill="#334155">vị trí đột biến →</text>
      <text x="113" y="138" text-anchor="middle" font-size="10" font-weight="700" fill="#b91c1c">Đổi nhiều aa</text>

      <rect x="217" y="54" width="166" height="96" rx="10" fill="#fef3c7" stroke="#f59e0b"/>
      <text x="300" y="78" text-anchor="middle" font-size="12" font-weight="800" fill="#92400e">Thêm 1 cặp nu</text>
      <text x="300" y="103" text-anchor="middle" font-size="11" fill="#334155">Dịch khung đọc từ</text>
      <text x="300" y="120" text-anchor="middle" font-size="11" fill="#334155">vị trí đột biến →</text>
      <text x="300" y="138" text-anchor="middle" font-size="10" font-weight="700" fill="#b45309">Đổi nhiều aa</text>

      <rect x="404" y="54" width="166" height="96" rx="10" fill="#dcfce7" stroke="#22c55e"/>
      <text x="487" y="78" text-anchor="middle" font-size="12" font-weight="800" fill="#166534">Thay thế 1 cặp nu</text>
      <text x="487" y="103" text-anchor="middle" font-size="11" fill="#334155">Chỉ ảnh hưởng tối đa</text>
      <text x="487" y="120" text-anchor="middle" font-size="11" fill="#334155">1 bộ ba mã hóa →</text>
      <text x="487" y="138" text-anchor="middle" font-size="10" font-weight="700" fill="#15803d">Ít nghiêm trọng hơn</text>
    `),

    chromosome: () => svgBox('CẤU TRÚC SIÊU HIỂN VI CỦA NHIỄM SẮC THỂ', `
      <line x1="28" y1="95" x2="105" y2="95" stroke="#1d4ed8" stroke-width="5"/>
      <text x="66" y="125" text-anchor="middle" font-size="10" font-weight="700" fill="#1d4ed8">DNA (2 nm)</text>
      <text x="122" y="99" font-size="16" fill="#64748b">→</text>
      <circle cx="158" cy="95" r="14" fill="#f59e0b"/><circle cx="192" cy="95" r="14" fill="#f59e0b"/>
      <text x="175" y="125" text-anchor="middle" font-size="10" font-weight="700" fill="#b45309">Nucleosome (10 nm)</text>
      <text x="234" y="99" font-size="16" fill="#64748b">→</text>
      <rect x="256" y="80" width="76" height="30" rx="8" fill="#0f766e"/>
      <text x="294" y="125" text-anchor="middle" font-size="10" font-weight="700" fill="#0f766e">Sợi NS (30 nm)</text>
      <text x="350" y="99" font-size="16" fill="#64748b">→</text>
      <rect x="372" y="74" width="84" height="42" rx="10" fill="#7c3aed"/>
      <text x="414" y="128" text-anchor="middle" font-size="10" font-weight="700" fill="#6d28d9">Vùng xếp cuộn</text>
      <text x="476" y="99" font-size="16" fill="#64748b">→</text>
      <path d="M 505 56 Q 528 95 505 134 M 548 56 Q 525 95 548 134" stroke="#be123c" stroke-width="10" stroke-linecap="round" fill="none"/>
      <text x="527" y="158" text-anchor="middle" font-size="10" font-weight="700" fill="#be123c">NST kép (kì giữa)</text>
    `),

    mendel: () => svgBox('QUY LUẬT MENDEL — TỈ LỆ PHÂN LI CHUẨN', `
      <rect x="36" y="54" width="246" height="106" rx="12" fill="#eff6ff" stroke="#3b82f6"/>
      <text x="159" y="78" text-anchor="middle" font-size="13" font-weight="800" fill="#1e40af">Lai 1 cặp tính trạng</text>
      <text x="159" y="102" text-anchor="middle" font-size="12" fill="#0f172a">Aa × Aa → F₂:</text>
      <text x="159" y="124" text-anchor="middle" font-size="12" font-weight="700" fill="#0f766e">1 AA : 2 Aa : 1 aa</text>
      <text x="159" y="144" text-anchor="middle" font-size="11" fill="#475569">Kiểu hình: 3 trội : 1 lặn</text>

      <rect x="318" y="54" width="246" height="106" rx="12" fill="#f0fdf4" stroke="#22c55e"/>
      <text x="441" y="78" text-anchor="middle" font-size="13" font-weight="800" fill="#166534">Lai 2 cặp tính trạng (PLĐL)</text>
      <text x="441" y="102" text-anchor="middle" font-size="12" fill="#0f172a">AaBb × AaBb → F₂:</text>
      <text x="441" y="124" text-anchor="middle" font-size="12" font-weight="700" fill="#15803d">9 : 3 : 3 : 1</text>
      <text x="441" y="144" text-anchor="middle" font-size="11" fill="#475569">Tỉ lệ chung = tích tỉ lệ riêng</text>
    `),

    hardy: () => svgBox('CẤU TRÚC DI TRUYỀN QUẦN THỂ NGẪU PHỐI', `
      <rect x="44" y="60" width="140" height="72" rx="12" fill="#0f766e"/>
      <text x="114" y="92" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">p²</text>
      <text x="114" y="114" text-anchor="middle" font-size="11" fill="#ccfbf1">Đồng hợp trội (AA)</text>
      <rect x="230" y="60" width="140" height="72" rx="12" fill="#0284c7"/>
      <text x="300" y="92" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">2pq</text>
      <text x="300" y="114" text-anchor="middle" font-size="11" fill="#e0f2fe">Dị hợp (Aa)</text>
      <rect x="416" y="60" width="140" height="72" rx="12" fill="#f59e0b"/>
      <text x="486" y="92" text-anchor="middle" font-size="22" font-weight="800" fill="#1f1606">q²</text>
      <text x="486" y="114" text-anchor="middle" font-size="11" fill="#451a03">Đồng hợp lặn (aa)</text>
      <text x="300" y="162" text-anchor="middle" font-size="12" font-weight="700" fill="#0b2e33">p + q = 1   •   p² + 2pq + q² = 1 (khi quần thể cân bằng Hardy–Weinberg)</text>
    `),

    pedigree: () => svgBox('QUY ƯỚC KÍ HIỆU PHẢ HỆ CƠ BẢN', `
      <rect x="64" y="66" width="38" height="38" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/>
      <text x="83" y="128" text-anchor="middle" font-size="11" font-weight="700" fill="#0f172a">Nam bình thường</text>
      <rect x="190" y="66" width="38" height="38" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.5"/>
      <text x="209" y="128" text-anchor="middle" font-size="11" font-weight="700" fill="#991b1b">Nam bị bệnh</text>
      <circle cx="348" cy="85" r="19" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/>
      <text x="348" y="128" text-anchor="middle" font-size="11" font-weight="700" fill="#0f172a">Nữ bình thường</text>
      <circle cx="480" cy="85" r="19" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.5"/>
      <text x="480" y="128" text-anchor="middle" font-size="11" font-weight="700" fill="#991b1b">Nữ bị bệnh</text>
      <text x="300" y="162" text-anchor="middle" font-size="11" fill="#475569">Mẹo nhanh: Bố mẹ bình thường sinh con bị bệnh → bệnh do gene LẶN quy định.</text>
    `),

    pyramid: () => svgBox('THÁP NĂNG LƯỢNG TRONG HỆ SINH THÁI (HIỆU SUẤT ~10%)', `
      <polygon points="300,44 252,82 348,82" fill="#dc2626"/><text x="300" y="72" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">SV tiêu thụ bậc 3 (0,1%)</text>
      <polygon points="244,86 356,86 392,120 208,120" fill="#f59e0b"/><text x="300" y="108" text-anchor="middle" font-size="11" font-weight="800" fill="#1f1606">SV tiêu thụ bậc 2 (1%)</text>
      <polygon points="200,124 400,124 446,154 154,154" fill="#0284c7"/><text x="300" y="143" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">SV tiêu thụ bậc 1 (10%)</text>
      <polygon points="146,158 454,158 498,184 102,184" fill="#15803d"/><text x="300" y="175" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">Sinh vật sản xuất (100%)</text>
    `, 196)
  };

  const BOOKS = [
    {
      grade: 10,
      title: 'Sinh học 10',
      subtitle: 'Kết nối tri thức với cuộc sống',
      status: 'upcoming',
      art: '🧫',
      meta: 'Tế bào & Vi sinh vật • Sắp ra mắt'
    },
    {
      grade: 11,
      title: 'Sinh học 11',
      subtitle: 'Kết nối tri thức với cuộc sống',
      status: 'upcoming',
      art: '🌿',
      meta: 'Trao đổi chất & Cảm ứng • Sắp ra mắt'
    },
    {
      grade: 12,
      title: 'Sinh học 12',
      subtitle: 'Kết nối tri thức với cuộc sống',
      status: 'ready',
      art: '🧬',
      meta: '4 chương • 13 bài học trang đôi'
    }
  ];

  const LESSONS_12 = [
    {
      id: 'sh12_01',
      chapter: 'ch1',
      chapterLabel: 'Chương 1 • Di truyền phân tử',
      title: 'Bài 1: DNA và cơ chế tái bản DNA',
      periods: 2,
      topicId: 'molecular',
      summary: 'Cấu trúc xoắn kép theo nguyên tắc bổ sung và cơ chế tái bản bán bảo toàn của DNA.',
      sections: [
        { head: 'I. Chức năng của DNA', bullets: ['Lưu giữ, bảo quản và truyền đạt thông tin di truyền qua các thế hệ.', 'Khả năng tái bản chính xác giúp ổn định thông tin di truyền.'] },
        { head: 'II. Cấu trúc hoá học của DNA', bullets: ['Đa phân từ 4 loại nucleotide: A, T, G, C.', '2 mạch polynucleotide ngược chiều (5\'→3\' và 3\'→5\').', 'A–T: 2 liên kết hydrogen; G–C: 3 liên kết hydrogen.'] },
        { head: 'III. Quá trình tái bản DNA', bullets: ['Nguyên tắc: bổ sung và bán bảo toàn.', 'DNA polymerase chỉ tổng hợp mạch mới theo chiều 5\'→3\'.', 'Mạch 3\'→5\' tổng hợp liên tục; mạch 5\'→3\' tạo đoạn Okazaki rồi DNA ligase nối.'] }
      ],
      remember: 'Công thức nhớ nhanh: N = 2A + 2G • H = 2A + 3G • Sau k lần tái bản từ 1 DNA tạo 2^k DNA con (luôn có 2 DNA chứa 1 mạch gốc).',
      svgFn: SVGS.dna,
      table: {
        head: ['Enzyme', 'Vai trò chính'],
        rows: [
          ['Tháo xoắn', 'Tách 2 mạch DNA mẹ thành chạc ba tái bản'],
          ['DNA polymerase', 'Kéo dài mạch mới theo chiều 5\'→3\''],
          ['DNA ligase', 'Nối các đoạn Okazaki trên mạch ra chậm']
        ]
      },
      quickCheck: {
        q: 'Một phân tử DNA nhân đôi liên tiếp 3 lần tạo ra bao nhiêu phân tử DNA con?',
        opts: ['3 phân tử', '6 phân tử', '8 phân tử', '16 phân tử'],
        ans: 2,
        exp: 'Số DNA con = 2^k = 2^3 = 8 phân tử (trong đó có 2 phân tử giữ 1 mạch gốc).'
      }
    },
    {
      id: 'sh12_02',
      chapter: 'ch1',
      chapterLabel: 'Chương 1 • Di truyền phân tử',
      title: 'Bài 2: Gene, phiên mã, dịch mã & hệ gene',
      periods: 3,
      topicId: 'molecular',
      summary: 'Cách thông tin từ DNA chuyển sang mRNA rồi tạo chuỗi polypeptide quyết định tính trạng.',
      sections: [
        { head: 'I. Gene và hệ gene', bullets: ['Gene là đoạn phân tử DNA mang thông tin quy định chuỗi polypeptide hoặc RNA.', 'Hệ gene là toàn bộ lượng DNA chứa trong tế bào của sinh vật.'] },
        { head: 'II. Phiên mã và dịch mã', bullets: ['Phiên mã: tổng hợp mRNA từ mạch khuôn 3\'→5\' nhờ RNA polymerase.', 'Dịch mã: ribosome đọc codon trên mRNA, tRNA mang amino acid theo nguyên tắc bổ sung anticodon–codon.'] },
        { head: 'III. Mã di truyền', bullets: ['Mã bộ ba (64 codon): 1 codon mở đầu AUG (Met), 3 codon kết thúc (UAA, UAG, UGA).', 'Đặc điểm: liên tục, không chồng lấp, thoái hóa và phổ biến.'] }
      ],
      remember: 'Nhớ mẹo: U–A–A (Uống Ăn An), U–A–G (Uống Ăn Gì), U–G–A (Uống Gì Ăn) là 3 bộ ba kết thúc không mã hóa amino acid.',
      svgFn: SVGS.centralDogma,
      table: {
        head: ['Phân tử', 'Đơn phân / Đặc điểm'],
        rows: [
          ['DNA', 'A, T, G, C • 2 mạch xoắn kép'],
          ['mRNA', 'A, U, G, C • mạch thẳng mang mã bộ ba'],
          ['tRNA', 'Mang anticodon và vận chuyển amino acid']
        ]
      },
      quickCheck: {
        q: 'Bộ ba nào sau đây là codon mở đầu quá trình dịch mã trên mRNA?',
        opts: ['UAA', 'AUG', 'UAG', 'UGA'],
        ans: 1,
        exp: 'AUG là codon mở đầu (ở sinh vật nhân thực mã hóa Methionine).'
      }
    },
    {
      id: 'sh12_03',
      chapter: 'ch1',
      chapterLabel: 'Chương 1 • Di truyền phân tử',
      title: 'Bài 3: Điều hòa biểu hiện gene (Operon Lac)',
      periods: 2,
      topicId: 'molecular',
      summary: 'Cơ chế bật/tắt phiên mã nhóm gene cấu trúc Z–Y–A ở vi khuẩn E. coli khi có/không lactose.',
      sections: [
        { head: 'I. Cấu trúc Operon Lac', bullets: ['Gồm: vùng khởi động P, vùng vận hành O và cụm gene cấu trúc lacZ, lacY, lacA.', 'Gene điều hòa lacI nằm ngoài operon, tổng hợp protein ức chế.'] },
        { head: 'II. Cơ chế điều hòa', bullets: ['Không có lactose: protein ức chế bám vào vùng O → chặn RNA polymerase → operon TẮT.', 'Có lactose: đồng phân allolactose bất hoạt protein ức chế → không bám O → phiên mã Z, Y, A → operon BẬT.'] },
        { head: 'III. Ý nghĩa', bullets: ['Giúp tế bào tiết kiệm năng lượng, chỉ tổng hợp enzyme khi thực sự cần thiết.'] }
      ],
      remember: 'Gene điều hòa lacI KHÔNG thuộc thành phần operon Lac nhưng luôn đóng vai trò "người gác cổng".',
      svgFn: SVGS.operon,
      table: {
        head: ['Môi trường', 'Trạng thái Operon Lac'],
        rows: [
          ['Không có lactose', 'Protein ức chế bám O → TẮT phiên mã'],
          ['Có lactose', 'Allolactose bất hoạt chất ức chế → BẬT phiên mã']
        ]
      },
      quickCheck: {
        q: 'Thành phần nào KHÔNG thuộc cấu trúc của một Operon Lac?',
        opts: ['Vùng khởi động (P)', 'Vùng vận hành (O)', 'Gene điều hòa (lacI)', 'Cụm gene cấu trúc Z-Y-A'],
        ans: 2,
        exp: 'Gene điều hòa lacI nằm trước operon Lac, không nằm trong cấu trúc của operon.'
      }
    },
    {
      id: 'sh12_04',
      chapter: 'ch1',
      chapterLabel: 'Chương 1 • Di truyền phân tử',
      title: 'Bài 4: Đột biến gene',
      periods: 2,
      topicId: 'molecular',
      summary: 'Các dạng đột biến điểm (mất, thêm, thay thế 1 cặp nu), nguyên nhân và vai trò trong tiến hóa.',
      sections: [
        { head: 'I. Khái niệm & phân loại', bullets: ['Biến đổi trong cấu trúc DNA liên quan đến 1 hoặc một số cặp nucleotide.', 'Đột biến điểm: mất, thêm hoặc thay thế 1 cặp nucleotide.'] },
        { head: 'II. Nguyên nhân & hậu quả', bullets: ['Nguyên nhân: rối loạn sinh lí–hóa sinh hoặc tác nhân vật lí, hóa học, sinh học.', 'Mất/thêm 1 cặp nu gây dịch khung đọc → thường biến đổi nhiều amino acid.'] },
        { head: 'III. Vai trò', bullets: ['Tạo allele mới, là nguồn nguyên liệu sơ cấp cho tiến hóa và chọn giống.'] }
      ],
      remember: 'Thay thế 1 cặp nu chỉ ảnh hưởng tối đa 1 bộ ba mã hóa; mất/thêm 1 cặp nu làm lệch toàn bộ khung đọc phía sau.',
      svgFn: SVGS.mutation,
      table: {
        head: ['Dạng đột biến', 'Mức độ ảnh hưởng thường gặp'],
        rows: [
          ['Mất / thêm 1 cặp nu', 'Dịch khung đọc → thay đổi lớn protein'],
          ['Thay thế 1 cặp nu', 'Đổi tối đa 1 amino acid hoặc đột biến im lặng']
        ]
      },
      quickCheck: {
        q: 'Dạng đột biến điểm nào thường ít làm thay đổi nhất cấu trúc chuỗi polypeptide?',
        opts: ['Mất 1 cặp nu đầu gene', 'Thêm 1 cặp nu đầu gene', 'Thay thế 1 cặp nu', 'Mất 2 cặp nu đầu gene'],
        ans: 2,
        exp: 'Thay thế 1 cặp nu không gây dịch khung đọc nên chỉ tác động tối đa đến 1 codon.'
      }
    },
    {
      id: 'sh12_07',
      chapter: 'ch2',
      chapterLabel: 'Chương 2 • Di truyền nhiễm sắc thể',
      title: 'Bài 7: Cấu trúc và chức năng của NST',
      periods: 2,
      topicId: 'inheritance',
      summary: 'Các bậc xoắn siêu hiển vi của nhiễm sắc thể ở sinh vật nhân thực và vai trò trong di truyền.',
      sections: [
        { head: 'I. Cấu trúc siêu hiển vi NST', bullets: ['Đơn vị cơ bản: Nucleosome (DNA quấn quanh lõi protein histone).', 'Thứ tự đóng xoắn: DNA (2 nm) → sợi cơ bản (10 nm) → sợi nhiễm sắc (30 nm) → vùng xếp cuộn → NST kép.'] },
        { head: 'II. Chức năng của NST', bullets: ['Lưu giữ, bảo quản và truyền đạt thông tin di truyền nhờ cơ chế tự nhân đôi và phân li.'] }
      ],
      remember: 'Nhớ nhanh thứ tự đường kính tăng dần: 2 nm → 10 nm → 30 nm → 300 nm → 700 nm (NST kì giữa quan sát rõ nhất).',
      svgFn: SVGS.chromosome,
      table: {
        head: ['Cấu trúc', 'Thành phần / Vai trò'],
        rows: [
          ['Nucleosome', '1 đoạn DNA ~147 cặp nu + 8 phân tử histone'],
          ['Tâm động', 'Nơi gắn thoi phân bào giúp NST di chuyển']
        ]
      },
      quickCheck: {
        q: 'Đơn vị cấu trúc cơ bản của sợi cơ bản trên NST sinh vật nhân thực là gì?',
        opts: ['Codon', 'Nucleosome', 'Ribosome', 'Centriole'],
        ans: 1,
        exp: 'Nucleosome gồm lõi 8 phân tử histone được DNA quấn quanh.'
      }
    },
    {
      id: 'sh12_08',
      chapter: 'ch2',
      chapterLabel: 'Chương 2 • Di truyền nhiễm sắc thể',
      title: 'Bài 8: Học thuyết di truyền của Mendel',
      periods: 3,
      topicId: 'inheritance',
      summary: 'Quy luật phân li, quy luật phân li độc lập và phương pháp giải nhanh bài tập lai.',
      sections: [
        { head: 'I. Quy luật phân li', bullets: ['Mỗi tính trạng do một cặp allele quy định.', 'Trong giảm phân, 2 allele tách nhau về giao tử (tỉ lệ 1:1 ở cơ thể dị hợp Aa).'] },
        { head: 'II. Quy luật phân li độc lập', bullets: ['Các cặp allele nằm trên các cặp NST tương đồng khác nhau phân li độc lập.', 'Tỉ lệ chung = tích tỉ lệ riêng của từng cặp tính trạng.'] }
      ],
      remember: 'Mẹo giải nhanh: AaBb × AaBb (trội hoàn toàn) → số loại kiểu gen = 3 × 3 = 9; số loại kiểu hình = 2 × 2 = 4 (9:3:3:1).',
      svgFn: SVGS.mendel,
      table: {
        head: ['Phép lai', 'Tỉ lệ kiểu hình F₁'],
        rows: [
          ['Aa × Aa', '3 trội : 1 lặn'],
          ['Aa × aa (lai phân tích)', '1 trội : 1 lặn'],
          ['AaBb × AaBb (PLĐL)', '9 : 3 : 3 : 1']
        ]
      },
      quickCheck: {
        q: 'Phép lai AaBb × AaBb (PLĐL, trội hoàn toàn) cho đời con có tỉ lệ kiểu hình:',
        opts: ['3 : 1', '1 : 1 : 1 : 1', '9 : 3 : 3 : 1', '1 : 2 : 1'],
        ans: 2,
        exp: '(3:1) × (3:1) = 9:3:3:1.'
      }
    },
    {
      id: 'sh12_10',
      chapter: 'ch2',
      chapterLabel: 'Chương 2 • Di truyền nhiễm sắc thể',
      title: 'Bài 10: Di truyền giới tính & liên kết giới tính',
      periods: 2,
      topicId: 'inheritance',
      summary: 'Cơ chế xác định giới tính XX/XY và đặc điểm di truyền của gene nằm trên NST X hoặc Y.',
      sections: [
        { head: 'I. Di truyền giới tính', bullets: ['Ở người và động vật có vú: XX là cái (đồng giao tử), XY là đực (dị giao tử).', 'Tỉ lệ giới tính thường xấp xỉ 1:1 do xác suất giao tử X và Y ngang nhau.'] },
        { head: 'II. Di truyền liên kết với giới tính', bullets: ['Gene trên vùng không tương đồng của X di truyền chéo (bố truyền cho con gái, mẹ truyền cho con trai).', 'Gene trên vùng không tương đồng của Y di truyền thẳng (chỉ truyền từ bố cho con trai).'] }
      ],
      remember: 'Ở người, bệnh máu khó đông và mù màu đỏ–lục do gene lặn trên NST X quy định nên nam mắc nhiều hơn nữ.',
      svgFn: SVGS.pedigree,
      table: {
        head: ['Vị trí gene', 'Đặc điểm di truyền'],
        rows: [
          ['Trên X (không tương đồng)', 'Di truyền chéo • nam dễ biểu hiện gene lặn'],
          ['Trên Y (không tương đồng)', 'Di truyền thẳng • chỉ có ở giới XY']
        ]
      },
      quickCheck: {
        q: 'Bệnh mù màu đỏ–lục ở người do gene lặn trên NST X quy định. Bố bị bệnh (X^aY) sẽ truyền NST mang gene bệnh cho:',
        opts: ['Tất cả con trai', 'Tất cả con gái', '50% con trai', 'Không truyền cho con'],
        ans: 1,
        exp: 'Bố truyền X^a cho tất cả con gái và truyền Y cho tất cả con trai.'
      }
    },
    {
      id: 'sh12_11',
      chapter: 'ch2',
      chapterLabel: 'Chương 2 • Di truyền nhiễm sắc thể',
      title: 'Bài 11: Liên kết gene và hoán vị gene',
      periods: 2,
      topicId: 'inheritance',
      summary: 'Cơ sở tế bào học của liên kết, hoán vị gene và cách lập bản đồ di truyền.',
      sections: [
        { head: 'I. Liên kết gene', bullets: ['Các gene nằm trên cùng một NST di truyền cùng nhau → hạn chế biến dị tổ hợp.', 'Giúp duy trì nhóm tính trạng quý trong chọn giống.'] },
        { head: 'II. Hoán vị gene', bullets: ['Xảy ra do trao đổi chéo giữa 2 chromatid không chị em ở kì đầu giảm phân I.', 'Tần số hoán vị f luôn ≤ 50%; 1% hoán vị = 1 cM trên bản đồ di truyền.'] }
      ],
      remember: 'Với kiểu gen AB/ab có tần số hoán vị f: giao tử liên kết (AB, ab) = (1 - f)/2; giao tử hoán vị (Ab, aB) = f/2.',
      svgFn: SVGS.mendel,
      table: {
        head: ['Chỉ số', 'Công thức nhanh'],
        rows: [
          ['Tần số hoán vị (f)', 'Số cá thể HVG / Tổng số cá thể (≤ 50%)'],
          ['Đơn vị bản đồ di truyền', '1 cM = 1% tần số hoán vị']
        ]
      },
      quickCheck: {
        q: 'Cơ thể có kiểu gen AB/ab giảm phân xảy ra hoán vị với tần số f = 20%. Tỉ lệ giao tử Ab là:',
        opts: ['40%', '20%', '10%', '5%'],
        ans: 2,
        exp: 'Ab là giao tử hoán vị nên chiếm tỉ lệ f/2 = 20%/2 = 10%.'
      }
    },
    {
      id: 'sh12_12',
      chapter: 'ch2',
      chapterLabel: 'Chương 2 • Di truyền nhiễm sắc thể',
      title: 'Bài 12: Đột biến nhiễm sắc thể',
      periods: 2,
      topicId: 'inheritance',
      summary: 'Phân biệt đột biến cấu trúc (mất, lặp, đảo, chuyển đoạn) và số lượng NST (lệch bội, đa bội).',
      sections: [
        { head: 'I. Đột biến cấu trúc NST', bullets: ['Gồm 4 dạng: mất đoạn, lặp đoạn, đảo đoạn và chuyển đoạn.', 'Mất đoạn thường gây hại nghiêm trọng; lặp đoạn tạo nguyên liệu tăng cường biểu hiện gene.'] },
        { head: 'II. Đột biến số lượng NST', bullets: ['Lệch bội: thay đổi số lượng ở 1 hoặc vài cặp NST (vd: Hội chứng Down 3 NST 21).', 'Đa bội: tăng nguyên bội số n (3n, 4n...) — thường gặp ở thực vật, tạo giống năng suất cao.'] }
      ],
      remember: 'Thể tam bội (3n) thường bất thụ nên được ứng dụng tạo quả không hạt (dưa hấu, chuối, nho).',
      svgFn: SVGS.chromosome,
      table: {
        head: ['Dạng đột biến', 'Ví dụ tiêu biểu'],
        rows: [
          ['Thể ba (2n + 1)', 'Hội chứng Down (3 NST số 21)'],
          ['Đa bội lẻ (3n)', 'Dưa hấu không hạt, chuối trồng']
        ]
      },
      quickCheck: {
        q: 'Hội chứng Down ở người là kết quả của dạng đột biến nào sau đây?',
        opts: ['Mất đoạn NST số 5', 'Thể ba (2n + 1) ở cặp NST 21', 'Đa bội 3n', 'Đảo đoạn NST giới tính'],
        ans: 1,
        exp: 'Người mắc hội chứng Down có 3 chiếc NST số 21 (2n + 1 = 47).'
      }
    },
    {
      id: 'sh12_15',
      chapter: 'ch3',
      chapterLabel: 'Chương 3 • Quần thể & DT người',
      title: 'Bài 15: Di truyền học quần thể',
      periods: 2,
      topicId: 'population',
      summary: 'Cấu trúc di truyền quần thể tự thụ phấn, ngẫu phối và định luật Hardy – Weinberg.',
      sections: [
        { head: 'I. Vốn gene & tần số allele', bullets: ['Với cấu trúc d(AA) : h(Aa) : r(aa) thì p(A) = d + h/2; q(a) = r + h/2.', 'Quần thể tự thụ phấn: tần số allele không đổi nhưng tỉ lệ dị hợp giảm dần qua các thế hệ.'] },
        { head: 'II. Định luật Hardy – Weinberg', bullets: ['Ở quần thể ngẫu phối lớn, không có chọn lọc/đột biến/di-nhập gene: p²AA + 2pqAa + q²aa = 1.', 'Đạt trạng thái cân bằng ngay sau 1 thế hệ ngẫu phối.'] }
      ],
      remember: 'Khi đề cho tỉ lệ cá thể mang tính trạng lặn (aa) ở quần thể cân bằng → lấy căn bậc 2 ngay để tìm q = √(r).',
      svgFn: SVGS.hardy,
      table: {
        head: ['Đặc điểm', 'Tự thụ phấn vs Ngẫu phối'],
        rows: [
          ['Tự thụ phấn', 'Tỉ lệ dị hợp Aa giảm 1/2 sau mỗi thế hệ'],
          ['Ngẫu phối (cân bằng)', 'p² + 2pq + q² = 1 duy trì ổn định']
        ]
      },
      quickCheck: {
        q: 'Quần thể ngẫu phối đang cân bằng có tỉ lệ aa = 0,16. Tần số allele A (p) là:',
        opts: ['0,4', '0,6', '0,8', '0,48'],
        ans: 1,
        exp: 'q = √0,16 = 0,4 ⇒ p = 1 - q = 0,6.'
      }
    },
    {
      id: 'sh12_17',
      chapter: 'ch3',
      chapterLabel: 'Chương 3 • Quần thể & DT người',
      title: 'Bài 17: Di truyền học người & Phả hệ',
      periods: 2,
      topicId: 'pedigree',
      summary: 'Phương pháp nghiên cứu phả hệ, xác định kiểu di truyền và tư vấn di truyền y học.',
      sections: [
        { head: 'I. Phương pháp nghiên cứu phả hệ', bullets: ['Dùng kí hiệu chuẩn theo dõi sự di truyền tính trạng qua nhiều thế hệ.', 'Xác định trội/lặn trước, sau đó kiểm tra NST thường hay liên kết giới tính.'] },
        { head: 'II. Tư vấn di truyền', bullets: ['Tính xác suất sinh con mắc bệnh cho các cặp vợ chồng có người thân mắc bệnh.', 'Kết hợp chẩn đoán trước sinh và sàng lọc sơ sinh để phòng ngừa.'] }
      ],
      remember: 'Mẹo đọc phả hệ 3 giây: Bố mẹ giống nhau sinh con KHÁC bố mẹ → tính trạng ở bố mẹ là TRỘI, ở con là LẶN.',
      svgFn: SVGS.pedigree,
      table: {
        head: ['Dấu hiệu phả hệ', 'Kết luận nhanh'],
        rows: [
          ['Bố mẹ bình thường, sinh con bệnh', 'Bệnh do gene LẶN'],
          ['Bố bệnh sinh con gái bình thường', 'Loại trừ trội liên kết X']
        ]
      },
      quickCheck: {
        q: 'Trong phả hệ, nếu bố mẹ đều bình thường nhưng sinh con gái bị bệnh thì bệnh do:',
        opts: ['Gene trội trên NST thường', 'Gene lặn trên NST thường', 'Gene lặn trên NST X', 'Gene trên NST Y'],
        ans: 1,
        exp: 'Con gái bệnh có bố bình thường → loại trừ lặn trên X; bố mẹ bình thường sinh con bệnh → gene lặn trên NST thường.'
      }
    },
    {
      id: 'sh12_20',
      chapter: 'ch4',
      chapterLabel: 'Chương 4 • Tiến hóa & Sinh thái',
      title: 'Bài 20: Bằng chứng tiến hóa & Darwin',
      periods: 2,
      topicId: 'evolution',
      summary: 'Các bằng chứng hóa thạch, giải phẫu so sánh, sinh học phân tử và chọn lọc tự nhiên.',
      sections: [
        { head: 'I. Các bằng chứng tiến hóa', bullets: ['Bằng chứng trực tiếp: hóa thạch.', 'Bằng chứng gián tiếp: cơ quan tương đồng, cơ quan thoái hóa, tế bào học và sinh học phân tử (DNA, protein).'] },
        { head: 'II. Học thuyết Darwin', bullets: ['Chọn lọc tự nhiên giữ lại cá thể có biến dị có lợi, đào thải biến dị có hại.', 'Kết quả: hình thành đặc điểm thích nghi và loài mới qua thời gian dài.'] }
      ],
      remember: 'Cơ quan tương đồng phản ánh tiến hóa phân li (cùng nguồn gốc); cơ quan tương tự phản ánh tiến hóa đồng quy.',
      svgFn: SVGS.centralDogma,
      table: {
        head: ['Loại cơ quan', 'Nguồn gốc & ý nghĩa'],
        rows: [
          ['Cơ quan tương đồng', 'Cùng nguồn gốc, chức năng có thể khác'],
          ['Cơ quan tương tự', 'Khác nguồn gốc, cùng chức năng']
        ]
      },
      quickCheck: {
        q: 'Cánh dơi và tay người là ví dụ về loại bằng chứng tiến hóa nào?',
        opts: ['Cơ quan tương tự', 'Cơ quan tương đồng', 'Cơ quan thoái hóa', 'Bằng chứng hóa thạch'],
        ans: 1,
        exp: 'Chi trước thú có cùng nguồn gốc phôi thai nhưng thực hiện chức năng khác nhau → cơ quan tương đồng.'
      }
    },
    {
      id: 'sh12_24',
      chapter: 'ch4',
      chapterLabel: 'Chương 4 • Tiến hóa & Sinh thái',
      title: 'Bài 24: Hệ sinh thái & Dòng năng lượng',
      periods: 2,
      topicId: 'ecology',
      summary: 'Cấu trúc hệ sinh thái, chuỗi – lưới thức ăn và hiệu suất sinh thái qua các bậc dinh dưỡng.',
      sections: [
        { head: 'I. Cấu trúc hệ sinh thái', bullets: ['Thành phần vô sinh (ánh sáng, nhiệt độ, nước, đất) và hữu sinh (SV sản xuất, tiêu thụ, phân giải).', 'Chuỗi thức ăn bắt đầu bằng SV sản xuất hoặc SV ăn mùn bã hữu cơ.'] },
        { head: 'II. Dòng năng lượng', bullets: ['Năng lượng truyền 1 chiều qua các bậc dinh dưỡng và thất thoát ~90% qua hô hấp/nhiệt.', 'Hiệu suất sinh thái trung bình giữa 2 bậc kế tiếp chỉ khoảng 10%.'] }
      ],
      remember: 'Vật chất được tuần hoàn trong chu trình sinh địa hóa, còn năng lượng truyền một chiều và KHÔNG quay trở lại.',
      svgFn: SVGS.pyramid,
      table: {
        head: ['Bậc dinh dưỡng', 'Tỉ lệ năng lượng còn lại'],
        rows: [
          ['SV sản xuất (bậc 1)', '100%'],
          ['SV tiêu thụ bậc 1', '~10%'],
          ['SV tiêu thụ bậc 2', '~1%']
        ]
      },
      quickCheck: {
        q: 'Hiệu suất truyền năng lượng trung bình từ bậc dinh dưỡng này sang bậc dinh dưỡng liền kề cao hơn khoảng:',
        opts: ['1%', '10%', '50%', '90%'],
        ans: 1,
        exp: 'Khoảng 90% năng lượng bị mất qua nhiệt/hô hấp, chỉ ~10% được tích lũy chuyển lên bậc trên.'
      }
    }
  ];

  const CHAPTERS = [
    { id: 'all', label: 'Tất cả (13 bài)' },
    { id: 'ch1', label: 'Cơ sở di truyền' },
    { id: 'ch2', label: 'Quy luật & Đột biến' },
    { id: 'ch3', label: 'Quần thể – Người' },
    { id: 'ch4', label: 'Tiến hóa & Sinh thái' }
  ];

  return {
    BOOKS,
    CHAPTERS,
    LESSONS_12
  };
})();
