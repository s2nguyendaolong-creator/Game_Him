import type {
  CharacterRole,
  FarmAnimalState,
  FarmBarnItem,
  FarmPlotState,
  TruckOrderState,
} from '../../shared/types.js';
import { db } from './db.js';
import { addChatMessage } from './roomService.js';
import { addRoomXp, getRoomUpgrades } from './upgradeService.js';

export interface CropDef {
  id: string;
  name: string;
  seedPrice: number; // Giá mua hạt giống (hạt càng xịn giá càng cao)
  growSeconds: number; // Thời gian trồng (hạt xịn trồng lâu hơn -> nông sản giá trị cao hơn!)
  yieldQty: number;
  baseSellPrice: number; // Giá tham chiếu mỗi đơn vị nông sản trên Chợ Tỉ Giá
  volatility: number;
}

export const CROP_DEFS: Record<string, CropDef> = {
  wheat: {
    id: 'wheat',
    name: 'Lúa Mì Vàng',
    seedPrice: 10000,
    growSeconds: 60, // 1 phút
    yieldQty: 2,
    baseSellPrice: 16000,
    volatility: 0.25,
  },
  corn: {
    id: 'corn',
    name: 'Ngô Ngọt',
    seedPrice: 22000,
    growSeconds: 120, // 2 phút
    yieldQty: 2,
    baseSellPrice: 34000,
    volatility: 0.3,
  },
  carrot: {
    id: 'carrot',
    name: 'Cà Rốt Giòn',
    seedPrice: 40000,
    growSeconds: 240, // 4 phút
    yieldQty: 2,
    baseSellPrice: 62000,
    volatility: 0.32,
  },
  strawberry: {
    id: 'strawberry',
    name: 'Dâu Tây Đà Lạt',
    seedPrice: 85000,
    growSeconds: 480, // 8 phút
    yieldQty: 2,
    baseSellPrice: 128000,
    volatility: 0.38,
  },
  shine_grape: {
    id: 'shine_grape',
    name: 'Nho Mẫu Đơn VIP',
    seedPrice: 180000,
    growSeconds: 900, // 15 phút
    yieldQty: 2,
    baseSellPrice: 270000,
    volatility: 0.45,
  },
};

export interface AnimalDef {
  type: 'chicken' | 'cow' | 'sheep';
  name: string;
  unlockCost: number;
  feedCropId: string; // Ưu tiên ăn nông sản tự trồng giống Hay Day!
  feedCashFallback: number; // Hoặc mua cám nhanh bằng tiền nếu hết nông sản
  produceId: string;
  produceName: string;
  produceSeconds: number;
  yieldQty: number;
  baseSellPrice: number;
  volatility: number;
}

export const ANIMAL_DEFS: Record<'chicken' | 'cow' | 'sheep', AnimalDef> = {
  chicken: {
    type: 'chicken',
    name: 'Chuồng Gà Mái Đẻ',
    unlockCost: 150000,
    feedCropId: 'wheat',
    feedCashFallback: 15000,
    produceId: 'egg',
    produceName: 'Trứng Gà Ta',
    produceSeconds: 120, // 2 phút
    yieldQty: 2,
    baseSellPrice: 55000,
    volatility: 0.28,
  },
  cow: {
    type: 'cow',
    name: 'Chuồng Bò Sữa',
    unlockCost: 350000,
    feedCropId: 'corn',
    feedCashFallback: 30000,
    produceId: 'milk',
    produceName: 'Sữa Bò Tươi',
    produceSeconds: 240, // 4 phút
    yieldQty: 2,
    baseSellPrice: 112000,
    volatility: 0.32,
  },
  sheep: {
    type: 'sheep',
    name: 'Chuồng Cừu Lông Xù',
    unlockCost: 550000,
    feedCropId: 'carrot',
    feedCashFallback: 45000,
    produceId: 'wool',
    produceName: 'Cuộn Len Mềm',
    produceSeconds: 360, // 6 phút
    yieldQty: 2,
    baseSellPrice: 185000,
    volatility: 0.36,
  },
};

export interface CraftRecipeDef {
  id: string;
  name: string;
  ingredients: { produceId: string; qty: number }[];
  baseSellPrice: number;
  volatility: number;
}

export const CRAFT_RECIPES: Record<string, CraftRecipeDef> = {
  butter_bread: {
    id: 'butter_bread',
    name: 'Bánh Mì Bơ Sữa Thủ Công',
    ingredients: [
      { produceId: 'wheat', qty: 2 },
      { produceId: 'milk', qty: 1 },
    ],
    baseSellPrice: 280000,
    volatility: 0.3,
  },
  strawberry_cake: {
    id: 'strawberry_cake',
    name: 'Bánh Kem Dâu Tây Đà Lạt',
    ingredients: [
      { produceId: 'strawberry', qty: 2 },
      { produceId: 'egg', qty: 1 },
      { produceId: 'milk', qty: 1 },
    ],
    baseSellPrice: 540000,
    volatility: 0.35,
  },
  handknit_scarf: {
    id: 'handknit_scarf',
    name: 'Khăn Len Cừu Đan Tay VIP',
    ingredients: [{ produceId: 'wool', qty: 2 }],
    baseSellPrice: 580000,
    volatility: 0.38,
  },
  strawberry_juice: {
    id: 'strawberry_juice',
    name: 'Nước Ép Dâu Tây Tươi',
    ingredients: [{ produceId: 'strawberry', qty: 2 }],
    baseSellPrice: 360000,
    volatility: 0.32,
  },
  cheese_corn: {
    id: 'cheese_corn',
    name: 'Bắp Nướng Bơ Phô Mai',
    ingredients: [
      { produceId: 'corn', qty: 2 },
      { produceId: 'milk', qty: 1 },
    ],
    baseSellPrice: 295000,
    volatility: 0.28,
  },
  dried_grape: {
    id: 'dried_grape',
    name: 'Nho Mẫu Đơn Sấy VIP',
    ingredients: [{ produceId: 'shine_grape', qty: 2 }],
    baseSellPrice: 780000,
    volatility: 0.42,
  },
  gift_basket: {
    id: 'gift_basket',
    name: 'Giỏ Quà Nông Sản Cao Cấp',
    ingredients: [
      { produceId: 'carrot', qty: 2 },
      { produceId: 'egg', qty: 2 },
    ],
    baseSellPrice: 380000,
    volatility: 0.3,
  },
  flower_cake_combo: {
    id: 'flower_cake_combo',
    name: 'Hộp Quà Bánh Dâu & Nho VIP',
    ingredients: [
      { produceId: 'strawberry', qty: 1 },
      { produceId: 'shine_grape', qty: 1 },
      { produceId: 'milk', qty: 1 },
    ],
    baseSellPrice: 720000,
    volatility: 0.4,
  },
};

const ALL_PRODUCE_META: Record<string, { name: string; baseSellPrice: number; volatility: number }> = {
  ...Object.fromEntries(
    Object.values(CROP_DEFS).map((c) => [
      c.id,
      { name: c.name, baseSellPrice: c.baseSellPrice, volatility: c.volatility },
    ])
  ),
  ...Object.fromEntries(
    Object.values(ANIMAL_DEFS).map((a) => [
      a.produceId,
      { name: a.produceName, baseSellPrice: a.baseSellPrice, volatility: a.volatility },
    ])
  ),
  ...Object.fromEntries(
    Object.values(CRAFT_RECIPES).map((r) => [
      r.id,
      { name: r.name, baseSellPrice: r.baseSellPrice, volatility: r.volatility },
    ])
  ),
};

const farmRatesByRoom = new Map<
  string,
  {
    updatedAt: number;
    rates: Record<string, { price: number; ratePct: number; trend: 'up' | 'down' | 'flat' }>;
    history: Record<string, number[]>;
  }
>();

const truckOrdersByRoom = new Map<string, TruckOrderState>();

export function getFarmRateHistory(roomCode: string): Record<string, number[]> {
  getOrRefreshFarmRates(roomCode, false);
  return farmRatesByRoom.get(roomCode.toUpperCase())?.history || {};
}

export function getOrRefreshFarmRates(
  roomCode: string,
  force = false
): Record<string, { price: number; ratePct: number; trend: 'up' | 'down' | 'flat' }> {
  const code = roomCode.toUpperCase();
  const now = Date.now();
  const prev = farmRatesByRoom.get(code);
  if (prev && !force && now - prev.updatedAt < 60_000) return prev.rates;

  const next: Record<string, { price: number; ratePct: number; trend: 'up' | 'down' | 'flat' }> = {};
  const history: Record<string, number[]> = prev?.history ? { ...prev.history } : {};

  for (const [id, meta] of Object.entries(ALL_PRODUCE_META)) {
    const oldPrice = prev?.rates[id]?.price ?? meta.baseSellPrice;
    // Tỉ giá biến động từ -35% đến +55% tùy độ biến động của nông sản!
    const delta = (Math.random() * 2 - 0.85) * meta.volatility;
    const price = Math.max(
      Math.round((meta.baseSellPrice * 0.6) / 1000) * 1000,
      Math.round((meta.baseSellPrice * (1 + delta)) / 1000) * 1000
    );
    const ratePct = Math.round(((price - meta.baseSellPrice) / meta.baseSellPrice) * 100);
    const trend: 'up' | 'down' | 'flat' = price > oldPrice ? 'up' : price < oldPrice ? 'down' : 'flat';
    next[id] = { price, ratePct, trend };
    const prevSeries = history[id] || [meta.baseSellPrice];
    history[id] = [...prevSeries.slice(-4), price];
  }

  farmRatesByRoom.set(code, { updatedAt: now, rates: next, history });
  return next;
}

const TRUCK_ORDER_TEMPLATES: Omit<TruckOrderState, 'id'>[] = [
  {
    title: '🚚 Đơn Siêu Thị Sáng: Lúa Mì & Trứng Tươi',
    requirements: [
      { produceId: 'wheat', qty: 3 },
      { produceId: 'egg', qty: 2 },
    ],
    rewardCash: 260000,
    rewardXp: 70,
  },
  {
    title: '🚚 Đơn Tiệm Bánh Phố Cổ: Ngô & Sữa Bò',
    requirements: [
      { produceId: 'corn', qty: 3 },
      { produceId: 'milk', qty: 2 },
    ],
    rewardCash: 420000,
    rewardXp: 85,
  },
  {
    title: '🚚 Đơn Khách VIP Đà Lạt: Dâu Tây & Bánh Kem',
    requirements: [
      { produceId: 'strawberry', qty: 2 },
      { produceId: 'butter_bread', qty: 1 },
    ],
    rewardCash: 680000,
    rewardXp: 110,
  },
  {
    title: '🚚 Đơn Xuất Khẩu Đặc Sản: Cà Rốt & Len Mềm',
    requirements: [
      { produceId: 'carrot', qty: 3 },
      { produceId: 'wool', qty: 1 },
    ],
    rewardCash: 490000,
    rewardXp: 90,
  },
];

export function getOrCreateTruckOrder(roomCode: string): TruckOrderState {
  const code = roomCode.toUpperCase();
  const existing = truckOrdersByRoom.get(code);
  if (existing) return existing;
  const tpl = TRUCK_ORDER_TEMPLATES[Math.floor(Math.random() * TRUCK_ORDER_TEMPLATES.length)];
  const order: TruckOrderState = {
    id: `truck-${Date.now()}`,
    ...tpl,
  };
  truckOrdersByRoom.set(code, order);
  return order;
}

export function fulfillTruckOrder(
  roomCode: string,
  role: CharacterRole
): { ok: boolean; error?: string; rewardCash?: number; rewardXp?: number } {
  const code = roomCode.toUpperCase();
  const order = getOrCreateTruckOrder(code);

  for (const req of order.requirements) {
    const row = db
      .prepare('SELECT quantity FROM farm_barn WHERE room_code = ? AND produce_id = ?')
      .get(code, req.produceId) as { quantity: number } | undefined;
    if (!row || Number(row.quantity) < req.qty) {
      const name = ALL_PRODUCE_META[req.produceId]?.name || req.produceId;
      return { ok: false, error: `Thiếu ${req.qty} ${name} trong Kho Nông Sản!` };
    }
  }

  for (const req of order.requirements) {
    db.prepare('UPDATE farm_barn SET quantity = quantity - ? WHERE room_code = ? AND produce_id = ?').run(
      req.qty,
      code,
      req.produceId
    );
  }

  const upgrades = getRoomUpgrades(code);
  const craftMult = 1 + (upgrades.kitchen_craft - 1) * 0.1;
  const finalCash = Math.round(order.rewardCash * craftMult);

  db.prepare('UPDATE rooms SET shared_fund = shared_fund + ? WHERE code = ?').run(finalCash, code);
  addRoomXp(code, order.rewardXp);
  truckOrdersByRoom.delete(code); // Tạo đơn giao sỉ mới cho lượt tiếp theo

  const player = db
    .prepare('SELECT display_name FROM players WHERE room_code = ? AND role = ?')
    .get(code, role) as { display_name: string } | undefined;
  addChatMessage(
    code,
    role,
    player?.display_name || (role === 'male' ? 'Anh Nam' : 'Chị Nữ'),
    `đã hoàn thành ${order.title} nhận +${finalCash.toLocaleString('vi-VN')}đ & +${order.rewardXp} EXP! 🚚✨`,
    'fund'
  );

  return { ok: true, rewardCash: finalCash, rewardXp: order.rewardXp };
}

export function getFarmState(roomCode: string): {
  farmPlotCount: number;
  farmPlots: FarmPlotState[];
  farmAnimals: FarmAnimalState[];
  farmBarn: FarmBarnItem[];
  farmMarketRates: Record<string, { price: number; ratePct: number; trend: 'up' | 'down' | 'flat' }>;
} {
  const room = db.prepare('SELECT farm_plot_count FROM rooms WHERE code = ?').get(roomCode) as
    | { farm_plot_count?: number }
    | undefined;
  const farmPlotCount = Number(room?.farm_plot_count || 6);

  const plotRows = db
    .prepare('SELECT * FROM farm_plots WHERE room_code = ?')
    .all(roomCode) as Record<string, unknown>[];
  const plotMap = new Map(plotRows.map((r) => [Number(r.plot_index), r]));

  const farmPlots: FarmPlotState[] = [];
  for (let i = 0; i < farmPlotCount; i++) {
    const r = plotMap.get(i);
    farmPlots.push({
      plotIndex: i,
      cropId: r?.crop_id ? String(r.crop_id) : null,
      plantedAt: Number(r?.planted_at || 0),
      readyAt: Number(r?.ready_at || 0),
    });
  }

  const animalRows = db
    .prepare('SELECT * FROM farm_animals WHERE room_code = ?')
    .all(roomCode) as Record<string, unknown>[];
  const animalMap = new Map(animalRows.map((r) => [String(r.animal_type), r]));

  const farmAnimals: FarmAnimalState[] = (['chicken', 'cow', 'sheep'] as const).map((type) => {
    const r = animalMap.get(type);
    return {
      animalType: type,
      owned: Number(r?.owned || 0) === 1,
      fedAt: Number(r?.fed_at || 0),
      readyAt: Number(r?.ready_at || 0),
    };
  });

  const barnRows = db
    .prepare('SELECT * FROM farm_barn WHERE room_code = ? AND quantity > 0')
    .all(roomCode) as Record<string, unknown>[];

  const farmBarn: FarmBarnItem[] = barnRows.map((r) => ({
    produceId: String(r.produce_id),
    quantity: Number(r.quantity),
    avgCost: Number(r.avg_cost),
  }));

  return {
    farmPlotCount,
    farmPlots,
    farmAnimals,
    farmBarn,
    farmMarketRates: getOrRefreshFarmRates(roomCode, false),
  };
}

function addBarnItem(roomCode: string, produceId: string, qty: number, unitCost: number): void {
  const existing = db
    .prepare('SELECT quantity, avg_cost FROM farm_barn WHERE room_code = ? AND produce_id = ?')
    .get(roomCode, produceId) as { quantity: number; avg_cost: number } | undefined;

  if (existing && existing.quantity > 0) {
    const newQty = existing.quantity + qty;
    const newAvg = Math.round((existing.quantity * existing.avg_cost + qty * unitCost) / newQty);
    db.prepare('UPDATE farm_barn SET quantity = ?, avg_cost = ? WHERE room_code = ? AND produce_id = ?').run(
      newQty,
      newAvg,
      roomCode,
      produceId
    );
  } else {
    db.prepare('INSERT OR REPLACE INTO farm_barn (room_code, produce_id, quantity, avg_cost) VALUES (?, ?, ?, ?)').run(
      roomCode,
      produceId,
      qty,
      unitCost
    );
  }
}

export function plantCrop(
  roomCode: string,
  plotIndex: number,
  cropId: string,
  role: CharacterRole,
  payFrom: 'shared' | 'wallet'
): { ok: boolean; error?: string; message?: string } {
  const def = CROP_DEFS[cropId];
  if (!def) return { ok: false, error: 'Loại hạt giống không tồn tại.' };

  const room = db.prepare('SELECT shared_fund, farm_plot_count FROM rooms WHERE code = ?').get(roomCode) as
    | { shared_fund: number; farm_plot_count?: number }
    | undefined;
  const maxPlots = Number(room?.farm_plot_count || 6);
  if (plotIndex < 0 || plotIndex >= maxPlots) return { ok: false, error: 'Ô đất chưa được mở khóa!' };

  const plot = db
    .prepare('SELECT crop_id FROM farm_plots WHERE room_code = ? AND plot_index = ?')
    .get(roomCode, plotIndex) as { crop_id: string | null } | undefined;
  if (plot?.crop_id) return { ok: false, error: 'Ô đất này đang có cây trồng rồi!' };

  if (payFrom === 'shared') {
    if (!room || room.shared_fund < def.seedPrice) {
      return { ok: false, error: `Quỹ chung không đủ ${def.seedPrice.toLocaleString('vi-VN')}đ mua hạt giống!` };
    }
    db.prepare('UPDATE rooms SET shared_fund = shared_fund - ? WHERE code = ?').run(def.seedPrice, roomCode);
  } else {
    const p = db
      .prepare('SELECT wallet FROM players WHERE room_code = ? AND role = ?')
      .get(roomCode, role) as { wallet: number } | undefined;
    if (!p || p.wallet < def.seedPrice) {
      return { ok: false, error: `Ví riêng không đủ ${def.seedPrice.toLocaleString('vi-VN')}đ mua hạt giống!` };
    }
    db.prepare('UPDATE players SET wallet = wallet - ? WHERE room_code = ? AND role = ?').run(
      def.seedPrice,
      roomCode,
      role
    );
  }

  const now = Date.now();
  const readyAt = now + def.growSeconds * 1000;
  db.prepare(
    'INSERT OR REPLACE INTO farm_plots (room_code, plot_index, crop_id, planted_at, ready_at) VALUES (?, ?, ?, ?, ?)'
  ).run(roomCode, plotIndex, cropId, now, readyAt);

  return { ok: true, message: `🌱 Đã gieo ${def.name} (chín sau ${Math.round(def.growSeconds / 60)} phút)!` };
}

export function harvestPlot(
  roomCode: string,
  plotIndex: number
): { ok: boolean; error?: string; cropName?: string; yieldQty?: number } {
  const plot = db
    .prepare('SELECT * FROM farm_plots WHERE room_code = ? AND plot_index = ?')
    .get(roomCode, plotIndex) as { crop_id: string | null; ready_at: number } | undefined;

  if (!plot || !plot.crop_id) return { ok: false, error: 'Ô đất đang trống!' };
  if (Date.now() < Number(plot.ready_at)) {
    const leftSec = Math.ceil((Number(plot.ready_at) - Date.now()) / 1000);
    return { ok: false, error: `Cây chưa chín! Chờ thêm ${leftSec}s nữa nhé.` };
  }

  const def = CROP_DEFS[plot.crop_id];
  if (!def) return { ok: false, error: 'Cây trồng không hợp lệ.' };

  db.prepare('UPDATE farm_plots SET crop_id = NULL, planted_at = 0, ready_at = 0 WHERE room_code = ? AND plot_index = ?').run(
    roomCode,
    plotIndex
  );

  const unitCost = Math.round(def.seedPrice / def.yieldQty);
  addBarnItem(roomCode, def.id, def.yieldQty, unitCost);
  return { ok: true, cropName: def.name, yieldQty: def.yieldQty };
}

export function expandFarmPlots(
  roomCode: string,
  role: CharacterRole
): { ok: boolean; error?: string; newCount?: number } {
  const room = db.prepare('SELECT shared_fund, farm_plot_count FROM rooms WHERE code = ?').get(roomCode) as
    | { shared_fund: number; farm_plot_count?: number }
    | undefined;
  const current = Number(room?.farm_plot_count || 6);
  if (current >= 12) return { ok: false, error: 'Nông trại đã mở tối đa 12 ô đất rồi!' };

  const cost = current === 6 ? 250000 : 450000;
  if (!room || room.shared_fund < cost) {
    return { ok: false, error: `Quỹ chung cần ${cost.toLocaleString('vi-VN')}đ để mở thêm 3 ô đất!` };
  }

  const nextCount = Math.min(12, current + 3);
  db.prepare('UPDATE rooms SET shared_fund = shared_fund - ?, farm_plot_count = ? WHERE code = ?').run(
    cost,
    nextCount,
    roomCode
  );
  const player = db
    .prepare('SELECT display_name FROM players WHERE room_code = ? AND role = ?')
    .get(roomCode, role) as { display_name: string } | undefined;

  addChatMessage(
    roomCode,
    role,
    player?.display_name || (role === 'male' ? 'Anh Nam' : 'Chị Nữ'),
    `đã mở rộng nông trại lên ${nextCount} ô đất (-${cost.toLocaleString('vi-VN')}đ Quỹ chung) 🌾`,
    'fund'
  );
  return { ok: true, newCount: nextCount };
}

export function buyAnimalPen(
  roomCode: string,
  animalType: 'chicken' | 'cow' | 'sheep',
  role: CharacterRole
): { ok: boolean; error?: string; name?: string } {
  const def = ANIMAL_DEFS[animalType];
  if (!def) return { ok: false, error: 'Gia súc không hợp lệ.' };

  const existing = db
    .prepare('SELECT owned FROM farm_animals WHERE room_code = ? AND animal_type = ?')
    .get(roomCode, animalType) as { owned: number } | undefined;
  if (Number(existing?.owned || 0) === 1) return { ok: false, error: 'Bạn đã có chuồng này rồi!' };

  const room = db.prepare('SELECT shared_fund FROM rooms WHERE code = ?').get(roomCode) as
    | { shared_fund: number }
    | undefined;
  if (!room || room.shared_fund < def.unlockCost) {
    return { ok: false, error: `Quỹ chung cần ${def.unlockCost.toLocaleString('vi-VN')}đ để xây ${def.name}!` };
  }

  db.prepare('UPDATE rooms SET shared_fund = shared_fund - ? WHERE code = ?').run(def.unlockCost, roomCode);
  db.prepare(
    'INSERT OR REPLACE INTO farm_animals (room_code, animal_type, owned, fed_at, ready_at) VALUES (?, ?, 1, 0, 0)'
  ).run(roomCode, animalType);

  const player = db
    .prepare('SELECT display_name FROM players WHERE room_code = ? AND role = ?')
    .get(roomCode, role) as { display_name: string } | undefined;
  addChatMessage(
    roomCode,
    role,
    player?.display_name || (role === 'male' ? 'Anh Nam' : 'Chị Nữ'),
    `đã xây ${def.name} trên nông trại (-${def.unlockCost.toLocaleString('vi-VN')}đ Quỹ chung) 🐄🐔`,
    'fund'
  );

  return { ok: true, name: def.name };
}

export function feedAnimal(
  roomCode: string,
  animalType: 'chicken' | 'cow' | 'sheep'
): { ok: boolean; error?: string; message?: string } {
  const def = ANIMAL_DEFS[animalType];
  if (!def) return { ok: false, error: 'Gia súc không hợp lệ.' };

  const row = db
    .prepare('SELECT * FROM farm_animals WHERE room_code = ? AND animal_type = ?')
    .get(roomCode, animalType) as { owned: number; fed_at: number; ready_at: number } | undefined;
  if (!row || Number(row.owned) !== 1) return { ok: false, error: 'Chưa xây chuồng gia súc này!' };
  if (Number(row.fed_at) > 0) return { ok: false, error: 'Gia súc đã ăn no và đang tạo sản phẩm rồi!' };

  // Ưu tiên lấy 1 nông sản từ kho (giống Hay Day!), nếu kho chưa có thì cho mua cám nhanh từ Quỹ chung
  const cropInBarn = db
    .prepare('SELECT quantity FROM farm_barn WHERE room_code = ? AND produce_id = ?')
    .get(roomCode, def.feedCropId) as { quantity: number } | undefined;

  let feedSourceText = '';
  if (cropInBarn && cropInBarn.quantity >= 1) {
    db.prepare('UPDATE farm_barn SET quantity = quantity - 1 WHERE room_code = ? AND produce_id = ?').run(
      roomCode,
      def.feedCropId
    );
    feedSourceText = `dùng 1 ${CROP_DEFS[def.feedCropId].name} trong kho`;
  } else {
    const room = db.prepare('SELECT shared_fund FROM rooms WHERE code = ?').get(roomCode) as
      | { shared_fund: number }
      | undefined;
    if (!room || room.shared_fund < def.feedCashFallback) {
      return {
        ok: false,
        error: `Cần 1 ${CROP_DEFS[def.feedCropId].name} trong kho (hoặc ${def.feedCashFallback.toLocaleString('vi-VN')}đ mua cám)!`,
      };
    }
    db.prepare('UPDATE rooms SET shared_fund = shared_fund - ? WHERE code = ?').run(
      def.feedCashFallback,
      roomCode
    );
    feedSourceText = `mua cám ${def.feedCashFallback.toLocaleString('vi-VN')}đ`;
  }

  const now = Date.now();
  const readyAt = now + def.produceSeconds * 1000;
  db.prepare('UPDATE farm_animals SET fed_at = ?, ready_at = ? WHERE room_code = ? AND animal_type = ?').run(
    now,
    readyAt,
    roomCode,
    animalType
  );

  return {
    ok: true,
    message: `Đã cho ${def.name} ăn (${feedSourceText}) -> thu ${def.produceName} sau ${Math.round(def.produceSeconds / 60)} phút!`,
  };
}

export function collectAnimalProduce(
  roomCode: string,
  animalType: 'chicken' | 'cow' | 'sheep'
): { ok: boolean; error?: string; produceName?: string; yieldQty?: number } {
  const def = ANIMAL_DEFS[animalType];
  if (!def) return { ok: false, error: 'Gia súc không hợp lệ.' };

  const row = db
    .prepare('SELECT * FROM farm_animals WHERE room_code = ? AND animal_type = ?')
    .get(roomCode, animalType) as { owned: number; fed_at: number; ready_at: number } | undefined;
  if (!row || Number(row.owned) !== 1 || Number(row.fed_at) === 0) {
    return { ok: false, error: 'Chưa có sản phẩm để thu hoạch!' };
  }
  if (Date.now() < Number(row.ready_at)) {
    const leftSec = Math.ceil((Number(row.ready_at) - Date.now()) / 1000);
    return { ok: false, error: `Chưa xong! Chờ thêm ${leftSec}s nữa nhé.` };
  }

  db.prepare('UPDATE farm_animals SET fed_at = 0, ready_at = 0 WHERE room_code = ? AND animal_type = ?').run(
    roomCode,
    animalType
  );
  const unitCost = Math.round(def.feedCashFallback / def.yieldQty);
  addBarnItem(roomCode, def.produceId, def.yieldQty, unitCost);
  return { ok: true, produceName: def.produceName, yieldQty: def.yieldQty };
}

export function sellFarmProduce(
  roomCode: string,
  produceId: string,
  quantity: number,
  role: CharacterRole
): { ok: boolean; error?: string; proceeds?: number; pnl?: number; ratePct?: number } {
  const row = db
    .prepare('SELECT quantity, avg_cost FROM farm_barn WHERE room_code = ? AND produce_id = ?')
    .get(roomCode, produceId) as { quantity: number; avg_cost: number } | undefined;

  const qty = Math.max(1, Math.floor(quantity));
  if (!row || row.quantity < qty) return { ok: false, error: 'Kho nông sản không đủ số lượng!' };

  const rates = getOrRefreshFarmRates(roomCode, false);
  const market = rates[produceId];
  if (!market) return { ok: false, error: 'Nông sản không có trên sàn tỉ giá.' };

  const proceeds = market.price * qty;
  const pnl = proceeds - row.avg_cost * qty;

  db.prepare('UPDATE farm_barn SET quantity = quantity - ? WHERE room_code = ? AND produce_id = ?').run(
    qty,
    roomCode,
    produceId
  );
  db.prepare('UPDATE rooms SET shared_fund = shared_fund + ? WHERE code = ?').run(proceeds, roomCode);

  const player = db
    .prepare('SELECT display_name FROM players WHERE room_code = ? AND role = ?')
    .get(roomCode, role) as { display_name: string } | undefined;
  const itemName = ALL_PRODUCE_META[produceId]?.name || produceId;

  addChatMessage(
    roomCode,
    role,
    player?.display_name || (role === 'male' ? 'Anh Nam' : 'Chị Nữ'),
    `đã bán ${qty} ${itemName} ở Chợ Nông Sản (${market.ratePct >= 0 ? '+' : ''}${market.ratePct}%) thu về +${proceeds.toLocaleString('vi-VN')}đ! 🌾💸`,
    'fund'
  );

  return { ok: true, proceeds, pnl, ratePct: market.ratePct };
}

/**
 * Chế biến Nông sản thành Đặc Sản Cao Cấp giá x2.5 - x3 (liên kết chuồng + ruộng)
 */
export function craftFarmProduct(
  roomCode: string,
  recipeId: string,
  role: CharacterRole
): { ok: boolean; error?: string; productName?: string } {
  const recipe = CRAFT_RECIPES[recipeId];
  if (!recipe) return { ok: false, error: 'Công thức chế biến không tồn tại.' };

  // Kiểm tra đủ nguyên liệu trong kho nông sản
  let totalIngredientCost = 0;
  for (const ing of recipe.ingredients) {
    const row = db
      .prepare('SELECT quantity, avg_cost FROM farm_barn WHERE room_code = ? AND produce_id = ?')
      .get(roomCode, ing.produceId) as { quantity: number; avg_cost: number } | undefined;
    if (!row || Number(row.quantity) < ing.qty) {
      const ingName = ALL_PRODUCE_META[ing.produceId]?.name || ing.produceId;
      return { ok: false, error: `Thiếu nguyên liệu: cần ${ing.qty} ${ingName}!` };
    }
    totalIngredientCost += Number(row.avg_cost) * ing.qty;
  }

  // Trừ nguyên liệu & cộng thành phẩm vào kho
  for (const ing of recipe.ingredients) {
    db.prepare('UPDATE farm_barn SET quantity = quantity - ? WHERE room_code = ? AND produce_id = ?').run(
      ing.qty,
      roomCode,
      ing.produceId
    );
  }
  addBarnItem(roomCode, recipe.id, 1, Math.max(10000, totalIngredientCost));

  const player = db
    .prepare('SELECT display_name FROM players WHERE room_code = ? AND role = ?')
    .get(roomCode, role) as { display_name: string } | undefined;
  addChatMessage(
    roomCode,
    role,
    player?.display_name || (role === 'male' ? 'Anh Nam' : 'Chị Nữ'),
    `vừa chế biến thành công +1 ${recipe.name} trong Bếp Nông Trại! 🍰✨`,
    'system'
  );

  return { ok: true, productName: recipe.name };
}
