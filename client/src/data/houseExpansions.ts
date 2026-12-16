export interface HouseExpansionPlan {
  level: number;
  name: string;
  cost: number;
  emoji: string;
  perk: string;
  decorSlots: number;
}

export const HOUSE_EXPANSION_PLANS: HouseExpansionPlan[] = [
  {
    level: 1,
    name: 'Phòng Khách Ấm Cúng',
    cost: 0,
    emoji: '🛋️',
    perk: 'Không gian khởi đầu rộng rãi với cửa sổ nắng & góc Hĩm Xí',
    decorSlots: 8,
  },
  {
    level: 2,
    name: 'Khu Bếp & Bàn Ăn Pastel',
    cost: 500000,
    emoji: '🍳',
    perk: 'Mở rộng cánh phải +6 ô trang trí • Hồi năng lượng nhanh hơn +15%',
    decorSlots: 14,
  },
  {
    level: 3,
    name: 'Góc Sân Chơi & Spa Hĩm Xí',
    cost: 1200000,
    emoji: '🐾',
    perk: 'Mở rộng cánh trái +6 ô trang trí • Hĩm & Xí giảm tụt độ vui chậm hơn',
    decorSlots: 20,
  },
  {
    level: 4,
    name: 'Vườn Ban Công & Đèn Cổ Tích',
    cost: 2500000,
    emoji: '🌿',
    perk: 'Mở khóa toàn bộ ngôi nhà +8 ô trang trí • Tăng vận may sự kiện 12h',
    decorSlots: 28,
  },
];
