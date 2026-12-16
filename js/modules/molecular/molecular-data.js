/**
 * Dữ liệu & Động cơ tính toán Chuyên đề 1: Di truyền phân tử — Sinh học 12 (KNTT).
 * Bao gồm:
 *  - Bảng mã di truyền 64 codon chuẩn
 *  - Động cơ DNA ↔ mRNA ↔ Chuỗi Polypeptide + Thống kê chiều dài, H, A/T/G/C
 *  - Động cơ Đột biến điểm (Thay thế, Mất, Thêm 1 cặp nucleotide) & phân loại Đồng nghĩa / Sai nghĩa / Vô nghĩa / Dịch khung
 *  - Động cơ mô phỏng Operon lac (Jacob–Monod) với môi trường & các đột biến lacI, P, O, lacZ
 *  - Kho câu hỏi luyện tập (MCQ, Đúng/Sai, Trả lời ngắn) & các gene mẫu chuẩn KNTT
 */
window.MOLECULAR_DATA = (function () {
  const CODON_TABLE = {
    UUU: { aa: 'Phe', name: 'Phenylalanine', group: 'hydrophobic' },
    UUC: { aa: 'Phe', name: 'Phenylalanine', group: 'hydrophobic' },
    UUA: { aa: 'Leu', name: 'Leucine', group: 'hydrophobic' },
    UUG: { aa: 'Leu', name: 'Leucine', group: 'hydrophobic' },
    CUU: { aa: 'Leu', name: 'Leucine', group: 'hydrophobic' },
    CUC: { aa: 'Leu', name: 'Leucine', group: 'hydrophobic' },
    CUA: { aa: 'Leu', name: 'Leucine', group: 'hydrophobic' },
    CUG: { aa: 'Leu', name: 'Leucine', group: 'hydrophobic' },
    AUU: { aa: 'Ile', name: 'Isoleucine', group: 'hydrophobic' },
    AUC: { aa: 'Ile', name: 'Isoleucine', group: 'hydrophobic' },
    AUA: { aa: 'Ile', name: 'Isoleucine', group: 'hydrophobic' },
    AUG: { aa: 'Met', name: 'Methionine (Mở đầu)', group: 'start' },
    GUU: { aa: 'Val', name: 'Valine', group: 'hydrophobic' },
    GUC: { aa: 'Val', name: 'Valine', group: 'hydrophobic' },
    GUA: { aa: 'Val', name: 'Valine', group: 'hydrophobic' },
    GUG: { aa: 'Val', name: 'Valine', group: 'hydrophobic' },

    UCU: { aa: 'Ser', name: 'Serine', group: 'polar' },
    UCC: { aa: 'Ser', name: 'Serine', group: 'polar' },
    UCA: { aa: 'Ser', name: 'Serine', group: 'polar' },
    UCG: { aa: 'Ser', name: 'Serine', group: 'polar' },
    CCU: { aa: 'Pro', name: 'Proline', group: 'hydrophobic' },
    CCC: { aa: 'Pro', name: 'Proline', group: 'hydrophobic' },
    CCA: { aa: 'Pro', name: 'Proline', group: 'hydrophobic' },
    CCG: { aa: 'Pro', name: 'Proline', group: 'hydrophobic' },
    ACU: { aa: 'Thr', name: 'Threonine', group: 'polar' },
    ACC: { aa: 'Thr', name: 'Threonine', group: 'polar' },
    ACA: { aa: 'Thr', name: 'Threonine', group: 'polar' },
    ACG: { aa: 'Thr', name: 'Threonine', group: 'polar' },
    GCU: { aa: 'Ala', name: 'Alanine', group: 'hydrophobic' },
    GCC: { aa: 'Ala', name: 'Alanine', group: 'hydrophobic' },
    GCA: { aa: 'Ala', name: 'Alanine', group: 'hydrophobic' },
    GCG: { aa: 'Ala', name: 'Alanine', group: 'hydrophobic' },

    UAU: { aa: 'Tyr', name: 'Tyrosine', group: 'polar' },
    UAC: { aa: 'Tyr', name: 'Tyrosine', group: 'polar' },
    UAA: { aa: 'STOP', name: 'Bộ ba kết thúc (Ochre)', group: 'stop' },
    UAG: { aa: 'STOP', name: 'Bộ ba kết thúc (Amber)', group: 'stop' },
    CAU: { aa: 'His', name: 'Histidine', group: 'positive' },
    CAC: { aa: 'His', name: 'Histidine', group: 'positive' },
    CAA: { aa: 'Gln', name: 'Glutamine', group: 'polar' },
    CAG: { aa: 'Gln', name: 'Glutamine', group: 'polar' },
    AAU: { aa: 'Asn', name: 'Asparagine', group: 'polar' },
    AAC: { aa: 'Asn', name: 'Asparagine', group: 'polar' },
    AAA: { aa: 'Lys', name: 'Lysine', group: 'positive' },
    AAG: { aa: 'Lys', name: 'Lysine', group: 'positive' },
    GAU: { aa: 'Asp', name: 'Aspartic acid', group: 'negative' },
    GAC: { aa: 'Asp', name: 'Aspartic acid', group: 'negative' },
    GAA: { aa: 'Glu', name: 'Glutamic acid', group: 'negative' },
    GAG: { aa: 'Glu', name: 'Glutamic acid', group: 'negative' },

    UGU: { aa: 'Cys', name: 'Cysteine', group: 'polar' },
    UGC: { aa: 'Cys', name: 'Cysteine', group: 'polar' },
    UGA: { aa: 'STOP', name: 'Bộ ba kết thúc (Opal)', group: 'stop' },
    UGG: { aa: 'Trp', name: 'Tryptophan', group: 'hydrophobic' },
    CGU: { aa: 'Arg', name: 'Arginine', group: 'positive' },
    CGC: { aa: 'Arg', name: 'Arginine', group: 'positive' },
    CGA: { aa: 'Arg', name: 'Arginine', group: 'positive' },
    CGG: { aa: 'Arg', name: 'Arginine', group: 'positive' },
    AGU: { aa: 'Ser', name: 'Serine', group: 'polar' },
    AGC: { aa: 'Ser', name: 'Serine', group: 'polar' },
    AGA: { aa: 'Arg', name: 'Arginine', group: 'positive' },
    AGG: { aa: 'Arg', name: 'Arginine', group: 'positive' },
    GGU: { aa: 'Gly', name: 'Glycine', group: 'hydrophobic' },
    GGC: { aa: 'Gly', name: 'Glycine', group: 'hydrophobic' },
    GGA: { aa: 'Gly', name: 'Glycine', group: 'hydrophobic' },
    GGG: { aa: 'Gly', name: 'Glycine', group: 'hydrophobic' }
  };

  const PRESET_GENES = [
    {
      id: 'hbb_normal',
      name: '🩸 Gene β-globin người (HbA — Chuỗi chuẩn KNTT)',
      short: 'β-globin (HbA)',
      template3to5: 'TACCACGTGGACTGAGGACTCCTCATT',
      note: 'Đoạn khuôn 3\'→5\' mã hóa đầu chuỗi β-globin (Met–Val–His–Leu–Thr–Pro–Glu–Glu). Khi nucleotide thứ 20 (T) đổi thành A (GAG → GUG), Glu đổi thành Val gây bệnh hồng cầu hình liềm (HbS)!',
      sickleIdx: 19,
      sickleBase: 'A'
    },
    {
      id: 'std18',
      name: '🧬 Đoạn gene mẫu 24 cặp nucleotide (Dễ phân tích trên lớp)',
      short: 'Gene mẫu 24 nu',
      template3to5: 'TACGGATTCCCAAAGGGTTAGACT',
      note: 'Có bộ ba mở đầu TAC → AUG (Met), mã hóa Met – Pro – Lys – Gly – Phe – Pro – Ile và kết thúc tại ACT → UGA.'
    },
    {
      id: 'insulin_a',
      name: '💉 Đoạn gene Insulin người (chuỗi A đầu N)',
      short: 'Insulin (đoạn đầu)',
      template3to5: 'TACCCACTCCAAAACGTCACCATT',
      note: 'Đoạn khuôn giả lập bắt đầu bằng Met – Gly – Glu – Val – Leu – Gln – Trp – [KT: UAA].'
    },
    {
      id: 'lacz_head',
      name: '🦠 Đoạn đầu gene lacZ (E. coli)',
      short: 'Gene lacZ (E. coli)',
      template3to5: 'TACCACTTGCTACGTCAAAGTATT',
      note: 'Đoạn đầu mã hóa enzyme β-galactosidase trong Operon lac giúp phân giải đường lactose.'
    }
  ];

  const COMP_DNA = { A: 'T', T: 'A', G: 'C', C: 'G' };
  const DNA_TO_RNA = { A: 'U', T: 'A', G: 'C', C: 'G' };

  function sanitizeDnaSeq(seq) {
    return String(seq || '').toUpperCase().replace(/[^ATGC]/g, '');
  }

  function complementDna(seq) {
    return sanitizeDnaSeq(seq).split('').map(b => COMP_DNA[b] || 'A').join('');
  }

  function transcribeTemplateToMrna(template3to5) {
    return sanitizeDnaSeq(template3to5).split('').map(b => DNA_TO_RNA[b] || 'A').join('');
  }

  function translateMrna(mrna5to3, opts = {}) {
    const clean = String(mrna5to3 || '').toUpperCase().replace(/[^AUGC]/g, '');
    const requireStartAug = opts.requireStartAug !== false;
    let startIdx = 0;
    if (requireStartAug) {
      startIdx = clean.indexOf('AUG');
      if (startIdx === -1) {
        return {
          hasStart: false,
          startIdx: -1,
          stopIdx: -1,
          stopCodon: null,
          codons: [],
          aminoAcids: [],
          proteinText: 'Không tìm thấy bộ ba mở đầu AUG (5\'→3\')'
        };
      }
    }

    const codons = [];
    const aminoAcids = [];
    let stopIdx = -1;
    let stopCodon = null;

    for (let i = startIdx; i + 2 < clean.length; i += 3) {
      const codon = clean.slice(i, i + 3);
      const info = CODON_TABLE[codon] || { aa: '?', name: 'Không xác định', group: 'polar' };
      const entry = {
        index: codons.length + 1,
        ntStart: i,
        codon,
        aa: info.aa,
        name: info.name,
        group: info.group
      };
      codons.push(entry);
      if (info.aa === 'STOP') {
        stopIdx = i;
        stopCodon = codon;
        break;
      }
      aminoAcids.push(info.aa);
    }

    const proteinText = aminoAcids.length
      ? aminoAcids.join(' – ') + (stopCodon ? ` – [KT: ${stopCodon}]` : ' (chưa gặp bộ ba kết thúc)')
      : 'Chưa đủ 1 codon hoàn chỉnh';

    return {
      hasStart: requireStartAug ? startIdx !== -1 : true,
      startIdx,
      stopIdx,
      stopCodon,
      codons,
      aminoAcids,
      proteinText
    };
  }

  function calcDnaStats(templateSeq) {
    const clean = sanitizeDnaSeq(templateSeq);
    const L = clean.length;
    const comp = complementDna(clean);
    let A = 0, T = 0, G = 0, C = 0;
    for (let i = 0; i < L; i++) {
      const b = clean[i];
      if (b === 'A') { A++; T++; }
      else if (b === 'T') { T++; A++; }
      else if (b === 'G') { G++; C++; }
      else if (b === 'C') { C++; G++; }
    }
    const N = L * 2;
    const lengthAngstrom = Math.round(L * 3.4 * 100) / 100;
    const lengthNm = Math.round(L * 0.34 * 1000) / 1000;
    const turns = Math.round((L / 10) * 100) / 100;
    const hBonds = 2 * A + 3 * G;
    const massDalton = N * 300;
    const covalentLinks = Math.max(0, N - 2);
    return {
      L, N, A, T, G, C,
      pctA: N ? Math.round((A / N) * 1000) / 10 : 0,
      pctG: N ? Math.round((G / N) * 1000) / 10 : 0,
      lengthAngstrom, lengthNm, turns, hBonds, massDalton, covalentLinks,
      template3to5: clean,
      coding5to3: comp
    };
  }

  function analyzePointMutation(origTemplate, { type = 'sub', index = 0, newBase = 'A' }) {
    const clean = sanitizeDnaSeq(origTemplate);
    if (!clean.length) return null;
    const pos = Math.max(0, Math.min(clean.length - 1, Number(index) || 0));
    const oldBase = clean[pos];
    const cleanNew = ['A', 'T', 'G', 'C'].includes(newBase) ? newBase : 'A';

    let mutTemplate = clean;
    let desc = '';
    if (type === 'sub') {
      if (cleanNew === oldBase) {
        return {
          changed: false,
          mutTemplate: clean,
          kind: 'none',
          kindLabel: 'Không đổi (giống mạch gốc)',
          badgeClass: 'amber',
          desc: `Cặp ${oldBase}-${COMP_DNA[oldBase]} tại vị trí ${pos + 1} chưa bị thay đổi.`
        };
      }
      mutTemplate = clean.slice(0, pos) + cleanNew + clean.slice(pos + 1);
      desc = `Thay thế 1 cặp ${oldBase}–${COMP_DNA[oldBase]} thành ${cleanNew}–${COMP_DNA[cleanNew]} tại vị trí nu số ${pos + 1}.`;
    } else if (type === 'del') {
      mutTemplate = clean.slice(0, pos) + clean.slice(pos + 1);
      desc = `Mất 1 cặp ${oldBase}–${COMP_DNA[oldBase]} tại vị trí nu số ${pos + 1}.`;
    } else {
      mutTemplate = clean.slice(0, pos + 1) + cleanNew + clean.slice(pos + 1);
      desc = `Thêm 1 cặp ${cleanNew}–${COMP_DNA[cleanNew]} ngay sau vị trí nu số ${pos + 1}.`;
    }

    const origMrna = transcribeTemplateToMrna(clean);
    const mutMrna = transcribeTemplateToMrna(mutTemplate);
    const origProt = translateMrna(origMrna);
    const mutProt = translateMrna(mutMrna);

    let kind = 'silent';
    let kindLabel = 'Đột biến đồng nghĩa (câm)';
    let badgeClass = 'green';
    let impactDetail = '';

    if (type === 'del' || type === 'ins') {
      kind = 'frameshift';
      kindLabel = 'Đột biến dịch khung (Frameshift)';
      badgeClass = 'red';
      impactDetail = `Làm thay đổi toàn bộ các bộ ba từ vị trí nu số ${pos + 1} trở về cuối mRNA.`;
    } else if (!origProt.hasStart && !mutProt.hasStart) {
      kind = 'noncoding';
      kindLabel = 'Đột biến ngoài khung mở đầu AUG';
      badgeClass = 'amber';
      impactDetail = 'Chuỗi chưa xuất hiện codon mở đầu AUG.';
    } else if (origProt.hasStart && !mutProt.hasStart) {
      kind = 'start_lost';
      kindLabel = 'Mất bộ ba mở đầu AUG';
      badgeClass = 'red';
      impactDetail = 'Bộ ba mở đầu AUG bị biến đổi nên ribosome không khởi đầu dịch mã được!';
    } else {
      const origAAs = origProt.aminoAcids;
      const mutAAs = mutProt.aminoAcids;
      if (mutAAs.length < origAAs.length && mutProt.stopCodon) {
        kind = 'nonsense';
        kindLabel = 'Đột biến vô nghĩa (Kết thúc sớm)';
        badgeClass = 'red';
        impactDetail = `Xuất hiện sớm bộ ba kết thúc ${mutProt.stopCodon} ở vị trí codon #${mutAAs.length + 1}, làm chuỗi polypeptide ngắn lại (${mutAAs.length} aa so với ${origAAs.length} aa)!`;
      } else {
        const diffIndices = [];
        const maxLen = Math.max(origAAs.length, mutAAs.length);
        for (let i = 0; i < maxLen; i++) {
          if (origAAs[i] !== mutAAs[i]) diffIndices.push(i);
        }
        if (diffIndices.length === 0 && origProt.stopCodon === mutProt.stopCodon) {
          kind = 'silent';
          kindLabel = 'Đột biến đồng nghĩa (Câm)';
          badgeClass = 'green';
          impactDetail = 'Do tính thoái hóa của mã di truyền, codon mới vẫn mã hóa cùng loại amino acid nên chuỗi polypeptide không đổi.';
        } else if (origProt.stopCodon && !mutProt.stopCodon) {
          kind = 'readthrough';
          kindLabel = 'Đột biến mất bộ ba kết thúc (Kéo dài chuỗi)';
          badgeClass = 'amber';
          impactDetail = 'Bộ ba kết thúc bị đổi thành codon mã hóa amino acid khiến chuỗi polypeptide bị kéo dài bất thường.';
        } else {
          kind = 'missense';
          kindLabel = 'Đột biến sai nghĩa (Missense)';
          badgeClass = 'amber';
          const fi = diffIndices[0];
          impactDetail = `Thay đổi amino acid thứ ${fi + 1}: ${origAAs[fi] || '—'} → ${mutAAs[fi] || '—'}.`;
        }
      }
    }

    return {
      changed: true,
      type,
      pos,
      oldBase,
      newBase: cleanNew,
      desc,
      origTemplate: clean,
      mutTemplate,
      origMrna,
      mutMrna,
      origProt,
      mutProt,
      kind,
      kindLabel,
      badgeClass,
      impactDetail
    };
  }

  /* ================= OPERON LAC ENGINE ================= */
  function evaluateOperonLac({ hasLactose = false, highGlucose = false, lacIMut = 'normal', pMut = 'normal', oMut = 'normal', zMut = 'normal' }) {
    // Gene điều hòa lacI
    let repressorState = 'active'; // 'active' (bám được O) | 'inactive_bound' (bám allolactose) | 'broken' (hỏng) | 'super' (siêu ức chế)
    if (lacIMut === 'loss') repressorState = 'broken';
    else if (lacIMut === 'super') repressorState = 'super';
    else if (hasLactose) repressorState = 'inactive_bound';

    // Khả năng bám của protein ức chế vào O
    const repressorBoundToO = oMut === 'normal' && (repressorState === 'active' || repressorState === 'super');

    // Khả năng phiên mã
    let canTranscribe = false;
    let level = 'off'; // 'off' | 'weak' | 'high'
    let statusTitle = '';
    let statusExplain = '';

    if (pMut === 'broken') {
      canTranscribe = false;
      level = 'off';
      statusTitle = 'TẮT HOÀN TOÀN (Hỏng vùng P)';
      statusExplain = 'Vùng khởi động Promoter (P) bị đột biến mất khả năng liên kết RNA polymerase nên các gene cấu trúc lacZ, lacY, lacA không bao giờ được phiên mã bất kể có hay không có lactose.';
    } else if (repressorBoundToO) {
      canTranscribe = false;
      level = 'off';
      statusTitle = lacIMut === 'super'
        ? 'TẮT (Đột biến siêu ức chế lacIˢ)'
        : 'TẮT (Protein ức chế khóa vùng O)';
      statusExplain = lacIMut === 'super'
        ? 'Protein ức chế đột biến bám chặt vào vùng O và không thể liên kết allolactose nên Operon luôn bị khóa kể cả khi có lactose.'
        : 'Môi trường không có lactose → protein ức chế bám vào vùng vận hành O ngăn cản RNA polymerase trượt qua phiên mã các gene Z, Y, A.';
    } else {
      canTranscribe = true;
      if (highGlucose) {
        level = 'weak';
        statusTitle = 'MỞ YẾU (Do có nhiều Glucose)';
        statusExplain = 'Vùng O được giải phóng, RNA polymerase phiên mã được nhưng ở mức rất thấp vì nồng độ Glucose cao làm giảm cAMP (phức hợp CAP–cAMP không kích hoạt mạnh Promoter).';
      } else {
        level = 'high';
        statusTitle = (oMut === 'broken' || lacIMut === 'loss') && !hasLactose
          ? 'MỞ LIÊN TỤC (Cơ định dù không có Lactose!)'
          : 'MỞ MỨC CAO (Phiên mã mạnh Z, Y, A)';
        if (oMut === 'broken' && !hasLactose) {
          statusExplain = 'Đột biến vùng vận hành O khiến protein ức chế không bám vào được → RNA polymerase phiên mã liên tục dù không có lactose.';
        } else if (lacIMut === 'loss' && !hasLactose) {
          statusExplain = 'Đột biến gene lacI làm mất chức năng protein ức chế → không có protein khóa vùng O → Operon tự động mở liên tục!';
        } else {
          statusExplain = 'Có lactose (chuyển thành allolactose) làm biến đổi cấu hình protein ức chế, rời khỏi vùng O. RNA polymerase phiên mã mạnh tạo mRNA tổng hợp các enzyme lacZ, lacY, lacA.';
        }
      }
    }

    let enzymeZOk = canTranscribe && zMut === 'normal';
    let enzymeDetail = !canTranscribe
      ? 'Không tổng hợp được lacZ, lacY, lacA.'
      : (zMut === 'broken'
        ? 'Có phiên mã mRNA nhưng đột biến vùng lacZ làm enzyme β-galactosidase tạo ra mất hoạt tính (chỉ lacY, lacA còn hoạt động).'
        : (level === 'weak' ? 'Tổng hợp lượng ít lacZ, lacY, lacA.' : 'Tổng hợp mạnh đủ cả 3 enzyme lacZ, lacY, lacA phân giải lactose!'));

    return {
      hasLactose,
      highGlucose,
      lacIMut, pMut, oMut, zMut,
      repressorState,
      repressorBoundToO,
      canTranscribe,
      level,
      enzymeZOk,
      statusTitle,
      statusExplain,
      enzymeDetail
    };
  }

  /* ================= QUIZ BANK FOR TOPIC 1 ================= */
  const QUIZZES = [
    {
      id: 'mol_q1', type: 'mcq', scope: 'replication',
      question: 'Trong quá trình tái bản DNA ở vi khuẩn E. coli, nguyên tắc bán bảo toàn có ý nghĩa là:',
      options: [
        'Mỗi phân tử DNA con gồm một mạch mới hoàn toàn và một mạch cũ từ DNA mẹ',
        'Một phân tử DNA con giữ cả hai mạch cũ, phân tử kia gồm cả hai mạch mới',
        'Hai mạch của DNA con được ghép ngẫu nhiên từ các đoạn cũ và mới xen kẽ',
        'Chỉ một mạch của DNA mẹ được dùng làm khuôn tổng hợp'
      ],
      answer: 0,
      explain: 'Bán bảo toàn (giữ lại một nửa): trong mỗi phân tử DNA con có 1 mạch gốc của mẹ và 1 mạch polynucleotide mới tổng hợp.'
    },
    {
      id: 'mol_q2', type: 'mcq', scope: 'replication',
      question: 'Trên một chạc chữ Y tái bản DNA, mạch khuôn có chiều 5\' → 3\' (tính theo chiều tháo xoắn) sẽ tổng hợp mạch mới như thế nào?',
      options: [
        'Liên tục theo chiều 5\' → 3\'',
        'Gián đoạn thành từng đoạn Okazaki theo chiều 5\' → 3\', sau đó nối lại nhờ enzyme Ligase',
        'Liên tục theo chiều 3\' → 5\' nhờ DNA polymerase III',
        'Không cần đoạn mồi RNA'
      ],
      answer: 1,
      explain: 'Vì DNA polymerase chỉ tổng hợp mạch mới theo chiều 5\' → 3\', nên trên mạch khuôn 5\' → 3\' (theo hướng tháo xoắn), mạch mới phải tổng hợp ngược lại gián đoạn từng đoạn Okazaki rồi được Ligase nối liền.'
    },
    {
      id: 'mol_q3', type: 'mcq', scope: 'transcription',
      question: 'Cho đoạn mạch khuôn của gene có trình tự 3\'–TAC ACG GGA–5\'. Trình tự phân tử mRNA được phiên mã từ đoạn gene này là:',
      options: [
        '5\'–AUG UGC CCU–3\'',
        '3\'–AUG UGC CCU–5\'',
        '5\'–ATG TGC CCT–3\'',
        '5\'–UAC ACG GGA–3\''
      ],
      answer: 0,
      explain: 'mRNA tổng hợp theo chiều 5\' → 3\' bổ sung với mạch khuôn 3\' → 5\' (T→A, A→U, C→G, G→C): 5\'–AUG UGC CCU–3\'.'
    },
    {
      id: 'mol_q4', type: 'mcq', scope: 'translation',
      question: 'Đặc điểm nào của mã di truyền cho phép nhiều bộ ba khác nhau (ví dụ UUU và UUC) cùng mã hóa cho một loại amino acid (Phenylalanine)?',
      options: ['Tính phổ biến', 'Tính đặc hiệu', 'Tính thoái hóa', 'Tính liên tục'],
      answer: 2,
      explain: 'Tính thoái hóa (trừ AUG và UGG, nhiều codon khác nhau có thể cùng mã hóa một amino acid) giúp giảm tác hại của nhiều đột biến thay thế cặp nucleotide.'
    },
    {
      id: 'mol_q5', type: 'mcq', scope: 'translation',
      question: 'Trong quá trình dịch mã ở sinh vật nhân thực, bộ ba đối mã (anticodon) trên tRNA vận chuyển amino acid mở đầu Methionine khớp bổ sung với codon AUG là:',
      options: ['3\'–UAC–5\'', '5\'–UAC–3\'', '3\'–ATG–5\'', '5\'–AUG–3\''],
      answer: 0,
      explain: 'Codon mở đầu trên mRNA là 5\'–AUG–3\', khớp đối song và bổ sung với anticodon 3\'–UAC–5\' trên tRNA mở đầu.'
    },
    {
      id: 'mol_q6', type: 'mcq', scope: 'mutation',
      question: 'Bệnh thiếu máu hồng cầu hình liềm (HbS) ở người phát sinh do một đột biến điểm ở gene mã hóa chuỗi β-globin làm codon GAG (mã hóa Glu) đổi thành GUG (mã hóa Val). Đây là dạng đột biến nào?',
      options: [
        'Đột biến đồng nghĩa',
        'Đột biến sai nghĩa (Missense)',
        'Đột biến vô nghĩa (Nonsense)',
        'Đột biến dịch khung do mất 1 cặp nu'
      ],
      answer: 1,
      explain: 'Thay 1 cặp A–T thành T–A làm đổi 1 amino acid Glu thành Val tại vị trí thứ 6 chuỗi β-globin → Đột biến sai nghĩa.'
    },
    {
      id: 'mol_q7', type: 'mcq', scope: 'mutation',
      question: 'Tác nhân hóa học 5-bromouracil (5-BU) thường gây ra dạng đột biến điểm đặc trưng nào sau 3 lần nhân đôi DNA?',
      options: [
        'Thay thế 1 cặp A–T bằng cặp G–C',
        'Mất 1 cặp nucleotide G–C',
        'Thêm 1 cặp nucleotide ở đầu gene',
        'Đảo đoạn nhiễm sắc thể'
      ],
      answer: 0,
      explain: '5-BU là chất đồng đẳng của T (bắt cặp nhầm với G ở trạng thái hiếm), gây đột biến thay thế cặp A–T thành G–C (hoặc ngược lại).'
    },
    {
      id: 'mol_q8', type: 'mcq', scope: 'operon',
      question: 'Trong mô hình Operon lac ở E. coli, khi tế bào xảy ra đột biến làm hỏng vùng vận hành (O) khiến protein ức chế không bám được vào O thì điều gì xảy ra?',
      options: [
        'Operon lac bị tắt hoàn toàn cả khi có hay không có lactose',
        'Các gene cấu trúc lacZ, lacY, lacA phiên mã liên tục ngay cả khi môi trường không có lactose',
        'Gene điều hòa lacI không còn khả năng phiên mã nữa',
        'RNA polymerase không thể nhận biết vùng khởi động P'
      ],
      answer: 1,
      explain: 'Khi O hỏng không gắn được protein ức chế, RNA polymerase luôn trượt qua để phiên mã lacZ, lacY, lacA kể cả khi không có lactose.'
    },
    {
      id: 'mol_q9', type: 'mcq', scope: 'operon',
      question: 'Trong cấu trúc Operon lac ở vi khuẩn E. coli, thành phần nào sau đây KHÔNG nằm trong Operon lac?',
      options: [
        'Vùng khởi động (P)',
        'Vùng vận hành (O)',
        'Các gene cấu trúc lacZ, lacY, lacA',
        'Gene điều hòa lacI'
      ],
      answer: 3,
      explain: 'Gene điều hòa lacI nằm ở phía trước (có promoter riêng) và không thuộc cụm Operon lac (chỉ gồm P, O và lacZ, lacY, lacA).'
    },
    {
      id: 'mol_q10', type: 'mcq', scope: 'mutation',
      question: 'Một đột biến thay thế 1 cặp nucleotide ở vị trí thứ 3 của codon 5\'–GGU–3\' thành 5\'–GGC–3\' đều mã hóa Glycine. Đột biến này thuộc loại nào?',
      options: [
        'Đột biến vô nghĩa',
        'Đột biến đồng nghĩa (trung tính)',
        'Đột biến dịch khung',
        'Đột biến sai nghĩa nghiêm trọng'
      ],
      answer: 1,
      explain: 'GGU và GGC đều mã hóa Glycine nên chuỗi polypeptide giữ nguyên trình tự amino acid → Đột biến đồng nghĩa.'
    },
    {
      id: 'mol_tf1', type: 'tf', scope: 'operon',
      question: 'Phân tích sự điều hòa biểu hiện gene ở Operon lac của vi khuẩn E. coli. Các nhận định sau Đúng hay Sai?',
      statements: [
        { text: 'a) Khi môi trường không có lactose, protein ức chế gắn vào vùng O ngăn cản RNA polymerase phiên mã các gene cấu trúc.', answer: true, explain: 'Đúng. Đây là trạng thái ức chế bình thường giúp tiết kiệm năng lượng khi không cần phân giải lactose.' },
        { text: 'b) Đường lactose trực tiếp gắn vào RNA polymerase để kích thích dịch mã.', answer: false, explain: 'Sai. Đồng phân allolactose gắn vào protein ức chế (không gắn vào RNA polymerase) làm biến đổi cấu hình để nó rời khỏi vùng O.' },
        { text: 'c) Nếu xảy ra đột biến làm gene lacI không tạo ra protein ức chế, operon lac vẫn phiên mã dù môi trường không có lactose.', answer: true, explain: 'Đúng. Không có protein ức chế khóa vùng O nên Operon hoạt động liên tục.' },
        { text: 'd) Khi cả glucose và lactose đều có nồng độ cao, E. coli ưu tiên dùng glucose nên mức phiên mã Operon lac chỉ diễn ra yếu.', answer: true, explain: 'Đúng. Glucose cao làm giảm cAMP, phức hợp CAP–cAMP ít hình thành nên RNA polymerase bám vào Promoter P yếu.' }
      ]
    },
    {
      id: 'mol_tf2', type: 'tf', scope: 'translation',
      question: 'Xét quá trình phiên mã và dịch mã từ một đoạn khuôn DNA 3\'–TAC GGA TTC ATT–5\'. Nhận định nào Đúng, nhận định nào Sai?',
      statements: [
        { text: 'a) Đoạn mRNA tương ứng được tổng hợp có trình tự là 5\'–AUG CCU AAG UAA–3\'.', answer: true, explain: 'Đúng. Theo nguyên tắc bổ sung A–U, T–A, G–C, C–G từ mạch khuôn 3\'→5\' sang mRNA 5\'→3\'.' },
        { text: 'b) Chuỗi polypeptide hoàn chỉnh tổng hợp từ mRNA trên có tối đa 3 amino acid (kể cả Met mở đầu).', answer: true, explain: 'Đúng. AUG (Met) – CCU (Pro) – AAG (Lys) – UAA (STOP) ⇒ 3 amino acid kể cả Met (hoặc 2 sau cắt Met).' },
        { text: 'c) Nếu cặp G–C cuối cùng của codon thứ 2 bị mất, chuỗi polypeptide vẫn giữ nguyên trình tự Lys ở vị trí số 3.', answer: false, explain: 'Sai. Mất 1 cặp nu gây dịch khung đọc làm thay đổi khung codon từ vị trí đột biến trở về sau.' },
        { text: 'd) Nhiều ribosome có thể cùng trượt trên một phân tử mRNA (polyribosome) để tăng hiệu suất tổng hợp cùng loại polypeptide.', answer: true, explain: 'Đúng. Polyribosome giúp tạo nhanh nhiều bản sao polypeptide trong thời gian ngắn.' }
      ]
    },
    {
      id: 'mol_s1', type: 'short', scope: 'replication',
      question: 'Một gene có tổng số 3000 nucleotide, trong đó số nucleotide loại A bằng 600. Số liên kết hydrogen giữa hai mạch của gene là bao nhiêu?',
      answer: 3900, tolerance: 0.01,
      explanation: 'A + G = N/2 = 1500 ⇒ G = 1500 - 600 = 900. Số liên kết hydrogen H = 2A + 3G = 2×600 + 3×900 = 3900.'
    },
    {
      id: 'mol_s2', type: 'short', scope: 'replication',
      question: 'Một phân tử DNA mạch kép dài 408 nm. Tổng số chu kì xoắn (vòng xoắn) của phân tử DNA này là bao nhiêu? (Biết 1 chu kì xoắn dài 3,4 nm).',
      answer: 120, tolerance: 0.01,
      explanation: 'Số chu kì xoắn C = L / 3,4 nm = 408 / 3,4 = 120 chu kì.'
    },
    {
      id: 'mol_s3', type: 'short', scope: 'translation',
      question: 'Một phân tử mRNA trưởng thành chỉ chứa vùng mã hóa gồm đúng 1500 ribonucleotide (bắt đầu bằng AUG và kết thúc bởi 1 bộ ba kết thúc). Số amino acid trong chuỗi polypeptide hoàn chỉnh (đã cắt bỏ amino acid mở đầu) là bao nhiêu?',
      answer: 498, tolerance: 0.01,
      explanation: 'Tổng số bộ ba trên đoạn mRNA = 1500 / 3 = 500 bộ ba. Số amino acid trong chuỗi polypeptide hoàn chỉnh (trừ 1 bộ ba kết thúc và 1 Met mở đầu bị cắt) = 500 - 2 = 498.'
    },
    {
      id: 'mol_s4', type: 'short', scope: 'replication',
      question: 'Một phân tử DNA mẹ chứa hoàn toàn đồng vị phóng xạ nặng ¹⁵N được đưa sang môi trường chỉ có đồng vị nhẹ ¹⁴N để nhân đôi liên tiếp 4 lần. Có bao nhiêu phân tử DNA con được tạo thành chỉ chứa hoàn toàn mạch ¹⁴N?',
      answer: 14, tolerance: 0.01,
      explanation: 'Tổng số DNA con = 2^4 = 16 phân tử. Trong đó luôn có 2 phân tử mang 1 mạch ¹⁵N gốc, nên số phân tử hoàn toàn chỉ chứa ¹⁴N = 16 - 2 = 14.'
    }
  ];

  return {
    CODON_TABLE,
    PRESET_GENES,
    COMP_DNA,
    DNA_TO_RNA,
    sanitizeDnaSeq,
    complementDna,
    transcribeTemplateToMrna,
    translateMrna,
    calcDnaStats,
    analyzePointMutation,
    evaluateOperonLac,
    QUIZZES
  };
})();
