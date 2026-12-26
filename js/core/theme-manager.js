/**
 * Quản lý 6 Giao diện nền toàn ứng dụng + Âm thanh lật trang nhẹ (Web Audio API)
 */
window.APP_THEMES = (function () {
  const STORAGE_KEY = 'sh12_app_theme_v1';
  const THEMES = [
    { id: 'emerald', name: 'Ngọc lục bảo', swatch: 'linear-gradient(135deg, #0b2e33 0%, #0f766e 55%, #e7eeed 100%)', desc: 'Mặc định • Lưới vở dịu mắt' },
    { id: 'starlight', name: 'Đêm sao', swatch: 'linear-gradient(135deg, #0c1424 0%, #1e3a5f 65%, #38bdf8 100%)', desc: 'Tối dịu đọc ban đêm' },
    { id: 'nebula', name: 'Tinh vân', swatch: 'linear-gradient(135deg, #17112b 0%, #5b21b6 60%, #ec4899 100%)', desc: 'Tím xanh huyền ảo' },
    { id: 'dawn', name: 'Bình minh', swatch: 'linear-gradient(135deg, #fff3eb 0%, #f9a8d4 58%, #a78bfa 100%)', desc: 'Sáng ấm nhẹ nhàng' },
    { id: 'wood', name: 'Bàn gỗ', swatch: 'linear-gradient(135deg, #5c3a21 0%, #b88454 55%, #eadccf 100%)', desc: 'Ấm áp kiểu sách giấy' },
    { id: 'minimal', name: 'Sáng tối giản', swatch: 'linear-gradient(135deg, #0f172a 0%, #0284c7 50%, #f4f6f8 100%)', desc: 'Trắng xám tương phản cao' }
  ];

  let current = 'emerald';
  let activePopover = null;
  let audioCtx = null;

  function loadTheme() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && THEMES.some(t => t.id === saved)) return saved;
    } catch (e) {}
    return 'emerald';
  }

  function applyTheme(id, save = true) {
    const valid = THEMES.some(t => t.id === id) ? id : 'emerald';
    current = valid;
    if (document.body) {
      document.body.dataset.appTheme = valid;
    }
    if (save) {
      try { localStorage.setItem(STORAGE_KEY, valid); } catch (e) {}
    }
    const label = THEMES.find(t => t.id === valid)?.name || 'Giao diện';
    const topBtn = document.getElementById('btn-theme-picker');
    if (topBtn) {
      topBtn.setAttribute('title', `Đổi giao diện nền (đang dùng: ${label})`);
    }
    document.querySelectorAll('.theme-swatch-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.themeId === valid);
    });
    return valid;
  }

  function closePopover() {
    if (activePopover) {
      activePopover.remove();
      activePopover = null;
    }
    document.removeEventListener('mousedown', handleOutsideClick, true);
  }

  function handleOutsideClick(e) {
    if (!activePopover) return;
    if (activePopover.contains(e.target)) return;
    if (e.target.closest('#btn-theme-picker') || e.target.closest('[data-pb-theme-btn]')) return;
    closePopover();
  }

  function openPopover(anchorEl) {
    if (activePopover) {
      closePopover();
      return;
    }
    const pop = document.createElement('div');
    pop.className = 'theme-picker-popover';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', 'Chọn giao diện nền');
    pop.innerHTML = `
      <div class="theme-picker-head">
        <span>🎨 Giao diện nền (6 kiểu)</span>
        <button type="button" class="small-btn" data-tp-close style="min-height:24px;padding:1px 7px;font-size:0.74rem">✕</button>
      </div>
      <div class="theme-picker-grid">
        ${THEMES.map(t => `
          <button type="button" class="theme-swatch-btn ${t.id === current ? 'active' : ''}" data-theme-id="${t.id}" title="${t.desc}">
            <span class="theme-swatch-dot" style="background:${t.swatch}"></span>
            <span>${t.name}</span>
          </button>
        `).join('')}
      </div>
    `;
    document.body.appendChild(pop);

    if (anchorEl && anchorEl.getBoundingClientRect) {
      const r = anchorEl.getBoundingClientRect();
      const top = Math.min(window.innerHeight - 230, Math.max(8, r.bottom + 8));
      const left = Math.min(window.innerWidth - 278, Math.max(8, r.right - 268));
      pop.style.top = `${top}px`;
      pop.style.left = `${left}px`;
    } else {
      pop.style.top = '64px';
      pop.style.right = '16px';
    }

    pop.querySelector('[data-tp-close]').onclick = closePopover;
    pop.querySelectorAll('.theme-swatch-btn').forEach(btn => {
      btn.onclick = () => {
        applyTheme(btn.dataset.themeId, true);
        closePopover();
      };
    });

    activePopover = pop;
    setTimeout(() => document.addEventListener('mousedown', handleOutsideClick, true), 0);
  }

  // Âm thanh lật trang giấy nhẹ bằng Web Audio API (không cần tải file MP3)
  function playPageFlip() {
    try {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return;
      if (!audioCtx) audioCtx = new AudioCtor();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const dur = 0.085;
      const sampleRate = audioCtx.sampleRate;
      const buf = audioCtx.createBuffer(1, Math.floor(sampleRate * dur), sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        const env = Math.sin((i / data.length) * Math.PI);
        data[i] = (Math.random() * 2 - 1) * env * 0.12;
      }
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400, audioCtx.currentTime);
      filter.Q.setValueAtTime(0.9, audioCtx.currentTime);
      src.connect(filter);
      filter.connect(audioCtx.destination);
      src.start();
    } catch (e) {}
  }

  function init() {
    applyTheme(loadTheme(), false);
    const btn = document.getElementById('btn-theme-picker');
    if (btn && !btn.dataset.themeBound) {
      btn.dataset.themeBound = '1';
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openPopover(btn);
      });
    }
  }

  return {
    THEMES,
    init,
    applyTheme,
    getCurrent: () => current,
    openPopover,
    closePopover,
    playPageFlip
  };
})();
