export interface PetCareItemUI {
  id: string;
  category: 'food' | 'toy' | 'spa';
  name: string;
  emoji: string;
  price: number;
  effectText: string;
}

export const PET_CARE_ITEMS: PetCareItemUI[] = [
  // Đồ ăn
  {
    id: 'food_kibble',
    category: 'food',
    name: 'Hạt Dinh Dưỡng',
    emoji: '🥣',
    price: 30000,
    effectText: '+25% No bụng',
  },
  {
    id: 'food_pate',
    category: 'food',
    name: 'Pate Cá Hồi Tươi',
    emoji: '🐟',
    price: 75000,
    effectText: '+50% No • +8% Vui',
  },
  {
    id: 'food_cat_tuna',
    category: 'food',
    name: 'Súp Thưởng Cá Ngừ Mèo',
    emoji: '🥫',
    price: 95000,
    effectText: '+62% No • +14% Vui (Mê tít cho Sâu & Tẹt!)',
  },
  {
    id: 'food_wagyu',
    category: 'food',
    name: 'Thịt Bò Wagyu Sấy',
    emoji: '🥩',
    price: 150000,
    effectText: '+85% No • +15% Vui',
  },
  // Đồ chơi
  {
    id: 'toy_ball',
    category: 'toy',
    name: 'Bóng Nảy Pastel',
    emoji: '🎾',
    price: 40000,
    effectText: '+28% Vui vẻ',
  },
  {
    id: 'toy_yarn',
    category: 'toy',
    name: 'Cuộn Len & Cần Câu Mèo',
    emoji: '🧶',
    price: 65000,
    effectText: '+46% Vui • +6% Gắn kết',
  },
  {
    id: 'toy_bone',
    category: 'toy',
    name: 'Xương Gặm Sạch Răng',
    emoji: '🦴',
    price: 90000,
    effectText: '+52% Vui • +5% Sạch',
  },
  {
    id: 'toy_puzzle',
    category: 'toy',
    name: 'Đồ Chơi Trí Tuệ',
    emoji: '🧩',
    price: 160000,
    effectText: '+80% Vui • +10% Gắn kết',
  },
  // Pet Spa
  {
    id: 'spa_bath',
    category: 'spa',
    name: 'Tắm Sữa Hoa Cúc',
    emoji: '🫧',
    price: 60000,
    effectText: '+38% Sạch & Xinh',
  },
  {
    id: 'spa_brush',
    category: 'spa',
    name: 'Chải Gỡ Rối Lông Dài',
    emoji: '🪮',
    price: 85000,
    effectText: '+55% Sạch • +12% Vui (Chuẩn lông dài!)',
  },
  {
    id: 'spa_groom',
    category: 'spa',
    name: 'Cắt Tỉa Lông Tạo Kiểu',
    emoji: '✂️',
    price: 130000,
    effectText: '+72% Sạch • +15% Vui',
  },
  {
    id: 'spa_royal',
    category: 'spa',
    name: 'Pet Spa Hoàng Gia',
    emoji: '👑',
    price: 240000,
    effectText: '+100% Sạch • +25% Vui • +15⚡ cả 2',
  },
];
