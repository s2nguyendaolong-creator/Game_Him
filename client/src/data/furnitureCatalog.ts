export type FurnitureSetId = 'japan_warm' | 'pastel_sweet' | 'pet_paradise' | 'festival';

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
}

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
    buffLabel: 'Thu hút năng lượng may mắn 12h',
    itemIds: ['music_box', 'mini_xmas_tree', 'peach_blossom'],
  },
];

export const FURNITURE_CATALOG: FurnitureItemUI[] = [
  { id: 'fiddle_plant', name: 'Cây Bàng Singapore', emoji: '🪴', price: 150000, desc: 'Tạo mảng xanh thư giãn cho phòng khách', setId: 'pastel_sweet' },
  { id: 'plush_rug', name: 'Thảm Mây Pastel', emoji: '🧶', price: 180000, desc: 'Êm chân cho cả nhà & Hĩm Xí nằm chơi', setId: 'pastel_sweet' },
  { id: 'cozy_lamp', name: 'Đèn Sàn Ánh Nắng', emoji: '🛋️', price: 210000, desc: 'Tỏa ánh sáng vàng dịu ấm cúng', setId: 'pastel_sweet' },
  { id: 'full_mirror', name: 'Gương Toàn Thân Viền Gỗ', emoji: '🪞', price: 290000, desc: 'Góc soi gương thử đồ cực chill', setId: 'pastel_sweet' },
  { id: 'tea_table', name: 'Bàn Trà Đạo', emoji: '🍵', price: 240000, desc: 'Góc thưởng trà đôi lứa mỗi tối', setId: 'japan_warm' },
  { id: 'bookshelf', name: 'Kệ Sách Gỗ Ấm', emoji: '📚', price: 320000, desc: 'Kệ gỗ trưng bày sách & kỷ niệm', setId: 'japan_warm' },
  { id: 'rattan_chair', name: 'Ghế Mây Thư Giãn', emoji: '🪑', price: 380000, desc: 'Ghế mây đọc sách bên cửa sổ nắng', setId: 'japan_warm' },
  { id: 'tatami_mat', name: 'Chiếu Tatami & Đệm Ngồi', emoji: '🪷', price: 270000, desc: 'Chuẩn góc Nhật Bản tối giản', setId: 'japan_warm' },
  { id: 'cat_tree', name: 'Cầu Trượt Hĩm Xí', emoji: '🛝', price: 260000, desc: 'Đồ chơi vận động cho 2 bé cún', setId: 'pet_paradise' },
  { id: 'pet_house_vip', name: 'Biệt Thự Gỗ 2 Tầng', emoji: '🏠', price: 420000, desc: 'Nhà gỗ cao cấp cho Hĩm & Xí ngủ trưa', setId: 'pet_paradise' },
  { id: 'auto_feeder', name: 'Khay Ăn Thông Minh', emoji: '🥣', price: 340000, desc: 'Giữ thức ăn thơm ngon cả ngày', setId: 'pet_paradise' },
  { id: 'music_box', name: 'Máy Đĩa Than Cổ Điển', emoji: '📻', price: 450000, desc: 'Phát giai điệu chill cho cả căn nhà', setId: 'festival' },
  { id: 'mini_xmas_tree', name: 'Cây Thông Noel Lấp Lánh', emoji: '🎄', price: 360000, desc: 'Đèn nháy ấm áp mùa lễ hội', setId: 'festival' },
  { id: 'peach_blossom', name: 'Chậu Hoa Đào Ngày Tết', emoji: '🌺', price: 390000, desc: 'Đón lộc xuân rực rỡ cả năm', setId: 'festival' },
];
