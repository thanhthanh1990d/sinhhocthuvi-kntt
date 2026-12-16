/**
 * Quản lý Phiên bản & Tự động Cập nhật Phiên bản Mới Nhất cho Link đã Chia sẻ (APP_VERSION).
 * - Chỉ hoạt động khi chạy qua http/https (tự bỏ qua với bản 1-file HTML offline file://).
 * - Kiểm tra version.json với { cache: 'no-store' } khi quay lại tab / sau mỗi khoảng thời gian.
 * - Giữ nguyên 100% các tham số link chia sẻ (?gv=, ?tpc=, ?set=, ?duel=, ?grade=) khi nạp lại bản mới.
 */
(function () {
  const CHECK_COOLDOWN_MS = 30 * 1000;
  let lastCheckAt = Date.now();
  let bannerDismissedFor = '';

  const $ = id => document.getElementById(id);

  function isWebServer() {
    return window.location.protocol === 'http:' || window.location.protocol === 'https:';
  }

  function getCurrentVersion() {
    return String(window.__APP_BUILD_VERSION__ || 'dev');
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function applyUpdateNow(targetVersion) {
    if (typeof window.__SH12_APPLY_UPDATE__ === 'function') {
      window.__SH12_APPLY_UPDATE__(targetVersion);
      return;
    }
    try {
      const u = new URL(window.location.href);
      u.searchParams.set('_cb', String(targetVersion || Date.now()));
      window.location.replace(u.toString());
    } catch (e) {
      window.location.reload();
    }
  }

  function renderUpdateBanner(remote) {
    const bar = $('app-update-banner');
    if (!bar || !remote || !remote.version) return;
    if (bannerDismissedFor === remote.version) return;

    const curVer = getCurrentVersion();
    const isSameBuildAfterReload = (() => {
      try {
        return sessionStorage.getItem('sh12_cb_ver') === remote.version;
      } catch (e) {
        return false;
      }
    })();

    bar.innerHTML = `
      <div class="update-banner-inner">
        <div class="update-banner-text">
          <span class="badge green">🆕 Có bản cập nhật mới</span>
          <span>
            Hệ thống vừa cập nhật phiên bản <code>${escapeHtml(remote.version)}</code>
            ${curVer !== 'dev' ? ` (máy bạn đang chạy <code>${escapeHtml(curVer)}</code>)` : ''}.
            ${isSameBuildAfterReload ? 'Nhấn <strong>Nạp bản mới</strong> (hoặc kéo làm mới) nếu bộ nhớ đệm mạng vừa đồng bộ xong.' : 'Bấm cập nhật để lấy dữ liệu & câu hỏi mới nhất (giữ nguyên link lớp học).'}
          </span>
        </div>
        <div class="update-banner-actions">
          <button type="button" id="btn-app-apply-update" class="ctrl-btn export-primary" style="padding:6px 12px;font-size:0.84rem">🔄 Nạp bản mới ngay</button>
          <button type="button" id="btn-app-dismiss-update" class="small-btn" title="Đóng thông báo này tạm thời">Để sau</button>
        </div>
      </div>
    `;
    bar.classList.remove('hidden');

    if ($('btn-app-apply-update')) {
      $('btn-app-apply-update').onclick = () => {
        try {
          sessionStorage.removeItem('sh12_cb_ver');
        } catch (e) {}
        applyUpdateNow(`${remote.version}_${Date.now().toString(36)}`);
      };
    }
    if ($('btn-app-dismiss-update')) {
      $('btn-app-dismiss-update').onclick = () => {
        bannerDismissedFor = remote.version;
        bar.classList.add('hidden');
      };
    }
  }

  async function checkForUpdate({ force = false, silentOnLatest = true } = {}) {
    if (!isWebServer()) {
      return { ok: true, offline: true, version: getCurrentVersion(), hasUpdate: false };
    }
    const now = Date.now();
    if (!force && now - lastCheckAt < CHECK_COOLDOWN_MS) {
      return { ok: true, throttled: true, version: getCurrentVersion(), hasUpdate: Boolean(window.__SH12_PENDING_UPDATE__) };
    }
    lastCheckAt = now;

    try {
      const resp = await fetch(`version.json?t=${now}`, { cache: 'no-store' });
      if (!resp.ok) return { ok: false, error: `HTTP ${resp.status}`, version: getCurrentVersion() };
      const remote = await resp.json();
      if (remote && remote.version && remote.version !== getCurrentVersion()) {
        window.__SH12_PENDING_UPDATE__ = remote;
        renderUpdateBanner(remote);
        return { ok: true, hasUpdate: true, current: getCurrentVersion(), remote };
      }
      if (!silentOnLatest) {
        const bar = $('app-update-banner');
        if (bar) {
          bar.innerHTML = `
            <div class="update-banner-inner" style="background:#f0fdf4;border-color:#86efac">
              <div class="update-banner-text">
                <span class="badge green">✅ Đã là bản mới nhất</span>
                <span>Bạn đang sử dụng phiên bản mới nhất <code>${escapeHtml(getCurrentVersion())}</code>.</span>
              </div>
              <button type="button" id="btn-app-dismiss-ok" class="small-btn">Đóng</button>
            </div>
          `;
          bar.classList.remove('hidden');
          if ($('btn-app-dismiss-ok')) $('btn-app-dismiss-ok').onclick = () => bar.classList.add('hidden');
        }
      }
      return { ok: true, hasUpdate: false, version: getCurrentVersion() };
    } catch (e) {
      return { ok: false, error: e && e.message ? e.message : 'Network error', version: getCurrentVersion() };
    }
  }

  function renderVersionTag() {
    const tag = $('app-version-pill');
    if (tag) {
      const ver = getCurrentVersion();
      tag.textContent = isWebServer() ? `v${ver}` : `Offline • v${ver}`;
      tag.title = isWebServer()
        ? `Phiên bản web hiện tại: ${ver} — Bấm để kiểm tra bản cập nhật mới nhất`
        : `Bản đóng gói ngoại tuyến (${ver})`;
    }
  }

  window.__SH12_SHOW_UPDATE_BANNER__ = renderUpdateBanner;

  document.addEventListener('DOMContentLoaded', () => {
    renderVersionTag();
    const tag = $('app-version-pill');
    if (tag) {
      tag.addEventListener('click', () => {
        checkForUpdate({ force: true, silentOnLatest: false });
      });
    }
    if (window.__SH12_PENDING_UPDATE__) {
      renderUpdateBanner(window.__SH12_PENDING_UPDATE__);
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      checkForUpdate({ force: false, silentOnLatest: true });
    }
  });

  window.addEventListener('pageshow', ev => {
    if (ev && ev.persisted) {
      checkForUpdate({ force: true, silentOnLatest: true });
    }
  });

  window.APP_VERSION = {
    getCurrentVersion,
    checkForUpdate,
    applyUpdateNow
  };
})();
