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

## 🎯 Sprint 1 — Hoàn Thiện & Đồng Bộ (Ưu tiên cao)
- [ ] **Hoàn thiện bộ Full-Set còn thiếu cho Nữ:** Tạo thêm sprite `female_career_florist.png` (Tạp dề Tiệm Hoa) + bộ **Đi Biển Mùa Hè** cho cả Nam & Nữ (`male_fest_beach.png`, `female_fest_beach.png`).
- [ ] **Đồng bộ phụ kiện Hĩm & Xí lên Cloud Save (Server DB):** Chuyển trạng thái phụ kiện Hĩm/Xí từ `localStorage` sang lưu trong bảng `pets` để máy kia nhìn thấy ngay phụ kiện mình vừa đeo cho cún.
- [x] **Nâng cấp Sprite Nội Thất từ Emoji sang tranh vẽ tay phong cách *Adorable Home*:** Toàn bộ 14 món đồ decor (`AdorableFurnitureSprite.tsx`) đã được vẽ tay viền nâu ấm đúng tỷ lệ nhân vật (`90px`).
- [x] **Đợt 1 & 2 Cải Tạo Phòng Khách kiểu Homescapes:** 6 Slot × 3 Phong cách (xem trước trực tiếp), hiệu ứng lột xác bụi sao, thanh tiến độ `0/6 → 6/6` & Rương Hoàn Thành `+500k` lưu Cloud Save Realtime.

## 🌟 Sprint 2 — Mở Rộng Chiều Sâu (Backlog)
- [ ] **Chế độ Xoay / Phóng to-thu nhỏ nội thất** & **Lưu 2–3 Layout trang trí phòng** (vd: Layout Ngày thường, Layout Tết, Layout Noel) để đổi qua lại 1 chạm.
- [ ] **Kích hoạt Buff thực tế cho 4 Bộ Nội Thất Theo Set** trên server (đủ Set Nhật Bản → hồi năng lượng nhanh hơn +10%; đủ Set Thú Cưng → giảm 25% tốc độ tụt Stress 42h).
- [ ] **Tương tác đồ nội thất:** Chạm vào Sofa để nhân vật ngồi nghỉ, chạm vào Đĩa Than để đổi giai điệu nhạc nền phòng khách.
- [ ] **Chế độ Chụp Ảnh Kỷ Niệm (`📸`):** Ẩn UI tạm thời và xuất ảnh căn nhà kèm 2 nhân vật + Hĩm Xí lưu về máy.
