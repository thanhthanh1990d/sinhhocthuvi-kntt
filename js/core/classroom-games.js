/* =====================================================================
 * APP_CLASSROOM_GAMES — Mini-game chiếu lớp từ kho đề Sinh học
 *   1. Lật thẻ câu hỏi (Jeopardy ô số 10/20/30đ + 2 ô Sao May Mắn ×2)
 *   2. Đố vui ABCD (Gameshow + trợ giúp 50/50, +15s, Gọi tên HS)
 *   3. Đúng hay Sai tốc độ (tách từng ý Phần II Đúng/Sai + streak)
 *   Liên thông trực tiếp với Bảng Điểm tổ & Gọi tên trong APP_CLASSROOM_TOOLS.
 * ===================================================================== */
(function () {
  let overlayEl = null;
  let setsProvider = null;

  const game = {
    open: false,
    mode: 'tiles', // 'tiles' | 'abcd' | 'tf'
    title: '',
    items: [],
    idx: 0,
    doneIds: new Set(),
    activeTileIdx: -1,
    revealed: false,
    pickedChoice: null,
    eliminated: new Set(),
    used5050: false,
    streak: 0,
    timerSec: 20,
    timerRunning: false,
    timerIv: null
  };

  function api() {
    return window.APP_CLASSROOM_TOOLS && window.APP_CLASSROOM_TOOLS.getSharedApi
      ? window.APP_CLASSROOM_TOOLS.getSharedApi()
      : null;
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmtRich(t) {
    return esc(t || '').replace(/\n/g, '<br/>');
  }

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function toast(msg) {
    const a = api();
    if (a && a.showToast) a.showToast(msg, 3200);
  }

  function getMcqAnswerIdx(q) {
    const letters = ['A', 'B', 'C', 'D'];
    if (typeof q.answer === 'number') return q.answer;
    if (typeof q.answerIndex === 'number') return q.answerIndex;
    return letters.indexOf(String(q.answer || q.correctAnswer || '').trim().toUpperCase());
  }

  function buildGameItems(mode, rawQuestions) {
    const qs = Array.isArray(rawQuestions) ? rawQuestions.filter(Boolean) : [];
    if (mode === 'tf') {
      const expanded = [];
      qs.forEach(q => {
        if (q.type === 'tf' && Array.isArray(q.statements)) {
          q.statements.forEach((st, i) => {
            const isT = Boolean(st.answer === true || st.answer === 'Đ' || st.isTrue === true);
            expanded.push({
              id: `${q.id || Math.random()}_tf_${i}`,
              kind: 'tf',
              stem: q.question || q.stem || '',
              statement: st.text || st.content || '',
              isTrue: isT,
              explain: st.explain || q.explain || q.explanation || '',
              imageDataUrls: q.imageDataUrls || (q.imageDataUrl ? [q.imageDataUrl] : []),
              tableHtml: q.tableHtml || ''
            });
          });
        }
      });
      return shuffle(expanded).slice(0, 24);
    }

    if (mode === 'abcd') {
      const mcqs = qs.filter(q => Array.isArray(q.options) && q.options.length >= 2 && getMcqAnswerIdx(q) >= 0);
      return shuffle(mcqs).slice(0, 20).map((q, i) => ({
        id: q.id || `mcq_${i}`,
        kind: 'mcq',
        q
      }));
    }

    // tiles mode: prefer mcq + tf + short (up to 16 tiles)
    const pool = shuffle(qs).slice(0, 16);
    const ptsChoices = [10, 10, 20, 20, 30];
    const bonusIdx = new Set();
    if (pool.length >= 4) bonusIdx.add(Math.floor(Math.random() * pool.length));
    if (pool.length >= 8) bonusIdx.add(Math.floor(Math.random() * pool.length));
    return pool.map((q, i) => ({
      id: q.id || `tile_${i}`,
      kind: 'tile',
      pts: ptsChoices[i % ptsChoices.length],
      bonus: bonusIdx.has(i),
      q
    }));
  }

  function stopTimer() {
    game.timerRunning = false;
    if (game.timerIv) { clearInterval(game.timerIv); game.timerIv = null; }
  }

  function startTimer(sec) {
    stopTimer();
    game.timerSec = sec;
    game.timerRunning = true;
    game.timerIv = setInterval(() => {
      game.timerSec -= 1;
      const a = api();
      if (game.timerSec <= 5 && game.timerSec > 0 && a) a.beep(880, 0.06, 'sine', 0.07);
      if (game.timerSec <= 0) {
        game.timerSec = 0;
        stopTimer();
        if (a) a.fanfare();
        toast('⏰ Hết giờ!');
      }
      const el = overlayEl && overlayEl.querySelector('#cg-timer-val');
      if (el) {
        el.textContent = `⏱️ ${game.timerSec}s`;
        el.style.color = game.timerSec <= 5 ? '#f87171' : '#fde68a';
      }
    }, 1000);
  }

  function ensureOverlay() {
    if (overlayEl) return overlayEl;
    overlayEl = document.createElement('div');
    overlayEl.id = 'cg-overlay';
    overlayEl.className = 'cg-overlay hidden';
    document.body.appendChild(overlayEl);
    return overlayEl;
  }

  function launch({ mode, title, questions }) {
    const items = buildGameItems(mode, questions);
    if (!items.length) {
      const hint = mode === 'tf'
        ? 'Bộ đề này chưa có câu Phần II (Đúng/Sai).'
        : mode === 'abcd'
          ? 'Bộ đề này chưa có câu Trắc nghiệm A/B/C/D.'
          : 'Bộ đề này chưa có câu hỏi.';
      toast(`⚠️ ${hint}`);
      return;
    }
    ensureOverlay();
    stopTimer();
    game.open = true;
    game.mode = mode;
    game.title = title || 'Trò chơi lớp học';
    game.items = items;
    game.idx = 0;
    game.doneIds = new Set();
    game.activeTileIdx = -1;
    game.revealed = false;
    game.pickedChoice = null;
    game.eliminated = new Set();
    game.used5050 = false;
    game.streak = 0;
    game.timerSec = mode === 'tf' ? 15 : 25;
    overlayEl.classList.remove('hidden');
    if (window.innerWidth > 768 && document.documentElement.requestFullscreen && !document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
    render();
    const a = api();
    if (a && a.createAmbientBioBg) {
      if (game.stopAmbient) game.stopAmbient();
      game.stopAmbient = a.createAmbientBioBg(overlayEl);
    }
  }

  function close() {
    stopTimer();
    if (game.stopAmbient) { game.stopAmbient(); game.stopAmbient = null; }
    game.open = false;
    if (overlayEl) overlayEl.classList.add('hidden');
  }

  function renderScoresBar() {
    const a = api();
    if (!a) return '';
    const teams = a.getTeams() || [];
    return `
      <div class="cg-scores-bar">
        ${teams.map((t, i) => `
          <button type="button" class="cg-score-pill" data-cg-quick-sc="${i}:1" style="background:${t.color}" title="Chạm để +1 điểm cho ${esc(t.name)}">
            ${esc(t.name)}: <b>${t.score}</b>đ
          </button>
        `).join('')}
      </div>
    `;
  }

  function renderAwardBar(pts) {
    const a = api();
    if (!a) return '';
    const teams = a.getTeams() || [];
    return `
      <div class="cg-award-bar">
        <span style="font-weight:800;color:#78350f">🏆 Cộng <b>+${pts}đ</b> cho đội trả lời đúng:</span>
        ${teams.map((t, i) => `
          <button type="button" class="cls-btn" data-cg-award="${i}:${pts}" style="background:${t.color};border-color:${t.color};color:#fff;font-weight:800">
            + ${esc(t.name)}
          </button>
        `).join('')}
      </div>
    `;
  }

  function renderVisual(q) {
    const imgs = (q.imageDataUrls && q.imageDataUrls.length) ? q.imageDataUrls : (q.imageDataUrl ? [q.imageDataUrl] : []);
    const tbl = q.tableHtml ? `<div style="overflow-x:auto;margin:8px 0">${q.tableHtml}</div>` : '';
    const imgsHtml = imgs.length ? `<div style="display:flex;gap:8px;flex-wrap:wrap;margin:8px 0">${imgs.map(src => `<img src="${src}" style="max-width:100%;max-height:280px;border-radius:10px;border:1px solid #cbd5e1" alt="Hình minh họa" />`).join('')}</div>` : '';
    return `<div>${fmtRich(q.question || q.stem || '')}</div>${tbl}${imgsHtml}`;
  }

  function render() {
    if (!overlayEl || !game.open) return;
    const modeLabel = game.mode === 'tiles' ? '🃏 Lật thẻ câu hỏi'
      : game.mode === 'abcd' ? '🎯 Đố vui ABCD'
        : '✅ Đúng hay Sai tốc độ';

    let contentHtml = '';
    if (game.mode === 'tiles' && game.activeTileIdx < 0) {
      contentHtml = `
        <div style="text-align:center;margin-bottom:14px;color:#e2e8f0;font-size:1rem">
          Đã mở <b>${game.doneIds.size}/${game.items.length}</b> ô • Chọn 1 ô số để trả lời và ghi điểm cho tổ!
        </div>
        <div class="cg-board">
          ${game.items.map((it, i) => {
            const done = game.doneIds.has(it.id);
            return `
              <button type="button" class="cg-tile ${done ? 'done' : ''}" data-cg-tile="${i}" ${done ? 'disabled' : ''}>
                <div class="cg-tile-num">${done ? '✓' : i + 1}</div>
                <div class="cg-tile-pts">${done ? 'Đã mở' : (it.bonus ? `⭐ ×2 (${it.pts * 2}đ)` : `${it.pts} điểm`)}</div>
              </button>
            `;
          }).join('')}
        </div>
      `;
    } else if (game.mode === 'tiles' && game.activeTileIdx >= 0) {
      const it = game.items[game.activeTileIdx];
      const q = it.q;
      const pts = it.bonus ? it.pts * 2 : it.pts;
      const letters = ['A', 'B', 'C', 'D'];
      let ansHtml = '';
      if (q.type === 'tf' && Array.isArray(q.statements)) {
        ansHtml = `<div class="cg-opts-grid" style="grid-template-columns:1fr">
          ${q.statements.map((st, idx) => {
            const isT = Boolean(st.answer === true || st.answer === 'Đ' || st.isTrue === true);
            return `<div class="cg-opt-btn ${game.revealed ? (isT ? 'correct' : 'wrong') : ''}" style="cursor:default">
              <b>${['a', 'b', 'c', 'd'][idx] || idx + 1})</b> <span>${fmtRich(st.text || st.content || '')} ${game.revealed ? `<b>(${isT ? 'ĐÚNG' : 'SAI'})</b>` : ''}</span>
            </div>`;
          }).join('')}
        </div>`;
      } else if (Array.isArray(q.options) && q.options.length) {
        const ansIdx = getMcqAnswerIdx(q);
        ansHtml = `<div class="cg-opts-grid">
          ${q.options.map((opt, idx) => `
            <button type="button" class="cg-opt-btn ${game.revealed && idx === ansIdx ? 'correct' : ''} ${game.pickedChoice === idx && idx !== ansIdx ? 'wrong' : ''}" data-cg-pick-opt="${idx}">
              <b>${letters[idx] || idx + 1}.</b> <span>${fmtRich(typeof opt === 'object' ? opt.text : opt)}</span>
            </button>
          `).join('')}
        </div>`;
      } else {
        ansHtml = game.revealed
          ? `<div class="cls-slide-explain"><b>✅ Đáp án:</b> ${fmtRich(q.answer ?? q.correctAnswer ?? q.rubric ?? '')}</div>`
          : `<div style="padding:14px;border:2px dashed #94a3b8;border-radius:12px;text-align:center;color:#475569">Bấm <b>Hiện đáp án</b> sau khi HS trả lời.</div>`;
      }
      contentHtml = `
        <div class="cg-stage-card">
          <div class="cls-row" style="justify-content:space-between;margin-bottom:10px">
            <span class="cls-badge" style="background:${it.bonus ? '#fef3c7' : '#dbeafe'};color:${it.bonus ? '#b45309' : '#1e40af'};font-size:0.88rem;padding:4px 12px">
              Ô #${game.activeTileIdx + 1} • ${it.bonus ? `⭐ SAO MAY MẮN (+${pts}đ)` : `+${pts} điểm`}
            </span>
            <div class="cls-row">
              <button type="button" class="cls-btn" id="cg-tile-back">⬅ Về bảng ô</button>
              <button type="button" class="cls-btn amber" id="cg-tile-reveal">${game.revealed ? '🙈 Ẩn đáp án' : '👁️ Hiện đáp án (Space)'}</button>
            </div>
          </div>
          <div class="cg-q-text">${renderVisual(q)}</div>
          ${ansHtml}
          ${game.revealed && (q.explain || q.explanation) ? `<div class="cls-slide-explain"><b>💡 Giải thích:</b> ${fmtRich(q.explain || q.explanation)}</div>` : ''}
          ${game.revealed ? renderAwardBar(pts) : ''}
        </div>
      `;
    } else if (game.mode === 'abcd') {
      const it = game.items[game.idx];
      const q = it.q;
      const letters = ['A', 'B', 'C', 'D'];
      const ansIdx = getMcqAnswerIdx(q);
      contentHtml = `
        <div class="cg-stage-card">
          <div class="cls-row" style="justify-content:space-between;margin-bottom:12px">
            <span class="cls-badge" style="background:#dbeafe;color:#1e40af;font-size:0.88rem;padding:4px 12px">Câu ${game.idx + 1} / ${game.items.length}</span>
            <div class="cls-row">
              <button type="button" class="cls-btn" id="cg-5050" ${game.used5050 ? 'disabled' : ''}>🌓 50/50</button>
              <button type="button" class="cls-btn" id="cg-add-time">⏱️ +15s</button>
              <button type="button" class="cls-btn" id="cg-next-q" ${game.idx >= game.items.length - 1 ? 'disabled' : ''}>Câu tiếp ▶</button>
            </div>
          </div>
          <div class="cg-q-text">${renderVisual(q)}</div>
          <div class="cg-opts-grid">
            ${q.options.map((opt, idx) => `
              <button type="button" class="cg-opt-btn ${game.eliminated.has(idx) ? 'eliminated' : ''} ${game.revealed && idx === ansIdx ? 'correct' : ''} ${game.pickedChoice === idx && idx !== ansIdx ? 'wrong' : ''}" data-cg-abcd="${idx}">
                <b>${letters[idx] || idx + 1}.</b> <span>${fmtRich(typeof opt === 'object' ? opt.text : opt)}</span>
              </button>
            `).join('')}
          </div>
          ${game.revealed && (q.explain || q.explanation) ? `<div class="cls-slide-explain"><b>💡 Giải thích:</b> ${fmtRich(q.explain || q.explanation)}</div>` : ''}
          ${game.revealed ? renderAwardBar(10) : ''}
        </div>
      `;
    } else if (game.mode === 'tf') {
      const it = game.items[game.idx];
      contentHtml = `
        <div class="cg-stage-card">
          <div class="cls-row" style="justify-content:space-between;margin-bottom:10px">
            <span class="cls-badge" style="background:#dcfce7;color:#166534;font-size:0.88rem;padding:4px 12px">Ý ${game.idx + 1} / ${game.items.length}</span>
            <div class="cls-row">
              <span class="cls-badge ticket" style="font-size:0.88rem;padding:4px 10px">🔥 Chuỗi đúng: ${game.streak}</span>
              <button type="button" class="cls-btn" id="cg-tf-next" ${game.idx >= game.items.length - 1 ? 'disabled' : ''}>Ý tiếp ▶</button>
            </div>
          </div>
          <div style="font-size:0.95rem;color:#475569;margin-bottom:8px">${fmtRich(it.stem)}</div>
          <div class="cg-q-text" style="padding:14px;background:#f1f5f9;border-radius:12px;border-left:5px solid #0284c7">
            “${fmtRich(it.statement)}”
          </div>
          <div class="cg-tf-btns">
            <button type="button" class="cg-tf-btn true-btn" id="cg-btn-true" ${game.revealed ? 'disabled' : ''}>✅ ĐÚNG</button>
            <button type="button" class="cg-tf-btn false-btn" id="cg-btn-false" ${game.revealed ? 'disabled' : ''}>❌ SAI</button>
          </div>
          ${game.revealed ? `
            <div class="cls-slide-explain" style="margin-top:14px;background:${game.pickedChoice === it.isTrue ? '#dcfce7' : '#fee2e2'};border-color:${game.pickedChoice === it.isTrue ? '#16a34a' : '#dc2626'};color:#0f172a">
              <b>${game.pickedChoice === it.isTrue ? '🎉 CHÍNH XÁC!' : '😅 CHƯA ĐÚNG!'}</b> Đáp án đúng là <b>${it.isTrue ? 'ĐÚNG' : 'SAI'}</b>.
              ${it.explain ? `<div style="margin-top:4px">${fmtRich(it.explain)}</div>` : ''}
            </div>
            ${renderAwardBar(5)}
          ` : ''}
        </div>
      `;
    }

    const oldCanvas = overlayEl.querySelector(':scope > .cls-ambient-canvas');
    overlayEl.innerHTML = `
      <div class="cg-topbar">
        <div style="font-weight:900;font-size:1.05rem;margin-right:auto">${modeLabel} — ${esc(game.title)}</div>
        <span id="cg-timer-val" style="font-weight:900;font-size:1rem;color:${game.timerSec <= 5 ? '#f87171' : '#fde68a'};min-width:64px">⏱️ ${game.timerSec}s</span>
        <button type="button" class="cls-header-btn" id="cg-timer-toggle">${game.timerRunning ? '⏸' : '▶'}</button>
        <button type="button" class="cls-header-btn" id="cg-pick-stu">🎯 Gọi tên HS</button>
        <button type="button" class="cls-header-btn cls-close" id="cg-close">✕ Thoát</button>
      </div>
      ${renderScoresBar()}
      <div class="cg-main">${contentHtml}</div>
    `;
    if (oldCanvas) overlayEl.insertBefore(oldCanvas, overlayEl.firstChild);

    // Wire common buttons
    overlayEl.querySelector('#cg-close').onclick = close;
    overlayEl.querySelector('#cg-timer-toggle').onclick = () => {
      if (game.timerRunning) stopTimer();
      else startTimer(game.timerSec > 0 ? game.timerSec : 20);
      render();
    };
    overlayEl.querySelector('#cg-pick-stu').onclick = () => {
      const a = api();
      if (!a) return;
      const pick = a.pickRandomStudent();
      if (pick) {
        a.fanfare();
        toast(`🎯 Mời bạn: ${pick.name}${pick.className ? ` (${pick.className})` : ''}`);
      } else {
        toast('Đã gọi hết lớp! Mở Công cụ lớp để làm mới lượt.');
      }
    };
    overlayEl.querySelectorAll('[data-cg-quick-sc]').forEach(b => {
      b.onclick = () => {
        const a = api(); if (!a) return;
        const [i, d] = b.dataset.cgQuickSc.split(':').map(Number);
        a.adjustTeamScore(i, d);
        render();
      };
    });
    overlayEl.querySelectorAll('[data-cg-award]').forEach(b => {
      b.onclick = () => {
        const a = api(); if (!a) return;
        const [i, d] = b.dataset.cgAward.split(':').map(Number);
        a.adjustTeamScore(i, d);
        const teams = a.getTeams();
        toast(`🏆 +${d}đ cho ${teams[i].name} (Tổng: ${teams[i].score}đ)!`);
        if (window.APP_FUN_FX && window.APP_FUN_FX.burstConfetti) window.APP_FUN_FX.burstConfetti(45);
        if (game.mode === 'tiles' && game.activeTileIdx >= 0) {
          game.doneIds.add(game.items[game.activeTileIdx].id);
          game.activeTileIdx = -1;
          game.revealed = false;
          game.pickedChoice = null;
          stopTimer();
        }
        render();
      };
    });

    // Mode-specific handlers
    overlayEl.querySelectorAll('[data-cg-tile]').forEach(b => {
      b.onclick = () => {
        game.activeTileIdx = Number(b.dataset.cgTile);
        game.revealed = false;
        game.pickedChoice = null;
        startTimer(25);
        render();
      };
    });
    if (overlayEl.querySelector('#cg-tile-back')) {
      overlayEl.querySelector('#cg-tile-back').onclick = () => {
        if (game.revealed && game.activeTileIdx >= 0) game.doneIds.add(game.items[game.activeTileIdx].id);
        game.activeTileIdx = -1;
        game.revealed = false;
        game.pickedChoice = null;
        stopTimer();
        render();
      };
    }
    if (overlayEl.querySelector('#cg-tile-reveal')) {
      overlayEl.querySelector('#cg-tile-reveal').onclick = () => {
        game.revealed = !game.revealed;
        stopTimer();
        render();
      };
    }
    overlayEl.querySelectorAll('[data-cg-pick-opt]').forEach(b => {
      b.onclick = () => {
        const idx = Number(b.dataset.cgPickOpt);
        const q = game.items[game.activeTileIdx].q;
        const ok = idx === getMcqAnswerIdx(q);
        game.pickedChoice = idx;
        game.revealed = true;
        stopTimer();
        const a = api();
        if (ok) {
          if (a) a.fanfare();
          if (window.APP_FUN_FX && window.APP_FUN_FX.burstConfetti) window.APP_FUN_FX.burstConfetti(40);
        } else if (a) a.beep(260, 0.2, 'sawtooth', 0.08);
        render();
      };
    });
    overlayEl.querySelectorAll('[data-cg-abcd]').forEach(b => {
      b.onclick = () => {
        const idx = Number(b.dataset.cgAbcd);
        const q = game.items[game.idx].q;
        const ok = idx === getMcqAnswerIdx(q);
        game.pickedChoice = idx;
        game.revealed = true;
        stopTimer();
        const a = api();
        if (ok) {
          if (a) a.fanfare();
          if (window.APP_FUN_FX && window.APP_FUN_FX.burstConfetti) window.APP_FUN_FX.burstConfetti(45);
        } else if (a) a.beep(260, 0.2, 'sawtooth', 0.08);
        render();
      };
    });
    if (overlayEl.querySelector('#cg-5050')) {
      overlayEl.querySelector('#cg-5050').onclick = () => {
        const q = game.items[game.idx].q;
        const ansIdx = getMcqAnswerIdx(q);
        const wrongs = shuffle(q.options.map((_, i) => i).filter(i => i !== ansIdx)).slice(0, 2);
        wrongs.forEach(i => game.eliminated.add(i));
        game.used5050 = true;
        const a = api(); if (a) a.beep(600, 0.12);
        render();
      };
    }
    if (overlayEl.querySelector('#cg-add-time')) {
      overlayEl.querySelector('#cg-add-time').onclick = () => {
        game.timerSec += 15;
        if (!game.timerRunning) startTimer(game.timerSec);
        render();
      };
    }
    if (overlayEl.querySelector('#cg-next-q')) {
      overlayEl.querySelector('#cg-next-q').onclick = () => {
        if (game.idx < game.items.length - 1) {
          game.idx++;
          game.revealed = false;
          game.pickedChoice = null;
          game.eliminated = new Set();
          startTimer(25);
          render();
        }
      };
    }
    const handleTfGuess = guess => {
      if (game.revealed) return;
      const it = game.items[game.idx];
      const ok = guess === it.isTrue;
      game.pickedChoice = guess;
      game.revealed = true;
      game.streak = ok ? game.streak + 1 : 0;
      stopTimer();
      const a = api();
      if (ok) {
        if (a) a.fanfare();
        if (window.APP_FUN_FX && window.APP_FUN_FX.burstConfetti) window.APP_FUN_FX.burstConfetti(30);
      } else if (a) a.beep(260, 0.2, 'sawtooth', 0.08);
      render();
    };
    if (overlayEl.querySelector('#cg-btn-true')) overlayEl.querySelector('#cg-btn-true').onclick = () => handleTfGuess(true);
    if (overlayEl.querySelector('#cg-btn-false')) overlayEl.querySelector('#cg-btn-false').onclick = () => handleTfGuess(false);
    if (overlayEl.querySelector('#cg-tf-next')) {
      overlayEl.querySelector('#cg-tf-next').onclick = () => {
        if (game.idx < game.items.length - 1) {
          game.idx++;
          game.revealed = false;
          game.pickedChoice = null;
          startTimer(15);
          render();
        }
      };
    }
  }

  function openGamePickerModal({ title, questions }) {
    ensureOverlay();
    overlayEl.classList.remove('hidden');
    overlayEl.innerHTML = `
      <div class="cls-overlay" style="z-index:12650">
        <div class="cls-card" style="width:min(94vw,760px);color:#0f172a">
          <div class="cls-row" style="justify-content:space-between;margin-bottom:12px">
            <h3 style="margin:0;color:#0f172a">🎮 Chọn Mini-game chiếu lớp — ${esc(title || 'Bộ đề')}</h3>
            <button type="button" class="cls-btn danger" id="cg-pk-close">✕ Đóng</button>
          </div>
          <div class="cg-picker-cards">
            <button type="button" class="cg-mode-card" data-cg-pick="tiles">
              <div style="font-size:1.7rem">🃏</div>
              <div style="font-weight:800;margin:4px 0">Lật thẻ câu hỏi</div>
              <div style="font-size:0.82rem;color:#475569">Lưới 16 ô số (10/20/30đ + 2 ô ⭐ ×2). Hợp tổ chức thi đua cả lớp.</div>
            </button>
            <button type="button" class="cg-mode-card" data-cg-pick="abcd">
              <div style="font-size:1.7rem">🎯</div>
              <div style="font-weight:800;margin:4px 0">Đố vui ABCD</div>
              <div style="font-size:0.82rem;color:#475569">Giao diện gameshow, có trợ giúp <b>50/50</b>, <b>+15s</b> &amp; gọi tên HS.</div>
            </button>
            <button type="button" class="cg-mode-card" data-cg-pick="tf">
              <div style="font-size:1.7rem">✅</div>
              <div style="font-weight:800;margin:4px 0">Đúng hay Sai tốc độ</div>
              <div style="font-size:0.82rem;color:#475569">Tách từng ý Phần II Đúng/Sai, tính chuỗi đúng (streak), cực vui đầu giờ.</div>
            </button>
          </div>
        </div>
      </div>
    `;
    const ov = overlayEl.querySelector('.cls-overlay');
    const shut = () => { overlayEl.classList.add('hidden'); };
    ov.onclick = e => { if (e.target === ov) shut(); };
    overlayEl.querySelector('#cg-pk-close').onclick = shut;
    overlayEl.querySelectorAll('[data-cg-pick]').forEach(b => {
      b.onclick = () => launch({ mode: b.dataset.cgPick, title, questions });
    });
  }

  function getAvailableSets() {
    if (typeof setsProvider === 'function') {
      const provided = setsProvider();
      if (Array.isArray(provided) && provided.length) return provided;
    }
    try {
      const raw = localStorage.getItem('sh12_hk1_sets_v1');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function renderGamesTab(body) {
    const sets = getAvailableSets().filter(s => s && Array.isArray(s.questions) && s.questions.length > 0);
    body.innerHTML = `
      <div class="cls-card">
        <h3 style="margin:0 0 6px">🎮 Trò chơi chiếu lớp (từ Bộ đề Sinh học)</h3>
        <div style="font-size:0.85rem;color:#475569;margin-bottom:12px">
          Chọn bộ đề nguồn rồi chọn trò chơi — điểm trả lời đúng liên thông thẳng với <b>🏆 Bảng Điểm tổ</b> và <b>🎯 Gọi tên HS</b>.
        </div>
        ${sets.length ? `
          <div style="margin-bottom:14px">
            <label style="font-size:0.84rem;font-weight:700;display:block;margin-bottom:6px">Bộ đề nguồn:</label>
            <select id="cg-tab-set" class="cls-select" style="width:100%;max-width:520px;font-weight:600">
              ${sets.map(s => `<option value="${esc(s.id)}">${esc(s.title || 'Bộ đề')} (${s.questions.length} câu)</option>`).join('')}
            </select>
          </div>
          <div class="cg-picker-cards">
            <button type="button" class="cg-mode-card" data-cg-tab-mode="tiles">
              <div style="font-size:1.8rem">🃏</div>
              <div style="font-weight:800;margin:4px 0">Lật thẻ câu hỏi</div>
              <div style="font-size:0.82rem;color:#475569">Lưới 16 ô số (10/20/30đ + 2 ô ⭐ ×2). Hợp thi đua nhóm.</div>
            </button>
            <button type="button" class="cg-mode-card" data-cg-tab-mode="abcd">
              <div style="font-size:1.8rem">🎯</div>
              <div style="font-weight:800;margin:4px 0">Đố vui ABCD</div>
              <div style="font-size:0.82rem;color:#475569">Trợ giúp 50/50, +15s, cộng điểm tổ 1 chạm &amp; confetti.</div>
            </button>
            <button type="button" class="cg-mode-card" data-cg-tab-mode="tf">
              <div style="font-size:1.8rem">✅</div>
              <div style="font-weight:800;margin:4px 0">Đúng hay Sai tốc độ</div>
              <div style="font-size:0.82rem;color:#475569">Tách ý Phần II Đúng/Sai, tính chuỗi đúng, khởi động nhanh.</div>
            </button>
          </div>
        ` : `<div style="padding:16px;background:#fef3c7;border-radius:10px;color:#78350f">Chưa có bộ đề nào trong bộ nhớ. Hãy mở <b>Chuyên đề 7 → 5. Kho đề &amp; Nguồn chung</b> (hoặc nạp bộ đề) rồi bấm <b>🎮 Trò chơi</b> trực tiếp trên thẻ bộ đề!</div>`}
      </div>
    `;
    body.querySelectorAll('[data-cg-tab-mode]').forEach(b => {
      b.onclick = () => {
        const sel = body.querySelector('#cg-tab-set');
        const setObj = sets.find(x => x.id === (sel && sel.value)) || sets[0];
        if (!setObj) return;
        launch({ mode: b.dataset.cgTabMode, title: setObj.title, questions: setObj.questions });
      };
    });
  }

  document.addEventListener('keydown', e => {
    if (!game.open) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (game.mode === 'tiles' && game.activeTileIdx >= 0 && e.key === ' ') {
      e.preventDefault();
      game.revealed = !game.revealed;
      stopTimer();
      render();
    }
  });

  window.APP_CLASSROOM_GAMES = {
    launch,
    close,
    openGamePickerModal,
    renderGamesTab,
    setSetsProvider: fn => { setsProvider = fn; }
  };
})();
