import type {
  CharacterRole,
  MainShopModel,
  ShopCustomerState,
  ShopInventoryItem,
} from '../../shared/types.js';
import { db } from './db.js';
import { addChatMessage } from './roomService.js';

export interface ShopProductDef {
  id: string;
  shopModel: MainShopModel;
  name: string;
  buyPrice: number; // Giá nhập tham chiếu
  sellPrice: number; // Giá bán lẻ tham chiếu
  volatility: number; // Biên độ biến động giá thị trường (có thể gây lỗ sâu hoặc lãi đậm)
  decayPerHour: number; // Tốc độ giảm độ tươi mỗi giờ (hoa tươi héo nhanh hơn tạp hóa)
}

export const SHOP_PRODUCTS: Record<string, ShopProductDef> = {
  // ===== TIỆM HOA TƯƠI =====
  fl_rose: {
    id: 'fl_rose',
    shopModel: 'flower_shop',
    name: 'Hoa Hồng Đỏ',
    buyPrice: 25000,
    sellPrice: 52000,
    volatility: 0.35,
    decayPerHour: 9,
  },
  fl_sunflower: {
    id: 'fl_sunflower',
    shopModel: 'flower_shop',
    name: 'Hướng Dương',
    buyPrice: 30000,
    sellPrice: 62000,
    volatility: 0.32,
    decayPerHour: 8,
  },
  fl_baby: {
    id: 'fl_baby',
    shopModel: 'flower_shop',
    name: 'Hoa Baby Trắng',
    buyPrice: 20000,
    sellPrice: 44000,
    volatility: 0.28,
    decayPerHour: 10,
  },
  fl_tulip: {
    id: 'fl_tulip',
    shopModel: 'flower_shop',
    name: 'Tulip Pastel',
    buyPrice: 42000,
    sellPrice: 88000,
    volatility: 0.42,
    decayPerHour: 11,
  },
  fl_wrap: {
    id: 'fl_wrap',
    shopModel: 'flower_shop',
    name: 'Giấy Gói & Nơ',
    buyPrice: 10000,
    sellPrice: 24000,
    volatility: 0.15,
    decayPerHour: 1,
  },

  // ===== TIỆM TẠP HÓA =====
  gr_milk: {
    id: 'gr_milk',
    shopModel: 'grocery_shop',
    name: 'Hộp Sữa Tươi',
    buyPrice: 18000,
    sellPrice: 34000,
    volatility: 0.24,
    decayPerHour: 6,
  },
  gr_noodle: {
    id: 'gr_noodle',
    shopModel: 'grocery_shop',
    name: 'Lốc Mì Tôm',
    buyPrice: 14000,
    sellPrice: 28000,
    volatility: 0.22,
    decayPerHour: 1.5,
  },
  gr_soda: {
    id: 'gr_soda',
    shopModel: 'grocery_shop',
    name: 'Nước Ngọt Mát',
    buyPrice: 12000,
    sellPrice: 25000,
    volatility: 0.25,
    decayPerHour: 1.5,
  },
  gr_snack: {
    id: 'gr_snack',
    shopModel: 'grocery_shop',
    name: 'Bánh Snack Giòn',
    buyPrice: 16000,
    sellPrice: 32000,
    volatility: 0.3,
    decayPerHour: 2.5,
  },
  gr_oil: {
    id: 'gr_oil',
    shopModel: 'grocery_shop',
    name: 'Chai Dầu Ăn',
    buyPrice: 45000,
    sellPrice: 82000,
    volatility: 0.35,
    decayPerHour: 1,
  },
};

export interface CustomerProfileDef {
  customerId: string;
  name: string;
  persona: string;
  avatarSeed: number;
}

export const CUSTOMER_PROFILES: CustomerProfileDef[] = [
  { customerId: 'cust_minh', name: 'Anh Minh', persona: 'Lãng mạn • Chuộng quà đẹp', avatarSeed: 11 },
  { customerId: 'cust_linh', name: 'Chị Linh', persona: 'Văn phòng • Tinh tế', avatarSeed: 22 },
  { customerId: 'cust_mai', name: 'Cô Mai', persona: 'Nội trợ • Chăm lo gia đình', avatarSeed: 33 },
  { customerId: 'cust_na', name: 'Bé Na', persona: 'Sinh viên • Năng động', avatarSeed: 44 },
  { customerId: 'cust_tu', name: 'Chú Tư', persona: 'Hàng xóm • Dễ tính', avatarSeed: 55 },
  { customerId: 'cust_hung', name: 'Bác Hùng', persona: 'Khách VIP • Tip rất hào phóng', avatarSeed: 66 },
];

// Lưu giá thị trường biến động theo từng phòng (in-memory, tự động dao động định kỳ)
const roomMarketPrices = new Map<
  string,
  { updatedAt: number; prices: Record<string, { price: number; trend: 'up' | 'down' | 'flat' }> }
>();

export function getOrRefreshMarketPrices(
  roomCode: string,
  forceRefresh = false
): Record<string, { price: number; trend: 'up' | 'down' | 'flat' }> {
  const code = roomCode.toUpperCase();
  const now = Date.now();
  const existing = roomMarketPrices.get(code);

  // Tự động biến động mỗi 75 giây
  if (existing && !forceRefresh && now - existing.updatedAt < 75_000) {
    return existing.prices;
  }

  const nextPrices: Record<string, { price: number; trend: 'up' | 'down' | 'flat' }> = {};
  for (const prod of Object.values(SHOP_PRODUCTS)) {
    const prevPrice = existing?.prices[prod.id]?.price ?? prod.buyPrice;
    // Dao động có thể rơi xuống 58% giá gốc (gây lỗ nặng nếu ôm nhiều) hoặc tăng tới 148% giá gốc!
    const deltaFactor = (Math.random() * 2 - 1) * prod.volatility;
    const raw = Math.round((prod.buyPrice * (1 + deltaFactor)) / 1000) * 1000;
    const clamped = Math.max(
      Math.round((prod.buyPrice * 0.55) / 1000) * 1000,
      Math.min(Math.round((prod.buyPrice * 1.5) / 1000) * 1000, raw)
    );
    const trend: 'up' | 'down' | 'flat' =
      clamped > prevPrice ? 'up' : clamped < prevPrice ? 'down' : 'flat';
    nextPrices[prod.id] = { price: clamped, trend };
  }

  roomMarketPrices.set(code, { updatedAt: now, prices: nextPrices });
  return nextPrices;
}

export function syncInventoryFreshness(roomCode: string): void {
  const now = Date.now();
  const rows = db
    .prepare('SELECT * FROM shop_inventory WHERE room_code = ? AND quantity > 0')
    .all(roomCode) as Record<string, unknown>[];

  for (const r of rows) {
    const itemId = String(r.item_id);
    const prod = SHOP_PRODUCTS[itemId];
    if (!prod) continue;
    const updatedAt = Number(r.updated_at || now);
    const elapsedHours = Math.max(0, (now - updatedAt) / (1000 * 60 * 60));
    if (elapsedHours < 0.005) continue;

    // Hàng nhập quá nhiều (quantity >= 8) sẽ giảm độ tươi nhanh hơn 1.4x (ép người chơi cân đối nguồn nhập!)
    const overstockFactor = Number(r.quantity) >= 8 ? 1.4 : 1;
    const nextFresh = Math.max(
      15,
      Number(r.freshness ?? 100) - elapsedHours * prod.decayPerHour * overstockFactor
    );

    db.prepare(
      'UPDATE shop_inventory SET freshness = ?, updated_at = ? WHERE room_code = ? AND shop_model = ? AND item_id = ?'
    ).run(nextFresh, now, roomCode, String(r.shop_model), itemId);
  }
}

export function getShopInventoryWithMarket(roomCode: string): ShopInventoryItem[] {
  syncInventoryFreshness(roomCode);
  const prices = getOrRefreshMarketPrices(roomCode, false);
  const rows = db
    .prepare('SELECT * FROM shop_inventory WHERE room_code = ? AND quantity > 0')
    .all(roomCode) as Record<string, unknown>[];

  return rows.map((r) => {
    const itemId = String(r.item_id);
    const market = prices[itemId] || { price: SHOP_PRODUCTS[itemId]?.buyPrice || 20000, trend: 'flat' as const };
    return {
      itemId,
      shopModel: r.shop_model as MainShopModel,
      quantity: Number(r.quantity),
      avgCost: Number(r.avg_cost),
      currentMarketPrice: market.price,
      priceTrend: market.trend,
      freshness: Number(r.freshness ?? 100),
      updatedAt: Number(r.updated_at || Date.now()),
    };
  });
}

export function getShopCustomers(roomCode: string): ShopCustomerState[] {
  const rows = db
    .prepare('SELECT * FROM shop_customers WHERE room_code = ?')
    .all(roomCode) as Record<string, unknown>[];
  const map = new Map(rows.map((r) => [String(r.customer_id), r]));

  return CUSTOMER_PROFILES.map((profile) => {
    const row = map.get(profile.customerId);
    const loyaltyPoints = Number(row?.loyalty_points || 0);
    const loyaltyLevel = Math.min(5, 1 + Math.floor(loyaltyPoints / 25));
    return {
      ...profile,
      loyaltyPoints,
      loyaltyLevel,
      perfectStreak: Number(row?.perfect_streak || 0),
      visits: Number(row?.visits || 0),
    };
  });
}

export function selectMainShopModel(
  roomCode: string,
  model: MainShopModel,
  role: CharacterRole
): { ok: boolean; error?: string } {
  if (model !== 'flower_shop' && model !== 'grocery_shop') {
    return { ok: false, error: 'Mô hình kinh doanh không hợp lệ.' };
  }
  db.prepare('UPDATE rooms SET main_shop_model = ? WHERE code = ?').run(model, roomCode);
  const player = db
    .prepare('SELECT display_name FROM players WHERE room_code = ? AND role = ?')
    .get(roomCode, role) as { display_name: string } | undefined;

  const label = model === 'flower_shop' ? '💐 Tiệm Hoa Tươi' : '🏪 Tiệm Tạp Hóa Đầu Hẻm';
  addChatMessage(
    roomCode,
    role,
    player?.display_name || (role === 'male' ? 'Anh Nam' : 'Chị Nữ'),
    `đã mở cơ ngơi chính: ${label}! Hãy cân đối nhập hàng và phục vụ khách thật Perfect nhé!`,
    'system'
  );
  return { ok: true };
}

export function buyShopStock(
  roomCode: string,
  itemId: string,
  quantity: number,
  role: CharacterRole,
  payFrom: 'shared' | 'wallet'
): { ok: boolean; error?: string; totalCost?: number; discountApplied?: boolean } {
  const prod = SHOP_PRODUCTS[itemId];
  const qty = Math.max(1, Math.min(20, Math.floor(quantity)));
  if (!prod) return { ok: false, error: 'Mặt hàng không tồn tại.' };

  const market = getOrRefreshMarketPrices(roomCode, false)[itemId];
  const liveBuyPrice = market ? market.price : prod.buyPrice;

  // Lợi thế bất đối xứng của Nam: nhập hàng chợ đầu mối rẻ hơn 10%!
  const discountApplied = role === 'male';
  const unitPrice = discountApplied ? Math.round(liveBuyPrice * 0.9) : liveBuyPrice;
  const totalCost = unitPrice * qty;

  if (payFrom === 'shared') {
    const room = db.prepare('SELECT shared_fund FROM rooms WHERE code = ?').get(roomCode) as
      | { shared_fund: number }
      | undefined;
    if (!room || room.shared_fund < totalCost) {
      return { ok: false, error: `Quỹ chung không đủ ${totalCost.toLocaleString('vi-VN')}đ để nhập hàng!` };
    }
    db.prepare('UPDATE rooms SET shared_fund = shared_fund - ? WHERE code = ?').run(totalCost, roomCode);
  } else {
    const player = db
      .prepare('SELECT wallet FROM players WHERE room_code = ? AND role = ?')
      .get(roomCode, role) as { wallet: number } | undefined;
    if (!player || player.wallet < totalCost) {
      return { ok: false, error: `Ví riêng không đủ ${totalCost.toLocaleString('vi-VN')}đ!` };
    }
    db.prepare('UPDATE players SET wallet = wallet - ? WHERE room_code = ? AND role = ?').run(
      totalCost,
      roomCode,
      role
    );
  }

  const now = Date.now();
  const existing = db
    .prepare('SELECT quantity, avg_cost, freshness FROM shop_inventory WHERE room_code = ? AND shop_model = ? AND item_id = ?')
    .get(roomCode, prod.shopModel, itemId) as { quantity: number; avg_cost: number; freshness: number } | undefined;

  if (existing && existing.quantity > 0) {
    const newQty = existing.quantity + qty;
    const newAvg = Math.round((existing.quantity * existing.avg_cost + totalCost) / newQty);
    const newFresh = Math.min(100, (existing.quantity * existing.freshness + qty * 100) / newQty);
    db.prepare(
      'UPDATE shop_inventory SET quantity = ?, avg_cost = ?, freshness = ?, updated_at = ? WHERE room_code = ? AND shop_model = ? AND item_id = ?'
    ).run(newQty, newAvg, newFresh, now, roomCode, prod.shopModel, itemId);
  } else {
    db.prepare(
      'INSERT OR REPLACE INTO shop_inventory (room_code, shop_model, item_id, quantity, avg_cost, freshness, updated_at) VALUES (?, ?, ?, ?, ?, 100, ?)'
    ).run(roomCode, prod.shopModel, itemId, qty, unitPrice, now);
  }

  return { ok: true, totalCost, discountApplied };
}

/**
 * Cắt lỗ / Xả kho / Chốt lời nguồn hàng tồn theo giá thị trường biến động hiện tại
 */
export function liquidateShopStock(
  roomCode: string,
  shopModel: MainShopModel,
  itemId: string,
  quantity: number,
  role: CharacterRole
): { ok: boolean; error?: string; proceeds?: number; pnl?: number } {
  syncInventoryFreshness(roomCode);
  const row = db
    .prepare('SELECT quantity, avg_cost, freshness FROM shop_inventory WHERE room_code = ? AND shop_model = ? AND item_id = ?')
    .get(roomCode, shopModel, itemId) as { quantity: number; avg_cost: number; freshness: number } | undefined;

  const qty = Math.max(1, Math.floor(quantity));
  if (!row || row.quantity < qty) {
    return { ok: false, error: 'Số lượng tồn kho không đủ để xả!' };
  }

  const market = getOrRefreshMarketPrices(roomCode, false)[itemId];
  const baseMarketPrice = market ? market.price : SHOP_PRODUCTS[itemId]?.buyPrice || 20000;
  // Nếu hàng bị giảm độ tươi < 60% sẽ bị ép giá thanh lý thấp hơn
  const freshFactor = row.freshness < 60 ? 0.8 : 1;
  const sellUnit = Math.round(baseMarketPrice * freshFactor);
  const proceeds = sellUnit * qty;
  const costBasis = row.avg_cost * qty;
  const pnl = proceeds - costBasis;

  db.prepare(
    'UPDATE shop_inventory SET quantity = quantity - ?, updated_at = ? WHERE room_code = ? AND shop_model = ? AND item_id = ?'
  ).run(qty, Date.now(), roomCode, shopModel, itemId);

  db.prepare('UPDATE rooms SET shared_fund = shared_fund + ? WHERE code = ?').run(proceeds, roomCode);

  const player = db
    .prepare('SELECT display_name FROM players WHERE room_code = ? AND role = ?')
    .get(roomCode, role) as { display_name: string } | undefined;
  const prodName = SHOP_PRODUCTS[itemId]?.name || itemId;

  addChatMessage(
    roomCode,
    role,
    player?.display_name || (role === 'male' ? 'Anh Nam' : 'Chị Nữ'),
    pnl < 0
      ? `đã CẮT LỖ ${qty} ${prodName} thu về ${proceeds.toLocaleString('vi-VN')}đ (Lỗ ${Math.abs(pnl).toLocaleString('vi-VN')}đ) 📉`
      : `đã CHỐT LỜI xả kho ${qty} ${prodName} thu về ${proceeds.toLocaleString('vi-VN')}đ (Lời +${pnl.toLocaleString('vi-VN')}đ) 📈`,
    'fund'
  );

  return { ok: true, proceeds, pnl };
}

/**
 * Phục vụ khách theo Nhu cầu:
 * - Khớp 100% -> PERFECT (hứa quay lại; lần sau vẫn Perfect -> x2 Perfect + tăng mạnh Độ Thân Thiết!)
 * - Khớp 1 phần -> GOOD (bán giá thường, reset chuỗi)
 * - Sai hoàn toàn -> MISS (khách không mua & giảm nhẹ độ thân thiết)
 */
export function sellShopOrder(
  roomCode: string,
  shopModel: MainShopModel,
  customerId: string,
  requiredItemIds: string[],
  offeredItems: { itemId: string; qty: number }[],
  role: CharacterRole,
  antiTheftRate: number
): {
  ok: boolean;
  error?: string;
  rating?: 'perfect' | 'good' | 'miss';
  isDoublePerfect?: boolean;
  loyaltyGain?: number;
  newLoyaltyLevel?: number;
  revenue?: number;
  stolenAmount?: number;
  femaleBonus?: boolean;
} {
  if (!offeredItems || offeredItems.length === 0) {
    return { ok: false, error: 'Hãy chọn ít nhất 1 món từ kho để tư vấn cho khách!' };
  }

  // Kiểm tra tồn kho
  let rawRevenue = 0;
  let freshnessPenalty = false;
  for (const line of offeredItems) {
    const prod = SHOP_PRODUCTS[line.itemId];
    if (!prod || prod.shopModel !== shopModel) {
      return { ok: false, error: 'Món hàng không thuộc mô hình tiệm hiện tại.' };
    }
    const row = db
      .prepare('SELECT quantity, freshness FROM shop_inventory WHERE room_code = ? AND shop_model = ? AND item_id = ?')
      .get(roomCode, shopModel, line.itemId) as { quantity: number; freshness: number } | undefined;
    if (!row || row.quantity < line.qty) {
      return { ok: false, error: `Kho không đủ "${prod.name}"! Hãy nhập thêm hàng nhé.` };
    }
    if (row.freshness < 45) freshnessPenalty = true;
    rawRevenue += prod.sellPrice * line.qty;
  }

  // Chấm độ phù hợp với nhu cầu của khách
  const offeredSet = new Set(offeredItems.map((i) => i.itemId));
  const matchedCount = requiredItemIds.filter((id) => offeredSet.has(id)).length;
  const exactMatch =
    matchedCount === requiredItemIds.length && offeredSet.size === requiredItemIds.length;

  const rating: 'perfect' | 'good' | 'miss' = exactMatch
    ? 'perfect'
    : matchedCount > 0
    ? 'good'
    : 'miss';

  // Đọc dữ liệu khách quen hiện tại
  const custRow = db
    .prepare('SELECT * FROM shop_customers WHERE room_code = ? AND customer_id = ?')
    .get(roomCode, customerId) as
    | { loyalty_points: number; perfect_streak: number; visits: number }
    | undefined;

  const prevLoyalty = Number(custRow?.loyalty_points || 0);
  const prevStreak = Number(custRow?.perfect_streak || 0);
  const prevVisits = Number(custRow?.visits || 0);

  if (rating === 'miss') {
    const nextLoyalty = Math.max(0, prevLoyalty - 5);
    db.prepare(
      `INSERT OR REPLACE INTO shop_customers (room_code, customer_id, loyalty_points, perfect_streak, visits, last_visit_at)
       VALUES (?, ?, ?, 0, ?, ?)`
    ).run(roomCode, customerId, nextLoyalty, prevVisits + 1, Date.now());

    return {
      ok: true,
      rating: 'miss',
      isDoublePerfect: false,
      loyaltyGain: -5,
      newLoyaltyLevel: Math.min(5, 1 + Math.floor(nextLoyalty / 25)),
      revenue: 0,
    };
  }

  // Trừ tồn kho cho đơn GOOD / PERFECT
  for (const line of offeredItems) {
    db.prepare(
      'UPDATE shop_inventory SET quantity = quantity - ?, updated_at = ? WHERE room_code = ? AND shop_model = ? AND item_id = ?'
    ).run(line.qty, Date.now(), roomCode, shopModel, line.itemId);
  }

  let newStreak = 0;
  let isDoublePerfect = false;
  let loyaltyGain = 4;
  let multiplier = 0.85; // GOOD: 85% giá

  if (rating === 'perfect') {
    newStreak = prevStreak + 1;
    isDoublePerfect = newStreak >= 2; // Lần sau quay lại vẫn Perfect -> x2 PERFECT!
    loyaltyGain = isDoublePerfect ? 20 : 10;
    const prevLevel = Math.min(5, 1 + Math.floor(prevLoyalty / 25));
    // Perfect: +20% tip; x2 Perfect: +45% tip + thưởng theo cấp độ khách quen!
    multiplier = (isDoublePerfect ? 1.45 : 1.2) + (prevLevel - 1) * 0.08;
  }

  const nextLoyalty = prevLoyalty + loyaltyGain;
  const newLoyaltyLevel = Math.min(5, 1 + Math.floor(nextLoyalty / 25));

  db.prepare(
    `INSERT OR REPLACE INTO shop_customers (room_code, customer_id, loyalty_points, perfect_streak, visits, last_visit_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(roomCode, customerId, nextLoyalty, newStreak, prevVisits + 1, Date.now());

  const femaleBonus = role === 'female';
  let revenue = Math.round(rawRevenue * multiplier * (femaleBonus ? 1.12 : 1) * (freshnessPenalty ? 0.75 : 1));

  // Hĩm chống trộm
  let stolenAmount = 0;
  const theftChance = Math.max(0, (70 - antiTheftRate) / 100);
  if (Math.random() < theftChance) {
    stolenAmount = Math.round(revenue * 0.18);
    revenue = Math.max(0, revenue - stolenAmount);
  }

  db.prepare('UPDATE rooms SET shared_fund = shared_fund + ? WHERE code = ?').run(revenue, roomCode);

  if (rating === 'perfect') {
    const custName = CUSTOMER_PROFILES.find((c) => c.customerId === customerId)?.name || 'Khách quen';
    addChatMessage(
      roomCode,
      'system',
      isDoublePerfect ? 'x2 PERFECT! 🌟🌟' : 'PERFECT! ⭐',
      `${custName} cực kỳ hài lòng (Thân thiết Cấp ${newLoyaltyLevel}) và hứa sẽ ghé thường xuyên hơn! +${revenue.toLocaleString('vi-VN')}đ`,
      'fund'
    );
  }

  return {
    ok: true,
    rating,
    isDoublePerfect,
    loyaltyGain,
    newLoyaltyLevel,
    revenue,
    stolenAmount,
    femaleBonus,
  };
}
