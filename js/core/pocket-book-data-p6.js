/**
 * Nội dung CHUYÊN SÂU Phần sáu: SINH THÁI HỌC
 * Đợt 1 — Chương VI: Môi trường và sinh thái học quần thể (Bài 23–25)
 * Theo đúng Master Standard (mục 5.1–5.4) SGK Sinh học 12 KNTT.
 */
window.APP_POCKET_BOOK_P6 = (function () {
  function svgBox(title, body, h = 198) {
    return `<svg viewBox="0 0 600 ${h}" xmlns="http://www.w3.org/2000/svg" style="background:#f2f8f7;border-radius:10px;border:1px solid #cbd5e1">
      <text x="300" y="22" text-anchor="middle" font-family="Be Vietnam Pro, Arial, sans-serif" font-size="12.2" font-weight="800" fill="#0b2e33">${title}</text>
      ${body}
    </svg>`;
  }

  const SVGS = {
    tolerance: () => svgBox('GIỚI HẠN SINH THÁI VỀ NHIỆT ĐỘ CỦA CÁ RÔ PHI Ở VIỆT NAM', `
      <!-- Vùng chịu đựng (màu nền) -->
      <rect x="64" y="48" width="44" height="104" fill="#fee2e2" rx="4"/>
      <rect x="108" y="48" width="122" height="104" fill="#fef3c7"/>
      <rect x="230" y="48" width="150" height="104" fill="#dcfce7"/>
      <rect x="380" y="48" width="116" height="104" fill="#fef3c7"/>
      <rect x="496" y="48" width="44" height="104" fill="#fee2e2" rx="4"/>

      <!-- Đường cong hình chuông sinh trưởng -->
      <path d="M 108 152 C 155 152, 200 62, 305 62 C 410 62, 446 152, 496 152" fill="rgba(15, 118, 110, 0.2)" stroke="#0f766e" stroke-width="3"/>

      <!-- Trục -->
      <line x1="60" y1="152" x2="546" y2="152" stroke="#334155" stroke-width="2"/>
      <line x1="64" y1="42" x2="64" y2="152" stroke="#334155" stroke-width="2"/>

      <!-- Điểm mốc -->
      <line x1="108" y1="48" x2="108" y2="156" stroke="#dc2626" stroke-width="1.6" stroke-dasharray="4,3"/>
      <line x1="230" y1="48" x2="230" y2="156" stroke="#15803d" stroke-width="1.5" stroke-dasharray="4,3"/>
      <line x1="380" y1="48" x2="380" y2="156" stroke="#15803d" stroke-width="1.5" stroke-dasharray="4,3"/>
      <line x1="496" y1="48" x2="496" y2="156" stroke="#dc2626" stroke-width="1.6" stroke-dasharray="4,3"/>

      <!-- Nhãn điểm nhiệt độ -->
      <text x="108" y="170" text-anchor="middle" font-size="10.5" font-weight="800" fill="#dc2626">5,6°C</text>
      <text x="230" y="170" text-anchor="middle" font-size="10.2" font-weight="700" fill="#15803d">20°C</text>
      <text x="305" y="170" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0f766e">~30°C</text>
      <text x="380" y="170" text-anchor="middle" font-size="10.2" font-weight="700" fill="#15803d">35°C</text>
      <text x="496" y="170" text-anchor="middle" font-size="10.5" font-weight="800" fill="#dc2626">42°C</text>

      <!-- Hình minh hoạ cá rô phi 3D-shaded (ở khoảng thuận lợi) & cá chép nhỏ (so sánh góc trên phải) -->
      ${(window.APP_PB_SPRITES ? window.APP_PB_SPRITES.svg('tilapia', 306, 86, 0.92) : '')}
      ${(window.APP_PB_SPRITES ? window.APP_PB_SPRITES.svg('carp', 540, 26, 0.56) : '')}
      <text x="538" y="42" text-anchor="middle" font-size="7.4" font-weight="700" fill="#92400e">Cá chép (2–44°C)</text>

      <!-- Nhãn vùng -->
      <text x="86" y="96" text-anchor="middle" font-size="9" font-weight="800" fill="#991b1b">Gây</text>
      <text x="86" y="108" text-anchor="middle" font-size="9" font-weight="800" fill="#991b1b">chết</text>
      <text x="169" y="140" text-anchor="middle" font-size="9.2" font-weight="700" fill="#92400e">Chống chịu dưới</text>
      <text x="305" y="120" text-anchor="middle" font-size="10.5" font-weight="800" fill="#14532d">Khoảng thuận lợi</text>
      <text x="305" y="134" text-anchor="middle" font-size="9" fill="#166534">(phát triển tốt nhất)</text>
      <text x="438" y="140" text-anchor="middle" font-size="9.2" font-weight="700" fill="#92400e">Chống chịu trên</text>
      <text x="518" y="96" text-anchor="middle" font-size="9" font-weight="800" fill="#991b1b">Gây</text>
      <text x="518" y="108" text-anchor="middle" font-size="9" font-weight="800" fill="#991b1b">chết</text>

      <!-- Mũi tên giới hạn sinh thái -->
      <line x1="112" y1="38" x2="492" y2="38" stroke="#0f766e" stroke-width="1.8"/>
      <polygon points="108,38 115,34 115,42" fill="#0f766e"/>
      <polygon points="496,38 489,34 489,42" fill="#0f766e"/>
      <rect x="218" y="29" width="168" height="16" rx="4" fill="#f2f8f7"/>
      <text x="302" y="40" text-anchor="middle" font-size="9.8" font-weight="800" fill="#0f766e">Giới hạn sinh thái (5,6°C – 42°C)</text>

      <text x="300" y="189" text-anchor="middle" font-size="10" font-weight="600" fill="#475569">Loài có giới hạn sinh thái rộng (rộng nhiệt, rộng ẩm) thường phân bố rộng hơn loài hẹp.</text>
    `, 200),

    ecosystem: () => svgBox('CẤU TRÚC THÀNH PHẦN &amp; DÒNG CHUYỂN HOÁ TRONG HỆ SINH THÁI', `
      <rect x="20" y="42" width="132" height="108" rx="10" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.8"/>
      <text x="86" y="61" text-anchor="middle" font-size="10.4" font-weight="800" fill="#075985">Thành phần VÔ SINH</text>
      ${(window.APP_PB_SPRITES ? window.APP_PB_SPRITES.svg('sun', 86, 86, 1.05) : '')}
      <text x="86" y="114" text-anchor="middle" font-size="9" fill="#334155">Ánh sáng, Nước, CO₂</text>
      <text x="86" y="128" text-anchor="middle" font-size="9" fill="#334155">Đất, muối khoáng</text>
      <text x="86" y="142" text-anchor="middle" font-size="8.6" font-weight="700" fill="#0284c7">(Sinh cảnh)</text>

      <rect x="176" y="42" width="128" height="108" rx="10" fill="#dcfce7" stroke="#15803d" stroke-width="1.8"/>
      <text x="240" y="61" text-anchor="middle" font-size="10.4" font-weight="800" fill="#14532d">SV Sản xuất (SX)</text>
      ${(window.APP_PB_SPRITES ? window.APP_PB_SPRITES.svg('grass', 240, 96, 0.95) : '')}
      <text x="240" y="126" text-anchor="middle" font-size="9" fill="#166534">Thực vật, tảo</text>
      <text x="240" y="141" text-anchor="middle" font-size="8.6" font-weight="700" fill="#15803d">Quang hợp / Hoá TH</text>

      <rect x="326" y="42" width="126" height="108" rx="10" fill="#fef3c7" stroke="#d97706" stroke-width="1.8"/>
      <text x="389" y="61" text-anchor="middle" font-size="10.4" font-weight="800" fill="#92400e">SV Tiêu thụ (TT)</text>
      ${(window.APP_PB_SPRITES ? window.APP_PB_SPRITES.svg('tilapia', 392, 92, 0.85) : '')}
      <text x="389" y="126" text-anchor="middle" font-size="9" fill="#78350f">ĐV ăn thực vật (bậc 1)</text>
      <text x="389" y="141" text-anchor="middle" font-size="8.6" font-weight="700" fill="#b45309">→ ăn thịt (bậc 2, 3…)</text>

      <rect x="474" y="42" width="108" height="108" rx="10" fill="#f1f5f9" stroke="#475569" stroke-width="1.8"/>
      <text x="528" y="61" text-anchor="middle" font-size="10.2" font-weight="800" fill="#0f172a">SV Phân giải</text>
      ${(window.APP_PB_SPRITES ? window.APP_PB_SPRITES.svg('mushroom', 528, 92, 1.0) : '')}
      <text x="528" y="126" text-anchor="middle" font-size="9" fill="#334155">Vi khuẩn, nấm</text>
      <text x="528" y="141" text-anchor="middle" font-size="8.6" font-weight="700" fill="#475569">Khoáng hoá HC</text>

      <line x1="152" y1="88" x2="174" y2="88" stroke="#0f766e" stroke-width="2.4"/>
      <line x1="304" y1="88" x2="324" y2="88" stroke="#0f766e" stroke-width="2.4"/>
      <line x1="452" y1="88" x2="472" y2="88" stroke="#0f766e" stroke-width="2.4"/>
      <path d="M 528 152 L 528 172 L 86 172 L 86 154" fill="none" stroke="#0f766e" stroke-width="2" stroke-dasharray="5,3"/>
      <polygon points="86,150 82,158 90,158" fill="#0f766e"/>
      <text x="307" y="168" text-anchor="middle" font-size="9.2" font-weight="700" fill="#0f766e">Vật chất tuần hoàn khép kín • Năng lượng đi 1 chiều (hao hụt dạng nhiệt)</text>
    `, 192),

    succession: () => svgBox('DIỄN THẾ NGUYÊN SINH: TỪ VÙNG ĐẤT TRỐNG ĐẾN RỪNG ĐỈNH CỰC', `
      <rect x="20" y="138" width="560" height="22" rx="4" fill="#cbd5e1"/>
      <rect x="20" y="130" width="110" height="10" fill="#94a3b8"/>
      <rect x="130" y="126" width="115" height="14" fill="#a8a29e"/>
      <rect x="245" y="120" width="110" height="20" fill="#854d0e" opacity="0.45"/>
      <rect x="355" y="114" width="225" height="26" fill="#713f12" opacity="0.55"/>

      <!-- GĐ 1: Đá trơ -->
      ${(window.APP_PB_SPRITES ? window.APP_PB_SPRITES.svg('rock', 74, 120, 0.96) : '')}
      <text x="74" y="153" text-anchor="middle" font-size="9.4" font-weight="800" fill="#0f172a">1. Đất trống</text>
      <text x="74" y="176" text-anchor="middle" font-size="8.8" fill="#475569">Chưa có sinh vật</text>

      <!-- GĐ 2: Địa y / rêu -->
      ${(window.APP_PB_SPRITES ? window.APP_PB_SPRITES.svg('lichen', 184, 114, 1.02) : '')}
      <text x="184" y="153" text-anchor="middle" font-size="9.4" font-weight="800" fill="#0f766e">2. Tiên phong</text>
      <text x="184" y="176" text-anchor="middle" font-size="8.8" fill="#475569">Địa y, rêu tạo mùn</text>

      <!-- GĐ 3: Cỏ / cây bụi -->
      ${(window.APP_PB_SPRITES ? window.APP_PB_SPRITES.svg('grass', 298, 108, 1.08) : '')}
      <text x="298" y="153" text-anchor="middle" font-size="9.4" font-weight="800" fill="#15803d">3. Cỏ &amp; bụi</text>
      <text x="298" y="176" text-anchor="middle" font-size="8.8" fill="#475569">Tăng độ ẩm &amp; dinh dưỡng</text>

      <!-- GĐ 4: Cây gỗ nhỏ -->
      ${(window.APP_PB_SPRITES ? window.APP_PB_SPRITES.svg('pine', 410, 98, 1.06) : '')}
      <text x="410" y="153" text-anchor="middle" font-size="9.4" font-weight="800" fill="#0f766e">4. Rừng thưa</text>
      <text x="410" y="176" text-anchor="middle" font-size="8.8" fill="#475569">Cạnh tranh ánh sáng</text>

      <!-- GĐ 5: Đỉnh cực -->
      ${(window.APP_PB_SPRITES ? window.APP_PB_SPRITES.svg('bigTree', 506, 94, 1.05) : '')}
      ${(window.APP_PB_SPRITES ? window.APP_PB_SPRITES.svg('bigTree', 540, 100, 0.85) : '')}
      <text x="520" y="153" text-anchor="middle" font-size="9.4" font-weight="800" fill="#14532d">5. Đỉnh cực</text>
      <text x="520" y="176" text-anchor="middle" font-size="8.8" fill="#475569">Cân bằng, ổn định</text>

      <line x1="60" y1="50" x2="536" y2="50" stroke="#0f766e" stroke-width="2.4"/>
      <polygon points="544,50 534,44 534,56" fill="#0f766e"/>
      <rect x="196" y="39" width="208" height="20" rx="6" fill="#dcfce7" stroke="#15803d"/>
      <text x="300" y="53" text-anchor="middle" font-size="9.5" font-weight="800" fill="#14532d">Đa dạng loài &amp; Sinh khối TĂNG dần</text>
    `, 192),

    conservation: () => svgBox('SO SÁNH BẢO TỒN NGUYÊN VỊ (IN-SITU) &amp; CHUYỂN VỊ (EX-SITU)', `
      <rect x="20" y="42" width="268" height="134" rx="12" fill="#dcfce7" stroke="#15803d" stroke-width="2"/>
      <text x="154" y="65" text-anchor="middle" font-size="11.5" font-weight="800" fill="#14532d">Bảo tồn NGUYÊN VỊ (In-situ)</text>
      <text x="154" y="83" text-anchor="middle" font-size="9.6" font-weight="700" fill="#166534">Bảo vệ ngay tại môi trường sống tự nhiên</text>
      <text x="38" y="106" font-size="9.8" fill="#0f172a">• Vườn quốc gia (Cúc Phương, Cát Tiên…)</text>
      <text x="38" y="123" font-size="9.8" fill="#0f172a">• Khu dự trữ sinh quyển (Cần Giờ, Cù Lao Chàm)</text>
      <text x="38" y="140" font-size="9.8" fill="#0f172a">• Khu bảo tồn biển, hành lang sinh thái</text>
      <text x="154" y="162" text-anchor="middle" font-size="9.2" font-weight="800" fill="#15803d">Giữ trọn cả quần xã &amp; quá trình tiến hoá</text>

      <rect x="312" y="42" width="268" height="134" rx="12" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
      <text x="446" y="65" text-anchor="middle" font-size="11.5" font-weight="800" fill="#075985">Bảo tồn CHUYỂN VỊ (Ex-situ)</text>
      <text x="446" y="83" text-anchor="middle" font-size="9.6" font-weight="700" fill="#0369a1">Đưa loài nguy cấp ra khỏi nơi ở bị đe doạ</text>
      <text x="330" y="106" font-size="9.8" fill="#0f172a">• Vườn thú, vườn thực vật, trung tâm cứu hộ</text>
      <text x="330" y="123" font-size="9.8" fill="#0f172a">• Ngân hàng hạt giống, phôi, tinh trùng lạnh</text>
      <text x="330" y="140" font-size="9.8" fill="#0f172a">• Nuôi nhân giống để tái thả về tự nhiên</text>
      <text x="446" y="162" text-anchor="middle" font-size="9.2" font-weight="800" fill="#0284c7">“Phao cứu sinh” khi môi trường bị mất</text>
    `, 192),

    sustainable: () => svgBox('BA TRỤ CỘT CỦA PHÁT TRIỂN BỀN VỮNG (SDGs)', `
      <circle cx="300" cy="74" r="46" fill="rgba(22, 163, 74, 0.22)" stroke="#15803d" stroke-width="2.4"/>
      <text x="300" y="54" text-anchor="middle" font-size="11" font-weight="800" fill="#14532d">MÔI TRƯỜNG</text>
      <text x="300" y="68" text-anchor="middle" font-size="8.6" fill="#166534">Đa dạng sinh học</text>
      <text x="300" y="80" text-anchor="middle" font-size="8.6" fill="#166534">Khí hậu, tài nguyên</text>

      <circle cx="248" cy="136" r="48" fill="rgba(2, 132, 199, 0.20)" stroke="#0284c7" stroke-width="2.4"/>
      <text x="228" y="138" text-anchor="middle" font-size="10.8" font-weight="800" fill="#075985">KINH TẾ</text>
      <text x="228" y="152" text-anchor="middle" font-size="8.6" fill="#0369a1">Tăng trưởng xanh</text>
      <text x="228" y="164" text-anchor="middle" font-size="8.6" fill="#0369a1">Tuần hoàn</text>

      <circle cx="352" cy="136" r="48" fill="rgba(234, 88, 12, 0.20)" stroke="#ea580c" stroke-width="2.4"/>
      <text x="372" y="138" text-anchor="middle" font-size="10.8" font-weight="800" fill="#9a3412">XÃ HỘI</text>
      <text x="372" y="152" text-anchor="middle" font-size="8.6" fill="#c2410c">Công bằng, y tế</text>
      <text x="372" y="164" text-anchor="middle" font-size="8.6" fill="#c2410c">Giáo dục</text>

      <circle cx="300" cy="112" r="22" fill="#fef08a" stroke="#b45309" stroke-width="2"/>
      <text x="300" y="110" text-anchor="middle" font-size="7.8" font-weight="800" fill="#78350f">BỀN</text>
      <text x="300" y="120" text-anchor="middle" font-size="7.8" font-weight="800" fill="#78350f">VỮNG</text>

      <text x="300" y="194" text-anchor="middle" font-size="9.5" font-weight="700" fill="#334155">Đáp ứng nhu cầu hiện tại mà KHÔNG làm tổn hại khả năng đáp ứng của thế hệ tương lai.</text>
    `, 204)
  };

  function makeLesson(cfg) { return cfg; }

  const DEEP = {
    b23: makeLesson({
      intro: 'Vì sao cá rô phi nuôi tốt ở vùng nhiệt đới Việt Nam nhưng lại chết hàng loạt khi rét đậm dưới 5,6°C, trong khi cá chép vẫn chịu được rét tốt hơn nhiều?',
      sec1: { h: 'I. Môi trường & các nhân tố sinh thái', bullets: [
        'Môi trường sống gồm 4 loại chính: môi trường trên cạn, môi trường nước, môi trường đất và môi trường sinh vật (cơ thể vật chủ của loài kí sinh).',
        'Nhân tố sinh thái vô sinh (không sống): ánh sáng, nhiệt độ, độ ẩm, đất, gió, pH… tác động không phụ thuộc trực tiếp vào mật độ cá thể.',
        'Nhân tố sinh thái hữu sinh (sống): các mối quan hệ giữa sinh vật với sinh vật (trong đó con người có tác động đặc biệt lớn).'
      ]},
      sec2: { h: 'II. Quy luật giới hạn sinh thái & sự thích nghi', bullets: [
        'Giới hạn sinh thái là khoảng giá trị xác định của một nhân tố sinh thái mà trong đó sinh vật có thể tồn tại và phát triển ổn định theo thời gian.',
        'Bên trong gồm khoảng thuận lợi (sinh trưởng tốt nhất) và khoảng chống chịu (ức chế sinh lí); vượt qua điểm gây chết dưới hoặc trên, sinh vật sẽ chết.',
        'Sinh vật thích nghi với ánh sáng (cây ưa sáng vs ưa bóng), nhiệt độ (biến nhiệt vs hằng nhiệt) và độ ẩm; hoạt động theo nhịp sinh học ngày – đêm, mùa vụ.'
      ]},
      sec3: { h: 'III. Ý nghĩa sinh thái & ứng dụng thực tiễn', bullets: [
        'Loài có giới hạn sinh thái càng rộng (rộng nhiệt, rộng ẩm) thường có vùng phân bố càng rộng và khả năng chống chịu biến động khí hậu tốt hơn.',
        'Quy luật tác động tổng hợp & không đồng đều: mỗi giai đoạn phát triển có giới hạn riêng; cần phối hợp tối ưu cả ánh sáng, nhiệt độ, ẩm độ và dinh dưỡng.'
      ]},
      core: 'Giới hạn sinh thái quyết định vùng phân bố tự nhiên của loài; loài rộng sinh thái luôn có phạm vi phân bố rộng hơn loài hẹp sinh thái.',
      svgFn: SVGS.tolerance,
      table: { head: ['Đặc điểm', 'Sinh vật ưa sáng / Hằng nhiệt', 'Sinh vật ưa bóng / Biến nhiệt'], rows: [
        ['Ví dụ thực vật', 'Phi lao, ngô, lúa (lá nhỏ, dày, mô giậu phát triển)', 'Lá lốt, dương xỉ (lá rộng, mỏng, giàu diệp lục)'],
        ['Nhiệt độ cơ thể', 'Thú, chim (ổn định độc lập với môi trường)', 'Cá, lưỡng cư, bò sát (thay đổi theo môi trường)'],
        ['Vùng phân bố', 'Thường rộng hơn nếu đa dạng nguồn sống', 'Nhạy cảm hơn khi nhiệt độ / ánh sáng đổi đột ngột']
      ]},
      formula: 'Khoảng giới hạn sinh thái = [Điểm gây chết dưới ; Điểm gây chết trên] • Khoảng thuận lợi ⊂ Giới hạn sinh thái.',
      example: { q: 'So sánh giới hạn nhiệt của cá rô phi VN (5,6°C – 42°C) và cá chép VN (2°C – 44°C). Loài nào phân bố rộng hơn khi thời tiết lạnh sâu?', sol: 'Biên độ nhiệt cá chép = 44 − 2 = 42°C > cá rô phi = 42 − 5,6 = 36,4°C. Cá chép rộng nhiệt hơn và có điểm gây chết dưới thấp hơn nên sống sót tốt hơn khi rét đậm.' },
      life: 'Nắm vững giới hạn nhiệt và độ ẩm giúp nông dân điều chỉnh nhà lưới, thời vụ gieo trồng, che chắn ao cá mùa đông và lai tạo giống chịu mặn, chịu hạn thích ứng biến đổi khí hậu.',
      didYouKnow: 'Loài gấu nước (Tardigrade) siêu nhỏ có thể sống sót ở nhiệt độ từ gần −272°C đến hơn 150°C khi bước vào trạng thái ngủ đông khô (cryptobiosis)!',
      checks: [
        { q: 'Khoảng giá trị của một nhân tố sinh thái giúp sinh vật sinh trưởng và phát triển tốt nhất gọi là:', opts: ['Điểm gây chết', 'Khoảng thuận lợi', 'Khoảng chống chịu', 'Nhân tố hữu sinh'], ans: 1, exp: 'Khoảng thuận lợi là vùng trung tâm nơi sinh vật thực hiện các chức năng sống tối ưu nhất.' },
        { q: 'Nhóm sinh vật nào sau đây là sinh vật hằng nhiệt?', opts: ['Cá và lưỡng cư', 'Bò sát và côn trùng', 'Chim và thú', 'Thực vật có hoa'], ans: 2, exp: 'Chim và thú tự duy trì nhiệt độ cơ thể ổn định nhờ cơ chế điều hoà thân nhiệt.' }
      ]
    }),

    b24: makeLesson({
      intro: 'Vì sao đàn thỏ hoang dã không thể tăng số lượng mãi mãi theo cấp số nhân, mà luôn chững lại và dao động quanh một mức cân bằng nhất định của môi trường?',
      sec1: { h: 'I. Quần thể & các đặc trưng cơ bản', bullets: [
        'Quần thể sinh vật là tập hợp cá thể CÙNG LOÀI, cùng sống trong một không gian xác định, vào một thời điểm nhất định và có khả năng giao phối sinh sản tạo thế hệ mới.',
        '6 đặc trưng cơ bản: tỉ lệ giới tính, cấu trúc tuổi (trước sinh sản, sinh sản, sau sinh sản → 3 kiểu tháp tuổi), kiểu phân bố (theo nhóm — phổ biến nhất, đồng đều, ngẫu nhiên), mật độ cá thể, kích thước quần thể (Nmin → Nmax) và kiểu tăng trưởng.'
      ]},
      sec2: { h: 'II. Tăng trưởng quần thể & điều chỉnh kích thước', bullets: [
        'Tăng trưởng theo tiềm năng sinh học (đường cong chữ J): môi trường không bị giới hạn (dN/dt = r·N).',
        'Tăng trưởng thực tế / Logistic (đường cong chữ S): bị giới hạn bởi sức chứa K của môi trường (dN/dt = r·N·(K−N)/K); tốc độ tăng nhanh nhất tại N = K/2.',
        'Điều chỉnh mật độ: khi N vượt ngưỡng tối đa → cạnh tranh, dịch bệnh, di cư làm tăng tử vong, giảm sinh sản; ngược lại ở N dưới Nmin dễ suy giảm do hiệu ứng Allee.'
      ]},
      sec3: { h: 'III. Ứng dụng quản lí tài nguyên & dân số', bullets: [
        'Khai thác thuỷ sản, lâm nghiệp bền vững tốt nhất khi duy trì kích thước quần thể ở mức xấp xỉ K/2 (nơi tốc độ sinh sản bổ sung cao nhất).',
        'Tháp tuổi giúp dự đoán xu hướng dân số người: dân số trẻ (đáy rộng), ổn định hay già hoá (đáy thu hẹp) để hoạch định y tế, giáo dục.'
      ]},
      core: 'Mật độ cá thể là đặc trưng quan trọng nhất điều hoà mức độ sử dụng nguồn sống; tăng trưởng thực tế luôn mang dạng chữ S tiệm cận sức chứa K.',
      table: { head: ['Kiểu phân bố', 'Điều kiện môi trường', 'Ý nghĩa sinh thái & ví dụ'], rows: [
        ['Theo nhóm (phổ biến nhất)', 'Phân bố tài nguyên không đều', 'Hỗ trợ lẫn nhau, chống kẻ thù (đàn voi, bụi cỏ)'],
        ['Đồng đều', 'Tài nguyên đều, cạnh tranh gay gắt', 'Giảm cạnh tranh giữa các cá thể (chim hải âu làm tổ)'],
        ['Ngẫu nhiên', 'Tài nguyên đều, không cạnh tranh mạnh', 'Tận dụng tối đa nguồn sống (cây gỗ trong rừng mưa)']
      ]},
      formula: 'Tăng trưởng logistic: ΔN/Δt = r·N·(K − N)/K  •  Mật độ D = N / S  •  Bắt–đánh dấu–bắt lại: N = (M × n) / m.',
      example: { q: 'Để ước tính số cá trong hồ, người ta bắt đánh dấu M = 80 con rồi thả lại. Tuần sau bắt n = 100 con thì có m = 20 con mang dấu. Ước tính kích thước quần thể cá.', sol: 'Áp dụng công thức Lincoln–Petersen: N = (M × n) / m = (80 × 100) / 20 = 400 con cá.' },
      life: 'Tại Việt Nam, đánh bắt xa bờ kết hợp cấm đánh bắt mùa sinh sản giúp giữ quần thể cá biển quanh ngưỡng K/2 để nguồn lợi tái tạo lâu dài.',
      didYouKnow: 'Chỉ 1 cặp vi khuẩn E. coli nếu phân chia 20 phút/lần trong điều kiện không bị giới hạn có thể tạo ra khối lượng lớn hơn cả Trái Đất chỉ sau chưa đầy 2 ngày!',
      checks: [
        { q: 'Kiểu phân bố cá thể phổ biến nhất trong tự nhiên là:', opts: ['Phân bố ngẫu nhiên', 'Phân bố đồng đều', 'Phân bố theo nhóm', 'Phân bố theo tầng'], ans: 2, exp: 'Do nguồn sống thường phân bố không đồng đều và nhiều loài có tập tính sống thành bầy đàn.' },
        { q: 'Trong mô hình tăng trưởng logistic (chữ S), tốc độ tăng số lượng cá thể của quần thể đạt cực đại khi:', opts: ['N = 0', 'N = K/2', 'N = K', 'N > K'], ans: 1, exp: 'Khi N = K/2, tích N·(K−N) đạt giá trị lớn nhất nên dN/dt đạt cực đại.' }
      ]
    }),

    b25: makeLesson({
      intro: 'Làm thế nào các nhà sinh thái học ước tính chính xác có bao nhiêu cây cỏ hoặc ốc sên trên cả một cánh đồng rộng hàng nghìn m² mà không phải đếm từng cá thể?',
      sec1: { h: 'I. Mục tiêu & phương pháp ô tiêu chuẩn', bullets: [
        'Xác định được khu vực phân bố, nhận biết kiểu phân bố cá thể và ước tính mật độ, kích thước quần thể thực vật hoặc động vật ít di chuyển.',
        'Nguyên tắc chọn mẫu: đặt nhiều ô tiêu chuẩn (ví dụ khung 1 m × 1 m) ngẫu nhiên hoặc hệ thống đều khắp khu vực khảo sát để giảm sai số cục bộ.'
      ]},
      sec2: { h: 'II. Quy trình 4 bước thực hành chuẩn', bullets: [
        'Bước 1: Đo và vẽ sơ đồ diện tích toàn khu vực nghiên cứu S (m²).',
        'Bước 2: Chọn ngẫu nhiên k ô tiêu chuẩn (ví dụ k = 5 ô, mỗi ô diện tích s = 1 m²) và căng dây/đặt khung.',
        'Bước 3: Đếm chính xác số cá thể loài cần khảo sát trong từng ô (n₁, n₂, …, nₖ) và ghi lại cách phân bố (từng cụm, cách đều hay rải rác).',
        'Bước 4: Tính mật độ trung bình D và suy ra kích thước ước tính N của toàn quần thể.'
      ]},
      core: 'Để ước tính gần đúng kích thước quần thể ít di chuyển, lấy mẫu ngẫu nhiên nhiều ô tiêu chuẩn nhỏ rồi nhân mật độ trung bình với tổng diện tích khu vực.',
      table: { head: ['Ô tiêu chuẩn (1 m²)', 'Ô 1', 'Ô 2', 'Ô 3', 'Ô 4', 'Ô 5'], rows: [
        ['Số cá thể mẫu (cây cỏ)', '12', '8', '15', '10', '5'],
        ['Nhận xét phân bố', 'Cụm', 'Rải rác', 'Cụm', 'Rải rác', 'Thưa']
      ]},
      formula: 'Mật độ trung bình: D = (n₁ + n₂ + … + nₖ) / (k × s)  •  Kích thước ước tính: N = D × S.',
      example: { q: 'Trên bãi cỏ rộng S = 200 m², đếm 5 ô tiêu chuẩn (mỗi ô 1 m²) thu được lần lượt 12, 8, 15, 10, 5 cây. Tính mật độ trung bình và kích thước quần thể.', sol: 'Tổng số cây trong 5 ô = 50 cây ⇒ D = 50 / (5 × 1) = 10 cây/m² ⇒ Kích thước ước tính N = 10 × 200 = 2000 cây.' },
      life: 'Phương pháp ô tiêu chuẩn được dùng thường xuyên trong kiểm kê trữ lượng rừng, đánh giá mật độ sâu hại trên đồng ruộng và theo dõi phục hồi san hô dưới đáy biển.',
      didYouKnow: 'Chỉ cần chọn lệch vị trí ô tiêu chuẩn toàn vào chỗ mọc dày đặc, kết quả ước tính kích thước quần thể có thể bị phóng đại sai tới 200–300%!',
      checks: [
        { q: 'Để kết quả ước tính kích thước quần thể thực vật ít sai số nhất, các ô tiêu chuẩn cần được đặt:', opts: ['Tập trung vào nơi đông nhất', 'Ngẫu nhiên hoặc đều khắp khu vực', 'Chỉ ở rìa khu đất', 'Chỉ lấy 1 ô duy nhất'], ans: 1, exp: 'Lấy mẫu đại diện đều khắp khu vực giúp giảm thiên lệch phân bố cục bộ.' },
        { q: 'Với loài động vật di chuyển nhanh (chim, cá, thỏ), phương pháp ước tính kích thước phù hợp hơn là:', opts: ['Đếm từng con trên toàn bộ địa bàn', 'Bắt – đánh dấu – bắt lại', 'Đặt khung 1 m² cố định', 'Nhìn bằng mắt thường'], ans: 1, exp: 'Động vật di chuyển nhanh không phù hợp với khung ô tiêu chuẩn cố định.' }
      ]
    }),

    b26: makeLesson({
      intro: 'Vì sao trong một khu rừng mưa nhiệt đới có hàng nghìn loài cùng chung sống nhưng rất ít khi một loài cạnh tranh tiêu diệt sạch tất cả các loài khác?',
      sec1: { h: 'I. Quần xã & các đặc trưng cơ bản', bullets: [
        'Quần xã sinh vật là tập hợp các quần thể thuộc NHIỀU LOÀI khác nhau, cùng sống trong một không gian xác định và có mối quan hệ gắn bó mật thiết như một thể thống nhất.',
        'Đặc trưng thành phần loài: độ đa dạng (số lượng loài & độ phong phú tương đối), loài ưu thế (số lượng/sinh khối lớn), loài đặc trưng (chỉ có hoặc nổi bật ở 1 quần xã) và loài chủ chốt (tác động kiểm soát cấu trúc mạnh dù số lượng ít).',
        'Cấu trúc không gian: phân tầng theo chiều thẳng đứng (tầng tán rừng, tầng giữa, tầng cỏ, tầng đất) và phân bố theo chiều ngang (ven bờ → giữa hồ) giúp giảm cạnh tranh.'
      ]},
      sec2: { h: 'II. Ổ sinh thái & các mối quan hệ sinh thái', bullets: [
        'Ổ sinh thái là “không gian sinh thái” mà tại đó tất cả các nhân tố sinh thái nằm trong giới hạn cho phép loài tồn tại và phát triển (khác với “nơi ở” chỉ là địa điểm cư trú).',
        'Quan hệ hỗ trợ (+/+ hoặc +/0): Cộng sinh (hai bên đều lợi và bắt buộc), Hợp tác (cả hai đều lợi, không bắt buộc), Hội sinh (một bên lợi, bên kia không lợi không hại).',
        'Quan hệ đối kháng (có ít nhất 1 bên hại): Cạnh tranh (−/−), Kí sinh (+/−), Sinh vật ăn sinh vật (+/−), Ức chế – cảm nhiễm (0/−).'
      ]},
      sec3: { h: 'III. Loài ngoại lai xâm hại & bảo vệ cân bằng', bullets: [
        'Khi đưa loài ngoại lai không có thiên địch tự nhiên vào quần xã mới (như ốc bươu vàng, cây mai dương), chúng phát triển bùng nổ, chèn ép và làm suy giảm mạnh đa dạng loài bản địa.',
        'Khống chế sinh học dùng thiên địch tự nhiên giúp giữ cân bằng quần xã bền vững hơn thuốc hoá học.'
      ]},
      core: 'Ổ sinh thái càng ít trùng lặp thì cạnh tranh càng giảm; thiên địch và đa dạng loài tạo nên cơ chế tự cân bằng của quần xã sinh vật.',
      table: { head: ['Mối quan hệ', 'Kí hiệu', 'Ví dụ điển hình'], rows: [
        ['Cộng sinh', '+ / + (bắt buộc)', 'Nấm & tảo tạo địa y; vi khuẩn Rhizobium & rễ đậu'],
        ['Hợp tác', '+ / + (không BB)', 'Chim sáo bắt rận cho trâu; cò và cá'],
        ['Hội sinh', '+ / 0', 'Phong lan bám thân cây gỗ; cá ép bám cá mập'],
        ['Cạnh tranh', '− / −', 'Cỏ dại và lúa tranh giành ánh sáng, dinh dưỡng'],
        ['SV ăn SV / Kí sinh', '+ / −', 'Cáo ăn thỏ; giun đũa kí sinh ruột người'],
        ['Ức chế – cảm nhiễm', '0 / −', 'Tảo giáp nở hoa tiết độc gây chết cá (thuỷ triều đỏ)']
      ]},
      formula: 'Khống chế sinh học: Số lượng con mồi ↑ → vật ăn thịt ↑ → con mồi ↓ → vật ăn thịt ↓ (dao động lệch pha theo Lotka–Volterra).',
      example: { q: 'Trên cùng một cây gỗ lớn trong rừng, chim ăn sâu sống ở tán cao, sóc sống ở thân giữa và giun đất sống ở gốc rễ. Điều này phản ánh đặc trưng nào?', sol: 'Phản ánh sự phân tầng theo chiều thẳng đứng giúp các loài phân li ổ sinh thái, tận dụng tối đa nguồn sống và giảm cạnh tranh cùng không gian.' },
      life: 'Mô hình nuôi vịt thả đồng (hợp tác kiểm soát ốc bươu vàng) và nuôi ong lấy mật giúp thụ phấn vườn cây ăn quả đều vận dụng trực tiếp quan hệ sinh thái có lợi.',
      didYouKnow: 'Cây thông và cây bạch đàn có thể tiết chất ức chế sinh trưởng vào đất làm cỏ dại ít mọc được quanh gốc — ví dụ kinh điển của ức chế – cảm nhiễm!',
      checks: [
        { q: 'Mối quan hệ giữa vi khuẩn cố định đạm (Rhizobium) và rễ cây họ Đậu thuộc kiểu nào?', opts: ['Cộng sinh (+/+)', 'Hội sinh (+/0)', 'Kí sinh (+/−)', 'Ức chế – cảm nhiễm (0/−)'], ans: 0, exp: 'Cả hai đều có lợi rõ rệt: vi khuẩn cung cấp đạm, cây cung cấp nơi ở và chất hữu cơ.' },
        { q: 'Sự khác nhau cơ bản giữa “ổ sinh thái” và “nơi ở” là:', opts: ['Giống hệt nhau', 'Nơi ở là địa điểm cư trú; ổ sinh thái bao gồm cả vai trò, dinh dưỡng và giới hạn chịu đựng', 'Ổ sinh thái chỉ tính nhiệt độ', 'Chỉ động vật mới có ổ sinh thái'], ans: 1, exp: 'Nhiều loài có thể cùng 1 nơi ở nhưng mỗi loài giữ 1 ổ sinh thái riêng để tránh cạnh tranh.' }
      ]
    }),

    b27: makeLesson({
      intro: 'Khi bước vào một vườn trường hay bãi cỏ tự nhiên, làm thế nào đo lường xem quần xã nào có độ đa dạng sinh học cao hơn?',
      sec1: { h: 'I. Mục tiêu & chuẩn bị dụng cụ', bullets: [
        'Nhận diện được thành phần loài, xác định loài ưu thế, loài đặc trưng và mô tả cấu trúc phân tầng trong quần xã thực tế.',
        'Dụng cụ: khung ô tiêu chuẩn (1 m × 1 m), thước dây, sổ ghi chép, điện thoại/ảnh định danh thực vật.'
      ]},
      sec2: { h: 'II. Quy trình khảo sát & đánh giá độ đa dạng', bullets: [
        'Bước 1: Khoanh vùng khu khảo sát và ghi nhận điều kiện ánh sáng, độ ẩm, đất.',
        'Bước 2: Lập bảng thống kê tên từng loài, số lượng cá thể mỗi loài (nᵢ) và tầng sống (tầng cây gỗ, cây bụi, cỏ, mặt đất).',
        'Bước 3: Xác định tổng số loài (S), tính tỉ lệ phong phú tương đối pᵢ = nᵢ / N để chỉ ra loài ưu thế.',
        'Bước 4: Đánh giá tác động của con người và đề xuất biện pháp bảo vệ đa dạng tại địa phương.'
      ]},
      core: 'Một quần xã có độ đa dạng cao không chỉ có nhiều loài (S lớn) mà còn có số lượng cá thể phân bố tương đối đồng đều giữa các loài.',
      table: { head: ['Tên loài (mẫu sân trường)', 'Số cá thể (nᵢ)', 'Tỉ lệ (pᵢ %)', 'Tầng sống'], rows: [
        ['Cỏ gà', '120', '60%', 'Tầng cỏ (sát đất)'],
        ['Cây xuyến chi', '45', '22,5%', 'Tầng cây thảo cao'],
        ['Cỏ mần trầu', '35', '17,5%', 'Tầng cỏ']
      ]},
      formula: 'Độ phong phú tương đối của loài i: pᵢ = (nᵢ / N) × 100%  (với N = tổng số cá thể tất cả các loài).',
      example: { q: 'Trong bảng mẫu 200 cá thể gồm Cỏ gà (120), Xuyến chi (45) và Cỏ mần trầu (35), loài nào là loài ưu thế?', sol: 'Cỏ gà chiếm tới 120/200 = 60% tổng số cá thể nên là loài ưu thế trong ô khảo sát.' },
      life: 'Khảo sát độ đa dạng thực vật là bước đầu tiên khi lập báo cáo đánh giá tác động môi trường (ĐTM) trước khi xây dựng khu dân cư hay khu bảo tồn.',
      didYouKnow: 'Chỉ 1 m² thảm rừng mưa nhiệt đới có thể chứa nhiều loài côn trùng và cây thảo hơn cả một khu vườn lớn ở vùng ôn đới!',
      checks: [
        { q: 'Chỉ tiêu nào cho biết vai trò nổi trội nhất của một loài về số lượng trong quần xã?', opts: ['Loài ưu thế', 'Loài ngoại lai', 'Loài ngẫu nhiên', 'Loài tuyệt chủng'], ans: 0, exp: 'Loài ưu thế có số lượng cá thể lớn, sinh khối cao hoặc hoạt động mạnh chi phối quần xã.' },
        { q: 'Để so sánh độ đa dạng giữa 2 quần xã khác nhau, cần đồng thời xét:', opts: ['Chỉ kích thước cây to nhất', 'Số lượng loài và độ đồng đều cá thể giữa các loài', 'Chỉ nhiệt độ không khí', 'Chỉ màu hoa'], ans: 1, exp: 'Độ đa dạng loài bao gồm cả độ giàu loài (S) lẫn độ đồng đều.' }
      ]
    }),

    b28: makeLesson({
      intro: 'Một bể cá thuỷ sinh đặt cạnh cửa sổ khác gì một cái chậu chỉ chứa nước sạch và vài viên sỏi?',
      sec1: { h: 'I. Khái niệm & cấu trúc hệ sinh thái', bullets: [
        'Hệ sinh thái (HST) là một hệ thống mở gồm QUẦN XÃ SINH VẬT và SINH CẢNH (môi trường vô sinh) tác động qua lại chặt chẽ với nhau.',
        'Thành phần vô sinh: ánh sáng, nhiệt độ, nước, chất khoáng, khí CO₂, O₂ và xác hữu cơ.',
        'Thành phần hữu sinh gồm 3 nhóm chức năng: Sinh vật sản xuất (thực vật, tảo), Sinh vật tiêu thụ (động vật bậc 1, 2, 3…), Sinh vật phân giải (vi khuẩn, nấm hoại sinh).'
      ]},
      sec2: { h: 'II. Phân loại hệ sinh thái tự nhiên & nhân tạo', bullets: [
        'HST tự nhiên: trên cạn (rừng mưa nhiệt đới, thảo nguyên, sa mạc) và dưới nước (ao, hồ, sông, rạn san hô, đại dương) — thường có độ đa dạng cao, tự điều chỉnh ổn định.',
        'HST nhân tạo: đồng ruộng, ao cá, bể thuỷ sinh, thành phố — do con người thiết kế, cần bổ sung thêm năng lượng/phân bón/chăm sóc để duy trì.'
      ]},
      sec3: { h: 'III. Tính bền vững & vai trò cân bằng', bullets: [
        'Một HST tự duy trì được lâu dài bắt buộc phải có đủ 3 mắt xích (SX – TT – PG) và dòng năng lượng mặt trời/thức ăn liên tục đi vào.',
        'Đa dạng loài càng cao, lưới thức ăn càng phức tạp → HST càng bền vững trước biến động môi trường.'
      ]},
      core: 'Hệ sinh thái = Quần xã sinh vật + Sinh cảnh. Thiếu sinh vật sản xuất hoặc sinh vật phân giải, hệ sinh thái không thể tự duy trì bền vững.',
      svgFn: SVGS.ecosystem,
      table: { head: ['Tiêu chí', 'HST tự nhiên', 'HST nhân tạo'], rows: [
        ['Nguồn năng lượng', 'Chủ yếu ánh sáng Mặt Trời', 'Mặt Trời + năng lượng bổ sung (phân bón, thức ăn)'],
        ['Độ đa dạng loài', 'Cao, lưới thức ăn phức tạp', 'Thường thấp (độc canh, ít loài)'],
        ['Khả năng tự điều chỉnh', 'Mạnh, ổn định lâu dài', 'Yếu, dễ bị sâu bệnh bùng phát']
      ]},
      formula: 'Cấu trúc hoàn chỉnh 1 HST = Sinh cảnh (vô sinh) + SV Sản xuất + SV Tiêu thụ + SV Phân giải.',
      example: { q: 'Vì sao một bể cá kín không có cây thuỷ sinh hay đèn chiếu sáng sẽ sớm làm cá chết dù ban đầu có đầy đủ nước sạch?', sol: 'Thiếu ánh sáng và sinh vật sản xuất (cây thuỷ sinh, tảo), trong bể không có quang hợp tạo O₂ và hấp thụ CO₂; đồng thời thiếu vi khuẩn phân giải chất thải của cá → ô nhiễm và thiếu oxy.' },
      life: 'Hệ sinh thái rừng ngập mặn Cần Giờ được ví như “lá phổi xanh” bảo vệ bờ biển TP.HCM khỏi sạt lở, lọc sạch nước và là bãi đẻ của hàng trăm loài thuỷ sản.',
      didYouKnow: 'Trạm vũ trụ và các thí nghiệm “Hệ sinh thái kín trong chai thuỷ tinh” có thể tồn tại hơn 40 năm chỉ nhờ ánh sáng mặt trời và vòng tuần hoàn hoàn hảo giữa rêu và vi sinh vật!',
      checks: [
        { q: 'Nhóm sinh vật nào có vai trò chuyển hoá chất hữu cơ chết thành chất vô cơ trả lại cho đất và nước?', opts: ['Sinh vật sản xuất', 'Sinh vật tiêu thụ bậc 1', 'Sinh vật phân giải', 'Sinh vật kí sinh'], ans: 2, exp: 'Vi khuẩn và nấm hoại sinh phân giải xác hữu cơ giúp khép kín chu trình vật chất.' },
        { q: 'Đặc điểm nổi bật của hệ sinh thái nhân tạo so với tự nhiên là:', opts: ['Không cần con người chăm sóc', 'Độ đa dạng loài thấp hơn và cần bổ sung năng lượng', 'Không có sinh vật sản xuất', 'Không trao đổi chất với môi trường'], ans: 1, exp: 'HST nông nghiệp thường ít loài để tập trung năng suất nên dễ mất cân bằng nếu không chăm sóc.' }
      ]
    }),

    b29: makeLesson({
      intro: 'Vì sao một chuỗi thức ăn trong tự nhiên hiếm khi dài quá 5–6 mắt xích, và tại sao phải cần tới cả cánh đồng cỏ lớn mới nuôi sống được chỉ một vài con hổ?',
      sec1: { h: 'I. Chuỗi thức ăn & lưới thức ăn', bullets: [
        'Chuỗi thức ăn thể hiện dòng năng lượng một chiều qua các loài: có 2 kiểu chính — chuỗi mở đầu bằng sinh vật sản xuất (cỏ → thỏ → cáo) và chuỗi mở đầu bằng mùn bã hữu cơ.',
        'Lưới thức ăn gồm nhiều chuỗi thức ăn đan xen nhau thông qua các mắt xích chung. Lưới càng phức tạp, HST càng ổn định.'
      ]},
      sec2: { h: 'II. Dòng năng lượng & hiệu suất sinh thái (quy tắc 10%)', bullets: [
        'Năng lượng đi theo 1 CHIỀU từ Mặt Trời → bậc dinh dưỡng 1 → 2 → 3… và KHÔNG quay trở lại vòng cũ.',
        'Khi chuyển lên bậc dinh dưỡng cao hơn, khoảng ~90% năng lượng bị hao hụt (chủ yếu qua hô hấp toả nhiệt ~70%, bài tiết, rơi rụng); chỉ khoảng ~10% được tích luỹ sang bậc kế tiếp (hiệu suất sinh thái H = E(n+1)/E(n) × 100%).',
        'Do hao hụt quá lớn nên chuỗi thức ăn ít khi vượt quá 5–6 mắt xích và các tháp năng lượng luôn có đáy rộng, đỉnh nhọn.'
      ]},
      sec3: { h: 'III. Ba loại tháp sinh thái & tích tụ sinh học', bullets: [
        'Tháp số lượng (có thể bị đảo ngược khi 1 cây cổ thụ nuôi hàng nghìn sâu); Tháp sinh khối (đảo ngược ở đại dương khi tảo sinh sản rất nhanh); Tháp năng lượng (LUÔN chuẩn — đáy rộng, đỉnh nhọn).',
        'Tích tụ sinh học (khuếch đại sinh học): các chất độc khó phân huỷ (thuỷ ngân, DDT, vi nhựa) càng lên bậc dinh dưỡng cao càng tích tụ nồng độ cực lớn gây hại cho đỉnh chuỗi (đại bàng, cá ngừ, con người).'
      ]},
      core: 'Vật chất tuần hoàn khép kín còn năng lượng truyền MỘT CHIỀU và mất ~90% ở mỗi bậc dinh dưỡng → tháp năng lượng luôn đáy rộng, đỉnh nhọn.',
      table: { head: ['Loại tháp sinh thái', 'Đơn vị đo', 'Có thể đảo ngược?'], rows: [
        ['Tháp số lượng', 'Số cá thể / đơn vị diện tích', 'Có (1 cây → nhiều sâu)'],
        ['Tháp sinh khối', 'Khối lượng khô (g/m²)', 'Có (tảo biển → giáp xác)'],
        ['Tháp năng lượng', 'kcal / m² / năm', 'KHÔNG (luôn chuẩn)']
      ]},
      formula: 'Hiệu suất sinh thái: H = (E sau / E trước) × 100%  •  Theo quy tắc 10%: E bậc n = E₁ × (0,1)^(n−1).',
      example: { q: 'Nếu sinh vật sản xuất tích luỹ 10 000 kcal năng lượng và hiệu suất chuyển tiếp mỗi bậc đều là 10%, sinh vật tiêu thụ bậc 3 (bậc dinh dưỡng 4) nhận được bao nhiêu kcal?', sol: 'SV sản xuất (bậc 1): 10 000 kcal → TT bậc 1 (bậc 2): 1 000 → TT bậc 2 (bậc 3): 100 → TT bậc 3 (bậc 4): 10 kcal.' },
      life: 'Ăn nhiều thực phẩm có nguồn gốc thực vật (ở bậc dinh dưỡng thấp hơn) giúp tiết kiệm diện tích đất nông nghiệp và giảm đáng kể phát thải khí nhà kính so với sản xuất thịt bậc cao.',
      didYouKnow: 'Nồng độ thuốc trừ sâu DDT trong mô mỡ của chim ưng đầu bảng có thể cao gấp hàng triệu lần so với nồng độ hoà tan trong nước sông bên dưới!',
      checks: [
        { q: 'Loại tháp sinh thái nào LUÔN có dạng chuẩn (đáy rộng, đỉnh nhọn) trong mọi hệ sinh thái?', opts: ['Tháp số lượng', 'Tháp sinh khối', 'Tháp năng lượng', 'Cả 3 loại trên'], ans: 2, exp: 'Năng lượng luôn bị thất thoát mạnh qua nhiệt khi lên bậc cao hơn nên không bao giờ đảo ngược.' },
        { q: 'Phần lớn năng lượng bị thất thoát khi chuyển qua mỗi bậc dinh dưỡng dưới dạng nào?', opts: ['Ánh sáng xanh', 'Nhiệt năng qua hô hấp tế bào', 'Khoáng chất hoà tan', 'Oxy thải ra'], ans: 1, exp: 'Hô hấp tiêu hao phần lớn năng lượng thành nhiệt phát tán ra môi trường.' }
      ]
    }),

    b30: makeLesson({
      intro: 'Sau một trận cháy rừng lớn hay vụ phun trào núi lửa phủ đầy dung nham trơ trụi, làm sao vài chục năm sau nơi đó lại phủ kín rừng cây xanh rậm rạp?',
      sec1: { h: 'I. Diễn thế sinh thái & 2 loại hình chính', bullets: [
        'Diễn thế sinh thái là quá trình biến đổi tuần tự của quần xã sinh vật qua nhiều giai đoạn tương ứng với sự biến đổi của môi trường.',
        'Diễn thế nguyên sinh: khởi đầu từ môi trường TRỐNG (chưa từng có sinh vật như đá núi lửa mới nguội, bãi cát mới) → loài tiên phong (địa y, rêu) → cỏ/cây bụi → rừng thưa → quần xã đỉnh cực (rất chậm, hàng trăm năm).',
        'Diễn thế thứ sinh: khởi đầu từ môi trường ĐÃ CÓ quần xã nhưng bị phá huỷ (đất nương rẫy bỏ hoang, cháy rừng, chặt phá) → phục hồi nhanh hơn nhiều do đã có sẵn mùn đất và hạt giống.'
      ]},
      sec2: { h: 'II. Nguyên nhân & xu hướng diễn thế', bullets: [
        'Nguyên nhân bên ngoài: biến đổi khí hậu, thiên tai (bão, cháy rừng, núi lửa) và hoạt động của con người.',
        'Nguyên nhân bên trong: cạnh tranh gay gắt giữa các loài, đặc biệt là nhóm loài ưu thế tự làm biến đổi môi trường khiến chính chúng bất lợi và bị loài khác thay thế.',
        'Xu hướng chung (diễn thế tiến hoá): đa dạng loài tăng, sinh khối tăng, lưới thức ăn phức tạp hơn, ổ sinh thái hẹp và chuyên hoá hơn.'
      ]},
      sec3: { h: 'III. Ý nghĩa thực tiễn trong bảo vệ rừng', bullets: [
        'Hiểu quy luật diễn thế giúp con người dự đoán xu hướng phục hồi rừng, trồng cây tiên phong giữ đất và phòng tránh diễn thế thoái hoá (rừng → trảng cỏ → hoang mạc hoá).'
      ]},
      core: 'Nguyên sinh bắt đầu từ đất trống không có sinh vật; thứ sinh bắt đầu trên đất đã từng có quần xã nên phục hồi nhanh hơn.',
      svgFn: SVGS.succession,
      table: { head: ['Tiêu chí', 'Diễn thế nguyên sinh', 'Diễn thế thứ sinh'], rows: [
        ['Điểm khởi đầu', 'Môi trường trống chưa có SV', 'Đã có quần xã cũ (mùn, hạt giống)'],
        ['Loài tiên phong', 'Địa y, rêu chịu khô hạn', 'Cỏ dại, cây bụi ưa sáng'],
        ['Tốc độ biến đổi', 'Rất chậm (hàng trăm–nghìn năm)', 'Nhanh hơn nhiều (vài năm–chục năm)'],
        ['Kết quả có thể', 'Quần xã đỉnh cực ổn định', 'Đỉnh cực hoặc suy thoái (nếu phá tiếp)']
      ]},
      formula: 'Tiến trình chuẩn: Đất trống / Suy thoái → Tiên phong → Cỏ & cây bụi → Rừng gỗ nhỏ → Quần xã đỉnh cực.',
      example: { q: 'Một vùng rừng thông bị cháy rụi sau mùa khô nhưng lớp đất mùn và một số hạt cây dưới đất vẫn còn. Quá trình phục hồi tiếp theo là diễn thế nào?', sol: 'Là diễn thế THỨ SINH, vì khởi đầu trên môi trường đã từng có quần xã sinh vật sinh sống trước đó nên có sẵn đất mùn và nguồn giống.' },
      life: 'Khi trồng lại rừng trên đất trống đồi trọc, các kĩ sư lâm nghiệp thường trồng cây họ Đậu chịu hạn (keo, muồng) trước để cải tạo đất rồi mới xen cây gỗ lớn bản địa.',
      didYouKnow: 'Sau vụ phun trào đảo núi lửa Krakatoa (1883) tiêu diệt sạch mọi sinh vật, chỉ trong 50 năm các loài tiên phong do gió và chim mang tới đã tái lập một khu rừng nhiệt đới xanh tốt!',
      checks: [
        { q: 'Quá trình biến đổi quần xã trên một bãi đất trống vừa bỏ hoang sau thu hoạch lúa là:', opts: ['Diễn thế nguyên sinh', 'Diễn thế thứ sinh', 'Tiến hoá hội tụ', 'Phiêu bạt di truyền'], ans: 1, exp: 'Đất bỏ hoang đã có sẵn mùn và hạt giống từ quần xã cũ.' },
        { q: 'Nguyên nhân BÊN TRONG quan trọng nhất thúc đẩy diễn thế sinh thái là:', opts: ['Thiên thạch rơi', 'Sự cạnh tranh gay gắt giữa các loài làm biến đổi môi trường', 'Cắt giảm thuế', 'Thay đổi ngày giờ'], ans: 1, exp: 'Các loài ưu thế phát triển mạnh dần thay đổi ánh sáng, độ ẩm, đất → tạo điều kiện cho nhóm loài khác thay thế.' }
      ]
    }),

    b31: makeLesson({
      intro: 'Nguyên tử Carbon trong hơi thở bạn hôm nay từng có thể nằm trong lá cây thời khủng long, tan trong đại dương hay lắng xuống thành đá vôi hàng triệu năm trước!',
      sec1: { h: 'I. Sinh quyển & các khu sinh học (Biomes)', bullets: [
        'Sinh quyển là toàn bộ các hệ sinh thái trên Trái Đất — tầng sinh thái lớn nhất bao gồm khí quyển thấp, thuỷ quyển và lớp đất mặt.',
        'Các khu sinh học trên cạn phân bố theo vĩ độ và độ cao: rừng mưa nhiệt đới (đa dạng nhất), savan, sa mạc, rừng lá rộng ôn đới, rừng lá kim phương bắc (taiga) và đồng rêu (tundra).'
      ]},
      sec2: { h: 'II. Chu trình Carbon & biến đổi khí hậu', bullets: [
        'CO₂ đi từ khí quyển vào sinh giới qua quang hợp (thực vật, tảo) → truyền qua chuỗi thức ăn → trả lại khí quyển qua hô hấp, phân giải và cháy rừng.',
        'Một phần Carbon lắng đọng tạo nhiên liệu hoá thạch (than, dầu mỏ, khí đốt). Con người đốt nhiên liệu hoá thạch làm CO₂ khí quyển tăng vọt → hiệu ứng nhà kính & nóng lên toàn cầu.'
      ]},
      sec3: { h: 'III. Chu trình Nitơ & nước', bullets: [
        'Thực vật KHÔNG hấp thụ trực tiếp N₂ khí quyển mà dùng NH₄⁺ và NO₃⁻ nhờ vi khuẩn cố định đạm (Rhizobium, Azotobacter), vi khuẩn nitrat hoá và sét đánh.',
        'Vi khuẩn phản nitrat hoá biến NO₃⁻ → N₂ trả lại khí quyển; chu trình nước (bốc hơi → ngưng tụ → mưa → dòng chảy) điều hoà khí hậu toàn cầu.'
      ]},
      core: 'Các nguyên tố sinh học (C, N, H₂O) tuần hoàn liên tục qua sinh cảnh và sinh vật; hoạt động công nghiệp đang làm mất cân bằng nghiêm trọng chu trình Carbon.',
      table: { head: ['Chu trình', 'Dạng dự trữ chính', 'Quá trình lấy vào / trả lại'], rows: [
        ['Carbon (C)', 'CO₂ khí quyển, đại dương, than/dầu', 'Lấy: Quang hợp • Trả: Hô hấp, đốt hoá thạch'],
        ['Nitơ (N)', 'N₂ khí quyển (~78%)', 'Lấy: Cố định đạm (NH₄⁺/NO₃⁻) • Trả: Phản nitrat'],
        ['Nước (H₂O)', 'Đại dương (~97%)', 'Bốc hơi, thoát hơi nước ↔ mưa, dòng chảy']
      ]},
      formula: 'Cân bằng CO₂: Quang hợp (hấp thụ CO₂) ≈ Hô hấp + Phân giải + Phát thải nhân tạo (giải phóng CO₂).',
      example: { q: 'Vì sao trồng cây gây rừng lại là giải pháp tự nhiên hiệu quả giúp giảm nhẹ biến đổi khí hậu?', sol: 'Cây xanh quang hợp hấp thụ mạnh CO₂ từ khí quyển và cố định thành sinh khối gỗ lâu dài, góp phần hạ nồng độ khí nhà kính và điều hoà nhiệt độ.' },
      life: 'Luân canh cây họ Đậu giúp bổ sung tự nhiên ion NO₃⁻/NH₄⁺ vào đất nhờ vi khuẩn Rhizobium, giảm lượng phân đạm hoá học gây ô nhiễm nguồn nước (phú dưỡng).',
      didYouKnow: 'Đại dương hấp thụ khoảng 25–30% lượng CO₂ con người thải ra mỗi năm — nhưng điều này đang làm nước biển bị axit hoá nhẹ, đe doạ trực tiếp các rạn san hô!',
      checks: [
        { q: 'Quá trình nào trực tiếp đưa Carbon từ khí quyển (CO₂) vào các hợp chất hữu cơ của quần xã?', opts: ['Hô hấp tế bào', 'Quang hợp', 'Đốt cháy than đá', 'Phản nitrat hoá'], ans: 1, exp: 'Thực vật và tảo dùng năng lượng ánh sáng chuyển hoá CO₂ thành carbohydrate.' },
        { q: 'Nhóm vi sinh vật nào giúp chuyển hoá N₂ khí quyển thành NH₃/NH₄⁺ để cây sử dụng?', opts: ['Vi khuẩn cố định đạm (như Rhizobium)', 'Vi khuẩn phản nitrat hoá', 'Nấm men bia', 'Vi khuẩn lao'], ans: 0, exp: 'Vi khuẩn cố định đạm chứa enzyme nitrogenase bẻ gãy liên kết ba bền vững của N₂.' }
      ]
    }),

    b32: makeLesson({
      intro: 'Làm thế nào thiết kế một bể thuỷ sinh mini hay mô hình Aquaponics (cá nuôi cây, cây lọc nước) có thể tự vận hành ổn định ngay tại lớp học?',
      sec1: { h: 'I. Nguyên lí thiết kế hệ sinh thái nhân tạo', bullets: [
        'Đảm bảo đủ 4 thành phần cơ bản: Sinh cảnh (bể kính, sỏi, nước khử clo, ánh sáng), SV sản xuất (cây thuỷ sinh, rong đuôi chó), SV tiêu thụ (cá nhỏ, tép, ốc dọn rêu) và SV phân giải (vi sinh vật lọc bám sỏi/bọt biển).',
        'Lựa chọn loài tương thích về giới hạn nhiệt độ, pH, ánh sáng và không ăn thịt lẫn nhau.'
      ]},
      sec2: { h: 'II. Quy trình 4 bước thực hành & theo dõi', bullets: [
        'Bước 1: Lập bản vẽ thiết kế, xác định quy mô bể (kín hoặc hở) và danh sách loài.',
        'Bước 2: Lắp đặt đáy sỏi, nước đã khử clo, trồng cây thuỷ sinh, thả vi sinh vật lọc rồi mới thả cá/tép sau 24–48 giờ.',
        'Bước 3: Bố trí nguồn sáng ổn định (6–8 giờ/ngày), tránh nắng gắt làm nhiệt độ tăng vọt.',
        'Bước 4: Quan sát hàng tuần độ trong của nước, sức khoẻ cá/cây, ghi nhật kí và điều chỉnh kịp thời.'
      ]},
      core: 'Bí quyết của HST nhân tạo bền vững là cân bằng tỉ lệ giữa sinh vật sản xuất (cung cấp O₂), sinh vật tiêu thụ và hệ vi sinh vật lọc chất thải.',
      table: { head: ['Thành phần bể thuỷ sinh', 'Đại diện chọn mẫu', 'Vai trò cân bằng'], rows: [
        ['Sinh vật sản xuất', 'Rong đuôi chó, bèo tấm', 'Tạo O₂, hấp thụ CO₂ & NO₃⁻ dư'],
        ['Sinh vật tiêu thụ', 'Cá bảy màu, ốc nerita, tép', 'Tạo CO₂, dọn tảo bám kính'],
        ['Sinh vật phân giải', 'Vi khuẩn hiếu khí trên sỏi', 'Chuyển NH₃ độc → NO₃⁻ ít độc']
      ]},
      formula: 'Tiêu chí thành công = Nước trong ổn định + Cây xanh quang hợp tạo bọt O₂ + Cá khoẻ, ít cần thay nước.',
      example: { q: 'Nếu bể thuỷ sinh tự thiết kế đột nhiên bị đục nước màu xanh lục và cá ngoi lên mặt nước thở, nguyên nhân thường là gì?', sol: 'Thường do thừa ánh sáng hoặc thừa thức ăn làm tảo đơn bào bùng nổ (phú dưỡng), ban đêm tảo hô hấp tiêu thụ hết O₂ trong nước khiến cá bị ngạt.' },
      life: 'Mô hình VAC (Vườn – Ao – Chuồng) truyền thống của Việt Nam và Aquaponics đô thị là những hệ sinh thái nhân tạo tuần hoàn xuất sắc, tiết kiệm nước và không xả thải.',
      didYouKnow: 'Chất thải NH₃ từ cá chỉ cần 2 nhóm vi khuẩn tự nhiên (Nitrosomonas và Nitrobacter) ở lớp sỏi đáy là biến thành phân đạm sạch nuôi xanh mướt vườn rau bên trên!',
      checks: [
        { q: 'Khi lắp đặt bể thuỷ sinh mới, vì sao nên trồng cây và chạy lọc trước 1–2 ngày rồi mới thả cá?', opts: ['Để nước bay hết clo và vi sinh vật lọc bắt đầu ổn định', 'Để cá ngủ quen', 'Để cây rụng hết lá', 'Không cần chờ'], ans: 0, exp: 'Clo trong nước máy rất độc cho mang cá và vi khuẩn có lợi.' },
        { q: 'Trong mô hình Aquaponics (nuôi cá kết hợp trồng rau thuỷ canh), rau đóng vai trò gì?', opts: ['Sinh vật phân giải', 'Sinh vật sản xuất lọc sạch chất dinh dưỡng dư (NO₃⁻) trong nước', 'Kẻ thù của cá', 'Chỉ để trang trí'], ans: 1, exp: 'Rễ rau hấp thụ nitrat giúp lọc nước sạch quay lại cho cá.' }
      ]
    }),

    b33: makeLesson({
      intro: 'Khi một khu rừng nhiệt đới hay rạn san hô bị suy thoái nặng do khai thác quá mức, con người có thể giúp tự nhiên “tự chữa lành” bằng những phương pháp nào?',
      sec1: { h: 'I. Sinh thái học phục hồi & 3 giải pháp cốt lõi', bullets: [
        'Sinh thái học phục hồi vận dụng các quy luật diễn thế và quan hệ sinh thái để khôi phục cấu trúc, chức năng của các hệ sinh thái bị suy thoái.',
        'Cải tạo môi trường vật lí (nạo vét, khử độc đất/nước) • Phục hồi sinh học (Bio-remediation: dùng thực vật/vi sinh vật hấp thụ kim loại nặng, dầu tràn) • Gia tăng sinh học (Bổ sung loài bản địa, loài chủ chốt).'
      ]},
      sec2: { h: 'II. Bảo tồn đa dạng sinh học (3 cấp độ)', bullets: [
        'Đa dạng di truyền (đa dạng nguồn gene trong loài), đa dạng loài (số lượng & độ phong phú loài) và đa dạng hệ sinh thái.',
        'Bảo tồn nguyên vị (In-situ): bảo vệ ngay trong sinh cảnh gốc (VQG Cúc Phương, Cát Tiên, Khu dự trữ sinh quyển Cần Giờ).',
        'Bảo tồn chuyển vị (Ex-situ): vườn thú, trung tâm cứu hộ, ngân hàng hạt giống, thụ tinh nhân tạo lưu giữ nguồn gene quý.'
      ]},
      sec3: { h: 'III. Các mối đe doạ chính (HIPPO)', bullets: [
        'Mất & phân mảnh sinh cảnh (nguyên nhân lớn nhất!), loài ngoại lai xâm hại, ô nhiễm môi trường, biến đổi khí hậu và khai thác quá mức.'
      ]},
      core: 'Kết hợp bảo tồn nguyên vị (giữ trọn sinh cảnh & tiến hoá) với bảo tồn chuyển vị (cứu nguy loài cực kì nguy cấp) là chìa khoá giữ gìn đa dạng sinh học.',
      svgFn: SVGS.conservation,
      table: { head: ['Biện pháp phục hồi', 'Cơ chế chính', 'Ví dụ thực tiễn'], rows: [
        ['Cải tạo vật lí', 'Khôi phục nền đất, dòng chảy', 'Đắp lại bờ sông, thông dòng triều rừng ngập mặn'],
        ['Phục hồi sinh học', 'Dùng SV lọc sạch chất độc', 'Cây lau sậy lọc nước; vi khuẩn phân huỷ dầu tràn'],
        ['Gia tăng sinh học', 'Bổ sung loài bản địa/chủ chốt', 'Trồng san hô nhân tạo; thả voọc về rừng tự nhiên']
      ]},
      formula: '3 cấp độ bảo tồn: Đa dạng di truyền ⊂ Đa dạng loài ⊂ Đa dạng hệ sinh thái.',
      example: { q: 'Vì sao việc xây dựng “hành lang sinh thái” nối liền 2 khu rừng bị chia cắt bởi đường cao tốc lại rất quan trọng?', sol: 'Hành lang sinh thái giúp các cá thể di chuyển giao phối qua lại, duy trì dòng gene giữa 2 quần thể nhỏ và tránh suy thoái do giao phối gần (giảm nguy cơ tuyệt chủng).' },
      life: 'Tại Việt Nam, chương trình phục hồi rạn san hô ở Cù Lao Chàm và tái sinh rừng ngập mặn Cần Giờ là những hình mẫu phục hồi sinh thái nổi tiếng khu vực.',
      didYouKnow: 'Việt Nam là 1 trong 16 quốc gia có mức độ đa dạng sinh học cao nhất thế giới, sở hữu nhiều loài đặc hữu quý hiếm như sao la, voọc chà vá chân nâu và cá cóc Tam Đảo!',
      checks: [
        { q: 'Việc thành lập Vườn quốc gia Cát Tiên để bảo vệ tê giác, voi và rừng tự nhiên thuộc hình thức bảo tồn nào?', opts: ['Bảo tồn nguyên vị (In-situ)', 'Bảo tồn chuyển vị (Ex-situ)', 'Nhân bản vô tính', 'Du nhập loài ngoại lai'], ans: 0, exp: 'Bảo vệ trực tiếp quần xã ngay tại sinh cảnh tự nhiên.' },
        { q: 'Nguyên nhân hàng đầu làm suy giảm đa dạng sinh học toàn cầu hiện nay là:', opts: ['Mất và phân mảnh sinh cảnh sống', 'Quá nhiều vườn quốc gia', 'Mưa theo mùa', 'Quang hợp tăng'], ans: 0, exp: 'Phá rừng, đô thị hoá và nông nghiệp mở rộng thu hẹp trực tiếp nơi ở của sinh vật.' }
      ]
    }),

    b34: makeLesson({
      intro: 'Nếu toàn nhân loại đều tiêu thụ tài nguyên và phát thải CO₂ ở mức như các nước công nghiệp hiện nay, chúng ta sẽ cần tới bao nhiêu Trái Đất để duy trì lâu dài?',
      sec1: { h: 'I. Khái niệm & 3 trụ cột phát triển bền vững', bullets: [
        'Phát triển bền vững là sự phát triển đáp ứng nhu cầu hiện tại mà KHÔNG làm tổn hại đến khả năng đáp ứng nhu cầu của các thế hệ tương lai.',
        'Hài hoà 3 trụ cột: Kinh tế (tăng trưởng xanh, kinh tế tuần hoàn) — Xã hội (công bằng, y tế, giáo dục) — Môi trường (bảo vệ khí hậu, tài nguyên, đa dạng sinh học).'
      ]},
      sec2: { h: 'II. Dấu chân sinh thái & tài nguyên tái tạo', bullets: [
        'Dấu chân sinh thái (Ecological Footprint) đo tổng diện tích đất và nước cần thiết để sản xuất tài nguyên con người tiêu thụ và hấp thụ chất thải (đặc biệt là CO₂).',
        'Khi Dấu chân sinh thái > Sức chịu tải sinh học (1,0 Trái Đất) ⇒ nhân loại đang “vượt ngưỡng” và tiêu lạm vào tài nguyên tương lai.'
      ]},
      sec3: { h: 'III. Hành động thực tiễn hướng tới Net Zero', bullets: [
        'Chuyển đổi sang năng lượng tái tạo (điện mặt trời, điện gió), thực hiện nguyên tắc 3R–5R (Tiết giảm, Tái sử dụng, Tái chế), nông nghiệp sinh thái và giao thông xanh.',
        'Kiểm soát tăng trưởng dân số hợp lí đi đôi với nâng cao giáo dục môi trường và lối sống tối giản.'
      ]},
      core: 'Phát triển bền vững đòi hỏi giữ dấu chân sinh thái không vượt quá sức chịu tải sinh học của Trái Đất bằng năng lượng sạch, kinh tế tuần hoàn và lối sống xanh.',
      svgFn: SVGS.sustainable,
      table: { head: ['Loại tài nguyên', 'Đặc điểm', 'Hướng sử dụng bền vững'], rows: [
        ['Không tái tạo', 'Than, dầu, khoáng sản (hữu hạn)', 'Tiết kiệm, tái chế, thay bằng năng lượng sạch'],
        ['Tái tạo', 'Rừng, thuỷ sản, đất, nước ngọt', 'Khai thác không vượt tốc độ tự phục hồi'],
        ['Vĩnh cửu', 'Mặt Trời, gió, thuỷ triều', 'Tăng tỉ trọng thay thế nhiên liệu hoá thạch']
      ]},
      formula: 'Bền vững sinh thái ⇔ Dấu chân sinh thái ≤ Sức chịu tải sinh học của Trái Đất (≤ 1,0 hành tinh).',
      example: { q: 'Hãy nêu 3 hành động cá nhân học sinh có thể thực hiện ngay tại trường để giảm dấu chân carbon.', sol: 'Đi xe đạp/xe buýt thay xe máy cá nhân; mang bình nước tái sử dụng & hạn chế nhựa dùng 1 lần; tắt điện – quạt khi rời lớp và phân loại rác tái chế.' },
      life: 'Tại hội nghị COP26, Việt Nam cam kết đạt mức phát thải ròng bằng “0” (Net Zero) vào năm 2050 thông qua phát triển điện gió, điện mặt trời, bảo vệ rừng và nông nghiệp xanh.',
      didYouKnow: 'Hiện nay, tổng dấu chân sinh thái của nhân loại đã vượt mức ~1,7 Trái Đất — nghĩa là chúng ta đang sử dụng tài nguyên nhanh hơn khả năng tái tạo của thiên nhiên tới 70%!',
      checks: [
        { q: 'Phát triển bền vững là sự kết hợp hài hoà giữa 3 trụ cột nào?', opts: ['Kinh tế – Xã hội – Môi trường', 'Công nghiệp – Đô thị – Khai khoáng', 'Nông nghiệp – Nhiệt điện – Nhựa', 'Quân sự – Dân số – Ô nhiễm'], ans: 0, exp: 'Ba trụ cột này gắn bó chặt chẽ, thiếu một yếu tố đều không bền vững.' },
        { q: 'Nguồn năng lượng nào sau đây là năng lượng sạch, tái tạo/vĩnh cửu?', opts: ['Than đá', 'Dầu mỏ', 'Năng lượng mặt trời và gió', 'Khí đốt thiên nhiên'], ans: 2, exp: 'Điện mặt trời và điện gió không phát thải CO₂ trong quá trình vận hành.' }
      ]
    }),

    b35: makeLesson({
      intro: 'Biến kiến thức Sinh học 12 thành hành động thực tế ngay tại địa phương: làm thế nào khảo sát, trình bày và đề xuất giải pháp bảo tồn sinh thái thuyết phục?',
      sec1: { h: 'I. Mục tiêu & chọn chủ đề dự án', bullets: [
        'Vận dụng kiến thức Sinh thái học quần thể, quần xã, hệ sinh thái và bảo tồn vào vấn đề thực tế ngay nơi em sinh sống.',
        'Gợi ý chủ đề: rác thải nhựa quanh trường/kênh rạch; suy giảm cây xanh đô thị; bảo tồn chim/cá bản địa; mô hình phân loại rác & ủ phân hữu cơ.'
      ]},
      sec2: { h: 'II. Khung triển khai dự án 4 tuần chuẩn', bullets: [
        'Tuần 1 — Lập kế hoạch: chọn địa điểm, đặt câu hỏi nghiên cứu, phân công nhóm và mẫu phiếu khảo sát/phỏng vấn.',
        'Tuần 2 — Thu thập dữ liệu: chụp ảnh hiện trạng, phỏng vấn người dân/ban quản lí, ghi nhận số liệu (loài, lượng rác, diện tích cây xanh).',
        'Tuần 3 — Phân tích & Đề xuất: chỉ ra nguyên nhân gốc rễ, đề xuất giải pháp khả thi kèm nguồn lực, mốc thời gian và người phụ trách.',
        'Tuần 4 — Báo cáo & Truyền thông: poster/infographic/video ngắn thuyết trình trước lớp hoặc gửi kiến nghị xanh cho nhà trường.'
      ]},
      core: 'Một dự án bảo tồn tốt luôn gắn liền với số liệu thực địa xác thực, phân tích đúng nguyên nhân sinh thái và đề xuất giải pháp khả thi ngay tại địa phương.',
      table: { head: ['Tiêu chí đánh giá', 'Mức đạt chuẩn', 'Tỉ trọng'], rows: [
        ['Số liệu thực địa', 'Ảnh thật, bảng số liệu rõ ràng, có nguồn', '30%'],
        ['Phân tích khoa học', 'Vận dụng đúng khái niệm Sinh thái học', '30%'],
        ['Tính khả thi giải pháp', 'Cụ thể, tiết kiệm, thực hiện được ngay', '25%'],
        ['Trình bày & lan toả', 'Poster/slide trực quan, hợp tác nhóm tốt', '15%']
      ]},
      formula: 'Cấu trúc báo cáo 5 phần: Vấn đề → Hiện trạng & số liệu → Nguyên nhân → Giải pháp → Kế hoạch hành động.',
      example: { q: 'Khi làm dự án “Giảm rác thải nhựa tại căng tin trường”, cần khảo sát 2 chỉ số thực địa nào trước khi đề xuất giải pháp?', sol: '(1) Số lượng cốc/túi nilon dùng 1 lần tiêu thụ mỗi ngày tại căng tin; (2) Tỉ lệ học sinh sẵn sàng mang bình nước cá nhân hoặc dùng hộp tái sử dụng khi có ưu đãi nhỏ.' },
      life: 'Nhiều dự án sinh thái học đường của học sinh THPT đã biến thành câu lạc bộ xanh bền vững, thu gom hàng trăm kg pin cũ, giấy vụn và trồng hàng nghìn cây xanh mỗi năm.',
      didYouKnow: 'Một chai nhựa PET có thể mất tới hơn 450 năm để phân huỷ ngoài tự nhiên — nhưng chỉ cần 10 giây bỏ đúng thùng tái chế là nó có thể được tái sinh thành sợi vải áo thể thao!',
      checks: [
        { q: 'Yếu tố nào giúp đề xuất giải pháp bảo tồn địa phương có tính thuyết phục nhất?', opts: ['Dựa trên cảm tính chung chung', 'Dựa trên số liệu khảo sát thực tế và phân tích nguyên nhân rõ ràng', 'Sao chép báo cáo nước ngoài không chỉnh sửa', 'Chỉ nêu khẩu hiệu'], ans: 1, exp: 'Số liệu thật giúp chỉ đúng vấn đề và đo được hiệu quả giải pháp.' },
        { q: 'Trong quy trình 4 bước của dự án sinh thái học đường, bước nào thường được thực hiện ngay sau khi thu thập dữ liệu?', opts: ['Lập kế hoạch ban đầu', 'Phân tích nguyên nhân và đề xuất giải pháp', 'Kết thúc dự án', 'Bỏ qua số liệu'], ans: 1, exp: 'Phải phân tích số liệu thì mới rút ra được giải pháp phù hợp.' }
      ]
    })
  };

  return { DEEP, SVGS };
})();
