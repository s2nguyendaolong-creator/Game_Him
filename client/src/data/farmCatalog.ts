export interface CropUI {
  id: string;
  name: string;
  emoji: string;
  tier: string;
  seedPrice: number;
  growMinutes: number;
  yieldQty: number;
  baseSellPrice: number;
}

export const FARM_CROPS: CropUI[] = [
  {
    id: 'wheat',
    name: 'Lúa Mì Vàng',
    emoji: '🌾',
    tier: 'Phổ thông',
    seedPrice: 10000,
    growMinutes: 1,
    yieldQty: 2,
    baseSellPrice: 16000,
  },
  {
    id: 'corn',
    name: 'Ngô Ngọt',
    emoji: '🌽',
    tier: 'Phổ thông',
    seedPrice: 22000,
    growMinutes: 2,
    yieldQty: 2,
    baseSellPrice: 34000,
  },
  {
    id: 'carrot',
    name: 'Cà Rốt Giòn',
    emoji: '🥕',
    tier: 'Hạt tốt',
    seedPrice: 40000,
    growMinutes: 4,
    yieldQty: 2,
    baseSellPrice: 62000,
  },
  {
    id: 'strawberry',
    name: 'Dâu Tây Đà Lạt',
    emoji: '🍓',
    tier: 'Cao cấp',
    seedPrice: 85000,
    growMinutes: 8,
    yieldQty: 2,
    baseSellPrice: 128000,
  },
  {
    id: 'shine_grape',
    name: 'Nho Mẫu Đơn VIP',
    emoji: '🍇',
    tier: 'Thượng hạng',
    seedPrice: 180000,
    growMinutes: 15,
    yieldQty: 2,
    baseSellPrice: 270000,
  },
];

export interface AnimalUI {
  type: 'chicken' | 'cow' | 'sheep';
  name: string;
  emoji: string;
  unlockCost: number;
  feedLabel: string;
  feedCash: number;
  produceId: string;
  produceName: string;
  produceEmoji: string;
  produceMinutes: number;
  baseSellPrice: number;
}

export const FARM_ANIMALS: AnimalUI[] = [
  {
    type: 'chicken',
    name: 'Chuồng Gà Mái Đẻ',
    emoji: '🐔',
    unlockCost: 150000,
    feedLabel: '1 Lúa Mì (hoặc 15k)',
    feedCash: 15000,
    produceId: 'egg',
    produceName: 'Trứng Gà Ta',
    produceEmoji: '🥚',
    produceMinutes: 2,
    baseSellPrice: 55000,
  },
  {
    type: 'cow',
    name: 'Chuồng Bò Sữa',
    emoji: '🐄',
    unlockCost: 350000,
    feedLabel: '1 Ngô Ngọt (hoặc 30k)',
    feedCash: 30000,
    produceId: 'milk',
    produceName: 'Sữa Bò Tươi',
    produceEmoji: '🥛',
    produceMinutes: 4,
    baseSellPrice: 112000,
  },
  {
    type: 'sheep',
    name: 'Chuồng Cừu Lông Xù',
    emoji: '🐑',
    unlockCost: 550000,
    feedLabel: '1 Cà Rốt (hoặc 45k)',
    feedCash: 45000,
    produceId: 'wool',
    produceName: 'Cuộn Len Mềm',
    produceEmoji: '🧶',
    produceMinutes: 6,
    baseSellPrice: 185000,
  },
];

export interface CraftRecipeUI {
  id: string;
  name: string;
  emoji: string;
  baseSellPrice: number;
  ingredients: { produceId: string; qty: number }[];
}

export const FARM_CRAFT_RECIPES: CraftRecipeUI[] = [
  {
    id: 'butter_bread',
    name: 'Bánh Mì Bơ Sữa Thủ Công',
    emoji: '🍞',
    baseSellPrice: 280000,
    ingredients: [
      { produceId: 'wheat', qty: 2 },
      { produceId: 'milk', qty: 1 },
    ],
  },
  {
    id: 'strawberry_cake',
    name: 'Bánh Kem Dâu Tây Đà Lạt',
    emoji: '🍰',
    baseSellPrice: 540000,
    ingredients: [
      { produceId: 'strawberry', qty: 2 },
      { produceId: 'egg', qty: 1 },
      { produceId: 'milk', qty: 1 },
    ],
  },
  {
    id: 'handknit_scarf',
    name: 'Khăn Len Cừu Đan Tay VIP',
    emoji: '🧣',
    baseSellPrice: 580000,
    ingredients: [{ produceId: 'wool', qty: 2 }],
  },
  {
    id: 'strawberry_juice',
    name: 'Nước Ép Dâu Tây Tươi',
    emoji: '🧃',
    baseSellPrice: 360000,
    ingredients: [{ produceId: 'strawberry', qty: 2 }],
  },
  {
    id: 'cheese_corn',
    name: 'Bắp Nướng Bơ Phô Mai',
    emoji: '🧀',
    baseSellPrice: 295000,
    ingredients: [
      { produceId: 'corn', qty: 2 },
      { produceId: 'milk', qty: 1 },
    ],
  },
  {
    id: 'dried_grape',
    name: 'Nho Mẫu Đơn Sấy VIP',
    emoji: '🍇',
    baseSellPrice: 780000,
    ingredients: [{ produceId: 'shine_grape', qty: 2 }],
  },
  {
    id: 'gift_basket',
    name: 'Giỏ Quà Nông Sản Cao Cấp',
    emoji: '🧺',
    baseSellPrice: 380000,
    ingredients: [
      { produceId: 'carrot', qty: 2 },
      { produceId: 'egg', qty: 2 },
    ],
  },
  {
    id: 'flower_cake_combo',
    name: 'Hộp Quà Bánh Dâu & Nho VIP',
    emoji: '🎀',
    baseSellPrice: 720000,
    ingredients: [
      { produceId: 'strawberry', qty: 1 },
      { produceId: 'shine_grape', qty: 1 },
      { produceId: 'milk', qty: 1 },
    ],
  },
];

export const PRODUCE_UI_MAP: Record<string, { name: string; emoji: string; baseSellPrice: number }> = {
  ...Object.fromEntries(
    FARM_CROPS.map((c) => [c.id, { name: c.name, emoji: c.emoji, baseSellPrice: c.baseSellPrice }])
  ),
  ...Object.fromEntries(
    FARM_ANIMALS.map((a) => [
      a.produceId,
      { name: a.produceName, emoji: a.produceEmoji, baseSellPrice: a.baseSellPrice },
    ])
  ),
  ...Object.fromEntries(
    FARM_CRAFT_RECIPES.map((r) => [
      r.id,
      { name: r.name, emoji: r.emoji, baseSellPrice: r.baseSellPrice },
    ])
  ),
};
