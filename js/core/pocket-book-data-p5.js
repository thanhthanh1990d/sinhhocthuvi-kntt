/**
 * Nội dung CHUYÊN SÂU Phần năm: TIẾN HOÁ (Chương V: Bài 19–22)
 * Theo đúng Master Standard (mục 5.1–5.4) SGK Sinh học 12 KNTT:
 * - Bài 19: Các bằng chứng tiến hoá (3 trang + SVGS.homologous)
 * - Bài 20: Quan niệm của Darwin về CLTN và hình thành loài (3 trang + SVGS.darwin)
 * - Bài 21: Học thuyết tiến hoá tổng hợp hiện đại (4 trang + Mô phỏng Canvas 2D CLTN & 5 nhân tố)
 * - Bài 22: Tiến hoá lớn và quá trình phát sinh chủng loại (3 trang + Mô phỏng Canvas 2D Cladogram & Hình thành loài)
 */
window.APP_POCKET_BOOK_P5 = (function () {
  function svgBox(title, body, h = 196) {
    return `<svg viewBox="0 0 600 ${h}" xmlns="http://www.w3.org/2000/svg" style="background:#f2f8f7;border-radius:10px;border:1px solid #cbd5e1">
      <text x="300" y="22" text-anchor="middle" font-family="Be Vietnam Pro, Arial, sans-serif" font-size="12.2" font-weight="800" fill="#0b2e33">${title}</text>
      ${body}
    </svg>`;
  }

  const SVGS = {
    homologous: () => svgBox('CƠ QUAN TƯƠNG ĐỒNG: XƯƠNG CHI TRƯỚC ĐỘNG VẬT CÓ XƯƠNG SỐNG', `
      <!-- Legend -->
      <rect x="78" y="32" width="12" height="9" rx="2" fill="#0f766e"/><text x="95" y="40" font-size="9.5" font-weight="700" fill="#0f172a">Xương cánh tay</text>
      <rect x="200" y="32" width="12" height="9" rx="2" fill="#0284c7"/><text x="217" y="40" font-size="9.5" font-weight="700" fill="#0f172a">Xương quay / trụ</text>
      <rect x="332" y="32" width="12" height="9" rx="2" fill="#eab308"/><text x="349" y="40" font-size="9.5" font-weight="700" fill="#0f172a">Xương cổ tay</text>
      <rect x="440" y="32" width="12" height="9" rx="2" fill="#ea580c"/><text x="457" y="40" font-size="9.5" font-weight="700" fill="#0f172a">Bàn &amp; ngón tay</text>

      <!-- Tay người -->
      <g transform="translate(22,52)">
        <rect x="0" y="0" width="128" height="114" rx="10" fill="#ffffff" stroke="#cbd5e1"/>
        <rect x="56" y="12" width="14" height="32" rx="5" fill="#0f766e"/>
        <rect x="53" y="46" width="9" height="28" rx="4" fill="#0284c7"/>
        <rect x="65" y="46" width="8" height="28" rx="4" fill="#38bdf8"/>
        <rect x="52" y="75" width="24" height="9" rx="3" fill="#eab308"/>
        <path d="M51 85 L44 96 M56 85 L54 103 M62 85 L62 105 M68 85 L70 103 M74 85 L78 99" stroke="#ea580c" stroke-width="3.2" stroke-linecap="round"/>
        <text x="64" y="130" text-anchor="middle" font-size="11" font-weight="800" fill="#0f766e">Tay người</text>
        <text x="64" y="143" text-anchor="middle" font-size="9.2" fill="#475569">Cầm nắm</text>
      </g>

      <!-- Chi trước mèo -->
      <g transform="translate(164,52)">
        <rect x="0" y="0" width="128" height="114" rx="10" fill="#ffffff" stroke="#cbd5e1"/>
        <path d="M58 14 L52 46" stroke="#0f766e" stroke-width="12" stroke-linecap="round"/>
        <path d="M50 48 L62 76" stroke="#0284c7" stroke-width="8" stroke-linecap="round"/>
        <path d="M58 48 L70 76" stroke="#38bdf8" stroke-width="7" stroke-linecap="round"/>
        <rect x="55" y="75" width="22" height="8" rx="3" fill="#eab308"/>
        <path d="M56 85 L53 98 M62 85 L62 100 M68 85 L69 99 M74 85 L78 97" stroke="#ea580c" stroke-width="3.6" stroke-linecap="round"/>
        <text x="64" y="130" text-anchor="middle" font-size="11" font-weight="800" fill="#0f766e">Chi trước mèo</text>
        <text x="64" y="143" text-anchor="middle" font-size="9.2" fill="#475569">Đi, chạy, vồ mồi</text>
      </g>

      <!-- Vây cá voi -->
      <g transform="translate(306,52)">
        <rect x="0" y="0" width="128" height="114" rx="10" fill="#ffffff" stroke="#cbd5e1"/>
        <path d="M24 22 Q95 16 106 58 Q96 96 36 86 Q22 60 24 22 Z" fill="#e0f2fe" stroke="#7dd3fc" stroke-width="1.4"/>
        <rect x="30" y="42" width="18" height="14" rx="5" fill="#0f766e"/>
        <rect x="50" y="38" width="13" height="11" rx="4" fill="#0284c7"/>
        <rect x="50" y="52" width="13" height="11" rx="4" fill="#38bdf8"/>
        <rect x="65" y="39" width="10" height="23" rx="3" fill="#eab308"/>
        <path d="M77 41 L92 36 M77 47 L99 48 M77 54 L96 63 M77 60 L88 73" stroke="#ea580c" stroke-width="3.2" stroke-linecap="round"/>
        <text x="64" y="130" text-anchor="middle" font-size="11" font-weight="800" fill="#0f766e">Vây cá voi</text>
        <text x="64" y="143" text-anchor="middle" font-size="9.2" fill="#475569">Bơi lội</text>
      </g>

      <!-- Cánh dơi -->
      <g transform="translate(448,52)">
        <rect x="0" y="0" width="128" height="114" rx="10" fill="#ffffff" stroke="#cbd5e1"/>
        <path d="M16 44 L36 62 L52 38 L108 18 L112 52 L96 86 L68 94 L32 82 Z" fill="#fef3c7" stroke="#f59e0b" stroke-width="1.2"/>
        <path d="M16 44 L34 62" stroke="#0f766e" stroke-width="9" stroke-linecap="round"/>
        <path d="M36 62 L51 39" stroke="#0284c7" stroke-width="6" stroke-linecap="round"/>
        <rect x="48" y="33" width="10" height="10" rx="3" fill="#eab308"/>
        <path d="M54 32 L54 18 M56 34 L106 18 M57 38 L110 50 M56 42 L94 82 M52 44 L67 90" stroke="#ea580c" stroke-width="2.5" stroke-linecap="round"/>
        <text x="64" y="130" text-anchor="middle" font-size="11" font-weight="800" fill="#0f766e">Cánh dơi</text>
        <text x="64" y="143" text-anchor="middle" font-size="9.2" fill="#475569">Bay lượn</text>
      </g>
    `, 204),

    darwin: () => svgBox('CƠ CHẾ CHỌN LỌC TỰ NHIÊN &amp; HÌNH THÀNH LOÀI THEO DARWIN', `
      <defs>
        <marker id="dwArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#0f766e"/>
        </marker>
      </defs>
      <!-- 4 step cards -->
      <rect x="18" y="42" width="128" height="96" rx="10" fill="#ffffff" stroke="#0f766e" stroke-width="1.6"/>
      <circle cx="82" cy="60" r="11" fill="#0f766e"/><text x="82" y="64" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff">1</text>
      <text x="82" y="83" text-anchor="middle" font-size="10.6" font-weight="800" fill="#0b2e33">Biến dị cá thể</text>
      <text x="82" y="99" text-anchor="middle" font-size="9.2" fill="#475569">Màu sắc, kích thước</text>
      <text x="82" y="112" text-anchor="middle" font-size="9.2" fill="#475569">phát sinh vô hướng</text>
      <text x="82" y="126" text-anchor="middle" font-size="9" font-weight="700" fill="#0f766e">→ Nguyên liệu CLTN</text>

      <line x1="146" y1="90" x2="164" y2="90" stroke="#0f766e" stroke-width="2.2" marker-end="url(#dwArr)"/>

      <rect x="166" y="42" width="128" height="96" rx="10" fill="#ffffff" stroke="#0284c7" stroke-width="1.6"/>
      <circle cx="230" cy="60" r="11" fill="#0284c7"/><text x="230" y="64" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff">2</text>
      <text x="230" y="83" text-anchor="middle" font-size="10.6" font-weight="800" fill="#0b2e33">Đấu tranh sinh tồn</text>
      <text x="230" y="99" text-anchor="middle" font-size="9.2" fill="#475569">Sinh sản dư thừa</text>
      <text x="230" y="112" text-anchor="middle" font-size="9.2" fill="#475569">nhưng nguồn sống</text>
      <text x="230" y="126" text-anchor="middle" font-size="9" font-weight="700" fill="#0284c7">có giới hạn</text>

      <line x1="294" y1="90" x2="312" y2="90" stroke="#0f766e" stroke-width="2.2" marker-end="url(#dwArr)"/>

      <rect x="314" y="42" width="128" height="96" rx="10" fill="#ffffff" stroke="#eab308" stroke-width="1.8"/>
      <circle cx="378" cy="60" r="11" fill="#d97706"/><text x="378" y="64" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff">3</text>
      <text x="378" y="83" text-anchor="middle" font-size="10.6" font-weight="800" fill="#0b2e33">Sống sót ưu thế</text>
      <text x="378" y="99" text-anchor="middle" font-size="9.2" fill="#475569">Cá thể thích nghi</text>
      <text x="378" y="112" text-anchor="middle" font-size="9.2" fill="#475569">sống sót &amp; sinh sản</text>
      <text x="378" y="126" text-anchor="middle" font-size="9" font-weight="700" fill="#b45309">nhiều hơn</text>

      <line x1="442" y1="90" x2="460" y2="90" stroke="#0f766e" stroke-width="2.2" marker-end="url(#dwArr)"/>

      <rect x="462" y="42" width="120" height="96" rx="10" fill="#dcfce7" stroke="#15803d" stroke-width="1.8"/>
      <circle cx="522" cy="60" r="11" fill="#15803d"/><text x="522" y="64" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff">4</text>
      <text x="522" y="83" text-anchor="middle" font-size="10.6" font-weight="800" fill="#14532d">Loài mới</text>
      <text x="522" y="99" text-anchor="middle" font-size="9.2" fill="#166534">Tích luỹ biến dị</text>
      <text x="522" y="112" text-anchor="middle" font-size="9.2" fill="#166534">qua nhiều thế hệ</text>
      <text x="522" y="126" text-anchor="middle" font-size="9" font-weight="700" fill="#15803d">→ Phân li tính trạng</text>

      <rect x="14" y="150" width="572" height="30" rx="8" fill="#fef3c7" stroke="#f59e0b"/>
      <text x="300" y="169" text-anchor="middle" font-size="9.2" font-weight="700" fill="#92400e">Lưu ý hiện đại: Thời Darwin CHƯA biết cơ chế phát sinh biến dị (đột biến gene/NST) và quy luật di truyền Mendel.</text>
    `, 192)
  };

  function makeLesson(cfg) { return cfg; }

  const DEEP = {
    b19: makeLesson({
      intro: 'Vì sao tay người, cánh dơi và vây cá voi có hình dạng và chức năng hoàn toàn khác nhau, nhưng lại có cùng một sơ đồ cấu tạo xương bên trong?',
      sec1: { h: 'I. Bằng chứng hoá thạch & giải phẫu so sánh', bullets: [
        'Bằng chứng hoá thạch (bằng chứng TRỰC TIẾP): di tích sinh vật cổ trong tầng đá trầm tích, xác định tuổi bằng đồng vị phóng xạ (¹⁴C, ⁴⁰K) → cho biết lịch sử phát sinh, phát triển và tuyệt chủng.',
        'Cơ quan tương đồng: cùng nguồn gốc phôi thai, thực hiện chức năng khác nhau (tay người – cánh dơi – vây cá voi – chi trước mèo; gai xương rồng – tua cuốn đậu Hà Lan) → phản ánh tiến hoá PHÂN LI.',
        'Cơ quan tương tự: khác nguồn gốc, cùng chức năng (cánh chim – cánh bướm; gai xương rồng – gai hoa hồng) → phản ánh tiến hoá HỘI TỤ. Cơ quan thoái hoá (ruột thừa, xương cùng) là bằng chứng tiến hoá từ tổ tiên.'
      ]},
      sec2: { h: 'II. Bằng chứng phôi sinh học & địa lí sinh vật học', bullets: [
        'Phôi sinh học so sánh: giai đoạn sớm, phôi các loài động vật có xương sống (cá, lưỡng cư, bò sát, chim, thú) đều có khe mang, đuôi… giống nhau.',
        'Địa lí sinh vật học: sự phân bố các loài đặc hữu (như thú có túi ở Australia) gắn liền với lịch sử tách rời các lục địa (thuyết kiến tạo mảng).'
      ]},
      sec3: { h: 'III. Bằng chứng sinh học phân tử & tế bào', bullets: [
        'Bằng chứng tế bào: mọi sinh vật đều cấu tạo từ tế bào, có màng sinh chất, tế bào chất, ribosome và hệ gene DNA (hoặc RNA ở một số virus).',
        'Bằng chứng phân tử: dùng chung mã di truyền (tính phổ biến), cùng cấu tạo từ 20 loại amino acid; mức độ tương đồng trình tự DNA / protein phản ánh độ gần gũi họ hàng (ví dụ: người – tinh tinh tương đồng DNA > 98%).'
      ]},
      core: 'Cơ quan tương đồng là bằng chứng của tiến hoá phân li từ tổ tiên chung; bằng chứng phân tử (DNA, protein) có độ chính xác cao nhất khi xây dựng cây phát sinh chủng loại.',
      svgFn: SVGS.homologous,
      table: { head: ['Loại bằng chứng', 'Đặc điểm nhận diện', 'Ý nghĩa tiến hoá'], rows: [
        ['Hoá thạch', 'Xương, dấu vết, hổ phách trong tầng đá', 'Trực tiếp; xác định tuổi & trình tự xuất hiện'],
        ['Tương đồng', 'Cùng nguồn gốc, khác chức năng', 'Tiến hoá phân li từ tổ tiên chung'],
        ['Tương tự', 'Khác nguồn gốc, cùng chức năng', 'Tiến hoá hội tụ do sống môi trường giống nhau'],
        ['Thoái hoá', 'Di tích nhỏ, mất/giảm chức năng', 'Biến thể của cơ quan tương đồng'],
        ['Phân tử (DNA/aa)', 'So sánh sai khác trình tự nu / amino acid', 'Đo chính xác khoảng cách di truyền giữa các loài']
      ]},
      formula: 'Mức độ tương đồng DNA / chuỗi polypeptide càng cao ⇒ Quan hệ họ hàng càng gần ⇒ Thời điểm phân tách khỏi tổ tiên chung càng gần đây.',
      example: { q: 'So sánh trình tự chuỗi β-hemoglobin: người khác khỉ Rhesus 8 aa, khác ngựa 43 aa, khác cá mập 125 aa. Loài nào có họ hàng gần người nhất?', sol: 'Số amino acid sai khác càng ít thì quan hệ họ hàng càng gần ⇒ Khỉ Rhesus (chỉ khác 8 aa) có quan hệ gần người nhất, xa nhất là cá mập (125 aa).' },
      life: 'So sánh trình tự DNA ty thể và hệ gene giúp truy vết đường di cư của loài người cổ đại, bảo tồn loài quý hiếm và phát hiện nguồn gốc ổ dịch virus.',
      didYouKnow: 'Người và tinh tinh chia sẻ hơn 98% trình tự nucleotide ở các vùng DNA mã hoá — thậm chí gần hơn nhiều so với mức độ giống nhau giữa ngựa và bò!',
      checks: [
        { q: 'Cặp cơ quan nào sau đây là cơ quan tương đồng?', opts: ['Cánh chim và cánh bướm', 'Tay người và vây cá voi', 'Gai xương rồng và gai hoa hồng', 'Mang cá và mang tôm'], ans: 1, exp: 'Tay người và vây cá voi đều phát triển từ chi trước của tổ tiên động vật có xương sống.' },
        { q: 'Bằng chứng tiến hoá nào được xem là bằng chứng trực tiếp?', opts: ['Hoá thạch', 'Cơ quan tương đồng', 'Mã di truyền', 'Phôi sinh học'], ans: 0, exp: 'Hoá thạch là di tích thật của sinh vật cổ đại được bảo tồn trong các tầng đất đá.' }
      ]
    }),

    b20: makeLesson({
      intro: 'Trên quần đảo Galápagos, vì sao hơn 13 loài chim sẻ có kích thước và hình dạng mỏ khác hẳn nhau dù đều bắt nguồn từ một loài chim sẻ đất liền?',
      sec1: { h: 'I. Quá trình hình thành giả thuyết của Darwin', bullets: [
        'Quan sát thực tế trên tàu Beagle (1831–1836): sự đa dạng của chim sẻ và rùa khổng lồ tại Galápagos, cùng kinh nghiệm chọn giống vật nuôi – cây trồng (chọn lọc nhân tạo).',
        'Darwin đề xuất mọi sinh vật đều có chung nguồn gốc và tiến hoá chủ yếu nhờ chọn lọc tự nhiên (CLTN).'
      ]},
      sec2: { h: 'II. Nội dung chính học thuyết tiến hoá Darwin', bullets: [
        'Biến dị cá thể: các cá thể cùng loài luôn khác nhau về nhiều đặc điểm, phát sinh vô hướng trong quá trình sinh sản → nguồn nguyên liệu của tiến hoá.',
        'Đấu tranh sinh tồn: sinh vật có xu hướng sinh sản theo cấp số nhân, nhưng nguồn thức ăn và không gian có hạn → xảy ra cạnh tranh sinh tồn.',
        'Chọn lọc tự nhiên: giữ lại cá thể mang biến dị có lợi (sống sót và sinh sản nhiều hơn), đào thải cá thể kém thích nghi → hình thành đặc điểm thích nghi.',
        'Hình thành loài mới: CLTN tác động theo nhiều hướng khác nhau trong môi trường khác nhau gây phân li tính trạng, dần tạo thành các loài mới từ 1 loài tổ tiên.'
      ]},
      sec3: { h: 'III. Đóng góp & hạn chế lịch sử của Darwin', bullets: [
        'Đóng góp lớn: lần đầu tiên giải thích khoa học, thống nhất về cơ chế hình thành đặc điểm thích nghi và đa dạng sinh giới từ tổ tiên chung.',
        'Hạn chế: chưa giải thích được nguyên nhân phát sinh biến dị và cơ chế di truyền các biến dị (do thời đó chưa có di truyền học Mendel và thuyết gene).'
      ]},
      core: 'Với Darwin, chọn lọc tự nhiên là sự sống sót và sinh sản ưu thế của những cá thể mang biến dị thích nghi hơn trong môi trường sống.',
      svgFn: SVGS.darwin,
      table: { head: ['Tiêu chí', 'Chọn lọc nhân tạo', 'Chọn lọc tự nhiên'], rows: [
        ['Động lực chọn lọc', 'Con người (nhu cầu kinh tế, thẩm mĩ)', 'Môi trường sống (đấu tranh sinh tồn)'],
        ['Thời gian & quy mô', 'Ngắn, quy mô nhỏ (giống cây/vật nuôi)', 'Rất dài, quy mô toàn sinh giới'],
        ['Kết quả', 'Đa dạng các giống vật nuôi, cây trồng', 'Đa dạng các loài thích nghi với tự nhiên']
      ]},
      formula: 'Tiến hoá theo Darwin: Biến dị cá thể (vô hướng) → Đấu tranh sinh tồn → CLTN (có hướng) → Phân li tính trạng → Loài mới.',
      example: { q: 'Vì sao không thể nói "con hươu cao cổ cố gắng vươn cổ dài ra nên truyền lại cho đời con" theo quan niệm của Darwin?', sol: 'Đó là quan niệm của Lamarck (tập tính sử dụng cơ quan). Theo Darwin, trong quần thể hươu cổ vốn đã có biến dị cổ ngắn – cổ dài; CLTN giữ lại những cá thể cổ dài vì kiếm được nhiều lá cây hơn và sinh sản ưu thế hơn.' },
      life: 'Nguyên lí chọn lọc của Darwin là nền tảng cho chọn giống vật nuôi năng suất cao, cây trồng kháng sâu bệnh và nghiên cứu hiện tượng vi khuẩn kháng kháng sinh.',
      didYouKnow: 'Darwin phải mất tới hơn 20 năm thu thập bằng chứng sau chuyến đi Beagle trước khi xuất bản kiệt tác "Nguồn gốc các loài" (1859)!',
      checks: [
        { q: 'Theo Darwin, nguyên liệu chủ yếu của chọn lọc tự nhiên là:', opts: ['Biến dị cá thể', 'Đột biến gene', 'Tập tính rèn luyện', 'Lai xa'], ans: 0, exp: 'Darwin gọi những sai khác nhỏ, vô hướng giữa các cá thể cùng loài là biến dị cá thể.' },
        { q: 'Kết quả trực tiếp của sự phân li tính trạng dưới tác động của CLTN theo Darwin là:', opts: ['Tạo ra nhiều giống mới', 'Hình thành nhiều loài mới từ tổ tiên chung', 'Làm giảm đa dạng sinh học', 'Biến đổi khí hậu'], ans: 1, exp: 'CLTN tích luỹ các biến dị theo những hướng khác nhau tạo nên nhiều loài mới.' }
      ]
    }),

    b21: makeLesson({
      intro: 'Khi kết hợp chọn lọc tự nhiên của Darwin với di truyền học quần thể và sinh học phân tử, chúng ta giải thích sự tiến hoá ở cấp độ gene như thế nào?',
      sec1: { h: 'I. Tiến hoá nhỏ & đơn vị tiến hoá cơ bản', bullets: [
        'Thuyết tiến hoá tổng hợp hiện đại phân biệt tiến hoá nhỏ (biến đổi cấu trúc di truyền của quần thể dẫn tới hình thành loài mới) và tiến hoá lớn (hình thành các đơn vị phân loại trên loài).',
        'Đơn vị tiến hoá cơ bản là QUẦN THỂ (không phải cá thể), vì chỉ quần thể mới có vốn gene biến đổi tần số allele qua các thế hệ.'
      ]},
      sec2: { h: 'II. Năm nhân tố tiến hoá làm biến đổi vốn gene', bullets: [
        'Đột biến: nguồn nguyên liệu SƠ CẤP (tạo allele mới); tần số nhỏ (10⁻⁶–10⁻⁴/gene/thế hệ) nhưng rất phổ biến; vô hướng.',
        'Di – nhập gene (dòng gene): trao đổi cá thể/giao tử giữa các quần thể → làm giàu hoặc thay đổi tần số allele; vô hướng.',
        'Chọn lọc tự nhiên (CLTN): nhân tố DUY NHẤT quy định chiều hướng tiến hoá và hình thành đặc điểm thích nghi (tác động trực tiếp lên kiểu hình, gián tiếp làm đổi tần số allele).',
        'Phiêu bạt di truyền (yếu tố ngẫu nhiên): làm thay đổi mạnh tần số allele ở quần thể NHỎ (bão, cháy rừng, hiệu ứng sáng lập), có thể loại bỏ cả allele có lợi; làm nghèo vốn gene.',
        'Giao phối không ngẫu nhiên (tự thụ phấn, giao phối gần, giao phối có chọn lọc): KHÔNG làm đổi tần số allele, chỉ làm tăng đồng hợp và giảm dị hợp → làm nghèo đa dạng kiểu gene.'
      ]},
      sec3: { h: 'III. Hình thành đặc điểm thích nghi & cơ chế cách li', bullets: [
        'Đặc điểm thích nghi hình thành qua 3 yếu tố: Đột biến (tạo nguyên liệu) + Giao phối (tạo biến dị tổ hợp) + CLTN (sàng lọc kiểu hình có lợi). Tính thích nghi chỉ mang tính TƯƠNG ĐỐI khi môi trường đổi.',
        'Loài sinh học là nhóm quần thể giao phối tự do trong tự nhiên, sinh con hữu thụ và CÁCH LI SINH SẢN với nhóm khác. Gồm cách li trước hợp tử (nơi ở, mùa vụ, tập tính, cơ học) và sau hợp tử (hợp tử chết, con lai bất thụ như con la).'
      ]},
      core: 'Đột biến cung cấp nguyên liệu sơ cấp; CLTN là nhân tố duy nhất định hướng tiến hoá; các nhân tố còn lại có thể làm thay đổi vốn gene một cách vô hướng.',
      table: { head: ['Nhân tố tiến hoá', 'Đổi tần số allele?', 'Đa dạng di truyền', 'Có hướng?'], rows: [
        ['Đột biến', 'Có (rất chậm)', 'Tăng (allele mới)', 'Không'],
        ['Di – nhập gene', 'Có', 'Tăng hoặc giảm', 'Không'],
        ['Chọn lọc tự nhiên', 'Có', 'Giảm (thường)', 'CÓ (duy nhất)'],
        ['Phiêu bạt di truyền', 'Có (mạnh ở QT nhỏ)', 'Giảm (nghèo vốn gene)', 'Không'],
        ['Giao phối không ngẫu nhiên', 'KHÔNG', 'Giảm dị hợp, tăng đồng hợp', 'Không']
      ]},
      formula: 'Tiến hoá nhỏ xảy ra ⇔ Tần số allele và/hoặc thành phần kiểu gene của quần thể biến đổi qua các thế hệ.',
      example: { q: 'Vì sao dùng thuốc trừ sâu DDT lâu năm lại làm xuất hiện quần thể muỗi kháng thuốc?', sol: 'Trong quần thể muỗi ban đầu vốn có sẵn biến dị đột biến kháng DDT (nguyên liệu sơ cấp). Thuốc DDT đóng vai trò tác nhân CLTN: tiêu diệt muỗi nhạy cảm, giữ lại muỗi mang allele kháng để sinh sản → tần số allele kháng tăng nhanh qua các thế hệ.' },
      life: 'Hiểu cơ chế CLTN giúp bác sĩ khuyến cáo dùng kháng sinh đủ liều, đúng phác đồ để hạn chế bùng phát các chủng vi khuẩn đa kháng thuốc.',
      didYouKnow: 'Ở loài sâu bướm Biston betularia tại Anh thời Cách mạng Công nghiệp, tỉ lệ dạng cánh đen đã tăng vọt từ dưới 2% lên hơn 95% chỉ trong vài thập kỉ nhờ lớp bồ hóng phủ đen thân cây!',
      checks: [
        { q: 'Nhân tố tiến hoá nào KHÔNG làm thay đổi tần số allele nhưng làm thay đổi thành phần kiểu gene của quần thể?', opts: ['Chọn lọc tự nhiên', 'Phiêu bạt di truyền', 'Giao phối không ngẫu nhiên', 'Đột biến'], ans: 2, exp: 'Giao phối không ngẫu nhiên chỉ làm tăng đồng hợp, giảm dị hợp mà giữ nguyên tần số allele.' },
        { q: 'Nhân tố tiến hoá nào tạo ra nguồn nguyên liệu sơ cấp (các allele mới) cho tiến hoá?', opts: ['Đột biến', 'Giao phối ngẫu nhiên', 'Chọn lọc tự nhiên', 'Phiêu bạt di truyền'], ans: 0, exp: 'Đột biến gene là nguồn tạo ra các allele mới; giao phối tạo biến dị tổ hợp (nguyên liệu thứ cấp).' }
      ]
    }),

    b22: makeLesson({
      intro: 'Làm thế nào hàng triệu loài sinh vật từ vi khuẩn, thực vật đến con người đều có thể bắt nguồn từ những dạng sống đơn bào sơ khai đầu tiên cách đây 3,8 tỉ năm?',
      sec1: { h: 'I. Hình thành loài mới (kết quả của tiến hoá nhỏ)', bullets: [
        'Khác khu địa lí (allopatric): phổ biến nhất ở động vật — rào cản địa lí (núi, sông, biển) chia cắt quần thể, ngăn dòng gene, tích luỹ khác biệt dần → cách li sinh sản.',
        'Cùng khu địa lí (sympatric): cách li sinh thái, cách li tập tính, đặc biệt là ĐA BỘI HOÁ (tự đa bội, lai xa kèm đa bội hoá rất nhanh ở thực vật như lúa mì lục bội 6n).'
      ]},
      sec2: { h: 'II. Tiến hoá lớn & cây phát sinh chủng loại', bullets: [
        'Tiến hoá lớn nghiên cứu quá trình phát sinh các đơn vị phân loại trên loài (chi, họ, bộ, lớp, ngành, giới) và sự tuyệt chủng hàng loạt trong lịch sử sự sống.',
        'Cây phát sinh chủng loại (Cladogram / Phylogenetic tree) biểu diễn quan hệ họ hàng dựa trên đặc điểm dẫn xuất dùng chung (synapomorphy) từ hình thái đến phân tử DNA.',
        'Lưu ý đọc cây: 2 nhánh có nút tổ tiên chung gần nhất thì có họ hàng gần nhất (không đọc theo thứ tự xếp ngang ở đầu nhánh!).'
      ]},
      sec3: { h: 'III. Các giai đoạn tiến hoá của sự sống trên Trái Đất', bullets: [
        'Tiến hoá hoá học (tạo phân tử hữu cơ đơn giản → đại phân tử sinh học) → Tiến hoá tiền sinh học (tạo màng bao, tế bào sơ khai) → Tiến hoá sinh học (đa dạng hoá sinh giới qua 5 đại: Thái cổ, Nguyên sinh, Cổ sinh, Trung sinh, Tân sinh).'
      ]},
      core: 'Cây phát sinh chủng loại thể hiện lịch sử rẽ nhánh từ tổ tiên chung; độ gần họ hàng được xác định bởi vị trí nút phân nhánh gần nhất, không phải khoảng cách ngang trên sơ đồ.',
      table: { head: ['Con đường hình thành loài', 'Cơ chế ngăn dòng gene', 'Tốc độ & ví dụ điển hình'], rows: [
        ['Khác khu địa lí', 'Núi, sông, đại dương chia cắt', 'Chậm; chim sẻ Galápagos'],
        ['Cùng khu (sinh thái / tập tính)', 'Khác nơi ở, mùa sinh sản, tiếng kêu', 'Trung bình; cá hồi, ruồi giấm'],
        ['Lai xa & đa bội hoá', 'Sai khác số lượng NST (bất thụ lai)', 'Rất nhanh; lúa mì 6n (Triticum aestivum)']
      ]},
      formula: 'Đọc Cladogram: Khoảng cách họ hàng gần nhất ⇔ Nút tổ tiên chung (MRCA) nằm gần phía ngọn nhất.',
      example: { q: 'Trên cây phát sinh (Cá : (Lưỡng cư : (Chim : Thú))), loài nào gần gũi với Chim hơn — Thú hay Lưỡng cư?', sol: 'Chim và Thú cùng chung nút tổ tiên gần nhất (nhánh có màng ối), nên Chim có họ hàng gần với Thú hơn so với Lưỡng cư.' },
      life: 'Trong đại dịch COVID-19, các nhà khoa học xây dựng cây phát sinh chủng loại của virus SARS-CoV-2 theo thời gian thực để theo dõi biến chủng Alpha, Delta, Omicron.',
      didYouKnow: 'Cánh chim và xương hàm thú cùng chia sẻ tổ tiên chung khoảng 310 triệu năm trước — vì vậy về mặt phân loại phát sinh, cá sấu có họ hàng gần với chim hơn là với thằn lằn!',
      checks: [
        { q: 'Con đường hình thành loài nào diễn ra nhanh nhất ở thực vật?', opts: ['Khác khu địa lí', 'Đa bội hoá (lai xa kèm đa bội hoá)', 'Cách li tập tính', 'Cách li mùa vụ'], ans: 1, exp: 'Đa bội hoá tạo ra thế hệ có bộ NST cách li sinh sản ngay với loài gốc chỉ sau 1–2 thế hệ.' },
        { q: 'Khi đọc một cây phát sinh chủng loại (Cladogram), tiêu chí đúng để xác định hai loài có họ hàng gần nhất là:', opts: ['Hai loài vẽ cạnh nhau nhất', 'Hai loài có cùng kích thước cơ thể', 'Hai loài có nút tổ tiên chung gần nhất', 'Hai loài sống cùng một vùng địa lí'], ans: 2, exp: 'Các nhánh có thể xoay tự do quanh nút; chỉ vị trí nút tổ tiên chung mới quyết định độ gần họ hàng.' }
      ]
    })
  };

  return { DEEP, SVGS };
})();
