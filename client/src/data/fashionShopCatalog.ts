export type FashionCollectionId = 'home_couple' | 'career' | 'festival';
export type FashionSlot = 'themeSet' | 'hat' | 'prop';

export interface FashionShopItem {
  id: string;
  name: string;
  emoji: string;
  collection: FashionCollectionId;
  slot: FashionSlot;
  price: number;
  primaryColor: string;
  accentColor: string;
  badge?: string;
  desc: string;
}

export const FASHION_COLLECTIONS: { id: FashionCollectionId; label: string; emoji: string }[] = [
  { id: 'home_couple', label: 'Đồ Đôi Ở Nhà', emoji: '🏠' },
  { id: 'career', label: 'Đồng Phục Nghề', emoji: '💼' },
  { id: 'festival', label: 'Mùa Lễ Hội', emoji: '🎉' },
];

export const FASHION_SHOP_ITEMS: FashionShopItem[] = [
  // ===== 1. ĐỒ ĐÔI Ở NHÀ (12 món) =====
  { id: 'pajama_bear_brown', name: 'Pajama Gấu Nâu Đôi', emoji: '🧸', collection: 'home_couple', slot: 'themeSet', price: 120000, primaryColor: '#c8956c', accentColor: '#f5e1ce', badge: '🧸', desc: 'Bộ đồ ngủ hình gấu siêu ấm áp' },
  { id: 'pajama_bear_pink', name: 'Pajama Gấu Hồng Pastel', emoji: '🩷', collection: 'home_couple', slot: 'themeSet', price: 120000, primaryColor: '#f6b3c6', accentColor: '#fff0f5', badge: '🧸', desc: 'Pajama cặp đôi tông hồng kẹo ngọt' },
  { id: 'pajama_cloud_blue', name: 'Pajama Mây Xanh Bầu Trời', emoji: '☁️', collection: 'home_couple', slot: 'themeSet', price: 135000, primaryColor: '#9ecae8', accentColor: '#ffffff', badge: '☁️', desc: 'Vải cotton mềm mại in mây trắng' },
  { id: 'pajama_strawberry', name: 'Pajama Dâu Tây Đà Lạt', emoji: '🍓', collection: 'home_couple', slot: 'themeSet', price: 145000, primaryColor: '#fda4af', accentColor: '#ef4444', badge: '🍓', desc: 'Họa tiết dâu tây tươi mát' },
  { id: 'couple_tee_himxi', name: 'Áo Phông Đôi Hĩm Xí', emoji: '🐾', collection: 'home_couple', slot: 'themeSet', price: 95000, primaryColor: '#fff5e6', accentColor: '#d97706', badge: '🐾', desc: 'In hình dấu chân Hĩm & Xí trước ngực' },
  { id: 'couple_tee_heart', name: 'Áo Phông Trái Tim Đôi', emoji: '❤️', collection: 'home_couple', slot: 'themeSet', price: 95000, primaryColor: '#ffe4e6', accentColor: '#e11d48', badge: '❤️', desc: 'Áo phông couple mặc nhà siêu dễ thương' },
  { id: 'couple_hoodie_mint', name: 'Hoodie Đôi Xanh Mint', emoji: '🧥', collection: 'home_couple', slot: 'themeSet', price: 160000, primaryColor: '#a7f3d0', accentColor: '#059669', badge: '🌿', desc: 'Áo nỉ có mũ trẻ trung năng động' },
  { id: 'couple_hoodie_cream', name: 'Hoodie Đôi Kem Sữa', emoji: '🥛', collection: 'home_couple', slot: 'themeSet', price: 160000, primaryColor: '#f5e6d3', accentColor: '#92400e', badge: '☕', desc: 'Phong cách Hàn Quốc ấm áp' },
  { id: 'hat_bear_ears', name: 'Bờm Tai Gấu Bông', emoji: '🐻', collection: 'home_couple', slot: 'hat', price: 65000, primaryColor: '#b47b52', accentColor: '#f5d0b5', desc: 'Tai gấu tròn xoe cài trên tóc' },
  { id: 'hat_bunny_ears', name: 'Bờm Tai Thỏ Trắng', emoji: '🐰', collection: 'home_couple', slot: 'hat', price: 70000, primaryColor: '#ffffff', accentColor: '#f9a8d4', desc: 'Tai thỏ dài dễ thương' },
  { id: 'hat_sleep_mask', name: 'Bịt Mắt Ngủ Gấu', emoji: '😴', collection: 'home_couple', slot: 'hat', price: 60000, primaryColor: '#c4b5fd', accentColor: '#6d28d9', desc: 'Cài trên trán chuẩn ngủ nướng cuối tuần' },
  { id: 'prop_plush_corgi', name: 'Gấu Bông Hĩm Mini', emoji: '🐕', collection: 'home_couple', slot: 'prop', price: 85000, primaryColor: '#f59e0b', accentColor: '#fff7ed', desc: 'Ôm bé Hĩm bông đi khắp nhà' },

  // ===== 2. ĐỒNG PHỤC NGHỀ NGHIỆP (12 món) =====
  { id: 'job_florist_apron', name: 'Tạp Dề Tiệm Hoa Pastel', emoji: '💐', collection: 'career', slot: 'themeSet', price: 150000, primaryColor: '#a7c9a0', accentColor: '#f472b6', badge: '🌷', desc: 'Tạp dề vải linen của chủ tiệm hoa' },
  { id: 'job_florist_green', name: 'Tạp Dề Nghệ Nhân Cắm Hoa', emoji: '🌿', collection: 'career', slot: 'themeSet', price: 175000, primaryColor: '#6b9080', accentColor: '#fde68a', badge: '🌻', desc: 'Đẳng cấp nghệ nhân ghép lan hồ điệp' },
  { id: 'job_shipper_jacket', name: 'Áo Khoác Shipper Cam', emoji: '🛵', collection: 'career', slot: 'themeSet', price: 140000, primaryColor: '#fb923c', accentColor: '#ffffff', badge: '⚡', desc: 'Đồng phục giao hàng siêu tốc' },
  { id: 'job_shipper_green', name: 'Áo Khoác Shipper Xanh', emoji: '📦', collection: 'career', slot: 'themeSet', price: 140000, primaryColor: '#22c55e', accentColor: '#14532d', badge: '🛵', desc: 'Áo khoác công nghệ chống nắng gió' },
  { id: 'job_barista_apron', name: 'Tạp Dề Pha Trà Sữa', emoji: '🧋', collection: 'career', slot: 'themeSet', price: 155000, primaryColor: '#78350f', accentColor: '#fde68a', badge: '🧋', desc: 'Tạp dề nâu cà phê chuẩn Barista' },
  { id: 'job_chef_coat', name: 'Áo Đầu Bếp Tiệm Bánh', emoji: '👩‍🍳', collection: 'career', slot: 'themeSet', price: 180000, primaryColor: '#ffffff', accentColor: '#e11d48', badge: '🍰', desc: 'Áo bếp 2 hàng khuy chuyên nghiệp' },
  { id: 'job_farmer_overall', name: 'Yếm Nông Dân Hay Day', emoji: '🌾', collection: 'career', slot: 'themeSet', price: 165000, primaryColor: '#60a5fa', accentColor: '#ef4444', badge: '🌱', desc: 'Yếm jean xanh kèm áo caro đỏ' },
  { id: 'job_streamer_blazer', name: 'Blazer Livestream VIP', emoji: '📱', collection: 'career', slot: 'themeSet', price: 220000, primaryColor: '#c084fc', accentColor: '#fef08a', badge: '✨', desc: 'Lên sóng chốt đơn trăm triệu' },
  { id: 'hat_straw_farmer', name: 'Mũ Rơm Nông Dân', emoji: '👒', collection: 'career', slot: 'hat', price: 85000, primaryColor: '#facc15', accentColor: '#dc2626', desc: 'Mũ rơm rộng vành đi thăm nông trại' },
  { id: 'hat_shipper_helmet', name: 'Mũ Bảo Hiểm Shipper', emoji: '⛑️', collection: 'career', slot: 'hat', price: 90000, primaryColor: '#f97316', accentColor: '#ffffff', desc: 'An toàn trên mọi cung đường giao đồ ăn' },
  { id: 'hat_chef_toque', name: 'Mũ Đầu Bếp Cao', emoji: '👨‍🍳', collection: 'career', slot: 'hat', price: 95000, primaryColor: '#ffffff', accentColor: '#cbd5e1', desc: 'Chuẩn thợ làm bánh kem dâu tây' },
  { id: 'prop_flower_bouquet', name: 'Bó Hoa Hồng Cầm Tay', emoji: '🌹', collection: 'career', slot: 'prop', price: 95000, primaryColor: '#f43f5e', accentColor: '#22c55e', desc: 'Bó hoa tươi thơm ngát từ tiệm nhà' },

  // ===== 3. BỘ SƯU TẬP MÙA LỄ HỘI (12 món) =====
  { id: 'fest_aodai_red', name: 'Áo Dài Tết Đỏ May Mắn', emoji: '🧧', collection: 'festival', slot: 'themeSet', price: 260000, primaryColor: '#dc2626', accentColor: '#facc15', badge: '🌸', desc: 'Áo dài gấm đỏ thêu hoa mai vàng' },
  { id: 'fest_aodai_gold', name: 'Áo Dài Tết Vàng Hoàng Gia', emoji: '🌼', collection: 'festival', slot: 'themeSet', price: 280000, primaryColor: '#f59e0b', accentColor: '#fef08a', badge: '🏮', desc: 'Tông vàng rực rỡ đón tài lộc' },
  { id: 'fest_aodai_pink', name: 'Áo Dài Hoa Đào Pastel', emoji: '🌺', collection: 'festival', slot: 'themeSet', price: 260000, primaryColor: '#f472b6', accentColor: '#fff1f2', badge: '🌸', desc: 'Nhẹ nhàng thanh lịch du xuân' },
  { id: 'fest_aodai_blue', name: 'Áo Dài Gấm Xanh Ngọc', emoji: '💎', collection: 'festival', slot: 'themeSet', price: 270000, primaryColor: '#0ea5e9', accentColor: '#e0f2fe', badge: '✨', desc: 'Sang trọng chuẩn phong thái Việt' },
  { id: 'fest_santa_suit', name: 'Đồ Ông Già Noel Đỏ', emoji: '🎅', collection: 'festival', slot: 'themeSet', price: 240000, primaryColor: '#e11d48', accentColor: '#ffffff', badge: '❄️', desc: 'Viền bông trắng ấm áp mùa Giáng Sinh' },
  { id: 'fest_xmas_sweater', name: 'Áo Len Tuần Lộc Noel', emoji: '🦌', collection: 'festival', slot: 'themeSet', price: 195000, primaryColor: '#15803d', accentColor: '#ef4444', badge: '🎄', desc: 'Áo len đan họa tiết cây thông & tuần lộc' },
  { id: 'fest_beach_hawaii', name: 'Sơ Mi Đi Biển Hawaii', emoji: '🌴', collection: 'festival', slot: 'themeSet', price: 175000, primaryColor: '#38bdf8', accentColor: '#fde047', badge: '🌺', desc: 'Áo hoa rực rỡ đi du lịch biển mùa hè' },
  { id: 'fest_beach_sundress', name: 'Váy Maxi Đi Biển Mùa Hè', emoji: '🏖️', collection: 'festival', slot: 'themeSet', price: 185000, primaryColor: '#fef08a', accentColor: '#fb7185', badge: '☀️', desc: 'Váy vàng nắng nhẹ nhàng dạo biển' },
  { id: 'hat_tet_khan', name: 'Khăn Đóng Tết Truyền Thống', emoji: '🏮', collection: 'festival', slot: 'hat', price: 110000, primaryColor: '#dc2626', accentColor: '#facc15', desc: 'Phối hoàn hảo cùng Áo Dài Tết' },
  { id: 'hat_santa', name: 'Mũ Noel Bông Trắng', emoji: '🎄', collection: 'festival', slot: 'hat', price: 95000, primaryColor: '#dc2626', accentColor: '#ffffff', desc: 'Mũ chóp đỏ có quả bông trắng' },
  { id: 'hat_sun_hat', name: 'Mũ Cói Đi Biển Nơ Hồng', emoji: '⛱️', collection: 'festival', slot: 'hat', price: 95000, primaryColor: '#fde68a', accentColor: '#f472b6', desc: 'Chống nắng cực xinh mùa hè' },
  { id: 'prop_sunglasses', name: 'Kính Râm Mùa Hè', emoji: '🕶️', collection: 'festival', slot: 'prop', price: 85000, primaryColor: '#1e293b', accentColor: '#38bdf8', desc: 'Kính râm sành điệu đi biển / dạo phố' },
];

export const FASHION_ITEM_MAP: Record<string, FashionShopItem> = Object.fromEntries(
  FASHION_SHOP_ITEMS.map((item) => [item.id, item])
);
