# Quy Tắc Bảo Toàn Dữ Liệu Tuyệt Đối (Zero-Data-Loss Rules)

Tài liệu này là **quy chuẩn bắt buộc** cho mọi bản cập nhật tương lai của game **Nhà của Hĩm Xí**. Toàn bộ tiền, đồ decor (vị trí, kích thước, lật ngang, skin), tủ đồ, thú cưng, nông trại, cửa hàng, nhiệm vụ, cấp độ và lịch sử của người chơi phải được **giữ nguyên 100%** sau mỗi lần deploy.

---

## 1. Các lệnh CẤM TUYỆT ĐỐI khi cập nhật
- **KHÔNG** dùng `DROP TABLE`, `TRUNCATE`, hoặc `DELETE` dữ liệu của phòng `HIMXI1` trong migration.
- **KHÔNG** xóa hoặc đổi tên cột đang chứa dữ liệu người chơi mà không có bước di chuyển (migrate) dữ liệu sang cột mới.
- **KHÔNG** xóa bỏ ID vật phẩm/nội thất/trang phục đã bán cho người chơi; nếu cần đổi tên ID, phải khai báo ánh xạ trong `FURNITURE_ID_ALIASES` ở `server/src/cloudSaveService.ts`.
- **KHÔNG** cho phép server ghi đè bản lưu lên Supabase khi quá trình `loadCloudSave()` khởi động bị lỗi mạng (`cloudWriteAllowed === false`).

---

## 2. Checklist BẮT BUỘC khi thêm bảng hoặc cột mới
Mỗi khi thêm tính năng mới có lưu vào SQLite, bắt buộc thực hiện đủ **4 bước**:

1. **Thêm schema theo hướng chỉ bổ sung (Additive-Only) trong `server/src/db.ts`:**
   - Bảng mới: luôn dùng `CREATE TABLE IF NOT EXISTS ...`.
   - Cột mới: luôn thêm `ALTER TABLE ... ADD COLUMN ... DEFAULT ...` vào mảng `migrations`.
   - Tăng `CURRENT_SCHEMA_VERSION` lên `+1`.
2. **Đăng ký đồng bộ Cloud Save trong `server/src/cloudSaveService.ts`:**
   - Nếu có bảng con mới gắn `room_code`, thêm tên bảng vào mảng `CHILD_TABLES`.
   - Bổ sung giá trị mặc định an toàn cho cột mới trong `normalizeSnapshotForCurrentSchema()` để bản lưu cũ tự tương thích khi nạp.
3. **Tự động sao lưu trước nâng cấp (Pre-Migration Snapshot):**
   - Hệ thống sẽ tự tạo bản sao lưu `HIMXI1__pre_migration_v<cũ>_to_v<mới>` trên Supabase trước khi nâng cấp schema, đồng thời duy trì 7 bản sao lưu theo ngày (`HIMXI1__daily_YYYY-MM-DD`).
4. **Kiểm thử trước khi Push lên GitHub/Render:**
   - Chạy build `tsc` cho cả `server` và `client` + `vite build`.
   - Đảm bảo nạp bản lưu cũ không lỗi và không mất tài nguyên.

---

## 3. Danh sách 16 bảng đang được bảo vệ & đồng bộ Realtime (Schema v3)
- Bảng gốc: `rooms`
- 15 bảng con: `players`, `pets`, `market_holdings`, `businesses`, `furniture_placements`, `chat_messages`, `lucky_events`, `shop_inventory`, `shop_customers`, `farm_plots`, `farm_animals`, `farm_barn`, `daily_quests`, `room_upgrades`, `coop_progress`.

## 4. Sao lưu & Khôi phục thủ công khi cần
- Mở trong game: **🏆 Lv.X → Tab Level → Bảo Toàn Dữ Liệu → Tải Backup (.json) / Khôi phục (.json)**.
- Hoặc gọi trực tiếp:
  - `GET /api/backup/status` — Kiểm tra trạng thái Cloud Sync, Schema Version & danh sách snapshot.
  - `GET /api/backup/export` — Tải file JSON chứa toàn bộ dữ liệu nhà `HIMXI1`.
  - `POST /api/backup/import` — Khôi phục từ file JSON (tự động tạo snapshot `pre_restore` trước khi nạp).
