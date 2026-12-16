import type { MainShopModel } from '../../../shared/types';

export interface MainShopProductUI {
  id: string;
  shopModel: MainShopModel;
  name: string;
  emoji: string;
  buyPrice: number;
  sellPrice: number;
  tags: string; // Gợi ý đặc tính để người chơi chọn đúng nhu cầu khách!
}

export const MAIN_SHOP_PRODUCTS: MainShopProductUI[] = [
  // Tiệm Hoa Tươi
  {
    id: 'fl_rose',
    shopModel: 'flower_shop',
    name: 'Hoa Hồng Đỏ',
    emoji: '🌹',
    buyPrice: 25000,
    sellPrice: 52000,
    tags: 'Lãng mạn • Tình yêu',
  },
  {
    id: 'fl_sunflower',
    shopModel: 'flower_shop',
    name: 'Hướng Dương',
    emoji: '🌻',
    buyPrice: 30000,
    sellPrice: 62000,
    tags: 'Năng động • Tốt nghiệp / Chúc mừng',
  },
  {
    id: 'fl_baby',
    shopModel: 'flower_shop',
    name: 'Hoa Baby Trắng',
    emoji: '🤍',
    buyPrice: 20000,
    sellPrice: 44000,
    tags: 'Tinh khôi • Phối nền dịu dàng',
  },
  {
    id: 'fl_tulip',
    shopModel: 'flower_shop',
    name: 'Tulip Pastel',
    emoji: '🌷',
    buyPrice: 42000,
    sellPrice: 88000,
    tags: 'Sang trọng • Quà tặng tinh tế',
  },
  {
    id: 'fl_wrap',
    shopModel: 'flower_shop',
    name: 'Giấy Gói & Nơ',
    emoji: '🎀',
    buyPrice: 10000,
    sellPrice: 24000,
    tags: 'Bọc quà • Chỉnh chu lịch sự',
  },

  // Tiệm Tạp Hóa Đầu Hẻm
  {
    id: 'gr_milk',
    shopModel: 'grocery_shop',
    name: 'Hộp Sữa Tươi',
    emoji: '🥛',
    buyPrice: 18000,
    sellPrice: 34000,
    tags: 'Bữa sáng • Dinh dưỡng cho bé',
  },
  {
    id: 'gr_noodle',
    shopModel: 'grocery_shop',
    name: 'Lốc Mì Tôm',
    emoji: '🍜',
    buyPrice: 14000,
    sellPrice: 28000,
    tags: 'Ăn nhanh • Đêm khuya / Sinh viên',
  },
  {
    id: 'gr_soda',
    shopModel: 'grocery_shop',
    name: 'Nước Ngọt Mát',
    emoji: '🥤',
    buyPrice: 12000,
    sellPrice: 25000,
    tags: 'Giải khát • Tiệc nhẹ / Xem bóng đá',
  },
  {
    id: 'gr_snack',
    shopModel: 'grocery_shop',
    name: 'Bánh Snack Giòn',
    emoji: '🍿',
    buyPrice: 16000,
    sellPrice: 32000,
    tags: 'Ăn vặt • Xem phim / Nhâm nhi',
  },
  {
    id: 'gr_oil',
    shopModel: 'grocery_shop',
    name: 'Chai Dầu Ăn',
    emoji: '🫗',
    buyPrice: 45000,
    sellPrice: 82000,
    tags: 'Nấu nướng • Bếp núc gia đình',
  },
];

export interface CustomerNeedScenario {
  id: string;
  shopModel: MainShopModel;
  requestText: string;
  hint: string;
  requiredItemIds: string[]; // Bộ món đạt 100% PERFECT!
}

export const CUSTOMER_NEED_SCENARIOS: CustomerNeedScenario[] = [
  // Nhu cầu Tiệm Hoa
  {
    id: 'fl_need_romantic',
    shopModel: 'flower_shop',
    requestText: 'Mình muốn bó hoa thật lãng mạn màu đỏ rực, có bọc giấy nơ chỉnh chu để tặng kỷ niệm tình yêu!',
    hint: 'Gợi ý: Lãng mạn + Bọc quà',
    requiredItemIds: ['fl_rose', 'fl_wrap'],
  },
  {
    id: 'fl_need_grad',
    shopModel: 'flower_shop',
    requestText: 'Bạn mình sắp tốt nghiệp, chọn giúp mình hoa thật rực rỡ năng động phối thêm nền trắng tinh khôi nhé!',
    hint: 'Gợi ý: Tốt nghiệp + Tinh khôi',
    requiredItemIds: ['fl_sunflower', 'fl_baby'],
  },
  {
    id: 'fl_need_vip',
    shopModel: 'flower_shop',
    requestText: 'Sếp nữ thích phong cách sang trọng, tinh tế pastel, nhớ gói nơ thật lịch sự giùm chị nha!',
    hint: 'Gợi ý: Sang trọng + Bọc quà',
    requiredItemIds: ['fl_tulip', 'fl_wrap'],
  },
  {
    id: 'fl_need_sweet',
    shopModel: 'flower_shop',
    requestText: 'Chọn cho anh một bó hoa tình yêu dịu dàng kết hợp giữa sắc đỏ và hoa nhỏ màu trắng tinh khôi nhé!',
    hint: 'Gợi ý: Tình yêu + Tinh khôi',
    requiredItemIds: ['fl_rose', 'fl_baby'],
  },

  // Nhu cầu Tiệm Tạp Hóa
  {
    id: 'gr_need_football',
    shopModel: 'grocery_shop',
    requestText: 'Tối nay xem bóng đá với nhóm bạn, lấy cho anh đồ ăn vặt giòn rụm kèm nước giải khát mát lạnh nhé!',
    hint: 'Gợi ý: Ăn vặt + Giải khát',
    requiredItemIds: ['gr_snack', 'gr_soda'],
  },
  {
    id: 'gr_need_student',
    shopModel: 'grocery_shop',
    requestText: 'Em thức khuya ôn thi, bán em món nào ăn nhanh ấm bụng kèm đồ uống mát cho tỉnh táo ạ!',
    hint: 'Gợi ý: Ăn nhanh + Giải khát',
    requiredItemIds: ['gr_noodle', 'gr_soda'],
  },
  {
    id: 'gr_need_family',
    shopModel: 'grocery_shop',
    requestText: 'Cô mua đồ bếp nấu bữa cơm tối cho gia đình và thêm đồ dinh dưỡng bữa sáng cho cháu nhỏ!',
    hint: 'Gợi ý: Nấu nướng + Bữa sáng cho bé',
    requiredItemIds: ['gr_oil', 'gr_milk'],
  },
  {
    id: 'gr_need_morning',
    shopModel: 'grocery_shop',
    requestText: 'Sáng nay bận quá, lấy chị món ăn nhanh gọn và hộp dinh dưỡng cho bé mang đi học nhé!',
    hint: 'Gợi ý: Ăn nhanh + Bữa sáng',
    requiredItemIds: ['gr_noodle', 'gr_milk'],
  },
];
