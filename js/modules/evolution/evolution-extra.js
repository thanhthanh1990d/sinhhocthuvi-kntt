/**
 * Kho kiến thức trọng tâm & Ngân hàng câu hỏi mở rộng Chuyên đề 5: Tiến hóa (Sinh học 12 KNTT).
 * Bổ sung 86 câu hỏi (evo_x01 .. evo_x86) + 14 câu gốc = 100 câu hỏi hoàn chỉnh.
 */
(function () {
  const DATA = window.EVOLUTION_DATA;
  if (!DATA || !Array.isArray(DATA.QUIZZES)) return;

  DATA.KNOWLEDGE_CARDS = [
    {
      title: '1. Bằng chứng tiến hóa (Trực tiếp & Gián tiếp)',
      badge: 'Bài 14 – KNTT',
      points: [
        '<strong>Bằng chứng hóa thạch (trực tiếp):</strong> Di tích/vết tích sinh vật để lại trong lớp đất đá → xác định tuổi tương đối/tuyệt đối (đồng vị phóng xạ ¹⁴C, ⁴⁰K) và lịch sử phát triển sinh giới.',
        '<strong>Cơ quan tương đồng (tiến hóa phân li):</strong> Cùng nguồn gốc phôi sinh, cấu tạo giải phẫu giống nhau nhưng chức năng khác nhau (tay người, cánh dơi, vây cá voi; gai xương rồng và lá đậu Hà Lan).',
        '<strong>Cơ quan tương tự (tiến hóa hội tụ):</strong> Khác nguồn gốc nhưng thực hiện chức năng giống nhau do sống trong điều kiện tương tự (cánh côn trùng & cánh chim; gai hoa hồng & gai xương rồng).',
        '<strong>Cơ quan thoái hóa:</strong> Cơ quan tương đồng bị tiêu giảm, không còn hoặc rất ít chức năng ở sinh vật hiện đại (ruột thừa, xương cụt, răng khôn ở người; xương chi sau dấu vết ở cá voi).',
        '<strong>Bằng chứng tế bào học & sinh học phân tử:</strong> Mọi sinh vật đều cấu tạo từ tế bào; dùng chung mã di truyền, đều cấu tạo DNA/RNA và 20 amino acid → chứng minh nguồn gốc thống nhất của sinh giới.'
      ]
    },
    {
      title: '2. Học thuyết Darwin & Tiến hóa tổng hợp hiện đại',
      badge: 'Bài 15 – 16 KNTT',
      points: [
        '<strong>Darwin (1859):</strong> Biến dị cá thể + Đấu tranh sinh tồn → Chọn lọc tự nhiên (giữ lại cá thể có biến dị có lợi, đào thải bất lợi) → Hình thành đặc điểm thích nghi và loài mới theo phân li tính trạng.',
        '<strong>Hạn chế của Darwin:</strong> Chưa giải thích được nguyên nhân phát sinh biến dị và cơ chế di truyền biến dị do thời đó chưa có di truyền học Mendel/phân tử.',
        '<strong>Tiến hóa tổng hợp hiện đại:</strong> Chia thành <em>tiến hóa nhỏ</em> (biến đổi tần số allele và thành phần kiểu gene trong quần thể → hình thành loài mới) và <em>tiến hóa lớn</em> (hình thành các đơn vị phân loại trên loài: chi, họ, bộ, lớp, ngành).',
        '<strong>Đơn vị tiến hóa cơ bản:</strong> Là <em>quần thể</em> (không phải cá thể hay loài) vì quần thể có vốn gene đặc trưng, giao phối tự do và tồn tại liên tục qua các thế hệ.'
      ]
    },
    {
      title: '3. Năm nhân tố tiến hóa cốt lõi',
      badge: 'Trọng tâm thi TN',
      points: [
        '<strong>Đột biến:</strong> Tạo allele mới (nguyên liệu sơ cấp), tần số chậm (10⁻⁶–10⁻⁴/gene/thế hệ) nhưng rất phổ biến nhờ số lượng cá thể lớn và nhiều gene; vô hướng.',
        '<strong>Di – nhập gene (Dòng gene):</strong> Trao đổi allele giữa các quần thể làm thay đổi tần số allele rất nhanh, có thể làm giàu hoặc nghèo vốn gene tùy quần thể cho/nhận.',
        '<strong>Chọn lọc tự nhiên (CLTN):</strong> Nhân tố DUY NHẤT quy định chiều hướng tiến hóa; tác động trực tiếp lên kiểu hình, gián tiếp biến đổi tần số allele; CLTN chống allele trội làm biến mất nhanh hơn chống allele lặn.',
        '<strong>Phiêu bạt di truyền (Yếu tố ngẫu nhiên):</strong> Làm thay đổi tần số allele đột ngột, vô hướng, có thể loại bỏ hoàn toàn cả allele có lợi (rõ nhất ở QT nhỏ, hiệu ứng cổ chai, hiệu ứng kẻ sáng lập).',
        '<strong>Giao phối không ngẫu nhiên:</strong> Tự thụ phấn, giao phối gần, giao phối có chọn lọc KHÔNG làm thay đổi tần số allele nhưng làm giảm dị hợp (2pq giảm) và tăng đồng hợp → làm nghèo đa dạng kiểu gene.'
      ]
    },
    {
      title: '4. Cơ chế cách li & Hình thành loài mới',
      badge: 'Bài 17 – 18 KNTT',
      points: [
        '<strong>Cách li trước hợp tử:</strong> Ngăn cản thụ tinh (cách li nơi ở, tập tính, thời gian/mùa vụ, cơ học cấu tạo cơ quan sinh sản).',
        '<strong>Cách li sau hợp tử:</strong> Hợp tử đã hình thành nhưng chết yểu, con lai yếu hoặc con lai trưởng thành bất thụ (VD: con la = ngựa cái × lừa đực).',
        '<strong>Hình thành loài khác khu vực địa lí:</strong> Phổ biến ở động vật & thực vật; chậm chạp qua nhiều giai đoạn trung gian; cách li địa lí không trực tiếp tạo biến dị mà chỉ ngăn cản dòng gene.',
        '<strong>Hình thành loài cùng khu vực:</strong> Cách li sinh thái, cách li tập tính hoặc <em>lai xa kết hợp đa bội hóa</em> (tạo thể song nhị bội 2n_A + 2n_B, nhanh qua 1–2 thế hệ ở thực vật).'
      ]
    }
  ];

  const EXTRA = [
    // === BẰNG CHỨNG TIẾN HÓA (scope: 'evidence') ===
    {
      id: 'evo_x01', type: 'mcq', scope: 'evidence',
      question: 'Bằng chứng tiến hóa trực tiếp cho phép chúng ta xác định được tuổi tương đối, tuổi tuyệt đối và hình thái các loài đã từng tồn tại trong lịch sử Trái Đất là:',
      options: ['Bằng chứng giải phẫu so sánh', 'Hóa thạch', 'Bằng chứng tế bào học', 'Bằng chứng sinh học phân tử'],
      answer: 1,
      explain: 'Hóa thạch là bằng chứng tiến hóa trực tiếp duy nhất lưu giữ di tích sinh vật cổ trong các tầng đất đá.'
    },
    {
      id: 'evo_x02', type: 'mcq', scope: 'evidence',
      question: 'Cặp cơ quan nào sau đây là cơ quan tương đồng, phản ánh xu hướng tiến hóa phân li?',
      options: ['Cánh chim và cánh bướm', 'Tay người và vây ngực cá voi', 'Gai hoa hồng và gai xương rồng', 'Mang cá và mang tôm'],
      answer: 1,
      explain: 'Tay người và vây ngực cá voi đều bắt nguồn từ chi trước của tổ tiên động vật có xương sống năm ngón nên có cấu tạo xương tương ứng.'
    },
    {
      id: 'evo_x03', type: 'mcq', scope: 'evidence',
      question: 'Cặp cơ quan nào sau đây là cơ quan tương tự (tiến hóa hội tụ)?',
      options: ['Tua cuốn cây đậu Hà Lan và gai xương rồng', 'Cánh dơi và chân trước chuột chũi', 'Cánh bướm và cánh dơi', 'Ruột thừa ở người và manh tràng thỏ'],
      answer: 2,
      explain: 'Cánh bướm (từ biểu bì kitin của chân khớp) và cánh dơi (biến đổi chi trước của thú) khác nguồn gốc nhưng đều dùng để bay → cơ quan tương tự.'
    },
    {
      id: 'evo_x04', type: 'mcq', scope: 'evidence',
      question: 'Ở thực vật, gai cây xương rồng và tua cuốn cây đậu Hà Lan đều là biến dạng của lá. Hiện tượng này chứng minh:',
      options: [
        'Chúng là các cơ quan tương đồng cùng nguồn gốc',
        'Chúng là các cơ quan tương tự do tiến hóa hội tụ',
        'Cây xương rồng tiến hóa từ cây đậu Hà Lan',
        'Lá cây luôn biến đổi thành gai ở mọi môi trường'
      ],
      answer: 0,
      explain: 'Gai xương rồng (giảm thoát nước) và tua cuốn đậu Hà Lan (bám leo) đều có chung nguồn gốc phôi sinh từ lá → cơ quan tương đồng.'
    },
    {
      id: 'evo_x05', type: 'mcq', scope: 'evidence',
      question: 'Cơ quan nào ở người sau đây được xếp vào nhóm cơ quan thoái hóa?',
      options: ['Dạ dày', 'Xương cụt và ruột thừa', 'Tim 4 ngăn', 'Tuyến tụy'],
      answer: 1,
      explain: 'Xương cụt (dấu tích đuôi), ruột thừa (manh tràng thu nhỏ), răng khôn, nếp bán nguyệt ở mắt là những cơ quan thoái hóa ở người.'
    },
    {
      id: 'evo_x06', type: 'mcq', scope: 'evidence',
      question: 'Trong các phân tích sinh học phân tử sau đây, dữ liệu nào cho thấy hai loài sinh vật có quan hệ họ hàng gần gũi nhất?',
      options: [
        'Hai loài có môi trường sống hoàn toàn giống nhau',
        'Trình tự amino acid của phân tử hemoglobin hoặc cytochrome c giống nhau nhiều nhất',
        'Hai loài đều có tập tính di cư theo mùa',
        'Hai loài đều có kích thước cơ thể xấp xỉ bằng nhau'
      ],
      answer: 1,
      explain: 'Mức độ tương đồng về trình tự nucleotide DNA/mRNA và trình tự amino acid protein tỉ lệ thuận với mức độ quan hệ họ hàng.'
    },
    {
      id: 'evo_x07', type: 'mcq', scope: 'evidence',
      question: 'Việc hầu hết mọi loài sinh vật từ vi khuẩn đến người đều sử dụng chung một bảng mã di truyền và cùng 20 loại amino acid phổ biến là bằng chứng chứng minh:',
      options: [
        'Các loài xuất hiện ngẫu nhiên độc lập ở nhiều thời điểm',
        'Sinh giới ngày nay có chung một nguồn gốc thống nhất',
        'Mọi loài sinh vật đều có tốc độ đột biến như nhau',
        'Vi khuẩn có cấu tạo phức tạp ngang với động vật có vú'
      ],
      answer: 1,
      explain: 'Mã di truyền mang tính phổ biến toàn sinh giới → bằng chứng sinh học phân tử thuyết phục về nguồn gốc chung.'
    },
    {
      id: 'evo_x08', type: 'mcq', scope: 'evidence',
      question: 'Để xác định tuổi tuyệt đối của hóa thạch thực vật hoặc xương người cổ có niên đại vài nghìn đến khoảng 50.000 năm, người ta thường sử dụng phương pháp đo đồng vị phóng xạ nào?',
      options: ['Carbon-14 (¹⁴C)', 'Uranium-238 (²³⁸U)', 'Potassium-40 (⁴⁰K)', 'Phosphorus-32 (³²P)'],
      answer: 0,
      explain: '¹⁴C có chu kì bán rã 5.730 năm, rất phù hợp để định tuổi hóa thạch trẻ (< 50.000 năm).'
    },
    {
      id: 'evo_x09', type: 'mcq', scope: 'evidence',
      question: 'Sự tồn tại của các xương chi sau nhỏ xíu nằm vùi trong lớp cơ ở phần sau cơ thể cá voi hiện đại chứng tỏ điều gì?',
      options: [
        'Cá voi hiện đại có thể bò lên cạn vào ban đêm',
        'Tổ tiên của cá voi từng là động vật có bốn chân sống trên cạn',
        'Cá voi đang phát triển thêm chân sau để tiến hóa thành lưỡng cư',
        'Cá voi có quan hệ gần với cá mập hơn với loài thú'
      ],
      answer: 1,
      explain: 'Xương chi sau thoái hóa là di tích cho thấy cá voi tiến hóa từ tổ tiên thú bốn chân sống trên cạn.'
    },
    {
      id: 'evo_x10', type: 'mcq', scope: 'evidence',
      question: 'Gai của cây hoa hồng (biến dạng biểu bì thân) và gai của cây hoàng liên (biến dạng của lá) có cùng chức năng bảo vệ nhưng khác nguồn gốc. Đây là ví dụ về:',
      options: ['Cơ quan tương đồng', 'Cơ quan thoái hóa', 'Cơ quan tương tự', 'Đột biến đa bội'],
      answer: 2,
      explain: 'Khác nguồn gốc phôi sinh (biểu bì vs lá) nhưng cùng chức năng bảo vệ → cơ quan tương tự.'
    },
    {
      id: 'evo_x11', type: 'mcq', scope: 'evidence',
      question: 'Khi xếp các lớp đá trầm tích bình thường chưa bị xáo trộn kiến tạo, hóa thạch nào sau đây thường nằm ở lớp đá cổ hơn (sâu hơn)?',
      options: [
        'Hóa thạch động vật có vú và thực vật có hoa',
        'Hóa thạch sinh vật nhân sơ và động vật không xương sống biển nguyên thủy',
        'Hóa thạch chim cổ và thú có túi',
        'Hóa thạch linh trưởng xuất hiện muộn'
      ],
      answer: 1,
      explain: 'Lớp địa chất sâu hơn tương ứng với thời kì cổ đại hơn, chứa sinh vật cấu tạo đơn giản hơn.'
    },
    {
      id: 'evo_x12', type: 'mcq', scope: 'evidence',
      question: 'Nghiên cứu trình tự DNA của gene mã hóa rRNA 16S/18S giúp các nhà tiến hóa xây dựng chính xác nhất:',
      options: [
        'Tuổi thọ trung bình của một cá thể',
        'Cây phát sinh chủng loại (phylogenetic tree) thể hiện quan hệ họ hàng giữa các loài',
        'Số lượng biến dị thường biến của quần thể',
        'Tốc độ quang hợp của thực vật hạt kín'
      ],
      answer: 1,
      explain: 'Trình tự DNA/RNA bảo thủ như rRNA giúp xây dựng cây phát sinh chủng loại giữa cả các loài rất xa nhau.'
    },
    {
      id: 'evo_x13', type: 'mcq', scope: 'evidence',
      question: 'Ở phôi của các loài động vật có xương sống (cá, kì giông, rùa, gà, thỏ, người) ở giai đoạn sớm đều có khe mang và đuôi dài. Điều này là bằng chứng về:',
      options: [
        'Mọi loài động vật có xương sống đều trưởng thành dưới nước',
        'Sự tương đồng về giải phẫu so sánh và nguồn gốc chung từ tổ tiên ở nước',
        'Đột biến lặp đoạn đồng loạt ở mọi loài',
        'Không có mối liên hệ tiến hóa nào giữa cá và thú'
      ],
      answer: 1,
      explain: 'Các đặc điểm phôi sinh giống nhau phản ánh các chương trình phát triển phôi kế thừa từ tổ tiên chung.'
    },
    {
      id: 'evo_x14', type: 'mcq', scope: 'evidence',
      question: 'Ví dụ nào sau đây KHÔNG phải là bằng chứng sinh học phân tử?',
      options: [
        'Mức độ sai khác chuỗi polypeptide cytochrome c giữa người và tinh tinh là 0 amino acid',
        'DNA của mọi sinh vật đều cấu tạo từ 4 loại nucleotide A, T, G, C',
        'Cấu tạo 5 xương ngón chi trước giống nhau ở người, mèo và dơi',
        'Phân tử ATP dùng làm đồng tiền năng lượng phổ biến trong mọi tế bào'
      ],
      answer: 2,
      explain: 'Cấu tạo xương chi trước 5 ngón là bằng chứng giải phẫu so sánh, không phải sinh học phân tử.'
    },
    {
      id: 'evo_x15', type: 'mcq', scope: 'evidence',
      question: 'Hóa thạch chuyển tiếp nổi tiếng Archaeopteryx (có răng, đuôi xương dài như bò sát nhưng có lông vũ và cánh như chim) là bằng chứng cho thấy:',
      options: [
        'Chim có nguồn gốc tiến hóa từ một nhánh bò sát cổ',
        'Bò sát tiến hóa trực tiếp từ chim hiện đại',
        'Chim không có họ hàng với bất kì lớp động vật có xương sống nào',
        'Khủng long chưa từng có lông vũ'
      ],
      answer: 0,
      explain: 'Hóa thạch trung gian (chuyển tiếp) thể hiện các đặc điểm pha trộn giữa nhóm tổ tiên (bò sát) và nhóm hậu duệ (chim).'
    },
    {
      id: 'evo_x16', type: 'mcq', scope: 'evidence',
      question: 'Vì sao cơ quan thoái hóa ở một loài vẫn tiếp tục di truyền qua nhiều thế hệ mà chưa biến mất ngay lập tức?',
      options: [
        'Vì các gene quy định chúng mới phát sinh và rất có lợi',
        'Vì những gene quy định cơ quan đó không còn chịu áp lực đào thải mạnh của chọn lọc tự nhiên',
        'Vì chúng giúp sinh vật sinh sản vô tính nhanh hơn',
        'Vì chúng liên kết hoàn toàn với gene quy định hô hấp'
      ],
      answer: 1,
      explain: 'Khi cơ quan tiêu giảm không còn gây hại đáng kể cho sự sống sót và sinh sản, CLTN không đào thải triệt để các allele quy định nó.'
    },
    {
      id: 'evo_x17', type: 'mcq', scope: 'evidence',
      question: 'Điểm chung về mặt tế bào học chứng minh sinh vật nhân sơ và sinh vật nhân thực đều tiến hóa từ tổ tiên chung cổ đại (LUCA) là:',
      options: [
        'Đều có nhân hoàn chỉnh có màng nhân bao bọc',
        'Đều được cấu tạo từ tế bào với màng sinh chất phospholipid kép, tế bào chất, DNA và ribosome',
        'Đều có lục lạp thực hiện quang hợp',
        'Đều phân bào bằng thoi phân bào có trung thể'
      ],
      answer: 1,
      explain: 'Mọi tế bào sống đều chia sẻ cấu trúc màng sinh chất, DNA, RNA và bộ máy dịch mã ribosome.'
    },
    {
      id: 'evo_x18', type: 'mcq', scope: 'evidence',
      question: 'Số lượng sai khác amino acid trong chuỗi beta-hemoglobin so với Người ở một số loài như sau: Khỉ Gôrila (1), Vượn (3), Khỉ sóc (9), Chuột (32), Cá chép (68). Theo số liệu này, loài nào có quan hệ họ hàng gần Người nhất?',
      options: ['Vượn', 'Khỉ Gôrila', 'Chuột', 'Khỉ sóc'],
      answer: 1,
      explain: 'Khỉ Gôrila chỉ khác Người 1 amino acid (ít nhất trong nhóm được khảo sát) nên gần gũi về mặt phát sinh chủng loại nhất.'
    },

    // === HỌC THUYẾT DARWIN & 5 NHÂN TỐ TIẾN HÓA (scope: 'factors') ===
    {
      id: 'evo_x19', type: 'mcq', scope: 'factors',
      question: 'Theo Charles Darwin, nguyên nhân chính hình thành nên các đặc điểm thích nghi trên cơ thể sinh vật là:',
      options: [
        'Sự di truyền các tính trạng tập nhiễm do tập luyện suốt đời',
        'Quá trình chọn lọc tự nhiên tác động thông qua sự sống sót và sinh sản ưu thế của những cá thể mang biến dị có lợi',
        'Sự thay đổi đồng loạt trực tiếp của ngoại cảnh lên toàn bộ quần thể',
        'Sự lai xa và đa bội hóa nhân tạo'
      ],
      answer: 1,
      explain: 'Darwin coi chọn lọc tự nhiên là cơ chế chính giữ lại cá thể mang biến dị có lợi (tăng khả năng sống sót và sinh sản).'
    },
    {
      id: 'evo_x20', type: 'mcq', scope: 'factors',
      question: 'Theo thuyết tiến hóa tổng hợp hiện đại, đơn vị tiến hóa cơ bản là:',
      options: ['Cá thể sinh vật', 'Quần thể sinh vật', 'Chi sinh vật', 'Hệ sinh thái'],
      answer: 1,
      explain: 'Quần thể có cấu trúc di truyền (tần số allele, thành phần KG) biến đổi qua các thế hệ nên là đơn vị tiến hóa cơ sở.'
    },
    {
      id: 'evo_x21', type: 'mcq', scope: 'factors',
      question: 'Nhân tố tiến hóa nào dưới đây vừa làm thay đổi tần số allele, vừa có khả năng tạo ra các allele hoàn toàn mới cho vốn gene quần thể?',
      options: ['Giao phối không ngẫu nhiên', 'Đột biến', 'Phiêu bạt di truyền', 'Chọn lọc tự nhiên'],
      answer: 1,
      explain: 'Chỉ có Đột biến mới phát sinh ra allele mới (nguồn nguyên liệu sơ cấp). Di-nhập gene chỉ đưa thêm allele đã có từ quần thể khác.'
    },
    {
      id: 'evo_x22', type: 'mcq', scope: 'factors',
      question: 'Mặc dù tần số đột biến đối với mỗi gene riêng lẻ rất thấp (khoảng 10⁻⁶ đến 10⁻⁴), nhưng đột biến vẫn là nguồn nguyên liệu chủ yếu của tiến hóa vì:',
      options: [
        'Mọi đột biến phát sinh đều có lợi ngay lập tức',
        'Số lượng gene trong mỗi cá thể rất lớn và số lượng cá thể trong quần thể đông, hơn nữa đột biến thường ở trạng thái lặn không bị CLTN đào thải hết ngay',
        'Đột biến làm thay đổi đồng loạt 100% cá thể cùng lúc',
        'Đột biến không chịu ảnh hưởng của quá trình giao phối'
      ],
      answer: 1,
      explain: 'Cơ thể mang hàng vạn gene × hàng triệu cá thể giúp số lượng đột biến tích lũy trong quần thể mỗi thế hệ là rất đáng kể.'
    },
    {
      id: 'evo_x23', type: 'mcq', scope: 'factors',
      question: 'Giá trị thích nghi của một đột biến phụ thuộc vào yếu tố nào sau đây?',
      options: [
        'Chỉ phụ thuộc vào kích thước cơ thể sinh vật',
        'Phụ thuộc vào tổ hợp gene chứa đột biến và điều kiện môi trường cụ thể',
        'Hoàn toàn cố định, không đổi dù môi trường biến đổi',
        'Chỉ phụ thuộc vào tuổi của cá thể mang đột biến'
      ],
      answer: 1,
      explain: 'Một đột biến có thể có hại trong môi trường này nhưng trở nên có lợi khi môi trường thay đổi hoặc nằm trong tổ hợp gene khác.'
    },
    {
      id: 'evo_x24', type: 'mcq', scope: 'factors',
      question: 'Nhân tố tiến hóa nào sau đây KHÔNG làm thay đổi tần số allele của quần thể qua các thế hệ?',
      options: ['Đột biến', 'Di – nhập gene', 'Giao phối không ngẫu nhiên', 'Phiêu bạt di truyền'],
      answer: 2,
      explain: 'Giao phối không ngẫu nhiên (tự thụ phấn, giao phối gần) chỉ phân bố lại thành phần kiểu gene (giảm dị hợp, tăng đồng hợp) mà giữ nguyên tần số allele.'
    },
    {
      id: 'evo_x25', type: 'mcq', scope: 'factors',
      question: 'Khi một nhóm nhỏ chỉ gồm vài cá thể chim sẻ từ đất liền bị bão thổi dạt ra một hòn đảo hoang ngoài đại dương và lập nên quần thể mới, tần số allele trên đảo khác biệt rõ rệt so với quần thể gốc. Đây là ví dụ về:',
      options: ['Chọn lọc ổn định', 'Hiệu ứng kẻ sáng lập (một dạng phiêu bạt di truyền)', 'Đột biến nhiễm sắc thể đồng loạt', 'Giao phối có chọn lọc'],
      answer: 1,
      explain: 'Hiệu ứng kẻ sáng lập (founder effect) xảy ra khi một nhóm nhỏ tách ra lập quần thể mới với vốn gene lệch ngẫu nhiên so với quần thể gốc.'
    },
    {
      id: 'evo_x26', type: 'mcq', scope: 'factors',
      question: 'Hiện tượng săn bắt quá mức làm quần thể báo săn chỉ còn lại vài chục cá thể sống sót qua một thời kì (hiệu ứng cổ chai quần thể) gây hậu quả gì cho vốn gene?',
      options: [
        'Tăng vượt bậc tính đa dạng di truyền của quần thể',
        'Làm giảm mạnh độ đa dạng di truyền, nhiều allele biến mất ngẫu nhiên dù có lợi',
        'Làm tăng tốc độ đột biến có lợi lên gấp 1000 lần',
        'Chuyển toàn bộ cá thể từ lưỡng bội thành tứ bội'
      ],
      answer: 1,
      explain: 'Hiệu ứng thắt cổ chai (bottleneck effect) là tác động của phiêu bạt di truyền, làm nghèo nàn nghiêm trọng vốn gene quần thể.'
    },
    {
      id: 'evo_x27', type: 'mcq', scope: 'factors',
      question: 'Tại sao sự phát tán hạt phấn nhờ gió từ quần thể cây ở thung lũng này sang quần thể cây cùng loài ở thung lũng bên cạnh lại làm thay đổi tần số allele của quần thể nhận?',
      options: [
        'Do tác động của phiêu bạt di truyền',
        'Do di – nhập gene (dòng gene) đưa thêm các allele với tỉ lệ khác vào quần thể nhận',
        'Do giao phối gần giữa các cây cùng thung lũng',
        'Do tia cực tím gây đột biến đồng loạt'
      ],
      answer: 1,
      explain: 'Hạt phấn mang giao tử đực từ quần thể khác đến thụ phấn chính là cơ chế dòng gene (di – nhập gene) ở thực vật.'
    },
    {
      id: 'evo_x28', type: 'mcq', scope: 'factors',
      question: 'Nếu một quần thể thực vật ban đầu có cấu trúc 100% Aa tự thụ phấn bắt buộc qua nhiều thế hệ, tác động chính của kiểu giao phối này là:',
      options: [
        'Làm giảm tần số allele a xuống 0',
        'Làm tăng dần tỉ lệ kiểu gene đồng hợp (AA, aa) và giảm dần tỉ lệ dị hợp (Aa), làm nghèo đa dạng kiểu gene',
        'Giữ nguyên 100% dị hợp Aa mãi mãi',
        'Tạo ra các allele mới C và D'
      ],
      answer: 1,
      explain: 'Tự thụ phấn (giao phối không ngẫu nhiên) làm giảm tỉ lệ dị hợp đi một nửa qua mỗi thế hệ, tăng đồng hợp trội và lặn.'
    },
    {
      id: 'evo_x29', type: 'mcq', scope: 'factors',
      question: 'Loại chọn lọc nào thường làm cho tần số allele gây hại ở trạng thái trội bị loại bỏ nhanh chóng hơn nhiều so với allele gây hại ở trạng thái lặn?',
      options: ['Phiêu bạt di truyền', 'Chọn lọc tự nhiên', 'Giao phối ngẫu nhiên', 'Di cư'],
      answer: 1,
      explain: 'Allele trội biểu hiện ngay cả ở thể dị hợp Aa nên chịu sự tác động trực tiếp của CLTN; allele lặn ẩn trong Aa.'
    },
    {
      id: 'evo_x30', type: 'mcq', scope: 'factors',
      question: 'Trong mô hình 5 nhân tố tiến hóa trên phần mềm, khi bật Phiêu bạt di truyền với kích thước quần thể càng nhỏ (N = 20 so với N = 5000), đường biểu diễn tần số allele p(A) theo thế hệ sẽ:',
      options: [
        'Nằm ngang hoàn toàn phẳng lì',
        'Biến động ngẫu nhiên rất mạnh, nhanh chóng tiến tới cố định p = 1 hoặc mất hẳn p = 0',
        'Luôn tăng đều lên đúng 0,8 ở mọi lần thử',
        'Không thay đổi gì so với quần thể lớn'
      ],
      answer: 1,
      explain: 'Quần thể kích thước càng nhỏ thì sai số lấy mẫu ngẫu nhiên giữa các thế hệ càng lớn → phiêu bạt di truyền càng mạnh.'
    },
    {
      id: 'evo_x31', type: 'mcq', scope: 'factors',
      question: 'Ở người tại các vùng có bệnh sốt rét lưu hành nặng, người mang kiểu gene dị hợp HbA/HbS (hồng cầu hình liềm nhẹ) có sức sống và khả năng sinh sản cao hơn cả người đồng hợp HbA/HbA (dễ chết vì sốt rét) và HbS/HbS (thiếu máu nặng). Đây là dạng chọn lọc nào?',
      options: ['Chọn lọc ổn định / duy trì ưu thế dị hợp tử', 'Chọn lọc phân hóa', 'Phiêu bạt di truyền', 'Giao phối gần'],
      answer: 0,
      explain: 'Khi thể dị hợp Aa có giá trị thích nghi cao hơn hai thể đồng hợp (chọn lọc cân bằng / ưu thế dị hợp tử), cả hai allele A và a đều được duy trì trong quần thể.'
    },
    {
      id: 'evo_x32', type: 'mcq', scope: 'factors',
      question: 'Trước thế kỉ 19 ở vùng công nghiệp nước Anh, dạng bướm sâu đo bạch dương cánh trắng chiếm đa số; khi khói than làm thân cây hóa đen, dạng cánh đen tăng nhanh lên trên 90%. Quá trình này chứng tỏ:',
      options: [
        'Khói than làm biến đổi trực tiếp màu cánh bướm sang màu đen để tự vệ',
        'Màu cánh đen đã có sẵn do đột biến từ trước và trở nên thích nghi hơn khi môi trường đổi màu nên được CLTN giữ lại',
        'Bướm cánh trắng tự biến đổi kiểu gene thành cánh đen trong một đời cá thể',
        'Chim ăn sâu chỉ ăn bướm cánh đen'
      ],
      answer: 1,
      explain: 'Đột biến cánh đen xuất hiện ngẫu nhiên từ trước; khi môi trường chuyển tối, CLTN ưu tiên bướm đen (khó bị chim phát hiện).'
    },
    {
      id: 'evo_x33', type: 'mcq', scope: 'factors',
      question: 'Nhân tố tiến hóa nào vừa có thể làm thay đổi tần số allele theo một hướng xác định (có hướng), vừa quy định chiều hướng thích nghi của sinh vật?',
      options: ['Đột biến', 'Phiêu bạt di truyền', 'Chọn lọc tự nhiên', 'Di – nhập gene'],
      answer: 2,
      explain: 'Chỉ chọn lọc tự nhiên là nhân tố tiến hóa có hướng.'
    },
    {
      id: 'evo_x34', type: 'mcq', scope: 'factors',
      question: 'Hiện tượng vi khuẩn kháng thuốc kháng sinh xuất hiện nhanh trong bệnh viện khi lạm dụng kháng sinh chủ yếu do:',
      options: [
        'Thuốc kháng sinh kích thích mọi vi khuẩn tự tạo ra gene kháng thuốc theo nhu cầu',
        'Trong quần thể vi khuẩn vốn đã có sẵn một số ít tế bào mang đột biến/plasmid kháng thuốc; kháng sinh đóng vai trò tác nhân chọn lọc giữ lại chúng nhân lên nhanh',
        'Vi khuẩn tiến hóa nhờ giao phối hữu tính phức tạp',
        'Thuốc kháng sinh trực tiếp sửa sai DNA cho vi khuẩn'
      ],
      answer: 1,
      explain: 'Kháng sinh chọn lọc và giữ lại các chủng vi khuẩn mang allele kháng thuốc đã xuất hiện trước đó qua đột biến hoặc tiếp hợp.'
    },
    {
      id: 'evo_x35', type: 'mcq', scope: 'factors',
      question: 'Vì sao đột biến gene thường tồn tại phổ biến trong quần thể ở trạng thái lặn dù có thể gây hại khi ở trạng thái đồng hợp?',
      options: [
        'Vì allele lặn chỉ biểu hiện kiểu hình ở thể dị hợp',
        'Vì trong thể dị hợp Aa, allele lặn không biểu hiện ra kiểu hình nên tránh được sự đào thải trực tiếp của CLTN',
        'Vì tốc độ đột biến nghịch gấp 1000 lần đột biến thuận',
        'Vì tế bào lưỡng bội luôn loại bỏ allele trội'
      ],
      answer: 1,
      explain: 'Thể dị hợp đóng vai trò "kho dự trữ" biến dị lặn trong vốn gene quần thể.'
    },
    {
      id: 'evo_x36', type: 'mcq', scope: 'factors',
      question: 'Điểm giống nhau giữa Đột biến và Di – nhập gene là cả hai đều:',
      options: [
        'Không làm thay đổi tần số allele của quần thể',
        'Có thể làm xuất hiện thêm allele mới vào vốn gene của quần thể (tăng tính đa dạng di truyền)',
        'Luôn quy định chiều hướng tiến hóa của sinh giới',
        'Luôn làm giảm tỉ lệ kiểu gene dị hợp tử'
      ],
      answer: 1,
      explain: 'Đột biến tạo allele hoàn toàn mới; nhập cư mang allele vốn chưa có ở quần thể nhận nhập vào.'
    },
    {
      id: 'evo_x37', type: 'mcq', scope: 'factors',
      question: 'Trong chọn lọc định hướng (chọn lọc vận động), điều kiện nào thường dẫn đến quá trình này?',
      options: [
        'Điều kiện môi trường hoàn toàn ổn định suốt hàng triệu năm',
        'Điều kiện môi trường thay đổi theo một hướng kéo dài làm giá trị thích nghi nghiêng về một cực kiểu hình',
        'Không có bất kì biến dị nào trong quần thể',
        'Các cá thể hoàn toàn cách li với môi trường'
      ],
      answer: 1,
      explain: 'Khi môi trường biến đổi theo một hướng, giá trị trung bình của tính trạng dịch chuyển về phía kiểu hình thích nghi mới.'
    },
    {
      id: 'evo_x38', type: 'mcq', scope: 'factors',
      question: 'Sự khác biệt cơ bản giữa tiến hóa nhỏ và tiến hóa lớn là:',
      options: [
        'Tiến hóa nhỏ diễn ra ở phạm vi quần thể trên quy mô thời gian tương đối ngắn và kết thúc khi hình thành loài mới; tiến hóa lớn diễn ra trên quy mô địa chất hình thành các nhóm phân loại trên loài',
        'Tiến hóa nhỏ chỉ xảy ra ở vi khuẩn, tiến hóa lớn chỉ xảy ra ở thú',
        'Tiến hóa lớn không dựa trên các nhân tố của tiến hóa nhỏ',
        'Tiến hóa nhỏ không làm thay đổi tần số allele'
      ],
      answer: 0,
      explain: 'Tiến hóa nhỏ nghiên cứu biến đổi vốn gene quần thể → loài mới; tiến hóa lớn nghiên cứu lịch sử phát sinh các đơn vị phân loại trên loài.'
    },
    {
      id: 'evo_x39', type: 'mcq', scope: 'factors',
      question: 'Một quần thể ban đầu đạt cân bằng di truyền với p(A) = 0,6 và q(a) = 0,4. Nếu quần thể chịu tác động thuần túy của giao phối không ngẫu nhiên (tự thụ phấn) trong 10 thế hệ mà không có đột biến, di – nhập gene hay CLTN thì tần số allele A sau 10 thế hệ sẽ là:',
      options: ['0,0', '0,5', '0,6', '1,0'],
      answer: 2,
      explain: 'Giao phối không ngẫu nhiên không làm thay đổi tần số allele nên p(A) vẫn giữ nguyên 0,6.'
    },
    {
      id: 'evo_x40', type: 'mcq', scope: 'factors',
      question: 'Hạn chế lớn nhất của học thuyết Darwin khi mới ra đời là gì?',
      options: [
        'Không nhận ra được vai trò của chọn lọc tự nhiên',
        'Chưa giải thích được nguyên nhân phát sinh và cơ chế di truyền các biến dị',
        'Cho rằng mọi loài đều do thần linh tạo ra và không biến đổi',
        'Phủ nhận nguồn gốc chung của các loài'
      ],
      answer: 1,
      explain: 'Ở giữa thế kỉ XIX chưa có di truyền học Mendel và sinh học phân tử nên Darwin chưa rõ cơ chế phát sinh và di truyền biến dị.'
    },
    {
      id: 'evo_x41', type: 'mcq', scope: 'factors',
      question: 'Nhận định nào đúng về vai trò của biến dị tổ hợp trong tiến hóa?',
      options: [
        'Biến dị tổ hợp là nguyên liệu sơ cấp duy nhất tạo ra allele mới',
        'Biến dị tổ hợp tạo ra vô số biến dị kiểu gene và kiểu hình mới qua giao phối (nguyên liệu thứ cấp cho chọn lọc tự nhiên)',
        'Biến dị tổ hợp chỉ xuất hiện ở vi khuẩn sinh sản vô tính',
        'Biến dị tổ hợp làm đồng nhất hóa toàn bộ cá thể trong quần thể'
      ],
      answer: 1,
      explain: 'Sinh sản hữu tính thông qua giảm phân và thụ tinh tổ hợp lại các allele vốn có tạo ra lượng biến dị phong phú (nguyên liệu thứ cấp).'
    },
    {
      id: 'evo_x42', type: 'mcq', scope: 'factors',
      question: 'Nhân tố nào có thể làm tần số một allele có lợi giảm đột ngột về 0 chỉ sau một thế hệ ở quần thể kích thước rất nhỏ?',
      options: ['Giao phối ngẫu nhiên', 'Phiêu bạt di truyền (yếu tố ngẫu nhiên)', 'Chọn lọc ổn định', 'Đột biến thuận yếu'],
      answer: 1,
      explain: 'Phiêu bạt di truyền mang tính ngẫu nhiên không phụ thuộc giá trị thích nghi của allele nên có thể quét sạch cả allele có lợi.'
    },

    // === CÁCH LI & HÌNH THÀNH LOÀI MỚI (scope: 'speciation') ===
    {
      id: 'evo_x43', type: 'mcq', scope: 'speciation',
      question: 'Theo khái niệm loài sinh học (Ernst Mayr), dấu hiệu quan trọng nhất để phân biệt hai loài giao phối gần gũi là:',
      options: [
        'Hình thái bề ngoài khác nhau rõ rệt',
        'Sống ở hai châu lục khác nhau',
        'Sự cách li sinh sản (không giao phối với nhau trong tự nhiên hoặc có giao phối nhưng không sinh con lai hữu thụ)',
        'Có kích thước bộ nhiễm sắc thể khác nhau 1 cặp'
      ],
      answer: 2,
      explain: 'Cách li sinh sản là tiêu chuẩn cốt lõi xác định ranh giới loài giao phối.'
    },
    {
      id: 'evo_x44', type: 'mcq', scope: 'speciation',
      question: 'Hai loài ếch họ hàng sống cùng một khu rừng nhưng loài A sinh sản vào tháng 4 còn loài B sinh sản vào tháng 7 nên không thể giao phối với nhau. Đây là dạng:',
      options: ['Cách li sau hợp tử', 'Cách li thời gian (mùa vụ) — thuộc cách li trước hợp tử', 'Cách li cơ học', 'Cách li địa lí'],
      answer: 1,
      explain: 'Lệch mùa sinh sản ngăn cản sự thụ tinh → cách li trước hợp tử dạng cách li thời gian.'
    },
    {
      id: 'evo_x45', type: 'mcq', scope: 'speciation',
      question: 'Con đực của loài chim sẻ A có tiếng hót ve vãn và điệu nhảy tán tỉnh không thu hút được con cái của loài chim sẻ B sống chung một cánh rừng. Đây là biểu hiện của:',
      options: ['Cách li tập tính', 'Cách li nơi ở', 'Cách li sau hợp tử', 'Cách li địa lí'],
      answer: 0,
      explain: 'Khác biệt tín hiệu giao phối (tiếng hót, màu sắc, vũ điệu, pheromone) là cách li tập tính.'
    },
    {
      id: 'evo_x46', type: 'mcq', scope: 'speciation',
      question: 'Hai loài cây thuốc lá có cấu tạo ống hoa khác nhau hoàn toàn khiến côn trùng thụ phấn của loài này không thể đưa hạt phấn chạm vào đầu nhụy loài kia. Đây là cơ chế:',
      options: ['Cách li thời gian', 'Cách li cơ học', 'Cách li sau hợp tử', 'Cách li sinh thái'],
      answer: 1,
      explain: 'Cấu tạo cơ quan sinh sản không tương thích nhau về kích thước/hình thái là cách li cơ học.'
    },
    {
      id: 'evo_x47', type: 'mcq', scope: 'speciation',
      question: 'Khi lai giữa loài cừu và loài dê, hợp tử hình thành nhưng phôi chết ngay ở những tuần phát triển đầu tiên. Hiện tượng này thuộc loại cách li nào?',
      options: ['Cách li trước hợp tử', 'Cách li sau hợp tử', 'Cách li tập tính', 'Cách li nơi ở'],
      answer: 1,
      explain: 'Đã xảy ra thụ tinh tạo hợp tử nhưng hợp tử chết sớm → cách li sau hợp tử.'
    },
    {
      id: 'evo_x48', type: 'mcq', scope: 'speciation',
      question: 'Nhận định nào sau đây ĐÚNG về vai trò của cách li địa lí trong quá trình hình thành loài mới?',
      options: [
        'Cách li địa lí trực tiếp tạo ra các đột biến định hướng trên cá thể',
        'Cách li địa lí làm tăng cường quá trình trao đổi gene giữa các quần thể bị chia cắt',
        'Cách li địa lí ngăn cản sự giao phối tự do (dòng gene), giúp các quần thể tích lũy các sai khác vốn gene dưới tác động của đột biến, CLTN và phiêu bạt di truyền',
        'Mọi trường hợp có cách li địa lí chắc chắn sau 5 năm sẽ thành 2 loài mới'
      ],
      answer: 2,
      explain: 'Cách li địa lí chỉ là điều kiện ngăn cản dòng gene; các nhân tố tiến hóa mới thực sự làm phân hóa vốn gene đến mức cách li sinh sản.'
    },
    {
      id: 'evo_x49', type: 'mcq', scope: 'speciation',
      question: 'Các loài chim sẻ ăn hạt khác nhau trên quần đảo Galápagos (mỏ to khỏe ăn hạt cứng, mỏ nhỏ dài ăn sâu bọ...) là kết quả tiêu biểu của con đường hình thành loài nào?',
      options: [
        'Lai xa và đa bội hóa trong 1 thế hệ',
        'Hình thành loài khác khu vực địa lí kết hợp phân li ổ sinh thái dưới tác động của CLTN',
        'Sinh sản vô tính bằng bào tử',
        'Giao phối gần hoàn toàn giữa các đảo'
      ],
      answer: 1,
      explain: 'Tổ tiên chung từ lục địa Nam Mĩ phát tán sang các đảo khác nhau của Galápagos bị cách li địa lí và thích nghi với nguồn thức ăn khác nhau.'
    },
    {
      id: 'evo_x50', type: 'mcq', scope: 'speciation',
      question: 'Cơ chế hình thành cây lúa mì lục bội (Triticum aestivum, 6n = 42) ngày nay trong lịch sử chọn giống và tự nhiên trải qua quá trình nào?',
      options: [
        'Tự thụ phấn liên tục một loài tổ tiên duy nhất',
        'Hai lần lai xa kết hợp đa bội hóa (tạo thể song đa bội)',
        'Cách li địa lí kéo dài giữa châu Á và châu Nam Cực',
        'Đột biến mất đoạn một nhiễm sắc thể'
      ],
      answer: 1,
      explain: 'Lúa mì lục bội 6n = 42 hình thành từ 3 loài lưỡng bội 2n = 14 qua hai lần lai xa và đa bội hóa liên tiếp.'
    },
    {
      id: 'evo_x51', type: 'mcq', scope: 'speciation',
      question: 'Vì sao cá thể đa bội lẻ (3n) hoặc con lai khác loài (n_A + n_B chưa đa bội hóa) thường bất thụ?',
      options: [
        'Vì tế bào của chúng không có ribosome tổng hợp protein',
        'Vì trong giảm phân, các nhiễm sắc thể không có cặp tương đồng (hoặc lẻ bộ) nên không tiếp hợp và phân li đều, tạo giao tử lệch bội mất cân bằng gene',
        'Vì chúng không thể nguyên phân để lớn lên',
        'Vì chúng thiếu hoàn toàn ti thể'
      ],
      answer: 1,
      explain: 'Khi NST không tạo được cặp tương đồng chuẩn ở kì đầu I giảm phân, sự phân li hỗn loạn tạo ra giao tử không có sức sống.'
    },
    {
      id: 'evo_x52', type: 'mcq', scope: 'speciation',
      question: 'Ở thực vật (như loài cỏ Spartina anglica), một loài mới có thể xuất hiện ngay trong cùng khu phân bố với hai loài bố mẹ chỉ sau vài thế hệ nhờ cơ chế:',
      options: ['Cách li tập tính', 'Lai xa và đa bội hóa tạo thể song nhị bội', 'Cách li địa lí bằng đại dương', 'Giao phối chọn lọc theo màu hoa'],
      answer: 1,
      explain: 'Thể song nhị bội vừa hữu thụ (có cặp NST tương đồng kép), vừa cách li sinh sản ngay với hai loài gốc (nếu lai lại cho con tam/lệch bộ bất thụ).'
    },
    {
      id: 'evo_x53', type: 'mcq', scope: 'speciation',
      question: 'Quần thể ruồi dấm Rhagoletis sống cùng khu vực địa lí đã tách thành 2 nhóm kí sinh trên 2 loại quả khác nhau (táo gai chín muộn và táo trồng chín sớm), dần dần ít giao phối với nhau. Đây là mô hình:',
      options: [
        'Hình thành loài cùng khu vực bằng con đường cách li sinh thái',
        'Hình thành loài bằng lai xa đa bội hóa',
        'Hình thành loài khác khu vực địa lí do động đất',
        'Sự thoái hóa giống'
      ],
      answer: 0,
      explain: 'Cũng trong một vùng địa lí nhưng chọn ổ sinh thái (cây chủ, thời điểm chín quả) khác nhau dần dẫn tới cách li sinh sản.'
    },
    {
      id: 'evo_x54', type: 'mcq', scope: 'speciation',
      question: 'Điều nào sau đây giải thích đúng nhất vì sao lai xa kết hợp đa bội hóa rất ít xảy ra ở động vật bậc cao (thú, chim) so với thực vật?',
      options: [
        'Động vật bậc cao không có DNA',
        'Ở động vật bậc cao có cơ chế xác định giới tính bằng cặp NST giới tính (XX/XY) chặt chẽ và hệ phát triển phôi nhạy cảm, đa bội hóa thường gây rối loạn giới tính hoặc chết phôi',
        'Động vật bậc cao không bao giờ xảy ra giảm phân',
        'Thực vật không có nhân tế bào'
      ],
      answer: 1,
      explain: 'Đa bội hóa làm rối loạn cân bằng liều lượng gene và cơ chế xác định giới tính ở động vật có tổ chức phức tạp.'
    },
    {
      id: 'evo_x55', type: 'mcq', scope: 'speciation',
      question: 'Thí nghiệm của Dodd (1989) tách một quần thể ruồi giấm thành 2 dòng nuôi bằng môi trường tinh bột và môi trường maltose suốt nhiều thế hệ; sau đó cho gặp lại thấy ruồi nuôi tinh bột thích giao phối với ruồi tinh bột hơn hẳn. Thí nghiệm này minh họa cho giai đoạn đầu của:',
      options: [
        'Cách li sinh sản (cách li tập tính) nảy sinh từ thích nghi sinh thái khác nhau',
        'Lai xa đa bội hóa',
        'Thắt cổ chai quần thể',
        'Tiến hóa hội tụ giữa ruồi và ong'
      ],
      answer: 0,
      explain: 'Thích nghi với điều kiện dinh dưỡng khác nhau kéo theo biến đổi gián tiếp tập tính lựa chọn bạn tình.'
    },
    {
      id: 'evo_x56', type: 'mcq', scope: 'speciation',
      question: 'Khi chuyển một cá thể tứ bội 4n mới tạo thành từ cây lưỡng bội 2n ra mọc lẫn trong quần thể 2n ban đầu, cây 4n có thể được coi là loài mới sơ khai vì:',
      options: [
        'Khi giao phấn với cây 2n, hợp tử 3n phát triển thành hạt lép hoặc cây 3n bất thụ (cách li sau hợp tử)',
        'Cây 4n không có diệp lục',
        'Cây 4n chỉ sống dưới nước',
        'Cây 4n không sinh sản được với cây 4n khác'
      ],
      answer: 0,
      explain: '4n × 2n tạo con 3n bất thụ, chứng tỏ đã xuất hiện rào cản cách li sinh sản sau hợp tử với quần thể 2n gốc.'
    },
    {
      id: 'evo_x57', type: 'mcq', scope: 'speciation',
      question: 'Trên cây phát sinh chủng loại (cây tiến hóa), vị trí điểm phân nhánh (nút chung) giữa hai nhánh đại diện cho loài A và loài B biểu thị điều gì?',
      options: [
        'Thời điểm loài A tiêu diệt hết loài B',
        'Tổ tiên chung gần nhất mà từ đó cả loài A và loài B đã tiến hóa phân li',
        'Loài A đã lai xa với loài B',
        'Điểm bắt đầu xuất hiện sự sống trên Trái Đất'
      ],
      answer: 1,
      explain: 'Mỗi nút phân nhánh trên cây phát sinh chủng loại tượng trưng cho một loài tổ tiên chung của hai nhánh hậu duệ.'
    },
    {
      id: 'evo_x58', type: 'mcq', scope: 'speciation',
      question: 'Hai loài rắn nước Thamnophis sống cùng một vùng địa lí nhưng một loài chủ yếu sống ở môi trường nước còn loài kia chủ yếu sống trên cạn nên rất hiếm khi gặp gỡ giao phối. Đây là dạng cách li:',
      options: ['Cách li nơi ở (sinh cảnh)', 'Cách li cơ học', 'Cách li sau hợp tử', 'Cách li di truyền'],
      answer: 0,
      explain: 'Cùng vùng địa lí lớn nhưng cư trú ở sinh cảnh khác nhau (nước vs cạn) là cách li nơi ở.'
    },
    {
      id: 'evo_x59', type: 'mcq', scope: 'speciation',
      question: 'Trong lịch sử sinh giới, sự phát triển mạnh mẽ của các nhóm sinh vật mới (như sự bùng nổ đa dạng của lớp Thú sau khi khủng long tuyệt chủng cuối đại Trung sinh) liên quan mật thiết đến:',
      options: [
        'Việc xuất hiện nhiều ổ sinh thái trống thuận lợi cho tiến hóa phân li thích nghi',
        'Việc Trái Đất ngừng quay',
        'Sự biến mất hoàn toàn của mọi thực vật',
        'Nhiệt độ bề mặt Trái Đất tăng lên 500°C'
      ],
      answer: 0,
      explain: 'Sau các đợt tuyệt chủng hàng loạt, các ổ sinh thái trống thúc đẩy sự phân li thích nghi nhanh chóng của các nhóm sống sót.'
    },
    {
      id: 'evo_x60', type: 'mcq', scope: 'speciation',
      question: 'Ý nào KHÔNG đúng khi nói về vai trò của chọn lọc tự nhiên đối với quá trình tiến hóa?',
      options: [
        'CLTN sàng lọc và làm tăng tần số kiểu hình thích nghi từ các biến dị di truyền sẵn có',
        'CLTN là nhân tố trực tiếp tạo ra các đột biến mới phù hợp ngay với sự thay đổi của môi trường',
        'CLTN quy định chiều hướng tiến hóa của quần thể',
        'CLTN có thể giữ lại cả hai allele A và a nếu kiểu gene dị hợp Aa có ưu thế sinh tồn'
      ],
      answer: 1,
      explain: 'CLTN không tạo ra đột biến mới (đột biến là quá trình ngẫu nhiên, vô hướng).'
    },
    {
      id: 'evo_x61', type: 'mcq', scope: 'evidence',
      question: 'Loài động vật nào có bộ gen (DNA nhân) tương đồng khoảng 98–99% với người hiện đại Homo sapiens?',
      options: ['Cá voi xanh', 'Tinh tinh (Pan troglodytes)', 'Chuột nhắt trắng', 'Chim bồ câu'],
      answer: 1,
      explain: 'Tinh tinh và bonobo là họ hàng gần nhất còn sống của loài người với mức tương đồng trình tự DNA cao nhất.'
    },
    {
      id: 'evo_x62', type: 'mcq', scope: 'factors',
      question: 'Tại một hòn đảo nhỏ, trước bão có 500 cây hoa (tần số allele hoa đỏ A = 0,8; hoa trắng a = 0,2). Sau trận lở đất cuốn trôi phần lớn bờ đảo, chỉ còn lại đúng 8 cây đều mang kiểu gene aa. Hiện tượng này minh họa tác động rõ nhất của:',
      options: ['Phiêu bạt di truyền làm cố định allele a (q = 1)', 'Chọn lọc cân bằng', 'Đột biến thuận', 'Giao phối ngẫu nhiên'],
      answer: 0,
      explain: 'Thảm họa thiên nhiên ngẫu nhiên loại bỏ hết các cây mang A chỉ còn 8 cây aa khiến allele A biến mất hoàn toàn (q = 1).'
    },

    // === CÂU HỎI ĐÚNG / SAI (12 câu: evo_x63 .. evo_x74) ===
    {
      id: 'evo_x63', type: 'tf', scope: 'evidence',
      question: 'Khi tìm hiểu về các loại bằng chứng tiến hóa theo Chương 4 SGK Sinh học 12 KNTT, các phát biểu sau Đúng hay Sai?',
      statements: [
        { text: 'a) Cánh chim, cánh dơi và tay người đều có cấu tạo khung xương chi trước tương đồng nên là cơ quan tương đồng.', answer: true, explain: 'Đúng. Đều bắt nguồn từ chi trước 5 ngón của tổ tiên động vật có xương sống.' },
        { text: 'b) Cánh chim và cánh côn trùng (bướm, ong) có cùng nguồn gốc phôi sinh giống hệt nhau.', answer: false, explain: 'Sai. Cánh chim biến đổi từ chi trước (nội xương), cánh côn trùng từ tấm biểu bì kitin; chúng là cơ quan tương tự.' },
        { text: 'c) Răng khôn và xương cụt ở người được gọi là cơ quan thoái hóa — một dạng bằng chứng gián tiếp chứng minh nguồn gốc tổ tiên.', answer: true, explain: 'Đúng. Cơ quan thoái hóa chứng tỏ tổ tiên xa xưa từng sử dụng các cấu trúc này.' },
        { text: 'd) Hai loài có trình tự DNA giống nhau 99% thì chắc chắn gần gũi họ hàng hơn loài chỉ giống nhau 70%.', answer: true, explain: 'Đúng. Thời gian phân li khỏi tổ tiên chung càng ngắn thì tích lũy sai khác DNA càng ít.' }
      ]
    },
    {
      id: 'evo_x64', type: 'tf', scope: 'factors',
      question: 'So sánh quan điểm của Darwin với Thuyết tiến hóa tổng hợp hiện đại, các nhận định sau Đúng hay Sai?',
      statements: [
        { text: 'a) Cả Darwin và thuyết tiến hóa hiện đại đều xem chọn lọc tự nhiên là nhân tố giữ vai trò trung tâm hình thành đặc điểm thích nghi.', answer: true, explain: 'Đúng. CLTN vẫn là động lực chính tạo sự thích nghi và phân li tính trạng.' },
        { text: 'b) Darwin đã giải thích thành công nguồn gốc phát sinh đột biến phân tử trên DNA.', answer: false, explain: 'Sai. Thời Darwin chưa biết DNA hay đột biến gene; đây là đóng góp của thuyết tiến hóa tổng hợp hiện đại.' },
        { text: 'c) Thuyết tiến hóa hiện đại khẳng định đơn vị tiến hóa cơ bản là quần thể chứ không phải cá thể đơn lẻ.', answer: true, explain: 'Đúng. Một cá thể không tự tiến hóa vốn gene; quần thể mới biến đổi tần số allele qua các thế hệ.' },
        { text: 'd) Theo thuyết hiện đại, đột biến cung cấp nguồn nguyên liệu sơ cấp còn giao phối cung cấp nguồn biến dị tổ hợp (thứ cấp).', answer: true, explain: 'Đúng.' }
      ]
    },
    {
      id: 'evo_x65', type: 'tf', scope: 'factors',
      question: 'Xét tác động riêng lẻ của nhân tố Đột biến lên một quần thể lớn, các phát biểu sau Đúng hay Sai?',
      statements: [
        { text: 'a) Đột biến làm thay đổi tần số allele rất chậm chạp nếu chỉ xét qua một vài thế hệ ở một locus đơn lẻ.', answer: true, explain: 'Đúng. Vì tỉ lệ đột biến mỗi gene thấp (10⁻⁶ – 10⁻⁴).' },
        { text: 'b) Đột biến chỉ có thể xảy ra ở động vật, không xảy ra ở vi khuẩn hay thực vật.', answer: false, explain: 'Sai. Đột biến xảy ra ở mọi loài sinh vật chứa DNA hoặc RNA.' },
        { text: 'c) Mọi đột biến xuất hiện trong quần thể đều vô hướng đối với nhu cầu thích nghi của sinh vật.', answer: true, explain: 'Đúng. Đột biến phát sinh ngẫu nhiên không biết trước môi trường cần gì.' },
        { text: 'd) Nếu không có đột biến tạo ra các allele mới, sự tiến hóa lâu dài vẫn sẽ không thể tạo nên sự đa dạng phong phú của sinh giới.', answer: true, explain: 'Đúng. Đột biến là nguồn nguyên liệu sơ cấp gốc rễ của mọi biến dị di truyền.' }
      ]
    },
    {
      id: 'evo_x66', type: 'tf', scope: 'factors',
      question: 'Xét nhân tố Di – nhập gene (Dòng gene) giữa Quần thể A (p_A = 0,8) và Quần thể B (p_A = 0,2). Mỗi nhận định sau Đúng hay Sai?',
      statements: [
        { text: 'a) Nếu một số cá thể từ Quần thể A di cư sang Quần thể B và tham gia sinh sản, tần số allele A ở Quần thể B sẽ tăng lên.', answer: true, explain: 'Đúng. Nhập cư mang nhóm allele giàu A sang làm tăng p_A ở quần thể B.' },
        { text: 'b) Dòng gene mạnh liên tục giữa hai quần thể có xu hướng làm hai quần thể trở nên giống nhau hơn về mặt di truyền.', answer: true, explain: 'Đúng. Dòng gene làm đồng nhất hóa vốn gene và cản trở sự phân hóa hình thành loài mới.' },
        { text: 'c) Ở thực vật hạt kín, phát tán hạt phấn nhờ ong hay gió cũng tạo ra dòng gene giữa các quần thể.', answer: true, explain: 'Đúng. Hạt phấn chứa giao tử đực mang allele sang quần thể khác.' },
        { text: 'd) Di – nhập gene không bao giờ làm thay đổi tần số allele của quần thể nhận.', answer: false, explain: 'Sai. Dòng gene là một trong các nhân tố trực tiếp làm biến đổi tần số allele.' }
      ]
    },
    {
      id: 'evo_x67', type: 'tf', scope: 'factors',
      question: 'Về tác động của Giao phối không ngẫu nhiên (tự thụ phấn, giao phối cận huyết, giao phối có chọn lọc), các phát biểu sau Đúng hay Sai?',
      statements: [
        { text: 'a) Tự thụ phấn liên tiếp làm tăng tỉ lệ kiểu gene đồng hợp và làm giảm tỉ lệ kiểu gene dị hợp.', answer: true, explain: 'Đúng. Sau mỗi thế hệ, tỉ lệ dị hợp giảm 1/2 và dồn về hai kiểu gene đồng hợp.' },
        { text: 'b) Giao phối không ngẫu nhiên tự nó làm tăng gấp đôi tần số allele trội trong vốn gene.', answer: false, explain: 'Sai. Giao phối không ngẫu nhiên KHÔNG làm thay đổi tần số allele.' },
        { text: 'c) Giao phối gần có thể làm các allele lặn có hại dễ gặp nhau ở trạng thái đồng hợp lặn gây thoái hóa giống.', answer: true, explain: 'Đúng. Hiện tượng đồng hợp lặn biểu hiện kiểu hình xấu gia tăng khi giao phối cận huyết.' },
        { text: 'd) Giao phối không ngẫu nhiên có xu hướng làm nghèo nàn sự đa dạng kiểu gene của quần thể.', answer: true, explain: 'Đúng.' }
      ]
    },
    {
      id: 'evo_x68', type: 'tf', scope: 'factors',
      question: 'Khi phân tích Phiêu bạt di truyền (Yếu tố ngẫu nhiên), các nhận định sau Đúng hay Sai?',
      statements: [
        { text: 'a) Tác động của phiêu bạt di truyền càng mạnh khi kích thước hiệu quả của quần thể (N) càng nhỏ.', answer: true, explain: 'Đúng. Sai số lấy mẫu ngẫu nhiên tỉ lệ nghịch với kích thước quần thể.' },
        { text: 'b) Phiêu bạt di truyền luôn loại bỏ allele có hại và luôn giữ lại allele có lợi.', answer: false, explain: 'Sai. Nó tác động ngẫu nhiên nên có thể giữ lại allele trung tính/hơi có hại và đánh mất allele có lợi.' },
        { text: 'c) Hiệu ứng cổ chai quần thể và hiệu ứng kẻ sáng lập là hai dạng tiêu biểu của phiêu bạt di truyền.', answer: true, explain: 'Đúng.' },
        { text: 'd) Sau một đợt phiêu bạt di truyền mạnh, vốn gene quần thể thường bị suy giảm đa dạng di truyền.', answer: true, explain: 'Đúng.' }
      ]
    },
    {
      id: 'evo_x69', type: 'tf', scope: 'speciation',
      question: 'Về các cơ chế cách li sinh sản giữ vững ranh giới giữa các loài, mỗi phát biểu sau Đúng hay Sai?',
      statements: [
        { text: 'a) Cách li trước hợp tử ngăn cản tinh trùng và trứng gặp nhau để tạo hợp tử.', answer: true, explain: 'Đúng. Bao gồm cách li nơi ở, thời gian, tập tính và cơ học.' },
        { text: 'b) Hai loài ếch sống ở hai bờ con suối cùng khu vực nhưng giao phối vào mùa xuân và mùa thu khác nhau thuộc cách li thời gian.', answer: true, explain: 'Đúng.' },
        { text: 'c) Con la (con lai giữa ngựa và lừa) sống khỏe mạnh nhưng bất thụ là ví dụ về cách li trước hợp tử.', answer: false, explain: 'Sai. Hợp tử đã phát triển thành con lai trưởng thành rồi mới bất thụ → cách li sau hợp tử.' },
        { text: 'd) Khi đã hình thành cách li sinh sản hoàn toàn giữa hai quần thể, quá trình hình thành loài mới coi như hoàn tất.', answer: true, explain: 'Đúng.' }
      ]
    },
    {
      id: 'evo_x70', type: 'tf', scope: 'speciation',
      question: 'Xét hai con đường hình thành loài mới: Khác khu vực địa lí và Cùng khu vực địa lí. Các nhận định sau Đúng hay Sai?',
      statements: [
        { text: 'a) Hình thành loài khác khu vực địa lí xảy ra phổ biến ở động vật có khả năng di chuyển rộng.', answer: true, explain: 'Đúng.' },
        { text: 'b) Dãy núi mới nổi hoặc eo biển chia tách một quần thể ban đầu có thể khởi phát sự hình thành loài khác khu vực địa lí.', answer: true, explain: 'Đúng. Tạo chướng ngại địa lí ngăn cản dòng gene.' },
        { text: 'c) Hình thành loài bằng lai xa và đa bội hóa đòi hỏi thời gian hàng triệu năm cách li địa lí mới thành công.', answer: false, explain: 'Sai. Lai xa và đa bội hóa có thể tạo ra loài mới ngay trong cùng khu vực chỉ qua 1–2 thế hệ.' },
        { text: 'd) Thể song nhị bội (2n_A + 2n_B) thường hữu thụ vì mỗi NST đều có chiếc tương đồng để tiếp hợp trong giảm phân.', answer: true, explain: 'Đúng.' }
      ]
    },
    {
      id: 'evo_x71', type: 'tf', scope: 'evidence',
      question: 'Khi nghiên cứu sự phát sinh và phát triển của sinh giới qua các đại địa chất, các phát biểu sau Đúng hay Sai?',
      statements: [
        { text: 'a) Sự sống đầu tiên trên Trái Đất hình thành trong môi trường nước nguyên thủy từ các phân tử hữu cơ đơn giản qua tiến hóa hóa học và tiến hóa tiền sinh học.', answer: true, explain: 'Đúng. Thí nghiệm Miller–Urey (1953) chứng minh khả năng hình thành amino acid vô sinh.' },
        { text: 'b) Khí oxygen (O₂) tự do trong khí quyển nguyên thủy ngay từ đầu đã có nồng độ 21% như hiện nay.', answer: false, explain: 'Sai. Khí quyển nguyên thủy hầu như không có O₂ tự do; O₂ tích lũy sau khi vi khuẩn lam quang hợp giải phóng O₂.' },
        { text: 'c) Sự chuyển đổi từ đời sống dưới nước lên cạn ở thực vật và động vật liên quan tới sự xuất hiện tầng ozone che chắn tia cực tím.', answer: true, explain: 'Đúng. Tầng ozone hình thành từ O₂ bảo vệ DNA của sinh vật trên cạn khỏi bức xạ UV.' },
        { text: 'd) Loài người hiện đại (Homo sapiens) xuất hiện vào đại Cổ sinh trước cả khủng long.', answer: false, explain: 'Sai. Khủng long phát triển rực rỡ ở đại Trung sinh và tuyệt chủng cuối kỉ Phấn trắng; Homo sapiens mới xuất hiện ở đại Tân sinh (kỉ Đệ tứ).' }
      ]
    },
    {
      id: 'evo_x72', type: 'tf', scope: 'factors',
      question: 'Trong thí nghiệm theo dõi một quần thể thực vật tự thụ phấn bắt buộc có cấu trúc di truyền thế hệ P là 0,2 AA : 0,6 Aa : 0,2 aa. Các phát biểu sau Đúng hay Sai?',
      statements: [
        { text: 'a) Tần số allele A ở thế hệ P bằng 0,5.', answer: true, explain: 'Đúng. p(A) = 0,2 + 0,6/2 = 0,5.' },
        { text: 'b) Sau 2 thế hệ tự thụ phấn (đến F2), tỉ lệ kiểu gene dị hợp Aa còn lại là 0,15.', answer: true, explain: 'Đúng. Aa(F2) = 0,6 × (1/2)² = 0,6 × 0,25 = 0,15.' },
        { text: 'c) Tần số allele A ở thế hệ F2 tăng lên thành 0,75.', answer: false, explain: 'Sai. Tự thụ phấn không làm thay đổi tần số allele nên p(A) ở F2 vẫn là 0,5.' },
        { text: 'd) Sau 2 thế hệ tự thụ phấn, tổng tỉ lệ các kiểu gene đồng hợp (AA + aa) đạt 85%.', answer: true, explain: 'Đúng. AA + aa = 1 − Aa = 1 − 0,15 = 0,85 = 85%.' }
      ]
    },
    {
      id: 'evo_x73', type: 'tf', scope: 'speciation',
      question: 'Xét hai loài thực vật có hoa: Loài M (2n = 16) và Loài N (2n = 18). Tiến hành lai xa giữa hai loài tạo ra cây con F1, sau đó xử lí colchicine gây đa bội hóa thành công tạo ra cây F1 đa bội (loài P). Các nhận định sau Đúng hay Sai?',
      statements: [
        { text: 'a) Cây con F1 trước khi đa bội hóa có 17 nhiễm sắc thể đơn bội khác nhau trong mỗi tế bào sinh dưỡng.', answer: true, explain: 'Đúng. Cây lai mang 1 bộ đơn bội của M (n = 8) + 1 bộ đơn bội của N (n = 9) = 17 NST không tương đồng.' },
        { text: 'b) Cây con F1 chưa đa bội hóa có khả năng sinh sản hữu tính mạnh mẽ hơn hẳn bố mẹ.', answer: false, explain: 'Sai. Cây lai F1 bất thụ vì 17 NST không có cặp tương đồng để giảm phân bình thường.' },
        { text: 'c) Cây P (thể song nhị bội) có bộ NST trong tế bào sinh dưỡng là 2n = 34.', answer: true, explain: 'Đúng. 2n_P = 2n_M + 2n_N = 16 + 18 = 34 NST.' },
        { text: 'd) Cây P là một loài mới vì đã cách li sinh sản với cả loài M và loài N.', answer: true, explain: 'Đúng. Cây P hữu thụ khi tự thụ phấn với nhau nhưng bất thụ nếu lai ngược lại loài M hoặc N.' }
      ]
    },
    {
      id: 'evo_x74', type: 'tf', scope: 'factors',
      question: 'Phân tích mối liên hệ giữa tác động của Chọn lọc tự nhiên và môi trường sống đối với quần thể. Mỗi nhận định sau Đúng hay Sai?',
      statements: [
        { text: 'a) Khi môi trường ổn định kéo dài hàng nghìn thế hệ, chọn lọc ổn định thường loại bỏ các kiểu hình cực đoan hai bên và giữ mức trung bình phổ biến.', answer: true, explain: 'Đúng. VD: Cân nặng trẻ sơ sinh quá nhẹ hoặc quá nặng đều có tỉ lệ tử vong cao hơn mức trung bình.' },
        { text: 'b) Chọn lọc phân hóa ưu tiên các kiểu hình ở hai thái cực và loại bỏ dạng trung gian, có thể làm tách quần thể thành hai nhóm khác biệt.', answer: true, explain: 'Đúng. Đây là động lực quan trọng trong hình thành loài cùng khu vực.' },
        { text: 'c) Khi một allele quy định tính trạng có hại hoàn toàn bị tiêu diệt bởi chọn lọc tự nhiên ở trạng thái aa, sự tiến hóa tại locus đó hoàn toàn chấm dứt.', answer: false, explain: 'Sai. Đột biến vẫn có thể phát sinh lại allele đó hoặc môi trường mới lại ưu tiên nó trong tương lai.' },
        { text: 'd) Chọn lọc tự nhiên gián tiếp làm biến đổi tần số allele của quần thể thông qua tác động trực tiếp lên kiểu hình của từng cá thể.', answer: true, explain: 'Đúng.' }
      ]
    },

    // === CÂU HỎI TRẢ LỜI NGẮN — ĐÁP ÁN LÀ SỐ (12 câu: evo_x75 .. evo_x86) ===
    {
      id: 'evo_x75', type: 'short', scope: 'speciation',
      question: 'Loài thực vật X có bộ NST 2n = 22, loài thực vật Y có bộ NST 2n = 26. Lai xa X × Y rồi gây đa bội hóa thành công tạo ra loài song nhị bội Z. Số NST trong một tế bào sinh dưỡng của loài Z là bao nhiêu?',
      answer: 48, tolerance: 0.01,
      explanation: 'Tế bào sinh dưỡng thể song nhị bội Z chứa 2n_X + 2n_Y = 22 + 26 = 48 NST.'
    },
    {
      id: 'evo_x76', type: 'short', scope: 'speciation',
      question: 'Thực hiện phép lai xa giữa hai loài thực vật có bộ NST 2n₁ = 16 và 2n₂ = 20 thu được con lai F1 bất thụ. Số lượng nhiễm sắc thể có trong mỗi tế bào sinh dưỡng của cây lai F1 chưa đa bội hóa là bao nhiêu?',
      answer: 18, tolerance: 0.01,
      explanation: 'F1 mang bộ đơn bội n₁ + n₂ = 8 + 10 = 18 NST.'
    },
    {
      id: 'evo_x77', type: 'short', scope: 'factors',
      question: 'Một quần thể ngẫu phối có p(A) = 0,6. Do cháy rừng làm chết phần lớn cá thể, quần thể chỉ còn lại 20 cá thể sống sót gồm 2 AA : 8 Aa : 10 aa. Tần số allele A trong quần thể sau thiên tai là bao nhiêu (viết dạng số thập phân, VD: 0,3)?',
      answer: 0.3, tolerance: 0.01,
      explanation: 'Trong 20 cá thể có tỉ lệ 0,1 AA : 0,4 Aa : 0,5 aa ⇒ p(A) = 0,1 + 0,4/2 = 0,3.'
    },
    {
      id: 'evo_x78', type: 'short', scope: 'factors',
      question: 'Một quần thể có tần số allele A ban đầu là p₀ = 0,3. Nhận dòng nhập cư với tỉ lệ m = 0,25 từ một quần thể cho có tần số allele A là p_cho = 0,7. Sau 1 thế hệ nhập cư, tần số allele A trong quần thể nhận là bao nhiêu?',
      answer: 0.4, tolerance: 0.01,
      explanation: 'p\' = (1 − 0,25)×0,3 + 0,25×0,7 = 0,225 + 0,175 = 0,4.'
    },
    {
      id: 'evo_x79', type: 'short', scope: 'factors',
      question: 'Một quần thể ban đầu gồm toàn bộ các cá thể có kiểu gene dị hợp Aa (tỉ lệ 1,0). Sau 3 thế hệ tự thụ phấn liên tiếp (đến F3), tỉ lệ cá thể mang kiểu gene dị hợp Aa còn lại bằng bao nhiêu (viết dạng số thập phân, VD: 0,125)?',
      answer: 0.125, tolerance: 0.002,
      explanation: 'Tỉ lệ Aa ở F3 = 1 × (1/2)³ = 1/8 = 0,125.'
    },
    {
      id: 'evo_x80', type: 'short', scope: 'factors',
      question: 'Trong quần thể cân bằng có tần số allele a là q = 0,5. Nếu chọn lọc tự nhiên loại bỏ hoàn toàn kiểu hình đồng hợp lặn aa trước khi sinh sản (không giao phối), thì sau 1 thế hệ chọn lọc, tần số allele a mới trong thế hệ con F1 (do các cá thể AA và Aa còn lại ngẫu phối) là bao nhiêu? Làm tròn đến 2 chữ số thập phân (gợi ý q₁ = q / (1 + q)).',
      answer: 0.33, tolerance: 0.01,
      explanation: 'q₁ = q₀ / (1 + q₀) = 0,5 / (1 + 0,5) = 0,5 / 1,5 = 1/3 ≈ 0,33.'
    },
    {
      id: 'evo_x81', type: 'short', scope: 'evidence',
      question: 'Khi phân tích các cơ quan sau đây ở nhiều loài: (1) Tay người, (2) Cánh dơi, (3) Cánh bướm, (4) Vây cá voi, (5) Tua cuốn đậu Hà Lan, (6) Gai xương rồng. Có bao nhiêu cấu trúc là CƠ QUAN TƯƠNG ĐỒNG khi ghép cùng (1) Tay người?',
      answer: 2, tolerance: 0.01,
      explanation: 'Cánh dơi (2) và Vây cá voi (4) cùng là chi trước của thú nên là cơ quan tương đồng với tay người → có 2 cấu trúc.'
    },
    {
      id: 'evo_x82', type: 'short', scope: 'speciation',
      question: 'Xét 5 trường hợp cách li giữa các quần thể: (1) Lệch mùa ra hoa tháng 3 và tháng 6; (2) Khác điệu múa ve vãn; (3) Cấu tạo cơ quan giao phối không khớp; (4) Sống ở hồ nước ngọt vs sông cửa biển lợ; (5) Hợp tử chết ngay sau thụ tinh. Có bao nhiêu trường hợp thuộc CÁCH LI TRƯỚC HỢP TỬ?',
      answer: 4, tolerance: 0.01,
      explanation: '(1), (2), (3), (4) đều ngăn cản quá trình thụ tinh nên thuộc cách li trước hợp tử → 4 trường hợp.'
    },
    {
      id: 'evo_x83', type: 'short', scope: 'factors',
      question: 'Một gene có tốc độ đột biến thuận A → a là μ = 10⁻⁵/giao tử/thế hệ. Trong một quần thể cực lớn chỉ toàn cá thể AA (p₀ = 1) có 10.000.000 giao tử được sinh ra ở thế hệ này, dự kiến có bao nhiêu giao tử mang allele đột biến a mới xuất hiện?',
      answer: 100, tolerance: 0.5,
      explanation: 'Số giao tử mang allele a = 10⁷ × 10⁻⁵ = 10² = 100 giao tử.'
    },
    {
      id: 'evo_x84', type: 'short', scope: 'speciation',
      question: 'Cây lúa mì lục bội Triticum aestivum được tạo thành từ 3 loài lưỡng bội khác nhau đều có 2n = 14 thông qua 2 lần lai xa và đa bội hóa liên tiếp. Mỗi tế bào sinh dưỡng bình thường của lúa mì lục bội này có bao nhiêu nhiễm sắc thể?',
      answer: 42, tolerance: 0.01,
      explanation: 'Cả 3 bộ lưỡng bội hợp nhất: 3 × 14 = 42 NST.'
    },
    {
      id: 'evo_x85', type: 'short', scope: 'factors',
      question: 'Cho 5 nhân tố tiến hóa: (1) Đột biến, (2) Di – nhập gene, (3) Chọn lọc tự nhiên, (4) Phiêu bạt di truyền, (5) Giao phối không ngẫu nhiên. Có bao nhiêu nhân tố có khả năng trực tiếp làm thay đổi tần số allele của quần thể?',
      answer: 4, tolerance: 0.01,
      explanation: 'Các nhân tố (1), (2), (3), (4) đều làm thay đổi tần số allele; riêng (5) Giao phối không ngẫu nhiên không làm thay đổi tần số allele.'
    },
    {
      id: 'evo_x86', type: 'short', scope: 'evidence',
      question: 'Một mẫu hóa thạch xương cổ phân tích được lượng đồng vị phóng xạ ¹⁴C chỉ còn lại 25% so với hàm lượng ban đầu ở sinh vật đang sống. Biết chu kì bán rã của ¹⁴C là 5.730 năm. Tuổi ước tính của mẫu hóa thạch này là bao nhiêu năm?',
      answer: 11460, tolerance: 50,
      explanation: '25% = (1/2)² → trải qua 2 chu kì bán rã = 2 × 5.730 = 11.460 năm.'
    }
  ];

  EXTRA.forEach((q) => {
    if (!DATA.QUIZZES.some((item) => item.id === q.id)) {
      DATA.QUIZZES.push(q);
    }
  });
})();
