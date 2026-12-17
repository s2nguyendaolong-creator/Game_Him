#!/usr/bin/env python3
"""
Pipeline tự động tách nền, cắt lưới (sprite sheet), khử viền trắng & resize
chuẩn kích thước cho game "Nhà của Hĩm Xí".

Đồng bộ 100% thông số kích thước từ:
- client/src/components/ChibiSprites.tsx (Full-Set tỉ lệ 0.72 & BASICSBODY 444x700)
- client/src/data/furnitureCatalog.ts (24 món nội thất với baseWidth x baseHeight & layer)

Cách dùng nhanh:
  1. Cài thư viện:
     pip install -r requirements.txt

  2. Chạy tách nền & resize hàng loạt cho Nội thất (tự tra kích thước theo tên file):
     python process_skins.py --input ./raw/furniture --output ../../client/public/assets/furniture --type furniture

  3. Chạy cho Trang phục Full-Set (Nam/Nữ):
     python process_skins.py --input ./raw/outfits --output ../../client/public/outfits --type outfit

  4. Chạy cho Thú cưng Hĩm & Xí:
     python process_skins.py --input ./raw/pets --output ../../client/public/assets/pets --type pet

  5. Cắt ảnh lưới 2x2 sinh từ AI trước khi tách nền:
     python process_skins.py --input ./raw/sheets --output ./out/sliced --type furniture --grid 2x2

  6. Chế độ nhanh không cần tải model AI (chỉ tách nền trắng phẳng #FFFFFF):
     python process_skins.py --input ./raw/furniture --output ./out --type furniture --fast-white
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path
from typing import Dict, List, Optional, Tuple

import numpy as np
from PIL import Image

# ==============================================================================
# 1. THÔNG SỐ CHUẨN TỪ MÃ NGUỒN GAME NHÀ CỦA HĨM XÍ
# ==============================================================================

# 24 Base nội thất đồng bộ chính xác với client/src/data/furnitureCatalog.ts
# Định dạng: furniture_id -> (baseWidth, baseHeight, layer)
FURNITURE_SPECS: Dict[str, Tuple[int, int, str]] = {
    # 10 Base gốc
    "sofa_base": (168, 92, "floor"),
    "round_rug_base": (184, 88, "rug"),
    "pet_bed_base": (112, 74, "floor"),
    "wall_clock_base": (56, 56, "wall"),
    "wall_art_base": (102, 74, "wall"),
    "wall_shelf_base": (122, 62, "wall"),
    "fridge_base": (82, 136, "floor"),
    "kitchen_counter_base": (146, 96, "floor"),
    "dining_table_base": (124, 82, "floor"),
    "pet_spa_base": (112, 74, "floor"),
    # 14 Base theo bộ Set
    "fiddle_plant": (88, 102, "floor"),
    "plush_rug": (156, 78, "rug"),
    "cozy_lamp": (74, 118, "floor"),
    "full_mirror": (74, 118, "floor"),
    "tea_table": (116, 76, "floor"),
    "bookshelf": (96, 118, "floor"),
    "rattan_chair": (92, 96, "floor"),
    "tatami_mat": (144, 82, "rug"),
    "cat_tree": (96, 112, "floor"),
    "pet_house_vip": (108, 106, "floor"),
    "auto_feeder": (92, 76, "floor"),
    "music_box": (96, 104, "floor"),
    "mini_xmas_tree": (96, 118, "floor"),
    "peach_blossom": (96, 116, "floor"),
}

# Kích thước chuẩn (tỉ lệ 1x gốc) cho các loại asset khác
OUTFIT_BASE_SIZE = (256, 356)      # Tỉ lệ ~0.72 khớp ChibiSprites.tsx (2x => 512x712)
PET_BASE_SIZE = (128, 128)         # 2x => 256x256
BASICSBODY_EXACT_SIZE = (444, 700) # Khung cố định 9 lớp BASICSBODY

SUPPORTED_EXTS = {".png", ".jpg", ".jpeg", ".webp", ".avif", ".bmp"}


# ==============================================================================
# 2. TÁCH NỀN (REMBG AI HOẶC FAST WHITE FLOOD-FILL)
# ==============================================================================

_REMBG_SESSIONS: Dict[str, object] = {}


def get_rembg_session(model_name: str):
    if model_name not in _REMBG_SESSIONS:
        try:
            from rembg import new_session
        except ImportError:
            print(
                "[LỖI] Chưa cài thư viện 'rembg'. Hãy chạy: pip install -r requirements.txt\n"
                "Hoặc thêm cờ --fast-white để tách nền trắng phẳng không cần model AI.",
                file=sys.stderr,
            )
            sys.exit(1)
        print(f"[AI] Đang nạp model tách nền '{model_name}' (lần đầu sẽ tự tải về)...")
        _REMBG_SESSIONS[model_name] = new_session(model_name)
    return _REMBG_SESSIONS[model_name]


def remove_bg_ai(img: Image.Image, model_name: str, alpha_matting: bool = False) -> Image.Image:
    from rembg import remove

    session = get_rembg_session(model_name)
    out = remove(
        img.convert("RGBA"),
        session=session,
        alpha_matting=alpha_matting,
        alpha_matting_foreground_threshold=240,
        alpha_matting_background_threshold=15,
        alpha_matting_erode_size=5,
    )
    return out.convert("RGBA")


def remove_bg_fast_white(img: Image.Image, threshold: int = 242, feather: int = 16) -> Image.Image:
    """
    Tách nền trắng phẳng (#FFFFFF) cực nhanh bằng flood-fill từ 4 góc ảnh.
    Ưu điểm: KHÔNG ăn mất vùng màu trắng nằm bên trong vật thể (VD: quần trắng, mắt trắng).
    """
    rgba = img.convert("RGBA")
    arr = np.array(rgba, dtype=np.uint8)
    h, w, _ = arr.shape

    # Xác định pixel đủ sáng & ít bão hòa (gần trắng)
    r = arr[:, :, 0].astype(np.int16)
    g = arr[:, :, 1].astype(np.int16)
    b = arr[:, :, 2].astype(np.int16)
    min_c = np.minimum(np.minimum(r, g), b)
    max_c = np.maximum(np.maximum(r, g), b)
    is_near_white = (min_c >= threshold - feather) & ((max_c - min_c) <= 22)

    # Flood-fill từ toàn bộ viền ảnh để chỉ đánh dấu nền bên ngoài
    visited = np.zeros((h, w), dtype=bool)
    stack: List[Tuple[int, int]] = []

    for x in range(w):
        if is_near_white[0, x]:
            stack.append((0, x))
        if is_near_white[h - 1, x]:
            stack.append((h - 1, x))
    for y in range(h):
        if is_near_white[y, 0]:
            stack.append((y, 0))
        if is_near_white[y, w - 1]:
            stack.append((y, w - 1))

    while stack:
        cy, cx = stack.pop()
        if visited[cy, cx]:
            continue
        visited[cy, cx] = True
        for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and is_near_white[ny, nx]:
                stack.append((ny, nx))

    out = arr.copy()
    # Vùng chắc chắn là nền -> alpha = 0
    pure_bg = visited & (min_c >= threshold)
    out[pure_bg, 3] = 0

    # Vùng chuyển tiếp sát viền -> làm mềm alpha (feathering)
    edge_bg = visited & (~pure_bg)
    if np.any(edge_bg):
        ratio = np.clip((threshold - min_c[edge_bg]) / max(feather, 1), 0.0, 1.0)
        out[edge_bg, 3] = (ratio * out[edge_bg, 3]).astype(np.uint8)

    return Image.fromarray(out, mode="RGBA")


def clean_white_fringe(img: Image.Image, min_alpha: int = 12) -> Image.Image:
    """
    Khử viền trắng mờ (halo) thường gặp quanh nét vẽ màu nước sau khi tách nền.
    """
    arr = np.array(img.convert("RGBA"), dtype=np.uint8)
    alpha = arr[:, :, 3]

    # Xóa các chấm nhiễu gần như trong suốt hoàn toàn
    arr[alpha < min_alpha, 3] = 0

    # Giảm độ trắng gắt ở các pixel bán trong suốt sát viền
    semi = (alpha >= min_alpha) & (alpha < 180)
    if np.any(semi):
        r, g, b = arr[semi, 0], arr[semi, 1], arr[semi, 2]
        is_whitish = (r > 215) & (g > 215) & (b > 215)
        semi_indices = np.where(semi)
        ys = semi_indices[0][is_whitish]
        xs = semi_indices[1][is_whitish]
        # Kéo màu viền nhẹ về nâu ấm #7c6254 và giảm nhẹ alpha để hòa vào nền phòng
        arr[ys, xs, 0] = (arr[ys, xs, 0].astype(np.float32) * 0.55 + 124 * 0.45).astype(np.uint8)
        arr[ys, xs, 1] = (arr[ys, xs, 1].astype(np.float32) * 0.55 + 98 * 0.45).astype(np.uint8)
        arr[ys, xs, 2] = (arr[ys, xs, 2].astype(np.float32) * 0.55 + 84 * 0.45).astype(np.uint8)
        arr[ys, xs, 3] = (arr[ys, xs, 3].astype(np.float32) * 0.65).astype(np.uint8)

    return Image.fromarray(arr, mode="RGBA")


# ==============================================================================
# 3. CẮT LƯỚI SPRITE SHEET & CĂN CHỈNH KÍCH THƯỚC CHUẨN GAME
# ==============================================================================

def slice_grid(img: Image.Image, grid_spec: str) -> List[Tuple[str, Image.Image]]:
    """Cắt ảnh lưới (VD: '2x2' hoặc '3x2') thành từng ô riêng biệt."""
    parts = grid_spec.lower().split("x")
    if len(parts) != 2:
        raise ValueError(f"Định dạng --grid không hợp lệ: '{grid_spec}'. Dùng dạng '2x2' hoặc '3x2'.")
    cols, rows = int(parts[0]), int(parts[1])
    w, h = img.size
    cell_w = w / cols
    cell_h = h / rows

    cells: List[Tuple[str, Image.Image]] = []
    idx = 1
    for r in range(rows):
        for c in range(cols):
            box = (
                int(round(c * cell_w)),
                int(round(r * cell_h)),
                int(round((c + 1) * cell_w)),
                int(round((r + 1) * cell_h)),
            )
            cells.append((f"cell{idx}", img.crop(box)))
            idx += 1
    return cells


def trim_transparent(img: Image.Image) -> Image.Image:
    """Cắt sát bounding-box chứa pixel có alpha > 0."""
    bbox = img.getbbox()
    if bbox is None:
        return img
    return img.crop(bbox)


def fit_to_canvas(
    img: Image.Image,
    target_size: Tuple[int, int],
    align: str = "bottom",
    padding_ratio: float = 0.03,
) -> Image.Image:
    """
    Đặt vật thể đã cắt sát vào khung chuẩn (target_w, target_h) giữ nguyên tỉ lệ,
    căn đáy ('bottom') hoặc căn giữa ('center').
    """
    tw, th = target_size
    trimmed = trim_transparent(img)
    sw, sh = trimmed.size
    if sw == 0 or sh == 0:
        return Image.new("RGBA", (tw, th), (0, 0, 0, 0))

    pad_x = int(round(tw * padding_ratio))
    pad_y = int(round(th * padding_ratio))
    avail_w = max(1, tw - pad_x * 2)
    avail_h = max(1, th - pad_y * 2)

    scale = min(avail_w / sw, avail_h / sh)
    new_w = max(1, int(round(sw * scale)))
    new_h = max(1, int(round(sh * scale)))

    resized = trimmed.resize((new_w, new_h), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (tw, th), (0, 0, 0, 0))

    x = (tw - new_w) // 2
    if align == "bottom":
        # Chừa khoảng ~3% ở đáy để chân nhân vật/đế nội thất khớp bóng đổ trong game
        y = th - new_h - pad_y
    else:
        y = (th - new_h) // 2

    canvas.paste(resized, (x, y), resized)
    return canvas


def detect_target_spec(
    filename_stem: str, asset_type: str, scale: int
) -> Tuple[Tuple[int, int], str, bool]:
    """
    Trả về: ((target_w, target_h), align_mode, preserve_exact_canvas)
    """
    stem_lower = filename_stem.lower()

    if asset_type == "basicsbody" or (asset_type == "auto" and stem_lower.startswith("basics_")):
        return BASICSBODY_EXACT_SIZE, "exact", True

    if asset_type in ("furniture", "auto"):
        # Khớp tiền tố dài nhất trước (tránh nhầm lẫn tên)
        for fid in sorted(FURNITURE_SPECS.keys(), key=len, reverse=True):
            if stem_lower.startswith(fid):
                bw, bh, layer = FURNITURE_SPECS[fid]
                align = "bottom" if layer == "floor" else "center"
                return (bw * scale, bh * scale), align, False

    if asset_type == "outfit" or (
        asset_type == "auto" and (stem_lower.startswith("male_") or stem_lower.startswith("female_"))
    ):
        return (OUTFIT_BASE_SIZE[0] * scale, OUTFIT_BASE_SIZE[1] * scale), "bottom", False

    if asset_type == "pet" or (
        asset_type == "auto" and (stem_lower.startswith("him_") or stem_lower.startswith("xi_"))
    ):
        return (PET_BASE_SIZE[0] * scale, PET_BASE_SIZE[1] * scale), "bottom", False

    # Mặc định nếu là furniture chưa có trong danh mục: khung vuông 120x120 * scale
    return (120 * scale, 120 * scale), "bottom", False


# ==============================================================================
# 4. VÒNG LẶP XỬ LÝ HÀNG LOẠT
# ==============================================================================

def save_image(img: Image.Image, out_base: Path, fmt: str, webp_quality: int) -> List[Path]:
    saved: List[Path] = []
    out_base.parent.mkdir(parents=True, exist_ok=True)

    if fmt in ("png", "both"):
        p = out_base.with_suffix(".png")
        img.save(p, format="PNG", optimize=True)
        saved.append(p)

    if fmt in ("webp", "both"):
        p = out_base.with_suffix(".webp")
        img.save(p, format="WEBP", quality=webp_quality, method=6)
        saved.append(p)

    return saved


def process_single_image(
    img: Image.Image,
    stem: str,
    out_dir: Path,
    args: argparse.Namespace,
) -> None:
    # Bước 1: Tách nền
    if args.skip_bg:
        no_bg = img.convert("RGBA")
    elif args.fast_white:
        no_bg = remove_bg_fast_white(img, threshold=args.white_threshold)
    else:
        no_bg = remove_bg_ai(img, model_name=args.model, alpha_matting=args.alpha_matting)

    # Bước 2: Khử viền trắng mờ
    if not args.no_defringe:
        no_bg = clean_white_fringe(no_bg)

    # Bước 3: Xác định kích thước chuẩn & căn chỉnh
    if args.width and args.height:
        target_size = (args.width, args.height)
        align = args.align or "bottom"
        exact = False
    else:
        target_size, default_align, exact = detect_target_spec(stem, args.type, args.scale)
        align = args.align or default_align

    if exact:
        # BASICSBODY: giữ nguyên hệ tọa độ gốc 444x700 (chỉ resize nếu ảnh gốc khác size)
        final_img = (
            no_bg
            if no_bg.size == target_size
            else no_bg.resize(target_size, Image.Resampling.LANCZOS)
        )
    else:
        final_img = fit_to_canvas(no_bg, target_size, align=align, padding_ratio=args.padding)

    # Bước 4: Lưu file tối ưu dung lượng
    saved_paths = save_image(final_img, out_dir / stem, args.format, args.webp_quality)
    sizes_kb = ", ".join(f"{p.name} ({p.stat().st_size / 1024:.1f} KB)" for p in saved_paths)
    print(f"  [OK] {stem} -> {target_size[0]}x{target_size[1]} ({align}) | {sizes_kb}")


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Tự động tách nền, cắt lưới & chuẩn hóa kích thước Skin cho Nhà của Hĩm Xí."
    )
    parser.add_argument("--input", "-i", required=True, help="File ảnh hoặc thư mục chứa ảnh thô từ AI.")
    parser.add_argument("--output", "-o", required=True, help="Thư mục xuất ảnh đã xử lý.")
    parser.add_argument(
        "--type",
        "-t",
        choices=["auto", "outfit", "furniture", "pet", "basicsbody"],
        default="auto",
        help="Loại Skin để áp dụng kích thước & căn lề chuẩn (mặc định: auto theo tên file).",
    )
    parser.add_argument(
        "--scale",
        type=int,
        default=2,
        help="Hệ số độ phân giải Retina so với kích thước base (mặc định: 2x).",
    )
    parser.add_argument("--width", type=int, default=None, help="Ép chiều rộng thủ công (px).")
    parser.add_argument("--height", type=int, default=None, help="Ép chiều cao thủ công (px).")
    parser.add_argument(
        "--align",
        choices=["bottom", "center"],
        default=None,
        help="Ghi đè kiểu căn lề (mặc định tự chọn theo loại/layer).",
    )
    parser.add_argument(
        "--padding",
        type=float,
        default=0.03,
        help="Lề an toàn xung quanh vật thể theo tỉ lệ khung (mặc định: 0.03 = 3%%).",
    )
    parser.add_argument(
        "--grid",
        default=None,
        help="Tự động cắt lưới sprite sheet trước khi tách nền (VD: '2x2' hoặc '3x3').",
    )
    parser.add_argument(
        "--model",
        default="isnet-anime",
        choices=["isnet-anime", "birefnet-general", "u2net"],
        help="Model rembg tách nền (khuyên dùng 'isnet-anime' hoặc 'birefnet-general' cho chibi 2D).",
    )
    parser.add_argument(
        "--fast-white",
        action="store_true",
        help="Tách nền trắng phẳng (#FFFFFF) bằng flood-fill (cực nhanh, không cần tải model AI).",
    )
    parser.add_argument(
        "--white-threshold",
        type=int,
        default=242,
        help="Ngưỡng nhận diện màu trắng cho chế độ --fast-white (mặc định: 242).",
    )
    parser.add_argument("--alpha-matting", action="store_true", help="Bật alpha matting cho rembg.")
    parser.add_argument("--skip-bg", action="store_true", help="Bỏ qua tách nền (chỉ crop & resize).")
    parser.add_argument("--no-defringe", action="store_true", help="Tắt bước khử viền trắng mờ.")
    parser.add_argument(
        "--format",
        "-f",
        choices=["png", "webp", "both"],
        default="png",
        help="Định dạng xuất (mặc định: png; dùng 'webp' hoặc 'both' để tối ưu dung lượng Mobile Web).",
    )
    parser.add_argument("--webp-quality", type=int, default=90, help="Chất lượng nén WebP (1-100).")

    args = parser.parse_args()
    in_path = Path(args.input)
    out_dir = Path(args.output)

    if not in_path.exists():
        print(f"[LỖI] Không tìm thấy đường dẫn đầu vào: {in_path}", file=sys.stderr)
        sys.exit(1)

    files = (
        [in_path]
        if in_path.is_file()
        else sorted(p for p in in_path.iterdir() if p.is_file() and p.suffix.lower() in SUPPORTED_EXTS)
    )

    if not files:
        print(f"[CẢNH BÁO] Không tìm thấy ảnh nào hợp lệ trong: {in_path}")
        return

    print(f"=== XỬ LÝ {len(files)} FILE SKIN (type={args.type}, scale={args.scale}x, format={args.format}) ===")
    for file_path in files:
        try:
            with Image.open(file_path) as raw_img:
                raw_img.load()
                if args.grid:
                    cells = slice_grid(raw_img, args.grid)
                    for suffix, cell_img in cells:
                        process_single_image(cell_img, f"{file_path.stem}_{suffix}", out_dir, args)
                else:
                    process_single_image(raw_img, file_path.stem, out_dir, args)
        except Exception as exc:
            print(f"  [LỖI] {file_path.name}: {exc}", file=sys.stderr)

    print("=== HOÀN TẤT ===")


if __name__ == "__main__":
    main()
