# 🏡 NHÀ CỦA HĨM XÍ — TÀI LIỆU THIẾT KẾ & MASTER PROMPT

> **Mục tiêu:** Xây dựng tựa game mô phỏng kinh doanh – cuộc sống đôi lứa 2 người chơi online trên trình duyệt điện thoại (Mobile Web / PWA), lấy cảm hứng từ *Cơ Ngơi của Dì Út*, phong cách Chibi tươi sáng, dễ mở rộng tính năng và màn chơi.

---

## PHẦN 1: PHÂN TÍCH & ĐÁNH GIÁ Ý TƯỞNG

### 1. Học hỏi tinh hoa từ "Cơ Ngơi của Dì Út"
*Cơ Ngơi của Dì Út* hấp dẫn nhờ 4 trụ cột:
1. **Đứng quầy thao tác tay trực tiếp:** Mỗi mô hình kinh doanh là một mini-game chạm/kéo/thả mang lại cảm giác "tự tay làm nên cơ ngơi".
2. **Kinh tế gần gũi đời thực:** Mua đi bán lại, biến động giá theo ngày/thời tiết/lễ hội, chi phí duy trì, tái đầu tư mở rộng cửa hàng.
3. **Mục tiêu tích sản rõ ràng:** Kiếm tiền để mua nhà, sắm nội thất, trang trí tổ ấm.
4. **Nhịp độ nhẹ nhàng, thư giãn:** Không áp lực pay-to-win, chơi theo nhịp sống hằng ngày.

### 2. Điểm sáng vượt trội của "Nhà của Hĩm Xí"
- **Trải nghiệm 2 người chơi bất đối xứng (Asymmetric Couple Co-op):** Nam và Nữ có thế mạnh kiếm tiền khác nhau nhưng dùng chung tổ ấm, bổ trợ chuỗi cung ứng cho nhau.
- **Hĩm (Corgi) & Xí (Poodle Teacup đen) là trái tim của vòng lặp kinh tế:**
  - Tạo **Money Sink tự nhiên** (Đồ ăn, Đồ chơi, Spa) giúp tiền trong game luôn có giá trị, không bị lạm phát.
  - Gắn liền với **lợi ích thực tế**: Chống trộm cho cửa hàng + Kích hoạt **Sự kiện May mắn mỗi 12 tiếng** + Mở khóa **2 Job Bí Ẩn (x2/x3/x5)**.

### 3. Đánh giá rủi ro & Giải pháp cân bằng
| Vấn đề tiềm ẩn | Giải pháp thiết kế đề xuất |
| :--- | :--- |
| **Màn chơi 3 phút trên điện thoại dễ mỏi tay / bị gián đoạn** | Thiết kế 180 giây chia thành 3 nhịp (Khởi động -> Cao điểm -> Nước rút), có nút Tạm dừng (Pause) 1 lần/màn và lưu trạng thái chống rớt mạng. |
| **Trượt KPI = 0 đồng + mất năng lượng dễ gây nản ở đầu game** | Thanh KPI hiển thị trực quan theo thời gian thực; Job thường nhật có KPI thân thiện để làm quen, Job bí ẩn (x2–x5) mới đòi hỏi thao tác chuẩn cao. |
| **Khó online trùng giờ giữa 2 điện thoại** | Áp dụng **Hybrid Co-op**: Đồng bộ realtime khi cả 2 cùng vào nhà (thấy chibi của nhau, gửi năng lượng/thả tim), nhưng vẫn cho phép mỗi người tự làm Job 3 phút và chăm Hĩm Xí độc lập bất cứ lúc nào. |
| **Đồng hồ 12 tiếng & giới hạn 4 job/ngày dễ bị sai lệch giờ máy** | Tính toán thời gian hoàn toàn bằng **Server Timestamp** (Supabase/Firebase hoặc Node.js server). |

---

## PHẦN 2: MASTER PROMPT HOÀN CHỈNH (SẴN SÀNG COPY DÙNG NGAY)

Bạn có thể copy toàn bộ nội dung trong khung dưới đây để đưa cho AI lập trình (Antigravity, Cursor, Claude Code...) bắt đầu xây dựng dự án.

```markdown
# ROLE & OBJECTIVE
Bạn là Senior Full-Stack Game Developer & Game Designer chuyên về Web Mobile Game (HTML5/React/Canvas) và hệ thống Multiplayer Realtime.
Hãy thiết kế và xây dựng trọn bộ tựa game web mobile 2 người chơi online mang tên **"Nhà của Hĩm Xí"**, lấy cảm hứng từ lối chơi mô phỏng kinh doanh đời thường của *Cơ Ngơi của Dì Út*, kết hợp yếu tố nuôi thú cưng và phối hợp cặp đôi (1 Nam – 1 Nữ).

---

# 1. THÔNG TIN CỐT LÕI & PHONG CÁCH
- **Tên game:** Nhà của Hĩm Xí.
- **Nền tảng:** Trình duyệt web trên điện thoại (Mobile-first, hỗ trợ cài đặt PWA full-screen trên iOS Safari & Android Chrome), giao diện dọc (Portrait 9:16) tối ưu thao tác 1–2 ngón tay.
- **Chế độ chơi:** 2 người chơi online cùng nhau trong 1 Ngôi nhà chung (Room Code / Link mời hoặc chọn vai Nam / Nữ trong cùng 1 cặp). Hỗ trợ đồng bộ Realtime (thấy trạng thái, hành động, tiền bạc, nhà cửa, thú cưng của nhau theo thời gian thực) và hỗ trợ chơi bất đồng bộ (một người vẫn có thể đi làm job khi người kia offline).
- **Phong cách đồ họa:** Chibi 2D dễ thương, nét vẽ mềm mại, bảng màu pastel tươi sáng, ấm áp, mang nét đời sống Việt Nam hiện đại. (Giai đoạn đầu sử dụng SVG/Canvas Chibi chất lượng cao có animation nhún nhảy/biểu cảm, tách riêng tầng Asset để dễ dàng thay thế bằng sprite sheet/PNG sau này).

---

# 2. NHÂN VẬT & CƠ CHẾ BẤT ĐỐI XỨNG (NAM – NỮ)
Hai nhân vật dùng chung **Ngôi nhà**, **Thú cưng (Hĩm & Xí)**, và có thể chuyển tiền/góp vốn vào **Quỹ chung** (hoặc giữ ví riêng + ví chung tùy chọn).

## A. Nhân vật Nam (Thiên về Vận hành, Thu mua & Đầu tư)
- **Cơ chế kiếm tiền riêng:**
  - **Chợ Đầu Mối & Mua Đi Bán Lại (Trading):** Có khả năng xem trước xu hướng giá nguyên liệu/hàng hóa theo khung giờ, mua gom giá sỉ, chở hàng về kho hoặc bán chênh lệch khi giá tăng.
  - **Kỹ năng đặc trưng:** Giảm chi phí nhập hàng / nâng cấp mặt bằng cửa hàng; có bảng theo dõi đầu tư ngắn hạn (vàng, cổ phiếu mini, bất động sản nhỏ).
  - **Nhóm Job thao tác tay tiêu biểu:** Giao đồ ăn tốc hành (né chướng ngại, giao đúng địa chỉ), Thu ngân siêu thị/tiện lợi (quét mã, thối tiền chuẩn), Sửa chữa/lắp đặt nhanh, Bốc xếp/phân loại hàng kho.

## B. Nhân vật Nữ (Thiên về Sáng tạo, Dịch vụ & Bán lẻ)
- **Cơ chế kiếm tiền riêng:**
  - **Chế biến & Livestream Bán Hàng:** Dùng nguyên liệu (do mình trồng hoặc Nam nhập giá rẻ) để chế biến/phối đồ và bán lẻ biên lợi nhuận cao; mở phiên Livestream chốt đơn theo trend.
  - **Kỹ năng đặc trưng:** Tăng giá bán lẻ và độ hài lòng của khách hàng tại cửa hàng; mở khóa các gói trang trí nhà cửa độc quyền.
  - **Nhóm Job thao tác tay tiêu biểu:** Phục vụ nhà hàng/quán trà sữa (nhớ order, pha chế đúng topping), Bán quần áo/phối đồ theo yêu cầu khách, Livestream chốt đơn (trả lời bình luận, ghim sản phẩm đúng nhịp), Trồng cây & thu hoạch nông sản/hoa tươi.

## C. Tương tác phối hợp (Co-op Synergy)
- Nam nhập hàng giá sỉ -> Nữ bán lẻ/livestream để nhân đôi biên lợi nhuận.
- Khi 1 người đang làm Job, người kia có thể gửi **"Cổ vũ / Tiếp nước"** để hồi nhẹ năng lượng hoặc cộng thêm % thời gian/điểm KPI.

---

# 3. HỆ THỐNG THÚ CƯNG: HĨM & XÍ
Hai nhân vật thú cưng sống trong nhà, có thể đi theo ra cửa hàng hoặc chạy lon ton trong phòng:
1. **Hĩm:** Chó **Corgi** (chân ngắn, mông tròn, màu vàng trắng, biểu cảm lém lỉnh).
   - **Vai trò chính:** Chống trộm cửa hàng (giảm mạnh tỷ lệ bị trộm vặt/thất thoát doanh thu khi kinh doanh) + Tăng tỷ lệ xuất hiện **Job Bí Ẩn** & **Cơ hội kinh doanh**.
2. **Xí:** Chó **Poodle Teacup màu đen** (nhỏ xíu, lông xù đen tuyền, nơ xinh, mắt tròn long lanh).
   - **Vai trò chính:** Hút tài lộc & May mắn đột biến (tăng hệ số thưởng x2/x3/x5 và tỷ lệ **Trúng số / Cơ hội đầu tư** trong sự kiện 12h) + Hồi phục năng lượng cho Nam/Nữ khi tương tác.

## Cơ chế Tiêu hao Tài sản (Money Sink) & Chỉ số Chăm sóc
Mỗi bé có 3 chỉ số (0–100%, giảm dần theo thời gian thực):
- **Độ No (Đồ ăn):** Mua hạt, pate, thưởng ăn vặt (nhiều phân khúc giá -> mức tăng chỉ số & buff khác nhau).
- **Độ Vui (Đồ chơi):** Bóng, xương gặm, thú bông, tương tác vuốt ve/chơi ném bóng mini.
- **Độ Sạch & Xinh (Spa):** Tắm rửa, cắt tỉa lông, làm đẹp tại Pet Spa.
- **Quy tắc thưởng phạt:**
  - Duy trì chỉ số trung bình của Hĩm & Xí **≥ 70%**: Kích hoạt 100% hiệu quả Chống trộm và tăng tối đa vận may.
  - Chỉ số **< 30%**: Hĩm & Xí buồn/mệt, giảm khả năng chống trộm và giảm tỷ lệ ra Job Bí Ẩn.

## Sự kiện May Mắn Chu Kỳ 12 Tiếng (Server-time)
- Cứ mỗi **12 giờ thực tế**, nếu Hĩm & Xí được chăm sóc tốt, hệ thống tự động sinh ra **1 Sự Kiện May Mắn** (có thông báo nổi bật trên màn hình chính) cho 2 người chơi cùng lựa chọn/nhận:
  - *Cơ hội đầu tư:* Bỏ một khoản vốn nhỏ, sau vài giờ có cơ hội sinh lời x1.5 – x3.
  - *Cơ hội kinh doanh:* Lô hàng giảm giá sâu hoặc đơn hàng sỉ đặc biệt.
  - *Trúng số / Lì xì bất ngờ:* Nhận ngay khoản tiền mặt hoặc món nội thất hiếm.
  - *Thẻ triệu hồi Job Bí Ẩn VIP:* Đảm bảo mở khóa Job hệ số x3 hoặc x5 trong ngày.

---

# 4. HỆ THỐNG CÔNG VIỆC (JOBS) & MINI-GAME THAO TÁC TAY
## Quy tắc chung
- **Giới hạn mỗi ngày (reset 00:00 theo giờ server):** Tối đa **4 Job / ngày / nhân vật**, gồm:
  - **2 Job Thường Nhật:** Luôn có sẵn hằng ngày, thu nhập ổn định.
  - **2 Job Bí Ẩn:** Có xuất hiện hay không phụ thuộc vào chỉ số May Mắn từ Hĩm & Xí. Hệ số thưởng cực hấp dẫn: **x2, x3 hoặc x5** so với Job thường nhật.
- **Thời lượng mỗi màn chơi:** Khoảng **3 phút (180 giây)** (có cấu hình config thời lượng để dễ test, ví dụ chế độ Dev 30s và Production 180s).
- **Cơ chế Năng lượng & KPI:**
  - Bắt đầu một Job sẽ tiêu hao **Năng lượng** (hồi phục dần theo thời gian, ăn uống, hoặc nghỉ ngơi tại nhà).
  - Trong màn chơi có **Thanh KPI mục tiêu** hiển thị trực quan.
  - **Đạt KPI (≥ 100%):** Nhận đủ lương (nhân hệ số x2/x3/x5 nếu là Job bí ẩn) + tiền tip nếu vượt KPI.
  - **Không đạt KPI (< 100%):** **Không nhận được tiền lương** và vẫn mất phần năng lượng đã tiêu hao.

## Thiết kế Mini-game Thao tác tay (Modular Plugin Architecture)
Xây dựng một chuẩn giao diện `MiniGameModule` chung (nhận `config`, `kpiTarget`, `durationSeconds`, trả về `score`, `kpiReached`, `stats`) để dễ dàng thêm màn chơi mới về sau.
Triển khai trước ít nhất **4 mini-game hoàn chỉnh** đại diện cho 2 nhân vật (và tạo sẵn khung chờ cho các game còn lại):
1. **Giao Đồ Ăn (Nam):** Điều khiển xe máy chibi 3 làn đường / bản đồ mini, vuốt né chướng ngại, nhặt đơn và thả đúng nhà khách theo màu trước khi hết giờ.
2. **Nhân Viên Thu Ngân (Nam):** Kéo sản phẩm qua máy quét mã vạch, kiểm tra tổng tiền và chạm đúng mệnh giá tiền thối cho khách trong thời gian giới hạn.
3. **Phục Vụ Nhà Hàng / Trà Sữa (Nữ):** Khách hiện bong bóng order (món + topping), chạm ghép đúng công thức và kéo giao đúng bàn trước khi khách mất kiên nhẫn.
4. **Livestream Chốt Đơn (Nữ):** Bình luận của khách chạy liên tục, nhanh tay chạm "Ghim sản phẩm" đúng mặt hàng khách hỏi, bấm "Chốt đơn" với khách thật và chặn/lờ đi comment spam.
*(Sẵn sàng mở rộng: Bán Quần Áo, Trồng Cây Thu Hoạch... chỉ bằng cách đăng ký module mới vào `miniGameRegistry`).*

---

# 5. KINH TẾ, MUA ĐI BÁN LẠI (RỦI RO LỜI/LỖ), CỬA HÀNG & TRANG TRÍ NHÀ CỬA
1. **Thị trường Mua đi bán lại (Market & Trading Risk):**
   - Danh sách tài nguyên/hàng hóa có giá biến động thực sự theo chu kỳ (tăng/giảm ngẫu nhiên có xu hướng, tin tức thị trường, hoặc sự kiện bất ngờ).
   - **Cơ chế Lời / Lỗ & Quyết định Cắt lỗ / Giữ hàng (Hold vs Stop-Loss):** Lưu lại **giá mua trung bình (Average Buy Price)** của từng lô hàng trong kho. Khi giá thị trường giảm thấp hơn giá mua, người chơi sẽ thấy rõ mức **Lỗ tạm tính (Unrealized PnL - màu đỏ)** và buộc phải đưa ra quyết định chiến lược:
     - **Cắt lỗ (Bán ngay):** Chấp nhận mất một phần vốn để thu hồi tiền mặt xoay vòng hoặc tránh giá tiếp tục rớt sâu.
     - **Giữ hàng (Hold):** Chờ các chu kỳ biến động tiếp theo với kỳ vọng giá hồi phục để có lãi (màu xanh) — nhưng nếu thị trường tiếp tục xấu đi, mức lỗ sẽ sâu thêm (và một số mặt hàng tươi sống còn có rủi ro hao hụt nếu giữ quá lâu).
   - Nhân vật Nam có lợi thế đọc tín hiệu/tin đồn thị trường sớm hơn để hỗ trợ quyết định mua/giữ/cắt lỗ.
2. **Cơ sở kinh doanh (Tái đầu tư):** Người chơi có thể dùng tiền mua/nâng cấp các cửa hàng (VD: Xe trà sữa -> Tiệm bánh -> Shop quần áo -> Siêu thị mini). Cửa hàng sinh thu nhập thụ động theo giờ, nhưng có rủi ro bị trộm vặt nếu không có **Hĩm** bảo vệ.
3. **Nhà của Hĩm Xí (Home Decoration):**
   - Không gian ngôi nhà 2D isometric hoặc mặt cắt ngang dễ thương gồm các khu vực (Phòng khách, Góc của Hĩm Xí, Phòng ngủ, Ban công/Vườn).
   - Mua nội thất (sofa, thảm, cây cảnh, ổ đệm cho cún, tranh treo tường, đèn...) và **đặt/di chuyển tự do** vào các vị trí trong nhà. Nội thất đẹp còn giúp tăng tốc độ hồi năng lượng và điểm Hạnh phúc của Hĩm Xí.

---

# 6. YÊU CẦU KIẾN TRÚC KỸ THUẬT & KHẢ NĂNG MỞ RỘNG
- **Frontend:** React + TypeScript + Vite + Tailwind CSS + Framer Motion (UI & hiệu ứng Chibi) + HTML5 Canvas (cho các mini-game thao tác mượt 60fps trên mobile).
- **Backend & Realtime Multiplayer:**
  - Sử dụng **Supabase** (PostgreSQL + Realtime + Edge Functions) HOẶC **Node.js + Express + Socket.IO + SQLite/Prisma** (ưu tiên giải pháp chạy được ngay local để test 2 trình duyệt/2 điện thoại trong cùng mạng Wi-Fi và dễ deploy lên Render/Vercel).
  - Mọi logic nhạy cảm (reset 4 job/ngày, đếm ngược 12h sự kiện may mắn, tính tiền KPI, chống trộm, biến động giá thị trường) phải xử lý dựa trên **Server Timestamp** và đồng bộ state chuẩn xác giữa 2 máy.
- **Kiến trúc Data-Driven (Dễ mở rộng):**
  - Tách riêng thư mục `src/data/` chứa config JSON/TS cho: `jobs.ts`, `items.ts`, `furniture.ts`, `businesses.ts`, `petItems.ts`, `luckyEvents.ts`.
  - Tách riêng thư mục `src/minigames/` với `registry.ts` để thêm màn chơi mới mà không sửa code lõi.
- **UI/UX Mobile-first:**
  - Thanh điều hướng dưới cùng (Bottom Nav): **Nhà (Hĩm Xí)** | **Đi Làm (Jobs)** | **Chợ & Tiệm** | **Cửa Hàng (Nội thất & Pet)**.
  - Thanh trạng thái trên cùng: Avatar Nam/Nữ (hiển thị chấm xanh online), Tiền, Năng lượng, Đồng hồ đếm ngược 12h May Mắn.

---

# 7. LỘ TRÌNH THỰC HIỆN (PHÁT TRIỂN THEO TỪNG GIAI ĐOẠN)
Hãy triển khai từng giai đoạn gọn gàng, chạy được và kiểm thử được ngay sau mỗi bước:
- **Giai đoạn 1 (Nền tảng & Co-op Room):** Khởi tạo project, Backend + Realtime sync cho phòng 2 người (tạo/vào phòng bằng mã, chọn nhân vật Nam/Nữ), màn hình Ngôi nhà Chibi cơ bản hiển thị 2 nhân vật + Hĩm (Corgi) + Xí (Poodle Teacup đen) đi lại, chat nhanh/thả tim.
- **Giai đoạn 2 (Hệ thống Hĩm Xí & Sự kiện 12h):** Chỉ số No/Vui/Sạch, cửa hàng Đồ ăn/Đồ chơi/Spa, cơ chế chống trộm, bộ đếm 12h Server-time sinh Sự kiện May mắn & mở khóa Job Bí Ẩn (x2/x3/x5).
- **Giai đoạn 3 (Hệ thống Job & 4 Mini-game thao tác tay):** Quản lý năng lượng, giới hạn 2 Job thường + 2 Job bí ẩn/ngày, thanh KPI (đạt mới có lương, trượt = 0đ), hoàn thiện 4 mini-game cảm ứng mượt trên điện thoại.
- **Giai đoạn 4 (Kinh tế Mua bán, Tái đầu tư Cửa hàng & Trang trí Nhà):** Chợ biến động giá (lợi thế Nam/Nữ), mua & nâng cấp cơ sở kinh doanh, hệ thống mua và đặt nội thất trong nhà.
- **Giai đoạn 5 (Hoàn thiện Mobile PWA & Polish):** Âm thanh hiệu ứng vui nhộn (có nút tắt/bật), PWA manifest cài lên màn hình chính điện thoại, tối ưu thao tác cảm ứng và cân bằng số liệu.

Hãy bắt đầu bằng việc trình bày **kiến trúc thư mục dự án, lược đồ cơ sở dữ liệu (Database Schema)** và triển khai ngay **Giai đoạn 1**.
```
