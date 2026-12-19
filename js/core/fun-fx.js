/**
 * APP_FUN_FX — Hiệu ứng Âm thanh (Web Audio API), Pháo giấy (Confetti),
 * Nhãn bay (+XP / Combo) & Linh vật Sinh học thông minh (Bé ADN).
 * 100% Offline, không phụ thuộc thư viện ngoài.
 */
(function () {
  let audioCtx = null;
  let comboCount = 0;
  let mascotEl = null;
  let bubbleEl = null;
  let bubbleTimer = null;
  let mascotHidden = false;

  function isSoundEnabled() {
    try {
      const v = localStorage.getItem('sh12_sound_enabled');
      return v === null ? true : v === '1' || v === 'true';
    } catch {
      return true;
    }
  }

  function getCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration = 0.12, type = 'sine', gainVal = 0.12, delay = 0) {
    if (!isSoundEnabled()) return;
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playCorrect(combo = 1) {
    const step = Math.min(combo - 1, 6);
    const base = 523.25 * Math.pow(1.06, step); // C5 scaling up with combo
    playTone(base, 0.11, 'triangle', 0.14, 0);
    playTone(base * 1.25, 0.16, 'triangle', 0.14, 0.08);
  }

  function playWrong() {
    playTone(240, 0.14, 'sine', 0.09, 0);
    playTone(195, 0.18, 'sine', 0.08, 0.09);
  }

  function playFanfare() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      playTone(f, 0.22, 'triangle', 0.14, i * 0.09);
    });
  }

  let lastAlertMs = 0;
  const alertedNodes = new WeakMap();

  function playAlert(kind = 'error') {
    const now = Date.now();
    if (now - lastAlertMs < 650) return;
    lastAlertMs = now;
    if (kind === 'warn') {
      playTone(698.46, 0.11, 'triangle', 0.12, 0);
      playTone(523.25, 0.16, 'triangle', 0.12, 0.11);
      return;
    }
    playTone(783.99, 0.1, 'triangle', 0.13, 0);
    playTone(622.25, 0.11, 'triangle', 0.13, 0.09);
    playTone(440.0, 0.18, 'sine', 0.12, 0.19);
  }

  function notifyAlert(kind = 'error', mascotMsg = '') {
    playAlert(kind);
    if (mascotMsg) say(mascotMsg, 'startle', 2400);
  }

  function inspectVisibleAlertElement(el) {
    if (!el || el.nodeType !== 1) return;
    const targets = [];
    if (el.matches && el.matches('.feedback-box.error, .feedback-box.warn, .fx-alert-box, [data-fx-alert]')) {
      targets.push(el);
    }
    if (el.querySelectorAll) {
      el.querySelectorAll('.feedback-box.error, .feedback-box.warn, .fx-alert-box, [data-fx-alert]').forEach(ch => targets.push(ch));
    }
    const now = Date.now();
    for (const node of targets) {
      if (node.classList.contains('hidden') || node.offsetParent === null) continue;
      const txt = (node.textContent || '').replace(/\s+/g, ' ').trim();
      if (!txt) continue;
      const prev = alertedNodes.get(node);
      if (prev && prev.txt === txt && (now - prev.ts) < 1800) continue;
      alertedNodes.set(node, { txt, ts: now });
      const kind = (node.dataset && node.dataset.fxAlert) || (node.classList.contains('warn') ? 'warn' : 'error');
      playAlert(kind);
      break;
    }
  }

  function startAlertObserver() {
    if (window.__SH12_ALERT_OBSERVER_ACTIVE__ || typeof MutationObserver === 'undefined' || !document.body) return;
    window.__SH12_ALERT_OBSERVER_ACTIVE__ = true;
    const obs = new MutationObserver(mutations => {
      for (const m of mutations) {
        if (m.type === 'attributes') {
          inspectVisibleAlertElement(m.target);
        } else if (m.addedNodes && m.addedNodes.length) {
          m.addedNodes.forEach(n => {
            if (n.nodeType === 1) inspectVisibleAlertElement(n);
          });
        }
      }
    });
    obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  }

  function injectStyles() {
    if (document.getElementById('fun-fx-styles')) return;
    const st = document.createElement('style');
    st.id = 'fun-fx-styles';
    st.textContent = `
      .fx-float-badge {
        position: fixed; z-index: 9999; pointer-events: none;
        font-weight: 800; font-size: 0.95rem; padding: 4px 10px; border-radius: 999px;
        background: linear-gradient(135deg, #22c55e, #16a34a); color: #fff;
        box-shadow: 0 4px 12px rgba(22,163,74,0.35);
        animation: fxFloatUp 1.15s ease-out forwards;
      }
      .fx-float-badge.combo {
        background: linear-gradient(135deg, #f59e0b, #ea580c);
        box-shadow: 0 4px 14px rgba(234,88,12,0.4);
      }
      @keyframes fxFloatUp {
        0% { opacity: 0; transform: translate(-50%, 6px) scale(0.85); }
        20% { opacity: 1; transform: translate(-50%, -8px) scale(1.05); }
        100% { opacity: 0; transform: translate(-50%, -46px) scale(0.95); }
      }
      #fx-mascot-wrap {
        position: fixed; bottom: 16px; right: 16px; z-index: 9500;
        display: flex; flex-direction: column; align-items: flex-end; gap: 6px;
        transition: left 0.28s ease, right 0.28s ease, bottom 0.28s ease, transform 0.25s ease;
        pointer-events: none;
      }
      #fx-mascot-wrap.pos-left { right: auto; left: 16px; align-items: flex-start; }
      #fx-mascot-wrap.hidden-mascot { display: none !important; }
      .fx-mascot-bubble {
        pointer-events: auto; max-width: 220px; background: #fff; color: #0f172a;
        border: 2px solid #38bdf8; border-radius: 14px; padding: 7px 11px;
        font-size: 0.8rem; font-weight: 600; line-height: 1.35;
        box-shadow: 0 6px 18px rgba(15,23,42,0.14);
        opacity: 0; transform: translateY(6px); transition: opacity 0.2s, transform 0.2s;
      }
      .fx-mascot-bubble.show { opacity: 1; transform: translateY(0); }
      .fx-mascot-btn {
        pointer-events: auto; position: relative; width: 54px; height: 54px;
        border-radius: 50%; border: 2px solid #38bdf8; background: #f0f9ff;
        box-shadow: 0 6px 16px rgba(2,132,199,0.22); cursor: pointer;
        display: flex; align-items: center; justify-content: center; padding: 0;
        transition: transform 0.2s ease;
      }
      .fx-mascot-btn:hover { transform: scale(1.08); }
      .fx-mascot-btn.mood-happy { animation: fxBounce 0.55s ease; border-color: #22c55e; background: #f0fdf4; }
      .fx-mascot-btn.mood-celebrate { animation: fxBounce 0.7s ease 2; border-color: #f59e0b; background: #fffbeb; }
      .fx-mascot-btn.mood-encourage { border-color: #94a3b8; background: #f8fafc; }
      .fx-mascot-btn.mood-tickle { animation: fxWiggle 0.45s ease 2; border-color: #ec4899; background: #fdf2f8; }
      .fx-mascot-btn.mood-startle { animation: fxStartle 0.42s ease; border-color: #f97316; background: #fff7ed; }
      .fx-mascot-switch {
        display: inline-block; margin-top: 4px; padding: 2px 7px; font-size: 0.72rem;
        border-radius: 999px; border: 1px solid #bae6fd; background: #f0f9ff;
        color: #0369a1; cursor: pointer; font-weight: 700;
      }
      @keyframes fxWiggle {
        0%, 100% { transform: rotate(0deg); }
        25% { transform: rotate(-14deg) scale(1.06); }
        75% { transform: rotate(14deg) scale(1.06); }
      }
      @keyframes fxStartle {
        0% { transform: translateY(0) scale(1); }
        35% { transform: translateY(-16px) scale(1.14); }
        100% { transform: translateY(0) scale(1); }
      }
      .fx-mascot-close {
        position: absolute; top: -5px; right: -5px; width: 18px; height: 18px;
        border-radius: 50%; border: 1px solid #cbd5e1; background: #fff; color: #64748b;
        font-size: 11px; line-height: 16px; text-align: center; cursor: pointer; padding: 0;
      }
      @keyframes fxBounce {
        0%, 100% { transform: translateY(0); }
        40% { transform: translateY(-10px) scale(1.08); }
        70% { transform: translateY(-3px); }
      }
      @media (max-width: 767px) {
        #fx-mascot-wrap { bottom: 12px; left: 12px; right: auto; align-items: flex-start; }
        .fx-mascot-btn { width: 44px; height: 44px; }
        .fx-mascot-bubble { max-width: 185px; font-size: 0.76rem; }
      }
    `;
    document.head.appendChild(st);
  }

  const MASCOTS = [
    { id: 'dna', name: 'Bé ADN', body: '#e0f2fe', stroke: '#0284c7' },
    { id: 'bacteria', name: 'Bé Vi Khuẩn', body: '#dcfce7', stroke: '#16a34a' },
    { id: 'sprout', name: 'Bé Mầm Xanh', body: '#ecfccb', stroke: '#65a30d' },
    { id: 'cell', name: 'Bé Tế Bào', body: '#fae8ff', stroke: '#a21caf' }
  ];

  function getActiveMascot() {
    try {
      let id = localStorage.getItem('sh12_mascot_id');
      if (!id || !MASCOTS.some(m => m.id === id)) {
        id = MASCOTS[Math.floor(Math.random() * MASCOTS.length)].id;
        localStorage.setItem('sh12_mascot_id', id);
      }
      return MASCOTS.find(m => m.id === id) || MASCOTS[0];
    } catch {
      return MASCOTS[0];
    }
  }

  function cycleMascot() {
    const cur = getActiveMascot();
    const idx = MASCOTS.findIndex(m => m.id === cur.id);
    const next = MASCOTS[(idx + 1) % MASCOTS.length];
    try { localStorage.setItem('sh12_mascot_id', next.id); } catch {}
    say(`✨ Xin chào! Mình là ${next.name}!`, 'happy', 2200);
  }

  function getMascotSvg(mood = 'idle') {
    const m = getActiveMascot();
    const eyes = mood === 'tickle'
      ? '<path d="M16 21 Q19 18 22 21" stroke="#0f172a" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M26 21 Q29 18 32 21" stroke="#0f172a" stroke-width="2" fill="none" stroke-linecap="round"/>'
      : (mood === 'startle'
        ? '<circle cx="19" cy="21" r="3.2" fill="#fff" stroke="#0f172a" stroke-width="1.6"/><circle cx="19" cy="21" r="1.2" fill="#0f172a"/><circle cx="29" cy="21" r="3.2" fill="#fff" stroke="#0f172a" stroke-width="1.6"/><circle cx="29" cy="21" r="1.2" fill="#0f172a"/>'
        : '<circle cx="19" cy="21" r="2.2" fill="#0f172a"/><circle cx="29" cy="21" r="2.2" fill="#0f172a"/><circle cx="19.7" cy="20.2" r="0.7" fill="#fff"/><circle cx="29.7" cy="20.2" r="0.7" fill="#fff"/>');
    const mouth = (mood === 'happy' || mood === 'celebrate' || mood === 'tickle')
      ? '<path d="M20 26 Q24 31 28 26" stroke="#0f172a" stroke-width="2.1" fill="none" stroke-linecap="round"/>'
      : (mood === 'startle'
        ? '<circle cx="24" cy="27.5" r="2.3" fill="#0f172a"/>'
        : (mood === 'encourage'
          ? '<path d="M20 28 Q24 26 28 28" stroke="#0f172a" stroke-width="2" fill="none" stroke-linecap="round"/>'
          : '<path d="M21 26.5 Q24 29 27 26.5" stroke="#0f172a" stroke-width="2" fill="none" stroke-linecap="round"/>'));
    const topAcc = m.id === 'sprout'
      ? '<path d="M24 11 Q24 4 30 4 Q28 10 24 11 Z" fill="#22c55e"/><path d="M24 11 Q24 5 18 5 Q20 10 24 11 Z" fill="#4ade80"/>'
      : (m.id === 'dna'
        ? '<path d="M16 11 Q19 5 22 11" stroke="#0284c7" stroke-width="2.2" fill="none"/><path d="M26 11 Q29 5 32 11" stroke="#38bdf8" stroke-width="2.2" fill="none"/>'
        : (m.id === 'bacteria'
          ? '<path d="M17 11 L24 5 L31 11 Z" fill="#f59e0b"/>'
          : '<circle cx="30" cy="17" r="3" fill="#f0abfc" opacity="0.8"/>'));
    const crown = mood === 'celebrate'
      ? '<path d="M17 9 L20 3 L24 7 L28 3 L31 9 Z" fill="#f59e0b" stroke="#b45309" stroke-width="1"/>'
      : '';
    return `
      <svg width="40" height="40" viewBox="0 0 48 48" aria-hidden="true">
        ${crown}${topAcc}
        <path d="M12 25 Q7 22 9 18" stroke="${m.stroke}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <path d="M36 25 Q41 22 39 18" stroke="${m.stroke}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <line x1="19" y1="36" x2="18" y2="42" stroke="${m.stroke}" stroke-width="2.6" stroke-linecap="round"/>
        <line x1="29" y1="36" x2="30" y2="42" stroke="${m.stroke}" stroke-width="2.6" stroke-linecap="round"/>
        <ellipse cx="24" cy="24" rx="13" ry="12.5" fill="${m.body}" stroke="${m.stroke}" stroke-width="2.4"/>
        ${eyes}
        <circle cx="15.5" cy="24.5" r="1.9" fill="#fda4af" opacity="0.75"/>
        <circle cx="32.5" cy="24.5" r="1.9" fill="#fda4af" opacity="0.75"/>
        ${mouth}
      </svg>
    `;
  }

  function updateMascotPosition() {
    if (!mascotEl) return;
    const isMobile = window.innerWidth < 768;
    if (isMobile) {
      mascotEl.classList.add('pos-left');
      return;
    }
    const hasOpenModal = Boolean(document.querySelector('.modal:not(.hidden)'));
    const hasRightPanel = Boolean(document.querySelector('.hk1-answer-sheet, .exam-nav-panel'));
    mascotEl.classList.toggle('pos-left', hasOpenModal || hasRightPanel);
  }

  function ensureMascot() {
    if (mascotEl || mascotHidden) return;
    injectStyles();
    const wrap = document.createElement('div');
    wrap.id = 'fx-mascot-wrap';
    wrap.innerHTML = `
      <div class="fx-mascot-bubble" id="fx-mascot-bubble">🧬 Chào bạn! Cùng chinh phục Sinh học nhé!</div>
      <button type="button" class="fx-mascot-btn" id="fx-mascot-btn" title="Bé ADN đồng hành">
        <span id="fx-mascot-svg">${getMascotSvg('idle')}</span>
        <span class="fx-mascot-close" id="fx-mascot-close" title="Ẩn linh vật">×</span>
      </button>
    `;
    document.body.appendChild(wrap);
    mascotEl = wrap;
    bubbleEl = document.getElementById('fx-mascot-bubble');

    document.getElementById('fx-mascot-close').onclick = e => {
      e.stopPropagation();
      mascotHidden = true;
      wrap.classList.add('hidden-mascot');
    };
    document.getElementById('fx-mascot-btn').onclick = () => {
      const actions = [
        { text: '😆 Hihi nhột quá đi mất!', mood: 'tickle', fn: () => playTone(660, 0.08, 'triangle', 0.1, 0) },
        { text: '😲 Á! Hết hồn à bạn ơi!', mood: 'startle', fn: () => playTone(440, 0.1, 'sine', 0.1, 0) },
        { text: '👋 Cố lên nha! Bạn làm tốt lắm!', mood: 'happy', fn: () => playCorrect(1) }
      ];
      const pick = actions[Math.floor(Math.random() * actions.length)];
      pick.fn();
      say(pick.text, pick.mood, 2600);
    };
    window.addEventListener('resize', updateMascotPosition);
    setInterval(updateMascotPosition, 1200);
    updateMascotPosition();
  }

  function say(text, mood = 'idle', ms = 2400) {
    ensureMascot();
    if (!mascotEl || mascotHidden) return;
    const btn = document.getElementById('fx-mascot-btn');
    const svgWrap = document.getElementById('fx-mascot-svg');
    if (svgWrap) svgWrap.innerHTML = getMascotSvg(mood);
    if (btn) {
      btn.classList.remove('mood-happy', 'mood-celebrate', 'mood-encourage', 'mood-tickle', 'mood-startle');
      if (mood !== 'idle') btn.classList.add(`mood-${mood}`);
    }
    if (bubbleEl && text) {
      bubbleEl.innerHTML = `<div>${text}</div><button type="button" class="fx-mascot-switch" id="fx-mascot-switch-btn">🔄 Đổi bạn (${getActiveMascot().name})</button>`;
      const sw = document.getElementById('fx-mascot-switch-btn');
      if (sw) sw.onclick = e => { e.stopPropagation(); cycleMascot(); };
      bubbleEl.classList.add('show');
      clearTimeout(bubbleTimer);
      bubbleTimer = setTimeout(() => bubbleEl.classList.remove('show'), ms);
    }
  }

  function showFloatingBadge(text, kind = 'xp') {
    injectStyles();
    const el = document.createElement('div');
    el.className = `fx-float-badge ${kind === 'combo' ? 'combo' : ''}`;
    el.textContent = text;
    el.style.left = `${Math.round(window.innerWidth * 0.5)}px`;
    el.style.top = `${Math.round(window.innerHeight * 0.35)}px`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1200);
  }

  function burstConfetti(count = 42) {
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9998';
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    const colors = ['#22c55e', '#38bdf8', '#f59e0b', '#ec4899', '#a855f7'];
    const parts = Array.from({ length: count }, () => ({
      x: canvas.width * (0.25 + Math.random() * 0.5),
      y: canvas.height * 0.45,
      vx: (Math.random() - 0.5) * 10,
      vy: -Math.random() * 9 - 3,
      size: 5 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 0
    }));
    let frame = 0;
    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      parts.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.32;
        p.life++;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size * 0.7);
      });
      frame++;
      if (frame < 75) requestAnimationFrame(tick);
      else canvas.remove();
    }
    requestAnimationFrame(tick);
  }

  function onAnswer(isCorrect, xpDelta = 0) {
    if (isCorrect) {
      comboCount += 1;
      playCorrect(comboCount);
      if (xpDelta > 0) showFloatingBadge(`+${xpDelta} XP`, 'xp');
      if (comboCount >= 3 && comboCount % 3 === 0) {
        setTimeout(() => showFloatingBadge(`🔥 Combo x${comboCount}!`, 'combo'), 180);
        say(`🔥 Tuyệt vời! Chuỗi ${comboCount} câu đúng liên tiếp!`, 'celebrate');
      } else {
        say('🎉 Chính xác! Tiếp tục phát huy nhé!', 'happy', 1800);
      }
    } else {
      comboCount = 0;
      playWrong();
      say('💡 Chưa đúng rồi, xem giải thích để nhớ kỹ hơn nhé!', 'encourage', 2200);
    }
  }

  function onComplete(score10 = null) {
    playFanfare();
    if (score10 === null || score10 >= 7) {
      burstConfetti(52);
      say(score10 !== null ? `🏆 Xuất sắc! Bạn đạt ${score10}/10 điểm!` : '🏆 Hoàn thành xuất sắc!', 'celebrate', 3200);
    } else {
      say(`👏 Hoàn thành bài (${score10}/10đ)! Luyện thêm chút nữa nhé!`, 'happy', 3000);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      setTimeout(ensureMascot, 600);
      startAlertObserver();
    });
  } else {
    setTimeout(ensureMascot, 600);
    startAlertObserver();
  }

  window.APP_FUN_FX = {
    onAnswer,
    onComplete,
    burstConfetti,
    showFloatingBadge,
    say,
    playCorrect,
    playWrong,
    playFanfare,
    playAlert,
    notifyAlert
  };
})();
