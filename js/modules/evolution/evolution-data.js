/**
 * Dữ liệu & Động cơ mô phỏng Chuyên đề 5: Tiến hóa — Sinh học 12 (KNTT).
 * Bao gồm:
 *  - Mô phỏng 20 thế hệ tác động của 5 nhân tố tiến hóa lên tần số allele p, q (Đột biến, Di–nhập gene, Chọn lọc tự nhiên, Phiêu bạt di truyền, Giao phối không ngẫu nhiên)
 *  - Bảng so sánh 5 nhân tố tiến hóa & Kho bằng chứng tiến hóa (Tương đồng / Tương tự / Thoái hóa / Cytochrome c)
 *  - Cơ chế cách li sinh sản (Trước/Sau hợp tử) & Hình thành loài mới (Địa lí / Sinh thái / Lai xa đa bội hóa)
 *  - Kho câu hỏi luyện tập Chương 4 (MCQ, Đúng/Sai 4 ý, Trả lời ngắn số)
 */
window.EVOLUTION_DATA = (function () {
  function mulberry32(a) {
    return function () {
      let t = (a += 0x6D2B79F5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function simulateEvolutionFactors({
    p0 = 0.5,
    popSize = 500,
    enableDrift = false,
    selectionMode = 'none', // 'none' | 'against_aa' | 'het_adv' | 'against_dom'
    migrationRate = 0,
    migrationDonorP = 0.9,
    mutationRate = 0, // A -> a
    generations = 20,
    driftSeed = 12345
  }) {
    const rng = mulberry32(Number(driftSeed) || 12345);
    const nGen = Math.max(5, Math.min(30, Number(generations) || 20));
    const N = Math.max(10, Math.min(10000, Number(popSize) || 500));
    const m = Math.max(0, Math.min(0.5, Number(migrationRate) || 0));
    const pDonor = Math.max(0, Math.min(1, Number(migrationDonorP) || 0.9));
    const u = Math.max(0, Math.min(0.1, Number(mutationRate) || 0));

    let wAA = 1, wAa = 1, waa = 1;
    if (selectionMode === 'against_aa') waa = 0.25;
    else if (selectionMode === 'het_adv') { wAA = 0.75; wAa = 1.0; waa = 0.5; }
    else if (selectionMode === 'against_dom') { wAA = 0.35; wAa = 0.35; waa = 1.0; }

    let p = Math.max(0, Math.min(1, Number(p0) || 0.5));
    const rows = [];

    for (let g = 0; g <= nGen; g++) {
      const q = 1 - p;
      rows.push({
        gen: g,
        p: Math.round(p * 10000) / 10000,
        q: Math.round(q * 10000) / 10000,
        het: Math.round(2 * p * q * 10000) / 10000
      });

      // 1. Đột biến A -> a
      let nextP = p * (1 - u);

      // 2. Di - nhập gene
      if (m > 0) {
        nextP = (1 - m) * nextP + m * pDonor;
      }

      // 3. Chọn lọc tự nhiên
      const nextQ = 1 - nextP;
      const wBar = wAA * nextP * nextP + wAa * 2 * nextP * nextQ + waa * nextQ * nextQ;
      if (wBar > 0) {
        nextP = (wAA * nextP * nextP + wAa * nextP * nextQ) / wBar;
      }

      // 4. Phiêu bạt di truyền (lấy mẫu 2N giao tử)
      if (enableDrift) {
        const trials = Math.min(2 * N, 400);
        let hits = 0;
        for (let k = 0; k < trials; k++) {
          if (rng() < nextP) hits += 1;
        }
        nextP = hits / trials;
      }

      p = Math.max(0, Math.min(1, nextP));
    }

    return { rows, startP: p0, endP: rows[rows.length - 1].p };
  }

  const FIVE_FACTORS_TABLE = [
    {
      name: '1. Đột biến',
      changeAllele: 'Có (rất chậm)',
      changeGeno: 'Có',
      direction: 'Vô hướng',
      diversity: 'Tăng đa dạng (nguồn nguyên liệu sơ cấp)'
    },
    {
      name: '2. Di – nhập gene',
      changeAllele: 'Có (nhanh nếu m lớn)',
      changeGeno: 'Có',
      direction: 'Không xác định',
      diversity: 'Thường làm giàu vốn gene (cũng có thể giảm nếu mang đi)'
    },
    {
      name: '3. Chọn lọc tự nhiên (CLTN)',
      changeAllele: 'Có (chống trội nhanh hơn chống lặn)',
      changeGeno: 'Có',
      direction: 'Có hướng (Quy định chiều hướng tiến hóa)',
      diversity: 'Giảm đa dạng di truyền, giữ lại KG thích nghi'
    },
    {
      name: '4. Phiêu bạt di truyền (Ngẫu nhiên)',
      changeAllele: 'Có (đột ngột với quần thể nhỏ)',
      changeGeno: 'Có',
      direction: 'Vô hướng (Có thể loại bỏ cả allele có lợi)',
      diversity: 'Làm nghèo vốn gene (giảm mạnh ở QT nhỏ)'
    },
    {
      name: '5. Giao phối không ngẫu nhiên',
      changeAllele: 'KHÔNG đổi',
      changeGeno: 'Có (tăng đồng hợp, giảm dị hợp)',
      direction: 'Theo hướng giảm dị hợp',
      diversity: 'Làm nghèo dần vốn gene (phân hóa thành dòng thuần)'
    }
  ];

  const CYTOCHROME_C = [
    { species: 'Người (Homo sapiens)', diff: 0, note: 'Tham chiếu chuẩn (104 amino acid)' },
    { species: 'Tinh tinh (Pan troglodytes)', diff: 0, note: 'Giống hệt 100% trình tự amino acid với người!' },
    { species: 'Khỉ Rhesus (Macaca mulatta)', diff: 1, note: 'Chỉ sai khác 1 amino acid' },
    { species: 'Chó (Canis familiaris)', diff: 11, note: 'Cùng lớp Thú nhưng xa hơn Bộ Linh trưởng' },
    { species: 'Gà (Gallus gallus)', diff: 13, note: 'Lớp Chim' },
    { species: 'Cá ngừ (Thunnus)', diff: 21, note: 'Lớp Cá xương' },
    { species: 'Nấm men (Saccharomyces)', diff: 44, note: 'Giới Nấm — họ hàng rất xa nhưng vẫn có chung Cytochrome c!' }
  ];

  const ANATOMY_ITEMS = [
    { id: 'an1', pair: 'Tay người – Cánh dơi – Vây cá voi – Chi trước mèo', kind: 'homologous', answerLabel: 'Cơ quan tương đồng', explain: 'Đều có chung xương cánh tay, cẳng tay, cổ tay, bàn tay từ tổ tiên chung (tiến hóa phân li).' },
    { id: 'an2', pair: 'Cánh chim – Cánh bướm (côn trùng)', kind: 'analogous', answerLabel: 'Cơ quan tương tự', explain: 'Khác nguồn gốc phôi sinh (chi trước động vật có xương sống vs phần phụ vỏ kitin) nhưng cùng thực hiện chức năng bay (tiến hóa đồng quy).' },
    { id: 'an3', pair: 'Gai xương rồng (biến dạng lá) – Gai hoa hồng (biểu bì thân)', kind: 'analogous', answerLabel: 'Cơ quan tương tự', explain: 'Khác nguồn gốc cấu tạo nhưng có chức năng bảo vệ giống nhau.' },
    { id: 'an4', pair: 'Ruột thừa, xương cùng, răng khôn ở người', kind: 'vestigial', answerLabel: 'Cơ quan thoái hóa', explain: 'Di tích của các cơ quan từng phát triển ở tổ tiên xa (chứng minh nguồn gốc chung).' },
    { id: 'an5', pair: 'Tua cuốn đậu Hà Lan – Gai cây xương rồng (đều biến dạng từ lá)', kind: 'homologous', answerLabel: 'Cơ quan tương đồng', explain: 'Tuy chức năng khác nhau (leo bám vs hạn chế thoát hơi nước) nhưng cùng bắt nguồn từ lá.' }
  ];

  const ISOLATION_ITEMS = [
    { id: 'is1', desc: 'Hai loài cóc sống ở hai vùng đất khác nhau (cát khô vs đất ẩm gần suối) nên ít gặp nhau giao phối.', kind: 'pre', label: 'Cách li trước hợp tử (Nơi ở)' },
    { id: 'is2', desc: 'Hai loài chồn hôi đẻ con vào hai mùa khác nhau (cuối đông vs cuối hè).', kind: 'pre', label: 'Cách li trước hợp tử (Thời gian)' },
    { id: 'is3', desc: 'Chim đực loài A có điệu nhảy giao phối mà chim cái loài B không đáp ứng.', kind: 'pre', label: 'Cách li trước hợp tử (Tập tính)' },
    { id: 'is4', desc: 'Ngựa cái (2n=64) giao phối với lừa đực (2n=62) sinh ra con la (63 NST) khỏe mạnh nhưng bất thụ.', kind: 'post', label: 'Cách li sau hợp tử (Con lai bất thụ)' },
    { id: 'is5', desc: 'Tinh trùng cừu không thụ tinh được trứng dê (hoặc hợp tử chết sớm ở giai đoạn phôi).', kind: 'post', label: 'Cách li sau hợp tử (Hợp tử không phát triển)' }
  ];

  const QUIZZES = [
    {
      id: 'evo_q1', type: 'mcq', scope: 'evidence',
      question: 'Cơ quan nào sau đây là ví dụ về cơ quan tương đồng (chứng minh nguồn gốc chung, tiến hóa phân li)?',
      options: [
        'Cánh chim và cánh ong mật',
        'Chi trước của mèo và vây ngực của cá voi',
        'Mang cá chép và mang tôm sông',
        'Gai hoa hồng và gai cây xương rồng'
      ],
      answer: 1,
      explain: 'Chi trước của mèo và vây ngực cá voi có cùng cấu tạo khung xương chi trước thú tổ tiên nên là cơ quan tương đồng.'
    },
    {
      id: 'evo_q2', type: 'mcq', scope: 'evidence',
      question: 'Bằng chứng sinh học phân tử nào chứng tỏ mọi loài sinh vật hiện nay trên Trái Đất đều có chung một nguồn gốc?',
      options: [
        'Mọi sinh vật đều dùng chung mã di truyền (trừ vài ngoại lệ nhỏ) và cấu tạo từ 20 loại amino acid giống nhau',
        'Số lượng NST lưỡng bội 2n của mọi loài động vật đều bằng nhau',
        'Tất cả các loài thực vật đều có hoa và quả',
        'Cơ quan tiêu hóa của cá và thú hoàn toàn giống hệt nhau'
      ],
      answer: 0,
      explain: 'Tính thống nhất của mã di truyền, cấu trúc DNA/RNA và 20 amino acid phổ biến là bằng chứng phân tử mạnh mẽ cho nguồn gốc chung.'
    },
    {
      id: 'evo_q3', type: 'mcq', scope: 'factors',
      question: 'Theo thuyết tiến hóa tổng hợp hiện đại, nhân tố tiến hóa nào sau đây quy định chiều hướng tiến hóa và tạo nên các đặc điểm thích nghi trên cơ thể sinh vật?',
      options: ['Đột biến', 'Giao phối không ngẫu nhiên', 'Chọn lọc tự nhiên', 'Phiêu bạt di truyền'],
      answer: 2,
      explain: 'Chỉ có Chọn lọc tự nhiên tác động có hướng, sàng lọc giữ lại các kiểu gene quy định kiểu hình thích nghi và đào thải kiểu hình kém thích nghi.'
    },
    {
      id: 'evo_q4', type: 'mcq', scope: 'factors',
      question: 'Nhân tố tiến hóa nào dưới đây làm thay đổi thành phần kiểu gene của quần thể nhưng KHÔNG làm thay đổi tần số allele?',
      options: ['Chọn lọc tự nhiên', 'Phiêu bạt di truyền', 'Di – nhập gene', 'Giao phối không ngẫu nhiên'],
      answer: 3,
      explain: 'Giao phối không ngẫu nhiên (tự thụ phấn, giao phối gần) làm tăng đồng hợp, giảm dị hợp nhưng không làm đổi tần số allele.'
    },
    {
      id: 'evo_q5', type: 'mcq', scope: 'factors',
      question: 'Một trận lũ quét bất ngờ làm chết ngẫu nhiên 90% số cá thể của một quần thể côn trùng, khiến tần số allele thay đổi đột ngột và làm mất hẳn một allele có lợi. Đây là tác động của:',
      options: ['Chọn lọc tự nhiên', 'Phiêu bạt di truyền (Yếu tố ngẫu nhiên)', 'Giao phối ngẫu nhiên', 'Đột biến gene'],
      answer: 1,
      explain: 'Thiên tai (lũ quét, cháy rừng, hiệu ứng thắt cổ chai) loại bỏ ngẫu nhiên cá thể bất kể có lợi hay hại là biểu hiện đặc trưng của phiêu bạt di truyền.'
    },
    {
      id: 'evo_q6', type: 'mcq', scope: 'factors',
      question: 'Trong quần thể ngẫu phối, vì sao chọn lọc tự nhiên chống lại allele lặn không bao giờ loại bỏ hoàn toàn allele lặn ra khỏi quần thể?',
      options: [
        'Vì allele lặn có tốc độ đột biến ngược luôn bằng 100%',
        'Vì allele lặn tồn tại ẩn trong thể dị hợp Aa và không biểu hiện ra kiểu hình để CLTN tác động',
        'Vì cơ thể đồng hợp lặn aa luôn có sức sống cao nhất',
        'Vì giao phối không ngẫu nhiên làm tăng số lượng dị hợp Aa'
      ],
      answer: 1,
      explain: 'CLTN tác động trực tiếp lên kiểu hình; trong thể dị hợp Aa, allele lặn được allele trội che khuất nên thoát khỏi sự đào thải của CLTN.'
    },
    {
      id: 'evo_q7', type: 'mcq', scope: 'speciation',
      question: 'Con đường hình thành loài mới nhanh nhất thường gặp ở thực vật (chỉ qua 1–2 thế hệ không cần cách li địa lí) là:',
      options: [
        'Cách li địa lí kết hợp phiêu bạt di truyền kéo dài hàng triệu năm',
        'Lai xa kết hợp đa bội hóa (tạo thể song nhị bội)',
        'Chọn lọc ổn định qua nhiều thế hệ tự thụ phấn',
        'Cách li tập tính giao phối'
      ],
      answer: 1,
      explain: 'Lai xa giữa 2 loài tạo con lai bất thụ, sau đó đa bội hóa tạo cơ thể song nhị bội (2n_A + 2n_B) hữu thụ ngay và cách li sinh sản tức thì với 2 loài bố mẹ.'
    },
    {
      id: 'evo_q8', type: 'mcq', scope: 'speciation',
      question: 'Ngựa cái (2n = 64) giao phối với lừa đực (2n = 62) sinh ra con la bất thụ không có khả năng sinh con. Hiện tượng này minh họa cho:',
      options: ['Cách li nơi ở', 'Cách li cơ học', 'Cách li sau hợp tử', 'Cách li thời gian'],
      answer: 2,
      explain: 'Đã tạo được hợp tử và cá thể con lai nhưng con lai bất thụ (không tạo được giao tử bình thường) → Cách li sau hợp tử.'
    },
    {
      id: 'evo_tf1', type: 'tf', scope: 'factors',
      question: 'Khi so sánh vai trò của các nhân tố tiến hóa theo thuyết tiến hóa tổng hợp hiện đại, các nhận định sau Đúng hay Sai?',
      statements: [
        { text: 'a) Đột biến cung cấp nguồn nguyên liệu sơ cấp (các allele mới) còn giao phối tạo nguồn biến dị tổ hợp (nguyên liệu thứ cấp) cho chọn lọc tự nhiên.', answer: true, explain: 'Đúng. Đây là nguồn nguyên liệu di truyền cốt lõi cho tiến hóa.' },
        { text: 'b) Cả phiêu bạt di truyền và di – nhập gene đều có thể làm nghèo vốn gene của quần thể.', answer: true, explain: 'Đúng. Phiêu bạt di truyền dễ làm mất allele ở QT nhỏ; sự di cư đi (xuất cư) cũng có thể làm giảm đa dạng allele.' },
        { text: 'c) Chọn lọc tự nhiên tác động trực tiếp lên kiểu gene mà không thông qua kiểu hình.', answer: false, explain: 'Sai. CLTN tác động trực tiếp lên kiểu hình, qua đó gián tiếp làm thay đổi tần số kiểu gene và allele.' },
        { text: 'd) Tiến hóa nhỏ diễn ra trong phạm vi quần thể, làm thay đổi tần số allele và thành phần kiểu gene qua các thế hệ, kết thúc bằng sự hình thành loài mới.', answer: true, explain: 'Đúng. Định nghĩa tiến hóa nhỏ trong SGK KNTT.' }
      ]
    },
    {
      id: 'evo_tf2', type: 'tf', scope: 'speciation',
      question: 'Về cơ chế hình thành loài mới và tiến hóa lớn, các nhận định sau đây là Đúng hay Sai?',
      statements: [
        { text: 'a) Cách li địa lí là nhân tố trực tiếp gây ra những biến đổi tương ứng trên cơ thể sinh vật giúp hình thành loài mới.', answer: false, explain: 'Sai. Cách li địa lí chỉ ngăn cản dòng gene giữa các quần thể; sự phân hóa vốn gene do các nhân tố tiến hóa (đột biến, CLTN, phiêu bạt...) tạo nên.' },
        { text: 'b) Loài cây song nhị bội được tạo ra từ phép lai giữa loài A (2n = 18) và loài B (2n = 20) có bộ NST lưỡng bội bình thường là 38 NST.', answer: true, explain: 'Đúng. Thể song nhị bội chứa 2n_A + 2n_B = 18 + 20 = 38 NST, tồn tại thành 19 cặp tương đồng nên giảm phân hữu thụ.' },
        { text: 'c) Quá trình hình thành loài bằng con đường cách li địa lí thường diễn ra chậm chạp qua nhiều giai đoạn trung gian chuyển tiếp.', answer: true, explain: 'Đúng. Đòi hỏi tích lũy sai khác di truyền lâu dài cho đến khi xuất hiện cách li sinh sản.' },
        { text: 'd) Cách li sinh sản là dấu hiệu bắt buộc đánh dấu sự hình thành loài mới.', answer: true, explain: 'Đúng. Khi xuất hiện cách li sinh sản với quần thể gốc, loài mới chính thức được hình thành.' }
      ]
    },
    {
      id: 'evo_s1', type: 'short', scope: 'speciation',
      question: 'Loài thực vật A có bộ NST 2n = 14, loài thực vật B có bộ NST 2n = 18. Khi lai xa giữa A và B rồi gây đa bội hóa thành công tạo ra loài mới song nhị bội, số lượng NST trong tế bào sinh dưỡng của loài mới này là bao nhiêu?',
      answer: 32, tolerance: 0.01,
      explanation: 'Tế bào song nhị bội chứa cả hai bộ lưỡng bội của hai loài: 2n_A + 2n_B = 14 + 18 = 32 NST.'
    },
    {
      id: 'evo_s2', type: 'short', scope: 'factors',
      question: 'Một quần thể ngẫu phối ban đầu có tần số allele A là 0,5. Do thiên tai, quần thể bị chia tách; ở một nhóm nhỏ bị phiêu bạt chỉ còn 10 cá thể gồm 4 AA : 4 Aa : 2 aa. Tần số allele A mới trong nhóm này là bao nhiêu? (VD: 0,6).',
      answer: 0.6, tolerance: 0.01,
      explanation: 'Tỉ lệ KG trong nhóm 10 cá thể: 0,4 AA : 0,4 Aa : 0,2 aa ⇒ p(A) = 0,4 + 0,4/2 = 0,6.'
    },
    {
      id: 'evo_s3', type: 'short', scope: 'factors',
      question: 'Một quần thể có tần số allele A ban đầu là p₀ = 0,4. Nhờ sự di cư từ quần thể khác tới với tỉ lệ nhập cư m = 0,2 (tần số allele A ở quần thể cho là p_cho = 0,9). Sau 1 thế hệ nhập cư, tần số allele A mới trong quần thể nhận là bao nhiêu?',
      answer: 0.5, tolerance: 0.01,
      explanation: 'p\' = (1 − m)·p₀ + m·p_cho = 0,8 × 0,4 + 0,2 × 0,9 = 0,32 + 0,18 = 0,50.'
    },
    {
      id: 'evo_s4', type: 'short', scope: 'evidence',
      question: 'Khi phân tích trình tự 104 amino acid của phân tử Cytochrome c ở 4 loài so với Người: Tinh tinh khác 0 aa, Khỉ Rhesus khác 1 aa, Chó khác 11 aa, Cá ngừ khác 21 aa. Có bao nhiêu loài trong số 4 loài trên có họ hàng thuộc lớp Thú với Người?',
      answer: 3, tolerance: 0.01,
      explanation: 'Tinh tinh, Khỉ Rhesus và Chó đều thuộc lớp Thú (3 loài); Cá ngừ thuộc lớp Cá.'
    }
  ];

  return {
    FIVE_FACTORS_TABLE,
    CYTOCHROME_C,
    ANATOMY_ITEMS,
    ISOLATION_ITEMS,
    QUIZZES,
    simulateEvolutionFactors
  };
})();
