# 🏡 Nhánh 01: Trang Trí Nhà Cửa / Thời Trang Nhân Vật / Thời Trang Thú Cưng

**Thư mục:** `roadmap/01-decor-fashion-pets/`  
**Mục tiêu:** Biến căn nhà của Hĩm Xí thành không gian sống đậm chất *Adorable Home* với tủ đồ phong phú cho 2 nhân vật & 2 bé cún Hĩm – Xí.

---

## 📁 Phạm Vi File Phụ Trách (File Ownership)
- **Client UI:** `HomeScene.tsx`, `AdorableLivingRoomBg.tsx`, `WardrobeModal.tsx`, `PetCarePanel.tsx`, `ChibiSprites.tsx`
- **Client Data/Assets:** `furnitureCatalog.ts`, `fashionShopCatalog.ts`, `petAccessories.ts`, `client/public/outfits/`, `client/public/assets/basicsbody/`
- **Server:** `server/src/petService.ts`, phần `furniture` & `outfit` trong `server/src/roomService.ts`

---

## ✅ Đã Hoàn Thành (Baseline v1.0)
- [x] Phòng khách *Adorable Home* rộng `980px` vuốt ngang, mở rộng 4 cấp (Phòng khách, Bếp, Sân chơi Pet, Dây đèn cổ tích).
- [x] Chu kỳ ánh sáng **Sáng / Chiều Hoàng Hôn / Tối** (đèn tự bật sáng vàng khi tối) + hạt nắng/đom đóm.
- [x] Mua, đặt tự do, di chuyển, cất nội thất (14 món chia thành 4 Bộ Set).
- [x] Tủ đồ 9 lớp `BASICSBODY` + **11 bộ Full-Set Chibi vẽ tay tách nền** (Pajama Gấu, Hoodie Đôi, Shipper, Tiệm Hoa, Áo Dài Tết, Đồ Noel).
- [x] 4 phụ kiện đeo trực tiếp lên Hĩm & Xí (Vòng cổ chuông, Khăn len đỏ, Nơ hồng, Vương miện) + 5 biểu cảm (vui, ngủ, ốm, ăn, thường).

---

## 🎯 Sprint 1 — Hoàn Thiện & Đồng Bộ (ĐÃ HOÀN THÀNH 100% ✅)
- [x] **Hoàn thiện bộ Full-Set còn thiếu:** Đã tạo đủ `female_career_florist.png` + bộ **Đi Biển Mùa Hè** cho cả Nam & Nữ (`male_fest_beach.png`, `female_fest_beach.png`) — tổng **14 bộ Chibi vẽ tay tách nền**.
- [x] **Đồng bộ phụ kiện Hĩm & Xí lên Cloud Save (Server DB):** Lưu trực tiếp cột `pets.accessory` trong SQLite + Supabase, đồng bộ realtime sang cả 2 máy.
- [x] **Nâng cấp Sprite Nội Thất từ Emoji sang tranh vẽ tay phong cách *Adorable Home*:** Toàn bộ 14 món đồ decor (`AdorableFurnitureSprite.tsx`) đã được vẽ tay viền nâu ấm đúng tỷ lệ nhân vật (`90px`).
- [x] **Đợt 1 & 2 Cải Tạo Phòng Khách kiểu Homescapes:** 6 Slot × 3 Phong cách (xem trước trực tiếp), hiệu ứng lột xác bụi sao, thanh tiến độ `0/6 → 6/6` & Rương Hoàn Thành `+500k` lưu Cloud Save Realtime.

## 🌟 Sprint 2 — Mở Rộng Chiều Sâu (ĐÃ HOÀN THÀNH 100% ✅)
- [x] **Chế độ Lật trái/phải (`↔`), Phóng to/thu nhỏ (`±`) nội thất** & **Lưu 3 Layout phòng (🏡 Thường / 🌺 Tết / 🎄 Noel)** đồng bộ Cloud Save.
- [x] **Kích hoạt Buff thực tế cho 4 Bộ Nội Thất Theo Set** trên server (`activeFurnitureSets` + buff `+10%` May mắn 12h từ Set Lễ Hội...).
- [x] **Tương tác đồ nội thất (`✨`):** Chạm vào Máy Đĩa Than để đổi giai điệu BGM phòng khách, chạm đồ decor để nhân vật tới thư giãn kèm bong bóng cảm xúc.
- [x] **Chế độ Chụp Ảnh Kỷ Niệm (`📸`):** Ẩn toàn bộ UI nút bấm, đóng khung Polaroid *Nhà của Hĩm Xí* kèm tên 2 nhân vật & ngày tháng.
