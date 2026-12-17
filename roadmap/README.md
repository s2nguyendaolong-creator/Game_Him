# 🗂️ Trung Tâm Quản Lý 4 Hướng Phát Triển — Nhà của Hĩm Xí

Dự án được chia thành **4 nhánh (Tracks) phát triển độc lập**, mỗi nhánh nằm trong 1 thư mục riêng để dễ phân công, mở rộng tính năng song song và theo dõi tiến độ mà không gây xung đột code.

---

## 📊 Bảng Theo Dõi Tiến Độ Tổng Quan

| # | Thư mục / Nhánh | Trọng tâm | Trạng thái | File theo dõi chính |
| :---: | :--- | :--- | :---: | :--- |
| **01** | `roadmap/01-decor-fashion-pets/` | Trang trí nhà cửa, Thời trang Nam/Nữ, Thời trang & Chăm sóc Hĩm Xí | ✅ Hoàn thành Sprint 1 & 2 (100%) | `01-decor-fashion-pets/TASKS.md` |
| **02** | `roadmap/02-farm-and-shop/` | Nông trại *Hay Day*, Bếp chế biến & Tiệm Hoa / Tạp Hóa *Cơ Ngơi Dì Út* | 🟡 Đang phát triển (~60%) | `02-farm-and-shop/TASKS.md` |
| **03** | `roadmap/03-daily-quests-and-jobs/` | Hệ thống Nhiệm vụ Daily (Cá nhân & Đôi), Chuỗi điểm danh, 10 Mini-game | 🟠 Cần mở rộng (~40%) | `03-daily-quests-and-jobs/TASKS.md` |
| **04** | `roadmap/04-resource-upgrades/` | Cây nâng cấp tài nguyên: Nhà cửa, Đất nông trại, Chuồng, Tiệm, Năng lượng | 🟠 Cần mở rộng (~35%) | `04-resource-upgrades/TASKS.md` |

---

## 🧩 Nguyên Tắc Phân Tách Code (Tránh Xung Đột Khi Làm Độc Lập)

- **Nhánh 01 (Decor / Fashion / Pets):** Sở hữu `HomeScene.tsx`, `AdorableLivingRoomBg.tsx`, `WardrobeModal.tsx`, `PetCarePanel.tsx`, `ChibiSprites.tsx`, `furnitureCatalog.ts`, `fashionShopCatalog.ts`, `petAccessories.ts`, `server/src/petService.ts`.
- **Nhánh 02 (Farm & Shop):** Sở hữu `FarmPanel.tsx`, `MainShopPanel.tsx`, `ShopCounterStage.tsx`, `farmCatalog.ts`, `mainShopCatalog.ts`, `server/src/farmService.ts`, `server/src/mainShopService.ts`.
- **Nhánh 03 (Daily Quests & Jobs):** Sở hữu `CoupleModal.tsx`, `JobsPanel.tsx`, `client/src/minigames/*`, `server/src/jobService.ts`, và (mới) `server/src/dailyQuestService.ts`.
- **Nhánh 04 (Resource Upgrades):** Sở hữu `houseExpansions.ts`, (mới) `client/src/components/UpgradesPanel.tsx`, (mới) `server/src/upgradeService.ts`, và bảng `upgrades` trong `server/src/db.ts`.
- **File dùng chung (chỉ chỉnh khi thêm interface/event mới):** `shared/types.ts`, `server/src/socketHandlers.ts`, `server/src/db.ts`, `client/src/App.tsx`.

---

## 🚀 Cách Sử Dụng Khi Làm Việc
Mỗi lần muốn phát triển nhánh nào, chỉ cần gọi đúng tên nhánh (ví dụ: *"Làm Sprint 1 của Nhánh 03 — Nhiệm vụ Daily"* hoặc *"Bổ sung nội thất Nhánh 01"*), hoàn thành xong tick `[x]` trong file `TASKS.md` tương ứng!
