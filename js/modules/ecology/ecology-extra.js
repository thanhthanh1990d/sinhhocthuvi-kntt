/**
 * Kho kiến thức trọng tâm & Ngân hàng câu hỏi mở rộng Chuyên đề 6: Sinh thái học (Sinh học 12 KNTT).
 * Bổ sung 86 câu hỏi (eco_x01 .. eco_x86) + 14 câu gốc = 100 câu hỏi hoàn chỉnh.
 */
(function () {
  const DATA = window.ECOLOGY_DATA;
  if (!DATA || !Array.isArray(DATA.QUIZZES)) return;

  DATA.KNOWLEDGE_CARDS = [
    {
      title: '1. Môi trường sống & Đặc trưng Quần thể sinh vật',
      badge: 'Bài 20 – 21 KNTT',
      points: [
        '<strong>Giới hạn sinh thái & Ổ sinh thái:</strong> Giới hạn sinh thái là khoảng giá trị của một nhân tố sinh thái (nhiệt độ, pH, độ mặn...) mà sinh vật tồn tại được; ổ sinh thái là không gian sinh thái đa chiều biểu hiện cách sinh vật sử dụng nguồn sống và không gian sống.',
        '<strong>6 đặc trưng cơ bản của quần thể:</strong> (1) Tỉ lệ giới tính (thường ~1:1); (2) Nhóm tuổi (tháp đang phát triển đáy rộng, ổn định cạnh đứng, suy thoái đáy hẹp); (3) Kiểu phân bố cá thể (theo nhóm — phổ biến nhất, đồng đều — giảm cạnh tranh gay gắt, ngẫu nhiên — môi trường đồng nhất ít cạnh tranh); (4) Mật độ cá thể (cá thể/đơn vị diện tích hoặc thể tích); (5) Kích thước quần thể (tối thiểu / sức chứa K); (6) Tăng trưởng (đường cong chữ J không giới hạn & chữ S bị giới hạn bởi K, tốc độ tăng đạt cực đại tại N = K/2).',
        '<strong>Biến động số lượng & Tự điều chỉnh:</strong> Theo chu kì (ngày đêm, mùa, nhiều năm như thỏ – mèo rừng 9–10 năm) hoặc không theo chu kì (bão, cháy rừng, dịch bệnh). Quần thể tự điều chỉnh quanh K qua cạnh tranh, di cư, tỉ lệ sinh/tử.'
      ]
    },
    {
      title: '2. Quần xã sinh vật & Diễn thế sinh thái',
      badge: 'Bài 22 – 23 KNTT',
      points: [
        '<strong>Đặc trưng thành phần loài:</strong> Loài ưu thế (vai trò nổi bật, sinh khối/số lượng lớn); Loài đặc trưng (chỉ có hoặc rất tiêu biểu ở một quần xã); Loài chủ chốt (keystone species — dù số lượng không lớn nhưng khống chế lưới thức ăn, VD: rái cá biển, sao biển).',
        '<strong>Quan hệ sinh thái trong quần xã:</strong> <em>Hỗ trợ (+/+ hoặc +/0)</em> gồm cộng sinh (+/+ bắt buộc), hợp tác (+/+ không bắt buộc), hội sinh (+/0); <em>Đối kháng (-/- hoặc +/-)</em> gồm cạnh tranh (-/-), vật ăn thịt – con mồi (+/-), kí sinh (+/-), ức chế – cảm nhiễm (0/- hoặc -/-).',
        '<strong>Diễn thế sinh thái:</strong> <em>Nguyên sinh</em> khởi đầu từ môi trường trống trơn chưa có sinh vật (đá trọc, cồn cát) → kết thúc thường hình thành quần xã đỉnh cực; <em>Thứ sinh</em> xảy ra trên nơi từng có quần xã nhưng bị hủy diệt (rừng cháy, nương rẫy bỏ hoang) và còn đất + mầm giống.'
      ]
    },
    {
      title: '3. Hệ sinh thái, Lưới thức ăn & Dòng năng lượng',
      badge: 'Bài 24 – 25 KNTT',
      points: [
        '<strong>Thành phần hệ sinh thái:</strong> Nhân tố vô sinh (khí hậu, đất, nước) + Nhân tố hữu sinh (SV sản xuất — bậc 1, SV tiêu thụ bậc 1/2/3..., SV phân giải vi khuẩn/nấm).',
        '<strong>Chuỗi & Lưới thức ăn:</strong> Chuỗi khởi đầu bằng SV tự dưỡng hoặc mùn bã hữu cơ; trên cạn hiếm khi dài quá 4–5 bậc do ~90% năng lượng bị thất thoát mỗi bậc (~70% hô hấp, ~10% chất thải/rơi rụng, chỉ ~10% chuyển lên bậc kế tiếp).',
        '<strong>Tháp sinh thái:</strong> Tháp năng lượng LUÔN chuẩn (đáy rộng, đỉnh hẹp); Tháp số lượng và Tháp sinh khối CÓ THỂ bị đảo ngược (VD: 1 cây cổ thụ nuôi hàng vạn sâu bọ; sinh khối tảo thấp hơn động vật phù du tại thời điểm khảo sát).'
      ]
    },
    {
      title: '4. Chu trình sinh địa hóa & Sinh thái học phục hồi',
      badge: 'Bài 26 – 28 KNTT',
      points: [
        '<strong>Khác biệt cốt lõi:</strong> <em>Dòng năng lượng</em> đi theo một chiều hở (Mặt Trời → quần xã → tỏa nhiệt mất đi); <em>Vật chất</em> (C, N, P, H₂O) tuần hoàn khép kín trong hệ sinh thái.',
        '<strong>Chu trình Carbon & Khí nhà kính:</strong> Quang hợp cố định CO₂; hô hấp & đốt nhiên liệu hóa thạch giải phóng CO₂ gây hiệu ứng nhà kính.',
        '<strong>Chu trình Nitrogen:</strong> Thực vật hấp thụ NH₄⁺ và NO₃⁻; vi khuẩn cố định đạm (Rhizobium, Azotobacter) biến N₂ → NH₃; vi khuẩn nitrat hóa chuyển NH₄⁺ → NO₃⁻; vi khuẩn phản nitrat hóa trả lại N₂ về khí quyển khi đất yếm khí.',
        '<strong>Phát triển bền vững & Bảo tồn:</strong> Khai thác thủy sản bền vững ở mức cân bằng N ≈ K/2; bảo tồn đa dạng sinh học ở 3 cấp độ (di truyền, loài, hệ sinh thái) và phục hồi rừng ngập mặn, rạn san hô.'
      ]
    }
  ];

  const EXTRA = [
    // === QUẦN THỂ SINH VẬT (scope: 'pop') ===
    {
      id: 'eco_x01', type: 'mcq', scope: 'pop',
      question: 'Trong giới hạn sinh thái của một nhân tố nhiệt độ ở cá rô phi Việt Nam (5,6°C – 42°C, điểm cực thuận 30°C), khoảng nhiệt độ từ 5,6°C đến 20°C hoặc từ 35°C đến 42°C được gọi là:',
      options: ['Khoảng cực thuận', 'Khoảng chống chịu', 'Điểm gây chết', 'Ổ sinh thái trung tâm'],
      answer: 1,
      explain: 'Khoảng chống chịu nằm ở hai đầu giới hạn sinh thái, nơi các chức năng sinh lí của sinh vật bị ức chế so với khoảng thuận lợi.'
    },
    {
      id: 'eco_x02', type: 'mcq', scope: 'pop',
      question: 'Nhóm nhân tố sinh thái nào sau đây tác động phụ thuộc mật độ quần thể (tác động mạnh lên tỉ lệ tử vong/sinh sản khi mật độ cá thể tăng cao)?',
      options: ['Bão tố và lũ lụt đột ngột', 'Dịch bệnh truyền nhiễm, cạnh tranh nguồn thức ăn và vật kí sinh', 'Đợt rét đậm bất thường', 'Núi lửa phun trào'],
      answer: 1,
      explain: 'Cạnh tranh cùng loài, vật ăn thịt, kí sinh và dịch bệnh là nhân tố phụ thuộc mật độ; thiên tai khí hậu là nhân tố không phụ thuộc mật độ.'
    },
    {
      id: 'eco_x03', type: 'mcq', scope: 'pop',
      question: 'Kiểu phân bố cá thể phổ biến nhất trong tự nhiên ở các quần thể thực vật và động vật (giúp hỗ trợ nhau chống kẻ thù, khai thác nguồn sống tập trung tại nơi thuận lợi) là:',
      options: ['Phân bố ngẫu nhiên', 'Phân bố đồng đều', 'Phân bố theo nhóm', 'Phân bố theo tầng thẳng đứng'],
      answer: 2,
      explain: 'Phân bố theo nhóm là kiểu phổ biến nhất trong tự nhiên do nguồn sống phân bố không đồng đều và tập tính sống bầy đàn hỗ trợ lẫn nhau.'
    },
    {
      id: 'eco_x04', type: 'mcq', scope: 'pop',
      question: 'Trong rừng thông trồng thuần loài hoặc ở chim hải âu làm tổ trên vách đá, các cá thể thường giữ khoảng cách nhất định với hàng xóm. Kiểu phân bố đồng đều này có ý nghĩa sinh thái chính là:',
      options: [
        'Tăng cường giao phối cận huyết',
        'Giảm mức độ cạnh tranh gay gắt giữa các cá thể về không gian, ánh sáng hoặc thức ăn',
        'Giúp toàn bộ quần thể di cư nhanh hơn',
        'Làm giảm mật độ về dưới kích thước tối thiểu'
      ],
      answer: 1,
      explain: 'Phân bố đồng đều thường xuất hiện khi điều kiện sống tương đối đồng nhất và có sự cạnh tranh gay gắt hoặc tính lãnh thổ.'
    },
    {
      id: 'eco_x05', type: 'mcq', scope: 'pop',
      question: 'Mối quan hệ cạnh tranh cùng loài giữa các cá thể trong quần thể khi mật độ quá cao đóng vai trò gì đối với sự tồn tại và tiến hóa của loài?',
      options: [
        'Làm tiêu diệt toàn bộ quần thể ngay lập tức',
        'Đảm bảo số lượng và sự phân bố cá thể duy trì phù hợp với sức chứa nguồn sống của môi trường (tự điều chỉnh)',
        'Chuyển hóa quần thể thành hai loài khác hẳn nhau trong 1 năm',
        'Làm mất hoàn toàn khả năng sinh sản của cá thể khỏe mạnh'
      ],
      answer: 1,
      explain: 'Cạnh tranh cùng loài là động lực giúp tự điều chỉnh mật độ quần thể phù hợp với nguồn sống và chọn lọc cá thể thích nghi tốt.'
    },
    {
      id: 'eco_x06', type: 'mcq', scope: 'pop',
      question: 'Tập hợp nào sau đây được xem là một quần thể sinh vật theo đúng định nghĩa sinh thái học?',
      options: [
        'Tập hợp các loài cá đang sinh sống trong Hồ Tây',
        'Các cây cọ mọc trên một quả đồi ở Phú Thọ',
        'Những con gà bán trong lồng ở chợ phiên cuối tuần',
        'Toàn bộ sinh vật trong rừng quốc gia Cúc Phương'
      ],
      answer: 1,
      explain: 'Quần thể gồm các cá thể CÙNG LOÀI, cùng sống trong một không gian xác định, tại thời điểm nhất định và có khả năng sinh sản tạo thế hệ mới.'
    },
    {
      id: 'eco_x07', type: 'mcq', scope: 'pop',
      question: 'Vì sao khi kích thước quần thể giảm xuống dưới mức tối thiểu (minimum viable population), quần thể rất dễ rơi vào vòng xoáy tuyệt chủng?',
      options: [
        'Do nguồn thức ăn trở nên quá dư thừa gây ngộ độc',
        'Do giảm cơ hội gặp gỡ giao phối giữa đực – cái, tăng giao phối gần (suy thoái di truyền) và giảm khả năng hỗ trợ chống kẻ thù/biến cố',
        'Do tỉ lệ sinh tăng vọt vượt quá giới hạn K',
        'Do mật độ cá thể quá dày đặc'
      ],
      answer: 1,
      explain: 'Kích thước tối thiểu là ngưỡng số lượng ít nhất mà quần thể cần có để duy trì và phát triển ổn định.'
    },
    {
      id: 'eco_x08', type: 'mcq', scope: 'pop',
      question: 'Ở các quần thể sinh vật có tiềm năng sinh học lớn sống trong môi trường mới hoàn toàn thuận lợi, không bị giới hạn nguồn sống lúc ban đầu (VD: vi khuẩn mới cấy vào bình dinh dưỡng giàu chất), đường cong tăng trưởng có dạng:',
      options: ['Đường cong chữ J (tăng trưởng theo tiềm năng sinh học)', 'Đường cong đi xuống thẳng đứng', 'Đường nằm ngang bằng 0', 'Đường hình sin đều đặn'],
      answer: 0,
      explain: 'Giai đoạn không bị giới hạn nguồn sống tuân theo tăng trưởng hàm mũ chữ J.'
    },
    {
      id: 'eco_x09', type: 'mcq', scope: 'pop',
      question: 'Trong đường cong tăng trưởng thực tế chữ S có sức chứa môi trường K, tốc độ gia tăng số lượng cá thể mỗi ngày (dN/dt) đạt giá trị CỰC ĐẠI khi kích thước quần thể N bằng:',
      options: ['N ≈ 0', 'N = K / 2', 'N = K', 'N = 2K'],
      answer: 1,
      explain: 'Từ phương trình dN/dt = rN(1 − N/K), hàm bậc hai theo N đạt cực đại tại đỉnh N = K/2.'
    },
    {
      id: 'eco_x10', type: 'mcq', scope: 'pop',
      question: 'Ở loài kiến hoặc đàn trâu rừng châu Phi, hiện tượng các cá thể sống thành bầy đàn, hỗ trợ nhau bảo vệ con non, tìm kiếm thức ăn là biểu hiện của:',
      options: ['Quan hệ kí sinh cùng loài', 'Quan hệ hỗ trợ cùng loài (hiệu quả nhóm)', 'Quan hệ ức chế cảm nhiễm', 'Cách li sinh sản'],
      answer: 1,
      explain: 'Hiệu quả nhóm giúp tăng khả năng chống chọi với điều kiện bất lợi và kẻ thù.'
    },
    {
      id: 'eco_x11', type: 'mcq', scope: 'pop',
      question: 'Một loài rùa biển có tỉ lệ giới tính của con non nở ra phụ thuộc vào nhiệt độ cát ấp trứng (nhiệt độ cao nở nhiều cái, nhiệt độ thấp nở nhiều đực). Hiện tượng biến đổi khí hậu làm Trái Đất nóng lên kéo dài có nguy cơ trực tiếp gì cho quần thể rùa biển này?',
      options: [
        'Tăng kích thước cơ thể rùa lên gấp đôi',
        'Làm mất cân bằng nghiêm trọng tỉ lệ giới tính (quá ít cá thể đực), giảm tỉ lệ thụ tinh và đe dọa suy giảm quần thể',
        'Biến rùa biển thành loài cá nước ngọt',
        'Giúp rùa biển sinh sản vô tính dễ dàng'
      ],
      answer: 1,
      explain: 'Lệch tỉ lệ giới tính quá mức làm giảm mạnh hiệu quả sinh sản hữu tính của quần thể.'
    },
    {
      id: 'eco_x12', type: 'mcq', scope: 'pop',
      question: 'Khi khảo sát tháp tuổi của quần thể cá trích ngoài khơi cho thấy: nhóm tuổi trước sinh sản chiếm 65%, nhóm sinh sản chiếm 28%, nhóm sau sinh sản chiếm 7%. Trạng thái quần thể này là:',
      options: ['Quần thể đang suy thoái', 'Quần thể đang phát triển (trẻ hóa, có xu hướng tăng kích thước)', 'Quần thể sắp tuyệt chủng', 'Quần thể không có khả năng sinh sản'],
      answer: 1,
      explain: 'Tháp tuổi có đáy rất rộng (nhóm trước sinh sản vượt trội nhóm sinh sản) là quần thể đang phát triển.'
    },
    {
      id: 'eco_x13', type: 'mcq', scope: 'pop',
      question: 'Tại vùng nuôi cá nước ngọt miền Bắc Việt Nam, vào mùa đông nhiệt độ xuống thấp dưới 5°C làm cá rô phi chết hàng loạt. Kiểu biến động số lượng này thuộc loại nào?',
      options: [
        'Biến động theo chu kì nhiều năm (9–10 năm)',
        'Biến động không theo chu kì (do nhân tố thời tiết cực đoan bất thường)',
        'Biến động theo chu kì ngày đêm',
        'Diễn thế nguyên sinh'
      ],
      answer: 1,
      explain: 'Các đợt rét hại bất thường, bão lũ, cháy rừng gây biến động số lượng không theo chu kì.'
    },
    {
      id: 'eco_x14', type: 'mcq', scope: 'pop',
      question: 'Khi đánh bắt một quần thể cá thương phẩm, nếu người ta bắt hết cá con (lưới mắt quá nhỏ khiến nhiều năm liên tiếp nhóm tuổi trước sinh sản cạn kiệt) thì dấu hiệu cảnh báo trên tháp tuổi là:',
      options: [
        'Đáy tháp thu hẹp nhọn lại (tháp suy thoái), quần thể bị khai thác quá mức',
        'Đỉnh tháp biến mất hoàn toàn',
        'Quần thể đang mở rộng mạnh mẽ',
        'Sức chứa môi trường K tăng vô hạn'
      ],
      answer: 0,
      explain: 'Thiếu hụt lớp cá non trước sinh sản khiến quần thể không có lứa bổ sung, dẫn đến suy giảm nghiêm trọng.'
    },
    {
      id: 'eco_x15', type: 'mcq', scope: 'pop',
      question: 'Đặc trưng nào sau đây KHÔNG phải là đặc trưng cơ bản của cấp độ quần thể mà là đặc trưng của quần xã sinh vật?',
      options: ['Mật độ cá thể', 'Tỉ lệ giới tính', 'Thành phần loài và loài ưu thế', 'Nhóm tuổi'],
      answer: 2,
      explain: 'Thành phần loài (độ đa dạng loài, loài ưu thế, loài đặc trưng) là đặc trưng của quần xã (nhiều loài), không phải của quần thể (1 loài).'
    },
    {
      id: 'eco_x16', type: 'mcq', scope: 'pop',
      question: 'Trong thực tiễn trồng trọt và chăn nuôi, việc bố trí mật độ cây trồng hoặc đàn vật nuôi hợp lí (không quá dày) chủ yếu nhằm mục đích:',
      options: [
        'Tăng tối đa tỉ lệ chết do thiếu oxy',
        'Giảm cạnh tranh gay gắt cùng loài về ánh sáng, nước, dinh dưỡng, giúp từng cá thể sinh trưởng và cho năng suất tối ưu',
        'Ngăn cản sự thụ phấn chéo',
        'Tạo điều kiện cho dịch bệnh lây lan nhanh'
      ],
      answer: 1,
      explain: 'Mật độ phù hợp tối ưu hóa nguồn sống trên đơn vị diện tích mà tránh hiện tượng tự tỉa thưa mạnh.'
    },
    {
      id: 'eco_x17', type: 'mcq', scope: 'pop',
      question: 'Biến động số lượng theo chu kì mùa thường biểu hiện rõ rệt nhất ở nhóm động vật nào ở vùng ôn đới và miền Bắc Việt Nam?',
      options: [
        'Muỗi, sâu bọ phát triển mạnh vào mùa xuân hè ấm ẩm và suy giảm vào mùa đông giá lạnh',
        'Vi khuẩn ưa nhiệt sống ở miệng núi lửa sâu 3000 m dưới đáy biển',
        'Động vật trong hang động tối hoàn toàn có nhiệt độ không đổi 20°C quanh năm',
        'Tảo đơn bào trong phòng thí nghiệm có đèn chiếu 24/24 giờ'
      ],
      answer: 0,
      explain: 'Chu kì mùa ảnh hưởng mạnh tới côn trùng, ếch nhái và chim di cư.'
    },
    {
      id: 'eco_x18', type: 'mcq', scope: 'pop',
      question: 'Hiện tượng "tỉa thưa tự nhiên" ở rừng cây thông hoặc rừng bạch đàn mọc dày chủ yếu là kết quả của:',
      options: ['Quan hệ hỗ trợ cùng loài', 'Quan hệ cạnh tranh cùng loài gay gắt về ánh sáng và chất khoáng', 'Quan hệ vật ăn thịt – con mồi', 'Quan hệ cộng sinh với nấm rễ'],
      answer: 1,
      explain: 'Các cây yếu hơn bị che khuất ánh sáng và cạnh tranh rễ sẽ chết dần, gọi là tự tỉa thưa.'
    },

    // === QUẦN XÃ SINH VẬT & DIỄN THẾ (scope: 'comm') ===
    {
      id: 'eco_x19', type: 'mcq', scope: 'comm',
      question: 'Mối quan hệ giữa vi khuẩn cố định đạm Rhizobium và rễ cây họ Đậu (vi khuẩn cung cấp đạm cho cây; cây cung cấp đường và nơi cư trú cho vi khuẩn; hai bên gắn bó thiết yếu) thuộc loại:',
      options: ['Hội sinh', 'Cộng sinh', 'Hợp tác không bắt buộc', 'Kí sinh'],
      answer: 1,
      explain: 'Cộng sinh là mối quan hệ chặt chẽ giữa hai loài mà cả hai đều có lợi (+/+) và thường bắt buộc/gắn bó mật thiết.'
    },
    {
      id: 'eco_x20', type: 'mcq', scope: 'comm',
      question: 'Chim mỏ đỏ đậu trên lưng trâu rừng để bắt ve bét làm thức ăn còn trâu rừng được làm sạch kí sinh trùng. Cả hai vẫn sống được nếu tách rời nhau. Mối quan hệ này là:',
      options: ['Cộng sinh bắt buộc', 'Hội sinh', 'Hợp tác (+/+)', 'Ức chế – cảm nhiễm'],
      answer: 2,
      explain: 'Hợp tác là quan hệ đôi bên cùng có lợi (+/+) nhưng không nhất thiết phải sống gắn bó bắt buộc suốt đời.'
    },
    {
      id: 'eco_x21', type: 'mcq', scope: 'comm',
      question: 'Cây phong lan bám trên thân cây gỗ lớn trong rừng mưa nhiệt đới để vươn lên đón ánh sáng, không lấy chất dinh dưỡng từ mạch dẫn của cây gỗ và không gây hại cho cây gỗ. Đây là quan hệ:',
      options: ['Kí sinh', 'Cạnh tranh khác loài', 'Hội sinh (+/0)', 'Vật ăn thịt – con mồi'],
      answer: 2,
      explain: 'Phong lan có lợi (+), cây gỗ không được lợi cũng không bị hại (0) → Hội sinh.'
    },
    {
      id: 'eco_x22', type: 'mcq', scope: 'comm',
      question: 'Cây tầm gửi bám trên cành cây bưởi, có giác mút đâm sâu vào mạch gỗ/mạch rây của cây bưởi để hút nước, muối khoáng và chất hữu cơ làm cây bưởi còi cọc. Đây là quan hệ:',
      options: ['Hội sinh', 'Nửa kí sinh (thuộc nhóm quan hệ Kí sinh – vật chủ)', 'Hợp tác', 'Cộng sinh'],
      answer: 1,
      explain: 'Tầm gửi lấy nước/khoáng từ cây chủ gây hại cho cây chủ (dù vẫn tự quang hợp một phần) nên xếp vào kí sinh (+/-).'
    },
    {
      id: 'eco_x23', type: 'mcq', scope: 'comm',
      question: 'Hiện tượng tảo giáp nở hoa gây "thủy triều đỏ" tiết ra độc tố vào nước làm chết hàng loạt cá, tôm xung quanh (bản thân tảo giáp không ăn cá tôm). Mối quan hệ này là:',
      options: ['Cộng sinh', 'Ức chế – cảm nhiễm (0 / −)', 'Hội sinh', 'Hợp tác'],
      answer: 1,
      explain: 'Một loài trong quá trình sống vô tình tiết chất độc gây hại cho loài khác mà không thu lợi từ việc giết đó → Ức chế cảm nhiễm.'
    },
    {
      id: 'eco_x24', type: 'mcq', scope: 'comm',
      question: 'Thí nghiệm của Gause (1934) nuôi chung hai loài trùng cỏ Paramecium aurelia và Paramecium caudatum có cùng nhu cầu thức ăn trong một bình nhỏ thì sau một thời gian P. caudatum bị loại bỏ hoàn toàn. Thí nghiệm chứng minh nguyên lí nào?',
      options: [
        'Nguyên lí cộng sinh bắt buộc',
        'Nguyên lí loại trừ cạnh tranh (hai loài có ổ sinh thái trùng hoàn toàn không thể cùng tồn tại bền vững)',
        'Sự phân tầng theo ánh sáng',
        'Hiện tượng diễn thế nguyên sinh'
      ],
      answer: 1,
      explain: 'Khi ổ sinh thái trùng nhau hoàn toàn về nguồn sống giới hạn, loài ưu thế cạnh tranh sẽ loại trừ loài kia.'
    },
    {
      id: 'eco_x25', type: 'mcq', scope: 'comm',
      question: 'Vì sao năm loài chim chích sống chung trên cùng một cây thông Bắc Mĩ nhưng vẫn cùng tồn tại ổn định lâu dài mà không loại trừ nhau?',
      options: [
        'Vì chúng thuộc cùng một loài sinh học',
        'Vì chúng phân li ổ sinh thái (kiếm ăn ở các tầng tán, cành trong và ngọn ngoài khác nhau trên cây)',
        'Vì chúng đều cộng sinh với rễ cây thông',
        'Vì cây thông không có lá'
      ],
      answer: 1,
      explain: 'Sự phân hóa ổ sinh thái giúp giảm bớt sự chồng lấn cạnh tranh và cho phép nhiều loài chung sống ổn định.'
    },
    {
      id: 'eco_x26', type: 'mcq', scope: 'comm',
      question: 'Trong một quần xã rừng ngập mặn ven biển, loài cây đước chiếm số lượng và sinh khối áp đảo, tạo môi trường sống cho phần lớn các loài động vật khác. Cây đước được gọi là:',
      options: ['Loài ngẫu nhiên', 'Loài ưu thế', 'Loài du nhập ngoại lai', 'Sinh vật phân giải bậc 3'],
      answer: 1,
      explain: 'Loài ưu thế đóng vai trò quan trọng nhất do sinh khối lớn, độ phong phú cao hoặc hoạt động mạnh quyết định tính chất quần xã.'
    },
    {
      id: 'eco_x27', type: 'mcq', scope: 'comm',
      question: 'Ở vùng triều đá Bắc Mĩ, sao biển Pisaster số lượng không nhiều nhưng ăn loài trai Mytilus; khi bỏ sao biển đi thì loài trai sinh sôi lấn át hết 15 loài không xương sống khác làm sụp đổ đa dạng loài. Sao biển là ví dụ kinh điển của:',
      options: ['Loài ngoại lai xâm hại', 'Loài chủ chốt (Keystone species)', 'Loài kí sinh', 'Sinh vật sản xuất'],
      answer: 1,
      explain: 'Loài chủ chốt (keystone species) có ảnh hưởng khống chế cấu trúc và duy trì đa dạng loài quần xã lớn hơn nhiều so với tỉ lệ sinh khối của nó.'
    },
    {
      id: 'eco_x28', type: 'mcq', scope: 'comm',
      question: 'Việc sử dụng ong mắt đỏ (đẻ trứng vào trứng sâu đục thân) để tiêu diệt sâu hại lúa thay cho thuốc trừ sâu hóa học là ứng dụng của biện pháp:',
      options: ['Khống chế sinh học', 'Diễn thế nguyên sinh', 'Gây đột biến đa bội', 'Bón phân vô cơ liều cao'],
      answer: 0,
      explain: 'Khống chế sinh học tận dụng thiên địch tự nhiên (kí sinh/vật ăn thịt) để kìm hãm số lượng sinh vật gây hại.'
    },
    {
      id: 'eco_x29', type: 'mcq', scope: 'comm',
      question: 'Sự phân tầng thẳng đứng của thực vật trong rừng mưa nhiệt đới (tầng vượt tán, tầng tán rừng, tầng dưới tán, tầng thảm tươi) có ý nghĩa sinh thái chính là:',
      options: [
        'Làm tăng cạnh tranh ánh sáng gay gắt cho đến khi chỉ còn 1 tầng',
        'Giúp các loài sử dụng hiệu quả nguồn ánh sáng theo từng mức cường độ và giảm cạnh tranh trực tiếp',
        'Ngăn chặn toàn bộ nước mưa thấm xuống đất',
        'Loại bỏ hoàn toàn động vật ăn thực vật'
      ],
      answer: 1,
      explain: 'Phân tầng là kết quả chọn lọc phân li ổ sinh thái ánh sáng/vi khí hậu trong quần xã.'
    },
    {
      id: 'eco_x30', type: 'mcq', scope: 'comm',
      question: 'Quá trình biến đổi tuần tự của quần xã trên một đảo núi lửa mới phun trào nguội lạnh hoàn toàn (chưa từng có đất hay sinh vật) từ địa y/rêu → cỏ → cây bụi → rừng cây gỗ gọi là:',
      options: ['Diễn thế thứ sinh', 'Diễn thế nguyên sinh', 'Biến động theo mùa', 'Hiệu ứng thắt cổ chai'],
      answer: 1,
      explain: 'Khởi đầu từ môi trường trống trơn chưa có mầm sống trước đó là diễn thế nguyên sinh.'
    },
    {
      id: 'eco_x31', type: 'mcq', scope: 'comm',
      question: 'Nhận định nào sau đây ĐÚNG khi so sánh Diễn thế nguyên sinh và Diễn thế thứ sinh?',
      options: [
        'Diễn thế thứ sinh luôn kéo dài lâu hơn diễn thế nguyên sinh',
        'Diễn thế nguyên sinh bắt đầu từ môi trường đã có đất mùn giàu dinh dưỡng',
        'Diễn thế thứ sinh diễn ra nhanh hơn vì môi trường đã có đất và nguồn hạt giống/mầm sống, có thể phục hồi rừng hoặc suy thoái nếu tác động xấu tiếp diễn',
        'Diễn thế thứ sinh không liên quan gì đến hoạt động của con người'
      ],
      answer: 2,
      explain: 'Diễn thế thứ sinh có sẵn nền đất và nguồn giống nên phục hồi (hoặc thoái hóa) nhanh hơn hẳn diễn thế nguyên sinh.'
    },
    {
      id: 'eco_x32', type: 'mcq', scope: 'comm',
      question: 'Sự du nhập các loài ngoại lai xâm hại (như ốc bươu vàng, cây mai dương ở Việt Nam) thường gây hậu quả nghiêm trọng nào cho quần xã bản địa?',
      options: [
        'Tăng gấp đôi số lượng mọi loài cá bản địa',
        'Không có thiên địch tự nhiên kiểm soát nên sinh sôi bùng phát, cạnh tranh lấn át và làm suy giảm đa dạng sinh học bản địa',
        'Tự động biến mất sau 1 tuần',
        'Làm giàu ngay lập tức cho nông nghiệp địa phương'
      ],
      answer: 1,
      explain: 'Loài ngoại lai xâm hại thoát khỏi sự khống chế của thiên địch nơi xuất xứ, đe dọa trực tiếp quần xã bản địa.'
    },
    {
      id: 'eco_x33', type: 'mcq', scope: 'comm',
      question: 'Trong quần xã, loài động vật có vú quý hiếm như Sao la chỉ phân bố hẹp tại dãy Trường Sơn (Việt Nam – Lào) được coi là:',
      options: ['Loài đặc hữu / Loài đặc trưng quý hiếm', 'Loài ngoại lai xâm hại', 'Sinh vật phân giải', 'Loài cỏ dại tiên phong'],
      answer: 0,
      explain: 'Loài chỉ phân bố ở một vùng địa lí hay sinh cảnh nhất định là loài đặc hữu / đặc trưng.'
    },
    {
      id: 'eco_x34', type: 'mcq', scope: 'comm',
      question: 'Khi chuyển đổi mô hình nông nghiệp từ trồng thuần một giống lúa (độc canh) sang mô hình "Lúa – Rươi" hoặc "Lúa – Tôm – Cá" trong sinh thái học nông nghiệp nhằm mục tiêu chính là:',
      options: [
        'Xóa bỏ hoàn toàn chu trình dinh dưỡng',
        'Tận dụng đa dạng chuỗi thức ăn, phân tầng ổ sinh thái và giảm sâu bệnh, nâng cao hiệu quả bền vững',
        'Làm cạn kiệt nguồn nước ngầm nhanh hơn',
        'Giảm độ đa dạng loài xuống mức thấp nhất'
      ],
      answer: 1,
      explain: 'Mô hình nông nghiệp sinh thái tích hợp giúp tận dụng phụ phẩm và khống chế sinh học tự nhiên.'
    },
    {
      id: 'eco_x35', type: 'mcq', scope: 'comm',
      question: 'Biện pháp hiệu quả nhất để ngăn chặn xu hướng diễn thế thoái hóa biến rừng thành đồi trọc trơ sỏi đá là:',
      options: [
        'Đốt nương làm rẫy liên tục hàng năm',
        'Ngăn chặn chặt phá rừng trái phép, trồng rừng phủ xanh đất trống và bảo tồn nguồn gene cây bản địa',
        'Thả hàng loạt động vật ăn cỏ ngoại lai vào rừng non',
        'Bơm thuốc diệt cỏ khắp khu rừng'
      ],
      answer: 1,
      explain: 'Bảo vệ thảm thực vật và phục hồi lớp phủ rừng bản địa giữ ẩm, giữ đất và thúc đẩy diễn thế phục hồi.'
    },
    {
      id: 'eco_x36', type: 'mcq', scope: 'comm',
      question: 'Hiện tượng nấm rễ cộng sinh giúp cây thông tăng diện tích hấp thụ nước và muối khoáng (nhờ sợi nấm tỏa rộng trong đất), còn nấm nhận carbohydrate từ cây thông thuộc loại quan hệ:',
      options: ['Kí sinh', 'Cộng sinh', 'Hội sinh', 'Ức chế cảm nhiễm'],
      answer: 1,
      explain: 'Cả nấm rễ và cây chủ đều có lợi thiết thực và gắn bó chặt chẽ (+/+) → Cộng sinh.'
    },
    {
      id: 'eco_x37', type: 'mcq', scope: 'comm',
      question: 'Khi so sánh quần xã rừng mưa nhiệt đới với quần xã sa mạc khô hạn, nhận định nào sau đây Đúng?',
      options: [
        'Sa mạc có độ đa dạng loài cao hơn rừng mưa nhiệt đới',
        'Rừng mưa nhiệt đới có độ đa dạng loài rất cao, lưới thức ăn phức tạp nên ổn định sinh thái cao hơn sa mạc',
        'Rừng mưa nhiệt đới không có sinh vật phân giải',
        'Sa mạc có số tầng tán thực vật nhiều gấp 5 lần rừng mưa'
      ],
      answer: 1,
      explain: 'Độ đa dạng loài và độ phức tạp lưới thức ăn quyết định tính ổn định cao của quần xã.'
    },
    {
      id: 'eco_x38', type: 'mcq', scope: 'comm',
      question: 'Nguyên nhân bên trong (nội tại) chủ yếu thúc đẩy diễn thế sinh thái tự nhiên diễn ra qua nhiều giai đoạn nối tiếp nhau là:',
      options: [
        'Sự cạnh tranh gay gắt giữa các loài và tác động cải tạo môi trường của chính quần xã sinh vật ở giai đoạn trước khiến môi trường không còn phù hợp với chính nó nữa mà thuận lợi cho nhóm loài mới',
        'Sự thay đổi quỹ đạo Mặt Trăng quanh Trái Đất hàng tháng',
        'Con người cố tình thay đổi màu sắc thực vật',
        'Không có sự thay đổi nào của đất và vi khí hậu'
      ],
      answer: 0,
      explain: 'Mỗi quần xã tự biến đổi môi trường (đất, độ che bóng, mùn hữu cơ) tạo điều kiện cho quần xã mới thay thế.'
    },
    {
      id: 'eco_x39', type: 'mcq', scope: 'comm',
      question: 'Một loài thực vật thân thảo có hoa thụ phấn nhờ gió và một loài côn trùng chuyên ăn lá loài thực vật đó có ổ sinh thái:',
      options: [
        'Trùng hoàn toàn ở mọi chiều dinh dưỡng',
        'Khác biệt về bậc dinh dưỡng nhưng liên quan chặt chẽ qua mối quan hệ sinh vật sản xuất – sinh vật tiêu thụ bậc 1',
        'Không bao giờ gặp nhau trong cùng hệ sinh thái',
        'Thuộc cùng một quần thể'
      ],
      answer: 1,
      explain: 'Cây xanh là SV sản xuất, côn trùng ăn lá là SV tiêu thụ bậc 1 trong cùng chuỗi thức ăn.'
    },
    {
      id: 'eco_x40', type: 'mcq', scope: 'comm',
      question: 'Động vật nào dưới đây thuộc bậc dinh dưỡng cấp 3 trong chuỗi thức ăn: Cỏ → Châu chấu → Ếch đồng → Rắn hổ mang → Đại bàng?',
      options: ['Cỏ', 'Châu chấu', 'Ếch đồng', 'Rắn hổ mang'],
      answer: 2,
      explain: 'Bậc 1: Cỏ (SV sản xuất); Bậc 2: Châu chấu (SVTT bậc 1); Bậc 3: Ếch đồng (SVTT bậc 2).'
    },

    // === HỆ SINH THÁI, CHU TRÌNH VẬT CHẤT & BẢO TỒN (scope: 'eco') ===
    {
      id: 'eco_x41', type: 'mcq', scope: 'eco',
      question: 'Trong một hệ sinh thái hoàn chỉnh, nhóm sinh vật nào đóng vai trò bắt buộc để biến đổi chất hữu cơ từ xác chết sinh vật thành chất vô cơ trả lại cho môi trường đất và nước?',
      options: ['Sinh vật tiêu thụ bậc 3', 'Sinh vật phân giải (vi khuẩn hoại sinh, nấm)', 'Thực vật hạt kín ký sinh', 'Động vật ăn thịt đầu bảng'],
      answer: 1,
      explain: 'Sinh vật phân giải khép kín vòng tuần hoàn vật chất bằng cách khoáng hóa chất hữu cơ thành chất vô cơ.'
    },
    {
      id: 'eco_x42', type: 'mcq', scope: 'eco',
      question: 'Trong hai chuỗi thức ăn cùng tồn tại ở đồng ruộng: (1) Lúa → Sâu đục thân → Chim sâu; (2) Mùn bã hữu cơ → Giun đất → Gà rừng. Nhận định nào đúng về mắt xích khởi đầu của chuỗi (2)?',
      options: [
        'Khởi đầu bằng sinh vật sản xuất quang hợp',
        'Khởi đầu bằng mùn bã hữu cơ (sinh vật phân hủy / ăn mùn bã)',
        'Không có sự tham gia của sinh vật sống',
        'Năng lượng ở Gà rừng cao hơn năng lượng trong Mùn bã hữu cơ'
      ],
      answer: 1,
      explain: 'Hệ sinh thái có hai kiểu chuỗi thức ăn: khởi đầu bằng SV tự dưỡng và khởi đầu bằng mùn bã hữu cơ.'
    },
    {
      id: 'eco_x43', type: 'mcq', scope: 'eco',
      question: 'Loại hệ sinh thái nào sau đây là hệ sinh thái NHÂN TẠO cần có con người thường xuyên bổ sung thêm năng lượng (phân bón, công cày bừa, phòng trừ sâu) để duy trì năng suất cao?',
      options: ['Rừng nguyên sinh Cúc Phương', 'Cánh đồng lúa thâm canh và ao nuôi cá công nghiệp', 'Rạn san hô tự nhiên ngoài khơi', 'Thảo nguyên tự nhiên châu Phi'],
      answer: 1,
      explain: 'Hệ sinh thái nông nghiệp có độ đa dạng thấp, khả năng tự điều chỉnh kém nên cần sự chăm sóc và vật tư bổ sung từ con người.'
    },
    {
      id: 'eco_x44', type: 'mcq', scope: 'eco',
      question: 'Trong tháp sinh thái, nếu khảo sát 1 cây sồi cổ thụ khổng lồ nuôi sống 10.000 con sâu ăn lá và 50 con chim ăn sâu, tháp số lượng biểu diễn trường hợp này sẽ có hình dạng:',
      options: [
        'Chuẩn hoàn toàn với đáy cực lớn',
        'Đáy rất hẹp (1 cây) rồi phình to ở tầng bậc 2 (10.000 con sâu) — dạng tháp số lượng biến dạng / đảo ngược phần đáy',
        'Chiều rộng mọi tầng bằng nhau',
        'Không thể dựng được bậc 2'
      ],
      answer: 1,
      explain: 'Tháp số lượng phụ thuộc kích thước từng cá thể nên 1 cây lớn có thể nuôi hàng nghìn côn trùng nhỏ tạo dạng phình giữa.'
    },
    {
      id: 'eco_x45', type: 'mcq', scope: 'eco',
      question: 'Hiện tượng "khuếch đại sinh học" (tích lũy sinh học) đối với các độc chất khó phân hủy như thuốc trừ sâu DDT hoặc thủy ngân khiến nồng độ chất độc đạt mức cao nhất ở:',
      options: [
        'Nước mưa ban đầu',
        'Sinh vật sản xuất (thực vật phù du)',
        'Sinh vật tiêu thụ bậc cao nhất ở đỉnh chuỗi thức ăn (VD: chim ưng, cá mập, người)',
        'Các hạt cát ở đáy sông'
      ],
      answer: 2,
      explain: 'Chất độc bền vững hòa tan trong mô mỡ không bị phân giải và tăng dần nồng độ qua mỗi bậc dinh dưỡng.'
    },
    {
      id: 'eco_x46', type: 'mcq', scope: 'eco',
      question: 'Trong chu trình Carbon toàn cầu, quá trình nào sau đây trực tiếp rút khí CO₂ từ khí quyển để chuyển hóa thành hợp chất hữu cơ dự trữ năng lượng?',
      options: [
        'Hô hấp tế bào ở động vật',
        'Quá trình quang hợp ở thực vật, tảo và vi khuẩn lam',
        'Đốt cháy than đá và dầu mỏ',
        'Phân giải xác động vật bằng vi khuẩn hoại sinh'
      ],
      answer: 1,
      explain: 'Quang hợp là con đường sinh học chính hấp thụ CO₂ khí quyển và tạo sinh khối.'
    },
    {
      id: 'eco_x47', type: 'mcq', scope: 'eco',
      question: 'Trong chu trình Nitrogen, vì sao nhà nông thường cày xới cho đất tơi xốp thoáng khí trước khi gieo trồng?',
      options: [
        'Để kích thích vi khuẩn phản nitrat hóa biến NO₃⁻ bay mất thành N₂',
        'Để tạo môi trường giàu O₂ giúp vi khuẩn cố định đạm hiếu khí và vi khuẩn nitrat hóa hoạt động mạnh, đồng thời hạn chế vi khuẩn kị khí phản nitrat hóa làm mất đạm của đất',
        'Để tiêu diệt toàn bộ giun đất',
        'Để tăng tốc độ rửa trôi chất dinh dưỡng'
      ],
      answer: 1,
      explain: 'Vi khuẩn phản nitrat hóa (NO₃⁻ → N₂) hoạt động mạnh trong đất bí chặt, ngập úng thiếu oxy; làm đất thoáng sẽ giữ đạm hiệu quả.'
    },
    {
      id: 'eco_x48', type: 'mcq', scope: 'eco',
      question: 'Cộng đồng nông dân Việt Nam từ xưa truyền câu "Lúa chiêm lấp ló đầu bờ / Hễ nghe tiếng sấm phất cờ mà lên". Về mặt chu trình Nitrogen, tia chớp (sấm sét) giúp ích cho cây lúa nhờ:',
      options: [
        'Cung cấp ánh sáng xanh cho quang hợp ban đêm',
        'Năng lượng tia lửa điện làm N₂ và O₂ trong không khí phản ứng tạo nitrogen oxide, theo nước mưa biến thành ion NO₃⁻ bón đạm tự nhiên cho cây',
        'Tiêu diệt hết tảo lam cộng sinh trong ruộng',
        'Biến nước mưa thành khí CO₂'
      ],
      answer: 1,
      explain: 'Cố định đạm lí – hóa trong khí quyển nhờ sấm sét tạo NO₃⁻ theo mưa xuống đất.'
    },
    {
      id: 'eco_x49', type: 'mcq', scope: 'eco',
      question: 'Hiện tượng "phú dưỡng hóa" (eutrophication) ở các ao hồ đô thị nhận nhiều nước thải giàu phân đạm (N) và lân (P) gây hậu quả gì?',
      options: [
        'Làm nước hồ trong vắt không có sinh vật nào',
        'Tảo bùng phát quá mức ("nở hoa") rồi chết hàng loạt; vi khuẩn phân hủy xác tảo tiêu thụ cạn kiệt O₂ hòa tan làm cá tôm chết ngạt',
        'Tăng hàm lượng O₂ hòa tan lên gấp 10 lần cả ngày lẫn đêm',
        'Chuyển hồ nước ngọt thành đại dương'
      ],
      answer: 1,
      explain: 'Phú dưỡng hóa gây thiếu hụt oxy nghiêm trọng ở tầng nước đáy do phân hủy xác tảo hàng loạt.'
    },
    {
      id: 'eco_x50', type: 'mcq', scope: 'eco',
      question: 'Loại khu sinh học (Biome) trên cạn có năng suất sơ cấp tinh trên một đơn vị diện tích cao nhất và đa dạng sinh học lớn nhất Trái Đất là:',
      options: ['Đài nguyên vùng cực (Tundra)', 'Hoang mạc nhiệt đới', 'Rừng mưa nhiệt đới', 'Rừng lá kim phương Bắc (Taiga)'],
      answer: 2,
      explain: 'Nhờ nhiệt độ ấm, lượng mưa dồi dào và bức xạ mặt trời ổn định quanh năm, rừng mưa nhiệt đới giàu loài và có năng suất sinh học cao nhất trên cạn.'
    },
    {
      id: 'eco_x51', type: 'mcq', scope: 'eco',
      question: 'Việc phát thải khí CO₂, CH₄, N₂O vượt mức từ đốt nhiên liệu hóa thạch và phá rừng gây tác động trực tiếp nào sau đây lên hệ sinh thái toàn cầu?',
      options: [
        'Làm Trái Đất lạnh dần dẫn đến kỉ băng hà tức thì',
        'Gia tăng hiệu ứng nhà kính, gây biến đổi khí hậu, nóng lên toàn cầu, băng tan và nước biển dâng',
        'Làm tăng gấp đôi diện tích rừng mưa nhiệt đới',
        'Làm ngưng tụ hoàn toàn chu trình nước'
      ],
      answer: 1,
      explain: 'Khí nhà kính giữ bức xạ nhiệt hồng ngoại làm tăng nhiệt độ trung bình toàn cầu.'
    },
    {
      id: 'eco_x52', type: 'mcq', scope: 'eco',
      question: 'Khái niệm "Sinh thái học phục hồi" (Restoration ecology) trong SGK Sinh học 12 KNTT tập trung vào mục tiêu nào?',
      options: [
        'Khai thác triệt để gỗ quý ở các vườn quốc gia',
        'Sử dụng các nguyên lí sinh thái học để tái lập cấu trúc và chức năng của các hệ sinh thái đã bị suy thoái (như trồng lại rừng ngập mặn, phục hồi rạn san hô)',
        'Thay thế toàn bộ rừng tự nhiên bằng rừng nhựa nhân tạo',
        'Ngăn cấm mọi nghiên cứu khoa học tự nhiên'
      ],
      answer: 1,
      explain: 'Sinh thái học phục hồi giúp trả lại cân bằng sinh thái và dịch vụ hệ sinh thái cho những khu vực bị tàn phá.'
    },
    {
      id: 'eco_x53', type: 'mcq', scope: 'eco',
      question: 'Bảo tồn nguyên vị (In-situ conservation) đối với một loài thú quý hiếm (như Voọc chà vá chân nâu ở Sơn Trà) được thực hiện bằng cách nào?',
      options: [
        'Đưa toàn bộ cá thể vào nuôi trong chuồng ở vườn thú thành phố lớn',
        'Bảo vệ ngay tại môi trường sống tự nhiên của chúng (lập vườn quốc gia, khu bảo tồn thiên nhiên, chống săn bắt)',
        'Đông lạnh tinh trùng và phôi trong phòng thí nghiệm',
        'Chỉ lưu giữ bộ xương trong bảo tàng'
      ],
      answer: 1,
      explain: 'Bảo tồn nguyên vị (tại chỗ) giữ nguyên loài gắn liền với hệ sinh thái tự nhiên bản địa của nó; vườn thú/ngân hàng gene là bảo tồn chuyển vị (ex-situ).'
    },
    {
      id: 'eco_x54', type: 'mcq', scope: 'eco',
      question: 'Trong tháp sinh thái năng lượng, khoảng năng lượng thất thoát lớn nhất (~70%) ở mỗi bậc dinh dưỡng đi đâu?',
      options: [
        'Tích lũy vĩnh viễn thành kim loại nặng trong đất',
        'Bị tiêu hao qua hoạt động hô hấp tế bào và tỏa nhiệt ra môi trường',
        'Chuyển ngược lên Mặt Trời thành ánh sáng',
        'Biến thành nguyên tố phóng xạ'
      ],
      answer: 1,
      explain: 'Sinh vật sử dụng phần lớn năng lượng đồng hóa cho trao đổi chất, vận động, duy trì thân nhiệt và tỏa nhiệt qua hô hấp.'
    },
    {
      id: 'eco_x55', type: 'mcq', scope: 'eco',
      question: 'Rừng ngập mặn ven biển (như Cần Giờ, Cà Mau) đóng vai trò "lá chắn xanh" quan trọng nhất trong việc bảo vệ vùng ven biển trước biến đổi khí hậu vì:',
      options: [
        'Làm tăng tốc độ xói lở bờ biển nhanh hơn',
        'Cản sóng thần/triều cường chống xói lở, lắng đọng phù sa, làm vườn ươm hải sản và hấp thụ lượng lớn carbon ("carbon xanh")',
        'Chỉ mọc được ở vùng núi đá cao 2000 m',
        'Thải ra rất nhiều khí methane độc hại hơn than đá'
      ],
      answer: 1,
      explain: 'Hệ sinh thái rừng ngập mặn có chức năng phòng hộ bờ biển, nuôi dưỡng đa dạng sinh học biển và lưu giữ carbon rất hiệu quả.'
    },
    {
      id: 'eco_x56', type: 'mcq', scope: 'eco',
      question: 'Khi ăn thịt (bậc dinh dưỡng cao) so với ăn ngũ cốc/rau quả (bậc dinh dưỡng thấp) từ cùng một diện tích đất nông nghiệp, tại sao chế độ ăn nhiều thực vật lại nuôi sống được nhiều người hơn về mặt năng lượng?',
      options: [
        'Vì thực vật không cần nước để sống',
        'Vì giảm số bậc dinh dưỡng trung gian giúp hạn chế sự mất mát ~90% năng lượng qua mỗi bậc',
        'Vì bò và gà quang hợp tạo ra thêm năng lượng mặt trời',
        'Vì thực vật là sinh vật phân giải'
      ],
      answer: 1,
      explain: 'Cắt ngắn chuỗi thức ăn giúp con người nhận trực tiếp năng lượng tích lũy ở sinh vật sản xuất mà không thất thoát qua gia súc.'
    },
    {
      id: 'eco_x57', type: 'mcq', scope: 'eco',
      question: 'Trong chu trình nước toàn cầu, đại bộ phận nước quay trở lại khí quyển từ đất liền và đại dương thông qua hai quá trình chính nào?',
      options: [
        'Sự đóng băng và lắng đọng trầm tích đá vôi',
        'Sự bốc hơi từ đại dương/mặt đất và sự thoát hơi nước qua khí khổng thực vật',
        'Sự cố định đạm và nitrat hóa',
        'Quang phân li nước ở động vật'
      ],
      answer: 1,
      explain: 'Nhờ năng lượng mặt trời, nước bay hơi từ mặt biển, sông hồ và thoát hơi qua thảm thực vật lên khí quyển tạo mây mưa.'
    },
    {
      id: 'eco_x58', type: 'mcq', scope: 'eco',
      question: 'Đâu là nguyên tắc cốt lõi của "Phát triển bền vững" trong quản lí tài nguyên sinh vật và môi trường?',
      options: [
        'Dừng hoàn toàn mọi hoạt động sản xuất kinh tế của con người',
        'Khai thác triệt để hôm nay, thế hệ sau tự tìm hành tinh khác',
        'Đáp ứng nhu cầu phát triển của thế hệ hiện tại mà không làm tổn hại đến khả năng đáp ứng nhu cầu của các thế hệ tương lai',
        'Thay thế hết đa dạng sinh học bằng công nghiệp hóa chất'
      ],
      answer: 2,
      explain: 'Phát triển bền vững kết hợp hài hòa ba trụ cột: Kinh tế – Xã hội – Bảo vệ môi trường và đa dạng sinh học.'
    },
    {
      id: 'eco_x59', type: 'mcq', scope: 'eco',
      question: 'Trong mô hình Lưới thức ăn 7 loài trên phần mềm (Cỏ & Cây bụi → Sâu / Chuột / Thỏ → Nhái → Rắn → Diều hâu), nếu loài Nhái bị đánh bắt cạn kiệt trong thời gian ngắn thì hậu quả trực tiếp nhất trước mắt có thể xảy ra là:',
      options: [
        'Số lượng Sâu tăng nhanh do thiếu vật ăn thịt, đồng thời nguồn thức ăn của Rắn suy giảm',
        'Cỏ phát triển bùng nổ không giới hạn vì Nhái không ăn Cỏ nữa',
        'Diều hâu chuyển sang quang hợp',
        'Thỏ biến mất ngay lập tức'
      ],
      answer: 0,
      explain: 'Trong lưới thức ăn, mất đi loài mắt xích trung gian gây mất cân bằng cả con mồi (Sâu tăng) lẫn vật ăn thịt bậc trên (Rắn thiếu mồi).'
    },
    {
      id: 'eco_x60', type: 'mcq', scope: 'eco',
      question: 'Nhận định nào sau đây ĐÚNG khi nói về năng suất sinh học của hệ sinh thái?',
      options: [
        'Năng suất sơ cấp tinh (NPP) bằng tổng năng lượng ánh sáng Mặt Trời chiếu xuống lá',
        'NPP = Năng suất sơ cấp thô (GPP) − Phần năng lượng tiêu hao cho hô hấp (R) của sinh vật sản xuất',
        'Năng suất thứ cấp là năng suất do tảo thực vật tạo ra nhờ quang hợp',
        'Hiệu suất sinh thái trung bình giữa hai bậc dinh dưỡng liền kề luôn đạt 90%'
      ],
      answer: 1,
      explain: 'NPP = GPP − R là lượng chất hữu cơ thực sự tích lũy tạo sinh khối mới ở SV sản xuất mà bậc tiêu thụ có thể khai thác.'
    },
    {
      id: 'eco_x61', type: 'mcq', scope: 'eco',
      question: 'Ba cấp độ của Đa dạng sinh học cần được bảo vệ đồng bộ bao gồm:',
      options: [
        'Đa dạng kích thước, đa dạng màu sắc và đa dạng tuổi thọ',
        'Đa dạng di truyền (nguồn gene), đa dạng loài và đa dạng hệ sinh thái',
        'Đa dạng vi khuẩn, đa dạng đá và đa dạng khí hậu',
        'Đa dạng tế bào, đa dạng mô và đa dạng cơ quan'
      ],
      answer: 1,
      explain: 'Công ước Đa dạng sinh học phân loại 3 cấp độ cốt lõi: đa dạng gene (trong loài), đa dạng loài (trong quần xã) và đa dạng hệ sinh thái.'
    },
    {
      id: 'eco_x62', type: 'mcq', scope: 'eco',
      question: 'Biện pháp "hành lang đa dạng sinh học" (nối liền hai khu rừng bảo tồn bị chia cắt bởi đường cao tốc bằng cầu vượt sinh thái trồng cây) giúp ích chủ yếu cho:',
      options: [
        'Ngăn cản hoàn toàn sự di chuyển của động vật',
        'Tái kết nối dòng gene giữa các quần thể bị phân mảnh, giúp động vật di cư tìm bạn tình và thức ăn, giảm suy thoái cận huyết',
        'Tăng tốc độ tai nạn giao thông',
        'Phá hủy quần xã rừng hai bên đường'
      ],
      answer: 1,
      explain: 'Chống phân mảnh sinh cảnh bằng hành lang sinh thái duy trì kích thước hiệu quả và dòng gene quần thể.'
    },

    // === CÂU HỎI ĐÚNG / SAI (12 câu: eco_x63 .. eco_x74) ===
    {
      id: 'eco_x63', type: 'tf', scope: 'pop',
      question: 'Khi phân tích đường cong tăng trưởng chữ J và chữ S của quần thể sinh vật, mỗi phát biểu sau Đúng hay Sai?',
      statements: [
        { text: 'a) Đường cong chữ J mô tả sự tăng trưởng theo tiềm năng sinh học trong điều kiện môi trường không bị giới hạn.', answer: true, explain: 'Đúng.' },
        { text: 'b) Đường cong chữ S bị giới hạn bởi sức chứa K của môi trường (thức ăn, nơi ở, dịch bệnh, kẻ thù).', answer: true, explain: 'Đúng.' },
        { text: 'c) Trên đường cong chữ S, tốc độ tăng trưởng quần thể tăng mãi không bao giờ giảm ngay cả khi N vượt K.', answer: false, explain: 'Sai. Khi N vượt quá K/2, tốc độ tăng trưởng bắt đầu giảm dần và khi N > K thì tăng trưởng âm.' },
        { text: 'd) Để khai thác bền vững quần thể cá với sản lượng tối đa, nên giữ kích thước đàn cá dao động quanh K/2.', answer: true, explain: 'Đúng.' }
      ]
    },
    {
      id: 'eco_x64', type: 'tf', scope: 'pop',
      question: 'Xét 3 kiểu phân bố cá thể trong không gian của quần thể sinh vật. Các nhận định sau Đúng hay Sai?',
      statements: [
        { text: 'a) Phân bố theo nhóm xảy ra phổ biến nhất khi điều kiện sống không đồng đều và các cá thể có xu hướng quần tụ hỗ trợ nhau.', answer: true, explain: 'Đúng.' },
        { text: 'b) Phân bố đồng đều có ý nghĩa sinh thái là tăng cường sự hỗ trợ săn mồi theo bầy đàn.', answer: false, explain: 'Sai. Phân bố đồng đều xuất hiện khi cạnh tranh gay gắt/lãnh thổ để giảm mức độ cạnh tranh trực tiếp.' },
        { text: 'c) Phân bố ngẫu nhiên thường gặp khi điều kiện môi trường đồng nhất và các cá thể ít cạnh tranh gay gắt cũng như không tập trung bầy đàn.', answer: true, explain: 'Đúng (VD: các loài sâu sống tán cây đồng nhất, sò sống vùng bãi cát triều bằng phẳng).' },
        { text: 'd) Mật độ cá thể trong quần thể là đại lượng bất biến, không bao giờ thay đổi theo mùa.', answer: false, explain: 'Sai. Mật độ thay đổi theo mùa, năm, điều kiện thời tiết và nguồn thức ăn.' }
      ]
    },
    {
      id: 'eco_x65', type: 'tf', scope: 'comm',
      question: 'Phân biệt các mối quan hệ sinh thái giữa các loài trong quần xã. Mỗi phát biểu sau Đúng hay Sai?',
      statements: [
        { text: 'a) Cây tơ hồng bám trên cây cúc tần hút chất dinh dưỡng là quan hệ cộng sinh.', answer: false, explain: 'Sai. Tơ hồng hoàn toàn không có diệp lục, hút nhựa từ cây chủ gây hại cho cây chủ → Kí sinh.' },
        { text: 'b) Cá ép bám vào cá lớn để được đưa đi xa và ăn thức ăn thừa mà không làm hại cá lớn là quan hệ hội sinh.', answer: true, explain: 'Đúng (+/0).' },
        { text: 'c) Địa y (sự sống chung giữa nấm và tảo đơn bào/vi khuẩn lam) là ví dụ điển hình của quan hệ cộng sinh.', answer: true, explain: 'Đúng (+/+ gắn bó chặt chẽ).' },
        { text: 'd) Trong tự nhiên, mối quan hệ vật ăn thịt – con mồi giúp khống chế số lượng cả hai loài và loại bỏ các con mồi yếu bệnh tật.', answer: true, explain: 'Đúng.' }
      ]
    },
    {
      id: 'eco_x66', type: 'tf', scope: 'comm',
      question: 'Xét hiện tượng Diễn thế sinh thái trên một vùng đất sau khi cháy rừng tự nhiên. Các phát biểu sau Đúng hay Sai?',
      statements: [
        { text: 'a) Đây là quá trình diễn thế thứ sinh vì trước đó đã có quần xã rừng tồn tại và vẫn còn đất, mầm hạt giống.', answer: true, explain: 'Đúng.' },
        { text: 'b) Quá trình diễn thế diễn ra hoàn toàn độc lập với những biến đổi của lớp đất mặt và ánh sáng tầng đáy.', answer: false, explain: 'Sai. Chính sự biến đổi của môi trường đất, độ ẩm và che phủ ánh sáng do quần xã tạo ra thúc đẩy diễn thế.' },
        { text: 'c) Nếu được bảo vệ nghiêm ngặt khỏi tác động chặt phá mới, khu vực có thể dần phục hồi qua các giai đoạn cỏ → cây bụi → cây gỗ nhỏ → rừng ổn định.', answer: true, explain: 'Đúng.' },
        { text: 'd) Độ đa dạng loài thường có xu hướng tăng dần trong diễn thế phục hồi rừng.', answer: true, explain: 'Đúng.' }
      ]
    },
    {
      id: 'eco_x67', type: 'tf', scope: 'eco',
      question: 'Xét một lưới thức ăn ở đồng cỏ: Cỏ → Sâu / Thỏ / Chuột; Sâu → Chim chích; Chuột → Rắn; Thỏ và Rắn → Đại bàng. Các nhận định sau Đúng hay Sai?',
      statements: [
        { text: 'a) Cỏ là sinh vật sản xuất duy nhất trong lưới thức ăn mô tả trên.', answer: true, explain: 'Đúng.' },
        { text: 'b) Loài Đại bàng có thể vừa thuộc bậc dinh dưỡng cấp 3 (qua Thỏ), vừa thuộc bậc dinh dưỡng cấp 4 (qua Chuột → Rắn).', answer: true, explain: 'Đúng. Cỏ(1) → Thỏ(2) → Đại bàng(3); Cỏ(1) → Chuột(2) → Rắn(3) → Đại bàng(4).' },
        { text: 'c) Nếu Cỏ bị phun thuốc diệt cỏ làm chết hoàn toàn, chuỗi thức ăn sẽ không bị ảnh hưởng vì Đại bàng ăn thịt Thỏ và Rắn.', answer: false, explain: 'Sai. Mất sinh vật sản xuất làm đứt nguồn năng lượng đầu vào, toàn bộ các bậc tiêu thụ đều sụp đổ.' },
        { text: 'd) Trong lưới thức ăn trên, Rắn là sinh vật tiêu thụ bậc 2 (thuộc bậc dinh dưỡng cấp 3).', answer: true, explain: 'Đúng.' }
      ]
    },
    {
      id: 'eco_x68', type: 'tf', scope: 'eco',
      question: 'Khi tìm hiểu Chu trình Nitrogen trong tự nhiên, các phát biểu sau Đúng hay Sai?',
      statements: [
        { text: 'a) Thực vật có thể hấp thụ trực tiếp khí N₂ trong không khí qua khí khổng ở lá để tổng hợp amino acid mà không cần vi khuẩn.', answer: false, explain: 'Sai. Thực vật chỉ hấp thụ dạng khoáng NH₄⁺ và NO₃⁻ trong đất nhờ rễ (trừ cây có vi khuẩn cộng sinh chuyển N₂ trước).' },
        { text: 'b) Vi khuẩn Rhizobium trong nốt sần rễ cây họ Đậu có enzyme nitrogenase chuyển hóa N₂ thành NH₃.', answer: true, explain: 'Đúng.' },
        { text: 'c) Việc trồng luân canh hoặc xen canh cây họ Đậu giúp bổ sung đạm sinh học làm tăng độ phì nhiêu của đất.', answer: true, explain: 'Đúng.' },
        { text: 'd) Vi khuẩn phản nitrat hóa chuyển nitrate (NO₃⁻) thành khí N₂ bay vào khí quyển, đặc biệt mạnh khi đất ngập úng kị khí.', answer: true, explain: 'Đúng.' }
      ]
    },
    {
      id: 'eco_x69', type: 'tf', scope: 'eco',
      question: 'Phân tích sự chuyển hóa năng lượng và vật chất trong một hệ sinh thái tự nhiên. Mỗi nhận định sau Đúng hay Sai?',
      statements: [
        { text: 'a) Thực vật sử dụng khoảng 100% tổng bức xạ Mặt Trời chiếu xuống lá để tổng hợp chất hữu cơ.', answer: false, explain: 'Sai. Thực vật chỉ sử dụng khoảng 0,2%–1% năng lượng ánh sáng chiếu tới cho quang hợp.' },
        { text: 'b) Năng lượng truyền từ bậc dinh dưỡng thấp lên bậc dinh dưỡng cao có hiệu suất sinh thái phổ biến quanh 10%.', answer: true, explain: 'Đúng.' },
        { text: 'c) Tất cả 100% vật chất hữu cơ ở bậc sinh vật tiêu thụ đỉnh được tái chế hoàn toàn bởi sinh vật phân giải trong một ngày.', answer: false, explain: 'Sai. Tốc độ phân giải phụ thuộc nhiệt độ, độ ẩm, bản chất xác bã (lignin phân giải chậm; có phần lắng đọng than đá/dầu mỏ qua hàng triệu năm).' },
        { text: 'd) Tháp năng lượng là thước đo chính xác nhất cho biết độ bền vững của dòng năng lượng qua các bậc dinh dưỡng.', answer: true, explain: 'Đúng.' }
      ]
    },
    {
      id: 'eco_x70', type: 'tf', scope: 'pop',
      question: 'Khi nghiên cứu tác động của các nhân tố sinh thái lên cơ thể sinh vật, các nhận định sau Đúng hay Sai?',
      statements: [
        { text: 'a) Sinh vật có giới hạn sinh thái càng rộng đối với nhiều nhân tố thì thường có vùng phân bố địa lí càng rộng.', answer: true, explain: 'Đúng (VD: các loài rộng nhiệt, rộng muối phân bố rất rộng).' },
        { text: 'b) Động vật biến nhiệt (như cá, ếch, bò sát) có thân nhiệt ít phụ thuộc vào nhiệt độ môi trường bên ngoài.', answer: false, explain: 'Sai. Động vật biến nhiệt có thân nhiệt biến đổi theo nhiệt độ môi trường; động vật đẳng nhiệt (chim, thú) mới giữ thân nhiệt ổn định.' },
        { text: 'c) Cây ưa bóng (như lá lốt, vạn niên thanh) thường có bản lá mỏng, ít lớp mô giậu và hàm lượng diệp lục b cao để tận dụng ánh sáng khuếch tán dưới tán rừng.', answer: true, explain: 'Đúng.' },
        { text: 'd) Theo quy luật tác động tổng hợp của các nhân tố sinh thái, mọi nhân tố đều tác động độc lập, không ảnh hưởng lẫn nhau.', answer: false, explain: 'Sai. Các nhân tố sinh thái tác động qua lại tổng hợp; sự thay đổi của nhân tố này có thể làm thay đổi ngưỡng tác động của nhân tố khác.' }
      ]
    },
    {
      id: 'eco_x71', type: 'tf', scope: 'eco',
      question: 'Xét các biện pháp quản lí tài nguyên thiên nhiên và bảo tồn đa dạng sinh học. Các nhận định sau Đúng hay Sai?',
      statements: [
        { text: 'a) Cứu hộ và nuôi nhân giống rùa biển/sếu đầu đỏ trong trung tâm chuyên biệt rồi thả về tự nhiên là sự kết hợp giữa bảo tồn chuyển vị (ex-situ) và phục hồi nguyên vị.', answer: true, explain: 'Đúng.' },
        { text: 'b) Nghiêm cấm khai thác gỗ rừng đặc dụng nhưng cho phép săn bắn thoải mái động vật hoang dã là bảo tồn toàn diện.', answer: false, explain: 'Sai. Săn bắn phá vỡ lưới thức ăn, tuyệt chủng các loài phát tán hạt và mất cân bằng hệ sinh thái rừng.' },
        { text: 'c) Trồng rừng ngập mặn ven biển vừa chống xói lở, vừa tạo sinh cảnh sinh sản cho tôm cua cá tự nhiên.', answer: true, explain: 'Đúng.' },
        { text: 'd) Hạn chế rác thải nhựa và chuyển đổi sang năng lượng tái tạo (mặt trời, gió) góp phần giảm áp lực lên Sinh quyển.', answer: true, explain: 'Đúng.' }
      ]
    },
    {
      id: 'eco_x72', type: 'tf', scope: 'comm',
      question: 'Xét đặc điểm cấu trúc không gian và ổ sinh thái của hai loài cá A và B sống trong cùng một hồ nước ngọt. Loài A kiếm ăn ở tầng mặt (nhiệt độ 24–32°C), loài B kiếm ăn ở tầng đáy (nhiệt độ 15–22°C). Các phát biểu sau Đúng hay Sai?',
      statements: [
        { text: 'a) Hai loài cá A và B có ổ sinh thái về tầng nước và nhiệt độ hoàn toàn tách biệt nhau.', answer: true, explain: 'Đúng.' },
        { text: 'b) Sự tách biệt ổ sinh thái này làm tăng cường mức độ cạnh tranh khốc liệt đến mức tiêu diệt lẫn nhau.', answer: false, explain: 'Sai. Ngược lại, tách biệt ổ sinh thái giúp giảm cạnh tranh và hai loài cùng tồn tại lâu dài.' },
        { text: 'c) Nếu cùng ăn động vật phù du nhưng ở hai tầng nước khác nhau, mức độ cạnh tranh thức ăn vẫn được giảm nhẹ.', answer: true, explain: 'Đúng.' },
        { text: 'd) Ổ sinh thái của một loài trùng khớp hoàn toàn với khái niệm "nơi ở" (địa điểm cư trú).', answer: false, explain: 'Sai. Nơi ở chỉ là địa chỉ cư trú, còn ổ sinh thái mô tả cả chức năng, điều kiện tồn tại và cách sử dụng nguồn sống của loài.' }
      ]
    },
    {
      id: 'eco_x73', type: 'tf', scope: 'eco',
      question: 'Ở một hệ sinh thái ao nuôi cá truyền thống VAC, người dân thả cá trắm cỏ (ăn cỏ/rong tầng giữa), cá mè trắng (ăn thực vật phù du tầng mặt) và cá chép (ăn mùn bã/động vật đáy). Các nhận định sau Đúng hay Sai?',
      statements: [
        { text: 'a) Việc nuôi ghép 3 loài cá ở 3 tầng nước và thức ăn khác nhau giúp tận dụng tối đa nguồn thức ăn tự nhiên trong ao.', answer: true, explain: 'Đúng. Ứng dụng nguyên lí phân li ổ sinh thái để nâng cao hiệu quả kinh tế.' },
        { text: 'b) Thả ghép nhiều loài như vậy tạo sự cạnh tranh thức ăn khốc liệt hơn so với thả toàn bộ cùng một loài cá trắm cỏ với cùng sinh khối.', answer: false, explain: 'Sai. Thả ghép phân tầng giúp GIẢM cạnh tranh so với mật độ dày một loài.' },
        { text: 'c) Cá chép góp phần dọn dẹp thức ăn thừa và mùn bã đáy, giảm nguy cơ ô nhiễm hữu cơ đáy ao.', answer: true, explain: 'Đúng.' },
        { text: 'd) Mức năng lượng tích lũy ở cá trắm cỏ lớn hơn tổng năng lượng bức xạ mặt trời chiếu vào mặt ao.', answer: false, explain: 'Sai. Năng lượng qua mỗi bước chuyển hóa luôn giảm mạnh theo quy luật hiệu suất sinh thái.' }
      ]
    },
    {
      id: 'eco_x74', type: 'tf', scope: 'pop',
      question: 'Trong thống kê bắt – đánh dấu – thả lại để ước lượng kích thước quần thể ốc bươu ở một khu ruộng, người ta bắt 100 con, đánh dấu rồi thả lại. Sau 2 ngày quay lại bắt ngẫu nhiên 120 con thấy có 24 con có dấu. Giả sử không có sinh, tử, di cư đáng kể. Các nhận định sau Đúng hay Sai?',
      statements: [
        { text: 'a) Tỉ lệ ốc mang dấu trong lần bắt thứ hai là 24 / 120 = 20%.', answer: true, explain: 'Đúng.' },
        { text: 'b) Kích thước ước tính N của quần thể ốc theo công thức Lincoln–Petersen là (100 × 120) / 24 = 500 con.', answer: true, explain: 'Đúng. N = (M × C) / R = (100 × 120) / 24 = 500.' },
        { text: 'c) Nếu sơn đánh dấu làm ốc dễ bị chim ăn mất trước lần bắt thứ hai (giảm R), kết quả ước tính N sẽ bị nhỏ hơn nhiều so với thực tế.', answer: false, explain: 'Sai. R nằm ở mẫu số nên nếu R giảm (do cá thể đánh dấu chết nhiều) thì thương số N = (M×C)/R sẽ bị ước tính LỚN VỌT LÊN sai lệch.' },
        { text: 'd) Phương pháp bắt – đánh dấu – thả lại thích hợp hơn phương pháp ô tiêu chuẩn khi khảo sát động vật di chuyển linh hoạt.', answer: true, explain: 'Đúng. Cây cối/động vật bám cố định thường dùng phương pháp đếm theo ô tiêu chuẩn.' }
      ]
    },

    // === CÂU HỎI TRẢ LỜI NGẮN — ĐÁP ÁN LÀ SỐ (12 câu: eco_x75 .. eco_x86) ===
    {
      id: 'eco_x75', type: 'short', scope: 'eco',
      question: 'Trong một hệ sinh thái biển, thực vật phù du (Bậc 1) tích lũy được 1.500.000 kcal. Biết hiệu suất sinh thái giữa bậc 2/bậc 1 là 10%, giữa bậc 3/bậc 2 là 8% và giữa bậc 4/bậc 3 là 10%. Năng lượng tích lũy ở sinh vật tiêu thụ bậc 3 (Bậc dinh dưỡng số 4) là bao nhiêu kcal?',
      answer: 1200, tolerance: 1,
      explanation: 'Bậc 2 = 1.500.000 × 10% = 150.000; Bậc 3 = 150.000 × 8% = 12.000; Bậc 4 = 12.000 × 10% = 1.200 kcal.'
    },
    {
      id: 'eco_x76', type: 'short', scope: 'eco',
      question: 'Một chuỗi thức ăn có năng lượng tích lũy ở sinh vật tiêu thụ bậc 1 là 12.000 kcal và ở sinh vật tiêu thụ bậc 2 là 1.440 kcal. Hiệu suất sinh thái truyền năng lượng từ sinh vật tiêu thụ bậc 1 lên sinh vật tiêu thụ bậc 2 là bao nhiêu phần trăm (%)? (Chỉ ghi con số).',
      answer: 12, tolerance: 0.01,
      explanation: 'H = (1.440 / 12.000) × 100% = 12%.'
    },
    {
      id: 'eco_x77', type: 'short', scope: 'pop',
      question: 'Một khu vườn sinh thái hình chữ nhật dài 250 m, rộng 160 m (tương ứng diện tích 4 ha) có 1.800 cây cà phê. Mật độ trung bình của quần thể cây cà phê này là bao nhiêu cây/ha?',
      answer: 450, tolerance: 0.5,
      explanation: 'Diện tích = 250 × 160 = 40.000 m² = 4 ha. Mật độ = 1.800 / 4 = 450 cây/ha.'
    },
    {
      id: 'eco_x78', type: 'short', scope: 'pop',
      question: 'Dùng phương pháp bắt – đánh dấu – thả lại để ước lượng số cá lóc trong một đầm lầy: lần 1 bắt 80 con đánh dấu thả ra; lần 2 bắt ngẫu nhiên 100 con thấy có 16 con mang dấu. Kích thước ước tính của quần thể cá lóc trong đầm là bao nhiêu con?',
      answer: 500, tolerance: 1,
      explanation: 'N = (80 × 100) / 16 = 8.000 / 16 = 500 con.'
    },
    {
      id: 'eco_x79', type: 'short', scope: 'pop',
      question: 'Một quần thể thỏ sống trên đồng cỏ có sức chứa môi trường tối đa là K = 2.400 cá thể. Tại điểm nào về kích thước quần thể N (số con) thì tốc độ tăng trưởng quần thể theo mô hình chữ S đạt cực đại?',
      answer: 1200, tolerance: 1,
      explanation: 'Tốc độ sinh trưởng thực tế đạt cực đại tại N = K / 2 = 2.400 / 2 = 1.200 con.'
    },
    {
      id: 'eco_x80', type: 'short', scope: 'eco',
      question: 'Trong một hệ sinh thái rừng, tổng năng suất sơ cấp thô (GPP) của thực vật đạt 48.000 kcal/m²/năm, lượng năng lượng tiêu hao qua hô hấp của thực vật là 21.500 kcal/m²/năm. Năng suất sơ cấp tinh (NPP) tích lũy trong sinh khối thực vật là bao nhiêu kcal/m²/năm?',
      answer: 26500, tolerance: 1,
      explanation: 'NPP = GPP − R = 48.000 − 21.500 = 26.500 kcal/m²/năm.'
    },
    {
      id: 'eco_x81', type: 'short', scope: 'comm',
      question: 'Cho một lưới thức ăn gồm các chuỗi sau: (1) Cỏ → Sâu → Chim chích → Diều hâu; (2) Cỏ → Châu chấu → Chim chích → Diều hâu; (3) Cỏ → Châu chấu → Nhái → Rắn → Diều hâu; (4) Cỏ → Thỏ → Cáo; (5) Cỏ → Thỏ → Diều hâu. Tổng cộng có bao nhiêu chuỗi thức ăn đi qua loài Diều hâu?',
      answer: 4, tolerance: 0.01,
      explanation: 'Các chuỗi (1), (2), (3), (5) đều kết thúc ở Diều hâu; chỉ chuỗi (4) kết thúc ở Cáo → 4 chuỗi.'
    },
    {
      id: 'eco_x82', type: 'short', scope: 'comm',
      question: 'Cho 6 mối quan hệ sinh thái giữa các loài: (1) Vi khuẩn Rhizobium – cây họ Đậu; (2) Sán lá gan – trâu bò; (3) Phong lan bám trên thân cây gỗ lớn; (4) Chim sáo bắt ve trên lưng bò; (5) Tầm gửi – cây bưởi; (6) Tảo giáp nở hoa làm cá tôm chết ngạt. Có bao nhiêu mối quan hệ thuộc nhóm HỖ TRỢ (cả hai cùng lợi hoặc 1 lợi 1 không hại)?',
      answer: 3, tolerance: 0.01,
      explanation: '(1) Cộng sinh, (3) Hội sinh, (4) Hợp tác đều thuộc nhóm quan hệ hỗ trợ → 3 mối quan hệ.'
    },
    {
      id: 'eco_x83', type: 'short', scope: 'eco',
      question: 'Một hồ nước ngọt có tổng lượng ánh sáng mặt trời chiếu xuống là 5.000.000 kcal/m²/năm, nhưng thực vật thủy sinh chỉ cố định được 1% lượng năng lượng đó qua quang hợp thành sản lượng sinh vật sản xuất. Năng lượng tích lũy ở sinh vật sản xuất là bao nhiêu kcal/m²/năm?',
      answer: 50000, tolerance: 1,
      explanation: '1% × 5.000.000 = 50.000 kcal/m²/năm.'
    },
    {
      id: 'eco_x84', type: 'short', scope: 'pop',
      question: 'Quần thể chim sẻ ở đầu năm có N₀ = 1.000 con. Trong năm đó có tỉ lệ sinh = 12%/năm, tỉ lệ tử vong = 7%/năm, tỉ lệ nhập cư = 3%/năm và tỉ lệ xuất cư = 2%/năm. Kết thúc năm đó, kích thước mới của quần thể chim sẻ là bao nhiêu con?',
      answer: 1060, tolerance: 1,
      explanation: 'Thay đổi ròng = (12% + 3%) − (7% + 2%) = +6%. Số lượng mới = 1.000 + 6% × 1.000 = 1.060 con.'
    },
    {
      id: 'eco_x85', type: 'short', scope: 'comm',
      question: 'Trong chuỗi thức ăn: Thực vật phù du → Giáp xác nhỏ → Cá trích → Cá ngừ → Cá mập. Cá ngừ đóng vai trò là sinh vật tiêu thụ bậc mấy?',
      answer: 3, tolerance: 0.01,
      explanation: 'Thực vật phù du (SVSX) → Giáp xác nhỏ (SVTT bậc 1) → Cá trích (SVTT bậc 2) → Cá ngừ (SVTT bậc 3).'
    },
    {
      id: 'eco_x86', type: 'short', scope: 'pop',
      question: 'Cá rô phi Việt Nam có giới hạn sinh thái về nhiệt độ từ 5,6°C đến 42°C, trong đó nhiệt độ cực thuận là 30°C. Biên độ của khoảng giới hạn nhiệt độ mà cá rô phi sống được (giới hạn trên trừ giới hạn dưới) là bao nhiêu °C?',
      answer: 36.4, tolerance: 0.1,
      explanation: 'Biên độ giới hạn nhiệt độ = 42 − 5,6 = 36,4°C.'
    }
  ];

  EXTRA.forEach((q) => {
    if (!DATA.QUIZZES.some((item) => item.id === q.id)) {
      DATA.QUIZZES.push(q);
    }
  });
})();
