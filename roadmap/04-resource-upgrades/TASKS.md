# ⚡📈 Nhánh 04: Cơ Chế Nâng Cấp Tài Nguyên (Resource Upgrades)

**Thư mục:** `roadmap/04-resource-upgrades/`  
**Mục tiêu:** Tạo hệ thống **Cây Nâng Cấp (Upgrade Tree)** rõ ràng, nơi tiền kiếm được từ Mini-game, Tiệm chính & Nông trại được tái đầu tư để tăng sức mạnh kinh doanh, tốc độ hồi phục và quy mô cơ ngơi.

---

## 📁 Phạm Vi File Phụ Trách (File Ownership)
- **Client UI:** (mới) `client/src/components/UpgradesPanel.tsx`, `houseExpansions.ts`
- **Server:** (mới) `server/src/upgradeService.ts`, bảng `room_upgrades` trong `server/src/db.ts`
- **Tích hợp chỉ số:** đọc level nâng cấp từ `upgradeService.ts` tại `jobService.ts`, `farmService.ts`, `mainShopService.ts`, `petService.ts`

---

## ✅ Đã Hoàn Thành (Baseline v1.0)
- [x] Nâng cấp Ngôi nhà 4 cấp (`house_level` 1 → 4: Phòng khách → Bếp → Sân chơi Pet → Dây đèn cổ tích).
- [x] Mở rộng số ô đất Nông trại (6 → 9 → 12 ô).
- [x] Mở khóa 3 chuồng gia súc (Gà, Bò, Cừu).

---

## 🎯 Sprint 1 — Xây Dựng Cây Nâng Cấp 5 Trụ Cột (Ưu tiên cao)
- [ ] **Tạo `server/src/upgradeService.ts` & bảng `room_upgrades` (tích hợp Cloud Save Supabase):**
  1. **⚡ Nâng cấp Năng Lượng (Lv.1 → Lv.5):** Tăng trần `maxEnergy` (`100 → 120 → 140 → 160 → 200⚡`) và rút ngắn thời gian hồi `+1⚡` (`60s → 52s → 45s → 38s → 30s`).
  2. **🌾 Nâng cấp Đất & Phân Bón Nông Trại (Lv.1 → Lv.5):** Rút ngắn thời gian cây chín (`-8%` mỗi cấp) + tăng tỉ lệ thu hoạch thưởng `+1 nông sản`!
  3. **🏪 Nâng cấp Quầy Hàng & Tủ Bảo Quản Tiệm Chính (Lv.1 → Lv.5):** Làm chậm tốc độ hỏng/giảm độ tươi hàng hóa (`-15%` mỗi cấp) + tăng tốc độ khách ghé tiệm + tăng thưởng `Perfect`.
  4. **🍳 Nâng cấp Bếp Chế Biến (Lv.1 → Lv.5):** Tăng giá bán Đặc Sản chế biến (`+10%` mỗi cấp) và có xác suất chế biến **ra gấp đôi (x2 sản phẩm)**!
  5. **🐾 Nâng cấp Tiện Nghi Hĩm & Xí (Lv.1 → Lv.5):** Tăng % chống trộm của Hĩm, tăng tỷ lệ ra Job Bí Ẩn `x3/x5` từ Xí, và giảm chi phí bác sĩ khi ốm.
- [ ] **Tạo giao diện `UpgradesPanel.tsx`:** Hiển thị trực quan cấp độ hiện tại, chỉ số trước → sau nâng cấp, nút nâng cấp bằng Quỹ chung + hiệu ứng pháo giấy.

## 🌟 Sprint 2 — Nâng Cấp Sâu & Tái Đầu Tư Tự Động (Backlog)
- [ ] **Thuê Nhân Viên Bán Hàng / Tưới Cây Tự Động (Idle Income):** Mở khóa ở cấp cao để sinh thu nhập thụ động khi cả 2 offline (có giới hạn tối đa 12 tiếng để giữ cân bằng).
- [ ] **Nâng cấp Nhà Cấp 5 & Cấp 6:** Mở khóa **Phòng Ngủ Cặp Đôi** và **Vườn Hoa Sân Thượng**.
- [ ] **Hệ thống Tài Nguyên Phụ (Nguyên liệu nâng cấp):** Ngoài tiền, một số mốc nâng cấp cao yêu cầu thu thập thêm *Gỗ ấm / Hoa hiếm / Điểm Thân Thiết* để tạo chiều sâu chơi lâu dài.
