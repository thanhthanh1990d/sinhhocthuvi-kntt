/**
 * Bộ Hồ sơ Dạy học 7-trong-1 đồng bộ từ KHBD 2026 (Sinhhocthuvi-KNTT):
 *  - PHT & Rubric thang 10,0 điểm chi tiết (100% hướng dẫn học sinh khám phá bài học)
 *  - Vở ghi bài dạng điền khuyết khớp đề mục SGK (100% thuật ngữ Sinh học thật)
 *  - Bài giảng PowerPoint phong cách Canva (trực quan cho HS, KHÔNG chiếu giáo án GV!) + xuất .pptx thật
 *  - Bộ câu hỏi luyện tập 4 phần theo tỉ lệ nhận thức 4:3:2:1 (NB:TH:VD:VDC) & thẩm định đẩy vào Kho GV
 */
window.APP_LESSON_KIT = (function () {
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const nl2br = s => esc(s).replace(/\n/g, '<br/>');

  function getLessonObj(plan) {
    const cur = window.APP_LESSON_CURRICULUM;
    return (cur && plan && plan.lessonId) ? cur.getLessonById(plan.lessonId) : null;
  }

  function getLessonSections(plan) {
    const l = getLessonObj(plan);
    if (Array.isArray(plan.sgkSections) && plan.sgkSections.length) return plan.sgkSections;
    if (l && Array.isArray(l.sections) && l.sections.length) return l.sections;
    return [{ code: 'I', title: 'Khái niệm cơ bản' }, { code: 'II', title: 'Nội dung trọng tâm' }];
  }

  function getVisualHtml(plan, maxW = 540) {
    if (Array.isArray(plan.sgkImages) && plan.sgkImages.length) {
      return `<img src="${plan.sgkImages[0]}" style="max-width:100%;max-height:240px;border-radius:8px;border:1px solid #cbd5e1;display:block;margin:6px auto" />`;
    }
    const l = getLessonObj(plan);
    if (l && l.gold && typeof l.gold.diagramFn === 'function') {
      return l.gold.diagramFn().replace('max-width:600px', `max-width:${maxW}px`);
    }
    return '';
  }

  function getLessonUrl(plan) {
    const base = 'https://thanhthanh1990d.github.io/sinhhocthuvi-kntt/';
    const g = Number(plan && plan.grade) || 12;
    return `${base}?tpc=review-hk1&grade=${g}`;
  }

  /* ================= 1. PHIẾU HỌC TẬP (100% HƯỚNG HỌC SINH) & RUBRIC 10,0 ĐIỂM ================= */
  function renderPhtAndRubricHtml(plan) {
    const secs = getLessonSections(plan);
    const visHtml = getVisualHtml(plan, 520);
    const url = getLessonUrl(plan);
    const qrSvg = window.APP_QR ? window.APP_QR.toSvg(url, 84) : '';
    const isSteam = plan.planMode === 'steam';

    return `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;border-bottom:2px solid #0f172a;padding-bottom:8px;margin-bottom:10px">
        <div>
          <div style="font-size:15px;font-weight:bold;text-transform:uppercase">PHIẾU HỌC TẬP — ${esc(plan.title)}</div>
          <div style="font-size:12.5px;margin-top:3px">Môn: Sinh học ${plan.grade} &nbsp;|&nbsp; Họ và tên / Nhóm: ...................................... Lớp: .........</div>
        </div>
        ${qrSvg ? `<div style="text-align:center;flex-shrink:0">${qrSvg}<div style="font-size:9px">Quét làm thêm</div></div>` : ''}
      </div>

      <div style="font-size:12.5px;background:#f8fafc;border-left:3px solid #1d4ed8;padding:6px 10px;margin-bottom:10px">
        <strong>Hướng dẫn dành cho em:</strong> Đọc kĩ từng mục tương ứng trong sách giáo khoa Sinh học ${plan.grade}, quan sát hình/sơ đồ và hoàn thành các nhiệm vụ khám phá bên dưới.
      </div>

      ${visHtml ? `<div style="text-align:center;margin:6px 0 10px">${visHtml}</div>` : ''}

      ${secs.map((sec, idx) => `
        <div style="margin-bottom:10px;border:1px solid #334155;border-radius:6px;padding:8px 10px">
          <div style="font-weight:bold;color:#1e3a8a">Nhiệm vụ ${idx + 1} (${esc(sec.code)}. ${esc(sec.title)})</div>
          <div style="font-size:12.5px;margin:4px 0">${esc(sec.discoveryTask || `Dựa vào mục ${sec.code}. ${sec.title} trong sách giáo khoa, hãy tóm tắt những đặc điểm cốt lõi và nêu 1 ví dụ minh họa.`)}</div>
          <div style="margin-top:8px;border-bottom:1px dotted #94a3b8;height:22px"></div>
          <div style="border-bottom:1px dotted #94a3b8;height:22px"></div>
          <div style="border-bottom:1px dotted #94a3b8;height:22px"></div>
        </div>
      `).join('')}

      <div style="margin-bottom:12px;border:1px solid #334155;border-radius:6px;padding:8px 10px">
        <div style="font-weight:bold;color:#1e3a8a">Nhiệm vụ vận dụng</div>
        <div style="font-size:12.5px;margin:4px 0">Nêu 1 hiện tượng hoặc ứng dụng thực tế liên quan đến kiến thức bài "${esc(plan.title)}" mà em quan sát được trong đời sống.</div>
        <div style="margin-top:8px;border-bottom:1px dotted #94a3b8;height:22px"></div>
        <div style="border-bottom:1px dotted #94a3b8;height:22px"></div>
      </div>

      <h4 style="margin:14px 0 6px;border-top:2px dashed #94a3b8;padding-top:10px">BẢNG TIÊU CHÍ ĐÁNH GIÁ CHI TIẾT (RUBRIC — TỔNG 10,0 ĐIỂM)</h4>
      <table>
        <tr>
          <th style="width:24%;background:#f1f5f9">Tiêu chí (Điểm tối đa)</th>
          <th style="width:19%;background:#dcfce7">Xuất sắc</th>
          <th style="width:19%;background:#dbeafe">Đạt yêu cầu</th>
          <th style="width:19%;background:#fef3c7">Chưa hoàn thiện</th>
          <th style="width:19%;background:#fee2e2">Chưa đạt</th>
        </tr>
        <tr>
          <td><strong>1. Chính xác kiến thức (4,0 đ)</strong></td>
          <td><strong>3,5 – 4,0 đ:</strong> Đúng hoàn toàn các mục SGK, giải thích rõ cơ chế.</td>
          <td><strong>2,5 – 3,0 đ:</strong> Đúng ý chính, còn thiếu 1 chi tiết phụ.</td>
          <td><strong>1,5 – 2,0 đ:</strong> Chỉ nêu được khoảng 50% nội dung cốt lõi.</td>
          <td><strong>0 – 1,0 đ:</strong> Sai khái niệm trọng tâm hoặc bỏ trống.</td>
        </tr>
        <tr>
          <td><strong>2. Khám phá &amp; vận dụng (2,5 đ)</strong></td>
          <td><strong>2,0 – 2,5 đ:</strong> Trả lời logic, có ví dụ thực tế thuyết phục.</td>
          <td><strong>1,5 đ:</strong> Trả lời đúng yêu cầu, ví dụ còn đơn giản.</td>
          <td><strong>1,0 đ:</strong> Có cố gắng giải thích nhưng còn rời rạc.</td>
          <td><strong>0 – 0,5 đ:</strong> Chưa liên hệ được với bài học.</td>
        </tr>
        <tr>
          <td><strong>3. Khai thác hình / sơ đồ &amp; nguồn (2,0 đ)</strong></td>
          <td><strong>1,75 – 2,0 đ:</strong> Đọc đúng thông tin sơ đồ, ghi chú nguồn rõ ràng.</td>
          <td><strong>1,25 – 1,5 đ:</strong> Khai thác đúng các chi tiết chính trên hình.</td>
          <td><strong>0,75 – 1,0 đ:</strong> Còn bỏ sót chú thích quan trọng.</td>
          <td><strong>0 – 0,5 đ:</strong> Chưa khai thác sơ đồ/hình ảnh.</td>
        </tr>
        <tr>
          <td><strong>4. ${isSteam ? 'Thẩm mỹ &amp; trình bày (1,5 đ)' : 'Trình bày &amp; hợp tác (1,5 đ)'}</strong></td>
          <td><strong>1,25 – 1,5 đ:</strong> Sạch đẹp, khoa học${isSteam ? ', bố cục màu sắc hài hòa' : ''}, phối hợp nhóm tốt.</td>
          <td><strong>1,0 đ:</strong> Dễ đọc, đủ ý, hoàn thành đúng thời gian.</td>
          <td><strong>0,5 – 0,75 đ:</strong> Trình bày còn lộn xộn hoặc chậm tiến độ.</td>
          <td><strong>0 đ:</strong> Không nộp hoặc chưa hợp tác.</td>
        </tr>
      </table>
      <div style="text-align:right;font-size:12px;margin-top:6px"><strong>Điểm tổng: ........ / 10,0 điểm</strong> &nbsp;|&nbsp; Nhận xét: ..............................................................</div>
    `;
  }

  /* ================= 2. VỞ GHI BÀI ĐIỀN KHUYẾT (100% KIẾN THỨC SINH HỌC THẬT) ================= */
  function buildClozeNotes(plan) {
    if (Array.isArray(plan.clozeItems) && plan.clozeItems.length) return plan.clozeItems;
    const l = getLessonObj(plan);
    if (l && l.gold && Array.isArray(l.gold.cloze) && l.gold.cloze.length) {
      return l.gold.cloze.map(it => ({
        sec: it.sec,
        text: it.text,
        answer: it.answer,
        blanked: it.text.replace(it.answer, '________')
      }));
    }
    const secs = getLessonSections(plan);
    return secs.map(sec => {
      const txt = sec.summary
        ? sec.summary
        : `Nội dung chính của mục ${sec.code}. ${sec.title}: học sinh nắm vững cấu trúc, cơ chế và ý nghĩa sinh học trong bài "${plan.title}".`;
      const words = txt.match(/[a-zA-ZÀ-ỹ]{6,}/g) || ['sinh học'];
      const ans = words[Math.min(2, words.length - 1)] || 'sinh học';
      return {
        sec: `${sec.code}. ${sec.title}`,
        text: txt,
        answer: ans,
        blanked: txt.replace(ans, '________')
      };
    });
  }

  function renderClozeNotesHtml(plan, isTeacherKey) {
    const items = buildClozeNotes(plan);
    const bank = [...new Set(items.map(it => it.answer).filter(Boolean))].sort(() => 0.5 - Math.random());
    const grouped = new Map();
    items.forEach(it => {
      const key = it.sec || 'I. Kiến thức trọng tâm';
      if (!grouped.has(key)) grouped.set(key, []);
      grouped.get(key).push(it);
    });

    return `
      <div style="text-align:center;border-bottom:2px solid #0f172a;padding-bottom:6px;margin-bottom:10px">
        <div style="font-size:15px;font-weight:bold;text-transform:uppercase">VỞ GHI BÀI (${isTeacherKey ? 'BẢN GIÁO VIÊN — ĐÁP ÁN' : 'DẠNG ĐIỀN KHUYẾT'})</div>
        <div style="font-size:13px;font-weight:bold;margin-top:2px">${esc(plan.title)} — Sinh học ${plan.grade}</div>
      </div>
      ${!isTeacherKey ? `
        <div style="padding:7px 10px;border:1px dashed #0f766e;background:#f0fdfa;border-radius:6px;margin-bottom:10px;font-size:12.5px">
          <strong>Từ khóa gợi ý:</strong> ${bank.map(k => `<span style="display:inline-block;padding:1px 6px;margin:2px;background:#fff;border:1px solid #99f6e4;border-radius:999px">${esc(k)}</span>`).join('')}
        </div>
      ` : ''}
      <div style="font-size:13.5px;line-height:1.8">
        ${Array.from(grouped.entries()).map(([secTitle, arr]) => `
          <div style="margin-bottom:10px">
            <div style="font-weight:bold;color:#1e3a8a;margin-bottom:3px">${esc(secTitle)}</div>
            ${arr.map(it => {
              const line = isTeacherKey
                ? esc(it.text).replace(esc(it.answer), `<strong style="color:#b91c1c;text-decoration:underline">${esc(it.answer)}</strong>`)
                : esc(it.blanked).replace('________', '<strong style="color:#0f766e">........................</strong>');
              return `<div style="padding-left:10px;margin-bottom:4px">- ${line}</div>`;
            }).join('')}
          </div>
        `).join('')}
      </div>
    `;
  }

  /* ================= 3. BÀI GIẢNG POWERPOINT PHONG CÁCH CANVA (TRỰC QUAN CHO HỌC SINH) ================= */
  function buildSlides(plan) {
    const secs = getLessonSections(plan);
    const l = getLessonObj(plan);
    const hasCustomImg = Array.isArray(plan.sgkImages) && plan.sgkImages.length > 0;
    const imgSrc = hasCustomImg ? plan.sgkImages[0] : '';
    const hasSvg = Boolean(l && l.gold && l.gold.diagramFn);

    const palettes = [
      { bg: '0F172A', accent: '38BDF8', text: 'FFFFFF' }, // Cover: Midnight Navy
      { bg: '065F46', accent: 'FBBF24', text: 'FFFFFF' }, // Hook: Deep Emerald
      { bg: 'FFFFFF', accent: '1D4ED8', text: '0F172A' }, // Discovery: Clean White + Blue
      { bg: 'F0FDF4', accent: '059669', text: '0F172A' }, // Concept: Soft Mint
      { bg: 'FFFBEB', accent: 'D97706', text: '0F172A' }  // Quiz/Apply: Warm Cream
    ];

    const slides = [
      {
        theme: palettes[0],
        kicker: `SINH HỌC ${plan.grade} • KẾT NỐI TRI THỨC`,
        title: plan.title,
        subtitle: `Khám phá thế giới sống • ${plan.periods} tiết học tương tác`,
        bullets: [],
        visual: hasCustomImg || hasSvg,
        imgSrc,
        note: 'Slide bìa ấn tượng — chào đón học sinh vào bài học.'
      },
      {
        theme: palettes[1],
        kicker: 'KHỞI ĐỘNG • CÂU HỎI TÒ MÒ',
        title: 'Vì sao vấn đề này lại quan trọng với chúng ta?',
        subtitle: `Quan sát hình ảnh và suy nghĩ trong 60 giây`,
        bullets: [
          `Nêu 1 điều em ĐÃ BIẾT về "${plan.title}".`,
          `Đặt 1 câu hỏi em MUỐN KHÁM PHÁ trong bài học hôm nay.`
        ],
        note: 'Gợi mở thảo luận nhanh cặp đôi 1–2 phút trước khi vào bài.'
      }
    ];

    secs.forEach((sec, idx) => {
      slides.push({
        theme: idx % 2 === 0 ? palettes[2] : palettes[3],
        kicker: `KHÁM PHÁ KIẾN THỨC • MỤC ${sec.code}`,
        title: `${sec.code}. ${sec.title}`,
        subtitle: sec.discoveryTask ? 'Nhiệm vụ thảo luận nhanh:' : 'Quan sát sơ đồ / sách giáo khoa và rút ra kết luận:',
        bullets: [
          sec.discoveryTask || `Tìm hiểu các ý chính của mục ${sec.code}. ${sec.title} trong SGK.`,
          sec.summary ? `💡 Chốt nhanh: ${sec.summary}` : '💡 Thảo luận nhóm 3 phút và trình bày ngắn gọn.'
        ],
        visual: (idx === secs.length - 1 || idx === 1) && (hasCustomImg || hasSvg),
        imgSrc,
        note: `Slide học sinh khám phá mục ${sec.code}. ${sec.title}.`
      });
    });

    const qArr = Array.isArray(plan.generatedQuestions) ? plan.generatedQuestions.filter(q => q.type === 'mcq') : [];
    if (qArr.length) {
      const q1 = qArr[0];
      slides.push({
        theme: palettes[4],
        kicker: 'THỬ THÁCH NHANH • TƯƠNG TÁC',
        title: q1.question,
        subtitle: 'Chọn đáp án đúng nhất (giơ thẻ A / B / C / D)!',
        bullets: (q1.options || []).map((o, i) => `${['A', 'B', 'C', 'D'][i]}. ${o}`),
        note: `Đáp án đúng: ${['A', 'B', 'C', 'D'][q1.answer || 0]}. ${q1.explanation || ''}`
      });
    }

    slides.push({
      theme: palettes[0],
      kicker: 'TỔNG KẾT & LIÊN HỆ THỰC TIỄN',
      title: 'Ghi nhớ cốt lõi sau bài học',
      subtitle: 'Hoàn thành vở ghi & tìm 1 ví dụ thực tế quanh em',
      bullets: secs.map(s => `✓ ${s.code}. ${s.title}`),
      note: 'Chiếu QR luyện tập về nhà nếu cần.'
    });
    return slides;
  }

  function loadPptxGenJs() {
    if (window.PptxGenJS) return Promise.resolve(window.PptxGenJS);
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js';
      s.onload = () => window.PptxGenJS ? resolve(window.PptxGenJS) : reject(new Error('Không khởi tạo được PptxGenJS.'));
      s.onerror = () => reject(new Error('Không tải được thư viện PptxGenJS (kiểm tra kết nối Internet).'));
      document.head.appendChild(s);
    });
  }

  async function exportPptxFile(plan) {
    const PptxGenJS = await loadPptxGenJs();
    const pptx = new PptxGenJS();
    pptx.layout = 'LAYOUT_16x9';
    pptx.title = plan.title;
    pptx.author = plan.teacher || 'Giáo viên Sinh học';

    const slides = buildSlides(plan);
    slides.forEach((sl, idx) => {
      const slide = pptx.addSlide();
      const th = sl.theme || { bg: 'FFFFFF', accent: '1D4ED8', text: '0F172A' };
      slide.background = { color: th.bg };
      // Accent bar (Canva-inspired!)
      slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 0.22, h: 5.625, fill: { color: th.accent } });
      slide.addText(sl.kicker || '', { x: 0.6, y: 0.45, w: 8.8, h: 0.35, fontSize: 12, bold: true, color: th.accent });
      slide.addText(sl.title, { x: 0.6, y: 0.85, w: 8.8, h: 1.05, fontSize: idx === 0 ? 32 : 24, bold: true, color: th.text });
      if (sl.subtitle) slide.addText(sl.subtitle, { x: 0.6, y: idx === 0 ? 2.15 : 1.9, w: 8.6, h: 0.5, fontSize: 15, italic: true, color: th.bg === 'FFFFFF' || th.bg === 'F0FDF4' || th.bg === 'FFFBEB' ? '475569' : 'DBEAFE' });
      const bodyW = (sl.imgSrc && sl.visual) ? 5.1 : 8.6;
      if (sl.bullets && sl.bullets.length) {
        const runs = sl.bullets.map(b => ({ text: b, options: { bullet: true, breakLine: true } }));
        slide.addText(runs, { x: 0.6, y: 2.55, w: bodyW, h: 2.6, fontSize: 16, color: th.text, lineSpacing: 26, valign: 'top' });
      }
      if (sl.imgSrc && sl.visual) {
        try { slide.addImage({ data: sl.imgSrc, x: 6.0, y: 2.2, w: 3.5, h: 2.7 }); } catch (e) {}
      }
      if (sl.note) slide.addNotes(sl.note);
    });

    const fname = `Slide-${plan.grade}-${String(plan.title).replace(/[^a-zA-Z0-9À-ỹ]+/g, '-').slice(0, 36)}.pptx`;
    await pptx.writeFile({ fileName: fname });
  }

  function openSlidePresenter(plan) {
    const slides = buildSlides(plan);
    const visHtml = getVisualHtml(plan, 380);
    let idx = 0;
    const ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;z-index:13400;background:#020617;color:#fff;display:flex;flex-direction:column;';
    const draw = () => {
      const sl = slides[idx];
      const th = sl.theme;
      const isDark = th.bg === '0F172A' || th.bg === '065F46';
      ov.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 16px;background:rgba(15,23,42,0.92);border-bottom:1px solid #1e293b">
          <strong>📊 ${esc(plan.title)}</strong>
          <div style="display:flex;gap:8px;align-items:center">
            <span class="badge amber">${idx + 1} / ${slides.length}</span>
            <button type="button" id="lp-sl-close" class="small-btn danger-outline">✕ Thoát</button>
          </div>
        </div>
        <div style="flex:1;display:flex;align-items:center;justify-content:center;padding:20px">
          <div style="width:min(980px,96vw);min-height:480px;background:#${th.bg};color:#${th.text};border-left:14px solid #${th.accent};border-radius:18px;padding:34px 40px;box-shadow:0 24px 60px rgba(0,0,0,0.45);display:grid;grid-template-columns:${(sl.visual && visHtml) ? '1.25fr 0.9fr' : '1fr'};gap:20px;align-items:center">
            <div>
              <div style="font-size:0.86rem;font-weight:900;letter-spacing:1px;color:#${th.accent};margin-bottom:8px">${esc(sl.kicker || '')}</div>
              <h2 style="margin:0 0 10px;font-size:${idx === 0 ? '2.2rem' : '1.7rem'};line-height:1.2">${esc(sl.title)}</h2>
              ${sl.subtitle ? `<div style="font-size:1.05rem;opacity:0.82;margin-bottom:16px">${esc(sl.subtitle)}</div>` : ''}
              ${sl.bullets && sl.bullets.length ? `<ul style="font-size:1.12rem;line-height:1.68;margin:0;padding-left:20px">${sl.bullets.map(b => `<li style="margin-bottom:8px">${esc(b)}</li>`).join('')}</ul>` : ''}
            </div>
            ${(sl.visual && visHtml) ? `<div style="background:${isDark ? 'rgba(255,255,255,0.95)' : '#f8fafc'};padding:10px;border-radius:12px">${visHtml}</div>` : ''}
          </div>
        </div>
        <div style="display:flex;justify-content:center;gap:12px;padding:12px">
          <button type="button" id="lp-sl-prev" class="ctrl-btn" ${idx === 0 ? 'disabled' : ''}>← Trước</button>
          <button type="button" id="lp-sl-next" class="ctrl-btn export-primary" ${idx === slides.length - 1 ? 'disabled' : ''}>Tiếp →</button>
        </div>
      `;
      ov.querySelector('#lp-sl-close').onclick = cleanup;
      ov.querySelector('#lp-sl-prev').onclick = () => { if (idx > 0) { idx -= 1; draw(); } };
      ov.querySelector('#lp-sl-next').onclick = () => { if (idx < slides.length - 1) { idx += 1; draw(); } };
    };
    const onKey = e => {
      if (e.key === 'Escape') cleanup();
      else if (e.key === 'ArrowRight' || e.key === ' ') { if (idx < slides.length - 1) { idx += 1; draw(); } }
      else if (e.key === 'ArrowLeft') { if (idx > 0) { idx -= 1; draw(); } }
    };
    const cleanup = () => { window.removeEventListener('keydown', onKey); ov.remove(); };
    window.addEventListener('keydown', onKey);
    document.body.appendChild(ov);
    draw();
  }

  /* ================= 4. CÂU HỎI 4 PHẦN CHUẨN 4:3:2:1 ================= */
  function buildDefaultQuestions(plan) {
    const l = getLessonObj(plan);
    const g = Number(plan.grade) || 12;
    if (l && l.gold && Array.isArray(l.gold.questions) && l.gold.questions.length) {
      return l.gold.questions.map((q, i) => ({
        ...q,
        id: `lpq_gold_${i}_${Date.now().toString(36)}`,
        grade: g,
        approved: true
      }));
    }
    const t = plan.title;
    const levels10 = ['nb', 'nb', 'nb', 'nb', 'th', 'th', 'th', 'vd', 'vd', 'vdc'];
    const mcqs = levels10.map((lv, i) => ({
      id: `lpq_m_${i}_${Date.now().toString(36)}`,
      approved: true,
      type: 'mcq',
      level: lv,
      grade: g,
      question: `[${lv.toUpperCase()}] Câu hỏi ${i + 1} về kiến thức bài "${t}" (bấm "✨ AI sinh đủ bộ 4:3:2:1" để sinh nội dung chi tiết bám sát bài).`,
      options: ['Phương án A.', 'Phương án B.', 'Phương án C.', 'Phương án D.'],
      answer: 0,
      explanation: `Mức độ ${lv.toUpperCase()} — tỉ lệ 4:3:2:1 cho Phần I.`
    }));
    const tf = {
      id: `lpq_tf_${Date.now().toString(36)}`,
      approved: true,
      type: 'tf',
      level: 'th',
      grade: g,
      question: `Xét các nhận định sau về nội dung bài "${t}":`,
      statements: [
        { label: 'a', text: `[NB] Nhận định nhận biết về ${t}.`, answer: true },
        { label: 'b', text: `[TH] Nhận định thông hiểu về ${t}.`, answer: false },
        { label: 'c', text: `[VD] Nhận định vận dụng về ${t}.`, answer: true },
        { label: 'd', text: `[VDC] Nhận định vận dụng cao về ${t}.`, answer: false }
      ],
      explanation: 'Gồm đủ 4 mức NB / TH / VD / VDC trong cùng 1 câu Đúng/Sai.'
    };
    const shorts = ['nb', 'th', 'vd', 'vdc'].map((lv, i) => ({
      id: `lpq_s_${i}_${Date.now().toString(36)}`,
      approved: true,
      type: 'short',
      level: lv,
      grade: g,
      question: `[${lv.toUpperCase()}] Câu trả lời ngắn về bài "${t}".`,
      answer: '',
      explanation: `Mức độ ${lv.toUpperCase()}.`
    }));
    const essays = ['nb', 'th', 'vd', 'vdc'].map((lv, i) => ({
      id: `lpq_e_${i}_${Date.now().toString(36)}`,
      approved: true,
      type: 'essay',
      level: lv,
      grade: g,
      question: `[${lv.toUpperCase()}] Câu hỏi tự luận về bài "${t}".`,
      explanation: 'Hướng dẫn chấm theo thang điểm chi tiết.'
    }));
    return [...mcqs, tf, ...shorts, ...essays];
  }

  async function pushQuestionsToTeacherBank(plan) {
    const approved = (plan.generatedQuestions || []).filter(q => q && q.approved !== false);
    if (!approved.length) throw new Error('Hãy tích chọn ít nhất 1 câu hỏi đã thẩm định để đẩy vào Kho!');
    const cleanQs = approved.map(q => {
      const copy = { ...q };
      delete copy.approved;
      return copy;
    });
    const CLOUD = window.APP_CLOUD;
    const curUser = CLOUD && CLOUD.getCurrentUser ? CLOUD.getCurrentUser() : null;
    const newSet = {
      id: `set_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      title: `Câu hỏi bài dạy: ${plan.title}`,
      description: `Tạo & thẩm định từ Xưởng Soạn KHBD 2026 (${cleanQs.length} câu đủ 4 phần & 4 mức nhận thức)`,
      grade: Number(plan.grade) || 12,
      topicId: 'review-hk1',
      questions: cleanQs,
      ownerUid: (curUser && curUser.uid) || 'local',
      ownerName: (curUser && (curUser.displayName || curUser.email)) || 'Giáo viên',
      createdMs: Date.now()
    };

    if (CLOUD && CLOUD.isReady() && curUser) {
      const res = await CLOUD.saveReviewSet(newSet);
      if (!res.ok) throw new Error(res.error || 'Lỗi lưu Cloud.');
      return { set: newSet, isCloud: true };
    }
    try {
      const key = 'sh12_hk1_custom_sets_v1';
      const arr = JSON.parse(localStorage.getItem(key) || '[]');
      arr.unshift(newSet);
      localStorage.setItem(key, JSON.stringify(arr));
    } catch (e) {}
    return { set: newSet, isCloud: false };
  }

  function pushToTeachingJournal(plan) {
    const today = new Date().toISOString().slice(0, 10);
    const entry = {
      id: `jr_${Date.now().toString(36)}`,
      className: `Sinh ${plan.grade}`,
      date: today,
      period: 1,
      tags: [plan.planMode === 'steam' ? 'STEAM' : (plan.planMode === 'stem' ? 'STEM' : 'KHBD')],
      important: false,
      note: `Đã soạn & chuẩn bị giảng dạy: ${plan.title} (${plan.periods} tiết).`
    };
    try {
      const key = 'sh12_classroom_tools_v1';
      const data = JSON.parse(localStorage.getItem(key) || '{}');
      if (!Array.isArray(data.journal)) data.journal = [];
      data.journal.unshift(entry);
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (e) {
      return false;
    }
  }

  return {
    getLessonUrl,
    renderPhtAndRubricHtml,
    buildClozeNotes,
    renderClozeNotesHtml,
    buildSlides,
    exportPptxFile,
    openSlidePresenter,
    buildDefaultQuestions,
    pushQuestionsToTeacherBank,
    pushToTeachingJournal
  };
})();
