/**
 * Ngân hàng câu hỏi Ôn tập Cuối kỳ I — Sinh học 12 (Kết nối tri thức với cuộc sống).
 * Phạm vi: Chương 1 (Di truyền phân tử), Chương 2 (NST & Quy luật di truyền), Chương 3 (Quần thể & Phả hệ).
 * Gồm 3 định dạng chuẩn đề TN THPT 2025:
 *  - mcq: Trắc nghiệm nhiều lựa chọn (Phần I)
 *  - tf: Trắc nghiệm Đúng/Sai 4 ý a, b, c, d (Phần II)
 *  - short: Trắc nghiệm Trả lời ngắn — đáp án là con số (Phần III)
 */
window.HK1_BANK = (function () {
  const CHAPTERS = [
    { id: 1, name: 'Chương 1: Di truyền phân tử', short: 'Ch.1 Phân tử' },
    { id: 2, name: 'Chương 2: NST & Quy luật di truyền', short: 'Ch.2 NST & Quy luật' },
    { id: 3, name: 'Chương 3: Di truyền quần thể & Phả hệ', short: 'Ch.3 Quần thể & Phả hệ' }
  ];

  const mcq = [
    // === CHƯƠNG 1: DI TRUYỀN PHÂN TỬ ===
    {
      id: 'hk1_mcq_101', chapter: 1, level: 'NB',
      question: 'Trong quá trình tái bản DNA ở sinh vật nhân sơ, enzyme nào có vai trò lắp ráp các nucleotide tự do vào mạch mới theo nguyên tắc bổ sung theo chiều 5\' → 3\'?',
      options: ['DNA polymerase', 'RNA polymerase', 'Helicase', 'Ligase'],
      answer: 0,
      explanation: 'DNA polymerase xúc tác tổng hợp mạch DNA mới theo chiều 5\' → 3\' dựa trên mạch khuôn theo nguyên tắc bổ sung (A–T, G–C).'
    },
    {
      id: 'hk1_mcq_102', chapter: 1, level: 'NB',
      question: 'Ở sinh vật nhân thực, loại phân tử RNA nào mang bộ ba đối mã (anticodon) và vận chuyển amino acid đến ribosome?',
      options: ['mRNA', 'tRNA', 'rRNA', 'siRNA'],
      answer: 1,
      explanation: 'tRNA (RNA vận chuyển) có cấu trúc 3 thùy, mang bộ ba đối mã (anticodon) khớp bổ sung với codon trên mRNA để đưa đúng amino acid vào ribosome.'
    },
    {
      id: 'hk1_mcq_103', chapter: 1, level: 'TH',
      question: 'Một đoạn mạch khuôn của gene có trình tự 3\'–TAC GGA TTC–5\'. Trình tự của phân tử mRNA được phiên mã từ đoạn mạch này là:',
      options: ['5\'–AUG CCU AAG–3\'', '3\'–AUG CCU AAG–5\'', '5\'–ATG CCT AAG–3\'', '5\'–UAC GGA UUC–3\''],
      answer: 0,
      explanation: 'mRNA được tổng hợp theo chiều 5\' → 3\' bổ sung với mạch khuôn 3\' → 5\' (A khuôn → U, T → A, G → C, C → G), thu được 5\'–AUG CCU AAG–3\'.'
    },
    {
      id: 'hk1_mcq_104', chapter: 1, level: 'NB',
      question: 'Trong cấu trúc của operon lac ở vi khuẩn E. coli, vùng vận hành (operator, kí hiệu O) có chức năng gì?',
      options: [
        'Nơi enzyme RNA polymerase bám vào để khởi đầu phiên mã',
        'Nơi protein ức chế bám vào để ngăn cản phiên mã các gene cấu trúc',
        'Mang thông tin quy định tổng hợp protein ức chế',
        'Mã hóa các enzyme tham gia phân giải đường lactose'
      ],
      answer: 1,
      explanation: 'Vùng vận hành O nằm ngay sau promoter P, là vị trí protein ức chế (do gene điều hòa lacI tạo ra) bám vào khi môi trường không có lactose để ức chế phiên mã.'
    },
    {
      id: 'hk1_mcq_105', chapter: 1, level: 'TH',
      question: 'Khi môi trường có đường lactose, operon lac ở E. coli hoạt động như thế nào?',
      options: [
        'Lactose gắn vào RNA polymerase làm tăng tốc độ phiên mã các gene cấu trúc',
        'Allolactose liên kết với protein ức chế làm nó biến đổi cấu hình và không bám được vào vùng O',
        'Gene điều hòa lacI ngừng phiên mã nên không tạo ra protein ức chế',
        'Protein ức chế bám chặt hơn vào vùng O để kích thích các gene Z, Y, A'
      ],
      answer: 1,
      explanation: 'Một lượng nhỏ lactose chuyển thành allolactose đóng vai trò chất cảm ứng, bám vào protein ức chế khiến nó mất khả năng liên kết với vùng O, giúp RNA polymerase phiên mã lacZ, lacY, lacA.'
    },
    {
      id: 'hk1_mcq_106', chapter: 1, level: 'TH',
      question: 'Dạng đột biến điểm nào sau đây thường làm thay đổi nhiều nhất trình tự amino acid của chuỗi polypeptide (tính từ vị trí đột biến trở về sau)?',
      options: [
        'Thay thế 1 cặp A–T bằng G–C ở giữa vùng mã hóa',
        'Thay thế 1 cặp nucleotide tạo ra bộ ba đồng nghĩa',
        'Mất 1 cặp nucleotide ở gần đầu vùng mã hóa của gene',
        'Thay thế 1 cặp nucleotide ở vùng intron của gene nhân thực'
      ],
      answer: 2,
      explanation: 'Mất (hoặc thêm) 1 cặp nucleotide gây đột biến dịch khung (frameshift), làm thay đổi toàn bộ khung đọc từ vị trí đột biến trở về cuối mRNA.'
    },
    {
      id: 'hk1_mcq_107', chapter: 1, level: 'NB',
      question: 'Trong mã di truyền, có 3 bộ ba trên mRNA không mã hóa amino acid mà làm nhiệm vụ kết thúc dịch mã là:',
      options: ['AUG, UAA, UAG', 'UAA, UAG, UGA', 'UAA, UGG, UGA', 'AUG, UGG, UGA'],
      answer: 1,
      explanation: '3 bộ ba kết thúc (stop codon) trên mRNA theo chiều 5\' → 3\' là UAA, UAG và UGA. AUG là bộ ba mở đầu (mã hóa Met ở nhân thực).'
    },
    {
      id: 'hk1_mcq_108', chapter: 1, level: 'TH',
      question: 'Đặc điểm nào của mã di truyền chứng tỏ các loài sinh vật hiện nay có chung một nguồn gốc tiến hóa?',
      options: ['Tính thoái hóa', 'Tính đặc hiệu', 'Tính phổ biến', 'Tính liên tục không gối lên nhau'],
      answer: 2,
      explanation: 'Tính phổ biến (hầu hết các loài sinh vật đều dùng chung một bộ mã di truyền, trừ một vài ngoại lệ nhỏ) phản ánh nguồn gốc thống nhất của sinh giới.'
    },
    {
      id: 'hk1_mcq_109', chapter: 1, level: 'VD',
      question: 'Một gene có tổng số 3000 nucleotide, trong đó số nucleotide loại A chiếm 20% tổng số nucleotide của gene. Số liên kết hydrogen giữa hai mạch của gene là:',
      options: ['3600', '3900', '3300', '4200'],
      answer: 1,
      explanation: 'A = T = 20% × 3000 = 600. G = C = 30% × 3000 = 900. Số liên kết hydrogen H = 2A + 3G = 2×600 + 3×900 = 1200 + 2700 = 3900.'
    },
    {
      id: 'hk1_mcq_110', chapter: 1, level: 'NB',
      question: 'Trong kỹ thuật tạo DNA tái tổ hợp, cặp enzyme được sử dụng lần lượt để cắt đoạn gene cần chuyển và nối đoạn gene đó vào vector là:',
      options: [
        'Helicase và DNA polymerase',
        'Enzyme cắt giới hạn (restrictase) và DNA ligase',
        'RNA polymerase và DNA ligase',
        'Amylase và DNA polymerase'
      ],
      answer: 1,
      explanation: 'Restrictase (enzyme giới hạn) cắt tạo đầu dính/đầu bằng khớp nhau trên DNA nguồn và thể truyền; DNA ligase nối các đoạn DNA tạo phân tử tái tổ hợp.'
    },
    {
      id: 'hk1_mcq_111', chapter: 1, level: 'TH',
      question: 'Trong quá trình tái bản DNA, trên mạch khuôn có chiều 5\' → 3\' (tính theo chiều tháo xoắn của chạc chữ Y), mạch mới được tổng hợp:',
      options: [
        'Liên tục theo chiều 3\' → 5\'',
        'Gián đoạn thành từng đoạn Okazaki theo chiều 5\' → 3\'',
        'Không cần đoạn mồi RNA',
        'Liên tục nhờ enzyme RNA polymerase'
      ],
      answer: 1,
      explanation: 'Vì DNA polymerase chỉ tổng hợp mạch mới theo chiều 5\' → 3\', nên trên mạch khuôn 5\' → 3\' mạch mới tổng hợp gián đoạn thành các đoạn Okazaki rồi được ligase nối lại.'
    },
    {
      id: 'hk1_mcq_112', chapter: 1, level: 'VD',
      question: 'Chất 5-bromouracil (5-BU) là chất đồng đẳng của thymine. Khi thấm vào tế bào đang nhân đôi DNA, 5-BU thường gây đột biến thay thế cặp nucleotide nào?',
      options: ['Thay thế G–C thành A–T', 'Thay thế A–T thành G–C', 'Mất 1 cặp A–T', 'Thêm 1 cặp G–C'],
      answer: 1,
      explanation: '5-BU bắt cặp với A (thay thế T) ở lần nhân đôi thứ nhất, sau đó ở dạng hiếm có thể bắt cặp với G, dẫn tới đột biến thay thế cặp A–T thành G–C sau 2 lần nhân đôi.'
    },

    // === CHƯƠNG 2: NST & QUY LUẬT DI TRUYỀN ===
    {
      id: 'hk1_mcq_201', chapter: 2, level: 'NB',
      question: 'Đơn vị cấu trúc cơ bản của sợi nhiễm sắc (chuỗi hạt nucleosome) gồm một đoạn DNA quấn quanh khối cầu protein gồm 8 phân tử nào sau đây?',
      options: ['Protein phi histone', 'Protein histone', 'Protein tubulin', 'Protein actin'],
      answer: 1,
      explanation: 'Mỗi nucleosome gồm lõi 8 phân tử protein histone được quấn quanh bởi khoảng 146–147 cặp nucleotide.'
    },
    {
      id: 'hk1_mcq_202', chapter: 2, level: 'TH',
      question: 'Dạng đột biến cấu trúc NST nào sau đây không làm thay đổi số lượng gene trên một NST nhưng có thể làm thay đổi vị trí gene và mức độ biểu hiện của gene?',
      options: ['Mất đoạn', 'Lặp đoạn', 'Đảo đoạn', 'Chuyển đoạn tương hỗ giữa hai NST khác cặp'],
      answer: 2,
      explanation: 'Đảo đoạn làm một đoạn NST đứt ra và quay 180° gắn lại trên chính NST đó nên giữ nguyên số lượng gene, chỉ thay đổi trật tự sắp xếp.'
    },
    {
      id: 'hk1_mcq_203', chapter: 2, level: 'TH',
      question: 'Ở cà chua (2n = 24), thể một (2n – 1) và thể ba (2n + 1) có số lượng NST trong tế bào sinh dưỡng lần lượt là:',
      options: ['23 và 25', '12 và 36', '22 và 26', '24 và 25'],
      answer: 0,
      explanation: '2n = 24 → thể một (2n – 1) = 23 NST; thể ba (2n + 1) = 25 NST.'
    },
    {
      id: 'hk1_mcq_204', chapter: 2, level: 'TH',
      question: 'Cơ thể có kiểu gene AaBbDd tự thụ phấn (các gene phân li độc lập, trội hoàn toàn). Số loại kiểu gene tối đa và tỉ lệ kiểu hình mang cả 3 tính trạng trội (A–B–D–) ở F1 lần lượt là:',
      options: ['27 kiểu gene và 27/64', '8 kiểu gene và 27/64', '27 kiểu gene và 9/64', '16 kiểu gene và 3/8'],
      answer: 0,
      explanation: 'Mỗi cặp Aa × Aa cho 3 KG và 3/4 trội. Với 3 cặp phân li độc lập: số KG = 3×3×3 = 27; tỉ lệ kiểu hình A–B–D– = (3/4)^3 = 27/64.'
    },
    {
      id: 'hk1_mcq_205', chapter: 2, level: 'VD',
      question: 'Một cơ thể có kiểu gene AB/ab (hoán vị gene xảy ra ở hai bên hoặc giảm phân tạo giao tử với tần số f = 20%). Tỉ lệ các loại giao tử tạo ra là:',
      options: [
        'AB = ab = 40%; Ab = aB = 10%',
        'AB = ab = 10%; Ab = aB = 40%',
        'AB = ab = 20%; Ab = aB = 30%',
        'AB = Ab = aB = ab = 25%'
      ],
      answer: 0,
      explanation: 'AB/ab có kiểu gene dị hợp đều: giao tử liên kết AB = ab = (1 – f)/2 = (1 – 0,2)/2 = 40%; giao tử hoán vị Ab = aB = f/2 = 10%.'
    },
    {
      id: 'hk1_mcq_206', chapter: 2, level: 'NB',
      question: 'Đặc điểm nổi bật của di truyền ngoài nhân (gene nằm trong ti thể hoặc lục lạp) là:',
      options: [
        'Kết quả phép lai thuận và phép lai nghịch giống nhau',
        'Tính trạng biểu hiện chủ yếu ở giới đực',
        'Con sinh ra thường có kiểu hình giống mẹ (di truyền theo dòng mẹ)',
        'Tỉ lệ phân li kiểu hình ở F2 luôn tuân theo tỉ lệ 3 : 1'
      ],
      answer: 2,
      explanation: 'Khi thụ tinh, hợp tử nhận tế bào chất (chứa ti thể, lục lạp) chủ yếu từ trứng của mẹ nên tính trạng do gene ngoài nhân quy định di truyền theo dòng mẹ.'
    },
    {
      id: 'hk1_mcq_207', chapter: 2, level: 'TH',
      question: 'Ở ruồi giấm, allele A quy định mắt đỏ trội hoàn toàn so với allele a quy định mắt trắng; gene nằm trên vùng không tương đồng của NST X. Phép lai nào sau đây cho đời con có 100% ruồi đực mắt trắng và 100% ruồi cái mắt đỏ?',
      options: ['X^A X^a × X^A Y', 'X^a X^a × X^A Y', 'X^A X^A × X^a Y', 'X^A X^a × X^a Y'],
      answer: 1,
      explanation: 'Phép lai X^a X^a (cái mắt trắng) × X^A Y (đực mắt đỏ) tạo ra 100% con cái X^A X^a (mắt đỏ) và 100% con đực X^a Y (mắt trắng) — hiện tượng di truyền chéo.'
    },
    {
      id: 'hk1_mcq_208', chapter: 2, level: 'TH',
      question: 'Hiện tượng một kiểu gene quy định màu hoa cẩm tú cầu thay đổi từ đỏ sang tím hoặc xanh tùy theo độ pH của đất phản ánh điều gì?',
      options: [
        'pH đất làm đột biến gene quy định màu hoa',
        'Mức phản ứng của kiểu gene trước các điều kiện môi trường khác nhau',
        'Tính trạng màu hoa di truyền ngoài nhân',
        'Số lượng NST của cây thay đổi theo độ pH'
      ],
      answer: 1,
      explanation: 'Tập hợp các kiểu hình (màu hoa) của cùng một kiểu gene tương ứng với các môi trường (độ pH đất) khác nhau gọi là mức phản ứng (thường biến).'
    },
    {
      id: 'hk1_mcq_209', chapter: 2, level: 'NB',
      question: 'Ở người và động vật có vú, cặp NST giới tính của giới đực và giới cái lần lượt là:',
      options: ['XY và XX', 'XX và XY', 'ZZ và ZW', 'XO và XX'],
      answer: 0,
      explanation: 'Ở người, thú và ruồi giấm: giới đực là XY (dị giao tử), giới cái là XX (đồng giao tử). Ở chim, bướm, bò sát: đực ZZ, cái ZW.'
    },
    {
      id: 'hk1_mcq_210', chapter: 2, level: 'VD',
      question: 'Cho phép lai P: AaBb × Aabb (các gene phân li độc lập, trội hoàn toàn). Tỉ lệ kiểu hình mang 1 tính trạng trội và 1 tính trạng lặn ở F1 là:',
      options: ['3/8', '1/2', '3/4', '1/4'],
      answer: 1,
      explanation: 'Aa × Aa → 3/4 A– : 1/4 aa; Bb × bb → 1/2 B– : 1/2 bb. Tỉ lệ (A–bb + aaB–) = (3/4 × 1/2) + (1/4 × 1/2) = 3/8 + 1/8 = 4/8 = 1/2.'
    },
    {
      id: 'hk1_mcq_211', chapter: 2, level: 'NB',
      question: 'Để tách biệt hiện tượng phân li độc lập với tương tác gene khi lai 2 tính trạng hoặc kiểm chứng bản chất liên kết gene, Morgan đã thực hiện đối tượng nghiên cứu chính là:',
      options: ['Đậu Hà Lan', 'Ruồi giấm (Drosophila melanogaster)', 'Hoa phấn (Mirabilis jalapa)', 'Vi khuẩn E. coli'],
      answer: 1,
      explanation: 'T. H. Morgan sử dụng ruồi giấm làm đối tượng nghiên cứu, phát hiện di truyền liên kết với giới tính, liên kết gene và hoán vị gene.'
    },
    {
      id: 'hk1_mcq_212', chapter: 2, level: 'TH',
      question: 'Loại đột biến số lượng NST nào sau đây đóng vai trò rất quan trọng trong hình thành loài mới ở thực vật và tạo giống cây ăn quả không hạt (dưa hấu, nho)?',
      options: ['Thể không (2n – 2)', 'Đa bội (tự đa bội và dị đa bội)', 'Thể một (2n – 1)', 'Đảo đoạn NST'],
      answer: 1,
      explanation: 'Đa bội lẻ (3n) gây bất thụ tạo quả không hạt; đa bội chẵn (4n) hoặc dị đa bội (song nhị bội) giúp hình thành loài mới nhanh chóng ở thực vật.'
    },

    // === CHƯƠNG 3: DI TRUYỀN QUẦN THỂ & PHẢ HỆ ===
    {
      id: 'hk1_mcq_301', chapter: 3, level: 'NB',
      question: 'Theo định luật Hardy–Weinberg, một quần thể ngẫu phối đạt trạng thái cân bằng di truyền (với 2 allele A, a có tần số p và q) khi có cấu trúc di truyền là:',
      options: ['p² AA : 2pq Aa : q² aa', 'p AA : pq Aa : q aa', 'p² AA : pq Aa : q² aa', '2p AA : pq Aa : 2q aa'],
      answer: 0,
      explanation: 'Định luật Hardy–Weinberg phát biểu rằng ở quần thể cân bằng di truyền, tần số kiểu gene là p² AA + 2pq Aa + q² aa = 1 (với p + q = 1).'
    },
    {
      id: 'hk1_mcq_302', chapter: 3, level: 'TH',
      question: 'Trong quần thể tự thụ phấn qua nhiều thế hệ, thành phần kiểu gene của quần thể có xu hướng thay đổi như thế nào?',
      options: [
        'Tăng tỉ lệ dị hợp tử, giảm tỉ lệ đồng hợp tử',
        'Giảm dần tỉ lệ dị hợp tử, tăng dần tỉ lệ đồng hợp tử, tần số allele không đổi',
        'Tăng tần số allele trội và giảm tần số allele lặn',
        'Luôn duy trì trạng thái cân bằng Hardy–Weinberg'
      ],
      answer: 1,
      explanation: 'Tự thụ phấn (hoặc giao phối gần) làm tỉ lệ dị hợp Aa giảm đi 1/2 sau mỗi thế hệ, tăng đồng hợp AA và aa, nhưng không làm thay đổi tần số allele p và q.'
    },
    {
      id: 'hk1_mcq_303', chapter: 3, level: 'VD',
      question: 'Một quần thể ngẫu phối đang cân bằng di truyền có tỉ lệ cá thể mang kiểu hình lặn (aa) là 4%. Tỉ lệ cá thể có kiểu gene dị hợp (Aa) trong quần thể là:',
      options: ['16%', '32%', '64%', '48%'],
      answer: 1,
      explanation: 'q² = 0,04 → q(a) = 0,2 → p(A) = 0,8. Tỉ lệ kiểu gene dị hợp Aa = 2pq = 2 × 0,8 × 0,2 = 0,32 = 32%.'
    },
    {
      id: 'hk1_mcq_304', chapter: 3, level: 'TH',
      question: 'Quần thể nào sau đây đang ở trạng thái cân bằng di truyền Hardy–Weinberg?',
      options: [
        '0,36 AA : 0,48 Aa : 0,16 aa',
        '0,50 AA : 0,20 Aa : 0,30 aa',
        '0,25 AA : 0,25 Aa : 0,50 aa',
        '0,60 AA : 0,30 Aa : 0,10 aa'
      ],
      answer: 0,
      explanation: 'Kiểm tra √0,36 + √0,16 = 0,6 + 0,4 = 1 và 2×0,6×0,4 = 0,48 đúng bằng tỉ lệ Aa nên quần thể 0,36 AA : 0,48 Aa : 0,16 aa đạt cân bằng di truyền.'
    },
    {
      id: 'hk1_mcq_305', chapter: 3, level: 'TH',
      question: 'Quan sát một phả hệ thấy bố và mẹ đều bình thường nhưng sinh ra một người con gái bị bệnh. Có thể kết luận chắc chắn bệnh này do:',
      options: [
        'Gene trội trên NST thường quy định',
        'Gene lặn trên NST thường quy định',
        'Gene lặn trên NST giới tính X quy định',
        'Gene nằm trên NST giới tính Y quy định'
      ],
      answer: 1,
      explanation: 'Bố mẹ bình thường sinh con bị bệnh → bệnh do allele lặn. Nếu nằm trên X thì con gái bị bệnh (X^a X^a) phải nhận X^a từ bố nên bố phải bị bệnh (vô lý). Vậy bệnh do gene lặn trên NST thường.'
    },
    {
      id: 'hk1_mcq_306', chapter: 3, level: 'TH',
      question: 'Bệnh máu khó đông ở người do allele lặn nằm trên vùng không tương đồng của NST X quy định. Một người nam bình thường kết hôn với người nữ bình thường nhưng có bố bị bệnh máu khó đông. Xác suất sinh đứa con đầu lòng là con trai bị bệnh của cặp vợ chồng này là:',
      options: ['50%', '25%', '12,5%', '0%'],
      answer: 1,
      explanation: 'Người vợ bình thường có bố bị bệnh (X^a Y) nên chắc chắn mang kiểu gene X^A X^a. Kết hôn với chồng X^A Y → xác suất sinh con trai bị bệnh (X^a Y) = 1/4 = 25%.'
    },
    {
      id: 'hk1_mcq_307', chapter: 3, level: 'NB',
      question: 'Bệnh di truyền nào sau đây ở người có đặc điểm: mẹ bị bệnh thì 100% con sinh ra (cả trai và gái) đều bị bệnh, còn bố bị bệnh lấy mẹ bình thường thì các con đều bình thường?',
      options: [
        'Bệnh bạch tạng',
        'Bệnh mù màu đỏ–lục',
        'Bệnh thần kinh thị giác di truyền Leber (đột biến DNA ti thể)',
        'Tật dính ngón tay 2–3'
      ],
      answer: 2,
      explanation: 'Bệnh Leber (LHON) do đột biến gene trong ti thể (di truyền ngoài nhân / dòng mẹ), nên con luôn nhận kiểu gene và biểu hiện giống mẹ.'
    },
    {
      id: 'hk1_mcq_308', chapter: 3, level: 'VD',
      question: 'Một quần thể tự thụ phấn có cấu trúc di truyền ở thế hệ xuất phát P là: 0,4 AA + 0,4 Aa + 0,2 aa = 1. Tỉ lệ kiểu gene dị hợp Aa ở thế hệ F2 là:',
      options: ['0,2', '0,1', '0,05', '0,4'],
      answer: 1,
      explanation: 'Sau n thế hệ tự thụ phấn, tỉ lệ dị hợp Aa = H0 × (1/2)^n. Với n = 2: Aa ở F2 = 0,4 × (1/2)^2 = 0,4 × 0,25 = 0,1.'
    },
    {
      id: 'hk1_mcq_309', chapter: 3, level: 'NB',
      question: 'Trong các điều kiện nghiệm đúng của định luật Hardy–Weinberg, điều kiện nào KHÔNG cần thiết?',
      options: [
        'Quần thể có kích thước lớn và giao phối ngẫu nhiên',
        'Không có chọn lọc tự nhiên và không có đột biến',
        'Các cá thể có kiểu gene khác nhau phải có cùng khả năng sống sót và sinh sản',
        'Tất cả các cá thể phải có kiểu hình giống hệt nhau'
      ],
      answer: 3,
      explanation: 'Quần thể cân bằng vẫn có nhiều kiểu hình và kiểu gene khác nhau (AA, Aa, aa); các điều kiện nghiệm đúng gồm: kích thước lớn, ngẫu phối, không đột biến, không di-nhập gene, không chọn lọc tự nhiên.'
    },
    {
      id: 'hk1_mcq_310', chapter: 3, level: 'VD',
      question: 'Ở một gia đình, cả bố và mẹ đều không bị bệnh bạch tạng nhưng sinh được đứa con đầu lòng bị bạch tạng. Hiện tại họ có thêm người con trai thứ hai bình thường. Xác suất người con trai thứ hai mang allele gây bệnh (dị hợp Aa) là:',
      options: ['1/2', '2/3', '1/3', '3/4'],
      answer: 1,
      explanation: 'Bố mẹ đều bình thường sinh con bị bệnh (aa) → bố mẹ đều dị hợp Aa × Aa → con bình thường gồm 1/3 AA : 2/3 Aa. Vậy xác suất mang allele lặn là 2/3.'
    }
  ];

  const tf = [
    // === CHƯƠNG 1 ===
    {
      id: 'hk1_tf_101', chapter: 1,
      question: 'Khi nói về cơ chế tái bản DNA và phiên mã ở tế bào nhân thực, hãy xác định Đúng/Sai cho các nhận định sau:',
      statements: [
        { text: 'a) Cả quá trình tái bản DNA và phiên mã đều diễn ra theo nguyên tắc bổ sung.', answer: true, explain: 'Đúng. Tái bản theo A–T, G–C; phiên mã theo A_khuôn–U, T_khuôn–A, G–C.' },
        { text: 'b) Trong phiên mã, enzyme RNA polymerase chỉ sử dụng một mạch của gene (mạch gốc 3\' → 5\') làm khuôn.', answer: true, explain: 'Đúng. Phiên mã chỉ dùng mạch mã gốc 3\' → 5\' để tổng hợp mRNA 5\' → 3\'.' },
        { text: 'c) Enzyme DNA polymerase vừa có chức năng tháo xoắn DNA vừa lắp ráp các nucleotide tự do.', answer: false, explain: 'Sai. Enzyme tháo xoắn cắt liên kết hydrogen là helicase, không phải DNA polymerase.' },
        { text: 'd) Sau phiên mã ở sinh vật nhân thực, các đoạn intron được cắt bỏ và các exon nối lại tạo thành mRNA trưởng thành.', answer: true, explain: 'Đúng. Đây là bước xử lí tiền mRNA đặc trưng ở tế bào nhân thực.' }
      ]
    },
    {
      id: 'hk1_tf_102', chapter: 1,
      question: 'Xét mô hình điều hòa biểu hiện gene ở operon lac của vi khuẩn E. coli. Mỗi nhận định sau đây là Đúng hay Sai?',
      statements: [
        { text: 'a) Gene điều hòa lacI nằm trong thành phần cấu trúc của operon lac và chịu sự điều khiển của vùng P.', answer: false, explain: 'Sai. Gene điều hòa lacI nằm ngoài operon lac và có vùng khởi động riêng.' },
        { text: 'b) Khi môi trường không có lactose, protein ức chế gắn vào vùng vận hành O làm các gene cấu trúc Z, Y, A không phiên mã.', answer: true, explain: 'Đúng. Protein ức chế chặn RNA polymerase trượt qua vùng O.' },
        { text: 'c) Nếu vùng vận hành O bị đột biến làm protein ức chế không thể bám vào, operon lac sẽ phiên mã ngay cả khi không có lactose.', answer: true, explain: 'Đúng. Khi mất khả năng bám O, RNA polymerase tự do phiên mã các gene Z, Y, A liên tục.' },
        { text: 'd) Các gene lacZ, lacY, lacA sau khi phiên mã tạo ra 3 phân tử mRNA hoàn toàn tách biệt nhau ngay từ đầu.', answer: false, explain: 'Sai. Các gene trong operon lac phiên mã chung tạo thành một phân tử mRNA polycistronic.' }
      ]
    },
    {
      id: 'hk1_tf_103', chapter: 1,
      question: 'Về đột biến gene và mã di truyền, xác định tính Đúng/Sai của các phát biểu sau:',
      statements: [
        { text: 'a) Đột biến thay thế một cặp nucleotide luôn làm thay đổi thành phần amino acid trong chuỗi polypeptide.', answer: false, explain: 'Sai. Do mã di truyền có tính thoái hóa, đột biến đồng nghĩa không làm đổi amino acid.' },
        { text: 'b) Đột biến thay thế một cặp nucleotide có thể biến bộ ba mã hóa amino acid thành bộ ba kết thúc (đột biến vô nghĩa).', answer: true, explain: 'Đúng. Khi xuất hiện stop codon sớm, chuỗi polypeptide bị ngắn lại và thường mất chức năng.' },
        { text: 'c) Tất cả các đột biến gene xảy ra ở tế bào sinh dưỡng đều di truyền qua sinh sản hữu tính cho đời sau.', answer: false, explain: 'Sai. Đột biến tế bào sinh dưỡng (soma) không truyền qua giao tử trong sinh sản hữu tính.' },
        { text: 'd) Trên mỗi phân tử mRNA trưởng thành, nhiều ribosome có thể cùng trượt qua (polysome) giúp tăng hiệu suất tổng hợp protein.', answer: true, explain: 'Đúng. Polysome tạo nhiều chuỗi polypeptide cùng loại trong thời gian ngắn.' }
      ]
    },

    // === CHƯƠNG 2 ===
    {
      id: 'hk1_tf_201', chapter: 2,
      question: 'Xét hai cặp gene phân li độc lập quy định hai tính trạng khác nhau (A trội hoàn toàn so với a; B trội hoàn toàn so với b). Thực hiện phép lai P: AaBb × Aabb. Các nhận định sau Đúng hay Sai?',
      statements: [
        { text: 'a) Đời F1 có tối đa 6 loại kiểu gene và 4 loại kiểu hình.', answer: true, explain: 'Đúng. Số kiểu gene = 3 (AA, Aa, aa) × 2 (Bb, bb) = 6; số kiểu hình = 2 × 2 = 4.' },
        { text: 'b) Tỉ lệ cá thể có kiểu gene đồng hợp lặn (aabb) ở F1 là 1/8.', answer: true, explain: 'Đúng. P(aabb) = (1/4 aa) × (1/2 bb) = 1/8.' },
        { text: 'c) Tỉ lệ cá thể mang kiểu hình trội về cả 2 tính trạng (A–B–) ở F1 là 9/16.', answer: false, explain: 'Sai. P(A–B–) = (3/4 A–) × (1/2 B–) = 3/8 (không phải 9/16).' },
        { text: 'd) Trong số các cá thể có kiểu hình trội cả 2 tính trạng ở F1, tỉ lệ cá thể thuần chủng về 2 cặp gene là 1/3.', answer: false, explain: 'Sai. Không có cá thể AABB nào (vì mẹ bb không cho giao tử B), nên tỉ lệ thuần chủng là 0.' }
      ]
    },
    {
      id: 'hk1_tf_202', chapter: 2,
      question: 'Ở ruồi giấm, xét hai cặp gene nằm trên cùng 1 cặp NST thường (A quy định thân xám trội hoàn toàn so với a thân đen; B quy định cánh dài trội hoàn toàn so với b cánh cụt). Cho phép lai P: ♀ AB/ab (f = 20%) × ♂ ab/ab. Hãy đánh giá Đúng/Sai:',
      statements: [
        { text: 'a) Ruồi cái P tạo ra 4 loại giao tử với tỉ lệ AB = ab = 40%, Ab = aB = 10%.', answer: true, explain: 'Đúng. Dị hợp đều AB/ab với f = 20% cho giao tử liên kết 40%, giao tử hoán vị 10%.' },
        { text: 'b) Ruồi đực P cho 2 loại giao tử là ab và AB với tỉ lệ bằng nhau.', answer: false, explain: 'Sai. Ruồi đực đồng hợp lặn ab/ab chỉ tạo 1 loại giao tử duy nhất là ab (100%).' },
        { text: 'c) Ở đời con F1, tỉ lệ ruồi thân xám, cánh dài chiếm 40%.', answer: true, explain: 'Đúng. Giao tử AB (40%) × ab (100%) → AB/ab (40%) biểu hiện thân xám, cánh dài.' },
        { text: 'd) Tỉ lệ ruồi mang kiểu hình thân đen, cánh dài ở F1 bằng 20%.', answer: false, explain: 'Sai. Thân đen, cánh dài (ab/aB) có tỉ lệ bằng giao tử aB = 10%.' }
      ]
    },
    {
      id: 'hk1_tf_203', chapter: 2,
      question: 'Khi nghiên cứu về đột biến nhiễm sắc thể ở thực vật, các nhận định sau Đúng hay Sai?',
      statements: [
        { text: 'a) Đột biến lặp đoạn có thể làm tăng cường hoặc giảm bớt mức biểu hiện của tính trạng.', answer: true, explain: 'Đúng. Lặp đoạn làm tăng số bản sao gene (VD: lặp đoạn Bar ở mắt ruồi giấm hoặc tăng enzyme amylase ở đại mạch).' },
        { text: 'b) Thể tam bội (3n) có hàm lượng DNA gấp rưỡi tế bào lưỡng bội bình thường cùng pha và thường bất thụ.', answer: true, explain: 'Đúng. Khi giảm phân, bộ 3n phân li NST không đồng đều nên tạo giao tử mất cân bằng và bất thụ.' },
        { text: 'c) Đột biến lệch bội chỉ xảy ra ở cặp NST giới tính, không xảy ra ở các cặp NST thường.', answer: false, explain: 'Sai. Lệch bội xảy ra ở cả NST thường (VD: hội chứng Down 3 NST 21) và NST giới tính.' },
        { text: 'd) Lai xa kết hợp đa bội hóa tạo thể song nhị bội (dị đa bội) giúp con lai hữu thụ vì mỗi NST đều có cặp tương đồng.', answer: true, explain: 'Đúng. Thể song nhị bội mang 2 bộ NST lưỡng bội của 2 loài bố mẹ nên giảm phân bình thường.' }
      ]
    },

    // === CHƯƠNG 3 ===
    {
      id: 'hk1_tf_301', chapter: 3,
      question: 'Một quần thể thực vật giao phấn ngẫu nhiên có thế hệ xuất phát P gồm: 0,49 AA : 0,42 Aa : 0,09 aa. Xét tính Đúng/Sai của các nhận định sau:',
      statements: [
        { text: 'a) Tần số allele A và a ở thế hệ P lần lượt là 0,7 và 0,3.', answer: true, explain: 'Đúng. p(A) = 0,49 + 0,42/2 = 0,7; q(a) = 0,09 + 0,42/2 = 0,3.' },
        { text: 'b) Quần thể P đang ở trạng thái cân bằng di truyền Hardy–Weinberg.', answer: true, explain: 'Đúng. 0,7² = 0,49; 2×0,7×0,3 = 0,42; 0,3² = 0,09.' },
        { text: 'c) Nếu cho các cây thế hệ P tự thụ phấn bắt buộc qua 1 thế hệ thì tỉ lệ kiểu gene dị hợp Aa ở F1 giảm xuống còn 0,21.', answer: true, explain: 'Đúng. Khi tự thụ phấn, dị hợp giảm một nửa mỗi thế hệ: 0,42 × 1/2 = 0,21.' },
        { text: 'd) Khi tự thụ phấn liên tiếp, tần số allele A tăng dần còn tần số allele a giảm dần.', answer: false, explain: 'Sai. Tự thụ phấn chỉ làm giảm tỉ lệ dị hợp và tăng đồng hợp, không làm thay đổi tần số allele.' }
      ]
    },
    {
      id: 'hk1_tf_302', chapter: 3,
      question: 'Khi phân tích phả hệ một bệnh di truyền ở người do 1 gene có 2 allele (A, a) quy định: cặp vợ chồng I.1 và I.2 đều bình thường sinh được con gái II.2 bị bệnh và con trai II.3 bình thường. Các nhận định sau Đúng hay Sai?',
      statements: [
        { text: 'a) Bệnh này chắc chắn do allele lặn nằm trên nhiễm sắc thể thường quy định.', answer: true, explain: 'Đúng. Bố mẹ bình thường sinh con gái bị bệnh → lặn trên NST thường.' },
        { text: 'b) Kiểu gene của I.1 và I.2 đều xác định được chính xác là Aa.', answer: true, explain: 'Đúng. Phải mang allele lặn a để truyền cho con gái aa.' },
        { text: 'c) Người con trai II.3 bình thường chắc chắn có kiểu gene dị hợp Aa.', answer: false, explain: 'Sai. II.3 có thể có kiểu gene AA (xác suất 1/3) hoặc Aa (xác suất 2/3).' },
        { text: 'd) Nếu II.3 kết hôn với một người phụ nữ có kiểu gene dị hợp Aa, xác suất sinh con đầu lòng bị bệnh là 1/6.', answer: true, explain: 'Đúng. P(II.3 là Aa) = 2/3; khi Aa × Aa sinh con aa với xác suất 1/4 → 2/3 × 1/4 = 1/6.' }
      ]
    },
    {
      id: 'hk1_tf_303', chapter: 3,
      question: 'Xét bệnh mù màu đỏ–lục (do allele lặn m nằm trên vùng không tương đồng của NST X) ở một gia đình: bố bình thường, mẹ bình thường nhưng ông ngoại bị mù màu. Xác định Đúng/Sai:',
      statements: [
        { text: 'a) Mẹ chắc chắn mang allele gây bệnh mù màu (kiểu gene X^M X^m).', answer: true, explain: 'Đúng. Người mẹ nhận NST X^m từ ông ngoại bị bệnh (X^m Y) và biểu hiện bình thường nên có kiểu gene X^M X^m.' },
        { text: 'b) Nếu cặp vợ chồng này sinh con gái, xác suất con gái bị mù màu là 25%.', answer: false, explain: 'Sai. Bố bình thường (X^M Y) luôn truyền X^M cho con gái nên 100% con gái đều không bị mù màu (0%).' },
        { text: 'c) Xác suất cặp vợ chồng này sinh con trai bị bệnh mù màu (trong tổng số lần sinh) là 25%.', answer: true, explain: 'Đúng. X^M X^m × X^M Y tạo 1/4 X^m Y = 25%.' },
        { text: 'd) Trong các người con trai sinh ra của cặp vợ chồng này, tỉ lệ con trai bị bệnh là 50%.', answer: true, explain: 'Đúng. Chỉ xét giới tính nam (1/2 X^M Y : 1/2 X^m Y) thì tỉ lệ bị bệnh là 50%.' }
      ]
    }
  ];

  const short = [
    // === CHƯƠNG 1 ===
    {
      id: 'hk1_sa_101', chapter: 1,
      question: 'Một gene ở sinh vật nhân sơ có chiều dài 408 nm. Tổng số nucleotide của gene đó là bao nhiêu?',
      answer: 2400, tolerance: 0,
      explanation: 'Đổi 408 nm = 4080 Å. Số nucleotide N = (2 × L) / 3,4 = (2 × 4080) / 3,4 = 2400 nucleotide.'
    },
    {
      id: 'hk1_sa_102', chapter: 1,
      question: 'Một phân tử DNA vùng nhân ở E. coli tái bản liên tiếp 4 lần trong môi trường bình thường. Tổng số phân tử DNA con tạo thành là bao nhiêu?',
      answer: 16, tolerance: 0,
      explanation: '1 phân tử DNA nhân đôi k lần tạo ra 2^k phân tử con. Với k = 4 → 2^4 = 16 phân tử DNA.'
    },
    {
      id: 'hk1_sa_103', chapter: 1,
      question: 'Một đoạn mRNA trưởng thành gồm 1500 đơn phân (nucleotide), bắt đầu bằng 1 bộ ba mở đầu và kết thúc bằng 1 bộ ba kết thúc. Chuỗi polypeptide hoàn chỉnh do mRNA này dịch mã (đã cắt amino acid mở đầu) gồm bao nhiêu amino acid?',
      answer: 498, tolerance: 0,
      explanation: 'Tổng số bộ ba trên mRNA = 1500 / 3 = 500 codon. Trừ 1 bộ ba kết thúc và 1 amino acid mở đầu bị cắt bỏ → số amino acid trong chuỗi hoàn chỉnh = 500 – 2 = 498.'
    },
    {
      id: 'hk1_sa_104', chapter: 1,
      question: 'Một gene có 2400 nucleotide, trong đó số nucleotide loại G = 480. Số liên kết hydrogen của gene này là bao nhiêu?',
      answer: 2880, tolerance: 0,
      explanation: 'A + G = N/2 = 1200 → A = 1200 – 480 = 720. Số liên kết hydrogen H = 2A + 3G = 2×720 + 3×480 = 1440 + 1440 = 2880.'
    },
    {
      id: 'hk1_sa_105', chapter: 1,
      question: 'Trong mã di truyền chuẩn, có tổng cộng bao nhiêu bộ ba (codon) thực sự mã hóa các amino acid (không tính các bộ ba kết thúc)?',
      answer: 61, tolerance: 0,
      explanation: 'Có 4^3 = 64 bộ ba tất cả, trong đó 3 bộ ba kết thúc (UAA, UAG, UGA) không mã hóa amino acid → còn 64 – 3 = 61 bộ ba mã hóa amino acid.'
    },

    // === CHƯƠNG 2 ===
    {
      id: 'hk1_sa_201', chapter: 2,
      question: 'Loài đậu Hà Lan có bộ NST lưỡng bội 2n = 14. Một tế bào thể ba (2n + 1) ở loài này khi đang ở kì sau của nguyên phân sẽ có bao nhiêu nhiễm sắc thể đơn trong tế bào?',
      answer: 30, tolerance: 0,
      explanation: 'Thể ba bình thường có 2n + 1 = 15 NST. Ở kì sau nguyên phân, mỗi NST kép tách thành 2 NST đơn → 15 × 2 = 30 NST đơn.'
    },
    {
      id: 'hk1_sa_202', chapter: 2,
      question: 'Cho phép lai P: AaBb × AaBb (phân li độc lập, trội hoàn toàn). Tính theo lí thuyết, tỉ lệ cá thể ở F1 mang kiểu hình có 2 tính trạng trội (viết dưới dạng số thập phân làm tròn đến 4 chữ số sau dấu phẩy hoặc chính xác, VD: 0,5625)?',
      answer: 0.5625, tolerance: 0.002,
      explanation: 'Tỉ lệ kiểu hình trội cả 2 tính trạng A–B– = (3/4) × (3/4) = 9/16 = 0,5625.'
    },
    {
      id: 'hk1_sa_203', chapter: 2,
      question: 'Một cơ thể đực có kiểu gene Ab/aB giảm phân xảy ra hoán vị gene với tần số f = 24%. Tỉ lệ phần trăm (%) loại giao tử AB tạo ra là bao nhiêu (chỉ ghi con số, không ghi dấu %)?',
      answer: 12, tolerance: 0.01,
      explanation: 'Với kiểu gene dị hợp chéo Ab/aB, AB là giao tử hoán vị nên chiếm tỉ lệ f/2 = 24% / 2 = 12%.'
    },
    {
      id: 'hk1_sa_204', chapter: 2,
      question: 'Xét 3 cặp gene phân li độc lập, mỗi gene quy định một tính trạng, trội hoàn toàn. Phép lai P: AaBbDd × AaBbdd tạo ra ở F1 tối đa bao nhiêu loại kiểu gene?',
      answer: 18, tolerance: 0,
      explanation: 'Aa × Aa cho 3 KG; Bb × Bb cho 3 KG; Dd × dd cho 2 KG → tổng số loại kiểu gene = 3 × 3 × 2 = 18.'
    },
    {
      id: 'hk1_sa_205', chapter: 2,
      question: 'Ở một loài thực vật (2n = 20), trên mỗi cặp NST xét 1 gene có 2 allele. Số loại thể một (2n – 1) khác nhau có thể xuất hiện tối đa trong quần thể là bao nhiêu?',
      answer: 10, tolerance: 0,
      explanation: 'Bộ NST 2n = 20 có n = 10 cặp NST tương đồng khác nhau, do đó tối đa có 10 dạng thể một khác nhau.'
    },

    // === CHƯƠNG 3 ===
    {
      id: 'hk1_sa_301', chapter: 3,
      question: 'Một quần thể ngẫu phối đạt cân bằng di truyền có tỉ lệ cá thể mang kiểu hình lặn (aa) là 9% (0,09). Tần số allele trội A trong quần thể là bao nhiêu (viết dạng số thập phân)?',
      answer: 0.7, tolerance: 0.005,
      explanation: 'q²(aa) = 0,09 → q(a) = √0,09 = 0,3 → p(A) = 1 – 0,3 = 0,7.'
    },
    {
      id: 'hk1_sa_302', chapter: 3,
      question: 'Quần thể thực vật tự thụ phấn ở thế hệ P có 100% cây dị hợp Aa. Sau 3 thế hệ tự thụ phấn liên tiếp (tới F3), tỉ lệ cây đồng hợp trội AA chiếm bao nhiêu (viết dạng số thập phân)?',
      answer: 0.4375, tolerance: 0.002,
      explanation: 'Ở F3, tỉ lệ Aa = (1/2)^3 = 1/8 = 0,125. Tỉ lệ đồng hợp AA = aa = (1 – 0,125) / 2 = 0,4375.'
    },
    {
      id: 'hk1_sa_303', chapter: 3,
      question: 'Một quần thể có cấu trúc di truyền: 0,5 AA : 0,4 Aa : 0,1 aa. Tần số allele A của quần thể này là bao nhiêu (viết dạng số thập phân)?',
      answer: 0.7, tolerance: 0.005,
      explanation: 'p(A) = 0,5 + (0,4 / 2) = 0,5 + 0,2 = 0,7.'
    },
    {
      id: 'hk1_sa_304', chapter: 3,
      question: 'Ở người, bệnh bạch tạng do allele lặn a trên NST thường quy định. Một cặp vợ chồng đều bình thường nhưng có con đầu lòng bị bạch tạng. Xác suất để họ sinh đứa con thứ hai là con gái bị bệnh bạch tạng là bao nhiêu phần trăm (nhập số, VD: 12,5)?',
      answer: 12.5, tolerance: 0.1,
      explanation: 'Bố mẹ đều dị hợp Aa × Aa → xác suất con bị bệnh aa = 1/4; xác suất sinh con gái = 1/2 → 1/4 × 1/2 = 1/8 = 12,5%.'
    },
    {
      id: 'hk1_sa_305', chapter: 3,
      question: 'Một quần thể cân bằng Hardy–Weinberg có tần số allele A là 0,6 và allele a là 0,4. Tỉ lệ cá thể mang kiểu gene dị hợp Aa trong quần thể bằng bao nhiêu (viết dạng số thập phân)?',
      answer: 0.48, tolerance: 0.005,
      explanation: 'Tỉ lệ kiểu gene dị hợp Aa = 2pq = 2 × 0,6 × 0,4 = 0,48.'
    }
  ];

  return {
    CHAPTERS,
    mcq,
    tf,
    short
  };
})();
