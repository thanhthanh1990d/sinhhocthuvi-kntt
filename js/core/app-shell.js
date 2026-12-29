/**
 * App Shell trung tâm (Sinhhocthuvi-KNTT):
 * Điều phối Trang Tổng quan (Hub Dashboard), Thanh chuyên đề, Vai trò HS/GV,
 * Thử thách & Thách đấu đa chuyên đề, Top 10 (Hôm nay & Tổng XP), Hồ sơ 12 danh hiệu,
 * Quản trị PIN/Google Auth/Firebase & Xuất phiếu.
 */
window.APP_SHELL = (function () {
  const TOPICS = window.APP_TOPICS;
  const STUDENT = window.APP_STUDENT;
  const CLOUD = window.APP_CLOUD;
  const ANALYTICS = window.APP_ANALYTICS;
  const CHALLENGE = window.APP_CHALLENGE;
  const EXPORT = window.APP_EXPORT;

  const $ = id => document.getElementById(id);

  let xpToastTimer = null;
  let audioCtx = null;
  let mountedTopicId = null;

  const state = {
    activeTopicId: 'home', // 'home' | topicId
    userRole: 'student',   // 'student' | 'teacher'
    appMode: 'practice',   // 'practice' | 'challenge'
    teacherMode: false,
    isVerifiedTeacherSession: false,
    projectorMode: false,
    fullscreenActive: false,
    soundEnabled: true,
    sidebarCollapsed: false,
    sidebarManualCollapsed: false,
    pendingDuel: null,
    pendingTopicId: '',
    pendingSetId: '',
    top10Mode: 'daily',    // 'daily' | 'total'
    challenge: {
      phase: 'setup',      // 'setup' | 'running' | 'finished'
      topicId: 'all',      // 'all' | ready topicId
      scopeId: 'all',      // 'all' | sub-item id
      count: 6,
      seed: '',
      duel: null,
      duelOutcome: null,
      secsUsed: 0,
      questions: [],
      currentIndex: 0,
      answers: {},
      timeLeft: 0,
      timerId: null,
      startedAt: 0,
      finishedAt: 0,
      results: [],
      xpEarned: 0
    }
  };

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatClock(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function playAnswerEffect(isCorrect, targetEl) {
    if (targetEl) {
      targetEl.classList.remove('fx-correct', 'fx-wrong');
      void targetEl.offsetWidth;
      targetEl.classList.add(isCorrect ? 'fx-correct' : 'fx-wrong');
    }
    if (!state.soundEnabled) return;
    try {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return;
      if (!audioCtx) audioCtx = new AudioCtor();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      const now = audioCtx.currentTime;
      const notes = isCorrect ? [523.25, 659.25, 783.99] : [261.63, 220];
      notes.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = isCorrect ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        gain.gain.setValueAtTime(0.08, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.18);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.2);
      });
    } catch (e) {}
  }

  function updateSoundUI() {
    const btn = $('btn-sound-toggle');
    const icon = $('sound-icon');
    if (!btn || !icon) return;
    icon.textContent = state.soundEnabled ? '🔊' : '🔇';
    btn.classList.toggle('active', state.soundEnabled);
  }

  function showXpToast(res) {
    const toast = $('xp-toast');
    if (!toast || !res || !res.awarded) return;
    clearTimeout(xpToastTimer);
    if (res.leveledUp && res.newRank) {
      toast.className = 'xp-toast level-up';
      toast.innerHTML = `
        <div style="font-size:1rem">🎉 <strong>THĂNG CẤP! Đạt Lv.${res.newRank.level}</strong></div>
        <div>${res.newRank.icon} Danh hiệu mới: <strong>${escapeHtml(res.newRank.title)}</strong> (+${res.xpAdded} XP)</div>
      `;
    } else {
      toast.className = 'xp-toast';
      toast.innerHTML = `⚡ <strong>+${res.xpAdded} XP</strong> • ${escapeHtml(res.reason || 'Chính xác!')}`;
    }
    toast.classList.remove('hidden');
    xpToastTimer = setTimeout(() => {
      toast.classList.add('hidden');
    }, res.leveledUp ? 4200 : 2500);
    syncLeaderboardSilent();
  }

  function syncLeaderboardSilent(extraStats = {}) {
    if (CLOUD && CLOUD.isReady()) {
      CLOUD.syncLeaderboardEntry({ skipIfZero: true, ...extraStats });
    }
  }

  function isManualStudentPreview() {
    try { return sessionStorage.getItem('sh12_manual_stu_preview') === '1'; } catch (e) { return false; }
  }

  function getTeacherDisplayName(fallbackUser) {
    const rec = CLOUD && CLOUD.getCachedTeacherState ? (CLOUD.getCachedTeacherState().record || null) : null;
    const u = fallbackUser || (CLOUD && CLOUD.getCurrentUser ? CLOUD.getCurrentUser() : null);
    const raw = (rec && (rec.fullName || rec.displayName)) || (u && (u.displayName || (u.email ? u.email.split('@')[0] : ''))) || '';
    return String(raw || '').trim().slice(0, 28);
  }

  function renderStudentPill() {
    const btn = $('btn-student-profile');
    const iconEl = $('stu-pill-icon');
    const textEl = $('stu-pill-text');
    if (!btn || !iconEl || !textEl) return;

    const isAdminUser = state.userRole === 'teacher' && Boolean(CLOUD && CLOUD.isSuperAdmin());
    if (state.userRole === 'teacher') {
      const nm = getTeacherDisplayName();
      btn.classList.add('has-name');
      btn.classList.toggle('is-admin-pill', isAdminUser);
      btn.classList.toggle('is-teacher-pill', !isAdminUser);
      iconEl.textContent = isAdminUser ? '🛡️' : '👩‍🏫';
      textEl.textContent = isAdminUser
        ? `Admin: ${nm || 'Quản trị viên'}`
        : `GV: ${nm || 'Giáo viên'}`;
      btn.title = isAdminUser ? 'Xem hồ sơ Quản trị viên & Kho tài nguyên' : 'Xem hồ sơ Giáo viên, thời hạn & Kho tài nguyên';
      return;
    }

    btn.classList.remove('is-admin-pill', 'is-teacher-pill');
    btn.title = 'Lưu Nickname, đăng nhập Google đồng bộ XP và xem 12 Danh hiệu';
    if (!STUDENT) return;
    const p = STUDENT.getActiveProfile();
    iconEl.textContent = p.rank.icon;
    btn.classList.toggle('has-name', !p.isGuest);
    if (p.isGuest) {
      textEl.textContent = `Đặt Nickname • Lv.${p.rank.level} (${p.xp} XP)`;
    } else {
      textEl.textContent = `${p.nickname} • Lv.${p.rank.level} (${p.xp} XP)`;
    }
  }

  function renderFooter() {
    if (!ANALYTICS) return;
    const cfg = ANALYTICS.getAdminConfig();
    const stats = ANALYTICS.getStats();
    const el = $('app-footer');
    if (!el) return;
    const parts = [];
    if (cfg.teacherName) parts.push(`<strong>${escapeHtml(cfg.teacherName)}</strong>`);
    if (cfg.schoolName) parts.push(escapeHtml(cfg.schoolName));
    if (cfg.footerNote) parts.push(escapeHtml(cfg.footerNote));
    parts.push(`Lượt truy cập trên thiết bị: <strong>${stats.sessions}</strong>`);
    el.innerHTML = parts.join(' • ');
  }

  function updateFullscreenUI() {
    const isNativeFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
    const active = isNativeFs || state.fullscreenActive;
    document.body.classList.toggle('fullscreen-active', active);
    const btn = $('btn-fullscreen');
    if (btn) {
      btn.classList.toggle('active', active);
      const lbl = btn.querySelector('span:last-child');
      if (lbl) lbl.textContent = active ? 'Thoát toàn màn hình' : 'Toàn màn hình';
    }
  }

  function tryEnterFullscreen() {
    const ua = navigator.userAgent || '';
    const isMobileLike = /iPhone|iPad|iPod|Android.*Mobile/i.test(ua);
    if (isMobileLike) return; // Không ép trên điện thoại / iOS Safari vì trình duyệt chặn
    const docEl = document.documentElement;
    const isNativeFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
    if (isNativeFs) return;
    state.fullscreenActive = true;
    updateFullscreenUI();
    try {
      if (docEl.requestFullscreen) {
        const p = docEl.requestFullscreen();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } else if (docEl.webkitRequestFullscreen) {
        docEl.webkitRequestFullscreen();
      }
    } catch (err) {}
  }

  function createTopicContext() {
    return {
      escapeHtml,
      getRole: () => state.userRole,
      isTeacherMode: () => state.teacherMode,
      setTeacherMode: val => {
        state.teacherMode = Boolean(val);
        if ($('btn-teacher')) $('btn-teacher').classList.toggle('active', state.teacherMode);
      },
      enterFullscreen: tryEnterFullscreen,
      isExamMode: () => Boolean(ANALYTICS && ANALYTICS.getAdminConfig().examMode),
      getAdminConfig: () => (ANALYTICS ? ANALYTICS.getAdminConfig() : {}),
      ensureTeacherGate,
      ensureAdminGate,
      isSuperAdmin: () => Boolean(CLOUD && CLOUD.isSuperAdmin()),
      getShareBaseUrl: getShareUrl,
      openShareCustom: opts => openShareModal(opts),
      getUiLabel: (k, fb = '') => getUiLabel(k, fb),
      getPendingSetId: () => state.pendingSetId,
      clearPendingSetId: () => { state.pendingSetId = ''; },
      playAnswerEffect,
      trackView: (topicId, itemId, variantIndex, itemLabel) => {
        if (ANALYTICS) ANALYTICS.trackView(topicId, itemId, variantIndex, itemLabel);
      },
      trackCustomEdit: topicId => {
        if (ANALYTICS) ANALYTICS.trackCustomEdit(topicId);
      },
      recordOutcome: ({ topicId, area, itemId, itemLabel, detailKey, xpAmount, reason, isCorrect, completedTag, targetEl }) => {
        playAnswerEffect(isCorrect, targetEl);
        if (ANALYTICS) ANALYTICS.trackAttempt(topicId, area, itemId, isCorrect, itemLabel);
        if (!STUDENT || state.teacherMode) return null;
        const res = STUDENT.recordProgress({
          rewardKey: detailKey,
          xpAmount: xpAmount || 5,
          isCorrect,
          reason: reason || 'Chính xác!',
          completedTag
        });
        renderStudentPill();
        if (res.awarded) {
          showXpToast(res);
          if (window.APP_FUN_FX) window.APP_FUN_FX.onAnswer(true, res.delta || 0);
        }
        if (state.activeTopicId === 'home') renderHubDashboard();
        return res;
      },
      openChallengeForTopic: (topicId, scopeId, opts) => {
        state.challenge.topicId = topicId || 'all';
        state.challenge.scopeId = scopeId || 'all';
        if (opts && typeof opts === 'object') {
          if (opts.grade) state.challenge.grade = String(opts.grade);
          if (opts.setId !== undefined) state.challenge.setId = String(opts.setId || '');
          if (opts.count) state.challenge.count = Math.max(4, Math.min(15, Number(opts.count) || 6));
        } else {
          state.challenge.grade = '';
          state.challenge.setId = '';
        }
        state.challenge.phase = 'setup';
        state.challenge.duel = null;
        setAppMode('challenge');
      },
      openTeacherPortal: (tab, prefill) => openTeacherPortalModal(tab, prefill)
    };
  }

  function closeMobileMenus() {
    const navBtn = $('btn-nav-toggle');
    const navMenu = $('topbar-menu');
    if (navMenu) navMenu.classList.remove('open');
    if (navBtn) navBtn.setAttribute('aria-expanded', 'false');

    const topBtn = $('btn-topic-toggle');
    const topTabs = $('topic-tabs');
    if (topTabs) topTabs.classList.remove('open');
    if (topBtn) topBtn.setAttribute('aria-expanded', 'false');
  }

  function renderTopicBar() {
    const wrap = $('topic-tabs');
    const nameEl = $('topic-toggle-name');
    if (!wrap || !TOPICS) return;

    const roadmap = TOPICS.listRoadmap();
    const activeMeta = state.activeTopicId === 'home' ? null : TOPICS.get(state.activeTopicId);
    if (nameEl) {
      nameEl.textContent = activeMeta
        ? `${activeMeta.icon} ${activeMeta.title}`
        : '🏠 Tổng quan Sinh học 12';
    }

    wrap.innerHTML = `
      <button type="button" class="topic-tab ${state.activeTopicId === 'home' ? 'active' : ''}" data-topic-nav="home">
        <span>🏠 Tổng quan</span>
      </button>
      ${roadmap.map(t => {
        const ready = TOPICS.isReady(t.id);
        const isActive = state.activeTopicId === t.id;
        return `
          <button type="button" class="topic-tab ${isActive ? 'active' : ''} ${ready ? '' : 'is-upcoming'}" data-topic-nav="${escapeHtml(t.id)}" data-ui-label-key="topic_${escapeHtml(t.id)}_short">
            <span>${t.icon} ${escapeHtml(t.shortTitle || t.title)}</span>
            <span class="topic-dot ${ready ? 'ready' : 'soon'}" title="${ready ? 'Sẵn sàng' : 'Sắp ra mắt'}"></span>
          </button>
        `;
      }).join('')}
    `;

    wrap.querySelectorAll('[data-topic-nav]').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.dataset.topicNav;
        closeMobileMenus();
        if (targetId === 'home') {
          openHomeDashboard();
        } else if (TOPICS.isReady(targetId)) {
          openTopic(targetId);
        } else {
          openUpcomingTopicModal(targetId);
        }
      });
    });
  }

  function openUpcomingTopicModal(topicId) {
    const modal = $('upcoming-topic-modal');
    const titleEl = $('upcoming-topic-title');
    const body = $('upcoming-topic-body');
    const t = TOPICS ? TOPICS.get(topicId) : null;
    if (!modal || !body || !t) return;

    if (titleEl) titleEl.textContent = `${t.icon} ${t.title}`;
    body.innerHTML = `
      <div class="feedback-box info" style="margin-bottom:12px">
        <strong>🚧 Chuyên đề đang được phát triển (Giai đoạn tiếp theo)</strong><br/>
        <span style="font-size:0.86rem">${escapeHtml(t.sgkUnit || '')}</span>
      </div>
      <p style="margin:0 0 10px;line-height:1.5;color:#334155">${escapeHtml(t.summary || '')}</p>
      <div class="section-box" style="margin-bottom:14px">
        <strong>✨ Các mô hình tương tác dự kiến:</strong>
        <ul style="margin:6px 0 0;padding-left:20px;font-size:0.9rem;color:#334155">
          ${(t.plannedFeatures || []).map(f => `<li>${escapeHtml(f)}</li>`).join('')}
        </ul>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end">
        <button type="button" id="btn-upc-go-pedigree" class="ctrl-btn export-primary">🩺 Vào học Chuyên đề Phả hệ ngay</button>
        <button type="button" id="btn-upc-ok" class="small-btn">Đóng</button>
      </div>
    `;
    $('btn-upc-ok').onclick = () => modal.classList.add('hidden');
    $('btn-upc-go-pedigree').onclick = () => {
      modal.classList.add('hidden');
      openTopic('pedigree');
    };
    modal.classList.remove('hidden');
  }

  function unmountActiveTopic() {
    if (mountedTopicId && TOPICS) {
      const prev = TOPICS.get(mountedTopicId);
      if (prev && typeof prev.unmount === 'function') {
        prev.unmount();
      }
    }
    mountedTopicId = null;
    const mountEl = $('topic-mount');
    if (mountEl) mountEl.innerHTML = '';
  }

  function openHomeDashboard() {
    if (state.appMode !== 'practice') {
      setAppMode('practice');
    }
    unmountActiveTopic();
    state.activeTopicId = 'home';
    $('hub-dashboard').classList.remove('hidden');
    $('topic-mount').classList.add('hidden');
    if (window.innerWidth > 860 && !state.sidebarManualCollapsed) {
      setSidebarCollapsed(false, false);
    }
    closeMobileSidebar();
    syncGlobalGradeSwitchUI();
    renderTopicBar();
    renderSidebar();
    renderMobileBottomNav();
    renderTeacherRefBanner();
    renderHubDashboard();
  }

  function renderTeacherRefBanner() {
    const bar = $('teacher-ref-bar');
    if (!bar || !CLOUD || !CLOUD.getActiveTeacherRef) return;
    if (state.userRole === 'teacher') {
      bar.classList.add('hidden');
      return;
    }
    const ref = CLOUD.getActiveTeacherRef();
    if (!ref || !ref.teacherUid || ref.teacherUid === 'organic') {
      bar.classList.add('hidden');
      return;
    }
    const labelName = ref.teacherName
      ? `${escapeHtml(ref.teacherName)}${ref.school ? ` (${escapeHtml(ref.school)})` : ''}`
      : `Mã giáo viên ${escapeHtml(ref.teacherCode)}`;
    const shortName = ref.teacherName ? escapeHtml(ref.teacherName) : escapeHtml(ref.teacherCode);
    bar.innerHTML = `
      <span class="ref-desktop-only">🏫 Đang học theo link giảng dạy của: <strong>${labelName}</strong> • Mã liên kết: <code>${escapeHtml(ref.teacherCode)}</code></span>
      <span class="ref-mobile-only">🏫 Lớp: <strong>${shortName}</strong></span>
      <button type="button" id="btn-clear-teacher-ref" class="small-btn" title="Thoát liên kết lớp">✕ <span class="ref-desktop-only">Thoát liên kết lớp</span></button>
    `;
    bar.classList.remove('hidden');
    if ($('btn-clear-teacher-ref')) {
      $('btn-clear-teacher-ref').onclick = () => {
        CLOUD.clearActiveTeacherRef();
        renderTeacherRefBanner();
      };
    }
  }

  function openTopic(topicId) {
    if (!TOPICS || !TOPICS.isReady(topicId)) {
      openUpcomingTopicModal(topicId);
      return;
    }
    if (state.appMode !== 'practice') {
      state.appMode = 'practice';
      stopChallengeTimer();
      document.body.classList.remove('mode-challenge');
      const chWrap = $('challenge-workspace');
      if (chWrap) chWrap.classList.add('hidden');
      document.querySelectorAll('[data-appmode]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.appmode === 'practice');
      });
    }

    if (mountedTopicId !== topicId) {
      unmountActiveTopic();
    }
    state.activeTopicId = topicId;
    $('hub-dashboard').classList.add('hidden');
    const mountEl = $('topic-mount');
    mountEl.classList.remove('hidden');

    if (mountedTopicId !== topicId) {
      const mod = TOPICS.get(topicId);
      mod.mount(mountEl, createTopicContext());
      mountedTopicId = topicId;
    } else {
      const mod = TOPICS.get(topicId);
      if (typeof mod.onShellStateChange === 'function') {
        mod.onShellStateChange(createTopicContext());
      }
    }
    if (window.innerWidth > 860) {
      setSidebarCollapsed(true, false);
    }
    closeMobileSidebar();
    renderTopicBar();
    renderSidebar();
    renderMobileBottomNav();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ================= APP SHELL v2: GRADE, SIDEBAR, BOTTOM NAV, SEARCH ================= */
  function getActiveGrade() {
    if (STUDENT && typeof STUDENT.getGrade === 'function') {
      const g = Number(STUDENT.getGrade());
      if (g === 10 || g === 11 || g === 12) return g;
    }
    return 12;
  }

  function syncGlobalGradeSwitchUI() {
    const g = getActiveGrade();
    document.querySelectorAll('#global-grade-switch [data-global-grade]').forEach(btn => {
      const isAct = Number(btn.dataset.globalGrade) === g;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-pressed', isAct ? 'true' : 'false');
    });
  }

  function setActiveGrade(grade, opts = {}) {
    const g = (Number(grade) === 10 || Number(grade) === 11) ? Number(grade) : 12;
    if (STUDENT && typeof STUDENT.setGrade === 'function') {
      STUDENT.setGrade(g);
    }
    syncGlobalGradeSwitchUI();
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('grade', String(g));
      window.history.replaceState({}, '', url.toString());
    } catch (e) {}
    if (!opts.skipRender) {
      renderSidebar();
      renderMobileBottomNav();
      if (state.activeTopicId === 'home') {
        renderHubDashboard();
      } else if (state.activeTopicId === 'review-hk1' && mountedTopicId === 'review-hk1') {
        const mod = TOPICS && TOPICS.get('review-hk1');
        if (mod && typeof mod.mount === 'function') {
          const mountEl = $('topic-mount');
          if (mountEl) mod.mount(mountEl, createTopicContext());
        }
      }
    }
  }

  function setSidebarCollapsed(collapsed, manual = false) {
    state.sidebarCollapsed = Boolean(collapsed);
    if (manual) state.sidebarManualCollapsed = Boolean(collapsed);
    document.body.classList.toggle('sidebar-collapsed', state.sidebarCollapsed);
    const btn = $('btn-sidebar-toggle');
    if (btn && window.innerWidth > 860) {
      btn.setAttribute('aria-expanded', state.sidebarCollapsed ? 'false' : 'true');
    }
  }

  function closeMobileSidebar() {
    const sb = $('app-sidebar');
    const bd = $('sidebar-backdrop');
    if (sb) sb.classList.remove('mobile-open');
    if (bd) bd.classList.add('hidden');
  }

  function toggleSidebar() {
    if (window.innerWidth <= 860) {
      const sb = $('app-sidebar');
      const bd = $('sidebar-backdrop');
      if (!sb) return;
      const open = sb.classList.toggle('mobile-open');
      if (bd) bd.classList.toggle('hidden', !open);
      return;
    }
    setSidebarCollapsed(!state.sidebarCollapsed, true);
  }

  function openPocketBookHelper() {
    if (window.APP_POCKET_BOOK && window.APP_POCKET_BOOK.open) {
      window.APP_POCKET_BOOK.open({ onOpenTopic: (tid) => openTopic(tid) });
    }
  }

  function openHk1ForActiveGrade() {
    const g = getActiveGrade();
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('tpc', 'review-hk1');
      url.searchParams.set('grade', String(g));
      url.searchParams.delete('set');
      window.history.replaceState({}, '', url.toString());
    } catch (e) {}
    openTopic('review-hk1');
  }

  function renderSidebar() {
    const sb = $('app-sidebar');
    if (!sb || !TOPICS) return;
    const isTeacher = state.userRole === 'teacher';
    const isAdmin = isTeacher && Boolean(CLOUD && CLOUD.isSuperAdmin && CLOUD.isSuperAdmin());
    const grade = getActiveGrade();
    const canPb = Boolean(window.APP_POCKET_BOOK && window.APP_POCKET_BOOK.canAccess && window.APP_POCKET_BOOK.canAccess());
    const pbVis = canPb && window.APP_POCKET_BOOK.getVisibilityMode ? window.APP_POCKET_BOOK.getVisibilityMode() : 'all';
    const pbBadge = pbVis === 'admin'
      ? '<span class="sb-badge is-admin">Admin</span>'
      : (pbVis === 'teachers' ? '<span class="sb-badge">GV</span>' : '');
    const coreTopics = TOPICS.listRoadmap().filter(t => t.id !== 'review-hk1');

    if (isTeacher) {
      sb.innerHTML = `
        <button type="button" class="sb-item ${state.activeTopicId === 'home' ? 'active' : ''}" data-sb-act="home" title="Bàn làm việc Giáo viên">
          <span class="sb-ico">🏠</span><span class="sb-lbl">Bàn làm việc GV</span>
        </button>
        <div class="sb-group-lbl">Lớp học &amp; Đề thi</div>
        <button type="button" class="sb-item" data-sb-act="portal-assign" title="Giao bài &amp; Tạo QR cho lớp">
          <span class="sb-ico">📤</span><span class="sb-lbl">Giao bài &amp; Tiến độ</span>
        </button>
        <button type="button" class="sb-item ${state.activeTopicId === 'review-hk1' ? 'active' : ''}" data-sb-act="open-hk1" title="Xưởng Đề AI &amp; Ma trận CV 7991">
          <span class="sb-ico">📝</span><span class="sb-lbl">Xưởng Đề AI (${grade})</span>
        </button>
        <button type="button" class="sb-item" data-sb-act="export" title="Xuất Word .docx / PDF chuẩn Bộ GD&amp;ĐT">
          <span class="sb-ico">🖨️</span><span class="sb-lbl">Xuất Word / PDF</span>
        </button>
        <div class="sb-group-lbl">Đứng lớp &amp; Soạn giảng</div>
        <button type="button" class="sb-item" data-sb-act="classroom" title="8 tab Công cụ đứng lớp &amp; Trình chiếu Slide">
          <span class="sb-ico">🧰</span><span class="sb-lbl">Công cụ đứng lớp</span>
        </button>
        <button type="button" class="sb-item" data-sb-act="khbd" title="Xưởng Soạn KHBD 2026 (CV 5512 + TT 02/2025)">
          <span class="sb-ico">📘</span><span class="sb-lbl">Soạn KHBD 2026</span>
        </button>
        <div class="sb-group-lbl">Học liệu &amp; Ngân hàng</div>
        ${canPb ? `
          <button type="button" class="sb-item" data-sb-act="pocket-book" title="Sách đúc túi Sinh (10-11-12)">
            <span class="sb-ico">📚</span><span class="sb-lbl">Sách đúc túi</span>${pbBadge}
          </button>
        ` : ''}
        ${coreTopics.map(t => `
          <button type="button" class="sb-item ${state.activeTopicId === t.id ? 'active' : ''}" data-sb-topic="${escapeHtml(t.id)}" title="${escapeHtml(t.title)}">
            <span class="sb-ico">${t.icon}</span><span class="sb-lbl">${escapeHtml(t.shortTitle || t.title)}</span>
          </button>
        `).join('')}
        ${isAdmin ? `
          <div class="sb-divider"></div>
          <div class="sb-group-lbl">Quản trị hệ thống</div>
          <button type="button" class="sb-item is-admin" data-sb-act="admin" title="Bảng điều khiển Quản trị Admin">
            <span class="sb-ico">🔐</span><span class="sb-lbl">Quản trị Admin</span>
          </button>
          <button type="button" class="sb-item is-admin" data-sb-act="edit-labels" title="Chạm trực tiếp để đổi tên tính năng">
            <span class="sb-ico">✏️</span><span class="sb-lbl">Sửa tên trực tiếp</span>
          </button>
        ` : ''}
        <div class="sb-foot">
          <button type="button" class="sb-collapse-btn" data-sb-act="toggle-collapse" title="Thu gọn / Mở rộng thanh bên">
            <span>${state.sidebarCollapsed ? '»' : '«'}</span>
            <span class="sb-collapse-txt">Thu gọn</span>
          </button>
        </div>
      `;
    } else {
      sb.innerHTML = `
        <button type="button" class="sb-item ${state.activeTopicId === 'home' && state.appMode === 'practice' ? 'active' : ''}" data-sb-act="home" title="Trang Tổng quan">
          <span class="sb-ico">🏠</span><span class="sb-lbl">Tổng quan</span>
        </button>
        ${canPb ? `
          <button type="button" class="sb-item" data-sb-act="pocket-book" title="Sách đúc túi Sinh (10-11-12)">
            <span class="sb-ico">📚</span><span class="sb-lbl">Sách đúc túi</span>${pbBadge}
          </button>
        ` : ''}
        <div class="sb-group-lbl">Sinh học ${grade} (KNTT)</div>
        ${grade === 12 ? coreTopics.map(t => `
          <button type="button" class="sb-item ${state.activeTopicId === t.id && state.appMode === 'practice' ? 'active' : ''}" data-sb-topic="${escapeHtml(t.id)}" title="Chuyên đề ${t.order}: ${escapeHtml(t.title)}">
            <span class="sb-ico">${t.icon}</span><span class="sb-lbl">${escapeHtml(t.shortTitle || t.title)}</span>
          </button>
        `).join('') : `
          <button type="button" class="sb-item ${state.activeTopicId === 'review-hk1' && state.appMode === 'practice' ? 'active' : ''}" data-sb-act="open-hk1" title="Ôn tập cuối kỳ I Khối ${grade}">
            <span class="sb-ico">📝</span><span class="sb-lbl">Ôn tập HK I (Lớp ${grade})</span>
          </button>
          <div class="sb-note">Các chuyên đề &amp; Sách đúc túi <strong>Sinh học ${grade}</strong> đang được biên soạn theo từng chương SGK KNTT.</div>
        `}
        <div class="sb-group-lbl">Ôn thi &amp; Đấu trường</div>
        ${grade === 12 ? `
          <button type="button" class="sb-item ${state.activeTopicId === 'review-hk1' && state.appMode === 'practice' ? 'active' : ''}" data-sb-act="open-hk1" title="Ôn tập cuối kỳ I (Khối 10–12)">
            <span class="sb-ico">📝</span><span class="sb-lbl">Ôn tập HK I</span>
          </button>
        ` : ''}
        <button type="button" class="sb-item ${state.appMode === 'challenge' ? 'active' : ''}" data-sb-act="challenge" title="Thử thách tính giờ">
          <span class="sb-ico">⏱️</span><span class="sb-lbl">Thử thách</span>
        </button>
        <button type="button" class="sb-item" data-sb-act="arena" title="Đấu trường Sinh học Online">
          <span class="sb-ico">⚔️</span><span class="sb-lbl">Đấu Online</span>
        </button>
        <button type="button" class="sb-item" data-sb-act="top10" title="Bảng xếp hạng Top 10">
          <span class="sb-ico">🏆</span><span class="sb-lbl">Top 10</span>
        </button>
        <div class="sb-foot">
          <button type="button" class="sb-collapse-btn" data-sb-act="toggle-collapse" title="Thu gọn / Mở rộng thanh bên">
            <span>${state.sidebarCollapsed ? '»' : '«'}</span>
            <span class="sb-collapse-txt">Thu gọn</span>
          </button>
        </div>
      `;
    }

    sb.querySelectorAll('[data-sb-topic]').forEach(btn => {
      btn.addEventListener('click', () => {
        closeMobileSidebar();
        openTopic(btn.dataset.sbTopic);
      });
    });
    sb.querySelectorAll('[data-sb-act]').forEach(btn => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.sbAct;
        if (act === 'toggle-collapse') { toggleSidebar(); return; }
        closeMobileSidebar();
        if (act === 'home') openHomeDashboard();
        else if (act === 'pocket-book') openPocketBookHelper();
        else if (act === 'open-hk1') openHk1ForActiveGrade();
        else if (act === 'challenge') {
          tryEnterFullscreen();
          state.challenge.topicId = 'all';
          state.challenge.scopeId = 'all';
          state.challenge.phase = 'setup';
          setAppMode('challenge');
        } else if (act === 'arena') {
          if (window.APP_DUEL_ARENA && window.APP_DUEL_ARENA.open) window.APP_DUEL_ARENA.open();
        } else if (act === 'top10') openLeaderboardModal();
        else if (act === 'portal-assign') ensureTeacherGate(() => openTeacherPortalModal('assign'));
        else if (act === 'export') { if ($('btn-export')) $('btn-export').click(); }
        else if (act === 'classroom') { if ($('btn-classroom-tools')) $('btn-classroom-tools').click(); }
        else if (act === 'khbd') { if ($('btn-lesson-planner')) $('btn-lesson-planner').click(); }
        else if (act === 'admin') { if ($('btn-admin')) $('btn-admin').click(); }
        else if (act === 'edit-labels') { if ($('btn-admin-edit-labels')) $('btn-admin-edit-labels').click(); }
      });
    });
  }

  function renderMobileBottomNav() {
    const nav = $('mobile-bottom-nav');
    if (!nav) return;
    const isTeacher = state.userRole === 'teacher';
    const grade = getActiveGrade();
    if (isTeacher) {
      nav.innerHTML = `
        <button type="button" class="mbn-item ${state.activeTopicId === 'home' ? 'active' : ''}" data-mbn="home"><span class="mbn-ico">🏠</span><span>Tổng quan</span></button>
        <button type="button" class="mbn-item" data-mbn="portal-assign"><span class="mbn-ico">📤</span><span>Lớp học</span></button>
        <button type="button" class="mbn-item ${state.activeTopicId === 'review-hk1' ? 'active' : ''}" data-mbn="open-hk1"><span class="mbn-ico">📝</span><span>Xưởng đề</span></button>
        <button type="button" class="mbn-item" data-mbn="classroom"><span class="mbn-ico">🧰</span><span>Đứng lớp</span></button>
      `;
    } else {
      nav.innerHTML = `
        <button type="button" class="mbn-item ${state.activeTopicId === 'home' && state.appMode === 'practice' ? 'active' : ''}" data-mbn="home"><span class="mbn-ico">🏠</span><span>Tổng quan</span></button>
        <button type="button" class="mbn-item ${state.activeTopicId !== 'home' && state.activeTopicId !== 'review-hk1' && state.appMode === 'practice' ? 'active' : ''}" data-mbn="topics"><span class="mbn-ico">🧭</span><span>Chuyên đề</span></button>
        <button type="button" class="mbn-item ${state.activeTopicId === 'review-hk1' && state.appMode === 'practice' ? 'active' : ''}" data-mbn="open-hk1"><span class="mbn-ico">📝</span><span>Ôn thi ${grade}</span></button>
        <button type="button" class="mbn-item ${state.appMode === 'challenge' ? 'active' : ''}" data-mbn="arena"><span class="mbn-ico">⚔️</span><span>Đấu trường</span></button>
      `;
    }
    nav.querySelectorAll('[data-mbn]').forEach(btn => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.mbn;
        closeMobileSidebar();
        if (act === 'home') openHomeDashboard();
        else if (act === 'topics') toggleSidebar();
        else if (act === 'open-hk1') openHk1ForActiveGrade();
        else if (act === 'arena') {
          if (window.APP_DUEL_ARENA && window.APP_DUEL_ARENA.open) window.APP_DUEL_ARENA.open();
        } else if (act === 'portal-assign') ensureTeacherGate(() => openTeacherPortalModal('assign'));
        else if (act === 'classroom') { if ($('btn-classroom-tools')) $('btn-classroom-tools').click(); }
      });
    });
  }

  function initQuickSearch() {
    const input = $('shell-quick-search');
    const box = $('shell-search-results');
    if (!input || !box) return;

    const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');

    const renderResults = qRaw => {
      const q = norm(qRaw).trim();
      if (!q) {
        box.classList.add('hidden');
        box.innerHTML = '';
        return;
      }
      const topicHits = (TOPICS ? TOPICS.listRoadmap() : []).filter(t =>
        norm(`${t.title} ${t.shortTitle} ${t.sgkUnit} ${t.summary}`).includes(q)
      ).slice(0, 5);

      const pbAccessible = Boolean(window.APP_POCKET_BOOK && window.APP_POCKET_BOOK.canAccess && window.APP_POCKET_BOOK.canAccess());
      const pbLessons = (pbAccessible && window.APP_POCKET_BOOK_TOC && Array.isArray(window.APP_POCKET_BOOK_TOC.LESSONS_LIST))
        ? window.APP_POCKET_BOOK_TOC.LESSONS_LIST.filter(l => norm(`bai ${l.num} ${l.title} ${l.id}`).includes(q)).slice(0, 6)
        : [];

      const actionHits = [
        { key: 'arena', icon: '⚔️', title: 'Đấu trường Sinh học Online', meta: 'Thách đấu bạn bè trực tiếp' },
        { key: 'challenge', icon: '⏱️', title: 'Thử thách tính giờ', meta: 'Luyện phản xạ theo chủ đề' },
        { key: 'top10', icon: '🏆', title: 'Bảng xếp hạng Top 10', meta: 'Xem điểm hôm nay & tổng XP' },
        ...(state.userRole === 'teacher' ? [
          { key: 'portal-assign', icon: '📤', title: 'Giao bài & Tiến độ lớp', meta: 'Tạo link/QR đợt giao mới' },
          { key: 'classroom', icon: '🧰', title: 'Công cụ đứng lớp (8 tab)', meta: 'Gọi tên, sơ đồ ghế, slide, game' },
          { key: 'khbd', icon: '📘', title: 'Soạn KHBD 2026', meta: 'Chuẩn CV 5512 & TT 02/2025' }
        ] : [])
      ].filter(a => norm(`${a.title} ${a.meta}`).includes(q)).slice(0, 3);

      if (!topicHits.length && !pbLessons.length && !actionHits.length) {
        box.innerHTML = `<div class="v2-search-empty">Không tìm thấy kết quả cho "<strong>${escapeHtml(qRaw)}</strong>".</div>`;
        box.classList.remove('hidden');
        return;
      }

      box.innerHTML = `
        ${topicHits.length ? `<div class="v2-search-group-lbl">Chuyên đề &amp; Ôn thi</div>` + topicHits.map(t => `
          <button type="button" class="v2-search-item" data-qs-topic="${escapeHtml(t.id)}">
            <span>${t.icon}</span>
            <span><strong>${escapeHtml(t.title)}</strong><span class="v2-search-item-meta">${escapeHtml(t.sgkUnit || '')}</span></span>
          </button>
        `).join('') : ''}
        ${pbLessons.length ? `<div class="v2-search-group-lbl">Sách đúc túi Sinh 12</div>` + pbLessons.map(l => `
          <button type="button" class="v2-search-item" data-qs-pb="${escapeHtml(l.id)}">
            <span>📖</span>
            <span><strong>Bài ${escapeHtml(l.num || '')}: ${escapeHtml(l.title)}</strong><span class="v2-search-item-meta">Mở đọc trực tiếp trong Sách đúc túi</span></span>
          </button>
        `).join('') : ''}
        ${actionHits.length ? `<div class="v2-search-group-lbl">Tính năng nhanh</div>` + actionHits.map(a => `
          <button type="button" class="v2-search-item" data-qs-act="${escapeHtml(a.key)}">
            <span>${a.icon}</span>
            <span><strong>${escapeHtml(a.title)}</strong><span class="v2-search-item-meta">${escapeHtml(a.meta)}</span></span>
          </button>
        `).join('') : ''}
      `;
      box.classList.remove('hidden');

      box.querySelectorAll('[data-qs-topic]').forEach(btn => {
        btn.addEventListener('click', () => {
          box.classList.add('hidden');
          input.value = '';
          openTopic(btn.dataset.qsTopic);
        });
      });
      box.querySelectorAll('[data-qs-pb]').forEach(btn => {
        btn.addEventListener('click', () => {
          box.classList.add('hidden');
          input.value = '';
          if (window.APP_POCKET_BOOK && window.APP_POCKET_BOOK.openLesson) {
            window.APP_POCKET_BOOK.openLesson(btn.dataset.qsPb, 'read');
          } else {
            openPocketBookHelper();
          }
        });
      });
      box.querySelectorAll('[data-qs-act]').forEach(btn => {
        btn.addEventListener('click', () => {
          const act = btn.dataset.qsAct;
          box.classList.add('hidden');
          input.value = '';
          if (act === 'arena' && window.APP_DUEL_ARENA && window.APP_DUEL_ARENA.open) window.APP_DUEL_ARENA.open();
          else if (act === 'challenge') { state.challenge.topicId = 'all'; state.challenge.scopeId = 'all'; state.challenge.phase = 'setup'; setAppMode('challenge'); }
          else if (act === 'top10') openLeaderboardModal();
          else if (act === 'portal-assign') ensureTeacherGate(() => openTeacherPortalModal('assign'));
          else if (act === 'classroom' && $('btn-classroom-tools')) $('btn-classroom-tools').click();
          else if (act === 'khbd' && $('btn-lesson-planner')) $('btn-lesson-planner').click();
        });
      });
    };

    input.addEventListener('input', () => renderResults(input.value));
    input.addEventListener('focus', () => { if (input.value.trim()) renderResults(input.value); });
    input.addEventListener('keydown', e => {
      if (e.key === 'Escape') { box.classList.add('hidden'); input.blur(); }
      else if (e.key === 'Enter') {
        const first = box.querySelector('.v2-search-item');
        if (first) { e.preventDefault(); first.click(); }
      }
    });
    document.addEventListener('click', e => {
      if (!e.target.closest('.v2-search-wrap')) box.classList.add('hidden');
    });
  }

  function renderTeacherCockpit(wrap, tState) {
    const isAdmin = Boolean(CLOUD && CLOUD.isSuperAdmin && CLOUD.isSuperAdmin());
    const grade = getActiveGrade();
    const canPb = Boolean(window.APP_POCKET_BOOK && window.APP_POCKET_BOOK.canAccess && window.APP_POCKET_BOOK.canAccess());
    const pbVis = canPb && window.APP_POCKET_BOOK.getVisibilityMode ? window.APP_POCKET_BOOK.getVisibilityMode() : 'all';
    const statusBadge = isAdmin
      ? '👑 Admin: lythanhthanh1990d@gmail.com'
      : escapeHtml((tState && tState.statusLabel) || '👩‍🏫 Đang ở chế độ Giáo viên');

    wrap.innerHTML = `
      ${tState && tState.showRenewalWarning && !tState.isAdmin ? `
        <div class="feedback-box error" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
          <div>
            <strong>⏳ Nhắc gia hạn tài khoản Giáo viên:</strong> Tài khoản (mã <code>${escapeHtml(tState.teacherCode)}</code>) chỉ còn <strong>${tState.daysRemaining} ngày</strong> sử dụng!
          </div>
          <button type="button" id="btn-hub-req-renew" class="small-btn primary-outline">📩 Xin gia hạn ngay</button>
        </div>
      ` : ''}
      <section class="v2-tc-header">
        <div>
          <div class="v2-hero-kicker">${statusBadge}</div>
          <h2>Bàn làm việc Giáo viên — Sinh học ${grade}</h2>
          <p>Truy cập nhanh 4 nhóm công cụ giảng dạy, biên soạn đề chuẩn Bộ GD&amp;ĐT và theo dõi tiến độ lớp học.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="v2-btn-cta is-primary" id="tc-quick-assign">📤 Giao bài mới</button>
          <button type="button" class="v2-btn-cta" style="background:rgba(255,255,255,0.18);color:#fff" id="tc-quick-preview">👁️ Xem như HS</button>
        </div>
      </section>

      ${isAdmin ? `
        <div class="v2-tc-admin-bar">
          <strong>🔐 Khu vực Quản trị Hệ thống (Super Admin)</strong>
          <div style="display:flex;gap:7px;flex-wrap:wrap">
            <button type="button" class="small-btn primary-outline" id="tc-open-admin">🔐 Mở bảng Quản trị</button>
            <button type="button" class="small-btn" id="tc-edit-labels">✏️ Sửa tên trực tiếp</button>
          </div>
        </div>
      ` : ''}

      <div class="v2-tc-grid">
        <article class="v2-tc-card">
          <div class="v2-tc-card-head">
            <div class="v2-tc-ico">📤</div>
            <div>
              <h3>1. Giao bài &amp; Tiến độ lớp học</h3>
              <p>Tạo đợt giao link/QR chuẩn ISO, theo dõi điểm thi thử, số câu đã làm &amp; nhận xét tự động từng học sinh.</p>
            </div>
          </div>
          <div class="v2-tc-actions">
            <button type="button" class="ctrl-btn export-primary" id="tc-act-assign" style="min-height:34px;padding:4px 12px;font-size:0.82rem">📤 Giao bài cho lớp</button>
            <button type="button" class="small-btn" id="tc-act-class">📊 Tiến độ lớp</button>
            <button type="button" class="small-btn" id="tc-act-qstats">📈 Thống kê câu</button>
          </div>
        </article>

        <article class="v2-tc-card">
          <div class="v2-tc-card-head">
            <div class="v2-tc-ico">📝</div>
            <div>
              <h3>2. Xưởng Đề AI &amp; Xuất Word/PDF</h3>
              <p>Soạn đề theo ma trận CV 7991, tách đề Word/PDF bằng AI, quản lý kho câu hỏi riêng và xuất 1–4 mã đề.</p>
            </div>
          </div>
          <div class="v2-tc-actions">
            <button type="button" class="ctrl-btn export-primary" id="tc-act-hk1" style="min-height:34px;padding:4px 12px;font-size:0.82rem">📝 Mở Xưởng Đề (Lớp ${grade})</button>
            <button type="button" class="small-btn" id="tc-act-export">🖨️ Xuất Word/PDF</button>
          </div>
        </article>

        <article class="v2-tc-card">
          <div class="v2-tc-card-head">
            <div class="v2-tc-ico">🧰</div>
            <div>
              <h3>3. Công cụ đứng lớp &amp; KHBD 2026</h3>
              <p>Danh sách lớp, Sơ đồ chỗ ngồi, Gọi tên (Vòng quay/Đua vịt/Bóng bay), Mini-game, Slide nền ADN &amp; KHBD CV 5512/STEM.</p>
            </div>
          </div>
          <div class="v2-tc-actions">
            <button type="button" class="ctrl-btn export-primary" id="tc-act-classroom" style="min-height:34px;padding:4px 12px;font-size:0.82rem">🧰 Công cụ lớp (8 tab)</button>
            <button type="button" class="small-btn" id="tc-act-khbd">📘 Soạn KHBD 2026</button>
          </div>
        </article>

        <article class="v2-tc-card">
          <div class="v2-tc-card-head">
            <div class="v2-tc-ico">📚</div>
            <div>
              <h3>4. Sách đúc túi &amp; Ngân hàng câu hỏi</h3>
              <p>Mở bộ Sách đúc túi 3D (35 bài, 18 mô phỏng), 6 chuyên đề Lớp 12 hoặc tài khoản &amp; đổi câu 1:1.</p>
            </div>
          </div>
          <div class="v2-tc-actions">
            ${canPb ? `<button type="button" class="ctrl-btn export-primary" id="tc-act-pb" style="min-height:34px;padding:4px 12px;font-size:0.82rem">📚 Mở Sách đúc túi${pbVis === 'admin' ? ' 🔒' : ''}</button>` : ''}
            <button type="button" class="small-btn" id="tc-act-account">👤 Tài khoản &amp; Đổi câu</button>
            <button type="button" class="small-btn" id="tc-act-projector">📽️ Trình chiếu</button>
          </div>
        </article>
      </div>

      <section class="v2-panel">
        <div class="v2-panel-head" style="margin-bottom:8px">
          <div>
            <h3>📚 Truy cập nhanh 6 Chuyên đề Sinh học 12 (chuẩn KNTT)</h3>
            <p>Mở trực tiếp để giảng dạy, trình chiếu mô phỏng hoặc trích xuất phiếu luyện tập theo bài.</p>
          </div>
        </div>
        <div class="v2-topic-grid-3x2">
          ${TOPICS.listRoadmap().filter(t => t.id !== 'review-hk1').map(t => `
            <article class="v2-topic-card" data-hub-open="${escapeHtml(t.id)}">
              <div class="v2-topic-card-top">
                <div class="v2-topic-ico-box">${t.icon}</div>
                <span class="v2-topic-meta-chip">${escapeHtml(t.metaBadge || '')}</span>
              </div>
              <div class="v2-topic-unit">${escapeHtml(t.sgkUnit || '')}</div>
              <h4>Chuyên đề ${t.order}: ${escapeHtml(t.title)}</h4>
            </article>
          `).join('')}
        </div>
      </section>
    `;

    if ($('btn-hub-req-renew') && CLOUD) {
      $('btn-hub-req-renew').onclick = async () => {
        const res = await CLOUD.requestTeacherRenewal('Yêu cầu gia hạn từ Bàn làm việc GV');
        if (res.ok) { $('btn-hub-req-renew').textContent = '✅ Đã gửi yêu cầu'; $('btn-hub-req-renew').disabled = true; }
      };
    }
    if ($('tc-quick-assign')) $('tc-quick-assign').onclick = () => ensureTeacherGate(() => openTeacherPortalModal('assign'));
    if ($('tc-quick-preview')) $('tc-quick-preview').onclick = () => { if ($('btn-switch-role')) $('btn-switch-role').click(); };
    if ($('tc-open-admin')) $('tc-open-admin').onclick = () => { if ($('btn-admin')) $('btn-admin').click(); };
    if ($('tc-edit-labels')) $('tc-edit-labels').onclick = () => { if ($('btn-admin-edit-labels')) $('btn-admin-edit-labels').click(); };
    if ($('tc-act-assign')) $('tc-act-assign').onclick = () => ensureTeacherGate(() => openTeacherPortalModal('assign'));
    if ($('tc-act-class')) $('tc-act-class').onclick = () => ensureTeacherGate(() => openTeacherPortalModal('class'));
    if ($('tc-act-qstats')) $('tc-act-qstats').onclick = () => ensureTeacherGate(() => openTeacherPortalModal('qstats'));
    if ($('tc-act-hk1')) $('tc-act-hk1').onclick = () => openHk1ForActiveGrade();
    if ($('tc-act-export')) $('tc-act-export').onclick = () => { if ($('btn-export')) $('btn-export').click(); };
    if ($('tc-act-classroom')) $('tc-act-classroom').onclick = () => { if ($('btn-classroom-tools')) $('btn-classroom-tools').click(); };
    if ($('tc-act-khbd')) $('tc-act-khbd').onclick = () => { if ($('btn-lesson-planner')) $('btn-lesson-planner').click(); };
    if ($('tc-act-pb')) $('tc-act-pb').onclick = openPocketBookHelper;
    if ($('tc-act-account')) $('tc-act-account').onclick = () => { if ($('btn-teacher-account')) $('btn-teacher-account').click(); };
    if ($('tc-act-projector')) $('tc-act-projector').onclick = () => { if ($('btn-projector')) $('btn-projector').click(); };
    wrap.querySelectorAll('[data-hub-open]').forEach(el => {
      el.onclick = () => openTopic(el.dataset.hubOpen);
    });
  }

  function renderHubDashboard() {
    const wrap = $('hub-dashboard');
    if (!wrap || !TOPICS) return;
    const stu = STUDENT ? STUDENT.getActiveProfile() : null;
    const rank = stu ? stu.rank : { level: 1, icon: '🌱', title: 'Tập sự Sinh học', progressPct: 0, xpToNext: 40 };
    const grade = getActiveGrade();
    const coreTopics = TOPICS.listRoadmap().filter(t => t.id !== 'review-hk1');
    const tState = (state.userRole === 'teacher' && CLOUD && CLOUD.getCachedTeacherState)
      ? CLOUD.getCachedTeacherState()
      : null;

    if (state.userRole === 'teacher') {
      renderTeacherCockpit(wrap, tState);
      return;
    }

    const canPb = Boolean(window.APP_POCKET_BOOK && window.APP_POCKET_BOOK.canAccess && window.APP_POCKET_BOOK.canAccess());
    const pbVis = canPb && window.APP_POCKET_BOOK.getVisibilityMode ? window.APP_POCKET_BOOK.getVisibilityMode() : 'all';
    const gradeChapters = grade === 12 ? [] : (TOPICS.getGradeChapters ? TOPICS.getGradeChapters(grade) : []);
    const primaryContinueTopic = grade === 12 ? 'molecular' : 'review-hk1';
    const primaryContinueLabel = grade === 12 ? '▶ Vào học Sinh 12' : `▶ Ôn HK I Lớp ${grade}`;

    wrap.innerHTML = `
      <section class="v2-hero-bar">
        <div class="v2-hero-left">
          <div class="v2-hero-kicker" data-ui-label-key="hub_hero_badge">📚 Sinh học ${grade} • Kết nối tri thức với cuộc sống</div>
          <h2 data-ui-label-key="hub_hero_greeting">${escapeHtml(formatHeroGreeting(getUiLabel('hub_hero_greeting'), stu))}</h2>
          <p data-ui-label-key="hub_hero_desc">${escapeHtml(getUiLabel('hub_hero_desc'))}</p>
        </div>
        <div class="v2-hero-right">
          <div class="v2-xp-mini">
            <div class="v2-xp-mini-top">
              <span>${rank.icon} Lv.${rank.level} • ${escapeHtml(rank.title)}</span>
              <span>${stu ? stu.xp : 0} XP</span>
            </div>
            <div class="xp-bar-track" style="margin:0"><div class="xp-bar-fill" style="width:${rank.progressPct}%"></div></div>
            <div class="v2-xp-mini-sub">
              <span>${rank.next ? `Còn ${rank.xpToNext} XP lên Lv.${rank.next.level}` : 'Đỉnh Lv.12!'}</span>
              <span>Chuỗi: ${stu ? (stu.streak || 0) : 0} 🔥</span>
            </div>
          </div>
          <div class="v2-hero-ctas">
            <button type="button" id="btn-hub-quick-continue" class="v2-btn-cta is-primary">${primaryContinueLabel}</button>
            <button type="button" id="btn-hub-quick-arena" class="v2-btn-cta is-arena" title="Mở Sảnh Đấu trường Sinh học Online">⚔️ Đấu Online</button>
          </div>
        </div>
      </section>

      <div class="v2-tier2-grid">
        <section class="v2-panel" id="hub-teacher-feed-section">
          <div class="v2-panel-head">
            <div>
              <h3 data-ui-label-key="hub_feed_title">${escapeHtml(getUiLabel('hub_feed_title', '📌 Đề thi thử & Luyện tập từ Giáo viên'))}</h3>
              <p data-ui-label-key="hub_feed_desc">Hiển thị đề Khối ${grade} — đề lớp mình luôn ưu tiên trên cùng.</p>
            </div>
            <button type="button" id="btn-hub-feed-refresh" class="small-btn" style="min-height:30px;padding:2px 8px" title="Tải lại danh sách đề">🔄</button>
          </div>
          <div id="hub-teacher-feed-body">
            <p class="helper-text" style="margin:0">⏳ Đang tải đề thi thử &amp; luyện tập mới nhất...</p>
          </div>
        </section>

        <div class="v2-side-stack">
          ${canPb ? `
            <article id="pb-hub-banner" class="v2-feature-card is-pb" role="button" tabindex="0" aria-label="Mở Sách đúc túi Sinh (10-11-12)">
              <div>
                <div class="v2-feature-top" style="margin-bottom:4px">
                  <h4>📚 Sách đúc túi Sinh (10–11–12)</h4>
                  ${pbVis === 'admin' ? '<span class="v2-feature-pill">🔒 Chỉ Admin</span>' : (pbVis === 'teachers' ? '<span class="v2-feature-pill">GV &amp; Admin</span>' : '<span class="v2-feature-pill">35 bài • 18 mô phỏng</span>')}
                </div>
                <p>Lật trang 3D, đúng 3 Phần – 8 Chương – 35 Bài SGK Sinh 12 KNTT kèm Ôn tập chương riêng.</p>
              </div>
              <div class="v2-feature-foot">
                <span class="v2-feature-pill">Đồng bộ ngân hàng</span>
                <span class="v2-feature-go" id="btn-pb-hub-open">Mở kệ sách →</span>
              </div>
            </article>
          ` : ''}
          <article id="btn-hub-quick-hk1" class="v2-feature-card is-hk1" role="button" tabindex="0">
            <div>
              <div class="v2-feature-top" style="margin-bottom:4px">
                <h4>📝 Ôn tập &amp; Thi thử Cuối kỳ I (Lớp ${grade})</h4>
                <span class="v2-feature-pill">100+ câu</span>
              </div>
              <p>Đề thi thử tính giờ, luyện theo 4 dạng thức THPT 2025 &amp; kho đề sưu tầm trường Chuyên / Sở GD&amp;ĐT.</p>
            </div>
            <div class="v2-feature-foot">
              <span class="v2-feature-pill">Khối 10 • 11 • 12</span>
              <span class="v2-feature-go">Vào ôn ngay →</span>
            </div>
          </article>
        </div>
      </div>

      ${grade === 12 ? `
        <section>
          <div class="v2-section-head">
            <div>
              <h3 data-ui-label-key="hub_roadmap_title">${escapeHtml(getUiLabel('hub_roadmap_title'))}</h3>
              <p data-ui-label-key="hub_roadmap_sub">${escapeHtml(getUiLabel('hub_roadmap_sub').replace(/\{ready\}/g, String(coreTopics.length)).replace(/\{total\}/g, String(coreTopics.length)))}</p>
            </div>
            <button type="button" id="btn-hub-quick-challenge" class="small-btn primary-outline" style="min-height:32px;padding:3px 12px;font-weight:700">⏱️ Thử thách tổng hợp</button>
          </div>
          <div class="v2-topic-grid-3x2">
            ${coreTopics.map(t => {
              const ready = TOPICS.isReady(t.id);
              const progInfo = ready && typeof t.getProgressSummary === 'function' ? t.getProgressSummary(STUDENT) : null;
              return `
                <article class="v2-topic-card" data-hub-open="${escapeHtml(t.id)}" role="button" tabindex="0">
                  <div class="v2-topic-card-top">
                    <div class="v2-topic-ico-box">${t.icon}</div>
                    <span class="v2-topic-meta-chip">${escapeHtml(t.metaBadge || (progInfo ? `${progInfo.total} câu` : ''))}</span>
                  </div>
                  <div class="v2-topic-unit" data-ui-label-key="topic_${escapeHtml(t.id)}_unit">${escapeHtml(getUiLabel(`topic_${t.id}_unit`, t.sgkUnit || ''))}</div>
                  <h4 data-ui-label-key="topic_${escapeHtml(t.id)}_title">Chuyên đề ${t.order}: ${escapeHtml(t.title)}</h4>
                  <p data-ui-label-key="topic_${escapeHtml(t.id)}_summary">${escapeHtml(getUiLabel(`topic_${t.id}_summary`, t.summary || ''))}</p>
                  ${progInfo ? `
                    <div class="v2-topic-prog">
                      <div class="v2-topic-prog-row">
                        <span data-ui-label-key="topic_${escapeHtml(t.id)}_prog">${escapeHtml(getUiLabel(`topic_${t.id}_prog`, progInfo.label))}</span>
                        <strong>${progInfo.done}/${progInfo.total}</strong>
                      </div>
                      <div class="bar-track"><div class="bar-fill" style="width:${progInfo.pct}%"></div></div>
                    </div>
                  ` : ''}
                </article>
              `;
            }).join('')}
          </div>
        </section>
      ` : `
        <section>
          <div class="v2-section-head">
            <div>
              <h3>🗺️ Khung Chương SGK Sinh học ${grade} (KNTT)</h3>
              <p>Hiện đã mở đầy đủ <strong>Ôn tập HK I &amp; Đề thầy/cô giao</strong> ở trên; các chuyên đề &amp; Sách đúc túi từng chương sẽ cập nhật lần lượt.</p>
            </div>
            <button type="button" id="btn-hub-quick-challenge" class="small-btn primary-outline" style="min-height:32px;padding:3px 12px;font-weight:700">⏱️ Thử thách Lớp ${grade}</button>
          </div>
          <div class="v2-topic-grid-3x2">
            ${gradeChapters.map(ch => `
              <article class="v2-soon-card">
                <div class="v2-soon-card-top">
                  <div class="v2-topic-ico-box">${ch.icon}</div>
                  <span class="v2-soon-badge">Đang biên soạn</span>
                </div>
                <div class="v2-topic-unit">${escapeHtml(ch.unit)} • ${escapeHtml(ch.lessons)}</div>
                <h4>${escapeHtml(ch.title)}</h4>
                <p>${escapeHtml(ch.desc)}</p>
              </article>
            `).join('')}
          </div>
        </section>
      `}
    `;

    if ($('btn-hub-req-renew') && CLOUD) {
      $('btn-hub-req-renew').onclick = async () => {
        const res = await CLOUD.requestTeacherRenewal('Yêu cầu gia hạn từ thông báo nhắc hạn');
        if (res.ok) {
          $('btn-hub-req-renew').textContent = '✅ Đã gửi yêu cầu gia hạn';
          $('btn-hub-req-renew').disabled = true;
        }
      };
    }
    if ($('btn-hub-open-portal')) {
      $('btn-hub-open-portal').onclick = () => ensureTeacherGate(openTeacherPortalModal);
    }
    if ($('btn-hub-desc-toggle') && $('hub-hero-desc')) {
      $('btn-hub-desc-toggle').onclick = () => {
        const isOpen = $('hub-hero-desc').classList.toggle('open');
        $('hub-hero-desc').setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      };
    }
    const loadAndRenderHubTeacherFeed = async () => {
      const feedBody = $('hub-teacher-feed-body');
      if (!feedBody) return;
      if (!CLOUD || !CLOUD.fetchPublishedStudentSets) {
        feedBody.innerHTML = '<p class="helper-text" style="margin:0">Chưa kết nối Cloud để tải đề từ Giáo viên.</p>';
        return;
      }
      const curG = STUDENT && STUDENT.getGrade ? STUDENT.getGrade() : 12;
      const refGv = CLOUD.getActiveTeacherRef ? ((CLOUD.getActiveTeacherRef() || {}).teacherCode || '') : '';
      const res = await CLOUD.fetchPublishedStudentSets({ grade: curG, teacherCode: refGv });
      const curFeedBody = $('hub-teacher-feed-body');
      if (!curFeedBody) return;
      if (!res.ok) {
        if (res.isPermissionError) {
          curFeedBody.innerHTML = `<div class="helper-text" style="padding:10px 12px;background:#fffbeb;border:1px dashed #f59e0b;border-radius:10px;margin:0;color:#92400e">⏳ Danh sách đề công khai sẽ tự hiển thị sau khi Admin cập nhật <strong>Firestore Rules</strong> mới (mục <em>Quản trị → Thống kê trực tuyến</em>).</div>`;
        } else {
          curFeedBody.innerHTML = `<p class="helper-text" style="margin:0">Chưa tải được danh sách đề (${escapeHtml(res.error || 'mất kết nối')}).</p>`;
        }
        return;
      }
      const renderFeedCard = (item, isMine) => {
        const dueDate = item.dueAtMs ? new Date(item.dueAtMs).toLocaleDateString('vi-VN') : '';
        const daysLeft = item.dueAtMs ? Math.max(0, Math.ceil((item.dueAtMs - Date.now()) / 86400000)) : 0;
        const atype = (item.assignType === 'practice' || item.assignType === 'exam') ? item.assignType : 'both';
        const typeBadge = atype === 'both'
          ? '<span class="badge green">⚡ Thi thử &amp; Luyện tập</span>'
          : (atype === 'practice'
            ? '<span class="badge blue">📘 Chỉ Luyện tập</span>'
            : '<span class="badge purple">⏱️ Chỉ Thi thử</span>');
        const mxAttr = item.matrixParam ? `data-feed-open-matrix="${escapeHtml(item.matrixParam)}"` : '';
        const actionBtns = atype === 'both'
          ? `
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" class="ctrl-btn export-primary" data-feed-open-set="${escapeHtml(item.id)}" data-feed-open-mode="exam" data-feed-open-grade="${item.grade}" ${mxAttr} style="min-height:34px;padding:4px 10px;font-size:0.82rem;white-space:nowrap">⏱️ Thi thử</button>
              <button type="button" class="small-btn primary-outline" data-feed-open-set="${escapeHtml(item.id)}" data-feed-open-mode="practice" data-feed-open-grade="${item.grade}" ${mxAttr} style="min-height:34px;padding:4px 10px;font-size:0.82rem;white-space:nowrap">📘 Luyện tập</button>
            </div>
          `
          : `
            <button type="button" class="ctrl-btn export-primary" data-feed-open-set="${escapeHtml(item.id)}" data-feed-open-mode="${atype}" data-feed-open-grade="${item.grade}" ${mxAttr} style="min-height:34px;padding:4px 12px;font-size:0.84rem;white-space:nowrap">
              ${atype === 'practice' ? '📘 Luyện ngay' : '⏱️ Làm đề'}
            </button>
          `;
        return `
          <div style="background:#fff;border:1.5px solid ${isMine ? '#38bdf8' : 'var(--border)'};border-radius:10px;padding:10px 12px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
            <div style="min-width:0;flex:1">
              <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;margin-bottom:4px">
                ${typeBadge}
                <span class="badge green">${item.questionCount} câu</span>
                ${item.matrixParam ? '<span class="badge amber">🎲 Ma trận động</span>' : ''}
                ${isMine ? '<span class="badge amber">🏫 Lớp mình</span>' : ''}
              </div>
              <strong style="display:block;font-size:0.93rem;color:#0f172a;word-break:break-word">${escapeHtml(item.title)}</strong>
              <div class="helper-text" style="margin:2px 0 0;font-size:0.78rem">
                👩‍🏫 GV: <strong>${escapeHtml(item.ownerName || 'Giáo viên')}</strong>${item.ownerSchool ? ` • 🏫 ${escapeHtml(item.ownerSchool)}` : ''}${dueDate ? ` • ⏰ Hạn: <strong>${dueDate}</strong>${daysLeft <= 2 ? ` (còn ${daysLeft} ngày)` : ''}` : ''}
              </div>
            </div>
            ${actionBtns}
          </div>
        `;
      };
      const mine = res.myClassSets || [];
      const others = res.otherPublicSets || [];
      if (!mine.length && !others.length) {
        curFeedBody.innerHTML = `<div class="helper-text" style="padding:10px 12px;background:#f8fafc;border:1px dashed #cbd5e1;border-radius:10px;margin:0">Hiện chưa có đề mới nào cho <strong>Khối ${curG}</strong>. Em có thể ôn tập ngay ở các chuyên đề bên dưới hoặc quay lại sau nhé!</div>`;
        return;
      }
      curFeedBody.innerHTML = `
        ${mine.length ? `
          <div style="margin-bottom:${others.length ? '10px' : '0'}">
            <div style="font-size:0.8rem;font-weight:800;color:#0369a1;margin-bottom:6px">🏫 Đề từ Giáo viên lớp mình (${mine.length})</div>
            <div style="display:grid;gap:8px">${mine.map(it => renderFeedCard(it, true)).join('')}</div>
          </div>
        ` : ''}
        ${others.length ? `
          <div>
            <div style="font-size:0.8rem;font-weight:800;color:#475569;margin-bottom:6px">🌐 Đề công khai từ các thầy/cô khác — Khối ${curG} (${others.length})</div>
            <div style="display:grid;gap:8px">${others.map(it => renderFeedCard(it, false)).join('')}</div>
          </div>
        ` : ''}
      `;
      curFeedBody.querySelectorAll('[data-feed-open-set]').forEach(btn => {
        btn.onclick = () => {
          const sid = btn.dataset.feedOpenSet;
          const g = Number(btn.dataset.feedOpenGrade) || 12;
          const openMode = btn.dataset.feedOpenMode === 'practice' ? 'practice' : 'exam';
          const mx = btn.dataset.feedOpenMatrix || '';
          state.pendingSetId = sid;
          state.pendingAssignType = openMode;
          tryEnterFullscreen();
          try {
            const url = new URL(window.location.href);
            url.searchParams.set('tpc', 'review-hk1');
            url.searchParams.set('grade', String(g));
            url.searchParams.set('set', sid);
            url.searchParams.set('mode', openMode);
            if (mx) url.searchParams.set('matrix', mx);
            else url.searchParams.delete('matrix');
            window.history.replaceState({}, '', url.toString());
          } catch (e) {}
          openTopic('review-hk1');
        };
      });
    };
    wrap.querySelectorAll('[data-feed-grade]').forEach(btn => {
      btn.onclick = () => {
        const g = Number(btn.dataset.feedGrade) || 12;
        if (STUDENT && STUDENT.setGrade) STUDENT.setGrade(g);
        wrap.querySelectorAll('[data-feed-grade]').forEach(b => {
          const active = Number(b.dataset.feedGrade) === g;
          b.classList.toggle('primary-outline', active);
          b.style.fontWeight = active ? '800' : '600';
        });
        loadAndRenderHubTeacherFeed();
      };
    });
    if ($('btn-hub-feed-refresh')) {
      $('btn-hub-feed-refresh').onclick = () => loadAndRenderHubTeacherFeed();
    }
    loadAndRenderHubTeacherFeed();
    if ($('btn-hub-quick-continue')) {
      $('btn-hub-quick-continue').onclick = () => {
        if (primaryContinueTopic === 'review-hk1') openHk1ForActiveGrade();
        else openTopic(primaryContinueTopic);
      };
    }
    if ($('btn-hub-quick-pedigree')) $('btn-hub-quick-pedigree').onclick = () => openTopic('pedigree');
    if ($('btn-hub-quick-hk1')) {
      $('btn-hub-quick-hk1').onclick = openHk1ForActiveGrade;
      $('btn-hub-quick-hk1').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openHk1ForActiveGrade(); } };
    }
    if ($('btn-hub-quick-arena')) {
      $('btn-hub-quick-arena').onclick = () => {
        if (window.APP_DUEL_ARENA && window.APP_DUEL_ARENA.open) window.APP_DUEL_ARENA.open();
      };
    }
    const openPocketBookFn = openPocketBookHelper;
    if ($('pb-hub-banner')) {
      $('pb-hub-banner').onclick = (e) => {
        if (e.target && e.target.id === 'btn-pb-hub-open') return;
        openPocketBookFn();
      };
      $('pb-hub-banner').onkeydown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openPocketBookFn();
        }
      };
    }
    if ($('btn-pb-hub-open')) $('btn-pb-hub-open').onclick = openPocketBookFn;
    if ($('btn-hub-quick-challenge')) {
      $('btn-hub-quick-challenge').onclick = () => {
        tryEnterFullscreen();
        state.challenge.topicId = 'all';
        state.challenge.scopeId = 'all';
        state.challenge.phase = 'setup';
        setAppMode('challenge');
      };
    }
    if ($('btn-hub-quick-top10')) $('btn-hub-quick-top10').onclick = openLeaderboardModal;

    wrap.querySelectorAll('[data-hub-open]').forEach(btn => {
      btn.onclick = () => {
        const tid = btn.dataset.hubOpen;
        if (TOPICS.isReady(tid)) openTopic(tid);
        else openUpcomingTopicModal(tid);
      };
      btn.onkeydown = e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const tid = btn.dataset.hubOpen;
          if (TOPICS.isReady(tid)) openTopic(tid);
          else openUpcomingTopicModal(tid);
        }
      };
    });
  }

  function setUserRole(role, opts = {}) {
    state.userRole = role === 'teacher' ? 'teacher' : 'student';
    const isAdminUser = state.userRole === 'teacher' && Boolean(CLOUD && CLOUD.isSuperAdmin());
    if (state.userRole === 'teacher') state.isVerifiedTeacherSession = true;
    const isTeacherPreview = state.userRole === 'student' && Boolean(state.isVerifiedTeacherSession && isManualStudentPreview());

    document.body.classList.toggle('role-student', state.userRole === 'student');
    document.body.classList.toggle('role-teacher', state.userRole === 'teacher');
    document.body.classList.toggle('role-admin', isAdminUser);
    document.body.classList.toggle('teacher-preview-active', isTeacherPreview);

    const lbl = $('role-switch-label');
    const icon = $('role-switch-icon');
    if (lbl) lbl.textContent = state.userRole === 'teacher' ? 'Xem như HS' : 'Về giao diện GV';
    if (icon) icon.textContent = state.userRole === 'teacher' ? '👁️' : '↩️';

    if (state.userRole === 'student') {
      state.teacherMode = false;
      if ($('btn-teacher')) $('btn-teacher').classList.remove('active');
    } else {
      const blockedByLocalPin = Boolean(
        CLOUD && !CLOUD.isSuperAdmin() && ANALYTICS && ANALYTICS.hasTeacherLocalPin() && !ANALYTICS.isTeacherLocalPinAuthorized()
      );
      if (opts.autoActivateTeacherMode !== false && !blockedByLocalPin) {
        state.teacherMode = true;
      }
      if ($('btn-teacher')) $('btn-teacher').classList.toggle('active', state.teacherMode);
      setAppMode('practice');
    }

    renderStudentPill();
    if (mountedTopicId && TOPICS) {
      const mod = TOPICS.get(mountedTopicId);
      if (mod && typeof mod.onShellStateChange === 'function') {
        mod.onShellStateChange(createTopicContext());
      }
    }
    if (state.activeTopicId === 'home') renderHubDashboard();
    renderSidebar();
    renderMobileBottomNav();
    renderTeacherRefBanner();
  }

  function stopChallengeTimer() {
    if (state.challenge.timerId) {
      clearInterval(state.challenge.timerId);
      state.challenge.timerId = null;
    }
    if (state.challenge.autoAdvanceTimer) {
      clearTimeout(state.challenge.autoAdvanceTimer);
      state.challenge.autoAdvanceTimer = null;
    }
  }

  function setAppMode(mode) {
    state.appMode = mode === 'challenge' ? 'challenge' : 'practice';
    if (state.appMode !== 'challenge') {
      stopChallengeTimer();
    }
    document.body.classList.toggle('mode-challenge', state.appMode === 'challenge');
    const chWrap = $('challenge-workspace');
    if (chWrap) chWrap.classList.toggle('hidden', state.appMode !== 'challenge');

    const hubEl = $('hub-dashboard');
    const mountEl = $('topic-mount');
    if (state.appMode === 'challenge') {
      if (hubEl) hubEl.classList.add('hidden');
      if (mountEl) mountEl.classList.add('hidden');
      if (window.innerWidth > 860) setSidebarCollapsed(true, false);
      if (mountedTopicId && TOPICS) {
        const mod = TOPICS.get(mountedTopicId);
        if (mod && typeof mod.onEnterChallenge === 'function') mod.onEnterChallenge();
      }
      renderChallengeView();
    } else {
      if (state.activeTopicId === 'home') {
        if (hubEl) hubEl.classList.remove('hidden');
        if (mountEl) mountEl.classList.add('hidden');
        renderHubDashboard();
      } else {
        if (hubEl) hubEl.classList.add('hidden');
        if (mountEl) mountEl.classList.remove('hidden');
      }
    }
    renderSidebar();
    renderMobileBottomNav();

    document.querySelectorAll('[data-appmode]').forEach(btn => {
      const isAct = btn.dataset.appmode === state.appMode;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-pressed', isAct ? 'true' : 'false');
    });
  }

  /* ================= TOP 10 LEADERBOARD (HÔM NAY + TỔNG XP) ================= */
  async function fetchMergedTop10(mode = state.top10Mode) {
    const active = STUDENT ? STUDENT.getActiveProfile() : null;
    const today = STUDENT ? STUDENT.todayDateKey() : '';
    if (CLOUD && CLOUD.isReady()) {
      await CLOUD.syncLeaderboardEntry({ skipIfZero: true });
    }
    const cloudRes = (CLOUD && CLOUD.isReady())
      ? await CLOUD.fetchTop10Leaderboard(mode)
      : { ok: false, items: [], isPermissionError: false };

    const map = new Map();
    const scoreField = mode === 'daily' ? 'dailyXp' : 'xp';

    const putItem = item => {
      const nameKey = String(item.nickname || '').trim().toLowerCase();
      if (!nameKey) return;
      const val = Number(item[scoreField]) || 0;
      if (mode === 'daily' && val <= 0) return;
      const existing = map.get(nameKey);
      if (!existing || val > (Number(existing[scoreField]) || 0)) {
        map.set(nameKey, item);
      }
    };

    if (cloudRes.ok && Array.isArray(cloudRes.items)) {
      cloudRes.items.forEach(d => putItem({
        docId: d.docId || d.nickname,
        nickname: d.nickname || 'Học sinh',
        xp: Number(d.xp) || 0,
        dailyXp: Number(d.dailyXp) || 0,
        level: Number(d.level) || 1,
        rankTitle: d.rankTitle || 'Tập sự Sinh học',
        rankBadge: d.rankBadge || '🌱',
        completedCount: Number(d.completedCount) || 0,
        duelWins: Number(d.duelWins) || 0,
        bestChallengeScore: typeof d.bestChallengeScore === 'number' ? d.bestChallengeScore : null,
        bestChallengeTotal: typeof d.bestChallengeTotal === 'number' ? d.bestChallengeTotal : null,
        bestChallengeSec: typeof d.bestChallengeSec === 'number' ? d.bestChallengeSec : null,
        updatedDate: d.updatedDate || '',
        updatedMs: Number(d.updatedMs) || 0,
        isCloud: true
      }));
    }

    if (STUDENT) {
      STUDENT.getAllProfiles().forEach(p => {
        if (p.isGuest && !(p.xp > 0)) return;
        const pDaily = p.dailyDate === today ? (Number(p.dailyXp) || 0) : 0;
        putItem({
          docId: `local_${p.id}`,
          nickname: p.displayName,
          xp: Number(p.xp) || 0,
          dailyXp: pDaily,
          level: p.rank ? p.rank.level : 1,
          rankTitle: p.rank ? p.rank.title : 'Tập sự Sinh học',
          rankBadge: p.rank ? (p.rank.icon || '🌱') : '🌱',
          completedCount: Array.isArray(p.completedItems) ? p.completedItems.length : 0,
          duelWins: Number(p.duelWins) || 0,
          bestChallengeScore: typeof p.bestChallengeScore === 'number' ? p.bestChallengeScore : null,
          bestChallengeTotal: typeof p.bestChallengeTotal === 'number' ? p.bestChallengeTotal : null,
          bestChallengeSec: typeof p.bestChallengeSec === 'number' ? p.bestChallengeSec : null,
          updatedDate: (p.updatedAt || '').slice(0, 10),
          updatedMs: p.updatedAt ? new Date(p.updatedAt).getTime() : 0,
          isCloud: false
        });
      });
    }

    const activeName = active && !active.isGuest ? String(active.displayName || '').trim().toLowerCase() : '';
    const items = Array.from(map.values())
      .map(it => ({
        ...it,
        isMe: Boolean(activeName && String(it.nickname || '').trim().toLowerCase() === activeName)
      }))
      .sort((a, b) => ((b[scoreField] || 0) - (a[scoreField] || 0)) || (b.duelWins - a.duelWins) || (b.updatedMs - a.updatedMs))
      .slice(0, 10);

    return {
      mode,
      items,
      source: cloudRes.ok ? 'cloud' : 'local',
      isPermissionError: Boolean(cloudRes.isPermissionError),
      todayLabel: new Date().toLocaleDateString('vi-VN')
    };
  }

  function renderTop10PanelInto(containerEl, data, { compact = false, onDuelStarted = null } = {}) {
    if (!containerEl) return;
    const { mode, items, source, isPermissionError, todayLabel } = data;
    const medals = ['🥇', '🥈', '🥉'];

    const sourceBadge = source === 'cloud'
      ? `<span class="badge green">☁️ Toàn cầu • ${mode === 'daily' ? `Hôm nay (${escapeHtml(todayLabel)})` : 'Tích lũy'}</span>`
      : `<span class="badge amber">${isPermissionError ? '📱 Trên thiết bị (chờ GV bật Rules Cloud)' : '📱 Trên thiết bị'}</span>`;

    containerEl.innerHTML = `
      <div class="top10-panel" ${compact ? '' : 'style="margin-top:0;border:none;padding:0;box-shadow:none"'}>
        <div class="top10-head">
          <h3>🏆 Bảng Xếp Hạng Top 10</h3>
          <div class="top10-meta">
            ${sourceBadge}
            <button type="button" class="small-btn accent-outline" data-top10-arena="1" style="background:linear-gradient(135deg,#f97316,#dc2626);color:#fff;border:none">⚔️ Đấu Online</button>
            <button type="button" class="small-btn" data-top10-refresh="1">🔄 Làm mới</button>
          </div>
        </div>

        <div class="admin-subtabs" style="margin-bottom:10px">
          <button type="button" class="admin-tab ${mode === 'daily' ? 'active' : ''}" data-top10-tab="daily">📅 Top 10 Hôm nay (${escapeHtml(todayLabel)})</button>
          <button type="button" class="admin-tab ${mode === 'total' ? 'active' : ''}" data-top10-tab="total">🏆 Top 10 Tổng XP</button>
        </div>

        ${items.length ? `
          <div class="top10-list">
            ${items.map((item, idx) => {
              const posHtml = idx < 3 ? medals[idx] : `#${idx + 1}`;
              const bestTxt = item.bestChallengeScore !== null && item.bestChallengeTotal
                ? ` • Kỷ lục: ${item.bestChallengeScore}/${item.bestChallengeTotal}`
                : '';
              const duelTxt = item.duelWins > 0 ? ` • ⚔️ ${item.duelWins} thắng` : '';
              const shownXp = mode === 'daily' ? (item.dailyXp || 0) : (item.xp || 0);
              return `
                <div class="top10-row ${idx < 3 ? `rank-${idx + 1}` : ''} ${item.isMe ? 'is-me' : ''}">
                  <div class="top10-pos">${posHtml}</div>
                  <div class="top10-user">
                    <div class="top10-name">
                      ${escapeHtml(item.nickname)} ${item.isMe ? '<span class="badge blue">Bạn</span>' : ''}
                    </div>
                    <div class="top10-sub">
                      <span>${escapeHtml(item.rankBadge || '🌱')} Lv.${item.level} ${escapeHtml(item.rankTitle)}</span>
                      <span>${escapeHtml(bestTxt)}${escapeHtml(duelTxt)}</span>
                    </div>
                  </div>
                  <div class="top10-xp">
                    ${shownXp} XP
                    ${mode === 'daily' ? `<div style="font-size:0.72rem;font-weight:600;color:#64748b">Tổng: ${item.xp}</div>` : ''}
                  </div>
                  ${!item.isMe ? `
                    <button type="button" class="duel-btn" data-duel-idx="${idx}" title="Thi Thử thách để phá kỷ lục của ${escapeHtml(item.nickname)}">
                      ⚔️ Thách đấu
                    </button>
                  ` : '<span class="pill top10-me-pill">Hạng của bạn</span>'}
                </div>
              `;
            }).join('')}
          </div>
        ` : `
          <div class="section-box" style="text-align:center;color:#475569">
            ${mode === 'daily'
              ? `Hôm nay (${escapeHtml(todayLabel)}) chưa có học sinh ghi điểm XP. Hãy làm bài ngay để đứng Top 1 hôm nay!`
              : 'Chưa có học sinh nào ghi điểm XP. Hãy bắt đầu luyện tập hoặc thi ⏱️ Thử thách!'}
          </div>
        `}
      </div>
    `;

    containerEl.querySelectorAll('[data-top10-tab]').forEach(btn => {
      btn.onclick = async () => {
        state.top10Mode = btn.dataset.top10Tab === 'total' ? 'total' : 'daily';
        const fresh = await fetchMergedTop10(state.top10Mode);
        renderTop10PanelInto(containerEl, fresh, { compact, onDuelStarted });
      };
    });

    const arenaBtn = containerEl.querySelector('[data-top10-arena]');
    if (arenaBtn) {
      arenaBtn.onclick = () => {
        if (onDuelStarted) onDuelStarted();
        if (window.APP_DUEL_ARENA && window.APP_DUEL_ARENA.open) window.APP_DUEL_ARENA.open();
      };
    }

    const refreshBtn = containerEl.querySelector('[data-top10-refresh]');
    if (refreshBtn) {
      refreshBtn.onclick = async () => {
        refreshBtn.disabled = true;
        refreshBtn.textContent = '⏳ Đang tải...';
        const fresh = await fetchMergedTop10(state.top10Mode);
        renderTop10PanelInto(containerEl, fresh, { compact, onDuelStarted });
      };
    }

    containerEl.querySelectorAll('[data-duel-idx]').forEach(btn => {
      btn.onclick = () => {
        const dIdx = Number(btn.dataset.duelIdx);
        const target = items[dIdx];
        if (!target) return;
        if (onDuelStarted) onDuelStarted();
        startTop10Duel(target, { rankIdx: dIdx });
      };
    });
  }

  async function openLeaderboardModal() {
    closeMobileMenus();
    const modal = $('leaderboard-modal');
    const body = $('leaderboard-modal-body');
    const closeBtn = $('btn-close-leaderboard');
    if (!modal || !body) return;

    const closeModal = () => modal.classList.add('hidden');
    if (closeBtn) closeBtn.onclick = closeModal;
    modal.onclick = e => { if (e.target === modal) closeModal(); };

    body.innerHTML = '<div class="section-box" style="text-align:center">⏳ Đang đồng bộ Bảng xếp hạng Top 10...</div>';
    modal.classList.remove('hidden');

    const data = await fetchMergedTop10(state.top10Mode);
    renderTop10PanelInto(body, data, {
      compact: false,
      onDuelStarted: closeModal
    });
  }

  /* ================= CHALLENGE & DUEL WORKSPACE ================= */
  function applyIncomingDuel(duelInfo) {
    if (!duelInfo || !duelInfo.seed) return;
    const ch = state.challenge;
    ch.phase = 'setup';
    ch.topicId = duelInfo.topicId || 'all';
    ch.scopeId = duelInfo.scopeId || 'all';
    ch.count = duelInfo.count || 6;
    ch.grade = duelInfo.grade || '';
    ch.setId = duelInfo.setId || '';
    ch.seed = duelInfo.seed;
    ch.duel = {
      type: 'link',
      duelId: duelInfo.duelId || duelInfo.seed,
      seed: duelInfo.seed,
      topicId: ch.topicId,
      count: ch.count,
      scopeId: ch.scopeId,
      grade: ch.grade,
      setId: ch.setId,
      targetName: duelInfo.creatorName || 'Người thách đấu',
      creatorScore: duelInfo.creatorScore,
      creatorTotal: duelInfo.creatorTotal,
      creatorSec: duelInfo.creatorSec,
      roomEntries: null
    };
    if (CLOUD && CLOUD.isReady() && duelInfo.duelId) {
      CLOUD.fetchDuelRoom(duelInfo.duelId).then(res => {
        if (res.ok && res.room && ch.duel && ch.duel.duelId === duelInfo.duelId) {
          ch.duel.roomEntries = res.room.entries || [];
          if (state.appMode === 'challenge' && ch.phase === 'setup') {
            renderChallengeView();
          }
        }
      });
    }
  }

  function showChallengeVsIntro(duel, onDone) {
    const old = $('ch-vs-intro-overlay');
    if (old) old.remove();
    const stu = STUDENT ? STUDENT.getActiveProfile() : null;
    const myNick = stu && !stu.isGuest ? stu.displayName : 'Bạn';
    const myLv = stu && stu.rank ? stu.rank.level : 1;
    const hasRec = Boolean(duel && typeof duel.creatorScore === 'number' && duel.creatorTotal);
    const goalTxt = hasRec
      ? `Mục tiêu: ${duel.creatorScore}/${duel.creatorTotal}${duel.creatorSec ? ` • dưới ${duel.creatorSec}s` : ''}`
      : `Mục tiêu vượt mốc ~${duel.targetPct || 70}%`;
    const bountyTxt = (duel && duel.bountyReward > 0 && !duel.bountyClaimed)
      ? `<span class="da-bounty-badge" style="font-size:0.82rem;padding:4px 10px">💰 Bounty +${duel.bountyReward} XP</span>`
      : '';
    const ov = document.createElement('div');
    ov.id = 'ch-vs-intro-overlay';
    ov.className = 'ch-vs-intro';
    ov.innerHTML = `
      <div style="font-size:0.84rem;font-weight:800;color:#5eead4;letter-spacing:0.06em;text-transform:uppercase">⚔️ THÁCH ĐẤU KỶ LỤC TOP 10</div>
      <div class="ch-vs-intro-grid">
        <div class="ch-vs-intro-side">
          <div style="font-size:2.6rem">🧑‍🎓</div>
          <strong style="font-size:1.05rem">${escapeHtml(myNick)}</strong>
          <span class="da-pill emerald">Lv.${myLv}</span>
        </div>
        <div style="font-size:2.4rem;font-weight:900;color:#fb923c;text-shadow:0 0 18px rgba(251,146,60,.7)">VS</div>
        <div class="ch-vs-intro-side">
          <div style="font-size:2.6rem">👻</div>
          <strong style="font-size:1.05rem">${escapeHtml(duel.targetName)}</strong>
          <span class="da-pill amber">Lv.${duel.targetLevel || 1}</span>
        </div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;align-items:center;margin-bottom:8px">
        <span class="da-pill" style="background:rgba(255,255,255,.12)">${escapeHtml(goalTxt)}</span>
        ${bountyTxt}
      </div>
      <div id="ch-vs-count" class="ch-vs-intro-count">3</div>
      <button type="button" id="ch-vs-skip" class="small-btn" style="margin-top:8px;background:rgba(255,255,255,.12);color:#e2e8f0;border-color:rgba(255,255,255,.25)">Bỏ qua ⏭</button>
    `;
    document.body.appendChild(ov);
    const da = window.APP_DUEL_AUDIO;
    if (da && da.sfx) { try { da.sfx('tick'); } catch (e) {} }
    let c = 3;
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      clearInterval(iv);
      ov.remove();
      if (onDone) onDone();
    };
    const iv = setInterval(() => {
      c -= 1;
      const el = $('ch-vs-count');
      if (c <= 0) {
        if (el) el.textContent = 'CHIẾN!';
        if (da && da.sfx) { try { da.sfx('go'); } catch (e) {} }
        setTimeout(finish, 360);
        clearInterval(iv);
      } else {
        if (el) el.textContent = String(c);
        if (da && da.sfx) { try { da.sfx('tick'); } catch (e) {} }
      }
    }, 650);
    const sk = $('ch-vs-skip');
    if (sk) sk.onclick = finish;
  }

  function startTop10Duel(target, opts = {}) {
    const ch = state.challenge;
    const activeG = getActiveGrade();
    const count = ch.count || 6;
    const rankIdx = typeof opts.rankIdx === 'number' ? opts.rankIdx : -1;
    const bInfo = (window.APP_DUEL_ARENA && typeof window.APP_DUEL_ARENA.getBountyInfo === 'function' && rankIdx >= 0)
      ? window.APP_DUEL_ARENA.getBountyInfo(target.nickname, rankIdx)
      : { reward: 0, claimed: false, available: false };
    const targetPct = target.bestChallengeScore !== null && target.bestChallengeTotal
      ? Math.round((target.bestChallengeScore / target.bestChallengeTotal) * 100)
      : Math.min(85, Math.max(67, 60 + Math.floor((target.level || 1) * 3)));
    // Anti-repeat: pick candidate seed with fewest overlapping stems vs previous match
    const prevStems = ch.lastDuelStems instanceof Set ? ch.lastDuelStems : new Set();
    let bestSeed = CHALLENGE ? CHALLENGE.makeDuelSeed(activeG) : `SH${activeG}-${Date.now().toString(36)}`;
    if (CHALLENGE && prevStems.size > 0) {
      let bestOverlap = Infinity;
      for (let attempt = 0; attempt < 4; attempt++) {
        const candSeed = CHALLENGE.makeDuelSeed(activeG);
        const candQs = CHALLENGE.generateChallengeSet({ topicId: ch.topicId, scopeId: ch.scopeId, count, seed: candSeed });
        const overlap = candQs.filter(q => prevStems.has(String(q.qId || q.prompt || '').slice(0, 60))).length;
        if (overlap < bestOverlap) {
          bestOverlap = overlap;
          bestSeed = candSeed;
          if (overlap === 0) break;
        }
      }
    }
    ch.seed = bestSeed;
    ch.duel = {
      type: 'top10',
      duelId: bestSeed,
      seed: bestSeed,
      topicId: ch.topicId || 'all',
      count,
      scopeId: ch.scopeId || 'all',
      targetObj: target,
      rankIdx,
      bountyReward: bInfo.reward || 0,
      bountyClaimed: Boolean(bInfo.claimed),
      targetName: target.nickname,
      targetXp: target.xp,
      targetLevel: target.level,
      targetBadge: target.rankBadge || '🌱',
      targetRankTitle: target.rankTitle || '',
      targetPct,
      creatorScore: target.bestChallengeScore,
      creatorTotal: target.bestChallengeTotal,
      creatorSec: target.bestChallengeSec
    };
    setAppMode('challenge');
    showChallengeVsIntro(ch.duel, () => startChallengeRun());
  }

  function startChallengeRun() {
    if (!CHALLENGE) return;
    const ch = state.challenge;
    if (!ch.seed) {
      ch.seed = CHALLENGE.makeDuelSeed(getActiveGrade());
    }
    ch.duelOutcome = null;
    ch.questions = CHALLENGE.generateChallengeSet({
      topicId: ch.topicId,
      scopeId: ch.scopeId,
      count: ch.count,
      seed: ch.seed
    });
    if (!ch.questions.length) return;
    ch.currentIndex = 0;
    ch.answers = {};
    ch.results = [];
    ch.phase = 'running';
    ch.startedAt = Date.now();
    ch.powerUps = { fifty: true, freeze: true, double: true };
    ch.doubleQIdx = -1;
    ch.eliminatedMap = {};
    ch.xpBreakdown = [];
    if (ch.autoAdvanceTimer) { clearTimeout(ch.autoAdvanceTimer); ch.autoAdvanceTimer = null; }
    startChallengeQuestionTimer();
    renderChallengeView();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function updateChallengeGhostPaceNow() {
    const ch = state.challenge;
    if (!ch || !ch.duel) return;
    const gFill = $('ch-ghost-opp-fill');
    const gLbl = $('ch-ghost-opp-lbl');
    const dPill = $('ch-ghost-delta-pill');
    const totalQ = Math.max(1, (ch.questions || []).length || 6);
    const elapsed = Math.max(0, (Date.now() - (ch.startedAt || Date.now())) / 1000);
    const oppTotal = Math.max(1, Number(ch.duel.creatorTotal) || totalQ);
    const oppSec = Number(ch.duel.creatorSec) || (oppTotal * 9);
    const oppAvg = Math.max(2, oppSec / oppTotal);
    const estTotalForMe = oppAvg * totalQ;
    const oppPctPace = Math.min(100, Math.round((elapsed / estTotalForMe) * 100));
    const estQ = Math.min(totalQ, Math.floor(elapsed / oppAvg) + 1);
    if (gFill) gFill.style.width = `${oppPctPace}%`;
    if (gLbl) gLbl.textContent = oppPctPace >= 100 ? `Đã về đích (~${Math.round(estTotalForMe)}s)` : `Ước tính câu ${estQ}/${totalQ}`;
    if (dPill) {
      const doneCnt = Math.max(1, ch.currentIndex);
      const expectedAtDone = oppAvg * doneCnt;
      const diff = expectedAtDone - elapsed; // > 0 => ahead (faster)
      if (ch.currentIndex === 0 && elapsed < 3) {
        dPill.className = 'ch-delta-pill even';
        dPill.textContent = `Mục tiêu: ${oppAvg.toFixed(1)}s/câu`;
      } else if (diff >= 1) {
        dPill.className = 'ch-delta-pill ahead';
        dPill.textContent = `⚡ Nhanh hơn +${diff.toFixed(1)}s`;
      } else if (diff <= -1) {
        dPill.className = 'ch-delta-pill behind';
        dPill.textContent = `⚠️ Chậm hơn ${diff.toFixed(1)}s`;
      } else {
        dPill.className = 'ch-delta-pill even';
        dPill.textContent = '⚖️ Ngang nhịp';
      }
    }
  }

  function startChallengeQuestionTimer() {
    stopChallengeTimer();
    const ch = state.challenge;
    const q = ch.questions[ch.currentIndex];
    if (!q) return;
    ch.timeLeft = q.timeLimit || 45;
    ch.timerId = setInterval(() => {
      ch.timeLeft -= 1;
      const clockEl = $('ch-timer-pill');
      const fillEl = $('ch-timer-fill');
      if (clockEl) {
        clockEl.textContent = `⏱️ ${formatClock(ch.timeLeft)}`;
        clockEl.classList.toggle('warning', ch.timeLeft <= 15 && ch.timeLeft > 8);
        clockEl.classList.toggle('danger', ch.timeLeft <= 8);
      }
      if (fillEl) {
        const pct = Math.max(0, Math.round((ch.timeLeft / (q.timeLimit || 45)) * 100));
        fillEl.style.width = `${pct}%`;
        fillEl.classList.toggle('danger', ch.timeLeft <= 8);
      }
      updateChallengeGhostPaceNow();
      if (ch.timeLeft <= 0) {
        advanceChallengeQuestion();
      }
    }, 1000);
  }

  function advanceChallengeQuestion() {
    stopChallengeTimer();
    const ch = state.challenge;
    if (ch.autoAdvanceTimer) { clearTimeout(ch.autoAdvanceTimer); ch.autoAdvanceTimer = null; }
    if (ch.currentIndex < ch.questions.length - 1) {
      ch.currentIndex += 1;
      startChallengeQuestionTimer();
      renderChallengeView();
      updateChallengeGhostPaceNow();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      finishChallengeRun();
    }
  }

  async function finishChallengeRun() {
    stopChallengeTimer();
    const ch = state.challenge;
    ch.finishedAt = Date.now();
    ch.phase = 'finished';
    ch.results = ch.questions.map((q, idx) => {
      const graded = CHALLENGE.gradeQuestion(q, ch.answers[idx]);
      return { q, ...graded };
    });

    const correctCount = ch.results.filter(r => r.isCorrect).length;
    const total = ch.results.length || 1;
    const pct = Math.round((correctCount / total) * 100);
    const secsUsed = Math.max(1, Math.round((ch.finishedAt - ch.startedAt) / 1000));
    ch.secsUsed = secsUsed;

    let duelBonus = 0;
    let duelOutcome = null;
    if (ch.duel) {
      if (ch.duel.type === 'top10') {
        const targetPct = ch.duel.targetPct || 70;
        const oppTotal = Math.max(1, Number(ch.duel.creatorTotal) || total);
        const oppSec = Number(ch.duel.creatorSec) || 0;
        const myAvg = secsUsed / total;
        const oppAvg = oppSec > 0 ? (oppSec / oppTotal) : 0;
        let won = false;
        let tied = false;
        let tieNote = '';
        if (pct > targetPct) {
          won = true;
        } else if (pct === targetPct) {
          if (oppAvg > 0) {
            if (myAvg + 1 < oppAvg) {
              won = true;
              tieNote = ` (nhanh hơn: ${myAvg.toFixed(1)}s vs ${oppAvg.toFixed(1)}s/câu)`;
            } else if (oppAvg + 1 < myAvg) {
              won = false;
              tied = false;
              tieNote = ` (cùng ${pct}%, đối thủ nhanh hơn: ${oppAvg.toFixed(1)}s vs ${myAvg.toFixed(1)}s/câu)`;
            } else {
              tied = true;
              tieNote = ` (${myAvg.toFixed(1)}s ≈ ${oppAvg.toFixed(1)}s/câu)`;
            }
          } else {
            tied = true;
          }
        }
        duelBonus = won ? 30 : (tied ? 15 : 0);
        duelOutcome = {
          won,
          tied,
          targetPct,
          label: won
            ? `🏆 CHIẾN THẮNG! Bạn vượt qua kèo của ${ch.duel.targetName}${tieNote} (+30 XP)`
            : (tied ? `🤝 HÒA KÈO với ${ch.duel.targetName}${tieNote} (+15 XP)` : `💪 ${ch.duel.targetName} dẫn trước${tieNote || ` (mốc ${targetPct}%)`} — thử lại nhé!`)
        };
      } else if (ch.duel.type === 'link') {
        if (typeof ch.duel.creatorScore === 'number') {
          const oppTotal = Math.max(1, ch.duel.creatorTotal || total);
          const oppPct = Math.round((ch.duel.creatorScore / oppTotal) * 100);
          const oppSec = ch.duel.creatorSec || 9999;
          const myAvg = secsUsed / total;
          const oppAvg = oppSec / oppTotal;
          const won = pct > oppPct || (pct === oppPct && myAvg + 1 < oppAvg);
          const tied = pct === oppPct && Math.abs(myAvg - oppAvg) <= 1;
          duelBonus = won ? 30 : (tied ? 15 : 0);
          duelOutcome = {
            won,
            tied,
            targetPct: oppPct,
            label: won
              ? `🏆 CHIẾN THẮNG! Bạn đánh bại ${ch.duel.targetName} (${correctCount}/${total} vs ${ch.duel.creatorScore}/${oppTotal}) (+30 XP)`
              : (tied ? `🤝 HÒA KÈO với ${ch.duel.targetName} (+15 XP)` : `💪 ${ch.duel.targetName} đang dẫn trước (${ch.duel.creatorScore}/${oppTotal} • ${formatClock(oppSec)}) — thử lại nhé!`)
          };
        } else {
          duelBonus = 10;
          duelOutcome = {
            won: true,
            tied: false,
            targetPct: pct,
            label: `⚔️ Đã lập kỷ lục phòng #${ch.duel.seed}: ${correctCount}/${total} (${formatClock(secsUsed)}) — gửi link cho bạn bè cùng phá!`
          };
        }
      }
    }

    // Remember stems for anti-repeat on Rematch
    ch.lastDuelStems = new Set(ch.questions.map(q => String(q.qId || q.prompt || '').slice(0, 60)));

    const baseXp = correctCount * 12;
    const highAccBonus = pct >= 80 ? 25 : 0;
    const doubleBonus = (typeof ch.doubleQIdx === 'number' && ch.doubleQIdx >= 0 && ch.results[ch.doubleQIdx] && ch.results[ch.doubleQIdx].isCorrect) ? 12 : 0;
    let bountyEarned = 0;
    if (duelOutcome && duelOutcome.won && ch.duel && ch.duel.type === 'top10' && ch.duel.rankIdx >= 0 && window.APP_DUEL_ARENA && typeof window.APP_DUEL_ARENA.claimBounty === 'function') {
      bountyEarned = window.APP_DUEL_ARENA.claimBounty(ch.duel.targetName, ch.duel.rankIdx) || 0;
    }
    const xpGain = baseXp + highAccBonus + duelBonus + doubleBonus + bountyEarned;
    ch.xpEarned = xpGain;
    ch.xpBreakdown = [
      `Đúng ${correctCount} câu: +${baseXp} XP`,
      ...(highAccBonus ? [`≥80%: +${highAccBonus} XP`] : []),
      ...(duelBonus ? [`${duelOutcome && duelOutcome.won ? 'Thắng kèo' : 'Hòa kèo'}: +${duelBonus} XP`] : []),
      ...(bountyEarned ? [`💰 Bounty Top ${ch.duel.rankIdx + 1}: +${bountyEarned} XP`] : []),
      ...(doubleBonus ? [`⚡ x2 câu ${ch.doubleQIdx + 1}: +${doubleBonus} XP`] : [])
    ];
    ch.duelOutcome = duelOutcome;

    const didWinDuel = Boolean(duelOutcome && duelOutcome.won);
    if (ch.duel && window.APP_DUEL_ARENA && typeof window.APP_DUEL_ARENA.recordDuelOutcome === 'function') {
      window.APP_DUEL_ARENA.recordDuelOutcome(didWinDuel);
    }
    playAnswerEffect(pct >= 50, $('challenge-container'));
    if (window.APP_DUEL_AUDIO && window.APP_DUEL_AUDIO.sfx) {
      try { window.APP_DUEL_AUDIO.sfx(didWinDuel || pct >= 80 ? 'win' : 'lose'); } catch (e) {}
    }
    if ((didWinDuel || pct >= 90) && window.APP_FUN_FX && typeof window.APP_FUN_FX.burstConfetti === 'function') {
      try { window.APP_FUN_FX.burstConfetti(52); } catch (e) {}
    }
    if (ANALYTICS) ANALYTICS.trackChallengeResult(correctCount, total, ch.topicId, ch.scopeId);
    if (window.APP_QSTATS && Array.isArray(ch.questions)) {
      const byTopic = {};
      ch.questions.forEach(q => {
        const tid = q.topicId || ch.topicId;
        const qId = q.qId || q.sourceId || q.id;
        if (tid && qId) {
          if (!byTopic[tid]) byTopic[tid] = [];
          byTopic[tid].push(q);
        }
      });
      Object.entries(byTopic).forEach(([tid, qs]) => {
        window.APP_QSTATS.recordUsage(tid, qs, 'exam');
      });
    }

    let updatedProfile = null;
    if (STUDENT) {
      const res = STUDENT.recordChallengeBonus(
        xpGain,
        ch.duel ? `Hoàn thành Thách đấu ${correctCount}/${total} câu` : `Hoàn thành Thử thách ${correctCount}/${total} câu (${pct}%)`,
        {
          score: correctCount,
          total,
          secsUsed,
          duelWon: Boolean(duelOutcome && duelOutcome.won && ch.duel && (ch.duel.type === 'top10' || typeof ch.duel.creatorScore === 'number'))
        }
      );
      updatedProfile = res.profile;
      renderStudentPill();
      if (res.awarded) showXpToast(res);
    }

    if (ch.duel && window.APP_DUEL_ARENA && typeof window.APP_DUEL_ARENA.pushHistory === 'function') {
      const outcomeTxt = duelOutcome ? (duelOutcome.won ? 'Thắng' : (duelOutcome.tied ? 'Hòa' : 'Thua')) : 'Hoàn thành';
      window.APP_DUEL_ARENA.pushHistory({
        at: new Date().toLocaleString('vi-VN'),
        mode: 'Thách đấu',
        oppName: ch.duel.targetName || 'Đối thủ',
        myScore: correctCount,
        total,
        elapsedSec: secsUsed,
        outcome: outcomeTxt,
        xpDelta: xpGain
      });
    }

    if (CLOUD && CLOUD.isReady()) {
      if (CLOUD.flushSyncNow) CLOUD.flushSyncNow();
      syncLeaderboardSilent({
        duelWins: updatedProfile ? (updatedProfile.duelWins || 0) : 0,
        bestChallengeScore: updatedProfile && typeof updatedProfile.bestChallengeScore === 'number' ? updatedProfile.bestChallengeScore : correctCount,
        bestChallengeTotal: updatedProfile && typeof updatedProfile.bestChallengeTotal === 'number' ? updatedProfile.bestChallengeTotal : total,
        bestChallengeSec: updatedProfile && typeof updatedProfile.bestChallengeSec === 'number' ? updatedProfile.bestChallengeSec : secsUsed
      });
      if (ch.duel && ch.duel.type === 'link' && ch.duel.duelId) {
        const nick = updatedProfile ? updatedProfile.displayName : 'Khách';
        const roomRes = await CLOUD.submitDuelEntry(ch.duel, {
          playerKey: updatedProfile ? updatedProfile.id : `guest_${nick}`,
          nickname: nick,
          score: correctCount,
          total,
          pct,
          elapsedSec: secsUsed,
          finishedMs: Date.now()
        });
        if (roomRes.ok && Array.isArray(roomRes.entries)) {
          ch.duel.roomEntries = roomRes.entries;
        }
      }
    }
    renderChallengeView();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderChallengeView() {
    const container = $('challenge-container');
    if (!container || !CHALLENGE || !TOPICS) return;
    const ch = state.challenge;
    const readyTopics = TOPICS.getReadyTopics();

    if (ch.phase === 'setup') {
      const activeDuel = ch.duel;
      const selectedTopic = ch.topicId !== 'all' ? readyTopics.find(t => t.id === ch.topicId) : null;
      const scopes = selectedTopic && typeof selectedTopic.getChallengeScopes === 'function'
        ? selectedTopic.getChallengeScopes()
        : [{ id: 'all', label: '🎲 Tổng hợp tất cả nội dung' }];

      container.innerHTML = `
        <div class="ch-setup-card" style="max-width:940px">
          ${activeDuel ? `
            <div class="duel-banner">
              <div class="duel-banner-head">
                <div>
                  <div style="font-weight:800;color:#9a3412;font-size:1rem">⚔️ Sẵn sàng Thách Đấu: Đối thủ ${escapeHtml(activeDuel.targetName)}</div>
                  <div style="font-size:0.84rem;color:#7c2d12;margin-top:3px">
                    Mã đề đồng bộ: <strong>#${escapeHtml(activeDuel.seed)}</strong> • <strong>${ch.count} câu hỏi</strong>
                    ${activeDuel.creatorScore !== null && activeDuel.creatorScore !== undefined ? ` • Thành tích đối thủ: <strong>${activeDuel.creatorScore}/${activeDuel.creatorTotal || ch.count}</strong> (${formatClock(activeDuel.creatorSec || 0)})` : ''}
                  </div>
                </div>
                <button type="button" id="btn-ch-cancel-duel" class="small-btn">✕ Đổi chế độ thường</button>
              </div>
            </div>
          ` : ''}
          <div class="title-row" style="margin-bottom:8px">
            <h2 style="margin:0">⏱️ Chế độ Thử thách — Kiểm tra & Thách đấu</h2>
            <span class="badge purple">Không hiện đáp án trước khi nộp bài</span>
          </div>
          <p class="helper-text">Mỗi câu hỏi có giới hạn thời gian riêng (<strong>45–75 giây</strong>). Chọn thi theo <strong>từng chuyên đề</strong> hoặc <strong>đề tổng hợp Sinh học ${getActiveGrade()}</strong>, hoàn thành để nhận XP và so tài Top 10!</p>

          <div class="ch-setup-grid" style="grid-template-columns:repeat(3,minmax(0,1fr))">
            <label class="export-field">
              <span>Chuyên đề thi:</span>
              <select id="ch-topic-sel" class="compact-select" ${activeDuel && activeDuel.type === 'link' ? 'disabled' : ''}>
                <option value="all" ${ch.topicId === 'all' ? 'selected' : ''}>🎲 Tổng hợp (${readyTopics.length} chuyên đề)</option>
                ${readyTopics.map(t => `<option value="${escapeHtml(t.id)}" ${ch.topicId === t.id ? 'selected' : ''}>${t.icon} ${escapeHtml(t.title)}</option>`).join('')}
              </select>
            </label>
            <label class="export-field">
              <span>Phạm vi nội dung:</span>
              <select id="ch-scope-sel" class="compact-select" ${activeDuel && activeDuel.type === 'link' ? 'disabled' : ''}>
                ${scopes.map(s => `<option value="${escapeHtml(s.id)}" ${ch.scopeId === s.id ? 'selected' : ''}>${escapeHtml(s.label)}</option>`).join('')}
              </select>
            </label>
            <label class="export-field">
              <span>Số lượng câu hỏi:</span>
              <select id="ch-count-sel" class="compact-select" ${activeDuel && activeDuel.type === 'link' ? 'disabled' : ''}>
                <option value="5" ${ch.count === 5 ? 'selected' : ''}>5 câu (Nhanh ~4 phút)</option>
                <option value="6" ${ch.count === 6 ? 'selected' : ''}>6 câu (Tiêu chuẩn ~5 phút)</option>
                <option value="8" ${ch.count === 8 ? 'selected' : ''}>8 câu (Nâng cao ~7 phút)</option>
                <option value="10" ${ch.count === 10 ? 'selected' : ''}>10 câu (Tổng ôn ~9 phút)</option>
              </select>
            </label>
          </div>

          <div class="section-box" style="margin-bottom:14px">
            <strong>📋 Quy tắc Thử thách & Thách đấu:</strong>
            <ul style="margin:6px 0 0;padding-left:20px;font-size:0.88rem;color:#334155">
              <li>Khi chọn đáp án, hệ thống chỉ ghi nhận lựa chọn (chưa báo Đúng/Sai ngay).</li>
              <li><strong>+12 XP</strong> mỗi câu đúng (+<strong>25 XP</strong> thưởng khi đạt ≥80% • +<strong>30 XP</strong> thắng kèo • +<strong>15 XP</strong> hòa kèo).</li>
              <li>Luật so kèo: so <strong>% đúng</strong> trước; nếu bằng % sẽ phá hòa bằng <strong>tốc độ trung bình (giây/câu)</strong> — chỉ tính Hòa khi chênh ≤ 1 giây/câu (Hòa không cộng lượt thắng).</li>
              <li>Bấm <strong>⚔️ Tạo kèo gửi bạn</strong> để tạo link/QR cùng bộ câu hỏi giống hệt nhau và so tài với bạn bè.</li>
            </ul>
          </div>

          <div style="display:flex;gap:10px;flex-wrap:wrap">
            <button type="button" id="btn-ch-start" class="ctrl-btn export-primary">${activeDuel ? '⚔️ Bắt đầu trận Thách đấu ngay' : '🚀 Bắt đầu làm bài Thử thách'}</button>
            <button type="button" id="btn-ch-create-duel" class="small-btn accent-outline">⚔️ Tạo kèo gửi bạn</button>
            <button type="button" id="btn-ch-export-setup" class="small-btn primary-outline">🖨️ Tải đề (Word / PDF)</button>
            <button type="button" id="btn-ch-back-practice" class="small-btn">📘 Quay lại Luyện tập</button>
          </div>

          <div id="ch-top10-wrap">
            <div class="top10-panel" style="text-align:center;color:#475569">⏳ Đang tải Bảng xếp hạng Top 10...</div>
          </div>
        </div>
      `;

      $('ch-topic-sel').onchange = e => {
        ch.topicId = e.target.value || 'all';
        ch.scopeId = 'all';
        renderChallengeView();
      };
      $('ch-scope-sel').onchange = e => { ch.scopeId = e.target.value || 'all'; };
      $('ch-count-sel').onchange = e => { ch.count = Number(e.target.value) || 6; };

      if ($('btn-ch-cancel-duel')) {
        $('btn-ch-cancel-duel').onclick = () => {
          ch.duel = null;
          ch.seed = '';
          renderChallengeView();
        };
      }
      $('btn-ch-start').onclick = () => {
        if (!ch.duel) ch.seed = CHALLENGE.makeDuelSeed();
        startChallengeRun();
      };
      $('btn-ch-create-duel').onclick = () => {
        const seed = CHALLENGE.makeDuelSeed();
        const stu = STUDENT ? STUDENT.getActiveProfile() : null;
        const duelMeta = {
          duelId: seed,
          seed,
          topicId: ch.topicId || 'all',
          count: ch.count || 6,
          scopeId: ch.scopeId || 'all',
          grade: ch.grade || '',
          setId: ch.setId || '',
          creatorName: stu && !stu.isGuest ? stu.displayName : 'Bạn cùng lớp'
        };
        if (CLOUD && CLOUD.isReady()) {
          CLOUD.saveDuelRoom(duelMeta);
        }
        ch.seed = seed;
        ch.duel = { type: 'link', ...duelMeta, targetName: 'Phòng bạn tạo' };
        openShareModal(duelMeta);
      };
      if ($('btn-ch-export-setup') && EXPORT && EXPORT.openDirectSheet && window.APP_TEACHER_BANK) {
        $('btn-ch-export-setup').onclick = () => {
          const previewSeed = ch.seed || CHALLENGE.makeDuelSeed();
          const qs = CHALLENGE.generateChallengeSet({ topicId: ch.topicId, scopeId: ch.scopeId, count: ch.count, seed: previewSeed });
          EXPORT.openDirectSheet({
            title: `ĐỀ THỬ THÁCH SINH HỌC ${getActiveGrade()} (MÃ #${previewSeed})`,
            subtitle: `Chuyên đề: ${ch.topicId === 'all' ? 'Tổng hợp đa chuyên đề' : (TOPICS && TOPICS.get(ch.topicId) ? TOPICS.get(ch.topicId).title : ch.topicId)} • ${qs.length} câu`,
            fileBaseName: `de-thu-thach-${previewSeed}`,
            renderBody: isTeacherKey => {
              let out = '';
              qs.forEach((qItem, qi) => {
                const vis = CHALLENGE.renderVisualHtml(qItem);
                if (vis) out += `<div class="ws-svg-box">${vis}</div>`;
                out += window.APP_TEACHER_BANK.buildQuestionsWorksheetHtml([qItem], { isTeacherKey }).replace('<strong>Câu 1', `<strong>Câu ${qi + 1}`);
              });
              return out;
            }
          });
        };
      }
      $('btn-ch-back-practice').onclick = () => setAppMode('practice');

      const top10Wrap = $('ch-top10-wrap');
      fetchMergedTop10(state.top10Mode).then(data => {
        if (document.body.contains(top10Wrap)) {
          renderTop10PanelInto(top10Wrap, data, { compact: true });
        }
      });
      return;
    }

    if (ch.phase === 'running') {
      const q = ch.questions[ch.currentIndex];
      const curAns = ch.answers[ch.currentIndex];
      const pct = Math.max(0, Math.round((ch.timeLeft / (q.timeLimit || 45)) * 100));
      const isLast = ch.currentIndex === ch.questions.length - 1;
      const visualHtml = CHALLENGE.renderVisualHtml(q);

      const autoAdvOn = (() => {
        try { return localStorage.getItem('sh12_ch_auto_adv_v1') !== '0'; } catch (e) { return true; }
      })();
      const elimArr = (ch.eliminatedMap && Array.isArray(ch.eliminatedMap[ch.currentIndex])) ? ch.eliminatedMap[ch.currentIndex] : [];
      const pw = ch.powerUps || { fifty: true, freeze: true, double: true };
      const isDoubleHere = ch.doubleQIdx === ch.currentIndex;
      const canFifty = Boolean(pw.fifty && q.inputType !== 'prob' && q.inputType !== 'short_answer' && Array.isArray(q.options) && q.options.length >= 4);
      const showTopicPill = Boolean(q.topicTitle && !String(q.kindLabel || '').includes(q.topicTitle));
      const lettersCh = ['A', 'B', 'C', 'D', 'E', 'F'];

      container.innerHTML = `
        ${ch.duel ? `
          <div class="duel-banner" style="margin-bottom:10px">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
              <strong>⚔️ Đang thách đấu: ${escapeHtml(ch.duel.targetName)}${ch.duel.bountyReward > 0 && !ch.duel.bountyClaimed ? ` <span class="da-bounty-badge">💰 +${ch.duel.bountyReward} XP</span>` : ''}</strong>
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                <span id="ch-ghost-delta-pill" class="ch-delta-pill even">Đang so tốc độ...</span>
                <span class="pill">Mã #${escapeHtml(ch.seed)}</span>
              </div>
            </div>
            <div class="ch-ghost-bar">
              <div class="ch-ghost-row">
                <span class="ch-ghost-row-lbl">🧑 Bạn (Câu ${ch.currentIndex + 1}/${ch.questions.length})</span>
                <div class="ch-ghost-track"><div class="ch-ghost-fill me" style="width:${Math.round(((ch.currentIndex + 1) / ch.questions.length) * 100)}%"></div></div>
              </div>
              <div class="ch-ghost-row">
                <span class="ch-ghost-row-lbl" title="${escapeHtml(ch.duel.targetName)}">👻 ${escapeHtml(ch.duel.targetName)}</span>
                <div class="ch-ghost-track"><div id="ch-ghost-opp-fill" class="ch-ghost-fill opp" style="width:0%"></div></div>
                <span id="ch-ghost-opp-lbl" style="font-size:0.72rem;color:#7c2d12;white-space:nowrap">Đang chạy...</span>
              </div>
            </div>
          </div>
        ` : ''}
        <div class="ch-header-bar">
          <div class="ch-header-top">
            <div class="title-row">
              <span class="badge purple">Câu ${ch.currentIndex + 1}/${ch.questions.length}</span>
              <span class="pill">${escapeHtml(q.kindLabel)}</span>
              ${showTopicPill ? `<span class="badge blue">${escapeHtml(q.topicTitle)}</span>` : ''}
            </div>
            <div style="display:flex;align-items:center;gap:6px">
              <button type="button" id="btn-ch-sound-toggle" class="small-btn" title="Bật/tắt âm thanh" style="min-height:32px;padding:3px 9px">${state.soundEnabled ? '🔊' : '🔇'}</button>
              <div id="ch-timer-pill" class="ch-timer-pill ${ch.timeLeft <= 8 ? 'danger' : (ch.timeLeft <= 15 ? 'warning' : '')}">
                ⏱️ ${formatClock(ch.timeLeft)}
              </div>
            </div>
          </div>
          <div class="ch-timer-track">
            <div id="ch-timer-fill" class="ch-timer-fill ${ch.timeLeft <= 8 ? 'danger' : ''}" style="width:${pct}%"></div>
          </div>
          <div class="da-powerups-row" style="margin:6px 0 0">
            <button type="button" class="da-pw-btn" id="btn-ch-pw-fifty" ${canFifty ? '' : 'disabled'}>✂️ 50/50</button>
            <button type="button" class="da-pw-btn" id="btn-ch-pw-freeze" ${pw.freeze ? '' : 'disabled'}>🧊 +10s</button>
            <button type="button" class="da-pw-btn ${isDoubleHere ? 'armed' : ''}" id="btn-ch-pw-double" ${(pw.double || isDoubleHere) ? '' : 'disabled'}>${isDoubleHere ? '⚡ x2 Đang bật!' : '⚡ x2 XP câu này'}</button>
            ${(ch.duel && q.inputType !== 'prob' && q.inputType !== 'short_answer') ? `<label class="ch-auto-toggle" style="margin-left:auto"><input type="checkbox" id="chk-ch-auto-adv" ${autoAdvOn ? 'checked' : ''} /><span>⚡ Tự chuyển câu</span></label>` : ''}
          </div>
        </div>

        <div class="ch-stage-grid" ${visualHtml ? '' : 'style="grid-template-columns:1fr"'}>
          ${visualHtml ? `<div class="ch-svg-card">${visualHtml}</div>` : ''}

          <div class="ch-qa-card">
            <div style="font-size:0.98rem;font-weight:700;margin-bottom:12px;line-height:1.5">${q.prompt}</div>
            ${q.inputType === 'prob' || q.inputType === 'short_answer' ? `
              <div class="practice-input-row" style="margin-bottom:12px">
                <input type="text" id="ch-prob-input" class="practice-input ${String(curAns || '').trim() ? 'selected-pending' : ''}" value="${escapeHtml(curAns || '')}" placeholder="${escapeHtml(q.placeholder || 'Nhập phân số (VD: 1/4) hoặc % (VD: 25%)')}" autocomplete="off" />
              </div>
              <p class="helper-text">Đáp án của bạn được lưu tự động và sẽ chấm điểm khi nộp bài.</p>
            ` : `
              <div>
                ${(q.options || []).map((opt, oi) => {
                  const stripped = String(opt.label || '').replace(/^\s*[A-Ha-h]\s*[.):]\s+/, '').trim();
                  const showPrefix = Array.isArray(q.options) && q.options.length >= 3;
                  const lbl = showPrefix ? `${lettersCh[oi] || oi + 1}. ${stripped}` : stripped;
                  const isElim = elimArr.includes(oi);
                  return `<button type="button" class="ch-option-btn ${String(curAns) === String(opt.value) ? 'selected-pending' : ''} ${isElim ? 'eliminated' : ''}" data-ch-opt="${escapeHtml(opt.value)}" ${isElim ? 'disabled' : ''}>${escapeHtml(lbl)}</button>`;
                }).join('')}
              </div>
            `}
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-top:14px;padding-top:12px;border-top:1px solid var(--border)">
              <button type="button" id="btn-ch-quit" class="small-btn danger-outline">✕ Hủy bài</button>
              <button type="button" id="btn-ch-next" class="ctrl-btn export-primary">
                ${isLast ? '🏁 Nộp bài & Xem đáp án' : 'Câu tiếp theo →'}
              </button>
            </div>
          </div>
        </div>
      `;

      updateChallengeGhostPaceNow();

      if ($('btn-ch-pw-fifty')) {
        $('btn-ch-pw-fifty').onclick = () => {
          if (!ch.powerUps || !ch.powerUps.fifty || !Array.isArray(q.options) || q.options.length < 4) return;
          const wrongs = [];
          q.options.forEach((opt, i) => {
            if (String(opt.value) !== String(q.correctValue)) wrongs.push(i);
          });
          wrongs.sort(() => Math.random() - 0.5);
          ch.eliminatedMap = ch.eliminatedMap || {};
          ch.eliminatedMap[ch.currentIndex] = wrongs.slice(0, 2);
          ch.powerUps.fifty = false;
          if (window.APP_DUEL_AUDIO && window.APP_DUEL_AUDIO.sfx) window.APP_DUEL_AUDIO.sfx('tick');
          renderChallengeView();
        };
      }
      if ($('btn-ch-pw-freeze')) {
        $('btn-ch-pw-freeze').onclick = () => {
          if (!ch.powerUps || !ch.powerUps.freeze) return;
          ch.timeLeft = (ch.timeLeft || 0) + 10;
          ch.powerUps.freeze = false;
          if (window.APP_DUEL_AUDIO && window.APP_DUEL_AUDIO.sfx) window.APP_DUEL_AUDIO.sfx('join');
          const clockEl = $('ch-timer-pill');
          if (clockEl) clockEl.textContent = `⏱️ ${formatClock(ch.timeLeft)}`;
          $('btn-ch-pw-freeze').disabled = true;
        };
      }
      if ($('btn-ch-pw-double')) {
        $('btn-ch-pw-double').onclick = () => {
          if (!ch.powerUps || !ch.powerUps.double) return;
          ch.doubleQIdx = ch.currentIndex;
          ch.powerUps.double = false;
          if (window.APP_DUEL_AUDIO && window.APP_DUEL_AUDIO.sfx) window.APP_DUEL_AUDIO.sfx('go');
          renderChallengeView();
        };
      }
      if ($('chk-ch-auto-adv')) {
        $('chk-ch-auto-adv').onchange = e => {
          try { localStorage.setItem('sh12_ch_auto_adv_v1', e.target.checked ? '1' : '0'); } catch (err) {}
        };
      }

      if (q.inputType === 'prob' || q.inputType === 'short_answer') {
        const inp = $('ch-prob-input');
        inp.addEventListener('input', () => {
          ch.answers[ch.currentIndex] = inp.value;
          inp.classList.toggle('selected-pending', Boolean(inp.value.trim()));
        });
        inp.addEventListener('keydown', e => {
          if (e.key === 'Enter') { e.preventDefault(); advanceChallengeQuestion(); }
        });
        setTimeout(() => inp.focus(), 40);
      } else {
        container.querySelectorAll('[data-ch-opt]').forEach(btn => {
          btn.onclick = () => {
            ch.answers[ch.currentIndex] = btn.dataset.chOpt;
            container.querySelectorAll('[data-ch-opt]').forEach(b => b.classList.toggle('selected-pending', b === btn));
            if (window.APP_DUEL_AUDIO && window.APP_DUEL_AUDIO.sfx) window.APP_DUEL_AUDIO.sfx('tick');
            const wantAuto = ch.duel && ($('chk-ch-auto-adv') ? $('chk-ch-auto-adv').checked : autoAdvOn);
            if (wantAuto) {
              if (ch.autoAdvanceTimer) clearTimeout(ch.autoAdvanceTimer);
              ch.autoAdvanceTimer = setTimeout(() => { advanceChallengeQuestion(); }, 600);
            }
          };
        });
      }

      if ($('btn-ch-sound-toggle')) {
        $('btn-ch-sound-toggle').onclick = () => {
          state.soundEnabled = !state.soundEnabled;
          updateSoundUI();
          $('btn-ch-sound-toggle').textContent = state.soundEnabled ? '🔊' : '🔇';
        };
      }
      $('btn-ch-next').onclick = advanceChallengeQuestion;
      $('btn-ch-quit').onclick = () => {
        stopChallengeTimer();
        ch.phase = 'setup';
        renderChallengeView();
      };
      return;
    }

    // Finished phase
    const correctCount = ch.results.filter(r => r.isCorrect).length;
    const total = ch.results.length || 1;
    const pct = Math.round((correctCount / total) * 100);
    const secsUsed = ch.secsUsed || Math.max(1, Math.round((ch.finishedAt - ch.startedAt) / 1000));
    const stuActive = STUDENT ? STUDENT.getActiveProfile() : null;
    const myNick = stuActive && !stuActive.isGuest ? stuActive.displayName : 'Bạn';
    const hasOppScore = Boolean(ch.duel && typeof ch.duel.creatorScore === 'number');
    const oppTotal = ch.duel ? (ch.duel.creatorTotal || total) : total;
    const roomEntries = (ch.duel && Array.isArray(ch.duel.roomEntries)) ? ch.duel.roomEntries : [];

    container.innerHTML = `
      <div class="ch-setup-card" style="max-width:940px">
        <div class="student-rank-hero" style="margin-bottom:16px">
          <div class="student-hero-top">
            <div>
              <div style="font-size:1.25rem;font-weight:800">🏁 Kết quả Thử thách: ${correctCount}/${total} câu đúng (${pct}%)</div>
              <div style="font-size:0.88rem;color:#bae6fd;margin-top:4px">Thời gian làm bài: ${formatClock(secsUsed)} • Tổng thưởng: <strong>+${ch.xpEarned} XP</strong></div>
              ${Array.isArray(ch.xpBreakdown) && ch.xpBreakdown.length ? `<div class="ch-xp-breakdown">${ch.xpBreakdown.map(t => `<span class="ch-xp-chip">${escapeHtml(t)}</span>`).join('')}</div>` : ''}
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              ${ch.duel && ch.duel.targetObj ? `<button type="button" id="btn-ch-rematch-duel" class="ctrl-btn" style="background:linear-gradient(135deg,#0f766e,#0284c7)">⚔️ Tái đấu ngay</button>` : ''}
              <button type="button" id="btn-ch-share-duel" class="ctrl-btn" style="background:linear-gradient(135deg,#f97316,#dc2626)">📤 Gửi kèo mời bạn</button>
              <button type="button" id="btn-ch-export-finish" class="ctrl-btn primary-outline" style="background:#fff;color:#0369a1">🖨️ Tải đề (Word/PDF)</button>
              <button type="button" id="btn-ch-retry" class="ctrl-btn export-primary">🔄 Thử thách mới</button>
              <button type="button" id="btn-ch-to-practice" class="ctrl-btn" style="background:rgba(255,255,255,0.2)">📘 Về Luyện tập</button>
            </div>
          </div>
        </div>

        ${ch.duelOutcome ? `
          <div class="duel-banner">
            <div style="font-weight:800;font-size:1rem;color:#9a3412">${escapeHtml(ch.duelOutcome.label)}</div>
            <div class="duel-vs-grid">
              <div class="duel-side-card ${ch.duelOutcome.won ? 'winner' : ''}">
                <div style="font-size:0.8rem;color:#475569">Người chơi hiện tại</div>
                <div style="font-weight:800;font-size:1rem;margin:2px 0">${escapeHtml(myNick)}</div>
                <div style="font-weight:800;color:#1d4ed8;font-size:1.1rem">${correctCount}/${total} (${pct}%)</div>
                <div style="font-size:0.8rem;color:#475569">⏱️ ${formatClock(secsUsed)}</div>
              </div>
              <div class="duel-vs-badge">VS</div>
              <div class="duel-side-card ${!ch.duelOutcome.won && !ch.duelOutcome.tied ? 'winner' : ''}">
                <div style="font-size:0.8rem;color:#475569">Đối thủ thách đấu</div>
                <div style="font-weight:800;font-size:1rem;margin:2px 0">${escapeHtml(ch.duel.targetName)}</div>
                <div style="font-weight:800;color:#dc2626;font-size:1.1rem">${hasOppScore ? `${ch.duel.creatorScore}/${oppTotal} (${Math.round((ch.duel.creatorScore / oppTotal) * 100)}%)` : `Mốc ${ch.duelOutcome.targetPct}%`}</div>
                <div style="font-size:0.8rem;color:#475569">${ch.duel.creatorSec ? `⏱️ ${formatClock(ch.duel.creatorSec)}` : `🏆 ${ch.duel.targetXp || 0} XP`}</div>
              </div>
            </div>
            ${roomEntries.length > 1 ? `
              <div class="section-box" style="margin-top:8px;background:#fff">
                <strong style="font-size:0.86rem">📊 Bảng xếp hạng Phòng Thách đấu #${escapeHtml(ch.duel.seed)}:</strong>
                <div style="margin-top:6px;display:grid;gap:4px">
                  ${roomEntries.slice(0, 6).map((e, idx) => `
                    <div style="display:flex;justify-content:space-between;font-size:0.84rem;padding:4px 8px;background:#f8fafc;border-radius:6px">
                      <span><strong>#${idx + 1} ${escapeHtml(e.nickname)}</strong></span>
                      <span>${e.score}/${e.total} (${e.pct}%) • ⏱️ ${formatClock(e.elapsedSec)}</span>
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : ''}
          </div>
        ` : ''}

        <h3 style="margin:0 0 12px">🔑 Đáp án đúng & Giải thích chi tiết từng câu</h3>
        ${ch.results.map((r, idx) => `
          <div class="ch-review-item ${r.isCorrect ? 'ok' : 'bad'}">
            <div class="section-title-row" style="margin-bottom:6px">
              <strong>Câu ${idx + 1}: ${escapeHtml(r.q.kindLabel)} (${escapeHtml(r.q.caseName || r.q.topicTitle || '')})</strong>
              <span class="badge ${r.isCorrect ? 'green' : 'amber'}">${r.isCorrect ? '✅ Chính xác' : (r.timedOutOrEmpty ? '⌛ Chưa trả lời / Hết giờ' : '❌ Chưa đúng')}</span>
            </div>
            <div style="font-size:0.9rem;margin-bottom:6px">${r.q.prompt}</div>
            <div style="font-size:0.86rem;margin-bottom:4px">
              • Bạn chọn: <strong>${escapeHtml(r.userDisplay)}</strong> &nbsp;|&nbsp; Đáp án đúng: <strong style="color:#15803d">${escapeHtml(r.q.correctLabel)}</strong>
            </div>
            <div style="font-size:0.85rem;color:#334155"><strong>💡 Giải thích:</strong> ${r.q.explain}</div>
          </div>
        `).join('')}
      </div>
    `;

    $('btn-ch-share-duel').onclick = () => {
      const seed = ch.seed || CHALLENGE.makeDuelSeed();
      const duelMeta = {
        duelId: seed,
        seed,
        topicId: ch.topicId || 'all',
        count: total,
        scopeId: ch.scopeId || 'all',
        grade: ch.grade || '',
        setId: ch.setId || '',
        creatorName: myNick,
        creatorScore: correctCount,
        creatorTotal: total,
        creatorSec: secsUsed
      };
      if (CLOUD && CLOUD.isReady()) {
        CLOUD.saveDuelRoom(duelMeta, {
          playerKey: stuActive ? stuActive.id : `guest_${myNick}`,
          nickname: myNick,
          score: correctCount,
          total,
          pct,
          elapsedSec: secsUsed,
          finishedMs: Date.now()
        });
      }
      openShareModal(duelMeta);
    };
    if ($('btn-ch-export-finish') && EXPORT && EXPORT.openDirectSheet && window.APP_TEACHER_BANK) {
      $('btn-ch-export-finish').onclick = () => {
        const qs = ch.results.map(r => r.q);
        EXPORT.openDirectSheet({
          title: `ĐỀ THỬ THÁCH SINH HỌC ${getActiveGrade()} (MÃ #${ch.seed || 'CHALLENGE'})`,
          subtitle: `${qs.length} câu hỏi chuẩn bị in / ôn tập`,
          fileBaseName: `de-thu-thach-${ch.seed || 'on-tap'}`,
          renderBody: isTeacherKey => {
            let out = '';
            qs.forEach((qItem, qi) => {
              const vis = CHALLENGE.renderVisualHtml(qItem);
              if (vis) out += `<div class="ws-svg-box">${vis}</div>`;
              out += window.APP_TEACHER_BANK.buildQuestionsWorksheetHtml([qItem], { isTeacherKey }).replace('<strong>Câu 1', `<strong>Câu ${qi + 1}`);
            });
            return out;
          }
        });
      };
    }
    if ($('btn-ch-rematch-duel') && ch.duel && ch.duel.targetObj) {
      $('btn-ch-rematch-duel').onclick = () => startTop10Duel(ch.duel.targetObj, { rankIdx: ch.duel.rankIdx });
    }
    $('btn-ch-retry').onclick = () => {
      ch.phase = 'setup';
      ch.duel = null;
      ch.seed = '';
      renderChallengeView();
    };
    $('btn-ch-to-practice').onclick = () => {
      ch.phase = 'setup';
      ch.duel = null;
      ch.seed = '';
      setAppMode('practice');
    };
  }

  /* ================= SHARE & QR MODAL ================= */
  function getShareUrl() {
    if (window.location.protocol === 'https:' && !/localhost|127\.0\.0\.1/i.test(window.location.hostname)) {
      return window.location.origin + window.location.pathname;
    }
    return 'https://thanhthanh1990d.github.io/sinhhocthuvi-kntt/';
  }

  async function copyTextToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (e) {}
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) {
      return false;
    }
  }

  function openShareModal(duelMeta) {
    const isCustomShare = Boolean(duelMeta && duelMeta.customUrl);
    const isDuelShare = !isCustomShare && Boolean(duelMeta && (duelMeta.duelId || duelMeta.seed));
    const modal = $('share-modal');
    const titleEl = $('share-modal-title');
    const body = $('share-modal-body');
    const closeBtn = $('btn-close-share');
    if (!modal || !body) return;

    const closeModal = () => modal.classList.add('hidden');
    if (closeBtn) closeBtn.onclick = closeModal;
    modal.onclick = e => { if (e.target === modal) closeModal(); };

    const baseUrl = getShareUrl();
    const stu = STUDENT ? STUDENT.getActiveProfile() : null;
    const myName = stu && !stu.isGuest ? stu.displayName : 'Bạn cùng lớp';
    const shouldTagGv = (state.userRole === 'teacher' || (CLOUD && CLOUD.getCurrentUser && CLOUD.getCurrentUser())) && CLOUD && CLOUD.appendTeacherParam;

    let url = shouldTagGv ? CLOUD.appendTeacherParam(baseUrl) : baseUrl;
    let inviteText = '';
    if (isCustomShare) {
      if (titleEl) titleEl.textContent = duelMeta.customTitle || '📤 Chia sẻ Bộ đề Ôn tập';
      url = shouldTagGv ? CLOUD.appendTeacherParam(duelMeta.customUrl) : duelMeta.customUrl;
      inviteText = duelMeta.customInviteText || `📝 Mời các em làm bộ đề ôn tập Sinh học 12 tại: ${url}`;
    } else if (isDuelShare) {
      if (titleEl) titleEl.textContent = '⚔️ Gửi Kèo Thách Đấu Sinhhocthuvi-KNTT';
      const tState = (state.userRole === 'teacher' && CLOUD && CLOUD.getCachedTeacherState) ? CLOUD.getCachedTeacherState() : null;
      const normalizedDuel = {
        duelId: duelMeta.duelId || duelMeta.seed,
        seed: duelMeta.seed || duelMeta.duelId,
        topicId: duelMeta.topicId || 'all',
        count: duelMeta.count || 6,
        scopeId: duelMeta.scopeId || 'all',
        grade: duelMeta.grade || '',
        setId: duelMeta.setId || '',
        teacherCode: (tState && tState.teacherCode) || '',
        creatorName: duelMeta.creatorName || myName,
        creatorScore: typeof duelMeta.creatorScore === 'number' ? duelMeta.creatorScore : undefined,
        creatorTotal: typeof duelMeta.creatorTotal === 'number' ? duelMeta.creatorTotal : undefined,
        creatorSec: typeof duelMeta.creatorSec === 'number' ? duelMeta.creatorSec : undefined
      };
      url = CLOUD && CLOUD.encodeDuelUrl ? CLOUD.encodeDuelUrl(baseUrl, normalizedDuel) : baseUrl;
      const gradeLabel = normalizedDuel.grade ? `Sinh học ${normalizedDuel.grade}` : 'Sinh học 12';
      const senderLabel = (normalizedDuel.creatorName && normalizedDuel.creatorName !== 'Bạn cùng lớp')
        ? `từ ${normalizedDuel.creatorName}`
        : '';
      const scorePart = typeof normalizedDuel.creatorScore === 'number'
        ? `Mình vừa đạt ${normalizedDuel.creatorScore}/${normalizedDuel.creatorTotal || normalizedDuel.count} câu (${formatClock(normalizedDuel.creatorSec || 0)}) ở đề #${normalizedDuel.seed}!\n`
        : `Đề gồm ${normalizedDuel.count} câu hỏi ${gradeLabel} (mã #${normalizedDuel.seed}).\n`;
      inviteText = `⚔️ THÁCH ĐẤU ${gradeLabel.toUpperCase()} ${senderLabel}\n${scorePart}👉 Bấm link để làm CÙNG MÃ ĐỀ và so điểm ngay:\n${url}`;
    } else {
      if (titleEl) titleEl.textContent = state.userRole === 'teacher' ? '👩‍🏫 Chia sẻ Link Giảng dạy Riêng (Kèm mã GV)' : '📤 Chia sẻ Sinhhocthuvi-KNTT';
      url = shouldTagGv ? CLOUD.appendTeacherParam(baseUrl) : baseUrl;
      const hasXp = Boolean(stu && stu.xp > 0);
      inviteText = state.userRole === 'teacher'
        ? `📚 Thầy/cô gửi các em link luyện tập Sinh học 12 — KNTT (hệ thống tự ghi nhận kết quả về lớp): ${url}`
        : (hasXp
          ? `🧬 Mình đang đạt ${stu.rank.icon} Lv.${stu.rank.level} (${stu.rank.title} • ${stu.xp} XP) trên Sinhhocthuvi-KNTT! Cùng vào luyện tập Sinh học 12 ngay tại: ${url}`
          : `🧬 Mời bạn cùng luyện tập mô hình tương tác Sinh học 12 (Kết nối tri thức với cuộc sống) tại Sinhhocthuvi-KNTT: ${url}`);
    }

    const isLocalHost = window.location.protocol === 'file:' || /localhost|127\.0\.0\.1/i.test(window.location.hostname);
    let localPreviewUrl = '';
    if (isLocalHost && url.startsWith(baseUrl)) {
      const currentOriginBase = window.location.protocol === 'file:'
        ? window.location.href.split('?')[0]
        : (window.location.origin + window.location.pathname);
      localPreviewUrl = currentOriginBase + url.slice(baseUrl.length);
    }

    const qrSvg = window.APP_QR ? window.APP_QR.toSvg(url, 144) : '';
    const fbShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
    const mailUrl = `mailto:?subject=${encodeURIComponent(isDuelShare ? 'Thách đấu Sinhhocthuvi-KNTT' : 'Sinhhocthuvi-KNTT — Sinh học 12 Tương tác')}&body=${encodeURIComponent(inviteText)}`;

    const isMobileShare = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
    const shareTextNoUrl = inviteText.replace(url, '').trim();
    const zaloShareUrl = isMobileShare ? 'https://zalo.me/' : 'https://chat.zalo.me/';
    const messengerShareUrl = isMobileShare
      ? `fb-messenger://share/?link=${encodeURIComponent(url)}`
      : 'https://www.messenger.com/';

    const showTeacherPinTip = state.userRole === 'teacher' && !(CLOUD && CLOUD.isSuperAdmin()) && ANALYTICS && !ANALYTICS.hasTeacherLocalPin();

    const isTeacherView = state.userRole === 'teacher' && !state.previewAsStudent;
    const pasteTargetLabel = isTeacherView ? 'thầy/cô chỉ cần dán (Ctrl+V) vào nhóm lớp' : 'bạn chỉ cần dán (Ctrl+V) vào khung chat bạn bè hoặc nhóm lớp';
    const urlLen = url.length;

    body.innerHTML = `
      ${localPreviewUrl ? `
        <div class="share-local-bar">
          <span><strong>🧪 Chạy thử cục bộ:</strong> Link chính trỏ về GitHub Pages.</span>
          <span style="display:flex;gap:6px;flex-wrap:wrap">
            <a href="${escapeHtml(localPreviewUrl)}" target="_blank" rel="noopener noreferrer" class="small-btn primary-outline">🚀 Mở localhost</a>
            <button type="button" id="btn-share-copy-local" class="small-btn accent-outline">📋 Copy localhost</button>
          </span>
        </div>
      ` : ''}
      ${showTeacherPinTip ? `
        <div class="feedback-box info" style="margin-top:0;margin-bottom:8px;padding:8px 10px;font-size:0.82rem">
          <div><strong>💡 Bảo mật lớp học:</strong> Thầy/cô chưa đặt <strong>Mã PIN riêng</strong> cho máy này.</div>
          <button type="button" id="btn-share-setup-local-pin" class="small-btn primary-outline" style="margin-top:6px">🔑 Đặt PIN riêng</button>
        </div>
      ` : ''}
      <div class="share-modal-grid">
        <div class="share-modal-left">
          ${isDuelShare ? `
            <div class="duel-banner" style="margin-bottom:8px;padding:8px 10px">
              <strong>⚔️ Mã đề đối kháng: #${escapeHtml(duelMeta.seed)}${duelMeta.grade ? ` • Khối ${escapeHtml(duelMeta.grade)}` : ''}</strong>
              <div style="font-size:0.8rem;color:#7c2d12;margin-top:2px">
                Bạn bè mở link hoặc quét QR sẽ làm <strong>chính xác bộ ${duelMeta.count || 6} câu giống hệt bạn</strong> để so điểm &amp; thời gian!
              </div>
            </div>
          ` : '<p class="helper-text" style="margin-top:0;margin-bottom:8px">Gửi nhanh đường dẫn hoặc mã QR để bạn bè, học sinh cùng mở luyện tập:</p>'}

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px">
            <button type="button" id="btn-share-zalo" class="ctrl-btn" style="justify-content:center;background:linear-gradient(135deg,#0068ff,#0284c7)">
              💬 Gửi qua Zalo
            </button>
            <button type="button" id="btn-share-messenger" class="ctrl-btn" style="justify-content:center;background:linear-gradient(135deg,#0084ff,#a855f7)">
              💙 Gửi qua Messenger
            </button>
          </div>
          ${(navigator.share && isMobileShare) ? `
            <button type="button" id="btn-share-native" class="small-btn primary-outline" style="width:100%;justify-content:center;margin-bottom:8px">
              📲 Mở bảng chia sẻ của điện thoại (chọn thẳng app Zalo)...
            </button>
          ` : `
            <button type="button" id="btn-share-native" class="small-btn" style="width:100%;justify-content:center;margin-bottom:8px;display:${navigator.share ? 'inline-flex' : 'none'}">
              🖥️ Chia sẻ qua bảng hệ thống (Windows/Mac)
            </button>
          `}

          <div class="section-box" style="margin-bottom:8px;padding:10px">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px">
              <strong style="font-size:0.86rem">${isDuelShare ? '🔗 Link phòng Thách đấu:' : '🔗 Đường dẫn trang web:'}</strong>
              <span class="badge green" style="font-size:0.72rem">${urlLen} ký tự</span>
            </div>
            <div class="practice-input-row" style="gap:6px">
              <input id="share-url-input" type="text" class="practice-input" style="font-size:0.8rem;min-width:0" value="${escapeHtml(url)}" readonly />
              <button type="button" id="btn-share-copy-url" class="small-btn primary-outline">📋 Sao chép</button>
            </div>
            <div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" id="btn-share-copy-invite" class="small-btn accent-outline">💬 Copy lời mời${isDuelShare ? ' thách đấu' : (stu && stu.xp > 0 ? ' kèm thành tích' : '')}</button>
              <a href="${fbShareUrl}" target="_blank" rel="noopener noreferrer" id="btn-share-fb" class="small-btn share-link-btn">📘 Facebook</a>
              <a href="${mailUrl}" id="btn-share-email" class="small-btn share-link-btn">📧 Email</a>
            </div>
            <details class="share-preview-details"${isDuelShare ? ' open' : ''}>
              <summary>📝 Xem trước / chỉnh sửa tin nhắn gửi Zalo</summary>
              <textarea id="share-invite-preview" class="share-preview-text" rows="3">${escapeHtml(inviteText)}</textarea>
            </details>
            <div id="share-feedback" class="feedback-box success hidden" style="margin-top:8px;font-size:0.82rem"></div>
          </div>
        </div>

        ${qrSvg ? `
          <div class="share-modal-right">
            <div class="share-qr-card vertical">
              <div id="share-qr-svg-wrap" class="share-qr-svg-wrap">${qrSvg}</div>
              <strong style="font-size:0.88rem">📱 Quét QR vào ngay</strong>
              <p class="helper-text" style="margin:0;font-size:0.76rem;line-height:1.35">${isDuelShare ? 'Bạn bè quét bằng camera hoặc Zalo là vào đúng mã đề này!' : 'Đưa camera quét trực tiếp mã QR để mở ngay trên điện thoại.'}</p>
              <button type="button" id="btn-share-copy-card" class="small-btn primary-outline" style="width:100%;justify-content:center;font-size:0.78rem">🖼️ Copy thiệp QR (dán Zalo)</button>
            </div>
          </div>
        ` : ''}
      </div>
    `;

    const getCurrentInviteText = () => {
      const ta = $('share-invite-preview');
      return (ta && ta.value.trim()) ? ta.value.trim() : inviteText;
    };

    const showShareFeedback = msg => {
      const fb = $('share-feedback');
      if (!fb) return;
      fb.textContent = msg;
      fb.classList.remove('hidden');
    };

    if ($('btn-share-setup-local-pin')) {
      $('btn-share-setup-local-pin').onclick = () => {
        closeModal();
        openTeacherLocalPinSetupModal();
      };
    }
    if ($('btn-share-copy-local') && localPreviewUrl) {
      $('btn-share-copy-local').onclick = async () => {
        const ok = await copyTextToClipboard(localPreviewUrl);
        showShareFeedback(ok ? `✅ Đã sao chép link chạy thử: ${localPreviewUrl}` : `Hãy copy thủ công: ${localPreviewUrl}`);
      };
    }

    if ($('btn-share-zalo')) {
      $('btn-share-zalo').onclick = async () => {
        const textToCopy = getCurrentInviteText();
        // Trên điện thoại: ưu tiên mở bảng chia sẻ hệ thống để gửi THẲNG vào app Zalo (không cần tự dán)
        if (isMobileShare && navigator.share) {
          try {
            await navigator.share({
              title: isDuelShare ? 'Thách đấu Sinhhocthuvi-KNTT' : 'Sinhhocthuvi-KNTT',
              text: textToCopy.replace(url, '').trim() || textToCopy,
              url
            });
            if (ANALYTICS) ANALYTICS.trackShare(isDuelShare ? 'duel_zalo_native' : 'zalo_native');
            showShareFeedback('✅ Đã mở bảng chia sẻ — chọn Zalo → chọn bạn/nhóm rồi bấm Gửi!');
            return;
          } catch (e) {
            if (e && e.name === 'AbortError') return;
          }
        }
        const ok = await copyTextToClipboard(textToCopy);
        if (ANALYTICS) ANALYTICS.trackShare(isDuelShare ? 'duel_zalo' : 'zalo');
        showShareFeedback(ok
          ? `✅ Đã sao chép sẵn lời mời & link! Zalo Web không cho điền sẵn tự động — sang tab Zalo ${pasteTargetLabel}.`
          : '⚠️ Vui lòng sao chép link ở ô bên trên rồi dán vào Zalo.');
        window.open(zaloShareUrl, '_blank', 'noopener,noreferrer');
      };
    }

    if ($('btn-share-copy-card')) {
      $('btn-share-copy-card').onclick = async () => {
        const btnCard = $('btn-share-copy-card');
        const svgEl = $('share-qr-svg-wrap') ? $('share-qr-svg-wrap').querySelector('svg') : null;
        if (!svgEl) return;
        btnCard.disabled = true;
        try {
          const canvas = document.createElement('canvas');
          canvas.width = 760;
          canvas.height = 380;
          const ctx = canvas.getContext('2d');
          const grad = ctx.createLinearGradient(0, 0, 760, 380);
          grad.addColorStop(0, '#0f172a');
          grad.addColorStop(1, '#1d4ed8');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 760, 380);

          // Left text panel
          ctx.fillStyle = '#fbbf24';
          ctx.font = 'bold 20px system-ui, Segoe UI, Arial, sans-serif';
          ctx.fillText(isDuelShare ? '⚔️ KÈO THÁCH ĐẤU CÙNG MÃ ĐỀ' : '🧬 SINHHOCTHUVI-KNTT', 38, 66);
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 34px system-ui, Segoe UI, Arial, sans-serif';
          ctx.fillText(isDuelShare ? `Mã đề: #${duelMeta.seed}` : 'Sinh học tương tác KNTT', 38, 120);
          ctx.fillStyle = '#dbeafe';
          ctx.font = '22px system-ui, Segoe UI, Arial, sans-serif';
          if (isDuelShare) {
            ctx.fillText(`${duelMeta.count || 6} câu hỏi${duelMeta.grade ? ` • Khối ${duelMeta.grade}` : ''}`, 38, 168);
            if (typeof duelMeta.creatorScore === 'number') {
              ctx.fillStyle = '#86efac';
              ctx.font = 'bold 24px system-ui, Segoe UI, Arial, sans-serif';
              ctx.fillText(`Mốc điểm: ${duelMeta.creatorScore}/${duelMeta.creatorTotal || duelMeta.count} câu`, 38, 212);
            }
          } else {
            ctx.fillText('Quét QR để mở đúng bộ câu hỏi', 38, 168);
          }
          ctx.fillStyle = '#93c5fd';
          ctx.font = '18px system-ui, Segoe UI, Arial, sans-serif';
          ctx.fillText('📱 Mở Zalo / Camera quét mã QR bên phải', 38, 286);
          ctx.fillStyle = '#e2e8f0';
          ctx.font = '15px system-ui, Segoe UI, Arial, sans-serif';
          ctx.fillText('thanhthanh1990d.github.io/sinhhocthuvi-kntt', 38, 326);

          // White QR card on right
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(466, 56, 256, 256);
          const svgData = new XMLSerializer().serializeToString(svgEl);
          const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
          const blobUrl = URL.createObjectURL(svgBlob);
          await new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
              ctx.drawImage(img, 480, 70, 228, 228);
              URL.revokeObjectURL(blobUrl);
              resolve();
            };
            img.onerror = e => { URL.revokeObjectURL(blobUrl); reject(e); };
            img.src = blobUrl;
          });

          const pngBlob = await new Promise(res => canvas.toBlob(res, 'image/png'));
          if (pngBlob && navigator.clipboard && window.ClipboardItem) {
            try {
              await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob })]);
              showShareFeedback('✅ Đã copy ẢNH THIỆP QR! Sang Zalo bấm Ctrl+V là gửi ngay được thiệp đẹp kèm mã QR.');
              return;
            } catch (e) {}
          }
          // Fallback: download PNG
          if (pngBlob) {
            const a = document.createElement('a');
            a.href = URL.createObjectURL(pngBlob);
            a.download = `thiep-qr-${isDuelShare ? duelMeta.seed : 'sinhhocthuvi'}.png`;
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 2000);
            showShareFeedback('✅ Đã tải ảnh Thiệp QR về máy — kéo thả ảnh vào Zalo để gửi cho bạn bè!');
          }
        } catch (err) {
          showShareFeedback('⚠️ Không thể tạo ảnh thiệp QR trên trình duyệt này.');
        } finally {
          btnCard.disabled = false;
        }
      };
    }

    if ($('btn-share-messenger')) {
      $('btn-share-messenger').onclick = async () => {
        const textToCopy = getCurrentInviteText();
        const ok = await copyTextToClipboard(textToCopy);
        if (ANALYTICS) ANALYTICS.trackShare(isDuelShare ? 'duel_messenger' : 'messenger');
        showShareFeedback(ok
          ? `✅ Đã sao chép sẵn lời mời & link! Đang mở Messenger — ${pasteTargetLabel}.`
          : '⚠️ Vui lòng sao chép link ở ô bên trên rồi dán vào Messenger.');
        if (isMobileShare) {
          window.location.href = messengerShareUrl;
        } else {
          window.open(messengerShareUrl, '_blank', 'noopener,noreferrer');
        }
      };
    }

    if ($('btn-share-native')) {
      $('btn-share-native').onclick = async () => {
        if (navigator.share) {
          try {
            const curText = getCurrentInviteText();
            await navigator.share({
              title: isDuelShare ? 'Thách đấu Sinhhocthuvi-KNTT' : 'Sinhhocthuvi-KNTT — Sinh học 12',
              text: curText.replace(url, '').trim() || shareTextNoUrl || curText,
              url
            });
            if (ANALYTICS) ANALYTICS.trackShare(isDuelShare ? 'duel_web_share' : 'web_share_api');
            showShareFeedback('✅ Đã mở bảng chia sẻ hệ thống!');
            return;
          } catch (e) {
            if (e && e.name === 'AbortError') return;
          }
        }
        const ok = await copyTextToClipboard(getCurrentInviteText());
        if (ANALYTICS) ANALYTICS.trackShare(isDuelShare ? 'duel_clipboard' : 'clipboard_fallback');
        showShareFeedback(ok
          ? '✅ Đã sao chép sẵn lời mời & link để bạn dán vào Zalo / Messenger!'
          : '⚠️ Vui lòng nhấn giữ ô link phía trên để sao chép.');
      };
    }

    $('btn-share-copy-url').onclick = async () => {
      const inp = $('share-url-input');
      if (inp) inp.select();
      const ok = await copyTextToClipboard(url);
      if (ANALYTICS) ANALYTICS.trackShare(isDuelShare ? 'duel_copy_url' : 'copy_url');
      showShareFeedback(ok ? '✅ Đã sao chép đường dẫn!' : '⚠️ Vui lòng sao chép thủ công từ ô phía trên.');
    };

    $('btn-share-copy-invite').onclick = async () => {
      const ok = await copyTextToClipboard(getCurrentInviteText());
      if (ANALYTICS) ANALYTICS.trackShare(isDuelShare ? 'duel_copy_invite' : 'copy_invite');
      showShareFeedback(ok ? '✅ Đã sao chép lời mời kèm link — bạn chỉ cần dán gửi bạn bè!' : '⚠️ Không thể tự sao chép.');
    };

    $('btn-share-fb').onclick = () => ANALYTICS && ANALYTICS.trackShare('facebook');
    $('btn-share-email').onclick = () => ANALYTICS && ANALYTICS.trackShare('email');

    modal.classList.remove('hidden');
  }

  /* ================= 3-TIER GATE (STUDENT / TEACHER / SUPER ADMIN) ================= */
  async function ensureTeacherGate(onVerified) {
    if (CLOUD) {
      if (!CLOUD.isReady()) {
        await CLOUD.init(ANALYTICS.getAdminConfig().firebaseConfigJson);
      }
      const user = CLOUD.isReady() ? CLOUD.getCurrentUser() : null;
      const teacherRec = user ? await CLOUD.getTeacherAccountRecord(user, true) : null;
      const tState = CLOUD.evaluateTeacherAccountState(teacherRec, user);
      if (!user || !tState.exists || !tState.canUseTeacherTools) {
        openTeacherAuthModal(() => ensureTeacherGate(onVerified));
        return;
      }
    }
    // Giáo viên thường: chỉ kiểm tra PIN cục bộ nếu chính thầy/cô đó đã đặt trên máy
    if (CLOUD && !CLOUD.isSuperAdmin() && ANALYTICS && ANALYTICS.hasTeacherLocalPin() && !ANALYTICS.isTeacherLocalPinAuthorized()) {
      openPinModal('teacher_local', onVerified);
      return;
    }
    if (typeof onVerified === 'function') onVerified();
  }

  async function ensureAdminGate(onVerified) {
    if (CLOUD) {
      if (!CLOUD.isReady()) {
        await CLOUD.init(ANALYTICS.getAdminConfig().firebaseConfigJson);
      }
      if (!CLOUD.isSuperAdmin()) {
        openTeacherAuthModal(() => ensureAdminGate(onVerified), {
          requireAdminEmail: true
        });
        return;
      }
    }
    if (ANALYTICS && !ANALYTICS.isAdminAuthorized()) {
      openPinModal('admin', onVerified);
      return;
    }
    if (typeof onVerified === 'function') onVerified();
  }

  function openTeacherAuthModal(onComplete, opts = {}) {
    const modal = $('teacher-auth-modal');
    const body = $('teacher-auth-body');
    const closeBtn = $('btn-close-teacher-auth');
    if (!modal || !body) return;

    const requireAdminEmail = Boolean(opts.requireAdminEmail);
    const closeModal = () => modal.classList.add('hidden');
    if (closeBtn) closeBtn.onclick = closeModal;
    modal.onclick = e => { if (e.target === modal) closeModal(); };

    let authTab = 'google'; // 'google' | 'email_login' | 'register'

    const renderBody = async () => {
      const cloudReady = Boolean(CLOUD && CLOUD.isReady());
      const curUser = cloudReady ? CLOUD.getCurrentUser() : null;

      if (!cloudReady) {
        body.innerHTML = `
          <div class="feedback-box error" style="margin-bottom:12px">
            ⚠️ Chức năng dành cho Giáo viên yêu cầu kết nối Internet để xác thực Tài khoản Google / Email qua Firebase.
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" id="btn-ta-retry" class="ctrl-btn export-primary">🔄 Thử kết nối lại</button>
            <button type="button" id="btn-ta-cancel" class="small-btn">Hủy</button>
          </div>
        `;
        $('btn-ta-retry').onclick = async () => {
          if (CLOUD) await CLOUD.init(ANALYTICS.getAdminConfig().firebaseConfigJson);
          renderBody();
        };
        $('btn-ta-cancel').onclick = closeModal;
        return;
      }

      if (curUser && requireAdminEmail && !CLOUD.isSuperAdmin()) {
        body.innerHTML = `
          <div class="feedback-box error" style="margin-bottom:12px">
            🔒 Bạn đang đăng nhập bằng tài khoản <strong>${escapeHtml(curUser.email || '')}</strong> (Chế độ Giáo viên).<br/>
            Tính năng <strong>Quản trị cốt lõi & Kho Nguồn Chung</strong> chỉ dành riêng cho tài khoản chủ sở hữu <code>${escapeHtml(CLOUD.SUPER_ADMIN_EMAIL)}</code>.
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" id="btn-ta-switch-admin" class="ctrl-btn export-primary">🌐 Đăng nhập bằng ${escapeHtml(CLOUD.SUPER_ADMIN_EMAIL)}</button>
            <button type="button" id="btn-ta-cancel" class="small-btn">Đóng</button>
          </div>
        `;
        $('btn-ta-switch-admin').onclick = async () => {
          await CLOUD.signOut();
          renderBody();
        };
        $('btn-ta-cancel').onclick = closeModal;
        return;
      }

      if (curUser) {
        const rec = await CLOUD.getTeacherAccountRecord(curUser, true);
        const tState = CLOUD.evaluateTeacherAccountState(rec, curUser);
        const adminContact = (CLOUD.getCachedPlatformSettings && CLOUD.getCachedPlatformSettings().renewalContact)
          || (ANALYTICS.getAdminConfig().renewalContact)
          || CLOUD.SUPER_ADMIN_EMAIL;

        if (tState.exists && !tState.canUseTeacherTools) {
          const isPerm = tState.isPermanentlyLocked;
          const isGrace = tState.inLockGrace;
          const isExp = tState.isExpired;
          const alreadyAppealed = rec && rec.appealStatus === 'submitted';

          body.innerHTML = `
            <div class="feedback-box error" style="margin-bottom:12px">
              <strong style="font-size:1rem">${escapeHtml(tState.statusLabel)}</strong>
              <div style="margin-top:6px;font-size:0.86rem">
                ${isPerm
                  ? '⛔ Tài khoản này đã bị <strong>khóa vĩnh viễn</strong> do quá thời hạn 7 ngày đối soát hoặc không đáp ứng điều kiện Giáo viên.'
                  : (isGrace
                    ? `🔒 Tài khoản đang bị Quản trị viên tạm khóa để xác minh. Thầy/cô còn <strong>${tState.lockGraceDaysLeft} ngày</strong> (trước khi tự động khóa vĩnh viễn) để gửi thông tin chứng minh là Giáo viên.${rec && rec.lockReason ? `<br/><em>Lý do: ${escapeHtml(rec.lockReason)}</em>` : ''}`
                    : '⏰ Tài khoản Giáo viên đã <strong>hết thời hạn sử dụng (365 ngày)</strong>. Vui lòng gửi yêu cầu gia hạn hoặc liên hệ Quản trị viên.')}
              </div>
            </div>

            ${isGrace ? `
              <div class="section-box" style="margin-bottom:10px">
                <strong style="display:block;margin-bottom:6px">📨 Phản hồi chứng minh Giáo viên (trong thời hạn 7 ngày):</strong>
                ${alreadyAppealed ? `<div class="feedback-box info" style="margin-bottom:8px">✅ Đã gửi phản hồi lúc ${new Date(rec.appealSentAtMs || Date.now()).toLocaleString('vi-VN')}: <em>"${escapeHtml(rec.appealMessage)}"</em>. Có thể cập nhật lại bên dưới nếu cần bổ sung.</div>` : ''}
                <textarea id="ta-appeal-msg" rows="3" class="practice-input" style="width:100%;resize:vertical" placeholder="Nhập thông tin chứng minh (VD: Tên trường THPT, Tổ chuyên môn, SĐT/Zalo công tác, đường dẫn hồ sơ giáo viên...)">${escapeHtml((rec && rec.appealMessage) || '')}</textarea>
                <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap">
                  <button type="button" id="btn-ta-send-appeal" class="ctrl-btn export-primary">📨 Gửi phản hồi xác minh cho Admin</button>
                </div>
                <div id="ta-appeal-fb" class="feedback-box hidden" style="margin-top:8px"></div>
              </div>
            ` : ''}

            ${isExp ? `
              <div class="section-box" style="margin-bottom:10px">
                <button type="button" id="btn-ta-req-renew" class="ctrl-btn export-primary" style="width:100%;justify-content:center" ${rec && rec.renewalRequested ? 'disabled' : ''}>
                  ${rec && rec.renewalRequested ? '✅ Đã gửi yêu cầu gia hạn lên Admin' : '📩 Gửi yêu cầu gia hạn (+1 năm) lên Admin'}
                </button>
                <div id="ta-renew-fb" class="feedback-box hidden" style="margin-top:8px"></div>
              </div>
            ` : ''}

            <div class="feedback-box info" style="margin-bottom:12px">
              <strong>📞 Liên hệ Admin hỗ trợ / gia hạn:</strong> ${escapeHtml(adminContact)}
            </div>

            <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap">
              <button type="button" id="btn-ta-signout" class="small-btn">🔄 Đăng xuất / Đổi tài khoản khác</button>
              <button type="button" id="btn-ta-cancel-lock" class="small-btn">Đóng</button>
            </div>
          `;

          if ($('btn-ta-send-appeal')) {
            $('btn-ta-send-appeal').onclick = async () => {
              const res = await CLOUD.submitTeacherLockAppeal($('ta-appeal-msg').value);
              const fb = $('ta-appeal-fb');
              fb.classList.remove('hidden');
              if (res.ok) {
                fb.className = 'feedback-box success';
                fb.textContent = '✅ Đã gửi phản hồi xác minh lên Admin! Vui lòng chờ Admin kiểm tra và thu hồi lệnh khóa.';
              } else {
                fb.className = 'feedback-box error';
                fb.textContent = `❌ ${res.error}`;
              }
            };
          }
          if ($('btn-ta-req-renew')) {
            $('btn-ta-req-renew').onclick = async () => {
              const res = await CLOUD.requestTeacherRenewal('Xin gia hạn tài khoản đã hết hạn 365 ngày');
              const fb = $('ta-renew-fb');
              fb.classList.remove('hidden');
              if (res.ok) {
                fb.className = 'feedback-box success';
                fb.textContent = '✅ Đã gửi yêu cầu gia hạn lên Admin!';
                $('btn-ta-req-renew').disabled = true;
              } else {
                fb.className = 'feedback-box error';
                fb.textContent = `❌ ${res.error}`;
              }
            };
          }
          $('btn-ta-signout').onclick = async () => {
            await CLOUD.signOut();
            renderBody();
          };
          $('btn-ta-cancel-lock').onclick = closeModal;
          return;
        }

        body.innerHTML = `
          <div class="feedback-box success" style="margin-bottom:10px">
            ✅ Đã xác thực tài khoản: <strong>${escapeHtml(curUser.displayName || curUser.email)}</strong> (${escapeHtml(curUser.email || '')})
          </div>
          <p class="helper-text" style="margin-top:0">Vui lòng khai báo thông tin giáo viên lần đầu để hoàn tất quyền truy cập:</p>
          <div class="admin-form-grid" style="margin-bottom:10px">
            <label class="export-field">
              <span>Họ và tên Giáo viên (*):</span>
              <input type="text" id="ta-prof-name" value="${escapeHtml(curUser.displayName || '')}" placeholder="VD: Cô Lý Thanh Thanh" />
            </label>
            <label class="export-field">
              <span>Trường / Đơn vị công tác (*):</span>
              <input type="text" id="ta-prof-school" placeholder="VD: Trường THPT..." />
            </label>
            <label class="export-field">
              <span>Tỉnh / Thành phố (*):</span>
              <input type="text" id="ta-prof-province" placeholder="VD: TP. Hồ Chí Minh / Hà Nội..." />
            </label>
            <label class="export-field">
              <span>Bộ môn / Khối giảng dạy:</span>
              <input type="text" id="ta-prof-subject" value="Sinh học 12 — KNTT" />
            </label>
            <label class="export-field">
              <span>Số điện thoại / Zalo (tuỳ chọn):</span>
              <input type="text" id="ta-prof-phone" placeholder="Không bắt buộc" />
            </label>
          </div>
          <div id="ta-prof-err" class="feedback-box error hidden" style="margin-bottom:8px"></div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
            <button type="button" id="btn-ta-signout" class="small-btn">Đổi tài khoản khác</button>
            <button type="button" id="btn-ta-save-prof" class="ctrl-btn export-primary">💾 Hoàn tất & Vào chế độ Giáo viên</button>
          </div>
        `;

        $('btn-ta-signout').onclick = async () => {
          await CLOUD.signOut();
          renderBody();
        };
        $('btn-ta-save-prof').onclick = async () => {
          const res = await CLOUD.saveTeacherProfile({
            fullName: $('ta-prof-name').value,
            school: $('ta-prof-school').value,
            province: $('ta-prof-province').value,
            subject: $('ta-prof-subject').value,
            phone: $('ta-prof-phone').value
          });
          if (!res.ok) {
            const err = $('ta-prof-err');
            err.textContent = `❌ ${res.error}`;
            err.classList.remove('hidden');
            return;
          }
          const cfg = ANALYTICS.getAdminConfig();
          if (!cfg.teacherName) {
            await ANALYTICS.updateAdminConfig({
              teacherName: res.profile.fullName,
              schoolName: res.profile.school
            });
            renderFooter();
          }
          closeModal();
          if (typeof onComplete === 'function') onComplete();
        };
        return;
      }

      body.innerHTML = `
        <p class="helper-text" style="margin-top:0">
          ${requireAdminEmail
            ? `Vui lòng đăng nhập đúng Google Admin <strong>${escapeHtml(CLOUD.SUPER_ADMIN_EMAIL)}</strong> để mở khóa Quản trị cốt lõi.`
            : 'Chức năng Giáo viên yêu cầu <strong>đăng nhập Google</strong> hoặc <strong>Email giáo viên</strong> (không cần mã PIN của Admin).'}
        </p>
        <div class="admin-subtabs" style="margin-bottom:12px">
          <button type="button" class="admin-tab ${authTab === 'google' ? 'active' : ''}" data-tatab="google">🌐 Đăng nhập Google</button>
          ${requireAdminEmail ? '' : `
            <button type="button" class="admin-tab ${authTab === 'email_login' ? 'active' : ''}" data-tatab="email_login">🔑 Đăng nhập Email</button>
            <button type="button" class="admin-tab ${authTab === 'register' ? 'active' : ''}" data-tatab="register">📝 Đăng ký mới</button>
          `}
        </div>

        ${authTab === 'google' ? `
          <div class="section-box">
            ${CLOUD && CLOUD.isInAppWebView && CLOUD.isInAppWebView() ? `
              <div class="feedback-box error" style="margin-bottom:10px">
                <strong>⚠️ Đang mở trong trình duyệt nhúng (Zalo / Messenger):</strong> Google thường chặn gõ bàn phím hoặc chặn OAuth bên trong trình duyệt nhúng. Hãy bấm nút bên dưới để mở bằng <strong>Chrome</strong> hoặc dùng tab <strong>🔑 Đăng nhập Email</strong>.
                <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
                  <button type="button" id="btn-ta-open-chrome" class="small-btn primary-outline">🌐 Mở bằng Chrome</button>
                  <button type="button" id="btn-ta-copy-link" class="small-btn">📋 Copy link mở trình duyệt</button>
                </div>
              </div>
            ` : ''}
            <button type="button" id="btn-ta-google" class="ctrl-btn export-primary" style="width:100%;justify-content:center;min-height:46px">
              🌐 Đăng nhập bằng Tài khoản Google
            </button>
            <p class="helper-text" style="margin:8px 0 0">${requireAdminEmail ? 'Chọn đúng tài khoản Google quản trị viên để tiếp tục.' : 'Nếu trường chặn đăng nhập Google hoặc chưa có tài khoản, thầy/cô có thể dùng tab <strong>🔑 Đăng nhập Email</strong> hoặc <strong>📝 Đăng ký mới</strong>.'}</p>
          </div>
        ` : (authTab === 'email_login' ? `
          <div class="section-box">
            <div class="admin-form-grid" style="margin-bottom:10px">
              <label class="export-field"><span>Email đã đăng ký (*):</span><input type="email" id="ta-login-email" placeholder="giaovien@example.com" /></label>
              <label class="export-field"><span>Mật khẩu (*):</span><input type="password" id="ta-login-pass" placeholder="Nhập mật khẩu..." /></label>
            </div>
            <button type="button" id="btn-ta-email-login-submit" class="ctrl-btn export-primary" style="width:100%;justify-content:center">
              🔑 Đăng nhập bằng Email
            </button>
          </div>
        ` : `
          <div class="section-box">
            <div class="admin-form-grid" style="margin-bottom:8px">
              <label class="export-field"><span>Email đăng ký (*):</span><input type="email" id="ta-reg-email" placeholder="giaovien@example.com" /></label>
              <label class="export-field"><span>Mật khẩu (*, >= 6 ký tự):</span><input type="password" id="ta-reg-pass" placeholder="Nhập mật khẩu..." /></label>
              <label class="export-field"><span>Họ và tên Giáo viên (*):</span><input type="text" id="ta-reg-name" placeholder="VD: Thầy Nguyễn Văn A" /></label>
              <label class="export-field"><span>Trường / Đơn vị công tác (*):</span><input type="text" id="ta-reg-school" placeholder="VD: THPT..." /></label>
              <label class="export-field"><span>Tỉnh / Thành phố (*):</span><input type="text" id="ta-reg-province" placeholder="VD: ..." /></label>
              <label class="export-field"><span>Bộ môn / Khối giảng dạy:</span><input type="text" id="ta-reg-subject" value="Sinh học 12 — KNTT" /></label>
              <label class="export-field"><span>Số điện thoại / Zalo (tuỳ chọn):</span><input type="text" id="ta-reg-phone" placeholder="Không bắt buộc" /></label>
            </div>
            <button type="button" id="btn-ta-register-submit" class="ctrl-btn export-primary" style="width:100%;justify-content:center">
              📝 Đăng ký tài khoản & Lưu thông tin
            </button>
          </div>
        `)}
        <div id="ta-auth-err" class="feedback-box error hidden" style="margin-top:8px"></div>
      `;

      body.querySelectorAll('[data-tatab]').forEach(b => {
        b.onclick = () => { authTab = b.dataset.tatab; renderBody(); };
      });

      if ($('btn-ta-google')) {
        $('btn-ta-google').onclick = async () => {
          const res = await CLOUD.signInWithGoogle();
          if (!res.ok) {
            const err = $('ta-auth-err');
            err.textContent = `❌ ${res.error}`;
            err.classList.remove('hidden');
            return;
          }
          if (res.user) {
            if (requireAdminEmail && !CLOUD.isSuperAdmin()) {
              renderBody();
              return;
            }
            const prof = await CLOUD.getTeacherAccountRecord(res.user, true);
            const tState = CLOUD.evaluateTeacherAccountState(prof, res.user);
            if (tState.exists && tState.canUseTeacherTools) {
              closeModal();
              if (typeof onComplete === 'function') onComplete();
            } else {
              renderBody();
            }
          }
        };
      }

      if ($('btn-ta-open-chrome')) {
        $('btn-ta-open-chrome').onclick = () => {
          const curUrl = window.location.href;
          const noProto = curUrl.replace(/^https?:\/\//i, '');
          const scheme = window.location.protocol === 'http:' ? 'http' : 'https';
          const intentUrl = `intent://${noProto}#Intent;scheme=${scheme};package=com.android.chrome;end`;
          window.location.href = intentUrl;
        };
      }
      if ($('btn-ta-copy-link')) {
        $('btn-ta-copy-link').onclick = async () => {
          try {
            await navigator.clipboard.writeText(window.location.href);
            $('btn-ta-copy-link').textContent = '✅ Đã copy link!';
          } catch {
            window.prompt('Copy liên kết sau và dán vào Chrome:', window.location.href);
          }
        };
      }

      if ($('btn-ta-email-login-submit')) {
        const submitEmailLogin = async () => {
          const email = $('ta-login-email').value.trim();
          const pass = $('ta-login-pass').value;
          const err = $('ta-auth-err');
          if (!email || !pass) {
            err.textContent = '❌ Vui lòng nhập đầy đủ Email và Mật khẩu.';
            err.classList.remove('hidden');
            return;
          }
          const res = await CLOUD.signInWithEmail(email, pass);
          if (!res.ok) {
            err.textContent = `❌ ${res.error}`;
            err.classList.remove('hidden');
            return;
          }
          const prof = await CLOUD.getTeacherAccountRecord(res.user, true);
          const tState = CLOUD.evaluateTeacherAccountState(prof, res.user);
          if (tState.exists && tState.canUseTeacherTools) {
            closeModal();
            if (typeof onComplete === 'function') onComplete();
          } else {
            renderBody();
          }
        };
        $('btn-ta-email-login-submit').onclick = submitEmailLogin;
        $('ta-login-pass').addEventListener('keydown', e => {
          if (e.key === 'Enter') { e.preventDefault(); submitEmailLogin(); }
        });
      }

      if ($('btn-ta-register-submit')) {
        $('btn-ta-register-submit').onclick = async () => {
          const email = $('ta-reg-email').value.trim();
          const pass = $('ta-reg-pass').value;
          const fullName = $('ta-reg-name').value.trim();
          const school = $('ta-reg-school').value.trim();
          const province = $('ta-reg-province').value.trim();
          const subject = $('ta-reg-subject').value.trim();
          const phone = $('ta-reg-phone').value.trim();
          const err = $('ta-auth-err');

          if (!email || !pass || !fullName || !school || !province) {
            err.textContent = '❌ Vui lòng điền đầy đủ các trường bắt buộc (*).';
            err.classList.remove('hidden');
            return;
          }

          const regRes = await CLOUD.registerWithEmail(email, pass, fullName);
          if (!regRes.ok) {
            err.textContent = `❌ ${regRes.error}`;
            err.classList.remove('hidden');
            return;
          }

          const profRes = await CLOUD.saveTeacherProfile({ fullName, school, province, subject, phone });
          if (!profRes.ok) {
            err.textContent = `❌ ${profRes.error}`;
            err.classList.remove('hidden');
            return;
          }
          const cfg = ANALYTICS.getAdminConfig();
          if (!cfg.teacherName) {
            await ANALYTICS.updateAdminConfig({ teacherName: fullName, schoolName: school });
            renderFooter();
          }
          closeModal();
          if (typeof onComplete === 'function') onComplete();
        };
      }
    };

    modal.classList.remove('hidden');
    renderBody();
  }

  let pendingPinCallback = null;
  let pendingPinScope = 'admin'; // 'admin' | 'teacher_local'

  function openPinModal(scope, onUnlocked) {
    if (typeof scope === 'function') {
      onUnlocked = scope;
      scope = 'admin';
    }
    pendingPinScope = scope === 'teacher_local' ? 'teacher_local' : 'admin';
    pendingPinCallback = onUnlocked;
    const titleEl = $('pin-title');
    const descEl = $('pin-modal-desc');
    if (titleEl) {
      titleEl.textContent = pendingPinScope === 'teacher_local'
        ? '🔑 Mở khóa Mã PIN Giáo viên (Máy này)'
        : '🔐 Xác thực Mã PIN Quản trị (Admin)';
    }
    if (descEl) {
      descEl.textContent = pendingPinScope === 'teacher_local'
        ? 'Nhập mã PIN lớp học do thầy/cô đã đặt riêng trên thiết bị này để bật Chế độ Giáo viên.'
        : 'Nhập mã PIN Admin để mở khóa Quản trị dữ liệu phân tích cốt lõi & Kho nguồn chung.';
    }
    $('pin-verify-input').value = '';
    $('pin-error-box').classList.add('hidden');
    $('pin-modal').classList.remove('hidden');
    setTimeout(() => $('pin-verify-input').focus(), 50);
  }

  function openTeacherLocalPinSetupModal() {
    const modal = $('teacher-pin-modal');
    const body = $('teacher-pin-body');
    const closeBtn = $('btn-close-teacher-pin');
    if (!modal || !body) return;
    const closeModal = () => modal.classList.add('hidden');
    if (closeBtn) closeBtn.onclick = closeModal;
    modal.onclick = e => { if (e.target === modal) closeModal(); };

    const renderPinBody = () => {
      const hasPin = ANALYTICS.hasTeacherLocalPin();
      body.innerHTML = `
        <p class="helper-text" style="margin-top:0">
          Đây là mã PIN <strong>riêng trên máy của thầy/cô</strong> (hoàn toàn độc lập với PIN của Admin) dùng để khóa nút <strong>Chế độ Giáo viên</strong> khi chiếu bảng hoặc cho học sinh mượn máy.
        </p>
        <div class="feedback-box ${hasPin ? 'success' : 'info'}" style="margin-bottom:10px">
          ${hasPin ? '✅ Máy này đang <strong>BẬT</strong> khóa mã PIN lớp học.' : 'ℹ️ Máy này hiện <strong>CHƯA ĐẶT</strong> mã PIN lớp học.'}
        </div>
        <div class="practice-input-row" style="margin-bottom:10px">
          <input type="password" id="tlp-new-input" class="practice-input" placeholder="Nhập PIN riêng (4–12 ký tự)..." maxlength="12" autocomplete="off" />
          <button type="button" id="btn-tlp-save" class="ctrl-btn export-primary">💾 Lưu PIN máy này</button>
        </div>
        ${hasPin ? `
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" id="btn-tlp-lock" class="small-btn primary-outline">🔒 Khóa Chế độ GV ngay</button>
            <button type="button" id="btn-tlp-disable" class="small-btn danger-outline">🗑️ Tắt PIN máy này</button>
          </div>
        ` : ''}
        <div id="tlp-fb" class="feedback-box hidden" style="margin-top:8px"></div>
      `;

      $('btn-tlp-save').onclick = async () => {
        const val = $('tlp-new-input').value.trim();
        const fb = $('tlp-fb');
        if (val.length < 4) {
          fb.className = 'feedback-box error';
          fb.textContent = '⚠️ Mã PIN cần có ít nhất 4 ký tự.';
          fb.classList.remove('hidden');
          return;
        }
        await ANALYTICS.setTeacherLocalPin(val);
        renderPinBody();
        const fbAfter = $('tlp-fb');
        if (fbAfter) {
          fbAfter.className = 'feedback-box success';
          fbAfter.textContent = '✅ Đã lưu mã PIN lớp học riêng cho máy này!';
          fbAfter.classList.remove('hidden');
        }
      };

      if ($('btn-tlp-lock')) {
        $('btn-tlp-lock').onclick = () => {
          ANALYTICS.lockTeacherLocalPin();
          if (state.teacherMode) {
            state.teacherMode = false;
            if ($('btn-teacher')) $('btn-teacher').classList.remove('active');
            if (mountedTopicId && TOPICS) {
              const mod = TOPICS.get(mountedTopicId);
              if (mod && typeof mod.onShellStateChange === 'function') mod.onShellStateChange(createTopicContext());
            }
          }
          closeModal();
        };
      }
      if ($('btn-tlp-disable')) {
        $('btn-tlp-disable').onclick = () => {
          ANALYTICS.disableTeacherLocalPin();
          renderPinBody();
        };
      }
    };

    renderPinBody();
    modal.classList.remove('hidden');
  }

  /* ================= TEACHER CLASS PORTAL MODAL (?gv= LINK, EXPIRY, CLASS STATS) ================= */
  function buildStudentProgressReview(u) {
    const total = Number(u.totalActions || 0);
    const correct = Number(u.correctActions || 0);
    const acc = total > 0 ? Math.round((correct / total) * 100) : 0;
    const exam = u.lastExamScore != null ? Number(u.lastExamScore) : null;
    const weak = u.weakestTopic || '';
    if (total === 0) return 'Mới vào lớp, chưa làm câu hỏi nào. Cần nhắc HS bắt đầu luyện tập.';
    if (acc >= 85 && (exam === null || exam >= 8)) {
      return `Tiến bộ rất tốt (${acc}% chính xác${exam !== null ? `, thi thử ${exam}/10` : ''}). Có thể giao thêm đề nâng cao.`;
    }
    if (acc >= 65) {
      return `Mức khá (${acc}% chính xác, ${total} câu).${weak ? ` Cần củng cố thêm ${weak}.` : ' Nên luyện thêm đề tổng hợp.'}`;
    }
    return `Cần chú ý: tỷ lệ đúng ${acc}% (${total} câu)${exam !== null ? `, thi thử ${exam}/10` : ''}.${weak ? ` Yếu ở ${weak}.` : ' Cần ôn lại kiến thức nền.'}`;
  }

  function openTeacherPortalModal(initialTab = 'class', prefill = null) {
    const modal = $('teacher-portal-modal');
    const body = $('teacher-portal-body');
    const titleEl = $('teacher-portal-title');
    const closeBtn = $('btn-close-teacher-portal');
    if (!modal || !body) return;
    if (titleEl) titleEl.textContent = '👩‍🏫 Cổng Giáo viên & Giao bài (?gv=)';
    const closeModal = () => modal.classList.add('hidden');
    if (closeBtn) closeBtn.onclick = closeModal;
    modal.onclick = e => { if (e.target === modal) closeModal(); };

    const renderPortal = async () => {
      body.innerHTML = '<p class="helper-text">⏳ Đang tải Cổng Giáo viên &amp; Giao bài...</p>';
      try {
      const user = CLOUD ? CLOUD.getCurrentUser() : null;
      const rec = user ? await CLOUD.getTeacherAccountRecord(user, true) : null;
      const tState = CLOUD ? CLOUD.evaluateTeacherAccountState(rec, user) : {};
      const adminContact = (CLOUD && CLOUD.getCachedPlatformSettings && CLOUD.getCachedPlatformSettings().renewalContact)
        || (ANALYTICS && ANALYTICS.getAdminConfig().renewalContact)
        || 'lythanhthanh1990d@gmail.com';
      const base = getShareUrl();
      const classUrl = tState.teacherCode && tState.teacherCode !== 'gv_admin'
        ? `${base}?gv=${encodeURIComponent(tState.teacherCode)}`
        : (tState.isAdmin ? `${base}?gv=gv_admin` : base);
      const qrSvg = window.APP_QR ? window.APP_QR.toSvg(classUrl, 136) : '';
      const isAssignInit = initialTab === 'assign';
      const initAssignLabel = (prefill && prefill.title)
        ? prefill.title
        : 'Bài tập / Đề ôn luyện giao cho lớp';

      const classLinkBlockHtml = `
        <div style="display:grid;grid-template-columns:1fr auto;gap:12px;align-items:center">
          <div>
            <strong style="display:block;margin-bottom:4px;font-size:0.88rem">🔗 Link Giảng dạy Riêng của thầy/cô (Mã GV: <code>${escapeHtml(tState.teacherCode || 'Chưa có')}</code>):</strong>
            <p class="helper-text" style="margin:0 0 6px">Dùng link này khi muốn học sinh vào trang chủ lớp (tự gắn về lớp của thầy/cô, không phải link một đề cụ thể).</p>
            <div class="practice-input-row">
              <input type="text" id="tp-class-url" class="practice-input" value="${escapeHtml(classUrl)}" readonly />
              <button type="button" id="btn-tp-copy-url" class="small-btn primary-outline">📋 Copy Link</button>
              <button type="button" id="btn-tp-open-acct" class="small-btn accent-outline">👤 Tài khoản GV</button>
            </div>
            <div id="tp-copy-fb" class="feedback-box success hidden" style="margin-top:6px"></div>
          </div>
          ${qrSvg ? `<div id="tp-top-qr-wrap" class="share-qr-svg-wrap ${isAssignInit ? 'hidden' : ''}">${qrSvg}</div>` : ''}
        </div>
      `;

      body.innerHTML = `
        <div id="tp-top-class-link-box" class="section-box ${isAssignInit ? 'hidden' : ''}">
          ${classLinkBlockHtml}
        </div>

        <div class="section-box">
          <div class="subtabs" role="tablist" style="margin-bottom:12px">
            <button type="button" class="subtab ${initialTab === 'class' ? 'active' : ''}" data-tp-tab="class" role="tab">📊 Tiến độ Lớp học (?gv=)</button>
            <button type="button" class="subtab ${isAssignInit ? 'active' : ''}" data-tp-tab="assign" role="tab">📤 Giao bài cho Lớp</button>
            <button type="button" class="subtab ${initialTab === 'qstats' ? 'active' : ''}" data-tp-tab="qstats" role="tab">📈 Tần suất Câu hỏi</button>
          </div>

          <div id="tp-panel-class" class="${initialTab === 'class' ? '' : 'hidden'}">
            <div class="section-title-row">
              <h3>📊 Thống kê Học sinh vào từ Link của thầy/cô</h3>
              <div style="display:flex;gap:6px;flex-wrap:wrap">
                <button type="button" id="btn-tp-load-stats" class="ctrl-btn export-primary">🔄 Tải thống kê lớp</button>
                <button type="button" id="btn-tp-export-csv" class="small-btn primary-outline hidden">📥 Xuất Excel lớp (.csv)</button>
              </div>
            </div>
            <div id="tp-stats-wrap">
              <p class="helper-text">Bấm <strong>🔄 Tải thống kê lớp</strong> để xem danh sách học sinh, tổng XP và thiết bị đã học qua liên kết riêng của thầy/cô.</p>
            </div>
          </div>

          <div id="tp-panel-assign" class="${isAssignInit ? '' : 'hidden'}">
            <!-- Khối Link & QR GIAO ĐỀ nổi bật ngay trên cùng để không nhầm với link chia sẻ trang web chung -->
            <div id="tp-assign-hero-card" class="tp-assign-hero-card">
              <div class="tp-assign-hero-grid">
                <div>
                  <span class="badge blue" style="margin-bottom:4px;display:inline-block">📤 LINK GIAO ĐỀ / BÀI TẬP CHO HỌC SINH</span>
                  <strong id="tp-assign-hero-title" style="display:block;font-size:0.98rem;color:#0f172a;margin-bottom:4px">${escapeHtml(initAssignLabel)}</strong>
                  <p class="helper-text" style="margin:0 0 8px;color:#334155">Gửi đúng <strong>Link</strong> hoặc <strong>Mã QR</strong> này để học sinh mở thẳng vào đề/chuyên đề đã giao (không bị nhầm với link trang chủ lớp).</p>
                  <div class="practice-input-row" style="margin-bottom:4px">
                    <input type="text" id="tp-assign-quick-url" class="practice-input" readonly />
                    <button type="button" id="btn-tp-copy-assign" class="ctrl-btn export-primary">📋 Copy Link giao đề</button>
                  </div>
                  <div id="tp-assign-quick-fb" class="feedback-box success hidden" style="margin-top:6px"></div>
                </div>
                <div id="tp-assign-qr" class="tp-assign-hero-qr"></div>
              </div>
            </div>

            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px">
              <div class="section-box" style="margin:0">
                <strong style="display:block;margin-bottom:6px">⚡ 1. Đổi nhanh chuyên đề giao</strong>
                <label class="export-field" style="margin-bottom:8px">
                  <span>Chọn chuyên đề giao:</span>
                  <select id="tp-assign-topic" class="compact-select" style="width:100%">
                    ${(TOPICS && TOPICS.listRoadmap ? TOPICS.listRoadmap() : []).filter(t => t.id !== 'home').map(t => `<option value="${escapeHtml(t.id)}" ${(prefill && prefill.topicId === t.id) ? 'selected' : ''}>${escapeHtml(t.title)}</option>`).join('')}
                  </select>
                </label>
                <p class="helper-text" style="margin:0;font-size:0.8rem">Khi đổi chuyên đề, Link &amp; Mã QR ở trên sẽ tự cập nhật theo chuyên đề mới.</p>
              </div>

              <div class="section-box" style="margin:0">
                <strong style="display:block;margin-bottom:6px">📅 2. Lưu &amp; phát hành theo đợt (có hạn nộp)</strong>
                <label class="export-field" style="margin-bottom:6px">
                  <span>Tên đợt giao bài:</span>
                  <input type="text" id="tp-assign-title" class="practice-input" placeholder="VD: Ôn tập HK1 - Tuần 15" value="${escapeHtml((prefill && prefill.title) || '')}" />
                </label>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:6px">
                  <label class="export-field">
                    <span>Khối nhận đề:</span>
                    <select id="tp-assign-grade" class="compact-select" style="width:100%">
                      ${[10, 11, 12].map(gv => `<option value="${gv}" ${Number((prefill && prefill.grade) || getActiveGrade()) === gv ? 'selected' : ''}>Khối ${gv}</option>`).join('')}
                    </select>
                  </label>
                  <label class="export-field">
                    <span>Loại bài giao:</span>
                    <select id="tp-assign-type" class="compact-select" style="width:100%">
                      <option value="both" ${(!prefill || !prefill.assignType || prefill.assignType === 'both') ? 'selected' : ''}>⚡ Thi thử &amp; Luyện tập</option>
                      <option value="exam" ${(prefill && prefill.assignType === 'exam') ? 'selected' : ''}>⏱️ Chỉ Thi thử</option>
                      <option value="practice" ${(prefill && prefill.assignType === 'practice') ? 'selected' : ''}>📘 Chỉ Luyện tập</option>
                    </select>
                  </label>
                </div>
                <label class="export-field" style="margin-bottom:6px">
                  <span>Hiển thị trên giao diện HS:</span>
                  <select id="tp-assign-scope" class="compact-select" style="width:100%">
                    <option value="public">🌐 Công khai cùng khối</option>
                    <option value="class">🏫 Chỉ lớp mình (?gv=)</option>
                  </select>
                </label>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px">
                  <label class="export-field">
                    <span>Hạn kết thúc (trống = 7 ngày):</span>
                    <input type="date" id="tp-assign-due" class="practice-input" />
                  </label>
                  <label class="export-field">
                    <span>Yêu cầu tối thiểu:</span>
                    <input type="text" id="tp-assign-req" class="practice-input" placeholder="VD: ≥ 20 câu hoặc ≥ 7đ" />
                  </label>
                </div>
                <button type="button" id="btn-tp-save-assign" class="ctrl-btn export-primary" style="width:100%">📌 Lưu &amp; Phát hành lên giao diện HS</button>
                <div id="tp-assign-save-fb" class="feedback-box success hidden" style="margin-top:6px"></div>
              </div>
            </div>

            <div class="section-box" style="margin-top:12px">
              <strong style="display:block;margin-bottom:4px;font-size:0.9rem">📚 Các đợt giao bài đã phát hành (Copy Link / Xem lại QR bất kỳ đợt nào)</strong>
              <div id="tp-assign-list" style="margin-top:6px;font-size:0.84rem;max-height:260px;overflow-y:auto"></div>
            </div>

            <details class="tp-class-link-details">
              <summary>🔗 Xem Link chia sẻ trang chủ lớp học chung của thầy/cô (<code>${escapeHtml(tState.teacherCode || 'Chưa có')}</code>) ▾</summary>
              <div style="margin-top:8px">
                <p class="helper-text" style="margin:0 0 6px">Đây là link chung dẫn về trang chủ lớp học (khác với link giao một đề cụ thể ở trên).</p>
                <div class="practice-input-row">
                  <input type="text" id="tp-class-url-alt" class="practice-input" value="${escapeHtml(classUrl)}" readonly />
                  <button type="button" id="btn-tp-copy-url-alt" class="small-btn primary-outline">📋 Copy Link chung</button>
                  <button type="button" id="btn-tp-open-acct-alt" class="small-btn accent-outline">👤 Tài khoản GV</button>
                </div>
                <div id="tp-copy-fb-alt" class="feedback-box success hidden" style="margin-top:6px"></div>
              </div>
            </details>
          </div>

          <div id="tp-panel-qstats" class="${initialTab === 'qstats' ? '' : 'hidden'}">
            <div id="tp-qstats-wrap"></div>
          </div>
        </div>
      `;

      body.querySelectorAll('[data-tp-tab]').forEach(tabBtn => {
        tabBtn.onclick = () => {
          const target = tabBtn.dataset.tpTab;
          body.querySelectorAll('[data-tp-tab]').forEach(b => b.classList.toggle('active', b === tabBtn));
          if ($('tp-panel-class')) $('tp-panel-class').classList.toggle('hidden', target !== 'class');
          if ($('tp-panel-assign')) $('tp-panel-assign').classList.toggle('hidden', target !== 'assign');
          if ($('tp-panel-qstats')) $('tp-panel-qstats').classList.toggle('hidden', target !== 'qstats');
          if ($('tp-top-class-link-box')) $('tp-top-class-link-box').classList.toggle('hidden', target === 'assign');
          if ($('tp-top-qr-wrap')) $('tp-top-qr-wrap').classList.toggle('hidden', target === 'assign');
          if (target === 'qstats' && window.APP_QSTATS && $('tp-qstats-wrap')) {
            window.APP_QSTATS.renderTeacherQStatsPanel($('tp-qstats-wrap'), state.activeTopicId && state.activeTopicId !== 'home' ? state.activeTopicId : 'all');
          }
        };
      });

      if ($('btn-tp-copy-url')) {
        $('btn-tp-copy-url').onclick = async () => {
          const ok = await copyTextToClipboard(classUrl);
          const fb = $('tp-copy-fb');
          if (fb) {
            fb.textContent = ok ? '✅ Đã sao chép Link lớp học riêng!' : 'Vui lòng copy ở ô đường dẫn trên.';
            fb.classList.remove('hidden');
          }
        };
      }
      if ($('btn-tp-copy-url-alt')) {
        $('btn-tp-copy-url-alt').onclick = async () => {
          const ok = await copyTextToClipboard(classUrl);
          const fb = $('tp-copy-fb-alt');
          if (fb) {
            fb.textContent = ok ? '✅ Đã sao chép Link trang chủ lớp học chung!' : 'Vui lòng copy ở ô đường dẫn trên.';
            fb.classList.remove('hidden');
          }
        };
      }
      if ($('btn-tp-open-acct')) {
        $('btn-tp-open-acct').onclick = () => {
          closeModal();
          openTeacherAccountModal();
        };
      }
      if ($('btn-tp-open-acct-alt')) {
        $('btn-tp-open-acct-alt').onclick = () => {
          closeModal();
          openTeacherAccountModal();
        };
      }

      let lastRep = null;
      $('btn-tp-load-stats').onclick = async () => {
        const wrap = $('tp-stats-wrap');
        wrap.innerHTML = '<p class="helper-text">⏳ Đang tải số liệu lớp học của thầy/cô...</p>';
        const rep = await CLOUD.fetchMyClassReport();
        if (!rep.ok) {
          wrap.innerHTML = `<div class="feedback-box error">❌ ${escapeHtml(rep.error)}</div>`;
          return;
        }
        lastRep = rep;
        if ($('btn-tp-export-csv')) $('btn-tp-export-csv').classList.remove('hidden');
        const devSummary = Object.entries(rep.deviceCounts).map(([k, v]) => `${k}: <strong>${v}</strong>`).join(' • ') || 'Chưa có';
        wrap.innerHTML = `
          <div class="kpi-grid">
            <div class="kpi-card">
              <div class="kpi-label">Học sinh trong lớp (từ link GV)</div>
              <div class="kpi-val">${rep.uniqueUsers}</div>
              <div class="kpi-sub">Tách biệt hoàn toàn với giáo viên khác</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">Tổng lượt truy cập lớp</div>
              <div class="kpi-val">${rep.totalVisits}</div>
              <div class="kpi-sub">${devSummary}</div>
            </div>
          </div>
          ${rep.users.length ? `
            <div class="admin-table-wrap">
              <table class="ws-geno-table">
                <thead><tr><th>Học sinh &amp; Lớp</th><th>Số câu đã làm</th><th>Điểm thi thử gần nhất</th><th>Chuyên đề còn yếu</th><th>Nhận xét tự động của hệ thống</th></tr></thead>
                <tbody>
                  ${rep.users.map(u => `
                    <tr>
                      <td><strong>${escapeHtml(u.nickname || '')}</strong><br><span class="helper-text" style="font-size:0.76rem">Lớp: ${escapeHtml(u.className || 'Chưa ghi')} • Lv.${u.level || 1}</span></td>
                      <td><strong>${u.totalActions || 0}</strong> câu<br><span class="helper-text" style="font-size:0.76rem">Đúng ${u.correctActions || 0} (${u.totalActions ? Math.round(((u.correctActions || 0) / u.totalActions) * 100) : 0}%)</span></td>
                      <td><strong>${u.lastExamScore != null ? `${u.lastExamScore}/10` : 'Chưa thi'}</strong></td>
                      <td>${escapeHtml(u.weakestTopic || 'Chưa xác định')}</td>
                      <td style="font-size:0.8rem;line-height:1.35">${escapeHtml(buildStudentProgressReview(u))}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          ` : '<div class="feedback-box info">Chưa có học sinh nào truy cập từ link <code>?gv=' + escapeHtml(tState.teacherCode) + '</code>. Thầy/cô hãy copy link hoặc mã QR ở trên gửi cho lớp nhé!</div>'}
        `;
      };

      if ($('btn-tp-export-csv')) {
        $('btn-tp-export-csv').onclick = () => {
          if (lastRep) CLOUD.exportCloudReportCsv(lastRep, `lop-${tState.teacherCode || 'giaovien'}`);
        };
      }

      // Wire up Dual-Mode Assignment (Giao bài nhanh + Giao theo đợt + Lưu Link/QR riêng từng đợt)
      const assignStorageKey = `sh_teacher_assignments_${tState.teacherCode || 'local'}`;
      let activeAssignUrl = '';
      let activeAssignId = '';
      const loadAssignList = () => {
        try { return JSON.parse(localStorage.getItem(assignStorageKey) || '[]'); } catch { return []; }
      };
      const buildFallbackUrlForItem = (it) => {
        const sep = classUrl.includes('?') ? '&' : '?';
        const tpc = (it && it.topicId) || 'review-hk1';
        const g = (it && it.grade) ? `&grade=${encodeURIComponent(it.grade)}` : '';
        const s = (it && it.setId) ? `&set=${encodeURIComponent(it.setId)}` : '';
        const sh = (it && it.setId && it.shuffle) ? '&shuffle=1' : '';
        const mx = (it && it.matrixParam) ? `&matrix=${encodeURIComponent(it.matrixParam)}` : '';
        const mode = (it && (it.assignType === 'practice' || it.assignType === 'exam')) ? `&mode=${encodeURIComponent(it.assignType)}` : '';
        return `${classUrl}${sep}tpc=${encodeURIComponent(tpc)}${g}${s}${sh}${mx}${mode}`;
      };
      const buildCurrentAssignUrl = (forceTopicOnly = false) => {
        const tpc = ($('tp-assign-topic') && $('tp-assign-topic').value) || 'review-hk1';
        const chosenG = Number(($('tp-assign-grade') && $('tp-assign-grade').value) || (prefill && prefill.grade) || getActiveGrade()) || 12;
        const chosenType = ($('tp-assign-type') && $('tp-assign-type').value) || 'both';
        const modeParam = (chosenType === 'practice' || chosenType === 'exam') ? `&mode=${encodeURIComponent(chosenType)}` : '';
        const sep = classUrl.includes('?') ? '&' : '?';
        if (forceTopicOnly) return `${classUrl}${sep}tpc=${encodeURIComponent(tpc)}&grade=${chosenG}${modeParam}`;
        const gradeParam = `&grade=${encodeURIComponent(chosenG)}`;
        const setParam = (prefill && prefill.setId) ? `&set=${encodeURIComponent(prefill.setId)}` : '';
        const shuffleParam = (prefill && prefill.setId && prefill.shuffle) ? '&shuffle=1' : '';
        const matrixParam = (prefill && prefill.matrixParam) ? `&matrix=${encodeURIComponent(prefill.matrixParam)}` : '';
        return `${classUrl}${sep}tpc=${encodeURIComponent(tpc)}${gradeParam}${setParam}${shuffleParam}${matrixParam}${modeParam}`;
      };
      const showActiveAssignHero = (url, label, batchId = '') => {
        activeAssignUrl = url;
        activeAssignId = batchId || '';
        if ($('tp-assign-hero-title')) $('tp-assign-hero-title').textContent = label || 'Bài tập / Đề ôn luyện giao cho lớp';
        if ($('tp-assign-quick-url')) $('tp-assign-quick-url').value = url;
        if ($('tp-assign-qr') && window.APP_QR) $('tp-assign-qr').innerHTML = window.APP_QR.toSvg(url, 168);
        const fb = $('tp-assign-quick-fb');
        if (fb) fb.classList.add('hidden');
      };
      const renderAssignList = () => {
        const listEl = $('tp-assign-list');
        if (!listEl) return;
        const items = loadAssignList();
        if (!items.length) {
          listEl.innerHTML = '<p class="helper-text" style="margin:0">Chưa có đợt giao bài nào được lưu.</p>';
          return;
        }
        listEl.innerHTML = items.slice(0, 20).map((it, idx) => {
          const itemUrl = it.url || buildFallbackUrlForItem(it);
          const isCur = activeAssignId && activeAssignId === it.id;
          const dateLabel = it.createdAt ? new Date(it.createdAt).toLocaleDateString('vi-VN') : '';
          return `
            <div class="tp-assign-item ${isCur ? 'is-active' : ''}">
              <div style="min-width:0;flex:1">
                <strong style="display:block;word-break:break-word">${escapeHtml(it.title || 'Bài tập ôn luyện')}</strong>
                <div class="helper-text" style="font-size:0.75rem;margin-top:2px">
                  Hạn: ${escapeHtml(it.due || 'Không giới hạn')} • ${escapeHtml(it.req || 'Hoàn thành bài')}${dateLabel ? ` • Ngày tạo: ${dateLabel}` : ''}
                </div>
                ${!it.url && !it.setId && !it.matrixParam ? `<div class="helper-text" style="font-size:0.72rem;color:#b45309">⚠️ Đợt cũ (trước cập nhật) — Link mở theo chuyên đề.</div>` : ''}
              </div>
              <div class="tp-assign-item-actions">
                <button type="button" class="small-btn primary-outline" data-copy-assign="${idx}" title="Sao chép Link đợt này">📋 Copy</button>
                <button type="button" class="small-btn accent-outline" data-qr-assign="${idx}" title="Xem mã QR đợt này">📱 QR</button>
                <button type="button" class="small-btn danger-outline" data-del-assign="${idx}" title="Xóa đợt này">🗑️</button>
              </div>
            </div>
          `;
        }).join('');
        listEl.querySelectorAll('[data-copy-assign]').forEach(btn => {
          btn.onclick = async () => {
            const it = loadAssignList()[Number(btn.dataset.copyAssign)];
            if (!it) return;
            const u = it.url || buildFallbackUrlForItem(it);
            const ok = await copyTextToClipboard(u);
            showActiveAssignHero(u, it.title, it.id);
            renderAssignList();
            const fb = $('tp-assign-quick-fb');
            if (fb) {
              fb.textContent = ok ? `✅ Đã sao chép Link: "${it.title}"` : 'Vui lòng copy ở ô Link phía trên.';
              fb.classList.remove('hidden');
            }
          };
        });
        listEl.querySelectorAll('[data-qr-assign]').forEach(btn => {
          btn.onclick = () => {
            const it = loadAssignList()[Number(btn.dataset.qrAssign)];
            if (!it) return;
            const u = it.url || buildFallbackUrlForItem(it);
            showActiveAssignHero(u, it.title, it.id);
            renderAssignList();
            const hero = $('tp-assign-hero-card');
            if (hero && hero.scrollIntoView) hero.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          };
        });
        listEl.querySelectorAll('[data-del-assign]').forEach(btn => {
          btn.onclick = () => {
            const arr = loadAssignList();
            arr.splice(Number(btn.dataset.delAssign), 1);
            localStorage.setItem(assignStorageKey, JSON.stringify(arr));
            renderAssignList();
          };
        });
      };
      if ($('tp-assign-topic')) {
        $('tp-assign-topic').onchange = () => {
          const sel = $('tp-assign-topic');
          const txt = sel.options && sel.selectedIndex >= 0 ? sel.options[sel.selectedIndex].text : 'Chuyên đề ôn luyện';
          const u = buildCurrentAssignUrl(true);
          showActiveAssignHero(u, txt, '');
          renderAssignList();
        };
      }
      if ($('btn-tp-copy-assign')) {
        $('btn-tp-copy-assign').onclick = async () => {
          const val = ($('tp-assign-quick-url') && $('tp-assign-quick-url').value) || activeAssignUrl;
          const ok = await copyTextToClipboard(val);
          const fb = $('tp-assign-quick-fb');
          if (fb) {
            fb.textContent = ok ? '✅ Đã sao chép Link giao đề!' : 'Vui lòng copy ở ô đường dẫn trên.';
            fb.classList.remove('hidden');
          }
        };
      }
      if ($('tp-assign-grade')) {
        $('tp-assign-grade').onchange = () => {
          const u = buildCurrentAssignUrl(!(prefill && (prefill.setId || prefill.matrixParam)));
          showActiveAssignHero(u, ($('tp-assign-title') && $('tp-assign-title').value.trim()) || initAssignLabel, '');
        };
      }
      if ($('tp-assign-type')) {
        $('tp-assign-type').onchange = () => {
          const u = buildCurrentAssignUrl(!(prefill && (prefill.setId || prefill.matrixParam)));
          showActiveAssignHero(u, ($('tp-assign-title') && $('tp-assign-title').value.trim()) || initAssignLabel, '');
        };
      }
      if ($('btn-tp-save-assign')) {
        $('btn-tp-save-assign').onclick = async () => {
          const title = ($('tp-assign-title') && $('tp-assign-title').value.trim()) || 'Bài tập ôn luyện';
          const due = ($('tp-assign-due') && $('tp-assign-due').value) || '';
          const req = ($('tp-assign-req') && $('tp-assign-req').value.trim()) || '';
          const chosenGrade = Number(($('tp-assign-grade') && $('tp-assign-grade').value) || (prefill && prefill.grade) || getActiveGrade()) || 12;
          const rawType = ($('tp-assign-type') && $('tp-assign-type').value) || 'both';
          const assignType = (rawType === 'practice' || rawType === 'exam') ? rawType : 'both';
          const publishScope = ($('tp-assign-scope') && $('tp-assign-scope').value) === 'class' ? 'class' : 'public';
          const tpc = ($('tp-assign-topic') && $('tp-assign-topic').value) || 'review-hk1';
          const url = activeAssignUrl || buildCurrentAssignUrl(false);
          const dueAtMs = due
            ? new Date(`${due}T23:59:59`).getTime()
            : (Date.now() + 7 * 86400000);
          const dueDisplay = due || new Date(dueAtMs).toLocaleDateString('vi-VN');
          let effectiveSetId = (prefill && prefill.setId) || '';
          let effectiveMatrix = (prefill && prefill.matrixParam) || '';
          let effectiveShuffle = Boolean(prefill && prefill.setId && prefill.shuffle);
          const btn = $('btn-tp-save-assign');
          if (!effectiveSetId && prefill && typeof prefill.onBeforePublish === 'function') {
            if (btn) { btn.disabled = true; btn.textContent = '⏳ Đang lưu đề & phát hành...'; }
            try {
              const savedMeta = await prefill.onBeforePublish({ title, grade: chosenGrade, assignType });
              if (savedMeta && savedMeta.setId) {
                effectiveSetId = savedMeta.setId;
                prefill.setId = savedMeta.setId;
                effectiveShuffle = Boolean(savedMeta.shuffle);
                prefill.shuffle = effectiveShuffle;
              }
              if (savedMeta && savedMeta.matrixParam) {
                effectiveMatrix = savedMeta.matrixParam;
                prefill.matrixParam = effectiveMatrix;
              }
            } catch (err) {
              if (btn) { btn.disabled = false; btn.textContent = '📌 Lưu & Phát hành lên giao diện HS'; }
              const fbErr = $('tp-assign-save-fb');
              if (fbErr) {
                fbErr.className = 'feedback-box error';
                fbErr.textContent = `❌ Chưa lưu được bộ đề lên Cloud: ${(err && err.message) || 'lỗi kết nối'}`;
                fbErr.classList.remove('hidden');
              }
              return;
            }
          }
          const finalUrl = effectiveSetId ? buildCurrentAssignUrl(false) : (activeAssignUrl || buildCurrentAssignUrl(false));
          const newItem = {
            id: `asg_${Date.now()}`,
            title,
            due: dueDisplay,
            dueAtMs,
            req,
            assignType,
            publishScope,
            topicId: tpc,
            url: finalUrl,
            grade: chosenGrade,
            setId: effectiveSetId,
            shuffle: effectiveShuffle,
            matrixParam: effectiveMatrix,
            createdAt: Date.now()
          };
          const arr = loadAssignList();
          arr.unshift(newItem);
          localStorage.setItem(assignStorageKey, JSON.stringify(arr.slice(0, 20)));
          let cloudPubNote = '';
          let cloudWarn = false;
          if (effectiveSetId && CLOUD && CLOUD.updateReviewSetPublishMeta) {
            if (btn) { btn.disabled = true; btn.textContent = '⏳ Đang phát hành...'; }
            const pubRes = await CLOUD.updateReviewSetPublishMeta(effectiveSetId, {
              publishToStudents: true,
              publishScope,
              assignType,
              grade: chosenGrade,
              matrixParam: effectiveMatrix,
              dueAtMs
            });
            if (btn) { btn.disabled = false; btn.textContent = '📌 Lưu & Phát hành lên giao diện HS'; }
            if (pubRes.ok) {
              cloudPubNote = ` Đã đăng lên giao diện Học sinh Khối ${chosenGrade} (${publishScope === 'public' ? 'Công khai cả khối' : 'Chỉ lớp mình'}, tự ẩn sau ${dueDisplay}).`;
            } else {
              cloudWarn = true;
              cloudPubNote = ` Chưa đồng bộ Cloud: ${pubRes.error || 'lỗi quyền'}.`;
            }
          } else {
            cloudWarn = true;
            cloudPubNote = ' Lưu ý: đợt này chưa gắn bộ đề Cloud (setId) nên chỉ giao bằng Link/QR — để hiện lên trang chủ HS, hãy mở đề trong "5. Kho đề" rồi bấm "📢 Mở cho HS".';
          }
          showActiveAssignHero(finalUrl, title, newItem.id);
          renderAssignList();
          const fb = $('tp-assign-save-fb');
          if (fb) {
            fb.className = `feedback-box ${cloudWarn ? 'error' : 'success'}`;
            fb.textContent = `${cloudWarn ? '⚠️ Đã lưu link cục bộ.' : '✅ Đã lưu & phát hành!'}${cloudPubNote}`;
            fb.classList.remove('hidden');
          }
        };
      }
      const initialQuickUrl = buildCurrentAssignUrl(false);
      showActiveAssignHero(initialQuickUrl, initAssignLabel, '');
      renderAssignList();
      } catch (err) {
        body.innerHTML = `<div class="feedback-box error">❌ Lỗi tải Cổng Giáo viên: ${escapeHtml((err && err.message) || String(err))}</div>`;
      }
    };

    renderPortal();
    modal.classList.remove('hidden');
  }

  /* ================= TEACHER ACCOUNT INFO MODAL ================= */
  function openTeacherAccountModal() {
    const modal = $('teacher-portal-modal');
    const body = $('teacher-portal-body');
    const titleEl = $('teacher-portal-title');
    const closeBtn = $('btn-close-teacher-portal');
    if (!modal || !body) return;
    if (titleEl) titleEl.textContent = '👤 Thông tin Tài khoản Giáo viên';
    const closeModal = () => {
      modal.classList.add('hidden');
      if (titleEl) titleEl.textContent = '👩‍🏫 Cổng Giáo viên & Giao bài (?gv=)';
    };
    if (closeBtn) closeBtn.onclick = closeModal;
    modal.onclick = e => { if (e.target === modal) closeModal(); };

    const renderAccount = async () => {
      const user = CLOUD ? CLOUD.getCurrentUser() : null;
      const rec = user ? await CLOUD.getTeacherAccountRecord(user, true) : null;
      const tState = CLOUD ? CLOUD.evaluateTeacherAccountState(rec, user) : {};
      const adminContact = (CLOUD && CLOUD.getCachedPlatformSettings && CLOUD.getCachedPlatformSettings().renewalContact)
        || (ANALYTICS && ANALYTICS.getAdminConfig().renewalContact)
        || 'lythanhthanh1990d@gmail.com';
      const expDateStr = tState.expiresAtMs ? new Date(tState.expiresAtMs).toLocaleDateString('vi-VN') : 'Không giới hạn';

      body.innerHTML = `
        <div class="section-box">
          <div class="section-title-row">
            <div>
              <strong>👩‍🏫 Hồ sơ Giáo viên</strong>
              <div style="font-size:0.86rem;color:#334155;margin-top:4px">
                <div><strong>Họ tên:</strong> ${escapeHtml((rec && rec.fullName) || (user && (user.displayName || user.email)) || 'Giáo viên')}</div>
                <div><strong>Email:</strong> ${escapeHtml((user && user.email) || (rec && rec.email) || '')} • <strong>Mã GV:</strong> <code>${escapeHtml(tState.teacherCode || 'Chưa có')}</code></div>
                ${rec && rec.school ? `<div><strong>Đơn vị:</strong> ${escapeHtml(rec.school)}${rec.province ? ` (${escapeHtml(rec.province)})` : ''}</div>` : ''}
              </div>
            </div>
            <span class="badge ${tState.badgeColor || 'green'}">${escapeHtml(tState.statusLabel || 'Đang hoạt động')}</span>
          </div>

          ${!tState.isAdmin ? `
            <div class="feedback-box ${tState.showRenewalWarning ? 'error fx-alert-box' : 'info'}" style="margin:10px 0">
              <div><strong>⏳ Thời hạn tài khoản GV:</strong> Còn <strong>${tState.daysRemaining} ngày</strong> (hết hạn ngày <strong>${escapeHtml(expDateStr)}</strong>).</div>
              <div style="margin-top:4px"><strong>👑 Kho tài nguyên cấp cao:</strong> ${escapeHtml(tState.vipStatusLabel || 'Chưa kích hoạt')}${tState.isVipActive && tState.vipExpiresAtMs ? ` (Hết hạn: ${escapeHtml(new Date(tState.vipExpiresAtMs).toLocaleDateString('vi-VN'))})` : ''}</div>
              <div style="font-size:0.82rem;margin-top:3px">📞 Liên hệ gia hạn / mở Kho tài nguyên cấp cao (Admin): <strong>${escapeHtml(adminContact)}</strong></div>
              <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">
                <button type="button" id="btn-ta-req-renew" class="small-btn primary-outline ${tState.showRenewalWarning && !(rec && rec.renewalRequested) ? 'fx-alert-btn' : ''}" ${rec && rec.renewalRequested ? 'disabled' : ''}>
                  ${rec && rec.renewalRequested ? '✅ Đã gửi yêu cầu gia hạn lên Admin' : '📩 Gửi yêu cầu gia hạn thêm 1 năm'}
                </button>
                <button type="button" id="btn-ta-exchange-11" class="small-btn accent-outline">🔄 Đổi câu 1:1 (Tài nguyên cấp cao)</button>
                ${!tState.isVipActive ? `
                  <button type="button" id="btn-ta-req-vip" class="small-btn accent-outline" ${tState.vipRequested ? 'disabled' : ''}>
                    ${tState.vipRequested ? '⏳ Đã gửi yêu cầu mở Kho tài nguyên cấp cao' : '👑 Gửi yêu cầu mở Kho tài nguyên cấp cao (1 năm)'}
                  </button>
                ` : ''}
              </div>
            </div>
          ` : `
            <div class="feedback-box info" style="margin:10px 0">
              <strong>👑 Toàn quyền Admin:</strong> Truy cập đầy đủ cả Kho Cơ bản &amp; Kho tài nguyên cấp cao, quản lý thời hạn 500 GV và duyệt từng câu hỏi nguồn chung.
            </div>
          `}

          <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:10px">
            <button type="button" id="btn-ta-signout" class="small-btn danger-outline">🚪 Đăng xuất tài khoản</button>
          </div>
        </div>
      `;

      if ($('btn-ta-req-renew')) {
        $('btn-ta-req-renew').onclick = async () => {
          const res = await CLOUD.requestTeacherRenewal('Yêu cầu gia hạn từ mục Thông tin tài khoản');
          if (res.ok) {
            $('btn-ta-req-renew').textContent = '✅ Đã gửi yêu cầu gia hạn lên Admin';
            $('btn-ta-req-renew').disabled = true;
          }
        };
      }
      if ($('btn-ta-exchange-11') && window.APP_TEACHER_BANK && window.APP_TEACHER_BANK.openQuestionExchangeModal) {
        $('btn-ta-exchange-11').onclick = () => {
          closeModal();
          window.APP_TEACHER_BANK.openQuestionExchangeModal({ defaultTopicId: state.activeTopicId || 'review-hk1', defaultGrade: 12 });
        };
      }
      if ($('btn-ta-req-vip') && CLOUD && CLOUD.requestVipAccess) {
        $('btn-ta-req-vip').onclick = async () => {
          const note = window.prompt('Lời nhắn gửi Admin xin kích hoạt Kho tài nguyên cấp cao (mặc định 1 năm):', 'Xin kích hoạt quyền Kho tài nguyên cấp cao 1 năm');
          if (note === null) return;
          const res = await CLOUD.requestVipAccess(note);
          if (res.ok) {
            $('btn-ta-req-vip').textContent = '⏳ Đã gửi yêu cầu mở Kho tài nguyên cấp cao';
            $('btn-ta-req-vip').disabled = true;
          } else {
            alert(`❌ ${res.error || 'Lỗi gửi yêu cầu'}`);
          }
        };
      }
      if ($('btn-ta-signout')) {
        $('btn-ta-signout').onclick = async () => {
          try { sessionStorage.removeItem('sh12_manual_stu_preview'); } catch (e) {}
          if (CLOUD) await CLOUD.signOut();
          setUserRole('student');
          closeModal();
        };
      }
    };

    renderAccount();
    modal.classList.remove('hidden');
  }

  function openAdminModal() {
    renderAdminStats();
    loadAdminForms();
    renderAdminLabelsTab();
    $('admin-modal').classList.remove('hidden');
  }

  function loadAdminForms() {
    const cfg = ANALYTICS.getAdminConfig();
    $('adm-pin-enabled').checked = Boolean(cfg.pinEnabled);
    $('adm-new-pin').value = '';
    $('adm-pin-feedback').classList.add('hidden');
    $('adm-exam-mode').checked = Boolean(cfg.examMode);
    $('adm-teacher-name').value = cfg.teacherName || '';
    $('adm-school-name').value = cfg.schoolName || '';
    $('adm-footer-note').value = cfg.footerNote || '';
    $('adm-ga4-id').value = cfg.ga4Id || '';
    $('adm-webhook-url').value = cfg.webhookUrl || '';
    if ($('adm-teacher-email')) $('adm-teacher-email').value = cfg.teacherEmail || '';
    if ($('adm-renewal-contact')) {
      const pSet = CLOUD && CLOUD.getCachedPlatformSettings ? CLOUD.getCachedPlatformSettings() : {};
      $('adm-renewal-contact').value = pSet.renewalContact || cfg.renewalContact || '';
    }
    if ($('adm-pb-visibility')) {
      const vis = window.APP_POCKET_BOOK && window.APP_POCKET_BOOK.getVisibilityMode
        ? window.APP_POCKET_BOOK.getVisibilityMode()
        : 'admin';
      $('adm-pb-visibility').value = vis;
      const isSuper = Boolean(CLOUD && CLOUD.isSuperAdmin && CLOUD.isSuperAdmin());
      $('adm-pb-visibility').disabled = !isSuper;
      if ($('btn-adm-save-pb-vis')) $('btn-adm-save-pb-vis').disabled = !isSuper;
      if ($('adm-pb-vis-fb')) $('adm-pb-vis-fb').classList.add('hidden');
    }
    if ($('adm-require-auth')) $('adm-require-auth').checked = Boolean(cfg.requireAuth);
    if ($('adm-firebase-config')) $('adm-firebase-config').value = cfg.firebaseConfigJson || '';
    if ($('adm-firebase-feedback')) $('adm-firebase-feedback').classList.add('hidden');
    $('adm-cfg-saved').classList.add('hidden');
    $('adm-cloud-saved').classList.add('hidden');
  }

  function renderStudentLeaderboardHtml(interactive) {
    if (!STUDENT) return '<p class="helper-text">Chưa có dữ liệu hồ sơ học sinh.</p>';
    const list = STUDENT.getAllProfiles();
    const active = STUDENT.getActiveProfile();
    if (!list.length) {
      return '<p class="helper-text">Chưa có học sinh nào lưu Nickname trên thiết bị này.</p>';
    }
    return `
      <div class="admin-table-wrap">
        <table class="ws-geno-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Nickname</th>
              <th>Cấp & Danh hiệu</th>
              <th>Tổng XP</th>
              <th>Hôm nay</th>
              <th>Hoàn thành</th>
              ${interactive ? '<th>Thao tác</th>' : ''}
            </tr>
          </thead>
          <tbody>
            ${list.map((p, idx) => {
              const isCur = p.id === active.id;
              return `
                <tr ${isCur ? 'style="background:#eff6ff;font-weight:700"' : ''}>
                  <td>${idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : (idx + 1)}</td>
                  <td>${escapeHtml(p.displayName)} ${isCur ? '<span class="pill sync-pill">Đang chọn</span>' : ''}</td>
                  <td>${p.rank.icon} Lv.${p.rank.level} • ${escapeHtml(p.rank.title)}</td>
                  <td><strong>${p.xp} XP</strong></td>
                  <td>+${p.dailyXp || 0} XP</td>
                  <td>${(p.completedItems || []).length}</td>
                  ${interactive ? `
                    <td>
                      ${!isCur ? `<button type="button" class="small-btn primary-outline" data-stu-switch="${escapeHtml(p.id)}">Chọn</button>` : ''}
                      <button type="button" class="small-btn danger-outline" data-stu-del="${escapeHtml(p.id)}" title="Xóa hồ sơ">✕</button>
                    </td>
                  ` : ''}
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderAdminStats() {
    const st = ANALYTICS.getStats();
    const t = st.totals;
    const pctNum = (ok, tot) => (tot > 0 ? Math.round((ok / tot) * 100) : 0);
    const mins = Math.max(1, Math.round((st.totalSeconds || 0) / 60));
    const pracPct = pctNum(t.practiceCorrect, t.practiceAttempts);
    const quizPct = pctNum(t.quizCorrect, t.quizAttempts);
    const roadmap = TOPICS ? TOPICS.listRoadmap() : [];

    $('admin-stats-content').innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">Lượt truy cập (Phiên)</div>
          <div class="kpi-val">${st.sessions}</div>
          <div class="kpi-sub">Thời gian học: ~${mins} phút • ${Object.entries(st.byDevice || {}).map(([k, v]) => `${escapeHtml(k)}: ${v}`).join(', ') || 'Cục bộ'}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Bài đã khám phá</div>
          <div class="kpi-val">${(st.viewedItems || []).length}</div>
          <div class="kpi-sub">Xuất phiếu: ${t.exportCount || 0} • Tự tạo: ${t.customEditCount || 0} • Thử thách: ${t.challengeCount || 0}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Độ chính xác Thực hành</div>
          <div class="kpi-val">${pracPct}%</div>
          <div class="kpi-sub">${t.practiceCorrect || 0}/${t.practiceAttempts || 0} lượt đúng</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Điểm Trắc nghiệm</div>
          <div class="kpi-val">${quizPct}%</div>
          <div class="kpi-sub">${t.quizCorrect || 0}/${t.quizAttempts || 0} câu đúng</div>
        </div>
      </div>

      <div class="section-box">
        <div class="section-title-row">
          <h3>📋 Thống kê theo Chuyên đề Sinh học 12</h3>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" id="btn-adm-export-csv" class="small-btn primary-outline">📥 Xuất Excel (.csv)</button>
            <button type="button" id="btn-adm-refresh-stats" class="small-btn">🔄 Làm mới</button>
            <button type="button" id="btn-adm-reset-stats" class="small-btn danger-outline">🗑️ Xóa số liệu</button>
          </div>
        </div>
        <div class="admin-table-wrap">
          <table class="ws-geno-table">
            <thead>
              <tr>
                <th>Chuyên đề</th>
                <th>Trạng thái</th>
                <th>Lượt mở</th>
                <th>Thực hành (Đúng/Tổng)</th>
                <th>Trắc nghiệm (Đúng/Tổng)</th>
              </tr>
            </thead>
            <tbody>
              ${roadmap.map(tp => {
                const tb = (st.byTopic && st.byTopic[tp.id]) || { views: 0, attempts: 0, correct: 0, quizAttempts: 0, quizCorrect: 0 };
                const ready = TOPICS.isReady(tp.id);
                return `
                  <tr>
                    <td><strong>${tp.icon} ${escapeHtml(tp.title)}</strong></td>
                    <td>${ready ? '<span class="badge green">Sẵn sàng</span>' : '<span class="badge amber">Sắp ra mắt</span>'}</td>
                    <td>${tb.views}</td>
                    <td>${tb.correct}/${tb.attempts} (${pctNum(tb.correct, tb.attempts)}%)</td>
                    <td>${tb.quizCorrect}/${tb.quizAttempts} (${pctNum(tb.quizCorrect, tb.quizAttempts)}%)</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="section-box">
        <div class="section-title-row">
          <h3>🏆 Hồ sơ & Bảng thành tích Học sinh trên thiết bị</h3>
          <button type="button" id="btn-adm-clear-profiles" class="small-btn danger-outline">🗑️ Xóa DS học sinh</button>
        </div>
        ${renderStudentLeaderboardHtml(false)}
      </div>
    `;

    $('btn-adm-export-csv').onclick = () => ANALYTICS.buildCsvReport(roadmap);
    $('btn-adm-refresh-stats').onclick = renderAdminStats;
    $('btn-adm-reset-stats').onclick = () => {
      ANALYTICS.resetStats();
      renderFooter();
      renderAdminStats();
    };
    $('btn-adm-clear-profiles').onclick = () => {
      if (STUDENT) STUDENT.clearAllProfiles();
      renderStudentPill();
      renderAdminStats();
    };
  }

  function renderStudentModal() {
    if (!STUDENT) return;
    const p = STUDENT.getActiveProfile();
    const r = p.rank;
    const nextText = r.next
      ? `Còn <strong>${r.xpToNext} XP</strong> nữa lên <strong>Lv.${r.next.level} — ${r.next.icon} ${escapeHtml(r.next.title)}</strong>`
      : '🏆 Bạn đã đạt cấp độ cao nhất!';

    const syncCard = $('stu-cloud-sync-card');
    if (syncCard) {
      const cloudReady = Boolean(CLOUD && CLOUD.isReady());
      const curUser = cloudReady ? CLOUD.getCurrentUser() : null;
      if (!cloudReady) {
        syncCard.innerHTML = `<p class="helper-text" style="margin:0">☁️ Chưa kết nối Firebase Cloud — dữ liệu hiện chỉ lưu trên trình duyệt máy này.</p>`;
      } else if (curUser) {
        syncCard.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
            <div>
              <strong style="color:#15803d">☁️ Đã bật Đồng bộ Google Cloud</strong>
              <div class="helper-text" style="margin:2px 0 0">${escapeHtml(curUser.displayName || '')} (${escapeHtml(curUser.email || '')}) — XP &amp; tiến độ ôn luyện được tự động sao lưu để dùng trên mọi máy.</div>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" id="btn-stu-sync-now" class="small-btn primary-outline">☁️ Đồng bộ ngay</button>
              <button type="button" id="btn-stu-google-logout" class="small-btn">🚪 Đăng xuất</button>
            </div>
          </div>
          <div id="stu-cloud-fb" class="feedback-box hidden" style="margin-top:8px"></div>
        `;
      } else {
        syncCard.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
            <div>
              <strong>☁️ Đăng nhập Google để không mất dữ liệu ôn luyện</strong>
              <div class="helper-text" style="margin:2px 0 0">Lưu XP, 12 danh hiệu và lịch sử câu đã làm lên Cloud để đăng nhập tiếp trên điện thoại / máy tính khác.</div>
            </div>
            <button type="button" id="btn-stu-google-login" class="ctrl-btn export-primary">🔵 Đăng nhập Google</button>
          </div>
          <div id="stu-cloud-fb" class="feedback-box hidden" style="margin-top:8px"></div>
        `;
      }

      if ($('btn-stu-google-login')) {
        $('btn-stu-google-login').onclick = async () => {
          const fb = $('stu-cloud-fb');
          const res = await CLOUD.signInWithGoogle();
          if (res.ok && res.user) {
            const rec = await CLOUD.getTeacherAccountRecord(res.user, true);
            const tState = CLOUD.evaluateTeacherAccountState(rec, res.user);
            if (tState.exists && tState.canUseTeacherTools) {
              try { sessionStorage.removeItem('sh12_manual_stu_preview'); } catch (e) {}
              $('student-modal').classList.add('hidden');
              setUserRole('teacher', { autoActivateTeacherMode: true });
              return;
            }
            await CLOUD.restoreStudentProgressForUser(res.user);
            renderStudentPill();
            renderStudentModal();
            if (state.activeTopicId === 'home') renderHubDashboard();
          } else if (fb && !res.ok) {
            fb.className = 'feedback-box error';
            fb.textContent = `❌ ${res.error || 'Không đăng nhập được Google.'}`;
            fb.classList.remove('hidden');
          }
        };
      }
      if ($('btn-stu-sync-now')) {
        $('btn-stu-sync-now').onclick = async () => {
          await CLOUD.syncUserSnapshot();
          await CLOUD.syncLeaderboardEntry({ skipIfZero: false });
          const fb = $('stu-cloud-fb');
          if (fb) {
            fb.className = 'feedback-box success';
            fb.textContent = '✅ Đã đồng bộ XP và tiến độ lên Cloud thành công!';
            fb.classList.remove('hidden');
          }
        };
      }
      if ($('btn-stu-google-logout')) {
        $('btn-stu-google-logout').onclick = async () => {
          await CLOUD.signOut();
          renderStudentPill();
          renderStudentModal();
        };
      }
    }

    $('student-rank-hero').innerHTML = `
      <div class="student-hero-top">
        <div class="student-hero-identity">
          <div class="student-hero-avatar">${r.icon}</div>
          <div>
            <div class="student-hero-name">${escapeHtml(p.displayName)}</div>
            <div class="student-hero-title">Lv.${r.level} • ${escapeHtml(r.title)}</div>
          </div>
        </div>
        <div class="student-hero-xp-badge">
          <strong>${p.xp} XP</strong>
          <span>Hôm nay: +${p.dailyXp || 0} XP • Chuỗi: ${p.streak || 0} (Max: ${p.bestStreak || 0})</span>
        </div>
      </div>
      <div class="xp-bar-track"><div class="xp-bar-fill" style="width:${r.progressPct}%"></div></div>
      <div class="student-hero-meta">
        <span>${nextText}</span>
        <span>Hoàn thành: <strong>${(p.completedItems || []).length}</strong> • Lượt đúng: <strong>${p.correctActions || 0}/${p.totalActions || 0}</strong></span>
      </div>
    `;

    $('stu-nickname-input').value = p.nickname || '';

    $('student-ranks-grid').innerHTML = STUDENT.RANKS.map(rank => {
      const unlocked = p.xp >= rank.minXp;
      const isCurrent = r.level === rank.level;
      return `
        <div class="rank-card ${isCurrent ? 'current' : (unlocked ? 'unlocked' : 'locked')}">
          <div class="rank-card-head">
            <span>${rank.icon} Lv.${rank.level}: ${escapeHtml(rank.title)}</span>
            <span>${unlocked ? '✅' : `🔒 ${rank.minXp}`}</span>
          </div>
          <div class="rank-card-desc">${escapeHtml(rank.desc)}</div>
          <div style="font-size:0.75rem;font-weight:700;color:${unlocked ? '#15803d' : '#64748b'}">Mốc: ${rank.minXp} XP</div>
        </div>
      `;
    }).join('');

    const allProfiles = STUDENT.getAllProfiles();
    $('stu-count-pill').textContent = `${allProfiles.length} hồ sơ`;
    const lbWrap = $('student-leaderboard-wrap');
    lbWrap.innerHTML = renderStudentLeaderboardHtml(true);

    lbWrap.querySelectorAll('[data-stu-switch]').forEach(btn => {
      btn.addEventListener('click', () => {
        STUDENT.selectProfileById(btn.dataset.stuSwitch);
        renderStudentPill();
        renderStudentModal();
        if (state.activeTopicId === 'home') renderHubDashboard();
      });
    });

    lbWrap.querySelectorAll('[data-stu-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        STUDENT.deleteProfileById(btn.dataset.stuDel);
        renderStudentPill();
        renderStudentModal();
        if (state.activeTopicId === 'home') renderHubDashboard();
      });
    });
  }

  function bindStudentModal() {
    const btnOpen = $('btn-student-profile');
    const modal = $('student-modal');
    if (!btnOpen || !modal) return;

    btnOpen.addEventListener('click', () => {
      if (state.userRole === 'teacher') {
        ensureTeacherGate(openTeacherAccountModal);
        return;
      }
      $('stu-name-feedback').classList.add('hidden');
      renderStudentModal();
      modal.classList.remove('hidden');
      setTimeout(() => $('stu-nickname-input').focus(), 40);
    });

    if ($('btn-stu-switch-teacher')) {
      $('btn-stu-switch-teacher').addEventListener('click', () => {
        modal.classList.add('hidden');
        try { sessionStorage.removeItem('sh12_manual_stu_preview'); } catch (e) {}
        ensureTeacherGate(() => setUserRole('teacher', { autoActivateTeacherMode: true }));
      });
    }

    $('btn-close-student').addEventListener('click', () => modal.classList.add('hidden'));
    modal.addEventListener('click', e => { if (e.target === modal) modal.classList.add('hidden'); });

    const handleSave = isNew => {
      const val = $('stu-nickname-input').value;
      const fb = $('stu-name-feedback');
      const res = isNew ? STUDENT.switchOrCreateStudent(val) : STUDENT.saveNickname(val);
      if (!res.ok) {
        fb.className = 'feedback-box error';
        fb.textContent = `❌ ${res.error}`;
        fb.classList.remove('hidden');
        return;
      }
      fb.className = 'feedback-box success';
      if (isNew) {
        fb.textContent = res.existed
          ? `✅ Đã chuyển sang hồ sơ "${res.profile.nickname}" (${res.profile.xp} XP)!`
          : `✅ Đã tạo hồ sơ mới cho "${res.profile.nickname}"!`;
      } else {
        fb.textContent = res.switched
          ? `✅ Đã chuyển sang và gộp điểm vào hồ sơ "${res.profile.nickname}"!`
          : `✅ Đã lưu Nickname "${res.profile.nickname}"!`;
      }
      fb.classList.remove('hidden');
      renderStudentPill();
      renderStudentModal();
      if (state.activeTopicId === 'home') renderHubDashboard();
      if (CLOUD && CLOUD.isReady()) CLOUD.syncUserSnapshot();
    };

    $('btn-stu-save-name').addEventListener('click', () => handleSave(false));
    $('btn-stu-new-profile').addEventListener('click', () => handleSave(true));
    if ($('btn-stu-share')) {
      $('btn-stu-share').addEventListener('click', () => {
        modal.classList.add('hidden');
        openShareModal();
      });
    }
    $('stu-nickname-input').addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); handleSave(false); }
    });
  }

  function bindAdminAndPinModals() {
    $('btn-close-pin').onclick = () => $('pin-modal').classList.add('hidden');
    $('pin-modal').addEventListener('click', e => {
      if (e.target === $('pin-modal')) $('pin-modal').classList.add('hidden');
    });

    async function handlePinSubmit() {
      const val = $('pin-verify-input').value;
      const ok = pendingPinScope === 'teacher_local'
        ? await ANALYTICS.verifyTeacherLocalPin(val)
        : await ANALYTICS.verifyPin(val);
      if (ok) {
        $('pin-modal').classList.add('hidden');
        if (typeof pendingPinCallback === 'function') {
          const cb = pendingPinCallback;
          pendingPinCallback = null;
          cb();
        }
      } else {
        $('pin-error-box').classList.remove('hidden');
      }
    }

    $('btn-pin-submit').onclick = handlePinSubmit;
    $('pin-verify-input').addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); handlePinSubmit(); }
    });

    $('btn-close-admin').onclick = () => $('admin-modal').classList.add('hidden');
    $('admin-modal').addEventListener('click', e => {
      if (e.target === $('admin-modal')) $('admin-modal').classList.add('hidden');
    });

    document.querySelectorAll('#admin-modal .admin-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#admin-modal .admin-tab').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('#admin-modal .admin-panel').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        $(`admin-tab-${btn.dataset.admintab}`).classList.add('active');
        if (btn.dataset.admintab === 'stats') renderAdminStats();
        if (btn.dataset.admintab === 'labels') renderAdminLabelsTab();
      });
    });

    initAdminLabelManager();

    $('adm-pin-enabled').addEventListener('change', async () => {
      const cfg = ANALYTICS.getAdminConfig();
      const wantOn = $('adm-pin-enabled').checked;
      const fb = $('adm-pin-feedback');
      if (wantOn && !cfg.pinHash) {
        $('adm-pin-enabled').checked = false;
        fb.className = 'feedback-box error';
        fb.textContent = '⚠️ Vui lòng nhập mã PIN (4–12 ký tự) và bấm "Lưu mã PIN" trước khi bật khóa.';
        fb.classList.remove('hidden');
        return;
      }
      await ANALYTICS.updateAdminConfig({ pinEnabled: wantOn });
      fb.className = 'feedback-box success';
      fb.textContent = wantOn ? '✅ Đã bật khóa mã PIN cho Chế độ Giáo viên & Quản trị.' : 'ℹ️ Đã tắt khóa mã PIN.';
      fb.classList.remove('hidden');
    });

    $('btn-adm-save-pin').onclick = async () => {
      const pin = $('adm-new-pin').value.trim();
      const fb = $('adm-pin-feedback');
      if (pin.length < 4) {
        fb.className = 'feedback-box error';
        fb.textContent = '⚠️ Mã PIN cần có tối thiểu 4 ký tự.';
        fb.classList.remove('hidden');
        return;
      }
      await ANALYTICS.setPin(pin);
      $('adm-pin-enabled').checked = true;
      $('adm-new-pin').value = '';
      fb.className = 'feedback-box success';
      fb.textContent = '✅ Đã lưu mã PIN mới (SHA-256) và kích hoạt bảo vệ!';
      fb.classList.remove('hidden');
    };

    $('btn-adm-lock-now').onclick = () => {
      ANALYTICS.lockAdminSession();
      if (state.teacherMode) {
        state.teacherMode = false;
        if ($('btn-teacher')) $('btn-teacher').classList.remove('active');
        if (mountedTopicId && TOPICS) {
          const mod = TOPICS.get(mountedTopicId);
          if (mod && typeof mod.onShellStateChange === 'function') {
            mod.onShellStateChange(createTopicContext());
          }
        }
      }
      $('admin-modal').classList.add('hidden');
    };

    $('btn-adm-save-cfg').onclick = async () => {
      await ANALYTICS.updateAdminConfig({
        examMode: $('adm-exam-mode').checked,
        teacherName: $('adm-teacher-name').value.trim(),
        schoolName: $('adm-school-name').value.trim(),
        footerNote: $('adm-footer-note').value.trim()
      });
      renderFooter();
      if (mountedTopicId && TOPICS) {
        const mod = TOPICS.get(mountedTopicId);
        if (mod && typeof mod.onShellStateChange === 'function') {
          mod.onShellStateChange(createTopicContext());
        }
      }
      $('adm-cfg-saved').classList.remove('hidden');
    };

    $('btn-adm-save-cloud').onclick = async () => {
      await ANALYTICS.updateAdminConfig({
        ga4Id: $('adm-ga4-id').value.trim(),
        webhookUrl: $('adm-webhook-url').value.trim()
      });
      $('adm-cloud-saved').classList.remove('hidden');
    };

    if ($('btn-adm-save-firebase')) {
      $('btn-adm-save-firebase').onclick = async () => {
        const fb = $('adm-firebase-feedback');
        const raw = $('adm-firebase-config').value.trim();
        await ANALYTICS.updateAdminConfig({
          teacherEmail: $('adm-teacher-email').value.trim(),
          requireAuth: $('adm-require-auth').checked,
          firebaseConfigJson: raw
        });
        const res = CLOUD ? await CLOUD.init(raw) : { enabled: false, reason: 'Thiếu module Cloud' };
        fb.classList.remove('hidden');
        if (res.enabled) {
          fb.className = 'feedback-box success';
          fb.textContent = '✅ Đã kết nối Firebase Authentication & Firestore thành công!';
        } else {
          fb.className = 'feedback-box error';
          fb.textContent = `⚠️ ${res.reason || 'Cấu hình Firebase chưa hợp lệ.'}`;
        }
      };
    }

    if ($('btn-adm-copy-rules')) {
      $('btn-adm-copy-rules').onclick = async () => {
        const pre = $('adm-firestore-rules');
        const text = pre ? pre.textContent : '';
        if (!text) return;
        try {
          await navigator.clipboard.writeText(text);
          const btn = $('btn-adm-copy-rules');
          const orig = btn.textContent;
          btn.textContent = '✅ Đã sao chép Rules!';
          setTimeout(() => { btn.textContent = orig; }, 2200);
        } catch {
          alert('Vui lòng bôi đen và copy đoạn Rules bên dưới để dán vào Firebase Console.');
        }
      };
    }

    if ($('btn-adm-google-signin')) {
      $('btn-adm-google-signin').onclick = async () => {
        const fb = $('adm-firebase-feedback');
        if (!CLOUD || !CLOUD.isReady()) {
          fb.className = 'feedback-box error';
          fb.textContent = '⚠️ Vui lòng Lưu cài đặt Cloud trước khi đăng nhập Google.';
          fb.classList.remove('hidden');
          return;
        }
        const res = await CLOUD.signInWithGoogle();
        fb.classList.remove('hidden');
        if (res.ok && res.user) {
          fb.className = 'feedback-box success';
          fb.textContent = `✅ Đã đăng nhập Google: ${res.user.displayName || ''} (${res.user.email || ''})`;
        } else if (!res.ok) {
          fb.className = 'feedback-box error';
          fb.textContent = `❌ ${res.error}`;
        }
      };
    }

    if ($('btn-adm-load-cloud-report')) {
      $('btn-adm-load-cloud-report').onclick = async () => {
        const wrap = $('adm-cloud-report-wrap');
        if (!CLOUD || !CLOUD.isReady()) {
          wrap.innerHTML = '<div class="feedback-box error">⚠️ Chưa kết nối Firebase Config.</div>';
          return;
        }
        const filterTeacherUid = $('adm-cloud-teacher-filter') ? $('adm-cloud-teacher-filter').value : 'all';
        wrap.innerHTML = '<p class="helper-text">⏳ Đang tải số liệu từ hệ thống Cloud...</p>';
        const rep = await CLOUD.fetchCrossDeviceReport({ teacherUid: filterTeacherUid });
        if (!rep.ok) {
          wrap.innerHTML = `<div class="feedback-box error">❌ ${escapeHtml(rep.error)}</div>`;
          return;
        }
        const devSummary = Object.entries(rep.deviceCounts).map(([k, v]) => `${k}: <strong>${v}</strong>`).join(' • ') || 'Chưa có';
        const osSummary = Object.entries(rep.osCounts).map(([k, v]) => `${k}: <strong>${v}</strong>`).join(' • ') || 'Chưa có';
        const rc = rep.roleCounts || {};
        const dupCount = (rep.duplicateDocIds || []).length;
        let roleFilter = 'all';
        let statusFilter = 'all';
        let kwFilter = '';

        const getFilteredUsers = () => (rep.users || []).filter(u => {
          if (roleFilter !== 'all' && u.role !== roleFilter) return false;
          if (statusFilter === 'support' && u.evalTag !== 'Cần hỗ trợ') return false;
          if (statusFilter === 'active' && u.evalTag !== 'Tích cực' && u.evalTag !== 'Đang học') return false;
          if (statusFilter === 'none' && u.evalTag !== 'Chưa làm bài') return false;
          if (kwFilter) {
            const hay = `${u.nickname || ''} ${u.email || ''} ${u.teacherLabel || ''} ${u.lastDevice || ''}`.toLowerCase();
            if (!hay.includes(kwFilter)) return false;
          }
          return true;
        });

        const roleBadge = role => {
          if (role === 'Admin') return '<span class="badge purple" style="white-space:nowrap">👑 Admin</span>';
          if (role === 'Giáo viên') return '<span class="badge blue" style="white-space:nowrap">👩‍🏫 GV</span>';
          if (role === 'Khách') return '<span class="badge amber" style="white-space:nowrap">👤 Khách</span>';
          return '<span class="badge green" style="white-space:nowrap">🎓 HS</span>';
        };
        const evalBadge = tag => {
          if (tag === 'Tích cực') return '<span class="badge green" style="white-space:nowrap">✅ Tích cực</span>';
          if (tag === 'Cần hỗ trợ') return '<span class="badge red" style="white-space:nowrap">⚠️ Cần hỗ trợ</span>';
          if (tag === 'Đang học') return '<span class="badge blue" style="white-space:nowrap">📘 Đang học</span>';
          return '<span class="badge" style="white-space:nowrap">⏳ Chưa làm</span>';
        };

        wrap.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
            <div style="font-size:0.82rem;color:#334155">
              Gốc: <strong>${rep.rawUsersCount || rep.uniqueUsers}</strong> dòng → Sau gộp trùng: <strong>${rep.uniqueUsers}</strong> người/nhóm
              ${dupCount ? `<span class="badge amber" style="margin-left:4px">Có ${dupCount} bản ghi trùng</span>` : '<span class="badge green" style="margin-left:4px">Đã sạch trùng</span>'}
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              ${dupCount && CLOUD.deleteUserDocsAdmin ? `<button type="button" id="btn-adm-clean-dups" class="small-btn danger-outline">🧹 Dọn ${dupCount} dòng trùng trên Cloud</button>` : ''}
              <button type="button" id="btn-adm-export-cloud-csv" class="small-btn primary-outline">📥 Xuất Excel chuẩn VN (.csv)</button>
            </div>
          </div>
          <div class="kpi-grid">
            <div class="kpi-card">
              <div class="kpi-label">Tổng lượt truy cập (Cloud)</div>
              <div class="kpi-val">${rep.totalVisits}</div>
              <div class="kpi-sub">${devSummary}</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">Người dùng sau gộp (${rep.uniqueUsers})</div>
              <div class="kpi-val">${rep.activeLearners || 0} <span style="font-size:0.8rem;font-weight:600;color:#475569">HS có làm bài</span></div>
              <div class="kpi-sub">HS: ${rc['Học sinh'] || 0} • GV: ${rc['Giáo viên'] || 0} • Admin: ${rc['Admin'] || 0} • Nhóm Khách: ${rc['Khách'] || 0}</div>
            </div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:10px 0 8px">
            <input type="text" id="adm-rep-search" class="practice-input" placeholder="Tìm tên, email, GV, thiết bị..." style="min-height:34px;padding:4px 10px;max-width:240px;flex:1 1 180px" />
            <div style="display:flex;gap:4px;flex-wrap:wrap">
              ${[
                ['all', `Tất cả (${rep.uniqueUsers})`],
                ['Học sinh', `🎓 HS (${rc['Học sinh'] || 0})`],
                ['Giáo viên', `👩‍🏫 GV (${rc['Giáo viên'] || 0})`],
                ['Admin', `👑 Admin (${rc['Admin'] || 0})`],
                ['Khách', `👤 Khách (${rc['Khách'] || 0})`]
              ].map(([val, lbl]) => `<button type="button" class="small-btn ${val === 'all' ? 'primary-outline' : ''}" data-rep-role="${val}" style="min-height:30px;padding:2px 8px;font-size:0.78rem">${lbl}</button>`).join('')}
            </div>
            <select id="adm-rep-status" class="compact-select" style="min-height:32px;padding:2px 8px;font-size:0.8rem">
              <option value="all">Mọi trạng thái</option>
              <option value="support">⚠️ Cần hỗ trợ (&lt;50%)</option>
              <option value="active">✅ Đang học / Tích cực</option>
              <option value="none">⏳ Chưa làm bài</option>
            </select>
          </div>
          <div id="adm-rep-clean-fb" class="feedback-box hidden" style="margin-bottom:8px"></div>
          <div class="admin-table-wrap">
            <table class="ws-geno-table">
              <thead>
                <tr>
                  <th>Vai trò</th>
                  <th>Họ tên &amp; Email</th>
                  <th>GV liên kết</th>
                  <th>XP / Cấp</th>
                  <th>Đúng / Tổng (%)</th>
                  <th>Đánh giá</th>
                  <th>Thiết bị &amp; Hoạt động (Giờ VN)</th>
                </tr>
              </thead>
              <tbody id="adm-rep-tbody"></tbody>
            </table>
          </div>
          <div class="helper-text" style="margin-top:6px;font-size:0.78rem">Hệ điều hành: ${osSummary}</div>
        `;

        const renderRows = () => {
          const tb = $('adm-rep-tbody');
          if (!tb) return;
          const rows = getFilteredUsers();
          if (!rows.length) {
            tb.innerHTML = '<tr><td colspan="7" style="text-align:center;color:#64748b;padding:12px">Không có người dùng nào khớp bộ lọc.</td></tr>';
            return;
          }
          tb.innerHTML = rows.map(u => {
            const acc = u.totalActions > 0 ? `${u.correctActions}/${u.totalActions} (${u.accuracyPct}%)` : '0/0';
            return `
              <tr>
                <td>${roleBadge(u.role)}</td>
                <td>
                  <strong>${escapeHtml(u.nickname || '')}</strong>
                  ${u.mergedCount > 1 ? `<span class="badge amber" style="margin-left:4px;font-size:0.68rem" title="Đã gộp từ ${u.mergedCount} bản ghi">×${u.mergedCount}</span>` : ''}
                  ${u.email ? `<div style="font-size:0.74rem;color:#64748b">${escapeHtml(u.email)}</div>` : ''}
                </td>
                <td style="font-size:0.78rem">${escapeHtml(u.teacherLabel || 'Tự do (Không qua link GV)')}</td>
                <td><strong>Lv.${u.level || 1}</strong><div style="font-size:0.74rem;color:#475569">${u.xp || 0} XP</div></td>
                <td style="font-size:0.8rem">${acc}</td>
                <td>${evalBadge(u.evalTag)}</td>
                <td style="font-size:0.76rem"><div>${escapeHtml(u.lastDevice || '')}</div><div style="color:#64748b">${escapeHtml(u.lastSeenVn || '')}</div></td>
              </tr>
            `;
          }).join('');
        };
        renderRows();

        if ($('adm-rep-search')) {
          $('adm-rep-search').oninput = e => { kwFilter = (e.target.value || '').trim().toLowerCase(); renderRows(); };
        }
        if ($('adm-rep-status')) {
          $('adm-rep-status').onchange = e => { statusFilter = e.target.value || 'all'; renderRows(); };
        }
        wrap.querySelectorAll('[data-rep-role]').forEach(btn => {
          btn.onclick = () => {
            roleFilter = btn.dataset.repRole || 'all';
            wrap.querySelectorAll('[data-rep-role]').forEach(b => b.classList.toggle('primary-outline', b === btn));
            renderRows();
          };
        });
        if ($('btn-adm-export-cloud-csv')) {
          $('btn-adm-export-cloud-csv').onclick = () => CLOUD.exportCloudReportCsv(rep, 'bao-cao-da-thiet-bi-sinhhocthuvi', getFilteredUsers());
        }
        if ($('btn-adm-clean-dups')) {
          $('btn-adm-clean-dups').onclick = async () => {
            if (!window.confirm(`Xóa ${dupCount} bản ghi trùng lặp / rác khách trên Cloud (giữ lại đầy đủ bản chính có XP cao nhất)?`)) return;
            const btn = $('btn-adm-clean-dups');
            const fb = $('adm-rep-clean-fb');
            btn.disabled = true;
            btn.textContent = '⏳ Đang dọn...';
            const cr = await CLOUD.deleteUserDocsAdmin(rep.duplicateDocIds);
            if (fb) {
              fb.className = cr.ok ? 'feedback-box success' : 'feedback-box error';
              fb.textContent = cr.ok
                ? `✅ Đã dọn xong ${cr.deleted} bản ghi trùng trên Cloud! Hãy bấm tải lại báo cáo để kiểm tra.`
                : `❌ ${cr.error}`;
              fb.classList.remove('hidden');
            }
            if (cr.ok) btn.classList.add('hidden');
            else { btn.disabled = false; btn.textContent = `🧹 Dọn ${dupCount} dòng trùng trên Cloud`; }
          };
        }
      };
    }

    /* ---------- Admin 500-Teacher Lifecycle Manager ---------- */
    let cachedAdminTeachers = [];

    function syncAdminCloudTeacherDropdown(teachers) {
      const sel = $('adm-cloud-teacher-filter');
      if (!sel) return;
      const prev = sel.value || 'all';
      sel.innerHTML = `
        <option value="all">🌐 Toàn bộ hệ thống (Tất cả GV + Khách tự nhiên)</option>
        <option value="organic">🌱 Chỉ Học sinh / Khách vãng lai tự nhiên (không qua link GV)</option>
        ${(teachers || []).map(t => `<option value="${escapeHtml(t.uid)}">👩‍🏫 ${escapeHtml(t.fullName || t.email)} (${escapeHtml(t.school || '')} • ${escapeHtml(t.teacherCode || '')})</option>`).join('')}
      `;
      sel.value = prev;
    }

    function renderAdminTeachersList() {
      const wrap = $('adm-teachers-list-wrap');
      if (!wrap || !CLOUD) return;
      const kw = ($('adm-teacher-search') ? $('adm-teacher-search').value : '').trim().toLowerCase();
      const flt = $('adm-teacher-filter') ? $('adm-teacher-filter').value : 'all';

      const rows = cachedAdminTeachers.map(t => ({
        rec: t,
        st: CLOUD.evaluateTeacherAccountState(t, null)
      })).filter(({ rec, st }) => {
        if (kw) {
          const hay = `${rec.fullName || ''} ${rec.email || ''} ${rec.school || ''} ${rec.province || ''} ${rec.teacherCode || ''}`.toLowerCase();
          if (!hay.includes(kw)) return false;
        }
        if (flt === 'vip_req') return Boolean(rec.vipRequested);
        if (flt === 'vip_active') return st.isVipActive;
        if (flt === 'appeal') return st.inLockGrace || rec.appealStatus === 'submitted';
        if (flt === 'renewal') return st.showRenewalWarning || Boolean(rec.renewalRequested);
        if (flt === 'expired') return st.isExpired;
        if (flt === 'perm_locked') return st.isPermanentlyLocked;
        if (flt === 'suspect') return Boolean(rec.hadPriorStudentXp);
        return true;
      });

      if (!rows.length) {
        wrap.innerHTML = '<div class="feedback-box info">Không có giáo viên nào khớp bộ lọc hiện tại.</div>';
        return;
      }

      wrap.innerHTML = rows.map(({ rec, st }) => {
        const expDate = rec.expiresAtMs ? new Date(rec.expiresAtMs).toLocaleDateString('vi-VN') : '—';
        const vipExpDate = rec.vipExpiresAtMs ? new Date(rec.vipExpiresAtMs).toLocaleDateString('vi-VN') : '—';
        const cardCls = st.isLocked ? 'is-locked' : (st.showRenewalWarning || rec.renewalRequested || rec.vipRequested ? 'is-warn' : '');
        return `
          <div class="admin-teacher-card ${cardCls}">
            <div class="section-title-row" style="margin-bottom:6px">
              <div>
                <strong>${escapeHtml(rec.fullName || 'Chưa rõ tên')}</strong>
                <span class="pill" style="margin-left:4px">${escapeHtml(rec.teacherCode || '')}</span>
                ${st.isVipActive ? `<span class="badge purple">👑 VIP còn ${st.vipDaysRemaining}d</span>` : ''}
                ${rec.vipRequested ? '<span class="badge purple">👑 Xin mở VIP</span>' : ''}
                ${rec.hadPriorStudentXp ? '<span class="badge amber">⚠️ Máy từng làm HS</span>' : ''}
                ${rec.renewalRequested ? '<span class="badge amber">📩 Xin gia hạn</span>' : ''}
              </div>
              <span class="badge ${st.badgeColor || 'green'}">${escapeHtml(st.statusLabel)}</span>
            </div>
            <div style="font-size:0.82rem;color:#475569;margin-bottom:6px">
              📧 ${escapeHtml(rec.email || '')} • 🏫 ${escapeHtml(rec.school || '')} (${escapeHtml(rec.province || '')})${rec.phone ? ` • 📞 ${escapeHtml(rec.phone)}` : ''} • Hạn TK: <strong>${escapeHtml(expDate)}</strong>${st.isVipActive ? ` • Hạn VIP: <strong>${escapeHtml(vipExpDate)}</strong>` : ''}
            </div>
            ${rec.vipRequested && rec.vipNote ? `<div class="feedback-box info" style="margin:6px 0;font-size:0.82rem;border-color:#c084fc;background:#faf5ff">👑 <strong>Yêu cầu VIP:</strong> ${escapeHtml(rec.vipNote)}</div>` : ''}
            ${rec.appealMessage ? `<div class="feedback-box info" style="margin:6px 0;font-size:0.82rem">📨 <strong>Phản hồi chứng minh GV:</strong> ${escapeHtml(rec.appealMessage)}</div>` : ''}
            ${rec.renewalRequested && rec.renewalNote ? `<div class="feedback-box info" style="margin:6px 0;font-size:0.82rem">📩 <strong>Lời nhắn gia hạn:</strong> ${escapeHtml(rec.renewalNote)}</div>` : ''}
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">
              <button type="button" class="small-btn primary-outline" data-tact="extend_365" data-tuid="${escapeHtml(rec.uid)}">🔄 +1 Năm TK</button>
              <button type="button" class="small-btn" data-tact="set_days" data-tuid="${escapeHtml(rec.uid)}">⏱️ Đặt hạn TK</button>
              <button type="button" class="small-btn accent-outline" style="border-color:#9333ea;color:#7e22ce" data-tact="grant_vip" data-tuid="${escapeHtml(rec.uid)}">${st.isVipActive ? '👑 Gia hạn VIP (+1 Năm)' : '👑 Cấp VIP (+1 Năm)'}</button>
              <button type="button" class="small-btn" data-tact="set_vip_days" data-tuid="${escapeHtml(rec.uid)}">👑 Đặt hạn VIP</button>
              ${st.isVipActive ? `<button type="button" class="small-btn danger-outline" data-tact="revoke_vip" data-tuid="${escapeHtml(rec.uid)}">Thu hồi VIP</button>` : ''}
              ${!st.isLocked ? `
                <button type="button" class="small-btn danger-outline" data-tact="temp_lock" data-tuid="${escapeHtml(rec.uid)}">🔒 Tạm khóa (7 ngày phản hồi)</button>
              ` : `
                <button type="button" class="small-btn primary-outline" data-tact="unlock" data-tuid="${escapeHtml(rec.uid)}">✅ Thu hồi khóa / Mở lại</button>
                ${!st.isPermanentlyLocked ? `<button type="button" class="small-btn danger-outline" data-tact="perm_lock" data-tuid="${escapeHtml(rec.uid)}">⛔ Khóa vĩnh viễn ngay</button>` : ''}
              `}
              <button type="button" class="small-btn accent-outline" data-tview-stats="${escapeHtml(rec.uid)}">📊 Xem HS lớp này</button>
            </div>
          </div>
        `;
      }).join('');

      wrap.querySelectorAll('[data-tact]').forEach(btn => {
        btn.onclick = async () => {
          const uid = btn.dataset.tuid;
          const act = btn.dataset.tact;
          let payload = {};
          if (act === 'set_days' || act === 'set_vip_days') {
            const raw = window.prompt(act === 'set_vip_days' ? 'Nhập số ngày sử dụng Kho tài nguyên cấp cao tính từ hôm nay (VD: 30, 180, 365):' : 'Nhập số ngày sử dụng tài khoản tính từ hôm nay (VD: 30, 180, 365):', '365');
            if (!raw) return;
            payload.days = Number(raw);
          } else if (act === 'temp_lock') {
            const reason = window.prompt('Lý do tạm khóa (Giáo viên có 7 ngày để gửi phản hồi chứng minh):', 'Cần xác minh lại thông tin Giáo viên công tác');
            if (reason === null) return;
            payload.reason = reason;
          }
          btn.disabled = true;
          const res = await CLOUD.adminUpdateTeacherLifecycle(uid, act, payload);
          btn.disabled = false;
          if (res.ok && res.teacher) {
            cachedAdminTeachers = cachedAdminTeachers.map(x => (x.uid === uid ? res.teacher : x));
            renderAdminTeachersList();
          } else {
            alert(`❌ ${res.error || 'Lỗi cập nhật'}`);
          }
        };
      });

      wrap.querySelectorAll('[data-tview-stats]').forEach(btn => {
        btn.onclick = () => {
          const uid = btn.dataset.tviewStats;
          document.querySelectorAll('#admin-modal .admin-tab').forEach(b => b.classList.toggle('active', b.dataset.admintab === 'cloud'));
          document.querySelectorAll('#admin-modal .admin-panel').forEach(p => p.classList.toggle('active', p.id === 'admin-tab-cloud'));
          syncAdminCloudTeacherDropdown(cachedAdminTeachers);
          if ($('adm-cloud-teacher-filter')) $('adm-cloud-teacher-filter').value = uid;
          if ($('btn-adm-load-cloud-report')) $('btn-adm-load-cloud-report').click();
        };
      });
    }

    if ($('btn-adm-save-renewal-contact')) {
      $('btn-adm-save-renewal-contact').onclick = async () => {
        const val = $('adm-renewal-contact') ? $('adm-renewal-contact').value.trim() : '';
        await ANALYTICS.updateAdminConfig({ renewalContact: val });
        const fb = $('adm-renewal-contact-fb');
        let cloudMsg = '';
        if (CLOUD && CLOUD.isReady()) {
          const res = await CLOUD.savePlatformSettings({ renewalContact: val });
          cloudMsg = res.ok ? ' (Đã đồng bộ lên Cloud cho toàn bộ 500 GV!)' : ` (${res.error})`;
        }
        if (fb) {
          fb.className = 'feedback-box success';
          fb.textContent = `✅ Đã lưu thông tin liên hệ gia hạn${cloudMsg}`;
          fb.classList.remove('hidden');
        }
      };
    }

    if ($('btn-adm-save-pb-vis')) {
      $('btn-adm-save-pb-vis').onclick = async () => {
        const fb = $('adm-pb-vis-fb');
        const vis = $('adm-pb-visibility') ? $('adm-pb-visibility').value : 'admin';
        const labels = {
          admin: '🔒 Chỉ Admin (đã ẩn với GV & HS)',
          teachers: '👩‍🏫 Admin & Giáo viên (đã ẩn với HS)',
          public: '🌐 Công khai cho tất cả (GV & HS)'
        };
        if (!CLOUD || !CLOUD.isReady()) {
          if (fb) {
            fb.className = 'feedback-box error';
            fb.textContent = '⚠️ Chưa kết nối Firebase Cloud nên chưa lưu được quyền xem toàn hệ thống.';
            fb.classList.remove('hidden');
          }
          return;
        }
        const res = await CLOUD.savePlatformSettings({ pocketBookVisibility: vis });
        if (fb) {
          if (res.ok) {
            fb.className = 'feedback-box success';
            fb.textContent = `✅ Đã lưu & đồng bộ lên Cloud: ${labels[vis] || labels.admin}`;
          } else {
            fb.className = 'feedback-box error';
            fb.textContent = `❌ ${res.error || 'Không lưu được cài đặt lên Cloud.'}`;
          }
          fb.classList.remove('hidden');
        }
      };
    }

    if ($('btn-adm-open-curator')) {
      $('btn-adm-open-curator').onclick = () => {
        if (window.APP_TEACHER_BANK && window.APP_TEACHER_BANK.openCuratorWorkbenchModal) {
          window.APP_TEACHER_BANK.openCuratorWorkbenchModal({ defaultTopicId: 'all', defaultGrade: 0 });
        }
      };
    }

    if ($('adm-support-keys-input') && CLOUD && CLOUD.isSuperAdmin && CLOUD.isSuperAdmin()) {
      CLOUD.fetchAdminSupportKeyPool().then(res => {
        if (res.ok && res.keys && res.keys.length && $('adm-support-keys-input')) {
          $('adm-support-keys-input').value = res.keys.join('\n');
        }
      });
    }

    if ($('btn-adm-save-keypool')) {
      $('btn-adm-save-keypool').onclick = async () => {
        const fb = $('adm-keypool-fb');
        if (!CLOUD || !CLOUD.isReady()) return;
        const lines = ($('adm-support-keys-input') ? $('adm-support-keys-input').value : '').split(/\r?\n/);
        const res = await CLOUD.saveAdminSupportKeyPool(lines);
        if (fb) {
          fb.classList.remove('hidden');
          fb.className = `feedback-box ${res.ok ? 'success' : 'error'}`;
          fb.textContent = res.ok ? `✅ Đã lưu bảo mật ${res.count} Gemini API Key dự phòng vào kho Admin (chỉ Admin đọc được).` : `❌ ${res.error}`;
        }
      };
    }

    const loadKeyLeasesUi = async () => {
      const wrap = $('adm-keyleases-wrap');
      if (!wrap || !CLOUD || !CLOUD.isReady()) return;
      wrap.innerHTML = '<p class="helper-text">⏳ Đang tải danh sách yêu cầu xin Key tạm 20 phút...</p>';
      const res = await CLOUD.fetchPendingKeyLeases(40);
      if (!res.ok) {
        wrap.innerHTML = `<div class="feedback-box error">❌ ${escapeHtml(res.error || 'Không tải được yêu cầu.')}</div>`;
        return;
      }
      const items = res.items || [];
      if (!items.length) {
        wrap.innerHTML = '<div class="feedback-box info">Chưa có giáo viên nào gửi yêu cầu xin Key hỗ trợ tạm.</div>';
        return;
      }
      const now = Date.now();
      wrap.innerHTML = items.map(it => {
        const activeMin = it.status === 'approved' && it.expiresAtMs > now ? Math.max(1, Math.ceil((it.expiresAtMs - now) / 60000)) : 0;
        const statusBadge = it.status === 'pending'
          ? '<span class="badge amber">⏳ Chờ cấp (20 phút)</span>'
          : (activeMin > 0
            ? `<span class="badge green">✅ Đang dùng (còn ${activeMin} phút • Slot #${it.keySlot || 1})</span>`
            : (it.status === 'rejected' ? '<span class="badge red">✕ Đã từ chối</span>' : '<span class="badge">⏰ Đã hết hạn 20p</span>'));
        return `
          <div style="padding:8px 10px;margin-bottom:6px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
            <div style="font-size:0.84rem">
              <strong>${escapeHtml(it.teacherName || 'Giáo viên')}</strong> (${escapeHtml(it.teacherEmail || '')}) • Ngày ${escapeHtml(it.dateKey || '')}
              <div style="font-size:0.76rem;color:#475569">Lý do: ${escapeHtml(it.reason || '')} • ${statusBadge}</div>
            </div>
            <div style="display:flex;gap:6px">
              ${it.status === 'pending' ? `
                <button type="button" class="small-btn primary-outline" data-lease-grant="${escapeHtml(it.id)}">✅ Cấp Key 20 phút</button>
                <button type="button" class="small-btn danger-outline" data-lease-reject="${escapeHtml(it.id)}">✕ Từ chối</button>
              ` : ''}
            </div>
          </div>
        `;
      }).join('');

      wrap.querySelectorAll('[data-lease-grant]').forEach(btn => {
        btn.onclick = async () => {
          btn.disabled = true;
          const r = await CLOUD.adminGrantTempKeyLease(btn.dataset.leaseGrant);
          if (!r.ok) alert(`❌ ${r.error}`);
          loadKeyLeasesUi();
        };
      });
      wrap.querySelectorAll('[data-lease-reject]').forEach(btn => {
        btn.onclick = async () => {
          btn.disabled = true;
          await CLOUD.adminRejectKeyLease(btn.dataset.leaseReject);
          loadKeyLeasesUi();
        };
      });
    };

    if ($('btn-adm-load-keyleases')) {
      $('btn-adm-load-keyleases').onclick = loadKeyLeasesUi;
    }

    if ($('btn-adm-load-teachers')) {
      $('btn-adm-load-teachers').onclick = async () => {
        const wrap = $('adm-teachers-list-wrap');
        if (!CLOUD || !CLOUD.isReady()) {
          wrap.innerHTML = '<div class="feedback-box error">⚠️ Chưa kết nối Firebase Cloud.</div>';
          return;
        }
        wrap.innerHTML = '<p class="helper-text">⏳ Đang tải danh sách Giáo viên...</p>';
        const res = await CLOUD.fetchAllTeachersAdmin();
        if (!res.ok) {
          wrap.innerHTML = `<div class="feedback-box error">❌ ${escapeHtml(res.error)}</div>`;
          return;
        }
        cachedAdminTeachers = res.items || [];
        syncAdminCloudTeacherDropdown(cachedAdminTeachers);
        renderAdminTeachersList();
      };
    }

    if ($('adm-teacher-search')) $('adm-teacher-search').oninput = renderAdminTeachersList;
    if ($('adm-teacher-filter')) $('adm-teacher-filter').onchange = renderAdminTeachersList;
  }

  /* ================= ENTRY WELCOME MODAL ================= */
  function openEntryModal() {
    const modal = $('entry-modal');
    const body = $('entry-modal-body');
    if (!modal || !body || !STUDENT) return;

    const lastNamed = STUDENT.getLastNamedProfile();
    const allNamed = STUDENT.getAllProfiles().filter(p => !p.isGuest);
    const admCfg = ANALYTICS.getAdminConfig();
    const cloudReady = Boolean(CLOUD && CLOUD.isReady());
    const cloudUser = cloudReady ? CLOUD.getCurrentUser() : null;
    const mustLogin = Boolean(admCfg.requireAuth && cloudReady && !cloudUser);
    const incomingDuel = state.pendingDuel;
    let chosenStartMode = incomingDuel ? 'challenge' : (state.appMode || 'practice');

    const renderEntryBody = () => {
      const curCloudUser = cloudReady ? CLOUD.getCurrentUser() : null;
      body.innerHTML = `
        ${incomingDuel ? `
          <div class="duel-banner">
            <div style="font-weight:800;color:#9a3412;font-size:0.96rem">⚔️ LỜI THÁCH ĐẤU TỪ ${escapeHtml(incomingDuel.creatorName || 'MỘT BẠN HỌC')}!</div>
            <div style="font-size:0.84rem;color:#7c2d12;margin-top:4px">
              Đề mã <strong>#${escapeHtml(incomingDuel.seed)}</strong> • <strong>${incomingDuel.count} câu</strong>
              ${incomingDuel.creatorScore !== null ? ` • Mục tiêu vượt qua: <strong>${incomingDuel.creatorScore}/${incomingDuel.creatorTotal || incomingDuel.count}</strong> (${formatClock(incomingDuel.creatorSec || 0)})` : ''}
            </div>
          </div>
        ` : ''}
        ${cloudReady && (admCfg.requireAuth || curCloudUser) ? `
          <div class="section-box" style="background:#eff6ff;border-color:#93c5fd;margin-bottom:10px">
            ${curCloudUser ? `
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
                <div>✅ Đã đăng nhập: <strong>${escapeHtml(curCloudUser.displayName || curCloudUser.email)}</strong></div>
                <button type="button" id="btn-entry-signout" class="small-btn">Đăng xuất</button>
              </div>
            ` : `
              <strong style="display:block;margin-bottom:6px">🔑 Đăng nhập / Đăng ký tài khoản (đồng bộ thống kê)</strong>
              <button type="button" id="btn-entry-google" class="ctrl-btn export-primary" style="width:100%;justify-content:center;margin-bottom:8px">
                🌐 Đăng nhập bằng Tài khoản Google
              </button>
              <div style="display:grid;gap:6px">
                <input id="entry-auth-name" type="text" class="practice-input" placeholder="Họ tên / Nickname (khi đăng ký mới)..." />
                <div class="practice-input-row">
                  <input id="entry-auth-email" type="email" class="practice-input" placeholder="Email..." />
                  <input id="entry-auth-pass" type="password" class="practice-input" placeholder="Mật khẩu (>=6 ký tự)..." />
                </div>
                <div style="display:flex;gap:8px;flex-wrap:wrap">
                  <button type="button" id="btn-entry-email-login" class="small-btn primary-outline">Đăng nhập Email</button>
                  <button type="button" id="btn-entry-email-reg" class="small-btn">Đăng ký tài khoản mới</button>
                </div>
              </div>
              <div id="entry-cloud-err" class="feedback-box error hidden" style="margin-top:6px"></div>
            `}
          </div>
        ` : ''}

        ${lastNamed && !mustLogin ? `
          <div class="entry-returning-card" style="padding:10px;margin-bottom:8px">
            <div style="font-size:0.9rem;font-weight:800;color:#14532d">👋 Quay lại với <strong>${escapeHtml(lastNamed.displayName)}</strong> (${lastNamed.rank.icon} Lv.${lastNamed.rank.level} • ${lastNamed.xp} XP)</div>
            <button type="button" id="btn-entry-continue" class="ctrl-btn export-primary" style="width:100%;justify-content:center;margin-top:6px;min-height:38px">
              🚀 Tiếp tục học ngay
            </button>
            ${allNamed.length > 1 ? `
              <div class="entry-saved-chips" style="margin-top:6px">
                ${allNamed.filter(p => p.id !== lastNamed.id).slice(0, 4).map(p => `
                  <button type="button" class="small-btn" style="min-height:30px;padding:2px 8px;font-size:0.78rem" data-entry-pick="${escapeHtml(p.id)}">${p.rank.icon} ${escapeHtml(p.displayName)}</button>
                `).join('')}
              </div>
            ` : ''}
          </div>
        ` : ''}

        <div class="section-box" style="padding:10px;margin-bottom:8px">
          <strong style="font-size:0.86rem">${lastNamed ? 'Hoặc tên học sinh khác:' : '🏷️ Tên / Nickname học sinh:'}</strong>
          <div class="entry-name-row" style="margin-top:6px">
            <input id="entry-name-input" type="text" class="practice-input" maxlength="32" placeholder="VD: Minh Anh 12A1..." autocomplete="off" />
            <button type="button" id="btn-entry-start-new" class="small-btn primary-outline">💾 Vào học</button>
          </div>
          <div style="display:flex;align-items:center;gap:6px;margin-top:7px;flex-wrap:wrap">
            <span style="font-size:0.78rem;font-weight:700;color:#334155">Khối lớp:</span>
            ${[10, 11, 12].map(g => {
              const curG = STUDENT && STUDENT.getGrade ? STUDENT.getGrade() : 12;
              return `<button type="button" class="small-btn ${curG === g ? 'primary-outline' : ''}" data-entry-grade="${g}" style="min-height:28px;padding:2px 10px;font-size:0.78rem;font-weight:${curG === g ? '800' : '600'}">Khối ${g}</button>`;
            }).join('')}
          </div>
          <div id="entry-err-box" class="feedback-box error hidden" style="margin-top:6px"></div>
        </div>

        <div style="margin-top:6px">
          <strong style="font-size:0.84rem">Chế độ bắt đầu (Học sinh):</strong>
          <div class="entry-mode-grid">
            <button type="button" class="entry-mode-card ${chosenStartMode === 'practice' ? 'active' : ''}" data-entry-mode="practice">
              <div style="font-weight:800;font-size:0.86rem">📘 Luyện tập</div>
              <div class="entry-mode-desc" style="font-size:0.76rem;color:#475569;margin-top:2px">Chọn chuyên đề, gợi ý &amp; đáp án từng bước.</div>
            </button>
            <button type="button" class="entry-mode-card ${chosenStartMode === 'challenge' ? 'active' : ''}" data-entry-mode="challenge">
              <div style="font-weight:800;font-size:0.86rem">⏱️ Thử thách</div>
              <div class="entry-mode-desc" style="font-size:0.76rem;color:#475569;margin-top:2px">Thi tính giờ, Top 10 &amp; thách đấu mã đề.</div>
            </button>
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-top:6px;padding-top:8px;border-top:1px solid var(--border)">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
            ${mustLogin ? '<span style="font-size:0.78rem;color:#b45309">⚠️ Yêu cầu đăng nhập Google / Email.</span>' : '<button type="button" id="btn-entry-guest" class="link-btn" style="font-size:0.84rem">Vào nhanh (Khách)</button>'}
            <label class="toggle-chip" style="color:#475569;font-size:0.78rem;padding:2px 6px">
              <input type="checkbox" id="chk-entry-tour" />
              <span>🧭 Hướng dẫn nhanh</span>
            </label>
          </div>
          <button type="button" id="btn-entry-teacher" class="small-btn accent-outline" style="min-height:36px">👩‍🏫 Tôi là Giáo viên</button>
        </div>
      `;

      const finishAsStudent = () => {
        const wantTour = $('chk-entry-tour') && $('chk-entry-tour').checked;
        renderStudentPill();
        setUserRole('student');
        if (incomingDuel && !state.challenge.duel) {
          applyIncomingDuel(incomingDuel);
          state.pendingDuel = null;
        }
        setAppMode(chosenStartMode);
        if (chosenStartMode === 'practice' && state.pendingTopicId && TOPICS && TOPICS.isReady(state.pendingTopicId)) {
          const targetTopic = state.pendingTopicId;
          state.pendingTopicId = '';
          openTopic(targetTopic);
        }
        modal.classList.add('hidden');
        syncLeaderboardSilent();
        if (wantTour) {
          setTimeout(() => openOnboardingTour(), 180);
        }
      };

      body.querySelectorAll('[data-entry-grade]').forEach(btn => {
        btn.onclick = () => {
          const g = Number(btn.dataset.entryGrade) || 12;
          if (STUDENT && STUDENT.setGrade) STUDENT.setGrade(g);
          body.querySelectorAll('[data-entry-grade]').forEach(b => {
            const act = Number(b.dataset.entryGrade) === g;
            b.classList.toggle('primary-outline', act);
            b.style.fontWeight = act ? '800' : '600';
          });
        };
      });
      if ($('entry-name-input') && STUDENT && STUDENT.inferGradeFromName) {
        $('entry-name-input').addEventListener('input', e => {
          const inf = STUDENT.inferGradeFromName(e.target.value);
          if (inf) {
            STUDENT.setGrade(inf);
            body.querySelectorAll('[data-entry-grade]').forEach(b => {
              const act = Number(b.dataset.entryGrade) === inf;
              b.classList.toggle('primary-outline', act);
              b.style.fontWeight = act ? '800' : '600';
            });
          }
        });
      }

      const handleEntrySignedInUser = async (user, fallbackName) => {
        if (CLOUD && user) {
          const rec = await CLOUD.getTeacherAccountRecord(user, true);
          const tState = CLOUD.evaluateTeacherAccountState(rec, user);
          if (tState.exists && tState.canUseTeacherTools) {
            try { sessionStorage.removeItem('sh12_manual_stu_preview'); } catch (e) {}
            state.isVerifiedTeacherSession = true;
            setUserRole('teacher', { autoActivateTeacherMode: true });
            modal.classList.add('hidden');
            return;
          }
          await CLOUD.restoreStudentProgressForUser(user);
        }
        STUDENT.saveNickname(fallbackName || user.displayName || (user.email ? user.email.split('@')[0] : 'Học sinh'));
        finishAsStudent();
      };

      if ($('btn-entry-google') && CLOUD) {
        $('btn-entry-google').onclick = async () => {
          const res = await CLOUD.signInWithGoogle();
          if (res.ok && res.user) {
            await handleEntrySignedInUser(res.user, res.user.displayName || res.user.email.split('@')[0]);
          } else if (!res.ok) {
            const err = $('entry-cloud-err');
            err.textContent = `❌ ${res.error}`;
            err.classList.remove('hidden');
          }
        };
      }
      if ($('btn-entry-email-reg') && CLOUD) {
        $('btn-entry-email-reg').onclick = async () => {
          const nm = $('entry-auth-name').value.trim();
          const em = $('entry-auth-email').value.trim();
          const pw = $('entry-auth-pass').value;
          const res = await CLOUD.registerWithEmail(em, pw, nm);
          if (res.ok && res.user) {
            await handleEntrySignedInUser(res.user, nm || em.split('@')[0]);
          } else {
            const err = $('entry-cloud-err');
            err.textContent = `❌ ${res.error}`;
            err.classList.remove('hidden');
          }
        };
      }
      if ($('btn-entry-email-login') && CLOUD) {
        $('btn-entry-email-login').onclick = async () => {
          const em = $('entry-auth-email').value.trim();
          const pw = $('entry-auth-pass').value;
          const res = await CLOUD.signInWithEmail(em, pw);
          if (res.ok && res.user) {
            await handleEntrySignedInUser(res.user, res.user.displayName || em.split('@')[0]);
          } else {
            const err = $('entry-cloud-err');
            err.textContent = `❌ ${res.error}`;
            err.classList.remove('hidden');
          }
        };
      }
      if ($('btn-entry-signout') && CLOUD) {
        $('btn-entry-signout').onclick = async () => {
          await CLOUD.signOut();
          renderEntryBody();
        };
      }

      body.querySelectorAll('[data-entry-mode]').forEach(btn => {
        btn.onclick = () => {
          chosenStartMode = btn.dataset.entryMode;
          body.querySelectorAll('[data-entry-mode]').forEach(b => b.classList.toggle('active', b === btn));
        };
      });

      if ($('btn-entry-continue') && lastNamed) {
        $('btn-entry-continue').onclick = () => {
          STUDENT.selectProfileById(lastNamed.id);
          finishAsStudent();
        };
      }

      body.querySelectorAll('[data-entry-pick]').forEach(btn => {
        btn.onclick = () => {
          STUDENT.selectProfileById(btn.dataset.entryPick);
          finishAsStudent();
        };
      });

      const submitNewName = () => {
        const val = $('entry-name-input').value;
        const res = STUDENT.switchOrCreateStudent(val);
        if (!res.ok) {
          const err = $('entry-err-box');
          err.textContent = `❌ ${res.error}`;
          err.classList.remove('hidden');
          return;
        }
        finishAsStudent();
      };

      $('btn-entry-start-new').onclick = submitNewName;
      $('entry-name-input').addEventListener('keydown', e => {
        if (e.key === 'Enter') { e.preventDefault(); submitNewName(); }
      });

      if ($('btn-entry-guest')) {
        $('btn-entry-guest').onclick = () => finishAsStudent();
      }

      $('btn-entry-teacher').onclick = () => {
        modal.classList.add('hidden');
        try { sessionStorage.removeItem('sh12_manual_stu_preview'); } catch (e) {}
        ensureTeacherGate(() => setUserRole('teacher', { autoActivateTeacherMode: true }));
      };
    };

    renderEntryBody();
    modal.classList.remove('hidden');
  }

  /* ================= GUIDE & ONBOARDING TOUR ================= */
  function openGuideModal() {
    const modal = $('guide-modal');
    const titleEl = $('guide-title');
    const body = $('guide-modal-body');
    if (!modal || !body) return;

    const mod = state.activeTopicId !== 'home' && TOPICS ? TOPICS.get(state.activeTopicId) : null;
    if (mod && typeof mod.getGuideHtml === 'function') {
      if (titleEl) titleEl.textContent = `📖 Quy ước & Hướng dẫn — ${mod.title}`;
      body.innerHTML = mod.getGuideHtml();
    } else {
      if (titleEl) titleEl.textContent = '📖 Quy ước & Hướng dẫn Sinhhocthuvi-KNTT';
      body.innerHTML = `
        <ul class="guide-list">
          <li><strong>🏠 Trang Tổng quan & Thanh chuyên đề:</strong> Chứa lộ trình 6 chuyên đề Sinh học 12 (KNTT). Hiện <strong>Chuyên đề Phả hệ</strong> đã sẵn sàng hoàn chỉnh với 40 sơ đồ tương tác.</li>
          <li><strong>🩺 Quy ước Phả hệ chuẩn:</strong> Hình vuông (□) là Nam, hình tròn (○) là Nữ; tô màu đỏ là bị bệnh; hình thoi (◇) là Con dự kiến; số La Mã chỉ thế hệ (I, II, III).</li>
          <li><strong>⏱️ Thử thách & ⚔️ Thách đấu:</strong> Mỗi người làm bài theo cùng mã đề (<code>seed</code>) để so điểm & thời gian qua link/QR và ghi danh lên <strong>Top 10 Hôm nay</strong>.</li>
          <li><strong>🏅 12 Danh hiệu Sinh học 12:</strong> Làm đúng bài tập và thử thách để tích lũy XP từ Lv.1 🌱 đến Lv.12 🏆 Thủ khoa Sinh học 12.</li>
        </ul>
      `;
    }
    modal.classList.remove('hidden');
  }

  function clearTourFocus() {
    document.querySelectorAll('.tour-focus').forEach(el => el.classList.remove('tour-focus'));
  }

  function openOnboardingTour() {
    const overlay = $('tour-modal');
    const card = $('tour-card');
    if (!overlay || !card) return;

    if (state.appMode !== 'practice') setAppMode('practice');

    const steps = [
      {
        title: '1. Trang Tổng quan & Thanh chọn Chuyên đề',
        desc: 'Thanh phía trên hiển thị <strong>6 chuyên đề Sinh học 12 (KNTT)</strong>. Bạn có thể chuyển nhanh giữa Trang Tổng quan và Chuyên đề đang mở bất kỳ lúc nào.',
        selector: '#topic-bar'
      },
      {
        title: '2. Tương tác trực quan theo từng chuyên đề',
        desc: 'Vào <strong>Chuyên đề Phả hệ</strong> để trải nghiệm 40 sơ đồ tương tác: xác định quy luật, chạm vào từng cá thể (□/○/◇) để suy luận kiểu gene và tính xác suất.',
        selector: state.activeTopicId === 'home' ? '#hub-dashboard' : '#topic-mount'
      },
      {
        title: '3. Thi Thử thách, Top 10 & Thách đấu bạn bè',
        desc: 'Bật <strong>⏱️ Thử thách</strong> để làm bài kiểm tra tính giờ, xem <strong>🏆 Top 10 Hôm nay / Tổng XP</strong> hoặc tạo link/QR ⚔️ Thách đấu cùng một đề với bạn bè.',
        selector: '#student-mode-switch'
      },
      {
        title: '4. Tích lũy XP & Chinh phục 12 Danh hiệu',
        desc: 'Mỗi câu trả lời đúng sẽ cộng điểm XP giúp bạn thăng cấp qua <strong>12 danh hiệu Sinh học 12</strong>! Nhấp vào thẻ Nickname trên đầu trang để xem tiến độ.',
        selector: '#btn-student-profile'
      }
    ];

    let stepIdx = 0;

    const renderStep = () => {
      clearTourFocus();
      const s = steps[stepIdx];
      const target = document.querySelector(s.selector);
      if (target) {
        target.classList.add('tour-focus');
        try { target.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
      }

      card.innerHTML = `
        <div class="section-title-row" style="margin-bottom:8px">
          <span class="badge purple">Hướng dẫn ${stepIdx + 1}/${steps.length}</span>
          <button type="button" id="btn-tour-skip" class="link-btn">✕ Đóng</button>
        </div>
        <h3 id="tour-step-title" style="margin:0 0 8px;font-size:1.08rem">${s.title}</h3>
        <p style="margin:0 0 14px;font-size:0.92rem;color:#334155;line-height:1.5">${s.desc}</p>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
          <div class="tour-dots">
            ${steps.map((_, i) => `<span class="tour-dot ${i === stepIdx ? 'active' : ''}"></span>`).join('')}
          </div>
          <div style="display:flex;gap:8px">
            ${stepIdx > 0 ? '<button type="button" id="btn-tour-prev" class="small-btn">← Trước</button>' : ''}
            <button type="button" id="btn-tour-next" class="ctrl-btn export-primary" style="min-height:36px">
              ${stepIdx === steps.length - 1 ? '✅ Hoàn tất & Bắt đầu' : 'Tiếp theo →'}
            </button>
          </div>
        </div>
      `;

      const closeTour = () => {
        clearTourFocus();
        overlay.classList.add('hidden');
      };

      $('btn-tour-skip').onclick = closeTour;
      if ($('btn-tour-prev')) {
        $('btn-tour-prev').onclick = () => { stepIdx -= 1; renderStep(); };
      }
      $('btn-tour-next').onclick = () => {
        if (stepIdx < steps.length - 1) { stepIdx += 1; renderStep(); }
        else closeTour();
      };
    };

    overlay.classList.remove('hidden');
    renderStep();
  }

  /* ================= TOP CONTROLS & BOOTSTRAP ================= */
  function bindTopControls() {
    if ($('brand-home-trigger')) {
      $('brand-home-trigger').addEventListener('click', () => {
        closeMobileMenus();
        openHomeDashboard();
      });
      $('brand-home-trigger').addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openHomeDashboard(); }
      });
    }

    if ($('btn-sidebar-toggle')) {
      $('btn-sidebar-toggle').addEventListener('click', toggleSidebar);
    }
    if ($('sidebar-backdrop')) {
      $('sidebar-backdrop').addEventListener('click', closeMobileSidebar);
    }
    document.querySelectorAll('#global-grade-switch [data-global-grade]').forEach(btn => {
      btn.addEventListener('click', () => setActiveGrade(btn.dataset.globalGrade));
    });
    initQuickSearch();

    if ($('btn-nav-toggle') && $('topbar-menu')) {
      $('btn-nav-toggle').addEventListener('click', e => {
        e.stopPropagation();
        const menu = $('topbar-menu');
        const isOpen = menu.classList.toggle('open');
        $('btn-nav-toggle').setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
      $('topbar-menu').querySelectorAll('button').forEach(btn => {
        if (btn.id === 'btn-admin-more') return;
        btn.addEventListener('click', () => {
          $('topbar-menu').classList.remove('open');
          $('btn-nav-toggle').setAttribute('aria-expanded', 'false');
        });
      });
      document.addEventListener('click', e => {
        if (!e.target.closest('.v2-util-wrap') && !e.target.closest('.theme-picker-popover')) {
          $('topbar-menu').classList.remove('open');
          $('btn-nav-toggle').setAttribute('aria-expanded', 'false');
        }
      });
    }
    if ($('btn-sound-toggle-menu')) {
      $('btn-sound-toggle-menu').addEventListener('click', () => {
        if ($('btn-sound-toggle')) $('btn-sound-toggle').click();
      });
    }

    if ($('btn-topic-toggle') && $('topic-tabs')) {
      $('btn-topic-toggle').addEventListener('click', () => {
        const tabs = $('topic-tabs');
        const isOpen = tabs.classList.toggle('open');
        $('btn-topic-toggle').setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
    }

    document.querySelectorAll('[data-appmode]').forEach(btn => {
      btn.addEventListener('click', () => setAppMode(btn.dataset.appmode));
    });

    if ($('btn-sound-toggle')) {
      $('btn-sound-toggle').addEventListener('click', () => {
        state.soundEnabled = !state.soundEnabled;
        updateSoundUI();
        if (state.soundEnabled) playAnswerEffect(true, $('btn-sound-toggle'));
      });
    }

    if ($('btn-switch-role')) {
      $('btn-switch-role').addEventListener('click', () => {
        if (state.userRole === 'teacher') {
          try { sessionStorage.setItem('sh12_manual_stu_preview', '1'); } catch (e) {}
          setUserRole('student');
        } else {
          try { sessionStorage.removeItem('sh12_manual_stu_preview'); } catch (e) {}
          ensureTeacherGate(() => setUserRole('teacher', { autoActivateTeacherMode: true }));
        }
      });
    }

    if ($('btn-admin-more') && $('admin-more-menu')) {
      const moreBtn = $('btn-admin-more');
      const moreMenu = $('admin-more-menu');
      const closeMoreMenu = () => {
        moreMenu.classList.add('hidden');
        moreBtn.setAttribute('aria-expanded', 'false');
      };
      moreBtn.addEventListener('click', e => {
        e.stopPropagation();
        const isOpen = !moreMenu.classList.contains('hidden');
        moreMenu.classList.toggle('hidden', isOpen);
        moreBtn.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
      });
      if ($('btn-admin-more-tour')) {
        $('btn-admin-more-tour').addEventListener('click', () => { closeMoreMenu(); openOnboardingTour(); });
      }
      if ($('btn-admin-more-guide')) {
        $('btn-admin-more-guide').addEventListener('click', () => { closeMoreMenu(); openGuideModal(); });
      }
      document.addEventListener('click', e => {
        if (!$('admin-more-wrap') || !e.target.closest('#admin-more-wrap')) closeMoreMenu();
      });
    }

    if ($('btn-fullscreen')) {
      $('btn-fullscreen').addEventListener('click', () => {
        const docEl = document.documentElement;
        const isNativeFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
        if (!isNativeFs && !state.fullscreenActive) {
          state.fullscreenActive = true;
          updateFullscreenUI();
          try {
            if (docEl.requestFullscreen) {
              const p = docEl.requestFullscreen();
              if (p && typeof p.catch === 'function') p.catch(() => {});
            } else if (docEl.webkitRequestFullscreen) {
              docEl.webkitRequestFullscreen();
            }
          } catch (err) {}
        } else {
          state.fullscreenActive = false;
          updateFullscreenUI();
          try {
            if (document.fullscreenElement && document.exitFullscreen) {
              const p = document.exitFullscreen();
              if (p && typeof p.catch === 'function') p.catch(() => {});
            } else if (document.webkitFullscreenElement && document.webkitExitFullscreen) {
              document.webkitExitFullscreen();
            }
          } catch (err) {}
        }
      });
    }

    document.addEventListener('fullscreenchange', () => {
      state.fullscreenActive = Boolean(document.fullscreenElement);
      updateFullscreenUI();
    });

    if ($('btn-projector')) {
      $('btn-projector').addEventListener('click', () => {
        state.projectorMode = !state.projectorMode;
        document.body.classList.toggle('projector-mode', state.projectorMode);
        $('btn-projector').classList.toggle('active', state.projectorMode);
      });
    }

    function applyTeacherToggle() {
      state.teacherMode = !state.teacherMode;
      $('btn-teacher').classList.toggle('active', state.teacherMode);
      if (mountedTopicId && TOPICS) {
        const mod = TOPICS.get(mountedTopicId);
        if (mod && typeof mod.onShellStateChange === 'function') {
          mod.onShellStateChange(createTopicContext());
        }
      }
    }

    if ($('btn-teacher')) {
      $('btn-teacher').addEventListener('click', () => {
        if (state.teacherMode) {
          applyTeacherToggle();
          return;
        }
        ensureTeacherGate(applyTeacherToggle);
      });
    }

    if ($('btn-teacher-local-pin')) {
      $('btn-teacher-local-pin').addEventListener('click', () => ensureTeacherGate(openTeacherLocalPinSetupModal));
    }
    if ($('btn-teacher-portal')) {
      $('btn-teacher-portal').addEventListener('click', () => ensureTeacherGate(openTeacherPortalModal));
    }
    if ($('btn-classroom-tools')) {
      $('btn-classroom-tools').addEventListener('click', () => ensureTeacherGate(() => {
        if (window.APP_CLASSROOM_TOOLS) window.APP_CLASSROOM_TOOLS.open();
      }));
    }
    if (window.APP_THEMES && window.APP_THEMES.init) {
      window.APP_THEMES.init();
    }
    if ($('btn-lesson-planner')) {
      $('btn-lesson-planner').addEventListener('click', () => ensureTeacherGate(() => {
        if (window.APP_LESSON_PLANNER) window.APP_LESSON_PLANNER.open();
      }));
    }
    if ($('btn-teacher-account')) {
      $('btn-teacher-account').addEventListener('click', () => ensureTeacherGate(openTeacherAccountModal));
    }

    if ($('btn-admin')) {
      $('btn-admin').addEventListener('click', () => ensureAdminGate(openAdminModal));
    }
    if ($('btn-admin-edit-labels')) {
      $('btn-admin-edit-labels').addEventListener('click', () => ensureAdminGate(() => toggleLabelEditMode()));
    }

    if ($('btn-export')) {
      $('btn-export').addEventListener('click', () => {
        if (EXPORT) EXPORT.openModal(state.activeTopicId);
      });
    }

    if ($('btn-tour')) $('btn-tour').addEventListener('click', openOnboardingTour);
    if ($('btn-leaderboard')) $('btn-leaderboard').addEventListener('click', openLeaderboardModal);
    if ($('btn-share')) $('btn-share').addEventListener('click', () => openShareModal(null));

    if ($('btn-guide')) $('btn-guide').addEventListener('click', openGuideModal);
    if ($('btn-close-guide')) $('btn-close-guide').addEventListener('click', () => $('guide-modal').classList.add('hidden'));
    if ($('guide-modal')) {
      $('guide-modal').addEventListener('click', e => {
        if (e.target === $('guide-modal')) $('guide-modal').classList.add('hidden');
      });
    }

    if ($('btn-close-upcoming')) {
      $('btn-close-upcoming').addEventListener('click', () => $('upcoming-topic-modal').classList.add('hidden'));
    }
    if ($('upcoming-topic-modal')) {
      $('upcoming-topic-modal').addEventListener('click', e => {
        if (e.target === $('upcoming-topic-modal')) $('upcoming-topic-modal').classList.add('hidden');
      });
    }

    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      ['pin-modal', 'teacher-pin-modal', 'teacher-portal-modal', 'teacher-auth-modal', 'admin-modal', 'export-modal', 'guide-modal', 'upcoming-topic-modal', 'leaderboard-modal', 'share-modal', 'student-modal'].forEach(id => {
        const el = $(id);
        if (el && !el.classList.contains('hidden')) el.classList.add('hidden');
      });
      if (state.fullscreenActive && !document.fullscreenElement) {
        state.fullscreenActive = false;
        updateFullscreenUI();
      }
    });
  }

  /* ================= SCROLL-TO-TOP & MOBILE AUTO DESCRIPTION COLLAPSER ================= */
  function initScrollTopButton() {
    if ($('btn-scroll-top')) return;
    const btn = document.createElement('button');
    btn.id = 'btn-scroll-top';
    btn.type = 'button';
    btn.className = 'btn-scroll-top';
    btn.title = 'Quay về đầu trang';
    btn.setAttribute('aria-label', 'Quay về đầu trang');
    btn.textContent = '▲';
    btn.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
    document.body.appendChild(btn);
    const syncVis = () => btn.classList.toggle('visible', window.scrollY > 260);
    window.addEventListener('scroll', syncVis, { passive: true });
    syncVis();
  }

  function enhanceMobileDescriptions(rootEl) {
    const scope = rootEl || $('topic-mount');
    if (!scope || !scope.querySelectorAll) return;
    const selectors = [
      '.topic-hero > p',
      '.title-row + p.helper-text',
      '.title-row + div.helper-text',
      '.section-title-row p.helper-text',
      '.section-title-row div.helper-text',
      '.card-head p.helper-text',
      '.card-header p.helper-text',
      '.hk1-tab-panel .section-box > p.helper-text',
      '.panel-head p.helper-text',
      '.section-box > h3 + p.helper-text',
      'strong + div.helper-text'
    ];
    const nodes = scope.querySelectorAll(selectors.join(','));
    nodes.forEach(p => {
      if (p.dataset.mobDescInit === '1') return;
      if (p.classList.contains('mobile-collapsible-desc') || p.classList.contains('keep-visible')) return;
      if (p.closest('.feedback-box') || p.closest('.modal') || p.closest('.hk1-q-card')) return;
      const text = (p.textContent || '').replace(/\s+/g, ' ').trim();
      if (text.length < 55) return;
      p.dataset.mobDescInit = '1';
      p.classList.add('mobile-collapsible-desc');

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mobile-desc-toggle';
      btn.setAttribute('aria-expanded', 'false');
      btn.textContent = 'ℹ️ Mô tả';
      btn.style.margin = '2px 0 4px';
      btn.onclick = e => {
        e.stopPropagation();
        const isOpen = p.classList.toggle('open');
        btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        btn.textContent = isOpen ? 'ℹ️ Ẩn mô tả' : 'ℹ️ Mô tả';
      };

      const prev = p.previousElementSibling;
      if (prev && /^H[1-5]$/.test(prev.tagName)) {
        prev.insertAdjacentElement('afterend', btn);
      } else {
        p.insertAdjacentElement('beforebegin', btn);
      }
    });
  }

  function initAutoMobileDescriptions() {
    const mountEl = $('topic-mount');
    if (!mountEl || typeof MutationObserver === 'undefined') return;
    let timer = null;
    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(() => enhanceMobileDescriptions(mountEl), 60);
    };
    const obs = new MutationObserver(schedule);
    obs.observe(mountEl, { childList: true, subtree: true });
    schedule();
  }

  function init() {
    if (CLOUD) {
      CLOUD.onAuthChange(async user => {
        if (user) {
          const rec = await CLOUD.getTeacherAccountRecord(user, true);
          const tState = CLOUD.evaluateTeacherAccountState(rec, user);
          const manualPreview = isManualStudentPreview();
          if (tState.exists && tState.canUseTeacherTools) {
            state.isVerifiedTeacherSession = true;
            if (!manualPreview && !state.pendingDuel && !state.pendingSetId) {
              setUserRole('teacher', { autoActivateTeacherMode: true });
              const em = $('entry-modal');
              if (em && !em.classList.contains('hidden')) em.classList.add('hidden');
              if (state.pendingTopicId && TOPICS && TOPICS.isReady(state.pendingTopicId)) {
                const targetTopic = state.pendingTopicId;
                state.pendingTopicId = '';
                openTopic(targetTopic);
              }
            } else {
              document.body.classList.toggle('teacher-preview-active', state.userRole === 'student' && manualPreview);
            }
          } else {
            state.isVerifiedTeacherSession = false;
            await CLOUD.restoreStudentProgressForUser(user);
            if (STUDENT) renderStudentPill();
          }
        } else {
          state.isVerifiedTeacherSession = false;
          document.body.classList.remove('teacher-preview-active');
        }
        document.body.classList.toggle('role-admin', state.userRole === 'teacher' && CLOUD.isSuperAdmin());
        if (window.APP_POCKET_BOOK && typeof window.APP_POCKET_BOOK.enforceAccess === 'function') {
          window.APP_POCKET_BOOK.enforceAccess();
        }
        renderStudentPill();
        applyPlatformLabels();
        if (state.activeTopicId === 'home') renderHubDashboard();
        renderTeacherRefBanner();
      });
      state.pendingDuel = CLOUD.parseDuelFromUrl(window.location.search);
    }
    try {
      const sp = new URLSearchParams(window.location.search);
      state.pendingSetId = sp.get('set') || '';
      state.pendingTopicId = sp.get('tpc') || (state.pendingSetId ? 'review-hk1' : '');
      const urlG = Number(sp.get('grade'));
      if (urlG === 10 || urlG === 11 || urlG === 12) {
        if (STUDENT && STUDENT.setGrade) STUDENT.setGrade(urlG);
      }
    } catch (e) {}
    if (ANALYTICS) ANALYTICS.initSession();
    renderTeacherRefBanner();
    bindTopControls();
    bindStudentModal();
    bindAdminAndPinModals();
    applyPlatformLabels();
    if (EXPORT) EXPORT.bindEvents(() => ({ activeTopicId: state.activeTopicId }));
    setUserRole('student');
    syncGlobalGradeSwitchUI();
    openHomeDashboard();
    updateSoundUI();
    renderStudentPill();
    renderFooter();
    initScrollTopButton();
    initAutoMobileDescriptions();
    if ($('mobile-menu-version') && window.__APP_BUILD_VERSION__) {
      $('mobile-menu-version').textContent = `Phiên bản v${window.__APP_BUILD_VERSION__}`;
    }
    openEntryModal();
  }

  /* ================= ADMIN UI FEATURE LABEL CUSTOMIZER ================= */
  const BASE_UI_LABELS = {
    brand_title: 'Sinhhocthuvi-KNTT',
    brand_subtitle: 'Sinh học 12 • Kết nối tri thức với cuộc sống • Nền tảng tương tác đa chuyên đề',
    hub_hero_badge: '📚 Sinh học 12 • Bộ sách Kết nối tri thức với cuộc sống',
    hub_hero_greeting: 'Xin chào, {ten}! Sẵn sàng chinh phục Sinh học 12?',
    hub_hero_desc: 'Nền tảng mô hình tương tác, suy luận trực quan, thi thử tính giờ chuẩn TN THPT 2025 và thách đấu cùng bạn bè theo mã đề đồng bộ.',
    hub_btn_pedigree: '🩺 Phả hệ (40)',
    hub_btn_hk1: '📝 Ôn cuối kỳ I',
    hub_btn_challenge: '⏱️ Thử thách',
    hub_btn_top10: '🏆 Top 10',
    hub_roadmap_title: '🗺️ Lộ trình 6 Chuyên đề Sinh học 12 (KNTT)',
    hub_roadmap_sub: 'Bám sát cấu trúc SGK Kết nối tri thức • Đồng bộ câu hỏi 2 chiều với Sách đúc túi.',
    hub_feed_title: '📌 Đề thi thử & Luyện tập từ Giáo viên',
    hub_feed_desc: 'Chọn đúng khối lớp để làm đề thầy/cô giao. Đề của lớp mình luôn hiển thị trên cùng.',
    hub_topic_open_btn: '🚀 Mở chuyên đề ngay',
    hub_topic_soon_btn: '👀 Xem lộ trình dự kiến',
    mode_practice: 'Luyện tập',
    mode_challenge: 'Thử thách',
    ctrl_sound: 'Âm thanh',
    ctrl_fullscreen: 'Toàn màn hình',
    ctrl_projector: 'Trình chiếu',
    ctrl_teacher: 'Hiện/Ẩn đáp án',
    ctrl_export: 'Xuất Word/PDF',
    ctrl_portal: 'Chia sẻ',
    ctrl_account: 'Thông tin tài khoản',
    ctrl_tour: 'Hướng dẫn',
    ctrl_guide: 'Quy ước',
    ctrl_leaderboard: 'Top 10',
    ctrl_share: 'Chia sẻ',
    hk1_exam: '1. Thi thử',
    hk1_practice: '2. Luyện theo dạng',
    hk1_curated: '3. Đề sưu tầm',
    hk1_studio: '4. Tạo đề AI (Word/PDF)',
    hk1_library: '5. Kho đề & Nguồn chung',
    hk1_pool_basic_title: '🌐 Kho Dùng Chung Cơ Bản (Miễn phí • Biết, Hiểu & ~40% Vận dụng)',
    hk1_pool_basic_desc: 'Phù hợp cho mọi Giáo viên, Học sinh & Khách tự do trên toàn hệ thống.',
    hk1_pool_vip_title: '👑 Kho Tài Nguyên Cấp Cao (Chuyên sâu VD/VDC)',
    hk1_pool_vip_desc: 'Gồm các câu hỏi Vận dụng cao & bộ đề tuyển chọn tinh túy nhất (cần Admin duyệt theo năm hoặc đổi 1:1 từ kho riêng).',
    hk1_pool_exchange_btn: '🔄 Đổi câu 1:1 (Tài nguyên cấp cao)'
  };

  function formatHeroGreeting(tpl, stu) {
    const raw = String(tpl || BASE_UI_LABELS.hub_hero_greeting);
    const hasName = stu && !stu.isGuest && stu.nickname;
    if (hasName) return raw.replace(/\{ten\}/g, stu.nickname);
    return raw.replace(/,?\s*\{ten\}/g, '').replace(/\s+!/g, '!');
  }

  let labelEditMode = false;
  let editBannerEl = null;

  function getLabelDefaultCatalog() {
    const map = { ...BASE_UI_LABELS };
    const baseRoad = TOPICS && TOPICS.getDefaultRoadmap ? TOPICS.getDefaultRoadmap() : [];
    baseRoad.forEach(t => {
      map[`topic_${t.id}_title`] = t.title || '';
      map[`topic_${t.id}_short`] = t.shortTitle || t.title || '';
      map[`topic_${t.id}_unit`] = t.sgkUnit || '';
      map[`topic_${t.id}_summary`] = t.summary || '';
      if (typeof t.getProgressSummary === 'function') {
        try {
          const ps = t.getProgressSummary(STUDENT);
          if (ps && ps.label) map[`topic_${t.id}_prog`] = ps.label;
        } catch (e) {}
      }
    });
    return map;
  }

  function getPlatformUiLabels() {
    const pSet = CLOUD && CLOUD.getCachedPlatformSettings ? CLOUD.getCachedPlatformSettings() : {};
    return (pSet && pSet.uiLabels && typeof pSet.uiLabels === 'object') ? pSet.uiLabels : {};
  }

  function getUiLabel(key, fallback = '') {
    const ov = getPlatformUiLabels();
    if (ov[key]) return ov[key];
    const defaults = getLabelDefaultCatalog();
    return defaults[key] || fallback || '';
  }

  function applyPlatformLabels() {
    const ov = getPlatformUiLabels();
    if (TOPICS && typeof TOPICS.setLabelOverrides === 'function') {
      TOPICS.setLabelOverrides(ov);
    }
    document.querySelectorAll('[data-ui-label-key]').forEach(el => {
      const k = el.getAttribute('data-ui-label-key');
      if (!k || k.startsWith('topic_') || k.startsWith('hub_')) return;
      const val = getUiLabel(k);
      if (!val) return;
      const lblSpan = el.querySelector('.ui-lbl');
      if (lblSpan) lblSpan.textContent = val;
      else el.textContent = val;
    });
    renderTopicBar();
    if (window.APP_POCKET_BOOK && typeof window.APP_POCKET_BOOK.enforceAccess === 'function') {
      window.APP_POCKET_BOOK.enforceAccess();
    }
    if (state.activeTopicId === 'home') renderHubDashboard();
  }

  async function savePlatformUiLabels(newMap) {
    const defaults = getLabelDefaultCatalog();
    const clean = {};
    Object.entries(newMap || {}).forEach(([k, v]) => {
      const val = String(v || '').trim().slice(0, 320);
      if (val && val !== defaults[k]) clean[k] = val;
    });
    if (CLOUD && CLOUD.isReady() && CLOUD.isSuperAdmin()) {
      const res = await CLOUD.savePlatformSettings({ uiLabels: clean });
      if (!res.ok) return res;
      applyPlatformLabels();
      return { ok: true, syncedCloud: true };
    }
    try {
      const raw = localStorage.getItem('sh12_hub_platform_settings_v1');
      const cur = raw ? JSON.parse(raw) : {};
      cur.uiLabels = clean;
      localStorage.setItem('sh12_hub_platform_settings_v1', JSON.stringify(cur));
    } catch (e) {}
    applyPlatformLabels();
    return { ok: true, syncedCloud: false };
  }

  function openSingleLabelEditModal(key) {
    const defaults = getLabelDefaultCatalog();
    const isTopicPair = key.startsWith('topic_') && (key.endsWith('_short') || key.endsWith('_title'));
    const topicId = isTopicPair ? key.replace(/^topic_/, '').replace(/_(short|title)$/, '') : '';
    const titleKey = isTopicPair ? `topic_${topicId}_title` : key;
    const shortKey = isTopicPair ? `topic_${topicId}_short` : '';
    const curVal = getUiLabel(key);
    const defVal = defaults[key] || '';
    const useTextarea = !isTopicPair && (defVal.length > 65 || curVal.length > 65 || key.endsWith('_summary') || key === 'hub_hero_desc' || key === 'hub_roadmap_sub');
    const tipText = key === 'hub_hero_greeting'
      ? 'Mẹo: giữ biến <code>{ten}</code> để hệ thống tự thay bằng tên riêng của từng học sinh/giáo viên.'
      : (key === 'hub_roadmap_sub'
        ? 'Mẹo: giữ biến <code>{ready}</code> và <code>{total}</code> để tự đếm số chuyên đề đang mở.'
        : '');

    let modal = $('sh12-label-rename-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'sh12-label-rename-modal';
      modal.className = 'modal hidden';
      modal.innerHTML = '<div class="modal-card" style="max-width:500px"><div class="modal-header"><h3 style="margin:0">✏️ Chỉnh sửa nội dung hiển thị</h3><button type="button" id="btn-close-lbl-rename" class="small-btn">✕ Đóng</button></div><div class="modal-body" id="sh12-lbl-rename-body"></div></div>';
      document.body.appendChild(modal);
      modal.addEventListener('click', e => { if (e.target === modal) modal.classList.add('hidden'); });
    }
    const body = $('sh12-lbl-rename-body');
    body.innerHTML = `
      <div style="display:grid;gap:10px">
        ${isTopicPair ? `
          <label class="export-field">
            <span>Tên ngắn trên thanh menu (mặc định: <code>${escapeHtml(defaults[shortKey] || '')}</code>):</span>
            <input type="text" id="inp-lbl-short" class="practice-input" value="${escapeHtml(getUiLabel(shortKey))}" />
          </label>
          <label class="export-field">
            <span>Tên đầy đủ chuyên đề (mặc định: <code>${escapeHtml(defaults[titleKey] || '')}</code>):</span>
            <input type="text" id="inp-lbl-main" class="practice-input" value="${escapeHtml(getUiLabel(titleKey))}" />
          </label>
        ` : `
          <label class="export-field">
            <span>Nội dung hiển thị mới (mặc định: <code>${escapeHtml(defVal)}</code>):</span>
            ${useTextarea
              ? `<textarea id="inp-lbl-main" class="practice-input" rows="3" style="min-height:76px;resize:vertical">${escapeHtml(curVal)}</textarea>`
              : `<input type="text" id="inp-lbl-main" class="practice-input" value="${escapeHtml(curVal)}" />`}
          </label>
          ${tipText ? `<div class="helper-text" style="margin:0;font-size:0.8rem">${tipText}</div>` : ''}
        `}
        <div id="lbl-rename-fb" class="feedback-box hidden"></div>
        <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap">
          <button type="button" id="btn-lbl-reset-one" class="small-btn">↺ Mặc định</button>
          <button type="button" id="btn-lbl-save-one" class="ctrl-btn export-primary">💾 Lưu &amp; Đồng bộ</button>
        </div>
      </div>
    `;
    modal.classList.remove('hidden');
    $('btn-close-lbl-rename').onclick = () => modal.classList.add('hidden');

    const saveHandler = async isReset => {
      const next = { ...getPlatformUiLabels() };
      if (isReset) {
        delete next[titleKey];
        if (shortKey) delete next[shortKey];
      } else {
        const vMain = ($('inp-lbl-main') ? $('inp-lbl-main').value : '').trim();
        if (vMain) next[titleKey] = vMain;
        else delete next[titleKey];
        if (shortKey) {
          const vShort = ($('inp-lbl-short') ? $('inp-lbl-short').value : '').trim();
          if (vShort) next[shortKey] = vShort;
          else delete next[shortKey];
        }
      }
      const res = await savePlatformUiLabels(next);
      const fb = $('lbl-rename-fb');
      if (!res.ok) {
        fb.className = 'feedback-box error';
        fb.textContent = `❌ ${res.error || 'Lỗi lưu Cloud'}`;
        fb.classList.remove('hidden');
        return;
      }
      modal.classList.add('hidden');
      if ($('admin-tab-labels') && $('admin-tab-labels').classList.contains('active')) renderAdminLabelsTab();
    };
    $('btn-lbl-save-one').onclick = () => saveHandler(false);
    $('btn-lbl-reset-one').onclick = () => saveHandler(true);
    setTimeout(() => { if ($('inp-lbl-short')) $('inp-lbl-short').focus(); else if ($('inp-lbl-main')) $('inp-lbl-main').focus(); }, 30);
  }

  function toggleLabelEditMode(force) {
    if (!CLOUD || !CLOUD.isSuperAdmin()) return;
    labelEditMode = typeof force === 'boolean' ? force : !labelEditMode;
    document.body.classList.toggle('admin-label-edit-mode', labelEditMode);
    if ($('btn-admin-edit-labels')) $('btn-admin-edit-labels').classList.toggle('active', labelEditMode);
    if (labelEditMode) {
      if (!editBannerEl) {
        editBannerEl = document.createElement('div');
        editBannerEl.className = 'fx-admin-edit-banner';
        editBannerEl.innerHTML = '<span>✏️ Chạm vào nút, chuyên đề hoặc tab có viền xanh để đổi tên</span><button type="button" id="btn-fx-stop-edit-lbl" class="small-btn" style="background:#ef4444;color:#fff;border-color:#dc2626">✖️ Xong</button>';
        document.body.appendChild(editBannerEl);
        $('btn-fx-stop-edit-lbl').onclick = () => toggleLabelEditMode(false);
      }
      editBannerEl.classList.remove('hidden');
    } else if (editBannerEl) {
      editBannerEl.classList.add('hidden');
    }
  }

  function initAdminLabelManager() {
    document.addEventListener('click', e => {
      if (!labelEditMode) return;
      if (e.target.closest('#btn-admin-edit-labels') || e.target.closest('.fx-admin-edit-banner') || e.target.closest('#sh12-label-rename-modal') || e.target.closest('#admin-modal')) return;
      const target = e.target.closest('[data-ui-label-key]');
      if (!target) return;
      e.preventDefault();
      e.stopPropagation();
      openSingleLabelEditModal(target.getAttribute('data-ui-label-key'));
    }, true);
  }

  function renderAdminLabelsTab() {
    const wrap = $('admin-labels-content');
    if (!wrap) return;
    const defaults = getLabelDefaultCatalog();
    const baseRoad = TOPICS && TOPICS.getDefaultRoadmap ? TOPICS.getDefaultRoadmap() : [];
    const fieldsGroup = (title, items) => `
      <div class="section-box" style="margin-bottom:10px">
        <h4 style="margin:0 0 8px">${title}</h4>
        <div class="admin-form-grid">
          ${items.map(([k, desc]) => `
            <label class="export-field">
              <span>${escapeHtml(desc)} <em style="color:#64748b;font-weight:400">(Mặc định: ${escapeHtml(defaults[k] || '')})</em></span>
              <input type="text" class="practice-input" data-adm-lbl-inp="${escapeHtml(k)}" value="${escapeHtml(getUiLabel(k))}" placeholder="${escapeHtml(defaults[k] || '')}" />
            </label>
          `).join('')}
        </div>
      </div>
    `;
    wrap.innerHTML = `
      <div class="section-box" style="border-color:#0284c7;background:#f0f9ff;margin-bottom:10px">
        <div class="section-title-row">
          <div>
            <h3 style="margin:0">🏷️ Quản lý Tên tính năng &amp; Đồng bộ giao diện toàn hệ thống</h3>
            <p class="helper-text" style="margin:4px 0 0">Khi Admin lưu, tên mới sẽ đồng bộ qua Firebase <code>hub_settings/platform</code> và tự động cập nhật cho mọi Giáo viên / Học sinh khi mở web hoặc đăng nhập lại.</p>
          </div>
          <button type="button" id="btn-adm-toggle-direct-lbl" class="ctrl-btn export-primary">✏️ ${labelEditMode ? 'Đang bật sửa trực tiếp (Bấm tắt)' : 'Bật Sửa tên trực tiếp ngoài giao diện'}</button>
        </div>
      </div>
      ${fieldsGroup('🧬 Thương hiệu & Chế độ học', [
        ['brand_title', 'Tên ứng dụng chính'],
        ['brand_subtitle', 'Phụ đề dưới tên ứng dụng'],
        ['mode_practice', 'Nút chế độ Luyện tập'],
        ['mode_challenge', 'Nút chế độ Thử thách']
      ])}
      ${fieldsGroup('🗺️ 7 Chuyên đề Sinh học', baseRoad.flatMap(t => [
        [`topic_${t.id}_short`, `Tên ngắn menu CĐ ${t.order}`],
        [`topic_${t.id}_title`, `Tên đầy đủ CĐ ${t.order}`]
      ]))}
      ${fieldsGroup('🧰 Các nút trên Thanh công cụ', [
        ['ctrl_sound', 'Nút Âm thanh'],
        ['ctrl_fullscreen', 'Nút Toàn màn hình'],
        ['ctrl_projector', 'Nút Trình chiếu'],
        ['ctrl_teacher', 'Nút Chế độ Giáo viên'],
        ['ctrl_export', 'Nút Xuất Word/PDF'],
        ['ctrl_portal', 'Nút Chia sẻ (Giáo viên)'],
        ['ctrl_account', 'Nút Thông tin tài khoản'],
        ['ctrl_tour', 'Nút Hướng dẫn'],
        ['ctrl_guide', 'Nút Quy ước'],
        ['ctrl_leaderboard', 'Nút Top 10'],
        ['ctrl_share', 'Nút Chia sẻ (Học sinh)']
      ])}
      ${fieldsGroup('📝 5 Tab trong Ôn tập Cuối kỳ I', [
        ['hk1_exam', 'Tab 1 (Thi thử)'],
        ['hk1_practice', 'Tab 2 (Luyện theo dạng)'],
        ['hk1_curated', 'Tab 3 (Đề sưu tầm)'],
        ['hk1_studio', 'Tab 4 (Tạo đề AI)'],
        ['hk1_library', 'Tab 5 (Kho đề & Nguồn chung)']
      ])}
      <div id="adm-lbl-fb" class="feedback-box hidden" style="margin-bottom:8px"></div>
      <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap">
        <button type="button" id="btn-adm-lbl-reset-all" class="small-btn danger-outline">↺ Khôi phục toàn bộ mặc định</button>
        <button type="button" id="btn-adm-lbl-save-all" class="ctrl-btn export-primary">💾 Lưu &amp; Đồng bộ cho mọi người dùng</button>
      </div>
    `;

    $('btn-adm-toggle-direct-lbl').onclick = () => {
      toggleLabelEditMode();
      $('admin-modal').classList.add('hidden');
    };
    $('btn-adm-lbl-save-all').onclick = async () => {
      const next = {};
      wrap.querySelectorAll('[data-adm-lbl-inp]').forEach(inp => {
        const k = inp.dataset.admLblInp;
        const v = inp.value.trim();
        if (v) next[k] = v;
      });
      const res = await savePlatformUiLabels(next);
      const fb = $('adm-lbl-fb');
      fb.className = `feedback-box ${res.ok ? 'success' : 'error'}`;
      fb.textContent = res.ok
        ? (res.syncedCloud ? '✅ Đã lưu và đồng bộ tên tính năng lên Cloud cho mọi người dùng!' : '✅ Đã lưu tạm trên máy này (chưa kết nối Firebase Admin).')
        : `❌ ${res.error || 'Lỗi lưu Cloud'}`;
      fb.classList.remove('hidden');
    };
    $('btn-adm-lbl-reset-all').onclick = async () => {
      const res = await savePlatformUiLabels({});
      if (res.ok) {
        renderAdminLabelsTab();
        const fb = $('adm-lbl-fb');
        fb.className = 'feedback-box success';
        fb.textContent = '✅ Đã khôi phục toàn bộ tên tính năng về mặc định!';
        fb.classList.remove('hidden');
      }
    };
  }

  document.addEventListener('DOMContentLoaded', init);

  window.APP_SHELL = {
    openHomeDashboard,
    openTopic,
    setAppMode,
    openShareModal,
    openLeaderboardModal,
    fetchMergedTop10,
    startTop10Duel,
    applyPlatformLabels,
    getUiLabel,
    toggleLabelEditMode,
    renderStudentPill
  };

  return window.APP_SHELL;
})();
