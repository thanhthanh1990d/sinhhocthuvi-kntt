# PROJECT_CONTEXT — Sinhhocthuvi-KNTT (Tiết kiệm Token & Bàn giao Phiên mới)

> **Hướng dẫn cho Agent ở phiên làm việc mới:** Chỉ đọc tệp này (~120 dòng) trước, sau đó dùng `Select-String` / `read_file` đúng dải dòng cần sửa theo bảng ánh xạ bên dưới — **không đọc toàn bộ 47 tệp JS/CSS** và không đọc các tệp dữ liệu lớn `*-extra.js` trừ khi cần chỉnh câu hỏi.

---

## 1. Thông Tin Hạ Tầng & Đóng Gói
| Thành phần | Giá trị hiện tại |
| :--- | :--- |
| **Thư mục mã nguồn** | `C:\Users\Admin\.gemini\antigravity\scratch\sinhhocthuvi-kntt` |
| **Kiến trúc** | 100% Static Web (HTML + CSS + Vanilla JS thuần) — Không cần backend |
| **Firebase / GA4** | Dự án `sinhhoc12ab` • Admin: `lythanhthanh1990d@gmail.com` • GA4: `G-382LG1MS0T` |
| **Lệnh build & cập nhật phiên bản** | `python scripts/build_dist.py` *(tự băm `?v=<sha256[:10]>` cho 49 CSS/JS, cập nhật `window.__APP_BUILD_VERSION__` trong `index.html`, sinh `version.json`, xuất bản offline `.html` + `.zip` trong `dist/`)* |
| **Máy chủ xem trước cục bộ** | `python -m http.server 8828 --bind 127.0.0.1 --directory "C:\Users\Admin\.gemini\antigravity\scratch\sinhhocthuvi-kntt"` |
| **Phiên bản mới nhất đã đóng gói** | `20261218-4a6a4906` |
| **GitHub & GitHub Pages** | `thanhthanh1990d/sinhhocthuvi-kntt` (`main`) • https://thanhthanh1990d.github.io/sinhhocthuvi-kntt/ |

---

## 2. Bản Đồ Mã Nguồn (Tính Năng ↔ Tệp ↔ Hàm Chính)

### A. Lõi Nền Tảng (`js/core/`)
- `version-guard.js` + `<script id="app-version-boot">` trong `index.html` + `netlify.toml`: Tự kiểm tra `version.json?t=...` (`no-store`), ép tải lại khi link cũ dính cache và tự xóa cờ `_cb` giữ nguyên `?gv=...&tpc=...&set=...&duel=...`.
- `app-shell.js`: Điều phối giao diện chính (`TOPICS`, Header, Tour, Share/QR `openShareModal`, Challenge `finishChallengeRun`, Teacher Portal `openTeacherPortalModal`, Admin 500-Teacher Manager `openAdminModal`).
- `cloud.js`: Firebase Auth + Firestore (`hub_teachers`, `hub_class_stats`, `hub_visits`, `hub_leaderboard`, `hub_daily_leaderboard`, `hub_duels`, `hub_review_sets`, `hub_vip_catalog`, `hub_settings`, `hub_qstats`, `hub_exchange_logs`, `hub_admin_key_pool`, `hub_key_leases`).
- `analytics.js`: PIN mặc định (`122026`), GA4, Webhook, Export CSV, `DEFAULT_ADMIN`.
- `student.js` & `challenge-engine.js` & `qr.js`: Nickname, XP, 12 danh hiệu, Top 10, Thách đấu theo `seed`, QR SVG offline ISO 18004.
- `practice-session.js`:
  - `APP_PRACTICE`: Luyện tập theo số câu (`5/10/15/20/30/Tất cả`), nút `🏁 Kết thúc luyện tập`, lưu lịch sử làm bài & gợi ý làm tiếp câu chưa làm.
  - `APP_QSTATS`: Thống kê tần suất sử dụng câu hỏi (`practice`, `exam`, `export`), đồng bộ `hub_qstats/{teacherUid}__{topicId}`, panel `renderTeacherQStatsPanel` trong Cổng Giáo viên.
- `teacher-bank.js` & `curated-curator.js`: Quản lý bộ đề GV, chống trùng lặp, Kho 2 cấp Cơ bản (60% NB-TH / 40% VD) & Kho tài nguyên cấp cao (`openCuratorWorkbenchModal`), Trao đổi câu hỏi 1:1 (`openQuestionExchangeModal`), `buildQuestionsWorksheetHtml`, `buildExamMatrixHtml` (Ma trận 2 chiều) & `buildExamSpecTableHtml` (Bảng Đặc tả chuẩn CV 7991), `shuffleQuestionsForVariant` (Mã đề `101..104`).
- `worksheet-export.js` & `docx-exporter.js`: Xuất phiếu chuẩn đề thi Bộ GD&ĐT (`Times New Roman`, header Sở/Trường/Tổ + Mã đề `101..104`, hỗ trợ `colspan`/`w:gridSpan`, `rowspan`/`w:vMerge`, `ws-page-break`, `hideStudentMeta` để in riêng Ma trận & Bảng đặc tả, nhúng SVG → PNG vào `.docx`, in PDF A4).
- `fun-fx.js`: Web Audio SFX, Confetti, nhãn `+XP`/`Combo` & bộ 4 linh vật Chibi SVG tự định vị né vùng thao tác.

### B. 7 Chuyên Đề (`js/modules/`)
| Chuyên đề | Tệp Logic | Tệp Dữ liệu gốc + Mở rộng (100 câu) |
| :--- | :--- | :--- |
| **1. Di truyền phân tử** | `molecular/molecular-module.js` | `molecular-data.js` + `molecular-extra.js` (100 câu) |
| **2. NST & Quy luật DT** | `inheritance/inheritance-module.js` | `inheritance-data.js` + `inheritance-extra.js` (100 câu) |
| **3. DT học Quần thể** | `population/population-module.js` | `population-data.js` + `population-extra.js` (100 câu) |
| **4. Phả hệ & DT Người** | `pedigree/pedigree-module.js` | `pedigrees.js` + `genetics.js` + `variants.js` + `pedigree-extra.js` (292 câu chuẩn) |
| **5. Tiến hóa** | `evolution/evolution-module.js` | `evolution-data.js` + `evolution-extra.js` (100 câu) |
| **6. Sinh thái học** | `ecology/ecology-module.js` | `ecology-data.js` + `ecology-extra.js` (100 câu) |
| **7. Ôn tập Cuối kỳ I** | `review-hk1/review-hk1-module.js` | `hk1-bank.js` (K12), `hk1-bank-10.js` (K10), `hk1-bank-11.js` (K11), `hk1-extra.js` (100 câu/khối), `hk1-curated-exams.js` (30 đề sưu tầm 2026–2027), `hk1-parser.js` |

---

## 3. Trạng Thái Hiện Tại & Việc Tiếp Theo (Cập nhật cuối buổi)
- **Đã hoàn thành, đóng gói (`20261218-4a6a4906`) & xuất bản GitHub Pages:**
  - Đủ 100 câu hỏi/chuyên đề (CĐ 1–6 + K10/K11/K12 ở CĐ 7) kèm thẻ kiến thức trọng tâm KNTT.
  - Chế độ Luyện tập thông minh (`APP_PRACTICE`) + Thống kê tần suất câu hỏi (`APP_QSTATS`).
  - Cơ chế tự cập nhật link cũ không đổi URL (`version.json` + Bootloader + `netlify.toml` + `build_dist.py`).
  - Định dạng xuất phiếu / Word `.docx` / In PDF chuẩn đề kiểm tra 4 phần (header Sở/Trường/Tổ, mã đề `101`, bảng Đ/S 3 cột, chân trang số trang).
  - Giao diện Admin xem đầy đủ & duyệt từng câu vào Kho Cơ bản / **Kho tài nguyên cấp cao** (giữ nguyên vị trí cuộn, không nhảy về câu #1, gộp chung 1 kho chuẩn per tier/topic/grade); sửa phân loại Nhận biết/Thông hiểu cho câu trả lời ngắn; **Trao đổi câu hỏi 1:1 theo lô (1–15+ câu)** kèm **hàng đợi lưu tạm 7 ngày** cho câu hệ thống tự tạo chưa duyệt.
  - **Tách vai trò Giáo viên / Học sinh (Phương án A):** Ở Chuyên đề 7 (`Ôn HK I`), Chế độ Giáo viên ẩn nút thi thử/thách đấu của HS, thay bằng `📤 Giao bài cho lớp`, `🖨️ Xuất đề thi mẫu`, `👁️ Xem thử như HS`; Cổng Giáo viên (`openTeacherPortalModal`) bổ sung tab `📤 Giao bài cho Lớp` (2 hình thức: Giao nhanh Link/QR & Giao theo đợt có hạn nộp) và nâng cấp tab `📊 Tiến độ Lớp học` với Tên/Lớp, Số câu đã làm, Điểm thi thử gần nhất, Chuyên đề còn yếu, và **Nhận xét tự động của hệ thống** (`buildStudentProgressReview`).
  - **Cải tiến Kho & Trao đổi 1:1:** Nạp 30 đề sưu tầm (`HK1_CURATED_EXAMS.getAll()`) vào bảng duyệt Admin kèm tùy chọn ẩn đề đã duyệt; gộp thẻ Cloud/Local trùng ở `Bộ đề riêng của bạn`; lọc chặt Kho cấp cao theo đúng Khối 10/11/12 + bổ sung mẫu Sinh 10/11; ẩn câu đã đổi & giới hạn **50 câu/ngày**; giao diện so sánh cặp câu hỏi 2 cột rõ ràng.
  - **Hiệu ứng Game hóa & Linh vật (`js/core/fun-fx.js`):** Âm thanh Web Audio API (Combo/Sai/Fanfare), Confetti, nhãn `+XP` / `Combo`, và bộ **4 linh vật Chibi SVG** (`Bé ADN`, `Bé Vi Khuẩn`, `Bé Mầm Xanh`, `Bé Tế Bào`) tự định vị né vùng thao tác, chạm vào có biểu cảm nhột/giật mình/vẫy tay & đổi bạn.
  - **AI Studio Word/PDF (`hk1-parser.js` & `review-hk1-module.js`):**
    - Đổi nhãn Bước 1 (`Nạp dữ liệu nguồn`) + nút `✨ Nạp và phân tích tự động`, tách `☁️ Lưu Cloud` & `📱 Tạo QR đề thi`, thêm 3 nút lọc Bước 2 (`⚠️ Cần xử lý trước`, `🖼️ Câu có ảnh / bảng`, `📄 Thứ tự tài liệu`), nút đổi nhanh Đ/S từng ý.
    - Trích xuất tự động ảnh nhúng `.docx` (`extractDocxMediaMap`, bỏ `<mc:Fallback>`), bảng gộp ô (`colspan`/`rowspan` qua `w:gridSpan`/`w:vMerge` → `q.tableHtml` với `.hk1-word-table`), và công thức OMML `<m:f>` / `<m:sSup>` / `<w:vertAlign>` (`AB/ab`, `Aa/Bb`, `X^H`, `X^h`).
    - Nhận diện tô đỏ/gạch chân cho cả `a-d` lẫn `A-D` Đúng/Sai (`[[MARKED:Đ]]`); gửi kèm ảnh `.docx`/dán cho Gemini (`extraImages`); hậu kiểm khóa nguyên văn + phương án/đáp án gốc (`localAnchor`) & bảng 1-1; đưa sai lệch AI và khung bảng đáp án 1 hàng Phần III (`detectTrailingAnswerBox`) vào thẻ **`💡 AI đánh giá & đề xuất chỉnh sửa`** để GV bấm duyệt.
    - Hiển thị phân số xếp tầng chuẩn SGK (`.hk1-frac` via `formatBioRichHtml`) + ảnh + bảng gộp ô đồng bộ ở cả Bước 2 và giao diện HS (`renderQuestionVisualBody`).
    - Tự động loại bảng bố cục đáp án `A/B/C/D` & `a/b/c/d` (`isChoiceLayoutCells`) khỏi `q.tableHtml` (chỉ giữ bảng số liệu thật), giữ nguyên tô đỏ/gạch chân trong bảng Word; nhắc AI điền đủ giải thích và bổ sung nút **`✏️ Sửa`** trực tiếp tại chỗ ở Bước 2 (`st.editingIdx`).
  - **Xưởng Biên soạn Đề chuẩn Bộ GD&ĐT (`20261218-b6dc5d7b` → `20261218-4a6a4906`, Tab 1 Giáo viên):**
    - Giao diện 3 bước Accordion tối ưu PC & Mobile: (1) Quy định trường + Khung cấu trúc + Nguồn Đề cương/Ngân hàng + thanh `% Đề cương` + `Số câu TL` & `Tự luận (đ)` + lưu **Mẫu quy định trường**; (2) Hàng ngang gọn (`.hk1-step2-row`) phân bổ `NB/TH/VD` toàn đề, **tùy chỉnh riêng `NB/TH/VD` cho câu Ngoài Đề cương** (`outsideCogMode`) & tỉ lệ Chương kèm số câu quy đổi/tồn kho; (3) Kiểm định ma trận thực tế, lọc nhanh `Tất cả / Ngoài Đề cương / Đề cương / Cần lưu ý`, thu gọn đáp án, **`🔄 Đổi câu`** lọc theo nguồn, xuất riêng **`📋 In Ma trận & Bảng đặc tả`** chuẩn CV 7991 (`buildExamSpecTableHtml`), xuất Word/PDF `1–4` mã đề (`101..104`, kèm `PHẦN IV. Tự luận` khi có câu tự luận), và giao bài cố định (`?set=...&shuffle=1`) hoặc đề động theo ma trận (`?matrix=...`).
  - **Nâng cấp AI Studio, Giải mã MathType OLE & Phần IV Tự luận (`20261218-ab1c6053` → `20261218-4a6a4906`):**
    - Chuyển sang kiến trúc **Hybrid Local-First theo lô 20 câu** (`solveQuestionBatchesWithGemini`, giãn nhịp `850ms`, giữ phần đã giải nếu lỗi quota, thanh tiến trình trực tiếp & **`➕ Nạp nối tiếp`** `st.appendMode`); thêm `analyzeSourceGradeAndSubject` cảnh báo lệch Khối 10/11/12 hoặc lệch Môn không phải Sinh học.
    - Giải mã **Word MathType OLE (`Equation.DSMT4` MTEF v5 & `Equation.3` MTEF v3) + fallback `.wmf`** (`readDocxZipEntries`, `readOleEquationNativeStream`, `decodeMtefEquationStream`, `decodeWmfMathText`) ngay trên trình duyệt để đọc công thức kiểu gene liên kết (`AB/ab`, `Ab/aB`, dấu `×`, `|`) trong cả đoạn văn lẫn ô bảng.
    - Hoàn thiện bóc tách đa phần/đa chủ đề (`detectDocumentSectionPart`, `isShortTopicHeadingLine`): bỏ qua tiêu đề bài học ngắn, tách chuẩn `I/II/III/IV`, Đúng/Sai dùng `I. II. III. IV.` hoặc 3–4 ý, đáp án `Đáp án là: ...`, chống trùng & xóa ảnh (`🗑️ Xóa ảnh`), ghép ảnh/bảng theo **đúng vị trí khối câu** (`st.docxMedia.blocks` trong `attachStudioMediaToDraft`) để không dán chéo giữa các phần; hỗ trợ đầy đủ **`type: 'essay'` (Phần IV Tự luận)** ở Studio, Luyện theo dạng, Thi thử online (HS gõ dàn ý + xem hướng dẫn chấm, không tính điểm tự động) và Xuất Word/PDF.
- **Lưu ý / Việc tiếp theo khi mở phiên mới:**
  1. Kiểm chứng thực tế: Thầy nạp lại file Word Sinh 11 vào **4. Tạo đề AI** ở phiên sau nếu có thêm mẫu đề cấu trúc mới.
  2. Nếu cần agent test trực tiếp trên Chrome: mở Chrome với Remote Debugging (`chrome://inspect/#remote-debugging`), hoặc bật lại máy chủ cục bộ tại `http://127.0.0.1:8828/`.
  3. Trên Firebase Console: nhớ copy lại **Firestore Rules** mới nhất trong mục **🔐 Quản trị → Bảo mật Firestore** (đã bổ sung `hub_qstats`, `hub_exchange_logs`, và nới biên độ `expiresAtMs`) rồi bấm **Publish**.
  4. Sau mỗi lần sửa code về sau: chạy `python scripts/build_dist.py` rồi `git push origin main` để GitHub Pages tự cập nhật.
