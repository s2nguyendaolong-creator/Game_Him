# 📈 Bảng Cân Bằng Kinh Tế — Nhánh 02 (Farm & Shop)

## 1. Vòng Chu Chuyển Tài Nguyên
```mermaid
flowchart LR
    A["Chợ Hạt Giống"] --> B["Ruộng Trồng (1p - 15p)"]
    B --> C["Thức Ăn Gia Súc (Gà/Bò/Cừu)"]
    B --> D["Bếp Chế Biến (Đặc Sản x2.5-3)"]
    C --> D
    B --> E["Chợ Tỉ Giá Nông Sản (-35% -> +55%)"]
    D --> E
    D --> F["Kệ VIP Tiệm Chính (Perfect x2)"]
```

## 2. Nguyên Tắc Cân Bằng Chống Lạm Phát
- **Tỉ suất lợi nhuận chuẩn:**
  - Hạt ngắn (1–2 phút): lãi gộp `~50%–60%`, vòng quay nhanh.
  - Hạt dài (8–15 phút): lãi gộp `~50%` nhưng giá trị tuyệt đối lớn (`+100k` đến `+180k/ô`), thưởng cho người chơi kiên nhẫn.
  - Hàng chế biến: lãi tăng thêm `+40%–70%` so với bán nguyên liệu thô, khuyến khích nuôi cả ruộng + chuồng.
- **Rủi ro & Cắt lỗ:**
  - Hàng nhập ở Tiệm chính giảm độ tươi theo thời gian → buộc người chơi phải cân đối lượng nhập, không ôm hàng quá sức bán.
  - Khi giá thị trường tụt dưới giá vốn, người chơi phải quyết định **Giữ đợi hồi** (rủi ro hỏng hàng) hay **Cắt lỗ thu hồi vốn**.
