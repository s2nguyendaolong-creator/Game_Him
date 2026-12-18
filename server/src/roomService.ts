import crypto from 'node:crypto';
import { DEFAULT_HOUSE_CODE, scheduleCloudSave } from './cloudSaveService.js';
import { db } from './db.js';
import {
  ENERGY_REGEN_MS,
  PLAYER_INJURY_HEAL_COST,
  syncPlayersDailyAndEnergy,
} from './jobService.js';
import { getFarmRateHistory, getFarmState, getOrCreateTruckOrder } from './farmService.js';
import { getCoopProgress } from './coopService.js';
import { getDailyQuestsState } from './dailyQuestService.js';
import { getCoupleLevelState, getRoomUpgrades } from './upgradeService.js';
import {
  getOrRefreshMarketPrices,
  getShopCustomers,
  getShopInventoryWithMarket,
} from './mainShopService.js';
import {
  calcVetCost,
  checkAndSpawnLuckyEvent,
  computeRoomPetBuffs,
  syncPetsDecay,
} from './petService.js';
import type {
  AvatarOutfit,
  CharacterRole,
  ChatMessage,
  MainShopModel,
  PetAccessoryId,
  PetHealthStatus,
  PetId,
  PetState,
  PlayerState,
  RenovationSlotId,
  RoomRenovationState,
  RoomState,
  SavedRoomLayout,
} from '../../shared/types.js';

export const DEFAULT_OUTFITS: Record<CharacterRole, AvatarOutfit> = {
  male: {
    body: 'basics_body1',
    eyes: 'basics_eyes1',
    eyelashes: 'basics_eyelashes3',
    eyebrow: 'basics_eyebrow1',
    mouth: 'basics_mouth2',
    hair: 'basics_hairE_1',
    top: 'basics_top1',
    bottom: 'basics_bottom1',
    shoes: 'basics_shoes1',
  },
  female: {
    body: 'basics_body1',
    eyes: 'basics_eyes2',
    eyelashes: 'basics_eyelashes1',
    eyebrow: 'basics_eyebrow2',
    mouth: 'basics_mouth2',
    hair: 'basics_hairA_2',
    top: 'basics_topB_1',
    bottom: 'basics_bottomB_1',
    shoes: 'basics_shoes2',
  },
};

function parseOutfit(raw: unknown, role: CharacterRole): AvatarOutfit {
  const fallback = DEFAULT_OUTFITS[role];
  if (typeof raw !== 'string' || !raw || raw === '{}') return { ...fallback };
  try {
    const parsed = JSON.parse(raw) as Partial<AvatarOutfit>;
    // Nếu là dữ liệu cũ trước khi dùng BASICSBODY thì tự chuyển về mặc định BASICSBODY
    if (!parsed.body || !parsed.body.startsWith('basics_')) {
      return { ...fallback };
    }
    return {
      ...fallback,
      ...parsed,
    };
  } catch {
    return { ...fallback };
  }
}

const TWELVE_HOURS_MS = 12 * 60 * 60 * 1000;
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generateRoomCode(): string {
  for (let attempt = 0; attempt < 20; attempt++) {
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += CODE_ALPHABET[crypto.randomInt(0, CODE_ALPHABET.length)];
    }
    const existing = db.prepare('SELECT code FROM rooms WHERE code = ?').get(code);
    if (!existing) return code;
  }
  return crypto.randomBytes(3).toString('hex').toUpperCase();
}

function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createRoom(
  houseName: string | undefined,
  creatorRole: CharacterRole,
  creatorDisplayName?: string,
  forcedCode?: string
): string {
  const code = forcedCode ? forcedCode.toUpperCase() : generateRoomCode();
  const now = Date.now();
  const today = getTodayDateKey();
  const cleanHouseName = (houseName || 'Nhà của Hĩm Xí').trim().slice(0, 32) || 'Nhà của Hĩm Xí';

  const maleName =
    creatorRole === 'male' && creatorDisplayName?.trim()
      ? creatorDisplayName.trim().slice(0, 18)
      : 'Anh Nam';
  const femaleName =
    creatorRole === 'female' && creatorDisplayName?.trim()
      ? creatorDisplayName.trim().slice(0, 18)
      : 'Chị Nữ';

  db.prepare(
    `INSERT INTO rooms (code, house_name, shared_fund, house_level, next_lucky_event_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(code, cleanHouseName, 1000000, 1, now + TWELVE_HOURS_MS, now);

  const insertPlayer = db.prepare(
    `INSERT INTO players (
      room_code, role, display_name, wallet, energy, max_energy,
      daily_regular_jobs_done, daily_mystery_jobs_done, mystery_jobs_unlocked,
      last_job_reset_date, pos_x, pos_y, facing, mood, outfit_json, last_active_at
    ) VALUES (?, ?, ?, ?, ?, ?, 0, 0, 0, ?, ?, ?, ?, 'happy', ?, ?)`
  );

  insertPlayer.run(
    code,
    'male',
    maleName,
    500000,
    100,
    100,
    today,
    30,
    56,
    'right',
    JSON.stringify(DEFAULT_OUTFITS.male),
    now
  );
  insertPlayer.run(
    code,
    'female',
    femaleName,
    500000,
    100,
    100,
    today,
    70,
    56,
    'left',
    JSON.stringify(DEFAULT_OUTFITS.female),
    now
  );

  const insertPet = db.prepare(
    `INSERT INTO pets (
      room_code, pet_id, name, breed, hunger, fun, hygiene,
      social_bond, health_status, sick_count, play_invite_by, play_invite_expires_at,
      pos_x, pos_y, facing, action, last_updated_at
    ) VALUES (?, ?, ?, ?, 88, 90, 92, 100, 'healthy', 0, NULL, 0, ?, ?, ?, 'idle', ?)`
  );

  insertPet.run(code, 'him', 'Hĩm', 'corgi', 36, 76, 'right', now);
  insertPet.run(code, 'xi', 'Xí', 'black_teacup_poodle', 62, 78, 'left', now);
  insertPet.run(code, 'sau', 'Sâu', 'himalayan_british_longhair', 24, 68, 'right', now);
  insertPet.run(code, 'tet', 'Tẹt', 'black_grey_persian', 74, 70, 'left', now);

  // Level 0 khởi đầu là căn nhà trống hoàn toàn — người chơi tự tích lũy mua & bài trí từng món nội thất!
  addChatMessage(
    code,
    'system',
    'Hệ thống',
    `Chào mừng đến với ${cleanHouseName}! Hĩm (Corgi) và Xí (Poodle Teacup đen) đang vẫy đuôi chờ hai bạn đó 🐾`,
    'system'
  );

  return code;
}

/**
 * Đảm bảo luôn có sẵn 1 căn nhà chung duy nhất cho 2 người chơi (không cần mã phòng)
 */
export function ensureDefaultHouse(): string {
  if (!roomExists(DEFAULT_HOUSE_CODE)) {
    createRoom('Nhà của Hĩm Xí', 'male', 'Anh Nam', DEFAULT_HOUSE_CODE);
    scheduleCloudSave(DEFAULT_HOUSE_CODE);
  }
  return DEFAULT_HOUSE_CODE;
}

export function roomExists(roomCode: string): boolean {
  const row = db.prepare('SELECT code FROM rooms WHERE code = ?').get(roomCode.toUpperCase());
  return Boolean(row);
}

export function updatePlayerDisplayName(
  roomCode: string,
  role: CharacterRole,
  displayName?: string
): void {
  const clean = displayName?.trim().slice(0, 18);
  if (!clean) return;
  db.prepare('UPDATE players SET display_name = ?, last_active_at = ? WHERE room_code = ? AND role = ?').run(
    clean,
    Date.now(),
    roomCode,
    role
  );
}

export function updatePlayerOutfit(
  roomCode: string,
  role: CharacterRole,
  partial: Partial<AvatarOutfit>
): AvatarOutfit {
  const row = db
    .prepare('SELECT outfit_json FROM players WHERE room_code = ? AND role = ?')
    .get(roomCode, role) as { outfit_json?: string } | undefined;
  const current = parseOutfit(row?.outfit_json, role);
  const next: AvatarOutfit = {
    ...current,
    ...partial,
  };
  if (next.themeSet === '') delete next.themeSet;
  if (next.hat === '') delete next.hat;
  if (next.prop === '') delete next.prop;
  db.prepare(
    'UPDATE players SET outfit_json = ?, last_active_at = ? WHERE room_code = ? AND role = ?'
  ).run(JSON.stringify(next), Date.now(), roomCode, role);
  return next;
}

/**
 * Mua & mở khóa trang phục chủ đề trong Shop Thời Trang bằng Ví riêng hoặc Quỹ chung
 */
export function buyFashionItem(
  roomCode: string,
  role: CharacterRole,
  itemId: string,
  slot: 'themeSet' | 'hat' | 'prop',
  price: number,
  itemName: string,
  payFrom: 'wallet' | 'shared'
): { ok: boolean; error?: string; outfit?: AvatarOutfit } {
  const safePrice = Math.max(0, Math.floor(price));
  const player = db
    .prepare('SELECT display_name, wallet, outfit_json FROM players WHERE room_code = ? AND role = ?')
    .get(roomCode, role) as { display_name: string; wallet: number; outfit_json?: string } | undefined;
  if (!player) return { ok: false, error: 'Không tìm thấy nhân vật.' };

  const current = parseOutfit(player.outfit_json, role);
  const owned = new Set(current.ownedItems || []);
  if (owned.has(itemId)) {
    const equipped = updatePlayerOutfit(roomCode, role, { [slot]: itemId });
    return { ok: true, outfit: equipped };
  }

  if (payFrom === 'shared') {
    const room = db.prepare('SELECT shared_fund FROM rooms WHERE code = ?').get(roomCode) as
      | { shared_fund: number }
      | undefined;
    if (!room || room.shared_fund < safePrice) {
      return { ok: false, error: 'Quỹ chung chưa đủ tiền mua món thời trang này!' };
    }
    db.prepare('UPDATE rooms SET shared_fund = shared_fund - ? WHERE code = ?').run(safePrice, roomCode);
  } else {
    if (player.wallet < safePrice) {
      return { ok: false, error: 'Ví riêng chưa đủ tiền! Hãy đổi sang Quỹ chung hoặc đi làm kiếm thêm nhé.' };
    }
    db.prepare('UPDATE players SET wallet = wallet - ? WHERE room_code = ? AND role = ?').run(
      safePrice,
      roomCode,
      role
    );
  }

  owned.add(itemId);
  const next: AvatarOutfit = {
    ...current,
    [slot]: itemId,
    ownedItems: Array.from(owned),
  };
  db.prepare(
    'UPDATE players SET outfit_json = ?, last_active_at = ? WHERE room_code = ? AND role = ?'
  ).run(JSON.stringify(next), Date.now(), roomCode, role);

  addChatMessage(
    roomCode,
    role,
    player.display_name,
    `vừa sắm "${itemName}" (${(safePrice / 1000).toFixed(0)}k) trong Shop Thời Trang! 🛍️✨`,
    'system'
  );

  return { ok: true, outfit: next };
}

export function updatePlayerPosition(
  roomCode: string,
  role: CharacterRole,
  x: number,
  y: number
): { x: number; y: number; facing: 'left' | 'right' } {
  const clampedX = Math.max(10, Math.min(90, x));
  const clampedY = Math.max(30, Math.min(88, y));
  const prev = db
    .prepare('SELECT pos_x FROM players WHERE room_code = ? AND role = ?')
    .get(roomCode, role) as { pos_x: number } | undefined;

  const facing: 'left' | 'right' = prev && clampedX < prev.pos_x ? 'left' : 'right';

  db.prepare(
    'UPDATE players SET pos_x = ?, pos_y = ?, facing = ?, last_active_at = ? WHERE room_code = ? AND role = ?'
  ).run(clampedX, clampedY, facing, Date.now(), roomCode, role);

  return { x: clampedX, y: clampedY, facing };
}

/**
 * Đảm bảo mọi phòng (kể cả phòng cũ nâng cấp từ v1/v2/v3) đều có đủ 4 bé: Hĩm, Xí, Sâu, Tẹt.
 * Dùng INSERT OR IGNORE nên TUYỆT ĐỐI KHÔNG ghi đè chỉ số Hĩm & Xí đã nuôi!
 */
export function ensureFourPetsExist(roomCode: string): void {
  const now = Date.now();
  const insertIgnore = db.prepare(`
    INSERT OR IGNORE INTO pets (room_code, pet_id, name, breed, pos_x, pos_y, facing, action, last_updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertIgnore.run(roomCode, 'him', 'Hĩm', 'corgi', 36, 76, 'right', 'idle', now);
  insertIgnore.run(roomCode, 'xi', 'Xí', 'black_teacup_poodle', 62, 78, 'left', 'idle', now);
  insertIgnore.run(roomCode, 'sau', 'Sâu', 'himalayan_british_longhair', 24, 68, 'right', 'zoomies', now);
  insertIgnore.run(roomCode, 'tet', 'Tẹt', 'black_grey_persian', 74, 70, 'left', 'play_yarn', now);
}

function mapPetRow(r: Record<string, unknown>): PetState {
  const sickCount = Number(r.sick_count || 0);
  const petId = r.pet_id as PetId;
  const defaultAcc: Record<PetId, PetAccessoryId> = {
    him: 'bell',
    xi: 'bow',
    sau: 'scarf',
    tet: 'crown',
  };
  return {
    id: petId,
    name: String(r.name),
    breed: r.breed as PetState['breed'],
    hunger: Number(r.hunger),
    fun: Number(r.fun),
    hygiene: Number(r.hygiene),
    socialBond: Number(r.social_bond ?? 100),
    healthStatus: String(r.health_status || 'healthy') as PetHealthStatus,
    sickCount,
    nextVetCost: calcVetCost(sickCount),
    playInviteBy: (r.play_invite_by as CharacterRole | null) || null,
    playInviteExpiresAt: Number(r.play_invite_expires_at || 0),
    accessory: ((String(r.accessory || '') || defaultAcc[petId] || 'none') as PetAccessoryId),
    pos: { x: Number(r.pos_x), y: Number(r.pos_y) },
    facing: r.facing as 'left' | 'right',
    action: r.action as PetState['action'],
    lastUpdatedAt: Number(r.last_updated_at),
  };
}

export function patPet(roomCode: string, petId: PetId): PetState | null {
  const row = db
    .prepare('SELECT * FROM pets WHERE room_code = ? AND pet_id = ?')
    .get(roomCode, petId) as Record<string, unknown> | undefined;
  if (!row) return null;

  const nextFun = Math.min(100, Number(row.fun) + 3);
  const now = Date.now();
  db.prepare(
    `UPDATE pets SET fun = ?, action = 'happy', last_updated_at = ? WHERE room_code = ? AND pet_id = ?`
  ).run(nextFun, now, roomCode, petId);

  return mapPetRow({ ...row, fun: nextFun, action: 'happy', last_updated_at: now });
}

export function wanderPets(
  roomCode: string
): { him: PetState; xi: PetState; sau: PetState; tet: PetState } | null {
  ensureFourPetsExist(roomCode);
  const rows = db
    .prepare('SELECT * FROM pets WHERE room_code = ?')
    .all(roomCode) as Record<string, unknown>[];
  if (rows.length < 4) return null;

  const now = Date.now();
  const result: Partial<Record<PetId, PetState>> = {};
  const catActions: PetState['action'][] = ['zoomies', 'play_yarn', 'mischief', 'walk', 'sleep'];

  for (const row of rows) {
    const petId = row.pet_id as PetId;
    const isCat = petId === 'sau' || petId === 'tet';
    const prevX = Number(row.pos_x);
    const prevY = Number(row.pos_y);

    // Mèo Sâu & Tẹt chạy zoomies nghịch ngợm rộng & nhanh khắp sàn nhà hơn!
    const spreadX = isCat ? 38 : 20;
    const spreadY = isCat ? 24 : 14;
    const deltaX = (Math.random() - 0.5) * spreadX;
    const deltaY = (Math.random() - 0.5) * spreadY;
    const nextX = isCat
      ? Math.max(14, Math.min(86, prevX + deltaX))
      : Math.max(26, Math.min(74, prevX + deltaX));
    const nextY = isCat
      ? Math.max(46, Math.min(89, prevY + deltaY))
      : Math.max(54, Math.min(86, prevY + deltaY));
    const facing: 'left' | 'right' = nextX < prevX ? 'left' : 'right';
    const action: PetState['action'] = isCat
      ? catActions[Math.floor(Math.random() * catActions.length)]
      : Math.random() > 0.35
        ? 'walk'
        : 'idle';

    db.prepare(
      'UPDATE pets SET pos_x = ?, pos_y = ?, facing = ?, action = ? WHERE room_code = ? AND pet_id = ?'
    ).run(nextX, nextY, facing, action, roomCode, petId);

    result[petId] = mapPetRow({
      ...row,
      pos_x: nextX,
      pos_y: nextY,
      facing,
      action,
      last_updated_at: Number(row.last_updated_at || now),
    });
  }

  return { him: result.him!, xi: result.xi!, sau: result.sau!, tet: result.tet! };
}

export const HOUSE_EXPANSIONS = [
  { level: 1, name: 'Phòng Khách Ấm Cúng', cost: 0 },
  { level: 2, name: 'Khu Bếp & Bàn Ăn Pastel', cost: 500000 },
  { level: 3, name: 'Góc Sân Chơi & Spa Hĩm Xí', cost: 1200000 },
  { level: 4, name: 'Vườn Ban Công & Góc Thư Giãn', cost: 2500000 },
] as const;

export function expandHouse(
  roomCode: string,
  role: CharacterRole
): { ok: boolean; error?: string; newLevel?: number; areaName?: string } {
  const room = db
    .prepare('SELECT shared_fund, house_level FROM rooms WHERE code = ?')
    .get(roomCode) as { shared_fund: number; house_level: number } | undefined;
  if (!room) return { ok: false, error: 'Không tìm thấy phòng' };

  const nextLevel = room.house_level + 1;
  const plan = HOUSE_EXPANSIONS.find((e) => e.level === nextLevel);
  if (!plan) return { ok: false, error: 'Ngôi nhà đã mở rộng tối đa rồi!' };

  if (room.shared_fund < plan.cost) {
    return {
      ok: false,
      error: `Quỹ chung cần ${plan.cost.toLocaleString('vi-VN')}đ (hiện có ${room.shared_fund.toLocaleString('vi-VN')}đ)`,
    };
  }

  const player = db
    .prepare('SELECT display_name FROM players WHERE room_code = ? AND role = ?')
    .get(roomCode, role) as { display_name: string } | undefined;

  db.prepare('UPDATE rooms SET shared_fund = shared_fund - ?, house_level = ? WHERE code = ?').run(
    plan.cost,
    nextLevel,
    roomCode
  );

  addChatMessage(
    roomCode,
    role,
    player?.display_name || (role === 'male' ? 'Anh Nam' : 'Chị Nữ'),
    `đã mở rộng không gian nhà: ${plan.name} (-${plan.cost.toLocaleString('vi-VN')}đ Quỹ chung) 🏡✨`,
    'fund'
  );

  return { ok: true, newLevel: nextLevel, areaName: plan.name };
}

export const FURNITURE_PRICES: Record<string, { name: string; price: number }> = {
  // 10 Base nội thất bóc tách từ nền gốc (để bắt đầu từ sàn nhà trống Level 0 & phát triển Skin!)
  sofa_base: { name: 'Ghế Sofa 3 Chỗ (Base)', price: 280000 },
  round_rug_base: { name: 'Thảm Tròn Phòng Khách (Base)', price: 140000 },
  pet_bed_base: { name: 'Ổ Nệm & Bát Ăn Hĩm Xí (Base)', price: 160000 },
  wall_clock_base: { name: 'Đồng Hồ Treo Tường (Base)', price: 90000 },
  wall_art_base: { name: 'Bộ Tranh Pastel Treo Tường (Base)', price: 110000 },
  wall_shelf_base: { name: 'Kệ Sách Treo Tường (Base)', price: 130000 },
  fridge_base: { name: 'Tủ Lạnh Pastel (Base)', price: 320000 },
  kitchen_counter_base: { name: 'Kệ Bếp Gỗ & Ấm Đun (Base)', price: 350000 },
  dining_table_base: { name: 'Bàn Ăn 2 Người (Base)', price: 240000 },
  pet_spa_base: { name: 'Bồn Tắm Pet Spa Bong Bóng (Base)', price: 290000 },
  // 14 Base nội thất trang trí theo Bộ Set
  plush_rug: { name: 'Thảm Mây Tròn Pastel', price: 180000 },
  cat_tree: { name: 'Cầu Trượt Mini Hĩm Xí', price: 260000 },
  bookshelf: { name: 'Kệ Sách Gỗ Ấm', price: 320000 },
  tea_table: { name: 'Bàn Trà Đạo', price: 240000 },
  fiddle_plant: { name: 'Chậu Cây Bàng Singapore', price: 150000 },
  cozy_lamp: { name: 'Đèn Sàn Ánh Nắng', price: 210000 },
  rattan_chair: { name: 'Ghế Mây Thư Giãn', price: 380000 },
  music_box: { name: 'Máy Đĩa Than Cổ Điển', price: 450000 },
  full_mirror: { name: 'Gương Toàn Thân Viền Gỗ', price: 290000 },
  tatami_mat: { name: 'Chiếu Tatami & Đệm Ngồi', price: 270000 },
  pet_house_vip: { name: 'Biệt Thự Gỗ 2 Tầng Hĩm Xí', price: 420000 },
  auto_feeder: { name: 'Khay Ăn Thông Minh', price: 340000 },
  mini_xmas_tree: { name: 'Cây Thông Noel Lấp Lánh', price: 360000 },
  peach_blossom: { name: 'Chậu Hoa Đào Ngày Tết', price: 390000 },
};

export function buyAndPlaceFurniture(
  roomCode: string,
  furnitureId: string,
  x: number,
  y: number,
  role: CharacterRole
): { ok: boolean; error?: string; placementId?: string } {
  const def = FURNITURE_PRICES[furnitureId];
  if (!def) return { ok: false, error: 'Món nội thất không tồn tại.' };

  const room = db.prepare('SELECT shared_fund, house_level FROM rooms WHERE code = ?').get(roomCode) as
    | { shared_fund: number; house_level: number }
    | undefined;
  if (!room) return { ok: false, error: 'Không tìm thấy phòng.' };

  const maxSlots = room.house_level === 1 ? 8 : room.house_level === 2 ? 14 : room.house_level === 3 ? 20 : 28;
  const countRow = db
    .prepare('SELECT COUNT(*) as c FROM furniture_placements WHERE room_code = ?')
    .get(roomCode) as { c: number };
  if (Number(countRow?.c || 0) >= maxSlots) {
    return {
      ok: false,
      error: `Nhà Cấp ${room.house_level} đã đầy ${maxSlots} ô trang trí! Hãy Mở Rộng Nhà để đặt thêm nhé.`,
    };
  }

  if (room.shared_fund < def.price) {
    return { ok: false, error: `Quỹ chung cần ${def.price.toLocaleString('vi-VN')}đ để mua ${def.name}!` };
  }

  const clampedX = Math.max(5, Math.min(95, x));
  const clampedY = Math.max(12, Math.min(92, y));
  const placementId = crypto.randomUUID();

  db.prepare('UPDATE rooms SET shared_fund = shared_fund - ? WHERE code = ?').run(def.price, roomCode);
  db.prepare(
    'INSERT INTO furniture_placements (id, room_code, furniture_id, x, y, skin_id) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(placementId, roomCode, furnitureId, clampedX, clampedY, 'default');

  const player = db
    .prepare('SELECT display_name FROM players WHERE room_code = ? AND role = ?')
    .get(roomCode, role) as { display_name: string } | undefined;

  addChatMessage(
    roomCode,
    role,
    player?.display_name || (role === 'male' ? 'Anh Nam' : 'Chị Nữ'),
    `đã sắm ${def.name} trang trí cho ngôi nhà (-${def.price.toLocaleString('vi-VN')}đ Quỹ chung) 🛋️✨`,
    'fund'
  );

  return { ok: true, placementId };
}

export function moveFurniturePlacement(
  roomCode: string,
  placementId: string,
  x: number,
  y: number
): boolean {
  const clampedX = Math.max(5, Math.min(95, x));
  const clampedY = Math.max(12, Math.min(92, y));
  db.prepare('UPDATE furniture_placements SET x = ?, y = ? WHERE id = ? AND room_code = ?').run(
    clampedX,
    clampedY,
    placementId,
    roomCode
  );
  return true;
}

export function setFurnitureSkin(
  roomCode: string,
  placementId: string,
  skinId: string
): boolean {
  const cleanSkin = skinId.trim().slice(0, 32) || 'default';
  db.prepare('UPDATE furniture_placements SET skin_id = ? WHERE id = ? AND room_code = ?').run(
    cleanSkin,
    placementId,
    roomCode
  );
  return true;
}

export function setFurniturePinned(
  roomCode: string,
  placementId: string,
  pinned: boolean
): boolean {
  db.prepare('UPDATE furniture_placements SET pinned = ? WHERE id = ? AND room_code = ?').run(
    pinned ? 1 : 0,
    placementId,
    roomCode
  );
  return true;
}

export function transformFurniturePlacement(
  roomCode: string,
  placementId: string,
  scale?: number,
  flipX?: boolean
): boolean {
  const row = db
    .prepare('SELECT scale, flip_x FROM furniture_placements WHERE id = ? AND room_code = ?')
    .get(placementId, roomCode) as { scale?: number; flip_x?: number } | undefined;
  if (!row) return false;
  const nextScale =
    scale !== undefined ? Math.max(0.75, Math.min(1.35, Number(scale))) : Number(row.scale || 1);
  const nextFlip = flipX !== undefined ? (flipX ? 1 : 0) : Number(row.flip_x || 0);
  db.prepare('UPDATE furniture_placements SET scale = ?, flip_x = ? WHERE id = ? AND room_code = ?').run(
    nextScale,
    nextFlip,
    placementId,
    roomCode
  );
  return true;
}

export function updatePetAccessory(
  roomCode: string,
  petId: PetId,
  accessory: PetAccessoryId
): boolean {
  const valid: PetAccessoryId[] = ['none', 'bell', 'scarf', 'bow', 'crown', 'noel', 'tet_aodai'];
  if (!valid.includes(accessory)) return false;
  db.prepare('UPDATE pets SET accessory = ? WHERE room_code = ? AND pet_id = ?').run(
    accessory,
    roomCode,
    petId
  );
  return true;
}

export function removeFurniturePlacement(roomCode: string, placementId: string): boolean {
  db.prepare('DELETE FROM furniture_placements WHERE id = ? AND room_code = ?').run(
    placementId,
    roomCode
  );
  return true;
}

export function contributeToSharedFund(
  roomCode: string,
  role: CharacterRole,
  amount: number
): { ok: boolean; error?: string } {
  const cleanAmount = Math.floor(amount);
  if (cleanAmount <= 0) return { ok: false, error: 'Số tiền không hợp lệ' };

  const player = db
    .prepare('SELECT wallet, display_name FROM players WHERE room_code = ? AND role = ?')
    .get(roomCode, role) as { wallet: number; display_name: string } | undefined;

  if (!player) return { ok: false, error: 'Không tìm thấy nhân vật' };
  if (player.wallet < cleanAmount) return { ok: false, error: 'Ví riêng không đủ tiền' };

  db.prepare('UPDATE players SET wallet = wallet - ? WHERE room_code = ? AND role = ?').run(
    cleanAmount,
    roomCode,
    role
  );
  db.prepare('UPDATE rooms SET shared_fund = shared_fund + ? WHERE code = ?').run(
    cleanAmount,
    roomCode
  );

  addChatMessage(
    roomCode,
    role,
    player.display_name,
    `đã góp ${cleanAmount.toLocaleString('vi-VN')}đ vào Quỹ chung của nhà! 💰`,
    'fund'
  );

  return { ok: true };
}

export function addChatMessage(
  roomCode: string,
  senderRole: CharacterRole | 'system',
  senderName: string,
  text: string,
  type: ChatMessage['type'] = 'chat'
): ChatMessage {
  const msg: ChatMessage = {
    id: crypto.randomUUID(),
    senderRole,
    senderName,
    text: text.trim().slice(0, 140),
    type,
    createdAt: Date.now(),
  };

  db.prepare(
    `INSERT INTO chat_messages (id, room_code, sender_role, sender_name, text, type, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(msg.id, roomCode, msg.senderRole, msg.senderName, msg.text, msg.type, msg.createdAt);

  return msg;
}

const LIVING_SLOTS: RenovationSlotId[] = ['wall', 'floor', 'curtain', 'sofa', 'rug_table', 'pet_bed'];

const FURNITURE_SET_DEFS: Record<string, string[]> = {
  japan_warm: ['tea_table', 'bookshelf', 'rattan_chair', 'tatami_mat'],
  pastel_sweet: ['fiddle_plant', 'plush_rug', 'cozy_lamp', 'full_mirror'],
  pet_paradise: ['cat_tree', 'pet_house_vip', 'auto_feeder'],
  festival: ['music_box', 'mini_xmas_tree', 'peach_blossom'],
};

export function computeActiveFurnitureSets(furnitureIds: string[]): string[] {
  const owned = new Set(furnitureIds);
  const active: string[] = [];
  for (const [setId, req] of Object.entries(FURNITURE_SET_DEFS)) {
    if (req.every((id) => owned.has(id))) active.push(setId);
  }
  return active;
}

function parseRenovation(raw: unknown): RoomRenovationState {
  const empty: RoomRenovationState = {
    styles: {},
    ownedStyles: [],
    livingChestClaimed: false,
    savedLayouts: {},
  };
  if (typeof raw !== 'string' || !raw || raw === '{}') return empty;
  try {
    const parsed = JSON.parse(raw) as Partial<RoomRenovationState>;
    return {
      styles: parsed.styles && typeof parsed.styles === 'object' ? parsed.styles : {},
      ownedStyles: Array.isArray(parsed.ownedStyles) ? parsed.ownedStyles : [],
      livingChestClaimed: Boolean(parsed.livingChestClaimed),
      savedLayouts:
        parsed.savedLayouts && typeof parsed.savedLayouts === 'object' ? parsed.savedLayouts : {},
    };
  } catch {
    return empty;
  }
}

export function saveRoomLayoutPreset(
  roomCode: string,
  slotKey: string,
  name: string
): { ok: boolean; error?: string } {
  const row = db.prepare('SELECT room_styles_json FROM rooms WHERE code = ?').get(roomCode) as
    | { room_styles_json?: string }
    | undefined;
  if (!row) return { ok: false, error: 'Không tìm thấy nhà.' };

  const current = parseRenovation(row.room_styles_json);
  const furnitureRows = db
    .prepare('SELECT furniture_id, x, y, scale, flip_x FROM furniture_placements WHERE room_code = ?')
    .all(roomCode) as Record<string, unknown>[];

  const layout: SavedRoomLayout = {
    name: name.trim().slice(0, 20) || 'Layout đã lưu',
    styles: { ...current.styles },
    furniture: furnitureRows.map((f) => ({
      furnitureId: String(f.furniture_id),
      x: Number(f.x),
      y: Number(f.y),
      scale: Number(f.scale || 1),
      flipX: Number(f.flip_x || 0) === 1,
    })),
  };

  current.savedLayouts = { ...(current.savedLayouts || {}), [slotKey]: layout };
  db.prepare('UPDATE rooms SET room_styles_json = ? WHERE code = ?').run(
    JSON.stringify(current),
    roomCode
  );
  return { ok: true };
}

export function loadRoomLayoutPreset(
  roomCode: string,
  slotKey: string
): { ok: boolean; error?: string; name?: string } {
  const row = db.prepare('SELECT room_styles_json FROM rooms WHERE code = ?').get(roomCode) as
    | { room_styles_json?: string }
    | undefined;
  if (!row) return { ok: false, error: 'Không tìm thấy nhà.' };

  const current = parseRenovation(row.room_styles_json);
  const preset = current.savedLayouts?.[slotKey];
  if (!preset) return { ok: false, error: 'Ô Layout này chưa có bản lưu nào!' };

  // Khôi phục phong cách cải tạo (chỉ các mẫu đã sở hữu)
  const nextStyles: Partial<Record<RenovationSlotId, string>> = {};
  for (const [k, v] of Object.entries(preset.styles || {})) {
    if (!v || v === 'default' || current.ownedStyles.includes(`${k}:${v}`)) {
      nextStyles[k as RenovationSlotId] = v;
    }
  }
  current.styles = nextStyles;
  db.prepare('UPDATE rooms SET room_styles_json = ? WHERE code = ?').run(
    JSON.stringify(current),
    roomCode
  );

  // Sắp xếp lại vị trí / kích thước / hướng lật của các món đồ đang có trên sàn
  const existingRows = db
    .prepare('SELECT id, furniture_id FROM furniture_placements WHERE room_code = ?')
    .all(roomCode) as { id: string; furniture_id: string }[];
  const usedIds = new Set<string>();
  for (const target of preset.furniture || []) {
    const match = existingRows.find(
      (r) => r.furniture_id === target.furnitureId && !usedIds.has(r.id)
    );
    if (match) {
      usedIds.add(match.id);
      db.prepare(
        'UPDATE furniture_placements SET x = ?, y = ?, scale = ?, flip_x = ? WHERE id = ? AND room_code = ?'
      ).run(
        Math.max(8, Math.min(92, target.x)),
        Math.max(52, Math.min(86, target.y)),
        Math.max(0.75, Math.min(1.35, target.scale || 1)),
        target.flipX ? 1 : 0,
        match.id,
        roomCode
      );
    }
  }

  return { ok: true, name: preset.name };
}

export function applyRoomRenovation(
  roomCode: string,
  slotId: RenovationSlotId,
  styleId: string,
  price: number,
  label: string,
  role: CharacterRole
): { ok: boolean; error?: string; renovation?: RoomRenovationState } {
  const row = db
    .prepare('SELECT shared_fund, room_styles_json FROM rooms WHERE code = ?')
    .get(roomCode) as { shared_fund: number; room_styles_json?: string } | undefined;
  if (!row) return { ok: false, error: 'Không tìm thấy nhà.' };

  const current = parseRenovation(row.room_styles_json);
  const key = `${slotId}:${styleId}`;
  const isDefault = styleId === 'default';
  const alreadyOwned = isDefault || current.ownedStyles.includes(key);
  const safePrice = Math.max(0, Math.floor(price));

  if (!alreadyOwned) {
    if (row.shared_fund < safePrice) {
      return { ok: false, error: `Quỹ chung cần ${(safePrice / 1000).toFixed(0)}k để cải tạo mẫu này!` };
    }
    db.prepare('UPDATE rooms SET shared_fund = shared_fund - ? WHERE code = ?').run(safePrice, roomCode);
    current.ownedStyles.push(key);
  }

  current.styles[slotId] = styleId;
  db.prepare('UPDATE rooms SET room_styles_json = ? WHERE code = ?').run(
    JSON.stringify(current),
    roomCode
  );

  const player = db
    .prepare('SELECT display_name FROM players WHERE room_code = ? AND role = ?')
    .get(roomCode, role) as { display_name: string } | undefined;
  addChatMessage(
    roomCode,
    role,
    player?.display_name || (role === 'male' ? 'Anh Nam' : 'Chị Nữ'),
    alreadyOwned
      ? `vừa đổi phong cách phòng khách sang "${label}"! ✨`
      : `vừa cải tạo "${label}" (-${(safePrice / 1000).toFixed(0)}k Quỹ chung)! 🔨✨`,
    'system'
  );

  return { ok: true, renovation: current };
}

export function claimLivingRenovationChest(
  roomCode: string,
  role: CharacterRole
): { ok: boolean; error?: string; reward?: number } {
  const row = db
    .prepare('SELECT room_styles_json FROM rooms WHERE code = ?')
    .get(roomCode) as { room_styles_json?: string } | undefined;
  if (!row) return { ok: false, error: 'Không tìm thấy nhà.' };

  const current = parseRenovation(row.room_styles_json);
  if (current.livingChestClaimed) {
    return { ok: false, error: 'Hai bạn đã mở Rương Hoàn Thành Phòng Khách rồi!' };
  }

  const upgradedCount = LIVING_SLOTS.filter(
    (slot) => current.styles[slot] && current.styles[slot] !== 'default'
  ).length;
  if (upgradedCount < LIVING_SLOTS.length) {
    return {
      ok: false,
      error: `Cần cải tạo đủ ${LIVING_SLOTS.length}/${LIVING_SLOTS.length} mục Phòng Khách (hiện có ${upgradedCount}/6)!`,
    };
  }

  const reward = 500000;
  current.livingChestClaimed = true;
  db.prepare('UPDATE rooms SET shared_fund = shared_fund + ?, room_styles_json = ? WHERE code = ?').run(
    reward,
    JSON.stringify(current),
    roomCode
  );

  const player = db
    .prepare('SELECT display_name FROM players WHERE room_code = ? AND role = ?')
    .get(roomCode, role) as { display_name: string } | undefined;
  addChatMessage(
    roomCode,
    role,
    player?.display_name || (role === 'male' ? 'Anh Nam' : 'Chị Nữ'),
    `đã mở Rương Hoàn Thành Phòng Khách 6/6 và nhận thưởng +500.000đ vào Quỹ chung! 🎁🎉`,
    'fund'
  );

  return { ok: true, reward };
}

export function getRoomState(
  roomCode: string,
  onlineRoles: Set<CharacterRole>
): RoomState | null {
  const code = roomCode.toUpperCase();
  const room = db.prepare('SELECT * FROM rooms WHERE code = ?').get(code) as
    | Record<string, unknown>
    | undefined;
  if (!room) return null;

  const houseLevel = Number(room.house_level);
  // Đồng bộ hao hụt theo thời gian thực (42h Stress/Chán ăn/Ốm) & kiểm tra Sự kiện May Mắn 12h
  syncPetsDecay(code, houseLevel);
  const activeLucky = checkAndSpawnLuckyEvent(code, false);

  ensureFourPetsExist(code);
  const petRows = db
    .prepare('SELECT * FROM pets WHERE room_code = ?')
    .all(code) as Record<string, unknown>[];
  const pets: Partial<Record<PetId, PetState>> = {};
  for (const r of petRows) {
    const id = r.pet_id as PetId;
    pets[id] = mapPetRow(r);
  }

  const freshRoom = db.prepare('SELECT * FROM rooms WHERE code = ?').get(code) as Record<string, unknown>;
  const buffs = computeRoomPetBuffs(
    { him: pets.him!, xi: pets.xi!, sau: pets.sau, tet: pets.tet },
    houseLevel
  );
  // Đồng bộ hồi năng lượng 1 phút = +1 điểm TRƯỚC khi đọc players!
  syncPlayersDailyAndEnergy(code, houseLevel, buffs.luckScore);

  const playerRows = db
    .prepare('SELECT * FROM players WHERE room_code = ?')
    .all(code) as Record<string, unknown>[];

  const players: Partial<Record<CharacterRole, PlayerState>> = {};
  for (const r of playerRows) {
    const role = r.role as CharacterRole;
    const energy = Number(r.energy);
    const maxEnergy = Number(r.max_energy);
    const updatedAt = Number(r.energy_updated_at || Date.now());
    players[role] = {
      role,
      displayName: String(r.display_name),
      online: onlineRoles.has(role),
      wallet: Number(r.wallet),
      energy,
      maxEnergy,
      nextEnergyAt: energy < maxEnergy ? updatedAt + ENERGY_REGEN_MS : 0,
      dailyRegularJobsDone: Number(r.daily_regular_jobs_done),
      dailyMysteryJobsDone: Number(r.daily_mystery_jobs_done),
      mysteryJobsUnlocked: Number(r.mystery_jobs_unlocked),
      dailyCompletedJobIds: (() => {
        try {
          const arr = JSON.parse(String(r.daily_completed_jobs_json || '[]'));
          return Array.isArray(arr) ? arr.map(String) : [];
        } catch {
          return [];
        }
      })(),
      dailyRestCount: Number(r.daily_rest_count || 0),
      pos: { x: Number(r.pos_x), y: Number(r.pos_y) },
      facing: r.facing as 'left' | 'right',
      mood: r.mood as PlayerState['mood'],
      injured: Number(r.injured || 0) === 1,
      injuryHealCost: PLAYER_INJURY_HEAL_COST,
      outfit: parseOutfit(r.outfit_json, role),
      lastActiveAt: Number(r.last_active_at),
    };
  }

  const holdingRows = db
    .prepare('SELECT * FROM market_holdings WHERE room_code = ? AND quantity > 0')
    .all(code) as Record<string, unknown>[];

  const shopInventory = getShopInventoryWithMarket(code);
  const shopCustomers = getShopCustomers(code);
  const shopMarketPrices = getOrRefreshMarketPrices(code, false);
  const farmState = getFarmState(code);

  const businessRows = db
    .prepare('SELECT * FROM businesses WHERE room_code = ?')
    .all(code) as Record<string, unknown>[];

  const furnitureRows = db
    .prepare('SELECT * FROM furniture_placements WHERE room_code = ?')
    .all(code) as Record<string, unknown>[];

  const messageRows = db
    .prepare('SELECT * FROM chat_messages WHERE room_code = ? ORDER BY created_at DESC LIMIT 25')
    .all(code) as Record<string, unknown>[];

  const luckyRow = db
    .prepare('SELECT * FROM lucky_events WHERE room_code = ? AND claimed = 0 ORDER BY created_at DESC LIMIT 1')
    .get(code) as Record<string, unknown> | undefined;

  const activeFurnitureSets = computeActiveFurnitureSets(
    furnitureRows.map((f) => String(f.furniture_id))
  );
  const upgrades = getRoomUpgrades(code);
  const coupleLevel = getCoupleLevelState(code);
  const dailyQuests = getDailyQuestsState(code);
  const farmTruckOrder = getOrCreateTruckOrder(code);
  const farmRateHistory = getFarmRateHistory(code);
  // Buff thực tế từ Bộ Nội Thất Theo Set + Cây Nâng Cấp Tiện Nghi Hĩm Xí:
  const luckBonus =
    (activeFurnitureSets.includes('festival') ? 10 : 0) + (upgrades.pet_comfort - 1) * 4;

  return {
    code,
    houseName: String(freshRoom.house_name),
    sharedFund: Number(freshRoom.shared_fund),
    houseLevel,
    renovation: parseRenovation(freshRoom.room_styles_json),
    activeFurnitureSets,
    coupleLevel,
    dailyQuests,
    upgrades,
    farmTruckOrder,
    farmRateHistory,
    mainShopModel: (freshRoom.main_shop_model as MainShopModel | null) || null,
    shopInventory,
    shopCustomers,
    shopMarketPrices,
    ...farmState,
    antiTheftRate: buffs.antiTheftRate,
    luckScore: Math.min(100, buffs.luckScore + luckBonus),
    fourPetsBonusActive: buffs.fourPetsBonusActive,
    nextLuckyEventAt: Number(freshRoom.next_lucky_event_at),
    serverTime: Date.now(),
    players: {
      male: players.male!,
      female: players.female!,
    },
    pets: {
      him: pets.him!,
      xi: pets.xi!,
      sau: pets.sau!,
      tet: pets.tet!,
    },
    holdings: holdingRows.map((h) => ({
      itemId: String(h.item_id),
      ownerRole: h.owner_role as CharacterRole,
      quantity: Number(h.quantity),
      avgBuyPrice: Number(h.avg_buy_price),
      boughtAt: Number(h.bought_at),
    })),
    businesses: businessRows.map((b) => ({
      id: String(b.id),
      businessType: String(b.business_type),
      level: Number(b.level),
      accumulatedIncome: Number(b.accumulated_income),
      lastCollectedAt: Number(b.last_collected_at),
      protectedByHim: Boolean(b.protected_by_him),
    })),
    furniture: furnitureRows.map((f) => ({
      id: String(f.id),
      furnitureId: String(f.furniture_id),
      skinId: String(f.skin_id || 'default'),
      x: Number(f.x),
      y: Number(f.y),
      scale: Number(f.scale || 1),
      flipX: Number(f.flip_x || 0) === 1,
      pinned: Number(f.pinned || 0) === 1,
    })),
    recentMessages: messageRows
      .reverse()
      .map((m) => ({
        id: String(m.id),
        senderRole: m.sender_role as ChatMessage['senderRole'],
        senderName: String(m.sender_name),
        text: String(m.text),
        type: m.type as ChatMessage['type'],
        createdAt: Number(m.created_at),
      })),
    activeLuckyEvent: activeLucky,
    coopProgress: getCoopProgress(code),
  };
}
