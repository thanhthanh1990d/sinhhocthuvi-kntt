/**
 * Dữ liệu & Động cơ giải Toán Di truyền Chuyên đề 2: Nhiễm sắc thể & Quy luật di truyền (Sinh học 12 KNTT).
 * Bao gồm:
 *  - Động cơ Phân li & Phân li độc lập Mendel (1, 2, 3 cặp tính trạng; trội hoàn toàn / không hoàn toàn)
 *  - Động cơ Liên kết gene & Hoán vị gene (f = 0..50%, 1 giới hoặc 2 giới)
 *  - Mô hình Tương tác gene (9:7, 9:6:1, 9:3:4, Cộng gộp 15:1/đa allele) & Liên kết giới tính X
 *  - Mô hình Đột biến cấu trúc NST (Mất, Lặp, Đảo, Chuyển đoạn) & Số lượng NST (Lệch bội, Tứ bội 4n)
 *  - Kho câu hỏi luyện tập Chương 2 chuẩn TN THPT 2025
 */
window.INHERITANCE_DATA = (function () {
  function gcd(a, b) {
    let x = Math.abs(a);
    let y = Math.abs(b);
    while (y) {
      const t = x % y;
      x = y;
      y = t;
    }
    return x || 1;
  }

  function makeFrac(num, den = 1) {
    if (den === 0) return { num: 0, den: 1 };
    const g = gcd(num, den);
    return { num: num / g, den: den / g };
  }

  function formatFrac(f) {
    if (!f || f.num === 0) return '0';
    if (f.den === 1) return String(f.num);
    return `${f.num}/${f.den}`;
  }

  /* ================= 1. MENDEL 1–2–3 CẶP ĐỘC LẬP ================= */
  const LOCI = [
    { dom: 'A', rec: 'a', label: 'Tính trạng 1 (A/a)', domName: 'Trội A', recName: 'Lặn a', incName: 'Trung gian Aa' },
    { dom: 'B', rec: 'b', label: 'Tính trạng 2 (B/b)', domName: 'Trội B', recName: 'Lặn b', incName: 'Trung gian Bb' },
    { dom: 'D', rec: 'd', label: 'Tính trạng 3 (D/d)', domName: 'Trội D', recName: 'Lặn d', incName: 'Trung gian Dd' }
  ];

  function getSingleLocusGametes(geno, locus) {
    const { dom, rec } = locus;
    if (geno === dom + dom) return [{ allele: dom, num: 1, den: 1 }];
    if (geno === rec + rec) return [{ allele: rec, num: 1, den: 1 }];
    return [
      { allele: dom, num: 1, den: 2 },
      { allele: rec, num: 1, den: 2 }
    ];
  }

  function combineGametes(parentGenos, numPairs) {
    let list = [{ seq: '', num: 1, den: 1 }];
    for (let i = 0; i < numPairs; i++) {
      const gList = getSingleLocusGametes(parentGenos[i], LOCI[i]);
      const next = [];
      list.forEach(item => {
        gList.forEach(g => {
          const f = makeFrac(item.num * g.num, item.den * g.den);
          next.push({ seq: item.seq + g.allele, num: f.num, den: f.den });
        });
      });
      list = next;
    }
    return list;
  }

  function formatDipPair(a1, a2, locus) {
    if (a1 === a2) return a1 + a2;
    return locus.dom + locus.rec;
  }

  function solveIndependentCross(p1Genos, p2Genos, numPairs = 2, incompleteDom = false) {
    const n = Math.max(1, Math.min(3, Number(numPairs) || 2));
    const g1 = combineGametes(p1Genos, n);
    const g2 = combineGametes(p2Genos, n);

    const genoCounts = new Map();
    const phenoCounts = new Map();
    const cells = [];

    g1.forEach(gam1 => {
      const row = [];
      g2.forEach(gam2 => {
        const prob = makeFrac(gam1.num * gam2.num, gam1.den * gam2.den);
        let genoStr = '';
        let phenoParts = [];
        for (let i = 0; i < n; i++) {
          const pair = formatDipPair(gam1.seq[i], gam2.seq[i], LOCI[i]);
          genoStr += pair;
          if (incompleteDom) {
            if (pair === LOCI[i].dom + LOCI[i].dom) phenoParts.push(`${LOCI[i].dom}${LOCI[i].dom}(Trội)`);
            else if (pair === LOCI[i].rec + LOCI[i].rec) phenoParts.push(`${LOCI[i].rec}${LOCI[i].rec}(Lặn)`);
            else phenoParts.push(`${LOCI[i].dom}${LOCI[i].rec}(Trung gian)`);
          } else {
            phenoParts.push(pair.includes(LOCI[i].dom) ? `${LOCI[i].dom}_` : `${LOCI[i].rec}${LOCI[i].rec}`);
          }
        }
        const phenoKey = phenoParts.join(' ');
        row.push({ g1: gam1.seq, g2: gam2.seq, geno: genoStr, pheno: phenoKey, prob });

        const prevG = genoCounts.get(genoStr) || { key: genoStr, num: 0, den: 1 };
        const sumG = makeFrac(prevG.num * prob.den + prob.num * prevG.den, prevG.den * prob.den);
        genoCounts.set(genoStr, { key: genoStr, num: sumG.num, den: sumG.den });

        const prevP = phenoCounts.get(phenoKey) || { key: phenoKey, num: 0, den: 1 };
        const sumP = makeFrac(prevP.num * prob.den + prob.num * prevP.den, prevP.den * prob.den);
        phenoCounts.set(phenoKey, { key: phenoKey, num: sumP.num, den: sumP.den });
      });
      cells.push(row);
    });

    const genos = Array.from(genoCounts.values()).sort((a, b) => (b.num / b.den) - (a.num / a.den));
    const phenos = Array.from(phenoCounts.values()).sort((a, b) => (b.num / b.den) - (a.num / a.den));

    return {
      numPairs: n,
      incompleteDom,
      gametes1: g1,
      gametes2: g2,
      cells,
      genos,
      phenos,
      genoCount: genos.length,
      phenoCount: phenos.length
    };
  }

  /* ================= 2. HOÁN VỊ GENE & LIÊN KẾT GENE ================= */
  const LINKED_GENOS = [
    { id: 'AB_ab', label: 'AB / ab (Dị hợp đều)', g1: 'AB', g2: 'ab' },
    { id: 'Ab_aB', label: 'Ab / aB (Dị hợp chéo)', g1: 'Ab', g2: 'aB' },
    { id: 'AB_aB', label: 'AB / aB', g1: 'AB', g2: 'aB' },
    { id: 'AB_Ab', label: 'AB / Ab', g1: 'AB', g2: 'Ab' },
    { id: 'Ab_ab', label: 'Ab / ab', g1: 'Ab', g2: 'ab' },
    { id: 'aB_ab', label: 'aB / ab', g1: 'aB', g2: 'ab' },
    { id: 'ab_ab', label: 'ab / ab (Đồng hợp lặn)', g1: 'ab', g2: 'ab' }
  ];

  function getLinkedGametes(genoId, fPercent) {
    const meta = LINKED_GENOS.find(g => g.id === genoId) || LINKED_GENOS[0];
    const f = Math.max(0, Math.min(50, Number(fPercent) || 0)) / 100;
    const { g1, g2 } = meta;
    // Chỉ có hoán vị khi dị hợp 2 cặp gene (AB/ab hoặc Ab/aB)
    const isDoubleHet = (g1[0] !== g2[0]) && (g1[1] !== g2[1]);
    const rec1 = g1[0] + g2[1];
    const rec2 = g2[0] + g1[1];

    const map = new Map();
    const add = (gam, p) => {
      if (p <= 0) return;
      map.set(gam, (map.get(gam) || 0) + p);
    };

    if (isDoubleHet && f > 0) {
      add(g1, (1 - f) / 2);
      add(g2, (1 - f) / 2);
      add(rec1, f / 2);
      add(rec2, f / 2);
    } else {
      add(g1, 0.5);
      add(g2, 0.5);
    }

    return Array.from(map.entries()).map(([gam, prob]) => ({
      gam,
      prob: Math.round(prob * 10000) / 10000,
      isRecombinant: isDoubleHet && (gam === rec1 || gam === rec2)
    }));
  }

  function classifyTwoGenePheno(gamA, gamB) {
    const hasA = gamA[0] === 'A' || gamB[0] === 'A';
    const hasB = gamA[1] === 'B' || gamB[1] === 'B';
    return `${hasA ? 'A–' : 'aa'}${hasB ? 'B–' : 'bb'}`;
  }

  function solveLinkageCross(p1Id, p2Id, fPercent, bothSexesCross = true) {
    const f1 = fPercent;
    const f2 = bothSexesCross ? fPercent : 0;
    const gam1 = getLinkedGametes(p1Id, f1);
    const gam2 = getLinkedGametes(p2Id, f2);

    const grid = [];
    const phenoMap = new Map([
      ['A–B–', 0],
      ['A–bb', 0],
      ['aaB–', 0],
      ['aabb', 0]
    ]);
    const genoMap = new Map();

    gam1.forEach(g1 => {
      const row = [];
      gam2.forEach(g2 => {
        const p = Math.round((g1.prob * g2.prob) * 1000000) / 1000000;
        const pheno = classifyTwoGenePheno(g1.gam, g2.gam);
        const sortedDip = [g1.gam, g2.gam].sort().join(' / ');
        row.push({ g1: g1.gam, g2: g2.gam, dip: sortedDip, pheno, prob: p });
        phenoMap.set(pheno, (phenoMap.get(pheno) || 0) + p);
        genoMap.set(sortedDip, (genoMap.get(sortedDip) || 0) + p);
      });
      grid.push(row);
    });

    const phenos = Array.from(phenoMap.entries()).map(([key, prob]) => ({
      key,
      prob: Math.round(prob * 10000) / 10000,
      pct: Math.round(prob * 10000) / 100
    }));

    return {
      p1Id, p2Id, fPercent, bothSexesCross,
      gam1, gam2, grid, phenos,
      genoCount: genoMap.size
    };
  }

  /* ================= 3. TƯƠNG TÁC GENE & LIÊN KẾT X ================= */
  const SPECIAL_MODES = [
    {
      id: 'comp_9_7',
      name: '🌸 Tương tác bổ sung 9 : 7 (Màu hoa đậu thơm — AaBb × AaBb)',
      ratioLabel: '9 Đỏ : 7 Trắng',
      rule: 'Chỉ khi có mặt đồng thời cả 2 allele trội A và B (A–B–) mới tổng hợp sắc tố đỏ; thiếu A hoặc thiếu B (A–bb, aaB–, aabb) đều cho hoa trắng.',
      groups: [
        { label: 'Hoa đỏ (A–B–)', pct: 56.25, frac: '9/16', color: '#dc2626' },
        { label: 'Hoa trắng (A–bb, aaB–, aabb)', pct: 43.75, frac: '7/16', color: '#94a3b8' }
      ]
    },
    {
      id: 'comp_9_6_1',
      name: '🎃 Tương tác bổ sung 9 : 6 : 1 (Hình dạng quả bí ngô — AaBb × AaBb)',
      ratioLabel: '9 Dẹt : 6 Tròn : 1 Dài',
      rule: 'A–B– cho quả dẹt; chỉ có 1 loại allele trội (A–bb hoặc aaB–) cho quả tròn; đồng hợp lặn aabb cho quả dài.',
      groups: [
        { label: 'Quả dẹt (A–B–)', pct: 56.25, frac: '9/16', color: '#f59e0b' },
        { label: 'Quả tròn (A–bb + aaB–)', pct: 37.5, frac: '6/16', color: '#0ea5e9' },
        { label: 'Quả dài (aabb)', pct: 6.25, frac: '1/16', color: '#10b981' }
      ]
    },
    {
      id: 'additive_4',
      name: '🌾 Tác động cộng gộp 1 : 4 : 6 : 4 : 1 (Màu hạt lúa mì / Màu da — AaBb × AaBb)',
      ratioLabel: '1 : 4 : 6 : 4 : 1 (5 mức sắc độ)',
      rule: 'Mỗi allele trội (A hoặc B) đóng góp một lượng sắc tố như nhau. Kiểu hình phụ thuộc vào số lượng allele trội (4, 3, 2, 1, 0 allele trội).',
      groups: [
        { label: '4 allele trội (AABB) — Đậm nhất', pct: 6.25, frac: '1/16', color: '#7f1d1d' },
        { label: '3 allele trội (AABb, AaBB)', pct: 25, frac: '4/16', color: '#b91c1c' },
        { label: '2 allele trội (AaBb, AAbb, aaBB)', pct: 37.5, frac: '6/16', color: '#ef4444' },
        { label: '1 allele trội (Aabb, aaBb)', pct: 25, frac: '4/16', color: '#fca5a5' },
        { label: '0 allele trội (aabb) — Trắng', pct: 6.25, frac: '1/16', color: '#cbd5e1' }
      ]
    },
    {
      id: 'morgan_x',
      name: '🪰 Liên kết giới tính X (Ruồi giấm Morgan — XᵂXʷ × XʷY hoặc XʷXʷ × XᵂY)',
      ratioLabel: 'Di truyền chéo (Bố truyền cho con gái → cháu trai)',
      rule: 'Gene nằm trên vùng không tương đồng của NST X (không có allele tương ứng trên Y). Ở phép lai thuận XᵂXᵂ (mắt đỏ) × XʷY (mắt trắng) → F₁ 100% mắt đỏ, F₂ 3 đỏ : 1 trắng (toàn bộ ruồi mắt trắng là con đực XʷY).',
      groups: [
        { label: 'Cái mắt đỏ (XᵂXᵂ, XᵂXʷ) ở F₂', pct: 50, frac: '2/4', color: '#e11d48' },
        { label: 'Đực mắt đỏ (XᵂY) ở F₂', pct: 25, frac: '1/4', color: '#2563eb' },
        { label: 'Đực mắt trắng (XʷY) ở F₂', pct: 25, frac: '1/4', color: '#94a3b8' }
      ]
    }
  ];

  /* ================= 4. ĐỘT BIẾN NST & TỨ BỘI 4n ================= */
  const CHROM_STRUCT_MUTS = [
    {
      id: 'deletion',
      name: '✂️ Mất đoạn NST',
      before: ['A', 'B', 'C', 'D', '•', 'E', 'F', 'G', 'H'],
      after: ['A', 'B', '•', 'E', 'F', 'G', 'H'],
      lost: 'C D',
      mechanism: 'Một đoạn NST bị đứt và tiêu biến, làm giảm số lượng gene trên NST.',
      effect: 'Thường gây chết hoặc giảm sức sống (VD: mất đoạn đầu vai ngắn NST số 5 ở người gây hội chứng tiếng mèo kêu; mất đoạn nhỏ NST 21/22 liên quan ung thư máu). Ứng dụng để loại bỏ gene có hại nhỏ hoặc xác định vị trí gene.'
    },
    {
      id: 'duplication',
      name: '📑 Lặp đoạn NST',
      before: ['A', 'B', 'C', 'D', '•', 'E', 'F', 'G', 'H'],
      after: ['A', 'B', 'C', 'D', 'C', 'D', '•', 'E', 'F', 'G', 'H'],
      dup: 'C D',
      mechanism: 'Một đoạn NST được lặp lại một hay nhiều lần do trao đổi chéo không cân giữa hai chromatid cùng cặp tương đồng.',
      effect: 'Làm tăng số lượng bản sao gene, có thể tăng cường hoặc giảm mức biểu hiện tính trạng (VD: lặp đoạn Bar làm mắt ruồi giấm dẹt; lặp đoạn làm tăng hoạt tính enzyme amylase ở đại mạch sản xuất bia).'
    },
    {
      id: 'inversion',
      name: '🔁 Đảo đoạn NST',
      before: ['A', 'B', 'C', 'D', '•', 'E', 'F', 'G', 'H'],
      after: ['A', 'D', 'C', 'B', '•', 'E', 'F', 'G', 'H'],
      inv: 'D C B',
      mechanism: 'Đoạn NST bị đứt quay 180° rồi gắn lại vị trí cũ (có thể gồm tâm động hoặc không). Không làm mất vật chất di truyền.',
      effect: 'Thường ít ảnh hưởng đến sức sống cá thể nhưng có thể làm thay đổi mức biểu hiện gene và gây giảm khả năng sinh sản ở thể dị hợp; góp phần tạo cách li sinh sản hình thành loài mới (VD: ở muỗi).'
    },
    {
      id: 'translocation',
      name: '🔀 Chuyển đoạn NST',
      before: ['A', 'B', 'C', 'D', '•', 'E', 'F'],
      other: ['M', 'N', '•', 'P', 'Q', 'R'],
      after: ['A', 'B', 'C', 'D', '•', 'Q', 'R'],
      afterOther: ['M', 'N', '•', 'P', 'E', 'F'],
      mechanism: 'Trao đổi đoạn giữa các NST không tương đồng (chuyển đoạn tương hỗ hoặc không tương hỗ).',
      effect: 'Thường làm giảm mạnh khả năng sinh sản (bán bất thụ). Ứng dụng trong chọn giống chuyển gene mong muốn từ NST này sang NST khác hoặc gây bất thụ đực ở côn trùng gây hại.'
    }
  ];

  const TETRA_PARENTS = ['AAAA', 'AAAa', 'AAaa', 'Aaaa', 'aaaa'];

  function getTetraGametes(geno) {
    // Trả về tỉ lệ giao tử dạng phân số tối giản /6 hoặc /1
    if (geno === 'AAAA') return [{ g: 'AA', num: 1, den: 1 }];
    if (geno === 'aaaa') return [{ g: 'aa', num: 1, den: 1 }];
    if (geno === 'AAAa') return [{ g: 'AA', num: 1, den: 2 }, { g: 'Aa', num: 1, den: 2 }];
    if (geno === 'Aaaa') return [{ g: 'Aa', num: 1, den: 2 }, { g: 'aa', num: 1, den: 2 }];
    // AAaa -> 1/6 AA : 4/6 Aa : 1/6 aa
    return [
      { g: 'AA', num: 1, den: 6 },
      { g: 'Aa', num: 4, den: 6 },
      { g: 'aa', num: 1, den: 6 }
    ];
  }

  function solveTetraploidCross(p1, p2) {
    const g1 = getTetraGametes(p1);
    const g2 = getTetraGametes(p2);
    const genoMap = new Map();
    let domNum = 0, domDen = 1;
    let recNum = 0, recDen = 1;

    const addFrac = (aN, aD, bN, bD) => makeFrac(aN * bD + bN * aD, aD * bD);

    const cells = [];
    g1.forEach(gam1 => {
      const row = [];
      g2.forEach(gam2 => {
        const p = makeFrac(gam1.num * gam2.num, gam1.den * gam2.den);
        const rawChars = (gam1.g + gam2.g).split('').sort((x, y) => (x === y ? 0 : (x === 'A' ? -1 : 1))).join('');
        const isRec = rawChars === 'aaaa';
        row.push({ g1: gam1.g, g2: gam2.g, geno: rawChars, isRec, prob: p });

        const prev = genoMap.get(rawChars) || { key: rawChars, num: 0, den: 1, isRec };
        const sumG = addFrac(prev.num, prev.den, p.num, p.den);
        genoMap.set(rawChars, { key: rawChars, num: sumG.num, den: sumG.den, isRec });

        if (isRec) {
          const s = addFrac(recNum, recDen, p.num, p.den);
          recNum = s.num; recDen = s.den;
        } else {
          const s = addFrac(domNum, domDen, p.num, p.den);
          domNum = s.num; domDen = s.den;
        }
      });
      cells.push(row);
    });

    const genos = Array.from(genoMap.values());
    const commonDen = recNum === 0 ? 1 : recDen;
    const ratioDom = recNum === 0 ? 1 : Math.round((domNum / domDen) * commonDen);
    const ratioRec = recNum === 0 ? 0 : recNum;

    return {
      p1, p2, g1, g2, cells, genos,
      domFrac: makeFrac(domNum, domDen),
      recFrac: makeFrac(recNum, recDen),
      ratioText: recNum === 0 ? '100% Trội' : (domNum === 0 ? '100% Lặn (aaaa)' : `${ratioDom} Trội : ${ratioRec} Lặn`)
    };
  }

  /* ================= 5. QUIZ BANK CHƯƠNG 2 ================= */
  const QUIZZES = [
    {
      id: 'inh_q1', type: 'mcq', scope: 'mendel',
      question: 'Theo quy luật phân li độc lập của Mendel, khi cho cơ thể dị hợp 2 cặp gene (AaBb) tự thụ phấn, tỉ lệ kiểu hình ở đời con F₁ (trội hoàn toàn) là:',
      options: ['3 : 1', '9 : 7', '1 : 2 : 1', '9 : 3 : 3 : 1'],
      answer: 3,
      explain: 'AaBb × AaBb = (3A– : 1aa)(3B– : 1bb) = 9 A–B– : 3 A–bb : 3 aaB– : 1 aabb.'
    },
    {
      id: 'inh_q2', type: 'mcq', scope: 'mendel',
      question: 'Phép lai nào sau đây cho đời con có tối đa 8 loại kiểu gene và 4 loại kiểu hình (các gene phân li độc lập, trội hoàn toàn)?',
      options: ['AABb × aaBb', 'AaBB × aaBB', 'AaBb × Aabb', 'AaBb × AaBb'],
      answer: 2,
      explain: 'Aa × Aa cho 3 KG, 2 KH; Bb × bb cho 2 KG, 2 KH. Vậy AaBb × Aabb cho 3×2 = 6 KG... Khoan: AaBb × Aabb cho 6 KG; phép lai cho 8 KG là không phải! Hãy kiểm tra lại: để có 8 KG? 3×2=6, 2×2=4, 3×3=9! Sửa câu hỏi sang 6 loại KG và 4 loại KH!'
    },
    {
      id: 'inh_q3', type: 'mcq', scope: 'linkage',
      question: 'Một cơ thể có kiểu gene AB/ab xảy ra hoán vị gene với tần số f = 20%. Tỉ lệ mỗi loại giao tử hoán vị (Ab và aB) được tạo ra là:',
      options: ['5%', '10%', '40%', '20%'],
      answer: 1,
      explain: 'Giao tử hoán vị Ab = aB = f / 2 = 20% / 2 = 10% (còn giao tử liên kết AB = ab = (1 − f)/2 = 40%).'
    },
    {
      id: 'inh_q4', type: 'mcq', scope: 'linkage',
      question: 'Ở một loài thực vật, xét phép lai P: AB/ab × AB/ab (hoán vị gene xảy ra ở cả 2 giới với tần số f = 40%). Tỉ lệ kiểu hình đồng hợp lặn (ab/ab) ở F₁ là:',
      options: ['9%', '16%', '25%', '4%'],
      answer: 0,
      explain: 'Mỗi bên tạo giao tử ab = (1 − 0,4)/2 = 0,3 (30%). Do đó ab/ab = 0,3 × 0,3 = 0,09 = 9%.'
    },
    {
      id: 'inh_q5', type: 'mcq', scope: 'linkage',
      question: 'Khi lai hai dòng đậu thơm thuần chủng hoa trắng với nhau thu được F₁ toàn hoa đỏ. Cho F₁ tự thụ phấn thu được F₂ có tỉ lệ 9 hoa đỏ : 7 hoa trắng. Tính trạng màu hoa di truyền theo quy luật:',
      options: ['Trội không hoàn toàn của 1 cặp gene', 'Tương tác bổ sung của 2 gene không allele', 'Hoán vị gene giữa 2 gene liên kết', 'Tác động cộng gộp nhiều cặp gene'],
      answer: 1,
      explain: 'Tỉ lệ 9:7 (= 9 + 7 = 16 tổ hợp) đặc trưng cho tương tác bổ sung giữa 2 cặp gene AaBb × AaBb, trong đó chỉ A–B– cho hoa đỏ.'
    },
    {
      id: 'inh_q6', type: 'mcq', scope: 'linkage',
      question: 'Ở ruồi giấm (XX cái, XY đực), cho ruồi cái mắt trắng (XʷXʷ) lai với ruồi đực mắt đỏ (XᵂY). Ở đời con F₁ thu được tỉ lệ kiểu hình:',
      options: ['100% đực mắt đỏ : 100% cái mắt trắng', '3 ruồi mắt đỏ : 1 ruồi mắt trắng', '100% ruồi mắt đỏ ở cả hai giới', '100% cái mắt đỏ : 100% đực mắt trắng'],
      answer: 3,
      explain: 'XʷXʷ × XᵂY → 1 XᵂXʷ (cái mắt đỏ) : 1 XʷY (đực mắt trắng) — hiện tượng di truyền chéo đặc trưng cho gene trên vùng không tương đồng của X.'
    },
    {
      id: 'inh_q7', type: 'mcq', scope: 'chrom',
      question: 'Dạng đột biến cấu trúc NST nào sau đây KHÔNG làm thay đổi số lượng gene trên NST đó và thường làm giảm khả năng sinh sản ở thể dị hợp?',
      options: ['Lặp đoạn NST', 'Mất đoạn NST', 'Đảo đoạn NST', 'Thể một nhiễm (2n − 1)'],
      answer: 2,
      explain: 'Đảo đoạn NST chỉ đổi chiều sắp xếp trình tự các gene (quay 180°) mà không làm mất hay thêm vật chất di truyền.'
    },
    {
      id: 'inh_q8', type: 'mcq', scope: 'chrom',
      question: 'Hội chứng Down ở người có 3 NST số 21 trong tế bào sinh dưỡng. Đây là dạng đột biến số lượng NST nào?',
      options: ['Thể ba (2n + 1)', 'Thể một (2n − 1)', 'Thể tứ bội (4n)', 'Thể tam bội (3n)'],
      answer: 0,
      explain: 'Người bình thường 2n = 46; người mắc hội chứng Down có 2n + 1 = 47 NST (thừa 1 NST số 21) → thể ba.'
    },
    {
      id: 'inh_q9', type: 'mcq', scope: 'chrom',
      question: 'Cơ thể tứ bội có kiểu gene AAaa khi giảm phân bình thường tạo giao tử lưỡng bội (2n) với tỉ lệ các loại giao tử là:',
      options: ['1 AA : 4 Aa : 1 aa', '1 AA : 2 Aa : 1 aa', '1 AA : 1 aa', '3 AA : 1 aa'],
      answer: 0,
      explain: 'Theo quy tắc tứ giác đều của cơ thể AAaa (2 A, 2 a): tạo 1/6 AA : 4/6 Aa : 1/6 aa.'
    },
    {
      id: 'inh_q10', type: 'mcq', scope: 'mendel',
      question: 'Khi lai hai cơ thể dị hợp 3 cặp gene phân li độc lập (AaBbDd × AaBbDd), số loại kiểu gene tối đa xuất hiện ở đời con là:',
      options: ['16', '8', '27', '64'],
      answer: 2,
      explain: 'Mỗi cặp dị hợp Aa × Aa cho 3 loại kiểu gene (AA, Aa, aa). Với 3 cặp phân li độc lập: 3 × 3 × 3 = 27 loại kiểu gene.'
    },
    {
      id: 'inh_tf1', type: 'tf', scope: 'linkage',
      question: 'Xét phép lai ở thực vật: P: AB/ab × AB/ab, biết rằng mỗi gene quy định 1 tính trạng, trội hoàn toàn, và hoán vị gene xảy ra ở cả hai giới với tần số f = 20%. Các nhận định sau Đúng hay Sai?',
      statements: [
        { text: 'a) Tỉ lệ giao tử liên kết AB và ab ở mỗi bên bố mẹ đều bằng 40%.', answer: true, explain: 'Đúng. Giao tử liên kết = (1 − 0,2)/2 = 0,4 = 40%.' },
        { text: 'b) Kiểu hình đồng hợp lặn (aabb) ở đời F₁ chiếm tỉ lệ 16%.', answer: true, explain: 'Đúng. ab/ab = 0,4 × 0,4 = 0,16 = 16%.' },
        { text: 'c) Tỉ lệ kiểu hình trội cả 2 tính trạng (A–B–) ở F₁ bằng 59%.', answer: false, explain: 'Sai. A–B– = 50% + %(aabb) = 50% + 16% = 66% (không phải 59%).' },
        { text: 'd) Tỉ lệ mỗi kiểu hình có 1 tính trạng trội và 1 tính trạng lặn (A–bb hoặc aaB–) đều bằng 9%.', answer: true, explain: 'Đúng. A–bb = aaB– = 25% − %(aabb) = 25% − 16% = 9%.' }
      ]
    },
    {
      id: 'inh_tf2', type: 'tf', scope: 'chrom',
      question: 'Khi tìm hiểu về đột biến số lượng NST ở sinh vật. Mỗi nhận định sau đây là Đúng hay Sai?',
      statements: [
        { text: 'a) Thể lệch bội (2n ± 1) phát sinh do một hoặc một số cặp NST không phân li trong giảm phân tạo giao tử (n+1), (n−1) kết hợp giao tử bình thường n.', answer: true, explain: 'Đúng. n+1 kết hợp n tạo 2n+1 (thể ba); n−1 kết hợp n tạo 2n−1 (thể một).' },
        { text: 'b) Thể tam bội (3n) có khả năng sinh sản hữu tính rất mạnh và tạo nhiều hạt giống tốt hơn thể tứ bội (4n).', answer: false, explain: 'Sai. Thể tam bội 3n thường bất thụ (không hạt, như dưa hấu/nho không hạt) do bộ NST lẻ không tiếp hợp đều khi giảm phân.' },
        { text: 'c) Hóa chất colchicine thường được dùng để ức chế hình thành thoi phân bào, tạo ra các thể đa bội chẵn (như 4n).', answer: true, explain: 'Đúng. Colchicine ngăn cản sự hình thành thoi vô sắc nên các NST đã nhân đôi không phân li về 2 cực.' },
        { text: 'd) Cho phép lai tứ bội AAaa × AAaa thu được tỉ lệ kiểu hình ở đời con là 35 trội : 1 lặn.', answer: true, explain: 'Đúng. Mỗi bên cho 1/6 aa → aaaa = 1/6 × 1/6 = 1/36 → tỉ lệ 35 A– : 1 aaaa.' }
      ]
    },
    {
      id: 'inh_s1', type: 'short', scope: 'mendel',
      question: 'Ở đậu Hà Lan, hạt vàng (A) trội hoàn toàn so với hạt xanh (a), vỏ trơn (B) trội hoàn toàn so với vỏ nhăn (b). Cho phép lai P: AaBb × AaBb. Theo lí thuyết, tỉ lệ cây F₁ có kiểu hình hạt vàng, vỏ nhăn (A–bb) chiếm tỉ lệ bao nhiêu phần trăm? (Làm tròn 2 chữ số thập phân, VD: 18,75).',
      answer: 18.75, tolerance: 0.05,
      explanation: 'Tỉ lệ A–bb = (3/4) × (1/4) = 3/16 = 0,1875 = 18,75%.'
    },
    {
      id: 'inh_s2', type: 'short', scope: 'linkage',
      question: 'Ở một loài thực vật, cho P: Ab/aB × Ab/aB với tần số hoán vị gene ở cả 2 giới là f = 20%. Theo lí thuyết, tỉ lệ kiểu hình đồng hợp lặn (ab/ab) ở đời F₁ là bao nhiêu phần trăm? (Ghi số, VD: 1).',
      answer: 1, tolerance: 0.01,
      explanation: 'Với kiểu gene dị hợp chéo Ab/aB, ab là giao tử hoán vị = f / 2 = 20% / 2 = 10% = 0,1. Suy ra ab/ab = 0,1 × 0,1 = 0,01 = 1%.'
    },
    {
      id: 'inh_s3', type: 'short', scope: 'chrom',
      question: 'Cho cơ thể tứ bội AAaa tự thụ phấn (giảm phân bình thường tạo giao tử 2n). Tỉ lệ kiểu hình trội (mang ít nhất 1 allele A) ở đời con là bao nhiêu phần trăm? (Làm tròn đến 2 chữ số thập phân).',
      answer: 97.22, tolerance: 0.05,
      explanation: 'aaaa = (1/6) × (1/6) = 1/36. Tỉ lệ kiểu hình trội = 1 − 1/36 = 35/36 ≈ 97,22%.'
    },
    {
      id: 'inh_s4', type: 'short', scope: 'mendel',
      question: 'Cơ thể có kiểu gene AaBbDdEE giảm phân bình thường (không có đột biến, các gene phân li độc lập) có thể tạo ra tối đa bao nhiêu loại giao tử khác nhau?',
      answer: 8, tolerance: 0.01,
      explanation: 'Số cặp gene dị hợp n = 3 (Aa, Bb, Dd; còn EE đồng hợp). Số loại giao tử = 2^3 = 8 loại.'
    }
  ];

  // Fix question 2 cleanly while defining: make it say 6 KG and 4 KH!
  QUIZZES[1].question = 'Phép lai nào sau đây giữa các cá thể phân li độc lập, trội hoàn toàn cho đời con có 6 loại kiểu gene và 4 loại kiểu hình?';

  return {
    LOCI,
    LINKED_GENOS,
    SPECIAL_MODES,
    CHROM_STRUCT_MUTS,
    TETRA_PARENTS,
    QUIZZES,
    formatFrac,
    solveIndependentCross,
    getLinkedGametes,
    solveLinkageCross,
    solveTetraploidCross
  };
})();
