import type { CharacterRole } from '../../../shared/types';

export interface CoopPlatform {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** 'both' = thấy ở cả 2 máy; 'male' = chỉ máy Nam nhìn thấy rõ (Cầu Xanh); 'female' = chỉ máy Nữ nhìn thấy rõ (Cầu Hồng) */
  visibleTo: 'both' | 'male' | 'female';
  /** Nếu có: chỉ trở nên cứng (đi qua được) khi công tắc / vật thể biến hình này kích hoạt */
  requiresId?: string;
  /** Nếu true: đây là bệ nâng sẽ di chuyển lên liftY khi requiresId kích hoạt */
  liftY?: number;
  style?: 'ground' | 'wood' | 'cloud' | 'bridge';
}

export interface CoopHazard {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** 'female' = chỉ máy Nữ thấy gai ẩn -> phải Ping báo Nam nhảy! */
  visibleTo: 'both' | 'male' | 'female';
}

export interface CoopSwitch {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** 'hold' = cần người hoặc thùng đè lên; 'toggle' = bấm Tương tác (E / ✋) để bật/tắt; 'code' = nút mật mã */
  kind: 'hold' | 'toggle' | 'code';
  targetId: string;
  label: string;
  symbol?: string;
  color: string;
  visibleTo: 'both' | 'male' | 'female';
}

export interface CoopSpring {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Chỉ bật nhảy siêu cao khi crossState[requiresId] = true (Vật thể Biến Hình Chéo!) */
  requiresId?: string;
  power: number; // ví dụ -710
}

export interface CoopBoxDef {
  id: string;
  x: number;
  y: number;
  size: number;
}

export interface CoopCollectible {
  id: string;
  x: number;
  y: number;
  kind: 'star' | 'secret_male' | 'secret_female';
  emoji: string;
  label: string;
}

export interface CoopChapterDef {
  id: number;
  title: string;
  subtitle: string;
  rewardText: string;
  firstClearGift?: string;
  mechanicTags: string[];
  worldWidth: number;
  worldHeight: number;
  spawnMale: { x: number; y: number };
  spawnFemale: { x: number; y: number };
  goal: { x: number; y: number; w: number; h: number; requiresKey?: boolean; requiresId?: string };
  keySpawn?: { x: number; y: number };
  /** Chuỗi 3 ký hiệu mật mã (chỉ máy Nam thấy trên bảng hiệu, máy Nữ bấm cần gạt!) */
  codeSequence?: { id: string; symbol: string; color: string }[];
  secretHintMale: string;
  secretHintFemale: string;
  platforms: CoopPlatform[];
  hazards: CoopHazard[];
  switches: CoopSwitch[];
  springs: CoopSpring[];
  boxes: CoopBoxDef[];
  collectibles: CoopCollectible[];
  checkpoints: { x: number; y: number }[];
}

export const COOP_PINGS: { emoji: string; label: string }[] = [
  { emoji: '👆', label: 'Bấm đi!' },
  { emoji: '✋', label: 'Đứng yên!' },
  { emoji: '➡️', label: 'Sang phải!' },
  { emoji: '⬅️', label: 'Sang trái!' },
  { emoji: '🦘', label: 'Nhảy ngay!' },
  { emoji: '💥', label: 'Đẩy tui!' },
];

export const COOP_CHAPTERS: CoopChapterDef[] = [
  // =========================================================================
  // CHƯƠNG 1: CÔNG VIÊN NẮNG SỚM — Đẩy thùng, Đứng lên đầu nhau & Công tắc đôi
  // =========================================================================
  {
    id: 1,
    title: 'Chương 1: Công Viên Nắng Sớm',
    subtitle: 'Làm quen Đẩy thùng đè nút, Đứng lên đầu nhau & mở cầu gỗ đôi',
    rewardText: '180kđ + 50 EXP',
    firstClearGift: 'Tặng Gối Tựa Sàn',
    mechanicTags: ['Đẩy thùng', 'Đứng lên đầu nhau', 'Công tắc giữ'],
    worldWidth: 960,
    worldHeight: 520,
    spawnMale: { x: 70, y: 400 },
    spawnFemale: { x: 125, y: 400 },
    goal: { x: 855, y: 365, w: 66, h: 85 },
    secretHintMale: '🌻 Bí mật của Nam: Nhảy lên đầu Nữ để hái Bông Hoa Nắng trên bậc cao bên trái!',
    secretHintFemale: '🐾 Bí mật của Nữ: Chạy sang góc phải sau cổng đích để vuốt ve Xí đang trốn!',
    platforms: [
      { id: 'g1', x: 0, y: 450, w: 360, h: 70, visibleTo: 'both', style: 'ground' },
      { id: 'g2', x: 520, y: 450, w: 440, h: 70, visibleTo: 'both', style: 'ground' },
      // Bậc cao bên trái (cần đứng lên đầu nhau để lên lấy Sao + Bí mật Nam)
      { id: 'p_high_l', x: 40, y: 315, w: 150, h: 20, visibleTo: 'both', style: 'wood' },
      // Cầu gỗ nối giữa vực (mở khi thùng hoặc người đè công tắc sw_bridge)
      {
        id: 'bridge_1',
        x: 360,
        y: 450,
        w: 160,
        h: 22,
        visibleTo: 'both',
        requiresId: 'bridge_1',
        style: 'bridge',
      },
      // Bậc giữa lấy sao số 2
      { id: 'p_mid', x: 575, y: 350, w: 145, h: 20, visibleTo: 'both', style: 'wood' },
    ],
    hazards: [],
    switches: [
      {
        id: 'sw_1',
        x: 270,
        y: 438,
        w: 54,
        h: 14,
        kind: 'hold',
        targetId: 'bridge_1',
        label: 'Cầu Gỗ',
        color: '#f59e0b',
        visibleTo: 'both',
      },
    ],
    springs: [],
    boxes: [{ id: 'box_1', x: 205, y: 408, size: 42 }],
    collectibles: [
      { id: 'c1_s1', x: 115, y: 275, kind: 'star', emoji: '⭐', label: 'Sao 1' },
      { id: 'c1_s2', x: 440, y: 390, kind: 'star', emoji: '⭐', label: 'Sao 2' },
      { id: 'c1_s3', x: 645, y: 308, kind: 'star', emoji: '⭐', label: 'Sao 3' },
      { id: 'c1_sm', x: 65, y: 275, kind: 'secret_male', emoji: '🌻', label: 'Hoa Nắng' },
      { id: 'c1_sf', x: 928, y: 412, kind: 'secret_female', emoji: '🐩', label: 'Xí trốn tìm' },
    ],
    checkpoints: [{ x: 550, y: 400 }],
  },

  // =========================================================================
  // CHƯƠNG 2: KHU VƯỜN HAI THẾ GIỚI — Góc nhìn Bất Đối Xứng (Cầu Xanh/Hồng & Gai ẩn)
  // =========================================================================
  {
    id: 2,
    title: 'Chương 2: Khu Vườn Hai Thế Giới',
    subtitle: 'Nam thấy Cầu Xanh • Nữ thấy Cầu Hồng & Gai Ẩn — Dùng Ping dẫn đường nhau!',
    rewardText: '240kđ + 70 EXP',
    mechanicTags: ['Góc nhìn 2 thế giới', 'Gai ẩn', 'Dẫn đường bằng Ping'],
    worldWidth: 960,
    worldHeight: 520,
    spawnMale: { x: 55, y: 400 },
    spawnFemale: { x: 105, y: 400 },
    goal: { x: 860, y: 275, w: 66, h: 85 },
    secretHintMale: '🎾 Bí mật của Nam: Tìm Quả Bóng Corgi ẩn trên Cầu Xanh giữa vực!',
    secretHintFemale: '🎀 Bí mật của Nữ: Nhặt Nơ Hồng phát sáng trên Cầu Hồng phía trên!',
    platforms: [
      { id: 'g1', x: 0, y: 450, w: 200, h: 70, visibleTo: 'both', style: 'ground' },
      // Cầu Xanh: chỉ máy Nam nhìn thấy rõ (Nữ đi lên vẫn đứng được nhưng phải nhờ Nam chỉ!)
      { id: 'p_blue_1', x: 225, y: 405, w: 125, h: 20, visibleTo: 'male', style: 'cloud' },
      // Cầu Hồng: chỉ máy Nữ nhìn thấy rõ
      { id: 'p_pink_1', x: 380, y: 365, w: 130, h: 20, visibleTo: 'female', style: 'cloud' },
      // Đảo giữa có gai ẩn (chỉ máy Nữ nhìn thấy gai!)
      { id: 'g_mid', x: 525, y: 405, w: 195, h: 115, visibleTo: 'both', style: 'ground' },
      // Cầu Xanh số 2 dẫn lên đích
      { id: 'p_blue_2', x: 735, y: 360, w: 95, h: 20, visibleTo: 'male', style: 'cloud' },
      // Bệ đích
      { id: 'g_end', x: 830, y: 360, w: 130, h: 160, visibleTo: 'both', style: 'ground' },
      // Cầu Hồng bí mật phía trên
      { id: 'p_pink_top', x: 560, y: 275, w: 120, h: 18, visibleTo: 'female', style: 'cloud' },
    ],
    hazards: [
      // Gai ẩn trên đảo giữa — chỉ máy Nữ thấy để Ping báo Nam nhảy qua!
      { id: 'hz_1', x: 590, y: 391, w: 62, h: 14, visibleTo: 'female' },
    ],
    switches: [],
    springs: [],
    boxes: [],
    collectibles: [
      { id: 'c2_s1', x: 285, y: 365, kind: 'star', emoji: '⭐', label: 'Sao 1' },
      { id: 'c2_s2', x: 445, y: 325, kind: 'star', emoji: '⭐', label: 'Sao 2' },
      { id: 'c2_s3', x: 780, y: 318, kind: 'star', emoji: '⭐', label: 'Sao 3' },
      { id: 'c2_sm', x: 250, y: 365, kind: 'secret_male', emoji: '🎾', label: 'Bóng Corgi' },
      { id: 'c2_sf', x: 618, y: 235, kind: 'secret_female', emoji: '🎀', label: 'Nơ Hồng' },
    ],
    checkpoints: [{ x: 545, y: 355 }],
  },

  // =========================================================================
  // CHƯƠNG 3: XƯỞNG BÁNH BIẾN HÌNH — Vật thể Biến Hình Chéo + Chuyền Xương Vàng
  // =========================================================================
  {
    id: 3,
    title: 'Chương 3: Xưởng Bánh Biến Hình',
    subtitle: 'Bơm Gối Hơi biến thành Nấm Bật + Thang máy đối trọng + Chuyền Xương Vàng!',
    rewardText: '300kđ + 90 EXP',
    firstClearGift: 'Tặng Đồng Hồ Treo Tường',
    mechanicTags: ['Biến hình chéo', 'Nấm bật nhảy', 'Chìa khóa Xương Vàng'],
    worldWidth: 960,
    worldHeight: 520,
    spawnMale: { x: 60, y: 400 },
    spawnFemale: { x: 115, y: 400 },
    goal: { x: 855, y: 365, w: 66, h: 85, requiresKey: true },
    keySpawn: { x: 585, y: 175 },
    secretHintMale: '🦴 Bí mật của Nam: Chui xuống gầm thang máy bên phải để tìm Bánh Quy Xương!',
    secretHintFemale: '🐕 Bí mật của Nữ: Nhảy lên tầng cao nhất bên trái để tìm Hĩm đang ngủ trưa!',
    platforms: [
      { id: 'g1', x: 0, y: 450, w: 960, h: 70, visibleTo: 'both', style: 'ground' },
      // Tầng 2 bên trái (nơi lên bằng Nấm Bật sau khi bơm Gối Hơi!)
      { id: 'p_up_l', x: 185, y: 255, w: 215, h: 20, visibleTo: 'both', style: 'wood' },
      // Tầng 2 bên phải (chứa Chìa khóa Xương Vàng)
      { id: 'p_up_r', x: 475, y: 215, w: 220, h: 20, visibleTo: 'both', style: 'wood' },
      // Bệ nâng đối trọng (đi lên khi 1 người đứng giữ nút sw_lift ở dưới)
      {
        id: 'lift_1',
        x: 720,
        y: 380,
        w: 105,
        h: 18,
        visibleTo: 'both',
        requiresId: 'lift_1',
        liftY: 225,
        style: 'bridge',
      },
      // Tầng bí mật của Nữ
      { id: 'p_sec_f', x: 35, y: 180, w: 120, h: 18, visibleTo: 'female', style: 'cloud' },
    ],
    hazards: [{ id: 'hz_oven', x: 420, y: 436, w: 85, h: 14, visibleTo: 'both' }],
    switches: [
      {
        id: 'sw_pump',
        x: 115,
        y: 420,
        w: 42,
        h: 30,
        kind: 'toggle',
        targetId: 'mushroom_1',
        label: 'Bơm Nấm',
        symbol: '🎈',
        color: '#0ea5e9',
        visibleTo: 'male',
      },
      {
        id: 'sw_lift',
        x: 565,
        y: 438,
        w: 54,
        h: 14,
        kind: 'hold',
        targetId: 'lift_1',
        label: 'Thang Máy',
        color: '#ec4899',
        visibleTo: 'both',
      },
    ],
    springs: [
      {
        id: 'sp_1',
        x: 245,
        y: 426,
        w: 58,
        h: 24,
        requiresId: 'mushroom_1',
        power: -720,
      },
    ],
    boxes: [{ id: 'box_3', x: 645, y: 408, size: 42 }],
    collectibles: [
      { id: 'c3_s1', x: 290, y: 210, kind: 'star', emoji: '⭐', label: 'Sao 1' },
      { id: 'c3_s2', x: 525, y: 175, kind: 'star', emoji: '⭐', label: 'Sao 2' },
      { id: 'c3_s3', x: 770, y: 185, kind: 'star', emoji: '⭐', label: 'Sao 3' },
      { id: 'c3_sm', x: 765, y: 412, kind: 'secret_male', emoji: '🍪', label: 'Bánh Quy Xương' },
      { id: 'c3_sf', x: 92, y: 140, kind: 'secret_female', emoji: '🐕', label: 'Hĩm ngủ trưa' },
    ],
    checkpoints: [{ x: 535, y: 400 }],
  },

  // =========================================================================
  // CHƯƠNG 4: PHỐ ĐÊM MẬT MÃ — Giải chuỗi 3 ký hiệu bất đối xứng + Đẩy lấy đà
  // =========================================================================
  {
    id: 4,
    title: 'Chương 4: Phố Đêm Mật Mã',
    subtitle: 'Nam đọc mật mã đèn neon • Nữ bấm đúng 3 cần gạt mở cầu đêm!',
    rewardText: '380kđ + 110 EXP',
    mechanicTags: ['Mật mã 3 ký hiệu', 'Đẩy lấy đà', 'Phối hợp nhịp điệu'],
    worldWidth: 960,
    worldHeight: 520,
    spawnMale: { x: 55, y: 400 },
    spawnFemale: { x: 110, y: 400 },
    goal: { x: 855, y: 365, w: 66, h: 85, requiresId: 'code_bridge' },
    codeSequence: [
      { id: 'code_moon', symbol: '🌙', color: '#38bdf8' },
      { id: 'code_star', symbol: '⭐', color: '#fbbf24' },
      { id: 'code_heart', symbol: '❤️', color: '#f43f5e' },
    ],
    secretHintMale: '🏮 Bí mật của Nam: Lên mái hiên trái chụp ảnh Đèn Lồng Đêm!',
    secretHintFemale: '🌠 Bí mật của Nữ: Nhặt Ngôi Sao Rơi ngay phía trên hàng cần gạt mật mã!',
    platforms: [
      { id: 'g1', x: 0, y: 450, w: 560, h: 70, visibleTo: 'both', style: 'ground' },
      { id: 'g2', x: 745, y: 450, w: 215, h: 70, visibleTo: 'both', style: 'ground' },
      // Mái hiên trái
      { id: 'p_roof_l', x: 35, y: 310, w: 145, h: 18, visibleTo: 'both', style: 'wood' },
      // Bệ trên hàng cần gạt mật mã
      { id: 'p_code_top', x: 255, y: 300, w: 240, h: 18, visibleTo: 'both', style: 'wood' },
      // Cầu ánh sáng mở ra khi Nữ bấm đúng 3 ký hiệu theo thứ tự Nam đọc!
      {
        id: 'code_bridge',
        x: 560,
        y: 450,
        w: 185,
        h: 22,
        visibleTo: 'both',
        requiresId: 'code_bridge',
        style: 'bridge',
      },
    ],
    hazards: [{ id: 'hz_night', x: 185, y: 436, w: 56, h: 14, visibleTo: 'female' }],
    switches: [
      {
        id: 'sw_code_star',
        x: 270,
        y: 418,
        w: 44,
        h: 32,
        kind: 'code',
        targetId: 'code_star',
        label: 'Sao',
        symbol: '⭐',
        color: '#fbbf24',
        visibleTo: 'female',
      },
      {
        id: 'sw_code_heart',
        x: 355,
        y: 418,
        w: 44,
        h: 32,
        kind: 'code',
        targetId: 'code_heart',
        label: 'Tim',
        symbol: '❤️',
        color: '#f43f5e',
        visibleTo: 'female',
      },
      {
        id: 'sw_code_moon',
        x: 440,
        y: 418,
        w: 44,
        h: 32,
        kind: 'code',
        targetId: 'code_moon',
        label: 'Trăng',
        symbol: '🌙',
        color: '#38bdf8',
        visibleTo: 'female',
      },
    ],
    springs: [{ id: 'sp_4', x: 505, y: 426, w: 48, h: 24, power: -650 }],
    boxes: [],
    collectibles: [
      { id: 'c4_s1', x: 120, y: 270, kind: 'star', emoji: '⭐', label: 'Sao 1' },
      { id: 'c4_s2', x: 375, y: 260, kind: 'star', emoji: '⭐', label: 'Sao 2' },
      { id: 'c4_s3', x: 650, y: 380, kind: 'star', emoji: '⭐', label: 'Sao 3' },
      { id: 'c4_sm', x: 65, y: 270, kind: 'secret_male', emoji: '🏮', label: 'Đèn Lồng Đêm' },
      { id: 'c4_sf', x: 455, y: 260, kind: 'secret_female', emoji: '🌠', label: 'Sao Rơi' },
    ],
    checkpoints: [{ x: 250, y: 400 }],
  },

  // =========================================================================
  // CHƯƠNG 5: ĐỈNH ĐỒI HĨM XÍ (FINALE) — Tổng hợp cả 5 cơ chế BOKURA!
  // =========================================================================
  {
    id: 5,
    title: 'Chương 5: Đỉnh Đồi Hĩm Xí',
    subtitle: 'Màn Finale tổng hợp cả 5 cơ chế Co-op — Mở Kho Báu Đôi huyền thoại!',
    rewardText: '500kđ + 150 EXP',
    firstClearGift: 'Tặng Dây Đèn Cổ Tích',
    mechanicTags: ['Tổng hợp 5 cơ chế', 'Kho Báu Đôi', 'Decor Độc Quyền'],
    worldWidth: 960,
    worldHeight: 520,
    spawnMale: { x: 45, y: 400 },
    spawnFemale: { x: 95, y: 400 },
    goal: { x: 855, y: 225, w: 72, h: 85, requiresKey: true },
    keySpawn: { x: 465, y: 175 },
    secretHintMale: '👑 Bí mật của Nam: Nhặt Vương Miện Corgi ẩn trên Cầu Xanh bên phải!',
    secretHintFemale: '👑 Bí mật của Nữ: Nhặt Vương Miện Poodle ẩn trên đỉnh mây bên trái!',
    platforms: [
      { id: 'g1', x: 0, y: 450, w: 300, h: 70, visibleTo: 'both', style: 'ground' },
      // Cầu mở bởi thùng gỗ đè nút
      {
        id: 'bridge_5',
        x: 300,
        y: 450,
        w: 150,
        h: 22,
        visibleTo: 'both',
        requiresId: 'bridge_5',
        style: 'bridge',
      },
      { id: 'g2', x: 450, y: 450, w: 260, h: 70, visibleTo: 'both', style: 'ground' },
      // Cầu Xanh & Cầu Hồng lên tầng trên
      { id: 'p_pink_5', x: 250, y: 315, w: 120, h: 18, visibleTo: 'female', style: 'cloud' },
      { id: 'p_mid_key', x: 405, y: 215, w: 145, h: 20, visibleTo: 'both', style: 'wood' },
      { id: 'p_blue_5', x: 605, y: 310, w: 130, h: 18, visibleTo: 'male', style: 'cloud' },
      // Đỉnh đồi cổng đích
      { id: 'g_peak', x: 785, y: 310, w: 175, h: 210, visibleTo: 'both', style: 'ground' },
      // Bệ mây bí mật của Nữ
      { id: 'p_crown_f', x: 60, y: 215, w: 120, h: 18, visibleTo: 'female', style: 'cloud' },
    ],
    hazards: [{ id: 'hz_5', x: 525, y: 436, w: 62, h: 14, visibleTo: 'female' }],
    switches: [
      {
        id: 'sw_5_bridge',
        x: 220,
        y: 438,
        w: 52,
        h: 14,
        kind: 'hold',
        targetId: 'bridge_5',
        label: 'Cầu Đồi',
        color: '#f59e0b',
        visibleTo: 'both',
      },
      {
        id: 'sw_5_pump',
        x: 465,
        y: 420,
        w: 42,
        h: 30,
        kind: 'toggle',
        targetId: 'mushroom_5',
        label: 'Bơm Nấm',
        symbol: '🎈',
        color: '#0ea5e9',
        visibleTo: 'male',
      },
    ],
    springs: [
      {
        id: 'sp_5',
        x: 615,
        y: 426,
        w: 56,
        h: 24,
        requiresId: 'mushroom_5',
        power: -730,
      },
    ],
    boxes: [{ id: 'box_5', x: 150, y: 408, size: 42 }],
    collectibles: [
      { id: 'c5_s1', x: 310, y: 275, kind: 'star', emoji: '⭐', label: 'Sao 1' },
      { id: 'c5_s2', x: 475, y: 175, kind: 'star', emoji: '⭐', label: 'Sao 2' },
      { id: 'c5_s3', x: 670, y: 270, kind: 'star', emoji: '⭐', label: 'Sao 3' },
      { id: 'c5_sm', x: 700, y: 270, kind: 'secret_male', emoji: '👑', label: 'Vương Miện Corgi' },
      { id: 'c5_sf', x: 115, y: 175, kind: 'secret_female', emoji: '👑', label: 'Vương Miện Poodle' },
    ],
    checkpoints: [{ x: 470, y: 400 }],
  },
];

export function isVisibleToRole(
  visibleTo: 'both' | 'male' | 'female',
  viewRole: CharacterRole
): boolean {
  return visibleTo === 'both' || visibleTo === viewRole;
}
