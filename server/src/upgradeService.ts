import type { CharacterRole, CoupleLevelState, UpgradeId } from '../../shared/types.js';
import { db } from './db.js';
import { addChatMessage } from './roomService.js';

export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  costs: number[]; // Chi phí nâng lên Lv.2, Lv.3, Lv.4, Lv.5
}

export const UPGRADE_DEFS: Record<UpgradeId, UpgradeDef> = {
  energy: {
    id: 'energy',
    name: 'Thể Lực & Hồi Năng Lượng',
    costs: [400000, 900000, 1800000, 3500000],
  },
  farm_soil: {
    id: 'farm_soil',
    name: 'Đất Màu Mỡ Nông Trại',
    costs: [350000, 800000, 1600000, 3200000],
  },
  shop_display: {
    id: 'shop_display',
    name: 'Tủ Mát & Quầy Tiệm Chính',
    costs: [400000, 900000, 1800000, 3600000],
  },
  kitchen_craft: {
    id: 'kitchen_craft',
    name: 'Bếp Chế Biến Cao Cấp',
    costs: [450000, 1000000, 2000000, 4000000],
  },
  pet_comfort: {
    id: 'pet_comfort',
    name: 'Tiện Nghi Hĩm & Xí',
    costs: [350000, 850000, 1700000, 3400000],
  },
};

export function getRoomUpgrades(roomCode: string): Record<UpgradeId, number> {
  const rows = db
    .prepare('SELECT upgrade_id, level FROM room_upgrades WHERE room_code = ?')
    .all(roomCode) as { upgrade_id: string; level: number }[];
  const result: Record<UpgradeId, number> = {
    energy: 1,
    farm_soil: 1,
    shop_display: 1,
    kitchen_craft: 1,
    pet_comfort: 1,
  };
  for (const r of rows) {
    if (r.upgrade_id in result) {
      result[r.upgrade_id as UpgradeId] = Math.max(1, Math.min(5, Number(r.level || 1)));
    }
  }
  return result;
}

export function buyRoomUpgrade(
  roomCode: string,
  upgradeId: UpgradeId,
  role: CharacterRole
): { ok: boolean; error?: string; newLevel?: number } {
  const def = UPGRADE_DEFS[upgradeId];
  if (!def) return { ok: false, error: 'Hạng mục nâng cấp không tồn tại.' };

  const upgrades = getRoomUpgrades(roomCode);
  const currentLv = upgrades[upgradeId];
  if (currentLv >= 5) return { ok: false, error: `${def.name} đã đạt cấp tối đa (Lv.5)!` };

  const cost = def.costs[currentLv - 1];
  const room = db.prepare('SELECT shared_fund FROM rooms WHERE code = ?').get(roomCode) as
    | { shared_fund: number }
    | undefined;
  if (!room || room.shared_fund < cost) {
    return {
      ok: false,
      error: `Quỹ chung cần ${cost.toLocaleString('vi-VN')}đ để nâng ${def.name} lên Lv.${currentLv + 1}!`,
    };
  }

  const nextLv = currentLv + 1;
  db.prepare('UPDATE rooms SET shared_fund = shared_fund - ? WHERE code = ?').run(cost, roomCode);
  db.prepare(
    `INSERT INTO room_upgrades (room_code, upgrade_id, level, updated_at)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(room_code, upgrade_id) DO UPDATE SET level = excluded.level, updated_at = excluded.updated_at`
  ).run(roomCode, upgradeId, nextLv, Date.now());

  // Nếu nâng Thể Lực -> cập nhật ngay max_energy cho cả 2 nhân vật
  if (upgradeId === 'energy') {
    const newMax = [100, 120, 140, 160, 200][nextLv - 1] || 100;
    db.prepare('UPDATE players SET max_energy = ?, energy = MIN(?, energy + 20) WHERE room_code = ?').run(
      newMax,
      newMax,
      roomCode
    );
  }

  addRoomXp(roomCode, 60);

  const player = db
    .prepare('SELECT display_name FROM players WHERE room_code = ? AND role = ?')
    .get(roomCode, role) as { display_name: string } | undefined;
  addChatMessage(
    roomCode,
    role,
    player?.display_name || (role === 'male' ? 'Anh Nam' : 'Chị Nữ'),
    `đã nâng cấp "${def.name}" lên Lv.${nextLv} (-${(cost / 1000).toFixed(0)}k Quỹ chung)! ⚡📈`,
    'fund'
  );

  return { ok: true, newLevel: nextLv };
}

// ===== HỆ THỐNG LEVEL THU THẬP TÀI NGUYÊN & MỞ KHÓA TÍNH NĂNG =====

export function getXpForNextLevel(level: number): number {
  return Math.max(120, level * 150);
}

export interface LevelRewardDef {
  level: number;
  rewardCash: number;
  unlockLabel: string;
}

export const LEVEL_MILESTONES: LevelRewardDef[] = [
  { level: 2, rewardCash: 250000, unlockLabel: 'Mở khóa +5 Công thức Bếp Chế Biến nâng cao & +250k' },
  { level: 3, rewardCash: 400000, unlockLabel: 'Mở khóa Đơn Hàng Giao Sỉ (Truck Order) & +400k' },
  { level: 4, rewardCash: 600000, unlockLabel: 'Tăng thưởng Rương Daily +20% & +600k Quỹ chung' },
  { level: 5, rewardCash: 900000, unlockLabel: 'Danh hiệu Nhà Kinh Doanh Vàng & +900k Quỹ chung' },
  { level: 6, rewardCash: 1200000, unlockLabel: 'Thưởng mốc Tài Phú Cấp 6 (+1.2tr Quỹ chung)' },
  { level: 8, rewardCash: 1800000, unlockLabel: 'Thưởng mốc Đại Gia Phố Hoa (+1.8tr Quỹ chung)' },
  { level: 10, rewardCash: 3000000, unlockLabel: 'Huy hiệu Huyền Thoại Hĩm Xí (+3tr Quỹ chung)' },
];

export function getCoupleLevelState(roomCode: string): CoupleLevelState {
  const row = db
    .prepare('SELECT couple_level, couple_xp, claimed_level_rewards_json FROM rooms WHERE code = ?')
    .get(roomCode) as
    | { couple_level?: number; couple_xp?: number; claimed_level_rewards_json?: string }
    | undefined;
  const level = Math.max(1, Number(row?.couple_level || 1));
  const xp = Math.max(0, Number(row?.couple_xp || 0));
  let claimedLevels: number[] = [];
  try {
    const parsed = JSON.parse(row?.claimed_level_rewards_json || '[]');
    if (Array.isArray(parsed)) claimedLevels = parsed.map(Number);
  } catch {
    claimedLevels = [];
  }
  return {
    level,
    xp,
    nextLevelXp: getXpForNextLevel(level),
    claimedLevels,
  };
}

export function addRoomXp(roomCode: string, deltaXp: number): { leveledUp: boolean; level: number } {
  const add = Math.max(1, Math.floor(deltaXp));
  const state = getCoupleLevelState(roomCode);
  let level = state.level;
  let xp = state.xp + add;
  let leveledUp = false;

  while (xp >= getXpForNextLevel(level) && level < 50) {
    xp -= getXpForNextLevel(level);
    level += 1;
    leveledUp = true;
  }

  db.prepare('UPDATE rooms SET couple_level = ?, couple_xp = ? WHERE code = ?').run(
    level,
    xp,
    roomCode
  );
  if (leveledUp) {
    addChatMessage(
      roomCode,
      'system',
      'Hệ thống',
      `🎉 CHÚC MỪNG! Nhà của Hĩm Xí vừa đạt Cấp Độ Tài Nguyên Lv.${level}! Vào mục 🏆 để nhận quà mở khóa nhé!`,
      'system'
    );
  }
  return { leveledUp, level };
}

export function claimCoupleLevelReward(
  roomCode: string,
  targetLevel: number,
  role: CharacterRole
): { ok: boolean; error?: string; rewardCash?: number } {
  const milestone = LEVEL_MILESTONES.find((m) => m.level === targetLevel);
  if (!milestone) return { ok: false, error: 'Mốc thưởng không tồn tại.' };

  const state = getCoupleLevelState(roomCode);
  if (state.level < targetLevel) {
    return { ok: false, error: `Cần đạt Cấp Độ Lv.${targetLevel} mới nhận được quà này!` };
  }
  if (state.claimedLevels.includes(targetLevel)) {
    return { ok: false, error: `Bạn đã nhận quà mốc Lv.${targetLevel} rồi!` };
  }

  const nextClaimed = [...state.claimedLevels, targetLevel];
  db.prepare(
    'UPDATE rooms SET shared_fund = shared_fund + ?, claimed_level_rewards_json = ? WHERE code = ?'
  ).run(milestone.rewardCash, JSON.stringify(nextClaimed), roomCode);

  const player = db
    .prepare('SELECT display_name FROM players WHERE room_code = ? AND role = ?')
    .get(roomCode, role) as { display_name: string } | undefined;
  addChatMessage(
    roomCode,
    role,
    player?.display_name || (role === 'male' ? 'Anh Nam' : 'Chị Nữ'),
    `đã nhận Quà Mốc Level ${targetLevel} (+${milestone.rewardCash.toLocaleString('vi-VN')}đ Quỹ chung)! 🌟🎁`,
    'fund'
  );

  return { ok: true, rewardCash: milestone.rewardCash };
}
