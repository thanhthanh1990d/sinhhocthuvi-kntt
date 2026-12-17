/**
 * Mô-đun Chuyên đề 4: Di truyền học người & Phả hệ (Sinhhocthuvi-KNTT).
 * Kế thừa toàn bộ 40 sơ đồ phả hệ (10 bệnh x 4 biến thể), GENETICS_ENGINE, Con dự kiến,
 * Tự tạo & sửa trực tiếp trên SVG, Mobile Sticky Dock & Bottom Sheet, Thử thách & Xuất phiếu.
 */
(function () {
  const DATA = window.PEDIGREE_DATA;
  const ENGINE = window.GENETICS_ENGINE;
  const TOPICS = window.APP_TOPICS;
  if (!DATA || !ENGINE || !TOPICS) return;

  const $ = id => document.getElementById(id);

  let shellCtx = null;
  let mountContainer = null;
  let autoCloseGenoTimer = null;

  const state = {
    caseId: DATA.cases[0].id,
    variantByCase: {},
    selectedId: null,
    selectedUid: null,
    svgExpanded: false,
    showCarriers: false,
    revealAll: false,
    highlightClues: false,
    progressByCase: {},
    tab2ViewMode: 'practice',
    tab2ShowScaffold: false,
    tab2Answers: {},
    activeSubtab: 'info',
    quizSource: 'all',
    quizScope: 'all',
    refDockCollapsed: false,

    // Custom SVG builder
    customEditing: true,
    quickFlipOnClick: true,
    showLiveGenoOnSvg: true,
    customActiveMode: 'autosomal_recessive',
    customTree: null,
    customSolvedCase: null,
    customModeEval: null,
    uidSeq: 100
  };

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function isTeacherRole() {
    return shellCtx ? shellCtx.getRole() === 'teacher' : false;
  }

  function isTeacherMode() {
    return shellCtx ? shellCtx.isTeacherMode() : false;
  }

  function isExamMode() {
    return shellCtx ? shellCtx.isExamMode() : false;
  }

  function nextUid(prefix = 'u') {
    state.uidSeq += 1;
    return `${prefix}_${state.uidSeq}`;
  }

  function createDefaultCustomTree() {
    return {
      nodes: [
        { uid: 'u_1', gen: 1, sex: 'M', affected: false },
        { uid: 'u_2', gen: 1, sex: 'F', affected: false },
        { uid: 'u_3', gen: 2, sex: 'M', affected: false },
        { uid: 'u_4', gen: 2, sex: 'F', affected: true }
      ],
      marriages: [
        { uid: 'm_1', p1Uid: 'u_1', p2Uid: 'u_2', childUids: ['u_3', 'u_4'] }
      ]
    };
  }

  function cloneCaseToCustomTree(caseObj) {
    const uidMap = {};
    const nodes = caseObj.individuals.map(ind => {
      const uid = nextUid('c');
      uidMap[ind.id] = uid;
      return { uid, gen: ind.gen, sex: ind.sex, affected: ind.affected };
    });
    const marriages = caseObj.marriages.map(m => ({
      uid: nextUid('m'),
      p1Uid: uidMap[m.p1],
      p2Uid: uidMap[m.p2],
      childUids: (m.children || []).map(cid => uidMap[cid]).filter(Boolean)
    }));
    state.customTree = { nodes, marriages };
    state.customActiveMode = caseObj.mode;
    state.selectedUid = nodes[0] ? nodes[0].uid : null;
  }

  function layoutCustomTree(tree) {
    const byUid = Object.fromEntries(tree.nodes.map(n => [n.uid, { ...n }]));
    const genY = { 1: 70, 2: 198, 3: 326 };

    const childParentM = {};
    tree.marriages.forEach(m => {
      m.childUids.forEach(cid => { childParentM[cid] = m; });
    });

    const placedX = {};
    const gen1Marriages = tree.marriages.filter(m => byUid[m.p1Uid] && byUid[m.p2Uid] && byUid[m.p1Uid].gen === 1 && byUid[m.p2Uid].gen === 1);
    const gen2Marriages = tree.marriages.filter(m => byUid[m.p1Uid] && byUid[m.p2Uid] && byUid[m.p1Uid].gen === 2 && byUid[m.p2Uid].gen === 2);

    const gen1Order = [];
    const gen2Order = [];
    const gen3Order = [];

    const placedInGen2 = new Set();
    gen1Marriages.forEach(m1 => {
      if (!gen1Order.includes(m1.p1Uid)) gen1Order.push(m1.p1Uid);
      if (!gen1Order.includes(m1.p2Uid)) gen1Order.push(m1.p2Uid);

      m1.childUids.forEach((cid, idx) => {
        if (!placedInGen2.has(cid)) {
          const ownM = gen2Marriages.find(m2 => m2.p1Uid === cid || m2.p2Uid === cid);
          if (ownM) {
            const spouseUid = ownM.p1Uid === cid ? ownM.p2Uid : ownM.p1Uid;
            const spouseIsOutsider = !childParentM[spouseUid];
            if (spouseIsOutsider && idx === 0 && !placedInGen2.has(spouseUid)) {
              gen2Order.push(spouseUid);
              placedInGen2.add(spouseUid);
            }
            gen2Order.push(cid);
            placedInGen2.add(cid);
            if (spouseIsOutsider && idx > 0 && !placedInGen2.has(spouseUid)) {
              gen2Order.push(spouseUid);
              placedInGen2.add(spouseUid);
            }
          } else {
            gen2Order.push(cid);
            placedInGen2.add(cid);
          }
        }
      });
    });

    tree.nodes.forEach(n => {
      if (n.gen === 1 && !gen1Order.includes(n.uid)) gen1Order.push(n.uid);
      if (n.gen === 2 && !gen2Order.includes(n.uid)) gen2Order.push(n.uid);
    });

    const gen2Step = gen2Order.length <= 5 ? 115 : Math.max(76, Math.floor(610 / Math.max(1, gen2Order.length - 1)));
    const gen2Width = Math.max(0, gen2Order.length - 1) * gen2Step;
    const gen2Start = 395 - gen2Width / 2;
    gen2Order.forEach((uid, idx) => {
      placedX[uid] = Math.round(gen2Start + idx * gen2Step);
    });

    if (gen1Marriages.length === 1) {
      const m1 = gen1Marriages[0];
      const childXs = m1.childUids.map(cid => placedX[cid]).filter(v => v !== undefined);
      const center = childXs.length > 0 ? (Math.min(...childXs) + Math.max(...childXs)) / 2 : 395;
      placedX[m1.p1Uid] = Math.round(center - 60);
      placedX[m1.p2Uid] = Math.round(center + 60);
    } else {
      gen1Marriages.forEach((m1, mIdx) => {
        const childXs = m1.childUids.map(cid => placedX[cid]).filter(v => v !== undefined);
        const center = childXs.length > 0 ? (Math.min(...childXs) + Math.max(...childXs)) / 2 : (180 + mIdx * 380);
        placedX[m1.p1Uid] = Math.round(center - 55);
        placedX[m1.p2Uid] = Math.round(center + 55);
      });
    }

    const sortedGen2M = [...gen2Marriages].sort((a, b) => {
      const midA = (placedX[a.p1Uid] + placedX[a.p2Uid]) / 2;
      const midB = (placedX[b.p1Uid] + placedX[b.p2Uid]) / 2;
      return midA - midB;
    });

    sortedGen2M.forEach(m2 => {
      m2.childUids.forEach(cid => {
        if (!gen3Order.includes(cid)) gen3Order.push(cid);
      });
    });

    if (gen3Order.length > 0) {
      sortedGen2M.forEach(m2 => {
        const mid = (placedX[m2.p1Uid] + placedX[m2.p2Uid]) / 2;
        const nC = m2.childUids.length;
        const step = nC <= 3 ? 95 : 80;
        const start = mid - ((nC - 1) * step) / 2;
        m2.childUids.forEach((cid, idx) => {
          placedX[cid] = Math.round(start + idx * step);
        });
      });

      const minGap = gen3Order.length <= 5 ? 92 : 76;
      for (let i = 1; i < gen3Order.length; i++) {
        const prev = gen3Order[i - 1];
        const curr = gen3Order[i];
        if (placedX[curr] - placedX[prev] < minGap) {
          placedX[curr] = placedX[prev] + minGap;
        }
      }
      const maxX3 = Math.max(...gen3Order.map(u => placedX[u]));
      if (maxX3 > 695) {
        const shift = maxX3 - 695;
        gen3Order.forEach(u => { placedX[u] -= shift; });
      }
      const minX3 = Math.min(...gen3Order.map(u => placedX[u]));
      if (minX3 < 85) {
        const shift = 85 - minX3;
        gen3Order.forEach(u => { placedX[u] += shift; });
      }
    }

    Object.keys(placedX).forEach(uid => {
      placedX[uid] = Math.max(80, Math.min(700, placedX[uid]));
    });

    const romans = { 1: 'I', 2: 'II', 3: 'III' };
    const idMap = {};
    [1, 2, 3].forEach(g => {
      const nodesInGen = tree.nodes
        .filter(n => n.gen === g)
        .sort((a, b) => (placedX[a.uid] || 0) - (placedX[b.uid] || 0));
      nodesInGen.forEach((n, idx) => {
        idMap[n.uid] = `${romans[g]}.${idx + 1}`;
      });
    });

    const individuals = tree.nodes
      .map(n => ({
        uid: n.uid,
        id: idMap[n.uid],
        gen: n.gen,
        sex: n.sex,
        affected: n.affected,
        x: placedX[n.uid] || 395,
        y: genY[n.gen] || 70
      }))
      .sort((a, b) => a.gen - b.gen || a.x - b.x);

    const marriages = tree.marriages.map(m => {
      const p1 = individuals.find(i => i.uid === m.p1Uid);
      const gen = p1 ? p1.gen : 1;
      return {
        uid: m.uid,
        p1: idMap[m.p1Uid],
        p2: idMap[m.p2Uid],
        children: m.childUids.map(cid => idMap[cid]).filter(Boolean),
        sibY: gen === 1 ? 134 : 262
      };
    });

    return { individuals, marriages, idMap };
  }

  function recomputeCustomCase(resetQuizProgress = true) {
    if (!state.customTree) state.customTree = createDefaultCustomTree();
    const { individuals, marriages } = layoutCustomTree(state.customTree);
    const modeEval = ENGINE.evaluateAllModes(individuals, marriages);
    state.customModeEval = modeEval;

    const validModes = Object.keys(modeEval).filter(m => modeEval[m].valid);
    if (!modeEval[state.customActiveMode] || !modeEval[state.customActiveMode].valid) {
      if (validModes.length > 0) state.customActiveMode = validModes[0];
    }

    const activeSolve = modeEval[state.customActiveMode];
    const modeInfo = DATA.inheritanceModes.find(m => m.id === state.customActiveMode);

    const solvedIndividuals = individuals.map(ind => {
      const sol = activeSolve && activeSolve.valid ? activeSolve.solvedById[ind.id] : null;
      return {
        ...ind,
        correct: sol ? sol.correct : '?',
        punnettStr: sol ? sol.punnettStr : '?',
        carrier: sol ? sol.isCarrier : false,
        hint: sol ? sol.hint : 'Không phù hợp với quy luật hiện tại.'
      };
    });

    const byId = Object.fromEntries(solvedIndividuals.map(i => [i.id, i]));
    const couplePresets = [];
    let expectedChild = null;
    marriages.forEach((m, mIdx) => {
      const p1 = byId[m.p1];
      const p2 = byId[m.p2];
      if (!p1 || !p2 || p1.sex === p2.sex) return;
      const f = p1.sex === 'M' ? p1 : p2;
      const mo = p1.sex === 'F' ? p1 : p2;
      couplePresets.push({
        label: `Cặp ${f.id} × ${mo.id} (${f.punnettStr} × ${mo.punnettStr})`,
        father: f.punnettStr,
        mother: mo.punnettStr
      });

      if (mIdx === marriages.length - 1) {
        if (!m.children || m.children.length === 0) {
          expectedChild = {
            p1: m.p1, p2: m.p2,
            fatherGeno: f.punnettStr, motherGeno: mo.punnettStr,
            sibY: f.y, x: Math.round((p1.x + p2.x) / 2), y: f.y + 92, isCenteredBelow: true
          };
        } else {
          const childNodes = m.children.map(cid => byId[cid]).filter(Boolean);
          const childGen = childNodes[0].gen;
          const childY = childNodes[0].y;
          const sameGenNodes = solvedIndividuals.filter(n => n.gen === childGen);
          const maxCX = Math.max(...childNodes.map(ch => ch.x));
          const minCX = Math.min(...childNodes.map(ch => ch.x));
          const freeAt = x => x >= 75 && x <= 695 && !sameGenNodes.some(n => Math.abs(n.x - x) < 72);
          const chosenX = freeAt(maxCX + 88) ? (maxCX + 88) : (freeAt(minCX - 88) ? (minCX - 88) : null);
          if (chosenX !== null) {
            expectedChild = {
              p1: m.p1, p2: m.p2,
              fatherGeno: f.punnettStr, motherGeno: mo.punnettStr,
              sibY: m.sibY, x: chosenX, y: childY
            };
          }
        }
      }
    });

    if (couplePresets.length === 0) {
      const opts = ENGINE.getParentOptions({ mode: state.customActiveMode, alleles: ENGINE.getDefaultAlleles(state.customActiveMode) });
      if (opts.father[0] && opts.mother[0]) {
        couplePresets.push({ label: 'Phép lai mẫu', father: opts.father[0], mother: opts.mother[0] });
      }
    }

    const quizzes = (activeSolve && activeSolve.valid)
      ? ENGINE.generateDynamicQuizzes(solvedIndividuals, marriages, modeEval, state.customActiveMode)
      : [];

    const validLabels = validModes.map(m => DATA.inheritanceModes.find(x => x.id === m).short);

    state.customSolvedCase = {
      id: 'custom',
      name: 'Phả hệ Tự tạo (Tương tác trực tiếp)',
      shortName: '🛠️ Tự tạo',
      difficulty: validModes.length === 1 ? 'Duy nhất 1 quy luật' : `${validModes.length} quy luật phù hợp`,
      badgeColor: validModes.length > 0 ? 'purple' : 'amber',
      mode: state.customActiveMode,
      validModes,
      alleles: ENGINE.getDefaultAlleles(state.customActiveMode),
      context: `Đang khảo sát ${solvedIndividuals.length} cá thể. Quy luật phù hợp: ${validLabels.length > 0 ? validLabels.join(', ') : 'Chưa có (xem lý do loại trừ)'}.`,
      clueNodes: [],
      modeHint: validLabels.length > 0
        ? `Các quy luật có thể đúng: ${validLabels.join(', ')}.`
        : 'Hiện chưa có quy luật nào thỏa mãn toàn bộ sơ đồ.',
      modeExplanation: activeSolve && activeSolve.valid
        ? `Theo giả thiết ${modeInfo.label}, toàn bộ phả hệ hoàn toàn hợp lệ (${activeSolve.exactCount}/${activeSolve.totalCount} cá thể xác định duy nhất kiểu gene).`
        : 'Không hợp lệ.',
      walkthrough: activeSolve && activeSolve.valid ? activeSolve.walkthrough : ['Chưa giải được theo quy luật này.'],
      genotypeOptions: ENGINE.getGenotypeOptionsForMode(state.customActiveMode, ENGINE.getDefaultAlleles(state.customActiveMode)),
      individuals: solvedIndividuals,
      marriages,
      expectedChild,
      couplePresets,
      quizzes,
      medicalInfo: {
        mechanism: `Phả hệ đang phân tích theo giả thiết: ${modeInfo ? modeInfo.label : ''}.`,
        vietnamContext: 'Kỹ năng tự xây dựng và biến đổi phả hệ giúp nắm chắc bản chất loại trừ quy luật.',
        counseling: 'Mọi thay đổi trực tiếp trên SVG đều tự động cập nhật sang Tab 2 và Tab 3.'
      }
    };

    if (resetQuizProgress) {
      state.progressByCase['custom'] = {
        modeAnswered: null, modeCorrect: false, stepAExpanded: true,
        genotypes: {}, quizAnswers: {}, score: 0
      };
    }

    if (state.selectedUid) {
      const found = solvedIndividuals.find(i => i.uid === state.selectedUid);
      state.selectedId = found ? found.id : null;
      if (!found) state.selectedUid = null;
    }
  }

  function getActiveVariantIndex(caseId = state.caseId) {
    if (caseId === 'custom') return 0;
    const base = DATA.cases.find(c => c.id === caseId);
    const total = base && base.variants ? base.variants.length : 1;
    if (state.variantByCase[caseId] === undefined) {
      state.variantByCase[caseId] = Math.floor(Math.random() * total);
    }
    return state.variantByCase[caseId];
  }

  function pickRandomVariant(caseId, avoidCurrent = false) {
    if (caseId === 'custom') return 0;
    const base = DATA.cases.find(c => c.id === caseId);
    const total = base && base.variants ? base.variants.length : 1;
    if (total <= 1) return 0;
    const curr = state.variantByCase[caseId];
    let next = Math.floor(Math.random() * total);
    if (avoidCurrent && curr !== undefined && next === curr) {
      next = (curr + 1 + Math.floor(Math.random() * (total - 1))) % total;
    }
    state.variantByCase[caseId] = next;
    return next;
  }

  function getMergedCase(base, variantIdx) {
    if (!base.variants || base.variants.length === 0) return base;
    const v = base.variants[variantIdx] || base.variants[0];
    return { ...base, ...v, variantCount: base.variants.length };
  }

  function getCase() {
    if (state.caseId === 'custom') {
      if (!state.customSolvedCase) recomputeCustomCase(true);
      return state.customSolvedCase;
    }
    const base = DATA.cases.find(c => c.id === state.caseId) || DATA.cases[0];
    return getMergedCase(base, getActiveVariantIndex(base.id));
  }

  function getCaseStateKey(caseId = state.caseId) {
    if (caseId === 'custom') return 'custom';
    return `${caseId}_v${getActiveVariantIndex(caseId)}`;
  }

  function getCaseState(caseId = state.caseId) {
    const key = getCaseStateKey(caseId);
    if (!state.progressByCase[key]) {
      state.progressByCase[key] = {
        modeAnswered: null,
        modeCorrect: false,
        stepAExpanded: true,
        genotypes: {},
        expected: {
          desiredType: null, chosenGeno: null, genoChecked: false, genoCorrect: false,
          probInput: '', probChecked: false, probValidFormat: true, probCorrect: false, probShowHint: false
        },
        quizAnswers: {},
        score: 0
      };
    }
    if (!state.progressByCase[key].expected) {
      state.progressByCase[key].expected = {
        desiredType: null, chosenGeno: null, genoChecked: false, genoCorrect: false,
        probInput: '', probChecked: false, probValidFormat: true, probCorrect: false, probShowHint: false
      };
    }
    return state.progressByCase[key];
  }

  function recordOutcome(area, c, detailKey, isCorrect, targetEl) {
    if (!shellCtx) return;
    const xpMap = {
      stepA: { xp: 15, reason: 'Xác định đúng quy luật di truyền' },
      stepB: { xp: 5, reason: 'Dự đoán đúng kiểu gene' },
      expected: { xp: 10, reason: 'Giải đúng Con dự kiến' },
      tab2: { xp: 10, reason: 'Tính đúng xác suất phép lai' },
      tab3: { xp: 8, reason: 'Trả lời đúng câu hỏi' }
    };
    const cfg = xpMap[area] || { xp: 5, reason: 'Chính xác!' };
    const vIdx = c.id === 'custom' ? 'custom' : getActiveVariantIndex(c.id);
    const rewardKey = `pedigree:${area}:${c.id}:${vIdx}:${detailKey}`;

    if (state.revealAll) {
      shellCtx.playAnswerEffect(isCorrect, targetEl);
      return;
    }

    shellCtx.recordOutcome({
      topicId: 'pedigree',
      area,
      itemId: c.id,
      itemLabel: c.shortName || c.name,
      detailKey: rewardKey,
      xpAmount: cfg.xp,
      reason: cfg.reason,
      isCorrect,
      targetEl
    });
  }

  function renderInsideGenotypeSvg(ind, genoText) {
    const textColor = ind.affected ? '#ffffff' : '#14532d';
    if (genoText.includes(' hoặc ')) {
      const [p1, p2] = genoText.split(' hoặc ');
      const fs = p1.length <= 2 ? 14 : 12;
      const smallFs = p1.length <= 2 ? 9.5 : 8.5;
      return `
        <text x="${ind.x}" y="${ind.y - 7}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="${textColor}">${p1}</text>
        <text x="${ind.x}" y="${ind.y + 3.5}" text-anchor="middle" font-size="${smallFs}" font-weight="600" fill="${textColor}" opacity="0.85">hoặc</text>
        <text x="${ind.x}" y="${ind.y + 16.5}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="${textColor}">${p2}</text>
      `;
    }
    if (genoText.startsWith('mtDNA ')) {
      const sub = genoText.includes('đột biến') ? 'đột biến' : 'lành';
      return `
        <text x="${ind.x}" y="${ind.y - 2}" text-anchor="middle" font-size="11" font-weight="800" fill="${textColor}">mtDNA</text>
        <text x="${ind.x}" y="${ind.y + 12}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${textColor}">${sub}</text>
      `;
    }
    const fontSize = genoText.length <= 2 ? 19 : (genoText.length === 3 ? 16 : 13.5);
    const dy = Math.round(fontSize * 0.36);
    return `<text x="${ind.x}" y="${ind.y + dy}" text-anchor="middle" font-size="${fontSize}" font-weight="800" fill="${textColor}">${genoText}</text>`;
  }

  function renderExpectedChildBranchSvg(c, byId, half, expectedState, isSelected, isInteractive) {
    const ec = c.expectedChild;
    if (!ec) return '';
    const p1 = byId[ec.p1];
    const p2 = byId[ec.p2];
    if (!p1 || !p2) return '';

    const parts = [];
    const midX = (p1.x + p2.x) / 2;

    if (ec.isCenteredBelow) {
      parts.push(`<line x1="${midX}" y1="${p1.y}" x2="${ec.x}" y2="${ec.y - half}" stroke="#0284c7" stroke-width="2" stroke-dasharray="4 3" />`);
    } else {
      const m = c.marriages.find(x => (x.p1 === ec.p1 && x.p2 === ec.p2) || (x.p1 === ec.p2 && x.p2 === ec.p1));
      const childNodes = m ? (m.children || []).map(cid => byId[cid]).filter(Boolean) : [];
      if (childNodes.length > 0) {
        const minCX = Math.min(...childNodes.map(ch => ch.x));
        const maxCX = Math.max(...childNodes.map(ch => ch.x));
        const anchorX = ec.x < minCX ? minCX : maxCX;
        parts.push(
          `<line x1="${anchorX}" y1="${ec.sibY}" x2="${ec.x}" y2="${ec.sibY}" stroke="#0284c7" stroke-width="2" stroke-dasharray="4 3" />`,
          `<line x1="${ec.x}" y1="${ec.sibY}" x2="${ec.x}" y2="${ec.y - half}" stroke="#0284c7" stroke-width="2" stroke-dasharray="4 3" />`
        );
      } else {
        parts.push(`<line x1="${midX}" y1="${p1.y}" x2="${ec.x}" y2="${ec.y - half}" stroke="#0284c7" stroke-width="2" stroke-dasharray="4 3" />`);
      }
    }

    const desiredType = expectedState ? expectedState.desiredType : null;
    const analysis = desiredType ? ENGINE.analyzeExpectedChild(c, ec.fatherGeno, ec.motherGeno, desiredType) : null;
    const isAff = desiredType ? desiredType.endsWith('_affected') : false;

    let fill = '#e0f2fe';
    let stroke = '#0284c7';
    if (desiredType) {
      fill = isAff ? '#dc2626' : '#ffffff';
      stroke = isAff ? '#991b1b' : '#0284c7';
    }

    let shapeSvg = '';
    let ringSvg = '';
    if (desiredType && desiredType.startsWith('son_')) {
      shapeSvg = `<rect class="node-shape" x="${ec.x - half}" y="${ec.y - half}" width="${half * 2}" height="${half * 2}" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="2.4" stroke-dasharray="5 3" />`;
      ringSvg = `<rect class="node-ring" x="${ec.x - half - 5}" y="${ec.y - half - 5}" width="${half * 2 + 10}" height="${half * 2 + 10}" rx="7" fill="none" stroke="#0284c7" stroke-width="3" opacity="0" />`;
    } else if (desiredType && desiredType.startsWith('daughter_')) {
      shapeSvg = `<circle class="node-shape" cx="${ec.x}" cy="${ec.y}" r="${half}" fill="${fill}" stroke="${stroke}" stroke-width="2.4" stroke-dasharray="5 3" />`;
      ringSvg = `<circle class="node-ring" cx="${ec.x}" cy="${ec.y}" r="${half + 5}" fill="none" stroke="#0284c7" stroke-width="3" opacity="0" />`;
    } else {
      shapeSvg = `<polygon class="node-shape" points="${ec.x},${ec.y - half} ${ec.x + half},${ec.y} ${ec.x},${ec.y + half} ${ec.x - half},${ec.y}" fill="${fill}" stroke="${stroke}" stroke-width="2.4" stroke-dasharray="5 3" />`;
      ringSvg = `<polygon class="node-ring" points="${ec.x},${ec.y - half - 6} ${ec.x + half + 6},${ec.y} ${ec.x},${ec.y + half + 6} ${ec.x - half - 6},${ec.y}" fill="none" stroke="#0284c7" stroke-width="3" opacity="0" />`;
    }

    let insideContent = `<text x="${ec.x}" y="${ec.y + 6}" text-anchor="middle" font-size="18" font-weight="800" fill="${isAff ? '#ffffff' : '#0369a1'}">?</text>`;
    if (expectedState && expectedState.genoCorrect && analysis) {
      if (analysis.expectedGenoLabel === 'Không thể xảy ra') {
        insideContent = `<text x="${ec.x}" y="${ec.y + 5}" text-anchor="middle" font-size="14" font-weight="800" fill="${isAff ? '#ffffff' : '#991b1b'}">0%</text>`;
      } else if (analysis.expectedGenoLabel.includes(',')) {
        insideContent = `<text x="${ec.x}" y="${ec.y + 5}" text-anchor="middle" font-size="11.5" font-weight="800" fill="${isAff ? '#ffffff' : '#14532d'}">Nhiều KG</text>`;
      } else {
        insideContent = renderInsideGenotypeSvg({ x: ec.x, y: ec.y, affected: isAff }, analysis.expectedGenoLabel);
      }
    }

    const probTag = (expectedState && expectedState.probCorrect && analysis)
      ? ` (${analysis.targetFracText.split(' ')[0]})`
      : '';
    const labelSvg = `<text x="${ec.x}" y="${ec.y + half + 17}" text-anchor="middle" font-size="12" font-weight="700" fill="#0369a1">Con dự kiến${probTag}</text>`;

    parts.push(`
      <g ${isInteractive ? 'id="ped-expected-node"' : ''} class="ped-node expected-node ${isSelected ? 'selected' : ''}" data-id="__EXPECTED__">
        ${ringSvg}
        ${shapeSvg}
        ${insideContent}
        ${labelSvg}
      </g>
    `);

    return parts.join('');
  }

  function buildCleanWorksheetSvg(c, includeAnswers, highlightId) {
    const HALF = 24;
    const parts = [];
    const gens = [...new Set(c.individuals.map(i => i.gen))].sort((a, b) => a - b);
    const romans = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV' };

    gens.forEach(g => {
      const sample = c.individuals.find(i => i.gen === g);
      parts.push(`<text x="26" y="${sample.y + 6}" font-size="18" font-weight="700" fill="#0f172a">${romans[g] || g}</text>`);
    });

    const byId = Object.fromEntries(c.individuals.map(i => [i.id, i]));
    c.marriages.forEach(m => {
      const p1 = byId[m.p1];
      const p2 = byId[m.p2];
      if (!p1 || !p2) return;
      const left = p1.x < p2.x ? p1 : p2;
      const right = p1.x < p2.x ? p2 : p1;
      const midX = (left.x + right.x) / 2;

      parts.push(`<line x1="${left.x + HALF}" y1="${left.y}" x2="${right.x - HALF}" y2="${right.y}" stroke="#0f172a" stroke-width="2" />`);
      if (m.children && m.children.length > 0) {
        parts.push(`<line x1="${midX}" y1="${left.y}" x2="${midX}" y2="${m.sibY}" stroke="#0f172a" stroke-width="2" />`);
        const childNodes = m.children.map(cid => byId[cid]).filter(Boolean);
        const minX = Math.min(...childNodes.map(ch => ch.x));
        const maxX = Math.max(...childNodes.map(ch => ch.x));
        if (childNodes.length > 1) {
          parts.push(`<line x1="${minX}" y1="${m.sibY}" x2="${maxX}" y2="${m.sibY}" stroke="#0f172a" stroke-width="2" />`);
        } else if (minX !== midX) {
          parts.push(`<line x1="${midX}" y1="${m.sibY}" x2="${minX}" y2="${m.sibY}" stroke="#0f172a" stroke-width="2" />`);
        }
        childNodes.forEach(ch => {
          parts.push(`<line x1="${ch.x}" y1="${m.sibY}" x2="${ch.x}" y2="${ch.y - HALF}" stroke="#0f172a" stroke-width="2" />`);
        });
      }
    });

    c.individuals.forEach(ind => {
      const fill = ind.affected ? '#dc2626' : '#ffffff';
      const stroke = ind.affected ? '#991b1b' : '#0f172a';
      const isHi = highlightId && highlightId === ind.id;
      if (isHi) {
        if (ind.sex === 'M') {
          parts.push(`<rect x="${ind.x - HALF - 6}" y="${ind.y - HALF - 6}" width="${HALF * 2 + 12}" height="${HALF * 2 + 12}" rx="6" fill="none" stroke="#f59e0b" stroke-width="4" />`);
        } else {
          parts.push(`<circle cx="${ind.x}" cy="${ind.y}" r="${HALF + 6}" fill="none" stroke="#f59e0b" stroke-width="4" />`);
        }
      }
      if (ind.sex === 'M') {
        parts.push(`<rect x="${ind.x - HALF}" y="${ind.y - HALF}" width="${HALF * 2}" height="${HALF * 2}" rx="3" fill="${fill}" stroke="${stroke}" stroke-width="2" />`);
      } else {
        parts.push(`<circle cx="${ind.x}" cy="${ind.y}" r="${HALF}" fill="${fill}" stroke="${stroke}" stroke-width="2" />`);
      }
      const hasAns = includeAnswers && ind.correct && ind.correct !== '?';
      if (includeAnswers && ind.carrier && !ind.affected) {
        if (hasAns) {
          const cx = ind.sex === 'M' ? ind.x + HALF - 8 : ind.x + 12;
          const cy = ind.sex === 'M' ? ind.y - HALF + 8 : ind.y - 12;
          parts.push(`<circle cx="${cx}" cy="${cy}" r="4" fill="#d97706" />`);
        } else {
          parts.push(`<circle cx="${ind.x}" cy="${ind.y}" r="5" fill="#d97706" />`);
        }
      }
      if (hasAns) parts.push(renderInsideGenotypeSvg(ind, ind.correct));
      parts.push(`<text x="${ind.x}" y="${ind.y + HALF + 16}" text-anchor="middle" font-size="13" font-weight="700" fill="${isHi ? '#b45309' : '#0f172a'}">${ind.id}</text>`);
    });

    if (c.expectedChild) {
      parts.push(renderExpectedChildBranchSvg(c, byId, HALF, null, highlightId === '__EXPECTED__', false));
    }

    return `<svg viewBox="0 0 760 390" xmlns="http://www.w3.org/2000/svg">${parts.join('')}</svg>`;
  }

  /* ================= UI ACTIONS & RENDERING ================= */
  function closeDiseaseMenu() {
    const disBtn = $('btn-disease-toggle');
    const disTabs = $('disease-tabs');
    if (disTabs) disTabs.classList.remove('open');
    if (disBtn) disBtn.setAttribute('aria-expanded', 'false');
  }

  function scheduleAutoCloseGenoPopup(targetId, delayMs) {
    clearTimeout(autoCloseGenoTimer);
    autoCloseGenoTimer = setTimeout(() => {
      if (state.selectedId !== targetId) return;
      state.selectedId = null;
      hideMobileGenoSheet();
      renderExpandedQuickBar();
      renderPedigreeSVG();
    }, delayMs || 380);
  }

  function hideMobileGenoSheet() {
    clearTimeout(autoCloseGenoTimer);
    const sheet = $('mobile-geno-sheet');
    if (sheet) sheet.classList.add('hidden');
  }

  function renderMobileRefDock() {
    const dock = $('mobile-ref-svg-dock');
    const svgRef = $('mobile-ref-svg');
    const srcSvg = $('pedigree-svg');
    const wrap = $('mobile-ref-svg-wrap');
    const btn = $('btn-toggle-ref-dock');
    const titleEl = $('mobile-ref-dock-title');
    if (!dock || !svgRef || !srcSvg) return;

    const isCustomEdit = state.caseId === 'custom' && state.customEditing;
    const show = !isCustomEdit && (state.activeSubtab === 'punnett' || state.activeSubtab === 'quiz');
    dock.classList.toggle('hidden', !show);
    if (!show) return;

    const c = getCase();
    if (titleEl) {
      titleEl.textContent = `🧬 ${c.shortName} (${c.variantLabel || 'Sơ đồ #1'}/${c.variantCount || 1})`;
    }
    if (wrap) wrap.classList.toggle('hidden', state.refDockCollapsed);
    if (btn) btn.textContent = state.refDockCollapsed ? 'Hiện sơ đồ ▼' : 'Thu gọn ▲';

    svgRef.innerHTML = srcSvg.innerHTML.replace(/\sid="[^"]*"/g, '');
  }

  function switchToSubtab(tabName) {
    if (!mountContainer) return;
    state.activeSubtab = tabName;
    mountContainer.querySelectorAll('.subtab').forEach(b => {
      const isTarget = b.dataset.tab === tabName;
      b.classList.toggle('active', isTarget);
      b.setAttribute('aria-selected', isTarget ? 'true' : 'false');
    });
    mountContainer.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    const targetPanel = $(`tab-${tabName}`);
    if (targetPanel) targetPanel.classList.add('active');
    renderMobileRefDock();
    if (targetPanel && window.innerWidth <= 900 && (tabName === 'punnett' || tabName === 'quiz')) {
      const stickyHead = $('mobile-sticky-header') || mountContainer.querySelector('.subtabs');
      if (stickyHead) {
        try { stickyHead.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
      }
    }
  }

  function updateExpandSvgUI() {
    const panel = mountContainer ? mountContainer.querySelector('.pedigree-panel') : null;
    const btn = $('btn-expand-svg');
    if (!panel || !btn) return;
    panel.classList.toggle('svg-expanded', state.svgExpanded);
    btn.textContent = state.svgExpanded ? '⤡ Thu gọn' : '⤢ Phóng to';
    btn.classList.toggle('primary-outline', state.svgExpanded);
    renderExpandedQuickBar();
  }

  function renderExpandedQuickBar() {
    const bar = $('expanded-quick-bar');
    if (!bar) return;
    const isCustomEdit = state.caseId === 'custom' && state.customEditing;
    if (!state.svgExpanded || isCustomEdit || !state.selectedId) {
      bar.classList.add('hidden');
      return;
    }
    const c = getCase();
    const cs = getCaseState();

    if (state.selectedId === '__EXPECTED__' && c.expectedChild) {
      const ec = c.expectedChild;
      const exp = cs.expected;
      const opts = [
        { id: 'son_normal', label: '□ Nam bình thường' },
        { id: 'daughter_normal', label: '○ Nữ bình thường' },
        { id: 'son_affected', label: '□ Nam bị bệnh' },
        { id: 'daughter_affected', label: '○ Nữ bị bệnh' }
      ];
      const analysis = exp.desiredType ? ENGINE.analyzeExpectedChild(c, ec.fatherGeno, ec.motherGeno, exp.desiredType) : null;
      bar.classList.remove('hidden');
      bar.innerHTML = `
        <div>
          <strong>◆ Con dự kiến (${ec.p1} × ${ec.p2})</strong>
          ${analysis ? `<span style="margin-left:8px;font-size:0.86rem">Kiểu gene: <strong>${analysis.expectedGenoLabel}</strong> • Xác suất: <strong>${analysis.targetFracText}</strong></span>` : '<span style="margin-left:8px;font-size:0.86rem">Chọn kiểu hình mong muốn:</span>'}
        </div>
        <div class="expanded-quick-choices">
          ${opts.map(o => `<button type="button" class="small-btn ${exp.desiredType === o.id ? 'primary-outline' : ''}" data-eq-exp="${o.id}">${o.label}</button>`).join('')}
        </div>
      `;
      bar.querySelectorAll('[data-eq-exp]').forEach(btn => {
        btn.onclick = () => {
          exp.desiredType = btn.dataset.eqExp;
          exp.chosenGeno = null; exp.genoChecked = false; exp.genoCorrect = false;
          exp.probInput = ''; exp.probChecked = false; exp.probCorrect = false;
          renderPedigreeSVG(); renderInspector(); renderExpandedQuickBar();
        };
      });
      return;
    }

    const ind = c.individuals.find(x => x.id === state.selectedId);
    if (!ind) { bar.classList.add('hidden'); return; }
    const pred = cs.genotypes[ind.id];
    const sexLabel = ind.sex === 'M' ? 'Nam' : 'Nữ';
    const phenoLabel = ind.affected ? '🔴 Bị bệnh' : '⚪ Bình thường';

    bar.classList.remove('hidden');
    bar.innerHTML = `
      <div>
        <strong>${ind.id}</strong> (${sexLabel} • ${phenoLabel})
        ${pred ? (pred.correct ? `<span style="color:#15803d;font-weight:700;margin-left:8px">✅ Chính xác!</span>` : `<span style="color:#dc2626;font-weight:700;margin-left:8px">❌ Gợi ý: ${ind.hint}</span>`) : ''}
      </div>
      <div class="expanded-quick-choices">
        ${c.genotypeOptions.map(opt => {
          let cls = 'small-btn';
          if (pred && pred.chosen === opt) cls += pred.correct ? ' primary-outline' : ' danger-outline';
          return `<button type="button" class="${cls}" data-eq-geno="${opt}">${opt}</button>`;
        }).join('')}
      </div>
    `;

    bar.querySelectorAll('[data-eq-geno]').forEach(btn => {
      btn.onclick = () => {
        const chosen = btn.dataset.eqGeno;
        const isOk = chosen === ind.correct;
        cs.genotypes[ind.id] = { chosen, correct: isOk };
        recordOutcome('stepB', c, ind.id, isOk, bar);
        updateProgress(); renderPedigreeSVG(); renderInspector(); renderExpandedQuickBar(); renderMobileGenoSheet();
        if (isOk) scheduleAutoCloseGenoPopup(ind.id, 380);
        else clearTimeout(autoCloseGenoTimer);
      };
    });
  }

  function renderMobileGenoSheet() {
    const sheet = $('mobile-geno-sheet');
    const content = $('mobile-geno-sheet-content');
    if (!sheet || !content) return;
    const isCustomEdit = state.caseId === 'custom' && state.customEditing;
    if (window.innerWidth > 900 || isCustomEdit || !state.selectedId) {
      sheet.classList.add('hidden');
      return;
    }

    const c = getCase();
    const cs = getCaseState();
    sheet.classList.remove('hidden');

    if (state.selectedId === '__EXPECTED__' && c.expectedChild) {
      const ec = c.expectedChild;
      const exp = cs.expected;
      const phenos = [
        { id: 'son_normal', label: '□ Nam lành' },
        { id: 'daughter_normal', label: '○ Nữ lành' },
        { id: 'son_affected', label: '□ Nam bệnh' },
        { id: 'daughter_affected', label: '○ Nữ bệnh' },
        { id: 'any_normal', label: '◇ Lành (chung)' },
        { id: 'any_affected', label: '◇ Bệnh (chung)' }
      ];
      const analysis = exp.desiredType ? ENGINE.analyzeExpectedChild(c, ec.fatherGeno, ec.motherGeno, exp.desiredType) : null;
      let genoOptions = [...c.genotypeOptions, 'Không thể xảy ra'];
      if (analysis && !genoOptions.includes(analysis.expectedGenoLabel)) {
        genoOptions.splice(genoOptions.length - 1, 0, analysis.expectedGenoLabel);
      }

      content.innerHTML = `
        <div class="section-title-row" style="margin-bottom:8px">
          <strong>◆ Con dự kiến (${ec.p1} × ${ec.p2})</strong>
          <button type="button" class="small-btn" id="btn-mgs-close">✕ Đóng</button>
        </div>
        <div class="expected-pheno-grid" style="margin-bottom:8px">
          ${phenos.map(p => `<button type="button" class="choice-btn ${exp.desiredType === p.id ? 'correct' : ''}" data-mgs-pheno="${p.id}">${p.label}</button>`).join('')}
        </div>
        ${analysis ? `
          <div style="font-size:0.84rem;font-weight:700;margin-bottom:6px">Kiểu gene của "${analysis.phenoTitle}":</div>
          <div class="geno-grid" style="margin-bottom:8px">
            ${genoOptions.map(opt => {
              let cls = 'geno-btn';
              if (exp.genoChecked && exp.chosenGeno === opt) cls += exp.genoCorrect ? ' correct' : ' wrong';
              return `<button type="button" class="${cls}" data-mgs-expg="${opt}">${opt}</button>`;
            }).join('')}
          </div>
          ${exp.genoChecked ? `<div class="feedback-box ${exp.genoCorrect ? 'success' : 'error'}" style="margin-bottom:8px">${exp.genoCorrect ? '✅ Chính xác!' : '❌ Chưa hợp lý.'}</div>` : ''}
          <div class="practice-input-row">
            <input type="text" id="mgs-prob-inp" class="practice-input" value="${escapeHtml(exp.probInput || '')}" placeholder="Xác suất VD: 1/4 hoặc 25%" />
            <button type="button" id="btn-mgs-prob-chk" class="small-btn primary-outline">Kiểm tra</button>
          </div>
          ${exp.probChecked ? `<div class="feedback-box ${exp.probValidFormat && exp.probCorrect ? 'success' : 'error'}" style="margin-top:6px">${!exp.probValidFormat ? '⚠️ Nhập VD 1/4 hoặc 25%' : (exp.probCorrect ? `✅ Chính xác! ${analysis.targetFracText}` : '❌ Chưa đúng, thử tính lại nhé!')}</div>` : ''}
        ` : ''}
      `;

      $('btn-mgs-close').onclick = () => { state.selectedId = null; hideMobileGenoSheet(); renderPedigreeSVG(); };
      content.querySelectorAll('[data-mgs-pheno]').forEach(b => {
        b.onclick = () => {
          exp.desiredType = b.dataset.mgsPheno;
          exp.chosenGeno = null; exp.genoChecked = false; exp.probChecked = false;
          renderPedigreeSVG(); renderInspector(); renderMobileGenoSheet();
        };
      });
      content.querySelectorAll('[data-mgs-expg]').forEach(b => {
        b.onclick = () => {
          exp.chosenGeno = b.dataset.mgsExpg;
          exp.genoChecked = true;
          exp.genoCorrect = exp.chosenGeno === analysis.expectedGenoLabel;
          recordOutcome('expected', c, `geno_${exp.desiredType}`, exp.genoCorrect, sheet);
          renderPedigreeSVG(); renderInspector(); renderMobileGenoSheet();
        };
      });
      const chkBtn = $('btn-mgs-prob-chk');
      if (chkBtn && analysis) {
        chkBtn.onclick = () => {
          const val = $('mgs-prob-inp').value;
          const chk = ENGINE.checkProbabilityAnswer(val, analysis.targetFrac);
          exp.probInput = val; exp.probChecked = true; exp.probValidFormat = chk.validFormat; exp.probCorrect = chk.isCorrect;
          if (chk.validFormat) recordOutcome('expected', c, `prob_${exp.desiredType}`, chk.isCorrect, sheet);
          renderPedigreeSVG(); renderInspector(); renderMobileGenoSheet();
          if (chk.validFormat && chk.isCorrect) scheduleAutoCloseGenoPopup('__EXPECTED__', 550);
          else clearTimeout(autoCloseGenoTimer);
        };
      }
      return;
    }

    const ind = c.individuals.find(x => x.id === state.selectedId);
    if (!ind) { sheet.classList.add('hidden'); return; }
    const pred = cs.genotypes[ind.id];
    const sexLabel = ind.sex === 'M' ? 'Nam (□)' : 'Nữ (○)';
    const phenoLabel = ind.affected ? '🔴 Bị bệnh' : '⚪ Bình thường';
    const total = c.individuals.length;
    const solved = Object.values(cs.genotypes).filter(g => g.correct).length;
    const allSolved = total > 0 && solved === total;

    content.innerHTML = `
      <div class="section-title-row" style="margin-bottom:8px">
        <div><strong>${ind.id}</strong> • ${sexLabel} • ${phenoLabel}</div>
        <button type="button" class="small-btn" id="btn-mgs-close">✕ Đóng</button>
      </div>
      <div class="geno-grid">
        ${c.genotypeOptions.map(opt => {
          let cls = 'geno-btn';
          if (pred && pred.chosen === opt) cls += pred.correct ? ' correct' : ' wrong';
          return `<button type="button" class="${cls}" data-mgs-geno="${opt}">${opt}</button>`;
        }).join('')}
      </div>
      ${pred ? (
        pred.correct
          ? `<div class="feedback-box success" style="margin-top:8px"><strong>✅ Chính xác!</strong> ${ind.hint}</div>`
          : `<div class="feedback-box error" style="margin-top:8px"><strong>❌ Chưa đúng.</strong> Gợi ý: ${ind.hint}</div>`
      ) : `<p class="helper-text" style="margin:6px 0 0">Chạm kiểu gene phù hợp cho cá thể <strong>${ind.id}</strong>.</p>`}
      ${allSolved ? `
        <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" id="btn-mgs-next-tab2" class="ctrl-btn export-primary" style="flex:1;justify-content:center;min-height:36px">🔬 Sang Tab 2: Lai & Xác suất →</button>
        </div>
      ` : ''}
    `;

    $('btn-mgs-close').onclick = () => { state.selectedId = null; hideMobileGenoSheet(); renderPedigreeSVG(); };
    if ($('btn-mgs-next-tab2')) {
      $('btn-mgs-next-tab2').onclick = () => { hideMobileGenoSheet(); switchToSubtab('punnett'); };
    }
    content.querySelectorAll('[data-mgs-geno]').forEach(btn => {
      btn.onclick = () => {
        const chosen = btn.dataset.mgsGeno;
        const isOk = chosen === ind.correct;
        cs.genotypes[ind.id] = { chosen, correct: isOk };
        recordOutcome('stepB', c, ind.id, isOk, sheet);
        updateProgress(); renderPedigreeSVG(); renderInspector(); renderMobileGenoSheet();
        if (isOk) scheduleAutoCloseGenoPopup(ind.id, 380);
        else clearTimeout(autoCloseGenoTimer);
      };
    });
  }

  function updateWalkthroughVisibility() {
    const box = $('step-walkthrough-box');
    if (!box) return;
    const isCustomEdit = state.caseId === 'custom' && state.customEditing;
    box.classList.toggle('hidden', !isTeacherMode() || isCustomEdit);
  }

  function mutateCustomTree(mutatorFn) {
    mutatorFn(state.customTree);
    if (shellCtx) shellCtx.trackCustomEdit('pedigree');
    recomputeCustomCase(true);
    loadCase('custom');
  }

  function canAddChildToMarriage(m) {
    return m.childUids.length < 4 && state.customTree.nodes.length < 14;
  }

  function canAddSpouseToNode(node) {
    if (node.gen >= 3) return false;
    const alreadyMarried = state.customTree.marriages.some(m => m.p1Uid === node.uid || m.p2Uid === node.uid);
    if (alreadyMarried || state.customTree.nodes.length >= 13) return false;
    const gen2MarriagesCount = state.customTree.marriages.filter(m => {
      const p1 = state.customTree.nodes.find(x => x.uid === m.p1Uid);
      return p1 && p1.gen === 2;
    }).length;
    if (node.gen === 2 && gen2MarriagesCount >= 2) return false;
    return true;
  }

  function canDeleteNode(node) {
    const ownM = state.customTree.marriages.find(m => m.p1Uid === node.uid || m.p2Uid === node.uid);
    if (ownM && ownM.childUids.length > 0) return false;
    if (node.gen === 1 && state.customTree.marriages.length <= 1) return false;
    if (node.gen === 2) {
      const parentM = state.customTree.marriages.find(m => m.childUids.includes(node.uid));
      if (parentM && parentM.childUids.length <= 1 && !ownM) return false;
    }
    return true;
  }

  function deleteNodeFromCustomTree(uid) {
    mutateCustomTree(tree => {
      tree.marriages = tree.marriages.filter(m => m.p1Uid !== uid && m.p2Uid !== uid);
      tree.marriages.forEach(m => { m.childUids = m.childUids.filter(cid => cid !== uid); });
      tree.nodes = tree.nodes.filter(n => n.uid !== uid);
      if (state.selectedUid === uid) state.selectedUid = tree.nodes[0] ? tree.nodes[0].uid : null;
    });
  }

  function addChildToCustomMarriage(mUid) {
    mutateCustomTree(tree => {
      const m = tree.marriages.find(x => x.uid === mUid);
      if (!m) return;
      const p1 = tree.nodes.find(x => x.uid === m.p1Uid);
      const childGen = (p1 ? p1.gen : 1) + 1;
      const newUid = nextUid('c');
      const sex = m.childUids.length % 2 === 0 ? 'M' : 'F';
      tree.nodes.push({ uid: newUid, gen: childGen, sex, affected: false });
      m.childUids.push(newUid);
      state.selectedUid = newUid;
    });
  }

  function addSpouseToCustomNode(uid) {
    mutateCustomTree(tree => {
      const node = tree.nodes.find(x => x.uid === uid);
      if (!node) return;
      const spUid = nextUid('s');
      const spSex = node.sex === 'M' ? 'F' : 'M';
      tree.nodes.push({ uid: spUid, gen: node.gen, sex: spSex, affected: false });
      const newM = {
        uid: nextUid('m'),
        p1Uid: node.sex === 'M' ? node.uid : spUid,
        p2Uid: node.sex === 'F' ? node.uid : spUid,
        childUids: []
      };
      const chUid = nextUid('c');
      tree.nodes.push({ uid: chUid, gen: node.gen + 1, sex: 'M', affected: false });
      newM.childUids.push(chUid);
      tree.marriages.push(newM);
      state.selectedUid = spUid;
    });
  }

  function toggleNodeAffected(uid) {
    mutateCustomTree(tree => {
      const n = tree.nodes.find(x => x.uid === uid);
      if (n) n.affected = !n.affected;
      state.selectedUid = uid;
    });
  }

  function toggleNodeSex(uid) {
    mutateCustomTree(tree => {
      const n = tree.nodes.find(x => x.uid === uid);
      if (!n) return;
      n.sex = n.sex === 'M' ? 'F' : 'M';
      const ownM = tree.marriages.find(m => m.p1Uid === uid || m.p2Uid === uid);
      if (ownM) {
        const spUid = ownM.p1Uid === uid ? ownM.p2Uid : ownM.p1Uid;
        const sp = tree.nodes.find(x => x.uid === spUid);
        if (sp) sp.sex = n.sex === 'M' ? 'F' : 'M';
      }
      state.selectedUid = uid;
    });
  }

  function renderPedigreeSVG() {
    const svg = $('pedigree-svg');
    if (!svg) return;
    const c = getCase();
    const cs = getCaseState();
    const HALF = 25;
    const isCustomEdit = state.caseId === 'custom' && state.customEditing;
    const parts = [];

    const gens = [...new Set(c.individuals.map(i => i.gen))].sort((a, b) => a - b);
    const romans = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV' };
    gens.forEach(g => {
      const sample = c.individuals.find(i => i.gen === g);
      parts.push(`<text x="26" y="${sample.y + 6}" font-size="18" font-weight="700" fill="#334155">${romans[g] || g}</text>`);
      parts.push(`<line x1="48" y1="${sample.y}" x2="735" y2="${sample.y}" stroke="#f1f5f9" stroke-width="1" stroke-dasharray="4 4" />`);
    });

    const byId = Object.fromEntries(c.individuals.map(i => [i.id, i]));
    c.marriages.forEach(m => {
      const p1 = byId[m.p1];
      const p2 = byId[m.p2];
      if (!p1 || !p2) return;
      const left = p1.x < p2.x ? p1 : p2;
      const right = p1.x < p2.x ? p2 : p1;
      const midX = (left.x + right.x) / 2;

      parts.push(`<line x1="${left.x + HALF}" y1="${left.y}" x2="${right.x - HALF}" y2="${right.y}" stroke="#334155" stroke-width="2.2" />`);

      if (m.children && m.children.length > 0) {
        parts.push(`<line x1="${midX}" y1="${left.y}" x2="${midX}" y2="${m.sibY}" stroke="#334155" stroke-width="2.2" />`);
        const childNodes = m.children.map(cid => byId[cid]).filter(Boolean);
        const minX = Math.min(...childNodes.map(ch => ch.x));
        const maxX = Math.max(...childNodes.map(ch => ch.x));

        if (childNodes.length > 1) {
          parts.push(`<line x1="${minX}" y1="${m.sibY}" x2="${maxX}" y2="${m.sibY}" stroke="#334155" stroke-width="2.2" />`);
        } else if (minX !== midX) {
          parts.push(`<line x1="${midX}" y1="${m.sibY}" x2="${minX}" y2="${m.sibY}" stroke="#334155" stroke-width="2.2" />`);
        }

        childNodes.forEach(ch => {
          parts.push(`<line x1="${ch.x}" y1="${m.sibY}" x2="${ch.x}" y2="${ch.y - HALF}" stroke="#334155" stroke-width="2.2" />`);
        });
      }

      if (isCustomEdit && m.uid) {
        const rawM = state.customTree.marriages.find(x => x.uid === m.uid);
        if (rawM && canAddChildToMarriage(rawM)) {
          parts.push(`
            <g class="svg-action-pill svg-add-child" data-muid="${m.uid}">
              <rect x="${midX - 24}" y="${left.y - 12}" width="48" height="22" rx="11" fill="#dcfce7" stroke="#15803d" stroke-width="1.5" />
              <text x="${midX}" y="${left.y + 3}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#14532d">+ Con</text>
            </g>
          `);
        }
      }
    });

    c.individuals.forEach(ind => {
      const isSelected = isCustomEdit ? (state.selectedUid === ind.uid) : (state.selectedId === ind.id);
      const isClue = state.highlightClues && c.clueNodes.includes(ind.id);
      const pred = cs.genotypes[ind.id];

      let showGeno = null;
      if (isCustomEdit) {
        if (state.showLiveGenoOnSvg && ind.correct && ind.correct !== '?') showGeno = ind.correct;
      } else {
        showGeno = state.revealAll ? ind.correct : (pred && pred.correct ? pred.chosen : null);
      }

      const fill = ind.affected ? '#dc2626' : '#ffffff';
      const stroke = ind.affected ? '#991b1b' : '#1e293b';

      let shapeSvg = '';
      let ringSvg = '';
      let clueSvg = '';

      if (ind.sex === 'M') {
        shapeSvg = `<rect class="node-shape" x="${ind.x - HALF}" y="${ind.y - HALF}" width="${HALF * 2}" height="${HALF * 2}" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="2.4" />`;
        ringSvg = `<rect class="node-ring" x="${ind.x - HALF - 5}" y="${ind.y - HALF - 5}" width="${HALF * 2 + 10}" height="${HALF * 2 + 10}" rx="7" fill="none" stroke="#0284c7" stroke-width="3" opacity="0" />`;
        clueSvg = `<rect class="clue-ring" x="${ind.x - HALF - 7}" y="${ind.y - HALF - 7}" width="${HALF * 2 + 14}" height="${HALF * 2 + 14}" rx="9" fill="none" stroke="#f59e0b" stroke-width="4" opacity="0" />`;
      } else {
        shapeSvg = `<circle class="node-shape" cx="${ind.x}" cy="${ind.y}" r="${HALF}" fill="${fill}" stroke="${stroke}" stroke-width="2.4" />`;
        ringSvg = `<circle class="node-ring" cx="${ind.x}" cy="${ind.y}" r="${HALF + 5}" fill="none" stroke="#0284c7" stroke-width="3" opacity="0" />`;
        clueSvg = `<circle class="clue-ring" cx="${ind.x}" cy="${ind.y}" r="${HALF + 7}" fill="none" stroke="#f59e0b" stroke-width="4" opacity="0" />`;
      }

      const showCarrierDot = (state.showCarriers || (isCustomEdit && state.showLiveGenoOnSvg)) && ind.carrier && !ind.affected;
      let carrierDot = '';
      if (showCarrierDot) {
        if (showGeno) {
          const cx = ind.sex === 'M' ? ind.x + HALF - 8 : ind.x + 12;
          const cy = ind.sex === 'M' ? ind.y - HALF + 8 : ind.y - 12;
          carrierDot = `<circle cx="${cx}" cy="${cy}" r="4.2" fill="#d97706" />`;
        } else {
          carrierDot = `<circle cx="${ind.x}" cy="${ind.y}" r="6" fill="#d97706" />`;
        }
      }

      const idLabel = `<text x="${ind.x}" y="${ind.y + HALF + 17}" text-anchor="middle" font-size="13" font-weight="700" fill="#1e293b">${ind.id}</text>`;
      const genoInside = showGeno ? renderInsideGenotypeSvg(ind, showGeno) : '';

      parts.push(`
        <g class="ped-node ${isSelected ? 'selected' : ''} ${isClue ? 'clue-highlight' : ''}" data-id="${ind.id}" data-uid="${ind.uid || ''}">
          ${clueSvg}${ringSvg}${shapeSvg}${carrierDot}${genoInside}${idLabel}
        </g>
      `);
    });

    if (c.expectedChild) {
      parts.push(renderExpectedChildBranchSvg(c, byId, HALF, cs.expected, state.selectedId === '__EXPECTED__', true));
    }

    if (isCustomEdit && state.selectedUid) {
      const selInd = c.individuals.find(i => i.uid === state.selectedUid);
      const rawNode = state.customTree.nodes.find(n => n.uid === state.selectedUid);
      if (selInd && rawNode) {
        const pills = [
          { action: 'sex', label: selInd.sex === 'M' ? '→ Nữ' : '→ Nam', bg: '#e0f2fe', stroke: '#0284c7', color: '#0369a1' },
          { action: 'aff', label: selInd.affected ? '→ Lành' : '→ Bệnh', bg: '#fee2e2', stroke: '#dc2626', color: '#991b1b' }
        ];
        if (canAddSpouseToNode(rawNode)) pills.push({ action: 'spouse', label: '+Cặp', bg: '#f3e8ff', stroke: '#7e22ce', color: '#6b21a8' });
        if (canDeleteNode(rawNode)) pills.push({ action: 'del', label: '✕', bg: '#f1f5f9', stroke: '#64748b', color: '#334155' });

        const pillW = 46;
        const gap = 4;
        const totalW = pills.length * pillW + (pills.length - 1) * gap;
        const startX = Math.max(48, Math.min(730 - totalW, selInd.x - totalW / 2));
        const pillY = selInd.y - HALF - 29;

        pills.forEach((p, idx) => {
          const px = startX + idx * (pillW + gap);
          parts.push(`
            <g class="svg-action-pill svg-node-act" data-act="${p.action}" data-uid="${rawNode.uid}">
              <rect x="${px}" y="${pillY}" width="${pillW}" height="21" rx="6" fill="${p.bg}" stroke="${p.stroke}" stroke-width="1.3" />
              <text x="${px + pillW / 2}" y="${pillY + 14}" text-anchor="middle" font-size="11" font-weight="700" fill="${p.color}">${p.label}</text>
            </g>
          `);
        });
      }
    }

    svg.innerHTML = parts.join('');

    svg.querySelectorAll('.ped-node').forEach(node => {
      node.addEventListener('click', () => {
        if (node.dataset.id === '__EXPECTED__') {
          state.selectedId = '__EXPECTED__';
          renderPedigreeSVG();
          if (isCustomEdit) renderCustomBuilderPanel();
          else renderInspector();
          renderExpandedQuickBar();
          renderMobileGenoSheet();
          return;
        }
        if (isCustomEdit) {
          const uid = node.dataset.uid;
          if (state.quickFlipOnClick) {
            toggleNodeAffected(uid);
          } else {
            state.selectedUid = uid;
            state.selectedId = node.dataset.id;
            renderPedigreeSVG();
            renderCustomBuilderPanel();
          }
        } else {
          state.selectedId = node.dataset.id;
          renderPedigreeSVG();
          renderInspector();
          renderExpandedQuickBar();
          renderMobileGenoSheet();
        }
      });
    });

    svg.querySelectorAll('.svg-add-child').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        addChildToCustomMarriage(btn.dataset.muid);
      });
    });

    svg.querySelectorAll('.svg-node-act').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const act = btn.dataset.act;
        const uid = btn.dataset.uid;
        if (act === 'sex') toggleNodeSex(uid);
        else if (act === 'aff') toggleNodeAffected(uid);
        else if (act === 'spouse') addSpouseToCustomNode(uid);
        else if (act === 'del') deleteNodeFromCustomTree(uid);
      });
    });

    renderMobileRefDock();
  }

  function renderCustomBuilderPanel() {
    const c = getCase();
    const cs = getCaseState();
    const pill = $('custom-selected-pill');
    const editor = $('custom-node-editor');
    if (!pill || !editor) return;

    if (state.selectedId === '__EXPECTED__' && c.expectedChild) {
      renderExpectedInspector(editor, pill, c, cs);
      return;
    }

    const selInd = c.individuals.find(i => i.uid === state.selectedUid);
    const rawNode = state.customTree.nodes.find(n => n.uid === state.selectedUid);

    if (!selInd || !rawNode) {
      pill.textContent = 'Chưa chọn';
      editor.innerHTML = '<p class="empty-state">👆 Nhấp vào một hình vuông/tròn trên sơ đồ SVG để chỉnh sửa hoặc bấm nút <strong>+ Con</strong> ngay trên đường hôn nhân.</p>';
    } else {
      pill.textContent = `${selInd.id} (${selInd.sex === 'M' ? 'Nam' : 'Nữ'})`;
      const ownM = state.customTree.marriages.find(m => m.p1Uid === rawNode.uid || m.p2Uid === rawNode.uid);
      const canAddChild = ownM && canAddChildToMarriage(ownM);
      const canSpouse = canAddSpouseToNode(rawNode);
      const canDel = canDeleteNode(rawNode);

      editor.innerHTML = `
        <div class="ind-header">
          <span><strong>${selInd.id}</strong> • ${selInd.sex === 'M' ? 'Nam (□)' : 'Nữ (○)'} • ${selInd.affected ? '🔴 Bị bệnh' : '⚪ Bình thường'}</span>
        </div>
        <div class="feedback-box info" style="margin-top:0">
          <strong>Kiểu gene suy luận:</strong> <code>${selInd.punnettStr || selInd.correct}</code><br/>
          <span style="font-size:0.84rem">${selInd.hint}</span>
        </div>
        <div class="node-action-grid">
          <button type="button" class="small-btn" id="ce-flip-aff">${selInd.affected ? '⚪ Đổi thành Bình thường' : '🔴 Đổi thành Bị bệnh'}</button>
          <button type="button" class="small-btn" id="ce-flip-sex">${selInd.sex === 'M' ? '○ Đổi thành Nữ' : '□ Đổi thành Nam'}</button>
          ${canAddChild ? `<button type="button" class="small-btn primary-outline" id="ce-add-child">+ Thêm con cho cặp này</button>` : ''}
          ${canSpouse ? `<button type="button" class="small-btn primary-outline" id="ce-add-spouse">+ Thêm vợ/chồng (thế hệ sau)</button>` : ''}
          ${canDel ? `<button type="button" class="small-btn danger-outline" id="ce-del-node">✕ Xóa cá thể ${selInd.id}</button>` : ''}
        </div>
      `;

      $('ce-flip-aff').onclick = () => toggleNodeAffected(rawNode.uid);
      $('ce-flip-sex').onclick = () => toggleNodeSex(rawNode.uid);
      if (canAddChild) $('ce-add-child').onclick = () => addChildToCustomMarriage(ownM.uid);
      if (canSpouse) $('ce-add-spouse').onclick = () => addSpouseToCustomNode(rawNode.uid);
      if (canDel) $('ce-del-node').onclick = () => deleteNodeFromCustomTree(rawNode.uid);
    }

    const resultsBox = $('custom-mode-results');
    const modeEval = state.customModeEval || {};
    resultsBox.innerHTML = DATA.inheritanceModes.map(m => {
      const res = modeEval[m.id];
      if (!res) return '';
      if (res.valid) {
        const isActive = state.customActiveMode === m.id;
        return `
          <div class="mode-result-card valid ${isActive ? 'active-mode' : ''}" data-select-mode="${m.id}">
            <strong>✅ ${m.label}</strong> ${isActive ? '<span class="pill sync-pill" style="margin-left:6px">Đang chọn</span>' : '<span style="font-size:0.78rem;color:#0369a1">(Nhấp để chọn)</span>'}
            <div style="font-size:0.82rem;margin-top:2px">Xác định chính xác ${res.exactCount}/${res.totalCount} cá thể.</div>
          </div>
        `;
      }
      return `
        <div class="mode-result-card invalid">
          <strong>❌ ${m.label}</strong>
          <div style="font-size:0.82rem;margin-top:2px">${res.reason}</div>
        </div>
      `;
    }).join('');

    resultsBox.querySelectorAll('[data-select-mode]').forEach(card => {
      card.addEventListener('click', () => {
        state.customActiveMode = card.dataset.selectMode;
        recomputeCustomCase(true);
        loadCase('custom');
      });
    });
  }

  function renderModeOptions() {
    const c = getCase();
    const cs = getCaseState();
    const container = $('mode-options');
    const fb = $('mode-feedback');
    const stepABox = $('step-a-box');
    const stepASummary = $('step-a-summary');
    const stepAFull = $('step-a-full');
    const collapseBtn = $('btn-collapse-step-a');
    if (!container || !stepABox) return;

    const isCollapsed = cs.modeCorrect && !cs.stepAExpanded;
    stepABox.classList.toggle('step-a-collapsed', isCollapsed);
    stepASummary.classList.toggle('hidden', !isCollapsed);
    stepAFull.classList.toggle('hidden', isCollapsed);
    collapseBtn.classList.toggle('hidden', !cs.modeCorrect);

    if (isCollapsed) {
      const matched = DATA.inheritanceModes.find(m => m.id === (cs.modeAnswered || c.mode));
      $('step-a-solved-label').textContent = matched ? matched.label : '';
      return;
    }

    container.innerHTML = '';
    DATA.inheritanceModes.forEach(m => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      btn.textContent = m.short;

      if (cs.modeAnswered === m.id) {
        btn.classList.add(cs.modeCorrect ? 'correct' : 'wrong');
      }

      btn.addEventListener('click', () => {
        cs.modeAnswered = m.id;
        if (c.id === 'custom' && c.validModes && c.validModes.includes(m.id)) {
          cs.modeCorrect = true;
          cs.stepAExpanded = false;
          if (state.customActiveMode !== m.id) {
            state.customActiveMode = m.id;
            recomputeCustomCase(false);
          }
        } else {
          cs.modeCorrect = m.id === c.mode;
          cs.stepAExpanded = !cs.modeCorrect;
        }
        recordOutcome('stepA', c, 'mode', cs.modeCorrect, stepABox);
        renderModeOptions();
        renderPedigreeSVG();
        renderInspector();
        renderPunnettTab();
        renderQuizzes();

        if (!cs.modeCorrect) {
          const reason = (c.id === 'custom' && state.customModeEval && state.customModeEval[m.id])
            ? state.customModeEval[m.id].reason
            : 'Hãy kiểm tra lại bằng cách bấm <em>"Gợi ý dấu hiệu"</em>.';
          fb.className = 'feedback-box error';
          fb.innerHTML = `<strong>❌ Chưa chính xác.</strong> ${reason}`;
          fb.classList.remove('hidden');
        }
      });

      container.appendChild(btn);
    });

    if (cs.modeAnswered) {
      fb.className = `feedback-box ${cs.modeCorrect ? 'success' : 'error'}`;
      fb.innerHTML = cs.modeCorrect
        ? `<strong>✅ Chính xác!</strong> ${c.modeExplanation}`
        : `<strong>❌ Chưa chính xác.</strong> Hãy thử lại hoặc bấm "Gợi ý dấu hiệu".`;
      fb.classList.remove('hidden');
    } else {
      fb.classList.add('hidden');
    }
  }

  function renderExpectedInspector(box, pill, c, cs) {
    const ec = c.expectedChild;
    if (!ec) return;
    const exp = cs.expected;
    pill.textContent = `Con dự kiến (${ec.p1} × ${ec.p2})`;

    const phenoOptions = [
      { id: 'son_normal', label: '□ Nam bình thường' },
      { id: 'daughter_normal', label: '○ Nữ bình thường' },
      { id: 'son_affected', label: '□ Nam bị bệnh' },
      { id: 'daughter_affected', label: '○ Nữ bị bệnh' },
      { id: 'any_normal', label: '◇ Bình thường (chung)' },
      { id: 'any_affected', label: '◇ Bị bệnh (chung)' }
    ];

    const analysis = exp.desiredType ? ENGINE.analyzeExpectedChild(c, ec.fatherGeno, ec.motherGeno, exp.desiredType) : null;
    let genoOptions = [...c.genotypeOptions, 'Không thể xảy ra'];
    if (analysis && !genoOptions.includes(analysis.expectedGenoLabel)) {
      genoOptions.splice(genoOptions.length - 1, 0, analysis.expectedGenoLabel);
    }

    let html = `
      <div class="ind-header" style="justify-content:space-between">
        <span><strong>◆ Con dự kiến</strong> của cặp <strong>${ec.p1} × ${ec.p2}</strong></span>
        <button type="button" class="link-btn" id="btn-exp-open-tab2">🔬 Mở ở Tab 2</button>
      </div>
      <div class="expected-step-title">1. Chọn kiểu hình mong muốn / dự kiến:</div>
      <div class="expected-pheno-grid">
        ${phenoOptions.map(p => `<button type="button" class="choice-btn ${exp.desiredType === p.id ? 'correct' : ''}" data-exp-pheno="${p.id}">${p.label}</button>`).join('')}
      </div>
    `;

    if (analysis) {
      html += `
        <div class="expected-step-block">
          <div class="expected-step-title">2. Dự đoán kiểu gene phù hợp của "${analysis.phenoTitle}":</div>
          <div class="geno-grid">
            ${genoOptions.map(opt => {
              let cls = 'geno-btn';
              if (exp.genoChecked && exp.chosenGeno === opt) cls += exp.genoCorrect ? ' correct' : ' wrong';
              return `<button type="button" class="${cls}" data-exp-geno="${opt}">${opt}</button>`;
            }).join('')}
          </div>
          ${exp.genoChecked ? (
            exp.genoCorrect
              ? `<div class="feedback-box success"><strong>✅ Chính xác!</strong> ${analysis.genoExplain}</div>`
              : `<div class="feedback-box error"><strong>❌ Chưa hợp lý.</strong> Hãy đối chiếu kiểu gene của bố mẹ (${ec.fatherGeno} × ${ec.motherGeno}).</div>`
          ) : ''}
        </div>

        <div class="expected-step-block">
          <div class="expected-step-title">3. Tính xác suất xuất hiện "${analysis.phenoTitle}":</div>
          <div class="practice-input-row">
            <input type="text" class="practice-input" id="exp-prob-input" value="${escapeHtml(exp.probInput || '')}" placeholder="VD: 1/4 hoặc 25%" />
            <button type="button" class="small-btn primary-outline" id="btn-exp-prob-check">Kiểm tra</button>
            <button type="button" class="small-btn" id="btn-exp-prob-hint">💡 Gợi ý</button>
          </div>
          ${exp.probChecked ? (
            !exp.probValidFormat
              ? `<div class="feedback-box error">⚠️ Vui lòng nhập phân số (<code>1/4</code>), số thập phân (<code>0.25</code>) hoặc phần trăm (<code>25%</code>).</div>`
              : (exp.probCorrect
                  ? `<div class="feedback-box success"><strong>✅ Chính xác (${analysis.targetFracText})!</strong> ${analysis.probExplain}</div>`
                  : `<div class="feedback-box error"><strong>❌ Chưa chính xác.</strong> ${analysis.probHint}</div>`)
          ) : (exp.probShowHint ? `<div class="feedback-box info">💡 ${analysis.probHint}</div>` : '')}
        </div>
      `;

      if (isTeacherMode() && state.revealAll) {
        html += `<div class="feedback-box info"><strong>👩‍🏫 Đáp án GV:</strong> Kiểu gene: <code>${analysis.expectedGenoLabel}</code> • Xác suất: <strong>${analysis.targetFracText}</strong></div>`;
      }
    }

    box.innerHTML = html;

    const openTab2Btn = box.querySelector('#btn-exp-open-tab2');
    if (openTab2Btn) {
      openTab2Btn.onclick = () => {
        switchToSubtab('punnett');
        const fSel = $('father-geno');
        const mSel = $('mother-geno');
        if (fSel && mSel) {
          if ([...fSel.options].some(o => o.value === ec.fatherGeno)) fSel.value = ec.fatherGeno;
          if ([...mSel.options].some(o => o.value === ec.motherGeno)) mSel.value = ec.motherGeno;
          mSel.dispatchEvent(new Event('change'));
        }
      };
    }

    box.querySelectorAll('[data-exp-pheno]').forEach(btn => {
      btn.onclick = () => {
        exp.desiredType = btn.dataset.expPheno;
        exp.chosenGeno = null; exp.genoChecked = false; exp.genoCorrect = false;
        exp.probInput = ''; exp.probChecked = false; exp.probValidFormat = true; exp.probCorrect = false; exp.probShowHint = false;
        renderPedigreeSVG(); renderExpectedInspector(box, pill, c, cs); renderExpandedQuickBar();
      };
    });

    box.querySelectorAll('[data-exp-geno]').forEach(btn => {
      btn.onclick = () => {
        if (!analysis) return;
        exp.chosenGeno = btn.dataset.expGeno;
        exp.genoChecked = true;
        exp.genoCorrect = exp.chosenGeno === analysis.expectedGenoLabel;
        recordOutcome('expected', c, `geno_${exp.desiredType}`, exp.genoCorrect, box);
        renderPedigreeSVG(); renderExpectedInspector(box, pill, c, cs);
      };
    });

    const probInput = box.querySelector('#exp-prob-input');
    const probCheckBtn = box.querySelector('#btn-exp-prob-check');
    const probHintBtn = box.querySelector('#btn-exp-prob-hint');
    if (probInput && probCheckBtn && analysis) {
      const submitExpProb = () => {
        const val = probInput.value;
        const chk = ENGINE.checkProbabilityAnswer(val, analysis.targetFrac);
        exp.probInput = val; exp.probChecked = true; exp.probValidFormat = chk.validFormat; exp.probCorrect = chk.isCorrect;
        if (chk.validFormat) recordOutcome('expected', c, `prob_${exp.desiredType}`, chk.isCorrect, box);
        renderPedigreeSVG(); renderExpectedInspector(box, pill, c, cs);
      };
      probInput.addEventListener('input', () => { exp.probInput = probInput.value; });
      probInput.addEventListener('keydown', e => {
        if (e.key === 'Enter') { e.preventDefault(); submitExpProb(); }
      });
      probCheckBtn.addEventListener('click', submitExpProb);
      if (probHintBtn) {
        probHintBtn.addEventListener('click', () => {
          exp.probShowHint = true; exp.probChecked = false;
          renderExpectedInspector(box, pill, c, cs);
        });
      }
    }
  }

  function renderInspector() {
    const c = getCase();
    const cs = getCaseState();
    const pill = $('selected-id-pill');
    const box = $('individual-inspector');
    if (!pill || !box) return;

    if (state.selectedId === '__EXPECTED__' && c.expectedChild) {
      renderExpectedInspector(box, pill, c, cs);
      return;
    }

    if (!state.selectedId) {
      pill.textContent = 'Chưa chọn cá thể';
      box.innerHTML = '<p class="empty-state">👆 Nhấp vào một hình vuông (nam), hình tròn (nữ) hoặc ô <strong>◆ Con dự kiến</strong> trên phả hệ để suy luận.</p>';
      return;
    }

    const ind = c.individuals.find(x => x.id === state.selectedId);
    if (!ind) return;

    const sexLabel = ind.sex === 'M' ? 'Nam (□)' : 'Nữ (○)';
    const phenoLabel = ind.affected ? '🔴 Bị bệnh' : '⚪ Bình thường';
    pill.textContent = `Cá thể ${ind.id}`;
    const pred = cs.genotypes[ind.id];

    let html = `
      <div class="ind-header"><span><strong>${ind.id}</strong> • ${sexLabel} • ${phenoLabel}</span></div>
      <p class="helper-text">Chọn kiểu gene phù hợp nhất cho <strong>${ind.id}</strong>:</p>
      <div class="geno-grid">
        ${c.genotypeOptions.map(opt => {
          let cls = 'geno-btn';
          if (pred && pred.chosen === opt) cls += pred.correct ? ' correct' : ' wrong';
          return `<button type="button" class="${cls}" data-geno="${opt}">${opt}</button>`;
        }).join('')}
      </div>
    `;

    if (pred) {
      html += pred.correct
        ? `<div class="feedback-box success"><strong>✅ Chính xác!</strong> ${ind.hint}</div>`
        : `<div class="feedback-box error"><strong>❌ Chưa hợp lý.</strong> Gợi ý: ${ind.hint}</div>`;
    } else if (isTeacherMode() || state.revealAll) {
      html += `<div class="feedback-box info"><strong>👩‍🏫 Đáp án tham khảo:</strong> <code>${ind.correct}</code> — ${ind.hint}</div>`;
    }

    box.innerHTML = html;
    box.querySelectorAll('.geno-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const chosen = btn.dataset.geno;
        const isOk = chosen === ind.correct;
        cs.genotypes[ind.id] = { chosen, correct: isOk };
        recordOutcome('stepB', c, ind.id, isOk, box);
        updateProgress(); renderPedigreeSVG(); renderInspector();
      });
    });
  }

  function renderPunnettTab() {
    const presetSel = $('preset-couple-select');
    const fSel = $('father-geno');
    const mSel = $('mother-geno');
    if (!presetSel || !fSel || !mSel) return;

    const c = getCase();
    const opts = ENGINE.getParentOptions(c);
    if ($('punnett-sync-badge')) $('punnett-sync-badge').classList.toggle('hidden', c.id !== 'custom');

    presetSel.innerHTML = c.couplePresets.map((p, idx) => `<option value="${idx}">${p.label}</option>`).join('');
    const fSet = new Set(opts.father);
    const mSet = new Set(opts.mother);
    c.couplePresets.forEach(p => { fSet.add(p.father); mSet.add(p.mother); });

    fSel.innerHTML = [...fSet].map(g => `<option value="${g}">${g}</option>`).join('');
    mSel.innerHTML = [...mSet].map(g => `<option value="${g}">${g}</option>`).join('');

    function getPairKey() { return `${c.id}::${fSel.value}::${mSel.value}`; }
    function getPairState() {
      const k = getPairKey();
      if (!state.tab2Answers[k]) state.tab2Answers[k] = { items: {} };
      return state.tab2Answers[k];
    }

    function buildPunnettTableHtml(res) {
      if (res.punnettGrid) {
        const g = res.punnettGrid;
        let tbl = `<table class="punnett-table"><thead><tr><th>Mẹ \\ Bố</th>${g.fatherGametes.map(fg => `<th>${fg}</th>`).join('')}</tr></thead><tbody>`;
        g.motherGametes.forEach((mg, rIdx) => {
          tbl += `<tr><th>${mg}</th>`;
          g.cells[rIdx].forEach(cell => {
            tbl += `<td class="${cell.affected ? 'punnett-cell-affected' : 'punnett-cell-normal'}">${cell.geno}</td>`;
          });
          tbl += `</tr>`;
        });
        tbl += `</tbody></table>`;
        return tbl;
      }
      return `<div class="feedback-box info" style="margin-bottom:10px"><strong>📊 Giao tử hai bên:</strong> Bố (${fSel.value}) → <code>${res.fGamText}</code> • Mẹ (${mSel.value}) → <code>${res.mGamText}</code></div>`;
    }

    function drawPunnett() {
      const container = $('punnett-result');
      if (!container) return;
      if (!fSel.value || !mSel.value) {
        container.innerHTML = '<div class="feedback-box info">Chưa có phép lai phù hợp với quy luật này.</div>';
        return;
      }
      const res = ENGINE.calculateCross(c, fSel.value, mSel.value);
      const ps = getPairState();

      const tasks = [
        { key: 'affected', label: '1. Xác suất sinh con BỊ BỆNH', frac: res.affectedFrac, text: res.affectedText },
        { key: 'normal', label: '2. Xác suất sinh con BÌNH THƯỜNG', frac: res.normalFrac, text: res.normalText },
        { key: 'affectedSon', label: '3. Xác suất sinh con TRAI BỊ BỆNH', frac: res.affectedSonFrac, text: res.affectedSonText },
        { key: 'normalDaughter', label: '4. Xác suất sinh con GÁI BÌNH THƯỜNG', frac: res.normalDaughterFrac, text: res.normalDaughterText }
      ];

      const solvedCount = tasks.filter(t => ps.items[t.key] && ps.items[t.key].isCorrect).length;
      const isExam = isExamMode();
      const isAnswerView = !isExam && state.tab2ViewMode === 'answer';

      let html = `
        <div class="punnett-mode-bar">
          <span class="pill ${solvedCount === 4 ? 'sync-pill' : ''}">Đã tính đúng: <strong>${solvedCount}/4</strong></span>
          <div class="punnett-mode-actions">
            <button type="button" id="btn-t2-practice" class="small-btn ${!isAnswerView ? 'primary-outline' : ''}">🎯 Thực hành</button>
            ${isExam ? '<span class="pill" style="background:#fef3c7;color:#92400e">📝 Chế độ Kiểm tra</span>' : `<button type="button" id="btn-t2-answer" class="small-btn ${isAnswerView ? 'primary-outline' : ''}">📊 Đáp án & Giải thích</button>`}
            <button type="button" id="btn-t2-reset" class="small-btn" title="Xóa câu trả lời của phép lai này">↺ Làm lại</button>
          </div>
        </div>
      `;

      if (!isAnswerView) {
        html += `
          ${isExam ? '' : `<div class="scaffold-toggle-row"><button type="button" id="btn-t2-scaffold" class="link-btn">${state.tab2ShowScaffold ? 'Ẩn bảng Punnett / Giao tử tham khảo ▲' : '🧩 Xem bảng Punnett / Giao tử gợi ý ▾'}</button></div>`}
          ${!isExam && state.tab2ShowScaffold ? buildPunnettTableHtml(res) : ''}
          <div class="practice-list">
            ${tasks.map(t => {
              const st = ps.items[t.key] || { input: '', checked: false, validFormat: true, isCorrect: false, showHint: false };
              let feedbackHtml = '';
              if (st.checked) {
                if (!st.validFormat) feedbackHtml = `<div class="feedback-box error">⚠️ Vui lòng nhập phân số (<code>1/4</code>), số thập phân (<code>0.25</code>) hoặc phần trăm (<code>25%</code>).</div>`;
                else if (st.isCorrect) feedbackHtml = `<div class="feedback-box success"><strong>✅ Chính xác (${t.text})!</strong> ${res.explanations[t.key]}</div>`;
                else feedbackHtml = `<div class="feedback-box error"><strong>❌ Chưa chính xác.</strong> ${res.hints[t.key]}</div>`;
              } else if (st.showHint) {
                feedbackHtml = `<div class="feedback-box info">💡 ${res.hints[t.key]}</div>`;
              }
              return `
                <div class="practice-card ${st.isCorrect ? 'solved' : ''}">
                  <div class="practice-q-header">
                    <strong>${t.label}</strong>
                    ${st.isCorrect ? `<span class="pill sync-pill">${t.text}</span>` : ''}
                  </div>
                  <div class="practice-input-row">
                    <input type="text" class="practice-input" data-t2-input="${t.key}" value="${escapeHtml(st.input || '')}" placeholder="VD: 1/4 hoặc 25%" />
                    <button type="button" class="small-btn primary-outline" data-t2-check="${t.key}">Kiểm tra</button>
                    <button type="button" class="small-btn" data-t2-hint="${t.key}">💡 Gợi ý</button>
                  </div>
                  ${feedbackHtml}
                </div>
              `;
            }).join('')}
          </div>
        `;
        if (solvedCount === 4) {
          html += `
            <div class="section-box" style="margin-top:12px;background:#ffffff">
              <strong>🎉 Tuyệt vời! Tỉ lệ kiểu gene đời con của phép lai này:</strong>
              <div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:6px">
                ${res.genoSummary.map(item => `<span class="pill" style="background:${item.affected ? '#fee2e2' : '#dcfce7'};color:${item.affected ? '#991b1b' : '#14532d'}">${item.geno}: ${item.text}</span>`).join('')}
              </div>
            </div>
          `;
        }
      } else {
        html += buildPunnettTableHtml(res);
        html += `
          <div class="prob-cards">
            <div class="prob-card"><div class="prob-label">Xác suất con BỊ BỆNH</div><div class="prob-val" style="color:#dc2626">${res.affectedText}</div></div>
            <div class="prob-card"><div class="prob-label">Xác suất con BÌNH THƯỜNG</div><div class="prob-val" style="color:#15803d">${res.normalText}</div></div>
            <div class="prob-card"><div class="prob-label">Con TRAI bị bệnh</div><div class="prob-val">${res.affectedSonText}</div></div>
            <div class="prob-card"><div class="prob-label">Con GÁI bình thường</div><div class="prob-val">${res.normalDaughterText}</div></div>
          </div>
          <div class="section-box" style="margin-top:10px;background:#ffffff">
            <strong>📖 Giải thích từng bước:</strong>
            <ul class="walkthrough-list" style="margin-top:6px">
              <li><strong>Con bị bệnh:</strong> ${res.explanations.affected}</li>
              <li><strong>Con bình thường:</strong> ${res.explanations.normal}</li>
              <li><strong>Con trai bị bệnh:</strong> ${res.explanations.affectedSon}</li>
              <li><strong>Con gái bình thường:</strong> ${res.explanations.normalDaughter}</li>
            </ul>
          </div>
        `;
      }

      container.innerHTML = html;

      $('btn-t2-practice').onclick = () => { state.tab2ViewMode = 'practice'; drawPunnett(); };
      if ($('btn-t2-answer')) $('btn-t2-answer').onclick = () => { state.tab2ViewMode = 'answer'; drawPunnett(); };
      $('btn-t2-reset').onclick = () => { delete state.tab2Answers[getPairKey()]; drawPunnett(); };
      if ($('btn-t2-scaffold')) $('btn-t2-scaffold').onclick = () => { state.tab2ShowScaffold = !state.tab2ShowScaffold; drawPunnett(); };

      function submitField(key) {
        const inp = container.querySelector(`[data-t2-input="${key}"]`);
        const val = inp ? inp.value : '';
        const target = tasks.find(t => t.key === key).frac;
        const chk = ENGINE.checkProbabilityAnswer(val, target);
        ps.items[key] = { ...(ps.items[key] || {}), input: val, checked: true, validFormat: chk.validFormat, isCorrect: chk.isCorrect };
        if (chk.validFormat) recordOutcome('tab2', c, `${getPairKey()}:${key}`, chk.isCorrect, container);
        drawPunnett();
      }

      container.querySelectorAll('[data-t2-input]').forEach(inp => {
        inp.addEventListener('input', () => {
          const k = inp.dataset.t2Input;
          ps.items[k] = { ...(ps.items[k] || {}), input: inp.value };
        });
        inp.addEventListener('keydown', e => {
          if (e.key === 'Enter') { e.preventDefault(); submitField(inp.dataset.t2Input); }
        });
      });
      container.querySelectorAll('[data-t2-check]').forEach(btn => { btn.onclick = () => submitField(btn.dataset.t2Check); });
      container.querySelectorAll('[data-t2-hint]').forEach(btn => {
        btn.onclick = () => {
          const k = btn.dataset.t2Hint;
          ps.items[k] = { ...(ps.items[k] || {}), showHint: true, checked: false };
          drawPunnett();
        };
      });
    }

    function applyPreset() {
      const p = c.couplePresets[Number(presetSel.value) || 0];
      if (p) { fSel.value = p.father; mSel.value = p.mother; }
      drawPunnett();
    }

    presetSel.onchange = applyPreset;
    fSel.onchange = drawPunnett;
    mSel.onchange = drawPunnett;
    applyPreset();
  }

  function getAllBuiltinPedigreeQuizzes() {
    const out = [];
    const seen = new Set();
    const pushQ = (q, fallbackId) => {
      if (!q) return;
      const id = q.id || fallbackId;
      if (seen.has(id)) return;
      seen.add(id);
      out.push({ ...q, id });
    };
    (DATA.cases || []).forEach(bc => {
      (bc.quizzes || []).forEach((q, qi) => pushQ(q, `${bc.id}_q${qi}`));
      (bc.variants || []).forEach((v, vi) => (v.quizzes || []).forEach((q, qi) => pushQ(q, `${bc.id}_v${vi}_q${qi}`)));
    });
    if (Array.isArray(DATA.EXTRA_QUIZZES)) {
      DATA.EXTRA_QUIZZES.forEach((q, qi) => pushQ(q, `ped_extra_${qi}`));
    }
    return out;
  }

  function renderQuizzes() {
    const container = $('quiz-container');
    if (!container) return;
    const c = getCase();
    const cs = getCaseState();
    const BANK = window.APP_TEACHER_BANK;
    const PRAC = window.APP_PRACTICE;
    const allBuiltin = getAllBuiltinPedigreeQuizzes();
    if (window.APP_QSTATS) window.APP_QSTATS.registerCatalogQuestions('pedigree', allBuiltin);

    const caseQuizzes = (c.quizzes || []).map((q, qi) => ({ ...q, id: q.id || `${c.id}_q${qi}` }));
    const extraQuizzes = (Array.isArray(DATA.EXTRA_QUIZZES) ? DATA.EXTRA_QUIZZES : []);
    const basePool = state.quizScope === 'case' ? caseQuizzes : [...caseQuizzes, ...extraQuizzes];
    const fullList = BANK ? BANK.getMergedTopicQuestions('pedigree', basePool, state.quizSource) : basePool;

    const barEl = $('ped-tbank-bar');
    if (barEl && BANK) {
      barEl.innerHTML = BANK.renderTopicControlBarHtml({
        topicId: 'pedigree',
        activeSource: state.quizSource,
        builtinCount: allBuiltin.length,
        isTeacher: isTeacherRole()
      });
      BANK.bindTopicControlBar({
        topicId: 'pedigree',
        topicTitle: 'Di truyền học Người & Phả hệ',
        builtinQuestions: allBuiltin,
        getDisplayedQuestions: () => fullList,
        onSourceChange: src => { state.quizSource = src; renderQuizzes(); },
        onUpdated: () => renderQuizzes()
      });
    }

    const scopeKey = `${state.quizSource}_${state.quizScope === 'case' ? c.id : 'all'}`;
    const sessInfo = PRAC
      ? PRAC.buildSessionList('pedigree', scopeKey, fullList)
      : { items: fullList, totalPool: fullList.length, seenCount: 0, unseenCount: fullList.length, wrongCount: 0, session: { limit: 0, finished: false } };
    const displayQuizzes = sessInfo.items;

    $('quiz-score-pill').textContent = `Điểm: ${cs.score}`;
    $('quiz-subtitle').textContent = c.id === 'custom'
      ? '⚡ Bộ câu hỏi được tạo tự động & đồng bộ theo thời gian thực từ sơ đồ phả hệ SVG của thầy/cô.'
      : `Thiết kế theo SGK Kết nối tri thức & cấu trúc TN THPT 2025 (Ngân hàng ${fullList.length} câu).`;

    if (!fullList || fullList.length === 0) {
      container.innerHTML = '<div class="feedback-box info">Hãy tạo phả hệ hợp lệ ở Tab 1 hoặc chọn nguồn câu hỏi để luyện tập.</div>';
      return;
    }

    const scopeControlsHtml = `
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px">
        <select id="ped-quiz-scope" class="compact-select">
          <option value="all" ${state.quizScope === 'all' ? 'selected' : ''}>Tất cả Phả hệ (Sơ đồ đang xem + ${extraQuizzes.length} câu mở rộng)</option>
          <option value="case" ${state.quizScope === 'case' ? 'selected' : ''}>Chỉ câu hỏi của sơ đồ đang xem (${caseQuizzes.length} câu)</option>
        </select>
      </div>
    `;

    const ansStateForBar = {};
    displayQuizzes.forEach(q => {
      const qKey = q.id;
      if (q.type === 'mcq' && cs.quizAnswers[`q_${qKey}`]) {
        ansStateForBar[qKey] = { chosen: cs.quizAnswers[`q_${qKey}`].chosen, isCorrect: cs.quizAnswers[`q_${qKey}`].correct };
      } else if (q.type === 'short' && cs.quizAnswers[`qs_${qKey}`]) {
        ansStateForBar[qKey] = { checked: true, isCorrect: cs.quizAnswers[`qs_${qKey}`].correct };
      } else if (q.statements) {
        const mapped = {};
        q.statements.forEach((_, si) => {
          const stAns = cs.quizAnswers[`tf_${qKey}_${si}`];
          if (stAns) mapped[`s_${si}`] = { chosen: stAns.chosen, isCorrect: stAns.correct };
        });
        if (Object.keys(mapped).length) ansStateForBar[qKey] = mapped;
      }
    });

    const cardsHtml = displayQuizzes.map((q, qIdx) => {
      const qKey = q.id || `${c.id}_${qIdx}`;
      if (q.type === 'mcq') {
        const key = `q_${qKey}`;
        const ans = cs.quizAnswers[key];
        return `
          <div class="quiz-item">
            <p class="quiz-q">Câu ${qIdx + 1} (Trắc nghiệm): ${escapeHtml(q.question)}</p>
            <div class="quiz-options">
              ${(q.options || []).map((opt, oIdx) => {
                let cls = 'choice-btn';
                if (ans && ans.chosen === oIdx) cls += ans.correct ? ' correct' : ' wrong';
                return `<button type="button" class="${cls}" data-q="${qIdx}" data-o="${oIdx}">${String.fromCharCode(65 + oIdx)}. ${escapeHtml(opt)}</button>`;
              }).join('')}
            </div>
            ${ans ? `<div class="feedback-box ${ans.correct ? 'success' : 'error'}">${ans.correct ? '✅ Chính xác!' : '❌ Chưa đúng.'} ${escapeHtml(q.explanation || q.explain || '')}</div>` : ''}
          </div>
        `;
      }
      if (q.type === 'short') {
        const key = `qs_${qKey}`;
        const ans = cs.quizAnswers[key];
        return `
          <div class="quiz-item">
            <p class="quiz-q">Câu ${qIdx + 1} (Trả lời ngắn): ${escapeHtml(q.question)}</p>
            <div class="practice-input-row">
              <input type="text" class="practice-input" data-qs-inp="${qIdx}" value="${escapeHtml((ans && ans.raw) || '')}" placeholder="Nhập đáp án số..." />
              <button type="button" class="small-btn primary-outline" data-qs-chk="${qIdx}">Kiểm tra</button>
            </div>
            ${ans ? `<div class="feedback-box ${ans.correct ? 'success' : 'error'}">${ans.correct ? '✅ Chính xác!' : `❌ Chưa đúng (Đáp án: ${escapeHtml(q.answer)}).`} ${escapeHtml(q.explanation || q.explain || '')}</div>` : ''}
          </div>
        `;
      }
      return `
        <div class="quiz-item">
          <p class="quiz-q">Câu ${qIdx + 1} (Đúng / Sai — chuẩn TN THPT 2025): ${escapeHtml(q.question)}</p>
          ${(q.statements || []).map((st, sIdx) => {
            const key = `tf_${qKey}_${sIdx}`;
            const ans = cs.quizAnswers[key];
            return `
              <div class="tf-row">
                <div>${escapeHtml(st.text)}</div>
                <div class="tf-actions">
                  <button type="button" class="tf-btn ${ans && ans.chosen === true ? (ans.correct ? 'correct' : 'wrong') : ''}" data-tfq="${qIdx}" data-tfs="${sIdx}" data-val="true">Đúng</button>
                  <button type="button" class="tf-btn ${ans && ans.chosen === false ? (ans.correct ? 'correct' : 'wrong') : ''}" data-tfq="${qIdx}" data-tfs="${sIdx}" data-val="false">Sai</button>
                </div>
                ${ans ? `<div class="feedback-box ${ans.correct ? 'success' : 'error'}">${escapeHtml(st.explain || '')}</div>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      `;
    }).join('');

    container.innerHTML = `
      ${scopeControlsHtml}
      ${PRAC ? PRAC.renderSessionBarHtml({ topicId: 'pedigree', scopeKey, fullList, sessionInfo: sessInfo, answerStateMap: ansStateForBar }) : ''}
      ${cardsHtml}
      ${PRAC ? PRAC.renderSessionFooterHtml({ topicId: 'pedigree', sessionInfo: sessInfo }) : ''}
    `;

    if ($('ped-quiz-scope')) {
      $('ped-quiz-scope').onchange = e => { state.quizScope = e.target.value || 'all'; renderQuizzes(); };
    }
    if (PRAC) {
      PRAC.bindSessionBar({
        topicId: 'pedigree',
        scopeKey,
        fullList,
        onRerender: renderQuizzes,
        onClearAnswers: () => {
          fullList.forEach(q => {
            const qKey = q.id;
            delete cs.quizAnswers[`q_${qKey}`];
            delete cs.quizAnswers[`qs_${qKey}`];
            (q.statements || []).forEach((_, si) => { delete cs.quizAnswers[`tf_${qKey}_${si}`]; });
          });
        }
      });
    }

    container.querySelectorAll('[data-q]').forEach(btn => {
      btn.addEventListener('click', () => {
        const qIdx = Number(btn.dataset.q);
        const oIdx = Number(btn.dataset.o);
        const q = displayQuizzes[qIdx];
        if (!q) return;
        const qKey = q.id || `${c.id}_${qIdx}`;
        const key = `q_${qKey}`;
        const prev = cs.quizAnswers[key];
        const isCorrect = oIdx === q.answer;
        if (!prev && isCorrect) cs.score += 1;
        recordOutcome('tab3', c, key, isCorrect, btn);
        if (PRAC) PRAC.markAttempt('pedigree', scopeKey, qKey, isCorrect);
        cs.quizAnswers[key] = { chosen: oIdx, correct: isCorrect };
        renderQuizzes();
      });
    });

    container.querySelectorAll('[data-qs-chk]').forEach(btn => {
      btn.addEventListener('click', () => {
        const qIdx = Number(btn.dataset.qsChk);
        const inp = container.querySelector(`[data-qs-inp="${qIdx}"]`);
        const q = displayQuizzes[qIdx];
        if (!inp || !q) return;
        const raw = inp.value;
        const num = Number(String(raw).trim().replace(',', '.'));
        const target = Number(q.answer);
        const isCorrect = Number.isFinite(num) && Number.isFinite(target) && Math.abs(num - target) <= Math.max(0.01, Math.abs(target) * 0.02);
        const qKey = q.id || `${c.id}_${qIdx}`;
        const key = `qs_${qKey}`;
        const prev = cs.quizAnswers[key];
        if (!prev && isCorrect) cs.score += 1;
        recordOutcome('tab3', c, key, isCorrect, btn);
        if (PRAC) PRAC.markAttempt('pedigree', scopeKey, qKey, isCorrect);
        cs.quizAnswers[key] = { raw, correct: isCorrect };
        renderQuizzes();
      });
    });

    container.querySelectorAll('[data-tfq]').forEach(btn => {
      btn.addEventListener('click', () => {
        const qIdx = Number(btn.dataset.tfq);
        const sIdx = Number(btn.dataset.tfs);
        const val = btn.dataset.val === 'true';
        const q = displayQuizzes[qIdx];
        const st = q && q.statements[sIdx];
        if (!q || !st) return;
        const qKey = q.id || `${c.id}_${qIdx}`;
        const key = `tf_${qKey}_${sIdx}`;
        const prev = cs.quizAnswers[key];
        const isCorrect = val === st.answer;
        if (!prev && isCorrect) cs.score += 1;
        recordOutcome('tab3', c, key, isCorrect, btn);
        cs.quizAnswers[key] = { chosen: val, correct: isCorrect };
        const allDone = q.statements.every((_, k) => cs.quizAnswers[`tf_${qKey}_${k}`] && cs.quizAnswers[`tf_${qKey}_${k}`].correct);
        const allTouched = q.statements.every((_, k) => Boolean(cs.quizAnswers[`tf_${qKey}_${k}`]));
        if (PRAC && (allTouched || isCorrect)) PRAC.markAttempt('pedigree', scopeKey, qKey, allDone);
        renderQuizzes();
      });
    });
  }

  function renderMedicalInfo() {
    const el = $('disease-info-container');
    if (!el) return;
    const c = getCase();
    const info = c.medicalInfo;
    el.innerHTML = `
      <div class="info-block"><h4>🧬 Cơ chế & Đặc điểm di truyền</h4><p>${info.mechanism}</p></div>
      <div class="info-block"><h4>🏥 Thực tiễn & Sư phạm</h4><p>${info.vietnamContext}</p></div>
      <div class="info-block"><h4>🩺 Tư vấn di truyền & Gợi ý giảng dạy</h4><p>${info.counseling}</p></div>
      ${window.APP_PRACTICE ? window.APP_PRACTICE.renderKnowledgeCardsHtml(DATA.KNOWLEDGE_CARDS, '📚 Phương pháp Giải nhanh & Quy tắc Di truyền Phả hệ (KNTT)') : ''}
    `;
  }

  function updateTab1CompletionCta(solved, total, c) {
    const cta = $('tab1-next-cta');
    if (!cta) return;
    const isCustomEdit = state.caseId === 'custom' && state.customEditing;
    if (!total || solved < total || isCustomEdit) {
      cta.classList.add('hidden');
      cta.innerHTML = '';
      return;
    }

    cta.classList.remove('hidden');
    cta.innerHTML = `
      <div style="font-weight:800;color:#14532d">🎉 Tuyệt vời! Bạn đã giải mã xong toàn bộ <strong>${total}/${total}</strong> cá thể của sơ đồ ${escapeHtml(c.shortName)}!</div>
      <div style="font-size:0.86rem;color:#334155">Tiếp tục rèn kỹ năng tính xác suất và trả lời câu hỏi TN THPT cho sơ đồ này:</div>
      <div class="tab1-next-cta-actions">
        <button type="button" id="btn-cta-to-tab2" class="ctrl-btn export-primary">🔬 Sang Tab 2: Lai & Xác suất →</button>
        <button type="button" id="btn-cta-to-tab3" class="small-btn primary-outline">📝 Sang Tab 3: Trắc nghiệm</button>
      </div>
    `;
    $('btn-cta-to-tab2').onclick = () => switchToSubtab('punnett');
    $('btn-cta-to-tab3').onclick = () => switchToSubtab('quiz');
  }

  function updateProgress() {
    const pill = $('progress-text');
    if (!pill) return;
    const c = getCase();
    const cs = getCaseState();
    const total = c.individuals.length;
    const solved = Object.values(cs.genotypes).filter(g => g.correct).length;
    pill.textContent = `${solved}/${total}`;
    updateTab1CompletionCta(solved, total, c);

    if (shellCtx && total > 0 && solved === total && !isTeacherMode() && !state.revealAll) {
      const vIdx = c.id === 'custom' ? 'custom' : getActiveVariantIndex(c.id);
      shellCtx.recordOutcome({
        topicId: 'pedigree',
        area: 'complete',
        itemId: c.id,
        itemLabel: c.shortName,
        detailKey: `pedigree:complete:${c.id}:${vIdx}`,
        xpAmount: 20,
        reason: `Hoàn thành 100% kiểu gene sơ đồ ${c.shortName}!`,
        isCorrect: true,
        completedTag: `pedigree:${c.id}#${vIdx}`
      });
    }
  }

  function renderDiseaseTabs() {
    const container = $('disease-tabs');
    if (!container) return;
    container.innerHTML = '';
    DATA.cases.forEach(c => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `disease-tab ${c.id === state.caseId ? 'active' : ''}`;
      btn.innerHTML = `<span>${c.shortName}</span>`;
      btn.addEventListener('click', () => {
        if (state.caseId !== c.id) pickRandomVariant(c.id, false);
        state.caseId = c.id;
        state.selectedId = null;
        state.selectedUid = null;
        state.highlightClues = false;
        hideMobileGenoSheet();
        closeDiseaseMenu();
        renderDiseaseTabs();
        loadCase(c.id);
      });
      container.appendChild(btn);
    });

    if (isTeacherRole()) {
      const customBtn = document.createElement('button');
      customBtn.type = 'button';
      customBtn.className = `disease-tab ${state.caseId === 'custom' ? 'active' : ''}`;
      customBtn.innerHTML = `<span>🛠️ Tự tạo trên SVG</span>`;
      customBtn.addEventListener('click', () => {
        if (!state.customTree) state.customTree = createDefaultCustomTree();
        state.caseId = 'custom';
        state.customEditing = true;
        recomputeCustomCase(true);
        closeDiseaseMenu();
        renderDiseaseTabs();
        loadCase('custom');
      });
      container.appendChild(customBtn);
    }

    const activeCaseObj = DATA.cases.find(x => x.id === state.caseId);
    if ($('disease-toggle-name')) {
      $('disease-toggle-name').textContent = state.caseId === 'custom'
        ? 'Tự tạo trên SVG'
        : (activeCaseObj ? activeCaseObj.shortName : DATA.cases[0].shortName);
    }
  }

  function loadCase(caseId) {
    if (!mountContainer) return;
    const c = getCase();
    const isCustom = caseId === 'custom';
    const isCustomEdit = isCustom && state.customEditing;

    if (shellCtx) shellCtx.trackView('pedigree', caseId, isCustom ? 0 : getActiveVariantIndex(caseId), c.shortName);
    if ($('btn-mode-hint')) $('btn-mode-hint').classList.toggle('hidden', isExamMode());

    $('case-title').textContent = c.name;
    $('case-badge').textContent = c.difficulty;
    $('case-badge').className = `badge ${c.badgeColor}`;
    $('case-context').textContent = c.context;

    const vPill = $('variant-pill');
    const shuffleBtn = $('btn-shuffle-variant');
    if (isCustom) {
      vPill.classList.add('hidden');
      shuffleBtn.classList.add('hidden');
    } else {
      vPill.classList.remove('hidden');
      shuffleBtn.classList.remove('hidden');
      vPill.textContent = `${c.variantLabel || 'Sơ đồ #1'}/${c.variantCount || 1}`;
    }

    $('btn-clone-to-edit').classList.toggle('hidden', isCustom);
    $('progress-pill').classList.toggle('hidden', isCustomEdit);
    $('btn-reset-case').classList.toggle('hidden', isCustomEdit);
    $('custom-edit-bar').classList.toggle('hidden', !isCustomEdit);

    if (isCustom) {
      $('tab1-banner-sub').textContent = isCustomEdit
        ? 'Đang chỉnh sửa trực tiếp trên sơ đồ SVG (đã đồng bộ Tab 2 & Tab 3).'
        : 'Đang ở chế độ Đố học sinh với phả hệ tự tạo.';
      $('btn-tab1-mode-switch').textContent = isCustomEdit ? '🎓 Chuyển sang Đố học sinh' : '✏️ Quay lại sửa SVG';
      $('btn-toggle-custom-quiz').textContent = '🎓 Chuyển sang Đố học sinh';
    } else {
      $('tab1-banner-sub').textContent = 'Mở trình tạo trực tiếp trên SVG để tự thiết lập gia đình & đồng bộ Tab 2, 3.';
      $('btn-tab1-mode-switch').textContent = '🛠️ Tạo mới trên SVG';
    }

    $('custom-builder-panel').classList.toggle('hidden', !isCustomEdit);
    $('student-predict-panel').classList.toggle('hidden', isCustomEdit);

    $('step-walkthrough-list').innerHTML = c.walkthrough.map(step => `<li>${step}</li>`).join('');
    updateWalkthroughVisibility();

    renderPedigreeSVG();
    renderExpandedQuickBar();
    if (isCustomEdit) {
      $('individual-inspector').innerHTML = '';
      renderCustomBuilderPanel();
    } else {
      $('custom-node-editor').innerHTML = '';
      renderModeOptions();
      renderInspector();
    }
    renderPunnettTab();
    renderQuizzes();
    renderMedicalInfo();
    updateProgress();
  }

  function buildTemplateHtml() {
    return `
      <nav id="disease-bar" class="disease-bar" aria-label="Chọn bệnh di truyền hoặc tự tạo phả hệ">
        <button id="btn-disease-toggle" class="disease-menu-toggle" type="button" aria-expanded="false" aria-controls="disease-tabs">
          <span>Bệnh: <strong id="disease-toggle-name">Bạch tạng</strong></span>
          <span class="disease-chevron" aria-hidden="true">▾</span>
        </button>
        <div id="disease-tabs" class="disease-tabs"></div>
      </nav>

      <main id="practice-workspace" class="workspace">
        <section class="card pedigree-panel" aria-label="Sơ đồ phả hệ tương tác">
          <div class="panel-header">
            <div>
              <div class="title-row">
                <h2 id="case-title">Đang tải...</h2>
                <span id="case-badge" class="badge"></span>
                <span id="variant-pill" class="badge purple">Sơ đồ #1/4</span>
              </div>
              <p id="case-context" class="case-context"></p>
            </div>
            <div class="pedigree-actions">
              <div id="progress-pill" class="progress-pill" title="Tiến độ giải mã kiểu gene">
                <span>Đã giải mã:</span>
                <strong id="progress-text">0/0</strong>
              </div>
              <button id="btn-shuffle-variant" class="small-btn primary-outline" type="button" title="Đổi ngẫu nhiên sang một sơ đồ phả hệ khác của bệnh này">🎲 Đổi sơ đồ</button>
              <button id="btn-expand-svg" class="small-btn" type="button" title="Phóng to khung sơ đồ phả hệ chiếm trọn màn hình">⤢ Phóng to</button>
              <button id="btn-clone-to-edit" class="small-btn accent-outline teacher-only" type="button" title="Nhân bản phả hệ này để tự chỉnh sửa trực tiếp trên sơ đồ SVG">🛠️ Sửa sơ đồ</button>
              <button id="btn-reset-case" class="small-btn" type="button" title="Làm lại phả hệ này">↺ Làm lại</button>
            </div>
          </div>

          <div id="custom-edit-bar" class="custom-edit-bar hidden">
            <div class="custom-edit-row">
              <span class="custom-tag">🛠️ Sửa trực tiếp trên SVG</span>
              <label class="toggle-chip"><input type="checkbox" id="chk-quick-flip" checked /><span>Chạm cá thể để đổi Bệnh/Lành ngay</span></label>
              <label class="toggle-chip"><input type="checkbox" id="chk-show-live-geno" checked /><span>Hiện kiểu gene tính được trên SVG</span></label>
            </div>
            <div class="custom-edit-row">
              <button id="btn-toggle-custom-quiz" class="small-btn primary-outline" type="button">🎓 Chuyển sang Đố học sinh</button>
              <button id="btn-reset-custom-template" class="small-btn" type="button">↺ Mẫu 2 thế hệ gốc</button>
            </div>
          </div>

          <div id="teacher-toolbar" class="teacher-toolbar hidden">
            <span class="teacher-tag">👩‍🏫 Công cụ Giáo viên:</span>
            <label class="toggle-chip"><input type="checkbox" id="chk-show-carriers" /><span>Hiện ký hiệu dị hợp tử</span></label>
            <label class="toggle-chip"><input type="checkbox" id="chk-reveal-all" /><span>Hiện toàn bộ đáp án</span></label>
            <button id="btn-highlight-clue" class="small-btn accent-outline" type="button">✨ Chiếu điểm mấu chốt</button>
          </div>

          <div class="svg-wrapper">
            <svg id="pedigree-svg" viewBox="0 0 760 440" role="img" aria-label="Sơ đồ phả hệ"></svg>
          </div>

          <div id="expanded-quick-bar" class="expanded-quick-bar hidden"></div>

          <div class="legend-bar">
            <div class="legend-item"><svg width="22" height="22" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2" fill="#ffffff" stroke="#1e293b" stroke-width="2"/></svg><span>Nam bình thường</span></div>
            <div class="legend-item"><svg width="22" height="22" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#ffffff" stroke="#1e293b" stroke-width="2"/></svg><span>Nữ bình thường</span></div>
            <div class="legend-item"><svg width="22" height="22" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2" fill="#dc2626" stroke="#991b1b" stroke-width="2"/></svg><span>Nam bị bệnh</span></div>
            <div class="legend-item"><svg width="22" height="22" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#dc2626" stroke="#991b1b" stroke-width="2"/></svg><span>Nữ bị bệnh</span></div>
            <div class="legend-item teacher-only" id="legend-carrier"><svg width="22" height="22" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#ffffff" stroke="#1e293b" stroke-width="2"/><circle cx="12" cy="12" r="3.5" fill="#d97706"/></svg><span>Mang gene bệnh (khi GV bật)</span></div>
            <div class="legend-item"><svg width="22" height="22" viewBox="0 0 24 24"><polygon points="12,2 22,12 12,22 2,12" fill="#e0f2fe" stroke="#0284c7" stroke-width="2" stroke-dasharray="3 2"/><text x="12" y="16" text-anchor="middle" font-size="11" font-weight="700" fill="#0369a1">?</text></svg><span>Con dự kiến (nhấp để dự đoán)</span></div>
          </div>
        </section>

        <aside class="card interaction-panel" aria-label="Bảng phân tích và thực hành">
          <div id="mobile-sticky-header" class="mobile-sticky-header">
            <div class="subtabs" role="tablist">
              <button class="subtab active" data-tab="info" role="tab" aria-selected="true">1. Kiến thức &amp; Hồ sơ</button>
              <button class="subtab" data-tab="predict" role="tab" aria-selected="false"><span id="subtab-predict-label">2. Dự đoán</span></button>
              <button class="subtab" data-tab="punnett" role="tab" aria-selected="false">3. Lai &amp; Xác suất</button>
              <button class="subtab" data-tab="quiz" role="tab" aria-selected="false">4. Trắc nghiệm</button>
            </div>
            <div id="mobile-ref-svg-dock" class="mobile-ref-svg-dock hidden">
              <div class="mobile-ref-dock-head">
                <span id="mobile-ref-dock-title">🧬 Sơ đồ phả hệ tham chiếu</span>
                <button type="button" id="btn-toggle-ref-dock" class="small-btn mobile-ref-toggle-btn">Thu gọn ▲</button>
              </div>
              <div id="mobile-ref-svg-wrap" class="mobile-ref-svg-wrap">
                <svg id="mobile-ref-svg" viewBox="0 0 760 440" role="img" aria-label="Sơ đồ phả hệ tham chiếu"></svg>
              </div>
            </div>
          </div>

          <div id="tab-predict" class="tab-content active">
            <div id="tab1-custom-banner" class="tab1-custom-banner teacher-only">
              <div>
                <strong>⚡ Tương tác & Tự tạo trên SVG</strong>
                <div id="tab1-banner-sub" class="banner-sub">Chỉnh sửa trực tiếp sơ đồ để tính toán và đồng bộ sang Tab 2, 3.</div>
              </div>
              <button id="btn-tab1-mode-switch" class="small-btn primary-outline" type="button">🛠️ Tạo mới trên SVG</button>
            </div>

            <div id="custom-builder-panel" class="hidden">
              <div class="section-box">
                <div class="section-title-row">
                  <h3>✏️ Chỉnh sửa cá thể đang chọn trên SVG</h3>
                  <span id="custom-selected-pill" class="pill">Chưa chọn</span>
                </div>
                <div id="custom-node-editor"></div>
              </div>
              <div class="section-box">
                <div class="section-title-row">
                  <h3>🧬 Phân tích quy luật & Tính toán tức thì</h3>
                  <span id="sync-status-pill" class="pill sync-pill">Đã đồng bộ Tab 2 & 3</span>
                </div>
                <p class="helper-text">Chọn một quy luật hợp lệ (✅) để xem kiểu gene tính được trên SVG, bảng lai ở Tab 2 và câu hỏi ở Tab 3:</p>
                <div id="custom-mode-results" class="custom-mode-results"></div>
              </div>
            </div>

            <div id="student-predict-panel">
              <div id="step-a-box" class="section-box">
                <div id="step-a-summary" class="step-a-summary hidden">
                  <div class="step-a-summary-text"><span>✅ <strong>Bước A:</strong> <span id="step-a-solved-label"></span></span></div>
                  <button id="btn-expand-step-a" class="link-btn" type="button">Xem giải thích ▾</button>
                </div>
                <div id="step-a-full">
                  <div class="section-title-row">
                    <h3>Bước A: Xác định quy luật di truyền</h3>
                    <div style="display:flex;gap:8px;align-items:center">
                      <button id="btn-mode-hint" class="link-btn" type="button">Gợi ý dấu hiệu</button>
                      <button id="btn-collapse-step-a" class="link-btn hidden" type="button">Thu gọn ▲</button>
                    </div>
                  </div>
                  <p class="helper-text">Quan sát phả hệ, bệnh này di truyền theo quy luật nào?</p>
                  <div id="mode-options" class="mode-grid"></div>
                  <div id="mode-feedback" class="feedback-box hidden"></div>
                </div>
              </div>

              <div id="step-b-box" class="section-box">
                <div class="section-title-row">
                  <h3>Bước B: Dự đoán kiểu gene cá thể</h3>
                  <span id="selected-id-pill" class="pill">Chưa chọn cá thể</span>
                </div>
                <div id="individual-inspector"></div>
              </div>

              <div id="tab1-next-cta" class="tab1-next-cta hidden"></div>

              <div id="step-walkthrough-box" class="section-box hidden">
                <h3>🧭 Lập luận từng bước (Dành cho Giáo viên)</h3>
                <ol id="step-walkthrough-list" class="walkthrough-list"></ol>
              </div>
            </div>
          </div>

          <div id="tab-punnett" class="tab-content">
            <div class="section-box">
              <div class="section-title-row">
                <h3>🔬 Phép lai giả định & Tính xác suất</h3>
                <span id="punnett-sync-badge" class="pill hidden">Đồng bộ từ SVG</span>
              </div>
              <p class="helper-text">Chọn kiểu gene của Bố và Mẹ (hoặc chọn sẵn cặp từ phả hệ), sau đó <strong>tính và điền xác suất</strong> để kiểm tra và xem giải thích từng bước.</p>
              <div class="couple-presets">
                <label for="preset-couple-select">Chọn nhanh cặp từ phả hệ:</label>
                <select id="preset-couple-select"></select>
              </div>
              <div class="parent-selectors">
                <div class="parent-box"><label for="father-geno">👨 Kiểu gene của Bố:</label><select id="father-geno"></select></div>
                <div class="parent-box"><label for="mother-geno">👩 Kiểu gene của Mẹ:</label><select id="mother-geno"></select></div>
              </div>
              <div id="punnett-result" class="punnett-result"></div>
            </div>
          </div>

          <div id="tab-quiz" class="tab-content">
            <div class="section-box">
              <div class="section-title-row">
                <h3>📝 Câu hỏi luyện tập & Đúng/Sai</h3>
                <span id="quiz-score-pill" class="pill">Điểm: 0</span>
              </div>
              <p id="quiz-subtitle" class="helper-text"></p>
              <div id="ped-tbank-bar" style="margin-bottom:10px"></div>
              <div id="quiz-container"></div>
            </div>
          </div>

          <div id="tab-info" class="tab-content">
            <div id="disease-info-container" class="disease-info-container"></div>
          </div>
        </aside>
      </main>

      <div id="mobile-geno-sheet" class="mobile-geno-sheet hidden" role="dialog" aria-label="Chọn kiểu gene cá thể">
        <div id="mobile-geno-sheet-content"></div>
      </div>
    `;
  }

  function bindMountedControls() {
    if ($('btn-disease-toggle') && $('disease-tabs')) {
      $('btn-disease-toggle').addEventListener('click', () => {
        const tabs = $('disease-tabs');
        const isOpen = tabs.classList.toggle('open');
        $('btn-disease-toggle').setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
    }

    if ($('btn-toggle-ref-dock')) {
      $('btn-toggle-ref-dock').addEventListener('click', () => {
        state.refDockCollapsed = !state.refDockCollapsed;
        renderMobileRefDock();
      });
    }

    mountContainer.querySelectorAll('.subtab').forEach(btn => {
      btn.addEventListener('click', () => switchToSubtab(btn.dataset.tab));
    });

    $('btn-expand-svg').addEventListener('click', () => {
      state.svgExpanded = !state.svgExpanded;
      updateExpandSvgUI();
    });

    $('chk-show-carriers').addEventListener('change', e => {
      state.showCarriers = e.target.checked;
      renderPedigreeSVG();
    });

    $('chk-reveal-all').addEventListener('change', e => {
      state.revealAll = e.target.checked;
      renderPedigreeSVG();
      renderInspector();
    });

    $('btn-highlight-clue').addEventListener('click', () => {
      state.highlightClues = !state.highlightClues;
      renderPedigreeSVG();
    });

    $('btn-reset-case').addEventListener('click', () => {
      delete state.progressByCase[getCaseStateKey()];
      state.selectedId = null;
      state.highlightClues = false;
      hideMobileGenoSheet();
      if (state.caseId === 'custom') recomputeCustomCase(true);
      loadCase(state.caseId);
    });

    $('btn-shuffle-variant').addEventListener('click', () => {
      if (state.caseId === 'custom') return;
      pickRandomVariant(state.caseId, true);
      state.selectedId = null;
      state.highlightClues = false;
      hideMobileGenoSheet();
      loadCase(state.caseId);
    });

    $('btn-clone-to-edit').addEventListener('click', () => {
      cloneCaseToCustomTree(getCase());
      state.caseId = 'custom';
      state.customEditing = true;
      recomputeCustomCase(true);
      renderDiseaseTabs();
      loadCase('custom');
    });

    $('btn-tab1-mode-switch').addEventListener('click', () => {
      if (state.caseId !== 'custom') {
        if (!state.customTree) state.customTree = createDefaultCustomTree();
        state.caseId = 'custom';
        state.customEditing = true;
        recomputeCustomCase(true);
        renderDiseaseTabs();
        loadCase('custom');
      } else {
        state.customEditing = !state.customEditing;
        loadCase('custom');
      }
    });

    $('chk-quick-flip').addEventListener('change', e => { state.quickFlipOnClick = e.target.checked; });
    $('chk-show-live-geno').addEventListener('change', e => { state.showLiveGenoOnSvg = e.target.checked; renderPedigreeSVG(); });

    $('btn-toggle-custom-quiz').addEventListener('click', () => {
      state.customEditing = !state.customEditing;
      if (!state.customEditing) {
        delete state.progressByCase['custom'];
        state.selectedId = null;
      }
      loadCase('custom');
    });

    $('btn-reset-custom-template').addEventListener('click', () => {
      state.customTree = createDefaultCustomTree();
      state.selectedUid = 'u_1';
      state.customActiveMode = 'autosomal_recessive';
      recomputeCustomCase(true);
      loadCase('custom');
    });

    $('btn-mode-hint').addEventListener('click', () => {
      const c = getCase();
      const fb = $('mode-feedback');
      fb.className = 'feedback-box info';
      fb.innerHTML = `<strong>💡 Gợi ý dấu hiệu:</strong> ${c.modeHint}`;
      fb.classList.remove('hidden');
      state.highlightClues = true;
      renderPedigreeSVG();
    });

    $('btn-expand-step-a').addEventListener('click', () => {
      const cs = getCaseState();
      cs.stepAExpanded = true;
      renderModeOptions();
    });

    $('btn-collapse-step-a').addEventListener('click', () => {
      const cs = getCaseState();
      cs.stepAExpanded = false;
      renderModeOptions();
    });
  }

  function syncShellState(ctx) {
    shellCtx = ctx;
    if (!mountContainer) return;

    const teacherOn = isTeacherMode();
    if ($('teacher-toolbar')) $('teacher-toolbar').classList.toggle('hidden', !teacherOn);
    if (!teacherOn) {
      state.showCarriers = false;
      state.revealAll = false;
      state.highlightClues = false;
      if ($('chk-show-carriers')) $('chk-show-carriers').checked = false;
      if ($('chk-reveal-all')) $('chk-reveal-all').checked = false;
    }
    if (!isTeacherRole() && state.caseId === 'custom') {
      state.customEditing = false;
      state.caseId = DATA.cases[0].id;
    }
    if ($('subtab-predict-label')) {
      $('subtab-predict-label').textContent = isTeacherRole() ? '1. Dự đoán & Tự tạo' : '1. Dự đoán';
    }
    renderDiseaseTabs();
    loadCase(state.caseId);
  }

  /* ================= CHALLENGE PROVIDER (SEEDED) ================= */
  function cloneVariantForCase(baseCase, vIdx) {
    if (!baseCase.variants || !baseCase.variants.length) return baseCase;
    const v = baseCase.variants[vIdx % baseCase.variants.length];
    return {
      ...baseCase,
      individuals: v.individuals,
      marriages: v.marriages,
      clueNodes: v.clueNodes,
      expectedChild: v.expectedChild,
      quizzes: v.quizzes || baseCase.quizzes
    };
  }

  function getModeLabel(modeId) {
    const found = DATA.inheritanceModes.find(m => m.id === modeId);
    return found ? found.label : modeId;
  }

  function pick(arr, rng) {
    return arr[Math.floor(rng() * arr.length)];
  }

  function buildQuestionFromVariant(baseCase, vIdx, qKind, rng) {
    const variantCase = cloneVariantForCase(baseCase, vIdx);
    const modeLabel = getModeLabel(variantCase.mode);

    if (qKind === 'mode') {
      return {
        topicId: 'pedigree',
        qKind: 'mode',
        kindLabel: 'Xác định quy luật di truyền',
        timeLimit: 45,
        caseId: baseCase.id,
        caseName: variantCase.name,
        variantIndex: vIdx,
        variantCase,
        highlightId: null,
        prompt: `Quan sát sơ đồ phả hệ của gia đình sau (mẫu #${vIdx + 1}). Quy luật di truyền phù hợp nhất của bệnh/tính trạng này là gì?`,
        inputType: 'choices',
        options: DATA.inheritanceModes.map(m => ({ value: m.id, label: m.short })),
        correctValue: variantCase.mode,
        correctLabel: modeLabel,
        explain: variantCase.modeExplanation
      };
    }

    if (qKind === 'geno') {
      const candidates = variantCase.individuals.filter(ind => !ind.affected);
      const ind = pick(candidates.length ? candidates : variantCase.individuals, rng);
      const sexLabel = ind.sex === 'M' ? 'Nam (□)' : 'Nữ (○)';
      const phenoLabel = ind.affected ? 'bị bệnh' : 'bình thường';
      return {
        topicId: 'pedigree',
        qKind: 'geno',
        kindLabel: 'Dự đoán kiểu gene cá thể',
        timeLimit: 60,
        caseId: baseCase.id,
        caseName: variantCase.name,
        variantIndex: vIdx,
        variantCase,
        highlightId: ind.id,
        prompt: `Biết bệnh do <strong>${modeLabel}</strong> chi phối. Hãy xác định kiểu gene phù hợp nhất của cá thể <strong>${ind.id}</strong> (${sexLabel}, ${phenoLabel}):`,
        inputType: 'choices',
        options: variantCase.genotypeOptions.map(opt => ({ value: opt, label: opt })),
        correctValue: ind.correct,
        correctLabel: ind.correct,
        explain: `Cá thể ${ind.id}: ${ind.hint}`
      };
    }

    if (qKind === 'prob' && variantCase.expectedChild) {
      const ec = variantCase.expectedChild;
      const desiredTypes = ['son_normal', 'daughter_normal', 'son_affected', 'daughter_affected', 'any_affected', 'any_normal'];
      const chosenType = pick(desiredTypes, rng);
      const analysis = ENGINE.analyzeExpectedChild(variantCase, ec.fatherGeno, ec.motherGeno, chosenType);
      if (analysis) {
        return {
          topicId: 'pedigree',
          qKind: 'prob',
          kindLabel: 'Tính xác suất Con dự kiến',
          timeLimit: 75,
          caseId: baseCase.id,
          caseName: variantCase.name,
          variantIndex: vIdx,
          variantCase,
          highlightId: '__EXPECTED__',
          expectedDesiredType: chosenType,
          targetFrac: analysis.targetFrac,
          prompt: `Biết bệnh do <strong>${modeLabel}</strong> quy định. Cặp <strong>${ec.p1} × ${ec.p2}</strong> dự kiến sinh thêm con. Hãy tính xác suất sinh được <strong>"${analysis.phenoTitle}"</strong> (nhập phân số VD <code>1/4</code> hoặc <code>25%</code>):`,
          inputType: 'prob',
          placeholder: 'Nhập phân số (VD: 1/4) hoặc % (VD: 25%)',
          correctValue: analysis.targetFracText,
          correctLabel: analysis.targetFracText,
          explain: `${analysis.genoExplain} • ${analysis.probExplain}`
        };
      }
    }

    if (qKind === 'mcq') {
      const mcqs = (variantCase.quizzes || []).filter(q => q.type === 'mcq');
      if (mcqs.length) {
        const q = pick(mcqs, rng);
        return {
          topicId: 'pedigree',
          qKind: 'mcq',
          kindLabel: 'Trắc nghiệm phân tích phả hệ',
          timeLimit: 50,
          caseId: baseCase.id,
          caseName: variantCase.name,
          variantIndex: vIdx,
          variantCase,
          highlightId: null,
          prompt: q.question,
          inputType: 'choices',
          options: q.options.map((opt, idx) => ({ value: String(idx), label: opt })),
          correctValue: String(q.answer),
          correctLabel: q.options[q.answer],
          explain: q.explanation || q.explain || 'Đối chiếu lại kiểu gene bố mẹ và quy luật di truyền của phả hệ.'
        };
      }
    }

    const tfs = (variantCase.quizzes || []).filter(q => q.type === 'tf');
    if (tfs.length) {
      const tfBlock = pick(tfs, rng);
      if (tfBlock && tfBlock.statements && tfBlock.statements.length) {
        const st = pick(tfBlock.statements, rng);
        return {
          topicId: 'pedigree',
          qKind: 'tf',
          kindLabel: 'Nhận định Đúng / Sai (TN THPT)',
          timeLimit: 45,
          caseId: baseCase.id,
          caseName: variantCase.name,
          variantIndex: vIdx,
          variantCase,
          highlightId: null,
          prompt: `${tfBlock.question}<br><div class="ch-tf-statement">${st.text}</div>`,
          inputType: 'choices',
          options: [{ value: 'true', label: '✅ Đúng' }, { value: 'false', label: '❌ Sai' }],
          correctValue: st.answer ? 'true' : 'false',
          correctLabel: st.answer ? 'Đúng' : 'Sai',
          explain: st.explain
        };
      }
    }

    return buildQuestionFromVariant(baseCase, vIdx, 'mode', rng);
  }

  /* ================= WORKSHEET RENDERER ================= */
  function renderWorksheetExercise(ex, { exerciseNumber, totalExercises, isTeacherKey, incPractice, incQuiz, incInfo }) {
    let c = null;
    if (ex.id === 'custom') {
      if (!state.customSolvedCase) recomputeCustomCase(false);
      c = state.customSolvedCase;
    } else {
      const base = DATA.cases.find(x => x.id === ex.id);
      if (base) c = getMergedCase(base, ex.variantIndex || 0);
    }
    if (!c) return '';

    const svgMarkup = buildCleanWorksheetSvg(c, isTeacherKey);
    const modeObj = DATA.inheritanceModes.find(m => m.id === c.mode);
    const headingTag = totalExercises > 1
      ? `<div style="font-size:1.02rem;font-weight:800;color:#0369a1;margin-bottom:4px">BÀI ${exerciseNumber}: ${escapeHtml(c.name)} ${c.variantLabel ? `(${escapeHtml(c.variantLabel)})` : ''}</div>`
      : '';

    let html = `
      <div class="ws-exercise-block">
        ${headingTag}
        <div class="ws-section" style="margin-top:4px">
          <p style="margin:0 0 6px"><strong>Đề bài:</strong> ${escapeHtml(c.context)}</p>
          <div class="ws-svg-box">
            ${svgMarkup}
            <div style="font-size:12px;color:#334155;margin-top:4px;text-align:center">
              Quy ước: □ Nam bình thường • ○ Nữ bình thường • Tô màu đỏ: Bị bệnh / mang tính trạng nghiên cứu • ◇ Con dự kiến
            </div>
          </div>
        </div>
    `;

    if (incPractice) {
      html += `
        <div class="ws-section">
          <h3>Phần 1: Xác định quy luật di truyền và kiểu gene từng cá thể</h3>
          ${isTeacherKey
            ? `<div class="ws-ans-box"><strong>Quy luật di truyền:</strong> ${escapeHtml(modeObj ? modeObj.label : c.mode)}<br/>${escapeHtml(c.modeExplanation)}</div>`
            : `<p style="margin:4px 0 8px"><em>1.1. Bệnh trên di truyền theo quy luật nào? Giải thích ngắn gọn:</em><br/>........................................................................................................................................</p>`
          }
          <table class="ws-geno-table">
            <thead>
              <tr>
                <th>Cá thể</th>
                <th>Giới tính & Kiểu hình</th>
                <th>${isTeacherKey ? 'Kiểu gene (Đáp án)' : 'Dự đoán kiểu gene'}</th>
                <th>${isTeacherKey ? 'Giải thích suy luận' : 'Ghi chú suy luận'}</th>
              </tr>
            </thead>
            <tbody>
              ${c.individuals.map(ind => `
                <tr>
                  <td><strong>${ind.id}</strong></td>
                  <td>${ind.sex === 'M' ? 'Nam' : 'Nữ'} — ${ind.affected ? 'Bị bệnh' : 'Bình thường'}</td>
                  <td>${isTeacherKey ? `<strong>${escapeHtml(ind.correct)}</strong>` : '....................'}</td>
                  <td>${isTeacherKey ? escapeHtml(ind.hint) : ''}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          ${isTeacherKey && c.walkthrough ? `
            <div class="ws-ans-box">
              <strong>Các bước suy luận mẫu:</strong>
              <ol style="margin:4px 0 0;padding-left:18px">${c.walkthrough.map(w => `<li>${w}</li>`).join('')}</ol>
            </div>
          ` : ''}
        </div>
      `;
    }

    if (incQuiz && c.quizzes && c.quizzes.length > 0) {
      const taggedQs = c.quizzes.map((q, qi) => ({ ...q, id: q.id || `${c.id}_q${qi}` }));
      if (window.APP_EXPORT && window.APP_EXPORT.collectExportedQuestions) {
        window.APP_EXPORT.collectExportedQuestions('pedigree', taggedQs);
      }
      html += `<div class="ws-section">`;
      if (window.APP_TEACHER_BANK && window.APP_TEACHER_BANK.buildQuestionsWorksheetHtml) {
        html += window.APP_TEACHER_BANK.buildQuestionsWorksheetHtml(taggedQs, { isTeacherKey });
      }
      html += `</div>`;
    }

    if (incInfo && c.medicalInfo) {
      html += `
        <div class="ws-section">
          <h3>Phần 3: Hồ sơ y học & Tư vấn di truyền thực tế</h3>
          <p style="margin:3px 0"><strong>• Cơ chế:</strong> ${escapeHtml(c.medicalInfo.mechanism)}</p>
          <p style="margin:3px 0"><strong>• Thực tiễn:</strong> ${escapeHtml(c.medicalInfo.vietnamContext)}</p>
          <p style="margin:3px 0"><strong>• Tư vấn di truyền:</strong> ${escapeHtml(c.medicalInfo.counseling)}</p>
        </div>
      `;
    }

    html += `</div>`;
    return html;
  }

  /* ================= REGISTER MODULE WITH APP_TOPICS ================= */
  TOPICS.register({
    id: 'pedigree',
    status: 'ready',

    mount(containerEl, ctx) {
      mountContainer = containerEl;
      shellCtx = ctx;
      containerEl.innerHTML = buildTemplateHtml();
      bindMountedControls();
      syncShellState(ctx);
      if (window.APP_TEACHER_BANK) {
        window.APP_TEACHER_BANK.refreshCloudForTopic('pedigree').then(() => {
          if (mountContainer && state.activeSubtab === 'quiz') renderQuizzes();
        });
        window.APP_TEACHER_BANK.resolvePendingSetForTopic('pedigree', ctx).then(found => {
          if (found) {
            state.quizSource = found.id;
            if (mountContainer) switchToSubtab('quiz');
          }
        });
      }
      switchToSubtab(state.activeSubtab || 'info');
    },

    unmount() {
      hideMobileGenoSheet();
      clearTimeout(autoCloseGenoTimer);
      state.svgExpanded = false;
      mountContainer = null;
    },

    onEnterChallenge() {
      hideMobileGenoSheet();
    },

    onShellStateChange(ctx) {
      syncShellState(ctx);
    },

    getProgressSummary(STUDENT) {
      const done = STUDENT ? STUDENT.getCompletedByTopic('pedigree').length : 0;
      const total = DATA.cases.reduce((acc, c) => acc + (c.variants ? c.variants.length : 1), 0);
      return {
        label: 'Sơ đồ hoàn thành',
        done,
        total,
        pct: total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0
      };
    },

    getChallengeScopes() {
      return [
        { id: 'all', label: '🎲 Tổng hợp ngẫu nhiên cả 10 bệnh phả hệ' },
        ...DATA.cases.map(c => ({ id: c.id, label: c.shortName }))
      ];
    },

    generateChallengeQuestions(rng, { count = 6, scopeId = 'all' }) {
      const pool = scopeId && scopeId !== 'all'
        ? DATA.cases.filter(c => c.id === scopeId)
        : DATA.cases.slice();
      const activePool = pool.length ? pool : DATA.cases.slice();
      const shuffledCases = window.APP_CHALLENGE ? window.APP_CHALLENGE.shuffle(activePool, rng) : activePool;
      const kindsCycle = ['mode', 'geno', 'prob', 'mcq', 'tf', 'geno', 'prob', 'mcq', 'mode', 'tf'];

      const questions = [];
      for (let i = 0; i < count; i++) {
        const c = shuffledCases[i % shuffledCases.length];
        const maxV = (c.variants && c.variants.length) || 1;
        const vIdx = Math.floor(rng() * maxV);
        const qKind = kindsCycle[i % kindsCycle.length];
        questions.push(buildQuestionFromVariant(c, vIdx, qKind, rng));
      }
      return questions;
    },

    gradeChallengeAnswer(q, userAnswer) {
      if (q.inputType === 'prob') {
        const chk = ENGINE.checkProbabilityAnswer(String(userAnswer), q.targetFrac);
        return {
          isCorrect: chk.validFormat && chk.isCorrect,
          timedOutOrEmpty: false,
          userDisplay: String(userAnswer).trim()
        };
      }
      return null;
    },

    renderChallengeVisual(q) {
      if (!q || !q.variantCase) return '';
      return `
        <div class="section-title-row" style="margin-bottom:8px">
          <strong>Sơ đồ phả hệ tham chiếu</strong>
          <span class="pill">Mẫu #${(q.variantIndex || 0) + 1}</span>
        </div>
        <div class="svg-wrapper">
          ${buildCleanWorksheetSvg(q.variantCase, false, q.highlightId)}
        </div>
      `;
    },

    getExportables() {
      const list = DATA.cases.map(c => ({
        id: c.id,
        label: c.shortName,
        fullName: c.name,
        variantCount: c.variants ? c.variants.length : 1
      }));
      if (state.customTree) {
        list.push({ id: 'custom', label: '🛠️ Phả hệ tự tạo', fullName: 'Phả hệ Tự tạo', variantCount: 1 });
      }
      return list;
    },

    getCurrentExportKey() {
      return `pedigree:${state.caseId || DATA.cases[0].id}`;
    },

    renderWorksheetExercise,

    getGuideHtml() {
      return `
        <ul class="guide-list">
          <li><strong>Hình vuông (□):</strong> Giới tính nam. <strong>Hình tròn (○):</strong> Giới tính nữ.</li>
          <li><strong>Không tô màu:</strong> Không mắc bệnh / tính trạng bình thường. <strong>Tô màu đỏ:</strong> Biểu hiện bệnh đang nghiên cứu.</li>
          <li><strong>Số La Mã (I, II, III...):</strong> Thế hệ từ trên xuống dưới. <strong>Số Ả Rập (1, 2, 3...):</strong> Thứ tự cá thể từ trái sang phải.</li>
          <li><strong>Hình thoi (◇):</strong> Con dự kiến — nhấp vào để chọn kiểu hình mong muốn, dự đoán kiểu gene và tính xác suất.</li>
          <li><strong>Chế độ Giáo viên (Tự tạo SVG):</strong> Chọn <em>🛠️ Tự tạo trên SVG</em> hoặc bấm <em>🛠️ Sửa sơ đồ</em> để chạm sửa giới tính, bệnh/lành, bấm <em>+ Con</em> trực tiếp trên đường hôn nhân.</li>
        </ul>
      `;
    }
  });
})();
