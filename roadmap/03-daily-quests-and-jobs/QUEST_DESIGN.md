# 🎯 Thiết Kế Chi Tiết Hệ Thống Nhiệm Vụ Daily — Nhánh 03

## 1. Cấu Trúc Nhiệm Vụ Hằng Ngày (Reset 00:00 hàng ngày)

| Loại | Ví dụ nhiệm vụ | Mục tiêu | Điểm Năng Động | Phần thưởng |
| :--- | :--- | :---: | :---: | :--- |
| **Cá nhân (Nam)** | Hoàn thành 1 ca Giao Đồ Ăn đạt KPI | `0/1` | `+20` | `+80k` Ví riêng |
| **Cá nhân (Nam)** | Nhập hàng hoặc thu hoạch 3 ô Nông trại | `0/3` | `+20` | `+60k` Ví riêng + `10⚡` |
| **Cá nhân (Nữ)** | Phục vụ 2 khách đạt `Perfect` ở Tiệm chính | `0/2` | `+20` | `+80k` Ví riêng |
| **Cá nhân (Nữ)** | Hoàn thành 1 ca Livestream / Trà Sữa / Tiệm Bánh | `0/1` | `+20` | `+60k` Ví riêng + `10⚡` |
| **Cặp đôi (Co-op)** | Cả 2 cùng Chơi Cùng Hĩm hoặc Xí 1 lần | `0/1` | `+25` | `+150k` Quỹ chung |
| **Cặp đôi (Co-op)** | Chế biến 1 món Đặc Sản hoặc bán 5 nông sản | `0/1` | `+25` | `+150k` Quỹ chung |

## 2. Mốc Rương Năng Động Ngày
- **🎁 Mốc 40 điểm:** `+120k` Quỹ chung + `+15⚡` cho cả 2.
- **🎁 Mốc 80 điểm:** `+250k` Quỹ chung + `+15%` độ vui & gắn kết cho Hĩm & Xí.
- **🏆 Mốc 100 điểm:** `+450k` Quỹ chung + Mở khóa ngay **+1 Job Bí Ẩn** cho cả 2!

## 3. Lưu Trữ & Đồng Bộ Cloud Save
- Thêm bảng `daily_quests` vào `server/src/db.ts` và thêm `'daily_quests'` vào `CHILD_TABLES` của `server/src/cloudSaveService.ts` để tự động đồng bộ lên Supabase Realtime.
