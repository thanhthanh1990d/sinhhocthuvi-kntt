/**
 * Dữ liệu Kiến thức trọng tâm & Ngân hàng câu hỏi mở rộng Ôn tập Cuối kỳ I (Khối 10, 11, 12 KNTT).
 * Đảm bảo mỗi khối lớp đạt đúng 100 câu hỏi chuẩn cấu trúc đề thi tốt nghiệp THPT 2025.
 * - Khối 12: 58 gốc + 42 mới (26 MCQ, 8 TF, 8 Short) = 100 câu
 * - Khối 10: 28 gốc + 72 mới (44 MCQ, 14 TF, 14 Short) = 100 câu
 * - Khối 11: 28 gốc + 72 mới (44 MCQ, 14 TF, 14 Short) = 100 câu
 */
(function () {
  // === TỔNG HỢP KIẾN THỨC THEO KHỐI LỚP ===
  window.HK1_KNOWLEDGE_BY_GRADE = {
    10: [
      {
        title: 'Chương 1: Thành phần hóa học của tế bào',
        badge: 'Sinh học 10 KNTT',
        points: [
          '<strong>Các cấp độ tổ chức sống:</strong> Tế bào là cấp độ cơ bản nhất. Nguyên tố C có 4 liên kết cộng hóa trị tạo bộ khung cho mọi đại phân tử hữu cơ.',
          '<strong>Nước:</strong> Tính phân cực (liên kết hydrogen), dung môi hòa tan, điều hòa nhiệt, môi trường phản ứng sinh hóa.',
          '<strong>Carbohydrate:</strong> Đường đơn (glucose, fructose), đường đôi (sucrose, lactose), đường đa (tinh bột, glycogen dự trữ; cellulose cấu tạo thành tế bào).',
          '<strong>Lipid:</strong> Phospholipid cấu tạo màng kép sinh chất; triglyceride dự trữ năng lượng; steroid tham gia cấu trúc màng và hormone sinh dục.',
          '<strong>Protein & Acid Nucleic:</strong> Protein đa phân tử cấu tạo từ 20 loại amino acid; 4 bậc cấu trúc (bậc 1 liên kết peptide, bậc 2 xoắn alpha/gấp nếp beta, bậc 3/4 cấu hình không gian). DNA (2 chuỗi xoắn kép A-T, G-C) lưu giữ thông tin di truyền; RNA (mRNA, tRNA, rRNA) tham gia biểu hiện gene.'
        ]
      },
      {
        title: 'Chương 2: Cấu trúc tế bào & Trao đổi chất qua màng',
        badge: 'Sinh học 10 KNTT',
        points: [
          '<strong>Tế bào nhân sơ vs nhân thực:</strong> Nhân sơ (vi khuẩn) chưa có màng nhân, ribosome 70S, DNA trần vòng; Nhân thực có màng nhân, hệ thống nội màng, bào quan có màng và ribosome 80S.',
          '<strong>Bào quan tế bào nhân thực:</strong> Lưới nội chất hạt tổng hợp protein; Lưới nội chất trơn tổng hợp lipid và giải độc; Bộ máy Golgi chế biến, đóng gói và phân phối; Ti thể (màng kép) hô hấp tạo ATP; Lục lạp (màng kép) quang hợp.',
          '<strong>Vận chuyển thụ động & Thẩm thấu:</strong> Khuếch tán đơn giản và khuếch tán tăng cường thuận gradient nồng độ (không tốn ATP). Thẩm thấu là sự khuếch tán của nước qua màng bán thấm (ưu trương: tế bào co nguyên sinh; nhược trương: tế bào hút nước).',
          '<strong>Vận chuyển chủ động:</strong> Ngược gradient nồng độ, cần protein mang và tiêu tốn ATP (bơm Na-K).'
        ]
      },
      {
        title: 'Chương 3: Chuyển hóa năng lượng, Enzyme, Hô hấp tế bào & Quang hợp',
        badge: 'Sinh học 10 KNTT',
        points: [
          '<strong>Enzyme:</strong> Chất xúc tác sinh học làm giảm năng lượng hoạt hóa phản ứng. Trung tâm hoạt động gắn cơ chất có tính đặc hiệu cao.',
          '<strong>Hô hấp tế bào (hiếu khí):</strong> C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + ATP. Ba giai đoạn: (1) Đường phân ở tế bào chất (tạo 2 pyruvate, 2 ATP, 2 NADH); (2) Chu trình Krebs ở chất nền ti thể (tạo CO₂, NADH, FADH₂, 2 ATP); (3) Chuỗi truyền electron ở màng trong ti thể (tạo phần lớn ATP ~ 26-28 ATP).',
          '<strong>Lên men:</strong> Khi thiếu O₂, pyruvate chuyển hóa thành lactic acid hoặc ethanol (chỉ thu được 2 ATP từ đường phân).',
          '<strong>Quang hợp:</strong> Pha sáng ở màng thylakoid (quang phân li H₂O tạo O₂, ATP, NADPH); Pha tối ở chất nền stroma lục lạp (chu trình Calvin cố định CO₂ tạo glucose).'
        ]
      }
    ],
    11: [
      {
        title: 'Chương 1: Trao đổi chất & Chuyển hóa năng lượng ở Thực vật',
        badge: 'Sinh học 11 KNTT',
        points: [
          '<strong>Hấp thụ nước & khoáng:</strong> Rễ hút nước qua tế bào lông hút (cơ chế thẩm thấu). Vận chuyển vào mạch gỗ qua 2 con đường: gian bào (bị chặn tại đai Caspary của nội bì) và tế bào chất.',
          '<strong>Dòng mạch gỗ & Dòng mạch rây:</strong> Mạch gỗ dẫn nước và khoáng từ rễ lên lá nhờ lực kéo thoát hơi nước (chính), lực đẩy áp suất rễ và lực liên kết phân tử nước. Mạch rây dẫn chất hữu cơ từ lá xuống các cơ quan.',
          '<strong>Thoát hơi nước & Dinh dưỡng khoáng:</strong> 98% nước thoát qua khí khổng (cơ chế đóng mở theo áp suất trương nước). Nguyên tố đại lượng (N, P, K, Ca, Mg, S) cấu tạo tế bào; vi lượng (Fe, Mn, Zn, Cu, Mo, B) hoạt hóa enzyme.',
          '<strong>Quang hợp & Hô hấp ở thực vật:</strong> Thực vật C3, C4 và CAM thích nghi quang hợp ở các điều kiện khí hậu khác nhau (C4 và CAM có cơ chế tránh hô hấp sáng).'
        ]
      },
      {
        title: 'Chương 1 (tiếp): Trao đổi chất & Chuyển hóa năng lượng ở Động vật',
        badge: 'Sinh học 11 KNTT',
        points: [
          '<strong>Tiêu hóa:</strong> Chưa có cơ quan (đơn bào thực bào); Túi tiêu hóa (ruột khoang: ngoại bào kết hợp nội bào); Ống tiêu hóa (thú, người: tiêu hóa một chiều chuyên hóa cơ học và hóa học).',
          '<strong>Hô hấp:</strong> Qua bề mặt cơ thể (giun đất), qua hệ thống ống khí (côn trùng), qua mang (cá, dòng nước chảy một chiều đối lưu với dòng máu), qua phổi (chim có túi khí hô hấp kép hiệu quả nhất; thú có phế nang diện tích trao đổi khí lớn).',
          '<strong>Tuần hoàn máu:</strong> Hệ tuần hoàn hở (thân mềm, chân khớp, máu tràn vào xoang); Hệ tuần hoàn kín (giun đốt, mực, động vật có xương sống). Tuần hoàn đơn (cá, tim 2 ngăn) và tuần hoàn kép (lưỡng cư tim 3 ngăn, bò sát 3 ngăn vách hụt, chim & thú tim 4 ngăn máu đỏ tươi đi nuôi cơ thể).',
          '<strong>Cân bằng nội môi:</strong> Thận duy trì áp suất thẩm thấu và cân bằng nước/ion; Gan điều hòa nồng độ glucose trong máu (insulin chuyển glucose thành glycogen, glucagon phân giải glycogen thành glucose).'
        ]
      },
      {
        title: 'Chương 2: Cảm ứng ở Thực vật và Động vật',
        badge: 'Sinh học 11 KNTT',
        points: [
          '<strong>Cảm ứng ở thực vật:</strong> Hướng động (hướng sáng dương ở ngọn do auxin dồn sang bên tối làm tế bào dãn dài nhanh hơn; hướng trọng lực dương ở rễ); Ứng động sinh trưởng (nở hoa) và ứng động không sinh trưởng (cụp lá cây trinh nữ do thay đổi sức trương nước ở thể gối).',
          '<strong>Điện thế nghỉ & Điện thế hoạt động:</strong> Điện thế nghỉ bên trong âm so với bên ngoài (-70 mV) do bơm Na-K và kênh K+ rò rỉ. Khi kích thích mở kênh Na+ gây khử cực và đảo cực (+30 mV), sau đó mở kênh K+ tái phân cực.',
          '<strong>Synapse & Cung phản xạ:</strong> Xung thần kinh truyền qua synapse hóa học một chiều nhờ bóng chứa chất trung gian hóa học (acetylcholine). Cung phản xạ gồm: Thụ thể → Đường cảm giác → Trung ương thần kinh → Đường vận động → Cơ quan đáp ứng.'
        ]
      }
    ],
    12: [
      {
        title: 'Chương I: Di truyền phân tử',
        badge: 'Sinh học 12 KNTT',
        points: [
          '<strong>Tái bản DNA:</strong> Nguyên tắc bổ sung và bán bảo tồn. DNA polymerase tổng hợp 5\' → 3\'; mạch khuôn 3\' → 5\' tổng hợp liên tục; mạch khuôn 5\' → 3\' tổng hợp gián đoạn thành các đoạn Okazaki nối bằng ligase.',
          '<strong>Phiên mã & Dịch mã:</strong> RNA polymerase trượt trên mạch khuôn 3\' → 5\' tổng hợp mRNA 5\' → 3\'. Dịch mã gồm hoạt hóa amino acid và chuỗi phản ứng tại ribosome; codon mở đầu 5\'-AUG-3\' mã hóa Met (nhân thực) hoặc fMet (nhân sơ); codon kết thúc UAA, UAG, UGA.',
          '<strong>Điều hòa Operon Lac:</strong> Khi không có lactose, protein ức chế bám vùng O ngăn cản phiên mã. Khi có lactose (allolactose), protein ức chế bị biến đổi cấu hình không gắn được O → enzyme phiên mã Z, Y, A.',
          '<strong>Đột biến gene:</strong> Thay thế 1 cặp Nu (đồng nghĩa, sai nghĩa, vô nghĩa), thêm/mất 1 cặp Nu (đột biến dịch khung đọc).'
        ]
      },
      {
        title: 'Chương II–III: Nhiễm sắc thể & Mở rộng quy luật DT',
        badge: 'Sinh học 12 KNTT',
        points: [
          '<strong>Cấu trúc NST:</strong> DNA cuốn quanh 8 phân tử histone tạo nucleosome (146 cặp Nu quấn 1,75 vòng), đường kính 10 nm → sợi cơ bản 11 nm → sợi nhiễm sắc 30 nm → vùng xếp cuộn 300 nm → chromatid 700 nm → NST kì giữa 1400 nm.',
          '<strong>Đột biến NST:</strong> Cấu trúc (mất, lặp, đảo, chuyển đoạn); Số lượng (lệch bội 2n±1; đa bội tự dưỡng 3n, 4n và dị đa bội/song nhị bội 2nA+2nB).',
          '<strong>Quy luật Mendel:</strong> Phân li (tỉ lệ 3:1); Phân li độc lập (tỉ lệ kiểu hình 9:3:3:1 khi các gene nằm trên các cặp NST khác nhau).',
          '<strong>Liên kết gene & Hoán vị gene:</strong> Morgan phát hiện hoán vị ở ruồi giấm cái; tần số hoán vị f = (số giao tử hoán vị / tổng số giao tử) × 100% (f ≤ 50%). Tần số f tỉ lệ thuận khoảng cách giữa các gene trên NST.'
        ]
      },
      {
        title: 'Di truyền học người (Ch. II • Bài 13) & Quần thể (Ch. IV)',
        badge: 'Sinh học 12 KNTT',
        points: [
          '<strong>Cấu trúc di truyền quần thể:</strong> Tự phối làm giảm tỉ lệ dị hợp 2pq đi 1/2 mỗi thế hệ, tăng đồng hợp. Ngẫu phối đạt cân bằng Hardy-Weinberg: p² AA + 2pq Aa + q² aa = 1 khi p + q = 1.',
          '<strong>Phả hệ & Di truyền người:</strong> Xác định tính trạng trội/lặn, do gene trên NST thường hay NST giới tính X/Y (trên NST thường xuất hiện đồng đều cả nam và nữ; lặn trên X biểu hiện nhiều ở nam).',
          '<strong>Liệu pháp gene & Tư vấn di truyền:</strong> Kĩ thuật thay thế gene hỏng bằng gene lành hoặc chỉnh sửa gene (CRISPR/Cas9) trong y học cá thể hóa.'
        ]
      }
    ]
  };

  // === BỔ SUNG CÂU HỎI KHỐI 12 (42 câu: 26 mcq, 8 tf, 8 short) ===
  const B12 = window.HK1_BANK;
  if (B12 && Array.isArray(B12.mcq)) {
    const extra_mcq_12 = [];
    const mcq_data = [
      // Ch 1
      { q: "Quá trình nào sau đây sử dụng enzyme RNA polymerase để tổng hợp phân tử RNA từ mạch khuôn DNA?", o: ["Gắn đuôi polyA", "Phiên mã", "Nhân đôi DNA", "Dịch mã"], a: 1, c: 1, l: "NB", exp: "Phiên mã là quá trình tổng hợp RNA từ mạch khuôn DNA dưới xúc tác của enzyme RNA polymerase." },
      { q: "Trong phân tử DNA mạch kép, liên kết nối giữa các nucleotide trên cùng một mạch đơn là:", o: ["Liên kết phosphodiester", "Liên kết hydrogen", "Liên kết peptide", "Liên kết disulfide"], a: 0, c: 1, l: "NB", exp: "Liên kết cộng hóa trị phosphodiester nối nhóm 3'-OH của đường với nhóm 5'-phosphate của nucleotide tiếp theo." },
      { q: "Đặc điểm thoái hóa của mã di truyền có nghĩa là:", o: ["Nhiều codon cùng mã hóa một amino acid", "Một codon mã hóa nhiều loại amino acid", "Các codon trên mRNA đọc gối lên nhau", "Mọi loài sinh vật dùng chung một bộ mã"], a: 0, c: 1, l: "TH", exp: "Tính thoái hóa (dư thừa): 61 bộ ba mã hóa cho 20 loại amino acid, do đó một amino acid có thể do nhiều codon quy định." },
      { q: "Khi nói về đột biến điểm, dạng đột biến nào sau đây không làm thay đổi chiều dài của gene?", o: ["Thay thế một cặp nucleotide khác", "Mất một đoạn nhỏ của nhiễm sắc thể", "Thêm một cặp nucleotide trong gene", "Mất một cặp nucleotide trong gene"], a: 0, c: 1, l: "NB", exp: "Đột biến thay thế 1 cặp Nu giữ nguyên tổng số cặp nucleotide và chiều dài của gene." },
      { q: "Một đột biến điểm xảy ra ở vùng mã hóa của gene làm biến đổi bộ ba 5'-UAC-3' thành 5'-UAA-3'. Đột biến này thuộc loại:", o: ["Đột biến sai nghĩa (đổi aa)", "Đột biến lệch khung đọc mã", "Đột biến đồng nghĩa (im lặng)", "Đột biến vô nghĩa (dừng sớm)"], a: 3, c: 1, l: "TH", exp: "UAA là codon kết thúc, làm chuỗi polypeptide bị dừng sớm nên gọi là đột biến vô nghĩa." },
      { q: "Thành phần nào sau đây KHÔNG thuộc cấu trúc của một operon Lac ở vi khuẩn E. coli?", o: ["Vùng vận hành (O)", "Các gene cấu trúc lacZ, lacY, lacA", "Gene điều hòa lacI", "Vùng khởi động (P)"], a: 2, c: 1, l: "TH", exp: "Gene điều hòa lacI nằm ngoài cấu trúc của operon Lac." },
      { q: "Trong kĩ thuật chuyển gene, enzyme ligase được sử dụng để làm gì?", o: ["Tổng hợp đoạn mồi RNA ở mạch khuôn", "Cắt phân tử DNA tại trình tự nhận biết", "Nối đoạn gene vào thể truyền tạo DNA lai", "Tách hai mạch đơn của DNA tại chạc Y"], a: 2, c: 1, l: "NB", exp: "DNA ligase xúc tác hình thành liên kết phosphodiester gắn nối DNA thể truyền với gene cần chuyển." },
      { q: "Đoạn Okazaki được hình thành trong quá trình nhân đôi DNA ở mạch khuôn có chiều như thế nào so với chạc ba tái bản?", o: ["Mạch khuôn 3' -> 5'", "Mạch khuôn 5' -> 3'", "Cả hai mạch khuôn", "Không liên quan chiều"], a: 1, c: 1, l: "TH", exp: "Trên mạch khuôn 5' -> 3' so với chiều mở chạc ba, mạch mới phải tổng hợp ngắt quãng ngược chiều thành các đoạn Okazaki." },
      { q: "Amino acid mở đầu trong chuỗi polypeptide mới tổng hợp ở tế bào sinh vật nhân thực là:", o: ["Valine", "Alanine", "Methionine", "Formylmethionine"], a: 2, c: 1, l: "NB", exp: "Ở sinh vật nhân thực, codon mở đầu 5'-AUG-3' mã hóa cho methionine; ở nhân sơ là formylmethionine." },
      
      // Ch 2
      { q: "Cấu trúc hiển vi nào của nhiễm sắc thể có đường kính 30 nm?", o: ["Vùng xếp cuộn (chromatid)", "Nucleosome", "Sợi nhiễm sắc", "Sợi cơ bản"], a: 2, c: 2, l: "NB", exp: "Sợi cơ bản có đường kính 11 nm cuộn xoắn tạo sợi nhiễm sắc đường kính 30 nm." },
      { q: "Một người có 47 nhiễm sắc thể, trong đó cặp NST số 21 có 3 chiếc (thể ba). Người này mắc hội chứng nào sau đây?", o: ["Hội chứng Klinefelter (XXY)", "Hội chứng Turner (XO)", "Hội chứng Down", "Hội chứng Edwards"], a: 2, c: 2, l: "NB", exp: "Thể ba ở cặp NST 21 (2n + 1 = 47) gây hội chứng Down ở người." },
      { q: "Dạng đột biến cấu trúc nhiễm sắc thể nào làm tăng số lượng bản sao của một gene trên cùng một NST?", o: ["Mất đoạn", "Lặp đoạn", "Đảo đoạn", "Chuyển đoạn tương hỗ"], a: 1, c: 2, l: "NB", exp: "Đột biến lặp đoạn làm cho một đoạn NST được lặp lại một hoặc nhiều lần, tăng số bản sao gene." },
      { q: "Cơ thể có kiểu gene AaBbDd giảm phân bình thường tạo ra tối đa bao nhiêu loại giao tử?", o: ["8 loại", "6 loại", "16 loại", "4 loại"], a: 0, c: 2, l: "TH", exp: "Số loại giao tử = 2^n = 2^3 = 8 loại (do dị hợp 3 cặp phân li độc lập)." },
      { q: "Một cây hoa đỏ tự thụ phấn thu được F1 có tỉ lệ 9 đỏ : 7 trắng. Tính trạng màu hoa di truyền theo quy luật nào?", o: ["Phân li độc lập của hai cặp gene", "Tương tác bổ sung của hai cặp gene", "Tương tác cộng gộp giữa nhiều gene", "Tác động đa hiệu của một cặp gene"], a: 1, c: 2, l: "TH", exp: "Tỉ lệ 9 : 7 ở F1 là biến dạng đặc trưng của tương tác bổ sung (A-B-: đỏ; A-bb, aaB-, aabb: trắng)." },
      { q: "Phép lai P: AB/ab (hoán vị f = 20%) x ab/ab thu được ở F1 tỉ lệ kiểu hình đồng hợp lặn ab/ab là bao nhiêu?", o: ["10%", "20%", "50%", "40%"], a: 3, c: 2, l: "VD", exp: "Cơ thể dị hợp đều AB/ab tạo giao tử liên kết ab = (1 - f)/2 = 40%; cơ thể ab/ab cho 100% ab => tỉ lệ ab/ab = 40% x 100% = 40%." },
      { q: "Ở người, bệnh mù màu đỏ - xanh lục do allele lặn a nằm trên vùng không tương đồng của NST X quy định. Một người mẹ bình thường sinh con trai bị mù màu. Kiểu gene của người mẹ chắc chắn là:", o: ["XAXa", "XaXa", "XAY", "XAXA"], a: 0, c: 2, l: "TH", exp: "Con trai nhận NST Y từ bố và nhận Xa từ mẹ; mẹ có kiểu hình bình thường nên kiểu gene của mẹ phải là XAXa." },
      { q: "Dạng đột biến số lượng NST nào thường làm tăng kích thước cơ quan sinh dưỡng và tăng sức chống chịu ở thực vật?", o: ["Đột biến chuyển đoạn nhỏ NST", "Đột biến mất đoạn nhiễm sắc thể", "Đột biến lệch bội thể một (2n − 1)", "Đột biến đa bội (tam bội, tứ bội)"], a: 3, c: 2, l: "NB", exp: "Đa bội thể có tế bào to, cơ quan sinh dưỡng to, phát triển mạnh và chống chịu tốt." },
      { q: "Hiện tượng di truyền qua tế bào chất (di truyền ngoài nhân) do gene nằm ở bào quan nào sau đây chi phối?", o: ["Lưới nội chất và ribosome", "Không bào", "Bộ máy Golgi", "Ti thể và lục lạp"], a: 3, c: 2, l: "NB", exp: "Gene ngoài nhân nằm trong phân tử DNA dạng vòng ở ti thể hoặc lục lạp, di truyền theo dòng mẹ." },

      // Ch 3
      { q: "Một quần thể tự thụ phấn có thành phần kiểu gene ở P là 100% Aa. Sau 2 thế hệ tự thụ phấn (F2), tỉ lệ kiểu gene đồng hợp lặn aa là bao nhiêu?", o: ["25%", "37,5%", "12,5%", "50%"], a: 1, c: 3, l: "VD", exp: "Tỉ lệ Aa ở F2 = (1/2)^2 = 1/4 = 0,25 => Tỉ lệ aa = (1 - 0,25)/2 = 0,375 = 37,5%." },
      { q: "Định luật Hardy - Weinberg phản ánh trạng thái nào của quần thể ngẫu phối?", o: ["Tần số allele và kiểu gene ổn định qua các thế hệ", "Tỉ lệ cá thể dị hợp tử luôn tiến dần tới 100%", "Kích thước quần thể luôn tăng đôi sau mỗi thế hệ", "Allele trội dần loại bỏ hoàn toàn allele lặn"], a: 0, c: 3, l: "NB", exp: "Định luật H-W nêu rõ tần số allele và thành phần kiểu gene của quần thể ngẫu phối cân bằng qua các thế hệ." },
      { q: "Quần thể nào sau đây ĐÃ ĐẠT cân bằng di truyền theo định luật Hardy - Weinberg?", o: ["0,6 AA : 0,1 Aa : 0,3 aa", "0,4 AA : 0,2 Aa : 0,4 aa", "0,8 AA : 0,0 Aa : 0,2 aa", "0,25 AA : 0,50 Aa : 0,25 aa"], a: 3, c: 3, l: "TH", exp: "Quần thể 0,25 AA : 0,5 Aa : 0,25 aa có p = 0,5, q = 0,5 và thỏa mãn p^2 = 0,25; 2pq = 0,5; q^2 = 0,25." },
      { q: "Trong phương pháp nghiên cứu phả hệ ở người, kí hiệu hình vuông màu đen thường biểu thị điều gì?", o: ["Người nam bình thường không mắc bệnh", "Người nữ biểu hiện bệnh đang xét", "Người nam biểu hiện bệnh đang xét", "Người nữ bình thường không mắc bệnh"], a: 2, c: 3, l: "NB", exp: "Hình vuông: nam, hình tròn: nữ; tô màu đen: biểu hiện tính trạng hoặc mắc bệnh đang xét." },
      { q: "Liệu pháp gene trong y học hiện đại nhằm mục đích chính là:", o: ["Tạo ra hàng loạt cá thể biến đổi gene ở người", "Đưa gene lành thay thế hoặc sửa chữa gene gây bệnh", "Làm tăng tần số đột biến tại các tế bào ung thư", "Ức chế hoàn toàn hoạt động hệ miễn dịch cơ thể"], a: 1, c: 3, l: "NB", exp: "Liệu pháp gene là kĩ thuật đưa gene lành vào tế bào thay thế gene bệnh nhằm khắc phục nguyên nhân di truyền gốc rễ." },
      { q: "Bệnh di truyền nào ở người do đột biến cấu trúc nhiễm sắc thể (mất một đoạn ngắn ở nhánh ngắn của NST số 5) gây ra?", o: ["Hội chứng tiếng mèo kêu (5p−)", "Hội chứng Klinefelter (XXY)", "Hội chứng Turner (monosomy XO)", "Hội chứng Down (thể ba cặp 21)"], a: 0, c: 3, l: "TH", exp: "Mất đoạn nhánh ngắn NST số 5 gây hội chứng tiếng mèo kêu (khóc the thé, chậm phát triển trí tuệ)." },
      { q: "Bệnh phenylketonuria (PKU) ở người do rối loạn chuyển hóa amino acid phenylalanine. Biện pháp điều trị hiệu quả giúp trẻ phát triển trí tuệ bình thường là:", o: ["Tiêm hormone tăng trưởng liên tục ở tuổi thiếu nhi", "Phẫu thuật cắt bỏ vùng vỏ não tích tụ độc chất", "Chiếu xạ tia tử ngoại liều thấp lên tế bào gan", "Ăn kiêng giảm tối đa phenylalanine ngay từ nhỏ"], a: 3, c: 3, l: "TH", exp: "Ăn kiêng thức ăn chứa nhiều phenylalanine giúp ngăn tích lũy phenylalanine đầu độc tế bào não của trẻ." },
      { q: "Một gia đình có bố mẹ đều có nhóm máu A sinh ra con gái có nhóm máu O. Kiểu gene của bố mẹ là:", o: ["IAIO x IOIO", "IAIO x IAIO", "IAIA x IAIA", "IAIA x IAIO"], a: 1, c: 3, l: "TH", exp: "Con máu O có kiểu gene IOIO phải nhận 1 allele IO từ bố và 1 allele IO từ mẹ => Bố mẹ đều dị hợp IAIO." }
    ];

    mcq_data.forEach((item, idx) => {
      extra_mcq_12.push({
        id: `hk1_mcq_x${String(idx + 1).padStart(2, '0')}`,
        chapter: item.c,
        level: item.l,
        question: item.q,
        options: item.o,
        answer: item.a,
        explanation: item.exp
      });
    });

    const extra_tf_12 = [
      {
        id: 'hk1_tf_x01', chapter: 1, level: 'TH',
        question: 'Về cơ chế điều hòa biểu hiện gene ở operon Lac tại vi khuẩn E. coli. Mỗi phát biểu sau Đúng hay Sai?',
        statements: [
          { text: 'a) Gene điều hòa lacI không nằm trong cấu trúc của operon Lac nhưng đóng vai trò tổng hợp protein ức chế.', answer: true, explain: 'Đúng. Gene lacI nằm phía trước promoter của operon Lac và mã hóa protein ức chế.' },
          { text: 'b) Khi môi trường không có lactose, protein ức chế gắn vào vùng khởi động (P) làm RNA polymerase không bám vào được.', answer: false, explain: 'Sai. Protein ức chế bám vào vùng vận hành (O), không phải vùng P.' },
          { text: 'c) Allolactose (chất cảm ứng) liên kết với protein ức chế làm biến đổi cấu hình không gian khiến nó tách khỏi operator.', answer: true, explain: 'Đúng. Khiến vùng O được giải phóng.' },
          { text: 'd) Ba gene cấu trúc lacZ, lacY, lacA được phiên mã chung tạo thành một phân tử polycistronic mRNA duy nhất.', answer: true, explain: 'Đúng ở sinh vật nhân sơ operon tạo một chuỗi mRNA chung.' }
        ]
      },
      {
        id: 'hk1_tf_x02', chapter: 1, level: 'VD',
        question: 'Xét quá trình dịch mã tổng hợp protein ở sinh vật nhân thực. Các nhận định sau Đúng hay Sai?',
        statements: [
          { text: 'a) Ribosome trượt trên phân tử mRNA theo chiều từ 5\' đến 3\'.', answer: true, explain: 'Đúng. Quá trình dịch mã đọc các codon theo chiều 5\' → 3\' trên mRNA.' },
          { text: 'b) Phức hợp tRNA mang amino acid đầu tiên tiến vào vị trí nhận diện ở bộ ba kết thúc.', answer: false, explain: 'Sai. Tiến vào khớp với bộ ba mở đầu 5\'-AUG-3\'.' },
          { text: 'c) Trên một phân tử mRNA có thể có nhiều ribosome cùng trượt (polyribosome) giúp tăng hiệu suất tổng hợp cùng một loại protein.', answer: true, explain: 'Đúng.' },
          { text: 'd) Khi ribosome gặp một trong ba codon UAA, UAG, UGA thì quá trình dịch mã chấm dứt.', answer: true, explain: 'Đúng. Đây là các tín hiệu kết thúc dịch mã.' }
        ]
      },
      {
        id: 'hk1_tf_x03', chapter: 2, level: 'TH',
        question: 'Khi phân tích cấu trúc và chức năng của nhiễm sắc thể trong tế bào nhân thực. Mỗi phát biểu sau Đúng hay Sai?',
        statements: [
          { text: 'a) Tâm động là vị trí để thoi phân bào đính vào giúp nhiễm sắc thể phân li về hai cực tế bào trong phân bào.', answer: true, explain: 'Đúng.' },
          { text: 'b) Vùng đầu mút (telomere) có chức năng bảo vệ đầu mút NST và ngăn cản các NST dính vào nhau.', answer: true, explain: 'Đúng.' },
          { text: 'c) Mỗi nucleosome gồm lõi 8 phân tử histone được quấn bởi khoảng 200 cặp nucleotide.', answer: false, explain: 'Sai. DNA quấn quanh lõi 8 phân tử histone dài khoảng 146–147 cặp nucleotide.' },
          { text: 'd) Nhiễm sắc thể luôn giữ trạng thái xoắn cực đại từ kì trung gian đến hết kì cuối của phân bào.', answer: false, explain: 'Sai. Ở kì trung gian NST dãn xoắn để nhân đôi và phiên mã; chỉ co xoắn cực đại ở kì giữa.' }
        ]
      },
      {
        id: 'hk1_tf_x04', chapter: 2, level: 'VD',
        question: 'Ở một loài thực vật lưỡng bội 2n = 24. Các nhận định sau về các dạng đột biến số lượng NST Đúng hay Sai?',
        statements: [
          { text: 'a) Thể ba (2n + 1) của loài này có số lượng nhiễm sắc thể trong tế bào sinh dưỡng là 26.', answer: false, explain: 'Sai. Với 2n = 24, thể ba (2n + 1) có 25 NST.' },
          { text: 'b) Thể một (2n - 1) của loài này có số lượng nhiễm sắc thể trong tế bào sinh dưỡng là 22.', answer: false, explain: 'Sai. 2n - 1 = 24 - 1 = 23 NST.' },
          { text: 'c) Thể tam bội (3n) của loài này có 30 nhiễm sắc thể và thường hữu thụ cao.', answer: false, explain: 'Sai. Với 2n = 24, thể tam bội (3n) có 36 NST và thường bất thụ.' },
          { text: 'd) Thể tứ bội (4n) của loài này có 48 nhiễm sắc thể trong tế bào sinh dưỡng.', answer: true, explain: 'Đúng. 4n = 48.' }
        ]
      },
      {
        id: 'hk1_tf_x05', chapter: 2, level: 'VD',
        question: 'Xét phép lai P: Dd x Dd (phân li độc lập, D trội hoàn toàn so với d). Các phát biểu sau Đúng hay Sai?',
        statements: [
          { text: 'a) Tỉ lệ kiểu gene ở thế hệ F1 là 1 DD : 2 Dd : 1 dd.', answer: true, explain: 'Đúng.' },
          { text: 'b) Tỉ lệ kiểu hình ở F1 biểu hiện 3 trội : 1 lặn.', answer: true, explain: 'Đúng. Phép lai Dd × Dd cho 3 D- : 1 dd.' },
          { text: 'c) Trong số các cá thể mang kiểu hình trội ở F1, cá thể có kiểu gene dị hợp chiếm tỉ lệ 2/3.', answer: true, explain: 'Đúng. Dd / (DD + Dd) = 2/3.' },
          { text: 'd) Cho các cây F1 ngẫu phối tự do, cấu trúc di truyền thế hệ F2 sẽ thay đổi hoàn toàn so với F1.', answer: false, explain: 'Sai. Quần thể F1 đã cân bằng di truyền nên F2 có cấu trúc giống hệt F1.' }
        ]
      },
      {
        id: 'hk1_tf_x06', chapter: 3, level: 'TH',
        question: 'Về các đặc trưng di truyền của quần thể ngẫu phối cân bằng di truyền. Mỗi nhận định sau Đúng hay Sai?',
        statements: [
          { text: 'a) Tần số của mỗi allele bằng tỉ lệ giữa số lượng allele đó trên tổng số allele của locus trong quần thể.', answer: true, explain: 'Đúng.' },
          { text: 'b) Quần thể cân bằng Hardy - Weinberg có cấu trúc di truyền p² AA + 2pq Aa + q² aa = 1.', answer: true, explain: 'Đúng.' },
          { text: 'c) Trong quần thể cân bằng, tần số kiểu gene dị hợp Aa luôn luôn lớn hơn tổng tần số hai kiểu gene đồng hợp AA + aa.', answer: false, explain: 'Sai. 2pq tối đa chỉ bằng 0,5 (khi p = q = 0,5); nếu p lệch nhiều thì 2pq nhỏ hơn AA + aa.' },
          { text: 'd) Quần thể tự thụ phấn liên tiếp qua nhiều thế hệ sẽ có xu hướng tiến dần đến trạng thái cân bằng Hardy - Weinberg.', answer: false, explain: 'Sai. Tự phối làm dị hợp giảm dần về 0, không duy trì cân bằng H-W.' }
        ]
      },
      {
        id: 'hk1_tf_x07', chapter: 3, level: 'VD',
        question: 'Khi phân tích một sơ đồ phả hệ ghi nhận bệnh di truyền qua 3 thế hệ ở một dòng họ. Nhận định nào Đúng, nhận định nào Sai?',
        statements: [
          { text: 'a) Bố mẹ bình thường sinh con bị bệnh chứng tỏ bệnh do allele lặn quy định.', answer: true, explain: 'Đúng. Bố mẹ mang allele lặn ẩn trong kiểu gene dị hợp.' },
          { text: 'b) Nếu bệnh do allele lặn trên NST X quy định, người con gái bị bệnh thì người bố chắc chắn cũng bị bệnh.', answer: true, explain: 'Đúng. Con gái XaXa phải nhận 1 Xa từ bố nên bố có kiểu gene XaY (bị bệnh).' },
          { text: 'c) Bệnh do gene trên vùng không tương đồng của NST Y chỉ biểu hiện ở nữ giới và di truyền từ mẹ.', answer: false, explain: 'Sai. Gene trên vùng không tương đồng của Y chỉ có ở nam và di truyền thẳng từ bố cho con trai.' },
          { text: 'd) Phả hệ không thể giúp dự báo xác suất sinh con mắc bệnh cho các cặp vợ chồng trong tương lai.', answer: false, explain: 'Sai. Tư vấn di truyền sử dụng phả hệ chính để tính xác suất rủi ro cho thế hệ sau.' }
        ]
      },
      {
        id: 'hk1_tf_x08', chapter: 1, level: 'VD',
        question: 'Khi so sánh cấu trúc và chức năng của các loại RNA trong tế bào. Mỗi phát biểu sau Đúng hay Sai?',
        statements: [
          { text: 'a) mRNA đóng vai trò khuôn mẫu mang thông tin trực tiếp để tổng hợp chuỗi polypeptide.', answer: true, explain: 'Đúng.' },
          { text: 'b) tRNA mang codon khớp trực tiếp với DNA trong nhân để tổng hợp protein.', answer: false, explain: 'Sai. tRNA mang bộ ba đối mã (anticodon) khớp với codon trên mRNA tại ribosome.' },
          { text: 'c) Phân tử rRNA cùng với các protein cấu tạo nên ribosome.', answer: true, explain: 'Đúng.' },
          { text: 'd) Cả ba loại RNA đều có cấu trúc xoắn kép hai mạch giống như phân tử DNA.', answer: false, explain: 'Sai. Cả 3 loại RNA đều là chuỗi đơn một mạch polynucleotide.' }
        ]
      }
    ];

    const extra_short_12 = [
      { id: 'hk1_sa_x01', chapter: 1, question: 'Một phân tử mRNA có 900 nucleotide. Về mặt lí thuyết, phân tử mRNA này mang tối đa bao nhiêu bộ ba (codon)?', answer: 300, tolerance: 0, explanation: 'Mỗi codon gồm 3 nucleotide => 900 / 3 = 300 codon.' },
      { id: 'hk1_sa_x02', chapter: 1, question: 'Một phân tử DNA mạch kép dài 408 nm. Biết mỗi chu kì xoắn gồm 10 cặp nucleotide và dài 3,4 nm. Phân tử DNA này có bao nhiêu chu kì xoắn?', answer: 120, tolerance: 0, explanation: 'Số chu kì xoắn C = 408 / 3,4 = 120 chu kì.' },
      { id: 'hk1_sa_x03', chapter: 2, question: 'Một cơ thể thực vật có bộ NST 2n = 18. Số lượng NST trong một tế bào sinh dưỡng ở thể bốn (2n + 2) của loài này là bao nhiêu?', answer: 20, tolerance: 0, explanation: '2n + 2 = 18 + 2 = 20 NST.' },
      { id: 'hk1_sa_x04', chapter: 2, question: 'Cho phép lai P: AaBb x aabb. Tỉ lệ cá thể có kiểu hình mang 1 tính trạng trội và 1 tính trạng lặn ở đời F1 là bao nhiêu phần trăm?', answer: 50, tolerance: 0.1, explanation: 'Đời con cho 1/4 A-B- : 1/4 A-bb : 1/4 aaB- : 1/4 aabb. Kiểu hình 1 trội 1 lặn (A-bb + aaB-) = 1/4 + 1/4 = 1/2 = 50%.' },
      { id: 'hk1_sa_x05', chapter: 2, question: 'Một tế bào sinh tinh có kiểu gene AB/ab giảm phân có xảy ra hoán vị gene tạo ra 4 tinh trùng. Tối đa có bao nhiêu loại tinh trùng khác nhau được tạo ra từ tế bào này?', answer: 4, tolerance: 0, explanation: '1 tế bào sinh tinh hoán vị tạo 4 tinh trùng với 4 loại giao tử: AB, ab, Ab, aB.' },
      { id: 'hk1_sa_x06', chapter: 3, question: 'Một quần thể cân bằng di truyền có tần số allele a là q = 0,3. Tần số kiểu gene đồng hợp trội AA trong quần thể này bằng bao nhiêu (viết dưới dạng số thập phân)?', answer: 0.49, tolerance: 0.005, explanation: 'p = 1 - 0,3 = 0,7 => Tỉ lệ AA = p^2 = 0,7^2 = 0,49.' },
      { id: 'hk1_sa_x07', chapter: 3, question: 'Quần thể thực vật ban đầu P có 100% Aa. Sau 4 thế hệ tự thụ phấn liên tiếp (F4), tỉ lệ kiểu gene dị hợp Aa còn lại là bao nhiêu phần trăm?', answer: 6.25, tolerance: 0.01, explanation: 'Aa ở F4 = (1/2)^4 = 1/16 = 0,0625 = 6,25%.' },
      { id: 'hk1_sa_x08', chapter: 1, question: 'Một gene có 1200 cặp nucleotide (tức 2400 Nu), trong đó số nucleotide loại A = 400. Số liên kết hydrogen của gene này là bao nhiêu?', answer: 3200, tolerance: 1, explanation: 'Ta có A = T = 400 => G = C = 1200 - 400 = 800. H = 2A + 3G = 2x400 + 3x800 = 800 + 2400 = 3200.' }
    ];

    extra_mcq_12.forEach(q => { if (!B12.mcq.some(x => x.id === q.id)) B12.mcq.push(q); });
    extra_tf_12.forEach(q => { if (!B12.tf.some(x => x.id === q.id)) B12.tf.push(q); });
    extra_short_12.forEach(q => { if (!B12.short.some(x => x.id === q.id)) B12.short.push(q); });
  }

  // === BỔ SUNG CÂU HỎI KHỐI 10 (72 câu: 44 mcq, 14 tf, 14 short) ===
  const B10 = window.HK1_BANK_10;
  if (B10 && Array.isArray(B10.mcq)) {
    const extra_mcq_10 = [];
    const g10_raw = [
      // Ch 1 (15 câu)
      { q: "Nguyên tố nào sau đây là nguyên tố vi lượng cần thiết cho cơ thể sinh vật?", o: ["Carbon (C)", "Nitrogen (N)", "Hydrogen (H)", "Iron (Fe)"], a: 3, c: 1, l: "NB", exp: "Fe là nguyên tố vi lượng (chiếm < 0,01% khối lượng chất sống), tham gia cấu tạo hemoglobin." },
      { q: "Liên kết hóa học chủ yếu liên kết các phân tử nước với nhau tạo nên sức căng bề mặt là:", o: ["Liên kết kim loại", "Liên kết cộng hóa trị", "Liên kết ion", "Liên kết hydrogen"], a: 3, c: 1, l: "NB", exp: "Liên kết hydrogen giữa nguyên tử H tích điện dương của phân tử nước này với O tích điện âm của phân tử nước kia." },
      { q: "Loại đường nào sau đây là thành phần cấu tạo nên thành tế bào của thực vật?", o: ["Sucrose", "Chitin", "Glycogen", "Cellulose"], a: 3, c: 1, l: "NB", exp: "Cellulose là polymer của glucose liên kết dạng sợi bền chắc cấu tạo thành tế bào thực vật." },
      { q: "Chất nào sau đây đóng vai trò là chất dự trữ carbohydrate chính trong cơ thể động vật và nấm?", o: ["Glycogen", "Glucose", "Tinh bột", "Maltose"], a: 0, c: 1, l: "NB", exp: "Glycogen là dạng dự trữ glucose chủ yếu trong gan và cơ ở động vật." },
      { q: "Loại lipid nào sau đây là thành phần chủ yếu tạo nên lớp màng kép của màng sinh chất?", o: ["Mỡ động vật", "Phospholipid", "Sáp", "Dầu thực vật"], a: 1, c: 1, l: "NB", exp: "Phospholipid có đầu ưa nước và 2 đuôi kị nước sắp xếp thành lớp kép tạo khung màng tế bào." },
      { q: "Đơn phân cấu tạo nên phân tử protein là:", o: ["Amino acid", "Fatty acid", "Glucose", "Nucleotide"], a: 0, c: 1, l: "NB", exp: "Protein là đại phân tử được cấu tạo từ 20 loại amino acid liên kết bằng liên kết peptide." },
      { q: "Cấu trúc bậc mấy của protein được hình thành bởi chuỗi polypeptide cuộn xoắn alpha hoặc gấp nếp beta nhờ liên kết hydrogen?", o: ["Bậc 2", "Bậc 4", "Bậc 3", "Bậc 1"], a: 0, c: 1, l: "NB", exp: "Cấu trúc bậc 2 là sự cuộn xoắn lò xo alpha hoặc gấp nếp beta cục bộ nhờ liên kết hydrogen." },
      { q: "Hiện tượng protein bị mất cấu hình không gian ba chiều khi gặp nhiệt độ cao hoặc pH bất lợi được gọi là:", o: ["Hiện tượng trương nước", "Hiện tượng tái tổ hợp", "Hiện tượng biến tính", "Hiện tượng phân giải"], a: 2, c: 1, l: "NB", exp: "Biến tính protein làm đứt gãy các liên kết yếu duy trì cấu trúc không gian, làm mất hoạt tính sinh học." },
      { q: "Phân tử RNA khác phân tử DNA ở đặc điểm nào sau đây?", o: ["Luôn có cấu trúc hai mạch xoắn kép song song", "Chứa đường deoxyribose", "Có chứa base uracil (U) thay vì thymine (T)", "Chứa liên kết peptide"], a: 2, c: 1, l: "NB", exp: "RNA chứa đường ribose và base uracil (U) thay cho thymine (T) của DNA." },
      { q: "Loại nucleotide nào sau đây KHÔNG có trong cấu tạo của phân tử DNA?", o: ["Thymine (T)", "Uracil (U)", "Guanine (G)", "Adenine (A)"], a: 1, c: 1, l: "NB", exp: "Uracil (U) chỉ có trong RNA, DNA chứa 4 loại: A, T, G, C." },
      { q: "Chất nào sau đây là steroid có vai trò điều hòa tính lỏng của màng tế bào động vật?", o: ["Hemoglobin", "Insulin", "Cholesterol", "Triglyceride"], a: 2, c: 1, l: "TH", exp: "Cholesterol xen kẽ trong màng sinh chất tế bào động vật giúp ổn định tính lỏng linh hoạt của màng." },
      { q: "Để nhận biết sự có mặt của tinh bột trong dung dịch mẫu, người ta sử dụng thuốc thử nào sau đây?", o: ["Ethanol 90 độ", "Thuốc thử Benedict", "Dung dịch Lugol (Iodine)", "Dung dịch Biuret"], a: 2, c: 1, l: "NB", exp: "Iodine tạo phức màu xanh tím đặc trưng với phân tử tinh bột." },
      { q: "Thuốc thử Biuret (chứa CuSO4 trong kiềm) đổi sang màu tím khi phản ứng với chất nào sau đây?", o: ["Glucose", "Lipid", "Tinh bột", "Protein"], a: 3, c: 1, l: "NB", exp: "Cu2+ tạo phức chất màu tím với các liên kết peptide trong protein." },
      { q: "Nguyên tố khoáng nào sau đây là thành phần cấu tạo trung tâm của phân tử diệp lục (chlorophyll)?", o: ["Calcium (Ca)", "Zinc (Zn)", "Magnesium (Mg)", "Iron (Fe)"], a: 2, c: 1, l: "NB", exp: "Ion Mg2+ nằm ở nhân vòng porphyrin của phân tử diệp lục." },
      { q: "Tỉ lệ phần trăm khối lượng nước chiếm trong một tế bào sống điển hình là khoảng:", o: ["30 - 40%", "99 - 100%", "10 - 20%", "70 - 85%"], a: 3, c: 1, l: "NB", exp: "Nước chiếm khoảng 70 - 85% khối lượng tế bào sống." },

      // Ch 2 (15 câu)
      { q: "Tế bào nhân sơ khác tế bào nhân thực ở đặc điểm nào sau đây?", o: ["Không có màng sinh chất bao ngoài", "Chưa có màng nhân hoàn chỉnh", "Không có dịch tế bào chất", "Không có vật chất di truyền DNA"], a: 1, c: 2, l: "NB", exp: "Nhân sơ (Prokaryote) có vùng nhân trần chưa có màng nhân bao bọc." },
      { q: "Kích thước nhỏ của tế bào vi khuẩn đem lại ưu thế sinh học nào sau đây?", o: ["Giảm tốc độ sinh trưởng khi môi trường biến đổi", "Dễ dàng tránh được sự tấn công của bạch cầu", "Chứa nhiều bộ máy Golgi và màng nội chất hơn", "Tỉ lệ S/V lớn, trao đổi chất và phân chia nhanh"], a: 3, c: 2, l: "TH", exp: "Tỉ lệ S/V lớn giúp khuếch tán chất dinh dưỡng nhanh vào toàn bộ thể tích tế bào." },
      { q: "Bào quan nào sau đây có chức năng tổng hợp protein cho tế bào?", o: ["Lysosome", "Ribosome", "Không bào", "Ti thể"], a: 1, c: 2, l: "NB", exp: "Ribosome là nơi diễn ra quá trình dịch mã tổng hợp protein." },
      { q: "Bào quan nào được ví như 'nhà máy năng lượng' của tế bào nhân thực?", o: ["Ti thể", "Lục lạp", "Lysosome", "Lưới nội chất"], a: 0, c: 2, l: "NB", exp: "Ti thể phân giải chất hữu cơ giải phóng năng lượng ATP cung cấp cho mọi hoạt động sống." },
      { q: "Bào quan nào sau đây chỉ có ở tế bào thực vật quang hợp mà không có ở tế bào động vật?", o: ["Ribosome", "Lưới nội chất hạt", "Ti thể", "Lục lạp"], a: 3, c: 2, l: "NB", exp: "Lục lạp chứa diệp lục quang hợp có ở thực vật và tảo, không có ở động vật." },
      { q: "Lưới nội chất hạt có đặc điểm cấu tạo nào sau đây?", o: ["Có các hạt ribosome gắn trên bề mặt màng", "Gồm các túi dẹt xếp chồng tách rời nhau", "Có nhiều enzyme phân hủy", "Có màng kép"], a: 0, c: 2, l: "NB", exp: "Lưới nội chất hạt có các hạt ribosome đính trên mặt ngoài màng." },
      { q: "Bào quan nào chứa enzyme thủy phân tham gia tiêu hóa nội bào và phân hủy các bào quan già cỗi bị tổn thương?", o: ["Peroxisome", "Lưới nội chất trơn", "Lysosome", "Ribosome"], a: 2, c: 2, l: "NB", exp: "Lysosome là túi chứa enzyme tiêu hóa thủy phân các đại phân tử và tế bào già." },
      { q: "Khi cho tế bào hồng cầu người vào nước cất (môi trường nhược trương), hiện tượng gì sẽ xảy ra?", o: ["Tế bào hình thành vách cellulose", "Tế bào giữ nguyên hình dạng bình thường", "Tế bào bị co lại do mất nước", "Tế bào hút nước trương to và bị vỡ (tan máu)"], a: 3, c: 2, l: "TH", exp: "Hồng cầu không có thành tế bào nên trong môi trường nhược trương nước tràn vào làm vỡ tế bào." },
      { q: "Khi đặt tế bào thực vật vào dung dịch muối ưu trương nồng độ cao, hiện tượng quan sát được dưới kính hiển vi là:", o: ["Thành cellulose bên ngoài tự phân hủy hoàn toàn", "Tế bào hút nước trương phồng lên rồi bị vỡ tung", "Chất nguyên sinh co rút khỏi thành (co nguyên sinh)", "Các hạt lục lạp bên trong phân chia liên tục"], a: 2, c: 2, l: "TH", exp: "Nước từ không bào thoát ra ngoài làm màng sinh chất và chất nguyên sinh tách khỏi thành cellulose." },
      { q: "Hình thức vận chuyển chất qua màng ngược chiều gradient nồng độ và tiêu tốn năng lượng ATP là:", o: ["Vận chuyển chủ động tốn ATP", "Khuếch tán tăng cường qua kênh", "Thẩm thấu của phân tử nước", "Khuếch tán đơn giản qua màng"], a: 0, c: 2, l: "NB", exp: "Vận chuyển chủ động bơm chất từ nơi nồng độ thấp sang nồng độ cao cần ATP." },
      { q: "Sự khuếch tán của các phân tử nước qua màng bán thấm được gọi là:", o: ["Xuất bào", "Thẩm thấu", "Ẩm bào", "Thực bào"], a: 1, c: 2, l: "NB", exp: "Thẩm thấu là hiện tượng khuếch tán của dung môi (nước) qua màng bán thấm." },
      { q: "Khung xương tế bào ở sinh vật nhân thực được cấu tạo từ các thành phần nào sau đây?", o: ["Sợi cellulose và hợp chất pectin", "Chuỗi polynucleotide DNA và RNA", "Vi ống, vi sợi và sợi trung gian", "Lớp kép phân tử phospholipid màng"], a: 2, c: 2, l: "NB", exp: "Khung xương tế bào gồm hệ thống vi ống, vi sợi và sợi trung gian duy trì hình dạng tế bào." },
      { q: "Chất nào sau đây có thể khuếch tán trực tiếp qua lớp kép phospholipid của màng sinh chất mà không cần kênh protein?", o: ["Glucose", "Ion Na+", "Khí CO2 và O2", "Amino acid"], a: 2, c: 2, l: "TH", exp: "Các phân tử nhỏ, không phân cực tan trong lipid như O2, CO2 khuếch tán trực tiếp qua lớp kép phospholipid." },
      { q: "Thành phần tế bào nào sau đây có mặt ở cả tế bào vi khuẩn, tế bào nấm, tế bào thực vật và tế bào động vật?", o: ["Thành tế bào", "Lục lạp", "Lưới nội chất", "Màng sinh chất"], a: 3, c: 2, l: "NB", exp: "Màng sinh chất là thành phần bắt buộc có ở mọi tế bào sống." },
      { q: "Hiện tượng tế bào nuốt các phân tử dịch lỏng ngoại bào bằng cách lõm màng sinh chất tạo bóng đưa vào trong gọi là:", o: ["Thực bào", "Ẩm bào", "Xuất bào", "Thẩm thấu"], a: 1, c: 2, l: "NB", exp: "Ẩm bào là quá trình tế bào hấp thu các giọt dịch lỏng ngoại bào." },

      // Ch 3 (14 câu)
      { q: "ATP được gọi là 'đồng tiền năng lượng' của tế bào vì lý do nào sau đây?", o: ["Chứa liên kết cao năng dễ thủy phân cấp năng lượng", "Không bao giờ bị phân giải khi tế bào nghỉ ngơi", "Có cấu trúc bền vững hầu như không bị phá vỡ", "Được tích trữ với số lượng rất lớn trong tế bào"], a: 0, c: 3, l: "TH", exp: "Hai liên kết cao năng giữa các nhóm phosphate của ATP dễ đứt gãy giải phóng năng lượng cho phản ứng sinh hóa." },
      { q: "Enzyme có bản chất hóa học chủ yếu là:", o: ["Lipid", "Nucleic acid", "Protein", "Carbohydrate"], a: 2, c: 3, l: "NB", exp: "Hầu hết các enzyme là protein xúc tác sinh học (một số ít là RNA xúc tác - ribozyme)." },
      { q: "Trung tâm hoạt động của một enzyme là vị trí:", o: ["Gắn đặc hiệu cơ chất để xúc tác phản ứng", "Gắn cố định các lớp phospholipid màng", "Luôn bị biến tính trước tiên khi nhiệt độ hạ", "Trực tiếp tổng hợp ATP từ đường glucose"], a: 0, c: 3, l: "NB", exp: "Trung tâm hoạt động có cấu hình không gian khớp đặc hiệu với cơ chất tương ứng." },
      { q: "Khi nhiệt độ môi trường tăng vượt quá nhiệt độ tối ưu của enzyme, tốc độ phản ứng sẽ:", o: ["Tăng gấp đôi sau mỗi 10°C tăng thêm", "Giảm mạnh do enzyme bị biến tính nhiệt", "Giữ nguyên không đổi so với nhiệt độ tối ưu", "Tăng mãi liên tục không giới hạn tốc độ"], a: 1, c: 3, l: "TH", exp: "Nhiệt độ quá cao phá vỡ liên kết hydrogen làm biến tính protein enzyme." },
      { q: "Quá trình phân giải hiếu khí một phân tử glucose ở tế bào nhân thực gồm 3 giai đoạn theo trình tự nào?", o: ["Đường phân -> Chuỗi truyền electron -> Chu trình Krebs", "Đường phân -> Chu trình Krebs -> Chuỗi truyền electron", "Chuỗi truyền electron -> Đường phân -> Chu trình Krebs", "Chu trình Krebs -> Đường phân -> Chuỗi truyền electron"], a: 1, c: 3, l: "NB", exp: "Trình tự: (1) Đường phân ở bào tương -> (2) Chu trình Krebs ở chất nền ti thể -> (3) Chuỗi truyền electron ở màng trong ti thể." },
      { q: "Giai đoạn đường phân của hô hấp tế bào diễn ra tại vị trí nào trong tế bào?", o: ["Bào tương (tế bào chất)", "Chất nền ti thể", "Nhân tế bào", "Màng trong ti thể"], a: 0, c: 3, l: "NB", exp: "Đường phân diễn ra trong dịch bào tương của tế bào chất." },
      { q: "Trong hô hấp tế bào, chất nhận electron cuối cùng của chuỗi truyền electron hô hấp là:", o: ["CO2", "Pyruvate", "Glucose", "Oxygen (O2)"], a: 3, c: 3, l: "NB", exp: "O2 là chất nhận electron cuối cùng kết hợp với H+ tạo thành H2O." },
      { q: "Trong quá trình quang hợp ở thực vật, pha sáng diễn ra ở đâu?", o: ["Chất nền stroma của lục lạp", "Màng thylakoid của lục lạp", "Tế bào chất", "Màng ngoài lục lạp"], a: 1, c: 3, l: "NB", exp: "Hệ sắc tố quang hợp và chuỗi truyền electron pha sáng nằm trên màng thylakoid." },
      { q: "Sản phẩm của pha sáng được cung cấp trực tiếp cho chu trình Calvin ở pha tối là:", o: ["ATP và NADPH", "Glucose và O2", "Pyruvate và NADH", "CO2 và H2O"], a: 0, c: 3, l: "TH", exp: "ATP và NADPH sinh ra từ pha sáng cung cấp năng lượng và lực khử để cố định CO2 ở pha tối." },
      { q: "Khí O2 giải phóng trong quang hợp bắt nguồn từ quá trình nào?", o: ["Chu trình Calvin", "Cố định khí CO2", "Quang phân li nước (H2O)", "Phân giải glucose"], a: 2, c: 3, l: "NB", exp: "Quang phân li nước ở xoang thylakoid: 2H2O -> 4H+ + 4e- + O2." },
      { q: "Chu trình Calvin (pha tối) diễn ra tại vị trí nào của lục lạp?", o: ["Màng thylakoid", "Chất nền (stroma)", "Màng kép lục lạp", "Xoang thylakoid"], a: 1, c: 3, l: "NB", exp: "Chu trình Calvin diễn ra trong chất nền stroma chứa đầy đủ các enzyme cố định CO2." },
      { q: "Khi lên men lactic ở vi khuẩn sữa chua, sản phẩm hữu cơ chủ yếu tạo ra là:", o: ["Ethanol", "Acetic acid", "Glucose", "Lactic acid"], a: 3, c: 3, l: "NB", exp: "Lên men lactic chuyển hóa đường thành lactic acid làm sữa chua đông tụ và có vị chua dịu." },
      { q: "Chất nào sau đây là chất ức chế cạnh tranh của enzyme?", o: ["Chất giống cơ chất, cạnh tranh trung tâm hoạt động", "Ion kim loại vi lượng làm tăng hoạt tính enzyme", "Chất gắn vào vùng khác làm đổi cấu hình enzyme", "Phân tử dung môi trung tính như nước cất tinh khiết"], a: 0, c: 3, l: "TH", exp: "Chất ức chế cạnh tranh có cấu hình tương đồng cơ chất và cạnh tranh gắn vào trung tâm hoạt động." },
      { q: "Hệ số hô hấp (RQ) là tỉ số giữa:", o: ["Số phân tử ATP sinh ra / số phân tử NADH", "Thể tích CO2 thải ra / thể tích O2 hấp thụ", "Khối lượng nước tạo thành / glucose tiêu thụ", "Tổng nhiệt lượng tỏa ra / thể tích tế bào"], a: 1, c: 3, l: "NB", exp: "RQ = V(CO2 thải ra) / V(O2 tiêu thụ)." }
    ];

    g10_raw.forEach((item, idx) => {
      extra_mcq_10.push({
        id: `g10_mcq_x${String(idx + 1).padStart(2, '0')}`,
        chapter: item.c,
        level: item.l,
        question: item.q,
        options: item.o,
        answer: item.a,
        explanation: item.exp
      });
    });

    const extra_tf_10 = [
      {
        id: 'g10_tf_x01', chapter: 1, level: 'TH',
        question: 'Khi phân tích cấu trúc và vai trò của các phân tử sinh học trong tế bào sống. Mỗi phát biểu sau Đúng hay Sai?',
        statements: [
          { text: 'a) Glucose, fructose và galactose đều là các loại đường đơn có 6 nguyên tử carbon (hexose).', answer: true, explain: 'Đúng. Cả ba đều là đồng phân đường đơn hexose (C₆H₁₂O₆).' },
          { text: 'b) Cellulose tan rất tốt trong nước và là nguồn năng lượng dự trữ chính của tế bào thực vật.', answer: false, explain: 'Sai. Cellulose không tan trong nước và có chức năng cấu trúc thành tế bào, không phải dự trữ (tinh bột mới là chất dự trữ).' },
          { text: 'c) Phospholipid có cấu trúc lưỡng tính gồm đầu ưa nước và hai đuôi acid béo kị nước.', answer: true, explain: 'Đúng.' },
          { text: 'd) Protein mất hoạt tính sinh học khi cấu trúc không gian ba chiều của nó bị phá vỡ (biến tính).', answer: true, explain: 'Đúng.' }
        ]
      },
      {
        id: 'g10_tf_x02', chapter: 1, level: 'VD',
        question: 'Xét phân tử DNA mạch kép ở tế bào nhân thực. Các phát biểu sau Đúng hay Sai?',
        statements: [
          { text: 'a) Hai mạch đơn polynucleotide liên kết với nhau bằng các liên kết hydrogen theo nguyên tắc bổ sung (A liên kết với T, G liên kết với C).', answer: true, explain: 'Đúng.' },
          { text: 'b) Cặp A - T được nối với nhau bằng 3 liên kết hydrogen, cặp G - C được nối bằng 2 liên kết hydrogen.', answer: false, explain: 'Sai. Cặp A - T có 2 liên kết hydrogen; cặp G - C có 3 liên kết hydrogen.' },
          { text: 'c) Trên một mạch đơn, các nucleotide nối với nhau bằng liên kết cộng hóa trị phosphodiester bền vững.', answer: true, explain: 'Đúng.' },
          { text: 'd) Hai mạch đơn trong chuỗi xoắn kép DNA luôn chạy song song cùng chiều (cả hai đều 5\' -> 3\').', answer: false, explain: 'Sai. Hai mạch đơn DNA chạy song song ngược chiều (đối song: 5\' → 3\' và 3\' → 5\').' }
        ]
      },
      {
        id: 'g10_tf_x03', chapter: 2, level: 'TH',
        question: 'Về đặc điểm cấu tạo của tế bào nhân sơ (vi khuẩn). Mỗi nhận định sau Đúng hay Sai?',
        statements: [
          { text: 'a) Tế bào vi khuẩn không có màng nhân bao bọc vật chất di truyền.', answer: true, explain: 'Đúng. Chỉ có vùng nhân trần.' },
          { text: 'b) Thành tế bào vi khuẩn được cấu tạo chủ yếu từ hợp chất peptidoglycan.', answer: true, explain: 'Đúng. Peptidoglycan là thành phần đặc trưng tạo khung thành tế bào vi khuẩn.' },
          { text: 'c) Tế bào nhân sơ chứa nhiều bào quan có màng bao bọc như ti thể, lục lạp và bộ máy Golgi.', answer: false, explain: 'Sai. Tế bào nhân sơ không có bào quan có màng bọc, chỉ có ribosome 70S.' },
          { text: 'd) Plasmid là các phân tử DNA vòng nhỏ nằm ngoài vùng nhân mang một số gene bổ sung cho vi khuẩn.', answer: true, explain: 'Đúng.' }
        ]
      },
      {
        id: 'g10_tf_x04', chapter: 2, level: 'VD',
        question: 'Khi so sánh tế bào thực vật và tế bào động vật. Mỗi nhận định sau Đúng hay Sai?',
        statements: [
          { text: 'a) Tế bào thực vật có thành tế bào bằng cellulose và không bào trung tâm lớn, tế bào động vật không có.', answer: true, explain: 'Đúng.' },
          { text: 'b) Tế bào động vật có ti thể còn tế bào thực vật hoàn toàn không có ti thể.', answer: false, explain: 'Sai. Cả tế bào thực vật và động vật đều có ti thể để thực hiện hô hấp tế bào.' },
          { text: 'c) Tế bào động vật có lục lạp giúp chúng tự dưỡng quang hợp vào ban ngày.', answer: false, explain: 'Sai. Động vật là sinh vật dị dưỡng, không có lục lạp.' },
          { text: 'd) Cả hai loại tế bào đều có màng sinh chất theo mô hình khảm động.', answer: true, explain: 'Đúng.' }
        ]
      },
      {
        id: 'g10_tf_x05', chapter: 2, level: 'VD',
        question: 'Xét hiện tượng vận chuyển chất qua màng sinh chất. Các phát biểu sau Đúng hay Sai?',
        statements: [
          { text: 'a) Vận chuyển thụ động luôn cần tiêu tốn năng lượng ATP để đưa chất ngược gradient.', answer: false, explain: 'Sai. Vận chuyển thụ động diễn ra thuận gradient nồng độ và không tiêu tốn ATP.' },
          { text: 'b) Bơm Na+ - K+ trên màng tế bào hoạt động theo cơ chế vận chuyển chủ động tiêu tốn ATP.', answer: true, explain: 'Đúng. Bơm 3 Na+ ra ngoài và 2 K+ vào trong ngược nồng độ.' },
          { text: 'c) Khi ngâm cọng rau muống chẻ vào nước muối đặc, cọng rau uốn cong ra ngoài do trương nước.', answer: false, explain: 'Sai. Trong nước muối đặc (ưu trương), tế bào mất nước nên cọng rau mềm nhũn, không trương cong.' },
          { text: 'd) Tế bào vi khuẩn khi đặt vào nước cất sẽ bị nổ vỡ tung tương tự như tế bào hồng cầu người.', answer: false, explain: 'Sai. Tế bào vi khuẩn có thành peptidoglycan bền chắc ngăn cản tế bào bị vỡ khi trương nước.' }
        ]
      },
      {
        id: 'g10_tf_x06', chapter: 3, level: 'TH',
        question: 'Về vai trò và cơ chế tác động của enzyme trong tế bào. Mỗi phát biểu sau Đúng hay Sai?',
        statements: [
          { text: 'a) Enzyme làm tăng tốc độ phản ứng bằng cách làm giảm năng lượng hoạt hóa của phản ứng.', answer: true, explain: 'Đúng.' },
          { text: 'b) Sau phản ứng hóa học, enzyme bị biến đổi thành chất khác và không thể sử dụng lại.', answer: false, explain: 'Sai. Enzyme là chất xúc tác sinh học, không bị biến đổi sau phản ứng và có thể tái sử dụng.' },
          { text: 'c) Mỗi loại enzyme chỉ tác dụng lên một hoặc một số cơ chất nhất định nhờ tính đặc hiệu cao của trung tâm hoạt động.', answer: true, explain: 'Đúng.' },
          { text: 'd) Nồng độ cơ chất càng tăng thì tốc độ phản ứng enzyme tăng mãi không bao giờ đạt mức bão hòa.', answer: false, explain: 'Sai. Khi tất cả trung tâm hoạt động của enzyme đều bão hòa thì tốc độ đạt tối đa Vmax.' }
        ]
      },
      {
        id: 'g10_tf_x07', chapter: 3, level: 'VD',
        question: 'Xét quá trình hô hấp tế bào ở sinh vật nhân thực. Mỗi nhận định sau Đúng hay Sai?',
        statements: [
          { text: 'a) Quá trình đường phân xảy ra ở chất tế bào không cần sự có mặt của oxy.', answer: true, explain: 'Đúng.' },
          { text: 'b) Từ một phân tử glucose qua hô hấp hiếu khí tạo ra khoảng 30 - 32 phân tử ATP.', answer: true, explain: 'Đúng. Hô hấp hiếu khí tạo năng lượng hiệu quả gấp ~15 lần lên men.' },
          { text: 'c) Chu trình Krebs diễn ra ở màng ngoài của ti thể.', answer: false, explain: 'Sai. Diễn ra ở chất nền (matrix) ti thể.' },
          { text: 'd) Trong hô hấp kị khí (lên men), chất nhận electron cuối cùng là một phân tử hữu cơ chứ không phải O2.', answer: true, explain: 'Đúng (VD: pyruvate hoặc acetaldehyde).' }
        ]
      },
      {
        id: 'g10_tf_x08', chapter: 3, level: 'VD',
        question: 'Về mối quan hệ giữa pha sáng và pha tối trong quang hợp ở thực vật. Các phát biểu sau Đúng hay Sai?',
        statements: [
          { text: 'a) Pha sáng chuyển hóa năng lượng ánh sáng thành năng lượng hóa học trong ATP và NADPH.', answer: true, explain: 'Đúng.' },
          { text: 'b) Pha tối (chu trình Calvin) chỉ có thể diễn ra vào ban đêm trong bóng tối hoàn toàn.', answer: false, explain: 'Sai. Pha tối thường diễn ra ban ngày vì phụ thuộc vào nguồn ATP và NADPH tạo ra liên tục từ pha sáng.' },
          { text: 'c) Khí CO2 được hấp thụ ở pha tối qua khí khổng để tạo nên các hợp chất hữu cơ (đường).', answer: true, explain: 'Đúng.' },
          { text: 'd) Nếu không có nước (H2O), pha sáng vẫn diễn ra bình thường nhờ phân giải CO2.', answer: false, explain: 'Sai. Nước là nguồn cung cấp electron và H+ trong quang phân li nước cho pha sáng.' }
        ]
      },
      {
        id: 'g10_tf_x09', chapter: 1, level: 'TH',
        question: 'Về các liên kết hóa học quan trọng trong các phân tử sinh học. Mỗi nhận định sau Đúng hay Sai?',
        statements: [
          { text: 'a) Liên kết peptide nối giữa các đơn phân glucose để tạo phân tử tinh bột.', answer: false, explain: 'Sai. Liên kết peptide nối các amino acid tạo protein; nối glucose là liên kết glycosidic.' },
          { text: 'b) Liên kết glycosidic nối các đơn phân monosaccharide tạo nên phân tử polysaccharide.', answer: true, explain: 'Đúng.' },
          { text: 'c) Liên kết este nối glycerol với các acid béo trong phân tử lipid.', answer: true, explain: 'Đúng.' },
          { text: 'd) Liên kết hydrogen là liên kết cộng hóa trị rất bền vững không thể bị phá vỡ bởi nhiệt độ.', answer: false, explain: 'Sai. Liên kết hydrogen là liên kết yếu tĩnh điện, dễ bị đứt gãy khi tăng nhiệt.' }
        ]
      },
      {
        id: 'g10_tf_x10', chapter: 2, level: 'TH',
        question: 'Về bộ máy Golgi và mạng lưới nội chất trong tế bào nhân thực. Mỗi phát biểu sau Đúng hay Sai?',
        statements: [
          { text: 'a) Lưới nội chất trơn có chức năng chính là tổng hợp lipid, chuyển hóa đường và giải độc cho tế bào.', answer: true, explain: 'Đúng.' },
          { text: 'b) Protein sau khi được tổng hợp ở lưới nội chất hạt sẽ được vận chuyển bằng túi tiết đến bộ máy Golgi.', answer: true, explain: 'Đúng.' },
          { text: 'c) Bộ máy Golgi chỉ thực hiện phân giải DNA và không tham gia đóng gói sản phẩm.', answer: false, explain: 'Sai. Bộ máy Golgi chuyên chế biến, đóng gói và định hướng phân phối protein, lipid.' },
          { text: 'd) Bộ máy Golgi là nơi trực tiếp tổng hợp DNA cho tế bào.', answer: false, explain: 'Sai. DNA được nhân đôi trong nhân tế bào (và ti thể, lục lạp).' }
        ]
      },
      {
        id: 'g10_tf_x11', chapter: 2, level: 'VD',
        question: 'Khi thực hiện thí nghiệm đặt tế bào thực vật vào 3 loại môi trường: ưu trương, đẳng trương và nhược trương. Mỗi nhận định sau Đúng hay Sai?',
        statements: [
          { text: 'a) Trong môi trường đẳng trương, các phân tử nước ngừng hoàn toàn không đi qua màng.', answer: false, explain: 'Sai. Nước vẫn qua lại màng hai chiều nhưng với tốc độ vào và ra bằng nhau.' },
          { text: 'b) Hiện tượng phản co nguyên sinh xảy ra khi cho nước cất vào tiêu bản tế bào đang bị co nguyên sinh.', answer: true, explain: 'Đúng. Nước thẩm thấu ngược lại làm tế bào hồi phục sức trương.' },
          { text: 'c) Tế bào thực vật ngâm trong nước cất lâu sẽ bị vỡ tung giống tế bào động vật.', answer: false, explain: 'Sai. Thành tế bào bằng cellulose giữ tế bào không bị vỡ dù áp suất trương nước tăng cao.' },
          { text: 'd) Nồng độ chất tan trong môi trường ưu trương cao hơn nồng độ chất tan trong dịch nội bào của tế bào.', answer: true, explain: 'Đúng.' }
        ]
      },
      {
        id: 'g10_tf_x12', chapter: 3, level: 'TH',
        question: 'Về các yếu tố ảnh hưởng đến hoạt tính của enzyme trong cơ thể sinh vật. Các phát biểu sau Đúng hay Sai?',
        statements: [
          { text: 'a) Mỗi enzyme thường có một vùng pH tối ưu xác định (VD: pepsin hoạt động tối ưu ở pH ~ 2 trong dạ dày).', answer: true, explain: 'Đúng.' },
          { text: 'b) Nồng độ enzyme càng tăng thì tốc độ phản ứng càng giảm ngay cả khi dư cơ chất.', answer: false, explain: 'Sai. Khi cơ chất còn dư, tăng nồng độ enzyme làm tăng tốc độ phản ứng.' },
          { text: 'c) Các chất ức chế có thể làm giảm hoặc mất hoàn toàn hoạt tính của enzyme.', answer: true, explain: 'Đúng.' },
          { text: 'd) Nhiệt độ 0 độ C làm biến tính hoàn toàn mọi enzyme khiến chúng không bao giờ hoạt động trở lại.', answer: false, explain: 'Sai. Nhiệt độ thấp (0 độ C) chỉ ức chế tạm thời hoạt tính enzyme chứ không làm biến tính; khi nhiệt độ ấm lên enzyme hoạt động bình thường.' }
        ]
      },
      {
        id: 'g10_tf_x13', chapter: 3, level: 'VD',
        question: 'Khi vận động cơ bắp cường độ cao kéo dài (chạy nước rút), các nhận định sau Đúng hay Sai?',
        statements: [
          { text: 'a) Tế bào cơ thiếu hụt oxy nên chuyển từ hô hấp hiếu khí sang lên men lactic.', answer: true, explain: 'Đúng.' },
          { text: 'b) Sự tích tụ lactic acid trong cơ là nguyên nhân gây mỏi cơ và đau nhức.', answer: true, explain: 'Đúng.' },
          { text: 'c) Lên men lactic tạo ra nhiều phân tử ATP hơn hô hấp hiếu khí gấp 15 lần.', answer: false, explain: 'Sai. Lên men chỉ thu được 2 ATP/glucose, ít hơn rất nhiều so với ~30 ATP từ hô hấp hiếu khí.' },
          { text: 'd) Khi nghỉ ngơi và đủ oxy, lactic acid chuyển thẳng thành cellulose dự trữ trong cơ.', answer: false, explain: 'Sai. Lactic acid theo máu về gan để được tái tạo lại thành glucose.' }
        ]
      },
      {
        id: 'g10_tf_x14', chapter: 1, level: 'TH',
        question: 'Về các cấp độ tổ chức của thế giới sống theo Chương 1 SGK Sinh học 10 KNTT. Các nhận định sau Đúng hay Sai?',
        statements: [
          { text: 'a) Cơ quan là cấp độ tổ chức sống nhỏ nhất có đầy đủ đặc tính của sự sống.', answer: false, explain: 'Sai. Tế bào mới là cấp độ tổ chức sống cơ bản nhỏ nhất.' },
          { text: 'b) Một nhóm tế bào khác loại hoàn toàn rời rạc gọi là cấp độ mô.', answer: false, explain: 'Sai. Mô gồm tập hợp các tế bào cùng loại phối hợp thực hiện một chức năng chung.' },
          { text: 'c) Thế giới sống là hệ thống mở và có khả năng tự điều chỉnh duy trì cân bằng động.', answer: true, explain: 'Đúng.' },
          { text: 'd) Virus được xếp vào cấp độ tổ chức sống tế bào nhân sơ hoàn chỉnh.', answer: false, explain: 'Sai. Virus chưa có cấu tạo tế bào (dạng sống phi bào).' }
        ]
      }
    ];

    const extra_short_10 = [
      { id: 'g10_short_x01', chapter: 1, question: 'Một chuỗi polypeptide gồm 120 amino acid liên kết với nhau. Số phân tử nước được giải phóng trong quá trình tổng hợp chuỗi polypeptide này là bao nhiêu?', answer: 119, tolerance: 0, explanation: 'Tổng hợp n amino acid thành chuỗi thẳng giải phóng n - 1 phân tử nước => 120 - 1 = 119.' },
      { id: 'g10_short_x02', chapter: 1, question: 'Một phân tử DNA mạch kép có 1500 cặp nucleotide (tổng 3000 Nu). Biết số nucleotide loại A chiếm 20%. Tổng số nucleotide loại G của phân tử DNA này là bao nhiêu?', answer: 900, tolerance: 0, explanation: '%G = 50% - 20% = 30%. Số G = 30% x 3000 = 900.' },
      { id: 'g10_short_x03', chapter: 1, question: 'Một phân tử DNA dài 340 nm. Tổng số nucleotide của phân tử DNA này là bao nhiêu?', answer: 2000, tolerance: 0, explanation: 'Số Nu = (340 / 0,34) x 2 = 2000 nucleotide.' },
      { id: 'g10_short_x04', chapter: 1, question: 'Một triglyceride được tạo thành từ 1 phân tử glycerol kết hợp với bao nhiêu phân tử acid béo?', answer: 3, tolerance: 0, explanation: '1 glycerol liên kết este với 3 phân tử acid béo tạo thành triglyceride.' },
      { id: 'g10_short_x05', chapter: 2, question: 'Từ 1 tế bào vi khuẩn ban đầu, sau 5 lần phân chia liên tiếp (nguyên phân/phân đôi) sẽ tạo ra bao nhiêu tế bào vi khuẩn?', answer: 32, tolerance: 0, explanation: '2^5 = 32 tế bào.' },
      { id: 'g10_short_x06', chapter: 2, question: 'Có bao nhiêu lớp phospholipid cấu tạo nên màng kép bao bọc ngoài ti thể (gồm màng ngoài và màng trong)?', answer: 4, tolerance: 0, explanation: 'Ti thể có màng kép gồm 2 màng sinh chất, mỗi màng là 1 lớp kép phospholipid (2 lớp đơn) => 2 x 2 = 4 lớp đơn phospholipid.' },
      { id: 'g10_short_x07', chapter: 3, question: 'Trong quá trình đường phân của hô hấp tế bào, từ 1 phân tử glucose (6C) bị phân giải tạo ra bao nhiêu phân tử pyruvate (3C)?', answer: 2, tolerance: 0, explanation: '1 glucose (6C) -> 2 pyruvate (3C).' },
      { id: 'g10_short_x08', chapter: 3, question: 'Số phân tử ATP ròng thu được trực tiếp từ giai đoạn đường phân của 1 phân tử glucose là bao nhiêu?', answer: 2, tolerance: 0, explanation: 'Tạo ra 4 ATP nhưng tiêu tốn 2 ATP hoạt hóa đầu chuỗi => thu được ròng 2 ATP.' },
      { id: 'g10_short_x09', chapter: 3, question: 'Để tổng hợp được 1 phân tử maltose (disaccharide C12H22O11) cần liên kết bao nhiêu phân tử glucose đơn phân?', answer: 2, tolerance: 0, explanation: 'Maltose = glucose + glucose (2 phân tử).' },
      { id: 'g10_short_x10', chapter: 1, question: 'Trong phân tử DNA mạch kép, nếu số nucleotide loại G = 400 thì số nucleotide loại C bằng bao nhiêu?', answer: 400, tolerance: 0, explanation: 'Theo nguyên tắc bổ sung, G = C = 400.' },
      { id: 'g10_short_x11', chapter: 3, question: 'Để tạo ra 1 phân tử O2 trong pha sáng quang hợp cần quang phân li bao nhiêu phân tử H2O?', answer: 2, tolerance: 0, explanation: '2 H2O -> 4 H+ + 4 e- + O2 (cần 2 phân tử H2O).' },
      { id: 'g10_short_x12', chapter: 2, question: 'Một phân tử DNA mạch kép xoắn gồm 100 chu kì xoắn. Chiều dài của phân tử DNA này là bao nhiêu nanomet (nm)?', answer: 340, tolerance: 0, explanation: 'L = 100 x 3,4 nm = 340 nm.' },
      { id: 'g10_short_x13', chapter: 3, question: 'Khi phân giải hoàn toàn 1 phân tử glucose qua hô hấp kị khí (lên men rượu), số phân tử CO2 giải phóng ra là bao nhiêu?', answer: 2, tolerance: 0, explanation: 'C6H12O6 -> 2 C2H5OH + 2 CO2.' },
      { id: 'g10_short_x14', chapter: 1, question: 'Có bao nhiêu loại nucleotide chuẩn tham gia cấu tạo nên các phân tử RNA (gồm mRNA, tRNA, rRNA)?', answer: 4, tolerance: 0, explanation: 'Gồm 4 loại: A, U, G, C.' }
    ];

    extra_mcq_10.forEach(q => { if (!B10.mcq.some(x => x.id === q.id)) B10.mcq.push(q); });
    extra_tf_10.forEach(q => { if (!B10.tf.some(x => x.id === q.id)) B10.tf.push(q); });
    extra_short_10.forEach(q => { if (!B10.short.some(x => x.id === q.id)) B10.short.push(q); });
  }

  // === BỔ SUNG CÂU HỎI KHỐI 11 (72 câu: 44 mcq, 14 tf, 14 short) ===
  const B11 = window.HK1_BANK_11;
  if (B11 && Array.isArray(B11.mcq)) {
    const extra_mcq_11 = [];
    const g11_raw = [
      // Ch 1 (30 câu)
      { q: "Nước và các ion khoáng từ đất được rễ cây hút vào chủ yếu qua tế bào nào sau đây?", o: ["Tế bào vùng chóp rễ", "Tế bào lông hút ở rễ", "Tế bào biểu bì ở lá", "Tế bào ống mạch rây"], a: 1, c: 1, l: "NB", exp: "Tế bào lông hút có thành mỏng, diện tích tiếp xúc lớn chuyên trách hấp thụ nước và khoáng." },
      { q: "Con đường gian bào vận chuyển nước từ đất vào mạch gỗ bị chặn lại tại lớp tế bào nào?", o: ["Các tế bào mạch rây", "Đai Caspary tại nội bì", "Lớp tế bào biểu bì rễ", "Lớp tế bào nhu mô vỏ"], a: 1, c: 1, l: "NB", exp: "Đai Caspary có chất suberin không thấm nước chặn con đường gian bào buộc nước chuyển sang con đường tế bào chất." },
      { q: "Động lực chính đóng vai trò đầu trên kéo dòng mạch gỗ chuyển từ rễ lên lá là:", o: ["Lực kéo do thoát hơi nước ở lá", "Lực co bóp của thân cây", "Áp suất rễ (lực đẩy)", "Lực liên kết giữa các phân tử nước"], a: 0, c: 1, l: "TH", exp: "Thoát hơi nước ở lá tạo sức hút chân không kéo nước và khoáng đi lên liên tục." },
      { q: "Khí khổng ở lá mở ra khi nào sau đây?", o: ["Nhiệt độ môi trường vượt quá ngưỡng 50°C", "Hai tế bào hạt đậu mất nước và xẹp lại", "Hai tế bào hạt đậu trương nước uốn cong", "Trời tối hoàn toàn ở hầu hết thực vật C3"], a: 2, c: 1, l: "TH", exp: "Vách trong dày vách ngoài mỏng nên khi no nước tế bào hạt đậu cong ra ngoài làm mở lỗ khí." },
      { q: "Nguyên tố khoáng nào sau đây là thành phần cấu tạo của protein và nucleic acid?", o: ["Potassium (K)", "Calcium (Ca)", "Nitrogen (N)", "Chlorine (Cl)"], a: 2, c: 1, l: "NB", exp: "Nitrogen tham gia cấu tạo amino acid (protein) và các base nitơ (nucleic acid)." },
      { q: "Thực vật hấp thụ nitrogen khoáng từ đất chủ yếu dưới hai dạng ion nào?", o: ["HNO3 và NH4OH", "NH4+ và NO3-", "N2 và NO2", "NH3 và N2O"], a: 1, c: 1, l: "NB", exp: "Cây hấp thụ nitrogen vô cơ dưới dạng ion amoni (NH4+) và nitrate (NO3-)." },
      { q: "Nhóm thực vật nào sau đây có cơ chế cố định CO2 vào ban đêm để tránh thoát hơi nước ban ngày?", o: ["Thực vật CAM (xương rồng, dứa)", "Thực vật C4 (ngô, mía đường)", "Nhóm tảo biển đa bào nước mặn", "Thực vật C3 (lúa, đậu tương)"], a: 0, c: 1, l: "TH", exp: "Thực vật CAM mở khí khổng ban đêm cố định CO2 thành malate, ban ngày đóng khí khổng giải phóng CO2 cho chu trình Calvin." },
      { q: "Ở động vật đơn bào (như trùng biến hình), sự trao đổi khí O2 và CO2 diễn ra qua:", o: ["Cặp mang hai bên đầu", "Hệ thống ống khí nhỏ", "Bề mặt màng tế bào", "Phổi giàu phế nang"], a: 2, c: 1, l: "NB", exp: "Động vật đơn bào khuếch tán khí trực tiếp qua bề mặt màng sinh chất." },
      { q: "Loài động vật nào sau đây hô hấp bằng hệ thống ống khí dẫn khí trực tiếp đến từng tế bào?", o: ["Cá chép (qua mang)", "Côn trùng (châu chấu)", "Giun đất (qua da)", "Chim bồ câu (qua phổi)"], a: 1, c: 1, l: "NB", exp: "Côn trùng có hệ thống ống khí phân nhánh chằng chịt dẫn O2 trực tiếp đến từng tế bào mà không qua máu." },
      { q: "Tại sao ở cá xương, dòng nước chảy qua mang một chiều song song và ngược chiều với dòng máu chảy trong mao mạch mang?", o: ["Giảm lực cản của nước giúp cá bơi nhanh hơn", "Hạn chế muối khoáng xâm nhập vào mao mạch", "Duy trì chênh lệch O₂ đối lưu để lấy khí tối đa", "Tăng ma sát cơ học giúp giữ nhiệt cho máu"], a: 2, c: 1, l: "TH", exp: "Dòng chảy ngược chiều duy trì chênh lệch phân áp O2 giữa nước và máu suốt chiều dài mao mạch mang." },
      { q: "Nhóm động vật nào sau đây có hiệu quả trao đổi khí ở phổi cao nhất trên cạn nhờ có hệ thống túi khí?", o: ["Bò sát", "Chim", "Thú", "Lưỡng cư"], a: 1, c: 1, l: "NB", exp: "Phổi chim có hệ thống túi khí giúp không khí giàu O2 đi qua phổi liên tục một chiều cả khi hít vào lẫn thở ra." },
      { q: "Hệ tuần hoàn hở có đặc điểm nào sau đây?", o: ["Chỉ xuất hiện ở các loài động vật có xương sống", "Máu luôn lưu thông trong mạch kín với áp lực cao", "Luôn đi kèm tim bốn ngăn hoàn chỉnh hai vòng", "Máu tràn vào xoang cơ thể rồi mới quay về tim"], a: 3, c: 1, l: "NB", exp: "Hệ tuần hoàn hở (thân mềm, chân khớp) có đoạn máu tràn vào xoang cơ thể với áp lực thấp." },
      { q: "Loài động vật nào sau đây có hệ tuần hoàn đơn với tim có 2 ngăn (1 tâm nhĩ, 1 tâm thất)?", o: ["Ếch đồng", "Thỏ", "Thằn lằn", "Cá chép"], a: 3, c: 1, l: "NB", exp: "Cá xương có hệ tuần hoàn đơn, tim 2 ngăn chỉ chứa máu đỏ thẫm bơm lên mang." },
      { q: "Tim của chim và thú có cấu tạo mấy ngăn?", o: ["3 ngăn (2 nhĩ, 1 thất)", "2 ngăn (1 nhĩ, 1 thất)", "3 ngăn có vách ngăn hụt", "4 ngăn (2 nhĩ, 2 thất)"], a: 3, c: 1, l: "NB", exp: "Tim chim và thú có 4 ngăn hoàn chỉnh tách biệt máu đỏ tươi và máu đỏ thẫm." },
      { q: "Trong hệ mạch của người, vận tốc máu chảy chậm nhất ở đoạn mạch nào?", o: ["Mao mạch", "Động mạch chủ", "Động mạch nhỏ", "Tĩnh mạch chủ"], a: 0, c: 1, l: "TH", exp: "Tổng tiết diện mao mạch lớn nhất nên vận tốc máu chảy chậm nhất (khoảng 0,5 mm/s), tạo điều kiện trao đổi chất." },
      { q: "Huyết áp trong hệ mạch người giảm dần theo thứ tự nào sau đây?", o: ["Tĩnh mạch -> Mao mạch -> Động mạch", "Mao mạch -> Động mạch -> Tĩnh mạch", "Động mạch -> Tĩnh mạch -> Mao mạch", "Động mạch -> Mao mạch -> Tĩnh mạch"], a: 3, c: 1, l: "NB", exp: "Huyết áp cao nhất ở động mạch chủ và giảm dần do ma sát qua mao mạch đến thấp nhất ở tĩnh mạch chủ." },
      { q: "Cơ quan nào sau đây đóng vai trò trung tâm trong việc duy trì ổn định nồng độ glucose trong máu ở người?", o: ["Cơ quan dạ dày", "Đoạn cuối ruột non", "Gan và tuyến tụy", "Cơ quan phổi trái"], a: 2, c: 1, l: "NB", exp: "Tụy tiết insulin và glucagon; gan chuyển hóa dự trữ và giải phóng glucose." },
      { q: "Khi huyết áp tăng cao, phản xạ điều hòa huyết áp của cơ thể là:", o: ["Tim đập nhanh, mạnh hơn và các mạch máu co lại", "Hành não kích thích giảm nhịp tim và dãn mạch", "Thận tăng tiết renin để thúc đẩy co thắt mạch", "Tuyến thượng thận tăng mạnh tiết adrenaline"], a: 1, c: 1, l: "TH", exp: "Hành não kích thích dây thần kinh đối giao cảm làm giảm nhịp co bóp và dãn mạch đưa huyết áp về bình thường." },
      { q: "Ở người, quá trình tiêu hóa hóa học protein bắt đầu diễn ra tại cơ quan nào?", o: ["Dạ dày", "Ruột già", "Khoang miệng", "Thực quản"], a: 0, c: 1, l: "NB", exp: "Enzyme pepsin trong dịch vị dạ dày bắt đầu thủy phân protein thành các chuỗi polypeptide ngắn." },
      { q: "Lớp nhung mao và vi nhung mao ở niêm mạc ruột non có ý nghĩa sinh học chính là:", o: ["Ngăn thức ăn di chuyển nhanh xuống đại tràng", "Trực tiếp tiêu diệt toàn bộ vi khuẩn gây bệnh", "Tăng diện tích hấp thụ dưỡng chất lên nhiều lần", "Ngăn cản hoàn toàn sự hấp thụ nước tại ruột"], a: 2, c: 1, l: "NB", exp: "Hệ vi nhung mao làm tăng diện tích tiếp xúc hấp thu lên tới 250 - 300 m2." },
      { q: "Chất nào sau đây được nhũ tương hóa bởi dịch mật trước khi bị enzyme lipase phân giải?", o: ["Lipid (chất béo)", "Protein (chất đạm)", "Carbohydrate (bột)", "Nucleic acid (DNA)"], a: 0, c: 1, l: "NB", exp: "Muối mật nhũ tương hóa lipid thành các hạt nhỏ giúp lipase tiếp xúc và phân giải dễ dàng." },
      { q: "Ở động vật ăn cỏ nhai lại (như trâu, bò), dạ dày gồm có mấy ngăn?", o: ["1 ngăn duy nhất co bóp", "4 ngăn chuyên hóa cao", "3 ngăn tách biệt nhau", "2 ngăn nối tiếp nhau"], a: 1, c: 1, l: "NB", exp: "Dạ dày 4 ngăn: dạ cỏ chứa vi sinh vật cộng sinh phân giải cellulose; dạ múi khế là dạ dày thực sự." },
      { q: "Khí thải CO2 trong cơ thể người được vận chuyển chủ yếu trong máu dưới dạng nào?", o: ["Ion bicarbonate (HCO₃⁻) huyết tương (~70%)", "Vận chuyển dạng khí nổi ở khoang phổi", "Gắn với hemoglobin thành carboamin (~23%)", "Hòa tan tự do trong huyết tương (~7%)"], a: 0, c: 1, l: "TH", exp: "Khoảng 70% CO2 chuyển thành ion HCO3- trong hồng cầu rồi ra huyết tương." },
      { q: "Cấu trúc nào của tim có khả năng tự phát nhịp tạo nên tính tự động của tim người?", o: ["Bó His", "Nút nhĩ thất", "Mạng Purkinje", "Nút xoang nhĩ"], a: 3, c: 1, l: "NB", exp: "Nút xoang nhĩ tự động phát xung điện lan truyền kích thích cơ tim co bóp." },
      { q: "Hệ miễn dịch dịch thể ở người thực hiện chức năng bảo vệ cơ thể thông qua hoạt động của:", o: ["Acid hydrochloric và enzyme dịch vị dạ dày", "Hàng rào cơ học từ da, niêm mạc và lông mũi", "Tế bào lympho T độc trực tiếp diệt TB nhiễm", "Kháng thể do tương bào (lympho B) tiết ra"], a: 3, c: 1, l: "NB", exp: "Miễn dịch dịch thể chống lại kháng nguyên tự do nhờ kháng thể đặc hiệu trong dịch thể." },
      { q: "Cơ quan bài tiết chính giữ vai trò lọc máu, tạo nước tiểu và điều hòa cân bằng nước, áp suất thẩm thấu ở người là:", o: ["Phổi", "Da", "Tuyến tụy", "Thận"], a: 3, c: 1, l: "NB", exp: "Thận lọc máu bài tiết các chất thải chuyển hóa (urea, acid uric) và duy trì áp suất thẩm thấu." },
      { q: "Đơn vị chức năng cấu tạo nên thận là:", o: ["Sarcomere", "Neuron", "Alveoli (phế nang)", "Nephron"], a: 3, c: 1, l: "NB", exp: "Mỗi quả thận có khoảng 1 triệu nephron (gồm cầu thận, nang Bowman và ống thận)." },
      { q: "Hormone ADH (vasopressin) do tuyến yên tiết ra có tác dụng gì tại ống thận?", o: ["Tăng tái hấp thu nước làm giảm lượng nước tiểu", "Ức chế tái hấp thu nước làm tăng nước tiểu", "Thúc đẩy phân giải protein dự trữ ở thận", "Tăng đào thải trực tiếp ion Na⁺ vào ống thận"], a: 0, c: 1, l: "TH", exp: "ADH kích thích mở kênh aquaporin ở ống góp tăng tái hấp thu nước về máu khi cơ thể mất nước." },
      { q: "Hiện tượng ứ giọt ở mép lá các cây bụi thấp vào buổi sáng sớm ẩm ướt là bằng chứng thực tế chứng minh:", o: ["Quá trình quang hợp diễn ra vào ban đêm", "Lực hút do thoát hơi nước quá mạnh ở lá", "Áp suất rễ đẩy nước từ dưới rễ lên thân", "Mép lá cây bị nấm kí sinh làm tiết dịch"], a: 2, c: 1, l: "TH", exp: "Khi độ ẩm cao không thoát hơi nước được, áp suất rễ tiếp tục đẩy nước ứ thành giọt ở mép lá." },
      { q: "Phân bón vô cơ bón qua lá cho hiệu quả nhanh vì:", o: ["Cây ưu tiên vận chuyển khoáng qua cánh hoa", "Khoáng thấm trực tiếp qua khí khổng và biểu bì lá", "Khoáng không bị vi sinh vật đất chuyển hóa", "Lá cây có cấu trúc giống miền lông hút ở rễ"], a: 1, c: 1, l: "TH", exp: "Ion khoáng phun lên lá thấm nhanh qua khí khổng vào tế bào mô giậu." },

      // Ch 2 (14 câu)
      { q: "Khi đặt một chậu cây con nằm ngang, ngọn cây sẽ mọc cong lên trên hướng về phía sáng. Đây là kiểu cảm ứng nào?", o: ["Hướng nước âm", "Hướng trọng lực dương", "Hướng hóa dương", "Hướng sáng dương"], a: 3, c: 2, l: "NB", exp: "Ngọn cây có tính hướng sáng dương và hướng trọng lực âm (mọc ngược chiều trọng lực)." },
      { q: "Hiện tượng rễ cây luôn có xu hướng đâm sâu xuống đất theo chiều trọng lực được gọi là:", o: ["Hướng trọng lực dương", "Hướng trọng lực âm", "Ứng động nở hoa", "Hướng sáng dương"], a: 0, c: 2, l: "NB", exp: "Rễ cây sinh trưởng thuận chiều trọng lực gọi là hướng trọng lực dương." },
      { q: "Hormone thực vật nào sau đây đóng vai trò chủ chốt trong tính hướng động (hướng sáng, hướng trọng lực) bằng cách kích thích tế bào dãn dài?", o: ["Cytokinin", "Ethylene", "Abscisic acid (ABA)", "Auxin (IAA)"], a: 3, c: 2, l: "NB", exp: "Auxin di chuyển sang phía tối kích thích tế bào bên tối dãn dài nhanh hơn làm ngọn cong về sáng." },
      { q: "Hiện tượng cụp lá của cây trinh nữ (Mimosa pudica) khi bị va chạm nhẹ thuộc loại cảm ứng nào?", o: ["Ứng động không sinh trưởng (sức trương)", "Hướng sáng dương của chồi non", "Hướng hóa dương của đầu rễ", "Ứng động sinh trưởng theo chu kì sáng"], a: 0, c: 2, l: "NB", exp: "Va chạm làm giảm đột ngột sức trương nước ở thể gối cuống lá làm lá cụp nhanh." },
      { q: "Ở động vật có hệ thần kinh chuỗi hạch (như côn trùng), phản xạ diễn ra theo nguyên tắc nào?", o: ["Mỗi hạch điều khiển tương đối riêng một vùng cơ thể", "Mọi hoạt động đều do vỏ não lớn duy nhất điều phối", "Toàn bộ cơ thể chỉ có phản ứng co rút đồng loạt", "Không có khả năng hình thành phản xạ khi kích thích"], a: 0, c: 2, l: "TH", exp: "Hệ thần kinh chuỗi hạch điều khiển phản xạ cục bộ theo từng đốt cơ thể giúp phản ứng chính xác hơn." },
      { q: "Cấu tạo của một neuron thần kinh điển hình gồm các bộ phận nào sau đây?", o: ["Ống khí, túi khí và các lỗ thở", "Tế bào hạt đậu và khe khí khổng", "Thân neuron, sợi nhánh và sợi trục", "Tâm nhĩ, tâm thất và van tim"], a: 2, c: 2, l: "NB", exp: "Neuron gồm thân chứa nhân, các sợi nhánh tiếp nhận tín hiệu và sợi trục truyền xung thần kinh." },
      { q: "Bao myelin bọc quanh sợi trục thần kinh có tác dụng sinh học nào sau đây?", o: ["Dẫn điện liên tục làm chậm tốc độ xung thần kinh", "Cách điện, truyền nhảy cóc nhanh qua eo Ranvier", "Tiêu diệt vi khuẩn xâm nhập vào tủy sống", "Cung cấp dưỡng chất trực tiếp cho hồng cầu"], a: 1, c: 2, l: "TH", exp: "Bao myelin cách điện giúp xung truyền nhảy vọt giữa các eo Ranvier đạt tốc độ lên tới 100 - 120 m/s." },
      { q: "Trong điện thế nghỉ của màng tế bào thần kinh, mặt trong màng tích điện gì so với mặt ngoài?", o: ["Trung hòa không tích điện", "Luôn thay đổi liên tục", "Tích điện âm (-)", "Tích điện dương (+)"], a: 2, c: 2, l: "NB", exp: "Điện thế nghỉ có mặt trong âm (-70 mV) so với mặt ngoài dương do tính thấm chọn lọc và bơm Na-K." },
      { q: "Ion nào sau đây ồ ạt tràn vào trong tế bào qua kênh mở khi màng bị kích thích hưng phấn gây khử cực và đảo cực?", o: ["Ion K+", "Ion Cl-", "Ion Na+", "Ion Ca2+"], a: 2, c: 2, l: "NB", exp: "Kênh Na+ mở làm Na+ khuếch tán ồ ạt vào trong tế bào gây khử cực và đảo cực tạo điện thế hoạt động." },
      { q: "Cấu trúc tiếp xúc giữa đầu mút sợi trục của neuron này với neuron khác hoặc cơ quan đáp ứng gọi là:", o: ["Nephron", "Sarcomere", "Nucleosome", "Synapse"], a: 3, c: 2, l: "NB", exp: "Synapse là khớp tiếp hợp truyền tín hiệu thần kinh." },
      { q: "Tại sao xung thần kinh chỉ truyền một chiều qua synapse hóa học từ màng trước sang màng sau?", o: ["Túi chất truyền chỉ ở màng trước, thụ thể ở màng sau", "Bao myelin bao quanh khe synapse chặn chiều ngược", "Màng sau synapse không có kênh ion đóng mở", "Dòng điện sinh học chỉ luôn chạy theo một chiều"], a: 0, c: 2, l: "TH", exp: "Chỉ cúc màng trước mới có bóng chứa chất dẫn truyền hóa học và màng sau mới có thụ thể tiếp nhận đặc hiệu." },
      { q: "Tập tính bẩm sinh ở động vật có đặc điểm nào sau đây?", o: ["Hình thành trong đời sống qua học tập và kinh nghiệm", "Chỉ xuất hiện ở người và các loài linh trưởng lớn", "Sinh ra đã có, di truyền bền vững đặc trưng loài", "Dễ bị thay đổi và biến mất khi hoàn cảnh đổi khác"], a: 2, c: 2, l: "NB", exp: "Tập tính bẩm sinh là chuỗi phản xạ không điều kiện được mã hóa trong hệ gene." },
      { q: "Hiện tượng vịt con mới nở nhìn thấy vật chuyển động đầu tiên (dù là người hay con chó) liền đi theo coi như mẹ gọi là hình thức học tập nào?", o: ["Học khôn", "In vết (Imprinting)", "Quen nhờn", "Điều kiện hóa cổ điển (Pavlov)"], a: 1, c: 2, l: "TH", exp: "In vết xảy ra trong giai đoạn ngắn nhạy cảm ngay sau khi sinh ở chim và một số loài thú." },
      { q: "Khi nghe tiếng kẻng báo giờ ăn lặp đi lặp lại nhiều ngày, đàn cá nổi lên mặt nước chờ thức ăn ngay cả khi chưa rải cám. Đây là hình thức học tập:", o: ["In vết ở động vật mới nở", "Điều kiện hóa đáp ứng (cổ điển)", "Tập tính bẩm sinh di truyền", "Quen nhờn trước kích thích lặp"], a: 1, c: 2, l: "TH", exp: "Hình thành liên kết giữa kích thích có điều kiện (tiếng kẻng) với kích thích không điều kiện (thức ăn)." }
    ];

    g11_raw.forEach((item, idx) => {
      extra_mcq_11.push({
        id: `g11_mcq_x${String(idx + 1).padStart(2, '0')}`,
        chapter: item.c,
        level: item.l,
        question: item.q,
        options: item.o,
        answer: item.a,
        explanation: item.exp
      });
    });

    const extra_tf_11 = [
      {
        id: 'g11_tf_x01', chapter: 1, level: 'TH',
        question: 'Về các cơ chế hấp thụ và vận chuyển nước, ion khoáng ở rễ cây. Mỗi nhận định sau Đúng hay Sai?',
        statements: [
          { text: 'a) Nước di chuyển từ dung dịch đất vào tế bào lông hút theo cơ chế thẩm thấu thụ động do dịch bào lông hút ưu trương hơn dung dịch đất.', answer: true, explain: 'Đúng. Quá trình hút nước thụ động không tốn ATP.' },
          { text: 'b) Các ion khoáng luôn luôn được hấp thụ thụ động theo dòng nước vào rễ mà không bao giờ cần tiêu tốn ATP.', answer: false, explain: 'Sai. Các ion khoáng cần thiết nồng độ thấp trong đất thường được hút chủ động ngược nồng độ tiêu tốn ATP.' },
          { text: 'c) Đai Caspary điều chỉnh chọn lọc lượng nước và khoáng trước khi đi vào mạch gỗ của trụ giữa.', answer: true, explain: 'Đúng.' },
          { text: 'd) Hiện tượng úng rễ kéo dài làm rễ thiếu oxy, tế bào lông hút chết và cây bị héo lá do không hút được nước.', answer: true, explain: 'Đúng.' }
        ]
      },
      {
        id: 'g11_tf_x02', chapter: 1, level: 'VD',
        question: 'So sánh quá trình quang hợp ở ba nhóm thực vật C3, C4 và CAM. Mỗi phát biểu sau Đúng hay Sai?',
        statements: [
          { text: 'a) Thực vật C3 phổ biến ở vùng ôn đới và nhiệt đới ẩm, cố định CO2 qua chu trình Calvin duy nhất.', answer: true, explain: 'Đúng.' },
          { text: 'b) Thực vật C3 luôn đạt năng suất cao hơn C4 ở nơi nhiệt độ cao, nắng mạnh.', answer: false, explain: 'Sai. Thực vật C4 không có hô hấp sáng rõ rệt nên năng suất cao hơn C3 ở vùng nóng sáng.' },
          { text: 'c) Thực vật CAM thích nghi với môi trường khô hạn (sa mạc) bằng cách mở khí khổng cố định CO2 vào ban ngày và đóng vào ban đêm.', answer: false, explain: 'Sai. Mở khí khổng ban đêm để tiết kiệm nước và đóng ban ngày.' },
          { text: 'd) Điểm bão hòa ánh sáng ở thực vật C4 thường cao hơn nhiều so với thực vật C3.', answer: true, explain: 'Đúng.' }
        ]
      },
      {
        id: 'g11_tf_x03', chapter: 1, level: 'TH',
        question: 'Khi phân tích hoạt động của hệ tiêu hóa ở người. Mỗi nhận định sau Đúng hay Sai?',
        statements: [
          { text: 'a) Enzyme amylase trong nước bọt thủy phân tinh bột chín thành đường maltose tại khoang miệng.', answer: true, explain: 'Đúng. Đây là bước tiêu hóa hóa học đầu tiên của tinh bột.' },
          { text: 'b) Dạ dày vừa tiêu hóa cơ học co bóp nghiền nát thức ăn, vừa tiêu hóa hóa học lipid thành acid béo.', answer: false, explain: 'Sai. Dạ dày chủ yếu tiêu hóa protein nhờ pepsin; tiêu hóa lipid diễn ra chủ yếu ở ruột non nhờ lipase dịch tụy.' },
          { text: 'c) Ruột non là nơi diễn ra tiêu hóa hóa học triệt để nhất và hấp thụ phần lớn các chất dinh dưỡng.', answer: true, explain: 'Đúng.' },
          { text: 'd) Ruột già hấp thụ lại phần lớn lượng nước từ dịch tiêu hóa và hình thành phân.', answer: true, explain: 'Đúng.' }
        ]
      },
      {
        id: 'g11_tf_x04', chapter: 1, level: 'VD',
        question: 'Về hệ tuần hoàn và hoạt động của tim ở người trưởng thành khỏe mạnh. Các phát biểu sau Đúng hay Sai?',
        statements: [
          { text: 'a) Một chu kì tim ở người trưởng thành kéo dài khoảng 2,4 giây với 2 pha co.', answer: false, explain: 'Sai. Chu kì tim bình thường dài khoảng 0,8 giây (0,1s nhĩ co + 0,3s thất co + 0,4s giãn chung).' },
          { text: 'b) Trong chu kì tim, thời gian nghỉ ngơi của tâm thất kéo dài 0,5 giây giúp cơ tim không bị mệt mỏi suốt đời.', answer: true, explain: 'Đúng. Tâm thất co 0,3 s và nghỉ 0,5 s (nhĩ co 0,1 s + giãn chung 0,4 s).' },
          { text: 'c) Huyết áp tâm thu là huyết áp cao nhất đo được khi tâm thất đang ở pha giãn chung.', answer: false, explain: 'Sai. Huyết áp tâm thu là huyết áp tối đa khi tâm thất co tống máu vào động mạch.' },
          { text: 'd) Vận tốc máu trong hệ mạch tỉ lệ nghịch với tổng tiết diện của mạch máu.', answer: true, explain: 'Đúng. Tổng tiết diện mao mạch lớn nhất nên vận tốc máu nhỏ nhất.' }
        ]
      },
      {
        id: 'g11_tf_x05', chapter: 1, level: 'VD',
        question: 'Xét cơ chế điều hòa cân bằng nội môi ở người. Mỗi nhận định sau Đúng hay Sai?',
        statements: [
          { text: 'a) Khi ăn mặn, tuyến yên giảm tiết ADH để tăng thải toàn bộ nước ra khỏi cơ thể.', answer: false, explain: 'Sai. Áp suất thẩm thấu tăng kích thích tiết ADH để tăng tái hấp thu nước giữ cân bằng nội môi.' },
          { text: 'b) Hormone insulin do tế bào beta của đảo tụy tiết ra có tác dụng làm tăng nồng độ glucose trong máu.', answer: false, explain: 'Sai. Insulin làm giảm đường huyết đưa về mức bình thường (chuyển glucose thành glycogen).' },
          { text: 'c) Hệ đệm bicarbonate (H2CO3 / NaHCO3) trong máu tham gia duy trì ổn định độ pH máu quanh mức 7,35 - 7,45.', answer: true, explain: 'Đúng.' },
          { text: 'd) Gan tham gia điều hòa protein huyết tương và khử độc các chất có hại trong máu trước khi vào hệ tuần hoàn chung.', answer: true, explain: 'Đúng.' }
        ]
      },
      {
        id: 'g11_tf_x06', chapter: 2, level: 'TH',
        question: 'Về tính hướng động ở thực vật. Mỗi phát biểu sau Đúng hay Sai?',
        statements: [
          { text: 'a) Hướng động là hình thức phản ứng sinh trưởng của cơ quan thực vật đối với tác nhân kích thích theo một hướng xác định.', answer: true, explain: 'Đúng.' },
          { text: 'b) Ngọn cây có tính hướng sáng dương, mọc hướng về phía có nguồn chiếu sáng.', answer: true, explain: 'Đúng. Auxin dồn về phía tối kích thích tế bào phía tối dãn dài nhanh hơn.' },
          { text: 'c) Ở rễ cây, nồng độ auxin cao ở mặt dưới kích thích tế bào dãn dài nhanh hơn mặt trên làm rễ cong lên.', answer: false, explain: 'Sai. Rễ rất nhạy cảm với auxin nên nồng độ auxin cao ở mặt dưới gây ức chế dãn dài, mặt trên dãn nhanh đẩy rễ cong xuống đất.' },
          { text: 'd) Hướng tiếp xúc giúp các loài cây thân leo (như đậu, mướp) quấn quanh cọc leo để vươn cao.', answer: true, explain: 'Đúng.' }
        ]
      },
      {
        id: 'g11_tf_x07', chapter: 2, level: 'VD',
        question: 'Về cơ chế hình thành điện thế hoạt động trên sợi thần kinh. Mỗi nhận định sau Đúng hay Sai?',
        statements: [
          { text: 'a) Khi kích thích đạt ngưỡng, kênh K+ mở trước để Na+ thoát ra ngoài gây khử cực.', answer: false, explain: 'Sai. Giai đoạn khử cực xảy ra do kênh Na⁺ mở cho Na⁺ ùa vào trong tế bào.' },
          { text: 'b) Giai đoạn tái phân cực xảy ra khi kênh Na+ đóng lại và kênh K+ mở ra làm K+ khuếch tán ra ngoài màng.', answer: true, explain: 'Đúng.' },
          { text: 'c) Bơm Na+ - K+ đưa 3 Na+ vào trong và 2 K+ ra ngoài để khôi phục trạng thái ban đầu.', answer: false, explain: 'Sai. Bơm Na-K bơm 3 Na+ RA NGOÀI và 2 K+ VÀO TRONG tế bào.' },
          { text: 'd) Trên sợi trục có bao myelin, điện thế hoạt động lan truyền nhảy vọt từ eo Ranvier này sang eo Ranvier kế tiếp.', answer: true, explain: 'Đúng.' }
        ]
      },
      {
        id: 'g11_tf_x08', chapter: 2, level: 'TH',
        question: 'Về cơ chế truyền tin qua synapse hóa học. Các nhận định sau Đúng hay Sai?',
        statements: [
          { text: 'a) Xung thần kinh đến chùy synapse làm mở kênh Ca2+ làm Ca2+ đi vào trong chùy kích thích bóng chứa chất trung gian hóa học giải phóng vào khe synapse.', answer: true, explain: 'Đúng.' },
          { text: 'b) Acetylcholine gắn vào thụ thể ở màng sau làm mở kênh ion gây biến đổi điện thế ở màng sau.', answer: true, explain: 'Đúng.' },
          { text: 'c) Chất trung gian hóa học sau khi tác động sẽ tồn tại vĩnh viễn ở khe synapse không bao giờ bị phân hủy.', answer: false, explain: 'Sai. Bị enzyme đặc hiệu phân hủy nhanh chóng (VD: acetylcholinesterase) để màng sau sẵn sàng đón xung tiếp theo.' },
          { text: 'd) Xung thần kinh có thể truyền hai chiều qua lại tự do giữa màng trước và màng sau của synapse hóa học.', answer: false, explain: 'Sai. Chỉ truyền một chiều duy nhất từ màng trước sang màng sau.' }
        ]
      },
      {
        id: 'g11_tf_x09', chapter: 2, level: 'VD',
        question: 'So sánh tập tính bẩm sinh và tập tính học được ở động vật. Mỗi phát biểu sau Đúng hay Sai?',
        statements: [
          { text: 'a) Nhện giăng tơ và chim di cư là các ví dụ điển hình của tập tính học được.', answer: false, explain: 'Sai. Đó là các tập tính bẩm sinh do di truyền quy định.' },
          { text: 'b) Tập tính học được phụ thuộc vào mức độ phát triển của hệ thần kinh và tuổi thọ của cá thể loài.', answer: true, explain: 'Đúng. Động vật bậc cao có não bộ phát triển có khả năng học tập vượt trội.' },
          { text: 'c) Ở động vật bậc thấp (như giun, ruột khoang), phần lớn các tập tính là tập tính học khôn phức tạp.', answer: false, explain: 'Sai. Động vật bậc thấp chủ yếu chỉ có tập tính bẩm sinh đơn giản.' },
          { text: 'd) Việc rèn luyện thói quen dậy sớm tập thể dục ở người là tập tính học được.', answer: true, explain: 'Đúng.' }
        ]
      },
      {
        id: 'g11_tf_x10', chapter: 1, level: 'TH',
        question: 'Về các cơ quan trao đổi khí ở các nhóm động vật. Mỗi nhận định sau Đúng hay Sai?',
        statements: [
          { text: 'a) Giun đất trao đổi khí qua bề mặt da ẩm ướt giàu mạng lưới mao mạch máu.', answer: true, explain: 'Đúng.' },
          { text: 'b) Khi da giun đất khô ráo hoàn toàn, O2 càng dễ hòa tan và khuếch tán nhanh hơn.', answer: false, explain: 'Sai. O₂ cần hòa tan trong lớp dịch ẩm để khuếch tán qua da; da khô làm giun chết ngạt.' },
          { text: 'c) Phổi của chim có các phế nang giống hệt như phế nang ở phổi người.', answer: false, explain: 'Sai. Phổi chim cấu tạo từ các ống khí (parabronchi) thông với hệ thống túi khí, không có phế nang như thú.' },
          { text: 'd) Cá xương khi được vớt lên cạn sẽ chết ngạt chủ yếu vì các phiến mang dính bết lại làm diện tích bề mặt trao đổi khí giảm nghiêm trọng.', answer: true, explain: 'Đúng.' }
        ]
      },
      {
        id: 'g11_tf_x11', chapter: 1, level: 'VD',
        question: 'Về vai trò của hormone trong điều hòa sinh trưởng và trao đổi chất ở động vật có xương sống. Các phát biểu sau Đúng hay Sai?',
        statements: [
          { text: 'a) Hormone sinh trưởng (GH) do tuyến tụy tiết ra để điều hòa đường huyết.', answer: false, explain: 'Sai. GH do tuyến yên tiết ra kích thích phân chia tế bào và phát triển xương.' },
          { text: 'b) Thyroxine do tuyến giáp tiết ra kích thích chuyển hóa tế bào và sinh nhiệt; ở nòng nọc thyroxine kích thích biến thái thành ếch.', answer: true, explain: 'Đúng.' },
          { text: 'c) Thiếu iodine trong khẩu phần ăn làm tuyến yên ngừng tiết mọi hormone sinh dục.', answer: false, explain: 'Sai. Thiếu iodine làm thiếu thyroxine, gây bệnh bướu cổ do tuyến giáp phì đại bù trừ.' },
          { text: 'd) Testosterone chỉ có ở động vật đực và progesterone chỉ có ở động vật cái từ lúc phôi thai không đổi.', answer: false, explain: 'Sai. Cả hai giới đều có các hormone này với tỉ lệ khác nhau tùy cơ quan sản xuất.' }
        ]
      },
      {
        id: 'g11_tf_x12', chapter: 1, level: 'TH',
        question: 'Về dòng mạch rây và dòng mạch gỗ ở thực vật có mạch. Các nhận định sau Đúng hay Sai?',
        statements: [
          { text: 'a) Mạch gỗ gồm các tế bào chết (quản bào và mạch ống) vách hóa gỗ giúp chịu áp lực kéo của dòng nước.', answer: true, explain: 'Đúng.' },
          { text: 'b) Mạch rây gồm toàn tế bào chết hóa gỗ có vai trò kéo nước và muối khoáng từ rễ lên lá.', answer: false, explain: 'Sai. Mạch rây gồm các tế bào sống (ống rây và tế bào kèm) vận chuyển chất hữu cơ.' },
          { text: 'c) Dòng mạch gỗ vận chuyển theo chiều từ ngọn lá xuống gốc rễ.', answer: false, explain: 'Sai. Mạch gỗ dẫn nước/khoáng từ rễ lên lá; mạch rây dẫn sản phẩm quang hợp từ lá xuống rễ/cơ quan dự trữ.' },
          { text: 'd) Khi bóc một khoanh vỏ quanh thân cây thì phần vỏ mép trên vết bóc sẽ phình to ra sau một thời gian.', answer: true, explain: 'Đúng. Do chất hữu cơ từ lá đi xuống qua mạch rây bị tắc lại tích tụ làm tế bào phân chia phình to.' }
        ]
      },
      {
        id: 'g11_tf_x13', chapter: 2, level: 'TH',
        question: 'Về các dạng hệ thần kinh ở các ngành động vật. Mỗi nhận định sau Đúng hay Sai?',
        statements: [
          { text: 'a) Thủy tức (Ruột khoang) có hệ thần kinh dạng ống với bộ não phát triển.', answer: false, explain: 'Sai. Thủy tức có hệ thần kinh dạng lưới phân bố rải rác.' },
          { text: 'b) Giun đất và chân khớp có hệ thần kinh chuỗi hạch phân bố dọc theo chiều dài cơ thể.', answer: true, explain: 'Đúng.' },
          { text: 'c) Động vật có xương sống có hệ thần kinh dạng ống với não bộ phát triển ở phía đầu và tủy sống trong cột sống.', answer: true, explain: 'Đúng.' },
          { text: 'd) Hệ thần kinh dạng lưới phản ứng nhanh, chính xác và tiêu tốn ít năng lượng hơn hệ thần kinh dạng ống.', answer: false, explain: 'Sai. Dạng lưới phản ứng toàn thân co rút chậm và thiếu chính xác, tốn nhiều năng lượng hơn.' }
        ]
      },
      {
        id: 'g11_tf_x14', chapter: 1, level: 'VD',
        question: 'Khi theo dõi các chỉ số sinh lí của một vận động viên điền kinh khi chạy cự li 10.000 mét. Mỗi phát biểu sau Đúng hay Sai?',
        statements: [
          { text: 'a) Nhịp tim và nhịp thở của vận động viên đều giảm xuống thấp khi đang chạy nước rút.', answer: false, explain: 'Sai. Khi vận động mạnh, nhịp tim và nhịp thở đều tăng nhanh để cung cấp đủ O₂ và đào thải CO₂.' },
          { text: 'b) Nồng độ CO2 trong máu tăng kích thích trung khu hô hấp ở hành não tăng nhịp thở đào thải khí CO2.', answer: true, explain: 'Đúng.' },
          { text: 'c) Tuyến mồ hôi ngừng hẳn bài tiết khi cơ thể vận động mạnh dưới trời nắng nóng.', answer: false, explain: 'Sai. Tuyến mồ hôi tăng tiết để tỏa nhiệt giúp ổn định thân nhiệt.' },
          { text: 'd) Huyết áp giảm sâu xuống mức 0 mmHg để bảo vệ mao mạch tim.', answer: false, explain: 'Sai. Huyết áp tâm thu tăng lên để tăng cung cấp máu và oxy đến các cơ bắp đang hoạt động.' }
        ]
      }
    ];

    const extra_short_11 = [
      { id: 'g11_short_x01', chapter: 1, question: 'Một cây ngô thoát hơi nước mất 200 gam nước để tích lũy được 1 gam chất khô. Hệ số thoát hơi nước của cây ngô này là bao nhiêu?', answer: 200, tolerance: 0, explanation: 'Hệ số thoát hơi nước = lượng nước thoát ra (g) / lượng chất khô tích lũy (g) = 200 / 1 = 200.' },
      { id: 'g11_short_x02', chapter: 1, question: 'Ở người bình thường, thể tích máu tâm thu (lượng máu được 1 tâm thất tống vào động mạch trong 1 nhịp co bóp) khoảng 70 mL. Nếu nhịp tim là 75 nhịp/phút thì lưu lượng tim (thể tích máu bơm trong 1 phút) là bao nhiêu mililít (mL)?', answer: 5250, tolerance: 50, explanation: 'Lưu lượng tim = 70 mL x 75 = 5250 mL/phút (~5,25 lít/phút).' },
      { id: 'g11_short_x03', chapter: 1, question: 'Trong một chu kì tim kéo dài 0,8 giây, pha co của tâm thất kéo dài bao nhiêu giây?', answer: 0.3, tolerance: 0.01, explanation: 'Tâm thất co kéo dài 0,3 giây.' },
      { id: 'g11_short_x04', chapter: 1, question: 'Tim của loài bò sát (trừ cá sấu) có bao nhiêu ngăn?', answer: 3, tolerance: 0, explanation: 'Tim bò sát có 3 ngăn (2 tâm nhĩ, 1 tâm thất) có vách hụt.' },
      { id: 'g11_short_x05', chapter: 1, question: 'Một người uống 1000 mL nước lọc. Sau đó áp suất thẩm thấu máu giảm làm lượng nước tiểu bài tiết ra trong 2 giờ tiếp theo tăng lên. Số lượng quả thận tham gia bài tiết nước tiểu ở người này là bao nhiêu?', answer: 2, tolerance: 0, explanation: 'Người bình thường có 2 quả thận.' },
      { id: 'g11_short_x06', chapter: 2, question: 'Tốc độ truyền xung thần kinh trên sợi thần kinh không có bao myelin khoảng 1 - 2 m/s, trong khi trên sợi có bao myelin có thể đạt tới bao nhiêu mét trên giây (m/s) ?', answer: 100, tolerance: 10, explanation: 'Sợi có bao myelin đạt tốc độ khoảng 100 m/s (từ 100 đến 120 m/s).' },
      { id: 'g11_short_x07', chapter: 2, question: 'Điện thế nghỉ ở màng tế bào mực ống đo được có giá trị khoảng bao nhiêu mili-vôn (mV)?', answer: -70, tolerance: 5, explanation: 'Điện thế nghỉ xấp xỉ -70 mV.' },
      { id: 'g11_short_x08', chapter: 1, question: 'Dạ dày của loài trâu ăn cỏ có bao nhiêu ngăn?', answer: 4, tolerance: 0, explanation: 'Dạ cỏ, dạ tổ ong, dạ lá sách, dạ múi khế = 4 ngăn.' },
      { id: 'g11_short_x09', chapter: 1, question: 'Độ pH bình thường của máu người duy trì ổn định quanh giá trị nào?', answer: 7.4, tolerance: 0.1, explanation: 'pH máu người ổn định từ 7,35 đến 7,45, trung bình khoảng 7,4.' },
      { id: 'g11_short_x10', chapter: 2, question: 'Có bao nhiêu chùy synapse (cúc tận cùng) nằm ở màng trước của một khớp synapse đơn lẻ?', answer: 1, tolerance: 0, explanation: 'Mỗi khớp synapse có 1 cúc tận cùng màng trước tiếp xúc màng sau.' },
      { id: 'g11_short_x11', chapter: 1, question: 'Có bao nhiêu vòng tuần hoàn trong hệ tuần hoàn kép của động vật có xương sống trên cạn (chim, thú)?', answer: 2, tolerance: 0, explanation: 'Gồm 2 vòng: vòng tuần hoàn phổi (nhỏ) và vòng tuần hoàn hệ thống (lớn).' },
      { id: 'g11_short_x12', chapter: 1, question: 'Mỗi phân tử hemoglobin (Hb) trong hồng cầu có thể gắn tối đa bao nhiêu phân tử khí oxygen (O2)?', answer: 4, tolerance: 0, explanation: 'Mỗi Hb có 4 nhân hem chứa Fe2+, mỗi nhân gắn 1 phân tử O2 => tối đa 4 O2.' },
      { id: 'g11_short_x13', chapter: 2, question: 'Cung phản xạ tự vệ rút tay khi chạm vào vật nóng gồm bao nhiêu bộ phận cấu thành cơ bản?', answer: 5, tolerance: 0, explanation: '5 bộ phận: thụ thể, dây cảm giác, tủy sống (TƯTK), dây vận động, cơ tay (cơ quan đáp ứng).' },
      { id: 'g11_short_x14', chapter: 1, question: 'Tỉ lệ phần trăm nước được cây hấp thụ qua rễ rồi thoát hơi ra ngoài khí quyển qua lá chiếm khoảng bao nhiêu phần trăm (%)?', answer: 98, tolerance: 1, explanation: 'Khoảng 98% lượng nước cây hấp thụ bị thoát ra ngoài qua khí khổng.' }
    ];

    extra_mcq_11.forEach(q => { if (!B11.mcq.some(x => x.id === q.id)) B11.mcq.push(q); });
    extra_tf_11.forEach(q => { if (!B11.tf.some(x => x.id === q.id)) B11.tf.push(q); });
    extra_short_11.forEach(q => { if (!B11.short.some(x => x.id === q.id)) B11.short.push(q); });
  }
})();
