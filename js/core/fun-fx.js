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

  function getMascotSvg(mood = 'idle') {
    const mouth = mood === 'happy' || mood === 'celebrate'
      ? '<path d="M19 27 Q24 32 29 27" stroke="#0f172a" stroke-width="2.2" fill="none" stroke-linecap="round"/>'
      : (mood === 'encourage'
        ? '<path d="M20 29 Q24 27 28 29" stroke="#0f172a" stroke-width="2" fill="none" stroke-linecap="round"/>'
        : '<path d="M20 28 Q24 30 28 28" stroke="#0f172a" stroke-width="2" fill="none" stroke-linecap="round"/>');
    const crown = mood === 'celebrate'
      ? '<path d="M16 11 L19 5 L24 9 L29 5 L32 11 Z" fill="#f59e0b" stroke="#b45309" stroke-width="1"/>'
      : '';
    return `
      <svg width="36" height="36" viewBox="0 0 48 48" aria-hidden="true">
        ${crown}
        <circle cx="24" cy="25" r="15" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.5"/>
        <path d="M14 14 C18 9, 30 9, 34 14" stroke="#38bdf8" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <circle cx="19" cy="22" r="2.3" fill="#0f172a"/>
        <circle cx="29" cy="22" r="2.3" fill="#0f172a"/>
        <circle cx="15.5" cy="25.5" r="2" fill="#fda4af" opacity="0.7"/>
        <circle cx="32.5" cy="25.5" r="2" fill="#fda4af" opacity="0.7"/>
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
      const msgs = [
        '🧬 Cố lên! Mỗi câu đúng là thêm 1 bước tiến!',
        '🔬 Mẹo nhỏ: Đọc kỹ từ khóa trong câu hỏi nhé!',
        '🌱 Học đều mỗi ngày giúp nhớ kiến thức cực lâu!'
      ];
      say(msgs[Math.floor(Math.random() * msgs.length)], 'happy');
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
      btn.classList.remove('mood-happy', 'mood-celebrate', 'mood-encourage');
      if (mood !== 'idle') btn.classList.add(`mood-${mood}`);
    }
    if (bubbleEl && text) {
      bubbleEl.textContent = text;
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
    document.addEventListener('DOMContentLoaded', () => setTimeout(ensureMascot, 600));
  } else {
    setTimeout(ensureMascot, 600);
  }

  window.APP_FUN_FX = {
    onAnswer,
    onComplete,
    burstConfetti,
    showFloatingBadge,
    say,
    playCorrect,
    playWrong,
    playFanfare
  };
})();
