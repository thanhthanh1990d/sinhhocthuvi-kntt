/**
 * Ngân hàng câu hỏi Ôn tập Cuối kỳ I — Sinh học 11 (Kết nối tri thức với cuộc sống).
 * Phạm vi HK1:
 *  - Chương 1: Trao đổi chất và chuyển hóa năng lượng ở sinh vật (Thực vật & Động vật)
 *  - Chương 2: Cảm ứng ở sinh vật (Thực vật & Động vật)
 */
window.HK1_BANK_11 = (function () {
  const CHAPTERS = [
    { id: 1, name: 'Chương 1: Trao đổi chất & Năng lượng ở SV', short: 'Ch.1 TĐC & Năng lượng' },
    { id: 2, name: 'Chương 2: Cảm ứng ở sinh vật', short: 'Ch.2 Cảm ứng' }
  ];

  const mcq = [
    // === CHƯƠNG 1: THỰC VẬT & ĐỘNG VẬT ===
    {
      id: 'g11_mcq_101', chapter: 1, level: 'NB',
      question: 'Cơ quan nào ở thực vật trên cạn thực hiện chức năng chính hấp thụ nước và các ion khoáng từ đất?',
      options: ['Tế bào lông hút ở rễ', 'Biểu bì thân non', 'Khí khổng mặt dưới lá', 'Lục lạp ở mô giậu'],
      answer: 0,
      explanation: 'Tế bào lông hút ở miền hút của rễ có thành mỏng, không bào trung tâm lớn với áp suất thẩm thấu cao giúp hấp thụ nước và muối khoáng hiệu quả.'
    },
    {
      id: 'g11_mcq_102', chapter: 1, level: 'TH',
      question: 'Vai trò của đai Caspary trên thành tế bào nội bì rễ khi nước và khoáng đi vào mạch gỗ là:',
      options: ['Ngăn chặn hoàn toàn mọi phân tử nước vào trụ giữa rễ', 'Chuyển hóa trực tiếp nitrate thành khí nitrogen trả đất', 'Chặn dòng gian bào, buộc đi qua tế bào chất chọn lọc', 'Tăng tốc khuếch tán tự do không chọn lọc vào mạch gỗ'],
      answer: 2,
      explanation: 'Đai Caspary thấm suberin không thấm nước nằm trên thành tế bào nội bì ép dòng vận chuyển gian bào phải chuyển qua màng sinh chất tế bào nội bì để chọn lọc ion khoáng.'
    },
    {
      id: 'g11_mcq_103', chapter: 1, level: 'TH',
      question: 'Động lực đầu trên đóng vai trò chủ yếu kéo cột nước và ion khoáng liên tục từ rễ lên đỉnh ngọn cây cao là:',
      options: ['Trọng lực tác động lên cột nước', 'Sự co bóp nhịp nhàng của mạch gỗ', 'Áp suất rễ đẩy từ phía dưới lên', 'Lực hút do thoát hơi nước qua lá'],
      answer: 3,
      explanation: 'Thoát hơi nước ở lá tạo sức hút mạnh kéo cột nước đi lên nhờ lực liên kết giữa các phân tử nước và lực bám giữa nước với thành mạch gỗ.'
    },
    {
      id: 'g11_mcq_104', chapter: 1, level: 'TH',
      question: 'Nhóm thực vật nào có cơ chế cố định CO₂ ban đầu vào ban đêm để dự trữ dưới dạng malate nhằm thích nghi với môi trường khô hạn, nắng nóng?',
      options: ['Rêu và dương xỉ', 'Thực vật C₃ (lúa, khoai tây)', 'Thực vật CAM (xương rồng, dứa)', 'Thực vật C₄ (ngô, mía)'],
      answer: 2,
      explanation: 'Thực vật CAM mở khí khổng vào ban đêm để cố định CO₂ tránh mất nước ban ngày, sau đó thực hiện chu trình Calvin vào ban ngày khi khí khổng đóng.'
    },
    {
      id: 'g11_mcq_105', chapter: 1, level: 'VD',
      question: 'Vì sao cây trên cạn bị ngập úng lâu ngày thường bị thối rễ và héo chết mặc dù xung quanh rễ thừa nước?',
      options: ['Thiếu O₂ gây lên men, thiếu ATP và tích chất độc hại', 'Khí khổng mở rộng tối đa khiến lá mất toàn bộ lục lạp', 'Áp suất rễ tăng mạnh làm vỡ hàng loạt tế bào biểu bì', 'Nước hòa tan hết ion khoáng khiến rễ thiếu nitrogen'],
      answer: 0,
      explanation: 'Đất ngập nước thiếu O₂ làm ngừng hô hấp hiếu khí ở rễ → không đủ ATP cho hấp thụ chủ động, lông hút chết do tích tụ ethanol/lactic acid, cây không hút được nước.'
    },
    {
      id: 'g11_mcq_106', chapter: 1, level: 'NB',
      question: 'Ở động vật chưa có cơ quan tiêu hóa chuyên biệt (như trùng biến hình), thức ăn được tiêu hóa theo hình thức nào?',
      options: ['Tiêu hóa cơ học bằng răng nghiền và dạ dày cơ', 'Tiêu hóa nội bào nhờ enzyme trong không bào tiêu hóa', 'Tiêu hóa ngoại bào hoàn toàn trong ống tiêu hóa', 'Hấp thụ trực tiếp tinh bột qua bề mặt mang mỏng'],
      answer: 1,
      explanation: 'Động vật đơn bào thực bào thức ăn tạo không bào tiêu hóa rồi hòa nhập với lysosome để tiêu hóa nội bào.'
    },
    {
      id: 'g11_mcq_107', chapter: 1, level: 'TH',
      question: 'Cá xương trao đổi khí đạt hiệu quả cao trong môi trường nước (nồng độ O₂ hòa tan thấp) là nhờ đặc điểm nổi bật nào ở mang?',
      options: ['Hệ thống ống khí phân nhánh trực tiếp đến từng tế bào', 'Phổi phụ ở mang chứa hàng triệu phế nang trao đổi khí', 'Máu chảy ngược chiều với dòng nước qua các phiến mang', 'Da cá luôn tiết dịch nhầy hấp thụ 90% lượng oxygen'],
      answer: 2,
      explanation: 'Hiện tượng trao đổi ngược dòng (counter-current) giữ cho sự chênh lệch phân áp O₂ giữa nước và máu luôn duy trì suốt chiều dài phiến mang.'
    },
    {
      id: 'g11_mcq_108', chapter: 1, level: 'NB',
      question: 'Nhóm động vật nào sau đây có hệ tuần hoàn kín và tuần hoàn kép (tim 4 ngăn hoàn chỉnh, máu giàu O₂ không pha trộn máu giàu CO₂)?',
      options: ['Chim bồ câu và thú', 'Ếch đồng và nhái', 'Châu chấu và tôm sông', 'Cá chép và cá rô phi'],
      answer: 0,
      explanation: 'Chim và thú có tim 4 ngăn hoàn chỉnh, hai vòng tuần hoàn kín tách biệt hoàn toàn máu động mạch và máu tĩnh mạch.'
    },
    {
      id: 'g11_mcq_109', chapter: 1, level: 'TH',
      question: 'Trong hệ mạch máu của người, vận tốc máu chảy chậm nhất ở đoạn mạch nào và vì sao điều này có ý nghĩa sinh lí quan trọng?',
      options: ['Tĩnh mạch chủ — dồn toàn bộ máu quay ngược về chân', 'Mao mạch — đủ thời gian trao đổi khí và chất với mô', 'Tiểu động mạch — duy trì huyết áp tâm thu tối đa', 'Động mạch chủ — giúp đẩy máu nhanh rời khỏi tim'],
      answer: 1,
      explanation: 'Tổng tiết diện ngang của hệ mao mạch là lớn nhất nên tốc độ máu chảy chậm nhất, tạo điều kiện trao đổi chất hiệu quả qua thành mao mạch mỏng.'
    },
    {
      id: 'g11_mcq_110', chapter: 1, level: 'NB',
      question: 'Trong đáp ứng miễn dịch đặc hiệu thể dịch ở người, loại tế bào bạch cầu nào biệt hóa thành tương bào sản xuất kháng thể đặc hiệu với kháng nguyên?',
      options: ['Tế bào lympho B', 'Hồng cầu trưởng thành', 'Đại thực bào', 'Bạch cầu ưa acid'],
      answer: 0,
      explanation: 'Khi nhận diện kháng nguyên đặc hiệu và được tế bào T hỗ trợ hoạt hóa, tế bào lympho B tăng sinh và biệt hóa thành tương bào tiết kháng thể.'
    },
    {
      id: 'g11_mcq_111', chapter: 1, level: 'TH',
      question: 'Cơ chế tiêm vaccine phòng bệnh cho người dựa trên nguyên lí nào của hệ miễn dịch?',
      options: ['Tạo trí nhớ miễn dịch để đáp ứng nhanh khi gặp bệnh', 'Ngăn chặn vĩnh viễn mọi vi khuẩn bám lên da người', 'Đưa kháng sinh liều cao tiêu diệt trực tiếp virus', 'Thay thế toàn bộ hồng cầu bằng bạch cầu trung tính'],
      answer: 0,
      explanation: 'Vaccine kích thích hệ miễn dịch nguyên phát tạo ra các tế bào B và T nhớ; khi nhiễm mầm bệnh thật, đáp ứng thứ phát diễn ra rất nhanh và mạnh.'
    },
    {
      id: 'g11_mcq_112', chapter: 1, level: 'TH',
      question: 'Khi cơ thể người mất nước nhiều (áp suất thẩm thấu máu tăng cao), hormone ADH tăng tiết tác động lên thận theo hướng nào để duy trì cân bằng nội môi?',
      options: ['Giảm tái hấp thu nước ở ống lượn xa và ống góp, tăng thải nước tiểu', 'Kích thích đào thải toàn bộ glucose qua đường nước tiểu', 'Ức chế hoàn toàn quá trình lọc máu ở cầu thận', 'Tăng tái hấp thu nước ở ống thận và ống góp, làm nước tiểu cô đặc hơn'],
      answer: 3,
      explanation: 'ADH làm tăng tính thấm của màng tế bào thành ống góp với nước, giúp tái hấp thu nước trở lại máu để hạ áp suất thẩm thấu.'
    },

    // === CHƯƠNG 2: CẢM ỨNG Ở SINH VẬT ===
    {
      id: 'g11_mcq_201', chapter: 2, level: 'TH',
      question: 'Hiện tượng thân cây non đặt gần cửa sổ mọc uốn cong hướng về phía ánh sáng có cơ chế chính là:',
      options: ['Tốc độ quang hợp phía tối cao gấp đôi phía có sáng', 'Auxin dồn về phía tối làm tế bào phía tối giãn nhanh', 'Auxin dồn về phía sáng làm ức chế tế bào giãn dài', 'Tế bào phía tối chết đi làm thân đổ về phía cửa sổ'],
      answer: 1,
      explanation: 'Ánh sáng làm auxin di chuyển sang phía tối của chồi ngọn; nồng độ auxin cao hơn kích thích tế bào phía tối dãn dài mạnh hơn khiến ngọn cong về phía sáng.'
    },
    {
      id: 'g11_mcq_202', chapter: 2, level: 'NB',
      question: 'Hiện tượng lá cây trinh nữ (cây xấu hổ) cụp lại nhanh chóng khi bị chạm tay vào là ví dụ về hình thức cảm ứng nào?',
      options: ['Phản xạ có điều kiện qua cung thần kinh trung ương', 'Ứng động không sinh trưởng (đổi sức trương nước)', 'Hướng trọng lực âm của thân và cuống lá non', 'Hướng tiếp xúc dương (do sinh trưởng tế bào)'],
      answer: 1,
      explanation: 'Cụp lá ở cây trinh nữ xảy ra nhanh do sự mất nước đột ngột làm giảm sức trương ở các tế bào gối lá (không do sự phân chia/giãn dài tế bào không đều).'
    },
    {
      id: 'g11_mcq_203', chapter: 2, level: 'NB',
      question: 'Tốc độ lan truyền xung thần kinh trên sợi trục có bao myelin nhanh hơn hẳn sợi trục không có bao myelin vì:',
      options: ['Sợi myelin có đường kính nhỏ, dẫn truyền liên tục', 'Bao myelin giàu mao mạch nuôi xung điện trực tiếp', 'Không cần hoạt động đóng mở của kênh Na⁺ và K⁺', 'Xung truyền nhảy cóc giữa các eo Ranvier liên tiếp'],
      answer: 3,
      explanation: 'Bao myelin có tính chất cách điện nên xung thần kinh chỉ tái sinh tại các eo Ranvier không có myelin, tạo sự lan truyền nhảy cóc rất nhanh và tiết kiệm năng lượng.'
    },
    {
      id: 'g11_mcq_204', chapter: 2, level: 'TH',
      question: 'Khi tế bào thần kinh ở trạng thái nghỉ ngơi (điện thế nghỉ khoảng –70 mV), sự phân bố điện tích hai bên màng neuron như thế nào?',
      options: ['Bên trong màng tích điện dương (+), bên ngoài màng tích điện âm (–)', 'Chỉ có ion Na⁺ đi từ trong ra ngoài theo kênh mở tự do', 'Hai bên màng trung hòa về điện (0 mV)', 'Bên trong màng tích điện âm (–), bên ngoài màng tích điện dương (+)'],
      answer: 3,
      explanation: 'Ở trạng thái nghỉ, tính thấm màng với K⁺ cao hơn Na⁺ làm K⁺ khuếch tán ra ngoài, kết hợp bơm Na⁺-K⁺ và protein mang điện âm bên trong khiến mặt trong âm và mặt ngoài dương.'
    },
    {
      id: 'g11_mcq_205', chapter: 2, level: 'TH',
      question: 'Vì sao xung thần kinh truyền qua synapse hóa học chỉ đi theo một chiều từ màng trước sang màng sau?',
      options: ['Khe synapse ngăn cản hoàn toàn các ion dương qua lại', 'Chỉ màng trước có túi chất truyền, màng sau có thụ thể', 'Chỉ màng trước synapse có thụ thể tiếp nhận chất truyền', 'Màng sau synapse không thể phát sinh điện thế hoạt động'],
      answer: 1,
      explanation: 'Chất trung gian hóa học (như acetylcholine) chỉ được dự trữ và giải phóng ở chùy synapse (màng trước), còn thụ thể đặc hiệu chỉ có trên màng sau.'
    },
    {
      id: 'g11_mcq_206', chapter: 2, level: 'TH',
      question: 'Ví dụ nào sau đây thuộc loại phản xạ có điều kiện (tập tính học được) ở động vật?',
      options: ['Chó tiết nước bọt khi thức ăn chạm trực tiếp vào lưỡi', 'Nhện giăng tơ theo mẫu hình đặc trưng của loài ngay từ lần đầu', 'Nghe tiếng chuông quen thuộc trước giờ ăn, chó chạy lại và tiết nước bọt', 'Trẻ sơ sinh vừa sinh ra đã biết bú mẹ'],
      answer: 2,
      explanation: 'Phản ứng tiết nước bọt khi nghe tiếng chuông được hình thành qua học tập, lặp lại liên kết kích thích trong đời sống cá thể nên là phản xạ có điều kiện.'
    }
  ];

  const tf = [
    {
      id: 'g11_tf_101', chapter: 1, level: 'TH',
      question: 'Xét quá trình trao đổi nước, khoáng và quang hợp ở thực vật. Các nhận định sau là Đúng hay Sai?',
      statements: [
        { text: 'a) Dòng mạch gỗ vận chuyển chủ yếu chất hữu cơ một chiều từ lá xuống các cơ quan dự trữ.', answer: false, explain: 'Sai. Mạch gỗ vận chuyển nước và ion khoáng từ rễ lên lá; vận chuyển chất hữu cơ là chức năng của mạch rây.' },
        { text: 'b) Dòng mạch rây vận chuyển các chất hữu cơ (như sucrose) từ cơ quan nguồn (lá) đến cơ quan chứa.', answer: true, explain: 'Đúng. Mạch rây vận chuyển sản phẩm đồng hóa từ lá đến rễ, củ, quả, đỉnh sinh trưởng.' },
        { text: 'c) Thực vật C₄ có năng suất sinh học cao hơn thực vật C₃ ở vùng nhiệt đới nắng nóng vì có hô hấp sáng rất mạnh.', answer: false, explain: 'Sai. Thực vật C₄ hầu như không có hô hấp sáng nên tích lũy chất hữu cơ cao hơn.' },
        { text: 'd) Bón phân đạm quá liều dễ làm tăng áp suất thẩm thấu của đất, khiến rễ khó hút nước (gây héo cây).', answer: true, explain: 'Đúng. Dung dịch đất trở nên ưu trương làm cản trở sự thẩm thấu nước vào lông hút.' }
      ]
    },
    {
      id: 'g11_tf_102', chapter: 1, level: 'TH',
      question: 'Tìm hiểu hệ tiêu hóa và hệ hô hấp ở các nhóm động vật. Mỗi nhận định sau Đúng hay Sai?',
      statements: [
        { text: 'a) Ở thủy tức (túi tiêu hóa), thức ăn vừa được tiêu hóa ngoại bào trong khoang túi, vừa tiêu hóa nội bào.', answer: true, explain: 'Đúng. Tế bào tuyến tiết enzyme tiêu hóa dở thức ăn trong lòng túi, sau đó tế bào mô bì cơ tiếp tục thực bào tiêu hóa nội bào.' },
        { text: 'b) Ở động vật có ống tiêu hóa, thức ăn đi lẫn lộn hai chiều qua cùng một lỗ thông với chất thải.', answer: false, explain: 'Sai. Đó là đặc điểm của túi tiêu hóa; ở ống tiêu hóa thức ăn đi một chiều và chuyên hóa từng đoạn.' },
        { text: 'c) Chim trao đổi khí kém hiệu quả hơn thú vì không có túi khí hỗ trợ.', answer: false, explain: 'Sai. Chim có hệ thống túi khí nối với ống khí ở phổi giúp không khí giàu O₂ đi qua phổi một chiều cả khi hít vào lẫn thở ra (hiệu quả hô hấp cao nhất trong lớp thú/chim trên cạn).' },
        { text: 'd) Bề mặt trao đổi khí hiệu quả thường dày, khô ráo và có diện tích càng nhỏ càng tối ưu.', answer: false, explain: 'Sai. Bề mặt trao đổi khí cần diện tích lớn, mỏng, ẩm ướt và giàu mao mạch máu (trừ ống khí côn trùng).' }
      ]
    },
    {
      id: 'g11_tf_103', chapter: 1, level: 'VD',
      question: 'Xét hệ tuần hoàn, miễn dịch và cân bằng nội môi ở người. Các phát biểu sau Đúng hay Sai?',
      statements: [
        { text: 'a) Hệ dẫn truyền tim gồm nút xoang nhĩ (tự phát nhịp), nút nhĩ thất, bó His và mạng lưới Purkinje giúp tim co bóp nhịp nhàng tự động.', answer: true, explain: 'Đúng. Tim có tính tự động nhờ nút xoang nhĩ tự phát xung điện.' },
        { text: 'b) Trong hệ mạch kín của người, huyết áp tăng dần từ động mạch → mao mạch → tĩnh mạch.', answer: false, explain: 'Sai. Do ma sát với thành mạch, huyết áp giảm dần từ động mạch lớn đến mao mạch rồi thấp nhất ở tĩnh mạch.' },
        { text: 'c) Khi vận động thể lực mạnh, nồng độ CO₂ trong máu giảm mạnh làm trung khu hô hấp ngừng hoạt động để giữ nhịp thở chậm lại.', answer: false, explain: 'Sai. Khi vận động, nồng độ CO₂ tăng lên làm pH máu hơi giảm, kích thích thụ thể hóa học báo về hành não tăng nhịp tim và nhịp thở để thải CO₂.' },
        { text: 'd) Gan và thận đều tham gia điều hòa cân bằng nội môi (gan điều hòa đường huyết/protein huyết tương; thận điều hòa nước và áp suất thẩm thấu).', answer: true, explain: 'Đúng. Gan và thận là hai cơ quan chủ chốt duy trì ổn định môi trường trong cơ thể.' }
      ]
    },
    {
      id: 'g11_tf_201', chapter: 2, level: 'VD',
      question: 'Về cơ chế cảm ứng ở thực vật và truyền xung thần kinh ở động vật. Các nhận định sau Đúng hay Sai?',
      statements: [
        { text: 'a) Khi đặt chậu cây nằm ngang, nồng độ auxin cao ở mặt dưới rễ kích thích rễ mọc cong ngược lên trên.', answer: false, explain: 'Sai. Rễ nhạy cảm với auxin hơn thân nên nồng độ auxin cao ở mặt dưới ức chế tế bào dãn dài, làm rễ mọc cong xuống dưới.' },
        { text: 'b) Điện thế hoạt động xuất hiện khi có kích thích đủ ngưỡng làm mở kênh Na⁺ gây khử cực và đảo cực màng neuron.', answer: true, explain: 'Đúng. Na⁺ ồ ạt tràn vào trong làm bên trong chuyển sang dương (+30 đến +40 mV), sau đó kênh K⁺ mở gây tái phân cực.' },
        { text: 'c) Thuốc phong bế thụ thể ở màng sau synapse sẽ làm tăng tốc độ co cơ liên tục không kiểm soát.', answer: false, explain: 'Sai. Nếu thụ thể màng sau bị phong bế (không gắn được chất trung gian hóa học), xung thần kinh không truyền qua được màng sau nên gây liệt cơ/mất đáp ứng.' },
        { text: 'd) Tập tính bẩm sinh do di truyền quy định, mang tính đặc trưng loài và ít thay đổi; tập tính học được giúp cá thể thích nghi linh hoạt với môi trường thay đổi.', answer: true, explain: 'Đúng. Đây là sự phối hợp giúp động vật sinh tồn hiệu quả.' }
      ]
    }
  ];

  const short = [
    {
      id: 'g11_short_101', chapter: 1, level: 'NB',
      question: 'Một cây xanh hấp thụ qua rễ 1000 gam nước mỗi ngày, trong đó 98% lượng nước thoát ra ngoài qua khí khổng ở lá. Lượng nước được cây giữ lại cho trao đổi chất và sinh trưởng là bao nhiêu gam?',
      answer: 20, tolerance: 0.01,
      explanation: 'Tỉ lệ nước giữ lại = 100% - 98% = 2%. Khối lượng nước giữ lại = 2% × 1000 = 20 g.'
    },
    {
      id: 'g11_short_102', chapter: 1, level: 'TH',
      question: 'Ở người trưởng thành bình thường khi nghỉ ngơi, một chu kì hoạt động của tim kéo dài trung bình 0,8 giây. Trong 1 phút (60 giây), tim người đó đập bao nhiêu nhịp?',
      answer: 75, tolerance: 0.01,
      explanation: 'Nhịp tim trong 1 phút = 60 / 0,8 = 75 nhịp/phút.'
    },
    {
      id: 'g11_short_103', chapter: 1, level: 'TH',
      question: 'Trong một chu kì tim chuẩn kéo dài 0,8 giây (gồm pha nhĩ co 0,1 giây, pha thất co 0,3 giây và pha giãn chung 0,4 giây). Tổng thời gian nghỉ ngơi (không co) của tâm thất trong mỗi chu kì tim là bao nhiêu giây?',
      answer: 0.5, tolerance: 0.01,
      explanation: 'Tâm thất chỉ co 0,3 s; thời gian còn lại (nhĩ co 0,1 s + giãn chung 0,4 s) tâm thất được nghỉ = 0,8 - 0,3 = 0,5 giây.'
    },
    {
      id: 'g11_short_104', chapter: 1, level: 'VD',
      question: 'Một rễ cây bị ngập úng chuyển sang phân giải kị khí (lên men) chỉ tạo được ròng 2 phân tử ATP từ 1 phân tử glucose. Để tổng hợp đủ 10 phân tử ATP phục vụ duy trì tế bào, rễ đã tiêu tốn bao nhiêu phân tử glucose?',
      answer: 5, tolerance: 0.01,
      explanation: 'Số phân tử glucose cần tiêu tốn = 10 / 2 = 5 phân tử.'
    },
    {
      id: 'g11_short_201', chapter: 2, level: 'NB',
      question: 'Một cung phản xạ hoàn chỉnh ở động vật có hệ thần kinh gồm bao nhiêu bộ phận chức năng cơ bản (tính từ bộ phận tiếp nhận kích thích đến cơ quan trả lời kích thích)?',
      answer: 5, tolerance: 0.01,
      explanation: '5 bộ phận: (1) Bộ phận tiếp nhận kích thích (thụ thể), (2) Đường dẫn truyền cảm giác, (3) Trung ương thần kinh, (4) Đường dẫn truyền vận động, (5) Bộ phận thực hiện phản ứng.'
    },
    {
      id: 'g11_short_202', chapter: 2, level: 'VD',
      question: 'Tốc độ truyền xung thần kinh trên một sợi trục có bao myelin đạt 100 m/s. Thời gian để xung thần kinh lan truyền hết đoạn sợi trục dài 150 cm (tức 1,5 m) bằng bao nhiêu mili-giây (ms)?',
      answer: 15, tolerance: 0.01,
      explanation: 't = s / v = 1,5 / 100 = 0,015 giây = 0,015 × 1000 = 15 ms.'
    }
  ];

  return { grade: 11, label: 'Sinh học 11 (KNTT)', CHAPTERS, mcq, tf, short };
})();
