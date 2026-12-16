# Hướng dẫn Xuất bản & Phát triển — Sinhhocthuvi-KNTT

Nền tảng **Sinhhocthuvi-KNTT** (Sinh học 12 — Kết nối tri thức với cuộc sống) được thiết kế theo kiến trúc **100% Static Web (Core Platform + Topic Modules)**.

---

## 1. Đóng gói bản Offline & Bản Web tự động
Mỗi lần chỉnh sửa hoặc bổ sung chuyên đề mới, chỉ cần chạy lệnh sau tại thư mục gốc:

```powershell
python scripts/build_dist.py
```

Kết quả tự động sinh ra trong `dist/`:
- `dist/sinhhocthuvi-kntt-ban-chinh-thuc.html`: **1 file HTML duy nhất** chạy offline (không cần Internet, gửi thẳng qua Zalo/USB).
- `dist/sinhhocthuvi-kntt-web.zip`: Gói web đẩy lên GitHub Pages hoặc kéo thả vào Netlify Drop.

---

## 2. Xuất bản GitHub Pages / Netlify
- **GitHub Pages:** Tạo repo công khai `sinhhocthuvi-kntt` → đẩy toàn bộ mã nguồn lên nhánh `main` → vào **Settings → Pages → Deploy from branch (`main`)**.
- **Netlify:** Kéo thả `dist/sinhhocthuvi-kntt-web.zip` vào `https://app.netlify.com/drop` hoặc kết nối repo GitHub.

---

## 3. Lưu ý Firebase (`sinhhoc12ab`)
Nền tảng mới dùng bộ collection tách biệt (`hub_users`, `hub_visits`, `hub_leaderboard`, `hub_daily_leaderboard`, `hub_duels`) để không ảnh hưởng web Phả hệ cũ. Thầy/cô copy **Firestore Rules** hiển thị trong mục **`🔐 Quản trị → 🌐 Thống kê trực tuyến`** và dán vào Firebase Console của dự án `sinhhoc12ab`.
