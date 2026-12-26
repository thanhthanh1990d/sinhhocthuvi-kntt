/**
 * Nội dung CHUYÊN SÂU Phần bốn: DI TRUYỀN HỌC (Chương I–IV: Bài 1–18)
 * Mỗi bài gồm 6 trang (3 trang đôi) chuẩn cấu trúc SGK Sinh học 12 KNTT:
 * - Spread 1 (Tr.1-2): Mở đầu • Đề mục I, II/III chi tiết • Kiến thức cốt lõi
 * - Spread 2 (Tr.3-4): Sơ đồ SVG • Bảng so sánh/phân tích • Công thức & Ví dụ giải mẫu
 * - Spread 3 (Tr.5-6): Khoa học & Đời sống • Em có biết • Tự kiểm tra nhanh (2 câu)
 */
window.APP_POCKET_BOOK_P4 = (function () {
  function svgBox(title, body, h = 192) {
    return `<svg viewBox="0 0 600 ${h}" xmlns="http://www.w3.org/2000/svg" style="background:#f8fafc;border-radius:10px;border:1px solid #cbd5e1">
      <text x="300" y="23" text-anchor="middle" font-family="Be Vietnam Pro, Arial, sans-serif" font-size="12.5" font-weight="800" fill="#0b2e33">${title}</text>
      ${body}
    </svg>`;
  }

  const SVGS = {
    dna: () => (window.APP_LESSON_CURRICULUM && window.APP_LESSON_CURRICULUM.getDnaReplicationSvg)
      ? window.APP_LESSON_CURRICULUM.getDnaReplicationSvg()
      : svgBox('SƠ ĐỒ TÁI BẢN DNA', '<text x="300" y="100" text-anchor="middle" fill="#334155">1 DNA mẹ → 2 DNA con (bán bảo toàn)</text>'),
    dogma: () => svgBox('DÒNG THÔNG TIN DI TRUYỀN: DNA → RNA → PROTEIN', `
      <rect x="28" y="64" width="118" height="58" rx="11" fill="#0f766e"/><text x="87" y="91" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">DNA</text><text x="87" y="109" text-anchor="middle" font-size="10" fill="#ccfbf1">Mạch khuôn 3'→5'</text>
      <line x1="148" y1="93" x2="228" y2="93" stroke="#0f766e" stroke-width="3"/><polygon points="228,87 240,93 228,99" fill="#0f766e"/><text x="192" y="82" text-anchor="middle" font-size="10" font-weight="700" fill="#0f766e">Phiên mã</text>
      <rect x="242" y="64" width="118" height="58" rx="11" fill="#0284c7"/><text x="301" y="91" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">mRNA</text><text x="301" y="109" text-anchor="middle" font-size="10" fill="#e0f2fe">5'→3', có Uracil</text>
      <line x1="362" y1="93" x2="442" y2="93" stroke="#d97706" stroke-width="3"/><polygon points="442,87 454,93 442,99" fill="#d97706"/><text x="406" y="82" text-anchor="middle" font-size="10" font-weight="700" fill="#b45309">Dịch mã</text>
      <rect x="456" y="64" width="118" height="58" rx="11" fill="#b45309"/><text x="515" y="91" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">Protein</text><text x="515" y="109" text-anchor="middle" font-size="10" fill="#fef3c7">Chuỗi polypeptide</text>
      <path d="M 55 62 C 55 34, 118 34, 118 60" stroke="#0f766e" stroke-width="2" fill="none" stroke-dasharray="4,3"/><text x="87" y="42" text-anchor="middle" font-size="10" font-weight="700" fill="#0f766e">Tái bản</text>
      <text x="300" y="156" text-anchor="middle" font-size="11" fill="#334155">Ở một số virus RNA còn có phiên mã ngược: RNA → DNA (enzyme reverse transcriptase).</text>
    `),
    operon: () => svgBox('CƠ CHẾ ĐIỀU HOÀ OPERON LAC Ở VI KHUẨN E. COLI', `
      <rect x="24" y="60" width="76" height="44" rx="8" fill="#64748b"/><text x="62" y="86" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">lacI</text>
      <text x="117" y="86" text-anchor="middle" font-size="16" fill="#94a3b8">⋯</text>
      <rect x="134" y="60" width="72" height="44" rx="8" fill="#0284c7"/><text x="170" y="86" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">P</text>
      <rect x="210" y="60" width="72" height="44" rx="8" fill="#d97706"/><text x="246" y="86" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">O</text>
      <rect x="286" y="60" width="94" height="44" rx="8" fill="#15803d"/><text x="333" y="86" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">lacZ</text>
      <rect x="384" y="60" width="94" height="44" rx="8" fill="#16a34a"/><text x="431" y="86" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">lacY</text>
      <rect x="482" y="60" width="94" height="44" rx="8" fill="#22c55e"/><text x="529" y="86" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">lacA</text>
      <line x1="134" y1="118" x2="576" y2="118" stroke="#0f766e" stroke-width="2.5"/>
      <text x="355" y="137" text-anchor="middle" font-size="11" font-weight="700" fill="#0f766e">Operon Lac (P: Khởi động • O: Vận hành • Z-Y-A: Gene cấu trúc)</text>
      <text x="300" y="162" text-anchor="middle" font-size="10.5" fill="#334155">Không lactose: Protein ức chế bám O (TẮT)  |  Có lactose: Allolactose bất hoạt chất ức chế (BẬT)</text>
    `),
    mutation: () => svgBox('SO SÁNH 3 DẠNG ĐỘT BIẾN ĐIỂM TRÊN GENE', `
      <rect x="26" y="50" width="170" height="106" rx="10" fill="#fee2e2" stroke="#ef4444"/><text x="111" y="74" text-anchor="middle" font-size="12" font-weight="800" fill="#991b1b">Mất 1 cặp nu</text><text x="111" y="99" text-anchor="middle" font-size="10.5" fill="#334155">Giảm chiều dài 3,4 Å</text><text x="111" y="117" text-anchor="middle" font-size="10.5" fill="#334155">Dịch khung đọc từ</text><text x="111" y="134" text-anchor="middle" font-size="10.5" font-weight="700" fill="#b91c1c">điểm đột biến trở về sau</text>
      <rect x="215" y="50" width="170" height="106" rx="10" fill="#fef3c7" stroke="#f59e0b"/><text x="300" y="74" text-anchor="middle" font-size="12" font-weight="800" fill="#92400e">Thêm 1 cặp nu</text><text x="300" y="99" text-anchor="middle" font-size="10.5" fill="#334155">Tăng chiều dài 3,4 Å</text><text x="300" y="117" text-anchor="middle" font-size="10.5" fill="#334155">Dịch khung đọc từ</text><text x="300" y="134" text-anchor="middle" font-size="10.5" font-weight="700" fill="#b45309">điểm đột biến trở về sau</text>
      <rect x="404" y="50" width="170" height="106" rx="10" fill="#dcfce7" stroke="#22c55e"/><text x="489" y="74" text-anchor="middle" font-size="12" font-weight="800" fill="#166534">Thay thế 1 cặp nu</text><text x="489" y="99" text-anchor="middle" font-size="10.5" fill="#334155">Không đổi chiều dài</text><text x="489" y="117" text-anchor="middle" font-size="10.5" fill="#334155">Ảnh hưởng tối đa</text><text x="489" y="134" text-anchor="middle" font-size="10.5" font-weight="700" fill="#15803d">1 bộ ba mã hóa</text>
    `),
    recombinant: () => svgBox('QUY TRÌNH TẠO DNA TÁI TỔ HỢP (CÔNG NGHỆ GENE)', `
      <rect x="26" y="64" width="120" height="58" rx="10" fill="#0284c7"/><text x="86" y="90" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">Gene cần chuyển</text><text x="86" y="107" text-anchor="middle" font-size="10" fill="#e0f2fe">+ Plasmid (vector)</text>
      <text x="166" y="98" text-anchor="middle" font-size="18" fill="#0f766e">→</text>
      <rect x="186" y="64" width="126" height="58" rx="10" fill="#0f766e"/><text x="249" y="90" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">Enzyme cắt &amp; nối</text><text x="249" y="107" text-anchor="middle" font-size="10" fill="#ccfbf1">Restrictase + Ligase</text>
      <text x="332" y="98" text-anchor="middle" font-size="18" fill="#0f766e">→</text>
      <rect x="352" y="64" width="110" height="58" rx="10" fill="#7c3aed"/><text x="407" y="90" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fff">DNA tái tổ hợp</text><text x="407" y="107" text-anchor="middle" font-size="10" fill="#ede9fe">Đưa vào TB nhận</text>
      <text x="480" y="98" text-anchor="middle" font-size="18" fill="#0f766e">→</text>
      <rect x="498" y="64" width="80" height="58" rx="10" fill="#15803d"/><text x="538" y="90" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fff">Sản phẩm</text><text x="538" y="107" text-anchor="middle" font-size="9.5" fill="#dcfce7">Insulin, GMO</text>
      <text x="300" y="156" text-anchor="middle" font-size="10.5" fill="#334155">3 khâu chính: Tạo DNA tái tổ hợp → Chuyển vào tế bào nhận → Phân lập dòng tế bào mang gene.</text>
    `),
    chrom: () => svgBox('CÁC MỨC CẤU TRÚC SIÊU HIỂN VI CỦA NST (KÉO DÃN LIÊN TỤC)', `
      <!-- 5. NST kép kì giữa (X) -->
      <path d="M 38 56 Q 58 96 38 136 M 78 56 Q 58 96 78 136" stroke="#6d28d9" stroke-width="11" stroke-linecap="round" fill="none"/>
      <path d="M 38 56 Q 58 96 38 136 M 78 56 Q 58 96 78 136" stroke="#a78bfa" stroke-width="3" stroke-linecap="round" fill="none" stroke-dasharray="4,5"/>
      <circle cx="58" cy="96" r="7" fill="#f59e0b" stroke="#fff" stroke-width="1.5"/>
      <circle cx="38" cy="56" r="4" fill="#16a34a"/><circle cx="78" cy="56" r="4" fill="#16a34a"/>
      <circle cx="38" cy="136" r="4" fill="#16a34a"/><circle cx="78" cy="136" r="4" fill="#16a34a"/>
      <text x="58" y="158" text-anchor="middle" font-size="9.5" font-weight="800" fill="#6d28d9">Chromatid</text>
      <text x="58" y="170" text-anchor="middle" font-size="8.5" fill="#475569">700 nm (cặp 1400)</text>
      <!-- Continuous fiber pulled from arm → 300 nm looped domains -->
      <path d="M 79 90 C 96 86, 108 98, 122 96" stroke="#7c3aed" stroke-width="2.5" fill="none"/>
      <line x1="122" y1="112" x2="218" y2="112" stroke="#64748b" stroke-width="3" stroke-dasharray="3,2"/>
      <path d="M 122 112 C 110 54, 152 54, 146 112 C 148 62, 188 62, 178 112 C 180 56, 224 56, 218 112" stroke="#0f766e" stroke-width="3.2" fill="none"/>
      <text x="170" y="158" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0f766e">Vùng xếp cuộn</text>
      <text x="170" y="170" text-anchor="middle" font-size="8.5" fill="#475569">~300 nm</text>
      <!-- Continuous pull → 30 nm solenoid coil -->
      <path d="M 218 112 C 228 112, 232 96, 240 96" stroke="#0f766e" stroke-width="2.5" fill="none"/>
      <g>
        <circle cx="250" cy="84" r="9" fill="#0f766e"/><circle cx="258" cy="106" r="9" fill="#15803d"/>
        <circle cx="268" cy="84" r="9" fill="#0f766e"/><circle cx="276" cy="106" r="9" fill="#15803d"/>
        <circle cx="286" cy="84" r="9" fill="#0f766e"/><circle cx="294" cy="106" r="9" fill="#15803d"/>
        <circle cx="304" cy="84" r="9" fill="#0f766e"/><circle cx="312" cy="106" r="9" fill="#15803d"/>
        <path d="M 240 96 C 248 70, 260 120, 268 74 C 276 120, 286 70, 294 120 C 302 70, 312 118, 322 96" stroke="#0284c7" stroke-width="2" fill="none"/>
      </g>
      <text x="282" y="158" text-anchor="middle" font-size="9.5" font-weight="800" fill="#15803d">Sợi NS (solenoid)</text>
      <text x="282" y="170" text-anchor="middle" font-size="8.5" fill="#475569">~30 nm</text>
      <!-- Continuous pull → 10 nm Nucleosome beads-on-a-string -->
      <path d="M 322 96 L 348 96" stroke="#0284c7" stroke-width="2.2" fill="none"/>
      <g>
        <circle cx="366" cy="96" r="13" fill="#f59e0b" stroke="#b45309" stroke-width="1.2"/>
        <path d="M 351 92 C 358 82, 374 82, 381 94 C 374 108, 358 108, 351 98" stroke="#0284c7" stroke-width="2.6" fill="none"/>
        <line x1="378" y1="98" x2="404" y2="98" stroke="#0284c7" stroke-width="2.4"/>
        <circle cx="422" cy="96" r="13" fill="#f59e0b" stroke="#b45309" stroke-width="1.2"/>
        <path d="M 407 92 C 414 82, 430 82, 437 94 C 430 108, 414 108, 407 98" stroke="#0284c7" stroke-width="2.6" fill="none"/>
        <rect x="374" y="99" width="6" height="8" rx="1.5" fill="#0f766e"/>
        <rect x="430" y="99" width="6" height="8" rx="1.5" fill="#0f766e"/>
      </g>
      <text x="396" y="158" text-anchor="middle" font-size="9.5" font-weight="800" fill="#b45309">Nucleosome</text>
      <text x="396" y="170" text-anchor="middle" font-size="8.5" fill="#475569">10 nm (8 histone + H1)</text>
      <!-- Continuous pull → 2 nm DNA double helix -->
      <path d="M 436 96 L 468 96" stroke="#0284c7" stroke-width="2.2" fill="none"/>
      <g stroke-linecap="round">
        <line x1="482" y1="86" x2="482" y2="106" stroke="#dc2626" stroke-width="1.8"/>
        <line x1="498" y1="84" x2="498" y2="108" stroke="#16a34a" stroke-width="1.8"/>
        <line x1="514" y1="86" x2="514" y2="106" stroke="#eab308" stroke-width="1.8"/>
        <line x1="530" y1="84" x2="530" y2="108" stroke="#2563eb" stroke-width="1.8"/>
        <line x1="546" y1="86" x2="546" y2="106" stroke="#dc2626" stroke-width="1.8"/>
        <line x1="562" y1="84" x2="562" y2="108" stroke="#16a34a" stroke-width="1.8"/>
        <path d="M 468 96 C 482 72, 502 120, 518 96 C 534 72, 554 120, 574 96" stroke="#0284c7" stroke-width="2.8" fill="none"/>
        <path d="M 468 96 C 482 120, 502 72, 518 96 C 534 120, 554 72, 574 96" stroke="#0f766e" stroke-width="2.8" fill="none"/>
      </g>
      <text x="524" y="158" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0284c7">DNA xoắn kép</text>
      <text x="524" y="170" text-anchor="middle" font-size="8.5" fill="#475569">2 nm</text>
    `),
    mendel: () => svgBox('TỈ LỆ PHÂN LI CHUẨN TRONG HỌC THUYẾT MENDEL', `
      <rect x="32" y="52" width="250" height="106" rx="11" fill="#eff6ff" stroke="#3b82f6"/><text x="157" y="77" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1e40af">Quy luật phân li (1 cặp)</text><text x="157" y="102" text-anchor="middle" font-size="12" fill="#0f172a">Aa × Aa → F₂:</text><text x="157" y="124" text-anchor="middle" font-size="12" font-weight="800" fill="#0f766e">1 AA : 2 Aa : 1 aa</text><text x="157" y="144" text-anchor="middle" font-size="11" fill="#475569">Kiểu hình: 3 trội : 1 lặn</text>
      <rect x="318" y="52" width="250" height="106" rx="11" fill="#f0fdf4" stroke="#22c55e"/><text x="443" y="77" text-anchor="middle" font-size="12.5" font-weight="800" fill="#166534">Phân li độc lập (2 cặp)</text><text x="443" y="102" text-anchor="middle" font-size="12" fill="#0f172a">AaBb × AaBb → F₂:</text><text x="443" y="124" text-anchor="middle" font-size="12" font-weight="800" fill="#15803d">9 : 3 : 3 : 1</text><text x="443" y="144" text-anchor="middle" font-size="11" fill="#475569">Tỉ lệ chung = tích tỉ lệ riêng</text>
    `),
    linkage: () => svgBox('LIÊN KẾT GENE & HOÁN VỊ GENE (AB/ab)', `
      <rect x="44" y="54" width="224" height="100" rx="11" fill="#ecfdf5" stroke="#10b981"/><text x="156" y="79" text-anchor="middle" font-size="12" font-weight="800" fill="#065f46">Liên kết hoàn toàn</text><text x="156" y="105" text-anchor="middle" font-size="11.5" fill="#0f172a">Giao tử: 50% AB : 50% ab</text><text x="156" y="129" text-anchor="middle" font-size="10.5" fill="#475569">Không tạo biến dị tổ hợp mới</text>
      <rect x="332" y="54" width="224" height="100" rx="11" fill="#fff7ed" stroke="#f97316"/><text x="444" y="79" text-anchor="middle" font-size="12" font-weight="800" fill="#9a3412">Hoán vị gene (tần số f)</text><text x="444" y="105" text-anchor="middle" font-size="11.5" fill="#0f172a">AB = ab = (1 - f)/2</text><text x="444" y="129" text-anchor="middle" font-size="11.5" fill="#c2410c">Ab = aB = f/2  (f ≤ 50%)</text>
    `),
    pedigree: () => svgBox('QUY ƯỚC KÍ HIỆU PHẢ HỆ & MẸO NHẬN BIẾT NHANH', `
      <rect x="64" y="62" width="38" height="38" fill="#fff" stroke="#0f172a" stroke-width="2.5"/><text x="83" y="123" text-anchor="middle" font-size="11" font-weight="700" fill="#0f172a">Nam bình thường</text>
      <rect x="190" y="62" width="38" height="38" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.5"/><text x="209" y="123" text-anchor="middle" font-size="11" font-weight="700" fill="#991b1b">Nam bị bệnh</text>
      <circle cx="348" cy="81" r="19" fill="#fff" stroke="#0f172a" stroke-width="2.5"/><text x="348" y="123" text-anchor="middle" font-size="11" font-weight="700" fill="#0f172a">Nữ bình thường</text>
      <circle cx="480" cy="81" r="19" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.5"/><text x="480" y="123" text-anchor="middle" font-size="11" font-weight="700" fill="#991b1b">Nữ bị bệnh</text>
      <text x="300" y="160" text-anchor="middle" font-size="10.8" fill="#334155">Bố mẹ giống nhau sinh con KHÁC bố mẹ → Tính trạng của bố mẹ là TRỘI, con là LẶN.</text>
    `),
    hardy: () => svgBox('ĐỊNH LUẬT HARDY – WEINBERG (QUẦN THỂ NGẪU PHỐI)', `
      <rect x="44" y="58" width="140" height="72" rx="11" fill="#0f766e"/><text x="114" y="90" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">p²</text><text x="114" y="112" text-anchor="middle" font-size="11" fill="#ccfbf1">Đồng hợp trội (AA)</text>
      <rect x="230" y="58" width="140" height="72" rx="11" fill="#0284c7"/><text x="300" y="90" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">2pq</text><text x="300" y="112" text-anchor="middle" font-size="11" fill="#e0f2fe">Dị hợp (Aa)</text>
      <rect x="416" y="58" width="140" height="72" rx="11" fill="#f59e0b"/><text x="486" y="90" text-anchor="middle" font-size="22" font-weight="800" fill="#1f1606">q²</text><text x="486" y="112" text-anchor="middle" font-size="11" fill="#451a03">Đồng hợp lặn (aa)</text>
      <text x="300" y="160" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0b2e33">p + q = 1   •   p² + 2pq + q² = 1  (không đổi qua các thế hệ ngẫu phối)</text>
    `)
  };

  function makeLesson(cfg) {
    return {
      intro: cfg.intro,
      sec1: cfg.sec1,
      sec2: cfg.sec2,
      sec3: cfg.sec3 || null,
      core: cfg.core,
      svgFn: cfg.svgFn || SVGS.dna,
      table: cfg.table,
      formula: cfg.formula,
      example: cfg.example,
      life: cfg.life,
      didYouKnow: cfg.didYouKnow,
      checks: cfg.checks
    };
  }

  const DEEP = {
    b01: makeLesson({
      intro: 'Vì sao khi tế bào phân chia, hàng tỉ cặp nucleotide trong phân tử DNA lại có thể được sao chép chính xác gần như tuyệt đối sang hai tế bào con?',
      sec1: { h: 'I. Chức năng & Cấu trúc hoá học của DNA', bullets: [
        'Chức năng: lưu giữ, bảo quản và truyền đạt thông tin di truyền qua các thế hệ tế bào và cơ thể.',
        'Đa phân từ 4 loại đơn phân nucleotide: A (Adenine), T (Thymine), G (Guanine), C (Cytosine).',
        'Hai mạch polynucleotide xếp song song, xoắn đều quanh trục tưởng tượng và ngược chiều nhau (5\'→3\' và 3\'→5\').',
        'Liên kết bổ sung giữa hai mạch bằng liên kết hydrogen: A–T (2 liên kết), G–C (3 liên kết).'
      ]},
      sec2: { h: 'II. Cơ chế tái bản DNA', bullets: [
        'Diễn ra ở pha S của kì trung gian theo 2 nguyên tắc: bổ sung và bán bảo toàn.',
        'Enzyme tháo xoắn cắt liên kết hydrogen tạo chạc chữ Y.',
        'Primase (một loại RNA polymerase) tổng hợp đoạn mồi ngắn cung cấp đầu 3\'-OH tự do.',
        'DNA polymerase chỉ tổng hợp mạch mới theo chiều 5\'→3\': mạch khuôn 3\'→5\' tổng hợp liên tục; mạch khuôn 5\'→3\' tổng hợp gián đoạn (đoạn Okazaki).',
        'DNA ligase nối các đoạn Okazaki thành mạch polynucleotide hoàn chỉnh.'
      ]},
      core: 'Mỗi phân tử DNA con tạo thành đều mang 1 mạch cũ của DNA mẹ và 1 mạch mới tổng hợp — đó là nguyên tắc bán bảo toàn giúp bảo toàn ổn định thông tin di truyền.',
      svgFn: SVGS.dna,
      table: { head: ['Thành phần / Enzyme', 'Vai trò trong tái bản DNA'], rows: [
        ['Helicase & Topoisomerase', 'Tháo xoắn, giải tỏa căng & cắt LK hydrogen mở chạc chữ Y'],
        ['Protein SSB / RPA', 'Bám mạch đơn ngăn 2 mạch khuôn tự bắt cặp đóng xoắn lại'],
        ['Primase (mồi RNA)', 'Tổng hợp đoạn mồi cung cấp đầu 3′-OH tự do khởi đầu mạch'],
        ['DNA polymerase III (ε/δ)', 'Lắp ghép nucleotide theo NTBS chiều 5′→3′'],
        ['DNA pol I (FEN1) & Ligase', 'Thay đoạn mồi RNA bằng DNA và nối kín các đoạn Okazaki']
      ]},
      formula: 'L = (N/2) × 3,4 Å  •  N = 2A + 2G  •  H = 2A + 3G  •  Sau k lần tái bản: 2^k DNA con (luôn có 2 DNA giữ 1 mạch gốc).',
      example: { q: 'Một đoạn DNA dài 3400 Å có A = 20%. Tính số liên kết hydrogen (H) của đoạn DNA.', sol: 'Bước 1: N = (2 × 3400) / 3,4 = 2000 nu. Bước 2: A = T = 20% × 2000 = 400; G = C = 600. Bước 3: H = 2×400 + 3×600 = 2600 liên kết.' },
      life: 'Nguyên lí tái bản DNA là nền tảng của kĩ thuật PCR (phản ứng chuỗi polymerase) giúp nhân bản nhanh mẫu DNA để xét nghiệm bệnh truyền nhiễm, truy tìm huyết thống và pháp y.',
      didYouKnow: 'Ở vi khuẩn E. coli, enzyme DNA polymerase có tốc độ gắn gần 1000 nucleotide mỗi giây với tỉ lệ sai sót chỉ khoảng 1/100 000!',
      checks: [
        { q: 'Loại nucleotide nào KHÔNG có trong phân tử DNA?', opts: ['A', 'T', 'U', 'G'], ans: 2, exp: 'Uracil (U) chỉ có ở RNA; DNA gồm 4 loại A, T, G, C.' },
        { q: 'Từ 1 DNA nhân đôi 4 lần tạo bao nhiêu DNA con chứa hoàn toàn mạch mới?', opts: ['2', '8', '14', '16'], ans: 2, exp: 'Tổng 2^4 = 16 DNA con; trừ 2 DNA còn 1 mạch cũ → còn 14 DNA hoàn toàn mới.' }
      ]
    }),

    b02: makeLesson({
      intro: 'Thông tin di truyền lưu trữ tĩnh trên DNA làm thế nào được "phiên dịch" thành màu mắt, nhóm máu và enzyme hoạt động trong cơ thể sống?',
      sec1: { h: 'I. Gene, hệ gene & mã di truyền', bullets: [
        'Gene là đoạn DNA mang thông tin quy định một loại chuỗi polypeptide hoặc RNA.',
        'Hệ gene (genome) là toàn bộ lượng DNA trong tế bào của một sinh vật.',
        'Mã di truyền là mã bộ ba (64 codon): 1 codon mở đầu AUG (Met), 3 codon kết thúc (UAA, UAG, UGA).',
        'Đặc điểm mã di truyền: đọc liên tục, không chồng lấp, có tính thoái hoá và tính phổ biến.'
      ]},
      sec2: { h: 'II. Phiên mã & Phiên mã ngược', bullets: [
        'Phiên mã: RNA polymerase tổng hợp mRNA theo chiều 5\'→3\' từ mạch khuôn 3\'→5\' của gene (A–U, T–A, G–C, C–G).',
        'Ở sinh vật nhân thực: tiền mRNA được gắn mũ 5\', cắt intron – nối exon (tạo biến thể cắt nối chọn lọc) và gắn đuôi poly-A trước khi xuất nhân.',
        'Phiên mã ngược: enzyme reverse transcriptase tổng hợp DNA (cDNA) từ khuôn RNA — gặp ở virus HIV (retrovirus) và ứng dụng tạo thư viện cDNA.'
      ]},
      sec3: { h: 'III. Dịch mã & Giải mã thông tin di truyền', bullets: [
        'Diễn ra tại ribosome theo 3 giai đoạn: Khởi đầu (tRNA-Met khớp AUG ở khoang P) → Kéo dài (3 nhịp/codon qua E–P–A, nối peptide) → Kết thúc (yếu tố giải phóng RF tại UAA/UAG/UGA).',
        'tRNA đóng vai trò "phiên dịch viên": mang anticodon 3\'→5\' khớp bổ sung với codon trên mRNA để đặt đúng amino acid.',
        'Nhiều ribosome cùng trượt trên 1 phân tử mRNA (polysome) giúp tế bào tăng nhanh năng suất tổng hợp cùng một loại protein.'
      ]},
      core: 'Trình tự nucleotide trên gene quy định trình tự codon trên mRNA, từ đó quy định trình tự amino acid trong chuỗi polypeptide và hình thành tính trạng.',
      svgFn: SVGS.dogma,
      table: { head: ['Loại RNA', 'Cấu trúc', 'Chức năng chính'], rows: [
        ['mRNA', '1 mạch thẳng', 'Làm khuôn tổng hợp protein (mang codon)'],
        ['tRNA', 'Cuộn 3 thuỳ', 'Vận chuyển amino acid (mang anticodon)'],
        ['rRNA', 'Kết hợp protein', 'Cấu tạo nên ribosome']
      ]},
      formula: 'Số codon = rN/3  •  Số amino acid của chuỗi hoàn chỉnh = (rN/3) - 2 (trừ 1 codon kết thúc và 1 Met mở đầu đã cắt).',
      example: { q: 'Một mRNA có 1500 nucleotide (kể cả mã mở đầu và kết thúc). Chuỗi polypeptide hoàn chỉnh có bao nhiêu amino acid?', sol: 'Tổng bộ ba = 1500 / 3 = 500 codon. Trừ 1 codon kết thúc → 499 aa khi mới dịch xong; cắt Met mở đầu → 498 aa hoàn chỉnh.' },
      life: 'Công nghệ vaccine mRNA (như vaccine COVID-19) đưa trực tiếp đoạn mRNA mã hoá protein gai vào tế bào để cơ thể tự tạo kháng nguyên và sinh miễn dịch an toàn.',
      didYouKnow: 'Hệ gene người có khoảng 3,2 tỉ cặp nucleotide nhưng chỉ khoảng 1,5–2% trực tiếp mã hoá cho protein!',
      checks: [
        { q: 'Bộ ba nào sau đây là mã kết thúc quá trình dịch mã?', opts: ['AUG', 'UAA', 'GUG', 'CCG'], ans: 1, exp: '3 bộ ba kết thúc là UAA, UAG và UGA.' },
        { q: 'Quá trình dịch mã diễn ra tại bào quan nào trong tế bào?', opts: ['Nhân tế bào', 'Ribosome', 'Lysosome', 'Bộ máy Golgi'], ans: 1, exp: 'Ribosome là "nhà máy" đọc mRNA và lắp ghép amino acid.' }
      ]
    }),

    b03: makeLesson({
      intro: 'Mọi tế bào trong cơ thể người đều có chung một hệ gene, vậy tại sao tế bào thần kinh lại khác hẳn tế bào gan hay tế bào cơ? Ở vi khuẩn E. coli, tế bào làm cách nào chỉ tổng hợp enzyme phân giải lactose đúng lúc cần?',
      sec1: { h: 'I. Thí nghiệm & Cấu trúc operon lac', bullets: [
        'Thí nghiệm Jacob & Monod (1961): nuôi E. coli không lactose → lượng enzyme phân giải rất ít; thêm lactose → lượng β-galactosidase, permease, transacetylase tăng hàng nghìn lần.',
        'Operon là cụm gene cấu trúc liên quan chức năng, liền kề nhau và dùng chung cơ chế điều hoà phiên mã (tạo 1 mRNA chung).',
        'Cấu trúc operon lac: vùng khởi động (P — nơi RNA pol bám), vùng vận hành (O — nơi protein ức chế bám) và cụm gene cấu trúc (lacZ, lacY, lacA).',
        'Lưu ý: Gene điều hoà lacI nằm NGOÀI và đứng trước operon lac, phiên mã liên tục tạo protein ức chế (Repressor).'
      ]},
      sec2: { h: 'II. Cơ chế điều hoà đóng – mở operon lac', bullets: [
        'Khi môi trường KHÔNG có lactose: protein ức chế (R) hoạt động, bám chặt vùng O → chặn RNA polymerase không trượt qua phiên mã Z–Y–A → operon TẮT.',
        'Khi môi trường CÓ lactose: đồng phân allolactose (từ lactose) gắn vào protein ức chế làm đổi cấu hình → R tách khỏi O → RNA polymerase phiên mã tạo 1 mRNA chung mang đủ 3 vùng Z–Y–A → dịch mã tạo β-galactosidase, permease, transacetylase.',
        'Mở rộng (mức cao hơn): khi thiếu glucose, cAMP tăng tạo phức hệ cAMP–CAP bám trước vùng P giúp tăng mạnh tốc độ phiên mã (mô hình Lactose AND NOT Glucose).'
      ]},
      sec3: { h: 'III. Ý nghĩa & IV. Ứng dụng thực tiễn', bullets: [
        'Ý nghĩa: giúp tế bào tiết kiệm vật chất – năng lượng, thích nghi linh hoạt với môi trường và đảm bảo biệt hoá tế bào chuyên biệt ở sinh vật đa bào.',
        'Ứng dụng: phát triển thuốc đích ức chế gene gây ung thư, điều khiển biệt hoá tế bào gốc, sản xuất enzyme công nghiệp và nâng cao chất lượng giống cây trồng.'
      ]},
      core: 'Điều hoà biểu hiện gene ở sinh vật nhân sơ chủ yếu diễn ra ở mức phiên mã: chất cảm ứng allolactose mở khoá vùng O để tiết kiệm năng lượng tối đa cho tế bào.',
      svgFn: SVGS.operon,
      table: { head: ['Thành phần / Điều kiện', 'Vai trò / Trạng thái vùng O', 'Phiên mã Z–Y–A'], rows: [
        ['lacI (ngoài operon)', 'Phiên mã liên tục tạo protein ức chế (R)', '—'],
        ['Không có lactose', 'R bám chặt vùng O, chặn RNA pol', 'TẮT (0%)'],
        ['Có lactose (+ glucose)', 'Allolactose bất hoạt R → O mở', 'YẾU (~28%)*'],
        ['Có lactose (thiếu glucose)', 'O mở + cAMP–CAP kích hoạt mạnh', 'MẠNH (100%)*']
      ]},
      formula: 'Nhận diện đột biến operon: Mất chức năng lacI⁻ hoặc hỏng vùng O (lacOᶜ) → luôn MỞ kể cả không lactose. Siêu ức chế lacIˢ → luôn TẮT kể cả có lactose. (*cAMP–CAP là cơ chế mở rộng).',
      example: { q: 'Nếu gene điều hoà lacI bị đột biến làm protein ức chế mất khả năng bám vào vùng O thì operon Lac hoạt động thế nào?', sol: 'Dù có hay không có lactose, protein ức chế bị biến đổi đều không bám được vùng O → RNA polymerase luôn trượt qua cụm gene Z, Y, A để phiên mã và tổng hợp enzyme liên tục.' },
      life: 'Hiểu cơ chế điều hoà biểu hiện gene giúp các nhà khoa học phát triển thuốc nhắm đích ức chế gene ung thư, điều khiển tế bào gốc và tối ưu hoá lên men sản xuất enzyme công nghiệp.',
      didYouKnow: 'F. Jacob và J. Monod nhận giải Nobel Y học năm 1965 nhờ khám phá mô hình operon lac ở vi khuẩn E. coli — bước ngoặt mở ra kỉ nguyên điều hoà gene!',
      checks: [
        { q: 'Thành phần nào sau đây KHÔNG nằm trong operon Lac?', opts: ['Vùng P', 'Vùng O', 'Gene lacI', 'Gene lacZ'], ans: 2, exp: 'Gene điều hoà lacI nằm ngoài và đứng trước vùng operon Lac.' },
        { q: 'Chất cảm ứng làm bất hoạt protein ức chế trong operon Lac là:', opts: ['Glucose', 'Allolactose (từ lactose)', 'Tinh bột', 'Sucrose'], ans: 1, exp: 'Allolactose (đồng phân của lactose) gắn vào protein ức chế làm đổi cấu hình.' }
      ]
    }),

    b04: makeLesson({
      intro: 'Một thay đổi duy nhất trong hàng nghìn nucleotide của gene hemoglobin (HBB) có thể gây bệnh thiếu máu hồng cầu hình liềm (HbS) nguy hiểm như thế nào?',
      sec1: { h: 'I. Khái niệm & các dạng đột biến gene', bullets: [
        'Đột biến gene là những biến đổi trong cấu trúc DNA liên quan đến 1 hoặc một số cặp nucleotide; nếu chỉ 1 cặp gọi là đột biến điểm.',
        '3 dạng đột biến điểm: mất 1 cặp nu, thêm 1 cặp nu (gây dịch khung đọc) và thay thế 1 cặp nu (có thể đồng nghĩa, sai nghĩa hoặc vô nghĩa).',
        'Thể đột biến là cá thể mang gene đột biến ĐÃ biểu hiện ra kiểu hình (khác với allele lặn ở thể dị hợp chưa biểu hiện).'
      ]},
      sec2: { h: 'II. Nguyên nhân & cơ chế phát sinh', bullets: [
        'Tự phát: sai sót trong tái bản DNA do base nitrogen dạng hiếm (như G* bắt cặp nhầm với T tạo tiền đột biến G*–T → sau 2 lần tái bản thành A–T).',
        'Nhân tạo: tia UV (tạo dimer T=T làm biến dạng xoắn kép; nếu hệ sửa sai NER không cắt bỏ sẽ dễ gây đột biến), hoá chất 5-BU (thay cặp A–T → G–C qua 3 lần tái bản), tia X, virus...',
        'Quá trình phát sinh luôn đi qua dạng tiền đột biến (chỉ hỏng 1 mạch) trước khi tái bản cố định thành gene đột biến trên cả 2 mạch.'
      ]},
      sec3: { h: 'III. Hậu quả, ý nghĩa & vai trò', bullets: [
        'Hậu quả: đa số đột biến gene là lặn và trung tính hoặc có hại (ví dụ HbS gây hồng cầu hình liềm; vô nghĩa/dịch khung HBB gây thiếu β-globin / β-thalassemia).',
        'Ý nghĩa: nguồn nguyên liệu sơ cấp cho tiến hoá, cung cấp allele mới cho chọn giống và giúp nghiên cứu chức năng gene trong sinh học phân tử.'
      ]},
      core: 'Cặp base sai hoặc tổn thương (như dimer T=T, 5-BU) chỉ trở thành đột biến bền vững nếu vượt qua hệ thống sửa sai và đi qua các chu kì tái bản DNA tiếp theo.',
      svgFn: SVGS.mutation,
      table: { head: ['Dạng đột biến điểm', 'Chiều dài gene', 'Số LK H', 'Hệ quả dịch mã tiêu biểu'], rows: [
        ['Mất 1 cặp A–T', 'Giảm 3,4 Å', 'Giảm 2', 'Dịch khung đọc → hỏng protein'],
        ['Thêm 1 cặp G–C', 'Tăng 3,4 Å', 'Tăng 3', 'Dịch khung đọc → hỏng protein'],
        ['Mất 3 cặp cùng codon', 'Giảm 10,2 Å', 'Giảm 6–9', 'Mất 1 aa, không lệch khung'],
        ['Thay A–T bằng G–C', 'Không đổi', 'Tăng 1', 'Đồng nghĩa / sai nghĩa / vô nghĩa']
      ]},
      formula: 'H(sau) − H(trước) = +1 → thay A–T bằng G–C  |  −1 → thay G–C bằng A–T  |  0 → thay cùng loại.  ΔL = ±3,4 Å × (số cặp nu thêm/mất).',
      example: { q: 'Một gene bị đột biến điểm làm chiều dài không đổi nhưng số liên kết H giảm đi 1. Đó là dạng đột biến nào?', sol: 'Chiều dài không đổi → thay thế 1 cặp nu. Số liên kết H giảm 1 → đã thay 1 cặp G–C (3 LK) bằng 1 cặp A–T (2 LK).' },
      life: 'Chiếu xạ tia gamma hoặc xử lí EMS có kiểm soát đã tạo ra nhiều giống lúa thơm, lúa thấp cây chống đổ ngã và năng suất cao tại Việt Nam. Ngược lại, kem chống nắng bảo vệ DNA da khỏi dimer T=T do tia UV!',
      didYouKnow: 'Trung bình mỗi trẻ sơ sinh mang khoảng 50–100 đột biến gene mới (de novo) chưa từng có ở bố mẹ, phần lớn nằm ở vùng không mã hoá protein.',
      checks: [
        { q: 'Đột biến điểm dạng nào làm thay đổi toàn bộ khung đọc từ vị trí đột biến?', opts: ['Thay thế A–T bằng G–C', 'Mất 1 cặp nu', 'Thay thế G–C bằng C–G', 'Không dạng nào'], ans: 1, exp: 'Mất hoặc thêm 1 (hoặc 2) cặp nu đều làm lệch khung đọc bộ ba.' },
        { q: 'Đột biến thay thế 1 cặp G–C bằng 1 cặp A–T làm số liên kết H của gene:', opts: ['Tăng 1', 'Giảm 1', 'Tăng 2', 'Không đổi'], ans: 1, exp: 'G–C có 3 liên kết H, A–T có 2 liên kết H → giảm 1 liên kết H.' }
      ]
    }),

    b05: makeLesson({
      intro: 'Làm thế nào con người "mượn" vi khuẩn E. coli để sản xuất hormone insulin giống hệt của người, nhân bản hàng triệu lần 1 đoạn DNA nhỏ bé, hay "cắt sửa" chính xác một đột biến gây bệnh?',
      sec1: { h: 'I. Công nghệ DNA tái tổ hợp', bullets: [
        'Khái niệm: là quy trình tạo phân tử DNA lai từ hai nguồn khác nhau (gene cần chuyển + thể truyền/vector), thường dùng plasmid vi khuẩn (có điểm khởi đầu nhân đôi ori và gene đánh dấu kháng kháng sinh ampᴿ).',
        'Cắt chọn lọc: dùng CÙNG một loại enzyme cắt giới hạn (restrictase, VD: EcoRI nhận biết 5′-GAATTC-3′) để cắt cả plasmid lẫn gene đích tạo đầu dính bổ sung (5′-AATT-3′).',
        'Nối & tạo dòng: enzyme DNA ligase nối liên kết phosphodiester tạo DNA tái tổ hợp → biến nạp vào E. coli (xung nhiệt / CaCl₂) → phân lập dòng tế bào mang plasmid nhờ môi trường chứa kháng sinh chọn lọc.'
      ]},
      sec2: { h: 'II. PCR, điện di gel & chỉnh sửa gene CRISPR–Cas9', bullets: [
        'PCR (Phản ứng chuỗi polymerase): nhân bản chọn lọc 1 đoạn DNA trong ống nghiệm qua các chu kì 3 bước nhiệt — Biến tính (94°C) → Bắt cặp mồi (55°C) → Kéo dài (72°C) nhờ enzyme Taq polymerase chịu nhiệt.',
        'Điện di gel agarose: DNA tích điện âm (−) di chuyển từ cực âm (−) về cực dương (+); mảnh càng ngắn chạy càng nhanh và xa giếng nạp mẫu → đọc kích thước dựa vào thang DNA (Ladder).',
        'CRISPR–Cas9: dùng 1 phân tử RNA dẫn đường (sgRNA, ~20 nt) định vị trình tự đích cạnh motif PAM (5′-NGG-3′) để enzyme Cas9 cắt đứt mạch kép (DSB), rồi sửa bằng NHEJ (tắt gene) hoặc HDR (sửa chính xác).'
      ]},
      sec3: { h: 'III. Thành tựu GMO & An toàn sinh học', bullets: [
        'Y học: sản xuất insulin người (Humulin 1982), hormone sinh trưởng, vaccine tái tổ hợp (viêm gan B, HPV), xét nghiệm chẩn đoán PCR/điện di và liệu pháp gene.',
        'Nông nghiệp: gạo vàng (tổng hợp β-carotene tiền vitamin A), ngô/bông kháng sâu Bt, giống cây chịu hạn – chịu mặn giúp tăng năng suất và giảm thuốc bảo vệ thực vật.',
        'An toàn & đạo đức sinh học: mọi sản phẩm GMO và kỹ thuật chỉnh sửa gene người phải được kiểm định nghiêm ngặt về nguy cơ dị ứng, biến đổi đa dạng sinh học và ranh giới đạo đức.'
      ]},
      core: 'Công nghệ di truyền kết hợp 3 trụ cột hiện đại: (1) DNA tái tổ hợp để chuyển gene giữa các loài; (2) PCR & điện di để nhân bản – phát hiện DNA; (3) CRISPR–Cas9 để chỉnh sửa chính xác vị trí đích trên hệ gene.',
      svgFn: SVGS.recombinant,
      table: { head: ['Công cụ / Kỹ thuật', 'Đặc điểm chính', 'Ứng dụng tiêu biểu'], rows: [
        ['Restrictase (EcoRI)', 'Cắt đặc hiệu 5′-GAATTC-3′ tạo đầu dính', 'Cắt plasmid & gene đích khớp nhau'],
        ['DNA ligase', 'Nối khe hở liên kết phosphodiester', 'Gắn gene cần chuyển vào vector'],
        ['PCR (Taq pol)', '3 bước 94°C – 55°C – 72°C; N = N₀·2ⁿ', 'Khuếch đại mẫu DNA vi lượng'],
        ['Điện di agarose', 'DNA (−) về cực (+); ngắn chạy xa', 'Kiểm tra kích thước & đột biến mất đoạn'],
        ['CRISPR–Cas9', 'sgRNA dẫn đường + PAM (5′-NGG-3′)', 'Tắt gene (NHEJ) hoặc sửa gene (HDR)']
      ]},
      formula: 'Nhân bản PCR: N = N₀ × 2ⁿ (N₀: số phân tử DNA ban đầu; n: số chu kì nhiệt).  •  Điều kiện nối plasmid: Cắt bằng CÙNG loại restrictase (hoặc đầu dính tương thích) + ligase.  •  Điện di: (−) → (+), mảnh càng ngắn đi càng xa.',
      example: { q: 'Từ 3 phân tử DNA ban đầu, sau 5 chu kì PCR lí tưởng thu được bao nhiêu phân tử DNA con? Nếu chỉ cắt plasmid bằng EcoRI mà cắt gene đích bằng HindIII thì có nối tạo DNA tái tổ hợp chuẩn được không?', sol: 'Số phân tử DNA sau 5 chu kì: N = 3 × 2⁵ = 3 × 32 = 96 phân tử. Không thể nối chuẩn vì EcoRI và HindIII tạo ra hai đầu dính khác trình tự, không bắt cặp bổ sung với nhau.' },
      life: 'Trong y học hiện đại, PCR và điện di gel là nền tảng chẩn đoán sớm bệnh truyền nhiễm, xác định huyết thống và truy vết pháp y; còn liệu pháp CRISPR–Cas9 đầu tiên trên thế giới (Casgevy) đã được phê duyệt để điều trị bệnh hồng cầu hình liềm và β-thalassemia.',
      didYouKnow: 'Enzyme Taq polymerase dùng trong máy PCR được phân lập từ vi khuẩn chịu nhiệt Thermus aquaticus sống trong suối nước nóng ~70–80°C ở Công viên Quốc gia Yellowstone — nhờ đó enzyme không bị biến tính ở bước 94°C!',
      checks: [
        { q: 'Enzyme nào chịu nhiệt và thực hiện kéo dài mạch mới ở 72°C trong phản ứng PCR?', opts: ['Restrictase', 'DNA ligase', 'Taq polymerase', 'RNA polymerase'], ans: 2, exp: 'Taq polymerase (từ vi khuẩn suối nước nóng Thermus aquaticus) bền nhiệt và kéo dài mạch DNA mới theo chiều 5′→3′ ở 72°C.' },
        { q: 'Trong điện di gel agarose, vì sao các đoạn DNA di chuyển từ cực âm (−) sang cực dương (+)?', opts: ['DNA tích điện dương', 'DNA tích điện âm nhờ nhóm phosphate', 'Do lực hấp dẫn', 'Do nhiệt độ giếng mẫu'], ans: 1, exp: 'Khung đường–phosphate chứa các nhóm PO₄³⁻ mang điện tích âm nên DNA luôn di chuyển về phía cực dương (+).' }
      ]
    }),

    b06: makeLesson({
      intro: 'Liệu bằng những nguyên liệu quen thuộc trong nhà bếp như nước rửa chén, muối ăn và cồn lạnh, chúng ta có thể nhìn thấy DNA bằng mắt thường không?',
      sec1: { h: 'I. Nguyên lí tách chiết DNA', bullets: [
        'Nghiền mẫu vật (chuối, hành tây, dâu tây...) phá vỡ thành tế bào thực vật.',
        'Nước rửa chén (chất tẩy rửa) hoà tan lớp màng lipid để giải phóng DNA ra dung dịch.',
        'Muối ăn (NaCl) trung hoà điện tích âm của DNA và giúp kết tủa protein.',
        'Cồn ethanol 96° lạnh làm DNA kết tủa thành sợi trắng đục nổi lên trên.'
      ]},
      sec2: { h: 'II. Các bước thực hành chuẩn', bullets: [
        'Bước 1: Nghiền mịn mẫu mô thực vật (10–20 g).',
        'Bước 2: Thêm dung dịch nước rửa chén + muối, khuấy nhẹ tránh tạo quá nhiều bọt.',
        'Bước 3: Lọc qua vải màn lấy dịch lọc trong.',
        'Bước 4: Rót từ từ cồn lạnh theo thành ống nghiệm, chờ 3–5 phút quan sát kết tủa trắng DNA.'
      ]},
      core: 'DNA tan tốt trong nước muối loãng nhưng KHÔNG tan trong cồn lạnh → tạo điều kiện kết tủa và tách riêng DNA khỏi hỗn hợp tế bào.',
      svgFn: SVGS.dna,
      table: { head: ['Hoá chất sử dụng', 'Tác dụng chính'], rows: [
        ['Nước rửa chén', 'Phá vỡ màng sinh chất và màng nhân (lipid)'],
        ['Muối ăn (NaCl)', 'Tách protein histone và trung hoà điện tích DNA'],
        ['Cồn lạnh 90–96°', 'Kết tủa sợi DNA trắng nổi lên bề mặt']
      ]},
      formula: 'Lưu ý thao tác: Rót cồn LẠNH nghiêng theo thành ống nghiệm để tạo 2 lớp rõ rệt; không lắc mạnh sau khi thêm cồn.',
      example: { q: 'Vì sao khi thêm nước rửa chén vào dịch nghiền tế bào không nên khuấy quá mạnh?', sol: 'Khuấy mạnh tạo nhiều bọt khí và dễ làm đứt gãy cơ học các phân tử DNA dài thành mảnh vụn khó quan sát.' },
      life: 'Nguyên lí phá màng – kết tủa này cũng là bước khởi đầu trong mọi phòng thí nghiệm sinh học phân tử khi tách DNA xét nghiệm y tế.',
      didYouKnow: 'Nếu kéo dài toàn bộ sợi DNA trong 1 tế bào người, nó dài tới khoảng 2 mét nhưng lại cuộn gọn trong nhân rộng chỉ vài micromet!',
      checks: [
        { q: 'Hoá chất giúp DNA kết tủa thành sợi trắng đục nổi lên là:', opts: ['Nước lọc ấm', 'Cồn ethanol lạnh', 'Nước rửa chén', 'Giấm ăn'], ans: 1, exp: 'DNA không tan trong ethanol lạnh nên kết tủa tại lớp tiếp giáp.' },
        { q: 'Dùng dâu tây hoặc chuối chín để tách DNA thuận lợi vì:', opts: ['Dễ nghiền nát, giàu tế bào', 'Không có thành tế bào', 'Không có protein', 'Có sẵn cồn'], ans: 0, exp: 'Mô mềm dễ nghiền và mật độ DNA cao giúp sợi kết tủa dễ thấy.' }
      ]
    }),

    b07: makeLesson({
      intro: 'Làm cách nào tế bào xếp gọn 2 mét DNA vào trong một nhân tế bào nhỏ bé mà vẫn không bị rối khi phân chia?',
      sec1: { h: 'I. Cấu trúc siêu hiển vi của NST', bullets: [
        'Mỗi NST sinh vật nhân thực gồm DNA xoắn kép kết hợp protein histone.',
        'Đơn vị cơ bản là nucleosome: đoạn DNA (~147 cặp nu) quấn quanh 8 phân tử histone.',
        'Các bậc đóng xoắn: DNA (2 nm) → sợi cơ bản (10 nm) → sợi nhiễm sắc (30 nm) → vùng xếp cuộn (300 nm) → chromatid (700 nm).'
      ]},
      sec2: { h: 'II. Chức năng của NST', bullets: [
        'Lưu giữ, bảo quản thông tin di truyền (các gene sắp xếp dọc theo NST).',
        'Truyền đạt thông tin di truyền chính xác nhờ cơ chế tự nhân đôi, phân li và tổ hợp.',
        'Điều hoà hoạt động gene thông qua mức độ đóng/mở xoắn chất nhiễm sắc.'
      ]},
      core: 'Hình thái NST quan sát rõ nhất ở kì giữa của quá trình phân bào khi NST đóng xoắn cực đại (hình dạng chữ V, que, móc, hạt).',
      svgFn: SVGS.chrom,
      table: { head: ['Bậc cấu trúc', 'Đường kính xấp xỉ'], rows: [
        ['Phân tử DNA', '2 nm'],
        ['Sợi cơ bản (chuỗi nucleosome)', '10 nm'],
        ['Sợi nhiễm sắc', '30 nm'],
        ['Chromatid (kì giữa)', '700 nm']
      ]},
      formula: 'Tâm động: vị trí gắn sợi thoi phân bào  •  Đầu mút (telomere): bảo vệ NST không bị phân giải và không dính vào nhau.',
      example: { q: 'Trong các kì của nguyên phân, kì nào thích hợp nhất để quan sát và đếm số lượng NST?', sol: 'Kì giữa — vì lúc này NST đóng xoắn cực đại, ngắn và dày nhất, xếp thành 1 hàng trên mặt phẳng xích đạo.' },
      life: 'Việc phân tích bộ NST (karyotype) tại kì giữa giúp bác sĩ phát hiện sớm các bất thường số lượng như hội chứng Down, Turner, Klinefelter.',
      didYouKnow: 'Người có 2n = 46 NST, nhưng dương xỉ lưỡi rắn (Ophioglossum) lại có bộ NST khổng lồ lên tới hơn 1260 chiếc!',
      checks: [
        { q: 'Đơn vị cấu trúc cơ bản của sợi cơ bản trên NST là:', opts: ['Codon', 'Nucleosome', 'Ribosome', 'Gene'], ans: 1, exp: 'Nucleosome gồm lõi 8 histone và đoạn DNA quấn quanh.' },
        { q: 'Cấu trúc bảo vệ hai đầu của nhiễm sắc thể gọi là:', opts: ['Tâm động', 'Telomere (đầu mút)', 'Chromatid', 'Thoi phân bào'], ans: 1, exp: 'Đầu mút telomere giữ ổn định cấu trúc và ngăn NST dính nhau.' }
      ]
    }),

    b08: makeLesson({
      intro: 'Tại sao Gregor Mendel chỉ dùng đậu Hà Lan và phép toán xác suất đơn giản mà lại khám phá ra nền móng của di truyền học hiện đại?',
      sec1: { h: 'I. Quy luật phân li', bullets: [
        'Mỗi tính trạng do một cặp allele quy định (một từ bố, một từ mẹ).',
        'Trong giảm phân tạo giao tử, 2 allele tách nhau phân li đồng đều về các giao tử.',
        'Phép lai Aa × Aa → F₂ có tỉ lệ kiểu gene 1 AA : 2 Aa : 1 aa (kiểu hình 3 trội : 1 lặn).'
      ]},
      sec2: { h: 'II. Quy luật phân li độc lập', bullets: [
        'Các cặp allele nằm trên các cặp NST tương đồng khác nhau thì phân li độc lập khi giảm phân.',
        'Số loại giao tử tối đa = 2^n (n là số cặp gene dị hợp).',
        'Tỉ lệ kiểu gene và kiểu hình chung bằng tích tỉ lệ riêng của từng cặp tính trạng.'
      ]},
      sec3: { h: 'III. Lai phân tích & Ý nghĩa quy luật Mendel', bullets: [
        'Lai phân tích (lai với cơ thể đồng hợp lặn) giúp xác định kiểu gene cá thể mang tính trạng trội: đồng tính → thuần chủng; phân tính 1:1 → dị hợp.',
        'Ý nghĩa: giải thích sự xuất hiện biến dị tổ hợp khổng lồ trong sinh sản hữu tính, làm cơ sở cho chọn giống và tính xác suất di truyền.'
      ]},
      core: 'Cơ sở tế bào học của quy luật Mendel là sự phân li đồng đều của các cặp NST tương đồng và sự tổ hợp tự do của chúng trong giảm phân và thụ tinh.',
      svgFn: SVGS.mendel,
      table: { head: ['Phép lai', 'Tỉ lệ kiểu gene', 'Tỉ lệ kiểu hình'], rows: [
        ['Aa × Aa', '1 : 2 : 1', '3 trội : 1 lặn'],
        ['Aa × aa', '1 : 1', '1 trội : 1 lặn'],
        ['AaBb × AaBb', '(1:2:1)²', '9 : 3 : 3 : 1']
      ]},
      formula: 'Tách riêng từng cặp gene để tính xác suất, sau đó nhân lại: P(A-B-) = P(A-) × P(B-).',
      example: { q: 'Cho phép lai AaBb × Aabb (PLĐL, trội hoàn toàn). Tính tỉ lệ cá thể mang kiểu hình trội về cả 2 tính trạng.', sol: 'Cặp A: Aa × Aa → A- = 3/4. Cặp B: Bb × bb → B- = 1/2. Tỉ lệ A-B- = (3/4) × (1/2) = 3/8.' },
      life: 'Lai phân tích (lai với cơ thể đồng hợp lặn) được các nhà chọn giống dùng để kiểm tra cá thể trội có thuần chủng hay không.',
      didYouKnow: 'Mendel đã kiên trì theo dõi gần 28 000 cây đậu Hà Lan suốt 8 năm liên tục (1856–1863) để rút ra các quy luật!',
      checks: [
        { q: 'Phép lai nào là phép lai phân tích?', opts: ['AA × Aa', 'Aa × aa', 'Aa × Aa', 'AA × AA'], ans: 1, exp: 'Lai phân tích là lai cá thể trội cần kiểm tra với cá thể đồng hợp lặn.' },
        { q: 'Cơ thể có kiểu gene AaBbDd (PLĐL) tạo tối đa bao nhiêu loại giao tử?', opts: ['4', '6', '8', '16'], ans: 2, exp: '3 cặp dị hợp → 2^3 = 8 loại giao tử.' }
      ]
    }),

    b09: makeLesson({
      intro: 'Không phải tính trạng nào cũng tuân theo tỉ lệ 3:1 hay 9:3:3:1 — khi hoa đỏ lai hoa trắng lại ra hoa hồng thì cơ chế gì đang xảy ra?',
      sec1: { h: 'I. Trội không hoàn toàn & Đồng trội', bullets: [
        'Trội không hoàn toàn: cá thể dị hợp (Aa) có kiểu hình trung gian giữa bố và mẹ (vd: hoa mõm chó F₂ 1 đỏ : 2 hồng : 1 trắng).',
        'Đồng trội: cả 2 allele đều biểu hiện rõ trên kiểu hình (vd: nhóm máu AB ở người có kiểu gene I^A I^B).'
      ]},
      sec2: { h: 'II. Tương tác gene & Gene đa hiệu', bullets: [
        'Tương tác bổ sung: hai hay nhiều gene không allele cùng tác động tạo 1 tính trạng (vd: tỉ lệ F₂ 9:7, 9:6:1, 9:3:4).',
        'Gene đa hiệu: một gene đồng thời ảnh hưởng đến biểu hiện của nhiều tính trạng khác nhau.'
      ]},
      core: 'Các sản phẩm protein của nhiều gene tương tác với nhau trong các con đường chuyển hoá sinh học tạo nên kiểu hình đa dạng hơn mô hình đơn giản của Mendel.',
      svgFn: SVGS.mendel,
      table: { head: ['Hiện tượng', 'Dấu hiệu F₂ (từ F₁ dị hợp)'], rows: [
        ['Trội không hoàn toàn', '1 : 2 : 1 (kiểu hình trung gian)'],
        ['Tương tác bổ sung', '9 : 7 hoặc 9 : 6 : 1'],
        ['Đồng trội', 'Nhóm máu AB (biểu hiện cả A và B)']
      ]},
      formula: 'Nhớ mẹo: Khi tổng số tổ hợp ở F₂ bằng 16 (như 9:7, 9:6:1, 9:3:3:1) → nghĩ ngay tới 2 cặp gene phân li độc lập cùng tác động 1 hoặc 2 tính trạng.',
      example: { q: 'Bố nhóm máu A (I^A I^O) kết hôn mẹ nhóm máu B (I^B I^O). Xác suất sinh con nhóm máu O là bao nhiêu?', sol: 'Giao tử bố: 1/2 I^A, 1/2 I^O. Mẹ: 1/2 I^B, 1/2 I^O. Con nhóm máu O (I^O I^O) = (1/2) × (1/2) = 1/4 (25%).' },
      life: 'Xét nghiệm nhóm máu hệ ABO (do 3 allele I^A, I^B, I^O quy định) bắt buộc trong truyền máu an toàn và cấp cứu.',
      didYouKnow: 'Người mang nhóm máu O có thể cho hồng cầu cho hầu hết các nhóm máu khác, còn người nhóm máu AB là người nhận phổ thông!',
      checks: [
        { q: 'Nhóm máu AB ở người (I^A I^B) là ví dụ điển hình của:', opts: ['Trội hoàn toàn', 'Đồng trội', 'Liên kết gene', 'Hoán vị gene'], ans: 1, exp: 'Cả allele I^A và I^B đều biểu hiện kháng nguyên trên bề mặt hồng cầu.' },
        { q: 'F₂ có tỉ lệ kiểu hình 9 : 7 là dấu hiệu của:', opts: ['1 cặp gene', 'Tương tác bổ sung 2 gene không allele', 'Hoán vị gene', 'Đột biến'], ans: 1, exp: 'Tổng 9 + 7 = 16 tổ hợp → 2 cặp gene PLĐL tương tác bổ sung.' }
      ]
    }),

    b10: makeLesson({
      intro: 'Vì sao bệnh mù màu đỏ–lục và bệnh máu khó đông ở người lại xuất hiện ở nam giới nhiều hơn hẳn so với nữ giới?',
      sec1: { h: 'I. Di truyền giới tính', bullets: [
        'Cơ chế xác định giới tính XX / XY (người, động vật có vú, ruồi giấm); ZZ / ZW (chim, bướm).',
        'Trong giảm phân, giới XY tạo 2 loại giao tử X và Y với tỉ lệ ngang nhau nên tỉ lệ giới tính xấp xỉ 1:1.'
      ]},
      sec2: { h: 'II. Di truyền liên kết với giới tính', bullets: [
        'Gene trên vùng không tương đồng của NST X di truyền chéo (bố → con gái; mẹ → con trai).',
        'Gene trên vùng không tương đồng của NST Y di truyền thẳng (chỉ truyền từ bố → con trai).',
        'Ở nam (XY), chỉ cần 1 allele lặn trên X đã biểu hiện ngay thành kiểu hình.'
      ]},
      core: 'Kết quả phép lai thuận – nghịch khác nhau là dấu hiệu đặc trưng nhất để nhận biết gene nằm trên NST giới tính hoặc ngoài nhân.',
      svgFn: SVGS.pedigree,
      table: { head: ['Vị trí gene', 'Kiểu di truyền', 'Ví dụ ở người'], rows: [
        ['Trên X (không tương đồng)', 'Di truyền chéo', 'Máu khó đông, mù màu đỏ–lục'],
        ['Trên Y (không tương đồng)', 'Di truyền thẳng', 'Tật có túm lông vành tai']
      ]},
      formula: 'Xác định kiểu hình bệnh lặn trên X: Nữ bệnh X^aX^a → tất cả con trai đều X^aY (100% bị bệnh).',
      example: { q: 'Mẹ bình thường mang gene bệnh (X^A X^a), bố bình thường (X^A Y). Xác suất sinh con trai bị bệnh mù màu là bao nhiêu?', sol: 'Sơ đồ lai cho 4 tổ hợp: X^AX^A, X^AX^a, X^AY, X^aY. Con trai bị bệnh (X^aY) chiếm 1/4 (25%).' },
      life: 'Chăn nuôi gà/tằm ứng dụng gene liên kết giới tính để phân biệt sớm giới tính ngay từ trứng hoặc lúc mới nở nhằm tối ưu năng suất.',
      didYouKnow: 'Nhiễm sắc thể Y ở người nhỏ hơn rất nhiều so với X và chỉ chứa khoảng 50–60 gene mã hoá protein (so với ~800 gene trên X)!',
      checks: [
        { q: 'Gene nằm trên vùng không tương đồng của NST Y có đặc điểm:', opts: ['Di truyền chéo', 'Di truyền thẳng', 'Chỉ biểu hiện ở nữ', 'Theo dòng mẹ'], ans: 1, exp: 'NST Y chỉ có ở giới XY nên truyền trực tiếp từ bố cho con trai.' },
        { q: 'Nếu bố bị bệnh máu khó đông (X^a Y), NST X^a sẽ truyền cho:', opts: ['100% con trai', '100% con gái', '50% con trai', 'Không truyền'], ans: 1, exp: 'Bố truyền X cho mọi con gái và truyền Y cho mọi con trai.' }
      ]
    }),

    b11: makeLesson({
      intro: 'Vì sao ở ruồi giấm có tới hàng chục nghìn gene nhưng chỉ có đúng 4 cặp nhiễm sắc thể — các gene ấy phải đi cùng nhau như thế nào?',
      sec1: { h: 'I. Liên kết gene hoàn toàn', bullets: [
        'Các gene nằm trên cùng một NST tạo thành một nhóm liên kết.',
        'Số nhóm gene liên kết bằng số lượng NST trong bộ đơn bội (n) của loài.',
        'Hạn chế biến dị tổ hợp, giúp bảo tồn ổn định các tổ hợp gene quý.'
      ]},
      sec2: { h: 'II. Hoán vị gene & bản đồ di truyền', bullets: [
        'Trao đổi chéo giữa 2 chromatid không chị em của cặp NST tương đồng ở kì đầu giảm phân I tạo giao tử hoán vị.',
        'Tần số hoán vị gene f luôn ≤ 50% (phản ánh khoảng cách giữa 2 gene).',
        'Đơn vị bản đồ di truyền: 1 cM (centiMorgan) = 1% tần số hoán vị.'
      ]},
      sec3: { h: 'III. Ý nghĩa thực tiễn & So sánh', bullets: [
        'Liên kết hoàn toàn giữ nguyên các tổ hợp gene quý; hoán vị gene tạo thêm biến dị tổ hợp, giúp chọn lọc các tính trạng mong muốn.',
        'Ứng dụng lập bản đồ di truyền (1 cM = 1% f) nhằm dự đoán tỉ lệ phân li đời con và khoanh vùng vị trí gene bệnh trên NST.'
      ]},
      core: 'Hai gene càng nằm xa nhau trên cùng một NST thì xác suất trao đổi chéo giữa chúng càng lớn và tần số hoán vị f càng cao (tối đa 50%).',
      svgFn: SVGS.linkage,
      table: { head: ['Loại giao tử từ AB/ab', 'Công thức tỉ lệ'], rows: [
        ['Giao tử liên kết (AB, ab)', '(1 - f) / 2'],
        ['Giao tử hoán vị (Ab, aB)', 'f / 2']
      ]},
      formula: 'f = (Tổng số cá thể mang kiểu hình hoán vị / Tổng số cá thể đời con) × 100%  •  Khoảng cách gene (cM) = f(%).',
      example: { q: 'Cơ thể dị hợp Ab/aB giảm phân xảy ra hoán vị với f = 30%. Tính tỉ lệ giao tử AB và Ab.', sol: 'AB là giao tử hoán vị → f/2 = 15%. Ab là giao tử liên kết → (1 - 0,3)/2 = 35%.' },
      life: 'Lập bản đồ di truyền giúp các bác sĩ khoanh vùng gene gây bệnh di truyền và hỗ trợ chọn giống cây trồng vật nuôi chính xác.',
      didYouKnow: 'Ở ruồi giấm đực (Drosophila), hoàn toàn KHÔNG xảy ra hoán vị gene trong giảm phân!',
      checks: [
        { q: 'Tần số hoán vị gene f giữa hai gene trên cùng một NST luôn có giá trị:', opts: ['f = 75%', '0 ≤ f ≤ 50%', 'f > 50%', 'f = 100%'], ans: 1, exp: 'Trao đổi chéo xảy ra ở tối đa 100% tế bào nhưng mỗi tế bào vẫn tạo 50% giao tử liên kết → f ≤ 50%.' },
        { q: 'Cơ thể AB/ab có f = 24%. Tỉ lệ giao tử ab tạo ra là:', opts: ['12%', '24%', '38%', '50%'], ans: 2, exp: 'ab là giao tử liên kết → (1 - 0,24)/2 = 0,38 = 38%.' }
      ]
    }),

    b12: makeLesson({
      intro: 'Tại sao dưa hấu không hạt lại ngọt giòn, còn ở người việc dư ra chỉ 1 chiếc NST số 21 lại gây hội chứng Down?',
      sec1: { h: 'I. Đột biến cấu trúc NST', bullets: [
        '4 dạng chính: mất đoạn, lặp đoạn, đảo đoạn và chuyển đoạn.',
        'Mất đoạn thường làm giảm sức sống hoặc gây chết; lặp đoạn tăng số bản sao gene.',
        'Đảo đoạn và chuyển đoạn làm thay đổi vị trí gene trên NST, ảnh hưởng khả năng sinh sản.'
      ]},
      sec2: { h: 'II. Đột biến số lượng NST', bullets: [
        'Lệch bội: thay đổi số lượng ở 1 hoặc vài cặp NST (2n+1 thể ba, 2n-1 thể một).',
        'Đa bội: tăng theo bội số của bộ NST đơn bội n (3n, 4n, 6n...).',
        'Tự đa bội thường gặp ở thực vật giúp cơ quan sinh dưỡng to, khoẻ, quả không hạt (3n).'
      ]},
      sec3: { h: 'III. Hậu quả & Vai trò tiến hoá – chọn giống', bullets: [
        'Đột biến cấu trúc và lệch bội thường gây mất cân bằng gene, giảm sức sống hoặc bất thụ (vd: mất đoạn NST 5 gây hội chứng tiếng mèo kêu; 3 NST 21 gây hội chứng Down).',
        'Đa bội hoá và chuyển/lặp đoạn là nguồn nguyên liệu hình thành loài mới ở thực vật và tạo giống năng suất cao, quả không hạt.'
      ]},
      core: 'Cơ chế chung của lệch bội và đa bội là sự rối loạn phân li NST trong nguyên phân hoặc giảm phân (thoi phân bào không hình thành hoặc NST không tách).',
      svgFn: SVGS.chrom,
      table: { head: ['Dạng đột biến', 'Công thức / Ví dụ'], rows: [
        ['Thể ba nhiễm', '2n + 1 (Hội chứng Down: 3 NST 21)'],
        ['Thể một nhiễm', '2n - 1 (Hội chứng Turner: OX)'],
        ['Tam bội lẻ', '3n (Dưa hấu, chuối không hạt)']
      ]},
      formula: 'Tế bào lưỡng bội 2n: giao tử lệch bội (n+1) × bình thường (n) → hợp tử thể ba (2n+1).',
      example: { q: 'Một loài thực vật có 2n = 24. Số NST trong tế bào sinh dưỡng của thể tam bội (3n) và thể ba (2n+1) lần lượt là:', sol: 'n = 12 → Thể tam bội 3n = 36 NST; Thể ba 2n+1 = 25 NST.' },
      life: 'Xử lí colchicine ức chế hình thành thoi phân bào được ứng dụng rộng rãi để tạo giống cây trồng đa bội có năng suất cao.',
      didYouKnow: 'Cây lúa mì trồng hiện đại (Triticum aestivum) là loài đa bội 6n = 42 NST hình thành qua lai xa và đa bội hoá tự nhiên!',
      checks: [
        { q: 'Hội chứng Down ở người thuộc dạng đột biến nào?', opts: ['Mất đoạn NST 21', 'Thể ba (2n+1) cặp 21', 'Đa bội 3n', 'Đảo đoạn'], ans: 1, exp: 'Người bị Down có 3 chiếc NST số 21 (tổng 47 NST).' },
        { q: 'Dạng đột biến nào thường được ứng dụng tạo quả không hạt?', opts: ['Thể một (2n-1)', 'Mất đoạn', 'Tam bội (3n)', 'Chuyển đoạn'], ans: 2, exp: 'Thể 3n bất thụ do NST khó phân li đều khi giảm phân → không tạo hạt.' }
      ]
    }),

    b13: makeLesson({
      intro: 'Bằng cách nào các bác sĩ di truyền có thể tính trước xác suất sinh con khoẻ mạnh hay mắc bệnh cho một cặp vợ chồng?',
      sec1: { h: 'I. Phương pháp nghiên cứu di truyền người', bullets: [
        'Nghiên cứu phả hệ: theo dõi sự di truyền tính trạng qua nhiều thế hệ bằng kí hiệu chuẩn.',
        'Nghiên cứu tế bào học (nhiễm sắc thể đồ) và sinh học phân tử (giải trình tự DNA).',
        'Sàng lọc trước sinh (siêu âm, chọc ối, NIPT) giúp phát hiện sớm bất thường di truyền.'
      ]},
      sec2: { h: 'II. Bệnh di truyền & Y học tư vấn', bullets: [
        'Bệnh do đột biến gene: bạch tạng, phenylketo niệu, máu khó đông, Thalassemia.',
        'Bệnh do đột biến NST: hội chứng Down (3 NST 21), Turner (XO), Klinefelter (XXY).',
        'Liệu pháp gene: thay thế hoặc chỉnh sửa gene bị bệnh trong tế bào người.'
      ]},
      sec3: { h: 'III. Quy tắc đọc phả hệ nhanh (4 bước)', bullets: [
        'Bước 1 (Trội/Lặn): Bố mẹ bình thường sinh con bị bệnh → bệnh do allele LẶN; bố mẹ bệnh sinh con bình thường → bệnh do allele TRỘI.',
        'Bước 2 (Thường/X/Y): Mẹ bệnh có con trai bình thường → loại trừ lặn trên X; chỉ nam giới mắc truyền thẳng bố → con trai → gene trên Y.'
      ]},
      core: 'Mọi lời khuyên di truyền y học đều hướng tới phòng ngừa chủ động, sàng lọc sớm và bảo vệ sức khoẻ giống nòi bền vững.',
      svgFn: SVGS.pedigree,
      table: { head: ['Dấu hiệu trên phả hệ', 'Kết luận kiểu di truyền'], rows: [
        ['Bố mẹ bình thường sinh con bệnh', 'Bệnh do gene LẶN'],
        ['Bố mẹ bệnh sinh con bình thường', 'Bệnh do gene TRỘI'],
        ['Bố bệnh sinh con gái bình thường', 'Loại trừ trội trên X']
      ]},
      formula: 'Xác suất cặp vợ chồng Aa × Aa sinh 1 con bình thường nhưng mang gene bệnh = 2/3 × 1 = 2/3 (nếu đã biết con bình thường).',
      example: { q: 'Trong phả hệ, bố mẹ bình thường sinh 1 con gái bị bệnh bạch tạng. Gene bệnh nằm ở đâu?', sol: 'Bố mẹ bình thường sinh con bệnh → gene lặn. Con gái bệnh có bố bình thường → loại trừ lặn trên X → Gene lặn trên NST thường.' },
      life: 'Tư vấn tiền hôn nhân và xét nghiệm máu phát hiện người mang gene ẩn giúp giảm rõ rệt tỉ lệ trẻ sinh ra mắc Thalassemia nặng.',
      didYouKnow: 'Xét nghiệm NIPT không xâm lấn chỉ cần lấy mẫu máu mẹ để phân tích các mảnh DNA tự do của thai nhi ngay từ tuần thứ 9!',
      checks: [
        { q: 'Bệnh nào sau đây do đột biến số lượng NST gây ra?', opts: ['Máu khó đông', 'Bạch tạng', 'Hội chứng Down', 'Mù màu'], ans: 2, exp: 'Down là thể ba ở cặp NST số 21 (47 NST).' },
        { q: 'Bố mẹ đều bình thường nhưng sinh con gái bị bệnh thì gene bệnh là:', opts: ['Trội trên NST thường', 'Lặn trên NST thường', 'Lặn trên X', 'Trên Y'], ans: 1, exp: 'Con gái bệnh có bố bình thường → chắc chắn lặn trên NST thường.' }
      ]
    }),

    b14: makeLesson({
      intro: 'Dưới kính hiển vi quang học, một tế bào bị đột biến mất đoạn hay tăng số lượng NST trông khác tế bào bình thường ở điểm nào?',
      sec1: { h: 'I. Mục tiêu & mẫu vật thực hành', bullets: [
        'Nhận biết các dạng đột biến cấu trúc và số lượng NST trên tiêu bản cố định hoặc ảnh hiển vi.',
        'So sánh hình thái, kích thước và số lượng NST đột biến với bộ NST lưỡng bội bình thường.'
      ]},
      sec2: { h: 'II. Kĩ năng quan sát & ghi nhận', bullets: [
        'Điều chỉnh vật kính từ độ phóng đại nhỏ (10×) sang lớn (40×, 100×).',
        'Đếm tổng số NST ở các tế bào kì giữa có NST phân bố tách rời rõ nhất.',
        'Ghi chép chính xác hình dạng, vẽ sơ đồ minh hoạ và đối chiếu với chuẩn loài.'
      ]},
      core: 'Quan sát ở độ phóng đại lớn giúp phân biệt rõ thể ba (dư 1 chiếc), thể một (thiếu 1 chiếc) và các bất thường kích thước cánh NST.',
      svgFn: SVGS.chrom,
      table: { head: ['Bước thao tác', 'Yêu cầu kĩ thuật'], rows: [
        ['1. Đặt tiêu bản', 'Cố định bằng kẹp bàn kính, đặt vùng nhuộm màu đúng tâm sáng'],
        ['2. Lấy nét', 'Dùng ốc sơ cấp ở 10× rồi chuyển 40× chỉnh bằng ốc vi cấp'],
        ['3. Đếm & phân tích', 'Chọn tế bào kì giữa tách rời tốt, đếm 2 lần độc lập']
      ]},
      formula: 'Tiêu chuẩn nhận diện: đếm số tâm động = số NST (mỗi NST kép gồm 2 chromatid vẫn chỉ tính là 1 NST).',
      example: { q: 'Trên ảnh chụp tế bào kì giữa của người, học sinh đếm được 45 tâm động và chỉ có 1 NST X. Đó là hội chứng nào?', sol: 'Bộ NST 2n-1 = 45 (XO) → Hội chứng Turner ở nữ giới.' },
      life: 'Kĩ năng đếm và phân tích tiêu bản NST là bước nền tảng của các kĩ thuật viên xét nghiệm di truyền học lâm sàng.',
      didYouKnow: 'Chất nhuộm Giemsa tạo ra các băng sáng tối (G-band) đặc trưng riêng cho từng cặp NST giúp ghép đôi chuẩn xác!',
      checks: [
        { q: 'Khi quan sát tiêu bản kính hiển vi ở vật kính 40×, nên dùng ốc nào để lấy nét?', opts: ['Ốc sơ cấp mạnh tay', 'Ốc vi cấp nhẹ nhàng', 'Tháo vật kính', 'Tắt đèn'], ans: 1, exp: 'Ốc vi cấp giúp chỉnh nét mịn và tránh va vỡ lam kính.' },
        { q: 'Một NST kép gồm 2 chromatid dính nhau ở tâm động được tính là:', opts: ['2 NST', '1 NST', '4 NST', '0,5 NST'], ans: 1, exp: 'Số NST luôn được tính theo số tâm động.' }
      ]
    }),

    b15: makeLesson({
      intro: 'Tại sao một số tính trạng màu lá đốm xanh–trắng ở cây hoa phấn lại chỉ giống hệt cây mẹ mà không phụ thuộc vào hạt phấn của bố?',
      sec1: { h: 'I. Thí nghiệm Correns & cơ chế', bullets: [
        'Gene ngoài nhân nằm trên DNA vòng kép trong ti thể (động vật, thực vật) và lục lạp (thực vật).',
        'Khi thụ tinh, hợp tử hầu hết chỉ nhận tế bào chất từ giao tử cái (trứng), còn tinh trùng/hạt phấn gần như không truyền tế bào chất.'
      ]},
      sec2: { h: 'II. Đặc điểm di truyền ngoài nhân', bullets: [
        'Kết quả phép lai thuận và lai nghịch khác nhau — đời con luôn mang kiểu hình giống mẹ.',
        'Biểu hiện tính trạng có thể không đồng đều ở các nhánh/tế bào con (phân chia tế bào chất ngẫu nhiên).'
      ]},
      sec3: { h: 'III. Ý nghĩa & Ứng dụng DNA ngoài nhân', bullets: [
        'Mỗi tế bào chứa rất nhiều bản sao mtDNA/cpDNA, giúp truy vết nguồn gốc theo dòng mẹ và pháp y hiệu quả.',
        'Ứng dụng trong kĩ thuật chuyển nhân trứng (loại trừ bệnh ti thể di truyền từ mẹ sang con).'
      ]},
      core: 'Di truyền ngoài nhân (di truyền theo dòng mẹ) chứng minh vật chất di truyền không chỉ khu trú trong nhân mà còn có trong ti thể và lục lạp.',
      svgFn: SVGS.dogma,
      table: { head: ['Đặc điểm', 'Gene trong nhân', 'Gene ngoài nhân'], rows: [
        ['Vị trí', 'Trên NST trong nhân', 'DNA vòng trong ti thể, lục lạp'],
        ['Lai thuận – nghịch', 'Giống nhau (trên NST thường)', 'Khác nhau (con theo mẹ)']
      ]},
      formula: 'Dấu hiệu nhận biết ngay: Đời con F₁ luôn đồng loạt mang kiểu hình của cây mẹ trong cả phép lai thuận và nghịch.',
      example: { q: 'Lấy hạt phấn cây hoa phấn lá xanh thụ phấn cho cây mẹ lá trắng. Đời con F₁ có kiểu hình lá như thế nào?', sol: 'Di truyền qua tế bào chất theo dòng mẹ → 100% con F₁ mang kiểu hình lá trắng giống mẹ.' },
      life: 'Phân tích DNA ti thể (mtDNA) giúp truy vết phả hệ theo dòng mẹ hàng nghìn năm và phát hiện một số bệnh rối loạn năng lượng cơ thể.',
      didYouKnow: 'Ti thể và lục lạp có nguồn gốc tiến hoá cộng sinh từ vi khuẩn cổ đại cách đây hơn 1,5 tỉ năm!',
      checks: [
        { q: 'Trong tế bào thực vật, gene ngoài nhân nằm ở hai bào quan nào?', opts: ['Ribosome và Golgi', 'Ti thể và lục lạp', 'Lysosome và không bào', 'Trung thể và nhân con'], ans: 1, exp: 'Chỉ ti thể và lục lạp chứa phân tử DNA vòng riêng.' },
        { q: 'Đặc trưng nổi bật nhất của di truyền ngoài nhân là:', opts: ['Tỉ lệ 3:1', 'Di truyền theo dòng mẹ', 'Chỉ xuất hiện ở nam', 'Luôn đột biến'], ans: 1, exp: 'Tế bào trứng cung cấp phần lớn tế bào chất cho hợp tử.' }
      ]
    }),

    b16: makeLesson({
      intro: 'Hai cây hoa cẩm tú cầu giống hệt nhau về kiểu gene nhưng khi trồng ở đất chua lại nở hoa xanh, còn trồng ở đất kiềm lại nở hoa hồng!',
      sec1: { h: 'I. Tương tác kiểu gene – môi trường', bullets: [
        'Bố mẹ chỉ truyền cho con kiểu gene, KHÔNG truyền trực tiếp kiểu hình sẵn có.',
        'Mức phản ứng là tập hợp các kiểu hình của cùng một kiểu gene tương ứng với các môi trường khác nhau.',
        'Thường biến là những biến đổi kiểu hình không biến đổi kiểu gene, giúp sinh vật thích nghi tạm thời.'
      ]},
      sec2: { h: 'II. Thành tựu chọn giống', bullets: [
        'Lai hữu tính tạo nguồn biến dị tổ hợp phong phú và ưu thế lai (F₁ vượt trội bố mẹ).',
        'Không dùng con lai ưu thế lai (F₁) làm giống vì sang F₂ ưu thế lai giảm dần.',
        'Áp dụng công nghệ tế bào, nuôi cấy mô và chỉ thị phân tử trong chọn giống hiện đại.'
      ]},
      sec3: { h: 'III. Mức phản ứng hẹp và mức phản ứng rộng', bullets: [
        'Tính trạng chất lượng (màu mắt, nhóm máu, tỉ lệ bơ sữa) thường có mức phản ứng HẸP — ít phụ thuộc môi trường.',
        'Tính trạng số lượng (năng suất lúa, sản lượng sữa, cân nặng) thường có mức phản ứng RỘNG — chịu ảnh hưởng mạnh bởi kĩ thuật chăm sóc.'
      ]},
      core: 'Tính trạng số lượng (năng suất, sản lượng sữa) thường chịu ảnh hưởng mạnh bởi môi trường và có mức phản ứng rộng hơn tính trạng chất lượng.',
      svgFn: SVGS.mendel,
      table: { head: ['Tiêu chí', 'Thường biến', 'Đột biến'], rows: [
        ['Biến đổi DNA/NST', 'Không', 'Có'],
        ['Di truyền cho đời sau', 'Không', 'Có (nếu ở TB sinh dục)'],
        ['Chiều hướng', 'Đồng loạt, thích nghi', 'Ngẫu nhiên, cá lẻ']
      ]},
      formula: 'Công thức tổng quát: Kiểu gene (quy định giới hạn năng suất) + Môi trường (quyết định biểu hiện cụ thể) → Kiểu hình.',
      example: { q: 'Vì sao không nên giữ lại hạt giống của giống ngô lai F₁ để gieo trồng ở vụ sau?', sol: 'Sang F₂ sẽ xảy ra phân li kiểu gene làm tỉ lệ dị hợp giảm mạnh → ưu thế lai giảm, năng suất tụt rõ rệt.' },
      life: 'Chăm sóc tốt (phân bón, tưới tiêu, nhiệt độ) giúp cây trồng phát huy tối đa giới hạn năng suất do kiểu gene quy định.',
      didYouKnow: 'Giống lúa ST25 của Việt Nam kết hợp lai chọn lọc truyền thống với kĩ thuật đánh giá chất lượng gạo hiện đại để đạt giải Gạo ngon nhất thế giới!',
      checks: [
        { q: 'Thường biến khác đột biến ở điểm cơ bản nào?', opts: ['Không làm đổi kiểu gene', 'Luôn gây hại', 'Chỉ xảy ra ở động vật', 'Di truyền mạnh'], ans: 0, exp: 'Thường biến chỉ biến đổi kiểu hình dưới tác động trực tiếp của môi trường.' },
        { q: 'Biện pháp đúng để duy trì ưu thế lai của giống F₁ là:', opts: ['Cho tự thụ phấn', 'Nhân giống vô tính (giâm, chiết, nuôi cấy mô)', 'Lai ngược ngẫu nhiên', 'Không chăm sóc'], ans: 1, exp: 'Nhân giống vô tính giữ nguyên kiểu gene dị hợp vượt trội của F₁.' }
      ]
    }),

    b17: makeLesson({
      intro: 'Nếu trồng các hạt đậu cùng một dòng thuần trong hai điều kiện ánh sáng khác hẳn nhau, sự khác biệt thu được có phải là đột biến không?',
      sec1: { h: 'I. Thiết kế thí nghiệm đối chứng', bullets: [
        'Chọn mẫu cây cùng kiểu gene (homogeneity — cùng dòng thuần hoặc nhân giống vô tính).',
        'Chia tối thiểu 2 nhóm: nhóm đối chứng (điều kiện bình thường) và nhóm thực nghiệm (thay đổi 1 nhân tố: ánh sáng, nhiệt độ hoặc độ ẩm).'
      ]},
      sec2: { h: 'II. Thu thập số liệu & kết luận', bullets: [
        'Đo chiều cao thân, số lá, màu sắc lá định kì sau 3, 7, 14 ngày.',
        'Lập bảng so sánh, vẽ biểu đồ cột minh hoạ mức độ sai khác giữa 2 điều kiện.',
        'Kết luận: cùng kiểu gene nhưng khác môi trường → kiểu hình biến đổi đồng loạt (thường biến).'
      ]},
      core: 'Nguyên tắc vàng của thí nghiệm sinh học: chỉ thay đổi DUY NHẤT 1 biến độc lập, mọi yếu tố còn lại phải giữ giống hệt giữa các lô.',
      table: { head: ['Nhóm thí nghiệm', 'Điều kiện ánh sáng', 'Biểu hiện thường gặp'], rows: [
        ['Lô đối chứng', 'Đủ sáng tự nhiên', 'Thân mập, lá xanh đậm'],
        ['Lô che tối', 'Thiếu ánh sáng', 'Thân vống cao, lá vàng nhạt']
      ]},
      formula: 'Tỉ lệ biến đổi (%) = [(Giá trị thực nghiệm - Giá trị đối chứng) / Giá trị đối chứng] × 100%.',
      example: { q: 'Vì sao phải chọn các cành giâm từ cùng một cây mẹ khi làm thí nghiệm về thường biến?', sol: 'Để đảm bảo các cây thí nghiệm có cùng một kiểu gene, loại bỏ sai số do khác biệt di truyền.' },
      life: 'Hiểu quy luật thường biến giúp người làm vườn điều tiết ánh sáng và nhiệt độ để hoa nở đúng dịp Tết.',
      didYouKnow: 'Cây giá đỗ được ủ trong bóng tối để thân dài trắng mềm — đó chính là ứng dụng kinh điển của thường biến!',
      checks: [
        { q: 'Để chứng minh thường biến, các cây đem thí nghiệm cần có:', opts: ['Kiểu gene khác nhau', 'Cùng một kiểu gene', 'Sống khác loài', 'Bị đột biến'], ans: 1, exp: 'Cùng kiểu gene giúp khẳng định sự khác biệt hoàn toàn do môi trường.' },
        { q: 'Yếu tố nào phải giữ giống nhau giữa lô đối chứng và lô thực nghiệm?', opts: ['Biến đang khảo sát', 'Tất cả các điều kiện còn lại', 'Kết quả đo', 'Không cần giữ'], ans: 1, exp: 'Kiểm soát chặt các biến phụ mới đảm bảo kết luận khách quan.' }
      ]
    }),

    b18: makeLesson({
      intro: 'Nếu một quần thể động vật giao phối ngẫu nhiên và không có chọn lọc, tần số các allele trong quần thể sẽ thay đổi hay giữ nguyên qua các thế hệ?',
      sec1: { h: 'I. Vốn gene & quần thể tự thụ phấn', bullets: [
        'Vốn gene là tập hợp tất cả các allele có trong quần thể tại một thời điểm.',
        'Tần số allele: p(A) = d + h/2; q(a) = r + h/2 (với cấu trúc d AA : h Aa : r aa).',
        'Tự thụ phấn: tần số allele không đổi nhưng tỉ lệ dị hợp Aa giảm một nửa sau mỗi thế hệ.'
      ]},
      sec2: { h: 'II. Quần thể ngẫu phối & định luật Hardy–Weinberg', bullets: [
        'Điều kiện cân bằng: kích thước lớn, ngẫu phối hoàn toàn, không đột biến, không chọn lọc tự nhiên, không di–nhập gene.',
        'Trạng thái cân bằng: p² AA + 2pq Aa + q² aa = 1 (đạt được ngay sau 1 thế hệ ngẫu phối).',
        'Ứng dụng: tính nhanh tỉ lệ người mang allele bệnh ẩn trong cộng đồng.'
      ]},
      sec3: { h: 'III. Phiêu bạt di truyền & Tác động kích thước quần thể', bullets: [
        'Trong quần thể NHỎ, yếu tố ngẫu nhiên (bão, cháy rừng, hiệu ứng thắt cổ chai) làm tần số allele dao động mạnh — dễ cố định (p→1) hoặc mất allele (p→0).',
        'Quần thể LỚN ít chịu tác động ngẫu nhiên hơn, duy trì sự ổn định di truyền sát dự đoán Hardy–Weinberg.'
      ]},
      core: 'Định luật Hardy–Weinberg là mô hình chuẩn mực để nhận biết quần thể đang đứng yên hay đang chịu tác động của các nhân tố tiến hoá.',
      svgFn: SVGS.hardy,
      table: { head: ['Loại quần thể', 'Tần số allele', 'Cấu trúc kiểu gene qua thế hệ'], rows: [
        ['Tự thụ phấn / Giao phối gần', 'Không đổi', 'Giảm dị hợp Aa, tăng đồng hợp AA & aa'],
        ['Ngẫu phối (cân bằng H–W)', 'Không đổi', 'p²AA + 2pqAa + q²aa = 1 ổn định']
      ]},
      formula: 'p + q = 1  •  Cân bằng H–W ⇔ 2√(d × r) = h  •  Tự thụ phấn sau n thế hệ: Aa(n) = Aa(0) × (1/2)^n.',
      example: { q: 'Một quần thể cân bằng có tỉ lệ người mắc bệnh lặn (aa) là 4% (0,04). Tính tỉ lệ người bình thường mang gene bệnh (Aa).', sol: 'Bước 1: q² = 0,04 ⇒ q = 0,2. Bước 2: p = 1 - 0,2 = 0,8. Bước 3: Aa = 2pq = 2 × 0,8 × 0,2 = 0,32 (32%).' },
      life: 'Tư vấn hạn chế kết hôn cận huyết giúp ngăn chặn tỉ lệ đồng hợp lặn (aa) tăng cao gây bộc lộ các bệnh di truyền nguy hiểm.',
      didYouKnow: 'Cứ 100 người khoẻ mạnh ngoài cộng đồng có thể có tới vài người âm thầm mang allele lặn gây bệnh mà không hề biểu hiện!',
      checks: [
        { q: 'Quần thể cân bằng có p(A) = 0,7. Tỉ lệ kiểu gene dị hợp Aa là:', opts: ['0,49', '0,09', '0,42', '0,21'], ans: 2, exp: 'q = 1 - 0,7 = 0,3 ⇒ Aa = 2pq = 2 × 0,7 × 0,3 = 0,42.' },
        { q: 'Cấu trúc nào sau đây đang ở trạng thái cân bằng Hardy–Weinberg?', opts: ['0,5 AA : 0,4 Aa : 0,1 aa', '0,25 AA : 0,5 Aa : 0,25 aa', '0,6 AA : 0,2 Aa : 0,2 aa', '0,8 AA : 0,1 Aa : 0,1 aa'], ans: 1, exp: 'Kiểm tra: 2√(0,25 × 0,25) = 0,5 đúng bằng tỉ lệ Aa.' }
      ]
    })
  };

  return { DEEP, SVGS };
})();
