import type React from 'react';
import { CakeShopGame } from './CakeShopGame';
import { CashierGame } from './CashierGame';
import { FashionBoutiqueGame } from './FashionBoutiqueGame';
import { FishingGame } from './FishingGame';
import { FlowerGardenGame } from './FlowerGardenGame';
import { FoodDeliveryGame } from './FoodDeliveryGame';
import { LivestreamSalesGame } from './LivestreamSalesGame';
import { MilkTeaServerGame } from './MilkTeaServerGame';
import { OrchidPotGame } from './OrchidPotGame';
import { StickyRiceGame } from './StickyRiceGame';

export interface MiniGameResult {
  score: number;
  kpiTarget: number;
  kpiReached: boolean;
  accuracy: number;
  hitRate?: number; // Tỷ lệ va chạm (0..1) — > 0.35 sẽ bị thương đi Bác Sĩ!
}

export interface MiniGameProps {
  jobId: string;
  durationSeconds: number;
  kpiTarget: number;
  multiplier: number;
  onComplete: (result: MiniGameResult) => void;
  onAbort: () => void;
}

export interface MiniGameModule {
  id: string;
  title: string;
  implemented: boolean;
  Component: React.FC<MiniGameProps>;
}

/**
 * Plugin Registry (10 Mini-Game thao tác tay hoàn chỉnh!)
 */
export const MINI_GAME_REGISTRY: Record<string, MiniGameModule> = {
  food_delivery: {
    id: 'food_delivery',
    title: 'Giao Đồ Ăn (Né Chướng Ngại)',
    implemented: true,
    Component: FoodDeliveryGame,
  },
  cashier: {
    id: 'cashier',
    title: 'Nhân Viên Thu Ngân',
    implemented: true,
    Component: CashierGame,
  },
  restaurant_server: {
    id: 'restaurant_server',
    title: 'Đứng Quầy Quán Trà Sữa',
    implemented: true,
    Component: MilkTeaServerGame,
  },
  livestream_sales: {
    id: 'livestream_sales',
    title: 'Livestream Chốt Đơn',
    implemented: true,
    Component: LivestreamSalesGame,
  },
  cake_shop: {
    id: 'cake_shop',
    title: 'Tiệm Bánh Kem Dì Út',
    implemented: true,
    Component: CakeShopGame,
  },
  sticky_rice: {
    id: 'sticky_rice',
    title: 'Tiệm Xôi Xá Xíu Đầu Hẻm',
    implemented: true,
    Component: StickyRiceGame,
  },
  orchid_pot: {
    id: 'orchid_pot',
    title: 'Ghép Chậu Lan Hồ Điệp',
    implemented: true,
    Component: OrchidPotGame,
  },
  flower_garden: {
    id: 'flower_garden',
    title: 'Vườn Hoa Đà Lạt',
    implemented: true,
    Component: FlowerGardenGame,
  },
  mystery_fishing: {
    id: 'mystery_fishing',
    title: 'Câu Cá Hố Xoáy Bí Ẩn',
    implemented: true,
    Component: FishingGame,
  },
  fashion_boutique: {
    id: 'fashion_boutique',
    title: 'Phối Đồ & Bán Quần Áo',
    implemented: true,
    Component: FashionBoutiqueGame,
  },
};
