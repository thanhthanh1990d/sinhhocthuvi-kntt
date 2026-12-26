/**
 * Ngân hàng câu hỏi chuẩn 4 dạng thức & tỉ lệ nhận thức 4:3:2:1
 * cho Sách đúc túi Sinh (10-11-12):
 * - Phần I: Trắc nghiệm 4 lựa chọn (10 câu: 4 NB • 3 TH • 2 VD • 1 VDC)
 * - Phần II: Đúng / Sai (1 câu 4 ý đủ 4 mức NB / TH / VD / VDC)
 * - Phần III: Trả lời ngắn (4 câu đủ 4 mức NB / TH / VD / VDC)
 * - Phần IV: Tự luận (4 câu kèm hướng dẫn chấm chi tiết)
 */
window.APP_POCKET_BOOK_QUIZZES = (function () {
  const DATA = {
    b01: {
      mcq: [
        { lv: 'NB', q: 'Đơn phân cấu tạo nên phân tử DNA là loại nào sau đây?', opts: ['Amino acid.', 'Nucleotide.', 'Glucose.', 'Acid béo.'], ans: 1, exp: 'DNA cấu tạo theo nguyên tắc đa phân từ 4 loại nucleotide: A, T, G, C.' },
        { lv: 'NB', q: 'Loại base nitrogen nào sau đây KHÔNG có trong cấu trúc của DNA?', opts: ['Adenine (A).', 'Thymine (T).', 'Uracil (U).', 'Cytosine (C).'], ans: 2, exp: 'Uracil (U) chỉ có trong RNA; DNA gồm A, T, G và C.' },
        { lv: 'NB', q: 'Trong phân tử DNA xoắn kép, cặp base nào liên kết bằng 2 liên kết hydrogen?', opts: ['A và T.', 'G và C.', 'A và G.', 'T và C.'], ans: 0, exp: 'A liên kết với T bằng 2 liên kết hydrogen; G liên kết với C bằng 3 liên kết hydrogen.' },
        { lv: 'NB', q: 'Enzyme nào có vai trò nối các đoạn Okazaki trên mạch ra chậm?', opts: ['DNA polymerase.', 'Helicase.', 'DNA ligase.', 'RNA polymerase.'], ans: 2, exp: 'DNA ligase xúc tác hình thành liên kết phosphodiester nối các đoạn Okazaki.' },
        { lv: 'TH', q: 'Phát biểu nào đúng về nguyên tắc bán bảo toàn trong tái bản DNA?', opts: ['Mỗi DNA con gồm 2 mạch hoàn toàn mới.', 'Mỗi DNA con gồm 1 mạch cũ của mẹ và 1 mạch mới tổng hợp.', '1 DNA con giữ cả 2 mạch cũ, DNA kia 2 mạch mới.', 'Không DNA con nào giữ mạch mẹ.'], ans: 1, exp: 'Bán bảo toàn nghĩa là giữ lại một nửa (1 mạch gốc) trong mỗi phân tử DNA con.' },
        { lv: 'TH', q: 'Vì sao trong tái bản DNA, mạch mới trên mạch khuôn 5′→3′ được tổng hợp gián đoạn?', opts: ['Thiếu nucleotide tự do.', 'DNA polymerase chỉ tổng hợp mạch mới theo chiều 5′→3′ ngược chiều tháo xoắn.', 'Không có enzyme helicase.', 'Đoạn mồi chỉ gắn trên mạch dẫn đầu.'], ans: 1, exp: 'Khi chạc ba mở thêm một đoạn, DNA polymerase phải khởi đầu tổng hợp ngược chiều tháo xoắn tạo các đoạn Okazaki.' },
        { lv: 'TH', q: 'Vai trò của đoạn mồi RNA trong quá trình tái bản DNA là:', opts: ['Cắt liên kết hydrogen.', 'Cung cấp đầu 3′-OH tự do cho DNA polymerase.', 'Nối các đoạn Okazaki.', 'Xoắn kép DNA con.'], ans: 1, exp: 'DNA polymerase không thể tự khởi đầu mạch mới nên cần đoạn mồi RNA.' },
        { lv: 'VD', q: 'Một mạch đơn của DNA có trình tự 3′-A-T-G-C-C-A-5′. Trình tự mạch bổ sung tương ứng là:', opts: ['5′-T-A-C-G-G-T-3′.', '3′-T-A-C-G-G-T-5′.', '5′-U-A-C-G-G-U-3′.', '5′-A-T-G-C-C-A-3′.'], ans: 0, exp: 'Áp dụng NTBS (A–T, G–C) và chiều ngược lại: 5′-T-A-C-G-G-T-3′.' },
        { lv: 'VD', q: 'Từ 1 phân tử DNA mẹ nhân đôi liên tiếp 4 lần tạo ra bao nhiêu phân tử DNA con hoàn toàn mới (không giữ mạch gốc)?', opts: ['2.', '8.', '14.', '16.'], ans: 2, exp: 'Tổng DNA con = 2⁴ = 16; trừ 2 DNA con còn giữ 1 mạch gốc → 14 DNA hoàn toàn mới.' },
        { lv: 'VDC', q: 'Một đoạn DNA dài 3400 Å có A chiếm 20% tổng số nucleotide. Tổng số liên kết hydrogen của đoạn DNA là:', opts: ['2400.', '2600.', '2800.', '3000.'], ans: 1, exp: 'N = 2×3400/3,4 = 2000. A = 400, G = 600 ⇒ H = 2A + 3G = 800 + 1800 = 2600.' }
      ],
      tf: {
        stem: 'Khi nói về cấu trúc và cơ chế tái bản DNA theo SGK Sinh học 12 (KNTT), xét các nhận định sau:',
        items: [
          { lv: 'NB', label: 'a', text: 'DNA được cấu tạo từ 4 loại đơn phân nucleotide là A, T, G và C.', ans: true },
          { lv: 'TH', label: 'b', text: 'Trong tái bản DNA, cả hai mạch mới đều được tổng hợp liên tục cùng chiều tháo xoắn.', ans: false },
          { lv: 'VD', label: 'c', text: 'Sau 3 lần tái bản liên tiếp từ 1 DNA mẹ sẽ tạo ra 8 phân tử DNA con.', ans: true },
          { lv: 'VDC', label: 'd', text: 'Nếu 1 DNA đánh dấu ¹⁵N nhân đôi 4 lần trong môi trường ¹⁴N thì có 2 DNA con chứa hoàn toàn ¹⁵N.', ans: false }
        ],
        exp: 'a Đúng; b Sai (mạch khuôn 5′→3′ tổng hợp gián đoạn tạo Okazaki); c Đúng (2³ = 8); d Sai (2 DNA con chứa 1 mạch ¹⁵N và 1 mạch ¹⁴N).'
      },
      short: [
        { lv: 'NB', q: 'Phân tử DNA được cấu tạo từ bao nhiêu loại nucleotide?', ans: '4', exp: 'Gồm 4 loại nucleotide: A, T, G và C.' },
        { lv: 'TH', q: 'Cặp base G – C trong phân tử DNA liên kết bằng bao nhiêu liên kết hydrogen?', ans: '3', exp: 'G liên kết bổ sung với C bằng 3 liên kết hydrogen.' },
        { lv: 'VD', q: 'Từ 1 DNA mẹ tái bản liên tiếp 5 lần tạo ra bao nhiêu phân tử DNA con?', ans: '32', exp: '2⁵ = 32 phân tử DNA con.' },
        { lv: 'VDC', q: 'Một đoạn DNA có A = 300, G = 450. Tổng số liên kết hydrogen là bao nhiêu?', ans: '1950', exp: 'H = 2×300 + 3×450 = 600 + 1350 = 1950.' }
      ],
      essay: [
        { lv: 'NB', q: 'Nêu 3 chức năng sinh học chính của phân tử DNA.', rubric: 'Lưu giữ thông tin di truyền (1,0đ); bảo quản thông tin di truyền (0,5đ); truyền đạt thông tin di truyền qua các thế hệ (1,0đ).' },
        { lv: 'TH', q: 'Giải thích vì sao cấu trúc xoắn kép theo nguyên tắc bổ sung giúp DNA bảo quản thông tin di truyền ổn định.', rubric: 'Nhiều liên kết hydrogen giúp bền nhưng dễ tách mạch (1,0đ); khung đường–phosphate bền vững (0,75đ); dễ sửa sai nhờ mạch đối diện (0,75đ).' },
        { lv: 'VD', q: 'Trình bày 4 giai đoạn của quá trình tái bản DNA (chú ý vai trò helicase, DNA polymerase và DNA ligase).', rubric: 'Tháo xoắn tạo chạc chữ Y (0,75đ); tổng hợp liên tục trên khuôn 3′→5′ & gián đoạn Okazaki ngược chiều trên khuôn 5′→3′ (1,0đ); nối Okazaki bằng DNA ligase (0,5đ); 2 DNA con xoắn kép lại theo NT bán bảo toàn (0,25đ).' },
        { lv: 'VDC', q: 'Nếu enzyme DNA ligase bị bất hoạt trong tế bào đang phân chia, quá trình tái bản DNA sẽ bị ảnh hưởng thế nào? Giải thích.', rubric: 'Mạch dẫn đầu tổng hợp bình thường (0,5đ); mạch ra chậm còn nhiều đoạn Okazaki rời rạc chưa nối (1,25đ); DNA con đứt gãy, cản trở phân bào (0,75đ).' }
      ]
    },
    b02: {
      mcq: [
        { lv: 'NB', q: 'Loại RNA nào mang bộ ba mã hoá (codon) làm khuôn tổng hợp protein?', opts: ['mRNA.', 'tRNA.', 'rRNA.', 'DNA.'], ans: 0, exp: 'mRNA (RNA thông tin) mang các codon quy định trình tự amino acid.' },
        { lv: 'NB', q: 'Bộ ba nào sau đây là codon mở đầu quá trình dịch mã trên mRNA?', opts: ['UAA.', 'AUG.', 'UAG.', 'UGA.'], ans: 1, exp: 'AUG là mã mở đầu (mã hoá Methionine ở sinh vật nhân thực).' },
        { lv: 'NB', q: 'Quá trình dịch mã tổng hợp chuỗi polypeptide diễn ra ở bào quan nào?', opts: ['Nhân tế bào.', 'Ribosome.', 'Ty thể.', 'Bộ máy Golgi.'], ans: 1, exp: 'Ribosome đọc trình tự codon trên mRNA và lắp ghép amino acid.' },
        { lv: 'NB', q: 'Enzyme chính xúc tác tổng hợp phân tử mRNA trong quá trình phiên mã là:', opts: ['DNA polymerase.', 'RNA polymerase.', 'DNA ligase.', 'Amylase.'], ans: 1, exp: 'RNA polymerase trượt dọc mạch khuôn DNA 3′→5′ để tổng hợp mRNA 5′→3′.' },
        { lv: 'TH', q: 'Đặc điểm nào của mã di truyền cho thấy nhiều bộ ba khác nhau có thể cùng mã hoá 1 amino acid?', opts: ['Tính phổ biến.', 'Tính đặc hiệu.', 'Tính thoái hoá.', 'Tính liên tục.'], ans: 2, exp: 'Tính thoái hoá: trừ AUG và UGG, nhiều codon cùng mã hoá 1 loại amino acid.' },
        { lv: 'TH', q: 'Trong quá trình dịch mã, phân tử trực tiếp vận chuyển amino acid đến ribosome là:', opts: ['mRNA.', 'tRNA.', 'rRNA.', 'DNA.'], ans: 1, exp: 'tRNA mang amino acid tương ứng và có anticodon khớp bổ sung codon.' },
        { lv: 'TH', q: 'Khi ribosome trượt gặp một trong 3 mã kết thúc (UAA, UAG, UGA) thì:', opts: ['Thêm amino acid mới.', 'Quá trình dịch mã dừng lại, 2 tiểu phần ribosome tách rời.', 'Phiên mã bắt đầu lại.', 'DNA tháo xoắn.'], ans: 1, exp: 'Không có tRNA mang anticodon khớp mã kết thúc nên dịch mã kết thúc và giải phóng chuỗi polypeptide.' },
        { lv: 'VD', q: 'Một đoạn mạch khuôn DNA có trình tự 3′-T-A-C-G-G-A-5′. Trình tự mRNA được phiên mã là:', opts: ['5′-A-U-G-C-C-U-3′.', '5′-A-T-G-C-C-T-3′.', '3′-A-U-G-C-C-U-5′.', '5′-U-A-C-G-G-A-3′.'], ans: 0, exp: 'Phiên mã theo NTBS (A–U, T–A, G–C, C–G) chiều 5′→3′: 5′-A-U-G-C-C-U-3′.' },
        { lv: 'VD', q: 'Một phân tử mRNA có chiều dài 1530 Å (không tính intron). Số nucleotide của phân tử mRNA này là:', opts: ['450.', '900.', '150.', '3060.'], ans: 0, exp: 'mRNA là 1 mạch nên rN = L / 3,4 = 1530 / 3,4 = 450 nucleotide.' },
        { lv: 'VDC', q: 'Một mRNA trưởng thành có 900 nucleotide (có 1 mã mở đầu và 1 mã kết thúc). Chuỗi polypeptide hoàn chỉnh sau khi cắt Met mở đầu gồm bao nhiêu amino acid?', opts: ['300.', '299.', '298.', '297.'], ans: 2, exp: 'Số codon = 900/3 = 300; trừ 1 mã kết thúc còn 299 aa; cắt Met mở đầu còn 298 aa.' }
      ],
      tf: {
        stem: 'Khi nói về quá trình phiên mã, dịch mã và mã di truyền, xét các nhận định sau:',
        items: [
          { lv: 'NB', label: 'a', text: 'Mã di truyền là mã bộ ba gồm 64 codon, trong đó có 3 codon kết thúc là UAA, UAG, UGA.', ans: true },
          { lv: 'TH', label: 'b', text: 'Trong quá trình phiên mã, RNA polymerase tổng hợp mRNA theo chiều 3′→5′.', ans: false },
          { lv: 'VD', label: 'c', text: 'Nếu mạch khuôn DNA là 3′-TAC-5′ thì codon mở đầu tương ứng trên mRNA là 5′-AUG-3′.', ans: true },
          { lv: 'VDC', label: 'd', text: 'Một mRNA có 600 nucleotide sẽ tổng hợp được chuỗi polypeptide hoàn chỉnh gồm đúng 200 amino acid.', ans: false }
        ],
        exp: 'a Đúng; b Sai (RNA pol tổng hợp mRNA theo chiều 5′→3′); c Đúng; d Sai (phải trừ mã kết thúc → 199, hoặc cắt Met còn 198).'
      },
      short: [
        { lv: 'NB', q: 'Mã di truyền có tổng cộng bao nhiêu bộ ba (codon)?', ans: '64', exp: '4³ = 64 bộ ba.' },
        { lv: 'TH', q: 'Có bao nhiêu bộ ba kết thúc KHÔNG mã hoá amino acid?', ans: '3', exp: 'Gồm 3 bộ ba: UAA, UAG và UGA.' },
        { lv: 'VD', q: 'Một đoạn mRNA có 300 nucleotide chứa bao nhiêu bộ ba (codon)?', ans: '100', exp: '300 / 3 = 100 codon.' },
        { lv: 'VDC', q: 'Một mRNA có 1200 nucleotide tổng hợp chuỗi polypeptide gồm bao nhiêu amino acid (chưa cắt Met mở đầu, đã trừ mã kết thúc)?', ans: '399', exp: '1200 / 3 - 1 = 399 amino acid.' }
      ],
      essay: [
        { lv: 'NB', q: 'Phân biệt chức năng chính của 3 loại RNA: mRNA, tRNA và rRNA.', rubric: 'mRNA làm khuôn dịch mã (1,0đ); tRNA vận chuyển amino acid (0,75đ); rRNA cấu tạo ribosome (0,75đ).' },
        { lv: 'TH', q: 'Nêu 4 đặc điểm cơ bản của mã di truyền và cho ví dụ về tính thoái hoá.', rubric: 'Liên tục, không chồng lấp, thoái hoá, phổ biến (1,5đ); nêu đúng ví dụ ≥2 codon mã hoá cùng 1 aa (1,0đ).' },
        { lv: 'VD', q: 'Trình bày 3 giai đoạn của quá trình dịch mã tại ribosome.', rubric: 'Khởi đầu tại AUG với tRNA-Met (0,75đ); kéo dài: tRNA mang aa khớp anticodon–codon, tạo LK peptide, trượt 5′→3′ (1,0đ); kết thúc ở UAA/UAG/UGA tách 2 tiểu phần ribosome (0,75đ).' },
        { lv: 'VDC', q: 'Vì sao trong tế bào thường có nhiều ribosome cùng trượt trên 1 phân tử mRNA (polysome)? Nêu ý nghĩa sinh học.', rubric: 'Tăng tốc độ và năng suất tổng hợp nhiều chuỗi polypeptide giống nhau cùng lúc (1,5đ); tiết kiệm mRNA và đáp ứng kịp thời nhu cầu protein của tế bào (1,0đ).' }
      ]
    },
    b03: {
      mcq: [
        { lv: 'NB', q: 'Thành phần nào sau đây KHÔNG nằm trong cấu trúc của một operon Lac ở vi khuẩn E. coli?', opts: ['Vùng khởi động (P).', 'Vùng vận hành (O).', 'Gene điều hoà (lacI).', 'Cụm gene cấu trúc (lacZ, lacY, lacA).'], ans: 2, exp: 'Gene điều hoà lacI nằm trước và tách biệt bên ngoài cụm operon Lac.' },
        { lv: 'NB', q: 'Trong mô hình operon Lac, vùng nào là nơi protein ức chế bám vào để ngăn cản phiên mã?', opts: ['Vùng khởi động (P).', 'Vùng vận hành (O).', 'Gene lacZ.', 'Gene lacI.'], ans: 1, exp: 'Protein ức chế (Repressor) bám đặc hiệu vào vùng vận hành (O) để chặn RNA polymerase.' },
        { lv: 'NB', q: 'Chất cảm ứng trực tiếp gắn làm biến đổi cấu hình protein ức chế trong operon Lac là:', opts: ['Glucose.', 'Allolactose (đồng phân của lactose).', 'Tinh bột.', 'Acid amin.'], ans: 1, exp: 'Allolactose (tạo ra từ lactose) gắn vào protein ức chế làm nó mất khả năng bám vùng O.' },
        { lv: 'NB', q: 'Gene cấu trúc lacZ trong operon Lac mã hoá cho enzyme nào sau đây?', opts: ['DNA polymerase.', 'β-galactosidase.', 'RNA polymerase.', 'DNA ligase.'], ans: 1, exp: 'lacZ mã hoá β-galactosidase; lacY mã hoá permease; lacA mã hoá transacetylase.' },
        { lv: 'TH', q: 'Khi môi trường nuôi cấy E. coli KHÔNG có lactose, hiện tượng nào xảy ra?', opts: ['Operon Lac phiên mã mạnh tạo nhiều enzyme.', 'Protein ức chế bám vào vùng O, chặn RNA polymerase nên operon TẮT.', 'Gene điều hoà lacI ngừng phiên mã.', 'RNA polymerase không nhận diện được gene lacI.'], ans: 1, exp: 'Không có lactose → không có allolactose → chất ức chế bám chặt O, ngăn phiên mã Z–Y–A.' },
        { lv: 'TH', q: 'Vì sao khi môi trường CÓ lactose và THIẾU glucose thì operon Lac biểu hiện MẠNH nhất?', opts: ['Glucose bất hoạt RNA polymerase.', 'Không có glucose làm tăng cAMP → phức hệ cAMP–CAP bám vùng CAP tăng tốc phiên mã.', 'Allolactose bị glucose phân giải.', 'Vùng O bị mất chức năng.'], ans: 1, exp: 'Glucose thấp giúp cAMP tăng cao, tạo phức hệ cAMP–CAP hỗ trợ RNA polymerase bám mạnh vào vùng P.' },
        { lv: 'TH', q: 'Gene điều hoà lacI có đặc điểm hoạt động như thế nào trong tế bào E. coli bình thường?', opts: ['Chỉ phiên mã khi có lactose.', 'Chỉ phiên mã khi không có lactose.', 'Phiên mã liên tục dù có hay không có lactose.', 'Không bao giờ phiên mã.'], ans: 2, exp: 'Gene điều hoà lacI phiên mã liên tục tạo lượng ổn định protein ức chế trong tế bào.' },
        { lv: 'VD', q: 'Nếu một chủng E. coli mang đột biến làm vùng vận hành (O) mất khả năng bám protein ức chế (lacOᶜ), operon Lac sẽ hoạt động thế nào?', opts: ['Luôn TẮT kể cả khi có lactose.', 'Luôn MỞ phiên mã Z–Y–A kể cả khi không có lactose.', 'Chỉ mở khi thêm glucose.', 'Chỉ tạo enzyme lacZ mà không tạo lacY, lacA.'], ans: 1, exp: 'Chất ức chế không bám được vào Oᶜ → RNA polymerase luôn trượt qua phiên mã Z, Y, A.' },
        { lv: 'VD', q: 'Chủng E. coli mang đột biến lacI⁻ (tạo protein ức chế hỏng không bám được vùng O) khi sống trong môi trường KHÔNG có lactose sẽ:', opts: ['Không tạo enzyme phân giải lactose.', 'Vẫn tổng hợp mRNA và enzyme từ lacZ, lacY, lacA liên tục.', 'Tự phân huỷ DNA.', 'Ngừng tổng hợp mọi protein.'], ans: 1, exp: 'Đột biến lacI⁻ làm mất chốt khoá vùng O → operon Lac biểu hiện cơ định (liên tục).' },
        { lv: 'VDC', q: 'Ở chủng đột biến siêu ức chế (lacIˢ), protein ức chế vẫn bám được O nhưng MẤT khả năng gắn allolactose. Khi nuôi trong môi trường có lactose và không có glucose, mức biểu hiện operon là:', opts: ['100% (rất mạnh).', 'Khoảng 28% (yếu).', '0% (luôn TẮT).', 'Chỉ tăng gấp đôi so với bình thường.'], ans: 2, exp: 'Vì allolactose không gắn được để bất hoạt protein ức chế, chất ức chế luôn khoá chặt vùng O nên operon luôn TẮT.' }
      ],
      tf: {
        stem: 'Khi nói về cơ chế điều hoà hoạt động của operon Lac ở vi khuẩn E. coli, xét các nhận định sau:',
        items: [
          { lv: 'NB', label: 'a', text: 'Operon Lac gồm 3 thành phần theo thứ tự: vùng khởi động (P), vùng vận hành (O) và cụm gene cấu trúc (lacZ, lacY, lacA).', ans: true },
          { lv: 'TH', label: 'b', text: 'Khi môi trường có lactose, gene điều hoà lacI sẽ ngừng phiên mã để mở operon.', ans: false },
          { lv: 'VD', label: 'c', text: 'Khi môi trường có cả lactose lẫn glucose ở nồng độ cao, operon Lac vẫn phiên mã nhưng ở mức yếu.', ans: true },
          { lv: 'VDC', label: 'd', text: 'Đột biến làm hỏng vùng khởi động (P) của operon Lac sẽ khiến cụm gene Z–Y–A luôn phiên mã liên tục dù không có lactose.', ans: false }
        ],
        exp: 'a Đúng; b Sai (lacI vẫn phiên mã bình thường, nhưng protein ức chế bị allolactose bất hoạt); c Đúng (thiếu phức hệ cAMP–CAP nên phiên mã yếu); d Sai (hỏng P làm RNA polymerase không bám được → operon luôn TẮT).'
      },
      short: [
        { lv: 'NB', q: 'Cụm gene cấu trúc trong operon Lac ở vi khuẩn E. coli gồm bao nhiêu gene?', ans: '3', exp: 'Gồm 3 gene cấu trúc: lacZ, lacY và lacA.' },
        { lv: 'TH', q: 'Có bao nhiêu điều kiện môi trường (trong 4 tổ hợp ±Lactose, ±Glucose) làm operon Lac phiên mã MẠNH nhất?', ans: '1', exp: 'Chỉ duy nhất 1 tổ hợp: Có lactose (+Lac) và Thiếu/Không glucose (−Glu).' },
        { lv: 'VD', q: 'Trong 4 chủng (WT, lacI⁻, lacOᶜ, lacIˢ) nuôi ở môi trường KHÔNG có lactose, có bao nhiêu chủng vẫn phiên mã tạo enzyme?', ans: '2', exp: 'Gồm 2 chủng là lacI⁻ và lacOᶜ (cả hai đều mất khả năng khoá vùng O).' },
        { lv: 'VDC', q: 'Nếu operon Lac ở chủng WT phiên mã 100% khi (+Lac, −Glu) và ~28% khi (+Lac, +Glu), khi (−Lac, +Glu) mức enzyme là bao nhiêu phần trăm?', ans: '0', exp: 'Không có lactose → protein ức chế khoá chặt vùng O → mức enzyme là 0%.' }
      ],
      essay: [
        { lv: 'NB', q: 'Nêu cấu trúc của operon Lac và chức năng của từng thành phần.', rubric: 'Vùng P: nơi RNA pol bám khởi đầu (0,75đ); vùng O: nơi protein ức chế bám chặn phiên mã (0,75đ); cụm gene cấu trúc lacZ, lacY, lacA mã hoá các enzyme phân giải lactose (1,0đ).' },
        { lv: 'TH', q: 'Giải thích cơ chế đóng – mở operon Lac khi môi trường chuyển từ KHÔNG có lactose sang CÓ lactose.', rubric: 'Không lactose: chất ức chế bám O chặn RNA pol → TẮT (1,0đ); Có lactose: allolactose gắn đổi cấu hình chất ức chế → rời O, RNA pol trượt qua Z–Y–A tổng hợp enzyme (1,5đ).' },
        { lv: 'VD', q: 'Phân biệt mức độ biểu hiện của operon Lac trong hai trường hợp: (+Lac, −Glu) và (+Lac, +Glu).', rubric: 'Cả hai đều không bị chặn ở vùng O (0,5đ); (+Lac, −Glu): cAMP cao tạo phức hệ cAMP–CAP kích hoạt mạnh 100% (1,0đ); (+Lac, +Glu): thiếu cAMP–CAP nên chỉ phiên mã yếu ~28% (1,0đ).' },
        { lv: 'VDC', q: 'Một chủng E. coli đột biến vẫn sản xuất β-galactosidase đều đặn ngay cả khi môi trường không có lactose. Hãy nêu 2 giả thuyết đột biến có thể giải thích hiện tượng này.', rubric: 'Giả thuyết 1: đột biến gene lacI⁻ làm protein ức chế mất chức năng/không bám được O (1,25đ); Giả thuyết 2: đột biến vùng vận hành lacOᶜ làm chất ức chế bình thường không nhận diện bám được O (1,25đ).' }
      ]
    },
    b04: {
      mcq: [
        { lv: 'NB', q: 'Đột biến điểm là những biến đổi trong cấu trúc DNA liên quan đến:', opts: ['Một nhiễm sắc thể.', 'Một cặp nucleotide.', 'Cả hệ gene.', 'Một nhóm gene liên kết.'], ans: 1, exp: 'Đột biến điểm chỉ liên quan đến 1 cặp nucleotide (mất, thêm hoặc thay thế 1 cặp nu).' },
        { lv: 'NB', q: 'Dạng đột biến điểm nào sau đây làm thay đổi chiều dài phân tử DNA?', opts: ['Thay thế cặp A–T bằng G–C.', 'Thay thế cặp G–C bằng C–G.', 'Mất 1 cặp nucleotide.', 'Thay thế cặp A–T bằng T–A.'], ans: 2, exp: 'Mất hoặc thêm 1 cặp nu làm giảm/tăng chiều dài gene đi 3,4 Å; thay thế giữ nguyên chiều dài.' },
        { lv: 'NB', q: 'Bệnh thiếu máu hồng cầu hình liềm (HbS) ở người phát sinh do dạng đột biến nào trên gene β-globin (HBB)?', opts: ['Mất 1 cặp nucleotide.', 'Thêm 1 cặp nucleotide.', 'Thay thế 1 cặp A–T bằng T–A (GAG → GTG).', 'Mất cả đoạn gene.'], ans: 2, exp: 'Tại codon 6 của gene HBB, GAG (Glu) đổi thành GTG (Val) làm hồng cầu biến dạng hình liềm khi thiếu O₂.' },
        { lv: 'NB', q: 'Tia UV tác động lên DNA thường gây ra dạng tổn thương đặc trưng nào?', opts: ['Đứt đôi phân tử DNA.', 'Tạo liên kết cộng hoá trị giữa 2 Thymine liền kề (dimer T=T).', 'Chuyển đổi RNA thành DNA.', 'Nhân đôi số nhiễm sắc thể.'], ans: 1, exp: 'Tia UV tạo dimer T=T làm biến dạng trục xoắn kép, dễ gây sai sót khi tái bản nếu không được sửa sai (NER).' },
        { lv: 'TH', q: 'Vì sao đột biến thay thế 1 cặp nu đôi khi KHÔNG làm thay đổi chuỗi polypeptide (đột biến đồng nghĩa)?', opts: ['Do enzyme DNA ligase sửa lại.', 'Nhờ tính thoái hoá của mã di truyền (nhiều codon cùng mã hoá 1 amino acid).', 'Do ribosome bỏ qua codon đột biến.', 'Vì tất cả đột biến đều có lợi.'], ans: 1, exp: 'Ví dụ GAG và GAA đều mã hoá Glu → đột biến im lặng không đổi amino acid.' },
        { lv: 'TH', q: 'Đột biến vô nghĩa (Nonsense) gây hậu quả nghiêm trọng vì:', opts: ['Tăng chiều dài chuỗi polypeptide gấp đôi.', 'Tạo ra mã dừng sớm (UAA, UAG hoặc UGA) làm cắt cụt chuỗi polypeptide, thường mất chức năng.', 'Không thể tạo ra mRNA.', 'Luôn làm biến đổi hồng cầu thành hình liềm.'], ans: 1, exp: 'Khi codon mã hoá aa đổi thành mã dừng, dịch mã kết thúc sớm tạo protein ngắn mất chức năng (ở gene HBB gây thiếu β-globin / β-thalassemia, khác với đột biến HbS tạo hình liềm).' },
        { lv: 'TH', q: 'Dạng đột biến điểm nào thường gây hậu quả nghiêm trọng nhất đối với cấu trúc chuỗi polypeptide?', opts: ['Thay thế 1 cặp nu ở cuối gene.', 'Thay thế 1 cặp nu đồng nghĩa.', 'Mất hoặc thêm 1 cặp nu ở gần đầu vùng mã hoá (dịch khung).', 'Thay thế 1 cặp nu trong vùng intron không mã hoá.'], ans: 2, exp: 'Mất/thêm 1 cặp nu làm dịch toàn bộ khung đọc bộ ba từ vị trí đột biến trở về sau.' },
        { lv: 'VD', q: 'Một gene bị đột biến điểm làm chiều dài KHÔNG đổi nhưng số liên kết hydrogen GIẢM đi 1. Đó là dạng đột biến nào?', opts: ['Mất 1 cặp A–T.', 'Thay thế 1 cặp G–C bằng 1 cặp A–T.', 'Thay thế 1 cặp A–T bằng 1 cặp G–C.', 'Thêm 1 cặp A–T.'], ans: 1, exp: 'Chiều dài không đổi → thay thế; H giảm 1 → thay G–C (3 LK) bằng A–T (2 LK).' },
        { lv: 'VD', q: 'Xét đoạn mạch mã hoá bắt đầu từ codon thứ 4 của gene HBB: 5′-ACT(4)-CCT(5)-GAG(6)-GAG(7)-AAG(8)-3′. Nếu mất 1 nucleotide A ở vị trí thứ 8 (trong bộ ba thứ 3 của đoạn), chuỗi mRNA bị biến đổi từ codon nào?', opts: ['Codon thứ 4 (ACU).', 'Codon thứ 5 (CCU).', 'Codon thứ 6 (GAG → GGA...).', 'Không bị ảnh hưởng.'], ans: 2, exp: 'Mất A tại vị trí thứ 8 của đoạn (chính là base thứ 2 trong codon thứ 6 — GAG) làm lệch toàn bộ khung đọc từ codon thứ 6 trở đi.' },
        { lv: 'VDC', q: 'Một gene dài 5100 Å bị đột biến điểm mất 1 cặp G–C. Chiều dài và số liên kết hydrogen của gene sau đột biến thay đổi thế nào?', opts: ['Giảm 3,4 Å và giảm 2 liên kết H.', 'Giảm 3,4 Å và giảm 3 liên kết H.', 'Tăng 3,4 Å và giảm 3 liên kết H.', 'Không đổi chiều dài và giảm 3 liên kết H.'], ans: 1, exp: 'Mỗi cặp G–C dài 3,4 Å và có 3 liên kết hydrogen → mất 1 cặp G–C làm giảm 3,4 Å và giảm 3 LK H.' }
      ],
      tf: {
        stem: 'Khi nói về đột biến gene và hệ quả của đột biến điểm trên phân tử sinh học, xét các nhận định sau:',
        items: [
          { lv: 'NB', label: 'a', text: 'Đột biến gene là nguồn nguyên liệu sơ cấp chủ yếu cho quá trình tiến hoá và chọn giống.', ans: true },
          { lv: 'TH', label: 'b', text: 'Mọi đột biến thay thế 1 cặp nucleotide ở vùng mã hoá đều làm thay đổi ít nhất 1 amino acid.', ans: false },
          { lv: 'VD', label: 'c', text: 'Đột biến HbS (GAG → GTG ở codon 6 gene HBB) làm thay thế Glu thành Val khiến hồng cầu biến dạng hình liềm khi thiếu O₂.', ans: true },
          { lv: 'VDC', label: 'd', text: 'Đột biến thêm 1 cặp A–T sẽ làm chiều dài gene tăng 3,4 Å và tăng 3 liên kết hydrogen.', ans: false }
        ],
        exp: 'a Đúng; b Sai (đột biến đồng nghĩa giữ nguyên amino acid); c Đúng; d Sai (cặp A–T chỉ có 2 liên kết hydrogen nên H tăng 2, không phải 3).'
      },
      short: [
        { lv: 'NB', q: 'Đột biến điểm gồm bao nhiêu dạng cơ bản (mất, thêm, thay thế)?', ans: '3', exp: 'Gồm 3 dạng cơ bản: mất 1 cặp nu, thêm 1 cặp nu, thay thế 1 cặp nu.' },
        { lv: 'TH', q: 'Thay thế 1 cặp A–T bằng 1 cặp G–C làm số liên kết hydrogen của gene tăng thêm bao nhiêu?', ans: '1', exp: '3 − 2 = +1 liên kết hydrogen.' },
        { lv: 'VD', q: 'Đột biến mất 2 cặp G–C làm chiều dài gene giảm đi bao nhiêu Ångström (Å)?', ans: '6,8', exp: '2 × 3,4 Å = 6,8 Å.' },
        { lv: 'VDC', q: 'Một gene bị mất 1 cặp A–T và thay 1 cặp G–C bằng 1 cặp A–T. Tổng số liên kết hydrogen giảm đi bao nhiêu?', ans: '3', exp: 'Mất 1 cặp A–T (−2) và thay G–C→A–T (−1) ⇒ giảm tổng cộng 3 liên kết H.' }
      ],
      essay: [
        { lv: 'NB', q: 'Nêu khái niệm đột biến gene và phân biệt với thể đột biến.', rubric: 'Đột biến gene: biến đổi trong cấu trúc DNA liên quan 1 hoặc một số cặp nu (1,25đ); Thể đột biến: cá thể mang gene đột biến đã biểu hiện thành kiểu hình (1,25đ).' },
        { lv: 'TH', q: 'Giải thích cơ chế gây đột biến của tia UV và vai trò của hệ thống sửa sai cắt bỏ (NER).', rubric: 'Tia UV tạo liên kết cộng hoá trị nối 2 Thymine liền kề thành dimer T=T làm biến dạng xoắn kép (1,25đ); NER cắt bỏ đoạn hỏng và tổng hợp lại mạch chuẩn giúp giảm tỉ lệ đột biến (1,25đ).' },
        { lv: 'VD', q: 'So sánh hậu quả của đột biến thay thế 1 cặp nu (đồng nghĩa, sai nghĩa, vô nghĩa) với đột biến mất/thêm 1 cặp nu (dịch khung).', rubric: 'Thay thế chỉ ảnh hưởng tối đa 1 codon/1 aa (trừ vô nghĩa tạo mã dừng sớm) (1,25đ); mất/thêm 1 cặp nu dịch toàn bộ khung đọc từ vị trí đột biến trở về sau (1,25đ).' },
        { lv: 'VDC', q: 'Trình bày chuỗi nhân quả từ cấp độ DNA đến tế bào ở bệnh thiếu máu hồng cầu hình liềm (HbS).', rubric: 'DNA: thay A–T → T–A tại codon 6 HBB (0,75đ); mRNA: GAG → GUG (0,5đ); Protein: Glu → Val (0,5đ); Tế bào: phân tử HbS kết tụ khi thiếu O₂ làm hồng cầu biến dạng hình liềm, tắc mao mạch (0,75đ).' }
      ]
    },
    b05: {
      mcq: [
        { lv: 'NB', q: 'Enzyme nào được ví như "chiếc kéo phân tử" dùng để cắt DNA tại trình tự đặc hiệu trong công nghệ DNA tái tổ hợp?', opts: ['DNA ligase.', 'Restrictase (enzyme cắt giới hạn).', 'Taq polymerase.', 'Helicase.'], ans: 1, exp: 'Restrictase (như EcoRI) nhận biết và cắt DNA tại trình tự palindrome đặc hiệu, thường tạo đầu dính bổ sung.' },
        { lv: 'NB', q: 'Trong kỹ thuật chuyển gene vào vi khuẩn E. coli, thể truyền (vector) phổ biến nhất là:', opts: ['Ribosome.', 'Plasmid.', 'Màng tế bào.', 'Ty thể.'], ans: 1, exp: 'Plasmid là phân tử DNA vòng nhỏ trong tế bào chất vi khuẩn, tự nhân đôi độc lập và thường mang gene kháng kháng sinh chọn lọc.' },
        { lv: 'NB', q: 'Thành phần chịu nhiệt giúp tổng hợp mạch DNA mới ở bước 72°C trong phản ứng PCR là:', opts: ['DNA ligase.', 'Taq polymerase.', 'Restrictase EcoRI.', 'RNA polymerase II.'], ans: 1, exp: 'Taq polymerase tách từ vi khuẩn suối nước nóng Thermus aquaticus bền vững qua nhiều chu kì nhiệt 94°C.' },
        { lv: 'NB', q: 'Trong hệ thống chỉnh sửa gene CRISPR–Cas9, vai trò của phân tử sgRNA là:', opts: ['Cắt đứt liên kết phosphodiester.', 'Dẫn đường đưa enzyme Cas9 tới đúng trình tự DNA đích.', 'Kháng lại kháng sinh Ampicillin.', 'Tạo năng lượng ATP cho phản ứng.'], ans: 1, exp: 'sgRNA (~20 nt dẫn đường) bắt cặp bổ sung với mạch đích để định vị chính xác nơi Cas9 thực hiện vết cắt kép.' },
        { lv: 'TH', q: 'Vì sao khi tạo DNA tái tổ hợp, người ta phải dùng CÙNG một loại enzyme cắt giới hạn (như EcoRI) cắt cả plasmid lẫn gene cần chuyển?', opts: ['Để tiết kiệm chi phí hoá chất.', 'Để tạo ra các đầu dính bổ sung khớp nhau giúp hai đoạn DNA bắt cặp trước khi ligase nối.', 'Để phá huỷ gene kháng kháng sinh trên plasmid.', 'Để biến đổi gene đích thành mRNA.'], ans: 1, exp: 'Cùng một restrictase tạo cùng loại đầu dính (VD: 5′-AATT-3′ với EcoRI) giúp bắt cặp hydrogen đặc hiệu trước khi ligase nối lại.' },
        { lv: 'TH', q: 'Trong kỹ thuật điện di gel agarose, các đoạn DNA tách nhau ra theo kích thước và di chuyển về phía cực dương (+) vì:', opts: ['DNA tích điện dương và mảnh dài chạy nhanh hơn.', 'DNA tích điện âm (−) và mảnh ngắn ít cản trở nên chạy nhanh/xa hơn.', 'DNA trung hoà điện tích và trôi theo dòng nước.', 'Chỉ có đoạn DNA đột biến mới mang điện tích âm.'], ans: 1, exp: 'Nhóm phosphate mang điện âm nên DNA hướng về cực (+); mạng lưới gel agarose cản mảnh dài nhiều hơn nên mảnh ngắn chạy xa nhất.' },
        { lv: 'TH', q: 'Trình tự 3 bước nhiệt diễn ra theo đúng thứ tự trong MỘT chu kì PCR chuẩn là:', opts: ['Bắt cặp mồi (55°C) → Biến tính (94°C) → Kéo dài (72°C).', 'Biến tính (94°C) → Kéo dài (72°C) → Bắt cặp mồi (55°C).', 'Biến tính (94°C) → Bắt cặp mồi (55°C) → Kéo dài (72°C).', 'Kéo dài (72°C) → Biến tính (94°C) → Bắt cặp mồi (55°C).'], ans: 2, exp: 'Mỗi chu kì PCR gồm: tách 2 mạch (94°C) → mồi bám vào mạch khuôn (55°C) → Taq polymerase kéo dài 5′→3′ (72°C).' },
        { lv: 'VD', q: 'Trên đĩa thạch có chứa kháng sinh Ampicillin sau bước biến nạp plasmid mang gene ampᴿ và gene insulin, những khuẩn lạc mọc được chắc chắn:', opts: ['Chết toàn bộ vì kháng sinh.', 'Đã tiếp nhận plasmid mang gene ampᴿ (cần sàng lọc tiếp để chắc chắn mang gene đích).', 'Không chứa bất kì phân tử plasmid nào.', 'Là tế bào nhân thực bị nhiễm khuẩn.'], ans: 1, exp: 'Gene ampᴿ giúp vi khuẩn sống sót trên đĩa có Ampicillin (chọn lọc dương); dòng mang đúng gene chèn cần kiểm tra thêm (VD: PCR/điện di hoặc xanh–trắng).' },
        { lv: 'VD', q: 'Trong chỉnh sửa gene bằng CRISPR–Cas9, nếu mục tiêu là SỬA CHÍNH XÁC một đột biến điểm trên gene HBB (từ HbS về HbA), cần cung cấp thêm điều gì để tế bào sửa theo cơ chế HDR?', opts: ['Thêm nhiệt độ 94°C.', 'Một đoạn DNA khuôn mẫu mang trình tự bình thường (template).', 'Một phân tử plasmid không mang gene.', 'Chỉ cần thêm kháng sinh Ampicillin.'], ans: 1, exp: 'HDR (sửa chữa theo khuôn tương đồng) đòi hỏi đoạn DNA khuôn lành để thay thế chính xác vùng tổn thương; nếu không có khuôn sẽ dễ đi theo NHEJ gây chèn/mất bp.' },
        { lv: 'VDC', q: 'Từ 1 phân tử DNA khuôn ban đầu, sau 10 chu kì PCR lí tưởng (hiệu suất 100%) thu được bao nhiêu phân tử DNA con?', opts: ['20 phân tử.', '512 phân tử.', '1024 phân tử.', '2048 phân tử.'], ans: 2, exp: 'Áp dụng N = N₀ × 2ⁿ = 1 × 2¹⁰ = 1024 phân tử DNA con.' }
      ],
      tf: {
        stem: 'Khi nói về công nghệ di truyền (DNA tái tổ hợp, PCR, điện di và CRISPR–Cas9), xét các nhận định sau:',
        items: [
          { lv: 'NB', label: 'a', text: 'Enzyme DNA ligase có chức năng nối các đoạn DNA bằng liên kết phosphodiester để tạo DNA tái tổ hợp.', ans: true },
          { lv: 'TH', label: 'b', text: 'Trong PCR, nếu không hạ nhiệt độ từ 94°C xuống khoảng 55°C thì các đoạn mồi vẫn tự bám ổn định vào mạch khuôn.', ans: false },
          { lv: 'VD', label: 'c', text: 'Trên bản điện di gel agarose, băng DNA 300 bp nằm xa giếng nạp mẫu (gần cực + hơn) so với băng DNA 1000 bp.', ans: true },
          { lv: 'VDC', label: 'd', text: 'Enzyme Cas9 có thể cắt tại mọi vị trí tuỳ ý trên hệ gene mà hoàn toàn không cần sự có mặt của trình tự PAM (5′-NGG-3′).', ans: false }
        ],
        exp: 'a Đúng; b Sai (ở 94°C liên kết H bị phá vỡ nên mồi không thể bám ổn định, bắt buộc hạ xuống ~55–60°C); c Đúng (băng ngắn chạy nhanh/xa hơn); d Sai (SpCas9 bắt buộc nhận diện motif PAM 5′-NGG-3′ liền kề đoạn đích).'
      },
      short: [
        { lv: 'NB', q: 'Mỗi chu kì nhiệt cơ bản của phản ứng PCR gồm bao nhiêu bước chính (biến tính, bắt cặp mồi, kéo dài)?', ans: '3', exp: 'Gồm 3 bước nhiệt: Biến tính (~94°C), Bắt cặp mồi (~55°C), Kéo dài (~72°C).' },
        { lv: 'TH', q: 'Trong phức hệ chỉnh sửa gene chuẩn CRISPR–Cas9, mỗi enzyme Cas9 liên kết với bao nhiêu phân tử RNA dẫn đường (sgRNA)?', ans: '1', exp: 'Mỗi phân tử Cas9 mang 1 phân tử sgRNA dẫn đường để định vị 1 trình tự đích.' },
        { lv: 'VD', q: 'Từ 2 phân tử DNA ban đầu, sau 4 chu kì PCR lí tưởng thu được tất cả bao nhiêu phân tử DNA?', ans: '32', exp: 'N = 2 × 2⁴ = 2 × 16 = 32 phân tử DNA.' },
        { lv: 'VDC', q: 'Từ 1 phân tử DNA khuôn ban đầu, cần thực hiện tối thiểu bao nhiêu chu kì PCR lí tưởng để thu được ít nhất 1000 bản sao DNA?', ans: '10', exp: 'Vì 2⁹ = 512 < 1000 ≤ 1024 = 2¹⁰ nên cần tối thiểu 10 chu kì.' }
      ],
      essay: [
        { lv: 'NB', q: 'Trình bày 3 bước cơ bản trong quy trình tạo sinh vật biến đổi gene bằng công nghệ DNA tái tổ hợp.', rubric: '(1) Tạo DNA tái tổ hợp: tách gene & plasmid, cắt cùng restrictase, nối bằng ligase (1,0đ); (2) Đưa DNA tái tổ hợp vào tế bào nhận / biến nạp (0,75đ); (3) Phân lập, chọn lọc dòng tế bào mang gene đích (0,75đ).' },
        { lv: 'TH', q: 'Giải thích vì sao phản ứng PCR cần sử dụng enzyme Taq polymerase chịu nhiệt và 2 đoạn mồi đặc hiệu.', rubric: 'Taq polymerase bền ở 94°C nên không cần bổ sung lại enzyme sau mỗi chu kì (1,25đ); 2 đoạn mồi xuôi/ngược cung cấp đầu 3′-OH tự do và giới hạn chính xác vùng DNA cần khuếch đại (1,25đ).' },
        { lv: 'VD', q: 'Phân biệt kết quả chỉnh sửa gene bằng CRISPR–Cas9 khi tế bào dùng cơ chế sửa chữa NHEJ so với HDR.', rubric: 'NHEJ: nối trực tiếp không cần khuôn, dễ chèn/mất vài bp gây lệch khung → làm tắt/hỏng gene (knockout) (1,25đ); HDR: cần DNA khuôn lành tương đồng → thay thế/sửa chữa chính xác trình tự đột biến (1,25đ).' },
        { lv: 'VDC', q: 'Nêu một thành tựu tiêu biểu của GMO trong y học và một trong nông nghiệp; đồng thời phân tích 2 nguyên tắc an toàn sinh học cần tuân thủ.', rubric: 'Y học: insulin Humulin / vaccine tái tổ hợp (0,6đ); Nông nghiệp: gạo vàng / ngô kháng sâu Bt (0,6đ); An toàn: kiểm định dị ứng/độc tính trước lưu hành (0,65đ) và kiểm soát rò rỉ gene/tuân thủ đạo đức sinh học (0,65đ).' }
      ]
    },
    // ===== CHƯƠNG II: DI TRUYỀN NHIỄM SẮC THỂ (Bài 7–13) =====
    b07: {
      mcq: [
        { lv: 'NB', q: 'Đơn vị cấu trúc cơ bản của sợi cơ bản (10 nm) trên NST sinh vật nhân thực là:', opts: ['Codon.', 'Nucleosome.', 'Operon.', 'Ribosome.'], ans: 1, exp: 'Mỗi nucleosome gồm đoạn DNA (~147 cặp nu) quấn quanh lõi 8 phân tử histone.' },
        { lv: 'NB', q: 'Hình thái nhiễm sắc thể được quan sát rõ nhất ở kì nào của nguyên phân?', opts: ['Kì đầu.', 'Kì giữa.', 'Kì sau.', 'Kì cuối.'], ans: 1, exp: 'Ở kì giữa NST đóng xoắn cực đại, ngắn và dày nhất, xếp 1 hàng trên mặt phẳng xích đạo.' },
        { lv: 'TH', q: 'Trình tự tăng dần đường kính các bậc cấu trúc siêu hiển vi của NST là:', opts: ['2 nm → 30 nm → 10 nm → 300 nm.', '2 nm → 10 nm → 30 nm → 300 nm → 700 nm.', '10 nm → 2 nm → 700 nm → 300 nm.', '30 nm → 10 nm → 300 nm → 700 nm.'], ans: 1, exp: 'DNA (2 nm) → sợi cơ bản (10 nm) → sợi nhiễm sắc (30 nm) → vùng xếp cuộn (300 nm) → chromatid (700 nm).' },
        { lv: 'TH', q: 'Cấu trúc bảo vệ hai đầu NST không bị phân giải và không dính nhau gọi là:', opts: ['Tâm động.', 'Đầu mút (telomere).', 'Nucleosome.', 'Trung thể.'], ans: 1, exp: 'Telomere gồm trình tự lặp lại ở hai đầu mút giúp bảo vệ và ổn định cấu trúc NST.' },
        { lv: 'VD', q: 'Một loài có bộ NST 2n = 46. Ở kì giữa nguyên phân có bao nhiêu chromatid trong mỗi tế bào?', opts: ['23.', '46.', '92.', '184.'], ans: 2, exp: 'Ở kì giữa mỗi NST gồm 2 chromatid chị em → 46 × 2 = 92 chromatid.' },
        { lv: 'VDC', q: 'Sự đóng xoắn cực đại của NST khi bước vào phân bào có ý nghĩa chủ yếu là:', opts: ['Tăng tốc độ phiên mã.', 'Giúp NST thu gọn, dễ di chuyển phân li đồng đều và tránh đứt gãy.', 'Nhân đôi số lượng gene.', 'Tạo ra đột biến điểm.'], ans: 1, exp: 'Đóng xoắn cực đại giúp hàng mét DNA xếp gọn thành bó dễ phân li chính xác về 2 cực.' }
      ],
      tf: {
        stem: 'Khi nói về cấu trúc siêu hiển vi và chức năng của nhiễm sắc thể ở sinh vật nhân thực:',
        items: [
          { lv: 'NB', label: 'a', text: 'Mỗi nucleosome chứa 8 phân tử protein histone và một đoạn DNA dài khoảng 147 cặp nu quấn quanh.', ans: true },
          { lv: 'TH', label: 'b', text: 'Tâm động là vị trí để ribosome bám vào thực hiện dịch mã.', ans: false },
          { lv: 'VD', label: 'c', text: 'Phân tích bộ NST (karyotype) ở kì giữa giúp phát hiện sớm các hội chứng Down, Turner, Klinefelter.', ans: true },
          { lv: 'VDC', label: 'd', text: 'Mức độ đóng/mở xoắn chất nhiễm sắc KHÔNG ảnh hưởng đến sự biểu hiện gene.', ans: false }
        ],
        exp: 'a Đúng; b Sai (tâm động gắn sợi thoi phân bào); c Đúng; d Sai (vùng nguyên nhiễm sắc mở xoắn phiên mã mạnh, vùng dị nhiễm sắc đóng xoắn bị bất hoạt).'
      },
      short: [
        { lv: 'NB', q: 'Lõi protein của một nucleosome gồm bao nhiêu phân tử histone?', ans: '8', exp: 'Mỗi nucleosome có lõi 8 histone (2 bản mỗi loại H2A, H2B, H3, H4).' },
        { lv: 'VD', q: 'Một tế bào sinh dưỡng người (2n = 46) ở kì giữa nguyên phân có bao nhiêu NST kép?', ans: '46', exp: '46 NST kép (tương đương 92 chromatid).' }
      ],
      essay: [
        { lv: 'TH', q: 'Trình bày các bậc đóng xoắn cơ bản của NST từ phân tử DNA (2 nm) đến chromatid kì giữa (700 nm).', rubric: 'Nêu đúng trình tự 2 nm → 10 nm (nucleosome) → 30 nm (sợi nhiễm sắc) → 300 nm (vùng xếp cuộn) → 700 nm (chromatid) (1,5đ); nêu ý nghĩa giúp xếp gọn DNA và phân li chính xác (1,0đ).' },
        { lv: 'VD', q: 'Phân biệt vai trò của tâm động và đầu mút (telomere) trên một nhiễm sắc thể.', rubric: 'Tâm động: vị trí gắn thoi phân bào giúp NST di chuyển về 2 cực (1,25đ); Telomere: bảo vệ hai đầu NST không bị phân giải và ngăn dính vào nhau (1,25đ).' }
      ]
    },
    b08: {
      mcq: [
        { lv: 'NB', q: 'Theo quy luật phân li của Mendel, phép lai Aa × Aa cho tỉ lệ kiểu hình ở đời con (trội hoàn toàn) là:', opts: ['1 : 1.', '3 trội : 1 lặn.', '1 : 2 : 1.', '9 : 3 : 3 : 1.'], ans: 1, exp: 'KG 1 AA : 2 Aa : 1 aa → KH 3 trội : 1 lặn.' },
        { lv: 'NB', q: 'Phép lai nào sau đây là phép lai phân tích?', opts: ['AA × Aa.', 'Aa × Aa.', 'Aa × aa.', 'AA × AA.'], ans: 2, exp: 'Lai phân tích là lai cá thể trội cần kiểm tra với cá thể đồng hợp lặn (aa).' },
        { lv: 'TH', q: 'Cơ thể có kiểu gene AaBbDd (các gene PLĐL) giảm phân tạo tối đa bao nhiêu loại giao tử?', opts: ['4.', '6.', '8.', '16.'], ans: 2, exp: 'Có n = 3 cặp dị hợp → 2³ = 8 loại giao tử.' },
        { lv: 'TH', q: 'Cơ sở tế bào học của quy luật phân li độc lập là:', opts: ['Sự trao đổi chéo giữa 2 chromatid.', 'Sự phân li độc lập và tổ hợp tự do của các cặp NST tương đồng trong giảm phân và thụ tinh.', 'Sự nhân đôi của DNA ngoài nhân.', 'Đột biến số lượng NST.'], ans: 1, exp: 'Các cặp gene trên các cặp NST khác nhau phân li độc lập theo NST.' },
        { lv: 'VD', q: 'Phép lai AaBb × Aabb (PLĐL, trội hoàn toàn) cho tỉ lệ kiểu hình trội về CẢ 2 tính trạng là:', opts: ['1/4.', '3/8.', '9/16.', '1/2.'], ans: 1, exp: 'P(A-) = 3/4, P(B-) = 1/2 → P(A-B-) = 3/4 × 1/2 = 3/8.' },
        { lv: 'VDC', q: 'Phép lai AaBb × AaBb (PLĐL, trội hoàn toàn) tạo ra tỉ lệ cá thể có kiểu gene DỊ HỢP về đúng 1 cặp gene là:', opts: ['1/4.', '1/2.', '3/8.', '9/16.'], ans: 1, exp: 'Gồm (AA/aa)×Bb + Aa×(BB/bb) = (1/2)(1/2) + (1/2)(1/2) = 1/2.' }
      ],
      tf: {
        stem: 'Khi nói về các quy luật di truyền của Mendel (trội hoàn toàn, các cặp gene nằm trên các cặp NST khác nhau):',
        items: [
          { lv: 'NB', label: 'a', text: 'Mỗi tính trạng do một cặp nhân tố di truyền (allele) quy định.', ans: true },
          { lv: 'TH', label: 'b', text: 'Trong phép lai AaBb × AaBb, đời con F₂ có 4 loại kiểu gene và 9 loại kiểu hình.', ans: false },
          { lv: 'VD', label: 'c', text: 'Xác suất xuất hiện cá thể đồng hợp lặn (aabb) ở F₂ của AaBb × AaBb là 1/16.', ans: true },
          { lv: 'VDC', label: 'd', text: 'Phép lai phân tích cá thể A-B- cho 4 loại kiểu hình tỉ lệ 1:1:1:1 chứng tỏ cá thể đó có kiểu gene AaBb.', ans: true }
        ],
        exp: 'a Đúng; b Sai (9 kiểu gene, 4 kiểu hình); c Đúng (1/4 × 1/4 = 1/16); d Đúng.'
      },
      short: [
        { lv: 'TH', q: 'Số loại kiểu hình tối đa ở đời con của phép lai AaBb × AaBb (PLĐL, trội hoàn toàn) là bao nhiêu?', ans: '4', exp: '2 × 2 = 4 loại kiểu hình (A-B-, A-bb, aaB-, aabb).' },
        { lv: 'VD', q: 'Số loại kiểu gene tối đa ở đời con của phép lai AaBbDd × AaBbDd (PLĐL) là bao nhiêu?', ans: '27', exp: '3³ = 27 loại kiểu gene.' }
      ],
      essay: [
        { lv: 'TH', q: 'Phân biệt mục đích và cách nhận biết kết quả của phép lai phân tích trong trường hợp 1 cặp gene (A, a).', rubric: 'Mục đích: kiểm tra cá thể trội có thuần chủng không (0,5đ); Cách lai: lai với aa (0,5đ); Đồng tính trội → AA; phân tính 1:1 → Aa (1,5đ).' },
        { lv: 'VD', q: 'Cho phép lai P: AaBb × aaBb (PLĐL, trội hoàn toàn). Tính tỉ lệ kiểu hình trội 1 tính trạng và kiểu gene AaBB.', rubric: 'Trội 1 tính trạng = A-bb + aaB- = (1/2)(1/4) + (1/2)(3/4) = 4/8 = 1/2 (1,5đ); AaBB = (1/2)(1/4) = 1/8 (1,0đ).' }
      ]
    },
    b09: {
      mcq: [
        { lv: 'NB', q: 'Hoa mõm chó đỏ (AA) lai với hoa trắng (aa) thu được F₁ toàn hoa hồng (Aa). Đây là hiện tượng:', opts: ['Trội hoàn toàn.', 'Trội không hoàn toàn.', 'Đồng trội.', 'Hoán vị gene.'], ans: 1, exp: 'Cá thể dị hợp biểu hiện kiểu hình trung gian giữa bố và mẹ.' },
        { lv: 'NB', q: 'Nhóm máu AB ở người (kiểu gene IᴬIᴮ) là ví dụ điển hình của hiện tượng:', opts: ['Trội hoàn toàn.', 'Đồng trội.', 'Tương tác bổ sung.', 'Di truyền liên kết.'], ans: 1, exp: 'Cả Iᴬ và Iᴮ đều biểu hiện kháng nguyên A và B trên bề mặt hồng cầu.' },
        { lv: 'TH', q: 'Phép lai F₁ × F₁ cho tỉ lệ kiểu hình F₂ là 9 : 7 là dấu hiệu đặc trưng của:', opts: ['1 cặp gene trội hoàn toàn.', 'Tương tác bổ sung giữa 2 gene không allele.', 'Liên kết gene hoàn toàn.', 'Đột biến đa bội.'], ans: 1, exp: 'Tổng 9+7 = 16 tổ hợp → 2 cặp gene PLĐL cùng tương tác tạo 1 tính trạng.' },
        { lv: 'TH', q: 'Hiện tượng một gene chi phối sự biểu hiện của nhiều tính trạng khác nhau gọi là:', opts: ['Gene đa hiệu.', 'Đồng trội.', 'Hoán vị gene.', 'Đa bội thể.'], ans: 0, exp: 'Ví dụ đột biến gene HBB vừa gây hồng cầu hình liềm, vừa gây tắc mạch, suy tim, lách to.' },
        { lv: 'VD', q: 'Bố nhóm máu A (IᴬIᴼ), mẹ nhóm máu B (IᴮIᴼ). Xác suất sinh con nhóm máu O là:', opts: ['0%.', '25%.', '50%.', '75%.'], ans: 1, exp: '1/2 Iᴼ × 1/2 Iᴼ = 1/4 = 25% nhóm máu O.' },
        { lv: 'VDC', q: 'Trong tương tác bổ sung (9 đỏ : 7 trắng từ AaBb × AaBb), tỉ lệ cây hoa trắng mang kiểu gene THUẦN CHỦNG trong tổng số cây hoa trắng là:', opts: ['1/7.', '3/7.', '4/7.', '3/16.'], ans: 1, exp: 'Hoa trắng có 7 phần; thuần chủng trắng gồm AAbb, aaBB, aabb (3/16) → (3/16)/(7/16) = 3/7.' }
      ],
      tf: {
        stem: 'Khi nói về các quy luật mở rộng học thuyết Mendel:',
        items: [
          { lv: 'NB', label: 'a', text: 'Trong trội không hoàn toàn, phép lai Aa × Aa cho tỉ lệ kiểu gene bằng tỉ lệ kiểu hình (1:2:1).', ans: true },
          { lv: 'TH', label: 'b', text: 'Hệ nhóm máu ABO ở người do 3 allele Iᴬ, Iᴮ, Iᴼ quy định trên 3 cặp NST khác nhau.', ans: false },
          { lv: 'VD', label: 'c', text: 'Bố mẹ có kiểu gene IᴬIᴮ × IᴼIᴼ chỉ sinh con nhóm máu A hoặc B.', ans: true },
          { lv: 'VDC', label: 'd', text: 'Mọi tỉ lệ F₂ có tổng 16 tổ hợp (9:3:3:1, 9:7, 9:6:1) đều chứng minh có sự tham gia của 2 cặp gene PLĐL.', ans: true }
        ],
        exp: 'a Đúng; b Sai (3 allele cùng thuộc 1 locus gene); c Đúng; d Đúng.'
      },
      short: [
        { lv: 'NB', q: 'Hệ nhóm máu ABO ở người có bao nhiêu loại kiểu hình (nhóm máu)?', ans: '4', exp: 'Gồm 4 nhóm máu: A, B, AB, O.' },
        { lv: 'VD', q: 'Trong nhóm máu ABO, có tất cả bao nhiêu loại kiểu gene khác nhau quy định 4 nhóm máu?', ans: '6', exp: 'IᴬIᴬ, IᴬIᴼ, IᴮIᴮ, IᴮIᴼ, IᴬIᴮ, IᴼIᴼ.' }
      ],
      essay: [
        { lv: 'TH', q: 'So sánh hiện tượng trội không hoàn toàn và hiện tượng đồng trội, nêu mỗi loại 1 ví dụ.', rubric: 'Trội không hoàn toàn: Aa biểu hiện KH trung gian (vd hoa mõm chó hồng) (1,25đ); Đồng trội: biểu hiện đồng thời cả 2 allele (vd nhóm máu AB) (1,25đ).' },
        { lv: 'VD', q: 'Vì sao một đột biến điểm ở gene HbS lại được xếp vào ví dụ điển hình của gene đa hiệu?', rubric: 'Vì chỉ 1 biến đổi chuỗi β-globin làm hồng cầu biến dạng hình liềm (0,75đ), kéo theo hàng loạt hậu quả: tắc mao mạch, thiếu máu, tổn thương tim/thận/lách (1,75đ).' }
      ]
    },
    b10: {
      mcq: [
        { lv: 'NB', q: 'Cơ chế xác định giới tính ở người, động vật có vú và ruồi giấm là:', opts: ['ZZ / ZW.', 'XX / XY.', 'XO / XX.', 'Đơn bội – lưỡng bội.'], ans: 1, exp: 'Giới cái mang XX, giới đực mang XY.' },
        { lv: 'NB', q: 'Gene nằm trên vùng không tương đồng của NST Y có đặc điểm di truyền:', opts: ['Di truyền chéo.', 'Di truyền thẳng (bố → con trai).', 'Theo dòng mẹ.', 'Chỉ biểu hiện ở nữ.'], ans: 1, exp: 'NST Y chỉ có ở nam nên truyền thẳng từ bố cho con trai.' },
        { lv: 'TH', q: 'Bệnh mù màu đỏ–lục (allele lặn a trên X) thường gặp ở nam nhiều hơn nữ vì:', opts: ['Nam giới tiếp xúc ánh sáng nhiều hơn.', 'Nam chỉ có 1 NST X nên 1 allele lặn (XᵃY) đã biểu hiện ngay.', 'Nữ không mang NST X.', 'Gene trên Y ức chế gene trên X.'], ans: 1, exp: 'Nữ phải đồng hợp lặn XᵃXᵃ mới bị bệnh, trong khi nam chỉ cần 1 Xᵃ.' },
        { lv: 'TH', q: 'Dấu hiệu đặc trưng giúp nhận biết gene nằm trên NST giới tính qua phép lai là:', opts: ['F₂ luôn 3:1.', 'Kết quả phép lai thuận – nghịch khác nhau và phân bố không đều giữa 2 giới.', 'Không tạo biến dị.', 'Tất cả đời con giống bố.'], ans: 1, exp: 'Lai thuận nghịch khác nhau (kèm phân bố lệch giới tính) chỉ rõ gene liên kết giới tính.' },
        { lv: 'VD', q: 'Bố bình thường (XᴬY), mẹ mang gene bệnh mù màu (XᴬXᵃ). Xác suất sinh con trai bị bệnh là:', opts: ['0%.', '25%.', '50%.', '100%.'], ans: 1, exp: 'Trong tổng số con: 1/4 XᴬXᴬ, 1/4 XᴬXᵃ, 1/4 XᴬY, 1/4 XᵃY → 25%.' },
        { lv: 'VDC', q: 'Bố bị bệnh máu khó đông (XᵃY), mẹ bình thường nhưng ông ngoại bị bệnh (⇒ mẹ XᴬXᵃ). Xác suất đứa con đầu lòng bị bệnh là:', opts: ['1/4.', '1/2.', '3/4.', '1/8.'], ans: 1, exp: 'P: XᵃY × XᴬXᵃ → XᴬXᵃ, XᵃXᵃ, XᴬY, XᵃY → 2/4 = 1/2 bị bệnh.' }
      ],
      tf: {
        stem: 'Khi nói về di truyền giới tính và di truyền liên kết với giới tính ở người:',
        items: [
          { lv: 'NB', label: 'a', text: 'Ở người, giới nữ (XX) chỉ tạo 1 loại giao tử X, giới nam (XY) tạo giao tử X và Y tỉ lệ ngang nhau.', ans: true },
          { lv: 'TH', label: 'b', text: 'Bố bị bệnh mù màu (XᵃY) sẽ truyền trực tiếp NST Xᵃ cho tất cả con trai.', ans: false },
          { lv: 'VD', label: 'c', text: 'Mẹ bị bệnh máu khó đông (XᵃXᵃ) thì 100% con trai sinh ra đều bị bệnh.', ans: true },
          { lv: 'VDC', label: 'd', text: 'Ở chim và bướm, giới đực mang cặp ZW và giới cái mang ZZ.', ans: false }
        ],
        exp: 'a Đúng; b Sai (bố truyền Y cho con trai, Xᵃ cho con gái); c Đúng; d Sai (ở chim/bướm, đực ZZ, cái ZW).'
      },
      short: [
        { lv: 'NB', q: 'Cặp vợ chồng bình thường sinh con tỉ lệ giới tính lí thuyết là bao nhiêu % con trai?', ans: '50', exp: '1 X : 1 Y → 50% XX : 50% XY.' },
        { lv: 'VD', q: 'Xét 1 gene trên X có 2 allele (A, a). Giới nữ (XX) có tối đa bao nhiêu loại kiểu gene?', ans: '3', exp: 'Gồm XᴬXᴬ, XᴬXᵃ, XᵃXᵃ.' }
      ],
      essay: [
        { lv: 'TH', q: 'Giải thích vì sao bệnh mù màu đỏ–lục lại gọi là "di truyền chéo" và hay gặp ở nam giới.', rubric: 'Bố mang Xᵃ truyền cho con gái → con gái truyền cho cháu trai (di truyền chéo) (1,25đ); nam chỉ cần 1 Xᵃ đã bệnh, nữ cần 2 Xᵃ (1,25đ).' },
        { lv: 'VD', q: 'Viết sơ đồ lai xác định xác suất sinh con gái bị bệnh khi bố bị máu khó đông (XᵃY) kết hôn mẹ XᴬXᵃ.', rubric: 'Giao tử bố (1/2 Xᵃ, 1/2 Y) × mẹ (1/2 Xᴬ, 1/2 Xᵃ) (1,0đ); con gái bệnh XᵃXᵃ = 1/4 (25%) (1,5đ).' }
      ]
    },
    b11: {
      mcq: [
        { lv: 'NB', q: 'Số nhóm gene liên kết của một loài sinh vật lưỡng bội bằng:', opts: ['2n.', 'n (số NST đơn bội).', 'n + 1.', '4n.'], ans: 1, exp: 'Mỗi cặp NST tương đồng mang 1 nhóm gene liên kết → có n nhóm.' },
        { lv: 'NB', q: 'Đơn vị khoảng cách trên bản đồ di truyền (1 cM) tương ứng với:', opts: ['1% tần số hoán vị.', '10% tần số hoán vị.', '1 cặp nucleotide.', '1 nhiễm sắc thể.'], ans: 0, exp: '1 cM (centiMorgan) = 1% tần số hoán vị gene.' },
        { lv: 'TH', q: 'Hoán vị gene xảy ra do sự trao đổi chéo giữa hai chromatid không chị em tại kì nào?', opts: ['Kì đầu nguyên phân.', 'Kì đầu giảm phân I.', 'Kì giữa giảm phân II.', 'Kì cuối nguyên phân.'], ans: 1, exp: 'Hiện tượng tiếp hợp và trao đổi chéo xảy ra ở kì đầu giảm phân I.' },
        { lv: 'TH', q: 'Tần số hoán vị gene f giữa hai gene trên cùng một NST luôn thoả mãn:', opts: ['0 ≤ f ≤ 50%.', 'f = 75%.', '50% < f ≤ 100%.', 'f luôn bằng 50%.'], ans: 0, exp: 'Ngay cả khi trao đổi chéo ở 100% tế bào, mỗi tế bào vẫn tạo 50% giao tử liên kết.' },
        { lv: 'VD', q: 'Cơ thể có kiểu gene AB/ab giảm phân có hoán vị với f = 24%. Tỉ lệ giao tử Ab là:', opts: ['12%.', '24%.', '38%.', '50%.'], ans: 0, exp: 'Ab là giao tử hoán vị → f/2 = 24%/2 = 12%.' },
        { lv: 'VDC', q: 'Cơ thể có kiểu gene Ab/aB giảm phân tạo giao tử AB = 15%. Tần số hoán vị f và tỉ lệ giao tử Ab lần lượt là:', opts: ['f = 15%, Ab = 35%.', 'f = 30%, Ab = 35%.', 'f = 30%, Ab = 15%.', 'f = 15%, Ab = 85%.'], ans: 1, exp: 'AB là giao tử hoán vị → f = 2 × 15% = 30%; Ab liên kết = (1−0,3)/2 = 35%.' }
      ],
      tf: {
        stem: 'Khi nói về hiện tượng liên kết gene và hoán vị gene:',
        items: [
          { lv: 'NB', label: 'a', text: 'Liên kết gene hoàn toàn làm hạn chế biến dị tổ hợp, giúp giữ ổn định nhóm tính trạng quý.', ans: true },
          { lv: 'TH', label: 'b', text: 'Ở ruồi giấm đực (Drosophila), quá trình giảm phân xảy ra hoán vị gene rất mạnh.', ans: false },
          { lv: 'VD', label: 'c', text: 'Hai gene càng nằm xa nhau trên cùng 1 NST thì tần số hoán vị càng lớn (tối đa 50%).', ans: true },
          { lv: 'VDC', label: 'd', text: 'Từ phép lai phân tích AB/ab × ab/ab thu được 400 A-B- : 400 aabb : 100 A-bb : 100 aaB- ⇒ f = 20%.', ans: true }
        ],
        exp: 'a Đúng; b Sai (ruồi giấm đực không có hoán vị gene); c Đúng; d Đúng ((100+100)/1000 = 20%).'
      },
      short: [
        { lv: 'NB', q: 'Một loài thực vật có 2n = 24 NST thì có tối đa bao nhiêu nhóm gene liên kết?', ans: '12', exp: 'Số nhóm gene liên kết = n = 12.' },
        { lv: 'VD', q: 'Cơ thể Ab/aB giảm phân với f = 20%. Tỉ lệ % giao tử liên kết aB tạo ra là bao nhiêu?', ans: '40', exp: '(100% − 20%)/2 = 40%.' }
      ],
      essay: [
        { lv: 'TH', q: 'Vì sao tần số hoán vị gene giữa hai gene liên kết KHÔNG bao giờ vượt quá 50%?', rubric: 'Mỗi tế bào tham gia trao đổi chéo chỉ trao đổi giữa 2 trong 4 chromatid → tạo 2 giao tử liên kết : 2 giao tử hoán vị (1,5đ); tối đa 100% tế bào trao đổi chéo vẫn chỉ cho 50% giao tử hoán vị (1,0đ).' },
        { lv: 'VD', q: 'So sánh ý nghĩa thực tiễn của liên kết gene hoàn toàn và hoán vị gene trong chọn giống.', rubric: 'Liên kết gene giữ vững tổ hợp gene quý đi cùng nhau (1,25đ); Hoán vị gene tái tổ hợp gene tạo biến dị tổ hợp mới & lập bản đồ di truyền (1,25đ).' }
      ]
    },
    b12: {
      mcq: [
        { lv: 'NB', q: 'Hội chứng Down ở người thuộc dạng đột biến nào?', opts: ['Mất đoạn NST 21.', 'Thể ba nhiễm (2n + 1) ở cặp 21.', 'Thể tam bội (3n).', 'Đảo đoạn NST X.'], ans: 1, exp: 'Người mắc hội chứng Down có 3 NST số 21 (2n + 1 = 47).' },
        { lv: 'NB', q: 'Dạng đột biến nào sau đây thường được ứng dụng tạo giống dưa hấu, chuối không hạt?', opts: ['Thể một (2n − 1).', 'Mất đoạn.', 'Thể tam bội (3n).', 'Đảo đoạn.'], ans: 2, exp: 'Thể 3n bất thụ vì NST khó phân li đều trong giảm phân → không tạo hạt.' },
        { lv: 'TH', q: 'Hoá chất colchicine thường được dùng trong chọn giống cây trồng đa bội vì nó có tác dụng:', opts: ['Cắt DNA tạo đầu dính.', 'Ức chế hình thành thoi phân bào làm NST đã nhân đôi không phân li.', 'Gây dimer T=T.', 'Phá vỡ màng sinh chất.'], ans: 1, exp: 'Colchicine ngăn tạo thoi phân bào → bộ NST tăng gấp đôi (2n → 4n).' },
        { lv: 'TH', q: 'Đột biến cấu trúc nào làm thay đổi số lượng gene nhưng KHÔNG làm mất gene trên NST?', opts: ['Mất đoạn.', 'Lặp đoạn.', 'Đảo đoạn.', 'Thể một.'], ans: 1, exp: 'Lặp đoạn thêm bản sao của 1 đoạn NST mà không làm mất gene cũ.' },
        { lv: 'VD', q: 'Một loài thực vật có 2n = 24. Số lượng NST trong tế bào sinh dưỡng của thể tam bội (3n) và thể ba (2n + 1) lần lượt là:', opts: ['36 và 25.', '25 và 36.', '48 và 23.', '36 và 23.'], ans: 0, exp: 'n = 12 → 3n = 36; 2n + 1 = 25.' },
        { lv: 'VDC', q: 'Cơ chế phát sinh thể ba (2n + 1) điển hình trong sinh sản hữu tính là sự thụ tinh giữa:', opts: ['Giao tử n với giao tử n.', 'Giao tử (n + 1) với giao tử bình thường (n).', 'Giao tử 2n với giao tử 2n.', 'Giao tử (n − 1) với giao tử bình thường (n).'], ans: 1, exp: '(n + 1) + n = 2n + 1.' }
      ],
      tf: {
        stem: 'Khi nói về đột biến cấu trúc và đột biến số lượng nhiễm sắc thể:',
        items: [
          { lv: 'NB', label: 'a', text: 'Bốn dạng đột biến cấu trúc NST gồm: mất đoạn, lặp đoạn, đảo đoạn và chuyển đoạn.', ans: true },
          { lv: 'TH', label: 'b', text: 'Hội chứng Turner (OX) ở người có tổng số 47 nhiễm sắc thể.', ans: false },
          { lv: 'VD', label: 'c', text: 'Cơ thể đa bội lẻ (3n, 5n) thường sinh trưởng khoẻ nhưng bất thụ (không tạo giao tử bình thường).', ans: true },
          { lv: 'VDC', label: 'd', text: 'Đảo đoạn NST làm thay đổi số lượng gene trên NST.', ans: false }
        ],
        exp: 'a Đúng; b Sai (Turner là thể một 2n − 1 = 45); c Đúng; d Sai (đảo đoạn chỉ thay đổi trình tự sắp xếp, giữ nguyên số lượng gene).'
      },
      short: [
        { lv: 'NB', q: 'Một người mắc hội chứng Klinefelter (XXY) có tổng số bao nhiêu NST trong mỗi tế bào sinh dưỡng?', ans: '47', exp: '44 NST thường + XXY = 47 NST.' },
        { lv: 'VD', q: 'Một loài có 2n = 14. Thể tứ bội (4n) của loài này có bao nhiêu NST trong tế bào sinh dưỡng?', ans: '28', exp: '4n = 2 × 2n = 28.' }
      ],
      essay: [
        { lv: 'TH', q: 'So sánh điểm khác nhau cơ bản giữa đột biến lệch bội (2n+1) và đột biến tự đa bội (3n, 4n).', rubric: 'Lệch bội: đổi số lượng ở 1 hoặc vài cặp NST (vd Down 47) (1,25đ); Đa bội: tăng toàn bộ theo bội số của n (vd 3n dưa hấu không hạt) (1,25đ).' },
        { lv: 'VD', q: 'Giải thích cơ chế tạo giống dưa hấu không hạt (3n) từ giống lưỡng bội (2n).', rubric: 'Xử lí colchicine tạo dòng tứ bội 4n (0,75đ); lai 4n × 2n → hợp tử 3n (1,0đ); 3n bất thụ khi giảm phân nên tạo quả không hạt (0,75đ).' }
      ]
    },
    b13: {
      mcq: [
        { lv: 'NB', q: 'Trong sơ đồ phả hệ người, kí hiệu hình vuông (□) và hình tròn (○) lần lượt biểu thị:', opts: ['Nữ và nam.', 'Nam và nữ.', 'Bố và con.', 'Người bệnh và người khoẻ.'], ans: 1, exp: 'Quy ước chuẩn: □ là nam, ○ là nữ; tô đặc là mắc bệnh/có tính trạng đang xét.' },
        { lv: 'NB', q: 'Phương pháp sàng lọc trước sinh KHÔNG xâm lấn (an toàn cho thai) dựa trên DNA tự do trong máu mẹ là:', opts: ['Chọc ối.', 'NIPT.', 'Lai phân tích.', 'Gây đột biến.'], ans: 1, exp: 'NIPT phân tích DNA nhau thai tự do lưu hành trong máu mẹ.' },
        { lv: 'TH', q: 'Bố mẹ đều bình thường nhưng sinh ra một người con bị bệnh. Kết luận chắc chắn về tính trạng bệnh là:', opts: ['Do allele trội quy định.', 'Do allele lặn quy định.', 'Do gene trên NST Y.', 'Do môi trường hoàn toàn.'], ans: 1, exp: 'Tính trạng không biểu hiện ở bố mẹ nhưng xuất hiện ở con ⇒ bệnh do allele LẶN.' },
        { lv: 'TH', q: 'Trong phả hệ bệnh do gene lặn trên NST thường (vd bạch tạng), bố mẹ bình thường sinh con bị bệnh có kiểu gene là:', opts: ['AA × Aa.', 'Aa × Aa.', 'AA × aa.', 'aa × aa.'], ans: 1, exp: 'Cả hai đều bình thường nhưng cùng mang allele lặn gây bệnh (Aa × Aa).' },
        { lv: 'VD', q: 'Cặp vợ chồng bình thường đều dị hợp (Aa) về bệnh bạch tạng (lặn NST thường). Xác suất sinh con ĐẦU LÒNG bị bệnh là:', opts: ['0%.', '25%.', '50%.', '75%.'], ans: 1, exp: 'Aa × Aa → 1/4 aa (25%).' },
        { lv: 'VDC', q: 'Nếu 1 cặp vợ chồng bình thường sinh con trai bị bệnh lặn trên X (máu khó đông), xác suất người con tiếp theo là CON GÁI BÌNH THƯỜNG (tính cả mang gene) là:', opts: ['1/4.', '1/2.', '3/4.', '1/8.'], ans: 1, exp: 'Bố XᴬY × Mẹ XᴬXᵃ → 1/4 XᴬXᴬ + 1/4 XᴬXᵃ = 1/2 con gái bình thường.' }
      ],
      tf: {
        stem: 'Khi phân tích phả hệ và ứng dụng di truyền y học ở người:',
        items: [
          { lv: 'NB', label: 'a', text: 'Gạch nối ngang giữa □ và ○ trong phả hệ biểu thị mối quan hệ hôn nhân.', ans: true },
          { lv: 'TH', label: 'b', text: 'Nếu bệnh chỉ xuất hiện ở nam giới và truyền thẳng từ bố sang tất cả con trai, nhiều khả năng gene nằm trên vùng không tương đồng của NST Y.', ans: true },
          { lv: 'VD', label: 'c', text: 'Mẹ bị bệnh lặn mà sinh con trai bình thường thì ta có thể kết luận bệnh do gene lặn trên X.', ans: false },
          { lv: 'VDC', label: 'd', text: 'Tư vấn di truyền và sàng lọc trước sinh giúp giảm tỉ lệ trẻ sinh ra mắc bệnh di truyền nặng.', ans: true }
        ],
        exp: 'a Đúng; b Đúng; c Sai (mẹ bệnh lặn XᵃXᵃ thì 100% con trai XᵃY đều bệnh → phải loại trừ lặn trên X); d Đúng.'
      },
      short: [
        { lv: 'NB', q: 'Bố mẹ đều dị hợp (Aa) về bệnh bạch tạng. Xác suất (%) sinh con bình thường là bao nhiêu?', ans: '75', exp: 'AA + Aa = 3/4 = 75%.' },
        { lv: 'VD', q: 'Xét bệnh bạch tạng (a, NST thường). Người con bình thường sinh ra từ cặp vợ chồng dị hợp (Aa × Aa) có xác suất mang kiểu gene dị hợp là bao nhiêu phần trăm (làm tròn nguyên)?', ans: '67', exp: 'Trong 3 phần bình thường (1 AA : 2 Aa) → 2/3 ≈ 66,7% ≈ 67%.' }
      ],
      essay: [
        { lv: 'TH', q: 'Trình bày 2 bước cơ bản để xác định một bệnh di truyền trên sơ đồ phả hệ do allele trội/lặn và nằm trên NST thường hay NST giới tính.', rubric: 'Bước 1 (trội/lặn): bố mẹ lành sinh con bệnh → lặn; bố mẹ bệnh sinh con lành → trội (1,25đ); Bước 2 (thường/X/Y): loại trừ lặn trên X nếu mẹ bệnh có con trai lành; kiểm tra truyền thẳng bố→con trai cho Y (1,25đ).' },
        { lv: 'VD', q: 'Nêu vai trò của tư vấn di truyền và sàng lọc trước sinh đối với sức khoẻ cộng đồng.', rubric: 'Ước tính nguy cơ mắc bệnh di truyền cho thế hệ sau (0,75đ); phát hiện sớm bất thường NST/gene (NIPT, chọc ối) (1,0đ); chủ động can thiệp, chăm sóc y tế kịp thời (0,75đ).' }
      ]
    },
    // ===== CHƯƠNG III: MỞ RỘNG HỌC THUYẾT DI TRUYỀN NST (Bài 15–16) =====
    b15: {
      mcq: [
        { lv: 'NB', q: 'Trong tế bào thực vật, gene ngoài nhân khu trú trong hai bào quan nào?', opts: ['Ribosome và Golgi.', 'Ti thể và lục lạp.', 'Lysosome và không bào.', 'Nhân con và trung thể.'], ans: 1, exp: 'Ti thể và lục lạp mang phân tử DNA vòng kép riêng ngoài nhân.' },
        { lv: 'NB', q: 'Đặc điểm di truyền nổi bật nhất của gene nằm ngoài nhân là:', opts: ['Luôn cho tỉ lệ 3:1.', 'Di truyền theo dòng mẹ.', 'Chỉ biểu hiện ở giới đực.', 'Di truyền chéo.'], ans: 1, exp: 'Giao tử cái (trứng) truyền hầu hết tế bào chất cho hợp tử.' },
        { lv: 'TH', q: 'Thí nghiệm của Correns trên cây hoa phấn: lấy hạt phấn cây lá xanh thụ phấn cho cây mẹ lá trắng. Đời F₁ có kiểu hình:', opts: ['100% lá xanh.', '100% lá trắng.', '3 lá xanh : 1 lá trắng.', '50% xanh : 50% trắng.'], ans: 1, exp: 'Đời con mang kiểu hình giống hệt cây mẹ (lá trắng).' },
        { lv: 'TH', q: 'Vì sao đời con từ cây mẹ hoa phấn lá đốm lại có thể xuất hiện cả cành lá xanh, trắng và đốm?', opts: ['Do lai khác loài.', 'Do tế bào chất (lục lạp) phân chia ngẫu nhiên trong nguyên phân và giảm phân.', 'Do gene trên NST Y.', 'Do chọn lọc tự nhiên.'], ans: 1, exp: 'Lục lạp xanh/trắng phân chia không đều về các tế bào con.' },
        { lv: 'VD', q: 'Dấu hiệu nào giúp phân biệt nhanh bệnh do đột biến gene trong ti thể với bệnh do gene lặn trên NST thường?', opts: ['Bệnh chỉ có ở con gái.', 'Mẹ bị bệnh truyền cho 100% con (cả trai lẫn gái), bố bị bệnh không truyền cho con.', 'Bố mẹ lành sinh con bệnh.', 'Tỉ lệ mắc 3:1.'], ans: 1, exp: 'Di truyền qua tế bào chất trứng → mẹ truyền cho toàn bộ đời con.' },
        { lv: 'VDC', q: 'Khi chuyển nhân tế bào sinh dưỡng của loài A vào tế bào trứng đã loại bỏ nhân của loài B, hợp tử tạo thành mang gene ngoài nhân của:', opts: ['Loài A.', 'Loài B.', 'Cả A và B ngang nhau.', 'Không có gene ngoài nhân.'], ans: 1, exp: 'Nhân từ A nhưng tế bào chất (chứa ti thể) đến từ trứng B.' }
      ],
      tf: {
        stem: 'Khi nói về hiện tượng di truyền gene ngoài nhân:',
        items: [
          { lv: 'NB', label: 'a', text: 'DNA trong ti thể và lục lạp có dạng vòng kép, tương tự DNA vi khuẩn.', ans: true },
          { lv: 'TH', label: 'b', text: 'Trong di truyền ngoài nhân, kết quả phép lai thuận và lai nghịch giống hệt nhau.', ans: false },
          { lv: 'VD', label: 'c', text: 'Phân tích DNA ti thể (mtDNA) cho phép truy vết huyết thống theo dòng mẹ.', ans: true },
          { lv: 'VDC', label: 'd', text: 'Bệnh do đột biến gene trong ti thể ở người bố sẽ truyền cho 100% con trai.', ans: false }
        ],
        exp: 'a Đúng; b Sai (lai thuận – nghịch khác nhau); c Đúng; d Sai (tinh trùng hầu như không truyền ti thể cho hợp tử).'
      },
      short: [
        { lv: 'NB', q: 'Ở tế bào động vật, bào quan ngoài nhân chứa phân tử DNA vòng riêng là ti thể (ghi số lượng bào quan loại này trong 1 lựa chọn: 1 hay 2)?', ans: '1', exp: 'Động vật không có lục lạp nên chỉ có 1 loại bào quan ngoài nhân chứa DNA là ti thể.' },
        { lv: 'VD', q: 'Nếu mẹ bị bệnh do đột biến DNA ti thể (bố bình thường) sinh 4 người con, theo lí thuyết có bao nhiêu % số con mang gene bệnh?', ans: '100', exp: 'Tế bào trứng cung cấp ti thể cho mọi hợp tử → 100% con nhận mtDNA bệnh.' }
      ],
      essay: [
        { lv: 'TH', q: 'Giải thích cơ sở tế bào học của quy luật di truyền theo dòng mẹ phát hiện bởi C. Correns.', rubric: 'Giao tử cái (trứng) có kích thước lớn chứa nhiều tế bào chất (ti thể, lục lạp) (1,25đ); giao tử đực gần như chỉ truyền nhân → hợp tử mang gene ngoài nhân của mẹ (1,25đ).' },
        { lv: 'VD', q: 'Phân biệt di truyền gene trên NST thường với di truyền gene ngoài nhân qua kết quả phép lai thuận – nghịch.', rubric: 'Trên NST thường: thuận – nghịch giống nhau, F₂ phân tính theo Mendel (1,25đ); Ngoài nhân: thuận – nghịch khác nhau, đời con luôn giống mẹ (1,25đ).' }
      ]
    },
    b16: {
      mcq: [
        { lv: 'NB', q: 'Tập hợp các kiểu hình của cùng một kiểu gene tương ứng với các môi trường khác nhau gọi là:', opts: ['Đột biến gene.', 'Mức phản ứng.', 'Ưu thế lai.', 'Biến dị tổ hợp.'], ans: 1, exp: 'Mức phản ứng do kiểu gene quy định và có thể di truyền.' },
        { lv: 'NB', q: 'Những biến đổi kiểu hình phát sinh trực tiếp dưới tác động của môi trường (không làm đổi kiểu gene) gọi là:', opts: ['Đột biến điểm.', 'Thường biến.', 'Hoán vị gene.', 'Đa bội.'], ans: 1, exp: 'Thường biến không di truyền, thường biểu hiện đồng loạt giúp thích nghi tạm thời.' },
        { lv: 'TH', q: 'Cây hoa cẩm tú cầu có cùng kiểu gene nhưng trồng ở đất chua nở hoa xanh, đất kiềm nở hoa hồng. Đây là ví dụ của:', opts: ['Đột biến NST.', 'Mức phản ứng / thường biến.', 'Liên kết giới tính.', 'Di truyền ngoài nhân.'], ans: 1, exp: 'Độ pH đất ảnh hưởng sự biểu hiện màu hoa mà không đổi DNA.' },
        { lv: 'TH', q: 'Vì sao KHÔNG nên giữ hạt giống ngô lai F₁ (có ưu thế lai cao) để gieo trồng ở vụ sau?', opts: ['Hạt F₁ không nảy mầm.', 'Sang F₂ phân li kiểu gene làm giảm tỉ lệ dị hợp, ưu thế lai giảm rõ rệt.', 'Hạt F₁ bị đột biến.', 'Mức phản ứng thu hẹp.'], ans: 1, exp: 'Ưu thế lai cao nhất ở F₁ dị hợp và giảm dần qua các thế hệ sau.' },
        { lv: 'VD', q: 'Loại tính trạng nào thường có mức phản ứng RỘNG và chịu ảnh hưởng mạnh bởi kĩ thuật chăm sóc?', opts: ['Nhóm máu ABO.', 'Màu mắt.', 'Năng suất lúa, sản lượng sữa.', 'Tật dính ngón.'], ans: 2, exp: 'Tính trạng số lượng (năng suất, sản lượng) có mức phản ứng rộng.' },
        { lv: 'VDC', q: 'Biện pháp hiệu quả nhất để duy trì ổn định ưu thế lai của một giống cây ăn quả F₁ là:', opts: ['Cho tự thụ phấn liên tiếp.', 'Nhân giống vô tính (giâm, chiết, ghép, nuôi cấy mô).', 'Lai phân tích.', 'Chiếu tia UV.'], ans: 1, exp: 'Nhân giống vô tính giữ nguyên bộ kiểu gene dị hợp vượt trội của F₁.' }
      ],
      tf: {
        stem: 'Khi nói về tương tác giữa kiểu gene với môi trường và chọn giống:',
        items: [
          { lv: 'NB', label: 'a', text: 'Bố mẹ truyền cho con kiểu gene chứ không truyền trực tiếp kiểu hình có sẵn.', ans: true },
          { lv: 'TH', label: 'b', text: 'Thường biến làm thay đổi trình tự nucleotide trong DNA nên di truyền cho đời sau.', ans: false },
          { lv: 'VD', label: 'c', text: 'Muốn đạt năng suất tối đa, cần chọn giống có kiểu gene tốt kết hợp chế độ chăm sóc phù hợp.', ans: true },
          { lv: 'VDC', label: 'd', text: 'Tính trạng chất lượng (nhóm máu, hình dạng tai) thường có mức phản ứng rất rộng.', ans: false }
        ],
        exp: 'a Đúng; b Sai (thường biến không đổi DNA); c Đúng; d Sai (tính trạng chất lượng có mức phản ứng hẹp).'
      },
      short: [
        { lv: 'NB', q: 'Thường biến có di truyền cho thế hệ sau không (nhập 0 = Không, 1 = Có)?', ans: '0', exp: 'Thường biến không biến đổi vật chất di truyền nên không di truyền.' },
        { lv: 'TH', q: 'Ưu thế lai thường biểu hiện cao nhất ở thế hệ thứ mấy (nhập 1 cho F₁, 2 cho F₂)?', ans: '1', exp: 'F₁ tập trung tối đa các cặp gene dị hợp nên ưu thế lai cao nhất.' }
      ],
      essay: [
        { lv: 'TH', q: 'So sánh thường biến và đột biến về nguyên nhân, tính di truyền và chiều hướng biểu hiện.', rubric: 'Thường biến: môi trường, không đổi DNA, không di truyền, đồng loạt (1,25đ); Đột biến: tác nhân đột biến/sai sót tái bản, đổi DNA/NST, có di truyền, ngẫu nhiên cá lẻ (1,25đ).' },
        { lv: 'VD', q: 'Vận dụng khái niệm mức phản ứng giải thích vì sao giống tốt vẫn cho năng suất thấp nếu trồng ở đất nghèo dinh dưỡng.', rubric: 'Kiểu gene chỉ quy định giới hạn năng suất tối đa (1,0đ); môi trường chăm sóc quyết định kiểu hình cụ thể bên trong giới hạn đó (1,5đ).' }
      ]
    },
    // ===== CHƯƠNG IV: DI TRUYỀN QUẦN THỂ (Bài 18) =====
    b18: {
      mcq: [
        { lv: 'NB', q: 'Tập hợp tất cả các allele có trong quần thể tại một thời điểm xác định gọi là:', opts: ['Hệ gene.', 'Vốn gene.', 'Kiểu hình.', 'Mức phản ứng.'], ans: 1, exp: 'Vốn gene phản ánh sự đa dạng di truyền của cả quần thể.' },
        { lv: 'NB', q: 'Phương trình cân bằng Hardy–Weinberg đối với 1 gene có 2 allele (p + q = 1) là:', opts: ['p + q = 1.', 'p² AA + 2pq Aa + q² aa = 1.', 'p² + q² = 1.', '2p + 2q = 1.'], ans: 1, exp: 'Trạng thái cân bằng đạt được ngay sau 1 thế hệ ngẫu phối.' },
        { lv: 'TH', q: 'Qua các thế hệ tự thụ phấn liên tiếp, cấu trúc di truyền của quần thể biến đổi theo hướng:', opts: ['Tăng dị hợp, giảm đồng hợp.', 'Giảm dị hợp Aa, tăng đồng hợp AA và aa; tần số allele không đổi.', 'Đổi mạnh tần số allele.', 'Luôn giữ nguyên như ban đầu.'], ans: 1, exp: 'Mỗi thế hệ tự thụ phấn làm tỉ lệ Aa giảm đi một nửa.' },
        { lv: 'TH', q: 'Điều kiện nào sau đây KHÔNG thuộc 5 điều kiện cân bằng Hardy–Weinberg?', opts: ['Kích thước quần thể lớn.', 'Ngẫu phối hoàn toàn.', 'Xảy ra đột biến và chọn lọc tự nhiên mạnh.', 'Không có di – nhập gene.'], ans: 2, exp: 'Cân bằng H–W yêu cầu KHÔNG đột biến và KHÔNG chọn lọc tự nhiên.' },
        { lv: 'TH', q: 'Quần thể cân bằng có tần số allele a là q = 0,4. Tần số allele A (p) và kiểu gene AA (p²) là:', opts: ['p = 0,6; AA = 0,36.', 'p = 0,4; AA = 0,16.', 'p = 0,6; AA = 0,48.', 'p = 0,6; AA = 0,60.'], ans: 0, exp: 'p = 1 − 0,4 = 0,6 → AA = p² = 0,36.' },
        { lv: 'VD', q: 'Quần thể có cấu trúc 0,4 AA : 0,4 Aa : 0,2 aa. Tần số allele p(A) và q(a) lần lượt là:', opts: ['0,4 và 0,6.', '0,6 và 0,4.', '0,5 và 0,5.', '0,8 và 0,2.'], ans: 1, exp: 'p = 0,4 + 0,4/2 = 0,6; q = 0,2 + 0,4/2 = 0,4.' },
        { lv: 'VD', q: 'Cấu trúc di truyền nào sau đây ĐANG ở trạng thái cân bằng Hardy–Weinberg?', opts: ['0,5 AA : 0,4 Aa : 0,1 aa.', '0,25 AA : 0,50 Aa : 0,25 aa.', '0,6 AA : 0,2 Aa : 0,2 aa.', '0,8 AA : 0,1 Aa : 0,1 aa.'], ans: 1, exp: '2√(0,25 × 0,25) = 0,50 đúng bằng tỉ lệ Aa.' },
        { lv: 'VD', q: 'Một quần thể ban đầu có 100% Aa tự thụ phấn qua 2 thế hệ. Tỉ lệ kiểu gene dị hợp Aa ở F₂ là:', opts: ['50%.', '25%.', '12,5%.', '75%.'], ans: 1, exp: 'Aa(2) = 100% × (1/2)² = 25%.' },
        { lv: 'VDC', q: 'Quần thể người cân bằng có tỉ lệ mắc bệnh bạch tạng (aa) là 1% (0,01). Tỉ lệ người bình thường mang allele gây bệnh (Aa) là:', opts: ['9%.', '18%.', '81%.', '19%.'], ans: 1, exp: 'q² = 0,01 → q = 0,1; p = 0,9 → Aa = 2pq = 0,18 (18%).' },
        { lv: 'VDC', q: 'Phiêu bạt di truyền (yếu tố ngẫu nhiên) gây biến động tần số allele mạnh nhất ở:', opts: ['Quần thể kích thước rất lớn (N > 10 000).', 'Quần thể kích thước nhỏ (N = 20–50).', 'Quần thể không giao phối.', 'Mọi quần thể như nhau.'], ans: 1, exp: 'Kích thước quần thể càng nhỏ, xác suất dao động/cố định ngẫu nhiên càng lớn.' }
      ],
      tf: {
        stem: 'Khi nói về quần thể tự thụ phấn, quần thể ngẫu phối và định luật Hardy–Weinberg:',
        items: [
          { lv: 'NB', label: 'a', text: 'Quần thể tự thụ phấn có tần số allele không đổi nhưng tỉ lệ dị hợp giảm dần qua các thế hệ.', ans: true },
          { lv: 'TH', label: 'b', text: 'Tỉ lệ dị hợp 2pq đạt giá trị cực đại (0,50) khi p = q = 0,5.', ans: true },
          { lv: 'VD', label: 'c', text: 'Kết hôn cận huyết làm giảm tỉ lệ kiểu gene đồng hợp lặn gây bệnh.', ans: false },
          { lv: 'VDC', label: 'd', text: 'Quần thể có kích thước càng nhỏ càng ít chịu tác động của phiêu bạt di truyền.', ans: false }
        ],
        exp: 'a Đúng; b Đúng; c Sai (kết hôn cận huyết làm TĂNG đồng hợp lặn aa); d Sai (quần thể nhỏ chịu tác động mạnh nhất).'
      },
      short: [
        { lv: 'NB', q: 'Trong quần thể cân bằng có tần số allele A là p = 0,8. Tần số kiểu gene đồng hợp lặn aa (tính theo %) là bao nhiêu?', ans: '4', exp: 'q = 0,2 → q² = 0,04 = 4%.' },
        { lv: 'TH', q: 'Một quần thể ban đầu có 0,8 Aa tự thụ phấn qua 2 thế hệ. Tỉ lệ Aa (tính theo %) còn lại là bao nhiêu?', ans: '20', exp: '0,8 × (1/2)² = 0,2 = 20%.' },
        { lv: 'VD', q: 'Quần thể cân bằng có 4% người mắc bệnh lặn (aa). Tỉ lệ người mang gene bệnh (Aa, tính theo %) là bao nhiêu?', ans: '32', exp: 'q = 0,2; p = 0,8 → 2pq = 0,32 = 32%.' },
        { lv: 'VDC', q: 'Quần thể cân bằng có p(A) = 0,5. Tỉ lệ kiểu gene dị hợp Aa đạt tối đa là bao nhiêu %?', ans: '50', exp: '2 × 0,5 × 0,5 = 0,5 = 50%.' }
      ],
      essay: [
        { lv: 'NB', q: 'Nêu 5 điều kiện để một quần thể đạt trạng thái cân bằng di truyền Hardy–Weinberg.', rubric: '(1) Kích thước lớn; (2) Ngẫu phối; (3) Không đột biến; (4) Không chọn lọc tự nhiên; (5) Không di – nhập gene (mỗi ý 0,5đ).' },
        { lv: 'TH', q: 'Giải thích vì sao Luật Hôn nhân và Gia đình cấm kết hôn cận huyết trong vòng 3 đời.', rubric: 'Giao phối gần tương tự tự thụ phấn làm tăng mạnh đồng hợp lặn aa (1,25đ) → tăng tỉ lệ bộc lộ các bệnh di truyền nguy hiểm cho thế hệ sau (1,25đ).' },
        { lv: 'VD', q: 'Một quần thể có 0,49 AA : 0,42 Aa : 0,09 aa. Chứng minh quần thể đang cân bằng di truyền và tính tỉ lệ kiểu hình trội.', rubric: 'Tính p = 0,7, q = 0,3 (0,75đ); p² = 0,49, 2pq = 0,42, q² = 0,09 → cân bằng (1,0đ); Kiểu hình trội A- = 0,49 + 0,42 = 91% (0,75đ).' },
        { lv: 'VDC', q: 'So sánh xu hướng biến động tần số allele trong quần thể lớn (N = 2000) và quần thể nhỏ (N = 20) khi chịu phiêu bạt di truyền.', rubric: 'Quần thể lớn: đường tần số p(A) ổn định gần giá trị gốc (1,25đ); Quần thể nhỏ: dao động ngẫu nhiên mạnh, dễ dẫn đến cố định p = 1 hoặc mất allele p = 0 (1,25đ).' }
      ]
    }
  };

  function getQuiz(lessonId) {
    return DATA[lessonId] || null;
  }

  return { getQuiz };
})();
