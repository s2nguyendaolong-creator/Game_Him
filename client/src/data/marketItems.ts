export interface MarketItemConfig {
  id: string;
  name: string;
  emoji: string;
  basePrice: number;
  minPrice: number;
  maxPrice: number;
  volatility: number; // 0.1 - 0.5: độ biến động mạnh (có thể gây lỗ sâu hoặc lãi đậm)
  perishableHours?: number; // Mặt hàng tươi sống có rủi ro hao hụt nếu ôm lỗ quá lâu
  favoredRole?: 'male' | 'female';
}

export const MARKET_ITEMS: MarketItemConfig[] = [
  {
    id: 'hoa_da_lat',
    name: 'Hoa tươi Đà Lạt',
    emoji: '🌷',
    basePrice: 45000,
    minPrice: 22000,
    maxPrice: 95000,
    volatility: 0.28,
    perishableHours: 24,
    favoredRole: 'female',
  },
  {
    id: 'ca_phe_hat',
    name: 'Cà phê hạt rang xay',
    emoji: '☕',
    basePrice: 80000,
    minPrice: 45000,
    maxPrice: 145000,
    volatility: 0.22,
    favoredRole: 'male',
  },
  {
    id: 'vai_thoi_trang',
    name: 'Lô vải thiết kế',
    emoji: '👗',
    basePrice: 150000,
    minPrice: 85000,
    maxPrice: 280000,
    volatility: 0.32,
    favoredRole: 'female',
  },
  {
    id: 'vang_mini',
    name: 'Chỉ vàng tích trữ',
    emoji: '🪙',
    basePrice: 500000,
    minPrice: 360000,
    maxPrice: 780000,
    volatility: 0.18,
    favoredRole: 'male',
  },
  {
    id: 'do_choi_hot_trend',
    name: 'Blindbox Hot Trend',
    emoji: '🧸',
    basePrice: 220000,
    minPrice: 75000,
    maxPrice: 520000,
    volatility: 0.45, // Rủi ro cực cao: ôm không cắt lỗ dễ rớt mạnh, trúng trend thì x2!
  },
];
