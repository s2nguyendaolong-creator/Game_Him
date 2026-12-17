export type FurnitureSetId = 'japan_warm' | 'pastel_sweet' | 'pet_paradise' | 'festival' | 'core_base';
export type FurnitureLayer = 'wall' | 'floor' | 'rug';

export interface FurnitureSkinDef {
  id: string;
  label: string;
  primary: string;
  accent: string;
  pngUrl?: string; // Hỗ trợ gắn ảnh PNG ngoại trang cùng kích thước chuẩn Base sau này
  scaleMultiplier?: number; // Hệ số phóng to riêng cho skin đặc biệt (VD: 2x cho Cây thông Noel khổng lồ)
  effect?: 'twinkle_lights'; // Hiệu ứng ánh sáng kỳ ảo phủ lên sprite
}

export interface FurnitureSetDef {
  id: FurnitureSetId;
  name: string;
  emoji: string;
  buffLabel: string;
  itemIds: string[];
}

export interface FurnitureItemUI {
  id: string;
  name: string;
  emoji: string;
  price: number;
  desc: string;
  setId: FurnitureSetId;
  layer: FurnitureLayer;
  baseWidth: number;  // Kích thước chuẩn Base (px) để phát triển Skin không bao giờ bị lệch tỷ lệ
  baseHeight: number;
  skins: FurnitureSkinDef[];
}

const DEFAULT_SKINS = (p1: string, a1: string, p2: string, a2: string, p3: string, a3: string): FurnitureSkinDef[] => [
  { id: 'default', label: 'Chuẩn Base', primary: p1, accent: a1 },
  { id: 'pastel', label: 'Pastel Hồng', primary: p2, accent: a2 },
  { id: 'luxury', label: 'Gỗ Sang', primary: p3, accent: a3 },
];

export const FURNITURE_SETS: FurnitureSetDef[] = [
  {
    id: 'japan_warm',
    name: 'Set Gỗ Ấm Nhật Bản',
    emoji: '🍵',
    buffLabel: 'Không gian thiền định & ấm cúng',
    itemIds: ['tea_table', 'bookshelf', 'rattan_chair', 'tatami_mat'],
  },
  {
    id: 'pastel_sweet',
    name: 'Set Pastel Ngọt Ngào',
    emoji: '🌸',
    buffLabel: 'Tăng cảm hứng sáng tạo cho cả 2',
    itemIds: ['fiddle_plant', 'plush_rug', 'cozy_lamp', 'full_mirror'],
  },
  {
    id: 'pet_paradise',
    name: 'Set Thiên Đường Hĩm Xí',
    emoji: '🐾',
    buffLabel: 'Hĩm & Xí siêu vui khi ở nhà',
    itemIds: ['cat_tree', 'pet_house_vip', 'auto_feeder'],
  },
  {
    id: 'festival',
    name: 'Set Lễ Hội & Âm Nhạc',
    emoji: '🎄',
    buffLabel: 'Tăng +10% May mắn 12h',
    itemIds: ['music_box', 'mini_xmas_tree', 'peach_blossom'],
  },
];

export const FURNITURE_CATALOG: FurnitureItemUI[] = [
  // ===== 10 BASE BÓC TÁCH TỪ NỀN GỐC (LÀM CHUẨN KÍCH THƯỚC CHO SKIN) =====
  {
    id: 'sofa_base',
    name: 'Ghế Sofa 3 Chỗ',
    emoji: '🛋️',
    price: 280000,
    desc: 'Sofa kê sát tường hoặc giữa phòng khách (4 Skin, có bản Noel)',
    setId: 'core_base',
    layer: 'floor',
    baseWidth: 168,
    baseHeight: 92,
    skins: [
      ...DEFAULT_SKINS('#a9c5a0', '#f4bfc7', '#f4bfc7', '#fff3c4', '#b87b4b', '#f5e6d3'),
      { id: 'noel', label: '🎄 Sofa Noel', primary: '#c84b4b', accent: '#fff6e8', pngUrl: '/assets/furniture/sofa_base_noel.png' },
    ],
  },
  {
    id: 'round_rug_base',
    name: 'Thảm Tròn Phòng Khách',
    emoji: '⭕',
    price: 140000,
    desc: 'Thảm lớn trải dưới sàn làm điểm nhấn trung tâm (có bản Noel)',
    setId: 'core_base',
    layer: 'rug',
    baseWidth: 184,
    baseHeight: 88,
    skins: [
      ...DEFAULT_SKINS('#fcf5e8', '#c3d4b8', '#fde4e8', '#f497a9', '#e8e2d0', '#8ca67c'),
      { id: 'noel', label: '🎄 Thảm Noel', primary: '#fcf5e8', accent: '#c84b4b', pngUrl: '/assets/furniture/round_rug_base_noel.png' },
    ],
  },
  {
    id: 'pet_bed_base',
    name: 'Ổ Nệm & Bát Ăn Hĩm Xí',
    emoji: '🐾',
    price: 160000,
    desc: 'Góc ngủ & ăn uống riêng cho Hĩm & Xí (có bản Noel)',
    setId: 'core_base',
    layer: 'floor',
    baseWidth: 112,
    baseHeight: 74,
    skins: [
      ...DEFAULT_SKINS('#f7e2c8', '#e2c2a2', '#fce7f3', '#f472b6', '#dbeafe', '#60a5fa'),
      { id: 'noel', label: '🎄 Ổ Cún Noel', primary: '#c84b4b', accent: '#fff6e8', pngUrl: '/assets/furniture/pet_bed_base_noel.png' },
    ],
  },
  {
    id: 'wall_clock_base',
    name: 'Đồng Hồ Treo Tường',
    emoji: '🕰️',
    price: 90000,
    desc: 'Treo tự do quanh tường hoặc cạnh cửa sổ',
    setId: 'core_base',
    layer: 'wall',
    baseWidth: 56,
    baseHeight: 56,
    skins: DEFAULT_SKINS('#fffaf2', '#e07a5f', '#fde4e8', '#ec4899', '#e2e8f0', '#334155'),
  },
  {
    id: 'wall_art_base',
    name: 'Bộ 2 Tranh Pastel Treo Tường',
    emoji: '🖼️',
    price: 110000,
    desc: 'Cặp tranh trang trí treo mảng tường phòng khách',
    setId: 'core_base',
    layer: 'wall',
    baseWidth: 102,
    baseHeight: 74,
    skins: DEFAULT_SKINS('#fde4e8', '#e5f3e2', '#e0f2fe', '#fef08a', '#f5e6d3', '#c68b59'),
  },
  {
    id: 'wall_shelf_base',
    name: 'Kệ Sách Treo Tường',
    emoji: '📚',
    price: 130000,
    desc: 'Kệ gỗ treo tường có sách & chậu cây mini',
    setId: 'core_base',
    layer: 'wall',
    baseWidth: 122,
    baseHeight: 62,
    skins: DEFAULT_SKINS('#d7ae82', '#9bc4cb', '#f4bfc7', '#fde047', '#9c714c', '#a9c5a0'),
  },
  {
    id: 'fridge_base',
    name: 'Tủ Lạnh Pastel',
    emoji: '🧊',
    price: 320000,
    desc: 'Tủ lạnh 2 cánh kê sát tường khu bếp',
    setId: 'core_base',
    layer: 'floor',
    baseWidth: 82,
    baseHeight: 136,
    skins: DEFAULT_SKINS('#d3ebe2', '#8db8a8', '#fde2e6', '#f497a9', '#fff6e8', '#d9b289'),
  },
  {
    id: 'kitchen_counter_base',
    name: 'Kệ Bếp Gỗ & Ấm Đun',
    emoji: '🍳',
    price: 350000,
    desc: 'Tủ bếp kê sát tường kèm ấm trà & lọ gia vị',
    setId: 'core_base',
    layer: 'floor',
    baseWidth: 146,
    baseHeight: 96,
    skins: DEFAULT_SKINS('#fff6e8', '#d9b289', '#fde9ee', '#f4bfc7', '#e6f4ee', '#8ab8a4'),
  },
  {
    id: 'dining_table_base',
    name: 'Bàn Ăn 2 Người',
    emoji: '🍽️',
    price: 240000,
    desc: 'Bàn ăn gỗ ấm cúng cho bữa tối của 2 người',
    setId: 'core_base',
    layer: 'floor',
    baseWidth: 124,
    baseHeight: 82,
    skins: DEFAULT_SKINS('#f2d2ad', '#ffffff', '#fde4e8', '#f4bfc7', '#c68b59', '#fef08a'),
  },
  {
    id: 'pet_spa_base',
    name: 'Bồn Tắm Pet Spa Bong Bóng',
    emoji: '🛁',
    price: 290000,
    desc: 'Bồn tắm bong bóng thư giãn cho Hĩm & Xí',
    setId: 'core_base',
    layer: 'floor',
    baseWidth: 112,
    baseHeight: 74,
    skins: DEFAULT_SKINS('#d4eff7', '#9bc4cb', '#fce7f3', '#f472b6', '#fef3c7', '#f59e0b'),
  },

  // ===== 14 BASE NỘI THẤT TRANG TRÍ THEO BỘ SET =====
  { id: 'fiddle_plant', name: 'Cây Bàng Singapore', emoji: '🪴', price: 150000, desc: 'Tạo mảng xanh thư giãn cho phòng khách', setId: 'pastel_sweet', layer: 'floor', baseWidth: 88, baseHeight: 102, skins: DEFAULT_SKINS('#d98a6c', '#7fb37c', '#f4bfc7', '#95c791', '#9c714c', '#6fa36c') },
  { id: 'plush_rug', name: 'Thảm Mây Pastel', emoji: '🧶', price: 180000, desc: 'Êm chân cho cả nhà & Hĩm Xí nằm chơi', setId: 'pastel_sweet', layer: 'rug', baseWidth: 156, baseHeight: 78, skins: DEFAULT_SKINS('#fde4e8', '#f4a8b8', '#e0f2fe', '#7dd3fc', '#fef3c7', '#f59e0b') },
  { id: 'cozy_lamp', name: 'Đèn Sàn Ánh Nắng', emoji: '💡', price: 210000, desc: 'Tỏa ánh sáng vàng dịu ấm cúng', setId: 'pastel_sweet', layer: 'floor', baseWidth: 74, baseHeight: 118, skins: DEFAULT_SKINS('#fff1b8', '#d9b289', '#fde4e8', '#f472b6', '#e2e8f0', '#64748b') },
  { id: 'full_mirror', name: 'Gương Toàn Thân Viền Gỗ', emoji: '🪞', price: 290000, desc: 'Góc soi gương thử đồ cực chill', setId: 'pastel_sweet', layer: 'floor', baseWidth: 74, baseHeight: 118, skins: DEFAULT_SKINS('#d9b289', '#e0f4fb', '#f4bfc7', '#fff1f2', '#9c714c', '#dbeafe') },
  { id: 'tea_table', name: 'Bàn Trà Đạo', emoji: '🍵', price: 240000, desc: 'Góc thưởng trà đôi lứa mỗi tối', setId: 'japan_warm', layer: 'floor', baseWidth: 116, baseHeight: 76, skins: DEFAULT_SKINS('#e8c396', '#a9c5a0', '#f5d9b6', '#f4bfc7', '#9c714c', '#fde047') },
  { id: 'bookshelf', name: 'Kệ Sách Gỗ Ấm', emoji: '📖', price: 320000, desc: 'Kệ gỗ đứng kê sát tường đựng sách & kỷ niệm', setId: 'japan_warm', layer: 'floor', baseWidth: 96, baseHeight: 118, skins: DEFAULT_SKINS('#d9b289', '#9bc4cb', '#fff1f2', '#f472b6', '#9c714c', '#a9c5a0') },
  { id: 'rattan_chair', name: 'Ghế Mây Thư Giãn', emoji: '🪑', price: 380000, desc: 'Ghế mây đọc sách bên cửa sổ nắng', setId: 'japan_warm', layer: 'floor', baseWidth: 92, baseHeight: 96, skins: DEFAULT_SKINS('#e5be8a', '#f4bfc7', '#f5e6d3', '#9bc4cb', '#b87b4b', '#a9c5a0') },
  { id: 'tatami_mat', name: 'Chiếu Tatami & Đệm Ngồi', emoji: '🪷', price: 270000, desc: 'Chuẩn góc Nhật Bản tối giản', setId: 'japan_warm', layer: 'rug', baseWidth: 144, baseHeight: 82, skins: DEFAULT_SKINS('#d9dfb8', '#8ca67c', '#fde4e8', '#f472b6', '#f3e3cb', '#c68b59') },
  { id: 'cat_tree', name: 'Cầu Trượt Hĩm Xí', emoji: '🛝', price: 260000, desc: 'Đồ chơi vận động cho 2 bé cún', setId: 'pet_paradise', layer: 'floor', baseWidth: 96, baseHeight: 112, skins: DEFAULT_SKINS('#e6c49f', '#fae09e', '#fde4e8', '#f472b6', '#dbeafe', '#60a5fa') },
  { id: 'pet_house_vip', name: 'Biệt Thự Gỗ 2 Tầng', emoji: '🏠', price: 420000, desc: 'Nhà gỗ cao cấp cho Hĩm & Xí ngủ trưa', setId: 'pet_paradise', layer: 'floor', baseWidth: 108, baseHeight: 106, skins: DEFAULT_SKINS('#e8a598', '#fff6e8', '#f472b6', '#fff1f2', '#60a5fa', '#eff6ff') },
  { id: 'auto_feeder', name: 'Khay Ăn Thông Minh', emoji: '🥣', price: 340000, desc: 'Giữ thức ăn thơm ngon cả ngày', setId: 'pet_paradise', layer: 'floor', baseWidth: 92, baseHeight: 76, skins: DEFAULT_SKINS('#fffaf2', '#d4eff7', '#fce7f3', '#f472b6', '#e2e8f0', '#38bdf8') },
  { id: 'music_box', name: 'Máy Đĩa Than Cổ Điển', emoji: '📻', price: 450000, desc: 'Phát giai điệu chill cho cả căn nhà', setId: 'festival', layer: 'floor', baseWidth: 96, baseHeight: 104, skins: DEFAULT_SKINS('#c68b59', '#facc15', '#f4bfc7', '#fde047', '#475569', '#f59e0b') },
  {
    id: 'mini_xmas_tree',
    name: 'Cây Thông Noel Khổng Lồ Lấp Lánh',
    emoji: '🎄',
    price: 360000,
    desc: 'Cây thông cỡ lớn (2x) tỏa ánh đèn Giáng Sinh kỳ ảo ấm áp',
    setId: 'festival',
    layer: 'floor',
    baseWidth: 192,
    baseHeight: 236,
    skins: [
      {
        id: 'default',
        label: '🎄 Noel Kỳ Ảo (2x)',
        primary: '#6fb07b',
        accent: '#f43f5e',
        pngUrl: '/assets/furniture/mini_xmas_tree_noel.png',
        effect: 'twinkle_lights',
      },
      { id: 'pastel', label: 'Pastel Hồng', primary: '#f9a8d4', accent: '#fde047', effect: 'twinkle_lights' },
      { id: 'luxury', label: 'Gỗ Sang', primary: '#93c5fd', accent: '#ffffff', effect: 'twinkle_lights' },
    ],
  },
  { id: 'peach_blossom', name: 'Chậu Hoa Đào Ngày Tết', emoji: '🌺', price: 390000, desc: 'Đón lộc xuân rực rỡ cả năm', setId: 'festival', layer: 'floor', baseWidth: 96, baseHeight: 116, skins: DEFAULT_SKINS('#dc2626', '#f9a8d4', '#f59e0b', '#fde047', '#ec4899', '#fbcfe8') },
];

export const FURNITURE_MAP: Record<string, FurnitureItemUI> = Object.fromEntries(
  FURNITURE_CATALOG.map((item) => [item.id, item])
);
