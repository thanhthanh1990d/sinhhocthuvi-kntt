/**
 * Sách đúc túi Sinh (10-11-12) — Luồng trang linh hoạt theo nội dung thật + Thẩm mỹ sách in hiện đại
 * Đối chiếu chuẩn 100% SGK Sinh học 12 KNTT (3 Phần • 8 Chương • 35 Bài + Ôn tập chương + Thuật ngữ).
 */
window.APP_POCKET_BOOK = (function () {
  const TOC = () => window.APP_POCKET_BOOK_TOC || { PARTS: [], CHAPTERS: [], LESSONS_LIST: [], GLOSSARY_TERMS: [], getChapterById: () => ({}) };
  const P4 = () => window.APP_POCKET_BOOK_P4 || { DEEP: {}, SVGS: {} };
  const P5 = () => window.APP_POCKET_BOOK_P5 || { DEEP: {}, SVGS: {} };
  const P6 = () => window.APP_POCKET_BOOK_P6 || { DEEP: {}, SVGS: {} };
  const SIMS = () => window.APP_POCKET_BOOK_SIMS || null;
  const QUIZZES = () => window.APP_POCKET_BOOK_QUIZZES || null;
  const SFX_KEY = 'sh12_pb_sfx_v1';

  const LESSON_SCOPES = {
    b01: 'replication',
    b02: 'tx_tl',
    b03: 'operon',
    b04: 'mutation',
    b05: 'biotech',
    b07: 'chrom',
    b08: 'mendel',
    b09: 'mendel',
    b11: 'linkage',
    b12: 'chrom',
    b18: 'hardy',
    b19: 'evidence',
    b20: 'factors',
    b21: 'factors',
    b22: 'speciation',
    b23: 'pop',
    b24: 'pop',
    b25: 'pop',
    b26: 'comm',
    b27: 'comm',
    b28: 'eco',
    b29: 'eco',
    b30: 'comm',
    b31: 'eco',
    b32: 'eco',
    b33: 'eco',
    b34: 'eco',
    b35: 'eco'
  };

  const EN_SUBTITLES = {
    b01: 'DNA structure and semiconservative replication',
    b02: 'Gene, transcription, translation and genome',
    b03: 'Regulation of gene expression (Lac operon)',
    b04: 'Gene mutations and molecular mechanisms',
    b05: 'Genetic engineering & recombinant DNA',
    b06: 'Practice: DNA extraction',
    b07: 'Chromosome structure and functions',
    b08: 'Mendelian laws of inheritance',
    b09: 'Extensions of Mendelian genetics',
    b10: 'Sex determination and sex-linked inheritance',
    b11: 'Gene linkage and crossing over',
    b12: 'Chromosomal mutations',
    b13: 'Human genetics and medical genetics',
    b14: 'Practice: Observing chromosomal mutations',
    b15: 'Extranuclear (maternal) inheritance',
    b16: 'Genotype–environment interaction & breeding',
    b17: 'Practice: Environmental modification in plants',
    b18: 'Population genetics & Hardy–Weinberg equilibrium',
    b19: 'Evidence for evolution',
    b20: 'Darwin’s theory of natural selection',
    b21: 'Modern evolutionary synthesis',
    b22: 'Macroevolution and phylogeny',
    b23: 'Environment and ecological factors',
    b24: 'Population ecology',
    b25: 'Practice: Estimating population distribution & size',
    b26: 'Biological communities & interactions',
    b27: 'Practice: Community structure & diversity',
    b28: 'Ecosystems & functional groups',
    b29: 'Matter cycling & energy flow (10% rule)',
    b30: 'Ecological succession',
    b31: 'Biosphere, biomes & biogeochemical cycles',
    b32: 'Practice: Designing an artificial ecosystem',
    b33: 'Restoration ecology & biodiversity conservation',
    b34: 'Sustainable development & ecological footprint',
    b35: 'Project: Local ecological conservation survey'
  };

  // Yêu cầu cần đạt gọn theo SGK 12 KNTT
  const LESSON_YCCD = {
    b01: [
      'Trình bày được cấu trúc hoá học và chức năng sinh học của phân tử DNA.',
      'Giải thích được cơ chế tái bản DNA theo nguyên tắc bổ sung và bán bảo toàn.'
    ],
    b02: [
      'Nêu được khái niệm gene, các đặc điểm của mã di truyền và khái niệm hệ gene.',
      'Phân biệt được phiên mã, phiên mã ngược và trình bày được diễn biến quá trình dịch mã.'
    ],
    b03: [
      'Phân tích được cấu trúc và cơ chế đóng – mở của operon lac ở vi khuẩn E. coli.',
      'Nêu được ý nghĩa và một số ứng dụng của điều hoà biểu hiện gene trong thực tiễn.'
    ],
    b04: [
      'Nêu được khái niệm, các dạng đột biến điểm và phân biệt với thể đột biến.',
      'Giải thích được nguyên nhân, cơ chế phát sinh (G*, 5-BU, UV/NER), hậu quả và vai trò của đột biến gene.'
    ],
    b05: [
      'Trình bày được nguyên lí công nghệ DNA tái tổ hợp và các bước tạo dòng tế bào mang gene đích.',
      'Mô tả được nguyên lí PCR, điện di gel agarose, chỉnh sửa gene CRISPR–Cas9 và ứng dụng GMO.'
    ],
    b06: [
      'Thực hiện được các bước cơ bản tách chiết DNA từ mẫu mô thực vật (dâu tây, chuối...).',
      'Giải thích được vai trò của nước rửa chén, muối NaCl và cồn lạnh trong quy trình.'
    ],
    b07: [
      'Mô tả được cấu trúc siêu hiển vi của NST từ DNA (2 nm) đến chromatid kì giữa (700 nm).',
      'Trình bày được chức năng lưu giữ, bảo quản, truyền đạt TTDT và điều hoà gene của NST.'
    ],
    b08: [
      'Phát biểu được nội dung, cơ sở tế bào học của quy luật phân li và phân li độc lập.',
      'Vận dụng được quy tắc nhân xác suất để giải bài tập lai 1 và 2 cặp tính trạng.'
    ],
    b09: [
      'Phân biệt được trội không hoàn toàn, đồng trội (nhóm máu ABO), tương tác bổ sung và gene đa hiệu.',
      'Nhận biết nhanh các tỉ lệ biến dạng F₂ (1:2:1, 9:7, 9:6:1) do mở rộng học thuyết Mendel.'
    ],
    b10: [
      'Trình bày được cơ chế xác định giới tính XX/XY, ZZ/ZW và tỉ lệ giới tính xấp xỉ 1:1.',
      'Phân biệt được di truyền chéo (gene trên X) và di truyền thẳng (gene trên Y).'
    ],
    b11: [
      'Phân biệt được liên kết gene hoàn toàn và hoán vị gene (tần số f ≤ 50%).',
      'Vận dụng được công thức tính tỉ lệ giao tử (1−f)/2, f/2 và ý nghĩa lập bản đồ di truyền (1 cM = 1% f).'
    ],
    b12: [
      'Phân biệt được 4 dạng đột biến cấu trúc NST và 2 nhóm đột biến số lượng (lệch bội, đa bội).',
      'Giải thích được cơ chế phát sinh hội chứng Down (2n+1), Turner (XO) và ứng dụng tạo quả không hạt (3n).'
    ],
    b13: [
      'Đọc và phân tích được sơ đồ phả hệ 3 thế hệ (trội/lặn, NST thường/X/Y).',
      'Nêu được vai trò của tư vấn di truyền, sàng lọc trước sinh (NIPT, chọc ối) và liệu pháp gene.'
    ],
    b14: [
      'Nhận diện được một số dạng đột biến NST (hội chứng Down, đa bội thực vật...) qua tiêu bản/ảnh chụp.',
      'Đếm và lập bảng so sánh được số lượng NST ở tế bào bình thường và tế bào đột biến.'
    ],
    b15: [
      'Trình bày được thí nghiệm của Correns trên cây hoa phấn và cơ sở tế bào học của di truyền theo dòng mẹ.',
      'Phân biệt được di truyền gene trong nhân và gene ngoài nhân (ti thể, lục lạp) qua lai thuận – nghịch.'
    ],
    b16: [
      'Phân biệt được mức phản ứng, thường biến và đột biến; nêu được vai trò của kiểu gene và môi trường.',
      'Giải thích được cơ sở khoa học của ưu thế lai và vì sao không dùng F₁ làm giống cho vụ sau.'
    ],
    b17: [
      'Thiết kế và tiến hành được thí nghiệm chứng minh thường biến trên cùng một dòng cây trồng.',
      'Giải thích được nguyên tắc giữ cố định các biến phụ khi so sánh lô đối chứng và thực nghiệm.'
    ],
    b18: [
      'Tính được tần số allele p, q và nhận biết trạng thái cân bằng Hardy–Weinberg (p² + 2pq + q² = 1).',
      'Phân biệt được xu hướng biến đổi cấu trúc quần thể tự thụ phấn, ngẫu phối và tác động của phiêu bạt di truyền.'
    ],
    b19: [
      'Phân tích được các bằng chứng tiến hoá: hoá thạch, giải phẫu so sánh (tương đồng, tương tự, thoái hoá), tế bào & phân tử.',
      'Giải thích được vì sao bằng chứng DNA/protein có độ chính xác cao nhất khi xác định quan hệ họ hàng.'
    ],
    b20: [
      'Trình bày được cơ chế chọn lọc tự nhiên và phân li tính trạng hình thành loài theo Darwin.',
      'Phân biệt được chọn lọc nhân tạo và chọn lọc tự nhiên; nêu đóng góp và hạn chế lịch sử của Darwin.'
    ],
    b21: [
      'Phân tích được vai trò và đặc điểm của 5 nhân tố tiến hoá làm biến đổi vốn gene quần thể.',
      'Giải thích được cơ chế hình thành đặc điểm thích nghi (tính tương đối) và các dạng cách li sinh sản.'
    ],
    b22: [
      'Phân biệt được hình thành loài khác khu địa lí và cùng khu địa lí (đặc biệt lai xa kèm đa bội hoá).',
      'Đọc đúng cây phát sinh chủng loại (Cladogram) dựa vào nút tổ tiên chung gần nhất (MRCA).'
    ],
    b23: [
      'Phân biệt được 4 môi trường sống và nhóm nhân tố sinh thái vô sinh – hữu sinh.',
      'Phân tích được sơ đồ giới hạn sinh thái (khoảng thuận lợi, chống chịu, điểm gây chết) và ý nghĩa vùng phân bố.'
    ],
    b24: [
      'Trình bày được 6 đặc trưng cơ bản của quần thể sinh vật (nhấn mạnh mật độ, tháp tuổi, kiểu phân bố).',
      'Phân biệt được tăng trưởng chữ J và logistic chữ S (r, K, K/2); vận dụng công thức bắt–đánh dấu–bắt lại.'
    ],
    b25: [
      'Thực hiện được quy trình đặt ô tiêu chuẩn ngẫu nhiên để xác định mật độ và kích thước quần thể ít di chuyển.',
      'Giải thích được nguyên tắc tránh thiên lệch chọn mẫu để giảm sai số thực nghiệm.'
    ],
    b26: [
      'Trình bày được các đặc trưng thành phần loài, cấu trúc không gian và ổ sinh thái của quần xã.',
      'Phân biệt được 7 mối quan hệ sinh thái (+/−/0) và cơ chế khống chế sinh học Lotka–Volterra.'
    ],
    b27: [
      'Thống kê được tên loài, số cá thể, độ phong phú tương đối (pᵢ%) và tầng sống trong quần xã thực địa.',
      'Đánh giá được loài ưu thế và đề xuất biện pháp bảo vệ đa dạng sinh học địa phương.'
    ],
    b28: [
      'Phân tích được cấu trúc hệ sinh thái gồm sinh cảnh và 3 nhóm chức năng (SX, TT, PG).',
      'So sánh được hệ sinh thái tự nhiên và hệ sinh thái nhân tạo về độ đa dạng & khả năng tự điều chỉnh.'
    ],
    b29: [
      'Xây dựng được chuỗi/lưới thức ăn và tính hiệu suất sinh thái theo quy tắc 10%.',
      'Phân biệt 3 loại tháp sinh thái và giải thích hiện tượng khuếch đại sinh học (DDT, thuỷ ngân).'
    ],
    b30: [
      'Phân biệt được diễn thế nguyên sinh và diễn thế thứ sinh về điểm khởi đầu, tốc độ & kết quả.',
      'Giải thích được nguyên nhân bên trong/bên ngoài thúc đẩy diễn thế và ý nghĩa bảo vệ rừng.'
    ],
    b31: [
      'Phân biệt được các khu sinh học trên cạn chủ yếu trong sinh quyển.',
      'Trình bày được chu trình Carbon, Nitơ và tác động của con người (đốt hoá thạch, phú dưỡng hoá).'
    ],
    b32: [
      'Thiết kế được mô hình hệ sinh thái nhân tạo (bể thuỷ sinh/Aquaponics) đủ 4 thành phần cân bằng.',
      'Giải thích được vai trò của khử clo, ánh sáng và vi sinh vật lọc sinh học.'
    ],
    b33: [
      'Phân tích được 3 giải pháp phục hồi sinh thái và phân biệt bảo tồn nguyên vị (In-situ) với chuyển vị (Ex-situ).',
      'Trình bày được 3 cấp độ đa dạng sinh học và 5 mối đe doạ chính (HIPPO).'
    ],
    b34: [
      'Trình bày được 3 trụ cột phát triển bền vững (Kinh tế – Xã hội – Môi trường) và khái niệm dấu chân sinh thái.',
      'Đề xuất được các giải pháp hướng tới Net Zero 2050 và lối sống xanh 3R.'
    ],
    b35: [
      'Xây dựng được đề cương dự án khảo sát thực trạng bảo tồn sinh thái tại địa phương trong 4 tuần.',
      'Thu thập số liệu thực địa và đề xuất giải pháp khả thi, truyền thông lan toả.'
    ]
  };

  // Gợi ý thao tác ngắn cho khung nét đứt Mô hình tương tác
  const SIM_PROMPTS = {
    b01: 'Thử kéo thanh thời gian qua 6 pha, bấm từng chip enzyme (Helicase, Primase, DNA pol III, Ligase) và mở 🔍 Phóng to để xem thí nghiệm Meselson–Stahl.',
    b02: 'Chuyển đổi giữa Phiên mã / Dịch mã và Nhân sơ / Nhân thực; mở 🔍 Phóng to để bật chế độ Polysome, cắt nối Biến thể A/B hoặc chạm đổi 1 base.',
    b03: 'Bật/tắt Lactose (và Glucose mở rộng), quan sát RNA pol bị chặn hay trượt qua Z–Y–A; mở 🔍 Phóng to để thử các đột biến lacI⁻, lacOᶜ và xem đồ thị Curve.',
    b04: 'Chọn lần lượt mẫu HbA, HbS, Đồng nghĩa, Vô nghĩa, Mất 1 nu / Mất 3 nu để so sánh hồng cầu; chuyển sang tab Nguyên nhân & Sửa sai (5-BU, G*, UV/NER).',
    b05: 'Chuyển qua 3 chế độ DNA tái tổ hợp, PCR & Điện di, CRISPR–Cas9; thử tắt Cùng enzyme (EcoRI) để thấy lỗi đầu dính, hoặc mở 🔍 Phóng to để tính 2ⁿ và chạy mẫu gel.',
    b07: 'Kéo thanh thời gian qua 5 mức đóng xoắn (2 nm → 700 nm), bật/tắt 🏷 Nhãn để nhận diện lõi 8 histone, H1, tâm động và đầu mút telomere.',
    b08: 'Chuyển giữa Vườn đậu P→F₂ (chọn Hạt / Hoa & thử cỡ mẫu 10 → 7324 Mendel) và Bảng Punnett (hạt đậu thật ở từng ô 2×2 & 4×4) để thấy tỉ lệ hội tụ.',
    b11: 'Tab Giảm phân & Chéo: chạy 5 bước từ 4 chromatid M1/M2 (xanh ngọc) – P1/P2 (cam) trao đổi chéo chiasma vàng → 4 giao tử khảm 2 màu. Tab Tần số f: kéo thanh f = 0%→50%.',
    b13: 'Chọn lần lượt Bạch tạng, Mù màu (X) và Tật dính ngón (Y), rồi bấm 🧬 Hiện kiểu gene để kiểm chứng quy luật truyền gene qua 3 thế hệ.',
    b15: 'Tab Hoa phấn (Correns): đổi giữa ♀ Xanh × ♂ Trắng, ♀ Trắng × ♂ Xanh và ♀ Đốm × ♂ Xanh. Tab Phả hệ mtDNA: so sánh mẹ bệnh vs bố bệnh.',
    b18: 'Tab Cân bằng H–W: kéo thanh tần số p để xem ô diện tích p²/2pq/q² và đường parabol. Tab Phiêu bạt: so sánh N = 20, 200 và 2000 qua 20 thế hệ.',
    b21: 'Tab Chọn lọc bướm: kéo thanh Độ ô nhiễm (rừng sạch ↔ công nghiệp) và bấm ▶ +1 / ⏩ +5 thế hệ xem đàn bướm & tần số allele. Tab 5 Nhân tố: so sánh đường p(A) và dị hợp Aa.',
    b22: 'Tab Cladogram: chọn từng cặp loài để soi nút tổ tiên chung (MRCA) và bấm 🔄 Xoay nhánh kiểm chứng. Tab Hình thành loài: bước qua B1–B4 ở cả Khác khu địa lí & Đa bội hoá.',
    b24: 'Tab J vs S: kéo thanh r và K xem điểm uốn K/2. Tab Tháp tuổi: so sánh 3 kiểu tháp (Trẻ / Ổn định / Già). Tab Bắt–Đánh dấu: bấm 🎣 Bắt mẫu để kiểm chứng sai số ước tính N̂.',
    b26: 'Tab Thỏ – Cáo: kéo thanh Sinh sản thỏ & Cáo săn mồi để thấy sóng lệch pha Lotka–Volterra. Tab Quan hệ +/−/0: chọn từng quan hệ để xem kí hiệu lợi/hại và ví dụ SGK.',
    b29: 'Tab Tháp năng lượng: kéo thanh Hiệu suất H (5–20%) và đổi E₁ để tính năng lượng còn lại ở bậc 4. Tab Lưới & DDT: bật/tắt 🧪 Nhiễm độc DDT để thấy khuếch đại sinh học.',
    b31: 'Tab Carbon: bật/tắt 🏭 Đốt nhiên liệu hoá thạch để thấy CO₂ tăng vọt & axit hoá đại dương. Tab Nitơ: bật/tắt ⚗️ Bón thừa phân đạm để thấy phú dưỡng hoá.',
    b34: 'Kéo 3 thanh % NL sạch, Trồng rừng và Tiêu dùng xanh 3R — hoặc bấm nhanh Hiện trạng / Net Zero 2050 — để kéo dấu chân sinh thái về ngưỡng ≤ 1,0 Trái Đất.'
  };

  const SIM_TAKEAWAYS = {
    b01: [
      '<strong>Chiều tổng hợp cố định:</strong> DNA polymerase chỉ kéo dài mạch mới theo chiều 5′→3′.',
      '<strong>2 mạch ngược chiều:</strong> Mạch khuôn 3′→5′ tổng hợp liên tục; mạch khuôn 5′→3′ tạo từng đoạn Okazaki.',
      '<strong>Bán bảo toàn:</strong> Mỗi DNA con gồm 1 mạch cũ (xanh ngọc) + 1 mạch mới (xanh dương).'
    ],
    b02: [
      '<strong>Phiên mã (5′→3′):</strong> RNA pol đọc khuôn 3′→5′, bắt cặp A–U, T–A, G–C, C–G (không cần mồi).',
      '<strong>Nhân thực vs Nhân sơ:</strong> Nhân thực cắt intron nối exon + mũ 5′ + poly-A; nhân sơ dịch mã đồng thời.',
      '<strong>Dịch mã E–P–A:</strong> Lặp 3 nhịp/codon; tại UAA/UAG/UGA có yếu tố giải phóng (RF) cắt chuỗi.'
    ],
    b03: [
      '<strong>Không có lactose:</strong> Protein ức chế R bám chặt vùng O → chặn RNA pol → operon TẮT (0%).',
      '<strong>Có lactose:</strong> Allolactose bất hoạt R → O mở → tạo 1 mRNA polycistronic (Z–Y–A).',
      '<strong>Đột biến điển hình:</strong> lacI⁻ hoặc lacOᶜ → luôn MỞ; lacIˢ (siêu ức chế) → luôn TẮT.'
    ],
    b04: [
      '<strong>Đột biến điểm:</strong> Thay thế giữ nguyên chiều dài L; mất/thêm 1 cặp làm L đổi ±3,4 Å và dịch khung.',
      '<strong>Kiểu hình HBB:</strong> Chỉ HbS (Glu6Val) gây hồng cầu hình liềm; vô nghĩa/lệch khung gây β-thalassemia.',
      '<strong>Cơ chế phát sinh:</strong> 5-BU qua 3 lần tái bản (A–T→G–C); G* hỗ biến; UV tạo dimer T=T sửa bởi NER.'
    ],
    b05: [
      '<strong>DNA tái tổ hợp:</strong> Cắt plasmid & gene đích bằng CÙNG restrictase (EcoRI) → đầu dính AATT khớp nhau.',
      '<strong>PCR & Điện di:</strong> N = N₀·2ⁿ qua 94°C–55°C–72°C; DNA (−) chạy về (+), mảnh ngắn đi xa nhất.',
      '<strong>CRISPR–Cas9:</strong> sgRNA định vị cạnh PAM (5′-NGG-3′); NHEJ dễ tắt gene, HDR sửa chính xác theo khuôn.'
    ],
    b07: [
      '<strong>Nucleosome (10 nm):</strong> Lõi 8 histone (H2A, H2B, H3, H4 × 2) + ~147 cặp nu DNA quấn quanh.',
      '<strong>Kì giữa cực đại:</strong> Chromatid dày ~700 nm (cặp NST kép ~1400 nm), dễ đếm bộ NST.',
      '<strong>Tâm động & Telomere:</strong> Tâm động gắn thoi phân bào; telomere bảo vệ hai đầu mút.'
    ],
    b08: [
      '<strong>Quy luật phân li:</strong> Aa × Aa → KG 1:2:1, KH 3 trội : 1 lặn; lai phân tích Aa × aa → 1:1.',
      '<strong>Phân li độc lập:</strong> AaBb × AaBb → 16 tổ hợp (9:3:3:1), tỉ lệ chung bằng tích từng cặp.',
      '<strong>Sai số mẫu nhỏ:</strong> Cỡ mẫu càng lớn (100 → 10 000 cây), thực nghiệm càng sát lí thuyết.'
    ],
    b11: [
      '<strong>f = 0% (Liên kết hoàn toàn):</strong> Chỉ cho 2 loại giao tử liên kết (mỗi loại 50%).',
      '<strong>0 < f ≤ 50%:</strong> Giao tử liên kết = (1−f)/2; giao tử hoán vị = f/2.',
      '<strong>Bản đồ di truyền:</strong> Khoảng cách giữa 2 gene tính bằng cM = f(%).'
    ],
    b13: [
      '<strong>Bước 1 (Trội/Lặn):</strong> Bố mẹ lành sinh con bệnh ⇒ allele lặn; bố mẹ bệnh sinh con lành ⇒ allele trội.',
      '<strong>Bước 2 (Thường/X/Y):</strong> Mẹ bệnh có con trai lành ⇒ loại lặn trên X; truyền thẳng bố→con trai ⇒ trên Y.',
      '<strong>Ý nghĩa:</strong> Tính xác suất sinh con mang bệnh để tư vấn di truyền và sàng lọc trước sinh.'
    ],
    b15: [
      '<strong>Vị trí gene:</strong> DNA vòng kép trong ti thể (động/thực vật) và lục lạp (thực vật).',
      '<strong>Lai thuận – nghịch khác nhau:</strong> Con F₁ luôn mang kiểu hình của cây mẹ (trứng truyền tế bào chất).',
      '<strong>Ứng dụng mtDNA:</strong> Truy vết nguồn gốc theo dòng mẹ và tư vấn phòng bệnh ti thể.'
    ],
    b18: [
      '<strong>Cân bằng H–W:</strong> p² AA + 2pq Aa + q² aa = 1; dị hợp 2pq đạt cực đại 50% khi p = q = 0,5.',
      '<strong>Tự thụ phấn:</strong> Tần số allele giữ nguyên, tỉ lệ dị hợp Aa giảm một nửa sau mỗi thế hệ.',
      '<strong>Phiêu bạt di truyền:</strong> Quần thể nhỏ (N = 20) dao động mạnh nhất, dễ mất hoặc cố định allele.'
    ],
    b21: [
      '<strong>Đơn vị tiến hoá:</strong> Quần thể (có vốn gene biến đổi tần số allele qua các thế hệ).',
      '<strong>Chỉ CLTN có hướng:</strong> Tác động trực tiếp lên kiểu hình, gián tiếp đổi tần số allele.',
      '<strong>GP không ngẫu nhiên:</strong> Không đổi p, q — chỉ giảm dị hợp Aa và tăng đồng hợp AA, aa.'
    ],
    b22: [
      '<strong>Đọc Cladogram đúng:</strong> Xét vị trí nút tổ tiên chung (MRCA) gần ngọn nhất, KHÔNG đọc khoảng cách ngang.',
      '<strong>Khác khu địa lí:</strong> Phổ biến nhất ở động vật; rào cản ngăn dòng gene để tích luỹ khác biệt.',
      '<strong>Đa bội hoá:</strong> Hình thành loài nhanh nhất ở thực vật (ví dụ lúa mì lục bội 6n).'
    ],
    b24: [
      '<strong>Tăng trưởng chữ S:</strong> Bị giới hạn bởi sức chứa K; tốc độ tăng nhanh nhất tại N = K/2.',
      '<strong>Tháp tuổi:</strong> Đáy rộng = đang phát triển; đáy đều = ổn định; đáy hẹp = suy thoái.',
      '<strong>Lincoln–Petersen:</strong> N̂ = (M × n) / m (lưu ý dấu không làm thay đổi tỉ lệ sống sót).'
    ],
    b26: [
      '<strong>Lotka–Volterra:</strong> Đỉnh vật ăn thịt (Cáo) luôn chậm pha sau đỉnh con mồi (Thỏ).',
      '<strong>Nhóm hỗ trợ:</strong> Cộng sinh (+/+ bắt buộc), Hợp tác (+/+ tự do), Hội sinh (+/0).',
      '<strong>Ổ sinh thái:</strong> Ít trùng lặp ⇒ giảm cạnh tranh khác loài, tăng bền vững quần xã.'
    ],
    b29: [
      '<strong>Quy tắc 10%:</strong> Mỗi bậc mất ~90% năng lượng qua nhiệt hô hấp, chỉ ~10% sang bậc kế tiếp.',
      '<strong>Tháp năng lượng:</strong> LUÔN chuẩn (đáy rộng, đỉnh nhọn) trong mọi hệ sinh thái.',
      '<strong>Tích tụ sinh học:</strong> Chất độc bền (DDT, Hg) tăng mạnh nồng độ ở bậc dinh dưỡng cao.'
    ],
    b31: [
      '<strong>Carbon:</strong> Quang hợp lấy CO₂; đốt nhiên liệu hoá thạch phá vỡ cân bằng gây nóng lên toàn cầu.',
      '<strong>Nitơ:</strong> Cây dùng NH₄⁺ & NO₃⁻ nhờ cố định đạm; phản nitrat trả N₂ về khí quyển.',
      '<strong>Phú dưỡng hoá:</strong> Bón thừa phân đạm/lân làm tảo nở hoa, cạn kiệt O₂ trong nước.'
    ],
    b34: [
      '<strong>3 trụ cột:</strong> Kinh tế – Xã hội – Môi trường phải phát triển hài hoà.',
      '<strong>Ngưỡng 1,0 Trái Đất:</strong> Dấu chân sinh thái ≤ sức chịu tải sinh học mới bền vững.',
      '<strong>Net Zero 2050:</strong> Việt Nam cam kết chuyển dịch sang điện sạch, giữ rừng & kinh tế tuần hoàn.'
    ]
  };

  function hasBlockData(pg, b) {
    const d = pg.deep;
    if (!d) return false;
    if (b === 'yccd') return !!((LESSON_YCCD[pg.meta.id] && LESSON_YCCD[pg.meta.id].length) || d.core);
    if (b === 'intro') return !!d.intro;
    if (b === 'sec1') return !!d.sec1;
    if (b === 'sec2') return !!d.sec2;
    if (b === 'sec3') return !!d.sec3;
    if (b === 'core') return !!d.core;
    if (b === 'svg') return typeof d.svgFn === 'function';
    if (b === 'table') return !!d.table;
    if (b === 'formula') return !!d.formula;
    if (b === 'example') return !!d.example;
    if (b === 'dyk') return !!d.didYouKnow;
    if (b === 'life') return !!d.life;
    if (b === 'checks') return Array.isArray(d.checks) && d.checks.length > 0;
    if (b === 'practice') return true;
    return false;
  }

  function safeBlocks(pg, desired) {
    return desired.filter(b => hasBlockData(pg, b));
  }

  let returnCtx = null;
  let chapterReturnCtx = null;
  let pagesCache = null;
  let overlayEl = null;
  let touchStartX = null;

  const state = {
    view: 'shelf', // 'shelf' | 'toc' | 'reader'
    tocMode: 'grid', // 'grid' | 'print'
    partFilter: 'all',
    spreadIdx: 0,
    zoom: 100,
    sfxOn: true,
    drawerOpen: false,
    flipDir: null,
    qcAnswers: {},
    onOpenTopic: null
  };

  function esc(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function loadSfx() {
    try { return localStorage.getItem(SFX_KEY) !== '0'; } catch (e) { return true; }
  }
  function saveSfx(v) {
    state.sfxOn = !!v;
    try { localStorage.setItem(SFX_KEY, state.sfxOn ? '1' : '0'); } catch (e) {}
  }
  function maybeFlipSfx() {
    if (state.sfxOn && window.APP_THEMES && window.APP_THEMES.playPageFlip) {
      window.APP_THEMES.playPageFlip();
    }
  }

  function getCoverSvg(grade) {
    if (grade === 10) {
      return `<svg viewBox="0 0 220 310" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <circle cx="150" cy="148" r="68" fill="rgba(125,211,252,0.12)" stroke="rgba(186,230,253,0.45)" stroke-width="2"/>
        <circle cx="150" cy="148" r="46" fill="rgba(56,189,248,0.1)" stroke="rgba(186,230,253,0.35)" stroke-width="1.5" stroke-dasharray="5,4"/>
        <circle cx="150" cy="148" r="20" fill="rgba(253,224,71,0.22)" stroke="rgba(253,224,71,0.65)" stroke-width="1.5"/>
        <circle cx="116" cy="118" r="7" fill="rgba(255,255,255,0.3)"/>
        <ellipse cx="178" cy="184" rx="14" ry="8" transform="rotate(-25 178 184)" fill="rgba(167,243,208,0.35)"/>
      </svg>`;
    }
    if (grade === 11) {
      return `<svg viewBox="0 0 220 310" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <path d="M168 68 C110 105, 86 175, 118 242 C174 212, 198 142, 168 68Z" fill="rgba(94,234,212,0.14)" stroke="rgba(153,246,228,0.45)" stroke-width="2"/>
        <path d="M166 74 L120 236" stroke="rgba(153,246,228,0.55)" stroke-width="2"/>
        <path d="M148 118 L174 110 M142 146 L176 138 M134 176 L168 168 M128 204 L154 198" stroke="rgba(153,246,228,0.36)" stroke-width="1.5"/>
        <circle cx="102" cy="96" r="18" fill="rgba(253,224,71,0.1)"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 220 310" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
      <path d="M128 26 C188 64, 72 108, 134 148 C196 188, 78 232, 140 282" stroke="rgba(253,224,71,0.68)" stroke-width="3.2" fill="none"/>
      <path d="M166 26 C106 64, 212 108, 150 148 C88 188, 206 232, 144 282" stroke="rgba(134,239,172,0.68)" stroke-width="3.2" fill="none"/>
      <g stroke="rgba(254,243,199,0.48)" stroke-width="1.8">
        <line x1="138" y1="48" x2="158" y2="48"/>
        <line x1="130" y1="76" x2="164" y2="76"/>
        <line x1="116" y1="104" x2="176" y2="104"/>
        <line x1="128" y1="132" x2="156" y2="132"/>
        <line x1="118" y1="168" x2="174" y2="168"/>
        <line x1="126" y1="196" x2="166" y2="196"/>
        <line x1="120" y1="224" x2="172" y2="224"/>
        <line x1="132" y1="252" x2="156" y2="252"/>
      </g>
      <circle cx="144" cy="148" r="78" fill="none" stroke="rgba(253,224,71,0.16)" stroke-width="1.4" stroke-dasharray="4,4"/>
    </svg>`;
  }

  function chunk(arr, size) {
    const out = [];
    for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
    return out;
  }

  function chunkEven(arr, maxPerPage) {
    if (!arr.length) return [];
    const nPages = Math.ceil(arr.length / maxPerPage);
    const out = [];
    let idx = 0;
    for (let p = 0; p < nPages; p++) {
      const sz = Math.ceil((arr.length - idx) / (nPages - p));
      out.push(arr.slice(idx, idx + sz));
      idx += sz;
    }
    return out;
  }

  // Gom toàn bộ câu hỏi 4 dạng thức của các bài trong 1 chương thành "Ôn tập Chương" (chia đều không tạo trang mồ côi!)
  function buildChapterReviewPages(ch, lessonIds, topicId, opts = {}) {
    const qzMod = QUIZZES();
    if (!qzMod) return [];
    const mcqs = [];
    const tfs = [];
    const shorts = [];
    const essays = [];

    lessonIds.forEach(lid => {
      const qz = qzMod.getQuiz(lid);
      if (!qz) return;
      const bNum = Number(lid.replace(/\D+/g, '')) || 1;
      (qz.mcq || []).forEach((it, idx) => mcqs.push({ ...it, src: `Bài ${bNum}`, key: `rev-${lid}-m-${idx}` }));
      if (qz.tf) {
        (Array.isArray(qz.tf) ? qz.tf : [qz.tf]).forEach((tfObj, tfi) => {
          tfs.push({ ...tfObj, src: `Bài ${bNum}`, keyPrefix: `rev-${lid}-tf${tfi ? '-' + tfi : ''}` });
        });
      }
      (qz.short || []).forEach((it, idx) => shorts.push({ ...it, src: `Bài ${bNum}`, key: `rev-${lid}-s-${idx}` }));
      (qz.essay || []).forEach((it, idx) => essays.push({ ...it, src: `Bài ${bNum}`, key: `rev-${lid}-e-${idx}` }));
    });
    if (!mcqs.length && !tfs.length) return [];

    const pages = [];
    const stats = { mcq: mcqs.length, tf: tfs.length, short: shorts.length, essay: essays.length };
    const mcqPer = opts.mcqPer || 5;
    const tfPer = opts.tfPer || 3;
    const shPer = opts.shPer || 7;
    const esPer = opts.esPer || 10;

    let running = 0;
    chunkEven(mcqs, mcqPer).forEach((items, ci) => {
      pages.push({
        id: `rev-${ch.id}-mcq-${ci}`,
        groupKey: `rev-${ch.id}`,
        lessonNum: `rev-${ch.id}`,
        ch: ch.id,
        label: `Ôn tập ${ch.code} • Phần I`,
        kind: 'rev-mcq',
        isFirst: ci === 0,
        chObj: ch,
        stats,
        topicId,
        partTitle: 'Phần I • Trắc nghiệm nhiều lựa chọn',
        startIdx: running,
        items
      });
      running += items.length;
    });

    running = 0;
    chunkEven(tfs, tfPer).forEach((items, ci) => {
      pages.push({
        id: `rev-${ch.id}-tf-${ci}`,
        groupKey: `rev-${ch.id}`,
        lessonNum: `rev-${ch.id}`,
        ch: ch.id,
        label: `Ôn tập ${ch.code} • Phần II`,
        kind: 'rev-tf',
        chObj: ch,
        topicId,
        partTitle: 'Phần II • Trắc nghiệm Đúng / Sai',
        startIdx: running,
        items
      });
      running += items.length;
    });

    running = 0;
    chunkEven(shorts, shPer).forEach((items, ci) => {
      pages.push({
        id: `rev-${ch.id}-sh-${ci}`,
        groupKey: `rev-${ch.id}`,
        lessonNum: `rev-${ch.id}`,
        ch: ch.id,
        label: `Ôn tập ${ch.code} • Phần III`,
        kind: 'rev-short',
        chObj: ch,
        topicId,
        partTitle: 'Phần III • Trả lời ngắn',
        startIdx: running,
        items
      });
      running += items.length;
    });

    running = 0;
    chunkEven(essays, esPer).forEach((items, ci, arr) => {
      pages.push({
        id: `rev-${ch.id}-es-${ci}`,
        groupKey: `rev-${ch.id}`,
        lessonNum: `rev-${ch.id}`,
        ch: ch.id,
        label: `Ôn tập ${ch.code} • Phần IV`,
        kind: 'rev-essay',
        chObj: ch,
        topicId,
        partTitle: 'Phần IV • Tự luận',
        startIdx: running,
        isLast: ci === arr.length - 1,
        items
      });
      running += items.length;
    });

    return pages;
  }

  // Xây dựng luồng trang đơn LINH HOẠT theo đúng dung lượng kiến thức từng bài (KHÔNG ép cứng 8 trang!)
  function buildPages() {
    if (pagesCache) return pagesCache;
    const { CHAPTERS, LESSONS_LIST, GLOSSARY_TERMS } = TOC();
    const DEEP = { ...(P4().DEEP || {}), ...(P5().DEEP || {}), ...(P6().DEEP || {}) };
    const pages = [];

    // 2 trang đầu: Bìa trong & Hướng dẫn đọc
    pages.push({ id: 'cover-l', groupKey: 'cover', lessonNum: 0, ch: 'intro', label: 'Bìa trong', kind: 'cover-l' });
    pages.push({ id: 'cover-r', groupKey: 'cover', lessonNum: 0, ch: 'intro', label: 'Hướng dẫn đọc', kind: 'cover-r' });

    CHAPTERS.forEach(ch => {
      const chLessons = LESSONS_LIST.filter(l => l.ch === ch.id);

      chLessons.forEach(meta => {
        const deep = DEEP[meta.id];
        const base = { groupKey: meta.id, lessonNum: meta.num, ch: ch.id, meta, chObj: ch, deep };

        // --- Chương I (Bài 1 → 6): phân trang theo ĐÚNG dung lượng thực SGK + cân đối chiều cao 600–680px ---
        if (meta.id === 'b01' && deep) {
          // Bài 1 (3 trang): hero ~580 | sim+takeaways ~580 | cont ~610
          pages.push({ ...base, id: 'b01-p1', label: `Bài 1: ${meta.title}`, kind: 'hero', blocks: safeBlocks(base, ['yccd', 'intro', 'sec1', 'dyk']) });
          pages.push({ ...base, id: 'b01-p2', label: `Bài 1 • Mô phỏng`, kind: 'sim', simExtras: ['prompt', 'takeaways'] });
          pages.push({ ...base, id: 'b01-p3', label: `Bài 1 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['sec2', 'table', 'formula', 'example', 'life', 'practice']) });
        } else if (meta.id === 'b02' && deep) {
          // Bài 2 (5 trang): mọi trang đều có nội dung thật & cân đối 580–640px!
          pages.push({ ...base, id: 'b02-p1', label: `Bài 2: ${meta.title}`, kind: 'hero', blocks: safeBlocks(base, ['yccd', 'intro', 'sec1', 'core']) });
          pages.push({ ...base, id: 'b02-p2', label: `Bài 2 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['sec2', 'table', 'formula']) });
          pages.push({ ...base, id: 'b02-p3', label: `Bài 2 • Mô phỏng`, kind: 'sim', simExtras: ['prompt', 'takeaways'] });
          pages.push({ ...base, id: 'b02-p4', label: `Bài 2 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['sec3', 'dyk', 'life']) });
          pages.push({ ...base, id: 'b02-p5', label: `Bài 2 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['checks', 'example', 'practice']) });
        } else if (meta.id === 'b03' && deep) {
          // Bài 3 (3 trang): đẩy table xuống dưới sim để cả 3 trang đều cân đối ~590–640px
          pages.push({ ...base, id: 'b03-p1', label: `Bài 3: ${meta.title}`, kind: 'hero', blocks: safeBlocks(base, ['yccd', 'sec1', 'core', 'dyk']) });
          pages.push({ ...base, id: 'b03-p2', label: `Bài 3 • Mô phỏng`, kind: 'sim', simExtras: ['prompt', 'table'] });
          pages.push({ ...base, id: 'b03-p3', label: `Bài 3 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['sec2', 'sec3', 'formula', 'example', 'life', 'practice']) });
        } else if (meta.id === 'b04' && deep) {
          // Bài 4 (3 trang): đẩy table xuống dưới sim để trang sim & cont ngang chiều cao ~600–640px
          pages.push({ ...base, id: 'b04-p1', label: `Bài 4: ${meta.title}`, kind: 'hero', blocks: safeBlocks(base, ['yccd', 'sec1', 'core', 'dyk']) });
          pages.push({ ...base, id: 'b04-p2', label: `Bài 4 • Mô phỏng`, kind: 'sim', simExtras: ['prompt', 'table'] });
          pages.push({ ...base, id: 'b04-p3', label: `Bài 4 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['sec2', 'sec3', 'formula', 'example', 'life', 'practice']) });
        } else if (meta.id === 'b05' && deep) {
          // Bài 5 (4 trang): cân đối 2 cặp trang ~590–650px
          pages.push({ ...base, id: 'b05-p1', label: `Bài 5: ${meta.title}`, kind: 'hero', blocks: safeBlocks(base, ['yccd', 'intro', 'sec1', 'dyk']) });
          pages.push({ ...base, id: 'b05-p2', label: `Bài 5 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['sec2', 'sec3', 'core']) });
          pages.push({ ...base, id: 'b05-p3', label: `Bài 5 • Mô phỏng`, kind: 'sim', simExtras: ['prompt', 'takeaways'] });
          pages.push({ ...base, id: 'b05-p4', label: `Bài 5 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['table', 'formula', 'example', 'life', 'practice']) });
        } else if (meta.id === 'b07' && deep) {
          // Bài 7 (Cấu trúc NST) → 3 trang
          pages.push({ ...base, id: 'b07-p1', label: `Bài 7: ${meta.title}`, kind: 'hero', blocks: safeBlocks(base, ['yccd', 'intro', 'sec1', 'dyk']) });
          pages.push({ ...base, id: 'b07-p2', label: `Bài 7 • Mô phỏng`, kind: 'sim', simExtras: ['prompt', 'table'] });
          pages.push({ ...base, id: 'b07-p3', label: `Bài 7 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['sec2', 'formula', 'example', 'life', 'checks', 'practice']) });
        } else if (meta.id === 'b08' && deep) {
          // Bài 8 (Mendel) → 4 trang cân đối (delta < 11% trên cả 2 cặp!)
          pages.push({ ...base, id: 'b08-p1', label: `Bài 8: ${meta.title}`, kind: 'hero', blocks: safeBlocks(base, ['yccd', 'intro', 'sec1', 'dyk']) });
          pages.push({ ...base, id: 'b08-p2', label: `Bài 8 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['sec2', 'sec3', 'table', 'core']) });
          pages.push({ ...base, id: 'b08-p3', label: `Bài 8 • Mô phỏng`, kind: 'sim', simExtras: ['prompt', 'takeaways'] });
          pages.push({ ...base, id: 'b08-p4', label: `Bài 8 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['formula', 'example', 'life', 'checks', 'practice']) });
        } else if ((meta.id === 'b09' || meta.id === 'b10') && deep) {
          // Bài 9 & 10 → 2 trang cân đối
          pages.push({ ...base, id: `${meta.id}-p1`, label: `Bài ${meta.num}: ${meta.title}`, kind: 'hero', blocks: safeBlocks(base, ['yccd', 'intro', 'sec1', 'dyk', 'life']) });
          pages.push({ ...base, id: `${meta.id}-p2`, label: `Bài ${meta.num} (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['sec2', 'table', 'formula', 'example', 'checks', 'practice']) });
        } else if (meta.id === 'b11' && deep) {
          // Bài 11 (Liên kết & Hoán vị) → 4 trang cân đối (delta < 6%!)
          pages.push({ ...base, id: 'b11-p1', label: `Bài 11: ${meta.title}`, kind: 'hero', blocks: safeBlocks(base, ['yccd', 'intro', 'sec1', 'dyk']) });
          pages.push({ ...base, id: 'b11-p2', label: `Bài 11 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['sec2', 'sec3', 'table', 'core']) });
          pages.push({ ...base, id: 'b11-p3', label: `Bài 11 • Mô phỏng`, kind: 'sim', simExtras: ['prompt', 'takeaways'] });
          pages.push({ ...base, id: 'b11-p4', label: `Bài 11 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['formula', 'example', 'life', 'checks', 'practice']) });
        } else if (meta.id === 'b12' && deep) {
          // Bài 12 (Đột biến NST) → 3 trang
          pages.push({ ...base, id: 'b12-p1', label: `Bài 12: ${meta.title}`, kind: 'hero', blocks: safeBlocks(base, ['yccd', 'intro', 'sec1', 'dyk']) });
          pages.push({ ...base, id: 'b12-p2', label: `Bài 12 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['sec2', 'svg', 'table']) });
          pages.push({ ...base, id: 'b12-p3', label: `Bài 12 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['sec3', 'formula', 'example', 'life', 'checks', 'practice']) });
        } else if (meta.id === 'b13' && deep) {
          // Bài 13 (DT người & Phả hệ) → 4 trang cân đối
          pages.push({ ...base, id: 'b13-p1', label: `Bài 13: ${meta.title}`, kind: 'hero', blocks: safeBlocks(base, ['yccd', 'intro', 'sec1']) });
          pages.push({ ...base, id: 'b13-p2', label: `Bài 13 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['sec2', 'sec3', 'table', 'core']) });
          pages.push({ ...base, id: 'b13-p3', label: `Bài 13 • Mô phỏng`, kind: 'sim', simExtras: ['prompt', 'takeaways'] });
          pages.push({ ...base, id: 'b13-p4', label: `Bài 13 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['dyk', 'formula', 'example', 'life', 'checks', 'practice']) });
        } else if (meta.id === 'b15' && deep) {
          // Bài 15 (DT ngoài nhân) → 3 trang cân đối (delta <= 13%)
          pages.push({ ...base, id: 'b15-p1', label: `Bài 15: ${meta.title}`, kind: 'hero', blocks: safeBlocks(base, ['yccd', 'intro', 'sec1', 'sec3', 'dyk']) });
          pages.push({ ...base, id: 'b15-p2', label: `Bài 15 • Mô phỏng`, kind: 'sim', simExtras: ['prompt', 'takeaways', 'table'] });
          pages.push({ ...base, id: 'b15-p3', label: `Bài 15 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['sec2', 'formula', 'example', 'life', 'checks', 'practice']) });
        } else if (meta.id === 'b16' && deep) {
          // Bài 16 (Tương tác KG–MT) → 2 trang cân đối
          pages.push({ ...base, id: 'b16-p1', label: `Bài 16: ${meta.title}`, kind: 'hero', blocks: safeBlocks(base, ['yccd', 'sec1', 'sec2', 'dyk']) });
          pages.push({ ...base, id: 'b16-p2', label: `Bài 16 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['sec3', 'table', 'formula', 'example', 'life', 'checks', 'practice']) });
        } else if (meta.id === 'b18' && deep) {
          // Bài 18 (DT quần thể / Hardy–Weinberg) → 3 trang cân đối (delta <= 11%)
          pages.push({ ...base, id: 'b18-p1', label: `Bài 18: ${meta.title}`, kind: 'hero', blocks: safeBlocks(base, ['yccd', 'intro', 'sec1', 'sec3', 'dyk']) });
          pages.push({ ...base, id: 'b18-p2', label: `Bài 18 • Mô phỏng`, kind: 'sim', simExtras: ['prompt', 'takeaways', 'table'] });
          pages.push({ ...base, id: 'b18-p3', label: `Bài 18 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['sec2', 'formula', 'example', 'life', 'checks', 'practice']) });
        } else if (meta.id === 'b19' && deep) {
          // Bài 19 (Bằng chứng tiến hoá) → 3 trang cân đối
          pages.push({ ...base, id: 'b19-p1', label: `Bài 19: ${meta.title}`, kind: 'hero', blocks: safeBlocks(base, ['yccd', 'intro', 'sec1', 'dyk']) });
          pages.push({ ...base, id: 'b19-p2', label: `Bài 19 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['sec2', 'svg', 'table']) });
          pages.push({ ...base, id: 'b19-p3', label: `Bài 19 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['sec3', 'formula', 'example', 'life', 'checks', 'practice']) });
        } else if (meta.id === 'b20' && deep) {
          // Bài 20 (Darwin) → 3 trang cân đối
          pages.push({ ...base, id: 'b20-p1', label: `Bài 20: ${meta.title}`, kind: 'hero', blocks: safeBlocks(base, ['yccd', 'intro', 'sec1', 'dyk']) });
          pages.push({ ...base, id: 'b20-p2', label: `Bài 20 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['sec2', 'svg', 'table']) });
          pages.push({ ...base, id: 'b20-p3', label: `Bài 20 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['sec3', 'formula', 'example', 'life', 'checks', 'practice']) });
        } else if (meta.id === 'b21' && deep) {
          // Bài 21 (Thuyết tiến hoá tổng hợp) → 4 trang cân đối + Mô phỏng CLTN & 5 nhân tố
          pages.push({ ...base, id: 'b21-p1', label: `Bài 21: ${meta.title}`, kind: 'hero', blocks: safeBlocks(base, ['yccd', 'intro', 'sec1', 'dyk']) });
          pages.push({ ...base, id: 'b21-p2', label: `Bài 21 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['sec2', 'sec3', 'core']) });
          pages.push({ ...base, id: 'b21-p3', label: `Bài 21 • Mô phỏng`, kind: 'sim', simExtras: ['prompt', 'takeaways', 'table'] });
          pages.push({ ...base, id: 'b21-p4', label: `Bài 21 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['formula', 'example', 'life', 'checks', 'practice']) });
        } else if (meta.id === 'b22' && deep) {
          // Bài 22 (Tiến hoá lớn & Cladogram) → 3 trang cân đối + Mô phỏng Cladogram & Hình thành loài
          pages.push({ ...base, id: 'b22-p1', label: `Bài 22: ${meta.title}`, kind: 'hero', blocks: safeBlocks(base, ['yccd', 'intro', 'sec1', 'sec2', 'dyk']) });
          pages.push({ ...base, id: 'b22-p2', label: `Bài 22 • Mô phỏng`, kind: 'sim', simExtras: ['prompt', 'takeaways', 'table'] });
          pages.push({ ...base, id: 'b22-p3', label: `Bài 22 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['sec3', 'formula', 'example', 'life', 'checks', 'practice']) });
        } else if (meta.id === 'b23' && deep) {
          // Bài 23 (Môi trường & nhân tố sinh thái) → 3 trang cân đối + SVG Giới hạn sinh thái
          pages.push({ ...base, id: 'b23-p1', label: `Bài 23: ${meta.title}`, kind: 'hero', blocks: safeBlocks(base, ['yccd', 'intro', 'sec1', 'dyk']) });
          pages.push({ ...base, id: 'b23-p2', label: `Bài 23 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['sec2', 'svg', 'table']) });
          pages.push({ ...base, id: 'b23-p3', label: `Bài 23 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['sec3', 'formula', 'example', 'life', 'checks', 'practice']) });
        } else if (meta.id === 'b24' && deep) {
          // Bài 24 (Sinh thái học quần thể) → 4 trang cân đối + Mô phỏng 3 tab J/S, Tháp tuổi, Bắt–Đánh dấu
          pages.push({ ...base, id: 'b24-p1', label: `Bài 24: ${meta.title}`, kind: 'hero', blocks: safeBlocks(base, ['yccd', 'intro', 'sec1', 'dyk']) });
          pages.push({ ...base, id: 'b24-p2', label: `Bài 24 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['sec2', 'sec3', 'core']) });
          pages.push({ ...base, id: 'b24-p3', label: `Bài 24 • Mô phỏng`, kind: 'sim', simExtras: ['prompt', 'takeaways', 'table'] });
          pages.push({ ...base, id: 'b24-p4', label: `Bài 24 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['formula', 'example', 'life', 'checks', 'practice']) });
        } else if (meta.id === 'b26' && deep) {
          pages.push({ ...base, id: 'b26-p1', label: `Bài 26: ${meta.title}`, kind: 'hero', blocks: safeBlocks(base, ['yccd', 'intro', 'sec1', 'dyk']) });
          pages.push({ ...base, id: 'b26-p2', label: `Bài 26 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['sec2', 'sec3', 'core']) });
          pages.push({ ...base, id: 'b26-p3', label: `Bài 26 • Mô phỏng`, kind: 'sim', simExtras: ['prompt', 'takeaways', 'table'] });
          pages.push({ ...base, id: 'b26-p4', label: `Bài 26 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['formula', 'example', 'life', 'checks', 'practice']) });
        } else if (meta.id === 'b28' && deep) {
          pages.push({ ...base, id: 'b28-p1', label: `Bài 28: ${meta.title}`, kind: 'hero', blocks: safeBlocks(base, ['yccd', 'intro', 'sec1', 'dyk']) });
          pages.push({ ...base, id: 'b28-p2', label: `Bài 28 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['sec2', 'svg', 'table']) });
          pages.push({ ...base, id: 'b28-p3', label: `Bài 28 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['sec3', 'formula', 'example', 'life', 'checks', 'practice']) });
        } else if (meta.id === 'b29' && deep) {
          pages.push({ ...base, id: 'b29-p1', label: `Bài 29: ${meta.title}`, kind: 'hero', blocks: safeBlocks(base, ['yccd', 'intro', 'sec1', 'dyk']) });
          pages.push({ ...base, id: 'b29-p2', label: `Bài 29 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['sec2', 'sec3', 'core']) });
          pages.push({ ...base, id: 'b29-p3', label: `Bài 29 • Mô phỏng`, kind: 'sim', simExtras: ['prompt', 'takeaways', 'table'] });
          pages.push({ ...base, id: 'b29-p4', label: `Bài 29 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['formula', 'example', 'life', 'checks', 'practice']) });
        } else if (meta.id === 'b30' && deep) {
          pages.push({ ...base, id: 'b30-p1', label: `Bài 30: ${meta.title}`, kind: 'hero', blocks: safeBlocks(base, ['yccd', 'intro', 'sec1', 'dyk']) });
          pages.push({ ...base, id: 'b30-p2', label: `Bài 30 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['sec2', 'svg', 'table']) });
          pages.push({ ...base, id: 'b30-p3', label: `Bài 30 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['sec3', 'formula', 'example', 'life', 'checks', 'practice']) });
        } else if (meta.id === 'b31' && deep) {
          pages.push({ ...base, id: 'b31-p1', label: `Bài 31: ${meta.title}`, kind: 'hero', blocks: safeBlocks(base, ['yccd', 'intro', 'sec1', 'dyk']) });
          pages.push({ ...base, id: 'b31-p2', label: `Bài 31 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['sec2', 'sec3', 'core']) });
          pages.push({ ...base, id: 'b31-p3', label: `Bài 31 • Mô phỏng`, kind: 'sim', simExtras: ['prompt', 'takeaways', 'table'] });
          pages.push({ ...base, id: 'b31-p4', label: `Bài 31 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['formula', 'example', 'life', 'checks', 'practice']) });
        } else if (meta.id === 'b33' && deep) {
          pages.push({ ...base, id: 'b33-p1', label: `Bài 33: ${meta.title}`, kind: 'hero', blocks: safeBlocks(base, ['yccd', 'intro', 'sec1', 'dyk']) });
          pages.push({ ...base, id: 'b33-p2', label: `Bài 33 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['sec2', 'svg', 'table']) });
          pages.push({ ...base, id: 'b33-p3', label: `Bài 33 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['sec3', 'formula', 'example', 'life', 'checks', 'practice']) });
        } else if (meta.id === 'b34' && deep) {
          pages.push({ ...base, id: 'b34-p1', label: `Bài 34: ${meta.title}`, kind: 'hero', blocks: safeBlocks(base, ['yccd', 'intro', 'sec1', 'dyk']) });
          pages.push({ ...base, id: 'b34-p2', label: `Bài 34 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['sec2', 'sec3', 'svg', 'core']) });
          pages.push({ ...base, id: 'b34-p3', label: `Bài 34 • Mô phỏng`, kind: 'sim', simExtras: ['prompt', 'takeaways', 'table'] });
          pages.push({ ...base, id: 'b34-p4', label: `Bài 34 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['formula', 'example', 'life', 'checks', 'practice']) });
        } else if (meta.id === 'b35' && deep) {
          pages.push({ ...base, id: 'b35-p1', label: `Bài 35: ${meta.title}`, kind: 'hero', blocks: safeBlocks(base, ['yccd', 'sec1', 'sec2', 'dyk']) });
          pages.push({ ...base, id: 'b35-p2', label: `Bài 35 (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['table', 'formula', 'example', 'life', 'checks', 'practice']) });
        } else if (deep && meta.isLab) {
          // Bài thực hành (b06, b14, b17) → 2 trang cân đối ~640–680px/trang
          pages.push({ ...base, id: `${meta.id}-p1`, label: `Bài ${meta.num}: ${meta.title}`, kind: 'hero', blocks: safeBlocks(base, ['yccd', 'sec1', 'sec2', 'dyk']) });
          pages.push({ ...base, id: `${meta.id}-p2`, label: `Bài ${meta.num} (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['table', 'formula', 'example', 'life', 'checks', 'practice']) });
        } else if (deep) {
          // Bài sâu khác (b07–b13, b15–b16, b18) → chỉ giữ khối thực sự tồn tại
          pages.push({ ...base, id: `${meta.id}-p1`, label: `Bài ${meta.num}: ${meta.title}`, kind: 'hero', blocks: safeBlocks(base, ['intro', 'sec1', 'dyk']) });
          const midBlocks = safeBlocks(base, ['sec2', 'sec3', 'svg', 'table']);
          if (midBlocks.length) pages.push({ ...base, id: `${meta.id}-p2`, label: `Bài ${meta.num} (tiếp theo)`, kind: 'cont', blocks: midBlocks });
          pages.push({ ...base, id: `${meta.id}-p3`, label: `Bài ${meta.num} (tiếp theo)`, kind: 'cont', blocks: safeBlocks(base, ['core', 'formula', 'example', 'life', 'checks', 'practice']) });
        } else {
          pages.push({ ...base, id: `${meta.id}-p1`, label: `Bài ${meta.num}: ${meta.title}`, kind: 'summary' });
        }
      });

      // Cuối Chương I, II, III, IV: tự động gắn "Ôn tập Chương" tách riêng, chia trang cân đối
      if (ch.id === 'ch1') {
        buildChapterReviewPages(ch, ['b01', 'b02', 'b03', 'b04', 'b05'], 'molecular', { mcqPer: 5, tfPer: 3, shPer: 7, esPer: 10 }).forEach(rp => pages.push(rp));
      } else if (ch.id === 'ch2') {
        buildChapterReviewPages(ch, ['b07', 'b08', 'b09', 'b10', 'b11', 'b12', 'b13'], 'inheritance', { mcqPer: 6, tfPer: 3, shPer: 7, esPer: 7 }).forEach(rp => pages.push(rp));
      } else if (ch.id === 'ch3') {
        buildChapterReviewPages(ch, ['b15', 'b16'], 'inheritance', { mcqPer: 6, tfPer: 2, shPer: 4, esPer: 4 }).forEach(rp => pages.push(rp));
      } else if (ch.id === 'ch4') {
        buildChapterReviewPages(ch, ['b18'], 'population', { mcqPer: 5, tfPer: 2, shPer: 4, esPer: 4 }).forEach(rp => pages.push(rp));
      } else if (ch.id === 'ch5') {
        buildChapterReviewPages(ch, ['b19', 'b20', 'b21', 'b22'], 'evolution', { mcqPer: 6, tfPer: 2, shPer: 5, esPer: 5 }).forEach(rp => pages.push(rp));
      } else if (ch.id === 'ch6') {
        buildChapterReviewPages(ch, ['b23', 'b24', 'b25'], 'ecology', { mcqPer: 5, tfPer: 3, shPer: 6, esPer: 6 }).forEach(rp => pages.push(rp));
      } else if (ch.id === 'ch7') {
        buildChapterReviewPages(ch, ['b26', 'b27', 'b28', 'b29', 'b30', 'b31', 'b32'], 'ecology', { mcqPer: 6, tfPer: 3, shPer: 5, esPer: 5 }).forEach(rp => pages.push(rp));
      } else if (ch.id === 'ch8') {
        buildChapterReviewPages(ch, ['b33', 'b34', 'b35'], 'ecology', { mcqPer: 5, tfPer: 3, shPer: 4, esPer: 4 }).forEach(rp => pages.push(rp));
      }
    });

    // Phụ lục thuật ngữ (2 trang cuối)
    const half = Math.ceil((GLOSSARY_TERMS || []).length / 2);
    pages.push({ id: 'glossary-l', groupKey: 'glossary', lessonNum: 36, ch: 'glossary', label: 'Bảng giải thích thuật ngữ', kind: 'glossary', items: (GLOSSARY_TERMS || []).slice(0, half), isFirst: true });
    pages.push({ id: 'glossary-r', groupKey: 'glossary', lessonNum: 36, ch: 'glossary', label: 'Thuật ngữ (tiếp)', kind: 'glossary', items: (GLOSSARY_TERMS || []).slice(half), isFirst: false });

    pagesCache = pages;
    return pages;
  }

  function getGroupStats(groupKey) {
    const pages = buildPages();
    let startIdx = -1;
    let count = 0;
    for (let i = 0; i < pages.length; i++) {
      if (pages[i].groupKey === groupKey) {
        if (startIdx === -1) startIdx = i;
        count++;
      }
    }
    return { startIdx, startPage: startIdx + 1, count };
  }

  function totalSpreads() {
    return Math.ceil(buildPages().length / 2);
  }

  function getSpreadPages(spreadIdx) {
    const pages = buildPages();
    return [pages[spreadIdx * 2] || null, pages[spreadIdx * 2 + 1] || null];
  }

  const VALID_VISIBILITY = ['admin', 'teachers', 'public'];

  function getVisibilityMode() {
    const cloud = window.APP_CLOUD;
    const pSet = cloud && typeof cloud.getCachedPlatformSettings === 'function'
      ? cloud.getCachedPlatformSettings()
      : null;
    const raw = pSet && pSet.pocketBookVisibility;
    return VALID_VISIBILITY.includes(raw) ? raw : 'admin';
  }

  function canAccess() {
    const mode = getVisibilityMode();
    if (mode === 'public') return true;
    const cloud = window.APP_CLOUD;
    if (cloud && typeof cloud.isSuperAdmin === 'function' && cloud.isSuperAdmin()) return true;
    if (mode === 'teachers') {
      const tState = cloud && typeof cloud.getCachedTeacherState === 'function' ? cloud.getCachedTeacherState() : null;
      return Boolean(tState && tState.exists && tState.canUseTeacherTools);
    }
    return false;
  }

  function enforceAccess() {
    if (canAccess()) return true;
    hideReturnBar();
    if (overlayEl && !overlayEl.classList.contains('hidden')) {
      close();
    }
    return false;
  }

  function renderHubBannerHtml() {
    if (!canAccess()) return '';
    const vis = getVisibilityMode();
    const visBadge = vis === 'admin'
      ? '<span class="pb-hub-vis-badge is-admin" title="Đang ẩn với Giáo viên và Học sinh — chỉnh trong Quản trị Admin → Điều khiển">🔒 Chỉ Admin</span>'
      : (vis === 'teachers'
        ? '<span class="pb-hub-vis-badge is-teachers" title="Đang mở cho Giáo viên & Admin duyệt trước — ẩn với Học sinh">👩‍🏫 Chỉ GV &amp; Admin</span>'
        : '');
    return `
      <section id="pb-hub-banner" class="pb-hub-banner" role="button" tabindex="0" aria-label="Mở Sách đúc túi Sinh (10-11-12)">
        <div class="pb-hub-banner-left">
          <div class="pb-hub-mini-books" aria-hidden="true">
            <div class="pb-mini-spine g10">10</div>
            <div class="pb-mini-spine g11">11</div>
            <div class="pb-mini-spine g12">12</div>
          </div>
          <div>
            <div class="pb-hub-title-row">
              <h3>📚 Sách đúc túi Sinh (10-11-12)</h3>
              ${visBadge}
            </div>
            <p>Bìa cứng 3D lật trang thật • <strong>Đúng 3 Phần – 8 Chương – 35 Bài SGK Sinh 12 KNTT</strong> • Số trang tuỳ biến theo dung lượng từng bài • Mô phỏng tương tác &amp; Ôn tập chương riêng!</p>
          </div>
        </div>
        <button type="button" class="pb-hub-cta" id="btn-pb-hub-open">Mở kệ sách →</button>
      </section>
    `;
  }

  function ensureOverlay() {
    if (overlayEl) return overlayEl;
    const el = document.createElement('div');
    el.id = 'pb-overlay';
    el.className = 'pb-overlay hidden';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Sách đúc túi Sinh (10-11-12)');
    document.body.appendChild(el);
    overlayEl = el;
    document.addEventListener('keydown', onKeyDown);
    return el;
  }

  function onKeyDown(e) {
    if (!overlayEl || overlayEl.classList.contains('hidden')) return;
    if (e.key === 'Escape') {
      const zm = overlayEl.querySelector('#pb-zoom-modal');
      if (zm && !zm.classList.contains('hidden')) { zm.classList.add('hidden'); return; }
      if (state.drawerOpen) { state.drawerOpen = false; render(); return; }
      close();
      return;
    }
    if (state.view === 'reader') {
      const tagName = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
      if (tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT') return;
      if (e.key === 'ArrowRight') { e.preventDefault(); goSpread(state.spreadIdx + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); goSpread(state.spreadIdx - 1); }
    }
  }

  function goSpread(idx, skipAnim = false) {
    const maxS = Math.max(0, totalSpreads() - 1);
    const next = Math.max(0, Math.min(maxS, idx));
    if (next === state.spreadIdx && state.view === 'reader') return;
    state.flipDir = skipAnim ? null : (next > state.spreadIdx ? 'next' : 'prev');
    state.spreadIdx = next;
    state.view = 'reader';
    state.drawerOpen = false;
    maybeFlipSfx();
    render();
    const body = overlayEl && overlayEl.querySelector('.pb-body');
    if (body) body.scrollTop = 0;
  }

  function isSpreadInGroup(spreadIdx, groupKey) {
    if (!groupKey) return false;
    const [lp, rp] = getSpreadPages(spreadIdx);
    return Boolean((lp && lp.groupKey === groupKey) || (rp && rp.groupKey === groupKey));
  }

  function jumpToGroup(groupKey) {
    const st = getGroupStats(groupKey);
    const spIdx = st.startIdx >= 0 ? Math.floor(st.startIdx / 2) : 0;
    goSpread(spIdx, true);
  }

  function jumpToLesson(num) {
    const pages = buildPages();
    const idx = pages.findIndex(p => p.lessonNum === num);
    goSpread(idx >= 0 ? Math.floor(idx / 2) : 0, true);
  }

  function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
      } else {
        document.exitFullscreen && document.exitFullscreen();
      }
    } catch (e) {}
  }

  function renderTopbar() {
    const [lp, rp] = getSpreadPages(state.spreadIdx);
    const title = state.view === 'shelf'
      ? 'Sách đúc túi Sinh (10-11-12)'
      : state.view === 'toc'
        ? 'Sinh học 12 (KNTT)'
        : (lp && rp && lp.label !== rp.label && lp.groupKey === rp.groupKey && String(lp.groupKey).startsWith('rev-')
          ? `${lp.label} | ${String(rp.label).replace(/^.*•\s*/, '')}`
          : (lp && rp && lp.groupKey !== rp.groupKey ? `${lp.label}  |  ${rp.label}` : (lp ? lp.label : 'Sinh học 12')));

    return `
      <header class="pb-topbar">
        <div class="pb-topbar-left">
          ${state.view !== 'shelf' ? `<button type="button" class="pb-tool-btn" id="pb-btn-shelf">← Kệ sách</button>` : ''}
          ${state.view === 'reader' ? `<button type="button" class="pb-tool-btn" id="pb-btn-drawer">📑 Mục lục</button>` : ''}
          <span class="pb-brand-title">${esc(title)}</span>
        </div>
        <div class="pb-topbar-right">
          ${state.view === 'reader' ? `
            <button type="button" class="pb-tool-btn" id="pb-btn-zoom-out" ${state.zoom <= 80 ? 'disabled' : ''} title="Thu nhỏ">−</button>
            <button type="button" class="pb-tool-btn" id="pb-btn-zoom-reset" title="100%">${state.zoom}%</button>
            <button type="button" class="pb-tool-btn" id="pb-btn-zoom-in" ${state.zoom >= 140 ? 'disabled' : ''} title="Phóng to">+</button>
          ` : ''}
          <button type="button" class="pb-tool-btn" data-pb-theme-btn id="pb-btn-theme" title="Đổi 6 nền">🎨 Nền</button>
          <button type="button" class="pb-tool-btn" id="pb-btn-sfx" title="Âm thanh lật trang">${state.sfxOn ? '🔊' : '🔇'}</button>
          <button type="button" class="pb-tool-btn" id="pb-btn-fs" title="Toàn màn hình">⛶</button>
          <button type="button" class="pb-tool-btn danger" id="pb-btn-close">✕ Đóng</button>
        </div>
      </header>
    `;
  }

  function renderShelfView() {
    const books = [
      { grade: 10, name: 'Sinh học 10', status: 'upcoming', meta: 'Kết nối tri thức • Sắp ra mắt' },
      { grade: 11, name: 'Sinh học 11', status: 'upcoming', meta: 'Kết nối tri thức • Sắp ra mắt' },
      { grade: 12, name: 'Sinh học 12', status: 'ready', meta: `3 Phần • 8 Chương • 35 Bài (${buildPages().length} trang)` }
    ];
    return `
      <div class="pb-shelf-wrap">
        <span class="pb-shelf-kicker">Kết nối tri thức với cuộc sống</span>
        <h2 class="pb-shelf-title">Sách đúc túi Sinh (10-11-12)</h2>
        <p class="pb-shelf-sub">Chạm vào cuốn sách bìa cứng để mở mục lục chuẩn SGK và trải nghiệm lật trang 3D mượt mà như sách giấy.</p>
        <div class="pb-shelf-stage">
          <div class="pb-shelf-deco left" aria-hidden="true">
            <svg width="40" height="50" viewBox="0 0 40 50" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M20 30 C12 23, 8 14, 14 9 C18 12, 20 21, 20 30Z" fill="#16a34a"/>
              <path d="M20 30 C28 22, 32 13, 26 8 C22 11, 20 20, 20 30Z" fill="#15803d"/>
              <path d="M20 30 C17 19, 18 8, 20 3 C22 8, 23 19, 20 30Z" fill="#22c55e"/>
              <polygon points="10,30 30,30 26,48 14,48" fill="#9a3412"/>
              <rect x="8" y="28" width="24" height="5" rx="2" fill="#c2410c"/>
            </svg>
          </div>
          <div class="pb-shelf-deco right" aria-hidden="true">
            <svg width="28" height="56" viewBox="0 0 28 56" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="4" y="6" width="12" height="48" rx="2" fill="#7c4a21"/>
              <rect x="16" y="44" width="10" height="10" rx="2" fill="#5c3618"/>
            </svg>
          </div>
          <div class="pb-books-row">
            ${books.map(b => `
              <button type="button" class="pb-book-card g${b.grade} ${b.grade === 12 ? 'featured' : ''}" data-pb-open-grade="${b.grade}">
                <div class="pb-cover-art-bg" aria-hidden="true">${getCoverSvg(b.grade)}</div>
                <div class="pb-cover-top">
                  <span class="pb-book-badge ${b.status === 'ready' ? 'ready' : ''}">${b.status === 'ready' ? '✨ Sẵn sàng đọc' : 'Sắp ra mắt'}</span>
                </div>
                <div class="pb-cover-mid">
                  <div class="pb-book-kicker">KẾT NỐI TRI THỨC</div>
                  <div class="pb-book-grade">${b.grade}</div>
                  <div class="pb-book-name">${esc(b.name)}</div>
                </div>
                <div class="pb-cover-bot">
                  <div class="pb-book-meta">${esc(b.meta)}</div>
                </div>
              </button>
            `).join('')}
          </div>
          <div class="pb-wood-plank"></div>
        </div>
        <p class="helper-text" style="margin-top:16px">Mỗi bài học có <strong>số trang tuỳ biến theo dung lượng kiến thức thật</strong> (1–5+ trang/bài), kết hợp mô phỏng tương tác trực tiếp và <strong>Ôn tập chương tách riêng</strong> cuối chương.</p>
      </div>
    `;
  }

  function renderTocView() {
    const { PARTS, CHAPTERS, LESSONS_LIST } = TOC();
    const partsToShow = state.partFilter === 'all' ? PARTS : PARTS.filter(p => p.id === state.partFilter);

    const printTocHtml = `
      <div class="pb-print-toc">
        ${partsToShow.map(part => CHAPTERS.filter(c => c.part === part.id).map((ch, idx) => {
          const chLessons = LESSONS_LIST.filter(l => l.ch === ch.id);
          const chNum = ch.code.replace('Chương ', '');
          const firstStat = chLessons.length ? getGroupStats(chLessons[0].id) : { startPage: 1 };
          const revStat = getGroupStats(`rev-${ch.id}`);
          return `
            <div class="pb-print-ch">
              <div class="pb-print-ch-head">
                <span style="display:flex;align-items:center;gap:8px"><span class="pb-print-ch-num">${esc(chNum)}</span><span>${esc(ch.title)}</span></span>
                <span class="pb-print-pg">${firstStat.startPage}</span>
              </div>
              ${chLessons.map(l => {
                const st = getGroupStats(l.id);
                return `
                  <button type="button" class="pb-print-row" data-pb-jump-group="${esc(l.id)}">
                    <span class="pb-print-row-title">Bài ${l.num}. ${esc(l.title)}</span>
                    <span class="pb-print-dots"></span>
                    <span class="pb-print-pg">${st.startPage}</span>
                  </button>
                `;
              }).join('')}
              ${revStat.count > 0 ? `
                <button type="button" class="pb-print-row is-review" data-pb-jump-group="rev-${esc(ch.id)}">
                  <span class="pb-print-row-title">Ôn tập ${esc(ch.code)}</span>
                  <span class="pb-print-dots"></span>
                  <span class="pb-print-pg">${revStat.startPage}</span>
                </button>
              ` : ''}
            </div>
          `;
        }).join('')).join('')}
      </div>
    `;

    const gridTocHtml = partsToShow.map(part => {
      const chs = CHAPTERS.filter(c => c.part === part.id);
      return `
        <div class="pb-part-block">
          <div class="pb-part-banner">
            <span>${esc(part.label)}</span>
            <span style="font-size:0.84rem;opacity:0.9">${buildPages().length} trang toàn sách</span>
          </div>
          ${chs.map(ch => {
            const lessons = LESSONS_LIST.filter(l => l.ch === ch.id);
            const revStat = getGroupStats(`rev-${ch.id}`);
            return `
              <div class="pb-chapter-group">
                <div class="pb-chapter-head">
                  <span>${esc(ch.code)}: ${esc(ch.title)}</span>
                </div>
                <div class="pb-lesson-grid">
                  ${lessons.map(l => {
                    const st = getGroupStats(l.id);
                    return `
                      <article class="pb-lesson-card" data-pb-jump-group="${esc(l.id)}">
                        <div class="pb-lesson-card-top">
                          <span class="pb-lesson-num">BÀI ${l.num}</span>
                          <span class="pb-depth-pill">${st.count} trang</span>
                        </div>
                        <h4>${esc(l.title)}</h4>
                        <div class="pb-lesson-card-foot">
                          <span>SGK tr. ${l.page}</span>
                          <span style="color:var(--primary);font-weight:800">Mở đọc →</span>
                        </div>
                      </article>
                    `;
                  }).join('')}
                  ${revStat.count > 0 ? `
                    <article class="pb-lesson-card is-review" data-pb-jump-group="rev-${esc(ch.id)}">
                      <div class="pb-lesson-card-top">
                        <span class="pb-lesson-num">ÔN TẬP</span>
                        <span class="pb-depth-pill review">${revStat.count} trang</span>
                      </div>
                      <h4>Ôn tập ${esc(ch.code)} (4 dạng thức)</h4>
                      <div class="pb-lesson-card-foot">
                        <span>MCQ • Đ/S • TLN • TL</span>
                        <span style="color:var(--primary);font-weight:800">Làm bài →</span>
                      </div>
                    </article>
                  ` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    }).join('');

    return `
      <div class="pb-toc-wrap">
        <div class="pb-toc-hero">
          <div>
            <div class="pb-shelf-kicker" style="margin-bottom:4px">3 Phần • 8 Chương • 35 Bài • ${buildPages().length} trang</div>
            <h2>Mục lục Sinh học 12 (KNTT)</h2>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <div class="pb-toc-mode-toggle" role="group" aria-label="Chế độ xem mục lục">
              <button type="button" class="pb-toc-mode-btn ${state.tocMode === 'grid' ? 'active' : ''}" data-pb-toc-mode="grid">⊞ Dạng thẻ</button>
              <button type="button" class="pb-toc-mode-btn ${state.tocMode === 'print' ? 'active' : ''}" data-pb-toc-mode="print">☰ Sách in</button>
            </div>
            <button type="button" class="pb-tool-btn gold" id="pb-btn-start-cover" style="min-height:36px;padding:6px 14px">📖 Mở bìa trong</button>
          </div>
        </div>

        <div class="pb-filter-bar">
          <button type="button" class="pb-filter-chip ${state.partFilter === 'all' ? 'active' : ''}" data-pb-part="all">Tất cả (35 bài)</button>
          <button type="button" class="pb-filter-chip ${state.partFilter === 'p4' ? 'active' : ''}" data-pb-part="p4">Phần bốn: Di truyền (Bài 1–18)</button>
          <button type="button" class="pb-filter-chip ${state.partFilter === 'p5' ? 'active' : ''}" data-pb-part="p5">Phần năm: Tiến hoá (Bài 19–22)</button>
          <button type="button" class="pb-filter-chip ${state.partFilter === 'p6' ? 'active' : ''}" data-pb-part="p6">Phần sáu: Sinh thái (Bài 23–35)</button>
        </div>

        ${state.tocMode === 'print' ? printTocHtml : gridTocHtml}
      </div>
    `;
  }

  function renderLessonBlocks(pg) {
    const { meta, deep } = pg;
    if (!deep) return '';
    const blocks = pg.blocks || [];
    const parts = [];
    blocks.forEach(b => {
      if (b === 'yccd') {
        const yccd = LESSON_YCCD[meta.id] || [deep.core];
        parts.push(`
          <div class="pb-yccd-box">
            <div class="pb-yccd-title">◎ Yêu cầu cần đạt</div>
            <ul>${yccd.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
          </div>
        `);
      } else if (b === 'intro' && deep.intro) {
        parts.push(`<div class="pb-intro-box"><strong>▶ Mở đầu:</strong> ${esc(deep.intro)}</div>`);
      } else if (b === 'sec1' && deep.sec1) {
        parts.push(`<div class="pb-sec-block"><h4>${esc(deep.sec1.h)}</h4><ul>${deep.sec1.bullets.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`);
      } else if (b === 'sec2' && deep.sec2) {
        parts.push(`<div class="pb-sec-block"><h4>${esc(deep.sec2.h)}</h4><ul>${deep.sec2.bullets.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`);
      } else if (b === 'sec3' && deep.sec3) {
        parts.push(`<div class="pb-sec-block"><h4>${esc(deep.sec3.h)}</h4><ul>${deep.sec3.bullets.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`);
      } else if (b === 'core' && deep.core) {
        parts.push(`<div class="pb-core-box"><strong>✎ Kiến thức cốt lõi:</strong><br/>${esc(deep.core)}</div>`);
      } else if (b === 'svg' && typeof deep.svgFn === 'function') {
        parts.push(`
          <div class="pb-diagram-box">
            <div class="pb-diagram-head">
              <span>Sơ đồ minh hoạ</span>
              <button type="button" class="pb-diagram-zoom-btn" data-pb-svg-zoom="${esc(meta.id)}">🔍 Phóng to</button>
            </div>
            ${deep.svgFn()}
          </div>
        `);
      } else if (b === 'table' && deep.table) {
        parts.push(`
          <table class="pb-table">
            <thead><tr>${deep.table.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
            <tbody>${deep.table.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>
          </table>
        `);
      } else if (b === 'formula' && deep.formula) {
        parts.push(`<div class="pb-core-box"><strong>🧮 Công thức &amp; Quy tắc ghi nhớ:</strong><br/>${esc(deep.formula)}</div>`);
      } else if (b === 'example' && deep.example) {
        parts.push(`
          <details class="pb-example-acc">
            <summary>Ví dụ giải mẫu • ${esc(deep.example.q.length > 52 ? deep.example.q.slice(0, 52) + '…' : deep.example.q)}</summary>
            <div class="pb-example-acc-body">
              <div style="font-weight:700;margin-bottom:4px">${esc(deep.example.q)}</div>
              <div><em>Hướng dẫn giải:</em> ${esc(deep.example.sol)}</div>
            </div>
          </details>
        `);
      } else if (b === 'dyk' && deep.didYouKnow) {
        parts.push(`<div class="pb-intro-box pb-dyk-box"><strong>❓ Em có biết?</strong> ${esc(deep.didYouKnow)}</div>`);
      } else if (b === 'life' && deep.life) {
        parts.push(`<div class="pb-life-box"><strong>🌍 Khoa học và đời sống:</strong> ${esc(deep.life)}</div>`);
      } else if (b === 'checks' && deep.checks) {
        parts.push(deep.checks.map((ck, ci) => {
          const key = `${meta.id}-c${ci}`;
          const picked = state.qcAnswers[key];
          return `
            <div class="pb-quick-check">
              <div style="font-size:0.72rem;font-weight:800;color:var(--ch-acc)">⚡ Tự kiểm tra ${ci + 1}</div>
              <div class="pb-quick-check-q">${esc(ck.q)}</div>
              <div class="pb-qc-opts">
                ${ck.opts.map((opt, oi) => {
                  let cls = 'pb-qc-btn';
                  if (typeof picked === 'number') {
                    if (oi === ck.ans) cls += ' correct';
                    else if (oi === picked) cls += ' wrong';
                  }
                  return `<button type="button" class="${cls}" data-pb-qc-key="${key}" data-pb-qc-val="${oi}"><strong>${String.fromCharCode(65 + oi)}.</strong> ${esc(opt)}</button>`;
                }).join('')}
              </div>
              ${typeof picked === 'number' ? `<div class="pb-qc-fb"><strong>${picked === ck.ans ? '✅ Chính xác!' : '❌ Chưa đúng.'}</strong> ${esc(ck.exp)}</div>` : ''}
            </div>
          `;
        }).join(''));
      } else if (b === 'practice') {
        const revKey = `rev-${pg.ch}`;
        const hasRev = getGroupStats(revKey).count > 0;
        parts.push(`
          <div class="pb-page-actions">
            ${hasRev ? `<button type="button" class="small-btn" data-pb-open-ch-rev="${revKey}" data-pb-from-lesson="${meta.num}">📝 Ôn tập ${esc(pg.chObj.code)}</button>` : `<button type="button" class="small-btn" id="pb-btn-to-toc">📑 Về mục lục</button>`}
            <button type="button" class="pb-practice-btn" data-pb-practice-topic="${esc(meta.topicId)}" data-lesson-id="${esc(meta.id)}" data-lesson-num="${meta.num}">🎯 Luyện tập Bài ${meta.num}</button>
          </div>
        `);
      }
    });
    return parts.join('');
  }

  function renderSinglePage(pg, pageNum, side) {
    if (!pg) {
      return `<div class="pb-page pb-page-${side} pb-page-empty"><div class="pb-page-foot">—</div></div>`;
    }
    const chCls = pg.ch ? `ch-${esc(pg.ch)}` : '';

    if (pg.kind === 'cover-l') {
      return `
        <div class="pb-page pb-page-${side} pb-inner-cover">
          <div class="pb-inner-cover-frame">
            <div style="font-size:0.8rem;font-weight:800;letter-spacing:0.14em;color:#0f766e">KẾT NỐI TRI THỨC VỚI CUỘC SỐNG</div>
            <div style="font-family:var(--font-display);font-size:3rem;font-weight:800;color:#0b2e33;line-height:0.95">SINH HỌC 12</div>
            <div style="width:120px;height:3px;background:linear-gradient(90deg,transparent,#d97706,transparent)"></div>
            <div style="font-size:0.92rem;color:#334155;max-width:340px">Bản sách đúc túi tương tác đối chiếu chuẩn <strong>3 Phần • 8 Chương • 35 Bài</strong> theo SGK Sinh học 12 (NXB Giáo dục Việt Nam).</div>
            <div style="margin-top:10px">${P4().SVGS.dna ? P4().SVGS.dna() : ''}</div>
          </div>
        </div>
      `;
    }

    if (pg.kind === 'cover-r') {
      return `
        <div class="pb-page pb-page-${side}">
          <div class="pb-page-meta"><span>Hướng dẫn sử dụng</span><span>Trang ${pageNum}</span></div>
          <h2 class="pb-page-title">Cấu trúc sách đúc túi</h2>
          <div class="pb-sec-block">
            <h4>Số trang tuỳ biến theo dung lượng từng bài</h4>
            <ul>
              <li><strong>Bài ngắn / thực hành:</strong> gọn trong <strong>2 trang</strong> vừa mắt.</li>
              <li><strong>Bài chuẩn có mô phỏng tương tác:</strong> <strong>3–4 trang</strong> (lý thuyết → mô phỏng → công thức &amp; ví dụ).</li>
              <li><strong>Bài dài giàu kiến thức (VD: Bài 2):</strong> mở rộng tự nhiên <strong>5 trang</strong> để không nhồi chữ.</li>
              <li><strong>Ôn tập chương tách riêng:</strong> gom trọn 4 dạng thức <em>Trắc nghiệm • Đ/S • Trả lời ngắn • Tự luận</em> cuối mỗi chương.</li>
            </ul>
          </div>
          <div class="pb-core-box"><strong>💡 Mẹo đọc nhanh:</strong> Chạm vào mục <strong>▶ Ví dụ giải mẫu</strong> để mở lời giải; dùng nút <strong>🔍 Phóng to</strong> trên mô phỏng để mở phòng thí nghiệm tương tác.</div>
          <div class="pb-page-actions">
            <button type="button" class="small-btn" id="pb-btn-to-toc">📑 Xem mục lục</button>
            <button type="button" class="pb-practice-btn" id="pb-btn-jump-b1">🚀 Vào ngay Bài 1</button>
          </div>
          <div class="pb-page-foot">— ${pageNum} —</div>
        </div>
      `;
    }

    if (pg.kind === 'hero') {
      const { meta, chObj } = pg;
      const numStr = String(meta.num).padStart(2, '0');
      const enSub = EN_SUBTITLES[meta.id] || '';
      return `
        <div class="pb-page pb-page-${side} ${chCls}">
          <div class="pb-page-inner">
            <div class="pb-band-header">
              <div class="pb-band-badge"><span>BÀI</span><strong>${numStr}</strong></div>
              <div class="pb-band-info">
                <div class="pb-band-chap">${esc(chObj.code)} • ${esc(chObj.title)} • SGK tr. ${meta.page}</div>
                <h2 class="pb-band-title">${esc(meta.title)}</h2>
                ${enSub ? `<div class="pb-band-en">${esc(enSub)}</div>` : ''}
              </div>
            </div>
            <div class="pb-watermark" aria-hidden="true">${meta.num}</div>
            ${renderLessonBlocks(pg)}
          </div>
          <div class="pb-page-foot">— ${pageNum} —</div>
        </div>
      `;
    }

    if (pg.kind === 'cont') {
      const { meta, chObj } = pg;
      return `
        <div class="pb-page pb-page-${side} ${chCls}">
          <div class="pb-page-inner">
            <div class="pb-cont-head">
              <span>Bài ${meta.num} · ${esc(meta.title)} <em>(tiếp theo)</em></span>
              <span>${esc(chObj.code)}</span>
            </div>
            ${renderLessonBlocks(pg)}
          </div>
          <div class="pb-page-foot">— ${pageNum} —</div>
        </div>
      `;
    }

    if (pg.kind === 'sim') {
      const { meta, chObj, deep } = pg;
      const sims = SIMS();
      const useSim = sims && sims.hasSim(meta.id);
      const extras = pg.simExtras || ['prompt', 'takeaways'];
      const prompt = SIM_PROMPTS[meta.id] || '';
      const takeaways = SIM_TAKEAWAYS[meta.id] || [];
      return `
        <div class="pb-page pb-page-${side} ${chCls}">
          <div class="pb-page-inner">
            <div class="pb-cont-head">
              <span>Bài ${meta.num} · Mô phỏng tương tác</span>
              <span>${esc(chObj.code)}</span>
            </div>
            ${useSim ? sims.renderMarkup(meta.id, `pb-sim-${meta.id}`, false) : ''}
            ${extras.includes('prompt') && prompt ? `<div class="pb-sim-prompt-box"><strong>🧪 Mô hình tương tác ▸</strong> ${esc(prompt)}</div>` : ''}
            ${extras.includes('takeaways') && takeaways.length ? `
              <div class="pb-sim-takeaways">
                <div class="pb-sim-takeaways-title">📌 Điểm chốt mô phỏng</div>
                <ul>${takeaways.map(x => `<li>${x}</li>`).join('')}</ul>
              </div>
            ` : ''}
            ${extras.includes('table') && deep && deep.table ? `
              <table class="pb-table" style="margin-top:2px">
                <thead><tr>${deep.table.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
                <tbody>${deep.table.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>
              </table>
            ` : ''}
          </div>
          <div class="pb-page-foot">— ${pageNum} —</div>
        </div>
      `;
    }

    if (pg.kind === 'summary') {
      const { meta, chObj } = pg;
      const numStr = String(meta.num).padStart(2, '0');
      return `
        <div class="pb-page pb-page-${side} ${chCls}">
          <div class="pb-band-header">
            <div class="pb-band-badge"><span>BÀI</span><strong>${numStr}</strong></div>
            <div class="pb-band-info">
              <div class="pb-band-chap">${esc(chObj.code)} • ${esc(chObj.title)} • SGK tr. ${meta.page}</div>
              <h2 class="pb-band-title">${esc(meta.title)}</h2>
            </div>
          </div>
          <div class="pb-intro-box">
            <strong>⏳ Đang biên soạn chuyên sâu:</strong> Phần tóm tắt và mô phỏng chi tiết cho <strong>${esc(chObj.code)}</strong> sẽ cập nhật ở đợt tiếp theo. Bạn vẫn có thể luyện ngay toàn bộ ngân hàng câu hỏi tương tác của chuyên đề bên dưới.
          </div>
          <div class="pb-core-box">
            <strong>📌 Vị trí SGK:</strong> ${esc(chObj.code)} — ${esc(chObj.title)} (bắt đầu từ trang ${meta.page} SGK Sinh học 12 KNTT).
          </div>
          <div class="pb-page-actions">
            <button type="button" class="small-btn" id="pb-btn-to-toc">📑 Về mục lục</button>
            <button type="button" class="pb-practice-btn" data-pb-practice-topic="${esc(meta.topicId)}">🎯 Luyện tập chuyên đề</button>
          </div>
          <div class="pb-page-foot">— ${pageNum} —</div>
        </div>
      `;
    }

    if (pg.kind === 'rev-mcq') {
      const header = pg.isFirst ? `
        <div class="pb-band-header">
          <div class="pb-band-badge"><span>ÔN</span><strong>${esc(pg.chObj.code.replace('Chương ', ''))}</strong></div>
          <div class="pb-band-info">
            <div class="pb-band-chap">${esc(pg.chObj.code)} • ${esc(pg.chObj.title)}</div>
            <h2 class="pb-band-title">Ôn tập ${esc(pg.chObj.code)}</h2>
            <div class="pb-rev-pills">
              <span class="pb-rev-pill">${pg.stats.mcq} MCQ</span>
              <span class="pb-rev-pill">${pg.stats.tf} Đúng/Sai</span>
              <span class="pb-rev-pill">${pg.stats.short} TLN</span>
              <span class="pb-rev-pill">${pg.stats.essay} Tự luận</span>
            </div>
          </div>
        </div>
      ` : `<div class="pb-cont-head"><span>Ôn tập ${esc(pg.chObj.code)} · ${esc(pg.partTitle)}</span><span>Câu ${pg.startIdx + 1}–${pg.startIdx + pg.items.length}</span></div>`;

      return `
        <div class="pb-page pb-page-${side} ${chCls}">
          ${header}
          <div class="pb-q-list pb-q-list-compact">
            ${pg.items.map((item, i) => {
              const picked = state.qcAnswers[item.key];
              return `
                <div class="pb-q-item">
                  <div class="pb-q-head"><span>Câu ${pg.startIdx + i + 1}: ${esc(item.q)}<span class="pb-src-tag">${esc(item.src)}</span></span></div>
                  <div class="pb-qc-opts">
                    ${item.opts.map((opt, oi) => {
                      let cls = 'pb-qc-btn';
                      if (typeof picked === 'number') {
                        if (oi === item.ans) cls += ' correct';
                        else if (oi === picked) cls += ' wrong';
                      }
                      return `<button type="button" class="${cls}" data-pb-qc-key="${item.key}" data-pb-qc-val="${oi}"><strong>${String.fromCharCode(65 + oi)}.</strong> ${esc(opt)}</button>`;
                    }).join('')}
                  </div>
                  ${typeof picked === 'number' ? `<div class="pb-qc-fb"><strong>${picked === item.ans ? '✅ Đúng!' : '❌ Sai.'}</strong> ${esc(item.exp)}</div>` : ''}
                </div>
              `;
            }).join('')}
          </div>
          <div class="pb-page-foot">— ${pageNum} —</div>
        </div>
      `;
    }

    if (pg.kind === 'rev-tf') {
      return `
        <div class="pb-page pb-page-${side} ${chCls}">
          <div class="pb-cont-head"><span>Ôn tập ${esc(pg.chObj.code)} · ${esc(pg.partTitle)}</span><span>Câu ${pg.startIdx + 1}–${pg.startIdx + pg.items.length}</span></div>
          <div class="pb-q-list">
            ${pg.items.map((tf, i) => `
              <div class="pb-sec-block" style="padding:8px 10px">
                <div style="font-size:0.8rem;font-weight:700;margin-bottom:4px">Câu ${pg.startIdx + i + 1}: ${esc(tf.stem)} <span class="pb-src-tag">${esc(tf.src)}</span></div>
                ${tf.items.map((it, ii) => {
                  const key = `${tf.keyPrefix}-${ii}`;
                  const picked = state.qcAnswers[key];
                  return `
                    <div class="pb-tf-row" style="padding:4px 4px">
                      <div><strong>${it.label})</strong> ${esc(it.text)}</div>
                      <div class="pb-tf-btns">
                        <button type="button" class="pb-tf-btn ${picked === true ? (it.ans ? 'correct' : 'wrong') : ''}" data-pb-qc-key="${key}" data-pb-qc-val="true">Đ</button>
                        <button type="button" class="pb-tf-btn ${picked === false ? (!it.ans ? 'correct' : 'wrong') : ''}" data-pb-qc-key="${key}" data-pb-qc-val="false">S</button>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            `).join('')}
          </div>
          <div class="pb-page-foot">— ${pageNum} —</div>
        </div>
      `;
    }

    if (pg.kind === 'rev-short') {
      return `
        <div class="pb-page pb-page-${side} ${chCls}">
          <div class="pb-cont-head"><span>Ôn tập ${esc(pg.chObj.code)} · ${esc(pg.partTitle)}</span><span>Câu ${pg.startIdx + 1}–${pg.startIdx + pg.items.length}</span></div>
          <div class="pb-q-list">
            ${pg.items.map((sq, i) => {
              const saved = state.qcAnswers[sq.key];
              const isOk = saved !== undefined && String(saved).trim().replace(',', '.') === String(sq.ans).trim().replace(',', '.');
              return `
                <div class="pb-q-item" style="padding:6px 8px">
                  <div class="pb-q-head"><span>Câu ${pg.startIdx + i + 1}: ${esc(sq.q)}<span class="pb-src-tag">${esc(sq.src)}</span></span></div>
                  <div class="pb-short-row">
                    <input type="text" class="pb-short-input" data-pb-sh-input="${sq.key}" placeholder="Nhập số..." value="${saved !== undefined ? esc(saved) : ''}" />
                    <button type="button" class="small-btn primary-outline" data-pb-sh-check="${sq.key}">Kiểm tra</button>
                  </div>
                  ${saved !== undefined ? `<div class="pb-qc-fb"><strong>${isOk ? '✅ Đúng!' : `❌ Đáp án: ${esc(sq.ans)}.`}</strong> ${esc(sq.exp)}</div>` : ''}
                </div>
              `;
            }).join('')}
          </div>
          <div class="pb-page-foot">— ${pageNum} —</div>
        </div>
      `;
    }

    if (pg.kind === 'rev-essay') {
      return `
        <div class="pb-page pb-page-${side} ${chCls}">
          <div class="pb-cont-head"><span>Ôn tập ${esc(pg.chObj.code)} · ${esc(pg.partTitle)}</span><span>Câu ${pg.startIdx + 1}–${pg.startIdx + pg.items.length}</span></div>
          <div class="pb-q-list">
            ${pg.items.map((eq, i) => `
              <details class="pb-example-acc" style="margin-top:0">
                <summary>Câu ${pg.startIdx + i + 1}: ${esc(eq.q)} <span class="pb-src-tag">${esc(eq.src)}</span></summary>
                <div class="pb-example-acc-body"><strong>Hướng dẫn chấm:</strong> ${esc(eq.rubric)}</div>
              </details>
            `).join('')}
          </div>
          ${pg.isLast ? `
            <div class="pb-page-actions">
              <button type="button" class="small-btn" id="pb-btn-to-toc">📑 Về mục lục</button>
              <button type="button" class="pb-practice-btn" data-pb-practice-topic="${esc(pg.topicId || 'molecular')}">🎯 Luyện tập toàn ${esc(pg.chObj.code)}</button>
            </div>
          ` : ''}
          <div class="pb-page-foot">— ${pageNum} —</div>
        </div>
      `;
    }

    // Glossary
    return `
      <div class="pb-page pb-page-${side}">
        <div class="pb-page-meta"><span>${pg.isFirst ? 'Một số thuật ngữ • SGK tr. 194' : 'Thuật ngữ (tiếp)'}</span><span>Trang ${pageNum}</span></div>
        ${pg.isFirst ? '<h2 class="pb-page-title">Bảng giải thích thuật ngữ</h2>' : ''}
        ${(pg.items || []).map(g => `<div class="pb-sec-block pb-glossary-item"><h4>${esc(g.term)}</h4><p>${esc(g.def)}</p></div>`).join('')}
        <div class="pb-page-foot">— ${pageNum} —</div>
      </div>
    `;
  }

  function renderReaderView() {
    const [lp, rp] = getSpreadPages(state.spreadIdx);
    const pLeft = state.spreadIdx * 2 + 1;
    const pRight = state.spreadIdx * 2 + 2;
    const maxS = totalSpreads() - 1;
    const leafHtml = state.flipDir
      ? `<div class="pb-flip-leaf-2face ${state.flipDir}">
           <div class="pb-flip-face front"><div class="pb-flip-shade"></div></div>
           <div class="pb-flip-face back"><div class="pb-flip-shade"></div></div>
         </div>`
      : '';

    return `
      <div class="pb-reader-wrap">
        <div class="pb-zoom-stage" style="zoom: ${(state.zoom / 100).toFixed(2)}">
          <div class="pb-book-shell">
            <div class="pb-paper-stack" id="pb-paper-stack">
              <div class="pb-spread">
                <button type="button" class="pb-edge-hit left" id="pb-edge-prev" ${state.spreadIdx <= 0 ? 'disabled' : ''} title="Lật về trang trước"></button>
                <button type="button" class="pb-edge-hit right" id="pb-edge-next" ${state.spreadIdx >= maxS ? 'disabled' : ''} title="Lật sang trang sau"></button>
                ${renderSinglePage(lp, pLeft, 'left')}
                ${renderSinglePage(rp, pRight, 'right')}
              </div>
              ${leafHtml}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderFooter() {
    if (state.view !== 'reader') return '';
    const total = buildPages().length;
    const maxS = Math.max(0, totalSpreads() - 1);
    const pLeft = state.spreadIdx * 2 + 1;
    const pRight = Math.min(total, state.spreadIdx * 2 + 2);
    return `
      <footer class="pb-footer">
        <button type="button" class="pb-tool-btn" id="pb-btn-prev" ${state.spreadIdx <= 0 ? 'disabled' : ''}>‹ Trang trước</button>
        <div class="pb-progress-wrap">
          <input type="range" id="pb-page-slider" min="0" max="${maxS}" value="${state.spreadIdx}" aria-label="Chọn trang sách" />
          <span class="pb-page-indicator">Trang ${pLeft === pRight ? pLeft : `${pLeft}–${pRight}`} / ${total}</span>
        </div>
        <button type="button" class="pb-tool-btn gold" id="pb-btn-next" ${state.spreadIdx >= maxS ? 'disabled' : ''}>Trang sau ›</button>
      </footer>
    `;
  }

  function renderDrawer() {
    if (!state.drawerOpen || state.view !== 'reader') return '';
    const { CHAPTERS, LESSONS_LIST } = TOC();
    const [lp] = getSpreadPages(state.spreadIdx);
    const curKey = lp ? lp.groupKey : '';
    return `
      <div class="pb-drawer-backdrop" id="pb-drawer-backdrop">
        <aside class="pb-drawer" aria-label="Mục lục Sinh học 12">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
            <strong style="font-size:1rem">📑 Mục lục (${buildPages().length} trang)</strong>
            <button type="button" class="small-btn" id="pb-drawer-close">✕</button>
          </div>
          <button type="button" class="pb-drawer-item ${curKey === 'cover' ? 'active' : ''}" data-pb-drawer-spread="0">
            <span>📘 Bìa trong &amp; Hướng dẫn</span><span>tr.1</span>
          </button>
          ${CHAPTERS.map(ch => {
            const revSt = getGroupStats(`rev-${ch.id}`);
            return `
              <div class="pb-drawer-chap">${esc(ch.code)}: ${esc(ch.title)}</div>
              ${LESSONS_LIST.filter(l => l.ch === ch.id).map(l => {
                const st = getGroupStats(l.id);
                return `
                  <button type="button" class="pb-drawer-item ${curKey === l.id ? 'active' : ''}" data-pb-drawer-group="${esc(l.id)}">
                    <span>Bài ${l.num}: ${esc(l.title)}</span>
                    <span style="opacity:0.75;flex-shrink:0">tr.${st.startPage}</span>
                  </button>
                `;
              }).join('')}
              ${revSt.count > 0 ? `
                <button type="button" class="pb-drawer-item ${curKey === `rev-${ch.id}` ? 'active' : ''}" data-pb-drawer-group="rev-${esc(ch.id)}">
                  <span><em>Ôn tập ${esc(ch.code)}</em></span>
                  <span style="opacity:0.75;flex-shrink:0">tr.${revSt.startPage}</span>
                </button>
              ` : ''}
            `;
          }).join('')}
          <div class="pb-drawer-chap">Phụ lục</div>
          <button type="button" class="pb-drawer-item ${curKey === 'glossary' ? 'active' : ''}" data-pb-drawer-group="glossary">
            <span>📖 Bảng giải thích thuật ngữ</span><span>tr.${getGroupStats('glossary').startPage}</span>
          </button>
        </aside>
      </div>
    `;
  }

  function mountActiveSims() {
    const sims = SIMS();
    if (!sims || state.view !== 'reader') return;
    getSpreadPages(state.spreadIdx).forEach(pg => {
      if (pg && pg.kind === 'sim' && sims.hasSim(pg.meta.id)) {
        sims.mount(pg.meta.id, `pb-sim-${pg.meta.id}`, false);
      }
    });
  }

  function render() {
    const sims = SIMS();
    if (sims) sims.stopAll();
    const el = ensureOverlay();
    if (state.view === 'reader' && chapterReturnCtx && !isSpreadInGroup(state.spreadIdx, chapterReturnCtx.revKey)) {
      chapterReturnCtx = null;
    }
    const chRetHtml = (state.view === 'reader' && chapterReturnCtx && isSpreadInGroup(state.spreadIdx, chapterReturnCtx.revKey))
      ? `<div id="pb-ch-return-bar" class="pb-return-bar pb-ch-return-bar" role="status">
           <span id="pb-ch-return-go">↩️ Quay lại Bài ${chapterReturnCtx.lessonNum} (tr. ${chapterReturnCtx.pageNum})</span>
           <button type="button" class="pb-return-bar-x" id="pb-ch-return-close" title="Ẩn nút quay lại">✕</button>
         </div>`
      : '';
    const bodyHtml = state.view === 'shelf' ? renderShelfView() : state.view === 'toc' ? renderTocView() : renderReaderView();
    el.innerHTML = `
      ${renderTopbar()}
      ${chRetHtml}
      <div class="pb-body">${bodyHtml}</div>
      ${renderFooter()}
      ${renderDrawer()}
      <div id="pb-zoom-modal" class="pb-zoom-modal hidden">
        <div class="pb-zoom-card">
          <div class="pb-zoom-topbar">
            <span class="pb-zoom-title">🔍 Phóng to tương tác</span>
            <button type="button" class="small-btn pb-zoom-close-btn" id="pb-zoom-close">✕ Đóng</button>
          </div>
          <div id="pb-zoom-body"></div>
        </div>
      </div>
    `;
    bindEvents(el);
    mountActiveSims();
    state.flipDir = null;
  }

  function bindEvents(el) {
    const q = (s) => el.querySelector(s);
    if (q('#pb-btn-close')) q('#pb-btn-close').onclick = close;
    if (q('#pb-btn-shelf')) q('#pb-btn-shelf').onclick = () => { chapterReturnCtx = null; state.view = 'shelf'; state.drawerOpen = false; render(); };
    if (q('#pb-btn-drawer')) q('#pb-btn-drawer').onclick = () => { state.drawerOpen = !state.drawerOpen; render(); };
    if (q('#pb-drawer-close')) q('#pb-drawer-close').onclick = () => { state.drawerOpen = false; render(); };
    if (q('#pb-drawer-backdrop')) q('#pb-drawer-backdrop').onclick = (e) => { if (e.target.id === 'pb-drawer-backdrop') { state.drawerOpen = false; render(); } };
    el.querySelectorAll('[data-pb-drawer-spread]').forEach(b => { b.onclick = () => goSpread(Number(b.dataset.pbDrawerSpread), true); });
    el.querySelectorAll('[data-pb-drawer-group]').forEach(b => { b.onclick = () => jumpToGroup(b.dataset.pbDrawerGroup); });

    const themeBtn = q('#pb-btn-theme');
    if (themeBtn && window.APP_THEMES) themeBtn.onclick = (e) => { e.stopPropagation(); window.APP_THEMES.openPopover(themeBtn); };
    if (q('#pb-btn-sfx')) q('#pb-btn-sfx').onclick = () => { saveSfx(!state.sfxOn); render(); };
    if (q('#pb-btn-fs')) q('#pb-btn-fs').onclick = toggleFullscreen;
    if (q('#pb-btn-zoom-in')) q('#pb-btn-zoom-in').onclick = () => { state.zoom = Math.min(140, state.zoom + 15); render(); };
    if (q('#pb-btn-zoom-out')) q('#pb-btn-zoom-out').onclick = () => { state.zoom = Math.max(80, state.zoom - 15); render(); };
    if (q('#pb-btn-zoom-reset')) q('#pb-btn-zoom-reset').onclick = () => { state.zoom = 100; render(); };

    // Shelf
    el.querySelectorAll('[data-pb-open-grade]').forEach(btn => {
      btn.onclick = () => {
        const g = Number(btn.dataset.pbOpenGrade);
        if (g === 12) { state.view = 'toc'; maybeFlipSfx(); render(); }
        else alert(`Cuốn Sinh học ${g} (KNTT) đang được biên soạn và sẽ mở ở đợt tiếp theo.`);
      };
    });

    // TOC
    el.querySelectorAll('[data-pb-toc-mode]').forEach(b => { b.onclick = () => { state.tocMode = b.dataset.pbTocMode; render(); }; });
    el.querySelectorAll('[data-pb-part]').forEach(b => { b.onclick = () => { state.partFilter = b.dataset.pbPart; render(); }; });
    if (q('#pb-btn-start-cover')) q('#pb-btn-start-cover').onclick = () => goSpread(0, true);
    if (q('#pb-btn-jump-b1')) q('#pb-btn-jump-b1').onclick = () => jumpToLesson(1);
    el.querySelectorAll('[data-pb-jump-group]').forEach(c => { c.onclick = () => jumpToGroup(c.dataset.pbJumpGroup); });

    // Reader navigation
    if (q('#pb-btn-prev')) q('#pb-btn-prev').onclick = () => goSpread(state.spreadIdx - 1);
    if (q('#pb-btn-next')) q('#pb-btn-next').onclick = () => goSpread(state.spreadIdx + 1);
    if (q('#pb-edge-prev')) q('#pb-edge-prev').onclick = () => goSpread(state.spreadIdx - 1);
    if (q('#pb-edge-next')) q('#pb-edge-next').onclick = () => goSpread(state.spreadIdx + 1);
    if (q('#pb-page-slider')) q('#pb-page-slider').oninput = (e) => { state.spreadIdx = Number(e.target.value) || 0; state.flipDir = null; render(); };
    el.querySelectorAll('#pb-btn-to-toc').forEach(b => { b.onclick = () => { chapterReturnCtx = null; state.view = 'toc'; render(); }; });
    el.querySelectorAll('[data-pb-open-ch-rev]').forEach(btn => {
      btn.onclick = () => {
        const revKey = btn.dataset.pbOpenChRev;
        const fromNum = Number(btn.dataset.pbFromLesson) || 0;
        const pages = buildPages();
        const [lp, rp] = getSpreadPages(state.spreadIdx);
        const pageNum = (rp && rp.lessonNum === fromNum)
          ? Math.min(pages.length, state.spreadIdx * 2 + 2)
          : Math.min(pages.length, state.spreadIdx * 2 + 1);
        chapterReturnCtx = { revKey, spreadIdx: state.spreadIdx, lessonNum: fromNum, pageNum };
        jumpToGroup(revKey);
      };
    });
    if (q('#pb-ch-return-go')) {
      q('#pb-ch-return-go').onclick = () => {
        if (!chapterReturnCtx) return;
        const backIdx = chapterReturnCtx.spreadIdx;
        chapterReturnCtx = null;
        goSpread(backIdx, true);
      };
    }
    if (q('#pb-ch-return-close')) {
      q('#pb-ch-return-close').onclick = (e) => {
        e.stopPropagation();
        chapterReturnCtx = null;
        render();
      };
    }

    el.querySelectorAll('[data-pb-practice-topic]').forEach(btn => {
      btn.onclick = (e) => {
        const tid = e.currentTarget.dataset.pbPracticeTopic || 'molecular';
        const lid = e.currentTarget.dataset.lessonId || '';
        const targetScope = LESSON_SCOPES[lid] || '';
        const [lp] = getSpreadPages(state.spreadIdx);
        const wasFs = !!document.fullscreenElement;
        returnCtx = {
          spreadIdx: state.spreadIdx,
          lessonNum: lp && typeof lp.lessonNum === 'number' ? lp.lessonNum : 1,
          pageLeft: state.spreadIdx * 2 + 1,
          pageBtn: Math.min(buildPages().length, state.spreadIdx * 2 + 2),
          wasFs
        };
        close({ keepFs: true });
        document.body.classList.add('focus-practice-mode');
        if (typeof state.onOpenTopic === 'function') {
          state.onOpenTopic(tid);
          setTimeout(() => {
            const tBtn = document.getElementById('btn-teacher');
            if (tBtn && tBtn.classList.contains('active')) tBtn.click();
            const mount = document.getElementById('topic-mount');
            if (mount) {
              const tabBtns = Array.from(mount.querySelectorAll('button'));
              const quizBtn = tabBtns.find(b => {
                const t = (b.textContent || '').toLowerCase();
                return t.includes('luyện tập') || b.dataset.subtab === 'quiz' || b.dataset.tab === 'quiz';
              });
              if (quizBtn) quizBtn.click();
              if (targetScope) {
                setTimeout(() => {
                  const scopeSel = mount.querySelector('#mol-quiz-scope, select[id$="-quiz-scope"]');
                  if (scopeSel && Array.from(scopeSel.options).some(o => o.value === targetScope)) {
                    scopeSel.value = targetScope;
                    scopeSel.dispatchEvent(new Event('change'));
                  }
                  const firstQ = mount.querySelector('.ps-live-bar, .quiz-card, [id*="quiz"]');
                  if (firstQ && firstQ.scrollIntoView) firstQ.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 100);
              }
            }
            showReturnBar();
          }, 140);
        }
      };
    });

    const stack = q('#pb-paper-stack');
    if (stack) {
      stack.addEventListener('touchstart', (e) => { touchStartX = e.touches && e.touches[0] ? e.touches[0].clientX : null; }, { passive: true });
      stack.addEventListener('touchend', (e) => {
        if (touchStartX === null) return;
        const endX = e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientX : touchStartX;
        const dx = endX - touchStartX;
        touchStartX = null;
        if (Math.abs(dx) > 55) {
          if (dx < 0) goSpread(state.spreadIdx + 1);
          else goSpread(state.spreadIdx - 1);
        }
      }, { passive: true });
    }

    el.querySelectorAll('[data-pb-qc-key]').forEach(btn => {
      btn.onclick = () => {
        const raw = btn.dataset.pbQcVal;
        state.qcAnswers[btn.dataset.pbQcKey] = raw === 'true' ? true : raw === 'false' ? false : Number(raw);
        state.flipDir = null;
        render();
      };
    });
    el.querySelectorAll('[data-pb-sh-check]').forEach(btn => {
      btn.onclick = () => {
        const key = btn.dataset.pbShCheck;
        const inp = el.querySelector(`[data-pb-sh-input="${key}"]`);
        if (inp) {
          state.qcAnswers[key] = inp.value;
          state.flipDir = null;
          render();
        }
      };
    });

    const sims = SIMS();
    let activeZoomLid = null;
    el.querySelectorAll('[data-pb-sim-zoom]').forEach(btn => {
      btn.onclick = () => {
        const lid = btn.dataset.pbSimZoom;
        activeZoomLid = lid;
        const zm = q('#pb-zoom-modal');
        const zb = q('#pb-zoom-body');
        if (zm && zb && sims) {
          zb.innerHTML = sims.renderMarkup(lid, `pb-sim-zoom-${lid}`, true);
          zm.classList.remove('hidden');
          sims.mount(lid, `pb-sim-zoom-${lid}`, true);
        }
      };
    });
    el.querySelectorAll('[data-pb-svg-zoom]').forEach(btn => {
      btn.onclick = () => {
        const lid = btn.dataset.pbSvgZoom;
        const deep = P4().DEEP[lid] || P5().DEEP[lid] || P6().DEEP[lid];
        const zm = q('#pb-zoom-modal');
        const zb = q('#pb-zoom-body');
        if (zm && zb && deep && typeof deep.svgFn === 'function') {
          zb.innerHTML = deep.svgFn();
          zm.classList.remove('hidden');
        }
      };
    });
    const closeZoom = () => {
      const zm = q('#pb-zoom-modal');
      if (zm) zm.classList.add('hidden');
      if (sims && activeZoomLid) {
        sims.stop(`pb-sim-zoom-${activeZoomLid}`);
        activeZoomLid = null;
      }
      mountActiveSims();
    };
    if (q('#pb-zoom-close')) q('#pb-zoom-close').onclick = closeZoom;
    if (q('#pb-zoom-modal')) q('#pb-zoom-modal').onclick = (e) => { if (e.target.id === 'pb-zoom-modal') closeZoom(); };
  }

  function hideReturnBar() {
    const old = document.getElementById('pb-return-bar');
    if (old) old.remove();
  }

  function showReturnBar() {
    hideReturnBar();
    if (!returnCtx) return;
    const bar = document.createElement('div');
    bar.id = 'pb-return-bar';
    bar.className = 'pb-return-bar pb-page-return-bar';
    bar.innerHTML = `
      <span id="pb-return-go">↩️ Quay lại Sách (tr. ${returnCtx.pageBtn || returnCtx.pageLeft})</span>
      <button type="button" class="pb-return-bar-x" id="pb-return-close" title="Ẩn nút quay lại">✕</button>
    `;
    const mainEl = document.querySelector('.container') || document.querySelector('main') || document.body;
    if (mainEl && mainEl !== document.body && mainEl.parentNode) {
      mainEl.parentNode.insertBefore(bar, mainEl);
    } else {
      document.body.prepend(bar);
    }
    bar.querySelector('#pb-return-go').onclick = () => {
      const ctx = returnCtx;
      document.body.classList.remove('focus-practice-mode');
      hideReturnBar();
      open({ view: 'reader', spreadIdx: ctx.spreadIdx });
      if (ctx.wasFs && !document.fullscreenElement && overlayEl && overlayEl.requestFullscreen) {
        try { overlayEl.requestFullscreen(); } catch (e) {}
      }
    };
    bar.querySelector('#pb-return-close').onclick = (e) => {
      e.stopPropagation();
      document.body.classList.remove('focus-practice-mode');
      hideReturnBar();
    };
  }

  function open(opts = {}) {
    if (!canAccess()) {
      enforceAccess();
      if (!opts || !opts.silent) {
        const mode = getVisibilityMode();
        alert(mode === 'teachers'
          ? '📚 Bộ Sách đúc túi Sinh (10-11-12) hiện đang mở duyệt trước cho Giáo viên & Quản trị viên.'
          : '📚 Bộ Sách đúc túi Sinh (10-11-12) hiện đang hoàn thiện và tạm thời chỉ mở cho tài khoản Quản trị.');
      }
      return false;
    }
    hideReturnBar();
    state.sfxOn = loadSfx();
    if (typeof opts.onOpenTopic === 'function') state.onOpenTopic = opts.onOpenTopic;
    if (typeof opts.spreadIdx === 'number') state.spreadIdx = opts.spreadIdx;
    state.view = opts.view || 'shelf';
    state.drawerOpen = false;
    const el = ensureOverlay();
    el.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    render();
    return true;
  }

  function close(opts = {}) {
    const sims = SIMS();
    if (sims) sims.stopAll();
    if (overlayEl) overlayEl.classList.add('hidden');
    document.body.style.overflow = '';
    if (opts && opts.exitFs && document.fullscreenElement && document.exitFullscreen) {
      try { document.exitFullscreen(); } catch (e) {}
    }
  }

  // Bộ kiểm định tự động Anti-Blank-Space Standard (đo natural height từng trang đôi, không bị CSS Grid đánh lừa)
  function auditLayout(fromSpread = 1, toSpread = 10) {
    const maxS = totalSpreads() - 1;
    const end = Math.min(maxS, toSpread);
    const savedSpread = state.spreadIdx;
    const savedView = state.view;
    const results = [];
    for (let s = fromSpread; s <= end; s++) {
      state.view = 'reader';
      state.spreadIdx = s;
      render();
      const pgEls = overlayEl ? Array.from(overlayEl.querySelectorAll('.pb-page')) : [];
      const h = (el) => {
        if (!el) return 0;
        const inner = el.querySelector('.pb-page-inner');
        if (!inner) return Math.round(el.scrollHeight);
        const cs = getComputedStyle(el);
        return Math.round(inner.scrollHeight + (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0) + 26);
      };
      const leftH = h(pgEls[0]);
      const rightH = h(pgEls[1]);
      const maxH = Math.max(leftH, rightH, 1);
      const minH = Math.min(leftH, rightH);
      const fillL = Math.round((leftH / maxH) * 100);
      const fillR = Math.round((rightH / maxH) * 100);
      const deltaPct = Math.round(((maxH - minH) / maxH) * 100);
      const [lp, rp] = getSpreadPages(s);
      const ok = fillL >= 75 && fillR >= 75 && deltaPct <= 15;
      results.push({
        spread: s,
        pages: `${s * 2 + 1}-${s * 2 + 2}`,
        leftId: lp ? lp.id : 'empty',
        rightId: rp ? rp.id : 'empty',
        leftH,
        rightH,
        fillL,
        fillR,
        deltaPct,
        status: ok ? 'PASS' : 'FAIL'
      });
    }
    state.spreadIdx = savedSpread;
    state.view = savedView;
    render();
    return { total: results.length, fails: results.filter(r => r.status === 'FAIL'), results };
  }

  function openLesson(lessonId, mode = 'read') {
    if (!canAccess()) return false;
    const allPages = buildPages();
    let targetIdx = allPages.findIndex(p => p && p.groupKey === lessonId && (mode === 'sim' ? p.kind === 'sim' : p.kind !== 'sim'));
    if (targetIdx < 0) targetIdx = allPages.findIndex(p => p && p.groupKey === lessonId);
    if (targetIdx < 0) return open({ view: 'toc' });
    return open({ view: 'reader', spreadIdx: Math.floor(targetIdx / 2) });
  }

  return { renderHubBannerHtml, open, openLesson, close, auditLayout, getVisibilityMode, canAccess, enforceAccess };
})();
