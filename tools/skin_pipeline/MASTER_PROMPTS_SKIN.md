# 🎨 MASTER PROMPT TẠO SKIN ĐỒ HỌA — NHÀ CỦA HĨM XÍ

Tài liệu này là bộ **Master Prompt chuẩn hóa** dùng để sản xuất hàng loạt tài sản đồ họa đồng nhất phong cách cho **Nhà của Hĩm Xí** (tương thích trực tiếp với `ChibiSprites.tsx`, `AdorableFurnitureSprite.tsx`, `fashionShopCatalog.ts` và `furnitureCatalog.ts`).

> **Công cụ AI khuyên dùng:**
> - **Nhanh & dễ đồng bộ nhất:** Gemini Image (Imagen / Nano Banana), GPT Image (ChatGPT), Recraft V3.
> - **Mẹo vàng giữ 100% đồng bộ Style:** Luôn **đính kèm 1–2 ảnh gốc** làm ảnh tham chiếu (VD: `client/public/outfits/male_fest_aodai.png`, `Nhân vật nữ.jpg`, `CorgiDog.jpg`, `Poodle Dog.avif`) cùng với Prompt bên dưới.

---

## 🔒 KHỐI KHÓA PHONG CÁCH CHUNG (STYLE LOCK)

Mọi Prompt trong dự án đều kế thừa bộ từ khóa khóa phong cách sau (không tự ý đổi):

```text
[STYLE_LOCK]
2D cozy hand-drawn chibi game art, Adorable Home aesthetic, soft watercolor and colored pencil shading, clean warm dark-brown ink outlines (#7c6254), gentle pastel color palette, warm Vietnamese daily life vibe, isolated on a pure flat solid white background (#FFFFFF), NO ground shadow, NO cast shadow, NO text, NO watermark, NO extra background props.
```

---

## 1. NHÂN VẬT GỐC (CHARACTER BASE — NAM & NỮ)

Dùng khi cần tạo nhân vật nền, biểu cảm mới, hoặc làm ảnh tham chiếu gốc (`Character Reference`) trước khi thay đồ.

### 1A. Nhân vật Nam (Gốc)
```text
Full-body standing character sprite of a cute Vietnamese young man in chibi proportions (head-to-body ratio 1:2.2), short messy warm brown hair, big expressive dark brown eyes, rosy cheeks, warm friendly smile, standing upright facing slightly 3/4 to the right with arms relaxed at sides.
Wearing simple casual home clothes: soft cream cotton t-shirt, light beige shorts, cozy brown indoor slippers.
2D cozy hand-drawn chibi game art, Adorable Home aesthetic, soft watercolor shading, clean warm dark-brown outlines (#7c6254), gentle pastel palette, centered full body with small margin, isolated on pure flat white background (#FFFFFF), NO ground shadow, NO background elements, NO text.
```

### 1B. Nhân vật Nữ (Gốc)
```text
Full-body standing character sprite of a cute Vietnamese young woman in chibi proportions (head-to-body ratio 1:2.2), soft chestnut brown hair tied in a loose cute low bun/ponytail with wispy bangs, big sparkling brown eyes, soft peach blush, sweet gentle smile, standing upright facing slightly 3/4 to the right with hands relaxed.
Wearing simple casual home clothes: pastel blush-pink oversized t-shirt, cream lounge skirt, cute white indoor slippers.
2D cozy hand-drawn chibi game art, Adorable Home aesthetic, soft watercolor shading, clean warm dark-brown outlines (#7c6254), gentle pastel palette, centered full body with small margin, isolated on pure flat white background (#FFFFFF), NO ground shadow, NO background elements, NO text.
```

---

## 2. TRANG PHỤC (OUTFIT SKINS)

### 2A. Trang phục Full-Set PNG (Khuyên dùng — gắn trực tiếp vào `fashionShopCatalog.ts`)
*Đính kèm ảnh mẫu nhân vật gốc (`male_fest_aodai.png` hoặc ảnh nhân vật nữ gốc) và thay phần `[...]` bằng ý tưởng bộ đồ.*

```text
Using the attached character image as the exact reference for face, hairstyle, chibi proportions (head-to-body 1:2.2), warm brown outline thickness (#7c6254), and soft watercolor art style:
Draw the SAME character standing in the exact same upright front-3/4 pose, wearing a new outfit:
- Outfit theme: [TÊN CHỦ ĐỀ — VD: Vietnamese traditional Tet Ao Dai / Cozy Bear Onesie Pajama / Streetwear Pastel Hoodie / Milk Tea Barista Uniform]
- Top & Bottom details: [CHI TIẾT ÁO QUẦN — VD: pastel sage green apron over a white puff-sleeve shirt, cream corduroy pants, holding a tiny bouquet of daisies]
- Headwear / Accessories: [PHỤ KIỆN — VD: cute straw sunhat with yellow ribbon / bear-ear hood / no hat]
- Footwear: [GIÀY DÉP — VD: warm brown loafers / fluffy bear slippers]
- Color palette: Primary [MÀU CHÍNH], Accent [MÀU NHẤN].

Keep the exact same face, skin tone, and soft watercolor rendering. Full body visible from top of head to bottom of shoes. Isolated on pure flat solid white background (#FFFFFF), NO ground shadow, NO floating sparkles outside the character silhouette, NO text, NO watermark.
```

**Ví dụ điền sẵn (Đồng phục Chủ tiệm Trà sữa — Nữ):**
> - Outfit theme: *Cute Vietnamese Milk Tea Barista Uniform*
> - Top & Bottom details: *cream striped collared shirt, warm caramel-brown canvas apron with a tiny boba cup embroidered on the chest pocket, pleated beige skirt*
> - Headwear / Accessories: *brown beret hat tilted slightly*
> - Footwear: *cream sneakers with white socks*
> - Color palette: Primary *warm caramel brown & cream*, Accent *pastel matcha green*.

---

### 2B. Trang phục Tách lớp `BASICSBODY` (444 × 700 px — dùng với Inpainting / ComfyUI)
*Chỉ dùng khi muốn mở rộng tủ đồ rời 9 lớp. Nạp `basics_body1.png` làm ảnh gốc + tô Mask vùng áo/quần/tóc.*

```text
[INPAINTING PROMPT]
Draw ONLY a single isolated clothing item: [MÔ TẢ MÓN ĐỒ — VD: cute pastel lavender knitted cardigan with tiny wooden buttons], fitted accurately onto the chibi mannequin body pose.
Simple clean 2D vector-like hand-drawn outline in warm brown (#7c6254), flat cel-shaded pastel watercolor fill matching the BASICSBODY game asset style. Keep all unmasked areas untouched. Pure transparent/white background outside the garment, no hands or body parts overlapping incorrectly.
```

---

## 3. THÚ CƯNG: HĨM (CORGI) & XÍ (POODLE TEACUP ĐEN)

### 3A. Bé Hĩm (Corgi vàng trắng) — Tạo Skin / Trang phục / Biểu cảm
*Đính kèm ảnh `CorgiDog.jpg` nếu cần giữ đúng dáng bé Hĩm.*

```text
2D cozy chibi pet sprite of "Hĩm", an adorable chubby Pembroke Welsh Corgi dog with short stubby legs, big perky rounded ears, fluffy golden-orange and white fur, heart-shaped white chest, tiny stubby tail, and playful happy expression.
- Pose & Mood: [TRẠNG THÁI — VD: sitting happily with tongue out / sleeping curled up with a tiny Zzz / standing facing 3/4 right wagging tail / eating happily]
- Outfit / Accessory Skin: [TRANG PHỤC CÚN — VD: wearing a tiny red Tet Ao Dai vest with gold flower / wearing a pastel blue bandana / wearing a mini Santa hat / no outfit]

Adorable Home hand-drawn chibi illustration style, soft watercolor shading, clean warm dark-brown outlines (#7c6254), cute glossy dark eyes, isolated on pure flat solid white background (#FFFFFF), NO ground shadow, NO floor, NO text.
```

### 3B. Bé Xí (Poodle Teacup đen) — Tạo Skin / Trang phục / Biểu cảm
*Đính kèm ảnh `Poodle Dog.avif` nếu cần giữ đúng dáng bé Xí.*

```text
2D cozy chibi pet sprite of "Xí", a tiny fluffy black Teacup Poodle puppy with super curly charcoal-black fur (soft dark charcoal #3a3538 with gentle lavender-gray watercolor highlights so facial features remain clear and cute, NOT pitch-black flat blob), big round sparkling dark eyes, tiny button nose, and floppy fluffy ears.
- Pose & Mood: [TRẠNG THÁI — VD: sitting sweetly tilting head / curled up sleeping peacefully / standing playfully facing 3/4 right]
- Outfit / Accessory Skin: [TRANG PHỤC CÚN — VD: wearing a cute pastel pink silk bow on top of head and a lace collar / wearing a tiny yellow raincoat / wearing a mini golden lucky bell collar]

Adorable Home hand-drawn chibi illustration style, soft watercolor shading, clean soft dark-brown/charcoal outlines, isolated on pure flat solid white background (#FFFFFF), NO ground shadow, NO floor, NO text.
```

> **Lưu ý quan trọng cho bé Xí (lông đen):** Luôn yêu cầu màu lông là `soft dark charcoal (#3a3538) with gentle watercolor highlights` — nếu ghi "pure black" AI sẽ tô đen kịt làm mất mắt mũi khi thu nhỏ trên màn hình điện thoại.

---

## 4. NỘI THẤT (`furnitureCatalog.ts` — Gắn trực tiếp vào `pngUrl`)

Nội thất trong game chia thành **3 lớp (`layer`)** với **3 góc nhìn khác nhau**. Chọn đúng template tương ứng để đặt vào phòng khách không bị "lệch phối cảnh".

### 4A. Nội thất Sàn (`layer: 'floor'` — Sofa, Bàn, Tủ lạnh, Kệ bếp, Ổ cún, Đèn, Cây cảnh...)
```text
2D cozy game furniture asset: [TÊN & MÔ TẢ MÓN ĐỒ — VD: a cozy 3-seater fabric sofa with rounded wooden legs and two plush throw pillows].
Theme / Skin Style: [CHỦ ĐỀ SKIN — VD: Warm Japanese Wood / Sweet Pastel Pink / Vietnamese Tet Festival / Christmas Cozy].
Color palette: Primary [MÀU CHÍNH], Accent [MÀU NHẤN].
Camera angle: Straight front view with a very slight 2.5D top-down tilt (matching 2D side-cut room games like Adorable Home, NOT steep 45-degree isometric).
Art style: Hand-drawn 2D illustration, soft watercolor texture, warm dark-brown outlines (#7c6254), clean rounded cozy shapes, gentle top-left daylight shading.
Isolated single object centered on pure flat solid white background (#FFFFFF), NO cast shadow on floor, NO room wall, NO characters, NO text.
```

### 4B. Nội thất Treo Tường (`layer: 'wall'` — Đồng hồ, Bộ 2 tranh, Kệ sách treo tường)
```text
2D cozy game wall-decor asset: [TÊN & MÔ TẢ — VD: a wooden floating wall shelf holding 3 pastel hardcover books and a tiny potted succulent].
Theme / Skin Style: [CHỦ ĐỀ SKIN].
Color palette: Primary [MÀU CHÍNH], Accent [MÀU NHẤN].
Camera angle: Flat straight-on 2D front elevation view (0-degree tilt, meant to hang flat on a 2D room wall).
Art style: Adorable Home hand-drawn style, soft watercolor shading, warm dark-brown outlines (#7c6254), isolated on pure flat solid white background (#FFFFFF), NO wall texture, NO drop shadow, NO text.
```

### 4C. Thảm & Chiếu Trải Sàn (`layer: 'rug'` — `round_rug_base`, `plush_rug`, `tatami_mat`)
```text
2D cozy game floor rug asset: [TÊN & MÔ TẢ — VD: a fluffy round woven pastel rug with scalloped lace trim / a rectangular Japanese tatami mat with two floor cushions].
Theme / Skin Style: [CHỦ ĐỀ SKIN].
Color palette: Primary [MÀU CHÍNH], Accent [MÀU NHẤN].
Camera angle: Foreshortened 2.5D floor perspective (flattened wide oval/rectangle ratio approx 2:1 width-to-height, viewed from a low room angle so it lies flat on the floor).
Art style: Adorable Home hand-drawn style, soft watercolor shading, warm dark-brown outlines (#7c6254), isolated on pure flat solid white background (#FFFFFF), NO floor planks, NO shadow, NO text.
```

### 4D. Mẹo sản xuất hàng loạt: Sinh cả Bộ Set 4 món trong 1 ảnh (Grid 2×2)
Dùng khi bạn muốn 4 món nội thất cùng một Set (VD: `japan_warm`: `tea_table`, `bookshelf`, `rattan_chair`, `tatami_mat`) có **nét vẽ và bảng màu giống nhau 100%**, sau đó dùng cờ `--grid 2x2` trong script Python để tự động cắt ra 4 file riêng:

```text
2D cozy game furniture sprite sheet arranged in a clean 2x2 grid with generous white spacing between each item (NO grid lines, NO borders, NO labels):
- Top-left: [MÓN 1 — VD: low Japanese wooden tea table with a ceramic matcha teapot and two cups]
- Top-right: [MÓN 2 — VD: tall warm oak bookshelf filled with pastel books and a small potted plant]
- Bottom-left: [MÓN 3 — VD: cozy woven rattan armchair with a soft pink seat cushion]
- Bottom-right: [MÓN 4 — VD: flat 2.5D perspective Japanese tatami mat with two round zabuton cushions]

All 4 items share the exact same Adorable Home hand-drawn art style, soft watercolor shading, consistent warm dark-brown outline thickness (#7c6254), and cohesive warm wood & matcha pastel palette. Straight front view with slight 2.5D tilt. Pure flat solid white background (#FFFFFF), NO ground shadows, NO text.
```

---

## 5. NEGATIVE PROMPT & QUY ƯỚC ĐẶT TÊN FILE

### Negative Prompt (Dành cho Flux / SDXL / ComfyUI / Midjourney `--no`)
```text
3d render, realistic photo, anime sharp shading, neon colors, harsh black outlines (#000000), heavy drop shadow, cast shadow on floor, cluttered background, room interior, text, watermark, signature, cropped body, extra limbs, blurry, low resolution, steep isometric 45 degree
```

### Quy ước đặt tên file để Script `process_skins.py` tự động nhận diện kích thước
Chỉ cần đặt tên file ảnh thô theo đúng tiền tố ID trong game, script Python sẽ **tự động đọc đúng `baseWidth × baseHeight` và kiểu căn lề (`bottom` hay `center`)**:

| Thư mục / Loại | Quy ước đặt tên ảnh thô | Kích thước xuất mặc định (`2x` Retina) | Căn lề |
| :--- | :--- | :--- | :--- |
| **Trang phục Full-Set** | `male_<skinId>.png` / `female_<skinId>.png` | `512 × 712 px` (tỉ lệ `0.72`) | Sát đáy (`bottom`) |
| **Nội thất** | `<furnitureId>_<skinId>.png` (VD: `sofa_base_pastel.png`, `wall_clock_base_tet.png`) | `baseWidth*2 × baseHeight*2` (tự tra bảng 24 món) | `floor`: sát đáy • `wall`/`rug`: giữa |
| **Thú cưng Hĩm / Xí** | `him_<skinId>.png` / `xi_<skinId>.png` | `256 × 256 px` | Sát đáy (`bottom`) |
| **Đồ tách lớp BASICSBODY** | `basics_<part>_<name>.png` | `444 × 700 px` (giữ nguyên tọa độ gốc) | Không crop dịch chuyển |
