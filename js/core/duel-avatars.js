/* =====================================================================
 * APP_DUEL_AVATARS — Bộ 12 Avatar Đồ họa SVG Sinh học + Khung Cấp Bậc
 *   - 100% vector SVG offline, siêu nhẹ, sắc nét trên Retina/Mobile
 *   - 5 khung cấp bậc tự mở khóa theo XP & Chuỗi thắng
 *   - Biểu cảm động: idle | happy | sad | hit
 * ===================================================================== */
(function () {
  const STORE_KEY = 'sh12_duel_avatar_v1';

  const AVATARS = [
    { id: 'dna', name: 'Chiến binh ADN', color: '#0f766e', bg: 'linear-gradient(135deg,#0f766e,#0284c7)' },
    { id: 'neuron', name: 'Thần kinh Tia chớp', color: '#6366f1', bg: 'linear-gradient(135deg,#4f46e5,#9333ea)' },
    { id: 'chloro', name: 'Lục lạp Xanh', color: '#16a34a', bg: 'linear-gradient(135deg,#15803d,#22c55e)' },
    { id: 'antibody', name: 'Lá chắn Kháng thể', color: '#0284c7', bg: 'linear-gradient(135deg,#0369a1,#38bdf8)' },
    { id: 'mito', name: 'Lò năng lượng ATP', color: '#ea580c', bg: 'linear-gradient(135deg,#c2410c,#fb923c)' },
    { id: 'cell', name: 'Tế bào Mầm', color: '#db2777', bg: 'linear-gradient(135deg,#be185d,#f472b6)' },
    { id: 'micro', name: 'Nhà Kính hiển vi', color: '#0d9488', bg: 'linear-gradient(135deg,#115e59,#14b8a6)' },
    { id: 'enzyme', name: 'Enzyme Tốc độ', color: '#ca8a04', bg: 'linear-gradient(135deg,#a16207,#facc15)' },
    { id: 'phage', name: 'Phi thuyền Phage', color: '#7c3aed', bg: 'linear-gradient(135deg,#5b21b6,#a78bfa)' },
    { id: 'turtle', name: 'Rùa biển Sinh thái', color: '#059669', bg: 'linear-gradient(135deg,#065f46,#34d399)' },
    { id: 'owl', name: 'Cú đêm Phả hệ', color: '#b45309', bg: 'linear-gradient(135deg,#78350f,#f59e0b)' },
    { id: 'fox', name: 'Cáo Tiến hóa', color: '#e11d48', bg: 'linear-gradient(135deg,#9f1239,#fb7185)' }
  ];

  function getSelectedId() {
    try {
      const id = localStorage.getItem(STORE_KEY);
      if (id && AVATARS.some(a => a.id === id)) return id;
    } catch (e) {}
    return 'dna';
  }

  function setSelectedId(id) {
    if (!AVATARS.some(a => a.id === id)) return getSelectedId();
    try { localStorage.setItem(STORE_KEY, id); } catch (e) {}
    return id;
  }

  function getRank(xp = 0, streak = 0) {
    const x = Number(xp) || 0;
    const s = Number(streak) || 0;
    if (x >= 1800 || s >= 5) return { id: 'nebula', label: 'Tinh vân', ring: 'linear-gradient(135deg,#f472b6,#818cf8,#22d3ee)' };
    if (x >= 900 || s >= 4) return { id: 'emerald', label: 'Lục bảo', ring: 'linear-gradient(135deg,#10b981,#2dd4bf,#facc15)' };
    if (x >= 400 || s >= 3) return { id: 'gold', label: 'Vàng', ring: 'linear-gradient(135deg,#f59e0b,#fef08a,#ea580c)' };
    if (x >= 150 || s >= 2) return { id: 'silver', label: 'Bạc', ring: 'linear-gradient(135deg,#94a3b8,#e2e8f0,#64748b)' };
    return { id: 'bronze', label: 'Đồng', ring: 'linear-gradient(135deg,#92400e,#d97706,#78350f)' };
  }

  function svgArt(id, botDiff) {
    if (id === 'bot') {
      const eye = botDiff === 'hard' ? '#ef4444' : (botDiff === 'easy' ? '#38bdf8' : '#facc15');
      return `
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <defs><linearGradient id="avBotG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e293b"/><stop offset="100%" stop-color="#475569"/></linearGradient></defs>
          <rect x="14" y="18" width="36" height="30" rx="10" fill="url(#avBotG)" stroke="#cbd5e1" stroke-width="2.5"/>
          <line x1="32" y1="9" x2="32" y2="18" stroke="#cbd5e1" stroke-width="3"/>
          <circle cx="32" cy="9" r="4" fill="${eye}"/>
          <rect x="20" y="26" width="24" height="12" rx="6" fill="#020617"/>
          <circle cx="27" cy="32" r="3.4" fill="${eye}"/>
          <circle cx="37" cy="32" r="3.4" fill="${eye}"/>
          <rect x="25" y="42" width="14" height="3" rx="1.5" fill="#94a3b8"/>
          <rect x="9" y="28" width="5" height="10" rx="2.5" fill="#64748b"/>
          <rect x="50" y="28" width="5" height="10" rx="2.5" fill="#64748b"/>
        </svg>`;
    }
    const eyes = `<circle cx="26" cy="31" r="2.6" fill="#0f172a"/><circle cx="38" cy="31" r="2.6" fill="#0f172a"/><circle cx="27" cy="30" r="0.9" fill="#fff"/><circle cx="39" cy="30" r="0.9" fill="#fff"/>`;
    const smile = `<path d="M27 37 Q32 42 37 37" fill="none" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/>`;
    switch (id) {
      case 'dna':
        return `<svg viewBox="0 0 64 64" aria-hidden="true">
          <path d="M18 12 C42 20, 42 44, 18 52" fill="none" stroke="#5eead4" stroke-width="5.5" stroke-linecap="round"/>
          <path d="M46 12 C22 20, 22 44, 46 52" fill="none" stroke="#fde047" stroke-width="5.5" stroke-linecap="round"/>
          <line x1="23" y1="20" x2="41" y2="20" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
          <line x1="27" y1="32" x2="37" y2="32" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
          <line x1="23" y1="44" x2="41" y2="44" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
          <circle cx="32" cy="32" r="13" fill="#ffffff" fill-opacity="0.92"/>
          ${eyes}${smile}
        </svg>`;
      case 'neuron':
        return `<svg viewBox="0 0 64 64" aria-hidden="true">
          <g stroke="#fde047" stroke-width="3" stroke-linecap="round">
            <line x1="32" y1="32" x2="12" y2="14"/><line x1="32" y1="32" x2="52" y2="14"/>
            <line x1="32" y1="32" x2="9" y2="34"/><line x1="32" y1="32" x2="55" y2="36"/>
            <line x1="32" y1="32" x2="16" y2="52"/><line x1="32" y1="32" x2="48" y2="52"/>
          </g>
          <polygon points="32,12 46,24 44,44 20,44 18,24" fill="#e0e7ff" stroke="#fde047" stroke-width="2.5"/>
          ${eyes}${smile}
        </svg>`;
      case 'chloro':
        return `<svg viewBox="0 0 64 64" aria-hidden="true">
          <ellipse cx="32" cy="33" rx="22" ry="16" fill="#86efac" stroke="#14532d" stroke-width="3"/>
          <rect x="18" y="25" width="8" height="4" rx="2" fill="#15803d"/>
          <rect x="38" y="37" width="8" height="4" rx="2" fill="#15803d"/>
          <ellipse cx="32" cy="32" rx="13" ry="10" fill="#dcfce7"/>
          ${eyes}${smile}
        </svg>`;
      case 'antibody':
        return `<svg viewBox="0 0 64 64" aria-hidden="true">
          <path d="M32 8 L52 16 V31 C52 43 43 52 32 56 C21 52 12 43 12 31 V16 Z" fill="#e0f2fe" stroke="#0369a1" stroke-width="3"/>
          <path d="M22 18 L32 28 L42 18 M32 28 V46" fill="none" stroke="#0284c7" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
          ${eyes}
        </svg>`;
      case 'mito':
        return `<svg viewBox="0 0 64 64" aria-hidden="true">
          <rect x="10" y="18" width="44" height="28" rx="14" fill="#fed7aa" stroke="#9a3412" stroke-width="3"/>
          <path d="M16 32 Q20 22 24 32 T32 32 T40 32 T48 32" fill="none" stroke="#ea580c" stroke-width="3" stroke-linecap="round"/>
          <circle cx="32" cy="32" r="11" fill="#fff7ed" fill-opacity="0.9"/>
          ${eyes}${smile}
        </svg>`;
      case 'cell':
        return `<svg viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="32" r="22" fill="#fce7f3" stroke="#be185d" stroke-width="3.5" stroke-dasharray="5 3"/>
          <circle cx="32" cy="32" r="14" fill="#f9a8d4" stroke="#9d174d" stroke-width="2"/>
          <circle cx="19" cy="21" r="3" fill="#be185d"/><circle cx="46" cy="43" r="3.5" fill="#be185d"/>
          ${eyes}${smile}
        </svg>`;
      case 'micro':
        return `<svg viewBox="0 0 64 64" aria-hidden="true">
          <rect x="18" y="48" width="28" height="6" rx="3" fill="#e2e8f0"/>
          <path d="M26 48 V36 Q26 24 38 24" fill="none" stroke="#f0fdfa" stroke-width="5"/>
          <rect x="29" y="12" width="10" height="22" rx="3" transform="rotate(28 34 23)" fill="#99f6e4" stroke="#0f766e" stroke-width="2.5"/>
          <rect x="20" y="39" width="22" height="4" rx="2" fill="#fde047"/>
          <circle cx="46" cy="18" r="5" fill="#fde047"/>
        </svg>`;
      case 'enzyme':
        return `<svg viewBox="0 0 64 64" aria-hidden="true">
          <path d="M32 10 A22 22 0 1 0 54 32 L40 32 L36 22 L28 22 Z" fill="#fef08a" stroke="#854d0e" stroke-width="3"/>
          <circle cx="48" cy="21" r="6.5" fill="#38bdf8" stroke="#0369a1" stroke-width="2.2"/>
          <circle cx="24" cy="28" r="2.7" fill="#0f172a"/><circle cx="24" cy="27" r="1" fill="#fff"/>
          <path d="M22 39 Q29 43 36 39" fill="none" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/>
        </svg>`;
      case 'phage':
        return `<svg viewBox="0 0 64 64" aria-hidden="true">
          <polygon points="32,8 46,16 46,30 32,38 18,30 18,16" fill="#ddd6fe" stroke="#4c1d95" stroke-width="2.8"/>
          <line x1="32" y1="38" x2="32" y2="50" stroke="#e9d5ff" stroke-width="5"/>
          <path d="M32 48 L16 55 M32 48 L48 55 M32 48 L22 44 M32 48 L42 44" stroke="#fde047" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="27" cy="22" r="2.5" fill="#1e1b4b"/><circle cx="37" cy="22" r="2.5" fill="#1e1b4b"/>
          <path d="M27 28 Q32 32 37 28" fill="none" stroke="#1e1b4b" stroke-width="2" stroke-linecap="round"/>
        </svg>`;
      case 'turtle':
        return `<svg viewBox="0 0 64 64" aria-hidden="true">
          <ellipse cx="14" cy="26" rx="5" ry="9" transform="rotate(-35 14 26)" fill="#6ee7b7"/>
          <ellipse cx="50" cy="26" rx="5" ry="9" transform="rotate(35 50 26)" fill="#6ee7b7"/>
          <ellipse cx="32" cy="34" rx="18" ry="15" fill="#10b981" stroke="#064e3b" stroke-width="3"/>
          <circle cx="32" cy="15" r="7" fill="#6ee7b7" stroke="#064e3b" stroke-width="2.5"/>
          <circle cx="29.5" cy="14" r="1.5" fill="#064e3b"/><circle cx="34.5" cy="14" r="1.5" fill="#064e3b"/>
          <polygon points="32,24 41,30 38,41 26,41 23,30" fill="#a7f3d0" stroke="#065f46" stroke-width="2"/>
        </svg>`;
      case 'owl':
        return `<svg viewBox="0 0 64 64" aria-hidden="true">
          <path d="M16 14 L22 22 H42 L48 14 L50 38 C50 49 42 54 32 54 C22 54 14 49 14 38 Z" fill="#fef3c7" stroke="#92400e" stroke-width="3"/>
          <circle cx="25" cy="30" r="7" fill="#fff" stroke="#78350f" stroke-width="2.2"/>
          <circle cx="39" cy="30" r="7" fill="#fff" stroke="#78350f" stroke-width="2.2"/>
          <circle cx="25" cy="30" r="3" fill="#0f172a"/><circle cx="39" cy="30" r="3" fill="#0f172a"/>
          <polygon points="29,36 35,36 32,42" fill="#ea580c"/>
        </svg>`;
      case 'fox':
      default:
        return `<svg viewBox="0 0 64 64" aria-hidden="true">
          <polygon points="16,14 28,24 14,34" fill="#fb7185" stroke="#881337" stroke-width="2.5"/>
          <polygon points="48,14 36,24 50,34" fill="#fb7185" stroke="#881337" stroke-width="2.5"/>
          <ellipse cx="32" cy="37" rx="18" ry="15" fill="#fff1f2" stroke="#881337" stroke-width="2.8"/>
          <path d="M16 32 Q32 16 48 32 L32 39 Z" fill="#e11d48"/>
          ${eyes}
          <circle cx="32" cy="40" r="3" fill="#0f172a"/>
        </svg>`;
    }
  }

  function render(id, opts = {}) {
    const size = Number(opts.size) || 48;
    const isBot = id === 'bot' || Boolean(opts.isBot);
    const meta = isBot
      ? { id: 'bot', name: 'Bot Sinh học KNTT', bg: 'linear-gradient(135deg,#0f172a,#334155)' }
      : (AVATARS.find(a => a.id === id) || AVATARS[0]);
    const rank = isBot
      ? { id: opts.botDiff === 'hard' ? 'nebula' : (opts.botDiff === 'easy' ? 'silver' : 'gold'), label: 'AI', ring: opts.botDiff === 'hard' ? 'linear-gradient(135deg,#ef4444,#f97316)' : (opts.botDiff === 'easy' ? 'linear-gradient(135deg,#38bdf8,#94a3b8)' : 'linear-gradient(135deg,#f59e0b,#fde047)') }
      : getRank(opts.xp, opts.streak);
    const moodCls = opts.mood ? `da-av-${opts.mood}` : '';
    const ringPad = Math.max(2, Math.round(size * 0.065));
    return `
      <span class="da-avatar-wrap ${moodCls}" style="width:${size}px;height:${size}px;padding:${ringPad}px;background:${rank.ring};border-radius:50%;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 4px 12px rgba(0,0,0,.22)" title="${meta.name} (${rank.label})">
        <span style="width:100%;height:100%;border-radius:50%;background:${meta.bg};display:flex;align-items:center;justify-content:center;overflow:hidden">
          ${svgArt(isBot ? 'bot' : meta.id, opts.botDiff)}
        </span>
      </span>`;
  }

  window.APP_DUEL_AVATARS = {
    AVATARS,
    getSelectedId,
    setSelectedId,
    getRank,
    render
  };
})();
