# PROJECT_CONTEXT — Sinhhocthuvi-KNTT (Tiết kiệm Token & Bàn giao Phiên mới)

> **Hướng dẫn cho Agent ở phiên làm việc mới:** Chỉ đọc tệp này (~120 dòng) trước, sau đó dùng `Select-String` / `read_file` đúng dải dòng cần sửa theo bảng ánh xạ bên dưới — **không đọc toàn bộ 47 tệp JS/CSS** và không đọc các tệp dữ liệu lớn `*-extra.js` trừ khi cần chỉnh câu hỏi.

---

## 1. Thông Tin Hạ Tầng & Đóng Gói
| Thành phần | Giá trị hiện tại |
| :--- | :--- |
| **Thư mục mã nguồn** | `C:\Users\Admin\.gemini\antigravity\scratch\sinhhocthuvi-kntt` |
| **Kiến trúc** | 100% Static Web (HTML + CSS + Vanilla JS thuần) — Không cần backend |
| **Firebase / GA4** | Dự án `sinhhoc12ab` • Admin: `lythanhthanh1990d@gmail.com` • GA4: `G-382LG1MS0T` |
| **Lệnh build & cập nhật phiên bản** | `python scripts/build_dist.py` *(tự băm `?v=<sha256[:10]>` cho 52 CSS/JS, cập nhật `window.__APP_BUILD_VERSION__` trong `index.html`, sinh `version.json`, xuất bản offline `.html` + `.zip` trong `dist/`)* |
| **Máy chủ xem trước cục bộ** | `python -m http.server 8828 --bind 127.0.0.1 --directory "C:\Users\Admin\.gemini\antigravity\scratch\sinhhocthuvi-kntt"` |
| **Phiên bản mới nhất đã đóng gói** | `20261224-e8e80a9c` *(commit `2b50c29`, đã xuất bản GitHub Pages)* |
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
- `fun-fx.js`: Web Audio SFX, cảnh báo lỗi (`playAlert`, `startAlertObserver`), Confetti, nhãn `+XP`/`Combo` *(đã tắt linh vật Chibi từ `20261219-d74b88dc`)*.
- `classroom-tools.js` + `classroom-games.js` + `classroom-seating.js` + `classroom-journal.js` + `css/classroom-tools.css`: Trọn bộ **8 tab Công cụ đứng lớp Giáo viên** (*Danh sách lớp* ghép 2 cột Excel VN, *Sơ đồ chỗ ngồi* 2–4 dãy/kéo-thả/khóa ghế/PNG+PDF A4, *Gọi tên* 4 hiệu ứng Vòng quay/Lật thẻ/Đua vịt/Bóng bay + Vé an toàn, *Đồng hồ*, *Chia nhóm*, *Ghi điểm tổ*, *Trò chơi lớp* Lật thẻ/ABCD/Đúng-Sai tốc độ, *Nhật ký dạy học* gắn thẻ/⭐/CSV) + **Trình chiếu Slide** (nền động Canvas ADN, mở đồng thời nhiều widget, `QR mở đề` nổi trên Slide).
- `duel-arena.js` + `css/duel-arena.css`: **Đấu trường Sinh học 2.0** (tái sử dụng `hub_duels`, KHÔNG cần đổi Firestore Rules): Sảnh Online thời gian thực (heartbeat 45s), lời mời trực tiếp, 3 mức cược XP (`+15/0`, `+30/−10`, `+50/−20`), giới hạn `5 lượt/ngày` & `2 lượt/đối thủ/ngày`, VS Card, đếm ngược `3–2–1`, tiến độ song song, chuỗi thắng, Bot Sinh học & banner vàng thông báo người thắng toàn hệ thống.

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
- **Đã hoàn thành, đóng gói (`20261224-e8e80a9c`) & xuất bản GitHub Pages:**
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
  - **Gộp bộ đề trùng, Lọc tiêu đề & Dán ảnh trong Sửa nhanh (`20261219-b5570dd5`):**
    - Thêm công cụ **`🧩 Gộp bộ đề`** (`mergeOwnQuestionSets`) trong `5. Kho đề & Nguồn chung` (lọc theo khối 10/11/12, chọn nhiều bộ Cloud/Local để hợp nhất, tự khử trùng câu ưu tiên giữ bản có ảnh/bảng/giải thích, tùy chọn xóa bộ cũ) + nút **`📥 Mở vào Studio`** trên từng thẻ bộ đề.
    - Mở rộng `isStandaloneSubheadingLine` lọc bỏ tiêu đề 2 dòng dạng `"Miễn dịch ở động vật\nB. MỘT SỐ CÂU HỎI THAM KHẢO"`; đồng bộ `QUESTION_VISUAL_HINT_RE` & gắn nút **`📋 Dán ảnh/bảng`**, **`🖼️ Chọn ảnh`**, **`🗑️ Xóa ảnh`** ngay trong hộp `✏️ Sửa` (giữ nguyên dữ liệu đang gõ nhờ `syncActiveEditBox`).
  - **Admin đổi tên tính năng trực tiếp, Âm thanh & Nút cảnh báo nhấp nháy (`20261219-e9fa2fdb`):**
    - Bổ sung chế độ **`✏️ Sửa tên trực tiếp`** (`#btn-admin-edit-labels`, chạm/click trực tiếp lên `[data-ui-label-key]` trên PC/Mobile qua `#sh12-label-rename-modal`) và tab Admin **`🏷️ Tên tính năng`** (`#admin-tab-labels`), lưu lên `hub_settings/platform` (`uiLabels`) & tự đồng bộ sang mọi người dùng qua `APP_SHELL.applyPlatformLabels()` + `APP_TOPICS.setLabelOverrides()`.
    - Bổ sung âm thanh cảnh báo riêng (`APP_FUN_FX.playAlert`, `startAlertObserver`) kèm hiệu ứng đổi màu nhấp nháy (`.fx-alert-btn`, `.fx-alert-box`, `.feedback-box.error`) cho các cảnh báo lỗi thao tác.
  - **Phân tách thanh công cụ 3 vai trò, Tự đăng nhập GV/Admin, Giới hạn xuất 150 câu & Đồng bộ Google Học sinh (`20261219-5b1c9f78`):**
    - Sửa `handleEntrySignedInUser` & `onAuthChange` để khi **Giáo viên / Quản trị** đăng nhập Google/Email sẽ tự nhận đúng vai trò (`role-teacher`/`role-admin`), đóng popup chào mừng và tự bật sẵn `teacherMode = true`.
    - **Học sinh:** ẩn nút `Giáo viên` khỏi thanh công cụ chính (chuyển vào `#student-modal` & màn hình chào mừng), giữ `Xuất Word/PDF` ở chế độ Phiếu Học sinh (không đáp án) kèm **giới hạn tối đa `150` câu/lần xuất** (`MAX_EXPORT_QUESTIONS`), bổ sung **đăng nhập & đồng bộ Google Cloud** trong `#student-modal` (`restoreStudentProgressForUser`, `APP_STUDENT.exportCloudSnapshot` / `importAndMergeCloudSnapshot` qua `hub_leaderboard/uid_{uid}` & `hub_users/{uid}`).
    - **Giáo viên & Quản trị:** ẩn cụm HS (`Luyện tập | Thử thách`, `Top 10`, `Lv.X (XP)`), đổi pill danh tính thành **`👩‍🏫 GV: [Tên]`** / **`🛡️ Admin: [Tên]`**, đổi nút bật/tắt đáp án thành **`👁️ Hiện/Ẩn đáp án`**, nút chuyển góc nhìn thành **`👁️ Xem đề`** (`↩️ Về giao diện GV` khi xem thử), làm nổi bật cụm Admin (`.admin-accent`) & gom `Hướng dẫn`/`Quy ước` vào menu **`⚙️ Khác ▾`** (`#admin-more-wrap`).
  - **Tối ưu giao diện Điện thoại (`390×844`) & Bỏ linh vật (`20261219-d74b88dc`):**
    - `#entry-modal` siêu gọn trong 1 màn hình điện thoại (bỏ hộp giới thiệu lặp lại, gộp ô Nickname + `Vào học` 1 hàng, `Luyện tập | Thử thách` 2 cột ngang, hiện sẵn `Khách`, `Hướng dẫn nhanh`, `Tôi là Giáo viên`).
    - Header 3 tầng mỏng (ẩn `#app-version-pill` trên mobile hết đè nút `☰`, chuyển mã phiên bản vào cuối menu `☰` `#mobile-menu-version`), giữ Pill `Lv` + `Luyện tập | Thử thách` cùng 1 hàng cả ở `<= 480px`, dropdown chuyên đề 1 dòng, banner lớp gọn `🏫 Lớp: gv_admin [×]`.
    - Chỉ trên mobile (`<= 768px`): ẩn mô tả dài sau nút **`ℹ️ Mô tả`** (`.mobile-desc-toggle` / `.mobile-collapsible-desc`), Trang Tổng quan 4 nút lưới `2×2`, Chuyên đề 7 đổi 3 nút chọn Khối thành 1 hàng **`Khối 10 | Khối 11 | Khối 12`**.
    - Bỏ hẳn linh vật Chibi (`js/core/fun-fx.js`, ngừng gọi `ensureMascot`), giữ nguyên âm thanh SFX, Confetti, nhãn `+XP` và cảnh báo nhấp nháy.
  - **Tối ưu không gian tương tác Thi thử, Luyện tập, 7 Chuyên đề & nút `▲` (`20261219-91a912c5`):**
    - **Thi thử (`review-hk1-module.js`, `review-hk1.css`):** gộp `.hk1-exam-sticky-bar` còn **1 đồng hồ đếm ngược duy nhất** + `Đã làm X/Y` + **`📋 Đáp án`** + `🏁 Nộp` + `✕`; ẩn đồng hồ/nút nộp trùng trong sidebar trên mobile (`<= 860px`); mặc định thu gọn `Bảng đáp án` để `Câu 1` hiện ngay; nâng cấp `getExamQuestionChipInfo()` hiển thị đáp án đã chọn ngay trên ô (`1: A`, `19: ĐSĐ-`, `23: 12`, `2: —`).
    - **Luyện tập (`practice-session.js`, `core.css`):** thêm thanh `.ps-live-bar` có **đồng hồ đếm lên (`MM:SS`)**, `Đã làm X/Y`, nút **`📋 Đáp án`** (thu gọn mặc định, xem lựa chọn từng câu & bấm nhảy nhanh) và nút **`🏁 Kết thúc`**.
    - **Dùng chung HS & GV (`app-shell.js`):** thêm nút tròn **`▲` quay về đầu trang** (`#btn-scroll-top`, tự hiện khi `scrollY > 260`) và cơ chế **`enhanceMobileDescriptions()`** dùng `MutationObserver` tự thu gọn mô tả dài (`>= 55` ký tự) thành nút **`ℹ️ Mô tả`** trên mobile (`<= 768px`) cho cả 7 chuyên đề (bao gồm `.title-row + p.helper-text`, `strong + div.helper-text`).
  - **Sửa lỗi Mã QR, Giao đề & Lịch sử đợt giao bài (`20261223-411280a5`, commit `ed90cdf`):**
    - **`js/core/qr.js`:** nâng cấp bộ tạo QR thuần JS lên chuẩn **ISO/IEC 18004 Phiên bản 1–12** (đầy đủ Group 1/Group 2 Reed-Solomon, `Version Info` cho V7+, 16-bit byte length cho V10+, tự chọn **ECC M** cho URL ngắn / **ECC L** cho URL dài tới **367 byte**, và vùng trắng **`quiet = 4` ô**), hết lỗi cắt cụt dữ liệu khi URL giao đề dài hơn 106 byte; hiện cảnh báo nếu link vượt quá giới hạn.
    - **`js/core/app-shell.js` (`openTeacherPortalModal`):** khi mở tab **`📤 Giao bài cho Lớp`**, đưa thẻ nổi bật **`Link & Mã QR GIAO ĐỀ / BÀI TẬP CHO HỌC SINH`** (`168px`) lên **trên cùng**, thu gọn link trang chủ lớp chung (`?gv=...`) xuống `<details>` phía dưới để tránh nhầm lẫn.
    - **Lưu đầy đủ từng đợt giao bài:** mỗi đợt phát hành giờ lưu kèm `url`, `grade`, `setId`, `shuffle`, `matrixParam`; hiển thị tới 20 đợt và có đủ 3 nút **`📋 Copy`**, **`📱 QR`** (nạp lại đúng link/QR đợt đó lên thẻ trên cùng), **`🗑️`** trên từng đợt *(đợt cũ trước bản cập nhật hiện ghi chú mở theo chuyên đề)*.
    - **`css/core.css`:** sửa lỗi 3 ô nhập liệu (*Tên đợt giao bài*, *Hạn nộp*, *Yêu cầu tối thiểu*) bị kéo cao `160px` do `.practice-input` dùng `flex: 1 1 160px` bên trong `.export-field` (`flex-direction: column`).
  - **Nâng cấp Phiên chiều/tối 23/12/2026 (`20261223-f8baa307` → `20261223-42617797`):**
    - **Nén URL Ma trận `m2~...` (`5c20467`):** rút gọn `?matrix=` từ ~500 byte xuống ~45–80 ký tự để luôn tạo được mã QR dễ quét; giữ tương thích ngược Base64 JSON cũ.
    - **Sửa nút `⏱️ Thi thử` trên bộ đề riêng của GV & Đổi tên tài liệu (`5c20467`, `b67596e`):** tự gán `outlineSetId = setObj.id`, `outlinePct = 100` (hết gắn nhầm toàn bộ câu thành `Ngoài Đề cương`), khử lặp `(Bộ thống nhất)`, thêm nút **`✏️ Đổi tên / Mô tả`** cho cả bộ đề riêng lẫn Kho Cơ bản / Kho Tài Nguyên Cấp Cao (đồng bộ cả `hub_vip_catalog`).
    - **Mở rộng `✏️ Sửa tên trực tiếp` (`d7fc41e`, `b67596e`):** gắn `data-ui-label-key` cho toàn bộ Banner Tổng quan (câu chào có biến `{ten}`), Lộ trình (`{ready}/{total}`), mô tả/chương/tiến độ 7 thẻ chuyên đề, tiêu đề/mô tả Kho Cơ bản & Kho Cấp Cao; tự dùng `<textarea>` cho mô tả dài (tối đa `320` ký tự).
    - **Tối ưu Luyện tập (`dd3b897`, `practice-session.js`):** mặc định **30 câu/lượt**, đồng hồ chỉ chạy khi chọn đáp án đầu tiên (`startedAt: null` → `00:00`), tự ẩn đáp án khi bấm `📘 Luyện tập` trên bộ đề của GV *(vẫn bật lại được bằng `👁️ Hiện/Ẩn đáp án`)*.
    - **Sửa chia sẻ Zalo / Messenger (`71df98e`, `app-shell.js`):** thay bảng Share mặc định của Windows bằng 2 nút riêng **`💬 Gửi qua Zalo`** & **`💙 Gửi qua Messenger`** (tự copy sẵn lời mời + link rồi mở thẳng app/web).
    - **Đề thi thử & Luyện tập từ GV trên giao diện Học sinh (`eee4b15`, `cloud.js`, `student.js`, `app-shell.js`, `review-hk1-module.js`):** chọn **Khối 10/11/12** ở `#entry-modal` (tự suy ra từ tên) & thẻ **`📌 Đề thi thử & Luyện tập từ Giáo viên`** trên Trang Tổng quan (ưu tiên đề lớp mình `?gv=` + đề công khai cùng khối, tự ẩn sau hạn mặc định 7 ngày); GV có nút **`📢 Mở cho HS` / `⏰ Gia hạn` / `🙈 Ẩn khỏi HS`**; đã bổ sung `|| resource.data.publishToStudents == true` vào Firestore Rules mẫu trong `index.html`.
    - **Nâng cấp Thống kê Đa thiết bị & CSV chuẩn Excel VN (`7b15503`, `cloud.js`, `app-shell.js`):** sửa `detectDeviceMeta()` hết gán nhầm `Windows (Điện thoại)`, tự **gộp trùng thông minh** (theo Email / XP+số câu+HĐH / Khách theo `(mã GV + HĐH)` kèm `×N`, vẫn hiển thị Khách), lọc bỏ mã GV rác (`Ib_oQAAQ...`), phân loại vai trò (`Admin`/`GV`/`HS`/`Khách`) & đánh giá tự động (`Cần hỗ trợ <50%`, `Tích cực`, `Chưa làm bài`), thêm nút **`🧹 Dọn X dòng trùng trên Cloud`**, bảng lọc trên Web & CSV tách riêng 3 cột số (`Số câu đúng`, `Tổng câu`, `Tỉ lệ đúng %`) + giờ Việt Nam (`Asia/Ho_Chi_Minh`); sửa lỗi `activeRefTeacherCode` → `getActiveTeacherRef()`.
  - **Cập nhật Phiên sáng 24/12/2026 (`20261224-d834fbb3` → `20261224-584aa329`):**
    - **Quyền xóa trùng `hub_users`, mô tả feed HS & badge bảng (`5f03fc3`):** thêm `allow delete: if isAdmin();` cho `hub_users/{docId}` trong mẫu Firestore Rules (`index.html`), thông báo tiếng Việt hướng dẫn Publish khi lỗi quyền (`cloud.js`), viết lại mô tả thân thiện HS cho thẻ **`📌 Đề thi thử & Luyện tập từ Giáo viên`** + gắn `data-ui-label-key` (`hub_feed_title`, `hub_feed_desc`), thêm `white-space: nowrap` cho badge vai trò/đánh giá trong bảng thống kê.
    - **Tối ưu Toàn màn hình laptop & tự bật khi vào bài (`f3072b8`, `core.css`, `app-shell.js`, `review-hk1-module.js`):** mở rộng layout fullscreen lên **`max-width: 96vw`**, tăng cỡ chữ đọc câu hỏi/lựa chọn lên **`17.5px`** (`16.5px` tổng thể trên `>= 1025px`), thu gọn thanh tiêu đề/banner lớp; thêm `tryEnterFullscreen()` tự bật fullscreen trên PC/Laptop (bỏ qua điện thoại/iOS Safari) khi bấm **`Bắt đầu thi thử`**, **`Luyện tập`**, **`Làm đề`/`Luyện ngay`**, và **`Thử thách`**.
  - **Cập nhật Công cụ Lớp học & Mini-game (`55252c4` → `aaa6459`, `20261224-8b6808bc`):**
    - Bổ sung **Công cụ Lớp học Giáo viên (5 tab)** & **Trình chiếu Slide** (`classroom-tools.js`, `css/classroom-tools.css`).
    - Sửa lỗi ghép tên 2 cột Excel tiếng Việt & tránh nhận nhầm tên `"Nam"` thành giới tính (`305a2bb`).
    - Bổ sung **Mini-game lớp học** (`classroom-games.js`: *Lật ô Tiles*, *ABCD Quiz*, *Đúng/Sai Tốc độ*) liên kết đồng bộ với Chia đội & Bốc thăm học sinh.
  - **Cập nhật Phiên tối 24/12/2026 (`bd3bb13` → `2b50c29`, `20261224-e8e80a9c`):**
    - **Sơ đồ chỗ ngồi lớp học (`bd3bb13`, `classroom-seating.js`):** chuẩn lớp THPT VN (2–4 dãy × 4–8 bàn × 2/4 ghế), kéo-thả / chạm đổi chỗ, khóa ghế `🔒`, xếp ngẫu nhiên / xen kẽ Nam–Nữ / thứ tự DS, đổi góc nhìn Bảng/Cuối lớp, xuất PNG (Canvas offline 1800px) & in PDF A4 ngang; đồng bộ qua `classroomTools.seatingByClass`.
    - **Nhật ký dạy học nhanh (`cde2fa5`, `classroom-journal.js`):** ghi chú theo Lớp/Ngày/Tiết (`1–10`), thẻ gắn nhanh, `⭐ Quan trọng`, phím `Ctrl+Enter`, lọc & tìm kiếm, xuất Excel CSV UTF-8 BOM; đồng bộ qua `classroomTools.journal`.
    - **Hiệu ứng Gọi tên mới (`0d077bb`, `classroom-tools.js`):** bổ sung **🦆 Đua vịt** (4–10 tay đua bứt tốc kịch tính) & **🎈 Bóng bay** (nổ bóng chọn HS) cùng âm thanh & confetti.
    - **Gói A — Sửa 3 lỗi & Nền động ADN (`e244d40`):** sửa trắng chữ modal chọn Mini-game, sửa thông báo **`🎯 Gọi tên HS`** bị ẩn sau game (`z-index: 13200`, append `document.body`), sửa **`📲 QR mở đề`** bị ẩn sau Slide (`#share-modal { z-index: 13350 !important; }`); thêm **nền động Canvas 2D ADN & phân tử bokeh** (nút bật/tắt `✨ Nền động`), khóa lưới cân đối **`4×4`** (Lật thẻ) & **`2×2`** (ABCD), và **mở đồng thời nhiều widget** (`⏱️ Đồng hồ`, `🏆 Điểm tổ`, `🎯 Gọi tên`, `Chuyển câu`) trên `📽️ Chiếu slide`.
    - **Gói B — `⚔️ Đấu trường Sinh học 2.0` (`2b50c29`, `duel-arena.js`, `css/duel-arena.css`):** Sảnh Online thời gian thực (tái sử dụng `hub_duels`, không cần sửa Rules), lời mời trực tiếp, 3 mức cược XP có khiên bảo vệ không âm XP, giới hạn `5 lượt/ngày` & `2 lượt/đối thủ/ngày`, VS Card, đếm ngược `3–2–1`, tiến độ song song, chuỗi thắng, Bot Sinh học & banner vàng thông báo người thắng toàn hệ thống.
- **Lưu ý / Việc tiếp theo khi mở phiên mới:**
  1. Kiểm chứng thực tế trên web GitHub Pages (`v20261224-e8e80a9c`): thử *Sơ đồ chỗ ngồi*, *Nhật ký dạy học*, *Đua vịt/Bóng bay*, *Slide nền động mở 3 widget + QR*, và *⚔️ Đấu Online* với 2 tài khoản/tab học sinh.
  2. Nếu cần agent test trực tiếp trên Chrome: mở Chrome với Remote Debugging (`chrome://inspect/#remote-debugging`), hoặc bật lại máy chủ cục bộ tại `http://127.0.0.1:8828/`.
  3. Trên Firebase Console: nhớ copy lại **Firestore Rules** mới nhất trong mục **🔐 Quản trị → Bảo mật Firestore** (đã bổ sung `hub_qstats`, `hub_exchange_logs`, `publishToStudents == true` cho `hub_review_sets`, `allow delete: if isAdmin();` cho `hub_users`, quyền tự đọc `hub_users/{uid}` cho HS đăng nhập Google, và nới biên độ `expiresAtMs`) rồi bấm **Publish**.
  4. Sau mỗi lần sửa code về sau: chạy `python scripts/build_dist.py` rồi `git push origin main` để GitHub Pages tự cập nhật.
