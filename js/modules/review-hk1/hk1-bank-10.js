/**
 * Ngân hàng câu hỏi Ôn tập Cuối kỳ I — Sinh học 10 (Kết nối tri thức với cuộc sống).
 * Phạm vi HK1:
 *  - Chương 1: Giới thiệu chung & Thành phần hóa học của tế bào
 *  - Chương 2: Cấu trúc tế bào & Trao đổi chất qua màng sinh chất
 *  - Chương 3: Chuyển hóa năng lượng, Enzyme, Hô hấp tế bào & Quang hợp
 */
window.HK1_BANK_10 = (function () {
  const CHAPTERS = [
    { id: 1, name: 'Chương 1: Thành phần hóa học tế bào', short: 'Ch.1 Hóa học TB' },
    { id: 2, name: 'Chương 2: Cấu trúc tế bào & Màng', short: 'Ch.2 Cấu trúc TB' },
    { id: 3, name: 'Chương 3: Năng lượng, Enzyme & Hô hấp/QH', short: 'Ch.3 Năng lượng TB' }
  ];

  const mcq = [
    // === CHƯƠNG 1 ===
    {
      id: 'g10_mcq_101', chapter: 1, level: 'NB',
      question: 'Cấp độ tổ chức sống cơ bản, nhỏ nhất biểu hiện đầy đủ các đặc tính của sự sống (trao đổi chất, sinh trưởng, sinh sản, cảm ứng) là:',
      options: ['Mô', 'Phân tử sinh học', 'Bào quan', 'Tế bào'],
      answer: 3,
      explanation: 'Tế bào là đơn vị cấu tạo và chức năng cơ bản của mọi cơ thể sống.'
    },
    {
      id: 'g10_mcq_102', chapter: 1, level: 'NB',
      question: 'Nguyên tố hóa học nào đóng vai trò làm "bộ khung" chính cho các đại phân tử hữu cơ trong tế bào sống?',
      options: ['Phosphorus (P)', 'Iron (Fe)', 'Nitrogen (N)', 'Carbon (C)'],
      answer: 3,
      explanation: 'Nguyên tử Carbon có 4 electron lớp ngoài cùng nên tạo được tới 4 liên kết cộng hóa trị bền vững, hình thành mạch khung đa dạng cho đại phân tử.'
    },
    {
      id: 'g10_mcq_103', chapter: 1, level: 'TH',
      question: 'Đặc tính nào giúp phân tử nước là dung môi hòa tan được nhiều hợp chất phân cực và giữ vai trò điều hòa nhiệt cho tế bào?',
      options: ['Tính phân cực và tạo liên kết hydrogen giữa các phân tử', 'Tỉ trọng nước đá lớn hơn tỉ trọng của nước thể lỏng', 'Khối lượng phân tử lớn và hoàn toàn không phân cực', 'Liên kết cộng hóa trị O–H rất dễ đứt ở nhiệt độ phòng'],
      answer: 0,
      explanation: 'Do đầu O mang điện tích âm phần nhỏ và hai đầu H mang điện tích dương phần nhỏ, nước có tính phân cực và liên kết hydrogen với nhau tạo nhiệt dung riêng cao.'
    },
    {
      id: 'g10_mcq_104', chapter: 1, level: 'NB',
      question: 'Đơn phân cấu tạo nên phân tử cellulose (thành phần chính của thành tế bào thực vật) và tinh bột là:',
      options: ['Amino acid', 'Acid béo', 'Nucleotide', 'Glucose'],
      answer: 3,
      explanation: 'Tinh bột, glycogen và cellulose đều là polysaccharide cấu tạo từ các đơn phân glucose (chỉ khác nhau dạng α-glucose hay β-glucose và kiểu liên kết glycosidic).'
    },
    {
      id: 'g10_mcq_105', chapter: 1, level: 'TH',
      question: 'Vì sao khi đun nóng quá cao, nhiều enzyme bằng bản chất protein bị mất hoạt tính xúc tác?',
      options: ['Các nguyên tố khoáng trong tế bào bị bay hơi hết', 'Glucose bám vào trung tâm hoạt động làm tắc enzyme', 'Các liên kết peptide bị thủy phân ngay lập tức thành amino acid tự do', 'Cấu trúc không gian 3 chiều của protein bị phá vỡ (biến tính)'],
      answer: 3,
      explanation: 'Nhiệt độ cao phá vỡ các liên kết yếu (hydrogen, tương tác kị nước...) duy trì cấu trúc không gian bậc 3/4 của protein, khiến trung tâm hoạt động biến dạng.'
    },
    {
      id: 'g10_mcq_106', chapter: 1, level: 'NB',
      question: 'Một đơn phân nucleotide cấu tạo nên phân tử DNA gồm 3 thành phần nào sau đây?',
      options: ['Nhóm phosphate, đường deoxyribose và 1 trong 4 base A, T, G, C', 'Nhóm phosphate, đường ribose và 1 trong 4 base A, U, G, C', 'Glycerol, 2 acid béo và nhóm phosphate', 'Nhóm amino, nhóm carboxyl và gốc R'],
      answer: 0,
      explanation: 'Nucleotide của DNA chứa đường 5 carbon là deoxyribose và một trong bốn nitrogenous base: A, T, G hoặc C.'
    },

    // === CHƯƠNG 2 ===
    {
      id: 'g10_mcq_201', chapter: 2, level: 'NB',
      question: 'Điểm khác biệt cơ bản nhất giúp phân biệt tế bào nhân sơ với tế bào nhân thực là:',
      options: ['Chưa có màng sinh chất bao bọc bên ngoài tế bào chất', 'Không có ribosome nên không thể tự tổng hợp protein', 'Chưa có màng nhân và chưa có các bào quan có màng bọc', 'Không có vật chất di truyền DNA bên trong tế bào chất'],
      answer: 2,
      explanation: 'Tế bào nhân sơ (vi khuẩn) chưa có nhân hoàn chỉnh (không có màng nhân) và không có hệ thống nội màng hay bào quan có màng.'
    },
    {
      id: 'g10_mcq_202', chapter: 2, level: 'NB',
      question: 'Ở tế bào nhân thực, bào quan nào chứa hệ enzyme hô hấp hiếu khí tạo ra phần lớn ATP cung cấp cho hoạt động sống?',
      options: ['Ti thể', 'Lysosome', 'Không bào trung tâm', 'Bộ máy Golgi'],
      answer: 0,
      explanation: 'Ti thể là "nhà máy năng lượng" của tế bào nhân thực, thực hiện chu trình Krebs và chuỗi truyền electron hô hấp tổng hợp ATP.'
    },
    {
      id: 'g10_mcq_203', chapter: 2, level: 'TH',
      question: 'Theo mô hình khảm lỏng của màng sinh chất, lớp khung nền cơ bản cho phép màng có tính bán thấm và linh động được tạo nên từ:',
      options: ['Mạng lưới sợi cellulose cứng đan chéo trên bề mặt', 'Hai lớp protein song song phủ kín toàn bộ mặt màng', 'Lớp kép phospholipid xếp đầu ưa nước quay ra ngoài', 'Lớp triglyceride và cholesterol xen kẽ acid nucleic'],
      answer: 2,
      explanation: 'Lớp kép phospholipid giữ ổn định cấu trúc màng đồng thời ngăn các chất tan phân cực lớn đi qua tự do, còn protein xuyên màng/bám màng khảm vào tạo chức năng vận chuyển, thụ thể.'
    },
    {
      id: 'g10_mcq_204', chapter: 2, level: 'NB',
      question: 'Bào quan nào trực tiếp thực hiện lắp ráp các amino acid thành chuỗi polypeptide dựa trên khuôn mRNA?',
      options: ['Trung thể', 'Ribosome', 'Peroxisome', 'Lưới nội chất trơn'],
      answer: 1,
      explanation: 'Ribosome là nơi diễn ra quá trình dịch mã tổng hợp protein.'
    },
    {
      id: 'g10_mcq_205', chapter: 2, level: 'TH',
      question: 'Sự vận chuyển các ion hoặc phân tử qua màng sinh chất đi ngược chiều gradient nồng độ (từ nơi nồng độ thấp sang nơi nồng độ cao) cần tiêu tốn ATP được gọi là:',
      options: ['Khuếch tán tăng cường', 'Vận chuyển chủ động', 'Khuếch tán đơn giản', 'Thẩm thấu'],
      answer: 1,
      explanation: 'Vận chuyển chủ động cần bơm protein đặc hiệu và năng lượng (thường là ATP) để đưa chất ngược chiều gradient nồng độ.'
    },
    {
      id: 'g10_mcq_206', chapter: 2, level: 'VD',
      question: 'Khi nhỏ dung dịch nước muối ưu trương (nồng độ cao hơn dịch tế bào) lên lát cắt biểu bì hành tím dưới kính hiển vi, hiện tượng nào xảy ra?',
      options: ['Màng sinh chất biến mất hoàn toàn, thành tế bào nở to', 'Nước đi ồ ạt vào trong làm tế bào trương to và vỡ tung', 'Nước thoát ra ngoài làm màng sinh chất tách khỏi thành', 'Cân bằng nồng độ ngay lập tức nên không có nước qua màng'],
      answer: 2,
      explanation: 'Trong môi trường ưu trương, nước thẩm thấu từ tế bào ra ngoài làm giảm thể tích không bào, kéo màng sinh chất co lại tách khỏi thành tế bào (co nguyên sinh).'
    },

    // === CHƯƠNG 3 ===
    {
      id: 'g10_mcq_301', chapter: 3, level: 'NB',
      question: 'Phân tử ATP — "đồng tiền năng lượng" của tế bào — gồm các thành phần:',
      options: ['Glucose gắn với 3 gốc sulfate', 'Base adenine, đường ribose và 3 nhóm phosphate', 'Base adenine, đường deoxyribose và 2 nhóm phosphate', 'Base guanine, đường ribose và 3 nhóm phosphate'],
      answer: 1,
      explanation: 'ATP (Adenosine triphosphate) gồm 1 phân tử adenine, 1 đường ribose và 3 gốc phosphate với 2 liên kết cao năng giữa các gốc phosphate cuối.'
    },
    {
      id: 'g10_mcq_302', chapter: 3, level: 'TH',
      question: 'Cơ chế giúp enzyme làm tăng tốc độ phản ứng sinh hóa trong tế bào sống là:',
      options: ['Làm giảm năng lượng hoạt hóa cần thiết cho phản ứng xảy ra', 'Thay đổi chiều cân bằng nhiệt động học của mọi phản ứng', 'Làm tăng nhiệt độ cơ thể để phân tử va chạm mạnh hơn', 'Bị tiêu biến hoàn toàn sau mỗi phản ứng để nhường năng lượng'],
      answer: 0,
      explanation: 'Enzyme liên kết đặc hiệu với cơ chất tại trung tâm hoạt động giúp giảm năng lượng hoạt hóa của phản ứng và được giải phóng nguyên vẹn sau phản ứng.'
    },
    {
      id: 'g10_mcq_303', chapter: 3, level: 'VD',
      question: 'Trong điều kiện lượng enzyme cố định và pH, nhiệt độ tối ưu, khi tiếp tục tăng nồng độ cơ chất vượt quá ngưỡng bão hòa toàn bộ trung tâm hoạt động thì tốc độ phản ứng sẽ:',
      options: ['Đảo ngược tạo ra chất ức chế không thuận nghịch', 'Không tăng thêm nữa và duy trì ở mức cực đại', 'Giảm đột ngột về 0 ngay lập tức', 'Tăng tỉ lệ thuận mãi mãi theo nồng độ cơ chất'],
      answer: 1,
      explanation: 'Khi mọi phân tử enzyme đều đã bão hòa cơ chất, tốc độ phản ứng đạt Vmax và không tăng thêm dù bổ sung cơ chất.'
    },
    {
      id: 'g10_mcq_304', chapter: 3, level: 'NB',
      question: 'Giai đoạn đường phân của quá trình hô hấp tế bào diễn ra ở vị trí nào và có cần oxygen (O₂) hay không?',
      options: ['Ở màng thylakoid lục lạp, cần ánh sáng', 'Ở màng trong ti thể, cần O₂', 'Ở tế bào chất (bào tương), không cần O₂', 'Ở chất nền ti thể, bắt buộc cần O₂'],
      answer: 2,
      explanation: 'Đường phân xảy ra tại tế bào chất của cả tế bào nhân sơ và nhân thực, không cần O₂, phân giải glucose thành 2 phân tử pyruvate.'
    },
    {
      id: 'g10_mcq_305', chapter: 3, level: 'NB',
      question: 'Trong quang hợp ở thực vật và tảo, pha sáng chuyển hóa quang năng thành năng lượng hóa học (ATP, NADPH) diễn ra ở đâu?',
      options: ['Mạng lưới nội chất', 'Màng thylakoid lục lạp', 'Chất nền ti thể', 'Chất nền (stroma) lục lạp'],
      answer: 1,
      explanation: 'Hệ sắc tố quang hợp và chuỗi truyền electron pha sáng nằm trên màng thylakoid.'
    },
    {
      id: 'g10_mcq_306', chapter: 3, level: 'TH',
      question: 'Sản phẩm của pha sáng được sử dụng trực tiếp để khử chất trung gian tạo đường trong pha tối (chu trình Calvin) là:',
      options: ['ATP và NADPH', 'O₂ và H₂O', 'CO₂ và NADH', 'FADH₂ và pyruvate'],
      answer: 0,
      explanation: 'Pha sáng tạo ra ATP và NADPH cung cấp năng lượng và lực khử cho chu trình Calvin tổng hợp carbohydrate từ CO₂.'
    }
  ];

  const tf = [
    {
      id: 'g10_tf_101', chapter: 1, level: 'TH',
      question: 'Khi tìm hiểu về nước và các đại phân tử sinh học trong tế bào, mỗi nhận định sau đây là Đúng hay Sai?',
      statements: [
        { text: 'a) Nước chiếm tỉ lệ nhỏ trong tế bào sống và các phân tử nước liên kết nhau bằng liên kết peptide.', answer: false, explain: 'Sai. Nước chiếm tỉ lệ lớn (~70–90% khối lượng tế bào) và liên kết nhau bằng liên kết hydrogen.' },
        { text: 'b) Tinh bột ở thực vật và glycogen ở động vật đều có vai trò dự trữ năng lượng từ đơn phân glucose.', answer: true, explain: 'Đúng. Cả hai đều là polysaccharide dự trữ ngắn và trung hạn.' },
        { text: 'c) Hai mạch của phân tử DNA liên kết bổ sung với nhau bằng liên kết cộng hóa trị giữa các base.', answer: false, explain: 'Sai. Các cặp base A=T và G≡C liên kết với nhau bằng liên kết hydrogen (không phải cộng hóa trị).' },
        { text: 'd) Protein có cấu trúc đa dạng bậc nhất nhờ trình tự sắp xếp khác nhau của khoảng 20 loại amino acid.', answer: true, explain: 'Đúng. Số lượng, thành phần và trật tự amino acid tạo nên sự đa dạng vô hạn của protein.' }
      ]
    },
    {
      id: 'g10_tf_201', chapter: 2, level: 'TH',
      question: 'So sánh tế bào nhân sơ (vi khuẩn) và tế bào nhân thực (thực vật, động vật). Các phát biểu sau Đúng hay Sai?',
      statements: [
        { text: 'a) Tế bào nhân sơ hoàn toàn thiếu màng sinh chất và không có ribosome để tổng hợp protein.', answer: false, explain: 'Sai. Cả tế bào nhân sơ và nhân thực đều có màng sinh chất, tế bào chất và ribosome.' },
        { text: 'b) Tế bào động vật có thành cellulose cứng giúp giữ hình dạng cố định giống tế bào thực vật.', answer: false, explain: 'Sai. Tế bào động vật không có thành tế bào bằng cellulose.' },
        { text: 'c) Lưới nội chất hạt không có ribosome bám trên màng và chuyên tổng hợp lipid dự trữ.', answer: false, explain: 'Sai. Lưới nội chất hạt gắn ribosome tổng hợp protein; tổng hợp lipid là chức năng của lưới nội chất trơn.' },
        { text: 'd) Ti thể và lục lạp ở tế bào nhân thực đều có DNA riêng dạng vòng nhỏ và ribosome riêng (70S).', answer: true, explain: 'Đúng. Đây là bằng chứng ủng hộ giả thuyết nội cộng sinh.' }
      ]
    },
    {
      id: 'g10_tf_202', chapter: 2, level: 'VD',
      question: 'Thí nghiệm đặt tế bào biểu bì lá thài lài tía vào các dung dịch đường saccharose có nồng độ khác nhau. Nhận định nào Đúng, nhận định nào Sai?',
      statements: [
        { text: 'a) Ở dung dịch ưu trương, nước di chuyển từ trong không bào ra ngoài gây hiện tượng co nguyên sinh.', answer: true, explain: 'Đúng. Tế bào mất nước làm khối nguyên sinh chất co rút khỏi thành tế bào.' },
        { text: 'b) Khi chuyển tế bào đang co nguyên sinh nhẹ sang nước cất, tế bào sẽ co rút mạnh hơn nữa.', answer: false, explain: 'Sai. Nước cất là môi trường nhược trương nên nước đi vào làm tế bào phản co nguyên sinh.' },
        { text: 'c) Sự vận chuyển nước qua màng tế bào (thẩm thấu) là quá trình vận chuyển chủ động tiêu tốn nhiều ATP.', answer: false, explain: 'Sai. Thẩm thấu của nước qua lớp phospholipid hoặc kênh aquaporin là vận chuyển thụ động không tiêu tốn ATP.' },
        { text: 'd) Kênh protein vận chuyển ion qua màng hoạt động theo cơ chế khuếch tán tăng cường khi thuận chiều gradient nồng độ.', answer: true, explain: 'Đúng. Khuếch tán qua kênh/chất mang thuận chiều nồng độ là vận chuyển thụ động.' }
      ]
    },
    {
      id: 'g10_tf_301', chapter: 3, level: 'VD',
      question: 'Xét các quá trình chuyển hóa vật chất và năng lượng trong tế bào (enzyme, hô hấp tế bào và quang hợp). Các phát biểu sau Đúng hay Sai?',
      statements: [
        { text: 'a) Mỗi enzyme thường chỉ xúc tác cho một hoặc một nhóm phản ứng nhất định nhờ tính đặc hiệu của trung tâm hoạt động.', answer: true, explain: 'Đúng. Cấu hình không gian trung tâm hoạt động khớp đặc hiệu với cơ chất.' },
        { text: 'b) Oxygen (O₂) giải phóng trong quang hợp có nguồn gốc từ sự quang phân li phân tử CO₂.', answer: false, explain: 'Sai. O₂ trong quang hợp có nguồn gốc từ quang phân li nước (H₂O) ở pha sáng.' },
        { text: 'c) Trong hô hấp hiếu khí, chuỗi truyền electron diễn ra ở tế bào chất và tạo ít ATP nhất.', answer: false, explain: 'Sai. Chuỗi truyền electron diễn ra ở màng trong ti thể và tạo ra nhiều ATP nhất (~26–28 ATP).' },
        { text: 'd) Lên men lactic ở tế bào cơ người khi vận động quá sức diễn ra trong điều kiện thiếu O₂ và giải phóng ít ATP hơn hô hấp hiếu khí.', answer: true, explain: 'Đúng. Lên men chỉ thu được 2 ATP/glucose từ đường phân.' }
      ]
    }
  ];

  const short = [
    {
      id: 'g10_short_101', chapter: 1, level: 'TH',
      question: 'Một đoạn phân tử DNA mạch kép có chiều dài 510 nm (biết mỗi cặp nucleotide dài 0,34 nm). Tổng số nucleotide của đoạn DNA này là bao nhiêu?',
      answer: 3000, tolerance: 0.01,
      explanation: 'Số cặp nucleotide = 510 / 0,34 = 1500 cặp. Tổng số nucleotide N = 1500 × 2 = 3000.'
    },
    {
      id: 'g10_short_102', chapter: 1, level: 'VD',
      question: 'Một phân tử DNA mạch kép có tổng số 2400 nucleotide, trong đó số nucleotide loại A bằng 600. Tổng số liên kết hydrogen giữa hai mạch của phân tử DNA này là bao nhiêu?',
      answer: 3000, tolerance: 0.01,
      explanation: 'Ta có A + G = N/2 = 1200 ⇒ G = 1200 - 600 = 600. Số liên kết hydrogen H = 2A + 3G = 2×600 + 3×600 = 3000.'
    },
    {
      id: 'g10_short_103', chapter: 1, level: 'TH',
      question: 'Một chuỗi polypeptide hoàn chỉnh có 150 amino acid liên kết nối tiếp nhau thành mạch thẳng. Có bao nhiêu liên kết peptide có trong chuỗi polypeptide này?',
      answer: 149, tolerance: 0.01,
      explanation: 'Chuỗi mạch thẳng gồm n amino acid liên kết với nhau bằng n - 1 liên kết peptide ⇒ 150 - 1 = 149.'
    },
    {
      id: 'g10_short_201', chapter: 2, level: 'TH',
      question: 'Một tế bào vi khuẩn chứa 1 phân tử DNA vùng nhân tiến hành nhân đôi liên tiếp 4 lần trong môi trường dinh dưỡng thuận lợi. Tổng số phân tử DNA con được tạo ra sau 4 lần nhân đôi là bao nhiêu?',
      answer: 16, tolerance: 0.01,
      explanation: 'Sau k = 4 lần nhân đôi từ 1 phân tử DNA ban đầu tạo ra 2^4 = 16 phân tử DNA con.'
    },
    {
      id: 'g10_short_301', chapter: 3, level: 'NB',
      question: 'Trong giai đoạn đường phân của hô hấp tế bào, từ 1 phân tử glucose sẽ phân giải tạo thành bao nhiêu phân tử pyruvate?',
      answer: 2, tolerance: 0.01,
      explanation: '1 phân tử glucose (6C) qua đường phân tạo thành 2 phân tử pyruvate (3C), thu được ròng 2 ATP và 2 NADH.'
    },
    {
      id: 'g10_short_302', chapter: 3, level: 'TH',
      question: 'Trong pha tối quang hợp (chu trình Calvin), để tổng hợp được 1 phân tử glucose (C₆H₁₂O₆) cần cố định tối thiểu bao nhiêu phân tử khí CO₂?',
      answer: 6, tolerance: 0.01,
      explanation: 'Mỗi phân tử CO₂ cung cấp 1 nguyên tử carbon; glucose có 6 carbon nên cần 6 phân tử CO₂ (qua 6 vòng/lượt cố định C).'
    }
  ];

  return { grade: 10, label: 'Sinh học 10 (KNTT)', CHAPTERS, mcq, tf, short };
})();
