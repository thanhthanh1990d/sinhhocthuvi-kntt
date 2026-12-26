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
| **Phiên bản mới nhất đã đóng gói** | `20261226-a6b08e7d` *(đã đẩy GitHub Pages — tạm khóa quyền xem **Sách đúc túi** qua `hub_settings/platform.pocketBookVisibility`, mặc định `'admin'`)* |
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
- **Đã hoàn thành, đóng gói (`20261224-f36e53c6`) & xuất bản GitHub Pages:**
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
  - **Kiểm thử trực tiếp trên trình duyệt — Tối ưu Thách đấu Zalo & 4 tab Chuyên đề 7 (`20261224-514898e9`):**
    - **Thách đấu bạn bè cùng mã đề & Chia sẻ Zalo (`cloud.js`, `app-shell.js`, `core.css`, `index.html`, `review-hk1-module.js`):** rút gọn link thách đấu ~38% (**172 → 106 ký tự**, lược bỏ `seed=`, `scp=all`, `from=Bạn cùng lớp`, `grade=12`, `cnt=6` mặc định, tương thích ngược link cũ); bố cục **2 cột** hiển thị trọn vẹn QR **`170×170 px`** không cần cuộn trên laptop `1280×680`; thêm khung **`📝 Xem trước / chỉnh sửa tin nhắn gửi Zalo`** + thông báo đúng vai trò GV/HS + thẻ Open Graph (`og:*`); giữ nguyên `grade`/`setId`/`count` khi bấm `⚔️ Thách đấu bạn bè cùng mã đề` từ CĐ 7 và đồng bộ header `⏱️ Thử thách`.
    - **Đợt 1 tối ưu 4 tab Chuyên đề 7 (`review-hk1-module.js`, `css/modules/review-hk1.css`):** khóa thanh **5 tab gọn 1 hàng** (`display: flex !important; flex-wrap: nowrap`); sửa lỗi làm tròn `101%` (dùng phần dư lớn nhất luôn đúng **100%**), trừ điểm **`CL`** cho câu thiếu ảnh/bảng (`-25đ`) & trùng ý (`-15đ`), sửa ký tự ô vuông lỗi font (`📊`), xưng hô trung tính `thầy/cô`; đổi nhãn Tab 2 thành `🔎 Bộ lọc luyện tập (4 dạng)`; thêm bộ lọc `Tất cả / ⭐ Trường Chuyên / 📘 Chuẩn / Sở GD&ĐT` + ô tìm kiếm & căn đều đáy thẻ ở Tab 3; chuẩn hóa hiển thị `"tài khoảng"` → `"tài khoản"`, `"SH 11"` → `"SH11"`, đổi `✕` → **`🗑️`**, làm mờ nút `☁️ Xuất bản` khi disabled, đổi `Xem thô 500 GV` → `Quản lý bài nộp GV`.
    - **Đợt 2 thao tác Giáo viên (`review-hk1-module.js`):** Tab 2 thêm **`💾 Lưu thành Bộ đề riêng`** & **`📤 Giao bộ lọc cho lớp`** (tự tạo & mở Link/QR); Tab 3 thêm **`📥 Mở Studio`** (nạp thẳng 28 câu vào Tab 4 chỉnh sửa) & **`💾 Lưu riêng`** trên từng thẻ đề sưu tầm.
  - **Học hỏi từ Sach3D — Đợt 1: 6 Giao diện nền, Font tiếng Việt & `Sách đúc túi Sinh (10-11-12)` (`20261225-ac8163eb`):**
    - **`css/themes.css` + `js/core/theme-manager.js` (`window.APP_THEMES`):** Tích hợp bộ font Google **`Be Vietnam Pro`** + **`Barlow Condensed`**, mặc định sáng dịu **`Ngọc lục bảo / Lưới vở`**, nút **`🎨 Giao diện`** đổi nhanh **6 nền** (`Ngọc lục bảo`, `Đêm sao`, `Tinh vân`, `Bình minh`, `Bàn gỗ`, `Sáng tối giản`), lưu `localStorage` (`sh12_app_theme_v1`), tự đồng bộ độ tương phản header/nút.
    - **`v20261225-37f2e427` (học hỏi Timeline liên tục từ HeyProf + lọc chặt Khối/Tiến độ):** Viết lại `pocket-book-sims.js` trên **1 trục Timeline vật lý liên tục (`0→1000`)** phối màu đồng bộ KNTT (*mạch cũ xanh ngọc • mạch mới xanh dương • mồi RNA vàng hổ phách*), thanh kéo scrubber `%`, **7 nút bấm enzyme** (`Topoisomerase, Helicase, SSB, Primase, DNA pol III, DNA pol I, Ligase`) tự tua đúng pha, công tắc `Nhãn` & `A-T-G-C`, tab **Meselson–Stahl** (`Bán bảo toàn / Bảo toàn / Phân tán`). Gộp gọn **Bài 1 & Bài 2 còn 8 trang đầy đặn** (bỏ 2 trang trống cuối). Giữ nguyên **Fullscreen** qua `document.documentElement` khi chuyển Sách ↔ Luyện tập. Tự thu gọn thanh **`⚙️ Nguồn câu hỏi & Tùy chọn`** (`teacher-bank.js` khi `body.focus-practice-mode`), tự ẩn đáp án và chọn đúng `scope` của bài (`b01 → replication`, **25/25 câu**). `challenge-engine.js` & `duel-arena.js` **bắt buộc lọc theo Khối (`10/11/12`) & tiến độ học kì hiện tại** (`hk1` tháng 9–1 không bốc *Tiến hóa/Sinh thái* chưa học).
    - **`scripts/build_dist.py`:** bỏ qua URL `https://` bên ngoài khi đóng gói HTML offline đơn tệp.
    - **Sửa triệt để `⚔️ Đấu Online` & Nâng cấp `Thiệp QR Zalo` (`20261224-d168d6c0`, `duel-arena.js`, `app-shell.js`):** khớp đúng schema `APP_CHALLENGE` (`q.prompt`, `opt.label`, nhãn `A–H`, hình minh họa SVG `renderVisualHtml`, hỗ trợ câu trả lời số/ngắn có ô nhập + `Trả lời`/`Bỏ qua`, chấm điểm chuẩn `CHALLENGE.gradeQuestion`); nút `💬 Gửi qua Zalo` trên điện thoại ưu tiên `navigator.share` gửi thẳng vào app Zalo; trên PC thêm nút **`🖼️ Copy thiệp QR (dán Zalo)`** (Canvas PNG 760×380, fallback tải PNG).
    - **`📘 Xưởng Soạn KHBD 2026` — Bộ Hồ sơ Dạy học 7-trong-1 (`20261224-f36e53c6`, `lesson-curriculum.js`, `lesson-planner.js`, `lesson-kit.js`, `css/lesson-planner.css`, `cloud.js`):** nút **`📘 Soạn KHBD`** trên thanh công cụ GV (đồng bộ `hub_teachers/{uid}.lessonPlans`, không cần đổi Firestore Rules). Hỗ trợ **3 mô hình bài dạy**: `CV 5512` (4 hoạt động), `🧪 STEM` & `🎨 STEAM` (CV 3089 — 5 hoạt động + bảng `S–T–E–(A)–M` + tiêu chí sản phẩm); **Checklist kiểm định 2026 (`100/100`)** + 8 chip Năng lực số **TT 02/2025**; **nâng cấp chuẩn sư phạm thực tế**: bỏ quốc hiệu/ghi chú kỹ thuật, dùng dấu gạch `-`, đề mục **khớp SGK KNTT** (`I/II/III`), **sơ đồ DNA SVG** & ô chọn/dán **`Ctrl+V` ảnh SGK** dùng chung; **`PHT & Rubric`** 100% hướng HS + thang điểm chi tiết **`10,0đ`** (`4,0+2,5+2,0+1,5`); **`Vở ghi điền khuyết`** 100% từ khóa Sinh học thật (Bản HS/GV); **`Bài giảng PowerPoint`** phong cách **Canva 16:9** trực quan cho HS (`📽️ Chiếu web` + xuất `.pptx` thật qua `PptxGenJS`); **`Câu hỏi 4 phần`** chuẩn tỉ lệ nhận thức **`4:3:2:1`** (dữ liệu chuẩn vàng **19 câu DNA thật** cho Bài 1 Sinh 12, thẩm định đẩy thẳng vào Kho GV) + 1 chạm **`📓 Ghi Nhật ký dạy học`**.
- **Lưu ý / Việc tiếp theo khi mở phiên mới:**
  1. Bản cục bộ mới nhất **`v20261225-7c2f85ee`** *(CHƯA `git push` lên GitHub Pages — chờ user duyệt)*: đã **chuẩn hóa đồng bộ trọn bộ Bài 1, 2, 3, 4** lên chuẩn **`★ Đầy đủ`** (chi tiết quy chuẩn xem **mục 5** bên dưới):
     - **Bố cục sách (`deep-1` & `quiz-p1`):** bổ sung đầy đủ các mục SGK vào `deep-1` (Bài 3: *Thí nghiệm Jacob–Monod, Ý nghĩa & Ứng dụng*; Bài 4: *Cơ chế dạng hiếm `G*`, `5-BU`, Hậu quả & Vai trò*), chuyển hộp **`❓ Em có biết?`** (trái) & **`🌍 Khoa học và đời sống`** (phải) về `deep-1` xóa khoảng trống 35–45%, và sửa **`quiz-p1` chia cân đối `5 câu / 5 câu`** (compact fit, hết lệch `4/6`). Sửa lỗi khoa học **Câu 9 Bài 4** (nêu rõ đoạn bắt đầu từ codon 4 *HBB*).
     - **Mô phỏng Bài 3 (`Operon lac`):** mặc định lớp **`Cơ bản SGK (± Lactose)`** + công tắc **`+ Mở rộng Glucose (cAMP–CAP)`**; bổ sung ribosome dịch mã `mRNA lacI → R`, chuyển hoá `Lactose → Allolactose`, `RNA pol` dừng trước `O`, **1 sợi `mRNA polycistronic` (`Z–Y–A`)**, vòng phản hồi `β-gal` cắt `Lactose → Glu + Gal`, sửa `lacI⁻` (`R⁻ hỏng`), và thêm tab **`Đồ thị (Curve)`** trong `🔍 Phóng to`.
     - **Mô phỏng Bài 4 (`Đột biến gene`):** vẽ đủ **2 mạch DNA đối song (`mã hoá 5′→3′` + `khuôn 3′→5′` có LK H)** → `mRNA 5′→3′`; phân biệt **đúng 3 kiểu hình hồng cầu** (`HbS` → hình liềm; vô nghĩa/dịch khung → **hồng cầu nhỏ nhợt nhạt `β-thalassemia`**; đồng nghĩa → bình thường; sai nghĩa khác → đổi CN); hiện **nu lẻ cuối** khi lệch khung, dòng **`Gốc: <aa>` mờ**, mẫu **`Mất 3 nu`**, chú giải nhóm R; mở rộng tab 2 thành **`Nguyên nhân & Sửa sai`** đủ 3 chế độ động (**`5-BU` 3 lần tái bản**, **`Dạng hiếm G*`**, **`UV & NER` 6 bước**).
  2. **Bước tiếp theo khi user duyệt:** (a) `git commit` & `git push origin main` lên GitHub Pages; (b) áp dụng đúng **mục 5 (`Golden Lesson Standard`)** khi mở rộng sang **Bài 5 (*Công nghệ DT: PCR/CRISPR*)**, **Bài 7–11 (*Phân bào / Mendel / Hoán vị*)**, hoặc **Bài 18 (*Hardy–Weinberg*)**; (c) tùy chọn dọn tệp cũ `js/core/pocket-book-data.js`.
  3. Lưu ý khi kiểm thử Auth cục bộ: luôn mở **`http://localhost:8828/`** (KHÔNG dùng `127.0.0.1` vì Firebase Google OAuth chỉ cấp quyền cho `localhost`).
  4. Sau mỗi lần sửa code về sau: chạy `python scripts/build_dist.py` rồi `git push origin main` (khi user duyệt) để GitHub Pages tự cập nhật.

---

## 4. Kế Hoạch Đã Chốt (`/grill-me`, 25/12/2026) — Nâng Cấp Mô Phỏng Bài 2 (`Phiên mã` & `Dịch mã`)

> **Trạng thái:** ✅ **ĐÃ HOÀN THIỆN & KIỂM THỬ PASS TRỌN BỘ 4 MÔ PHỎNG BÀI 1–4 (`v20261225-7c2f85ee`, 25/12/2026)** trên **PC (`1280×800`)** và **Mobile (`390×844`)** với **0 lỗi Console**. Chờ user duyệt trước khi `git push` hoặc mở rộng sang Bài 5/7–11/18.

### A. 4 Quyết định đã chốt (được user phê duyệt)
1. **Kiến trúc & độ chi tiết:** Nâng cấp **Canvas 2D mặt cắt ngang độ phân giải cao (100% offline, mượt trên điện thoại)** — giữ nguyên phối màu **Ngọc lục bảo Sinhhocthuvi-KNTT** (không chuyển sang WebGL Three.js nặng).
2. **Bố cục phân tầng (2 tầng):**
   - **Trong trang sách (gọn gàng):** chỉ hiện nút thiết yếu (`Phiên mã | Dịch mã`, `Nhân thực | Nhân sơ`, `▶ Chạy / ↺`, thanh tua `%`, chip các giai đoạn, `🏷 Nhãn`, `🔍 Phóng to`, 1 dòng giải thích chuẩn).
   - **Trong cửa sổ `🔍 Phóng to` (phòng thí nghiệm tương tác đầy đủ):** mở thêm **cắt nối chọn lọc `Biến thể A / B`** (đủ exon vs bỏ exon 2), chế độ **`Polysome`** (nhiều ribosome trượt cùng 1 mRNA), **bảng đối chiếu `DNA → mRNA → aa`**, và **chạm đổi 1 base** để quan sát đột biến trực tiếp (im lặng / sai nghĩa / vô nghĩa).
3. **Trình tự mẫu & chuẩn thuật ngữ SGK 12 KNTT:**
   - Trình tự ngắn, dễ nhớ: **`AUG – UUC – GGA – ACG – UAA`** (`Met – Phe – Gly – Thr – STOP`; bên **Phiên mã** mở rộng thêm đoạn **exon 1 – intron – exon 2 – intron – exon 3** để minh họa splicing).
   - Hiển thị đầy đủ **3 khoang `E – P – A`**, **chiều đối song `5′→3′` / `3′→5′`**, phân biệt **`Met` (nhân thực) vs `fMet` (nhân sơ)** trong chú thích gọn, và **yếu tố giải phóng (Release Factor)** tại mã dừng `UAA`.
4. **Phạm vi đợt tới:** Tập trung làm hoàn chỉnh **dứt điểm Bài 2 (`Phiên mã` + `Dịch mã`)**, sửa luôn lỗi rớt dòng tiêu đề & nút `🔍 Phóng to`, kiểm thử trực tiếp trên **PC & Mobile `390×844`** để user duyệt trước khi nhân rộng sang **Bài 3 (*Operon lac*) / Bài 4 (*Đột biến gene*)**.

### B. Danh sách lỗi hiện tại cần xóa bỏ ở `pocket-book-sims.js` (dòng 489–691)
- **Phiên mã (`tx`):** chỉ là 1 khối bầu dục cam giữa 2 đoạn xoắn (thiếu bóng phiên mã mở lộ **mạch khuôn `3′→5′` vs mạch mã hoá `5′→3′`**); thiếu chữ cái nucleotide (`A-U, T-A, G-C, C-G`); thiếu **vùng khởi động `P` / điểm `+1` / vùng kết thúc `T`**; mRNA chỉ là vạch thẳng xanh bay lên trên (thiếu **lai DNA–RNA**); thiếu chế biến tiền mRNA nhân thực (**mũ `5′`, cắt intron nối exon, đuôi `poly-A`**); thiếu phân biệt **nhân sơ** (kẹp tóc kết thúc & dịch mã đồng thời); nhãn `DNA đóng xoắn lại` hiện cứng từ `t = 0`.
- **Dịch mã (`tl`):** ribosome chỉ là 2 elip nhỏ đè lên **1 codon** (phải ôm 2–3 codon với 3 khoang **`E–P–A`**); tRNA chỉ là ô chữ nhật vàng phẳng (phải dáng **chữ L / lá chẻ ba** với vòng **anticodon `3′→5′`**); nhảy cứng theo `Math.round(pos)` (thiếu chu trình **3 nhịp lặp lại mỗi codon**: *vào `A` → tạo liên kết peptide / chuyển chuỗi từ `P` sang `A` → dịch chuyển 1 codon `A→P`, `P→E` & đẩy tRNA trống rời `E`*); hạt amino acid sát nhau & bị cụt chữ (`M..`, `P..`, `G..`); tại **`UAA`** vẽ `tRNA:—` thay vì **yếu tố giải phóng**; thiếu chế độ **Polysome**.
- **Giao diện khung sách (`pocket-book.css`):** tiêu đề `Mô phỏng liên tục • Phiên mã & Dịch mã` và nút `🔍 Phóng to` bị rớt dòng xấu (`Phóng / to`, `Dịch / mã`) trên khung nửa trang → rút gọn tiêu đề & thêm `white-space: nowrap; flex-shrink: 0`.

### C. Đặc tả thiết kế mới cho Bài 2 (học hỏi cấu trúc HeyProf, màu KNTT)
- **Bảng màu thống nhất (`KNTT Emerald-Academic`):** Mạch mã hoá `#0f766e` (xanh ngọc đậm) • Mạch khuôn `#14b8a6` (xanh ngọc sáng) • mRNA `#0284c7` (xanh dương) • Intron xám dịu `#94a3b8` • Mũ `5′` & RNA pol vàng hổ phách `#f59e0b`/`#d97706` • Tiểu phần lớn ribosome `#0f766e`, tiểu phần bé `#64748b` • Base chữ rõ nét: `A` đỏ san hô, `T` vàng, `G` xanh lá, `C` xanh dương, `U` tím • Yếu tố giải phóng hồng dịu `#e11d48` • Nền canvas `#f2f8f7` / `#f4f6fb`.
- **Phiên mã (`tx`) — 1 trục timeline `0 → 1000`:**
  - *Nhân thực (6 pha):* `1. Khởi đầu (P/+1)` → `2. Tháo xoắn & Mở bóng` → `3. Kéo dài (lai DNA–RNA ~8 bp, A–U/T–A/G–C/C–G)` → `4. Cắt nối intron/exon & Mũ 5′` (chọn Biến thể A/B trong Zoom) → `5. Kết thúc (T) & Gắn đuôi poly-A` → `6. Xuất nhân (mRNA trưởng thành)`.
  - *Nhân sơ (4 pha):* `1. Nhận diện P (−35/−10)` → `2. Mở bóng tại +1` → `3. Kéo dài (không intron)` → `4. Kẹp tóc kết thúc & Ribosome bám dịch mã đồng thời`.
- **Dịch mã (`tl`) — 1 trục timeline `0 → 1000` chia nhịp rõ:**
  - *Khởi đầu:* tiểu phần bé bám mRNA (`5′→3′`, mũ `5′` ở nhân thực / vùng Shine–Dalgarno ở nhân sơ), **tRNA khởi đầu (`Met` / `fMet`, anticodon `3′-UAC-5′`)** khớp **`AUG`**, tiểu phần lớn lắp vào đặt tRNA vào **`P`**, khoang **`A`** trống.
  - *Kéo dài (mỗi codon đủ 3 nhịp con mượt):* (a) **tRNA-aa mới vào khoang `A`** khớp đối song từng base → (b) **Peptidyl transferase (rRNA)** nối liên kết peptide, chuyển chuỗi từ `P` sang `A` → (c) **Dịch chuyển đúng 1 codon** (`A→P`, `P→E`), **tRNA trống rời `E`**. Hạt aa giãn cách thoáng (chữ `Met`, `Phe`, `Gly`, `Thr` sắc nét, không cụt).
  - *Kết thúc (`UAA`):* **Yếu tố giải phóng (Release Factor)** vào khoang `A` → thủy phân cắt giải phóng chuỗi polypeptide → tách rời 2 tiểu phần ribosome khỏi mRNA.
  - *Trong `🔍 Phóng to`:* công tắc **`Polysome`** (4–5 ribosome đồng thời trên 1 mRNA từ chuỗi ngắn ở `5′` đến chuỗi dài ở `3′`), **bảng đối chiếu `DNA → mRNA → aa`** + **chạm đổi 1 base** cập nhật live.
- **Tệp dự kiến sửa:** `js/core/pocket-book-sims.js`, `css/pocket-book.css` (chỉ kiểm tra dòng chạm nút Zoom & layout sim). **QA bắt buộc:** PC (`1280×720+`) & Mobile (`390×844`), kiểm tra `0` lỗi Console, kiểm tra `🔍 Phóng to` giữ đúng trạng thái `t`/`proc`/`org`, chạy `python scripts/build_dist.py`.

### D. Bản đồ mô phỏng HeyProf.app lưu sẵn (dùng cho các phiên sau, không cần quét lại)
- **Bài 1 (DNA & Tái bản):** `dna-helix-3d`, `dna-replikation`, `replikation`, `meselson-stahl`, `telomer-endproblem`
- **Bài 2 (Phiên mã, Dịch mã, Mã DT):** `transkription`, `translation`, `code-sonne`, `nirenberg-experiment`, `leserahmen-satz`
- **Bài 3 (Điều hoà — Operon lac):** `genregulation-operon` (*lac* & *trp*, bảng chân trị, đường cong động học, 7 bài đột biến `lacI⁻`/`lacOᶜ`)
- **Bài 4 (Đột biến gene):** `mutation-visualizer` (*HBB* → HbS → hồng cầu liềm, NST, UV), `sichelzelle-kapillare`
- **Bài 5 (Công nghệ DT):** `gentechnik-klonierung`, `pcr-gelelektrophorese`, `crispr-cas9`
- **Bài 7–13 (NST, Mendel, Phả hệ):** `nukleosom-chromatin`, `mitose`, `meiose`, `punnett-square`, `kreuzungs-werkstatt`, `stammbaum-analyse`
- **Bài 18–22 (DT Quần thể & Tiến hoá):** `hardy-weinberg-drift`, `malaria-heterozygotenvorteil`, `selektions-simulator`, `artbildung-isolation`, `kladogramm-leser`
- **Bài 24–31 (Sinh thái):** `oekosystem-kreislaeufe`, `lotka-volterra`
- *(Tất cả nằm dưới gốc `https://www.heyprof.app/en/demo/<slug>`.)*

---

## 5. Bộ Quy Chuẩn Biên Soạn Sách Đúc Túi (`Master Standard` — Chốt 26/12/2026, `v20261226-d98f7e92`)

> Áp dụng **bắt buộc** cho mọi chương/bài mở rộng tiếp theo (**đã hoàn tất & QA PASS: Chương I `Bài 1–6` + Chương II `Bài 7–14` = `107 trang`, 9 mô phỏng tương tác**).

### 5.1. Kiến Trúc Phân Trang Linh Hoạt & Tách Ôn Tập Chương
1. **Dùng luồng trang đơn `buildPages()`** — **KHÔNG** dùng `buildSpreads()` cứng `8 trang/bài`; bài mới bắt đầu ngay ở trang kế tiếp (lẻ hoặc chẵn đều được, `.pb-page-left` & `.pb-page-right` tự căn khít header tràn mép).
2. **Số trang tuỳ biến theo dung lượng SGK thực tế (`≤ 10 trang/bài`):** bài ngắn/thực hành `2 trang`, bài chuẩn `3 trang`, bài dài nhiều cơ chế `4–5 trang`.
3. **Tách riêng `Ôn tập Chương X`** (đủ 4 dạng thức *Trắc nghiệm • Đ/S • TLN • Tự luận*, gắn tag nguồn `[Bài X]`, dùng **`chunkEven(arr, maxPerPage)`** để chia đều các trang, **tuyệt đối không để trang cuối mồ côi 1–2 câu**).
4. **Ẩn hoàn toàn badge mức độ nhận thức (`.pb-q-lv`: `NB/TH/VD/VDC`)** trên giao diện học sinh trong Sách đúc túi *(giữ nguyên thuộc tính `lv` trong `pocket-book-quizzes.js` để GV lọc ma trận đề)*.

### 5.2. Giao Diện Mục Lục (`TOC`) & Trang Đọc Phong Cách Sách In
1. **Mục lục 2 chế độ:** **`⊞ Dạng thẻ`** (mặc định tối giản: chỉ `BÀI X` + tiêu đề + pill gọn **`X trang`**, **BỎ hoàn toàn** `★ Đầy đủ`, `✓ Sâu`, `✓ Thực hành`, `Tóm tắt`; `white-space: nowrap` cho `Mở đọc →` / `Làm bài →`) và **`☰ Sách in`** (2 cột chấm `.......` + số trang bắt đầu như Sach3D, 1 cột trên mobile).
2. **Trang mở đầu (`hero`):** header màu tràn mép (số `01` lớn + phụ đề tiếng Anh) + thẻ **`◎ YÊU CẦU CẦN ĐẠT`** + `Mở đầu`/`I.` + `Em có biết?` (nếu cân đối).
3. **Trang nối tiếp (`cont`):** running header nhỏ gọn `Bài X · Tên bài (tiếp theo)` (`Chương X` không rớt dòng) + bảng tổng hợp + công thức + **`▶ Ví dụ giải mẫu` thu gọn (`<details>`)** + `Khoa học & Đời sống` + `Tự kiểm tra` + hàng nút cuối.

### 5.3. Chuẩn Chống Trang Trống (`Anti-Blank-Space Standard`)
1. **Ngưỡng cứng:** Mọi trang đơn **`fill ≥ 75%`** (đo bằng `.pb-page-inner.scrollHeight`, không tính kéo giãn CSS Grid); mọi cặp trang đôi **`delta ≤ 15%`**; hướng tới khung gọn **`600–680px`** trên `1280×800` *(chấp nhận ~`740–870px` khi trang có bảng/mô phỏng dày miễn 2 trang cân đối và không rỗng giữa trang)*.
2. **CẤM `margin-top: auto`** trên hộp nội dung (`.pb-dyk-box`, `.pb-life-box`, `.pb-core-box`) — chỉ giữ cho `.pb-page-foot` và `.pb-page-actions`.
3. **2 lớp bảo vệ bắt buộc:**
   - Lọc mọi mảng `blocks[]` qua **`safeBlocks(pg, desired)` (`hasBlockData`)** — cấm tạo trang chứa block rỗng/chưa có dữ liệu.
   - Mọi trang `sim` phải kèm **`simExtras`** (`prompt` + **`📌 Điểm chốt mô phỏng` (`SIM_TAKEAWAYS`)** hoặc **`table`** đẩy từ trang `cont` sang).
4. **Kiểm định:** Dùng **`window.APP_POCKET_BOOK.auditLayout(fromSpread, toSpread)`** trong DevTools Console (hoặc đo DOM thực tế từng cặp trang đôi) trước khi chuyển sang chương tiếp theo.

### 5.4. Chuẩn Mô Phỏng Tương Tác Canvas 2D & Độ Chính Xác Khoa Học
1. **100% Canvas 2D offline độ nét cao**, phối màu đồng bộ **Emerald-Academic KNTT** (`#0f766e` xanh ngọc • `#ea580c` cam đất ấm • `#0284c7` xanh dương • `#eab308` vàng hổ phách • `#dc2626` đỏ cảnh báo • nền `#f2f8f7`), **KHÔNG vẽ tiêu đề trùng bên trong canvas** đè nút `▶ Chạy` / `↺` / `🏷 Nhãn` trên mobile `390×844`.
2. **Học hỏi SciSim & HeyProf — hình ảnh sinh học thật thay vì ô chữ khô khan:**
   - Trực quan hoá **hạt đậu tròn/nhăn, hoa tím/trắng** (Mendel), **đủ 4 chromatid trao đổi đoạn khảm 2 màu** (Hoán vị), **sợi kéo dãn liên tục 1 chiều** (Đóng xoắn NST, cấm dùng hình chữ nhật trơn!), **2 mạch DNA đối song `5′→3′`/`3′→5′`**, **cơ chất chuyển hoá & ribosome dịch mã** (Operon lac), **hồng cầu đúng 3 kiểu hình** (Đột biến gene).
   - **Tương tác dữ liệu thật:** cỡ mẫu `10 → 100 → 1000 → 7324`, thanh trượt tần số/chu kì, nút đối chiếu **`Lí thuyết vs Thực nghiệm`**, và công tắc kiểm chứng sai sót (`EcoRI ≠ HindIII`, `lacI⁻`, `NHEJ/HDR`).
3. **Khuôn thẻ thống nhất:** `.pb-sim-head` & `.pb-sim-head-actions` có `flex-wrap: wrap`; `🔍 Phóng to` (`pb-nowrap-btn`) mở phòng lab chuyên sâu; `mountActiveSims()` tự mount được trên **cả trang trái lẫn trang phải**; mọi `smooth(t, a, b)` hoàn tất trước điểm giữa pha `(start + end) / 2`.
4. **Checklist kiểm thử trước khi chốt:** `0` lỗi Console • PC `1280×800` + Mobile `390×844` (`0px` tràn ngang) • nhãn canvas không va chạm • cập nhật `SIM_PROMPTS` khớp đúng nút/tab mới • `python scripts/build_dist.py` • cập nhật `PROJECT_CONTEXT.md`.

---

## 6. Ghi Nhớ Trạng Thái Đóng Phiên (26/12/2026 — Máy chủ cục bộ đang mở)
- **Bản mới nhất đã đóng gói & xuất bản (`origin/main`):** **`20261226-53d8f033`** (`dist/sinhhocthuvi-kntt-ban-chinh-thuc.html` `3512.3 KB` + `dist/sinhhocthuvi-kntt-web.zip` `898.3 KB`, `73` files).
- **Đã hoàn tất & QA PASS (`0` Console errors, PC `1280×800` & Mobile `390×844` — toàn sách `116 trang`, 100% Phần Bốn `Bài 1–18`):**
  - **Chương I (`Bài 1–6` + `Ôn tập Chương I`):** `3, 5, 3, 3, 4, 2` trang + `17 trang` ôn tập (`50 MCQ • 5 Đ/S • 20 TLN • 20 TL`) • 5 mô phỏng Canvas 2D (`b01..b05`).
  - **Chương II (`Bài 7–14` + `Ôn tập Chương II`):** `3, 4, 2, 2, 4, 3, 4, 2` trang + `14 trang` ôn tập chia đều (`42 MCQ • 7 Đ/S • 14 TLN • 14 TL`) • 4 mô phỏng Canvas 2D chuẩn SciSim (`b07` kéo dãn liên tục, `b08` Vườn đậu + Punnett hạt đậu thật, `b11` Giảm phân 4 chromatid khảm 2 màu + `f`, `b13` Phả hệ 3 thế hệ) + vẽ lại `SVGS.chrom` (Bài 12) + ẩn badge `.pb-q-lv`.
  - **Chương III (`Bài 15–17` + `Ôn tập Chương III`):** `3, 2, 2` trang + `5 trang` ôn tập (`12 MCQ • 2 Đ/S • 4 TLN • 4 TL`) • mô phỏng **`b15`** (*Hoa phấn Correns + Phả hệ mtDNA*), gỡ sơ đồ nhầm `SVGS.hardy` ở `b17`.
  - **Chương IV (`Bài 18` + `Ôn tập Chương IV`):** `3 trang` + `5 trang` ôn tập (`10 MCQ • 1 Đ/S • 4 TLN • 4 TL`) • mô phỏng **`b18`** (*Cân bằng Hardy–Weinberg ô diện tích/parabol — đã sửa khớp nhãn `q²` trái / `p²` phải + Phiêu bạt di truyền `N = 20 / 200 / 2000`*). Đã cân đối lại `b15` & `b18` (`simExtras: ['prompt', 'takeaways', 'table']`, `sec3` sang `p1`) để giảm gap từ `34–36%` xuống `≤ 13%`.
- **Việc tiếp theo ở phiên mới:**
  1. Mở rộng **Phần Năm: Tiến hoá (`Chương V: Bài 19–22` + `Ôn tập Chương V`)** kèm mô phỏng **Chọn lọc tự nhiên / Hình thành loài / Cladogram** theo trọn bộ **mục `5.1–5.4`**.
  2. Sau đó mở rộng **Phần Sáu: Sinh thái học (`Chương VI–VIII: Bài 23–35`)** kèm mô phỏng **Lotka–Volterra / Chu trình sinh địa hoá**.
  3. Tùy chọn thêm `scope: 'biotech'` vào `molecular-extra.js` và dọn tệp cũ không còn nạp: `js/core/pocket-book-data.js`.
