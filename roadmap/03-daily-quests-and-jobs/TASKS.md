# 📋 Nhánh 03: Cơ Chế Nhiệm Vụ Daily & Mini-Game

**Thư mục:** `roadmap/03-daily-quests-and-jobs/`  
**Mục tiêu:** Tạo động lực quay lại game mỗi ngày cho cả 2 người chơi thông qua hệ thống **Nhiệm vụ Daily (Cá nhân + Cặp đôi)**, **Chuỗi điểm danh (Login Streak)**, **Rương thưởng mốc điểm** và **10 Mini-Game**.

---

## 📁 Phạm Vi File Phụ Trách (File Ownership)
- **Client UI:** `CoupleModal.tsx`, `JobsPanel.tsx`, `client/src/minigames/*`, (mới) `DailyQuestPanel.tsx`
- **Client Data:** `jobs.ts`, (mới) `dailyQuestsCatalog.ts`
- **Server:** `server/src/jobService.ts`, (mới) `server/src/dailyQuestService.ts`

---

## ✅ Đã Hoàn Thành (Baseline v1.0)
- [x] 10 Mini-game thao tác tay (Giao đồ ăn, Thu ngân, Trà sữa, Livestream, Tiệm bánh, Xôi, Ghép lan, Vườn hoa, Câu cá, Phối đồ) với bộ đếm ngược ổn định `useMiniGameTimer`.
- [x] Cơ chế năng lượng thuần (1 phút hồi `+1⚡`), 2 Job Bí Ẩn/ngày (`x2 / x3 / x5`), chế độ Luyện Tay (`0đ / 0⚡`), xử phạt `2×` khi rớt KPI & chấn thương cần đi bác sĩ.
- [x] Khung sơ khai 3 Nhiệm vụ đôi hiển thị trong `CoupleModal.tsx` (chưa có nút nhận thưởng & lưu tiến độ riêng theo ngày).

---

## 🎯 Sprint 1 — Hệ Thống Daily Quests Chuẩn Chỉnh (Ưu tiên cao)
- [ ] **Tạo `server/src/dailyQuestService.ts` & bảng `daily_quests` trong DB:**
  - Tự động reset lúc `00:00` mỗi ngày (theo giờ VN UTC+7).
  - Sinh **5 nhiệm vụ/ngày**: 2 nhiệm vụ riêng của Nam, 2 nhiệm vụ riêng của Nữ, và **2 nhiệm vụ Cặp Đôi (Co-op)** yêu cầu cả 2 cùng đóng góp.
  - Có nút **"🎁 Nhận thưởng"** (tránh nhận trùng, cộng thẳng Ví riêng / Quỹ chung / `+15⚡` + hiệu ứng pháo giấy).
- [ ] **Thanh Điểm Năng Động Ngày (Daily Activity Bar 0 → 100 điểm):**
  - Hoàn thành mỗi nhiệm vụ cộng `+20 điểm`.
  - Mở **3 Rương Mốc (30 / 60 / 100 điểm)**: Rương 100 điểm tặng Quỹ chung lớn + Vé mở khóa **Job Bí Ẩn** hoặc **Giảm giá 50% Shop Thời Trang**!
- [ ] **Chuỗi Điểm Danh 7 Ngày (7-Day Couple Streak):**
  - Cả 2 cùng online trong ngày → tăng chuỗi 🔥 Streak, ngày thứ 7 tặng phần thưởng đặc biệt (tiền lớn / vật phẩm hiếm).

## 🌟 Sprint 2 — Mở Rộng Nhiệm Vụ & Thử Thách (Backlog)
- [ ] **Nhiệm vụ Tuần (Weekly Goals):** Mục tiêu dài hơi cho cả 2 (vd: Bán 30 đơn Perfect, Thu hoạch 50 nông sản, Kiếm 3 triệu Quỹ chung).
- [ ] **Bảng Thành Tựu Vĩnh Viễn (Achievements):** 15–20 cột mốc có danh hiệu & huy hiệu gắn cạnh tên nhân vật.
- [ ] **Thử thách Mini-Game Đôi (Co-op Score):** Cộng dồn điểm KPI của cả Nam & Nữ trong ngày để mở rương thưởng chung.
