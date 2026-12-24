/* =====================================================================
 * APP_CLASSROOM_JOURNAL — Nhật ký dạy học nhanh (sau tiết dạy)
 *   - Ghi nhanh theo Lớp · Ngày · Tiết (1–10) · Thẻ gắn · ⭐ Quan trọng
 *   - Phím tắt Ctrl+Enter lưu nhanh
 *   - Lọc theo lớp / thẻ / chỉ quan trọng / từ khóa
 *   - Xuất Excel (.csv UTF-8 BOM) & tự đồng bộ Cloud / JSON qua APP_CLASSROOM_TOOLS
 * ===================================================================== */
(function () {
  const TAGS = [
    'Chưa xong bài',
    'Thí nghiệm',
    'Nhắc học sinh',
    'Kiểm tra',
    'Phụ đạo / Bổ trợ',
    'Tích cực'
  ];

  let draftTags = new Set();
  let draftStar = false;
  let editingId = '';
  let filterClassId = 'all';
  let filterTag = 'all';
  let filterStar = false;
  let filterSearch = '';

  function api() {
    return window.APP_CLASSROOM_TOOLS && window.APP_CLASSROOM_TOOLS.getJournalApi
      ? window.APP_CLASSROOM_TOOLS.getJournalApi()
      : null;
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function todayIso() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function fmtDateVn(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || '';
    const [y, m, d] = iso.split('-');
    return `${d}/${m}/${y}`;
  }

  function exportCsv(entries, classes) {
    const classNameMap = new Map((classes || []).map(c => [c.id, c.name]));
    const rows = [
      ['Ngày', 'Tiết', 'Lớp', 'Quan trọng', 'Thẻ', 'Nội dung ghi chú']
    ];
    entries.forEach(e => {
      rows.push([
        fmtDateVn(e.date),
        e.period || '',
        e.className || classNameMap.get(e.classId) || '',
        e.star ? 'Có' : '',
        (e.tags || []).join(', '),
        e.note || ''
      ]);
    });
    const csv = '\uFEFF' + rows.map(r => r.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nhat-ky-day-hoc-${todayIso()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function renderJournalTab(body) {
    const a = api();
    if (!a) return;
    const classes = a.getClasses() || [];
    const activeCls = a.getActiveClass();
    const list = a.getJournalList();
    const editingItem = editingId ? list.find(x => x.id === editingId) : null;

    const defaultClassId = editingItem ? editingItem.classId : (activeCls ? activeCls.id : (classes[0] ? classes[0].id : ''));
    const defaultDate = editingItem ? editingItem.date : todayIso();
    const defaultPeriod = editingItem ? (editingItem.period || '1') : '1';
    const defaultNote = editingItem ? (editingItem.note || '') : '';

    const classNameMap = new Map(classes.map(c => [c.id, c.name]));
    const filtered = list
      .filter(e => filterClassId === 'all' || e.classId === filterClassId)
      .filter(e => filterTag === 'all' || (Array.isArray(e.tags) && e.tags.includes(filterTag)))
      .filter(e => !filterStar || Boolean(e.star))
      .filter(e => {
        if (!filterSearch.trim()) return true;
        const q = filterSearch.trim().toLowerCase();
        return String(e.note || '').toLowerCase().includes(q)
          || String(e.className || classNameMap.get(e.classId) || '').toLowerCase().includes(q)
          || (e.tags || []).some(t => t.toLowerCase().includes(q));
      })
      .sort((x, y) => {
        if (x.date !== y.date) return String(y.date).localeCompare(String(x.date));
        return Number(y.createdAtMs || 0) - Number(x.createdAtMs || 0);
      });

    body.innerHTML = `
      <div class="cls-grid-2">
        <div class="cls-card">
          <h3 style="margin:0 0 10px;font-size:1rem">${editingItem ? '✏️ Chỉnh sửa ghi chú' : '📓 Ghi chú nhanh sau tiết dạy'}</h3>
          <div class="cls-row" style="gap:6px;margin-bottom:8px">
            <select id="cj-class" class="cls-select" style="flex:1">
              ${classes.map(c => `<option value="${esc(c.id)}" ${c.id === defaultClassId ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
            </select>
            <input type="date" id="cj-date" class="cls-input" value="${esc(defaultDate)}" style="width:140px" />
          </div>
          <div class="cls-row" style="gap:6px;margin-bottom:8px">
            <label style="font-size:0.82rem;font-weight:700">Tiết:</label>
            <select id="cj-period" class="cls-select" style="width:92px">
              ${Array.from({ length: 10 }, (_, i) => String(i + 1)).map(p => `<option value="${p}" ${String(defaultPeriod) === p ? 'selected' : ''}>Tiết ${p}</option>`).join('')}
            </select>
            <button type="button" class="cls-btn ${draftStar ? 'amber' : ''}" id="cj-star-btn" style="margin-left:auto">
              ${draftStar ? '⭐ Quan trọng' : '☆ Đánh dấu'}
            </button>
          </div>
          <div style="font-size:0.79rem;font-weight:700;color:#475569;margin-bottom:4px">Gắn thẻ nhanh:</div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:10px">
            ${TAGS.map(t => `<button type="button" class="cls-btn ${draftTags.has(t) ? 'primary' : ''}" data-cj-tag="${esc(t)}" style="padding:3px 9px;font-size:0.76rem">${esc(t)}</button>`).join('')}
          </div>
          <textarea id="cj-note" class="cls-textarea" style="min-height:110px" placeholder="Ví dụ: Lớp hiểu tốt cơ chế phiên mã, còn bài tập dịch mã chưa kịp sửa. Nhắc em Huy nộp bù bài thực hành. (Ctrl+Enter để lưu)">${esc(defaultNote)}</textarea>
          <div class="cls-row" style="margin-top:8px">
            <button type="button" class="cls-btn emerald" id="cj-save" style="flex:1">${editingItem ? '💾 Lưu cập nhật' : '➕ Lưu ghi chú (Ctrl+Enter)'}</button>
            ${editingItem ? `<button type="button" class="cls-btn" id="cj-cancel">Hủy</button>` : ''}
          </div>
        </div>

        <div class="cls-card">
          <div class="cls-row" style="justify-content:space-between;margin-bottom:10px">
            <h3 style="margin:0;font-size:1rem">Lịch sử nhật ký (${filtered.length}/${list.length})</h3>
            <button type="button" class="cls-btn primary" id="cj-export-csv">📥 Xuất Excel (.csv)</button>
          </div>
          <div class="cls-row" style="margin-bottom:10px;gap:6px">
            <input type="text" id="cj-search" class="cls-input" value="${esc(filterSearch)}" placeholder="Tìm nội dung, lớp..." style="flex:1;min-width:130px" />
            <select id="cj-f-class" class="cls-select">
              <option value="all">Tất cả lớp</option>
              ${classes.map(c => `<option value="${esc(c.id)}" ${filterClassId === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
            </select>
            <select id="cj-f-tag" class="cls-select">
              <option value="all">Mọi thẻ</option>
              ${TAGS.map(t => `<option value="${esc(t)}" ${filterTag === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}
            </select>
            <button type="button" class="cls-btn ${filterStar ? 'amber' : ''}" id="cj-f-star" title="Chỉ hiện mục quan trọng">⭐</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;max-height:460px;overflow-y:auto">
            ${filtered.map(e => `
              <div style="border:1px solid ${e.star ? '#f59e0b' : '#cbd5e1'};background:${e.star ? '#fffbeb' : '#f8fafc'};border-radius:10px;padding:10px 12px">
                <div class="cls-row" style="justify-content:space-between;margin-bottom:4px">
                  <div style="font-size:0.82rem;font-weight:800;color:#0f172a">
                    ${e.star ? '⭐ ' : ''}${esc(e.className || classNameMap.get(e.classId) || 'Lớp')} • ${fmtDateVn(e.date)} • Tiết ${esc(e.period || '?')}
                  </div>
                  <div class="cls-row" style="gap:4px">
                    <button type="button" class="cls-btn" data-cj-tstar="${esc(e.id)}" style="padding:2px 7px;font-size:0.74rem" title="Đánh dấu quan trọng">${e.star ? '⭐' : '☆'}</button>
                    <button type="button" class="cls-btn" data-cj-edit="${esc(e.id)}" style="padding:2px 7px;font-size:0.74rem">✏️</button>
                    <button type="button" class="cls-btn danger" data-cj-del="${esc(e.id)}" style="padding:2px 7px;font-size:0.74rem">✕</button>
                  </div>
                </div>
                ${(e.tags && e.tags.length) ? `<div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:5px">${e.tags.map(t => `<span class="cls-badge" style="background:#e0f2fe;color:#0369a1">${esc(t)}</span>`).join('')}</div>` : ''}
                <div style="font-size:0.88rem;line-height:1.45;color:#1e293b;white-space:pre-wrap">${esc(e.note)}</div>
              </div>
            `).join('') || '<div style="color:#64748b;padding:18px;text-align:center">Chưa có ghi chú phù hợp. Ghi nhanh ở cột trái và bấm <b>Ctrl+Enter</b>!</div>'}
          </div>
        </div>
      </div>
    `;

    const doSave = () => {
      const note = (body.querySelector('#cj-note').value || '').trim();
      if (!note) { a.showToast('⚠️ Hãy nhập nội dung ghi chú.'); return; }
      const clsId = body.querySelector('#cj-class').value;
      const clsObj = classes.find(c => c.id === clsId);
      const entryData = {
        classId: clsId,
        className: clsObj ? clsObj.name : '',
        date: body.querySelector('#cj-date').value || todayIso(),
        period: body.querySelector('#cj-period').value || '1',
        tags: [...draftTags],
        star: draftStar,
        note
      };
      if (editingId) {
        const idx = list.findIndex(x => x.id === editingId);
        if (idx >= 0) list[idx] = { ...list[idx], ...entryData, updatedAtMs: Date.now() };
        editingId = '';
        a.showToast('✅ Đã cập nhật ghi chú.');
      } else {
        list.unshift({ id: `jn_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`, ...entryData, createdAtMs: Date.now() });
        a.showToast('✅ Đã lưu nhật ký tiết dạy!');
      }
      draftTags.clear();
      draftStar = false;
      a.save();
      a.beep(700, 0.07);
      renderJournalTab(body);
    };

    body.querySelector('#cj-star-btn').onclick = () => { draftStar = !draftStar; renderJournalTab(body); };
    body.querySelectorAll('[data-cj-tag]').forEach(b => {
      b.onclick = () => {
        const t = b.dataset.cjTag;
        if (draftTags.has(t)) draftTags.delete(t); else draftTags.add(t);
        b.classList.toggle('primary', draftTags.has(t));
      };
    });
    body.querySelector('#cj-save').onclick = doSave;
    body.querySelector('#cj-note').addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); doSave(); }
    });
    if (body.querySelector('#cj-cancel')) {
      body.querySelector('#cj-cancel').onclick = () => {
        editingId = '';
        draftTags.clear();
        draftStar = false;
        renderJournalTab(body);
      };
    }

    body.querySelector('#cj-export-csv').onclick = () => exportCsv(filtered, classes);
    body.querySelector('#cj-search').oninput = e => { filterSearch = e.target.value; renderJournalTab(body); };
    body.querySelector('#cj-f-class').onchange = e => { filterClassId = e.target.value; renderJournalTab(body); };
    body.querySelector('#cj-f-tag').onchange = e => { filterTag = e.target.value; renderJournalTab(body); };
    body.querySelector('#cj-f-star').onclick = () => { filterStar = !filterStar; renderJournalTab(body); };

    body.querySelectorAll('[data-cj-tstar]').forEach(b => {
      b.onclick = () => {
        const item = list.find(x => x.id === b.dataset.cjTstar);
        if (item) { item.star = !item.star; a.save(); renderJournalTab(body); }
      };
    });
    body.querySelectorAll('[data-cj-edit]').forEach(b => {
      b.onclick = () => {
        const item = list.find(x => x.id === b.dataset.cjEdit);
        if (!item) return;
        editingId = item.id;
        draftTags = new Set(item.tags || []);
        draftStar = Boolean(item.star);
        renderJournalTab(body);
      };
    });
    body.querySelectorAll('[data-cj-del]').forEach(b => {
      b.onclick = () => {
        if (!confirm('Xóa ghi chú này?')) return;
        const idx = list.findIndex(x => x.id === b.dataset.cjDel);
        if (idx >= 0) list.splice(idx, 1);
        if (editingId === b.dataset.cjDel) { editingId = ''; draftTags.clear(); draftStar = false; }
        a.save();
        renderJournalTab(body);
      };
    });
  }

  window.APP_CLASSROOM_JOURNAL = {
    renderJournalTab
  };
})();
