/**
 * Thư viện minh hoạ sinh vật & sinh thái VECTOR 3D-SHADED 100% OFFLINE
 * Dùng chung cho Sách đúc túi Sinh 12 (Canvas 2D & inline SVG).
 * Không phụ thuộc ảnh ngoài hay emoji hệ điều hành → đồng nhất đẹp trên Windows / Android / iOS.
 */
window.APP_PB_SPRITES = (function () {
  // ===== 1. INLINE SVG (dùng trong các sơ đồ SVG tĩnh b23, b28, b30...) =====
  function svg(key, x = 0, y = 0, scale = 1) {
    const map = {
      tilapia: `
        <defs>
          <radialGradient id="spTilB" cx="42%" cy="34%" r="68%">
            <stop offset="0%" stop-color="#e0f2fe"/><stop offset="48%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0f766e"/>
          </radialGradient>
        </defs>
        <path d="M-24 0 L-36 -11 L-32 0 L-36 11 Z" fill="#0d9488" stroke="#115e59" stroke-width="1"/>
        <path d="M-12 -11 Q2 -22 14 -9 Z" fill="#14b8a6" stroke="#115e59" stroke-width="0.9"/>
        <path d="M-10 10 Q0 17 8 10 Z" fill="#0f766e"/>
        <ellipse cx="0" cy="0" rx="24" ry="12" fill="url(#spTilB)" stroke="#0f766e" stroke-width="1.2"/>
        <path d="M-8 -8 Q-6 0 -8 8 M-1 -10 Q1 0 -1 10 M6 -9 Q8 0 6 9" stroke="rgba(15,23,42,0.28)" stroke-width="2" fill="none" stroke-linecap="round"/>
        <path d="M11 -7 Q15 0 11 7" stroke="#0f766e" stroke-width="1.4" fill="none"/>
        <ellipse cx="3" cy="-5" rx="12" ry="3" fill="rgba(255,255,255,0.42)"/>
        <circle cx="17" cy="-2" r="2.6" fill="#0f172a"/><circle cx="17.8" cy="-2.8" r="0.9" fill="#ffffff"/>
      `,
      carp: `
        <defs>
          <radialGradient id="spCarpB" cx="40%" cy="32%" r="70%">
            <stop offset="0%" stop-color="#fef08a"/><stop offset="52%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#b45309"/>
          </radialGradient>
        </defs>
        <path d="M-20 0 L-30 -9 L-26 0 L-30 9 Z" fill="#d97706" stroke="#92400e" stroke-width="0.9"/>
        <path d="M-8 -9 Q2 -16 10 -8 Z" fill="#f59e0b"/>
        <ellipse cx="0" cy="0" rx="20" ry="10" fill="url(#spCarpB)" stroke="#b45309" stroke-width="1.1"/>
        <path d="M19 2 L24 6 M19 4 L23 8" stroke="#92400e" stroke-width="1.1" stroke-linecap="round"/>
        <ellipse cx="2" cy="-4" rx="10" ry="2.4" fill="rgba(255,255,255,0.45)"/>
        <circle cx="14" cy="-2" r="2.2" fill="#0f172a"/><circle cx="14.7" cy="-2.6" r="0.8" fill="#ffffff"/>
      `,
      rock: `
        <ellipse cx="0" cy="8" rx="22" ry="5" fill="rgba(15,23,42,0.16)"/>
        <path d="M-20 8 L-16 -6 L-2 -12 L14 -5 L20 8 Z" fill="#94a3b8" stroke="#475569" stroke-width="1.2"/>
        <path d="M-16 -6 L-2 -12 L6 -2 L-10 2 Z" fill="#cbd5e1"/>
        <path d="M6 -2 L14 -5 L20 8 L4 8 Z" fill="#64748b"/>
      `,
      lichen: `
        <ellipse cx="0" cy="10" rx="22" ry="5" fill="rgba(15,23,42,0.14)"/>
        <path d="M-19 10 L-15 -4 L0 -10 L14 -3 L19 10 Z" fill="#94a3b8" stroke="#475569" stroke-width="1.1"/>
        <ellipse cx="-6" cy="-5" rx="8" ry="4.5" fill="#84cc16"/><ellipse cx="6" cy="-2" rx="7" ry="3.8" fill="#65a30d"/>
        <ellipse cx="-2" cy="-6.5" rx="5" ry="2.2" fill="#bef264" opacity="0.75"/>
      `,
      grass: `
        <ellipse cx="0" cy="12" rx="18" ry="4" fill="rgba(15,23,42,0.14)"/>
        <path d="M-12 12 Q-18 -6 -22 -14 Q-12 -4 -7 12 Z" fill="#16a34a"/>
        <path d="M-6 12 Q-8 -10 -4 -22 Q0 -8 1 12 Z" fill="#22c55e"/>
        <path d="M2 12 Q6 -8 13 -19 Q12 -4 7 12 Z" fill="#15803d"/>
        <path d="M8 12 Q16 -2 22 -10 Q18 2 12 12 Z" fill="#4ade80"/>
        <circle cx="-4" cy="-20" r="2.2" fill="#eab308"/><circle cx="13" cy="-18" r="2.1" fill="#eab308"/>
      `,
      pine: `
        <ellipse cx="0" cy="16" rx="18" ry="4.5" fill="rgba(15,23,42,0.16)"/>
        <rect x="-4" y="4" width="8" height="13" rx="2" fill="#78350f"/>
        <polygon points="0,-24 -20,2 20,2" fill="#15803d"/>
        <polygon points="0,-32 -16,-10 16,-10" fill="#16a34a"/>
        <polygon points="0,-38 -11,-21 11,-21" fill="#22c55e"/>
        <polygon points="0,-38 -11,-21 0,-21" fill="rgba(255,255,255,0.14)"/>
      `,
      bigTree: `
        <ellipse cx="0" cy="18" rx="22" ry="5" fill="rgba(15,23,42,0.18)"/>
        <path d="M-6 18 L-4 -4 L4 -4 L7 18 Z" fill="#78350f" stroke="#451a03" stroke-width="0.9"/>
        <circle cx="-13" cy="-12" r="14" fill="#15803d"/>
        <circle cx="13" cy="-11" r="13.5" fill="#166534"/>
        <circle cx="0" cy="-23" r="16.5" fill="#16a34a"/>
        <circle cx="-5" cy="-27" r="9.5" fill="#4ade80" opacity="0.55"/>
      `,
      sun: `
        <circle cx="0" cy="0" r="12" fill="#facc15" stroke="#eab308" stroke-width="1.5"/>
        <circle cx="-3" cy="-3" r="5" fill="#fef08a" opacity="0.8"/>
      `,
      mushroom: `
        <ellipse cx="0" cy="12" rx="14" ry="3.5" fill="rgba(15,23,42,0.16)"/>
        <rect x="-4.5" y="-2" width="9" height="14" rx="3.5" fill="#fef3c7" stroke="#d97706" stroke-width="1"/>
        <path d="M-16 0 Q-15 -16 0 -16 Q15 -16 16 0 Z" fill="#ea580c" stroke="#9a3412" stroke-width="1"/>
        <ellipse cx="-6" cy="-7" rx="3.2" ry="2.2" fill="#ffedd5" opacity="0.9"/>
        <circle cx="6" cy="-8" r="2.5" fill="#ffedd5" opacity="0.85"/>
        <circle cx="1" cy="-12" r="1.8" fill="#ffedd5" opacity="0.8"/>
      `
    };
    const body = map[key] || '';
    return `<g transform="translate(${x},${y}) scale(${scale})">${body}</g>`;
  }

  // ===== 2. CANVAS 2D 3D-SHADED PAINTERS =====
  function shadow(ctx, x, y, rx, ry, alpha = 0.16) {
    ctx.save();
    ctx.fillStyle = `rgba(15,23,42,${alpha})`;
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function gradSphere(ctx, x, y, r, cLight, cMid, cDark) {
    const g = ctx.createRadialGradient(x - r * 0.34, y - r * 0.34, r * 0.08, x, y, r);
    g.addColorStop(0, cLight); g.addColorStop(0.55, cMid); g.addColorStop(1, cDark);
    return g;
  }

  function drawRabbit(ctx, x, y, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    shadow(ctx, 0, 14, 15, 4, 0.16);
    // Đuôi bông
    ctx.fillStyle = gradSphere(ctx, -12, 4, 6, '#ffffff', '#f1f5f9', '#cbd5e1');
    ctx.beginPath(); ctx.arc(-12, 4, 5.5, 0, Math.PI * 2); ctx.fill();
    // Tai dài
    [[-3, -15, -0.18], [5, -15, 0.18]].forEach(([ex, ey, rot]) => {
      ctx.save(); ctx.translate(ex, ey); ctx.rotate(rot);
      ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(0, 0, 4.2, 10.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fda4af';
      ctx.beginPath(); ctx.ellipse(0, 1, 2, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });
    // Thân
    ctx.fillStyle = gradSphere(ctx, -1, 4, 13, '#ffffff', '#f1f5f9', '#cbd5e1');
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(-1, 5, 11.5, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Đầu
    ctx.fillStyle = gradSphere(ctx, 4, -5, 9, '#ffffff', '#f8fafc', '#cbd5e1');
    ctx.beginPath(); ctx.arc(4, -5, 8.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Mắt bóng & mũi hồng
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(7.5, -6, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(8.1, -6.6, 0.7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fb7185'; ctx.beginPath(); ctx.arc(11.5, -3.5, 1.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawFox(ctx, x, y, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    shadow(ctx, 0, 14, 17, 4, 0.18);
    // Đuôi xù cam đầu trắng
    ctx.fillStyle = '#ea580c';
    ctx.beginPath(); ctx.moveTo(-8, 6); ctx.quadraticCurveTo(-24, 0, -21, -9); ctx.quadraticCurveTo(-13, -10, -7, 1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(-20, -8, 3.8, 0, Math.PI * 2); ctx.fill();
    // Thân
    ctx.fillStyle = gradSphere(ctx, -1, 4, 13, '#fb923c', '#ea580c', '#9a3412');
    ctx.beginPath(); ctx.ellipse(-1, 5, 11.5, 8.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffedd5';
    ctx.beginPath(); ctx.ellipse(5, 7, 5, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    // Tai tam giác
    ctx.fillStyle = '#ea580c';
    ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(-2, -19); ctx.lineTo(5, -13); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(7, -11); ctx.lineTo(10, -19); ctx.lineTo(13, -10); ctx.closePath(); ctx.fill();
    // Đầu
    ctx.fillStyle = gradSphere(ctx, 6, -5, 9.5, '#fdba74', '#ea580c', '#9a3412');
    ctx.beginPath(); ctx.ellipse(6.5, -5, 9.2, 7.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff7ed';
    ctx.beginPath(); ctx.moveTo(4, -2); ctx.lineTo(15.5, -2.5); ctx.lineTo(6, 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(15, -3, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(9, -6.5, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(9.5, -7, 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawFish(ctx, x, y, s = 1, marked = false, colA = '#bae6fd', colB = '#0284c7', colC = '#0c4a6e') {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = colB;
    ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(-22, -8); ctx.lineTo(-18, 0); ctx.lineTo(-22, 8); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-6, -7); ctx.quadraticCurveTo(2, -14, 7, -6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = gradSphere(ctx, 0, -2, 16, colA, colB, colC);
    ctx.strokeStyle = colC; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(0, 0, 14, 7.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath(); ctx.ellipse(2, -3.2, 7.5, 2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(15,23,42,0.22)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(4, 0, 4.8, -0.7, 0.7); ctx.stroke();
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(9, -1.8, 1.9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(9.7, -2.4, 0.75, 0, Math.PI * 2); ctx.fill();
    if (marked) {
      ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#92400e'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(-2, -1, 3.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  function drawFrog(ctx, x, y, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    shadow(ctx, 0, 11, 14, 3.8, 0.16);
    ctx.fillStyle = '#15803d';
    ctx.beginPath(); ctx.ellipse(-10, 6, 7, 4.5, -0.35, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(10, 6, 7, 4.5, 0.35, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = gradSphere(ctx, 0, 1, 13, '#86efac', '#16a34a', '#14532d');
    ctx.beginPath(); ctx.ellipse(0, 2, 12, 9.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#dcfce7'; ctx.beginPath(); ctx.ellipse(0, 6, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
    [[-6, -7], [6, -7]].forEach(([ex, ey]) => {
      ctx.fillStyle = '#16a34a'; ctx.beginPath(); ctx.arc(ex, ey, 4.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(ex, ey, 3.1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(ex, ey, 1.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + 0.6, ey - 0.6, 0.6, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  }

  function drawLizard(ctx, x, y, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    shadow(ctx, 0, 10, 16, 3.5, 0.14);
    ctx.strokeStyle = '#0f766e'; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-10, 4); ctx.quadraticCurveTo(-22, 6, -20, -6); ctx.stroke();
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(-4, 4); ctx.lineTo(-9, 10); ctx.moveTo(6, 4); ctx.lineTo(10, 10); ctx.stroke();
    ctx.fillStyle = gradSphere(ctx, 0, 1, 14, '#5eead4', '#0d9488', '#115e59');
    ctx.beginPath(); ctx.ellipse(0, 2, 13, 6.2, -0.05, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(13, -1, 7.2, 5, 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(15, -2.5, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(15.5, -3, 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawCroc(ctx, x, y, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    shadow(ctx, 0, 9, 20, 3.5, 0.16);
    ctx.fillStyle = gradSphere(ctx, -4, 1, 18, '#a3e635', '#4d7c0f', '#365314');
    ctx.beginPath(); ctx.ellipse(-6, 3, 14, 6.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-18, 2); ctx.lineTo(-27, 6); ctx.lineTo(-14, 7); ctx.closePath(); ctx.fill();
    // Mõm dài
    ctx.beginPath(); ctx.roundRect(2, -2, 22, 7.5, 3.5); ctx.fill();
    // Gờ lưng
    ctx.fillStyle = '#3f6212';
    [-12, -6, 0].forEach(rx => { ctx.beginPath(); ctx.moveTo(rx - 2.5, -2); ctx.lineTo(rx, -6.5); ctx.lineTo(rx + 2.5, -2); ctx.closePath(); ctx.fill(); });
    ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(8, -3.5, 2.7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(8.4, -3.5, 1.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawBird(ctx, x, y, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    shadow(ctx, 0, 12, 13, 3.5, 0.14);
    ctx.fillStyle = '#0284c7';
    ctx.beginPath(); ctx.moveTo(-8, 2); ctx.lineTo(-19, -5); ctx.lineTo(-16, 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = gradSphere(ctx, 1, 0, 12, '#7dd3fc', '#0284c7', '#0c4a6e');
    ctx.beginPath(); ctx.ellipse(0, 1, 12, 8.5, -0.15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.ellipse(3, 5, 7, 4.5, -0.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0369a1';
    ctx.beginPath(); ctx.moveTo(-5, -2); ctx.quadraticCurveTo(-11, -14, 3, -9); ctx.quadraticCurveTo(5, -2, -5, -2); ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath(); ctx.moveTo(10.5, -2); ctx.lineTo(18, 0.5); ctx.lineTo(10.5, 3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(7.5, -2.2, 1.7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(8.1, -2.8, 0.65, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawEagle(ctx, x, y, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // Đôi cánh sải rộng 3D nâu vàng
    ctx.fillStyle = gradSphere(ctx, -10, -2, 18, '#a16207', '#713f12', '#422006');
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.quadraticCurveTo(-16, -18, -28, -8); ctx.quadraticCurveTo(-20, 4, -4, 4); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.quadraticCurveTo(16, -18, 28, -8); ctx.quadraticCurveTo(20, 4, 4, 4); ctx.closePath(); ctx.fill();
    // Đuôi trắng
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.moveTo(-4, 5); ctx.lineTo(-9, 15); ctx.lineTo(9, 15); ctx.lineTo(4, 5); ctx.closePath(); ctx.fill();
    // Thân & đầu trắng
    ctx.fillStyle = '#713f12'; ctx.beginPath(); ctx.ellipse(0, 1, 6.5, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = gradSphere(ctx, 0, -9, 6, '#ffffff', '#f1f5f9', '#cbd5e1');
    ctx.beginPath(); ctx.arc(0, -9, 5.2, 0, Math.PI * 2); ctx.fill();
    // Mỏ vàng cong
    ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.moveTo(3, -10); ctx.lineTo(10, -8); ctx.lineTo(4, -6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(2, -10, 1.1, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawAlgae(ctx, x, y, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    [[-10, 6, 8, '#15803d'], [9, 5, 9, '#16a34a'], [0, -6, 10, '#22c55e']].forEach(([cx, cy, r, col]) => {
      ctx.fillStyle = gradSphere(ctx, cx, cy, r, '#bbf7d0', col, '#14532d');
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.strokeStyle = '#15803d'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-4, 14); ctx.quadraticCurveTo(-8, 2, -2, -10); ctx.moveTo(5, 14); ctx.quadraticCurveTo(9, 2, 3, -8); ctx.stroke();
    ctx.restore();
  }

  function drawShrimp(ctx, x, y, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = '#ea580c'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(10, -5); ctx.quadraticCurveTo(18, -14, 24, -10); ctx.moveTo(10, -3); ctx.quadraticCurveTo(19, -8, 23, -3); ctx.stroke();
    ctx.fillStyle = gradSphere(ctx, 0, 0, 14, '#fed7aa', '#fb923c', '#c2410c');
    ctx.beginPath(); ctx.arc(0, 2, 11, Math.PI * 0.9, Math.PI * 2.15); ctx.quadraticCurveTo(5, -2, -11, 6); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-10, 6); ctx.lineTo(-19, 2); ctx.lineTo(-16, 12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(7, -2.5, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawSnail(ctx, x, y, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    shadow(ctx, 0, 10, 14, 3.2, 0.16);
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath(); ctx.ellipse(2, 7, 14, 4.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(12, 5); ctx.lineTo(17, -2); ctx.moveTo(14, 6); ctx.lineTo(20, 0); ctx.stroke();
    ctx.fillStyle = gradSphere(ctx, -2, 0, 11, '#fde68a', '#d97706', '#78350f');
    ctx.beginPath(); ctx.arc(-2, -1, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(-2, -1, 5.5, 0.4, Math.PI * 1.9); ctx.stroke();
    ctx.beginPath(); ctx.arc(-2, -1, 2.2, 0, Math.PI * 1.5); ctx.stroke();
    ctx.restore();
  }

  function drawTree(ctx, x, y, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    shadow(ctx, 0, 18, 16, 4, 0.16);
    ctx.fillStyle = '#78350f';
    ctx.beginPath(); ctx.roundRect(-4.5, 2, 9, 17, 2); ctx.fill();
    ctx.fillStyle = gradSphere(ctx, -9, -5, 11, '#4ade80', '#16a34a', '#14532d');
    ctx.beginPath(); ctx.arc(-9, -5, 10.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = gradSphere(ctx, 9, -4, 10.5, '#4ade80', '#15803d', '#14532d');
    ctx.beginPath(); ctx.arc(9, -4, 10.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = gradSphere(ctx, 0, -14, 13, '#86efac', '#16a34a', '#14532d');
    ctx.beginPath(); ctx.arc(0, -13, 12.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawRootNodule(ctx, x, y, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // Thân lá họ Đậu nhỏ trên mặt đất
    ctx.fillStyle = '#16a34a';
    ctx.beginPath(); ctx.ellipse(-7, -11, 7, 3.8, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(7, -11, 7, 3.8, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#15803d'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(0, 2); ctx.stroke();
    // Hệ rễ + các nốt sần Rhizobium hồng cam
    ctx.strokeStyle = '#a16207'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(0, 2); ctx.quadraticCurveTo(-8, 10, -12, 18); ctx.moveTo(0, 2); ctx.lineTo(0, 19); ctx.moveTo(0, 2); ctx.quadraticCurveTo(9, 10, 13, 18); ctx.stroke();
    [[-7, 10], [-10, 15], [1, 12], [8, 11], [11, 16]].forEach(([nx, ny]) => {
      ctx.fillStyle = gradSphere(ctx, nx, ny, 3.8, '#fda4af', '#e11d48', '#881337');
      ctx.beginPath(); ctx.arc(nx, ny, 3.4, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  }

  function drawFactory(ctx, x, y, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = gradSphere(ctx, 2, -16, 12, '#e2e8f0', '#94a3b8', '#475569');
    ctx.beginPath(); ctx.arc(4, -15, 7, 0, Math.PI * 2); ctx.arc(12, -20, 6, 0, Math.PI * 2); ctx.arc(-5, -13, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#475569';
    ctx.fillRect(-10, -9, 6, 14); ctx.fillRect(0, -11, 6, 16);
    ctx.fillStyle = '#334155';
    ctx.beginPath(); ctx.roundRect(-16, 2, 32, 14, 2); ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-12, 6, 5, 4); ctx.fillRect(-3, 6, 5, 4); ctx.fillRect(6, 6, 5, 4);
    ctx.restore();
  }

  function drawEarth(ctx, x, y, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    shadow(ctx, 0, 16, 12, 3.2, 0.16);
    ctx.fillStyle = gradSphere(ctx, 0, 0, 15, '#7dd3fc', '#0284c7', '#1e3a8a');
    ctx.beginPath(); ctx.arc(0, 0, 14.5, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, 14.5, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = gradSphere(ctx, -4, -3, 10, '#86efac', '#16a34a', '#14532d');
    ctx.beginPath(); ctx.ellipse(-5, -4, 7.5, 5.5, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(7, 5, 6.2, 7.5, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.38)';
    ctx.beginPath(); ctx.ellipse(-5, -7, 6, 2.5, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  function drawSolar(ctx, x, y, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#475569'; ctx.fillRect(-2, 4, 4, 10); ctx.fillRect(-8, 12, 16, 3);
    ctx.beginPath(); ctx.moveTo(-14, -8); ctx.lineTo(14, -8); ctx.lineTo(18, 6); ctx.lineTo(-10, 6); ctx.closePath();
    ctx.fillStyle = '#0369a1'; ctx.fill(); ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.strokeStyle = 'rgba(224,242,254,0.65)'; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(-12, -1); ctx.lineTo(16, -1); ctx.moveTo(-3, -8); ctx.lineTo(-1, 6); ctx.moveTo(6, -8); ctx.lineTo(8, 6); ctx.stroke();
    ctx.restore();
  }

  function drawTurbine(ctx, x, y, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#cbd5e1'; ctx.beginPath(); ctx.moveTo(-3, 16); ctx.lineTo(-1.2, -5); ctx.lineTo(1.2, -5); ctx.lineTo(3, 16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#0f766e';
    [0, 2.094, 4.188].forEach(ang => {
      ctx.save(); ctx.translate(0, -5); ctx.rotate(ang - 0.35);
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#64748b'; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(3, -8, 1, -15); ctx.quadraticCurveTo(-2, -8, 0, 0); ctx.fill(); ctx.stroke();
      ctx.restore();
    });
    ctx.fillStyle = '#0f766e'; ctx.beginPath(); ctx.arc(0, -5, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawMushroom(ctx, x, y, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    shadow(ctx, 0, 13, 11, 3, 0.16);
    ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = '#d97706'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect(-4, -1, 8, 13, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = gradSphere(ctx, 0, -7, 14, '#fdba74', '#ea580c', '#9a3412');
    ctx.beginPath(); ctx.moveTo(-14, 0); ctx.quadraticCurveTo(-13, -15, 0, -15); ctx.quadraticCurveTo(13, -15, 14, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff7ed';
    ctx.beginPath(); ctx.ellipse(-5, -6, 2.8, 2, 0, 0, Math.PI * 2); ctx.arc(5, -7, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawOrchid(ctx, x, y, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    [0, 1.25, 2.5, 3.75, 5].forEach(a => {
      ctx.save(); ctx.rotate(a);
      ctx.fillStyle = gradSphere(ctx, 0, -7, 7, '#fbcfe8', '#db2777', '#9d174d');
      ctx.beginPath(); ctx.ellipse(0, -7, 4.5, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });
    ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawBuffalo(ctx, x, y, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    shadow(ctx, 0, 13, 17, 4, 0.16);
    ctx.fillStyle = gradSphere(ctx, -2, 2, 16, '#94a3b8', '#475569', '#1e293b');
    ctx.beginPath(); ctx.ellipse(-2, 3, 14, 9.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(12, -2, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(10, -7); ctx.quadraticCurveTo(4, -14, 9, -15); ctx.moveTo(14, -7); ctx.quadraticCurveTo(20, -14, 15, -15); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(14, -3, 1.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawWorm(ctx, x, y, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = '#e11d48'; ctx.lineWidth = 5.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-14, 6); ctx.bezierCurveTo(-6, -12, 6, 14, 14, -4); ctx.stroke();
    ctx.strokeStyle = '#fda4af'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-13, 4); ctx.bezierCurveTo(-6, -13, 6, 12, 13, -5); ctx.stroke();
    ctx.restore();
  }

  function drawRedTide(ctx, x, y, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    [[-8, 2, 9], [4, -4, 10], [10, 4, 8], [-2, 6, 7]].forEach(([cx, cy, r]) => {
      ctx.fillStyle = gradSphere(ctx, cx, cy, r, '#fca5a5', '#dc2626', '#7f1d1d');
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(-4, -2, 1.6, 0, Math.PI * 2); ctx.arc(6, 2, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawWave(ctx, x, y, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = gradSphere(ctx, 0, 2, 18, '#7dd3fc', '#0284c7', '#0369a1');
    ctx.beginPath(); ctx.roundRect(-18, -8, 36, 18, 8); ctx.fill();
    ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-13, -1); ctx.quadraticCurveTo(-6, -6, 0, -1); ctx.quadraticCurveTo(6, 4, 13, -1); ctx.stroke();
    ctx.restore();
  }

  const PAINTERS = {
    rabbit: drawRabbit, fox: drawFox, fish: drawFish, frog: drawFrog,
    lizard: drawLizard, croc: drawCroc, bird: drawBird, eagle: drawEagle,
    algae: drawAlgae, shrimp: drawShrimp, snail: drawSnail, tree: drawTree,
    rootNodule: drawRootNodule, factory: drawFactory, earth: drawEarth,
    solar: drawSolar, turbine: drawTurbine, mushroom: drawMushroom,
    orchid: drawOrchid, buffalo: drawBuffalo, worm: drawWorm,
    redTide: drawRedTide, wave: drawWave
  };

  function draw(ctx, key, x, y, scale = 1, ...extra) {
    const fn = PAINTERS[key];
    if (fn) fn(ctx, x, y, scale, ...extra);
  }

  return { svg, draw, has: (k) => Boolean(PAINTERS[k]) };
})();
