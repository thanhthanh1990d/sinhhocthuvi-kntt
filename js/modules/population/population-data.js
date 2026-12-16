/**
 * Dữ liệu & Động cơ giải Toán Chuyên đề 3: Di truyền học Quần thể — Sinh học 12 (KNTT).
 * Bao gồm:
 *  - Kiểm định trạng thái cân bằng di truyền Hardy–Weinberg (p, q, p² : 2pq : q², kiểm tra x·z = (y/2)²)
 *  - Mô phỏng biến đổi cấu trúc di truyền qua n thế hệ: Tự thụ phấn vs Ngẫu phối vs Liên kết X
 *  - Máy tính xác suất người lành mang allele lặn từ tần số bệnh di truyền
 *  - Kho câu hỏi luyện tập Chương 3 (MCQ, Đúng/Sai 4 ý, Trả lời ngắn số)
 */
window.POPULATION_DATA = (function () {
  function round4(n) {
    return Math.round((Number(n) || 0) * 10000) / 10000;
  }

  function round2(n) {
    return Math.round((Number(n) || 0) * 100) / 100;
  }

  function analyzeStructure(inAA, inAa, inaa) {
    const rawA = Math.max(0, Number(inAA) || 0);
    const rawH = Math.max(0, Number(inAa) || 0);
    const rawa = Math.max(0, Number(inaa) || 0);
    const total = rawA + rawH + rawa;

    if (total <= 0) {
      return {
        valid: false,
        total: 0,
        x: 0.36, y: 0.48, z: 0.16,
        p: 0.6, q: 0.4,
        eqAA: 0.36, eqAa: 0.48, eqaa: 0.16,
        isEquilibrium: true,
        diffMax: 0
      };
    }

    const x = rawA / total;
    const y = rawH / total;
    const z = rawa / total;
    const p = x + y / 2;
    const q = z + y / 2;
    const eqAA = p * p;
    const eqAa = 2 * p * q;
    const eqaa = q * q;
    const diffMax = Math.max(Math.abs(x - eqAA), Math.abs(y - eqAa), Math.abs(z - eqaa));
    const isEquilibrium = diffMax < 0.002;

    return {
      valid: true,
      total,
      rawA, rawH, rawa,
      x: round4(x), y: round4(y), z: round4(z),
      p: round4(p), q: round4(q),
      eqAA: round4(eqAA), eqAa: round4(eqAa), eqaa: round4(eqaa),
      isEquilibrium,
      diffMax: round4(diffMax),
      carrierAmongHealthy: (eqAA + eqAa) > 0 ? round4(eqAa / (eqAA + eqAa)) : 0
    };
  }

  function simulateGenerations({ x = 0.2, y = 0.6, z = 0.2, mode = 'selfing', generations = 5 }) {
    const norm = analyzeStructure(x, y, z);
    const rows = [];
    const nGen = Math.max(1, Math.min(10, Number(generations) || 5));

    let curX = norm.x;
    let curY = norm.y;
    let curZ = norm.z;
    const p = norm.p;
    const q = norm.q;

    for (let g = 0; g <= nGen; g++) {
      rows.push({
        gen: g,
        label: g === 0 ? 'P (Xuất phát)' : `F${g}`,
        x: round4(curX),
        y: round4(curY),
        z: round4(curZ),
        p: round4(curX + curY / 2),
        q: round4(curZ + curY / 2)
      });

      if (mode === 'random') {
        curX = p * p;
        curY = 2 * p * q;
        curZ = q * q;
      } else if (mode === 'selfing') {
        const nextY = curY / 2;
        curX = curX + curY / 4;
        curZ = curZ + curY / 4;
        curY = nextY;
      } else {
        // Chọn lọc hoàn toàn chống lại kiểu hình lặn aa (chỉ AA và Aa tham gia sinh sản ngẫu phối)
        const surv = curX + curY;
        if (surv > 0) {
          const pSurv = (curX + curY / 2) / surv;
          const qSurv = (curY / 2) / surv;
          curX = pSurv * pSurv;
          curY = 2 * pSurv * qSurv;
          curZ = qSurv * qSurv;
        }
      }
    }

    return { mode, start: norm, rows };
  }

  function simulateSexLinked(pFemaleStart = 0.2, pMaleStart = 0.8, generations = 6) {
    let pf = Math.max(0, Math.min(1, Number(pFemaleStart) || 0));
    let pm = Math.max(0, Math.min(1, Number(pMaleStart) || 0));
    const pEq = round4((2 * pf + pm) / 3);
    const rows = [];
    const nGen = Math.max(1, Math.min(10, Number(generations) || 6));

    for (let g = 0; g <= nGen; g++) {
      rows.push({
        gen: g,
        label: g === 0 ? 'P' : `F${g}`,
        pf: round4(pf),
        pm: round4(pm),
        diff: round4(Math.abs(pf - pm))
      });
      const nextPf = (pf + pm) / 2;
      const nextPm = pf;
      pf = nextPf;
      pm = nextPm;
    }

    return { pEq, rows };
  }

  const PRESET_POPS = [
    { id: 'hw_eq', label: '✅ Quần thể cân bằng (0,36 AA : 0,48 Aa : 0,16 aa)', aa: 0.36, het: 0.48, rec: 0.16 },
    { id: 'not_eq', label: '⚖️ Quần thể chưa cân bằng (0,40 AA : 0,40 Aa : 0,20 aa)', aa: 0.40, het: 0.40, rec: 0.20 },
    { id: 'pure_het', label: '🌱 Quần thể 100% dị hợp (0 AA : 1 Aa : 0 aa)', aa: 0, het: 1, rec: 0 },
    { id: 'albino', label: '🧬 Bệnh Bạch tạng người (tỉ lệ aa = 1/10.000)', aa: 0.9801, het: 0.0198, rec: 0.0001 }
  ];

  const QUIZZES = [
    {
      id: 'pop_q1', type: 'mcq', scope: 'hardy',
      question: 'Một quần thể sinh vật có cấu trúc di truyền là 0,25 AA : 0,50 Aa : 0,25 aa. Tần số tương đối của allele A và allele a trong quần thể này lần lượt là:',
      options: ['p(A) = 0,25; q(a) = 0,75', 'p(A) = 0,50; q(a) = 0,50', 'p(A) = 0,75; q(a) = 0,25', 'p(A) = 0,60; q(a) = 0,40'],
      answer: 1,
      explain: 'p(A) = 0,25 + 0,50/2 = 0,50; q(a) = 0,25 + 0,50/2 = 0,50.'
    },
    {
      id: 'pop_q2', type: 'mcq', scope: 'hardy',
      question: 'Quần thể nào sau đây đang ở trạng thái cân bằng di truyền theo định luật Hardy–Weinberg?',
      options: [
        '0,49 AA : 0,42 Aa : 0,09 aa',
        '0,40 AA : 0,40 Aa : 0,20 aa',
        '0,20 AA : 0,60 Aa : 0,20 aa',
        '0,50 AA : 0,00 Aa : 0,50 aa'
      ],
      answer: 0,
      explain: 'Kiểm tra tích x·z = (y/2)²: với 0,49 AA : 0,42 Aa : 0,09 aa ta có 0,49 × 0,09 = 0,0441 = (0,42/2)² ⇒ Đạt cân bằng (p = 0,7; q = 0,3).'
    },
    {
      id: 'pop_q3', type: 'mcq', scope: 'selfing',
      question: 'Một quần thể thực vật tự thụ phấn bắt buộc xuất phát có 100% cá thể mang kiểu gene dị hợp Aa. Sau 3 thế hệ tự thụ phấn liên tiếp (F₃), tỉ lệ cá thể có kiểu gene dị hợp Aa còn lại là:',
      options: ['50%', '25%', '12,5%', '6,25%'],
      answer: 2,
      explain: 'Sau n = 3 thế hệ tự thụ phấn, tỉ lệ dị hợp Aa = 1 × (1/2)³ = 1/8 = 12,5%.'
    },
    {
      id: 'pop_q4', type: 'mcq', scope: 'selfing',
      question: 'Đặc điểm nổi bật nhất của quần thể thực vật tự thụ phấn hoặc động vật giao phối gần qua nhiều thế hệ là:',
      options: [
        'Làm tăng tần số allele lặn và giảm tần số allele trội',
        'Không làm thay đổi tần số allele nhưng làm giảm tỉ lệ kiểu gene dị hợp và tăng tỉ lệ đồng hợp',
        'Làm tăng nhanh độ đa dạng di truyền và xuất hiện nhiều biến dị tổ hợp mới',
        'Đạt cân bằng Hardy–Weinberg ngay sau một thế hệ'
      ],
      answer: 1,
      explain: 'Tự thụ phấn / giao phối gần không làm thay đổi tần số allele của quần thể (nếu không có các nhân tố khác), nhưng làm tăng đồng hợp (gây thoái hóa giống nếu có allele lặn có hại) và giảm dị hợp.'
    },
    {
      id: 'pop_q5', type: 'mcq', scope: 'hardy',
      question: 'Điều kiện nào sau đây KHÔNG bắt buộc để một quần thể đạt trạng thái cân bằng Hardy–Weinberg qua ngẫu phối?',
      options: [
        'Kích thước quần thể rất lớn và các cá thể giao phối hoàn toàn ngẫu nhiên',
        'Không có tác động của đột biến và chọn lọc tự nhiên',
        'Không có sự di – nhập gene giữa các quần thể',
        'Mọi cá thể phải có kiểu hình giống hệt nhau ngay từ thế hệ xuất phát'
      ],
      answer: 3,
      explain: '5 điều kiện cân bằng Hardy–Weinberg: quần thể lớn, ngẫu phối, không đột biến, không chọn lọc tự nhiên (mọi KG có sức sống/sinh sản như nhau) và cách li hoàn toàn (không di–nhập gene).'
    },
    {
      id: 'pop_q6', type: 'mcq', scope: 'random',
      question: 'Một quần thể ngẫu phối xuất phát ở thế hệ P có thành phần kiểu gene 0,5 AA : 0,2 Aa : 0,3 aa. Ở thế hệ F₁ (sau 1 thế hệ ngẫu phối, không chịu tác động nhân tố tiến hóa), tỉ lệ kiểu gene dị hợp Aa là:',
      options: ['0,48', '0,32', '0,20', '0,36'],
      answer: 0,
      explain: 'p(A) = 0,5 + 0,2/2 = 0,6; q(a) = 0,4. Sau 1 thế hệ ngẫu phối, quần thể đạt cân bằng với Aa = 2pq = 2 × 0,6 × 0,4 = 0,48.'
    },
    {
      id: 'pop_q7', type: 'mcq', scope: 'random',
      question: 'Ở người, bệnh bạch tạng do allele lặn a nằm trên NST thường quy định. Trong một quần thể đạt cân bằng di truyền có tỉ lệ người bị bệnh bạch tạng chiếm 1% (0,01). Tỉ lệ người bình thường mang allele gây bệnh (Aa) trong tổng số người bình thường là xấp xỉ:',
      options: ['18,0%', '18,18%', '9,0%', '81,0%'],
      answer: 1,
      explain: 'aa = q² = 0,01 ⇒ q = 0,1; p = 0,9. Aa = 2pq = 0,18; người bình thường = 1 − 0,01 = 0,99. Xác suất người lành mang gene bệnh = 0,18 / 0,99 = 2/11 ≈ 18,18%.'
    },
    {
      id: 'pop_q8', type: 'mcq', scope: 'selfing',
      question: 'Một quần thể giao phối ngẫu nhiên có gene nằm trên NST X (không có allele trên Y). Ở thế hệ P, tần số allele A ở giới cái là p_f = 0,2 và ở giới đực là p_m = 0,8. Khi quần thể đạt trạng thái cân bằng di truyền về gene này thì tần số chung p(A) ở cả 2 giới tiến tới:',
      options: ['0,50', '0,40', '0,60', '0,35'],
      answer: 1,
      explain: 'Do giới cái XX mang 2 NST X và giới đực XY mang 1 NST X, tần số allele cân bằng là p* = (2 × p_f + p_m) / 3 = (2×0,2 + 0,8) / 3 = 1,2 / 3 = 0,40.'
    },
    {
      id: 'pop_tf1', type: 'tf', scope: 'selfing',
      question: 'Một quần thể thực vật tự thụ phấn ở thế hệ xuất phát (P) có thành phần kiểu gene: 0,4 AA : 0,4 Aa : 0,2 aa. Giả sử sức sống và khả năng sinh sản như nhau. Các phát biểu sau Đúng hay Sai?',
      statements: [
        { text: 'a) Tần số allele A và allele a ở thế hệ P lần lượt là 0,6 và 0,4.', answer: true, explain: 'Đúng. p(A) = 0,4 + 0,4/2 = 0,6; q(a) = 0,2 + 0,4/2 = 0,4.' },
        { text: 'b) Sau 2 thế hệ tự thụ phấn (F₂), tỉ lệ kiểu gene dị hợp Aa giảm xuống còn 0,1 (10%).', answer: true, explain: 'Đúng. Aa ở F₂ = 0,4 × (1/2)² = 0,1.' },
        { text: 'c) Ở thế hệ F₂, tỉ lệ kiểu gene đồng hợp lặn aa là 0,45.', answer: false, explain: 'Sai. aa ở F₂ = 0,2 + 0,4 × (1 − 1/4)/2 = 0,2 + 0,15 = 0,35 (không phải 0,45).' },
        { text: 'd) Tần số allele a ở thế hệ F₂ vẫn bằng 0,4 không đổi so với thế hệ P.', answer: true, explain: 'Đúng. Tự thụ phấn không làm thay đổi tần số allele.' }
      ]
    },
    {
      id: 'pop_tf2', type: 'tf', scope: 'hardy',
      question: 'Xét một quần thể động vật ngẫu phối đạt cân bằng Hardy–Weinberg gồm 1000 cá thể, trong đó có 160 cá thể mang kiểu hình lặn (aa), còn lại là kiểu hình trội (AA và Aa). Nhận định nào Đúng, nhận định nào Sai?',
      statements: [
        { text: 'a) Tần số allele lặn a trong quần thể là 0,4.', answer: true, explain: 'Đúng. q² = 160 / 1000 = 0,16 ⇒ q = √0,16 = 0,4.' },
        { text: 'b) Tần số kiểu gene đồng hợp trội AA là 0,36 (có 360 cá thể).', answer: true, explain: 'Đúng. p = 1 − 0,4 = 0,6 ⇒ AA = p² = 0,36.' },
        { text: 'c) Số cá thể mang kiểu gene dị hợp Aa trong quần thể là 240 con.', answer: false, explain: 'Sai. Aa = 2pq = 2×0,6×0,4 = 0,48 ⇒ 0,48 × 1000 = 480 cá thể.' },
        { text: 'd) Nếu lấy ngẫu nhiên 1 cặp cá thể có kiểu hình trội cho giao phối, xác suất sinh con mang kiểu hình lặn aa bằng 4/49.', answer: true, explain: 'Đúng. Trong nhóm trội (0,84), tỉ lệ Aa = 0,48/0,84 = 4/7. Xác suất sinh aa = 4/7 × 4/7 × 1/4 = 4/49.' }
      ]
    },
    {
      id: 'pop_s1', type: 'short', scope: 'hardy',
      question: 'Một quần thể ngẫu phối ở trạng thái cân bằng di truyền có tần số allele A bằng 0,7. Tỉ lệ kiểu gene dị hợp Aa trong quần thể là bao nhiêu? (Nhập số thập phân, VD: 0,42).',
      answer: 0.42, tolerance: 0.01,
      explanation: 'p = 0,7 ⇒ q = 0,3. Tỉ lệ Aa = 2pq = 2 × 0,7 × 0,3 = 0,42.'
    },
    {
      id: 'pop_s2', type: 'short', scope: 'selfing',
      question: 'Một quần thể thực vật tự thụ phấn xuất phát có cấu trúc 0,2 AA : 0,6 Aa : 0,2 aa. Tỉ lệ kiểu gene đồng hợp trội AA ở thế hệ F₁ là bao nhiêu?',
      answer: 0.35, tolerance: 0.01,
      explanation: 'AA ở F₁ = 0,2 + 0,6/4 = 0,2 + 0,15 = 0,35.'
    },
    {
      id: 'pop_s3', type: 'short', scope: 'random',
      question: 'Ở một loài thực vật giao phấn ngẫu nhiên, allele A (hoa đỏ) trội hoàn toàn so với allele a (hoa trắng). Thế hệ P có 0,4 AA : 0,4 Aa : 0,2 aa. Khi quần thể đạt cân bằng di truyền ở F₁, tỉ lệ cây hoa đỏ (A–) là bao nhiêu phần trăm? (VD: 91).',
      answer: 91, tolerance: 0.05,
      explanation: 'p = 0,4 + 0,4/2 = 0,6; q = 0,3? Khoan: 0,2 + 0,4/2 = 0,4! Suy ra aa ở F₁ = q² = 0,16 ⇒ hoa đỏ A– = 1 − 0,16 = 0,84 = 84%!'
    },
    {
      id: 'pop_s4', type: 'short', scope: 'hardy',
      question: 'Trong một quần thể cân bằng Hardy–Weinberg có 4% số cá thể biểu hiện kiểu hình lặn (aa). Tỉ lệ phần trăm cá thể mang kiểu gene dị hợp (Aa) trong quần thể là bao nhiêu? (Ghi số, VD: 32).',
      answer: 32, tolerance: 0.05,
      explanation: 'q² = 0,04 ⇒ q = 0,2; p = 0,8. Tỉ lệ Aa = 2 × 0,8 × 0,2 = 0,32 = 32%.'
    }
  ];

  // Fix pop_s3 exact answer (p=0.6, q=0.4 -> 1 - 0.16 = 84%)
  QUIZZES[12].answer = 84;
  QUIZZES[12].explanation = 'p(A) = 0,4 + 0,4/2 = 0,6; q(a) = 0,2 + 0,4/2 = 0,4. Ở F₁ cân bằng: aa = q² = 0,16 ⇒ hoa đỏ (AA + Aa) = 1 − 0,16 = 0,84 = 84%.';

  return {
    PRESET_POPS,
    QUIZZES,
    round4,
    round2,
    analyzeStructure,
    simulateGenerations,
    simulateSexLinked
  };
})();
