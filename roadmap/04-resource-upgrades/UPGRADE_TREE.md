# 🌳 Cây Nâng Cấp Tài Nguyên — Nhánh 04 (Upgrade Tree)

| Trụ cột nâng cấp | Lv.1 (Mặc định) | Lv.2 | Lv.3 | Lv.4 | Lv.5 (Max) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **⚡ Thể Lực & Hồi Năng Lượng** | `100⚡` / 60s | `120⚡` / 52s (`400k`) | `140⚡` / 45s (`900k`) | `160⚡` / 38s (`1.8tr`) | `200⚡` / 30s (`3.5tr`) |
| **🌾 Đất Màu Mỡ Nông Trại** | Chuẩn `100%` | Chín nhanh `-8%` (`350k`) | `-16%` + 10% x2 (`800k`) | `-24%` + 20% x2 (`1.6tr`) | `-32%` + 35% x2 (`3.2tr`) |
| **🏪 Tủ Mát & Quầy Tiệm Chính** | Độ tươi chuẩn | Chậm hỏng `-15%` (`400k`) | `-30%` + Tip `+5%` (`900k`) | `-45%` + Tip `+10%` (`1.8tr`) | `-60%` + Tip `+18%` (`3.6tr`) |
| **🍰 Bếp Chế Biến Cao Cấp** | Giá `100%` | Giá `+10%` (`450k`) | `+20%` + 10% x2 (`1tr`) | `+30%` + 20% x2 (`2tr`) | `+45%` + 30% x2 (`4tr`) |
| **🐾 Tiện Nghi Hĩm & Xí** | Chuẩn | Giảm Stress `-10%` (`350k`) | `-20%` + Lộc `+5%` (`850k`) | `-30%` + Lộc `+10%` (`1.7tr`) | `-40%` + Lộc `+18%` (`3.4tr`) |

## Quy Tắc Lưu Trữ
- Lưu trong bảng `room_upgrades(room_code, upgrade_id, level, updated_at)` trong SQLite và đồng bộ tự động vào `CHILD_TABLES` của `cloudSaveService.ts` (Supabase Realtime).
