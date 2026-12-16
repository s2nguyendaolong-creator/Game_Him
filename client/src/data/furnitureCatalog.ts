export interface FurnitureItemUI {
  id: string;
  name: string;
  emoji: string;
  price: number;
  desc: string;
}

export const FURNITURE_CATALOG: FurnitureItemUI[] = [
  { id: 'fiddle_plant', name: 'Cây Bàng Singapore', emoji: '🪴', price: 150000, desc: 'Tạo mảng xanh thư giãn cho phòng khách' },
  { id: 'plush_rug', name: 'Thảm Mây Pastel', emoji: '🧶', price: 180000, desc: 'Êm chân cho cả nhà & Hĩm Xí nằm chơi' },
  { id: 'cozy_lamp', name: 'Đèn Sàn Ánh Nắng', emoji: '🛋️', price: 210000, desc: 'Tỏa ánh sáng vàng dịu ấm cúng' },
  { id: 'tea_table', name: 'Bàn Trà Đạo', emoji: '🍵', price: 240000, desc: 'Góc thưởng trà đôi lứa mỗi tối' },
  { id: 'cat_tree', name: 'Cầu Trượt Hĩm Xí', emoji: '🛝', price: 260000, desc: 'Đồ chơi vận động cho 2 bé cún' },
  { id: 'bookshelf', name: 'Kệ Sách Gỗ Ấm', emoji: '📚', price: 320000, desc: 'Kệ gỗ trưng bày sách & kỷ niệm' },
  { id: 'rattan_chair', name: 'Ghế Mây Thư Giãn', emoji: '🪑', price: 380000, desc: 'Ghế mây đọc sách bên cửa sổ nắng' },
  { id: 'music_box', name: 'Máy Đĩa Than Cổ Điển', emoji: '📻', price: 450000, desc: 'Phát giai điệu chill cho cả căn nhà' },
];
