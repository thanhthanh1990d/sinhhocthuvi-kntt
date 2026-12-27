/**
 * Mô-đun Điều phối Luyện tập Thông minh (APP_PRACTICE) & Thống kê Tần suất Câu hỏi (APP_QSTATS):
 * 1. APP_PRACTICE:
 *    - Tùy chọn số lượng câu muốn luyện tập trong 1 phiên (5, 10, 15, 20, 30 hoặc Tất cả)
 *    - Nút "🏁 Kết thúc luyện tập" để dừng bất cứ lúc nào & xem tổng kết
 *    - Ghi nhớ lịch sử câu đã làm theo từng hồ sơ học sinh/GV & chuyên đề
 *    - Tự đề xuất "Làm tiếp câu chưa làm" hoặc "Làm lại từ đầu" khi quay lại
 * 2. APP_QSTATS:
 *    - Thống kê tần suất sử dụng từng câu hỏi (Luyện tập / Thi-Thử thách / Xuất Word-PDF)
 *    - Gom lô đồng bộ lên Cloud theo từng Giáo viên (hub_qstats/{teacherUid}__{topicId})
 *    - Giao diện cho tất cả Giáo viên xem câu dùng ít / chưa dùng / dùng nhiều & xuất nhanh câu ít dùng
 */
(function () {
  const HISTORY_KEY = 'sh12_hub_practice_history_v1';
  const QSTATS_KEY = 'sh12_hub_qstats_v1';

  const $ = id => document.getElementById(id);

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getProfileKey() {
    const p = window.APP_STUDENT ? window.APP_STUDENT.getActiveProfile() : null;
    return (p && p.id) ? p.id : '__guest__';
  }

  function safeLoad(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function safeSave(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {}
  }

  /* ============================================================================
   * PART 1: SMART PRACTICE SESSION MANAGER (APP_PRACTICE)
   * ========================================================================== */
  let historyStore = safeLoad(HISTORY_KEY, {});
  const runtimeSessions = {}; // bucketKey -> { limit, mode, pickedIds, finished, startedAt, initialSeenCount }
  let activePracticeTimerId = null;

  function fmtPracticeClock(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }

  function formatPracticeChip(q, idx, st) {
    const num = idx + 1;
    if (!st) return { cls: '', label: `${num}: —`, title: `Câu ${num}: Chưa làm` };
    if (q.type === 'tf') {
      const total = (q.statements || []).length || 4;
      let code = '';
      let done = 0;
      let right = 0;
      for (let si = 0; si < total; si++) {
        const sObj = st[`s_${si}`];
        if (sObj) {
          done++;
          if (sObj.isCorrect) right++;
          code += sObj.chosen ? 'Đ' : 'S';
        } else {
          code += '-';
        }
      }
      if (!done) return { cls: '', label: `${num}: —`, title: `Câu ${num}: Chưa làm` };
      const cls = done < total ? 'partial' : (right === total ? 'correct' : (right > 0 ? 'partial' : 'wrong'));
      return { cls, label: `${num}: ${code}`, title: `Câu ${num} (Đ/S): ${code}` };
    }
    if (q.type === 'mcq' && typeof st.chosen === 'number') {
      const ch = String.fromCharCode(65 + st.chosen);
      const cls = st.checked ? (st.isCorrect ? 'correct' : 'wrong') : 'answered';
      return { cls, label: `${num}: ${ch}`, title: `Câu ${num}: Chọn ${ch}` };
    }
    if (st.checked || st.chosen !== undefined) {
      const raw = st.chosen !== undefined ? String(st.chosen).trim() : '';
      const val = raw ? (raw.length > 5 ? `${raw.slice(0, 5)}…` : raw) : '✓';
      const cls = st.checked ? (st.isCorrect ? 'correct' : 'wrong') : 'answered';
      return { cls, label: `${num}: ${val}`, title: `Câu ${num}: ${raw || 'Đã làm'}` };
    }
    return { cls: '', label: `${num}: —`, title: `Câu ${num}: Chưa làm` };
  }

  function getBucketKey(topicId, scopeKey = 'all') {
    return `${getProfileKey()}::${topicId}::${scopeKey || 'all'}`;
  }

  function getHistoryBucket(topicId, scopeKey = 'all') {
    const bk = getBucketKey(topicId, scopeKey);
    if (!historyStore[bk] || typeof historyStore[bk] !== 'object') {
      historyStore[bk] = { seenIds: [], correctIds: [], wrongIds: [], updatedMs: Date.now() };
    }
    const b = historyStore[bk];
    if (!Array.isArray(b.seenIds)) b.seenIds = [];
    if (!Array.isArray(b.correctIds)) b.correctIds = [];
    if (!Array.isArray(b.wrongIds)) b.wrongIds = [];
    return b;
  }

  function getSession(topicId, scopeKey = 'all') {
    const bk = getBucketKey(topicId, scopeKey);
    if (!runtimeSessions[bk]) {
      runtimeSessions[bk] = {
        limit: 30,          // mặc định 30 câu mỗi lượt luyện tập để học sinh thuận tiện ôn luyện
        mode: 'unseen',     // 'unseen' | 'wrong' | 'all'
        pickedIds: null,    // mảng ID cố định trong phiên hiện tại
        finished: false,
        startedAt: null     // chỉ bắt đầu đếm giờ khi người dùng chọn đáp án đầu tiên
      };
    }
    return runtimeSessions[bk];
  }

  function startPracticeClockIfNeeded(topicId, scopeKey) {
    const sess = getSession(topicId, scopeKey);
    if (sess.finished || sess.startedAt) return;
    sess.startedAt = Date.now();
    const pId = `ps_${topicId}`;
    const el = $(`${pId}-clock`);
    if (el && !activePracticeTimerId) {
      const tick = () => {
        const curEl = $(`${pId}-clock`);
        if (!curEl || !document.body.contains(curEl) || sess.finished || !sess.startedAt) {
          clearInterval(activePracticeTimerId);
          activePracticeTimerId = null;
          return;
        }
        curEl.textContent = `⏱️ ${fmtPracticeClock((Date.now() - sess.startedAt) / 1000)}`;
      };
      activePracticeTimerId = setInterval(tick, 1000);
    }
  }

  function markAttempt(topicId, scopeKey, qId, isCorrect) {
    if (!qId) return;
    startPracticeClockIfNeeded(topicId, scopeKey);
    const b = getHistoryBucket(topicId, scopeKey);
    if (!b.seenIds.includes(qId)) b.seenIds.push(qId);
    if (isCorrect) {
      if (!b.correctIds.includes(qId)) b.correctIds.push(qId);
      b.wrongIds = b.wrongIds.filter(x => x !== qId);
    } else {
      if (!b.correctIds.includes(qId) && !b.wrongIds.includes(qId)) {
        b.wrongIds.push(qId);
      }
    }
    b.updatedMs = Date.now();
    safeSave(HISTORY_KEY, historyStore);

    if (window.APP_QSTATS) {
      window.APP_QSTATS.recordUsage(topicId, [qId], 'practice');
    }
  }

  function buildSessionList(topicId, scopeKey, fullFilteredList) {
    const hist = getHistoryBucket(topicId, scopeKey);
    const sess = getSession(topicId, scopeKey);
    const byId = new Map((fullFilteredList || []).map(q => [q.id, q]));

    if (Array.isArray(sess.pickedIds) && sess.pickedIds.length) {
      const preserved = sess.pickedIds.map(id => byId.get(id)).filter(Boolean);
      if (preserved.length) {
        return {
          items: preserved,
          totalPool: fullFilteredList.length,
          seenCount: fullFilteredList.filter(q => hist.seenIds.includes(q.id)).length,
          unseenCount: fullFilteredList.filter(q => !hist.seenIds.includes(q.id)).length,
          wrongCount: fullFilteredList.filter(q => hist.wrongIds.includes(q.id)).length,
          session: sess
        };
      }
    }

    const lim = Number(sess.limit) || 0; // 0 = all
    let ordered = [];
    if (sess.mode === 'wrong') {
      const wrongs = fullFilteredList.filter(q => hist.wrongIds.includes(q.id));
      const others = fullFilteredList.filter(q => !hist.wrongIds.includes(q.id));
      ordered = [...wrongs, ...others];
    } else if (sess.mode === 'unseen') {
      const unseen = fullFilteredList.filter(q => !hist.seenIds.includes(q.id));
      const seen = fullFilteredList.filter(q => hist.seenIds.includes(q.id));
      ordered = unseen.length ? unseen : seen;
    } else {
      ordered = fullFilteredList.slice();
    }

    const picked = (lim > 0 && ordered.length > lim) ? ordered.slice(0, lim) : ordered;
    sess.pickedIds = picked.map(q => q.id);
    sess.finished = false;
    sess.startedAt = null;

    return {
      items: picked,
      totalPool: fullFilteredList.length,
      seenCount: fullFilteredList.filter(q => hist.seenIds.includes(q.id)).length,
      unseenCount: fullFilteredList.filter(q => !hist.seenIds.includes(q.id)).length,
      wrongCount: fullFilteredList.filter(q => hist.wrongIds.includes(q.id)).length,
      session: sess
    };
  }

  function startNextUnseenBatch(topicId, scopeKey, clearAnswersFn) {
    const sess = getSession(topicId, scopeKey);
    sess.mode = 'unseen';
    sess.pickedIds = null;
    sess.finished = false;
    sess.startedAt = null;
    if (typeof clearAnswersFn === 'function') clearAnswersFn();
  }

  function restartFromScratch(topicId, scopeKey, fullFilteredList, clearAnswersFn) {
    const b = getHistoryBucket(topicId, scopeKey);
    const idSet = new Set((fullFilteredList || []).map(q => q.id));
    b.seenIds = b.seenIds.filter(id => !idSet.has(id));
    b.correctIds = b.correctIds.filter(id => !idSet.has(id));
    b.wrongIds = b.wrongIds.filter(id => !idSet.has(id));
    b.updatedMs = Date.now();
    safeSave(HISTORY_KEY, historyStore);

    const sess = getSession(topicId, scopeKey);
    sess.mode = 'all';
    sess.pickedIds = null;
    sess.finished = false;
    sess.startedAt = null;
    if (typeof clearAnswersFn === 'function') clearAnswersFn();
  }

  function finishSession(topicId, scopeKey) {
    const sess = getSession(topicId, scopeKey);
    sess.finished = true;
  }

  function renderSessionBarHtml({ topicId, scopeKey = 'all', fullList = [], sessionInfo, answerStateMap = {} }) {
    const info = sessionInfo || buildSessionList(topicId, scopeKey, fullList);
    const sess = info.session;
    const totalPool = info.totalPool;
    const items = info.items;

    const answeredInBatch = items.filter(q => {
      const st = answerStateMap[q.id];
      if (!st) return false;
      if (q.type === 'tf') return (q.statements || []).some((_, si) => Boolean(st[`s_${si}`]));
      return Boolean(st.checked || st.chosen !== undefined);
    }).length;

    const correctInBatch = items.filter(q => {
      const st = answerStateMap[q.id];
      if (!st) return false;
      if (q.type === 'tf') return (q.statements || []).every((_, si) => st[`s_${si}`] && st[`s_${si}`].isCorrect);
      return Boolean(st.isCorrect);
    }).length;

    const pId = `ps_${topicId}`;
    const showReturnBanner = info.seenCount > 0 && info.unseenCount > 0 && !sess.finished && answeredInBatch === 0;

    return `
      <div class="section-box" style="background:#f0fdf4;border-color:#86efac;margin-bottom:12px">
        ${showReturnBanner ? `
          <div class="feedback-box info" style="margin:0 0 10px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
            <span>👋 Chào mừng quay lại! Kho này có <strong>${totalPool} câu</strong>: bạn đã làm <strong>${info.seenCount} câu</strong> (còn <strong>${info.unseenCount} câu chưa làm</strong>).</span>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" id="${pId}-resume-unseen" class="small-btn primary-outline">▶️ Làm tiếp câu chưa làm (${info.unseenCount})</button>
              <button type="button" id="${pId}-restart-all" class="small-btn">🔄 Làm lại từ đầu</button>
            </div>
          </div>
        ` : ''}

        ${sess.finished ? `
          <div class="feedback-box success" style="margin:0">
            <div class="section-title-row" style="margin-bottom:6px">
              <strong style="font-size:1rem">🏁 Đã kết thúc lượt luyện tập!</strong>
              <span class="badge green">Đúng ${correctInBatch}/${items.length} câu trong lượt này</span>
            </div>
            <div style="font-size:0.86rem;margin-bottom:10px">
              • Tổng tiến độ kho hiện tại: Đã làm <strong>${info.seenCount}/${totalPool} câu</strong> • Còn lại chưa làm: <strong>${info.unseenCount} câu</strong>${info.wrongCount ? ` • Cần ôn lại: <strong>${info.wrongCount} câu từng sai</strong>` : ''}.
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              ${info.unseenCount > 0 ? `<button type="button" id="${pId}-next-batch" class="ctrl-btn export-primary">🚀 Luyện tiếp ${Math.min(Number(sess.limit) || 30, info.unseenCount)} câu chưa làm</button>` : ''}
              ${info.wrongCount > 0 ? `<button type="button" id="${pId}-retry-wrong" class="small-btn accent-outline">🎯 Ôn lại ${info.wrongCount} câu từng sai</button>` : ''}
              <button type="button" id="${pId}-restart-all-done" class="small-btn">🔄 Làm lại từ đầu (${totalPool} câu)</button>
              <button type="button" id="${pId}-continue-view" class="small-btn">👀 Xem lại bài vừa làm</button>
            </div>
          </div>
        ` : `
          <div class="ps-live-bar">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <span id="${pId}-clock" class="ps-clock-pill" title="Đồng hồ tự đếm khi bạn chọn đáp án đầu tiên">⏱️ ${sess.startedAt ? fmtPracticeClock((Date.now() - sess.startedAt) / 1000) : '00:00'}</span>
              <span style="font-size:0.8rem;color:#0369a1;font-weight:700">Đã làm ${answeredInBatch}/${items.length}</span>
            </div>
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
              <button type="button" id="${pId}-toggle-pal" class="small-btn primary-outline" style="min-height:32px;padding:3px 9px;font-size:0.78rem" aria-expanded="false">📋 Đáp án</button>
              <button type="button" id="${pId}-finish" class="small-btn danger-outline" style="min-height:32px;padding:3px 9px;font-size:0.78rem">🏁 Kết thúc</button>
            </div>
            <div id="${pId}-palette" class="ps-palette-drawer hidden">
              <div class="ps-palette-grid">
                ${items.map((q, idx) => {
                  const ci = formatPracticeChip(q, idx, answerStateMap[q.id]);
                  return `<button type="button" class="ps-palette-chip ${ci.cls}" data-ps-jump-q="${escapeHtml(q.id)}" data-ps-jump-idx="${idx}" title="${escapeHtml(ci.title)}">${escapeHtml(ci.label)}</button>`;
                }).join('')}
              </div>
            </div>
          </div>
          <details class="prac-cfg-details" style="margin:0;border:none;background:transparent;padding:0">
            <summary>
              <span>⚙️ Cấu trúc đề &amp; Số câu (Đang hiện ${items.length}/${totalPool} câu)</span>
              <span class="badge blue">Tùy chỉnh ▾</span>
            </summary>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding-top:6px">
              <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:0.85rem">
                <label style="display:inline-flex;align-items:center;gap:5px">
                  <strong>🎯 Số câu mỗi lượt:</strong>
                  <select id="${pId}-limit" class="compact-select">
                    ${[5, 10, 15, 20, 30].map(n => `<option value="${n}" ${Number(sess.limit) === n ? 'selected' : ''}>${n} câu</option>`).join('')}
                    <option value="0" ${Number(sess.limit) === 0 ? 'selected' : ''}>Tất cả (${totalPool} câu)</option>
                  </select>
                </label>
                <label style="display:inline-flex;align-items:center;gap:5px">
                  <strong>Bộ chọn:</strong>
                  <select id="${pId}-mode" class="compact-select">
                    <option value="unseen" ${sess.mode === 'unseen' ? 'selected' : ''}>✨ Ưu tiên chưa làm (${info.unseenCount} câu mới)</option>
                    ${info.wrongCount > 0 ? `<option value="wrong" ${sess.mode === 'wrong' ? 'selected' : ''}>🎯 Ôn câu từng sai (${info.wrongCount})</option>` : ''}
                    <option value="all" ${sess.mode === 'all' ? 'selected' : ''}>📚 Tất cả theo thứ tự</option>
                  </select>
                </label>
                <span class="pill">Đã làm: ${info.seenCount}/${totalPool}</span>
              </div>
            </div>
          </details>
        `}
      </div>
    `;
  }

  function renderSessionFooterHtml({ topicId, sessionInfo }) {
    if (!sessionInfo || sessionInfo.session.finished) return '';
    const pId = `ps_${topicId}`;
    return `
      <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;margin-top:14px;padding-top:12px;border-top:1px dashed #cbd5e1">
        <button type="button" id="${pId}-finish-bottom" class="ctrl-btn export-primary">🏁 Kết thúc lượt luyện tập (${sessionInfo.items.length} câu)</button>
      </div>
    `;
  }

  function bindSessionBar({ topicId, scopeKey = 'all', fullList = [], onRerender, onClearAnswers }) {
    const pId = `ps_${topicId}`;
    const sess = getSession(topicId, scopeKey);

    if (activePracticeTimerId) {
      clearInterval(activePracticeTimerId);
      activePracticeTimerId = null;
    }
    const clockEl = $(`${pId}-clock`);
    if (clockEl && !sess.finished && sess.startedAt) {
      const tick = () => {
        const el = $(`${pId}-clock`);
        if (!el || !document.body.contains(el) || sess.finished || !sess.startedAt) {
          clearInterval(activePracticeTimerId);
          activePracticeTimerId = null;
          return;
        }
        el.textContent = `⏱️ ${fmtPracticeClock((Date.now() - sess.startedAt) / 1000)}`;
      };
      activePracticeTimerId = setInterval(tick, 1000);
    }

    const palBtn = $(`${pId}-toggle-pal`);
    const palBox = $(`${pId}-palette`);
    if (palBtn && palBox) {
      palBtn.onclick = () => {
        const closed = palBox.classList.toggle('hidden');
        palBtn.setAttribute('aria-expanded', closed ? 'false' : 'true');
      };
      palBox.querySelectorAll('[data-ps-jump-q]').forEach(btn => {
        btn.onclick = () => {
          const qid = btn.dataset.psJumpQ;
          const idx = Number(btn.dataset.psJumpIdx);
          const cards = document.querySelectorAll('.hk1-q-card, .prac-q-card, [data-qid]');
          let target = document.getElementById(`q-${qid}`) || document.querySelector(`[data-qid="${qid}"]`);
          if (!target && cards[idx]) target = cards[idx];
          if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'center' });
            palBox.classList.add('hidden');
            palBtn.setAttribute('aria-expanded', 'false');
          }
        };
      });
    }

    if ($(`${pId}-limit`)) {
      $(`${pId}-limit`).onchange = e => {
        sess.limit = Number(e.target.value) || 0;
        sess.pickedIds = null;
        sess.finished = false;
        sess.startedAt = null;
        if (typeof onRerender === 'function') onRerender();
      };
    }

    if ($(`${pId}-mode`)) {
      $(`${pId}-mode`).onchange = e => {
        sess.mode = e.target.value || 'unseen';
        sess.pickedIds = null;
        sess.finished = false;
        sess.startedAt = null;
        if (typeof onRerender === 'function') onRerender();
      };
    }

    const doFinish = () => {
      finishSession(topicId, scopeKey);
      if (typeof onRerender === 'function') onRerender();
    };
    if ($(`${pId}-finish`)) $(`${pId}-finish`).onclick = doFinish;
    if ($(`${pId}-finish-bottom`)) $(`${pId}-finish-bottom`).onclick = doFinish;

    if ($(`${pId}-resume-unseen`)) {
      $(`${pId}-resume-unseen`).onclick = () => {
        startNextUnseenBatch(topicId, scopeKey, onClearAnswers);
        if (typeof onRerender === 'function') onRerender();
      };
    }
    if ($(`${pId}-next-batch`)) {
      $(`${pId}-next-batch`).onclick = () => {
        startNextUnseenBatch(topicId, scopeKey, onClearAnswers);
        if (typeof onRerender === 'function') onRerender();
      };
    }
    if ($(`${pId}-retry-wrong`)) {
      $(`${pId}-retry-wrong`).onclick = () => {
        sess.mode = 'wrong';
        sess.pickedIds = null;
        sess.finished = false;
        if (typeof onClearAnswers === 'function') onClearAnswers();
        if (typeof onRerender === 'function') onRerender();
      };
    }
    const doRestart = () => {
      restartFromScratch(topicId, scopeKey, fullList, onClearAnswers);
      if (typeof onRerender === 'function') onRerender();
    };
    if ($(`${pId}-restart-all`)) $(`${pId}-restart-all`).onclick = doRestart;
    if ($(`${pId}-restart-all-done`)) $(`${pId}-restart-all-done`).onclick = doRestart;

    if ($(`${pId}-continue-view`)) {
      $(`${pId}-continue-view`).onclick = () => {
        sess.finished = false;
        if (typeof onRerender === 'function') onRerender();
      };
    }
  }

  function renderKnowledgeCardsHtml(cards, heading = '📚 Tổng hợp Kiến thức trọng tâm & Chuyên sâu (KNTT)') {
    if (!Array.isArray(cards) || !cards.length) return '';
    return `
      <div class="section-box" style="margin-top:12px">
        <div class="section-title-row" style="margin-bottom:8px;flex-wrap:wrap;gap:6px">
          <h3 style="margin:0">${escapeHtml(heading)}</h3>
          <span class="badge blue">${cards.length} chủ điểm trọng tâm</span>
        </div>
        ${window.APP_PB_BRIDGE && window.APP_PB_BRIDGE.renderLinksHtml ? window.APP_PB_BRIDGE.renderLinksHtml(heading) : ''}
        <div class="info-grid">
          ${cards.map(card => `
            <div class="section-box" style="margin:0;background:#f8fafc">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;margin-bottom:6px">
                <strong style="color:#0f172a">${escapeHtml(card.title || '')}</strong>
                ${card.badge ? `<span class="badge green" style="flex-shrink:0">${escapeHtml(card.badge)}</span>` : ''}
              </div>
              <ul class="guide-list" style="margin:0;padding-left:18px;font-size:0.86rem">
                ${(card.points || []).map(pt => `<li style="margin-bottom:4px">${pt}</li>`).join('')}
              </ul>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  /* ============================================================================
   * PART 2: QUESTION USAGE FREQUENCY TRACKER FOR ALL TEACHERS (APP_QSTATS)
   * ========================================================================== */
  let qStatsStore = safeLoad(QSTATS_KEY, {}); // qId -> { id, topicId, stem, p, e, x, t, lastMs }
  const pendingCloudTopics = new Set();
  let qFlushTimer = null;

  function registerCatalogQuestions(topicId, questions) {
    if (!topicId || !Array.isArray(questions)) return;
    let changed = false;
    questions.forEach(q => {
      if (!q || !q.id) return;
      const key = `${topicId}::${q.id}`;
      const stem = String(q.question || q.prompt || '').replace(/<[^>]+>/g, ' ').trim().slice(0, 120);
      if (!qStatsStore[key]) {
        qStatsStore[key] = { id: q.id, topicId, stem, p: 0, e: 0, x: 0, t: 0, lastMs: 0 };
        changed = true;
      } else if (stem && !qStatsStore[key].stem) {
        qStatsStore[key].stem = stem;
        changed = true;
      }
    });
    if (changed) safeSave(QSTATS_KEY, qStatsStore);
  }

  function recordUsage(topicId, questionIdsOrObjs, mode = 'practice') {
    if (!topicId || !Array.isArray(questionIdsOrObjs) || !questionIdsOrObjs.length) return;
    const field = mode === 'exam' ? 'e' : (mode === 'export' ? 'x' : 'p');
    const now = Date.now();
    questionIdsOrObjs.forEach(item => {
      const qId = typeof item === 'string' ? item : (item && item.id);
      if (!qId) return;
      const key = `${topicId}::${qId}`;
      const stem = typeof item === 'object' && item
        ? String(item.question || item.prompt || '').replace(/<[^>]+>/g, ' ').trim().slice(0, 120)
        : '';
      if (!qStatsStore[key]) {
        qStatsStore[key] = { id: qId, topicId, stem, p: 0, e: 0, x: 0, t: 0, lastMs: 0 };
      }
      if (stem && !qStatsStore[key].stem) qStatsStore[key].stem = stem;
      qStatsStore[key][field] = (qStatsStore[key][field] || 0) + 1;
      qStatsStore[key].t = (qStatsStore[key].p || 0) + (qStatsStore[key].e || 0) + (qStatsStore[key].x || 0);
      qStatsStore[key].lastMs = now;
    });
    safeSave(QSTATS_KEY, qStatsStore);
    pendingCloudTopics.add(topicId);
    scheduleCloudFlush();
  }

  function scheduleCloudFlush() {
    if (qFlushTimer) return;
    qFlushTimer = setTimeout(() => {
      qFlushTimer = null;
      flushCloudQStats();
    }, 25000);
  }

  async function flushCloudQStats() {
    const CLOUD = window.APP_CLOUD;
    if (!CLOUD || !CLOUD.isReady() || !pendingCloudTopics.size) return;
    const topics = Array.from(pendingCloudTopics);
    pendingCloudTopics.clear();
    if (typeof CLOUD.syncTopicQuestionStats === 'function') {
      for (const tid of topics) {
        const items = {};
        Object.values(qStatsStore).forEach(entry => {
          if (entry.topicId === tid && entry.t > 0) {
            items[entry.id] = { p: entry.p, e: entry.e, x: entry.x, t: entry.t, l: entry.lastMs, s: entry.stem || '' };
          }
        });
        if (Object.keys(items).length) {
          await CLOUD.syncTopicQuestionStats(tid, items);
        }
      }
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushCloudQStats();
  });

  function collectFullCatalogForTopic(topicId) {
    const out = [];
    const seen = new Set();
    const pushList = (tid, arr) => {
      (arr || []).forEach(q => {
        if (!q || !q.id) return;
        const k = `${tid}::${q.id}`;
        if (seen.has(k)) return;
        seen.add(k);
        out.push({ topicId: tid, q });
      });
    };

    if ((topicId === 'all' || topicId === 'molecular') && window.MOLECULAR_DATA) pushList('molecular', window.MOLECULAR_DATA.QUIZZES);
    if ((topicId === 'all' || topicId === 'inheritance') && window.INHERITANCE_DATA) pushList('inheritance', window.INHERITANCE_DATA.QUIZZES);
    if ((topicId === 'all' || topicId === 'population') && window.POPULATION_DATA) pushList('population', window.POPULATION_DATA.QUIZZES);
    if ((topicId === 'all' || topicId === 'evolution') && window.EVOLUTION_DATA) pushList('evolution', window.EVOLUTION_DATA.QUIZZES);
    if ((topicId === 'all' || topicId === 'ecology') && window.ECOLOGY_DATA) pushList('ecology', window.ECOLOGY_DATA.QUIZZES);
    if ((topicId === 'all' || topicId === 'pedigree') && window.PEDIGREE_DATA) {
      (window.PEDIGREE_DATA.cases || []).forEach(c => {
        (c.quizzes || []).forEach((q, idx) => pushList('pedigree', [{ ...q, id: q.id || `${c.id}_q${idx}` }]));
      });
      if (Array.isArray(window.PEDIGREE_DATA.EXTRA_QUIZZES)) {
        pushList('pedigree', window.PEDIGREE_DATA.EXTRA_QUIZZES);
      }
    }
    if (topicId === 'all' || topicId === 'review-hk1') {
      [window.HK1_BANK, window.HK1_BANK_10, window.HK1_BANK_11].forEach(b => {
        if (!b) return;
        const list1 = (b.mcq || b.MCQ || []).map(q => ({ ...q, type: q.type || 'mcq' }));
        const list2 = (b.tf || b.TF || []).map(q => ({ ...q, type: q.type || 'tf' }));
        const list3 = (b.short || b.SHORT || []).map(q => ({ ...q, type: q.type || 'short' }));
        pushList('review-hk1', [...list1, ...list2, ...list3]);
      });
    }
    return out;
  }

  function getMergedReport(topicId = 'all', cloudRows = []) {
    const catalog = collectFullCatalogForTopic(topicId);
    const cloudByKey = new Map();
    (cloudRows || []).forEach(row => {
      const tid = row.topicId;
      const map = row.counts || {};
      Object.entries(map).forEach(([qId, c]) => {
        cloudByKey.set(`${tid}::${qId}`, c);
      });
    });

    const rows = [];
    const seenKeys = new Set();

    catalog.forEach(({ topicId: tid, q }) => {
      const k = `${tid}::${q.id}`;
      seenKeys.add(k);
      const loc = qStatsStore[k] || { p: 0, e: 0, x: 0, t: 0, lastMs: 0 };
      const cld = cloudByKey.get(k) || { p: 0, e: 0, x: 0, t: 0, l: 0 };
      const p = Math.max(loc.p || 0, cld.p || 0);
      const e = Math.max(loc.e || 0, cld.e || 0);
      const x = Math.max(loc.x || 0, cld.x || 0);
      const total = p + e + x;
      rows.push({
        key: k,
        id: q.id,
        topicId: tid,
        stem: String(q.question || q.prompt || '').replace(/<[^>]+>/g, ' ').trim(),
        type: q.type || 'mcq',
        qObj: q,
        p, e, x, total,
        lastMs: Math.max(loc.lastMs || 0, cld.l || 0)
      });
    });

    // Bổ sung câu hỏi tự nạp có lượt dùng nhưng không nằm trong catalog chuẩn
    Object.values(qStatsStore).forEach(loc => {
      if (topicId !== 'all' && loc.topicId !== topicId) return;
      const k = `${loc.topicId}::${loc.id}`;
      if (seenKeys.has(k)) return;
      rows.push({
        key: k,
        id: loc.id,
        topicId: loc.topicId,
        stem: loc.stem || loc.id,
        type: 'custom',
        qObj: null,
        p: loc.p || 0,
        e: loc.e || 0,
        x: loc.x || 0,
        total: loc.t || 0,
        lastMs: loc.lastMs || 0
      });
    });

    return rows;
  }

  function renderTeacherQStatsPanel(containerEl, initialTopicId = 'all') {
    if (!containerEl) return;
    const TOPICS = window.APP_TOPICS;
    const CLOUD = window.APP_CLOUD;
    const st = {
      topicId: initialTopicId || 'all',
      sortBy: 'least', // 'least' | 'most'
      cloudRows: [],
      loadedCloud: false
    };

    const topicOptions = [
      { id: 'all', title: 'Tất cả 7 Chuyên đề' },
      ...(TOPICS ? TOPICS.listRoadmap().map(t => ({ id: t.id, title: `Chuyên đề ${t.order}: ${t.title}` })) : [])
    ];

    const renderView = () => {
      const rows = getMergedReport(st.topicId, st.cloudRows);
      rows.sort((a, b) => st.sortBy === 'least' ? ((a.total - b.total) || a.id.localeCompare(b.id)) : ((b.total - a.total) || a.id.localeCompare(b.id)));
      const unusedCount = rows.filter(r => r.total === 0).length;
      const lowCount = rows.filter(r => r.total >= 1 && r.total <= 2).length;
      const highCount = rows.filter(r => r.total >= 5).length;
      const maxTotal = rows.reduce((m, r) => Math.max(m, r.total), 1);
      const shown = rows.slice(0, 120);

      containerEl.innerHTML = `
        <div class="section-box">
          <div class="section-title-row">
            <div>
              <strong>📈 Thống kê Tần suất Sử dụng Câu hỏi (Tránh bỏ sót câu)</strong>
              <div class="helper-text" style="margin:2px 0 0">Theo dõi số lượt mỗi câu xuất hiện khi GV xuất đề Word/PDF và khi học sinh lớp mình luyện tập/thi thử.</div>
            </div>
            <button type="button" id="qs-sync-cloud" class="small-btn primary-outline">☁️ Đồng bộ từ Cloud</button>
          </div>

          <div class="admin-form-grid" style="margin:8px 0">
            <label class="export-field">
              <span>Chuyên đề:</span>
              <select id="qs-topic-sel" class="compact-select">
                ${topicOptions.map(t => `<option value="${escapeHtml(t.id)}" ${st.topicId === t.id ? 'selected' : ''}>${escapeHtml(t.title)}</option>`).join('')}
              </select>
            </label>
            <label class="export-field">
              <span>Thứ tự ưu tiên:</span>
              <select id="qs-sort-sel" class="compact-select">
                <option value="least" ${st.sortBy === 'least' ? 'selected' : ''}>⚪ Ít dùng / Chưa dùng nhất lên đầu (Nên ra đề)</option>
                <option value="most" ${st.sortBy === 'most' ? 'selected' : ''}>🔴 Dùng nhiều nhất lên đầu (Nên giãn bớt)</option>
              </select>
            </label>
          </div>

          <div class="kpi-grid" style="margin-bottom:10px">
            <div class="kpi-card">
              <div class="kpi-label">Tổng câu đang theo dõi</div>
              <div class="kpi-val">${rows.length}</div>
              <div class="kpi-sub">Đang hiện tối đa ${shown.length} câu đầu bảng</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">⚪ Chưa dùng (0 lượt)</div>
              <div class="kpi-val">${unusedCount}</div>
              <div class="kpi-sub">Ít dùng (1–2 lượt): ${lowCount} câu</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">🔴 Dùng nhiều (≥ 5 lượt)</div>
              <div class="kpi-val">${highCount}</div>
              <div class="kpi-sub">${st.loadedCloud ? 'Đã gộp dữ liệu Cloud' : 'Dữ liệu máy hiện tại'}</div>
            </div>
          </div>

          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
            <button type="button" id="qs-export-least15" class="ctrl-btn export-primary">🖨️ Xuất 15 câu ít dùng nhất (Word / PDF)</button>
          </div>

          <div class="admin-table-wrap" style="max-height:360px;overflow-y:auto">
            <table class="ws-geno-table">
              <thead>
                <tr>
                  <th>Mã / Nội dung câu hỏi</th>
                  <th style="width:70px;text-align:center">Luyện</th>
                  <th style="width:70px;text-align:center">Thi</th>
                  <th style="width:75px;text-align:center">In Đề</th>
                  <th style="width:110px">Tổng lượt</th>
                </tr>
              </thead>
              <tbody>
                ${shown.map(r => {
                  const pct = Math.min(100, Math.round((r.total / Math.max(1, maxTotal)) * 100));
                  const barColor = r.total === 0 ? '#94a3b8' : (r.total >= 5 ? '#dc2626' : '#16a34a');
                  return `
                    <tr>
                      <td>
                        <div style="font-size:0.76rem;color:#64748b"><code>${escapeHtml(r.id)}</code> • ${escapeHtml(r.topicId)}</div>
                        <div style="font-size:0.83rem">${escapeHtml(r.stem.slice(0, 95))}${r.stem.length > 95 ? '...' : ''}</div>
                      </td>
                      <td style="text-align:center">${r.p}</td>
                      <td style="text-align:center">${r.e}</td>
                      <td style="text-align:center">${r.x}</td>
                      <td>
                        <strong style="color:${barColor}">${r.total} lượt</strong>
                        <div style="height:5px;background:#e2e8f0;border-radius:4px;margin-top:3px;overflow:hidden">
                          <div style="width:${pct}%;height:100%;background:${barColor}"></div>
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      $('qs-topic-sel').onchange = e => { st.topicId = e.target.value; renderView(); };
      $('qs-sort-sel').onchange = e => { st.sortBy = e.target.value; renderView(); };

      $('qs-sync-cloud').onclick = async () => {
        if (!CLOUD || !CLOUD.isReady() || !CLOUD.fetchTopicQuestionStats) {
          alert('Vui lòng kết nối Firebase và đăng nhập tài khoản Giáo viên.');
          return;
        }
        $('qs-sync-cloud').textContent = '⏳ Đang tải...';
        await flushCloudQStats();
        const res = await CLOUD.fetchTopicQuestionStats();
        $('qs-sync-cloud').textContent = '☁️ Đồng bộ từ Cloud';
        if (res.ok) {
          st.cloudRows = res.items || [];
          st.loadedCloud = true;
          renderView();
        } else {
          alert(`❌ ${res.error || 'Chưa tải được thống kê Cloud'}`);
        }
      };

      $('qs-export-least15').onclick = () => {
        if (!window.APP_EXPORT || !window.APP_TEACHER_BANK) return;
        const leastRows = getMergedReport(st.topicId, st.cloudRows)
          .filter(r => r.qObj)
          .sort((a, b) => (a.total - b.total) || a.id.localeCompare(b.id))
          .slice(0, 15);
        if (!leastRows.length) return;
        const qs = leastRows.map(r => r.qObj);
        leastRows.forEach(r => recordUsage(r.topicId, [r.qObj], 'export'));
        window.APP_EXPORT.openDirectSheet({
          title: 'ĐỀ BỔ SUNG TỪ CÁC CÂU HỎI ÍT SỬ DỤNG NHẤT',
          subtitle: `${qs.length} câu được chọn lọc tự động để cân đối nguồn bài tập`,
          fileBaseName: `de-can-doi-${st.topicId}`,
          renderBody: isTeacherKey => window.APP_TEACHER_BANK.buildQuestionsWorksheetHtml(qs, {
            isTeacherKey,
            showHeaderMeta: true,
            subtitle: `Ưu tiên các câu hỏi có tần suất dùng thấp nhất (${qs.length} câu)`
          })
        });
      };
    };

    renderView();
  }

  window.APP_PRACTICE = {
    getHistoryBucket,
    getSession,
    markAttempt,
    buildSessionList,
    startNextUnseenBatch,
    restartFromScratch,
    finishSession,
    renderSessionBarHtml,
    renderSessionFooterHtml,
    bindSessionBar,
    renderKnowledgeCardsHtml
  };

  window.APP_QSTATS = {
    registerCatalogQuestions,
    recordUsage,
    flushCloudQStats,
    getMergedReport,
    renderTeacherQStatsPanel
  };
})();
