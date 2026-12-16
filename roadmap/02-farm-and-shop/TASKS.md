# 🌾🏪 Nhánh 02: Cơ Chế Nông Trường & Cửa Hàng Chính

**Thư mục:** `roadmap/02-farm-and-shop/`  
**Mục tiêu:** Xây dựng vòng kinh tế khép kín sâu sắc giữa **Nông Trại (*Hay Day*)** → **Bếp Chế Biến** → **Cửa Hàng Chính (*Cơ Ngơi Dì Út*)** với biến động thị trường, khách quen và chiến thuật cắt lỗ / chốt lời.

---

## 📁 Phạm Vi File Phụ Trách (File Ownership)
- **Client UI:** `FarmPanel.tsx`, `MainShopPanel.tsx`, `ShopCounterStage.tsx`
- **Client Data/Assets:** `farmCatalog.ts`, `mainShopCatalog.ts`, `client/public/assets/farm/`, `client/public/assets/shop/`
- **Server:** `server/src/farmService.ts`, `server/src/mainShopService.ts`

---

## ✅ Đã Hoàn Thành (Baseline v1.0)
- [x] **Nông trại *Hay Day*:** 5 cấp hạt giống (1–15 phút), mở rộng ô đất (6 → 9 → 12), 3 chuồng gia súc (Gà, Bò, Cừu), Chợ Tỉ Giá nông sản biến động tăng/giảm.
- [x] **Bếp Chế Biến Đặc Sản:** 3 công thức (Bánh Mì Bơ Sữa, Bánh Kem Dâu Tây, Khăn Len Cừu VIP) bán giá cao x2.5–3.
- [x] **Cửa Hàng Chính (*Cơ Ngơi Dì Út*):** 2 mô hình (Tiệm Hoa Tươi / Tiệm Tạp Hóa), nhập hàng theo giá thị trường, khách bước vào nêu nhu cầu → chọn đúng 100% đạt `Perfect` → khách quen quay lại `x2 Perfect` (Loyalty Lv.1–5).
- [x] Cơ chế độ tươi giảm dần + **Cắt Lỗ / Chốt Lời xả kho (`shop:liquidate`)**.

---

## 🎯 Sprint 1 — Liên Kết Chặt Nông Trại & Cửa Hàng (Ưu tiên cao)
- [ ] **Đưa Đặc Sản Nông Trại lên kệ Tiệm Chính:** Cho phép chuyển trực tiếp Bánh Kem Dâu, Bánh Mì Bơ Sữa, Khăn Len từ Kho Nông Trại sang bày bán cho **Khách VIP** ở Tiệm Chính để ăn thêm thưởng `x2 Perfect` + Tip Nữ `+15%`.
- [ ] **Biểu đồ lịch sử giá thị trường (Mini Sparkline):** Hiện 5 phiên giá gần nhất của từng mặt hàng (Hoa, Tạp hóa, Nông sản) để 2 người nhìn rõ đỉnh/đáy trước khi nhập hàng hoặc cắt lỗ.
- [ ] **Mở rộng Bếp Chế Biến (+5 công thức mới):** Nước Ép Dâu, Bắp Nướng Phô Mai, Nho Sấy VIP, Bó Hoa Kèm Bánh Kem, Giỏ Quà Nông Sản.

## 🌟 Sprint 2 — Chiều Sâu Kinh Doanh & Trực Quan (Backlog)
- [ ] **Sổ Khách Hàng Quen Thuộc (Customer Codex):** Xem danh sách 8 NPC quen, cấp thân thiết hiện tại, món ưa thích và lịch sử ghé tiệm.
- [ ] **Sự kiện Thị Trường Ngẫu Nhiên (Market Events):** "Mùa Lễ 8/3 — Giá Hoa tăng +40%", "Mưa bão — Nông sản khan hiếm +35%", "Hàng nhập ế — Cảnh báo cần cắt lỗ sớm".
- [ ] **Đơn Hàng Giao Sỉ (Truck Order kiểu *Hay Day*):** Bảng đơn hàng lớn gom cả cây trồng + sản phẩm chế biến, hoàn thành trong thời hạn nhận thưởng Quỹ chung + điểm nâng cấp.
- [ ] **Trực quan hóa 3 giai đoạn cây lớn trên ô đất:** Vẽ rõ 3 trạng thái Mầm non → Cây đang lớn → Chín rực rỡ có ánh sáng lấp lánh.
