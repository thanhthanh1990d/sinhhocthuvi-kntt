/**
 * Dữ liệu & Động cơ mô phỏng Chuyên đề 6: Sinh thái học — Sinh học 12 (KNTT).
 * Bao gồm:
 *  - Mô phỏng đường cong tăng trưởng chữ J (tiềm năng) vs chữ S (thực tế giới hạn sức chứa K)
 *  - Lưới thức ăn tương tác 7 loài & Tháp năng lượng theo hiệu suất sinh thái H%
 *  - Bài tập phân loại 7 mối quan hệ quần xã (Hỗ trợ / Đối kháng)
 *  - Kho câu hỏi luyện tập Chương 5 (MCQ, Đúng/Sai 4 ý, Trả lời ngắn số)
 */
window.ECOLOGY_DATA = (function () {
  function simulateGrowth({ N0 = 40, r = 0.35, K = 1000, steps = 16 }) {
    const startN = Math.max(5, Number(N0) || 40);
    const rate = Math.max(0.05, Math.min(0.8, Number(r) || 0.35));
    const cap = Math.max(startN * 2, Number(K) || 1000);
    const nSteps = Math.max(6, Math.min(24, Number(steps) || 16));

    const rows = [];
    let sVal = startN;
    for (let t = 0; t <= nSteps; t++) {
      const jVal = startN * Math.exp(rate * t);
      rows.push({
        t,
        s: Math.round(sVal * 10) / 10,
        j: Math.round(jVal * 10) / 10,
        growthSpeedS: Math.round(rate * sVal * (1 - sVal / cap) * 10) / 10
      });
      sVal = sVal + rate * sVal * (1 - sVal / cap);
    }

    return { N0: startN, r: rate, K: cap, rows };
  }

  const POP_DISTRIBUTIONS = [
    {
      id: 'clumped',
      name: '👥 Phân bố theo nhóm (Phổ biến nhất)',
      cond: 'Điều kiện sống phân bố không đều trong môi trường; các cá thể tụ họp ở nơi có điều kiện thuận lợi hoặc hỗ trợ nhau.',
      meaning: 'Hỗ trợ nhau chống kẻ thù, tìm thức ăn, giữ ấm hiệu quả (VD: đàn trâu rừng, cây thông mọc thành rừng, bầy chim cánh cụt).'
    },
    {
      id: 'uniform',
      name: '📐 Phân bố đồng đều',
      cond: 'Điều kiện sống đồng nhất và có sự cạnh tranh gay gắt giữa các cá thể cùng loài.',
      meaning: 'Giảm mức độ cạnh tranh gay gắt về nơi ở, thức ăn hoặc ánh sáng giữa các cá thể (VD: chim hải âu làm tổ cách đều, cây thông trong rừng thưa, chim cánh cụt làm tổ).'
    },
    {
      id: 'random',
      name: '🎲 Phân bố ngẫu nhiên (Ít gặp)',
      cond: 'Điều kiện sống phân bố đồng nhất và không có sự cạnh tranh gay gắt hay tụ họp bầy đàn.',
      meaning: 'Tận dụng nguồn sống tiềm tàng trong môi trường (VD: các loài cây gỗ trong rừng mưa nhiệt đới, sò sống trong phù sa vùng triều).'
    }
  ];

  const FOOD_WEB = {
    nodes: [
      { id: 'grass', name: '🌾 Cỏ & Thực vật', level: 1, x: 340, y: 215, color: '#16a34a', desc: 'Sinh vật sản xuất (Bậc dinh dưỡng 1)' },
      { id: 'hopper', name: '🦗 Châu chấu', level: 2, x: 130, y: 150, color: '#0284c7', desc: 'SV tiêu thụ bậc 1' },
      { id: 'mouse', name: '🐭 Chuột đồng', level: 2, x: 340, y: 150, color: '#0284c7', desc: 'SV tiêu thụ bậc 1' },
      { id: 'rabbit', name: '🐇 Thỏ rừng', level: 2, x: 550, y: 150, color: '#0284c7', desc: 'SV tiêu thụ bậc 1' },
      { id: 'frog', name: '🐸 Ếch đồng', level: 3, x: 185, y: 85, color: '#d97706', desc: 'SV tiêu thụ bậc 2' },
      { id: 'snake', name: '🐍 Rắn', level: 3, x: 430, y: 85, color: '#d97706', desc: 'SV tiêu thụ bậc 2–3' },
      { id: 'hawk', name: '🦅 Diều hâu', level: 4, x: 340, y: 26, color: '#dc2626', desc: 'Động vật ăn thịt đỉnh lưới' }
    ],
    edges: [
      ['grass', 'hopper'],
      ['grass', 'mouse'],
      ['grass', 'rabbit'],
      ['hopper', 'frog'],
      ['frog', 'snake'],
      ['mouse', 'snake'],
      ['mouse', 'hawk'],
      ['rabbit', 'hawk'],
      ['snake', 'hawk']
    ]
  };

  function analyzeFoodWeb(removedId) {
    const activeNodes = new Set(FOOD_WEB.nodes.map(n => n.id));
    if (removedId && activeNodes.has(removedId)) activeNodes.delete(removedId);

    // Tìm tất cả chuỗi thức ăn bắt đầu từ 'grass' trên đồ thị còn lại
    const adj = new Map();
    FOOD_WEB.edges.forEach(([u, v]) => {
      if (!activeNodes.has(u) || !activeNodes.has(v)) return;
      if (!adj.has(u)) adj.set(u, []);
      adj.get(u).push(v);
    });

    const chains = [];
    const nameOf = id => (FOOD_WEB.nodes.find(n => n.id === id) || { name: id }).name;
    function dfs(cur, path) {
      const nexts = adj.get(cur) || [];
      if (!nexts.length) {
        if (path.length >= 2) chains.push(path.map(nameOf));
        return;
      }
      nexts.forEach(nx => dfs(nx, [...path, nx]));
    }
    if (activeNodes.has('grass')) dfs('grass', ['grass']);

    let impactMsg = `Lưới thức ăn đang hoạt động đầy đủ gồm 7 loài và ${chains.length} chuỗi thức ăn đan xen bền vững.`;
    if (removedId === 'grass') {
      impactMsg = '⛔ Toàn bộ lưới thức ăn SỤP ĐỔ! Cỏ là sinh vật sản xuất duy nhất cung cấp năng lượng ban đầu cho mọi bậc dinh dưỡng phía sau.';
    } else if (removedId === 'hopper') {
      impactMsg = 'Loại bỏ Châu chấu: Ếch đồng mất nguồn thức ăn duy nhất nên suy giảm/biến mất theo; Rắn phải ăn tăng Chuột đồng.';
    } else if (removedId === 'mouse') {
      impactMsg = 'Loại bỏ Chuột đồng: Rắn & Diều hâu mất một phần nguồn thức ăn nên sẽ săn bắt mạnh hơn Ếch đồng và Thỏ rừng; 2 chuỗi thức ăn bị đứt.';
    } else if (removedId === 'rabbit') {
      impactMsg = 'Loại bỏ Thỏ rừng: Cỏ giảm áp lực bị ăn, Diều hâu chuyển sang săn mạnh Chuột đồng và Rắn.';
    } else if (removedId === 'frog') {
      impactMsg = 'Loại bỏ Ếch đồng: Châu chấu tăng nhanh số lượng do mất thiên địch → Cỏ bị tàn phá mạnh hơn; Rắn thiếu thức ăn phải chuyển sang ăn nhiều Chuột.';
    } else if (removedId === 'snake') {
      impactMsg = 'Loại bỏ Rắn: Ếch đồng và Chuột đồng bùng nổ số lượng (mất kẻ săn mồi); Diều hâu phải săn bù nhiều Chuột và Thỏ.';
    } else if (removedId === 'hawk') {
      impactMsg = 'Loại bỏ Diều hâu: Rắn, Chuột và Thỏ thoát khỏi thiên địch đỉnh cao nên tăng số lượng mạnh, làm giảm thảm Cỏ.';
    }

    return { removedId, activeNodes, chains, impactMsg };
  }

  function calcEnergyPyramid(baseEnergy = 100000, effPercent = 10, levels = 4) {
    const e1 = Math.max(100, Number(baseEnergy) || 100000);
    const eff = Math.max(1, Math.min(30, Number(effPercent) || 10)) / 100;
    const nLvl = Math.max(3, Math.min(5, Number(levels) || 4));
    const names = [
      'Bậc 1: Sinh vật sản xuất',
      'Bậc 2: SV tiêu thụ bậc 1',
      'Bậc 3: SV tiêu thụ bậc 2',
      'Bậc 4: SV tiêu thụ bậc 3',
      'Bậc 5: SV tiêu thụ bậc 4'
    ];
    const rows = [];
    let cur = e1;
    for (let i = 0; i < nLvl; i++) {
      rows.push({
        level: i + 1,
        label: names[i],
        energy: Math.round(cur * 100) / 100,
        pctOfBase: Math.round((cur / e1) * 100000) / 1000
      });
      cur = cur * eff;
    }
    return { baseEnergy: e1, effPercent: eff * 100, levels: nLvl, rows };
  }

  const INTERACTION_ITEMS = [
    { id: 'ec1', pair: 'Vi khuẩn cố định đạm Rhizobium sống trong nốt sần rễ cây họ Đậu', kind: 'mutualism', label: 'Cộng sinh (+ / + bắt buộc)', explain: 'Cả hai bên cùng có lợi và gắn bó mật thiết: vi khuẩn cung cấp đạm (NH₄⁺), cây cung cấp đường và nơi ở.' },
    { id: 'ec2', pair: 'Chim sáo đậu trên lưng trâu rừng bắt ve bét ăn', kind: 'cooperation', label: 'Hợp tác (+ / + không bắt buộc)', explain: 'Cả hai bên đều có lợi nhưng không nhất thiết phải sống gắn bó bắt buộc suốt đời.' },
    { id: 'ec3', pair: 'Cá ép bám dưới bụng cá mập để đi nhờ và ăn thức ăn thừa', kind: 'commensalism', label: 'Hội sinh (+ / 0)', explain: 'Cá ép có lợi (di chuyển, kiếm ăn), còn cá mập không có lợi cũng không bị hại gì.' },
    { id: 'ec4', pair: 'Tảo giáp nở hoa tiết độc tố làm chết hàng loạt tôm cá xung quanh', kind: 'amensalism', label: 'Ức chế – cảm nhiễm (0 / −)', explain: 'Tảo sống bình thường nhưng chất thải/độc tố của nó vô tình gây hại cho các loài thủy sinh khác.' },
    { id: 'ec5', pair: 'Cây tầm gửi bám trên thân cây gỗ hút nước và muối khoáng', kind: 'parasitism', label: 'Kí sinh – vật chủ (+ / −)', explain: 'Tầm gửi (bán kí sinh) lấy nước/khoáng từ cây chủ làm cây chủ suy yếu.' }
  ];

  const QUIZZES = [
    {
      id: 'eco_q1', type: 'mcq', scope: 'pop',
      question: 'Trong quần thể sinh vật, kiểu phân bố cá thể đồng đều thường xảy ra trong điều kiện môi trường nào và có ý nghĩa sinh thái gì?',
      options: [
        'Môi trường không đồng nhất; giúp các cá thể hỗ trợ nhau chống kẻ thù',
        'Môi trường đồng nhất và có sự cạnh tranh gay gắt; giúp giảm mức độ cạnh tranh giữa các cá thể',
        'Môi trường khắc nghiệt; giúp tận dụng nguồn sống tiềm tàng ngẫu nhiên',
        'Mật độ cá thể rất thấp; giúp tăng tỉ lệ giao phối gần'
      ],
      answer: 1,
      explain: 'Phân bố đồng đều gặp khi điều kiện sống đồng nhất và cá thể có tính lãnh thổ/cạnh tranh gay gắt, giúp giảm cạnh tranh (VD: chim hải âu làm tổ).'
    },
    {
      id: 'eco_q2', type: 'mcq', scope: 'pop',
      question: 'Khi quần thể tăng trưởng theo đường cong chữ S (giới hạn bởi sức chứa môi trường K), tốc độ tăng trưởng của quần thể đạt giá trị CỰC ĐẠI tại thời điểm mật độ cá thể (N) bằng:',
      options: ['N ≈ K', 'N ≈ K / 2', 'N ≈ K / 4', 'N ≈ 0'],
      answer: 1,
      explain: 'Trong phương trình logistic dN/dt = r·N·(1 − N/K), tốc độ tăng số lượng đạt cực đại tại điểm uốn N = K/2 (mức khai thác bền vững tối ưu).'
    },
    {
      id: 'eco_q3', type: 'mcq', scope: 'comm',
      question: 'Quan hệ nào sau đây thuộc nhóm quan hệ HỖ TRỢ giữa hai loài trong quần xã sinh vật?',
      options: [
        'Dây tơ hồng bám trên tán cây nhãn',
        'Cỏ lồng vực mọc xen trong ruộng lúa',
        'Phong lan bám trên thân cây gỗ trong rừng để nhận ánh sáng (Hội sinh)',
        'Nấm Penicillium tiết kháng sinh ức chế vi khuẩn xung quanh'
      ],
      answer: 2,
      explain: 'Phong lan bám trên thân cây gỗ (hội sinh) là quan hệ hỗ trợ (+/0); ba ví dụ còn lại là kí sinh, cạnh tranh và ức chế – cảm nhiễm (đối kháng).'
    },
    {
      id: 'eco_q4', type: 'mcq', scope: 'comm',
      question: 'Loài có vai trò kiểm soát và khống chế sự phát triển của các loài khác, duy trì cấu trúc ổn định của quần xã dù số lượng cá thể có thể không nhiều (như rái cá biển trong rừng tảo bẹ) được gọi là:',
      options: ['Loài ưu thế', 'Loài đặc trưng', 'Loài chủ chốt', 'Loài thứ yếu'],
      answer: 2,
      explain: 'Loài chủ chốt tuy không chiếm sinh khối lớn nhất nhưng có vai trò khống chế mạnh lưới thức ăn, nếu mất đi sẽ làm thay đổi mạnh cấu trúc quần xã.'
    },
    {
      id: 'eco_q5', type: 'mcq', scope: 'eco',
      question: 'Trong hệ sinh thái, năng lượng chuyển lên các bậc dinh dưỡng cao hơn thường mất đi khoảng 90% qua từng bậc. Nguyên nhân tiêu hao năng lượng lớn nhất là do:',
      options: [
        'Phần lớn năng lượng bị mất qua hoạt động hô hấp (tạo nhiệt) ở mỗi bậc dinh dưỡng',
        'Sinh vật sản xuất không sử dụng được ánh sáng mặt trời',
        'Năng lượng được tái tuần hoàn 100% ngược lại từ sinh vật phân giải về sinh vật sản xuất',
        'Không có sinh vật tiêu thụ bậc 2 trong lưới thức ăn'
      ],
      answer: 0,
      explain: 'Khoảng 70% năng lượng bị tiêu hao qua hô hấp tế bào (tỏa nhiệt), ~10% mất qua chất thải/rơi rụng, chỉ ~10% tích lũy thành sinh khối chuyển lên bậc kế tiếp.'
    },
    {
      id: 'eco_q6', type: 'mcq', scope: 'eco',
      question: 'Dạng tháp sinh thái nào LUÔN có đáy lớn và nhỏ dần từ dưới lên trên (không bao giờ có dạng tháp đảo ngược)?',
      options: ['Tháp số lượng', 'Tháp sinh khối', 'Tháp năng lượng', 'Cả tháp số lượng và tháp sinh khối'],
      answer: 2,
      explain: 'Do định luật nhiệt động lực học và sự thất thoát ~90% năng lượng mỗi bậc, tháp năng lượng luôn luôn chuẩn (đáy rộng, đỉnh hẹp).'
    },
    {
      id: 'eco_q7', type: 'mcq', scope: 'eco',
      question: 'Trên cạn, sinh vật nào sau đây giữ vai trò quan trọng nhất chuyển hóa N₂ khí quyển thành NH₃/NH₄⁺ (cố định đạm sinh học) đưa vào chu trình Nitrogen?',
      options: [
        'Vi khuẩn phản nitrat hóa',
        'Vi khuẩn cố định đạm (như Rhizobium sống cộng sinh ở nốt sần cây họ Đậu)',
        'Động vật ăn thực vật',
        'Nấm kí sinh trên lá cây'
      ],
      answer: 1,
      explain: 'Vi khuẩn có enzyme nitrogenase (như Rhizobium, Anabaena) thực hiện khử N₂ → NH₃ để thực vật hấp thụ.'
    },
    {
      id: 'eco_q8', type: 'mcq', scope: 'comm',
      question: 'Quá trình biến đổi quần xã sinh vật trên một vùng đất sau khi rừng bị chặt phá hoặc cháy rừng (còn lại đất trồng, hạt giống và hệ rễ) thuộc loại diễn thế nào?',
      options: ['Diễn thế nguyên sinh', 'Diễn thế thứ sinh', 'Ổn định đỉnh cực ngay lập tức', 'Cách li sinh sản'],
      answer: 1,
      explain: 'Diễn thế thứ sinh khởi đầu từ môi trường đã từng có quần xã sinh vật sinh sống nay bị hủy diệt nhưng vẫn còn mầm mống sinh vật.'
    },
    {
      id: 'eco_tf1', type: 'tf', scope: 'eco',
      question: 'Khi phân tích dòng năng lượng và chu trình vật chất trong hệ sinh thái, các phát biểu sau Đúng hay Sai?',
      statements: [
        { text: 'a) Trong hệ sinh thái, năng lượng đi theo một chiều từ Mặt Trời → SV sản xuất → các bậc SV tiêu thụ → mất ra môi trường dưới dạng nhiệt.', answer: true, explain: 'Đúng. Năng lượng không tuần hoàn mà luôn thất thoát dần dưới dạng nhiệt.' },
        { text: 'b) Vật chất (C, N, P, H₂O) được tuần hoàn liên tục qua chu trình sinh địa hóa nhờ vai trò phân giải của vi khuẩn và nấm.', answer: true, explain: 'Đúng. Dòng năng lượng hở còn chu trình vật chất khép kín.' },
        { text: 'c) Ở hệ sinh thái thủy vực (ao hồ), tháp sinh khối có thể bị đảo ngược (sinh khối SV tiêu thụ bậc 1 lớn hơn sinh khối tảo thực vật phù du tại một thời điểm).', answer: true, explain: 'Đúng. Vì tảo có chu kì sống ngắn, sinh sản và bị ăn cực nhanh nên sinh khối tức thời nhỏ dù năng suất vẫn cao.' },
        { text: 'd) Chuỗi thức ăn trên cạn càng dài (10–12 bậc dinh dưỡng) thì càng ổn định và hiệu suất truyền năng lượng càng tăng.', answer: false, explain: 'Sai. Do mất ~90% năng lượng mỗi bậc nên chuỗi thức ăn thường chỉ dài 3–5 bậc dinh dưỡng.' }
      ]
    },
    {
      id: 'eco_tf2', type: 'tf', scope: 'pop',
      question: 'Khi nghiên cứu các đặc trưng cơ bản của quần thể sinh vật trong tự nhiên. Mỗi nhận định sau Đúng hay Sai?',
      statements: [
        { text: 'a) Mật độ cá thể là một trong những đặc trưng cơ bản nhất vì ảnh hưởng tới mức sử dụng nguồn sống, tần suất gặp nhau giữa đực – cái và sức sinh sản.', answer: true, explain: 'Đúng. Mật độ quyết định tương tác cùng loài và cân bằng quần thể.' },
        { text: 'b) Quần thể có tháp tuổi dạng đáy rộng (nhóm tuổi trước sinh sản lớn hơn hẳn nhóm sinh sản) thường đang có xu hướng giảm nhanh số lượng.', answer: false, explain: 'Sai. Tháp đáy rộng là tháp ĐANG PHÁT TRIỂN (số lượng cá thể tăng nhanh trong tương lai).' },
        { text: 'c) Biến động số lượng theo chu kì nhiều năm (như chu kì 9–10 năm của thỏ tuyết và mèo rừng Canada) phản ánh mối quan hệ vật ăn thịt – con mồi.', answer: true, explain: 'Đúng. Đây là ví dụ kinh điển về biến động theo chu kì nhiều năm.' },
        { text: 'd) Khi mật độ quần thể vượt quá sức chứa K của môi trường, sự cạnh tranh cùng loài tăng mạnh làm giảm tỉ lệ sinh và tăng tỉ lệ tử vong.', answer: true, explain: 'Đúng. Đây là cơ chế tự điều chỉnh mật độ quần thể về quanh mức K.' }
      ]
    },
    {
      id: 'eco_s1', type: 'short', scope: 'eco',
      question: 'Trong một hệ sinh thái đồng cỏ, năng lượng tích lũy ở sinh vật sản xuất (Bậc 1) là 200.000 kcal. Biết hiệu suất sinh thái qua mỗi bậc dinh dưỡng đều bằng 10%. Năng lượng tích lũy ở sinh vật tiêu thụ bậc 2 (Bậc dinh dưỡng số 3) là bao nhiêu kcal?',
      answer: 2000, tolerance: 0.01,
      explanation: 'Bậc 1 = 200.000 kcal → Bậc 2 (SVTT bậc 1) = 10% × 200.000 = 20.000 kcal → Bậc 3 (SVTT bậc 2) = 10% × 20.000 = 2.000 kcal.'
    },
    {
      id: 'eco_s2', type: 'short', scope: 'pop',
      question: 'Một khu rừng ngập mặn diện tích 12 ha có 3.600 cây đước sinh sống. Mật độ trung bình của quần thể cây đước trong khu rừng đó là bao nhiêu cây/ha?',
      answer: 300, tolerance: 0.01,
      explanation: 'Mật độ = Tổng số cá thể / Diện tích = 3.600 / 12 = 300 cây/ha.'
    },
    {
      id: 'eco_s3', type: 'short', scope: 'eco',
      question: 'Trong một chuỗi thức ăn: Sinh vật sản xuất có năng lượng tích lũy 50.000 kcal; Sinh vật tiêu thụ bậc 1 có năng lượng 4.500 kcal. Hiệu suất sinh thái giữa bậc dinh dưỡng cấp 2 so với bậc cấp 1 là bao nhiêu phần trăm? (Ghi số, VD: 9).',
      answer: 9, tolerance: 0.01,
      explanation: 'H = (4.500 / 50.000) × 100% = 9%.'
    },
    {
      id: 'eco_s4', type: 'short', scope: 'pop',
      question: 'Một quần thể cá chép trong hồ tự nhiên tăng trưởng theo đường cong chữ S với sức chứa tối đa của hồ là K = 1.600 con. Theo lí thuyết, để khai thác đạt sản lượng cá bền vững cao nhất, người ta nên duy trì đàn cá quanh mật độ bằng bao nhiêu con (tại điểm tốc độ sinh trưởng quần thể cực đại)?',
      answer: 800, tolerance: 0.01,
      explanation: 'Tốc độ tăng trưởng quần thể đạt cực đại tại N = K / 2 = 1.600 / 2 = 800 con.'
    }
  ];

  return {
    POP_DISTRIBUTIONS,
    FOOD_WEB,
    INTERACTION_ITEMS,
    QUIZZES,
    simulateGrowth,
    analyzeFoodWeb,
    calcEnergyPyramid
  };
})();
