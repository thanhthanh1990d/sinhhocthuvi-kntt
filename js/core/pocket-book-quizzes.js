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
        { lv: 'NB', q: 'Đơn phân cấu tạo nên phân tử DNA là loại nào sau đây?', opts: ['Nucleotide.', 'Glucose.', 'Amino acid.', 'Acid béo.'], ans: 0, exp: 'DNA cấu tạo theo nguyên tắc đa phân từ 4 loại nucleotide: A, T, G, C.' },
        { lv: 'NB', q: 'Loại base nitrogen nào sau đây KHÔNG có trong cấu trúc của DNA?', opts: ['Adenine (A).', 'Uracil (U).', 'Thymine (T).', 'Cytosine (C).'], ans: 1, exp: 'Uracil (U) chỉ có trong RNA; DNA gồm A, T, G và C.' },
        { lv: 'NB', q: 'Trong phân tử DNA xoắn kép, cặp base nào liên kết bằng 2 liên kết hydrogen?', opts: ['T và C.', 'A và G.', 'G và C.', 'A và T.'], ans: 3, exp: 'A liên kết với T bằng 2 liên kết hydrogen; G liên kết với C bằng 3 liên kết hydrogen.' },
        { lv: 'NB', q: 'Enzyme nào có vai trò nối các đoạn Okazaki trên mạch ra chậm?', opts: ['RNA polymerase.', 'DNA polymerase.', 'DNA ligase.', 'Helicase.'], ans: 2, exp: 'DNA ligase xúc tác hình thành liên kết phosphodiester nối các đoạn Okazaki.' },
        { lv: 'TH', q: 'Phát biểu nào đúng về nguyên tắc bán bảo toàn trong tái bản DNA?', opts: ['Mỗi DNA con gồm 2 mạch hoàn toàn mới từ môi trường.', 'Một DNA con giữ 2 mạch cũ, DNA kia gồm 2 mạch mới.', 'Hai mạch cũ bị phân cắt rồi ghép xen kẽ trên 2 DNA con.', 'Mỗi DNA con gồm 1 mạch cũ của mẹ và 1 mạch mới tổng hợp.'], ans: 3, exp: 'Bán bảo toàn nghĩa là giữ lại một nửa (1 mạch gốc) trong mỗi phân tử DNA con.' },
        { lv: 'TH', q: 'Vì sao trong tái bản DNA, mạch mới trên mạch khuôn 5′→3′ được tổng hợp gián đoạn?', opts: ['DNA polymerase chỉ kéo dài 5′→3′, ngược chiều tháo xoắn.', 'Đoạn mồi RNA chỉ có thể bám ở đầu 5′ của mạch dẫn đầu.', 'Enzyme helicase chỉ cắt liên kết H trên một mạch khuôn.', 'Thiếu nucleotide tự do ở phía chạc chữ Y mở rộng.'], ans: 0, exp: 'Khi chạc ba mở thêm một đoạn, DNA polymerase phải khởi đầu tổng hợp ngược chiều tháo xoắn tạo các đoạn Okazaki.' },
        { lv: 'TH', q: 'Vai trò của đoạn mồi RNA trong quá trình tái bản DNA là:', opts: ['Thúc đẩy hai mạch DNA con tự xoắn kép lại.', 'Cắt đứt các liên kết hydrogen tại chạc chữ Y.', 'Cung cấp đầu 3′-OH tự do cho DNA polymerase.', 'Nối các đoạn Okazaki thành mạch liên tục.'], ans: 2, exp: 'DNA polymerase không thể tự khởi đầu mạch mới nên cần đoạn mồi RNA.' },
        { lv: 'VD', q: 'Một mạch đơn của DNA có trình tự 3′-A-T-G-C-C-A-5′. Trình tự mạch bổ sung tương ứng là:', opts: ['3′-T-A-C-G-G-T-5′.', '5′-T-A-C-G-G-T-3′.', '5′-A-T-G-C-C-A-3′.', '5′-U-A-C-G-G-U-3′.'], ans: 1, exp: 'Áp dụng NTBS (A–T, G–C) và chiều ngược lại: 5′-T-A-C-G-G-T-3′.' },
        { lv: 'VD', q: 'Từ 1 phân tử DNA mẹ nhân đôi liên tiếp 4 lần tạo ra bao nhiêu phân tử DNA con hoàn toàn mới (không giữ mạch gốc)?', opts: ['8.', '16.', '2.', '14.'], ans: 3, exp: 'Tổng DNA con = 2⁴ = 16; trừ 2 DNA con còn giữ 1 mạch gốc → 14 DNA hoàn toàn mới.' },
        { lv: 'VDC', q: 'Một đoạn DNA dài 3400 Å có A chiếm 20% tổng số nucleotide. Tổng số liên kết hydrogen của đoạn DNA là:', opts: ['2800.', '2600.', '2400.', '3000.'], ans: 1, exp: 'N = 2×3400/3,4 = 2000. A = 400, G = 600 ⇒ H = 2A + 3G = 800 + 1800 = 2600.' }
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
        { lv: 'VD', q: 'Một đoạn DNA mạch kép có tỉ lệ A = 20% và tổng số 1300 liên kết hydrogen. Số nucleotide loại G của đoạn DNA đó là bao nhiêu?', ans: '300', exp: 'Vì A = 20% nên G = 30%. Ta có H = 2A + 3G = (2×0,2 + 3×0,3)N = 1,3N = 1300 ⇒ N = 1000 ⇒ G = 0,3×1000 = 300.' },
        { lv: 'VD', q: 'Một đoạn DNA mạch kép dài 510 nm có A = 600 nucleotide. Tổng số liên kết hydrogen của đoạn DNA đó là bao nhiêu?', ans: '3900', exp: 'N = (2×510)/0,34 = 3000; G = (3000 − 2×600)/2 = 900 ⇒ H = 2×600 + 3×900 = 3900 liên kết hydrogen.' },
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
        { lv: 'NB', q: 'Loại RNA nào mang bộ ba mã hoá (codon) làm khuôn tổng hợp protein?', opts: ['mRNA.', 'DNA.', 'tRNA.', 'rRNA.'], ans: 0, exp: 'mRNA (RNA thông tin) mang các codon quy định trình tự amino acid.' },
        { lv: 'NB', q: 'Bộ ba nào sau đây là codon mở đầu quá trình dịch mã trên mRNA?', opts: ['UAA.', 'UGA.', 'AUG.', 'UAG.'], ans: 2, exp: 'AUG là mã mở đầu (mã hoá Methionine ở sinh vật nhân thực).' },
        { lv: 'NB', q: 'Quá trình dịch mã tổng hợp chuỗi polypeptide diễn ra ở bào quan nào?', opts: ['Bộ máy Golgi.', 'Ty thể.', 'Ribosome.', 'Nhân tế bào.'], ans: 2, exp: 'Ribosome đọc trình tự codon trên mRNA và lắp ghép amino acid.' },
        { lv: 'NB', q: 'Enzyme chính xúc tác tổng hợp phân tử mRNA trong quá trình phiên mã là:', opts: ['Amylase.', 'RNA polymerase.', 'DNA ligase.', 'DNA polymerase.'], ans: 1, exp: 'RNA polymerase trượt dọc mạch khuôn DNA 3′→5′ để tổng hợp mRNA 5′→3′.' },
        { lv: 'TH', q: 'Đặc điểm nào của mã di truyền cho thấy nhiều bộ ba khác nhau có thể cùng mã hoá 1 amino acid?', opts: ['Tính thoái hoá.', 'Tính đặc hiệu.', 'Tính phổ biến.', 'Tính liên tục.'], ans: 0, exp: 'Tính thoái hoá: trừ AUG và UGG, nhiều codon cùng mã hoá 1 loại amino acid.' },
        { lv: 'TH', q: 'Trong quá trình dịch mã, phân tử trực tiếp vận chuyển amino acid đến ribosome là:', opts: ['DNA.', 'rRNA.', 'mRNA.', 'tRNA.'], ans: 3, exp: 'tRNA mang amino acid tương ứng và có anticodon khớp bổ sung codon.' },
        { lv: 'TH', q: 'Khi ribosome trượt gặp một trong 3 mã kết thúc (UAA, UAG, UGA) thì:', opts: ['Enzyme RNA polymerase đến tách ribosome khỏi DNA.', 'Chuỗi mRNA tự cuộn lại và khởi động dịch mã từ đầu.', 'Yếu tố giải phóng bám A, tách rời 2 tiểu phần ribosome.', 'tRNA đặc hiệu mang thêm amino acid mới vào chuỗi.'], ans: 2, exp: 'Không có tRNA mang anticodon khớp mã kết thúc nên dịch mã kết thúc và giải phóng chuỗi polypeptide.' },
        { lv: 'VD', q: 'Một đoạn mạch khuôn DNA có trình tự 3′-T-A-C-G-G-A-5′. Trình tự mRNA được phiên mã là:', opts: ['5′-A-U-G-C-C-U-3′.', '5′-A-T-G-C-C-T-3′.', '5′-U-A-C-G-G-A-3′.', '3′-A-U-G-C-C-U-5′.'], ans: 0, exp: 'Phiên mã theo NTBS (A–U, T–A, G–C, C–G) chiều 5′→3′: 5′-A-U-G-C-C-U-3′.' },
        { lv: 'VD', q: 'Một phân tử mRNA có chiều dài 1530 Å (không tính intron). Số nucleotide của phân tử mRNA này là:', opts: ['900.', '3060.', '150.', '450.'], ans: 3, exp: 'mRNA là 1 mạch nên rN = L / 3,4 = 1530 / 3,4 = 450 nucleotide.' },
        { lv: 'VDC', q: 'Một mRNA trưởng thành có 900 nucleotide (có 1 mã mở đầu và 1 mã kết thúc). Chuỗi polypeptide hoàn chỉnh sau khi cắt Met mở đầu gồm bao nhiêu amino acid?', opts: ['300.', '298.', '299.', '297.'], ans: 1, exp: 'Số codon = 900/3 = 300; trừ 1 mã kết thúc còn 299 aa; cắt Met mở đầu còn 298 aa.' }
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
        { lv: 'VD', q: 'Một phân tử mRNA có chiều dài 306 nm mã hoá một chuỗi polypeptide (đã cắt Met mở đầu, trừ mã kết thúc). Chuỗi hoàn chỉnh gồm bao nhiêu amino acid?', ans: '298', exp: 'Số rN = 306 / 0,34 = 900 ⇒ số codon = 900 / 3 = 300 ⇒ số aa hoàn chỉnh = 300 − 2 = 298.' },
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
        { lv: 'NB', q: 'Thành phần nào sau đây KHÔNG nằm trong cấu trúc của một operon Lac ở vi khuẩn E. coli?', opts: ['Gene điều hoà (lacI).', 'Vùng khởi động (P).', 'Cụm gene cấu trúc (lacZ, lacY, lacA).', 'Vùng vận hành (O).'], ans: 0, exp: 'Gene điều hoà lacI nằm trước và tách biệt bên ngoài cụm operon Lac.' },
        { lv: 'NB', q: 'Trong mô hình operon Lac, vùng nào là nơi protein ức chế bám vào để ngăn cản phiên mã?', opts: ['Gene lacI.', 'Vùng vận hành (O).', 'Gene lacZ.', 'Vùng khởi động (P).'], ans: 1, exp: 'Protein ức chế (Repressor) bám đặc hiệu vào vùng vận hành (O) để chặn RNA polymerase.' },
        { lv: 'NB', q: 'Chất cảm ứng trực tiếp gắn làm biến đổi cấu hình protein ức chế trong operon Lac là:', opts: ['β-galactosidase (enzyme phân giải).', 'Protein hoạt hoá dị hoá (phức CAP).', 'Glucose nội bào (nguồn đường ưu tiên).', 'Allolactose (đồng phân của lactose).'], ans: 3, exp: 'Allolactose (tạo ra từ lactose) gắn vào protein ức chế làm nó mất khả năng bám vùng O.' },
        { lv: 'NB', q: 'Gene cấu trúc lacZ trong operon Lac mã hoá cho enzyme nào sau đây?', opts: ['RNA polymerase.', 'DNA ligase.', 'β-galactosidase.', 'DNA polymerase.'], ans: 2, exp: 'lacZ mã hoá β-galactosidase; lacY mã hoá permease; lacA mã hoá transacetylase.' },
        { lv: 'TH', q: 'Khi môi trường nuôi cấy E. coli KHÔNG có lactose, hiện tượng nào xảy ra?', opts: ['Operon Lac tăng phiên mã mạnh tạo nhiều enzyme mới.', 'Protein ức chế bám vùng O, chặn RNA pol nên operon TẮT.', 'Allolactose bám vào vùng P làm tăng tốc độ tổng hợp.', 'Gene điều hoà lacI lập tức ngừng phiên mã và dịch mã.'], ans: 1, exp: 'Không có lactose → không có allolactose → chất ức chế bám chặt O, ngăn phiên mã Z–Y–A.' },
        { lv: 'TH', q: 'Vì sao khi môi trường CÓ lactose và THIẾU glucose thì operon Lac biểu hiện MẠNH nhất?', opts: ['Glucose cạn làm biến tính protein ức chế ở vùng O.', 'RNA polymerase tự rời gene lacI để bám trực tiếp vào O.', 'cAMP tăng tạo phức cAMP–CAP bám promoter tăng phiên mã.', 'Glucose không còn cản trở allolactose phân giải lipid.'], ans: 2, exp: 'Glucose thấp giúp cAMP tăng cao, tạo phức hệ cAMP–CAP hỗ trợ RNA polymerase bám mạnh vào vùng P.' },
        { lv: 'TH', q: 'Gene điều hoà lacI có đặc điểm hoạt động như thế nào trong tế bào E. coli bình thường?', opts: ['Không bao giờ phiên mã.', 'Chỉ phiên mã khi có lactose.', 'Chỉ phiên mã khi không có lactose.', 'Phiên mã liên tục dù có hay không có lactose.'], ans: 3, exp: 'Gene điều hoà lacI phiên mã liên tục tạo lượng ổn định protein ức chế trong tế bào.' },
        { lv: 'VD', q: 'Nếu một chủng E. coli mang đột biến làm vùng vận hành (O) mất khả năng bám protein ức chế (lacOᶜ), operon Lac sẽ hoạt động thế nào?', opts: ['Luôn MỞ phiên mã Z–Y–A kể cả khi không có lactose.', 'Chỉ tạo enzyme lacZ mà không tạo lacY, lacA.', 'Luôn TẮT kể cả khi có lactose.', 'Chỉ mở khi thêm glucose.'], ans: 0, exp: 'Chất ức chế không bám được vào Oᶜ → RNA polymerase luôn trượt qua phiên mã Z, Y, A.' },
        { lv: 'VD', q: 'Chủng E. coli mang đột biến lacI⁻ (tạo protein ức chế hỏng không bám được vùng O) khi sống trong môi trường KHÔNG có lactose sẽ:', opts: ['Chỉ tổng hợp enzyme khi bổ sung thêm nhiều glucose.', 'Không tạo enzyme do protein ức chế khoá chặt vùng O.', 'Vẫn phiên mã lacZ, lacY, lacA liên tục dù thiếu lactose.', 'Mất hoàn toàn khả năng phiên mã cả gene điều hoà lacI.'], ans: 2, exp: 'Đột biến lacI⁻ làm mất chốt khoá vùng O → operon Lac biểu hiện cơ định (liên tục).' },
        { lv: 'VDC', q: 'Ở chủng đột biến siêu ức chế (lacIˢ), protein ức chế vẫn bám được O nhưng MẤT khả năng gắn allolactose. Khi nuôi trong môi trường có lactose và không có glucose, mức biểu hiện operon là:', opts: ['0% (luôn TẮT).', 'Khoảng 28% (yếu).', '100% (rất mạnh).', 'Chỉ tăng gấp đôi so với bình thường.'], ans: 0, exp: 'Vì allolactose không gắn được để bất hoạt protein ức chế, chất ức chế luôn khoá chặt vùng O nên operon luôn TẮT.' }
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
        { lv: 'VD', q: 'Một chủng E. coli mang đột biến làm hỏng vùng vận hành O (lacOᶜ). Nếu khảo sát ở 2 môi trường (+lactose và −lactose), có bao nhiêu môi trường operon Lac vẫn phiên mã?', ans: '2', exp: 'Vùng O hỏng không còn bám được protein ức chế nên operon Lac phiên mã liên tục trong cả 2 môi trường.' },
        { lv: 'TH', q: 'Có bao nhiêu điều kiện môi trường (trong 4 tổ hợp ±Lactose, ±Glucose) làm operon Lac phiên mã MẠNH nhất?', ans: '1', exp: 'Chỉ duy nhất 1 tổ hợp: Có lactose (+Lac) và Thiếu/Không glucose (−Glu).' },
        { lv: 'VD', q: 'Trong 4 chủng (WT, lacI⁻, lacOᶜ, lacIˢ) nuôi ở môi trường KHÔNG có lactose, có bao nhiêu chủng vẫn phiên mã tạo enzyme?', ans: '2', exp: 'Gồm 2 chủng là lacI⁻ và lacOᶜ (cả hai đều mất khả năng khoá vùng O).' },
        { lv: 'VD', q: 'Nếu operon Lac ở chủng WT phiên mã mức 100% khi (+Lac, −Glu) và khoảng 28% khi (+Lac, +Glu), khi (−Lac, +Glu) mức biểu hiện operon là bao nhiêu phần trăm?', ans: '0', exp: 'Không có lactose nên protein ức chế bám chặt vùng O chặn RNA polymerase → mức biểu hiện gần như 0%.' }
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
        { lv: 'NB', q: 'Đột biến điểm là những biến đổi trong cấu trúc DNA liên quan đến:', opts: ['Cả hệ gene.', 'Một nhóm gene liên kết.', 'Một nhiễm sắc thể.', 'Một cặp nucleotide.'], ans: 3, exp: 'Đột biến điểm chỉ liên quan đến 1 cặp nucleotide (mất, thêm hoặc thay thế 1 cặp nu).' },
        { lv: 'NB', q: 'Dạng đột biến điểm nào sau đây làm thay đổi chiều dài phân tử DNA?', opts: ['Thay thế cặp G–C bằng C–G.', 'Mất 1 cặp nucleotide.', 'Thay thế cặp A–T bằng T–A.', 'Thay thế cặp A–T bằng G–C.'], ans: 1, exp: 'Mất hoặc thêm 1 cặp nu làm giảm/tăng chiều dài gene đi 3,4 Å; thay thế giữ nguyên chiều dài.' },
        { lv: 'NB', q: 'Bệnh thiếu máu hồng cầu hình liềm (HbS) ở người phát sinh do dạng đột biến nào trên gene β-globin (HBB)?', opts: ['Đảo đoạn nhỏ chứa nhiều codon ở vùng intron.', 'Mất 1 cặp nucleotide làm lệch khung đọc sớm.', 'Thêm 1 cặp nucleotide ở gần đầu vùng mã hoá.', 'Thay thế 1 cặp A–T bằng T–A (GAG → GTG).'], ans: 3, exp: 'Tại codon 6 của gene HBB, GAG (Glu) đổi thành GTG (Val) làm hồng cầu biến dạng hình liềm khi thiếu O₂.' },
        { lv: 'NB', q: 'Tia UV tác động lên DNA thường gây ra dạng tổn thương đặc trưng nào?', opts: ['Nối cộng hoá trị 2 Thymine kề nhau tạo dimer T=T.', 'Gắn thêm đoạn mồi RNA vào giữa hai mạch DNA kép.', 'Thay thế trực tiếp cặp A–T thành cặp G–C ổn định.', 'Đứt gãy hoàn toàn cả hai khung đường–phosphate.'], ans: 0, exp: 'Tia UV tạo dimer T=T làm biến dạng trục xoắn kép, dễ gây sai sót khi tái bản nếu không được sửa sai (NER).' },
        { lv: 'TH', q: 'Vì sao đột biến thay thế 1 cặp nu đôi khi KHÔNG làm thay đổi chuỗi polypeptide (đột biến đồng nghĩa)?', opts: ['Do phân tử tRNA không mang anticodon khớp codon mới.', 'Do tính thoái hoá của mã di truyền (nhiều codon 1 aa).', 'Do enzyme DNA ligase tự khôi phục đúng base gốc.', 'Do ribosome tự động bỏ qua codon bị đột biến sai nghĩa.'], ans: 1, exp: 'Ví dụ GAG và GAA đều mã hoá Glu → đột biến im lặng không đổi amino acid.' },
        { lv: 'TH', q: 'Đột biến vô nghĩa (Nonsense) gây hậu quả nghiêm trọng vì:', opts: ['Thay đổi mã dừng thành mã hoá làm chuỗi dài bất thường.', 'Luôn làm biến đổi trình tự các intron trước khi dịch mã.', 'Tạo mã dừng sớm làm cắt cụt chuỗi polypeptide, mất CN.', 'Ngăn cản hoàn toàn enzyme RNA polymerase bám vùng P.'], ans: 2, exp: 'Khi codon mã hoá aa đổi thành mã dừng, dịch mã kết thúc sớm tạo protein ngắn mất chức năng (ở gene HBB gây thiếu β-globin / β-thalassemia, khác với đột biến HbS tạo hình liềm).' },
        { lv: 'TH', q: 'Dạng đột biến điểm nào thường gây hậu quả nghiêm trọng nhất đối với cấu trúc chuỗi polypeptide?', opts: ['Thay thế 1 cặp nu tạo codon đồng nghĩa với codon gốc.', 'Thay thế 1 cặp nu nằm sát cuối vùng mã hoá protein.', 'Mất hoặc thêm 1 cặp nu ở gần đầu vùng mã hoá (dịch khung).', 'Thay thế 1 cặp nu trong vùng intron không mã hoá amino acid.'], ans: 2, exp: 'Mất/thêm 1 cặp nu làm dịch toàn bộ khung đọc bộ ba từ vị trí đột biến trở về sau.' },
        { lv: 'VD', q: 'Một gene bị đột biến điểm làm chiều dài KHÔNG đổi nhưng số liên kết hydrogen GIẢM đi 1. Đó là dạng đột biến nào?', opts: ['Thay thế 1 cặp G–C bằng 1 cặp A–T.', 'Thêm 1 cặp A–T.', 'Mất 1 cặp A–T.', 'Thay thế 1 cặp A–T bằng 1 cặp G–C.'], ans: 0, exp: 'Chiều dài không đổi → thay thế; H giảm 1 → thay G–C (3 LK) bằng A–T (2 LK).' },
        { lv: 'VD', q: 'Xét đoạn mạch mã hoá bắt đầu từ codon thứ 4 của gene HBB: 5′-ACT(4)-CCT(5)-GAG(6)-GAG(7)-AAG(8)-3′. Nếu mất 1 nucleotide A ở vị trí thứ 8 (trong bộ ba thứ 3 của đoạn), chuỗi mRNA bị biến đổi từ codon nào?', opts: ['Không bị ảnh hưởng.', 'Codon thứ 6 (GAG → GGA...).', 'Codon thứ 5 (CCU).', 'Codon thứ 4 (ACU).'], ans: 1, exp: 'Mất A tại vị trí thứ 8 của đoạn (chính là base thứ 2 trong codon thứ 6 — GAG) làm lệch toàn bộ khung đọc từ codon thứ 6 trở đi.' },
        { lv: 'VDC', q: 'Một gene dài 5100 Å bị đột biến điểm mất 1 cặp G–C. Chiều dài và số liên kết hydrogen của gene sau đột biến thay đổi thế nào?', opts: ['Không đổi chiều dài và giảm 3 liên kết H.', 'Tăng 3,4 Å và giảm 3 liên kết H.', 'Giảm 3,4 Å và giảm 2 liên kết H.', 'Giảm 3,4 Å và giảm 3 liên kết H.'], ans: 3, exp: 'Mỗi cặp G–C dài 3,4 Å và có 3 liên kết hydrogen → mất 1 cặp G–C làm giảm 3,4 Å và giảm 3 LK H.' }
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
        { lv: 'TH', q: 'Một gene dài 510 nm bị đột biến điểm mất 2 cặp nucleotide thì chiều dài của gene sau đột biến là bao nhiêu nm? (nhập số thập phân dùng dấu chấm)', ans: '509.32', exp: 'Mỗi cặp nucleotide dài 0,34 nm → mất 2 cặp giảm 0,68 nm ⇒ L = 510 − 0,68 = 509,32 nm.' },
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
        { lv: 'NB', q: 'Enzyme nào được ví như "chiếc kéo phân tử" dùng để cắt DNA tại trình tự đặc hiệu trong công nghệ DNA tái tổ hợp?', opts: ['DNA ligase (hàn gắn khe hở mạch).', 'RNA primase (tổng hợp đoạn mồi ngắn).', 'Restrictase (enzyme cắt giới hạn).', 'Taq polymerase (tổng hợp chịu nhiệt).'], ans: 2, exp: 'Restrictase (như EcoRI) nhận biết và cắt DNA tại trình tự palindrome đặc hiệu, thường tạo đầu dính bổ sung.' },
        { lv: 'NB', q: 'Trong kĩ thuật chuyển gene vào vi khuẩn E. coli, thể truyền (vector) phổ biến nhất là:', opts: ['Plasmid.', 'Ribosome.', 'Ty thể.', 'Màng tế bào.'], ans: 0, exp: 'Plasmid là phân tử DNA vòng nhỏ trong tế bào chất vi khuẩn, tự nhân đôi độc lập và thường mang gene kháng kháng sinh chọn lọc.' },
        { lv: 'NB', q: 'Thành phần chịu nhiệt giúp tổng hợp mạch DNA mới ở bước 72°C trong phản ứng PCR là:', opts: ['Restrictase EcoRI.', 'Taq polymerase.', 'DNA ligase.', 'RNA polymerase II.'], ans: 1, exp: 'Taq polymerase tách từ vi khuẩn suối nước nóng Thermus aquaticus bền vững qua nhiều chu kì nhiệt 94°C.' },
        { lv: 'NB', q: 'Trong hệ thống chỉnh sửa gene CRISPR–Cas9, vai trò của phân tử sgRNA là:', opts: ['Cắt đứt hai mạch DNA tại vị trí trình tự PAM.', 'Chọn lọc các khuẩn lạc mang gene kháng kháng sinh.', 'Nối hai đầu DNA sau khi chỉnh sửa theo khuôn HDR.', 'Dẫn đường đưa Cas9 tới đúng trình tự DNA đích.'], ans: 3, exp: 'sgRNA (~20 nt dẫn đường) bắt cặp bổ sung với mạch đích để định vị chính xác nơi Cas9 thực hiện vết cắt kép.' },
        { lv: 'TH', q: 'Vì sao khi tạo DNA tái tổ hợp, người ta phải dùng CÙNG một loại enzyme cắt giới hạn (như EcoRI) cắt cả plasmid lẫn gene cần chuyển?', opts: ['Để enzyme DNA ligase dễ gắn thêm đoạn mồi RNA mới.', 'Để giữ cho plasmid không bị mất gene kháng kháng sinh.', 'Để tạo các đầu dính bổ sung khớp nhau trước khi nối.', 'Để giảm nhiệt độ biến tính của phân tử DNA tái tổ hợp.'], ans: 2, exp: 'Cùng một restrictase tạo cùng loại đầu dính (VD: 5′-AATT-3′ với EcoRI) giúp bắt cặp hydrogen đặc hiệu trước khi ligase nối lại.' },
        { lv: 'TH', q: 'Trong kĩ thuật điện di gel agarose, các đoạn DNA tách nhau ra theo kích thước và di chuyển về phía cực dương (+) vì:', opts: ['DNA tích điện dương và mảnh dài chạy nhanh hơn.', 'Chỉ có đoạn DNA đột biến mới mang điện tích âm.', 'DNA trung hoà điện tích và trôi theo dòng nước.', 'DNA tích điện âm (−) và mảnh ngắn ít cản trở nên chạy nhanh/xa hơn.'], ans: 3, exp: 'Nhóm phosphate mang điện âm nên DNA hướng về cực (+); mạng lưới gel agarose cản mảnh dài nhiều hơn nên mảnh ngắn chạy xa nhất.' },
        { lv: 'TH', q: 'Trình tự 3 bước nhiệt diễn ra theo đúng thứ tự trong MỘT chu kì PCR chuẩn là:', opts: ['Biến tính (94°C) → Bắt cặp mồi (55°C) → Kéo dài (72°C).', 'Bắt cặp mồi (55°C) → Biến tính (94°C) → Kéo dài (72°C).', 'Biến tính (94°C) → Kéo dài (72°C) → Bắt cặp mồi (55°C).', 'Kéo dài (72°C) → Biến tính (94°C) → Bắt cặp mồi (55°C).'], ans: 0, exp: 'Mỗi chu kì PCR gồm: tách 2 mạch (94°C) → mồi bám vào mạch khuôn (55°C) → Taq polymerase kéo dài 5′→3′ (72°C).' },
        { lv: 'VD', q: 'Trên đĩa thạch có chứa kháng sinh Ampicillin sau bước biến nạp plasmid mang gene ampᴿ và gene insulin, những khuẩn lạc mọc được chắc chắn:', opts: ['Chắc chắn không chứa phân tử plasmid nào bên trong.', 'Đã nhận plasmid có ampᴿ (cần sàng lọc thêm gene đích).', 'Bị nhiễm vi sinh vật khác kháng tự nhiên với môi trường.', 'Đã tổng hợp thành công lượng lớn protein insulin người.'], ans: 1, exp: 'Gene ampᴿ giúp vi khuẩn sống sót trên đĩa có Ampicillin (chọn lọc dương); dòng mang đúng gene chèn cần kiểm tra thêm (VD: PCR/điện di hoặc xanh–trắng).' },
        { lv: 'VD', q: 'Trong chỉnh sửa gene bằng CRISPR–Cas9, nếu mục tiêu là SỬA CHÍNH XÁC một đột biến điểm trên gene HBB (từ HbS về HbA), cần cung cấp thêm điều gì để tế bào sửa theo cơ chế HDR?', opts: ['Nâng nhiệt độ phản ứng lên 94°C để tách đôi hai mạch.', 'Bổ sung đoạn DNA khuôn mẫu mang trình tự bình thường.', 'Sử dụng thêm plasmid rỗng không chứa đoạn gene đích.', 'Loại bỏ trình tự PAM để enzyme Cas9 tự cắt ngẫu nhiên.'], ans: 1, exp: 'HDR (sửa chữa theo khuôn tương đồng) đòi hỏi đoạn DNA khuôn lành để thay thế chính xác vùng tổn thương; nếu không có khuôn sẽ dễ đi theo NHEJ gây chèn/mất bp.' },
        { lv: 'VDC', q: 'Từ 1 phân tử DNA khuôn ban đầu, sau 10 chu kì PCR lí tưởng (hiệu suất 100%) thu được bao nhiêu phân tử DNA con?', opts: ['2048 phân tử.', '20 phân tử.', '1024 phân tử.', '512 phân tử.'], ans: 2, exp: 'Áp dụng N = N₀ × 2ⁿ = 1 × 2¹⁰ = 1024 phân tử DNA con.' }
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
        { lv: 'TH', q: 'Một plasmid DNA vòng kích thước 4500 bp bị enzyme EcoRI cắt hoàn toàn tại 3 vị trí đặc hiệu. Sau khi điện di thu được bao nhiêu đoạn DNA tuyến tính?', ans: '3', exp: 'Phân tử DNA dạng vòng có n vị trí cắt sẽ tạo đúng n đoạn tuyến tính (khác DNA thẳng tạo n + 1 đoạn).' },
        { lv: 'VD', q: 'Khi điện di trên gel agarose có 4 băng DNA kích thước 200 bp, 450 bp, 750 bp và 1200 bp. Băng DNA di chuyển xa giếng xuất phát (gần cực dương) nhất có kích thước bao nhiêu bp?', ans: '200', exp: 'Trong mạng gel agarose, đoạn DNA càng ngắn càng ít bị cản trở nên di chuyển nhanh và xa cực (−) nhất.' },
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
        { lv: 'NB', q: 'Đơn vị cấu trúc cơ bản của sợi cơ bản (10 nm) trên NST sinh vật nhân thực là:', opts: ['Ribosome.', 'Operon.', 'Nucleosome.', 'Codon.'], ans: 2, exp: 'Mỗi nucleosome gồm đoạn DNA (~147 cặp nu) quấn quanh lõi 8 phân tử histone.' },
        { lv: 'NB', q: 'Hình thái nhiễm sắc thể được quan sát rõ nhất ở kì nào của nguyên phân?', opts: ['Kì giữa.', 'Kì đầu.', 'Kì cuối.', 'Kì sau.'], ans: 0, exp: 'Ở kì giữa NST đóng xoắn cực đại, ngắn và dày nhất, xếp 1 hàng trên mặt phẳng xích đạo.' },
        { lv: 'TH', q: 'Trình tự tăng dần đường kính các bậc cấu trúc siêu hiển vi của NST là:', opts: ['2 nm → 30 nm → 10 nm → 300 nm.', '2 nm → 10 nm → 30 nm → 300 nm → 700 nm.', '10 nm → 2 nm → 700 nm → 300 nm.', '30 nm → 10 nm → 300 nm → 700 nm.'], ans: 1, exp: 'DNA (2 nm) → sợi cơ bản (10 nm) → sợi nhiễm sắc (30 nm) → vùng xếp cuộn (300 nm) → chromatid (700 nm).' },
        { lv: 'TH', q: 'Cấu trúc bảo vệ hai đầu NST không bị phân giải và không dính nhau gọi là:', opts: ['Nucleosome.', 'Trung thể.', 'Tâm động.', 'Đầu mút (telomere).'], ans: 3, exp: 'Telomere gồm trình tự lặp lại ở hai đầu mút giúp bảo vệ và ổn định cấu trúc NST.' },
        { lv: 'VD', q: 'Một loài có bộ NST 2n = 46. Ở kì giữa nguyên phân có bao nhiêu chromatid trong mỗi tế bào?', opts: ['184.', '92.', '46.', '23.'], ans: 1, exp: 'Ở kì giữa mỗi NST gồm 2 chromatid chị em → 46 × 2 = 92 chromatid.' },
        { lv: 'VDC', q: 'Sự đóng xoắn cực đại của NST khi bước vào phân bào có ý nghĩa chủ yếu là:', opts: ['Thu gọn kích thước, dễ phân li đồng đều và tránh đứt gãy.', 'Tăng số lượng bản sao DNA trước khi tách hai tế bào con.', 'Tạo thuận lợi cho quá trình phiên mã diễn ra nhanh hơn.', 'Ngăn cản sự xuất hiện các đột biến điểm trên từng gene.'], ans: 0, exp: 'Đóng xoắn cực đại giúp hàng mét DNA xếp gọn thành bó dễ phân li chính xác về 2 cực.' }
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
        { lv: 'NB', q: 'Theo quy luật phân li của Mendel, phép lai Aa × Aa cho tỉ lệ kiểu hình ở đời con (trội hoàn toàn) là:', opts: ['9 : 3 : 3 : 1.', '1 : 1.', '1 : 2 : 1.', '3 trội : 1 lặn.'], ans: 3, exp: 'KG 1 AA : 2 Aa : 1 aa → KH 3 trội : 1 lặn.' },
        { lv: 'NB', q: 'Phép lai nào sau đây là phép lai phân tích?', opts: ['AA × Aa.', 'AA × AA.', 'Aa × aa.', 'Aa × Aa.'], ans: 2, exp: 'Lai phân tích là lai cá thể trội cần kiểm tra với cá thể đồng hợp lặn (aa).' },
        { lv: 'TH', q: 'Cơ thể có kiểu gene AaBbDd (các gene PLĐL) giảm phân tạo tối đa bao nhiêu loại giao tử?', opts: ['8.', '4.', '6.', '16.'], ans: 0, exp: 'Có n = 3 cặp dị hợp → 2³ = 8 loại giao tử.' },
        { lv: 'TH', q: 'Cơ sở tế bào học của quy luật phân li độc lập là:', opts: ['Sự trao đổi chéo không cân giữa hai chromatid chị em.', 'Sự phân chia ngẫu nhiên các bào quan ở tế bào chất.', 'Các cặp NST tương đồng phân li độc lập và tổ hợp tự do.', 'Các gene cùng nằm trên một NST di truyền cùng nhau.'], ans: 2, exp: 'Các cặp gene trên các cặp NST khác nhau phân li độc lập theo NST.' },
        { lv: 'VD', q: 'Phép lai AaBb × Aabb (PLĐL, trội hoàn toàn) cho tỉ lệ kiểu hình trội về CẢ 2 tính trạng là:', opts: ['1/4.', '9/16.', '1/2.', '3/8.'], ans: 3, exp: 'P(A-) = 3/4, P(B-) = 1/2 → P(A-B-) = 3/4 × 1/2 = 3/8.' },
        { lv: 'VDC', q: 'Phép lai AaBb × AaBb (PLĐL, trội hoàn toàn) tạo ra tỉ lệ cá thể có kiểu gene DỊ HỢP về đúng 1 cặp gene là:', opts: ['9/16.', '1/2.', '3/8.', '1/4.'], ans: 1, exp: 'Gồm (AA/aa)×Bb + Aa×(BB/bb) = (1/2)(1/2) + (1/2)(1/2) = 1/2.' }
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
        { lv: 'NB', q: 'Hoa mõm chó đỏ (AA) lai với hoa trắng (aa) thu được F₁ toàn hoa hồng (Aa). Đây là hiện tượng:', opts: ['Hoán vị gene.', 'Trội không hoàn toàn.', 'Đồng trội.', 'Trội hoàn toàn.'], ans: 1, exp: 'Cá thể dị hợp biểu hiện kiểu hình trung gian giữa bố và mẹ.' },
        { lv: 'NB', q: 'Nhóm máu AB ở người (kiểu gene IᴬIᴮ) là ví dụ điển hình của hiện tượng:', opts: ['Trội hoàn toàn.', 'Di truyền liên kết.', 'Tương tác bổ sung.', 'Đồng trội.'], ans: 3, exp: 'Cả Iᴬ và Iᴮ đều biểu hiện kháng nguyên A và B trên bề mặt hồng cầu.' },
        { lv: 'TH', q: 'Phép lai F₁ × F₁ cho tỉ lệ kiểu hình F₂ là 9 : 7 là dấu hiệu đặc trưng của:', opts: ['Tương tác bổ sung giữa hai gene không allele.', 'Liên kết hoàn toàn giữa hai gene trên cùng NST.', 'Di truyền ngoài nhân qua DNA của lục lạp/ti thể.', 'Phân li độc lập của hai cặp tính trạng riêng biệt.'], ans: 0, exp: 'Tổng 9+7 = 16 tổ hợp → 2 cặp gene PLĐL cùng tương tác tạo 1 tính trạng.' },
        { lv: 'TH', q: 'Hiện tượng một gene chi phối sự biểu hiện của nhiều tính trạng khác nhau gọi là:', opts: ['Hoán vị gene.', 'Đồng trội.', 'Gene đa hiệu.', 'Đa bội thể.'], ans: 2, exp: 'Ví dụ đột biến gene HBB vừa gây hồng cầu hình liềm, vừa gây tắc mạch, suy tim, lách to.' },
        { lv: 'VD', q: 'Bố nhóm máu A (IᴬIᴼ), mẹ nhóm máu B (IᴮIᴼ). Xác suất sinh con nhóm máu O là:', opts: ['50%.', '0%.', '25%.', '75%.'], ans: 2, exp: '1/2 Iᴼ × 1/2 Iᴼ = 1/4 = 25% nhóm máu O.' },
        { lv: 'VDC', q: 'Trong tương tác bổ sung (9 đỏ : 7 trắng từ AaBb × AaBb), tỉ lệ cây hoa trắng mang kiểu gene THUẦN CHỦNG trong tổng số cây hoa trắng là:', opts: ['3/16.', '1/7.', '4/7.', '3/7.'], ans: 3, exp: 'Hoa trắng có 7 phần; thuần chủng trắng gồm AAbb, aaBB, aabb (3/16) → (3/16)/(7/16) = 3/7.' }
      ],
      tf: {
        stem: 'Khi nói về các quy luật mở rộng học thuyết Mendel:',
        items: [
          { lv: 'NB', label: 'a', text: 'Trong trội không hoàn toàn, phép lai Aa × Aa cho tỉ lệ kiểu gene bằng tỉ lệ kiểu hình (1:2:1).', ans: true },
          { lv: 'TH', label: 'b', text: 'Hệ nhóm máu ABO ở người do 3 allele Iᴬ, Iᴮ, Iᴼ quy định trên 3 cặp NST khác nhau.', ans: false },
          { lv: 'VD', label: 'c', text: 'Bố mẹ có kiểu gene IᴬIᴮ × IᴼIᴼ chỉ sinh con nhóm máu A hoặc B.', ans: true },
          { lv: 'VDC', label: 'd', text: 'Tỉ lệ kiểu hình F₂ là 9 : 7 chứng minh 2 cặp gene nằm liên kết hoàn toàn trên cùng một NST.', ans: false }
        ],
        exp: 'a Đúng; b Sai (3 allele cùng thuộc 1 locus gene); c Đúng; d Sai (tỉ lệ 9:7 là tương tác bổ sung của 2 gene PLĐL, không phải liên kết hoàn toàn).'
      },
      short: [
        { lv: 'VD', q: 'Ở người, cặp bố mẹ có kiểu gene IᴬIᴼ × IᴮIᴼ sinh con. Xác suất sinh một người con có nhóm máu O là bao nhiêu phần trăm?', ans: '25', exp: 'IᴬIᴼ × IᴮIᴼ → 1 IᴬIᴮ : 1 IᴬIᴼ : 1 IᴮIᴼ : 1 IᴼIᴼ ⇒ nhóm máu O (IᴼIᴼ) chiếm 1/4 = 25%.' },
        { lv: 'VD', q: 'Trong nhóm máu ABO, có tất cả bao nhiêu loại kiểu gene khác nhau quy định 4 nhóm máu?', ans: '6', exp: 'IᴬIᴬ, IᴬIᴼ, IᴮIᴮ, IᴮIᴼ, IᴬIᴮ, IᴼIᴼ.' }
      ],
      essay: [
        { lv: 'TH', q: 'So sánh hiện tượng trội không hoàn toàn và hiện tượng đồng trội, nêu mỗi loại 1 ví dụ.', rubric: 'Trội không hoàn toàn: Aa biểu hiện KH trung gian (vd hoa mõm chó hồng) (1,25đ); Đồng trội: biểu hiện đồng thời cả 2 allele (vd nhóm máu AB) (1,25đ).' },
        { lv: 'VD', q: 'Vì sao một đột biến điểm ở gene HbS lại được xếp vào ví dụ điển hình của gene đa hiệu?', rubric: 'Vì chỉ 1 biến đổi chuỗi β-globin làm hồng cầu biến dạng hình liềm (0,75đ), kéo theo hàng loạt hậu quả: tắc mao mạch, thiếu máu, tổn thương tim/thận/lách (1,75đ).' }
      ]
    },
    b10: {
      mcq: [
        { lv: 'NB', q: 'Cơ chế xác định giới tính ở người, động vật có vú và ruồi giấm là:', opts: ['XX / XY.', 'XO / XX.', 'ZZ / ZW.', 'Đơn bội – lưỡng bội.'], ans: 0, exp: 'Giới cái mang XX, giới đực mang XY.' },
        { lv: 'NB', q: 'Gene nằm trên vùng không tương đồng của NST Y có đặc điểm di truyền:', opts: ['Theo dòng mẹ.', 'Di truyền thẳng (bố → con trai).', 'Di truyền chéo.', 'Chỉ biểu hiện ở nữ.'], ans: 1, exp: 'NST Y chỉ có ở nam nên truyền thẳng từ bố cho con trai.' },
        { lv: 'TH', q: 'Bệnh mù màu đỏ–lục (allele lặn a trên X) thường gặp ở nam nhiều hơn nữ vì:', opts: ['Đoạn tương đồng trên NST Y luôn ức chế allele trội Xᴬ.', 'Nữ mang 2 NST X nên allele lặn không bao giờ biểu hiện.', 'Nam chỉ có 1 NST X nên 1 allele lặn (XᵃY) đã biểu hiện.', 'Nam giới thường chịu ảnh hưởng trực tiếp bởi ánh sáng.'], ans: 2, exp: 'Nữ phải đồng hợp lặn XᵃXᵃ mới bị bệnh, trong khi nam chỉ cần 1 Xᵃ.' },
        { lv: 'TH', q: 'Dấu hiệu đặc trưng giúp nhận biết gene nằm trên NST giới tính qua phép lai là:', opts: ['Lai thuận – nghịch khác nhau, phân bố lệch giữa 2 giới.', 'Tỉ lệ kiểu hình đồng đều ở cả giới đực lẫn giới cái.', 'Đời con luôn mang hoàn toàn kiểu hình giống hệt mẹ.', 'Đời F₂ luôn phân li đều theo tỉ lệ 3 trội : 1 lặn.'], ans: 0, exp: 'Lai thuận nghịch khác nhau (kèm phân bố lệch giới tính) chỉ rõ gene liên kết giới tính.' },
        { lv: 'VD', q: 'Bố bình thường (XᴬY), mẹ mang gene bệnh mù màu (XᴬXᵃ). Xác suất sinh con trai bị bệnh là:', opts: ['0%.', '25%.', '50%.', '100%.'], ans: 1, exp: 'Trong tổng số con: 1/4 XᴬXᴬ, 1/4 XᴬXᵃ, 1/4 XᴬY, 1/4 XᵃY → 25%.' },
        { lv: 'VDC', q: 'Bố bị bệnh máu khó đông (XᵃY), mẹ bình thường nhưng ông ngoại bị bệnh (⇒ mẹ XᴬXᵃ). Xác suất đứa con đầu lòng bị bệnh là:', opts: ['1/8.', '1/4.', '3/4.', '1/2.'], ans: 3, exp: 'P: XᵃY × XᴬXᵃ → XᴬXᵃ, XᵃXᵃ, XᴬY, XᵃY → 2/4 = 1/2 bị bệnh.' }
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
        { lv: 'NB', q: 'Số nhóm gene liên kết của một loài sinh vật lưỡng bội bằng:', opts: ['n + 1.', '4n.', 'n (số NST đơn bội).', '2n.'], ans: 2, exp: 'Mỗi cặp NST tương đồng mang 1 nhóm gene liên kết → có n nhóm.' },
        { lv: 'NB', q: 'Đơn vị khoảng cách trên bản đồ di truyền (1 cM) tương ứng với:', opts: ['10% tần số hoán vị.', '1 nhiễm sắc thể.', '1 cặp nucleotide.', '1% tần số hoán vị.'], ans: 3, exp: '1 cM (centiMorgan) = 1% tần số hoán vị gene.' },
        { lv: 'TH', q: 'Hoán vị gene xảy ra do sự trao đổi chéo giữa hai chromatid không chị em tại kì nào?', opts: ['Kì cuối nguyên phân.', 'Kì đầu giảm phân I.', 'Kì đầu nguyên phân.', 'Kì giữa giảm phân II.'], ans: 1, exp: 'Hiện tượng tiếp hợp và trao đổi chéo xảy ra ở kì đầu giảm phân I.' },
        { lv: 'TH', q: 'Tần số hoán vị gene f giữa hai gene trên cùng một NST luôn thoả mãn:', opts: ['0 ≤ f ≤ 50%.', 'f = 75%.', 'f luôn bằng 50%.', '50% < f ≤ 100%.'], ans: 0, exp: 'Ngay cả khi trao đổi chéo ở 100% tế bào, mỗi tế bào vẫn tạo 50% giao tử liên kết.' },
        { lv: 'VD', q: 'Cơ thể có kiểu gene AB/ab giảm phân có hoán vị với f = 24%. Tỉ lệ giao tử Ab là:', opts: ['38%.', '50%.', '12%.', '24%.'], ans: 2, exp: 'Ab là giao tử hoán vị → f/2 = 24%/2 = 12%.' },
        { lv: 'VDC', q: 'Cơ thể có kiểu gene Ab/aB giảm phân tạo giao tử AB = 15%. Tần số hoán vị f và tỉ lệ giao tử Ab lần lượt là:', opts: ['f = 30%, Ab = 35%.', 'f = 15%, Ab = 85%.', 'f = 15%, Ab = 35%.', 'f = 30%, Ab = 15%.'], ans: 0, exp: 'AB là giao tử hoán vị → f = 2 × 15% = 30%; Ab liên kết = (1−0,3)/2 = 35%.' }
      ],
      tf: {
        stem: 'Khi nói về hiện tượng liên kết gene và hoán vị gene:',
        items: [
          { lv: 'NB', label: 'a', text: 'Liên kết gene hoàn toàn làm hạn chế biến dị tổ hợp, giúp giữ ổn định nhóm tính trạng quý.', ans: true },
          { lv: 'TH', label: 'b', text: 'Ở ruồi giấm đực (Drosophila), quá trình giảm phân xảy ra hoán vị gene rất mạnh.', ans: false },
          { lv: 'VD', label: 'c', text: 'Hai gene càng nằm xa nhau trên cùng 1 NST thì tần số hoán vị càng lớn và có thể đạt tới 100%.', ans: false },
          { lv: 'VDC', label: 'd', text: 'Từ phép lai phân tích AB/ab × ab/ab thu được 400 A-B- : 400 aabb : 100 A-bb : 100 aaB- ⇒ f = 40%.', ans: false }
        ],
        exp: 'a Đúng; b Sai (ruồi giấm đực không có hoán vị gene); c Sai (tần số hoán vị tối đa là 50%, không vượt 50%); d Sai (f = (100+100)/1000 = 20%, không phải 40%).'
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
        { lv: 'NB', q: 'Hội chứng Down ở người thuộc dạng đột biến nào?', opts: ['Đảo đoạn NST X.', 'Mất đoạn NST 21.', 'Thể tam bội (3n).', 'Thể ba nhiễm (2n + 1) ở cặp 21.'], ans: 3, exp: 'Người mắc hội chứng Down có 3 NST số 21 (2n + 1 = 47).' },
        { lv: 'NB', q: 'Dạng đột biến nào sau đây thường được ứng dụng tạo giống dưa hấu, chuối không hạt?', opts: ['Mất đoạn.', 'Thể tam bội (3n).', 'Đảo đoạn.', 'Thể một (2n − 1).'], ans: 1, exp: 'Thể 3n bất thụ vì NST khó phân li đều trong giảm phân → không tạo hạt.' },
        { lv: 'TH', q: 'Hoá chất colchicine thường được dùng trong chọn giống cây trồng đa bội vì nó có tác dụng:', opts: ['Gây đứt gãy DNA tạo nhiều đột biến cấu trúc NST.', 'Tạo liên kết cộng hoá trị giữa hai base Thymine kề nhau.', 'Ức chế thoi phân bào làm NST nhân đôi không phân li.', 'Tăng tốc độ nhân đôi của ty thể và lục lạp ở hợp tử.'], ans: 2, exp: 'Colchicine ngăn tạo thoi phân bào → bộ NST tăng gấp đôi (2n → 4n).' },
        { lv: 'TH', q: 'Đột biến cấu trúc nào làm thay đổi số lượng gene nhưng KHÔNG làm mất gene trên NST?', opts: ['Đảo đoạn.', 'Lặp đoạn.', 'Mất đoạn.', 'Thể một.'], ans: 1, exp: 'Lặp đoạn thêm bản sao của 1 đoạn NST mà không làm mất gene cũ.' },
        { lv: 'VD', q: 'Một loài thực vật có 2n = 24. Số lượng NST trong tế bào sinh dưỡng của thể tam bội (3n) và thể ba (2n + 1) lần lượt là:', opts: ['36 và 25.', '25 và 36.', '48 và 23.', '36 và 23.'], ans: 0, exp: 'n = 12 → 3n = 36; 2n + 1 = 25.' },
        { lv: 'VDC', q: 'Cơ chế phát sinh thể ba (2n + 1) điển hình trong sinh sản hữu tính là sự thụ tinh giữa:', opts: ['Giao tử (n − 1) với giao tử bình thường (n).', 'Giao tử n với giao tử n.', 'Giao tử 2n với giao tử 2n.', 'Giao tử (n + 1) với giao tử bình thường (n).'], ans: 3, exp: '(n + 1) + n = 2n + 1.' }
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
        { lv: 'NB', q: 'Trong sơ đồ phả hệ người, kí hiệu hình vuông (□) và hình tròn (○) lần lượt biểu thị:', opts: ['Bố và con.', 'Nam và nữ.', 'Người bệnh và người khoẻ.', 'Nữ và nam.'], ans: 1, exp: 'Quy ước chuẩn: □ là nam, ○ là nữ; tô đặc là mắc bệnh/có tính trạng đang xét.' },
        { lv: 'NB', q: 'Phương pháp sàng lọc trước sinh KHÔNG xâm lấn (an toàn cho thai) dựa trên DNA tự do trong máu mẹ là:', opts: ['Lai phân tích.', 'Chọc ối.', 'NIPT.', 'Gây đột biến.'], ans: 2, exp: 'NIPT phân tích DNA nhau thai tự do lưu hành trong máu mẹ.' },
        { lv: 'TH', q: 'Bố mẹ đều bình thường nhưng sinh ra một người con bị bệnh. Kết luận chắc chắn về tính trạng bệnh là:', opts: ['Do allele lặn quy định.', 'Do allele trội quy định.', 'Do gene trên NST Y.', 'Do môi trường hoàn toàn.'], ans: 0, exp: 'Tính trạng không biểu hiện ở bố mẹ nhưng xuất hiện ở con ⇒ bệnh do allele LẶN.' },
        { lv: 'TH', q: 'Trong phả hệ bệnh do gene lặn trên NST thường (vd bạch tạng), bố mẹ bình thường sinh con bị bệnh có kiểu gene là:', opts: ['AA × aa.', 'AA × Aa.', 'aa × aa.', 'Aa × Aa.'], ans: 3, exp: 'Cả hai đều bình thường nhưng cùng mang allele lặn gây bệnh (Aa × Aa).' },
        { lv: 'VD', q: 'Cặp vợ chồng bình thường đều dị hợp (Aa) về bệnh bạch tạng (lặn NST thường). Xác suất sinh con ĐẦU LÒNG bị bệnh là:', opts: ['50%.', '25%.', '75%.', '0%.'], ans: 1, exp: 'Aa × Aa → 1/4 aa (25%).' },
        { lv: 'VDC', q: 'Nếu 1 cặp vợ chồng bình thường sinh con trai bị bệnh lặn trên X (máu khó đông), xác suất người con tiếp theo là CON GÁI BÌNH THƯỜNG (tính cả mang gene) là:', opts: ['3/4.', '1/4.', '1/8.', '1/2.'], ans: 3, exp: 'Bố XᴬY × Mẹ XᴬXᵃ → 1/4 XᴬXᴬ + 1/4 XᴬXᵃ = 1/2 con gái bình thường.' }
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
        { lv: 'NB', q: 'Trong tế bào thực vật, gene ngoài nhân khu trú trong hai bào quan nào?', opts: ['Lysosome và không bào.', 'Ti thể và lục lạp.', 'Ribosome và Golgi.', 'Nhân con và trung thể.'], ans: 1, exp: 'Ti thể và lục lạp mang phân tử DNA vòng kép riêng ngoài nhân.' },
        { lv: 'NB', q: 'Đặc điểm di truyền nổi bật nhất của gene nằm ngoài nhân là:', opts: ['Luôn cho tỉ lệ 3:1.', 'Chỉ biểu hiện ở giới đực.', 'Di truyền chéo.', 'Di truyền theo dòng mẹ.'], ans: 3, exp: 'Giao tử cái (trứng) truyền hầu hết tế bào chất cho hợp tử.' },
        { lv: 'TH', q: 'Thí nghiệm của Correns trên cây hoa phấn: lấy hạt phấn cây lá xanh thụ phấn cho cây mẹ lá trắng. Đời F₁ có kiểu hình:', opts: ['100% lá xanh.', '50% xanh : 50% trắng.', '100% lá trắng.', '3 lá xanh : 1 lá trắng.'], ans: 2, exp: 'Đời con mang kiểu hình giống hệt cây mẹ (lá trắng).' },
        { lv: 'TH', q: 'Vì sao đời con từ cây mẹ hoa phấn lá đốm lại có thể xuất hiện cả cành lá xanh, trắng và đốm?', opts: ['Do lục lạp phân chia ngẫu nhiên khi tế bào phân bào.', 'Do sự trao đổi chéo giữa các gene trên cùng cặp NST.', 'Do tác động chọn lọc của nhiệt độ lên hạt đang nảy mầm.', 'Do các allele trội lặn phân li không đều ở giảm phân I.'], ans: 0, exp: 'Lục lạp xanh/trắng phân chia không đều về các tế bào con.' },
        { lv: 'VD', q: 'Dấu hiệu nào giúp phân biệt nhanh bệnh do đột biến gene trong ti thể với bệnh do gene lặn trên NST thường?', opts: ['Tỉ lệ mắc bệnh luôn xấp xỉ 3 : 1 ở đời con F₂.', 'Mẹ bệnh truyền cho 100% con; bố bệnh không truyền con.', 'Bệnh chỉ di truyền trực tiếp từ bố sang mọi con trai.', 'Bố mẹ đều bình thường nhưng vẫn sinh con mắc bệnh.'], ans: 1, exp: 'Di truyền qua tế bào chất trứng → mẹ truyền cho toàn bộ đời con.' },
        { lv: 'VDC', q: 'Khi chuyển nhân tế bào sinh dưỡng của loài A vào tế bào trứng đã loại bỏ nhân của loài B, hợp tử tạo thành mang gene ngoài nhân của:', opts: ['Loài A (cho nhân tế bào).', 'Không có gene ngoài nhân.', 'Hai loài đóng góp ngang nhau.', 'Loài B (cho tế bào chất).'], ans: 3, exp: 'Nhân từ A nhưng tế bào chất (chứa ti thể) đến từ trứng B.' }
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
        { lv: 'NB', q: 'Tập hợp các kiểu hình của cùng một kiểu gene tương ứng với các môi trường khác nhau gọi là:', opts: ['Mức phản ứng.', 'Ưu thế lai.', 'Đột biến gene.', 'Biến dị tổ hợp.'], ans: 0, exp: 'Mức phản ứng do kiểu gene quy định và có thể di truyền.' },
        { lv: 'NB', q: 'Những biến đổi kiểu hình phát sinh trực tiếp dưới tác động của môi trường (không làm đổi kiểu gene) gọi là:', opts: ['Hoán vị gene.', 'Đa bội.', 'Thường biến.', 'Đột biến điểm.'], ans: 2, exp: 'Thường biến không di truyền, thường biểu hiện đồng loạt giúp thích nghi tạm thời.' },
        { lv: 'TH', q: 'Cây hoa cẩm tú cầu có cùng kiểu gene nhưng trồng ở đất chua nở hoa xanh, đất kiềm nở hoa hồng. Đây là ví dụ của:', opts: ['Mức phản ứng / thường biến.', 'Đột biến NST.', 'Liên kết giới tính.', 'Di truyền ngoài nhân.'], ans: 0, exp: 'Độ pH đất ảnh hưởng sự biểu hiện màu hoa mà không đổi DNA.' },
        { lv: 'TH', q: 'Vì sao KHÔNG nên giữ hạt giống ngô lai F₁ (có ưu thế lai cao) để gieo trồng ở vụ sau?', opts: ['Vì trồng sang vụ sau dễ phát sinh đột biến mất đoạn.', 'Vì F₂ giảm tỉ lệ dị hợp khiến ưu thế lai tụt rõ rệt.', 'Vì mức phản ứng của giống ngô lai bị thu hẹp hoàn toàn.', 'Vì hạt ngô lai F₁ thường bất thụ và khó nảy mầm.'], ans: 1, exp: 'Ưu thế lai cao nhất ở F₁ dị hợp và giảm dần qua các thế hệ sau.' },
        { lv: 'VD', q: 'Loại tính trạng nào thường có mức phản ứng RỘNG và chịu ảnh hưởng mạnh bởi kĩ thuật chăm sóc?', opts: ['Màu mắt.', 'Tật dính ngón.', 'Năng suất lúa, sản lượng sữa.', 'Nhóm máu ABO.'], ans: 2, exp: 'Tính trạng số lượng (năng suất, sản lượng) có mức phản ứng rộng.' },
        { lv: 'VDC', q: 'Biện pháp hiệu quả nhất để duy trì ổn định ưu thế lai của một giống cây ăn quả F₁ là:', opts: ['Cho cây F₁ tự thụ phấn bắt buộc qua nhiều thế hệ.', 'Gây đột biến nhân tạo bằng tác nhân vật lí như tia UV.', 'Thực hiện phép lai phân tích định kì ở mỗi vụ mùa.', 'Nhân giống vô tính (giâm, chiết, ghép, nuôi cấy mô).'], ans: 3, exp: 'Nhân giống vô tính giữ nguyên bộ kiểu gene dị hợp vượt trội của F₁.' }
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
        { lv: 'NB', q: 'Tập hợp tất cả các allele có trong quần thể tại một thời điểm xác định gọi là:', opts: ['Vốn gene.', 'Mức phản ứng.', 'Kiểu hình.', 'Hệ gene.'], ans: 0, exp: 'Vốn gene phản ánh sự đa dạng di truyền của cả quần thể.' },
        { lv: 'NB', q: 'Phương trình cân bằng Hardy–Weinberg đối với 1 gene có 2 allele (p + q = 1) là:', opts: ['2p + 2q = 1.', 'p + q = 1.', 'p² + q² = 1.', 'p² AA + 2pq Aa + q² aa = 1.'], ans: 3, exp: 'Trạng thái cân bằng đạt được ngay sau 1 thế hệ ngẫu phối.' },
        { lv: 'TH', q: 'Qua các thế hệ tự thụ phấn liên tiếp, cấu trúc di truyền của quần thể biến đổi theo hướng:', opts: ['Tăng tỉ lệ dị hợp Aa, giảm tỉ lệ đồng hợp AA và aa.', 'Giảm dị hợp Aa, tăng đồng hợp; tần số allele giữ nguyên.', 'Duy trì nguyên vẹn tỉ lệ kiểu gene như thế hệ ban đầu.', 'Thay đổi đột ngột tần số allele theo hướng có lợi.'], ans: 1, exp: 'Mỗi thế hệ tự thụ phấn làm tỉ lệ Aa giảm đi một nửa.' },
        { lv: 'TH', q: 'Điều kiện nào sau đây KHÔNG thuộc 5 điều kiện cân bằng Hardy–Weinberg?', opts: ['Kích thước quần thể phải đủ lớn để tránh ngẫu nhiên.', 'Không có hiện tượng di – nhập gene giữa các quần thể.', 'Xảy ra đột biến và chọn lọc tự nhiên tác động mạnh.', 'Các cá thể giao phối hoàn toàn ngẫu nhiên trong quần thể.'], ans: 2, exp: 'Cân bằng H–W yêu cầu KHÔNG đột biến và KHÔNG chọn lọc tự nhiên.' },
        { lv: 'TH', q: 'Quần thể cân bằng có tần số allele a là q = 0,4. Tần số allele A (p) và kiểu gene AA (p²) là:', opts: ['p = 0,6; AA = 0,48.', 'p = 0,6; AA = 0,36.', 'p = 0,6; AA = 0,60.', 'p = 0,4; AA = 0,16.'], ans: 1, exp: 'p = 1 − 0,4 = 0,6 → AA = p² = 0,36.' },
        { lv: 'VD', q: 'Quần thể có cấu trúc 0,4 AA : 0,4 Aa : 0,2 aa. Tần số allele p(A) và q(a) lần lượt là:', opts: ['0,5 và 0,5.', '0,4 và 0,6.', '0,8 và 0,2.', '0,6 và 0,4.'], ans: 3, exp: 'p = 0,4 + 0,4/2 = 0,6; q = 0,2 + 0,4/2 = 0,4.' },
        { lv: 'VD', q: 'Cấu trúc di truyền nào sau đây ĐANG ở trạng thái cân bằng Hardy–Weinberg?', opts: ['0,5 AA : 0,4 Aa : 0,1 aa.', '0,6 AA : 0,2 Aa : 0,2 aa.', '0,25 AA : 0,50 Aa : 0,25 aa.', '0,8 AA : 0,1 Aa : 0,1 aa.'], ans: 2, exp: '2√(0,25 × 0,25) = 0,50 đúng bằng tỉ lệ Aa.' },
        { lv: 'VD', q: 'Một quần thể ban đầu có 100% Aa tự thụ phấn qua 2 thế hệ. Tỉ lệ kiểu gene dị hợp Aa ở F₂ là:', opts: ['25%.', '75%.', '50%.', '12,5%.'], ans: 0, exp: 'Aa(2) = 100% × (1/2)² = 25%.' },
        { lv: 'VDC', q: 'Quần thể người cân bằng có tỉ lệ mắc bệnh bạch tạng (aa) là 1% (0,01). Tỉ lệ người bình thường mang allele gây bệnh (Aa) là:', opts: ['18%.', '81%.', '9%.', '19%.'], ans: 0, exp: 'q² = 0,01 → q = 0,1; p = 0,9 → Aa = 2pq = 0,18 (18%).' },
        { lv: 'VDC', q: 'Phiêu bạt di truyền (yếu tố ngẫu nhiên) gây biến động tần số allele mạnh nhất ở:', opts: ['Quần thể kích thước rất lớn (N > 10 000).', 'Quần thể kích thước nhỏ (N = 20–50).', 'Quần thể không giao phối.', 'Mọi quần thể như nhau.'], ans: 1, exp: 'Kích thước quần thể càng nhỏ, xác suất dao động/cố định ngẫu nhiên càng lớn.' }
      ],
      tf: [
        {
          stem: 'Khi nói về quần thể tự thụ phấn, quần thể ngẫu phối và định luật Hardy–Weinberg:',
          items: [
            { lv: 'NB', label: 'a', text: 'Quần thể tự thụ phấn có tần số allele không đổi nhưng tỉ lệ dị hợp giảm dần qua các thế hệ.', ans: true },
            { lv: 'TH', label: 'b', text: 'Tỉ lệ dị hợp 2pq đạt giá trị cực đại (0,50) khi p = q = 0,5.', ans: true },
            { lv: 'VD', label: 'c', text: 'Kết hôn cận huyết làm giảm tỉ lệ kiểu gene đồng hợp lặn gây bệnh.', ans: false },
            { lv: 'VDC', label: 'd', text: 'Quần thể có kích thước càng nhỏ càng ít chịu tác động của phiêu bạt di truyền.', ans: false }
          ],
          exp: 'a Đúng; b Đúng; c Sai (kết hôn cận huyết làm TĂNG đồng hợp lặn aa); d Sai (quần thể nhỏ chịu tác động mạnh nhất).'
        },
        {
          stem: 'Xét một quần thể ngẫu phối lớn ở trạng thái cân bằng Hardy–Weinberg có tần số allele a là q = 0,4 (A trội hoàn toàn so với a):',
          items: [
            { lv: 'NB', label: 'a', text: 'Tần số allele trội A trong quần thể là p = 0,6.', ans: true },
            { lv: 'TH', label: 'b', text: 'Tỉ lệ cá thể mang kiểu hình trội (AA + Aa) là 84%.', ans: true },
            { lv: 'VD', label: 'c', text: 'Tỉ lệ cá thể mang kiểu gene dị hợp Aa là 24%.', ans: false },
            { lv: 'VDC', label: 'd', text: 'Nếu cho toàn bộ cá thể trội tự thụ phấn 1 đời, tần số allele A giảm xuống còn 0,5.', ans: false }
          ],
          exp: 'a Đúng (p = 1 − 0,4 = 0,6); b Đúng (0,36 + 0,48 = 84%); c Sai (2pq = 2×0,6×0,4 = 48%); d Sai (tự thụ phấn không đổi tần số allele).'
        }
      ],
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
    },

    b19: {
      mcq: [
        { lv: 'NB', q: 'Loại bằng chứng nào sau đây là bằng chứng tiến hoá trực tiếp?', opts: ['Hoá thạch.', 'Phôi sinh học.', 'Cơ quan tương đồng.', 'Mã di truyền.'], ans: 0, exp: 'Hoá thạch là di tích thật của sinh vật cổ đại được giữ lại trong tầng đất đá.' },
        { lv: 'NB', q: 'Cặp cơ quan nào sau đây là cơ quan tương đồng?', opts: ['Gai xương rồng và gai hoa hồng.', 'Chân dế nhũi và chân chuột chũi.', 'Cánh chim và cánh côn trùng.', 'Tay người và cánh dơi.'], ans: 3, exp: 'Tay người và cánh dơi cùng nguồn gốc từ chi trước của tổ tiên động vật có xương sống.' },
        { lv: 'TH', q: 'Sự giống nhau về hình dáng khí động học giữa cá mập (cá) và cá heo (thú) là kết quả của:', opts: ['Tiến hoá phân li.', 'Tiến hoá hội tụ.', 'Phiêu bạt di truyền.', 'Cách li địa lí.'], ans: 1, exp: 'Sống trong môi trường nước giống nhau tạo chọn lọc hướng tới hình thái tương tự.' },
        { lv: 'TH', q: 'Ruột thừa, xương cùng và răng khôn ở người được xếp vào loại cơ quan nào?', opts: ['Cơ quan tương tự.', 'Cơ quan biến dị mới.', 'Cơ quan thoái hoá.', 'Cơ quan sinh sản.'], ans: 2, exp: 'Cơ quan thoái hoá là di tích từ tổ tiên, phát triển không đầy đủ ở loài hiện tại.' },
        { lv: 'VD', q: 'So sánh chuỗi amino acid của cytochrome c giữa người với 4 loài: tinh tinh (0), khỉ (1), thỏ (9), cá ngừ (21). Loài có quan hệ họ hàng gần người nhất là:', opts: ['Tinh tinh.', 'Khỉ.', 'Thỏ.', 'Cá ngừ.'], ans: 0, exp: 'Số sai khác amino acid ít nhất (0) chứng tỏ gần họ hàng nhất.' },
        { lv: 'VDC', q: 'Vì sao bằng chứng sinh học phân tử (DNA, protein) giúp xác định quan hệ họ hàng chính xác hơn hình thái bên ngoài?', opts: ['Dễ quan sát bằng mắt thường và ít tốn kém chi phí.', 'Trình tự DNA hoàn toàn bất biến qua các thế hệ loài.', 'Luôn giống hệt nhau ở mọi loài thuộc cùng một ngành.', 'Phản ánh trực tiếp biến dị DNA, ít nhiễu do hội tụ.'], ans: 3, exp: 'Hình thái dễ bị giống nhau do tiến hoá hội tụ; còn trình tự DNA đo định lượng độ phân li di truyền.' }
      ],
      tf: {
        stem: 'Khi nói về các bằng chứng tiến hoá theo SGK Sinh học 12 (KNTT):',
        items: [
          { lv: 'NB', label: 'a', text: 'Gai cây xương rồng và tua cuốn cây đậu Hà Lan đều biến dạng từ lá nên là cơ quan tương đồng.', ans: true },
          { lv: 'TH', label: 'b', text: 'Cánh chim và cánh bướm có cùng nguồn gốc phôi thai nên là cơ quan tương đồng.', ans: false },
          { lv: 'VD', label: 'c', text: 'Mức độ tương đồng của trình tự DNA giữa các loài càng cao thì quan hệ họ hàng càng gần.', ans: true },
          { lv: 'VDC', label: 'd', text: 'Việc tất cả sinh vật đều dùng chung bộ mã di truyền chứng minh chúng sống trong cùng một môi trường.', ans: false }
        ],
        exp: 'a Đúng; b Sai (là cơ quan tương tự); c Đúng; d Sai (chứng minh có chung một nguồn gốc tiến hoá).'
      },
      short: [
        { lv: 'NB', q: 'Trong 4 cơ quan: tay người, cánh dơi, cánh bướm, vây cá voi, có bao nhiêu cơ quan tương đồng với chi trước mèo?', ans: '3', exp: 'Gồm tay người, cánh dơi và vây cá voi (trừ cánh bướm là cơ quan tương tự).' },
        { lv: 'VD', q: 'Người khác loài A 12 aa, loài B 3 aa, loài C 27 aa ở cùng 1 loại protein. Số amino acid khác biệt của loài gần người nhất là bao nhiêu?', ans: '3', exp: 'Loài B có ít sai khác nhất (3 aa) nên có quan hệ gần người nhất.' }
      ],
      essay: [
        { lv: 'TH', q: 'Phân biệt cơ quan tương đồng và cơ quan tương tự. Cho 1 ví dụ cho mỗi loại.', rubric: 'So sánh nguồn gốc và chức năng (1,25đ); nêu đúng ví dụ phân li và hội tụ (1,25đ).' },
        { lv: 'VD', q: 'Vì sao nói bằng chứng sinh học phân tử là cơ sở vững chắc chứng minh tính thống nhất nguồn gốc của sinh giới?', rubric: 'Mã di truyền phổ biến, cấu tạo DNA/RNA và 20 loại aa giống nhau (1,5đ); định lượng được khoảng cách tiến hoá qua số sai khác trình tự (1,0đ).' }
      ]
    },

    b20: {
      mcq: [
        { lv: 'NB', q: 'Theo Darwin, nguyên liệu chủ yếu của quá trình chọn lọc tự nhiên là:', opts: ['Thường biến do tập tính.', 'Đột biến NST.', 'Biến dị cá thể.', 'Biến dị tổ hợp.'], ans: 2, exp: 'Darwin gọi những khác biệt cá thể phát sinh vô hướng là biến dị cá thể.' },
        { lv: 'NB', q: 'Chuyến thám hiểm giúp Darwin xây dựng học thuyết tiến hoá diễn ra trên con tàu nào?', opts: ['Challenger.', 'Beagle.', 'Titanic.', 'Endeavour.'], ans: 1, exp: 'Darwin đi vòng quanh thế giới trên tàu HMS Beagle (1831–1836).' },
        { lv: 'TH', q: 'Theo Darwin, động lực thúc đẩy chọn lọc tự nhiên diễn ra là:', opts: ['Sự biến mất của biến dị.', 'Đấu tranh sinh tồn.', 'Tập tính rèn luyện cơ quan.', 'Nhu cầu của con người.'], ans: 1, exp: 'Sinh sản dư thừa trong khi nguồn sống có hạn dẫn tới đấu tranh sinh tồn.' },
        { lv: 'TH', q: 'Điểm giống nhau giữa chọn lọc nhân tạo và chọn lọc tự nhiên là đều dựa trên:', opts: ['Mục tiêu kinh tế của con người.', 'Các đột biến có định hướng.', 'Biến dị và di truyền của sinh vật.', 'Tốc độ tiến hoá nhanh như nhau.'], ans: 2, exp: 'Cả hai đều chọn lọc giữ lại những biến dị phù hợp và loại bỏ biến dị bất lợi.' },
        { lv: 'VD', q: 'Trong quan niệm về sự hình thành loài chim sẻ Galápagos của Darwin, yếu tố quyết định hình dạng mỏ khác nhau là:', opts: ['Nguồn thức ăn khác nhau dẫn dắt CLTN theo nhiều hướng.', 'Sự chênh lệch nhiệt độ nước biển giữa các mùa trong năm.', 'Tập tính tự rèn luyện mỏ để thích nghi dần với môi trường.', 'Kích thước và vị trí làm tổ khác nhau trên các đảo.'], ans: 0, exp: 'Phân li tính trạng theo nguồn thức ăn (hạt cứng, côn trùng, mật hoa...) dưới tác động CLTN.' },
        { lv: 'VDC', q: 'Hạn chế lịch sử lớn nhất trong học thuyết tiến hoá của Darwin là:', opts: ['Vẫn cho rằng các loài sinh vật được tạo ra hoàn toàn bất biến.', 'Chưa nhận thấy vai trò của đấu tranh sinh tồn trong tự nhiên.', 'Chưa chỉ ra được nguồn gốc chung của các loài sinh vật.', 'Chưa giải thích được nguyên nhân và cơ chế di truyền biến dị.'], ans: 3, exp: 'Thời Darwin chưa có di truyền học Mendel và sinh học phân tử.' }
      ],
      tf: {
        stem: 'Khi nói về học thuyết tiến hoá của Charles Darwin:',
        items: [
          { lv: 'NB', label: 'a', text: 'Theo Darwin, biến dị cá thể phát sinh vô hướng trong quá trình sinh sản.', ans: true },
          { lv: 'TH', label: 'b', text: 'Darwin cho rằng sinh vật tự thay đổi tập tính rồi truyền đặc điểm tập nhiễm đó cho đời con làm cơ chế chính.', ans: false },
          { lv: 'VD', label: 'c', text: 'Sự phân li tính trạng dưới tác động của CLTN dẫn đến hình thành nhiều loài mới từ một tổ tiên chung.', ans: true },
          { lv: 'VDC', label: 'd', text: 'Darwin đã giải thích trọn vẹn cơ chế đột biến gene làm phát sinh biến dị mới.', ans: false }
        ],
        exp: 'a Đúng; b Sai (đó là Lamarck); c Đúng; d Sai (chưa biết cơ chế phát sinh đột biến gene).'
      },
      short: [
        { lv: 'NB', q: 'Kiệt tác "Nguồn gốc các loài" của Charles Darwin được xuất bản lần đầu vào năm nào?', ans: '1859', exp: 'Tác phẩm On the Origin of Species xuất bản năm 1859.' },
        { lv: 'TH', q: 'Theo Darwin, kết quả chính của chọn lọc tự nhiên diễn ra qua hàng loạt thế hệ giúp hình thành loài mới từ 1 loài gốc là quá trình gì (1 = phân li tính trạng, 2 = tiến hoá hội tụ)?', ans: '1', exp: 'Phân li tính trạng theo nhiều hướng thích nghi khác nhau.' }
      ],
      essay: [
        { lv: 'TH', q: 'Trình bày 4 mắt xích chính trong cơ chế chọn lọc tự nhiên theo Darwin.', rubric: 'Biến dị cá thể (0,5đ); sinh sản dư thừa & đấu tranh sinh tồn (0,75đ); sống sót & sinh sản ưu thế (0,75đ); tích luỹ biến dị & phân li tính trạng (0,5đ).' },
        { lv: 'VD', q: 'Nêu 1 đóng góp nổi bật và 1 hạn chế lịch sử của học thuyết Darwin.', rubric: 'Đóng góp: giải thích khoa học về nguồn gốc chung & thích nghi bằng CLTN (1,25đ); Hạn chế: chưa giải thích được nguồn gốc & cơ chế di truyền biến dị (1,25đ).' }
      ]
    },

    b21: {
      mcq: [
        { lv: 'NB', q: 'Theo học thuyết tiến hoá tổng hợp hiện đại, đơn vị tiến hoá cơ bản là:', opts: ['Quần thể.', 'Hệ sinh thái.', 'Cá thể.', 'Quần xã.'], ans: 0, exp: 'Chỉ quần thể mới có vốn gene và biến đổi tần số allele qua các thế hệ.' },
        { lv: 'NB', q: 'Nguồn nguyên liệu sơ cấp của quá trình tiến hoá là:', opts: ['Di – nhập gene.', 'Đột biến.', 'Biến dị tổ hợp.', 'Thường biến.'], ans: 1, exp: 'Đột biến tạo ra các allele mới cung cấp nguyên liệu sơ cấp cho tiến hoá.' },
        { lv: 'NB', q: 'Nhân tố tiến hoá DUY NHẤT quy định chiều hướng tiến hoá và hình thành đặc điểm thích nghi là:', opts: ['Phiêu bạt di truyền.', 'Di – nhập gene.', 'Đột biến.', 'Chọn lọc tự nhiên.'], ans: 3, exp: 'Chỉ CLTN sàng lọc có hướng các kiểu hình thích nghi hơn.' },
        { lv: 'NB', q: 'Nhân tố nào sau đây KHÔNG làm thay đổi tần số allele của quần thể?', opts: ['Phiêu bạt di truyền.', 'Đột biến.', 'Giao phối không ngẫu nhiên.', 'Chọn lọc tự nhiên.'], ans: 2, exp: 'Giao phối không ngẫu nhiên chỉ làm tăng đồng hợp, giảm dị hợp.' },
        { lv: 'TH', q: 'Phiêu bạt di truyền (yếu tố ngẫu nhiên) có thể gây hậu quả nào sau đây?', opts: ['Loại bỏ ngẫu nhiên cả allele có lợi, làm nghèo vốn gene.', 'Làm gia tăng bền vững độ đa dạng di truyền quần thể.', 'Chỉ xảy ra rõ rệt ở những quần thể có kích thước rất lớn.', 'Thường xuyên tạo ra các allele thích nghi có lợi mới.'], ans: 0, exp: 'Ở quần thể nhỏ, yếu tố ngẫu nhiên có thể làm mất allele bất kể lợi hay hại.' },
        { lv: 'TH', q: 'Trong tự nhiên, nhân tố nào có thể mang allele mới từ quần thể khác nhập vào vốn gene của một quần thể?', opts: ['Cách li địa lí.', 'Di – nhập gene (dòng gene).', 'Giao phối gần.', 'Tự thụ phấn.'], ans: 1, exp: 'Di – nhập gene (phát tán hạt phấn, cá thể di cư) trực tiếp trao đổi allele.' },
        { lv: 'TH', q: 'Chọn lọc tự nhiên tác động trực tiếp lên cấp độ nào và gián tiếp làm biến đổi cấp độ nào?', opts: ['Trực tiếp phân tử DNA → gián tiếp biến đổi giao tử.', 'Trực tiếp tốc độ đột biến → gián tiếp chọn môi trường.', 'Trực tiếp kiểu gene → gián tiếp thay đổi kiểu hình.', 'Trực tiếp kiểu hình → gián tiếp đổi tần số allele.'], ans: 3, exp: 'Môi trường sàng lọc cá thể qua biểu hiện kiểu hình, kéo theo đổi tần số allele.' },
        { lv: 'VD', q: 'Hai loài chồn hôi đẻ con vào hai mùa khác nhau trong năm nên không giao phối với nhau. Đây là dạng cách li:', opts: ['Cách li sau hợp tử.', 'Cách li nơi ở.', 'Cách li thời gian (mùa vụ).', 'Cách li cơ học.'], ans: 2, exp: 'Khác mùa sinh sản là cách li thời gian (thuộc nhóm cách li trước hợp tử).' },
        { lv: 'VD', q: 'Ngựa cái (2n = 64) giao phối với lừa đực (2n = 62) sinh con la khoẻ mạnh nhưng bất thụ. Đây là ví dụ về:', opts: ['Cách li tập tính.', 'Cách li nơi ở.', 'Giao phối không ngẫu nhiên.', 'Cách li sau hợp tử.'], ans: 3, exp: 'Hợp tử vẫn hình thành nhưng con lai bất thụ (63 NST không cặp đôi đều).' },
        { lv: 'VDC', q: 'Khi môi trường bị ô nhiễm nặng làm thân cây hoá đen, bướm sâu đo cánh đen tăng mạnh tỉ lệ. Trong điều kiện mới, đặc điểm màu cánh đen tăng tỉ lệ vì:', opts: ['Bướm tự nhuộm cánh cho giống thân cây.', 'Khói bụi trực tiếp gây đột biến đồng loạt thành cánh đen.', 'CLTN chọn lọc kiểu hình ngụy trang tốt giúp ít bị chim ăn thịt.', 'Tất cả allele cánh trắng tự biến mất sau 1 đêm.'], ans: 2, exp: 'Alelle cánh đen vốn có sẵn trong quần thể; khi môi trường đổi, CLTN ưu tiên giữ lại kiểu hình ngụy trang tốt.' }
      ],
      tf: {
        stem: 'Khi nói về 5 nhân tố tiến hoá và cơ chế hình thành đặc điểm thích nghi:',
        items: [
          { lv: 'NB', label: 'a', text: 'Chọn lọc tự nhiên là nhân tố duy nhất định hướng quá trình tiến hoá.', ans: true },
          { lv: 'TH', label: 'b', text: 'Giao phối không ngẫu nhiên làm tăng tỉ lệ dị hợp và giữ nguyên tỉ lệ đồng hợp.', ans: false },
          { lv: 'VD', label: 'c', text: 'Đột biến có hại ở môi trường này có thể trở nên có lợi khi môi trường sống thay đổi.', ans: true },
          { lv: 'VDC', label: 'd', text: 'Phiêu bạt di truyền chỉ tác động lên allele lặn, không ảnh hưởng tới allele trội.', ans: false }
        ],
        exp: 'a Đúng; b Sai (tăng đồng hợp, giảm dị hợp); c Đúng; d Sai (tác động ngẫu nhiên lên cả allele trội và lặn).'
      },
      short: [
        { lv: 'VD', q: 'Một quần thể nhỏ có 400 cá thể chứa allele lặn a tần số q = 0,25. Sau thảm hoạ chỉ còn 20 cá thể có kiểu gene đều là AA và Aa với p = 0,8. Độ tăng tần số allele A là bao nhiêu phần trăm?', ans: '5', exp: 'Ban đầu p₀ = 1 − 0,25 = 0,75; sau thảm hoạ p₁ = 0,80 ⇒ tần số A tăng 0,05 = 5% (do phiêu bạt di truyền).' },
        { lv: 'TH', q: 'Trong 5 nhân tố tiến hoá cơ bản, có bao nhiêu nhân tố có thể làm thay đổi tần số allele?', ans: '4', exp: 'Trừ giao phối không ngẫu nhiên.' },
        { lv: 'VD', q: 'Một quần thể sâu có tần số allele kháng thuốc ban đầu p = 0,1. Sau nhiều đợt phun thuốc, p tăng lên 0,85. Độ tăng tần số allele kháng thuốc là bao nhiêu %?', ans: '75', exp: '(0,85 − 0,10) × 100% = 75%.' },
        { lv: 'VD', q: 'Trong quần thể bướm Biston betularia ở rừng ô nhiễm, ban đầu bướm đen (A_) chiếm 10%, sau 10 thế hệ CLTN tăng lên 75%. Mức tăng tỉ lệ kiểu hình bướm đen là bao nhiêu phần trăm?', ans: '65', exp: 'Mức tăng = 75% − 10% = 65% do chọn lọc tự nhiên ưu tiên kiểu hình ngụy trang tốt trên thân cây sẫm màu.' }
      ],
      essay: [
        { lv: 'NB', q: 'Kể tên 5 nhân tố tiến hoá cơ bản và cho biết nhân tố nào không làm thay đổi tần số allele.', rubric: 'Liệt kê đúng 5 nhân tố (1,5đ); nêu đúng giao phối không ngẫu nhiên (1,0đ).' },
        { lv: 'TH', q: 'Phân biệt tiến hoá nhỏ và tiến hoá lớn về quy mô, thời gian và kết quả.', rubric: 'Tiến hoá nhỏ: cấp quần thể, ngắn, đổi tần số allele → loài mới (1,25đ); Tiến hoá lớn: trên loài, rất dài → chi/họ/bộ/lớp/ngành (1,25đ).' },
        { lv: 'VD', q: 'Giải thích cơ chế hình thành hiện tượng vi khuẩn kháng kháng sinh khi bệnh nhân tự ý bỏ dở liều thuốc.', rubric: 'Đột biến ngẫu nhiên tạo sẵn vi khuẩn kháng thuốc (0,75đ); kháng sinh là tác nhân CLTN diệt khuẩn nhạy cảm (1,0đ); bỏ thuốc sớm để sót khuẩn kháng sinh sản bùng phát (0,75đ).' },
        { lv: 'VDC', q: 'Vì sao mọi đặc điểm thích nghi trên cơ thể sinh vật đều chỉ mang tính tương đối? Cho 1 ví dụ minh hoạ.', rubric: 'Môi trường thay đổi khiến đặc điểm cũ mất ưu thế (1,25đ); giới hạn di truyền & đánh đổi sinh học (0,5đ); nêu ví dụ chính xác như bướm cánh sáng/đen (0,75đ).' }
      ]
    },

    b22: {
      mcq: [
        { lv: 'NB', q: 'Phương thức hình thành loài diễn ra phổ biến nhất ở động vật là:', opts: ['Lai xa kèm đa bội hoá.', 'Hình thành loài khác khu địa lí.', 'Cách li cơ học đột ngột.', 'Tự đa bội.'], ans: 1, exp: 'Rào cản địa lí chia cắt quần thể là con đường phổ biến nhất ở động vật.' },
        { lv: 'NB', q: 'Phương thức hình thành loài diễn ra NHANH nhất ở thực vật là:', opts: ['Lai xa và đa bội hoá.', 'Cách li tập tính.', 'Khác khu địa lí.', 'Cách li sinh thái.'], ans: 0, exp: 'Chỉ qua 1–2 thế hệ có thể tạo loài mới có bộ NST cách li sinh sản với loài gốc.' },
        { lv: 'TH', q: 'Vai trò chính của cách li địa lí trong quá trình hình thành loài mới là:', opts: ['Loại bỏ hoàn toàn vai trò của chọn lọc tự nhiên ở đảo.', 'Làm hai quần thể lập tức mất khả năng giao phối với nhau.', 'Trực tiếp phát sinh ra các đột biến có lợi cho quần thể.', 'Ngăn cản dòng gene, giúp tích luỹ khác biệt di truyền.'], ans: 3, exp: 'Cách li địa lí không trực tiếp gây cách li sinh sản nhưng ngăn giao phối tự do để khác biệt tích tụ dần.' },
        { lv: 'TH', q: 'Trong nghiên cứu tiến hoá lớn, sơ đồ cây phát sinh chủng loại (Cladogram) biểu diễn điều gì?', opts: ['Quan hệ họ hàng và lịch sử rẽ nhánh từ tổ tiên chung.', 'Giới hạn nhiệt độ và ẩm độ tối ưu của từng loài sống.', 'Số lượng cá thể và mật độ phân bố của từng quần thể.', 'Mức độ chênh lệch kích thước cơ thể giữa các loài.'], ans: 0, exp: 'Cladogram biểu thị cấu trúc nhánh phân li dựa trên đặc điểm dẫn xuất dùng chung.' },
        { lv: 'VD', q: 'Trên cây phát sinh (Cá : (Lưỡng cư : (Thằn lằn : (Cá sấu : Chim)))), loài nào gần họ hàng với Chim nhất?', opts: ['Thằn lằn.', 'Cá.', 'Cá sấu.', 'Lưỡng cư.'], ans: 2, exp: 'Chim và Cá sấu chia sẻ nút tổ tiên chung gần nhất trên sơ đồ.' },
        { lv: 'VD', q: 'Loài lúa mì lục bội (Triticum aestivum, 6n = 42) được hình thành từ lai xa và đa bội hoá qua 2 bước từ các loài tổ tiên lưỡng bội (2n = 14). Cơ chế trực tiếp tạo loài mới là:', opts: ['Chọn lọc nhân tạo kéo dài hàng triệu năm.', 'Nhân đôi bộ NST ở con lai bất thụ.', 'Cách li địa lí.', 'Phiêu bạt di truyền.'], ans: 1, exp: 'Đa bội hoá làm mọi NST đều có cặp tương đồng → con lai hữu thụ và cách li sinh sản với loài gốc.' },
        { lv: 'TH', q: 'Quá trình phát sinh sự sống trên Trái Đất lần lượt trải qua 3 giai đoạn nào?', opts: ['Hoá học → Sinh học → Tiền sinh học.', 'Sinh học → Hoá học → Tiền sinh học.', 'Tiền sinh học → Sinh học → Hoá học.', 'Hoá học → Tiền sinh học → Sinh học.'], ans: 3, exp: 'Tạo chất hữu cơ → tạo tế bào sơ khai → tiến hoá đa dạng sinh giới.' },
        { lv: 'VDC', q: 'Vì sao cùng một vị trí rào cản địa lí nhưng có loài bị chia tách thành 2 loài mới, còn loài khác (như chim di cư xa) lại không?', opts: ['Do khả năng phát tán mạnh vẫn duy trì dòng gene qua rào.', 'Do rào cản địa lí chỉ tác động lên sinh vật sống ở nước.', 'Do các loài chim di cư không chịu tác động của đột biến.', 'Do chọn lọc tự nhiên không xảy ra ở động vật biết bay.'], ans: 0, exp: 'Nếu rào cản địa lí không đủ ngăn dòng gene (do bay/di cư xa), quần thể không tách biệt di truyền.' }
      ],
      tf: {
        stem: 'Khi nói về hình thành loài mới và cây phát sinh chủng loại:',
        items: [
          { lv: 'NB', label: 'a', text: 'Cách li sinh sản là dấu hiệu quyết định đánh dấu sự hình thành một loài sinh học mới.', ans: true },
          { lv: 'TH', label: 'b', text: 'Trên cây phát sinh chủng loại, hai loài nằm cạnh nhau nhất luôn có họ hàng gần nhất.', ans: false },
          { lv: 'VD', label: 'c', text: 'Đa bội hoá ít gặp ở động vật bậc cao hơn thực vật do dễ rối loạn cơ chế xác định giới tính.', ans: true },
          { lv: 'VDC', label: 'd', text: 'Chỉ cần có núi cao ngăn cách hai quần thể là chúng lập tức trở thành hai loài khác nhau sau 1 thế hệ.', ans: false }
        ],
        exp: 'a Đúng; b Sai (phải xét nút tổ tiên chung gần nhất); c Đúng; d Sai (cần thời gian dài tích luỹ khác biệt dẫn tới cách li sinh sản).'
      },
      short: [
        { lv: 'VD', q: 'Trong một mẫu đá cổ, tỉ lệ đồng vị phóng xạ còn lại đúng 25% so với ban đầu. Biết chu kì bán rã T = 500 triệu năm, tuổi mẫu đá khoảng bao nhiêu triệu năm?', ans: '1000', exp: 'Còn 25% = (1/2)² ⇒ đã trải qua 2 chu kì bán rã ⇒ tuổi = 2 × 500 = 1000 triệu năm.' },
        { lv: 'VD', q: 'Hai loài thực vật lưỡng bội có bộ NST 2n = 14 và 2n = 14 lai xa rồi đa bội hoá (song nhị bội) sẽ tạo loài mới có bộ NST 2n bằng bao nhiêu?', ans: '28', exp: 'Giao tử (7) + giao tử (7) = 14 → đa bội hoá gấp đôi = 28.' }
      ],
      essay: [
        { lv: 'TH', q: 'Phân biệt vai trò của cách li địa lí và cách li sinh sản trong quá trình hình thành loài mới.', rubric: 'Cách li địa lí chỉ là điều kiện ngăn dòng gene bên ngoài (1,0đ); cách li sinh sản là tiêu chuẩn quyết định đánh dấu loài mới (1,5đ).' },
        { lv: 'VD', q: 'Vì sao khi xây dựng cây phát sinh chủng loại hiện đại, các nhà khoa học ưu tiên dùng dữ liệu trình tự DNA hơn là hình thái ngoài?', rubric: 'DNA khách quan, ít bị nhiễu bởi tiến hoá hội tụ (1,25đ); cho phép định lượng số đột biến & ước tính thời gian phân tách (đồng hồ phân tử) (1,25đ).' }
      ]
    },

    b23: {
      mcq: [
        { lv: 'NB', q: 'Môi trường sống nào là nơi ở của các loài sinh vật kí sinh trong cơ thể động vật hoặc thực vật?', opts: ['Môi trường sinh vật.', 'Môi trường nước.', 'Môi trường trên cạn.', 'Môi trường đất.'], ans: 0, exp: 'Cơ thể vật chủ tạo nên môi trường sống sinh vật cho loài kí sinh.' },
        { lv: 'NB', q: 'Khoảng giá trị của một nhân tố sinh thái mà trong đó sinh vật sinh trưởng và phát triển tốt nhất là:', opts: ['Khoảng chống chịu.', 'Khoảng thuận lợi.', 'Giới hạn sinh thái.', 'Điểm gây chết.'], ans: 1, exp: 'Khoảng thuận lợi nằm ở giữa giới hạn sinh thái, tối ưu cho sinh lí.' },
        { lv: 'TH', q: 'Nhân tố nào sau đây là nhân tố sinh thái HỮU SINH?', opts: ['Độ ẩm đất.', 'Nhiệt độ không khí.', 'Vi khuẩn cộng sinh trong nốt sần.', 'Ánh sáng mặt trời.'], ans: 2, exp: 'Nhân tố hữu sinh là các sinh vật và mối quan hệ giữa chúng.' },
        { lv: 'TH', q: 'So với lá cây ưa bóng, lá cây ưa sáng thường có đặc điểm:', opts: ['Mọc xiên ngang để thu nhận tối đa ánh sáng tán xạ.', 'Không có tầng cutin và khí khổng phân bố rất thưa.', 'Phiến lá rộng, mỏng, màu xanh đậm và ít mô giậu.', 'Phiến lá nhỏ, dày, cutin dày và mô giậu phát triển.'], ans: 3, exp: 'Cây ưa sáng thích nghi hạn chế thoát hơi nước và hấp thụ cường độ sáng mạnh.' },
        { lv: 'VD', q: 'Cá rô phi VN có giới hạn nhiệt 5,6°C – 42°C; cá chép VN là 2°C – 44°C. Phát biểu đúng là:', opts: ['Cá chép rộng nhiệt hơn và chịu lạnh tốt hơn cá rô phi.', 'Cá rô phi có giới hạn nhiệt rộng hơn cá chép Việt Nam.', 'Cả hai loài cá đều ngừng phát triển ở khoảng 25°C.', 'Cá rô phi có khả năng chịu nóng tốt hơn cá chép VN.'], ans: 0, exp: 'Biên độ nhiệt cá chép 42°C > cá rô phi 36,4°C; điểm gây chết dưới 2°C < 5,6°C.' },
        { lv: 'TH', q: 'Loài động vật nào sau đây là sinh vật BIẾN NHIỆT?', opts: ['Cá voi xanh.', 'Chim bồ câu.', 'Thỏ rừng.', 'Ếch đồng.'], ans: 3, exp: 'Ếch đồng (lưỡng cư) có thân nhiệt phụ thuộc môi trường xung quanh.' },
        { lv: 'VDC', q: 'Khi nhân tố ánh sáng ở mức tối ưu nhưng nhiệt độ vượt quá điểm gây chết trên thì sinh vật sẽ:', opts: ['Sinh vật tự động chuyển đổi sang hô hấp kị khí tạm thời.', 'Sinh vật bị chết (quy luật tác động đồng thời của NTST).', 'Sinh vật phát triển bình thường nhờ ánh sáng tối ưu.', 'Sinh vật tăng tốc quang hợp để bù đắp lại sốc nhiệt.'], ans: 1, exp: 'Sự vượt giới hạn của 1 nhân tố thiết yếu đủ gây chết sinh vật bất chấp các nhân tố khác tối ưu.' }
      ],
      tf: {
        stem: 'Khi nói về môi trường và các nhân tố sinh thái:',
        items: [
          { lv: 'NB', label: 'a', text: 'Nhiệt độ, ánh sáng, độ ẩm là các nhân tố sinh thái vô sinh.', ans: true },
          { lv: 'TH', label: 'b', text: 'Trong khoảng chống chịu, sinh vật sinh trưởng và sinh sản mạnh nhất.', ans: false },
          { lv: 'VD', label: 'c', text: 'Loài có giới hạn sinh thái rộng đối với nhiều nhân tố thường có vùng phân bố rộng.', ans: true },
          { lv: 'VDC', label: 'd', text: 'Ở giai đoạn cây non và cây trưởng thành, giới hạn sinh thái về nhiệt độ luôn hoàn toàn như nhau.', ans: false }
        ],
        exp: 'a Đúng; b Sai (mạnh nhất ở khoảng thuận lợi); c Đúng; d Sai (phụ thuộc giai đoạn phát triển).'
      },
      short: [
        { lv: 'NB', q: 'Cá rô phi Việt Nam có giới hạn nhiệt từ 5,6°C đến 42°C. Độ rộng giới hạn nhiệt (biên độ °C) là bao nhiêu?', ans: '36.4', exp: '42 − 5,6 = 36,4°C.' },
        { lv: 'VD', q: 'Cá chép VN có giới hạn nhiệt 2°C – 44°C (biên độ 42°C), còn cá rô phi VN có giới hạn 5,6°C – 42°C (biên độ 36,4°C). Giới hạn nhiệt của cá chép rộng hơn cá rô phi bao nhiêu °C? (nhập số thập phân dùng dấu chấm)', ans: '5.6', exp: 'Độ chênh lệch biên độ nhiệt = 42 − 36,4 = 5,6°C.' }
      ],
      essay: [
        { lv: 'TH', q: 'Phân biệt khoảng thuận lợi và khoảng chống chịu trong giới hạn sinh thái của sinh vật.', rubric: 'Khoảng thuận lợi: thực hiện chức năng sống tối ưu (1,25đ); Khoảng chống chịu: vẫn tồn tại nhưng sinh lí bị ức chế (1,25đ).' },
        { lv: 'VD', q: 'Vì sao hiểu biết về giới hạn sinh thái lại giúp người nông dân tăng năng suất cây trồng và vật nuôi?', rubric: 'Chủ động điều tiết nhiệt/ẩm/ánh sáng đúng khoảng thuận lợi (1,5đ); chọn giống & thời vụ phù hợp điều kiện địa phương (1,0đ).' }
      ]
    },

    b24: {
      mcq: [
        { lv: 'NB', q: 'Tập hợp sinh vật nào sau đây là một QUẦN THỂ sinh vật?', opts: ['Tất cả sinh vật sống trên một đồng cỏ.', 'Các loài cá trong một hồ nước.', 'Các cây thông trong một rừng thông Đà Lạt.', 'Đàn chim gồm cò, vạc và sếu trên cánh đồng.'], ans: 2, exp: 'Quần thể phải gồm các cá thể CÙNG LOÀI sống chung không gian, thời gian và giao phối được.' },
        { lv: 'NB', q: 'Kiểu phân bố cá thể PHỔ BIẾN nhất trong tự nhiên là:', opts: ['Phân bố ngẫu nhiên.', 'Phân bố theo vòng tròn.', 'Phân bố theo nhóm.', 'Phân bố đồng đều.'], ans: 2, exp: 'Do tài nguyên phân bố không đều và tập tính tụ họp của nhiều loài.' },
        { lv: 'NB', q: 'Trong điều kiện môi trường bị giới hạn bởi sức chứa K, quần thể tăng trưởng theo đường cong dạng nào?', opts: ['Đường thẳng ngang.', 'Hình chữ S (logistic).', 'Hình tròn khép kín.', 'Hình chữ J (tiềm năng sinh học).'], ans: 1, exp: 'Tăng trưởng logistic (chữ S) bị ghìm lại dần khi tiến gần sức chứa K.' },
        { lv: 'TH', q: 'Tháp tuổi có đáy rất rộng, đỉnh nhọn biểu thị kiểu quần thể nào?', opts: ['Suy thoái (già).', 'Ổn định.', 'Tuyệt chủng hoàn toàn.', 'Đang phát triển (trẻ).'], ans: 3, exp: 'Nhóm tuổi trước sinh sản chiếm tỉ lệ cao báo hiệu số lượng sẽ tăng mạnh.' },
        { lv: 'TH', q: 'Kiểu phân bố ĐỒNG ĐỀU giữa các cá thể thường xuất hiện khi:', opts: ['Tài nguyên phân bố đều và cạnh tranh cùng loài gay gắt.', 'Tài nguyên phân bố cục bộ và các cá thể tụ tập thành bầy.', 'Các cá thể hỗ trợ nhau chống lại kẻ thù trong tự nhiên.', 'Môi trường đồng nhất và hầu như không có cạnh tranh loài.'], ans: 0, exp: 'Sự cạnh tranh lãnh thổ/ánh sáng làm các cá thể giữ khoảng cách đều nhau.' },
        { lv: 'TH', q: 'Trong mô hình logistic (chữ S), tốc độ tăng số lượng cá thể dN/dt đạt giá trị LỚN NHẤT tại kích thước nào?', opts: ['Gần 0.', 'Xấp xỉ K/2.', 'Gấp đôi K.', 'Đúng bằng K.'], ans: 1, exp: 'Tại N = K/2, đạo hàm r·N·(K−N)/K đạt cực đại.' },
        { lv: 'VD', q: 'Bắt và đánh dấu 60 con ếch trong đầm rồi thả lại. Sau 1 tuần bắt được 80 con, trong đó có 15 con mang dấu. Kích thước ước tính quần thể ếch là:', opts: ['240 con.', '120 con.', '320 con.', '480 con.'], ans: 2, exp: 'N = (M × n) / m = (60 × 80) / 15 = 320 con.' },
        { lv: 'VD', q: 'Vì sao các loài cá có giá trị kinh tế nên được khai thác khi kích thước quần thể duy trì quanh mức K/2?', opts: ['Tại K/2 tốc độ tăng trưởng bổ sung của quần thể lớn nhất.', 'Tại K/2 quần thể hoàn toàn không còn kẻ thù tự nhiên.', 'Tại K/2 mỗi cá thể cá đều đạt khối lượng lớn nhất.', 'Tại K/2 tỉ lệ tử vong do cạnh tranh bằng không tuyệt đối.'], ans: 0, exp: 'Khai thác ở K/2 cho năng suất bền vững tối đa (MSY).' },
        { lv: 'VDC', q: 'Khi kích thước quần thể bị suy giảm xuống dưới mức tối thiểu (Nmin), quần thể dễ rơi vào tuyệt chủng vì:', opts: ['Tỉ lệ sinh sản tăng quá cao vượt sức chứa của môi trường.', 'Quần thể chuyển sang phân bố đều làm tăng cạnh tranh mạnh.', 'Nguồn thức ăn trong sinh cảnh lập tức bị cạn kiệt nhanh.', 'Khó tìm bạn tình, tăng giao phối gần, giảm hỗ trợ tự vệ.'], ans: 3, exp: 'Hiệu ứng Allee & suy thoái cận huyết đẩy quần thể nhỏ vào vòng xoáy tuyệt chủng.' }
      ],
      tf: {
        stem: 'Khi nói về các đặc trưng cơ bản và kiểu tăng trưởng của quần thể sinh vật:',
        items: [
          { lv: 'NB', label: 'a', text: 'Mật độ cá thể là một trong những đặc trưng cơ bản nhất của quần thể sinh vật.', ans: true },
          { lv: 'TH', label: 'b', text: 'Đường cong tăng trưởng chữ J xảy ra khi môi trường có sức chứa K chặt chẽ.', ans: false },
          { lv: 'VD', label: 'c', text: 'Tháp tuổi có đáy hẹp hơn phần thân (nhóm trước sinh sản ít hơn nhóm sinh sản) là tháp tuổi suy thoái.', ans: true },
          { lv: 'VDC', label: 'd', text: 'Phương pháp bắt–đánh dấu–bắt lại chỉ chính xác nhất khi cá thể mang dấu bị kẻ thù săn đuổi nhiều hơn bình thường.', ans: false }
        ],
        exp: 'a Đúng; b Sai (chữ J là môi trường không giới hạn); c Đúng; d Sai (dấu không được làm ảnh hưởng tỉ lệ sống sót hay khả năng bắt lại).'
      },
      short: [
        { lv: 'NB', q: 'Khu rừng diện tích 4 ha có 1200 cây lim. Mật độ trung bình là bao nhiêu cây/ha?', ans: '300', exp: 'D = 1200 / 4 = 300 cây/ha.' },
        { lv: 'VD', q: 'Nếu sức chứa môi trường K = 800 cá thể, tốc độ tăng trưởng quần thể theo mô hình chữ S nhanh nhất tại N bằng bao nhiêu?', ans: '400', exp: 'K / 2 = 800 / 2 = 400 cá thể.' },
        { lv: 'VDC', q: 'Đánh dấu M = 50 con cá thả vào ao; lần bắt lại thu n = 60 con có m = 10 con mang dấu. Kích thước quần thể cá ước tính là bao nhiêu con?', ans: '300', exp: 'N = (50 × 60) / 10 = 300 con.' }
      ],
      essay: [
        { lv: 'NB', q: 'Phân biệt 3 kiểu phân bố cá thể trong quần thể và nêu ý nghĩa sinh thái của từng kiểu.', rubric: 'Theo nhóm (hỗ trợ lẫn nhau), đồng đều (giảm cạnh tranh), ngẫu nhiên (tận dụng nguồn sống) — đủ ví dụ (2,5đ).' },
        { lv: 'TH', q: 'So sánh đường cong tăng trưởng chữ J và chữ S về điều kiện môi trường và tốc độ tăng trưởng.', rubric: 'Chữ J: không giới hạn, tăng vọt (1,25đ); Chữ S: giới hạn bởi K, chậm dần khi tiến gần K, cực đại tại K/2 (1,25đ).' },
        { lv: 'VD', q: 'Vận dụng hiểu biết về tháp tuổi và mức khai thác K/2 để đề xuất biện pháp bảo vệ nguồn lợi thuỷ sản biển.', rubric: 'Cấm đánh bắt con non (giữ nhóm tuổi trước sinh sản) (1,25đ); giới hạn sản lượng quanh K/2 (1,25đ).' }
      ]
    },

    b25: {
      mcq: [
        { lv: 'NB', q: 'Phương pháp ô tiêu chuẩn (đặt khung 1 m × 1 m) thích hợp nhất để ước tính mật độ của:', opts: ['Các loài chim rừng bay di chuyển rất nhanh theo đàn.', 'Các loài cá di cư ngược dòng trên lưu vực sông lớn.', 'Thú ăn cỏ có phạm vi kiếm ăn rộng trên thảo nguyên.', 'Thực vật hoặc động vật ít di chuyển (cỏ, ốc, sao biển).'], ans: 3, exp: 'Ô tiêu chuẩn dùng cho các loài cố định hoặc di chuyển rất chậm.' },
        { lv: 'TH', q: 'Vì sao khi thực hành đặt ô tiêu chuẩn phải lấy nhiều ô ngẫu nhiên đều khắp khu vực thay vì 1 ô duy nhất?', opts: ['Để giảm sai số do cá thể phân bố không đều trong vùng.', 'Vì quy tắc thống kê không cho phép đo bằng một ô mẫu.', 'Để rút ngắn đáng kể thời gian thu thập số liệu thực địa.', 'Để chỉ tính mật độ ở những vị trí có nhiều cá thể nhất.'], ans: 0, exp: 'Lấy mẫu lặp lại ngẫu nhiên giúp giá trị trung bình sát mật độ thật.' },
        { lv: 'VD', q: 'Khảo sát 4 ô tiêu chuẩn (mỗi ô 2 m²) đếm được lần lượt 6, 10, 8, 16 cây hoa dại. Mật độ trung bình là:', opts: ['40 cây/m².', '5 cây/m².', '20 cây/m².', '10 cây/m².'], ans: 1, exp: 'Tổng = 40 cây; tổng diện tích = 4 × 2 = 8 m² ⇒ D = 40 / 8 = 5 cây/m².' },
        { lv: 'VDC', q: 'Với mật độ trung bình D = 5 cây/m² trên khu đất rộng S = 150 m², kích thước ước tính của quần thể hoa dại là:', opts: ['1500 cây.', '30 cây.', '750 cây.', '300 cây.'], ans: 2, exp: 'N = D × S = 5 × 150 = 750 cây.' }
      ],
      tf: {
        stem: 'Khi tiến hành thực hành ước tính kích thước quần thể thực vật bằng phương pháp ô tiêu chuẩn:',
        items: [
          { lv: 'NB', label: 'a', text: 'Cần đo diện tích toàn khu vực nghiên cứu (S) trước khi quy đổi ra kích thước quần thể.', ans: true },
          { lv: 'TH', label: 'b', text: 'Nên cố ý đặt toàn bộ ô tiêu chuẩn vào nơi cỏ mọc dày nhất để số liệu đẹp.', ans: false },
          { lv: 'VD', label: 'c', text: 'Nếu mật độ trung bình là 12 cây/m² và diện tích là 50 m² thì kích thước ước tính là 600 cây.', ans: true },
          { lv: 'VDC', label: 'd', text: 'Chỉ cần đặt 1 ô tiêu chuẩn duy nhất ở nơi có mật độ dày nhất sẽ cho kết quả chính xác nhất.', ans: false }
        ],
        exp: 'a Đúng; b Sai (gây sai lệch nghiêm trọng); c Đúng; d Sai (1 ô nơi dày nhất gây sai số chọn mẫu rất lớn).'
      },
      short: [
        { lv: 'VD', q: 'Trên mảnh vườn 100 m², đếm 5 ô (1 m²/ô) được lần lượt 4, 6, 5, 7, 3 cây rau má. Kích thước ước tính cả vườn là bao nhiêu cây?', ans: '500', exp: 'Tổng 25 cây / 5 m² = 5 cây/m² ⇒ N = 5 × 100 = 500 cây.' }
      ],
      essay: [
        { lv: 'VD', q: 'Nêu 4 bước thực hành ước tính mật độ và kích thước quần thể cỏ trên sân trường và 1 lưu ý quan trọng để giảm sai số.', rubric: 'Đo diện tích S; đặt k ô tiêu chuẩn ngẫu nhiên; đếm từng ô; tính D & N (1,75đ); lưu ý lấy mẫu ngẫu nhiên không thiên lệch (0,75đ).' }
      ]
    },

    b26: {
      mcq: [
        { lv: 'NB', q: 'Tập hợp các quần thể thuộc nhiều loài khác nhau cùng sống trong một không gian xác định và gắn bó với nhau gọi là:', opts: ['Hệ sinh thái.', 'Quần thể.', 'Ổ sinh thái.', 'Quần xã sinh vật.'], ans: 3, exp: 'Quần xã gồm nhiều loài khác nhau cùng chung sống và tương tác.' },
        { lv: 'NB', q: 'Mối quan hệ mà cả hai loài đều có lợi nhưng KHÔNG bắt buộc phải sống chung là:', opts: ['Cộng sinh.', 'Hội sinh.', 'Hợp tác.', 'Kí sinh.'], ans: 2, exp: 'Ví dụ chim sáo bắt rận cho trâu.' },
        { lv: 'TH', q: 'Hiện tượng tảo giáp nở hoa (thuỷ triều đỏ) tiết độc tố làm cá chết hàng loạt là mối quan hệ:', opts: ['Ức chế – cảm nhiễm (0/−).', 'Cộng sinh.', 'Hội sinh.', 'Cạnh tranh khác loài.'], ans: 0, exp: 'Tảo không hưởng lợi trực tiếp từ việc cá chết, nhưng độc tố gây hại cho cá.' },
        { lv: 'TH', q: 'Cấu trúc phân tầng theo chiều thẳng đứng trong rừng mưa nhiệt đới có ý nghĩa sinh thái chủ yếu là:', opts: ['Hạn chế tối đa sự trao đổi khí giữa các tầng thực vật.', 'Phân li ổ sinh thái, giảm cạnh tranh và tận dụng tài nguyên.', 'Tăng cường mức độ cạnh tranh ánh sáng giữa các loài cây.', 'Làm giảm số lượng loài thực vật thân cỏ dưới tán rừng.'], ans: 1, exp: 'Mỗi tầng ánh sáng/độ ẩm phù hợp với nhóm loài riêng.' },
        { lv: 'VD', q: 'Trong mô hình Lotka–Volterra giữa Thỏ (con mồi) và Cáo (vật ăn thịt), khi số lượng Thỏ tăng vọt thì tiếp theo điều gì xảy ra?', opts: ['Số lượng Cáo giảm mạnh ngay khi đàn Thỏ bắt đầu tăng.', 'Cáo tăng chậm pha sau Thỏ, sau đó săn mồi kéo Thỏ giảm.', 'Đàn Thỏ tiếp tục tăng theo hàm mũ không bao giờ dừng lại.', 'Cả hai quần thể đồng loạt tuyệt chủng vì hết thức ăn.'], ans: 1, exp: 'Hai quần thể dao động hình sin lệch pha nhau.' },
        { lv: 'VDC', q: 'Việc thả ốc bươu vàng ngoại lai vào ruộng lúa Việt Nam gây hại nặng nề vì:', opts: ['Chúng nhanh chóng làm tăng bền vững độ đa dạng của quần xã.', 'Chúng thúc đẩy sự phát triển nhanh của nhiều loài cá bản địa.', 'Thiếu thiên địch nên bùng nổ, lấn át loài bản địa và phá lúa.', 'Chúng chỉ sống kí sinh bên trong thân cây lúa vào mùa mưa.'], ans: 2, exp: 'Loài ngoại lai xâm hại phá vỡ cân bằng quần xã bản địa.' }
      ],
      tf: {
        stem: 'Khi nói về quần xã sinh vật và các mối quan hệ sinh thái:',
        items: [
          { lv: 'NB', label: 'a', text: 'Phong lan bám trên thân cây gỗ là ví dụ điển hình của quan hệ hội sinh (+/0).', ans: true },
          { lv: 'TH', label: 'b', text: 'Nơi ở và ổ sinh thái của một loài là hai khái niệm hoàn toàn đồng nhất.', ans: false },
          { lv: 'VD', label: 'c', text: 'Ổ sinh thái của các loài càng ít trùng lặp nhau thì mức độ cạnh tranh càng giảm.', ans: true },
          { lv: 'VDC', label: 'd', text: 'Trong quan hệ vật ăn thịt – con mồi, kẻ săn mồi thường tiêu diệt sạch 100% con mồi trong tự nhiên ổn định.', ans: false }
        ],
        exp: 'a Đúng; b Sai (ổ sinh thái rộng hơn nơi ở); c Đúng; d Sai (chúng tự điều chỉnh dao động cân bằng).'
      },
      short: [
        { lv: 'NB', q: 'Trong 3 quan hệ: Cộng sinh, Hợp tác, Cạnh tranh, có bao nhiêu quan hệ thuộc nhóm Hỗ trợ?', ans: '2', exp: 'Gồm Cộng sinh và Hợp tác (Cạnh tranh là đối kháng).' },
        { lv: 'VD', q: 'Một quần xã có 3 loài với số cá thể lần lượt là 50, 30 và 20. Tỉ lệ phần trăm độ phong phú tương đối của loài ưu thế nhất là bao nhiêu?', ans: '50', exp: 'Tổng cá thể = 50 + 30 + 20 = 100 ⇒ loài nhiều nhất chiếm 50/100 = 50%.' }
      ],
      essay: [
        { lv: 'TH', q: 'Phân biệt quan hệ cộng sinh, hợp tác và hội sinh. Nêu 1 ví dụ cho mỗi loại.', rubric: 'Cộng sinh (+/+ bắt buộc), hợp tác (+/+ không BB), hội sinh (+/0) kèm ví dụ chuẩn (2,5đ).' },
        { lv: 'VD', q: 'Giải thích cơ chế tự khống chế sinh học giữa quần thể con mồi và vật ăn thịt qua mô hình Thỏ – Cáo.', rubric: 'Trình bày chu kì dao động lệch pha & ý nghĩa giữ cân bằng quần xã (2,5đ).' }
      ]
    },

    b27: {
      mcq: [
        { lv: 'NB', q: 'Chỉ tiêu nào phản ánh tổng số lượng các loài khác nhau sống trong một quần xã?', opts: ['Tỉ lệ giới tính.', 'Sinh trưởng logistic.', 'Mật độ dân số.', 'Độ giàu loài (thành phần loài).'], ans: 3, exp: 'Độ giàu loài (S) là số loài ghi nhận được.' },
        { lv: 'VD', q: 'Khảo sát một bãi cỏ có 200 cây gồm: 130 cỏ gà, 50 cỏ mần trầu, 20 xuyến chi. Độ phong phú tương đối của cỏ gà là:', opts: ['65%.', '35%.', '25%.', '50%.'], ans: 0, exp: '130 / 200 × 100% = 65%.' },
        { lv: 'TH', q: 'Loài chỉ tồn tại ở một kiểu quần xã nhất định hoặc nổi bật riêng cho quần xã đó gọi là:', opts: ['Loài thứ yếu.', 'Loài ngẫu nhiên.', 'Loài ngoại lai.', 'Loài đặc trưng.'], ans: 3, exp: 'Ví dụ cây tràm ở rừng U Minh, cá cóc Tam Đảo.' }
      ],
      tf: {
        stem: 'Khi thực hành tìm hiểu các đặc trưng cơ bản của quần xã:',
        items: [
          { lv: 'NB', label: 'a', text: 'Ghi nhận số loài và số cá thể từng loài giúp đánh giá độ đa dạng của quần xã.', ans: true },
          { lv: 'TH', label: 'b', text: 'Quần xã càng bị con người bê tông hoá thì độ đa dạng loài càng tăng cao.', ans: false },
          { lv: 'VD', label: 'c', text: 'Một quần xã có 3 loài với số lượng (90, 5, 5) có độ đồng đều cao hơn quần xã (34, 33, 33).', ans: false },
          { lv: 'VDC', label: 'd', text: 'Khi xác định tầng sống cần ghi rõ cả tầng trên mặt đất lẫn tầng đất sát rễ.', ans: true }
        ],
        exp: 'a Đúng; b Sai (làm giảm đa dạng); c Sai ((34,33,33) đồng đều hơn nhiều so với (90,5,5)); d Đúng.'
      },
      short: [
        { lv: 'VD', q: 'Một ô khảo sát có 250 cá thể thuộc 4 loài, trong đó loài A có 100 cá thể. Độ phong phú tương đối của loài A (%) là bao nhiêu?', ans: '40', exp: '100 / 250 × 100% = 40%.' }
      ],
      essay: [
        { lv: 'TH', q: 'Nêu các bước cơ bản để khảo sát và lập bảng đánh giá thành phần loài của một quần xã vườn trường.', rubric: 'Chọn điểm, đo khung, đếm loài & cá thể, tính pᵢ %, xác định loài ưu thế và phân tầng (2,5đ).' }
      ]
    },

    b28: {
      mcq: [
        { lv: 'NB', q: 'Hai thành phần lớn cấu tạo nên mọi hệ sinh thái là:', opts: ['Lớp nước mặt, không khí và tầng đất mùn phía trên.', 'Quần xã sinh vật và sinh cảnh (nhân tố vô sinh).', 'Sinh vật sản xuất và sinh vật tiêu thụ bậc cao.', 'Hệ thực vật tự dưỡng và hệ vi sinh vật phân giải.'], ans: 1, exp: 'HST = Quần xã sinh vật + Sinh cảnh.' },
        { lv: 'NB', q: 'Nhóm sinh vật nào giữ vai trò biến đổi xác hữu cơ thành chất vô cơ cho cây hấp thụ?', opts: ['Sinh vật tự dưỡng.', 'Sinh vật tiêu thụ.', 'Sinh vật phân giải.', 'Sinh vật sản xuất.'], ans: 2, exp: 'Vi khuẩn và nấm hoại sinh.' },
        { lv: 'TH', q: 'So với hệ sinh thái tự nhiên, hệ sinh thái nông nghiệp (đồng lúa) có đặc điểm nào?', opts: ['Cần con người bổ sung năng lượng (phân bón, tưới tiêu).', 'Duy trì năng suất ổn định vĩnh viễn không cần chăm bón.', 'Độ đa dạng loài và lưới thức ăn phức tạp hơn rừng.', 'Tự điều chỉnh cân bằng và hiếm khi phát sinh sâu bệnh.'], ans: 0, exp: 'HST nhân tạo ít loài nên khả năng tự điều chỉnh kém hơn.' },
        { lv: 'VD', q: 'Rừng ngập mặn ven biển có vai trò sinh thái quan trọng nhất nào sau đây?', opts: ['Chỉ có giá trị kinh tế trong khai thác gỗ xây dựng.', 'Làm tăng tốc độ xâm nhập mặn vào sâu vùng nội địa.', 'Ngăn cản hoàn toàn sự trao đổi chất ở vùng cửa sông.', 'Chắn sóng chống sạt lở, lọc nước, bãi đẻ thuỷ sản.'], ans: 3, exp: 'Rừng ngập mặn là lá chắn sinh thái ven biển.' }
      ],
      tf: {
        stem: 'Khi nói về cấu trúc và phân loại hệ sinh thái:',
        items: [
          { lv: 'NB', label: 'a', text: 'Thực vật xanh và tảo quang hợp là sinh vật sản xuất chính trong hệ sinh thái.', ans: true },
          { lv: 'TH', label: 'b', text: 'Nếu loại bỏ hoàn toàn sinh vật phân giải thì vòng tuần hoàn vật chất vẫn diễn ra bình thường.', ans: false },
          { lv: 'VD', label: 'c', text: 'Hệ sinh thái tự nhiên là một hệ thống khép kín hoàn toàn, không trao đổi năng lượng với bên ngoài.', ans: false },
          { lv: 'VDC', label: 'd', text: 'Trong hệ sinh thái, sinh vật phân giải trực tiếp tạo ra chất hữu cơ từ năng lượng ánh sáng mặt trời.', ans: false }
        ],
        exp: 'a Đúng; b Sai (chất hữu cơ bị ứ đọng, cạn muối khoáng); c Sai (hệ sinh thái là hệ thống MỞ trao đổi vật chất và năng lượng); d Sai (sinh vật sản xuất mới quang hợp tạo chất hữu cơ).'
      },
      short: [
        { lv: 'VD', q: 'Trong một hệ sinh thái, sinh vật sản xuất tích luỹ được 40 000 kcal năng lượng. Nếu hiệu suất sinh thái mỗi bậc là 10%, sinh vật tiêu thụ bậc 2 nhận được bao nhiêu kcal?', ans: '400', exp: 'Bậc 1: 40 000 → SV tiêu thụ bậc 1 (bậc 2): 4000 → SV tiêu thụ bậc 2 (bậc 3): 400 kcal.' }
      ],
      essay: [
        { lv: 'TH', q: 'So sánh hệ sinh thái tự nhiên và hệ sinh thái nhân tạo về độ đa dạng loài, nguồn năng lượng và khả năng tự điều chỉnh.', rubric: 'Lập bảng/nêu rõ 3 tiêu chí kèm ví dụ đúng (2,5đ).' }
      ]
    },

    b29: {
      mcq: [
        { lv: 'NB', q: 'Trong hệ sinh thái, năng lượng chủ yếu đi vào sinh giới thông qua hoạt động nào?', opts: ['Quang hợp của sinh vật sản xuất.', 'Sự phân giải của nấm.', 'Đốt cháy nhiên liệu.', 'Hô hấp của động vật.'], ans: 0, exp: 'Thực vật/tảo cố định năng lượng ánh sáng Mặt Trời.' },
        { lv: 'NB', q: 'Loại tháp sinh thái nào LUÔN có dạng đáy rộng, đỉnh nhọn trong mọi hệ sinh thái?', opts: ['Tháp sinh khối.', 'Tháp tuổi.', 'Tháp năng lượng.', 'Tháp số lượng.'], ans: 2, exp: 'Vì năng lượng luôn hao hụt ~90% qua mỗi bậc dinh dưỡng.' },
        { lv: 'TH', q: 'Nguyên nhân chính khiến năng lượng mất đi phần lớn khi chuyển lên bậc dinh dưỡng cao hơn là:', opts: ['Vật chất sinh học không thể chuyển hoá sang sinh vật khác.', 'Thất thoát nhiệt qua hô hấp, bài tiết và phần không ăn.', 'Năng lượng ánh sáng bị mất dần theo độ dài chuỗi thức ăn.', 'Sinh vật bậc thấp giữ lại toàn bộ năng lượng dạng ATP bền.'], ans: 1, exp: 'Tuân theo định luật nhiệt động lực học.' },
        { lv: 'TH', q: 'Vì sao chuỗi thức ăn trên cạn thường không dài quá 5–6 mắt xích?', opts: ['Sinh vật sản xuất chỉ tạo được năng lượng cho 3 bậc đầu.', 'Chất độc sinh học luôn tiêu diệt ngay sinh vật bậc 1.', 'Năng lượng còn lại bậc đỉnh quá ít để duy trì quần thể.', 'Động vật ăn thịt bậc cao không có khả năng tiêu hoá đạm.'], ans: 2, exp: 'Mỗi bậc chỉ giữ lại ~10%.' },
        { lv: 'VD', q: 'Sinh vật sản xuất tích luỹ 20 000 kcal; hiệu suất sinh thái mỗi bậc đều là 10%. Bậc dinh dưỡng thứ 3 nhận được:', opts: ['2 kcal.', '200 kcal.', '2000 kcal.', '20 kcal.'], ans: 1, exp: 'Bậc 1: 20 000 → Bậc 2: 2000 → Bậc 3: 200 kcal.' },
        { lv: 'VDC', q: 'Hiện tượng nồng độ thuỷ ngân/DDT tăng dần rất mạnh ở các loài cá ngừ, chim săn mồi đỉnh chuỗi thức ăn gọi là:', opts: ['Tiến hoá phân li.', 'Diễn thế nguyên sinh.', 'Giao phối không ngẫu nhiên.', 'Khuếch đại (tích tụ) sinh học.'], ans: 3, exp: 'Chất độc bền vững tích luỹ tăng dần qua từng mắt xích.' }
      ],
      tf: {
        stem: 'Khi nói về dòng năng lượng và tháp sinh thái:',
        items: [
          { lv: 'NB', label: 'a', text: 'Trong hệ sinh thái, năng lượng vận chuyển một chiều và không tuần hoàn quay lại.', ans: true },
          { lv: 'TH', label: 'b', text: 'Tháp sinh khối của hệ sinh thái đại dương đôi khi có dạng lộn ngược (tảo ít hơn động vật phù du tại một thời điểm).', ans: true },
          { lv: 'VD', label: 'c', text: 'Hiệu suất sinh thái trung bình giữa hai bậc dinh dưỡng kế tiếp xấp xỉ 90%.', ans: false },
          { lv: 'VDC', label: 'd', text: 'Một lưới thức ăn càng nhiều loài và nhiều mắt xích nối chéo nhau thì hệ sinh thái càng ổn định.', ans: true }
        ],
        exp: 'a Đúng; b Đúng (do tảo sinh sản cực nhanh); c Sai (hiệu suất ~10%, mất ~90%); d Đúng.'
      },
      short: [
        { lv: 'VD', q: 'Nếu năng lượng ở bậc dinh dưỡng 1 là 50 000 kcal và hiệu suất mỗi bậc là 10%, bậc dinh dưỡng 4 nhận được bao nhiêu kcal?', ans: '50', exp: '50 000 × 0,1³ = 50 kcal.' },
        { lv: 'VDC', q: 'Bậc dinh dưỡng 2 có 800 kcal, bậc dinh dưỡng 3 có 96 kcal. Hiệu suất sinh thái (%) giữa bậc 2 và bậc 3 là bao nhiêu?', ans: '12', exp: '(96 / 800) × 100% = 12%.' }
      ],
      essay: [
        { lv: 'TH', q: 'Giải thích vì sao vật chất trong hệ sinh thái tuần hoàn khép kín còn năng lượng lại đi theo một chiều.', rubric: 'Vật chất quay vòng qua SV phân giải (1,25đ); năng lượng hao hụt thành nhiệt không tái sử dụng cho quang hợp được (1,25đ).' },
        { lv: 'VD', q: 'Vì sao ăn nhiều rau quả ở bậc dinh dưỡng thấp lại thân thiện hơn với môi trường và nuôi được nhiều người hơn?', rubric: 'Tiết kiệm tới 90% năng lượng hao hụt mỗi lần chuyển bậc (1,5đ); giảm đất chăn nuôi & phát thải (1,0đ).' }
      ]
    },

    b30: {
      mcq: [
        { lv: 'NB', q: 'Diễn thế sinh thái khởi đầu từ môi trường trống trơn chưa từng có sinh vật là:', opts: ['Diễn thế nguyên sinh.', 'Diễn thế phân huỷ.', 'Sự tuyệt chủng.', 'Diễn thế thứ sinh.'], ans: 0, exp: 'Ví dụ vùng dung nham núi lửa nguội.' },
        { lv: 'TH', q: 'So với diễn thế nguyên sinh, diễn thế thứ sinh thường diễn ra nhanh hơn vì:', opts: ['Đã có sẵn đất mùn giàu dinh dưỡng và nguồn hạt giống cũ.', 'Quần xã đỉnh cực luôn được phục hồi ngay sau một mùa mưa.', 'Môi trường hầu như không chịu tác động bởi yếu tố khí hậu.', 'Không cần sự tham gia của bất kì loài sinh vật tiên phong nào.'], ans: 0, exp: 'Nền đất sẵn giúp cỏ và cây bụi tái lập nhanh.' },
        { lv: 'TH', q: 'Nguyên nhân BÊN TRONG thúc đẩy diễn thế sinh thái là:', opts: ['Quá trình chặt phá rừng và mở rộng đất canh tác nông nghiệp.', 'Hoạt động của núi lửa, động đất, bão lũ và hạn hán.', 'Cạnh tranh giữa các loài làm biến đổi môi trường sống.', 'Biến đổi khí hậu toàn cầu và sự suy giảm tầng ozone.'], ans: 2, exp: 'Tương tác sinh vật – sinh cảnh là động lực nội tại.' },
        { lv: 'VD', q: 'Trình tự chuẩn của diễn thế nguyên sinh trên vùng đá núi lửa là:', opts: ['Cỏ thân thảo → đá trống → địa y, rêu → rừng đỉnh cực ổn định.', 'Đá trống → địa y, rêu → cỏ, cây bụi → rừng thưa → đỉnh cực.', 'Rừng thưa → địa y, rêu → cỏ, cây bụi → vùng đá trống ban đầu.', 'Rừng đỉnh cực → cỏ thân thảo → cây bụi → địa y tiên phong.'], ans: 1, exp: 'Tăng dần độ đa dạng và sinh khối tới trạng thái cân bằng.' }
      ],
      tf: {
        stem: 'Khi nói về diễn thế sinh thái:',
        items: [
          { lv: 'NB', label: 'a', text: 'Địa y và rêu thường là các sinh vật tiên phong trong diễn thế nguyên sinh.', ans: true },
          { lv: 'TH', label: 'b', text: 'Diễn thế thứ sinh sau cháy rừng luôn luôn dẫn tới hoang mạc hoá.', ans: false },
          { lv: 'VD', label: 'c', text: 'Trong diễn thế nguyên sinh tiến tới quần xã đỉnh cực, lưới thức ăn có xu hướng ngày càng đơn giản.', ans: false },
          { lv: 'VDC', label: 'd', text: 'Con người có thể làm thay đổi tốc độ và chiều hướng của diễn thế sinh thái.', ans: true }
        ],
        exp: 'a Đúng; b Sai (thường phục hồi nếu không bị phá tiếp); c Sai (lưới thức ăn ngày càng PHỨC TẠP hơn); d Đúng.'
      },
      short: [
        { lv: 'VD', q: 'Một vùng đất sau cháy rừng có 4 loài thực vật tiên phong năm 1; sau 10 năm số loài thực vật tăng lên 14 loài. Số loài thực vật tăng thêm sau 10 năm là bao nhiêu?', ans: '10', exp: 'Diễn thế thứ sinh giúp độ đa dạng loài tăng dần: 14 − 4 = 10 loài tăng thêm.' }
      ],
      essay: [
        { lv: 'TH', q: 'Phân biệt diễn thế nguyên sinh và diễn thế thứ sinh về điểm khởi đầu, tốc độ và loài tiên phong.', rubric: 'So sánh đầy đủ 3 tiêu chí kèm ví dụ đúng (2,5đ).' }
      ]
    },

    b31: {
      mcq: [
        { lv: 'NB', q: 'Cấp độ tổ chức sinh thái lớn nhất bao gồm toàn bộ các hệ sinh thái trên Trái Đất gọi là:', opts: ['Quần xã.', 'Lưu vực sông.', 'Khu sinh học.', 'Sinh quyển.'], ans: 3, exp: 'Sinh quyển là hệ sinh thái toàn cầu.' },
        { lv: 'NB', q: 'Khu sinh học trên cạn nào có độ đa dạng sinh học CAO NHẤT hành tinh?', opts: ['Sa mạc.', 'Rừng lá kim phương bắc (Taiga).', 'Đồng rêu (Tundra).', 'Rừng mưa nhiệt đới.'], ans: 3, exp: 'Nhiệt độ ấm và lượng mưa dồi dào quanh năm.' },
        { lv: 'TH', q: 'Hoạt động nào của con người đang trực tiếp làm mất cân bằng chu trình Carbon gây nóng lên toàn cầu?', opts: ['Mở rộng diện tích rừng ngập mặn và rừng đầu nguồn.', 'Đốt nhiên liệu hoá thạch và phá rừng quy mô lớn.', 'Tăng tỉ trọng năng lượng gió và điện mặt trời sạch.', 'Bảo tồn các rạn san hô và thảm cỏ biển ven bờ.'], ans: 1, exp: 'Giải phóng lượng khổng lồ CO₂ dự trữ hàng triệu năm.' },
        { lv: 'TH', q: 'Thực vật hấp thụ Nitơ chủ yếu dưới hai dạng ion khoáng nào sau đây?', opts: ['NH₄⁺ và NO₃⁻.', 'Protein nguyên vẹn.', 'N₂ và NO₂.', 'NH₃ và N₂O.'], ans: 0, exp: 'Amoni (NH₄⁺) và nitrat (NO₃⁻).' },
        { lv: 'VD', q: 'Khi dư thừa phân đạm hoá học chảy xuống ao hồ gây tảo bùng phát rồi chết làm nước thối rữa thiếu oxy, hiện tượng đó gọi là:', opts: ['Diễn thế nguyên sinh.', 'Cân bằng Hardy–Weinberg.', 'Phú dưỡng hoá.', 'Quang hợp tăng cường.'], ans: 2, exp: 'Thừa N, P gây nở hoa tảo và suy kiệt oxy hoà tan.' },
        { lv: 'VDC', q: 'Quá trình nào trong chu trình Nitơ làm giảm lượng đạm hữu ích trong đất, trả khí N₂ về lại khí quyển?', opts: ['Nitrat hoá.', 'Cố định đạm.', 'Quang hợp.', 'Phản nitrat hoá (NO₃⁻ → N₂).'], ans: 3, exp: 'Xảy ra mạnh ở đất yếm khí ngập úng.' }
      ],
      tf: {
        stem: 'Khi nói về sinh quyển và các chu trình sinh – địa – hoá:',
        items: [
          { lv: 'NB', label: 'a', text: 'Quang hợp là con đường chính đưa Carbon (CO₂) từ khí quyển vào quần xã sinh vật.', ans: true },
          { lv: 'TH', label: 'b', text: 'Thực vật có thể trực tiếp hấp thụ khí N₂ tự do trong không khí qua lá mà không cần vi khuẩn.', ans: false },
          { lv: 'VD', label: 'c', text: 'Việc đại dương hấp thụ thêm nhiều CO₂ dư thừa giúp làm tăng độ pH (kiềm hoá) nước biển.', ans: false },
          { lv: 'VDC', label: 'd', text: 'Vi khuẩn phản nitrat hoá giúp cố định trực tiếp khí N₂ thành NH₄⁺ cho rễ cây họ Đậu hấp thụ.', ans: false }
        ],
        exp: 'a Đúng; b Sai (cần vi khuẩn cố định đạm hoặc sét); c Sai (CO₂ hoà tan tạo H₂CO₃ làm GIẢM pH / axit hoá); d Sai (phản nitrat hoá trả N₂ về khí quyển, cố định đạm là Rhizobium).'
      },
      short: [
        { lv: 'NB', q: 'Khí Nitơ (N₂) chiếm xấp xỉ bao nhiêu % thể tích khí quyển Trái Đất?', ans: '78', exp: 'Khoảng 78% thể tích không khí.' },
        { lv: 'VD', q: 'Đại dương hiện hấp thụ khoảng bao nhiêu % tổng lượng CO₂ phát thải nhân tạo mỗi năm (chọn mức giữa 25–30%)?', ans: '25', exp: 'Khoảng 25–30%, dẫn tới axit hoá đại dương.' }
      ],
      essay: [
        { lv: 'TH', q: 'Giải thích cơ chế tăng hiệu ứng nhà kính khi con người đốt quá nhiều nhiên liệu hoá thạch và nêu 2 giải pháp giảm thiểu.', rubric: 'CO₂ giữ nhiệt bức xạ hồng ngoại làm Trái Đất nóng lên (1,25đ); giải pháp năng lượng sạch, trồng rừng, tiết kiệm điện (1,25đ).' },
        { lv: 'VD', q: 'Trình bày vai trò của 2 nhóm vi khuẩn: cố định đạm và phản nitrat hoá trong chu trình Nitơ.', rubric: 'Cố định đạm: N₂ → NH₄⁺ giúp cây hấp thụ (1,25đ); Phản nitrat: NO₃⁻ → N₂ khép kín chu trình (1,25đ).' }
      ]
    },

    b32: {
      mcq: [
        { lv: 'NB', q: 'Trong một bể thuỷ sinh nhân tạo, cây rong đuôi chó giữ vai trò là nhóm sinh vật nào?', opts: ['Sinh vật sản xuất.', 'Sinh vật kí sinh.', 'Sinh vật tiêu thụ.', 'Sinh vật phân giải.'], ans: 0, exp: 'Rong quang hợp cung cấp O₂ và hấp thụ CO₂, NO₃⁻.' },
        { lv: 'TH', q: 'Vì sao trước khi thả cá vào bể thuỷ sinh dùng nước máy phải phơi/khử clo 24–48 giờ?', opts: ['Để tiêu diệt toàn bộ tảo lục và vi khuẩn nitrat hoá.', 'Để clo bay hơi, tránh gây độc mang cá và vi sinh lọc.', 'Để ổn định nhiệt độ và làm tăng độ mặn nhẹ cho nước.', 'Để giảm bớt hàm lượng oxy hoà tan trong tầng nước mặt.'], ans: 1, exp: 'Clo sát khuẩn mạnh rất hại cá.' },
        { lv: 'VD', q: 'Trong mô hình Aquaponics (nuôi cá + trồng rau), vi sinh vật bám giá thể thực hiện chuyển hoá nào giúp cây hấp thụ?', opts: ['Phân giải tinh bột dư thừa thành đường đơn dễ tiêu.', 'Loại bỏ trực tiếp kim loại nặng bằng phản ứng quang hợp.', 'Chuyển hoá NH₃/NH₄⁺ thải của cá thành NO₃⁻ nuôi rau.', 'Chuyển hoá khí CO₂ hoà tan thành oxy cung cấp cho cá.'], ans: 2, exp: 'Quá trình nitrat hoá làm sạch nước cho cá và nuôi rau.' }
      ],
      short: [
        { lv: 'VD', q: 'Một hệ Aquaponics có thể tích nước 400 L. Để giữ sạch nước, máy bơm cần tuần hoàn toàn bộ thể tích nước 2 lần mỗi giờ → lưu lượng bơm tối thiểu là bao nhiêu L/giờ?', ans: '800', exp: 'Lưu lượng tuần hoàn = 400 × 2 = 800 L/giờ giúp vi sinh lọc chuyển hoá hiệu quả NH₃ → NO₃⁻.' }
      ],
      essay: [
        { lv: 'VD', q: 'Thiết kế nhanh 1 hệ sinh thái nhân tạo (bể thuỷ sinh kín/hở hoặc Aquaponics), ghi rõ đủ 4 thành phần cấu trúc.', rubric: 'Sinh cảnh + SV SX + SV TT + SV PG + lưu ý ánh sáng & chăm sóc (2,5đ).' }
      ]
    },

    b33: {
      mcq: [
        { lv: 'NB', q: 'Hình thức bảo vệ loài quý hiếm ngay trong môi trường sống tự nhiên (vườn quốc gia, khu bảo tồn) gọi là:', opts: ['Nhân bản vô tính.', 'Bảo tồn nguyên vị (In-situ).', 'Chăn nuôi công nghiệp.', 'Bảo tồn chuyển vị (Ex-situ).'], ans: 1, exp: 'In-situ giữ nguyên cả sinh cảnh và mối quan hệ quần xã.' },
        { lv: 'NB', q: 'Nguyên nhân hàng đầu gây suy giảm đa dạng sinh học toàn cầu hiện nay là:', opts: ['Mất và phân mảnh sinh cảnh sống.', 'Dùng điện mặt trời.', 'Thành lập khu bảo tồn biển.', 'Trồng rừng ngập mặn.'], ans: 0, exp: 'Chặt phá rừng và chuyển đổi mục đích sử dụng đất làm thu hẹp nơi ở của sinh vật.' },
        { lv: 'TH', q: 'Biện pháp dùng vi khuẩn phân huỷ dầu tràn hoặc thực vật hấp thụ kim loại nặng trong đất ô nhiễm gọi là:', opts: ['Phân mảnh và cô lập sinh cảnh ô nhiễm.', 'Gia tăng sinh học bằng loài chủ chốt.', 'Phục hồi sinh học (Bio-remediation).', 'Bảo tồn chuyển vị tại vườn thực vật.'], ans: 2, exp: 'Vận dụng chức năng tự nhiên của sinh vật để khử độc môi trường.' },
        { lv: 'TH', q: 'Lưu giữ hạt giống, phôi và tinh trùng đông lạnh trong ngân hàng gene thuộc hình thức bảo tồn nào?', opts: ['Nguyên vị (In-situ).', 'Diễn thế nguyên sinh.', 'Khuếch đại sinh học.', 'Chuyển vị (Ex-situ).'], ans: 3, exp: 'Nguồn gene được lưu giữ bên ngoài môi trường tự nhiên.' },
        { lv: 'VD', q: 'Xây dựng hành lang sinh thái nối liền 2 mảnh rừng bị đường giao thông chia cắt giúp ích gì?', opts: ['Thúc đẩy các loài ngoại lai xâm hại phát tán nhanh hơn.', 'Tăng tốc độ phân mảnh sinh cảnh ở vùng đệm rừng.', 'Ngăn chặn hoàn toàn sự di cư qua lại của thú lớn.', 'Duy trì dòng gene, hạn chế giao phối gần và tuyệt chủng.'], ans: 3, exp: 'Kết nối sinh cảnh giảm tác động của phân mảnh và phiêu bạt di truyền.' },
        { lv: 'VDC', q: 'Cấp độ bảo tồn đa dạng sinh học nào là nền tảng trực tiếp quyết định khả năng thích nghi của loài trước biến đổi khí hậu?', opts: ['Đa dạng di truyền (phong phú nguồn gene quần thể).', 'Tốc độ đô thị hoá và phát triển hạ tầng giao thông.', 'Đa dạng cảnh quan đô thị và khu công nghiệp xanh.', 'Quy mô khai thác nguồn lợi thuỷ sản vùng ven biển.'], ans: 0, exp: 'Vốn gene phong phú giúp quần thể có nguyên liệu thích nghi khi môi trường đổi.' }
      ],
      tf: {
        stem: 'Khi nói về sinh thái học phục hồi và bảo tồn đa dạng sinh học:',
        items: [
          { lv: 'NB', label: 'a', text: 'Vườn quốc gia Cúc Phương và Khu dự trữ sinh quyển Cần Giờ là hình thức bảo tồn nguyên vị.', ans: true },
          { lv: 'TH', label: 'b', text: 'Bảo tồn chuyển vị (vườn thú, ngân hàng gene) có thể thay thế hoàn toàn bảo tồn nguyên vị.', ans: false },
          { lv: 'VD', label: 'c', text: 'Thả loài ngoại lai xâm hại vào hồ nước tự nhiên luôn làm tăng bền vững đa dạng loài bản địa.', ans: false },
          { lv: 'VDC', label: 'd', text: 'Gia tăng sinh học là việc bổ sung có kiểm soát các loài bản địa hoặc loài chủ chốt để khôi phục HST.', ans: true }
        ],
        exp: 'a Đúng; b Sai (chỉ hỗ trợ cứu nguy khi sinh cảnh gốc bị đe doạ); c Sai (loài ngoại lai xâm hại thường làm SUY GIẢM loài bản địa); d Đúng.'
      },
      short: [
        { lv: 'VD', q: 'Một khu bảo tồn ghi nhận 120 loài chim năm 2020; nhờ bảo vệ hành lang sinh thái, năm 2025 tăng lên 138 loài. Số loài chim tăng thêm là bao nhiêu phần trăm so với năm 2020?', ans: '15', exp: 'Mức tăng = (138 − 120) / 120 × 100% = 18 / 120 × 100% = 15%.' },
        { lv: 'VD', q: 'Một quần thể sao la bị chia cắt thành 2 mảnh rừng nhỏ chỉ còn 18 và 12 cá thể. Sau khi nối hành lang sinh thái hợp nhất 2 mảnh, tổng số cá thể của quần thể thống nhất là bao nhiêu?', ans: '30', exp: 'Hành lang sinh thái nối 2 mảnh rừng giúp duy trì dòng gene và tăng kích thước hiệu quả: 18 + 12 = 30 cá thể.' }
      ],
      essay: [
        { lv: 'TH', q: 'So sánh bảo tồn nguyên vị (In-situ) và bảo tồn chuyển vị (Ex-situ), nêu 1 ví dụ mỗi loại ở Việt Nam.', rubric: 'Khái niệm, ưu/nhược điểm và ví dụ chuẩn (VQG Cát Tiên/Cúc Phương; vườn thú/trung tâm cứu hộ linh trưởng/ngân hàng giống) (2,5đ).' },
        { lv: 'VD', q: 'Trình bày 3 giải pháp phục hồi một khu đất ngập nước bị ô nhiễm và suy thoái nặng.', rubric: 'Cải tạo vật lí, phục hồi sinh học (lau sậy/vi sinh), gia tăng sinh học (cây ngập mặn bản địa) (2,5đ).' }
      ]
    },

    b34: {
      mcq: [
        { lv: 'NB', q: 'Phát triển bền vững là sự phát triển hài hoà giữa 3 trụ cột nào?', opts: ['Dân số – Công nghiệp – Nhựa.', 'Nhiệt điện – Giao thông – Du lịch.', 'Kinh tế – Xã hội – Môi trường.', 'Nông nghiệp – Hoá chất – Rác thải.'], ans: 2, exp: 'Ba trụ cột tạo thế cân bằng bền vững lâu dài.' },
        { lv: 'NB', q: 'Nguồn tài nguyên nào sau đây thuộc nhóm năng lượng tái tạo / vĩnh cửu?', opts: ['Than đá.', 'Năng lượng mặt trời và gió.', 'Khí đốt hoá thạch.', 'Dầu mỏ.'], ans: 1, exp: 'Không cạn kiệt và phát thải CO₂ gần như bằng 0 khi vận hành.' },
        { lv: 'TH', q: 'Khi “dấu chân sinh thái” của nhân loại lớn hơn “sức chịu tải sinh học” (1,0 Trái Đất) nghĩa là:', opts: ['Nguồn tài nguyên thiên nhiên vẫn đang dư thừa bền vững.', 'Đa số các loài sinh vật đang tăng mạnh mật độ phân bố.', 'Hệ sinh thái toàn cầu đang phục hồi nhanh hơn mức tiêu thụ.', 'Con người đang khai thác vượt khả năng tự tái tạo Trái Đất.'], ans: 3, exp: 'Hiện nhân loại đã vượt ngưỡng ~1,7 Trái Đất.' },
        { lv: 'TH', q: 'Nguyên tắc 3R trong quản lí rác thải và tiêu dùng xanh là:', opts: ['Reduce (Tiết giảm) – Reuse (Tái sử dụng) – Recycle (Tái chế).', 'Repair (Sửa chữa) – Remove (Loại bỏ) – Refuse (Từ chối mua).', 'Recover (Thu hồi) – Refine (Tinh chế) – Replace (Thay thế hết).', 'Replant (Trồng lại) – Regulate (Điều tiết) – Restrict (Cấm dùng).'], ans: 0, exp: 'Ưu tiên tiết giảm phát sinh rác ngay từ đầu.' },
        { lv: 'VD', q: 'Giải pháp nào sau đây giúp giảm trực tiếp dấu chân carbon của mỗi gia đình?', opts: ['Thu gom rác nhựa rồi đốt trực tiếp tại khu vườn nhà.', 'Đặt điều hoà ở 16°C thường xuyên cả khi mở cửa sổ.', 'Dùng đèn LED, điện mặt trời và xe đạp / xe buýt.', 'Ưu tiên sử dụng bao bì và túi nhựa dùng một lần.'], ans: 2, exp: 'Tiết kiệm điện và hạn chế nhiên liệu hoá thạch giảm phát thải CO₂.' },
        { lv: 'VDC', q: 'Tại hội nghị COP26, Việt Nam đã cam kết đạt mức phát thải ròng bằng “0” (Net Zero) vào năm nào?', opts: ['2030.', '2050.', '2080.', '2100.'], ans: 1, exp: 'Cam kết quốc gia Net Zero vào năm 2050.' }
      ],
      tf: {
        stem: 'Khi nói về phát triển bền vững và dấu chân sinh thái:',
        items: [
          { lv: 'NB', label: 'a', text: 'Phát triển bền vững không làm tổn hại đến khả năng đáp ứng nhu cầu của thế hệ tương lai.', ans: true },
          { lv: 'TH', label: 'b', text: 'Khai thác kiệt quệ tài nguyên rừng để đổi lấy tăng trưởng kinh tế ngắn hạn là phát triển bền vững.', ans: false },
          { lv: 'VD', label: 'c', text: 'Trồng rừng mới và tiết kiệm điện giúp kéo dấu chân sinh thái tiến gần ngưỡng 1,0 Trái Đất.', ans: true },
          { lv: 'VDC', label: 'd', text: 'Kinh tế tuần hoàn ưu tiên khai thác tài nguyên không tái tạo và thải bỏ hoàn toàn sau một lần dùng.', ans: false }
        ],
        exp: 'a Đúng; b Sai (phá vỡ trụ cột môi trường); c Đúng; d Sai (kinh tế tuần hoàn tái sử dụng – tái chế giảm rác thải).'
      },
      short: [
        { lv: 'VD', q: 'Một gia đình thay toàn bộ bóng sợi đốt (1200 kWh/năm) bằng đèn LED (tiết kiệm 75% điện chiếu sáng). Lượng điện chiếu sáng giảm được mỗi năm là bao nhiêu kWh?', ans: '900', exp: 'Điện tiết kiệm = 1200 × 75% = 900 kWh/năm, góp phần giảm phát thải CO₂ gián tiếp.' }
      ],
      essay: [
        { lv: 'VD', q: 'Dấu chân sinh thái là gì? Đề xuất 4 hành động thiết thực ở gia đình và trường học để giảm dấu chân sinh thái.', rubric: 'Nêu đúng khái niệm dấu chân sinh thái (1,0đ); 4 hành động cụ thể khả thi (tiết kiệm điện, 3R, đi xe đạp, trồng cây…) (1,5đ).' }
      ]
    },

    b35: {
      mcq: [
        { lv: 'NB', q: 'Trong dự án tìm hiểu thực trạng bảo tồn sinh thái tại địa phương, nguồn dữ liệu đáng tin cậy nhất là:', opts: ['Những bài đăng mạng xã hội chưa qua kiểm chứng thực tế.', 'Dự đoán chủ quan dựa trên cảm nhận của thành viên nhóm.', 'Báo cáo sao chép lại từ một địa phương có điều kiện khác.', 'Số liệu đo đạc, ảnh thực địa và phỏng vấn trực tiếp.'], ans: 3, exp: 'Dữ liệu thực địa xác thực là nền tảng của nghiên cứu khoa học.' },
        { lv: 'TH', q: 'Một giải pháp bảo tồn sinh thái học đường tốt nhất cần đáp ứng tiêu chí nào?', opts: ['Tập trung treo nhiều khẩu hiệu tuyên truyền cỡ lớn.', 'Khả thi, đo lường được hiệu quả và phù hợp nhà trường.', 'Có kinh phí đầu tư thật lớn từ nhiều nguồn tài trợ.', 'Chỉ áp dụng cho một nhóm nhỏ học sinh tự nguyện tham gia.'], ans: 1, exp: 'Giải pháp khả thi mới duy trì được bền vững.' },
        { lv: 'VD', q: 'Thứ tự hợp lí khi trình bày báo cáo dự án sinh thái là:', opts: ['Vấn đề → Hiện trạng & số liệu → Nguyên nhân → Giải pháp.', 'Kết luận chung → Đề xuất giải pháp → Khảo sát hiện trạng.', 'Giải pháp đề xuất → Hình ảnh minh hoạ → Đặt vấn đề sau.', 'Tổng hợp ảnh chụp thực địa → Kết luận → Không nêu số liệu.'], ans: 0, exp: 'Mạch logic giúp thuyết phục người nghe.' }
      ],
      tf: {
        stem: 'Khi triển khai dự án bảo tồn sinh thái tại địa phương:',
        items: [
          { lv: 'NB', label: 'a', text: 'Cần phân công rõ nhiệm vụ cho từng thành viên trước khi đi thực địa.', ans: true },
          { lv: 'TH', label: 'b', text: 'Khi khảo sát ngoài tự nhiên, nhóm có thể xả rác và bẻ cành cây quý để chụp ảnh.', ans: false },
          { lv: 'VD', label: 'c', text: 'Poster tuyên truyền sinh thái chỉ cần đưa cảm nhận cá nhân, không cần dẫn chứng số liệu thực địa.', ans: false },
          { lv: 'VDC', label: 'd', text: 'Sau khi báo cáo xong, dự án vẫn nên theo dõi hiệu quả thực hiện trong thời gian tiếp theo.', ans: true }
        ],
        exp: 'a Đúng; b Sai (vi phạm đạo đức bảo tồn); c Sai (poster cần biểu đồ, ảnh thật và số liệu thực địa); d Đúng.'
      },
      short: [
        { lv: 'VD', q: 'Nhóm học sinh khảo sát 5 khu vực trong sân trường, ghi nhận số túi nhựa dùng 1 lần/ngày lần lượt là: 18, 22, 15, 25 và 20 túi. Trung bình mỗi khu vực có bao nhiêu túi nhựa/ngày?', ans: '20', exp: 'Tổng số túi = 18 + 22 + 15 + 25 + 20 = 100 ⇒ trung bình mỗi khu vực = 100 / 5 = 20 túi nhựa/ngày.' }
      ],
      essay: [
        { lv: 'VD', q: 'Lập đề cương ngắn gọn cho 1 dự án bảo tồn sinh thái gần trường em (tên dự án, 2 chỉ tiêu khảo sát, 2 giải pháp khả thi).', rubric: 'Đầy đủ tên, mục tiêu, chỉ tiêu đo được và giải pháp cụ thể (2,5đ).' }
      ]
    }
  };

  function getQuiz(lessonId) {
    return DATA[lessonId] || null;
  }

  return { getQuiz };
})();
