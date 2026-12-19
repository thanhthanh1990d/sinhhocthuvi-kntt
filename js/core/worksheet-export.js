/**
 * Mô-đun Xuất Phiếu Bài Tập Đa Chuyên Đề (In / Lưu PDF / Tải HTML).
 * Thu thập các bài tập từ mọi chuyên đề đã đăng ký trong APP_TOPICS.
 */
window.APP_EXPORT = (function () {
  const $ = id => document.getElementById(id);
  const MAX_EXPORT_QUESTIONS = 150;

  const exportState = {
    mode: 'multi', // 'multi' | 'direct'
    directSpec: null, // { title, subtitle, fileBaseName, renderBody }
    topicFilter: 'all', // 'all' | topicId
    selectedKeys: [], // ["pedigree:albinism", ...]
    variantsPerItem: 1,
    variantOrders: {}, // "topicId:itemId" -> [0, 1, ...]
    lastLimitNote: ''
  };

  function isTeacherRole() {
    return document.body.classList.contains('role-teacher');
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getReadyExportTopics() {
    if (!window.APP_TOPICS) return [];
    return window.APP_TOPICS.getReadyTopics().filter(t => typeof t.getExportables === 'function');
  }

  function getAllExportables() {
    const items = [];
    getReadyExportTopics().forEach(topic => {
      const list = topic.getExportables() || [];
      list.forEach(item => {
        items.push({
          key: `${topic.id}:${item.id}`,
          topicId: topic.id,
          topicTitle: topic.title,
          topicIcon: topic.icon,
          ...item
        });
      });
    });
    return items;
  }

  function rerollVariantOrders() {
    exportState.variantOrders = {};
    getAllExportables().forEach(item => {
      const len = Math.max(1, Number(item.variantCount) || 1);
      const arr = Array.from({ length: len }, (_, i) => i).sort(() => Math.random() - 0.5);
      exportState.variantOrders[item.key] = arr;
    });
  }

  function renderTopicFilter() {
    const sel = $('exp-topic-filter');
    if (!sel) return;
    const topics = getReadyExportTopics();
    sel.innerHTML = `
      <option value="all">Tất cả chuyên đề đã sẵn sàng (${topics.length})</option>
      ${topics.map(t => `<option value="${escapeHtml(t.id)}" ${exportState.topicFilter === t.id ? 'selected' : ''}>${t.icon} ${escapeHtml(t.title)}</option>`).join('')}
    `;
    sel.value = exportState.topicFilter;
  }

  function getFilteredItems() {
    const all = getAllExportables();
    if (exportState.topicFilter === 'all') return all;
    return all.filter(it => it.topicId === exportState.topicFilter);
  }

  function renderItemsChecklist() {
    const box = $('exp-items-list');
    if (!box) return;
    const items = getFilteredItems();
    if (!items.length) {
      box.innerHTML = '<p class="helper-text">Chưa có bài tập nào trong phạm vi đã chọn.</p>';
      return;
    }
    box.innerHTML = items.map(item => `
      <label class="exp-disease-item">
        <input type="checkbox" data-exp-key="${escapeHtml(item.key)}" ${exportState.selectedKeys.includes(item.key) ? 'checked' : ''} />
        <span>${escapeHtml(item.label)}</span>
      </label>
    `).join('');

    box.querySelectorAll('[data-exp-key]').forEach(chk => {
      chk.addEventListener('change', () => {
        const key = chk.dataset.expKey;
        if (chk.checked) {
          if (!exportState.selectedKeys.includes(key)) exportState.selectedKeys.push(key);
        } else {
          exportState.selectedKeys = exportState.selectedKeys.filter(k => k !== key);
        }
        refreshPreview();
      });
    });
  }

  function buildExercisesList() {
    const countPerItem = Math.max(1, Math.min(4, Number(exportState.variantsPerItem) || 1));
    const allByKey = new Map(getAllExportables().map(it => [it.key, it]));
    const exercises = [];

    exportState.selectedKeys.forEach(key => {
      const item = allByKey.get(key);
      if (!item) return;
      const order = exportState.variantOrders[key] || [0, 1, 2, 3];
      const maxTake = Math.min(countPerItem, Math.max(1, Number(item.variantCount) || 1));
      for (let k = 0; k < maxTake; k++) {
        exercises.push({
          ...item,
          variantIndex: order[k] !== undefined ? order[k] : k
        });
      }
    });
    return exercises;
  }

  let pendingExportedMap = {};

  function collectExportedQuestions(topicId, qs) {
    if (!topicId || !Array.isArray(qs) || !qs.length) return;
    if (!pendingExportedMap[topicId]) pendingExportedMap[topicId] = [];
    const seen = new Set(pendingExportedMap[topicId].map(x => (typeof x === 'string' ? x : x.id)));
    qs.forEach(q => {
      const id = typeof q === 'string' ? q : (q && q.id);
      if (id && !seen.has(id)) {
        seen.add(id);
        pendingExportedMap[topicId].push(q);
      }
    });
  }

  function commitExportedUsage() {
    if (!window.APP_QSTATS) return;
    Object.entries(pendingExportedMap).forEach(([tid, qs]) => {
      if (qs && qs.length) window.APP_QSTATS.recordUsage(tid, qs, 'export');
    });
  }

  function buildExamPaperHeaderHtml({ title, isTeacherKey, subtitle, codeOverride, hideStudentMeta = false }) {
    const val = (id, fb) => {
      const el = $(id);
      const v = el && el.value ? el.value.trim() : '';
      return v || fb;
    };
    const dept = val('exp-dept', 'SỞ GIÁO DỤC VÀ ĐÀO TẠO ............');
    const school = val('exp-school', 'TRƯỜNG THPT ....................');
    const group = val('exp-group', 'TỔ SINH HỌC');
    const year = val('exp-year', '2026 – 2027');
    const subject = val('exp-subject', 'SINH HỌC 12 (KNTT)');
    const duration = val('exp-duration', '45');
    const code = codeOverride || val('exp-code', '101');

    return `
      <table class="ws-borderless-table ws-exam-top-table">
        <tr>
          <td data-w-pct="2400" style="width:48%;text-align:center">
            <div><strong>${escapeHtml(dept.toUpperCase())}</strong></div>
            <div><strong>${escapeHtml(school.toUpperCase())}</strong></div>
            <div><strong>${escapeHtml(group.toUpperCase())}</strong></div>
          </td>
          <td data-w-pct="2600" style="width:52%;text-align:center">
            <div><strong>${escapeHtml(title.toUpperCase())}</strong></div>
            <div><strong>NĂM HỌC ${escapeHtml(year)}</strong></div>
            <div><strong>MÔN: ${escapeHtml(subject.toUpperCase())}</strong></div>
            <div><em>Thời gian làm bài: ${escapeHtml(duration)} phút${hideStudentMeta ? '' : ' (không kể thời gian phát đề)'}</em></div>
          </td>
        </tr>
      </table>
      ${hideStudentMeta ? (subtitle ? `<p style="margin:6px 0 10px;text-align:center;font-style:italic;color:#334155">${escapeHtml(subtitle)}</p>` : '') : `
      <table class="ws-borderless-table ws-student-row-table">
        <tr>
          <td data-w-pct="4100" style="width:82%">
            ${isTeacherKey
              ? `<strong>🔑 BẢN ĐÁP ÁN &amp; HƯỚNG DẪN CHẤM GIÁO VIÊN</strong>${subtitle ? ` — <span>${escapeHtml(subtitle)}</span>` : ''}`
              : 'Họ và tên: ...................................................... &nbsp; Lớp: ................. &nbsp; SBD: ................'}
          </td>
          <td data-w-pct="900" class="ws-code-box" style="width:18%;text-align:center;background:#e2e8f0">
            <strong>MÃ ĐỀ: ${escapeHtml(code)}</strong>
          </td>
        </tr>
      </table>
      `}
    `;
  }

  function buildWorksheetInnerHtml() {
    pendingExportedMap = {};
    exportState.lastLimitNote = '';
    const titleEl = $('exp-title');
    const title = (titleEl && titleEl.value.trim()) || 'ĐỀ KIỂM TRA / PHIẾU LUYỆN TẬP SINH HỌC';
    const roleEl = document.querySelector('input[name="exp-role"]:checked');
    // Học sinh chỉ được xuất bản Học sinh (ẩn đáp án), không thể chọn bản Giáo viên
    const isTeacherKey = isTeacherRole() && (roleEl ? roleEl.value === 'teacher' : false);

    const footerHtml = `
      <div class="ws-exam-footer">
        <p style="margin:12px 0 2px"><strong>----------------- HẾT -----------------</strong></p>
        <p style="margin:0;font-style:italic">(Thí sinh không được sử dụng tài liệu. Giám thị không giải thích gì thêm.)</p>
      </div>
    `;

    if (exportState.mode === 'direct' && exportState.directSpec) {
      const spec = exportState.directSpec;
      const rawQs = Array.isArray(spec.questions) ? spec.questions : [];
      const cappedQs = rawQs.length > MAX_EXPORT_QUESTIONS ? rawQs.slice(0, MAX_EXPORT_QUESTIONS) : rawQs;
      if (rawQs.length > MAX_EXPORT_QUESTIONS) {
        exportState.lastLimitNote = `⚠️ Nguồn gốc có ${rawQs.length} câu — hệ thống tự động giới hạn xuất tối đa ${MAX_EXPORT_QUESTIONS} câu/lần (tương đương 1 tệp đề cương).`;
      }
      if (spec.topicId && cappedQs.length) {
        collectExportedQuestions(spec.topicId, cappedQs);
      }
      const varCount = spec.allowVariants
        ? Math.max(1, Math.min(4, Number(($('exp-variants-count') && $('exp-variants-count').value) || spec.variantsCount || 1)))
        : 1;
      const baseCodeNum = parseInt(($('exp-code') && $('exp-code').value.trim()) || '101', 10);
      let combined = '';
      for (let vi = 0; vi < varCount; vi++) {
        const curCode = Number.isFinite(baseCodeNum) ? String(baseCodeNum + vi) : `${($('exp-code') && $('exp-code').value.trim()) || '101'}${vi > 0 ? `-${vi + 1}` : ''}`;
        const bodyHtml = typeof spec.renderBody === 'function'
          ? spec.renderBody(isTeacherKey, { variantIdx: vi, code: curCode, totalVariants: varCount, maxQuestions: MAX_EXPORT_QUESTIONS, cappedQuestions: cappedQs })
          : '';
        if (vi > 0) combined += '<div class="ws-page-break" style="page-break-before:always;border-top:2px dashed #cbd5e1;margin:18px 0"></div>';
        combined += `
          ${buildExamPaperHeaderHtml({ title, isTeacherKey, subtitle: spec.subtitle || title, codeOverride: curCode, hideStudentMeta: Boolean(spec.hideStudentMeta) })}
          ${bodyHtml}
          ${spec.hideExamFooter ? '' : footerHtml}
        `;
      }
      return combined;
    }

    const exercises = buildExercisesList();
    const incPractice = $('exp-inc-geno') ? $('exp-inc-geno').checked : true;
    const incQuiz = $('exp-inc-quiz') ? $('exp-inc-quiz').checked : true;
    const incInfo = $('exp-inc-info') ? $('exp-inc-info').checked : false;

    const summaryPill = $('exp-summary-pill');
    if (summaryPill) {
      summaryPill.textContent = `${exportState.selectedKeys.length} chủ đề con • Tổng ${exercises.length} bài (tối đa ${MAX_EXPORT_QUESTIONS} câu/lần)`;
    }

    if (!exercises.length) {
      return '<div class="feedback-box error">⚠️ Vui lòng chọn ít nhất 1 bài / chuyên đề ở danh sách trên để xuất phiếu bài tập.</div>';
    }

    const topicNames = [...new Set(exercises.map(e => e.topicTitle))];
    const topicText = exercises.length === 1
      ? (exercises[0].fullName || exercises[0].label)
      : `${topicNames.join(', ')} (${exercises.length} bài tập)`;

    let html = buildExamPaperHeaderHtml({ title, isTeacherKey, subtitle: topicText });

    let remainingQuestions = MAX_EXPORT_QUESTIONS;
    let totalRenderedQuestions = 0;
    let truncatedByCap = false;

    exercises.forEach((ex, idx) => {
      if (remainingQuestions <= 0) {
        truncatedByCap = true;
        return;
      }
      const topicMod = window.APP_TOPICS ? window.APP_TOPICS.get(ex.topicId) : null;
      if (topicMod && typeof topicMod.renderWorksheetExercise === 'function') {
        const metaOut = { addedQuestions: 0, rawQuestions: 0 };
        const blockHtml = topicMod.renderWorksheetExercise(ex, {
          exerciseNumber: idx + 1,
          totalExercises: exercises.length,
          isTeacherKey,
          incPractice,
          incQuiz,
          incInfo,
          maxQuestions: remainingQuestions,
          metaOut
        });
        let added = Number(metaOut.addedQuestions) || 0;
        if (!added && blockHtml) {
          const m = blockHtml.match(/ws-quiz-block/g);
          added = m ? m.length : 1;
        }
        if (metaOut.rawQuestions > remainingQuestions) truncatedByCap = true;
        remainingQuestions = Math.max(0, remainingQuestions - added);
        totalRenderedQuestions += added;
        html += blockHtml;
      }
    });

    if (summaryPill) {
      summaryPill.textContent = `${exportState.selectedKeys.length} mục • ${totalRenderedQuestions}/${MAX_EXPORT_QUESTIONS} câu tối đa`;
    }
    if (truncatedByCap) {
      exportState.lastLimitNote = `⚠️ Tổng số câu vượt giới hạn ${MAX_EXPORT_QUESTIONS} câu/lần xuất — đã tự động lấy ${totalRenderedQuestions} câu đầu tiên (tương đương 1 tệp đề cương).`;
    }

    html += footerHtml;
    return html;
  }

  function enforceRoleUiInExportModal() {
    const teacherRadio = document.querySelector('input[name="exp-role"][value="teacher"]');
    const studentRadio = document.querySelector('input[name="exp-role"][value="student"]');
    if (!isTeacherRole()) {
      if (studentRadio) studentRadio.checked = true;
      if (teacherRadio) teacherRadio.checked = false;
    }
  }

  function setMultiModeVisibility(isMulti, allowDirectVariants = false) {
    const scopeBox = document.querySelector('#export-modal .export-scope-box');
    const topicFilterField = $('exp-topic-filter') ? $('exp-topic-filter').closest('.export-field') : null;
    const optGroups = document.querySelectorAll('#export-modal .export-options-grid .export-group');
    if (scopeBox) scopeBox.classList.toggle('hidden', !isMulti);
    if (topicFilterField) topicFilterField.classList.toggle('hidden', !isMulti);
    if (optGroups[1]) optGroups[1].classList.toggle('hidden', !isMulti && !allowDirectVariants);
    if (optGroups[1] && !isMulti && allowDirectVariants) {
      optGroups[1].querySelectorAll('.export-option-item, label').forEach(el => {
        const hasVariants = el.querySelector && el.querySelector('#exp-variants-count');
        el.classList.toggle('hidden', !hasVariants);
      });
    } else if (optGroups[1] && isMulti) {
      optGroups[1].querySelectorAll('.export-option-item, label').forEach(el => el.classList.remove('hidden'));
    }
  }

  function getPaperFooterText() {
    const code = ($('exp-code') && $('exp-code').value.trim()) || '101';
    const subject = ($('exp-subject') && $('exp-subject').value.trim()) || 'SINH HỌC 12 (KNTT)';
    const subjTitle = subject.replace(/^sinh học/i, 'Sinh học');
    return `Đề ${code} – ${subjTitle}`;
  }

  function applyPrintPageRule(footerText) {
    let styleEl = document.getElementById('ws-dynamic-print-style');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'ws-dynamic-print-style';
      document.head.appendChild(styleEl);
    }
    const safeFooter = String(footerText || '').replace(/"/g, '\\"');
    styleEl.textContent = `
      @page {
        size: A4;
        margin: 15mm 15mm 18mm 18mm;
        @bottom-right {
          content: "${safeFooter}  |  Trang " counter(page) " / " counter(pages);
          font-family: 'Times New Roman', Times, serif;
          font-size: 10pt;
          font-style: italic;
          color: #475569;
        }
      }
    `;
  }

  function refreshPreview() {
    const prev = $('export-preview');
    if (prev) prev.innerHTML = buildWorksheetInnerHtml();
    let notice = $('export-limit-notice');
    if (!notice && prev && prev.parentElement) {
      notice = document.createElement('div');
      notice.id = 'export-limit-notice';
      prev.parentElement.insertBefore(notice, prev);
    }
    if (notice) {
      if (exportState.lastLimitNote) {
        notice.className = 'feedback-box fx-alert-box';
        notice.style.marginBottom = '8px';
        notice.textContent = exportState.lastLimitNote;
      } else {
        notice.className = 'hidden';
        notice.textContent = '';
      }
    }
  }

  async function downloadWorksheetDocx() {
    if (!window.APP_DOCX) {
      alert('Thiếu mô-đun xuất file Word (.docx).');
      return;
    }
    if (exportState.mode === 'multi' && !buildExercisesList().length) return;
    const roleEl = document.querySelector('input[name="exp-role"]:checked');
    const suffix = isTeacherRole() && roleEl && roleEl.value === 'teacher' ? 'giao-vien' : 'hoc-sinh';
    const baseName = exportState.mode === 'direct' && exportState.directSpec && exportState.directSpec.fileBaseName
      ? exportState.directSpec.fileBaseName
      : 'phieu-sinhhocthuvi';
    const btn = $('btn-do-download-docx');
    const origText = btn ? btn.textContent : '';
    if (btn) {
      btn.disabled = true;
      btn.textContent = '⏳ Đang tạo Word (.docx)...';
    }
    try {
      const inner = buildWorksheetInnerHtml();
      const footerText = getPaperFooterText();
      await window.APP_DOCX.downloadDocxFromHtml(inner, `${baseName}-${suffix}.docx`, { footerText });
      commitExportedUsage();
      if (window.APP_ANALYTICS) window.APP_ANALYTICS.trackExport(1, exportState.mode === 'direct' ? 'direct_docx' : exportState.topicFilter);
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = origText;
      }
    }
  }

  function downloadWorksheetHtml() {
    const exercises = exportState.mode === 'multi' ? buildExercisesList() : [{ id: 'custom' }];
    if (!exercises.length) return;
    if (window.APP_ANALYTICS) {
      window.APP_ANALYTICS.trackExport(exercises.length, exportState.topicFilter);
    }
    const title = ($('exp-title') && $('exp-title').value.trim()) || 'Phieu-hoc-tap-Sinh-hoc-12';
    const roleEl = document.querySelector('input[name="exp-role"]:checked');
    const suffix = isTeacherRole() && roleEl && roleEl.value === 'teacher' ? 'giao-vien' : 'hoc-sinh';
    const inner = buildWorksheetInnerHtml();
    const safeFooter = getPaperFooterText().replace(/"/g, '\\"');
    commitExportedUsage();

    const docHtml = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    body { font-family: 'Times New Roman', Times, serif; color: #0f172a; margin: 0; padding: 20px; background: #f8fafc; line-height: 1.4; font-size: 14px; }
    .sheet { max-width: 780px; margin: 0 auto; background: #fff; padding: 26px 32px; border: 1px solid #cbd5e1; border-radius: 8px; }
    .toolbar { max-width: 780px; margin: 0 auto 12px; display: flex; justify-content: flex-end; gap: 8px; font-family: 'Segoe UI', Arial, sans-serif; }
    .btn { padding: 8px 14px; border-radius: 8px; border: 1px solid #0284c7; background: #0284c7; color: #fff; font-weight: 700; cursor: pointer; }
    .ws-borderless-table { width: 100%; border-collapse: collapse; border: none !important; margin-bottom: 6px; }
    .ws-borderless-table td, .ws-borderless-table th { border: none !important; padding: 2px 4px; vertical-align: top; }
    .ws-exam-top-table td { text-align: center; font-size: 14px; line-height: 1.35; }
    .ws-student-row-table { margin-top: 8px; margin-bottom: 10px; font-size: 14px; }
    .ws-code-box { background: #e2e8f0; padding: 4px 10px !important; font-weight: 700; text-align: center; white-space: nowrap; border-radius: 3px; }
    .ws-part-title { font-size: 14.5px; font-weight: 700; margin: 12px 0 2px; }
    .ws-part-note { font-size: 13.5px; font-style: italic; margin: 0 0 8px; }
    .ws-exercise-block { padding-bottom: 12px; margin-bottom: 12px; }
    .ws-section { margin-top: 12px; }
    .ws-section h3 { font-size: 14.5px; margin: 0 0 6px; }
    .ws-svg-box { border: 1px solid #cbd5e1; border-radius: 6px; padding: 8px; margin: 8px 0; }
    .ws-svg-box svg { width: 100%; max-height: 300px; height: auto; display: block; }
    .ws-geno-table { width: 100%; border-collapse: collapse; font-size: 13.5px; margin-top: 4px; margin-bottom: 8px; }
    .ws-geno-table th, .ws-geno-table td { border: 1px solid #0f172a; padding: 5px 8px; text-align: left; }
    .ws-geno-table th { background: #f1f5f9; }
    .ws-quiz-block { margin-bottom: 8px; font-size: 14px; }
    .ws-opts-4col { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 4px 10px; padding-left: 16px; }
    .ws-opts-2col { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 14px; padding-left: 16px; }
    .ws-opts-1col { display: grid; grid-template-columns: 1fr; gap: 3px; padding-left: 16px; }
    .ws-ans-box { background: #f0fdf4; border: 1px solid #86efac; border-radius: 4px; padding: 6px 10px; margin-top: 4px; font-size: 13px; }
    .ws-exam-footer { text-align: center; margin-top: 16px; font-size: 14px; }
    @page { size: A4; margin: 15mm 15mm 18mm 18mm; @bottom-right { content: "${safeFooter}  |  Trang " counter(page) " / " counter(pages); font-family: 'Times New Roman', Times, serif; font-size: 10pt; font-style: italic; color: #475569; } }
    @media print { .toolbar { display: none; } body { background: #fff; padding: 0; } .sheet { border: none; padding: 0; max-width: 100%; } }
  </style>
</head>
<body>
  <div class="toolbar"><button class="btn" onclick="window.print()">🖨️ In phiếu / Lưu PDF</button></div>
  <div class="sheet">${inner}</div>
</body>
</html>`;

    const blob = new Blob([docHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const filePrefix = exercises.length === 1 ? exercises[0].id : `${exercises.length}-bai-tap`;
    a.download = `phieu-sinhhocthuvi-${filePrefix}-${suffix}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function syncHeaderDefaults() {
    const CLOUD = window.APP_CLOUD;
    const tState = CLOUD && CLOUD.getCachedTeacherState ? CLOUD.getCachedTeacherState() : null;
    const attr = CLOUD && CLOUD.getAttributedTeacher ? CLOUD.getAttributedTeacher() : null;
    const admCfg = window.APP_ANALYTICS ? window.APP_ANALYTICS.getAdminConfig() : {};
    const isAppBrand = s => /sinhhocthuvi|kết nối tri thức/i.test(String(s || ''));

    const teacherSchool = (tState && tState.record && tState.record.school)
      || (attr && attr.school)
      || (!isAppBrand(admCfg.schoolName) ? admCfg.schoolName : '');

    if ($('exp-school') && $('exp-school').value.includes('....')) {
      $('exp-school').value = teacherSchool && !isAppBrand(teacherSchool)
        ? teacherSchool
        : 'TRƯỜNG THPT ....................';
    }
  }

  function openDirectSheet({ title, subtitle, fileBaseName, renderBody, topicId, questions, subject, durationMin, schoolOverride = '', allowVariants = false, variantsCount = 1, hideStudentMeta = false, hideExamFooter = false }) {
    exportState.mode = 'direct';
    exportState.directSpec = { title, subtitle, fileBaseName, renderBody, topicId, questions, allowVariants, variantsCount, hideStudentMeta, hideExamFooter };
    if (allowVariants && $('exp-variants-count')) {
      $('exp-variants-count').value = String(Math.max(1, Math.min(4, Number(variantsCount) || 1)));
    }
    setMultiModeVisibility(false, Boolean(allowVariants));
    enforceRoleUiInExportModal();
    syncHeaderDefaults();
    if (schoolOverride && $('exp-school')) $('exp-school').value = schoolOverride;
    if ($('exp-title')) $('exp-title').value = title || 'ĐỀ KIỂM TRA / PHIẾU LUYỆN TẬP SINH HỌC';
    if (subject && $('exp-subject')) $('exp-subject').value = subject;
    if (durationMin && $('exp-duration')) $('exp-duration').value = String(durationMin);
    if ($('export-modal')) $('export-modal').classList.remove('hidden');
    refreshPreview();
  }

  function openModal(activeTopicId) {
    exportState.mode = 'multi';
    exportState.directSpec = null;
    setMultiModeVisibility(true);
    enforceRoleUiInExportModal();
    syncHeaderDefaults();
    const all = getAllExportables();
    if (!exportState.selectedKeys.length && all.length) {
      let defaultKey = all[0].key;
      if (activeTopicId && activeTopicId !== 'home') {
        const mod = window.APP_TOPICS ? window.APP_TOPICS.get(activeTopicId) : null;
        if (mod && typeof mod.getCurrentExportKey === 'function') {
          const curKey = mod.getCurrentExportKey();
          if (curKey && all.some(it => it.key === curKey)) defaultKey = curKey;
        }
      }
      exportState.selectedKeys = [defaultKey];
    }
    if (Object.keys(exportState.variantOrders).length === 0) {
      rerollVariantOrders();
    }
    if (activeTopicId && activeTopicId !== 'home') {
      const readyTopics = getReadyExportTopics();
      if (readyTopics.some(t => t.id === activeTopicId)) {
        exportState.topicFilter = activeTopicId;
      }
    }
    if ($('exp-variants-count')) {
      $('exp-variants-count').value = String(exportState.variantsPerItem || 1);
    }
    renderTopicFilter();
    renderItemsChecklist();
    if ($('export-modal')) $('export-modal').classList.remove('hidden');
    refreshPreview();
  }

  function bindEvents(getActiveContextFn) {
    if (!$('export-modal')) return;
    $('btn-close-export').onclick = () => $('export-modal').classList.add('hidden');
    $('export-modal').onclick = e => {
      if (e.target === $('export-modal')) $('export-modal').classList.add('hidden');
    };

    if ($('exp-topic-filter')) {
      $('exp-topic-filter').onchange = e => {
        exportState.topicFilter = e.target.value || 'all';
        renderItemsChecklist();
        refreshPreview();
      };
    }

    ['exp-title', 'exp-dept', 'exp-school', 'exp-group', 'exp-year', 'exp-subject', 'exp-duration', 'exp-code', 'exp-inc-geno', 'exp-inc-quiz', 'exp-inc-info'].forEach(id => {
      const el = $(id);
      if (el) {
        el.addEventListener('input', refreshPreview);
        el.addEventListener('change', refreshPreview);
      }
    });

    document.querySelectorAll('input[name="exp-role"]').forEach(r => {
      r.addEventListener('change', refreshPreview);
    });

    if ($('exp-variants-count')) {
      $('exp-variants-count').addEventListener('change', e => {
        exportState.variantsPerItem = Math.max(1, Math.min(4, Number(e.target.value) || 1));
        refreshPreview();
      });
    }

    if ($('btn-exp-reroll')) {
      $('btn-exp-reroll').addEventListener('click', () => {
        rerollVariantOrders();
        refreshPreview();
      });
    }

    if ($('btn-exp-current')) {
      $('btn-exp-current').addEventListener('click', () => {
        const ctx = typeof getActiveContextFn === 'function' ? getActiveContextFn() : {};
        const mod = ctx.activeTopicId && window.APP_TOPICS ? window.APP_TOPICS.get(ctx.activeTopicId) : null;
        const curKey = mod && typeof mod.getCurrentExportKey === 'function' ? mod.getCurrentExportKey() : null;
        const first = getFilteredItems()[0];
        exportState.selectedKeys = curKey ? [curKey] : (first ? [first.key] : []);
        renderItemsChecklist();
        refreshPreview();
      });
    }

    if ($('btn-exp-all')) {
      $('btn-exp-all').addEventListener('click', () => {
        const visible = getFilteredItems().map(it => it.key);
        visible.forEach(k => {
          if (!exportState.selectedKeys.includes(k)) exportState.selectedKeys.push(k);
        });
        renderItemsChecklist();
        refreshPreview();
      });
    }

    if ($('btn-exp-none')) {
      $('btn-exp-none').addEventListener('click', () => {
        const visibleSet = new Set(getFilteredItems().map(it => it.key));
        exportState.selectedKeys = exportState.selectedKeys.filter(k => !visibleSet.has(k));
        renderItemsChecklist();
        refreshPreview();
      });
    }

    if ($('btn-exp-rand')) {
      $('btn-exp-rand').addEventListener('click', () => {
        const items = getFilteredItems();
        const n = Math.max(1, Math.min(items.length || 1, Number($('exp-rand-count').value) || 1));
        $('exp-rand-count').value = n;
        const pool = items.map(it => it.key).sort(() => Math.random() - 0.5);
        exportState.selectedKeys = pool.slice(0, n);
        rerollVariantOrders();
        renderItemsChecklist();
        refreshPreview();
      });
    }

    if ($('btn-do-print')) {
      $('btn-do-print').addEventListener('click', () => {
        const list = exportState.mode === 'multi' ? buildExercisesList() : [1];
        if (window.APP_ANALYTICS) window.APP_ANALYTICS.trackExport(list.length, exportState.topicFilter);
        applyPrintPageRule(getPaperFooterText());
        $('print-area').innerHTML = buildWorksheetInnerHtml();
        commitExportedUsage();
        const isWebView = window.APP_CLOUD && window.APP_CLOUD.isInAppWebView && window.APP_CLOUD.isInAppWebView();
        if (isWebView) {
          alert('⚠️ Trình duyệt nhúng (Zalo/Messenger) thường chặn hộp thoại In/Lưu PDF. Thầy/cô hãy mở liên kết bằng Chrome để In/Lưu PDF, hoặc bấm "Tải file Word (.docx)" để lưu về máy.');
        }
        try { window.print(); } catch (e) {}
      });
    }

    if ($('btn-do-download-docx')) {
      $('btn-do-download-docx').addEventListener('click', downloadWorksheetDocx);
    }

    if ($('btn-do-download-html')) {
      $('btn-do-download-html').addEventListener('click', downloadWorksheetHtml);
    }
  }

  return {
    MAX_QUESTIONS: MAX_EXPORT_QUESTIONS,
    openModal,
    openDirectSheet,
    bindEvents,
    refreshPreview,
    collectExportedQuestions
  };
})();
