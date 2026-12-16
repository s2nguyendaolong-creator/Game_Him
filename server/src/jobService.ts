import crypto from 'node:crypto';
import type {
  ActiveJobStartResponse,
  CharacterRole,
  JobCompleteResponse,
} from '../../shared/types.js';
import { db } from './db.js';
import { addChatMessage } from './roomService.js';

export interface ServerJobDef {
  id: string;
  title: string;
  role: CharacterRole | 'both';
  energyCost: number;
  baseSalary: number;
  kpiTargetStandard: number; // Cho ca 180 giây
  kpiTargetFast: number; // Cho ca test nhanh 45 giây
}

export const SERVER_JOBS: Record<string, ServerJobDef> = {
  food_delivery: {
    id: 'food_delivery',
    title: 'Giao Đồ Ăn Tốc Hành',
    role: 'male',
    energyCost: 25,
    baseSalary: 180000,
    kpiTargetStandard: 24,
    kpiTargetFast: 8,
  },
  cashier: {
    id: 'cashier',
    title: 'Nhân Viên Thu Ngân',
    role: 'male',
    energyCost: 20,
    baseSalary: 165000,
    kpiTargetStandard: 16,
    kpiTargetFast: 5,
  },
  restaurant_server: {
    id: 'restaurant_server',
    title: 'Đứng Quầy Trà Sữa',
    role: 'female',
    energyCost: 22,
    baseSalary: 175000,
    kpiTargetStandard: 18,
    kpiTargetFast: 6,
  },
  livestream_sales: {
    id: 'livestream_sales',
    title: 'Livestream Chốt Đơn',
    role: 'female',
    energyCost: 25,
    baseSalary: 200000,
    kpiTargetStandard: 22,
    kpiTargetFast: 7,
  },
  cake_shop: {
    id: 'cake_shop',
    title: 'Tiệm Bánh Kem Dì Út',
    role: 'female',
    energyCost: 22,
    baseSalary: 190000,
    kpiTargetStandard: 15,
    kpiTargetFast: 5,
  },
  sticky_rice: {
    id: 'sticky_rice',
    title: 'Tiệm Xôi Xá Xíu Đầu Hẻm',
    role: 'both',
    energyCost: 20,
    baseSalary: 175000,
    kpiTargetStandard: 18,
    kpiTargetFast: 6,
  },
  orchid_pot: {
    id: 'orchid_pot',
    title: 'Ghép Chậu Lan Hồ Điệp',
    role: 'female',
    energyCost: 24,
    baseSalary: 220000,
    kpiTargetStandard: 14,
    kpiTargetFast: 5,
  },
  flower_garden: {
    id: 'flower_garden',
    title: 'Vườn Hoa Đà Lạt',
    role: 'female',
    energyCost: 20,
    baseSalary: 160000,
    kpiTargetStandard: 18,
    kpiTargetFast: 6,
  },
  mystery_fishing: {
    id: 'mystery_fishing',
    title: 'Câu Cá Hố Xoáy Bí Ẩn',
    role: 'both',
    energyCost: 18,
    baseSalary: 185000,
    kpiTargetStandard: 14,
    kpiTargetFast: 5,
  },
  fashion_boutique: {
    id: 'fashion_boutique',
    title: 'Phối Đồ & Bán Quần Áo',
    role: 'both',
    energyCost: 20,
    baseSalary: 195000,
    kpiTargetStandard: 15,
    kpiTargetFast: 5,
  },
};

interface ActiveJobSession {
  sessionId: string;
  roomCode: string;
  role: CharacterRole;
  jobId: string;
  isMystery: boolean;
  multiplier: number;
  kpiTarget: number;
  baseSalary: number;
  startedAt: number;
}

const activeSessions = new Map<string, ActiveJobSession>();

function getTodayKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

export const ENERGY_REGEN_MS = 60 * 1000; // 1 phút hồi đúng +1 điểm năng lượng!

/**
 * Reset Ca Bí Ẩn vào 00:00 + hồi năng lượng chính xác 1 điểm / 1 phút (không bị mất giây lẻ!)
 */
export function syncPlayersDailyAndEnergy(roomCode: string, _houseLevel: number, luckScore: number): void {
  const today = getTodayKey();
  const now = Date.now();
  const rows = db
    .prepare('SELECT * FROM players WHERE room_code = ?')
    .all(roomCode) as Record<string, unknown>[];

  for (const r of rows) {
    const role = r.role as CharacterRole;
    const lastReset = String(r.last_job_reset_date || '');
    let energy = Number(r.energy);
    const maxEnergy = Number(r.max_energy || 100);
    let energyUpdatedAt = Number(r.energy_updated_at || 0);

    if (energy >= maxEnergy) {
      energyUpdatedAt = now;
    } else if (energyUpdatedAt <= 0) {
      energyUpdatedAt = now;
    } else {
      const elapsedMs = Math.max(0, now - energyUpdatedAt);
      const gained = Math.floor(elapsedMs / ENERGY_REGEN_MS);
      if (gained > 0) {
        energy = Math.min(maxEnergy, energy + gained);
        energyUpdatedAt = energy >= maxEnergy ? now : energyUpdatedAt + gained * ENERGY_REGEN_MS;
      }
    }

    if (lastReset !== today) {
      const roll = Math.random() * 100;
      const autoMystery = roll < luckScore * 0.55 ? 2 : roll < luckScore * 0.9 ? 1 : 0;
      db.prepare(
        `UPDATE players
         SET daily_regular_jobs_done = 0,
             daily_mystery_jobs_done = 0,
             daily_completed_jobs_json = '[]',
             daily_rest_count = 0,
             mystery_jobs_unlocked = MAX(mystery_jobs_unlocked, ?),
             last_job_reset_date = ?,
             energy = ?,
             energy_updated_at = ?
         WHERE room_code = ? AND role = ?`
      ).run(autoMystery, today, Math.max(energy, 80), now, roomCode, role);
    } else if (energy !== Number(r.energy) || energyUpdatedAt !== Number(r.energy_updated_at || 0)) {
      db.prepare(
        'UPDATE players SET energy = ?, energy_updated_at = ? WHERE room_code = ? AND role = ?'
      ).run(energy, energyUpdatedAt, roomCode, role);
    }
  }
}

export const PLAYER_INJURY_HEAL_COST = 200000;

export function startJobSession(
  roomCode: string,
  role: CharacterRole,
  jobId: string,
  isMystery: boolean,
  fastMode: boolean
): ActiveJobStartResponse {
  const def = SERVER_JOBS[jobId];
  if (!def) return { ok: false, error: 'Công việc không tồn tại.' };
  if (def.role !== 'both' && def.role !== role) {
    return {
      ok: false,
      error: `Công việc này dành riêng cho nhân vật ${def.role === 'male' ? 'Nam' : 'Nữ'}!`,
    };
  }

  const player = db
    .prepare('SELECT * FROM players WHERE room_code = ? AND role = ?')
    .get(roomCode, role) as Record<string, unknown> | undefined;
  if (!player) return { ok: false, error: 'Không tìm thấy nhân vật.' };

  if (Number(player.injured || 0) === 1) {
    return {
      ok: false,
      error: `Bạn đang bị thương! Cần đi Bác Sĩ chữa trị (${PLAYER_INJURY_HEAL_COST.toLocaleString('vi-VN')}đ) trước khi nhận ca mới.`,
    };
  }

  const mysDone = Number(player.daily_mystery_jobs_done || 0);
  const mysUnlocked = Number(player.mystery_jobs_unlocked || 0);
  const energy = Number(player.energy || 0);
  const maxEnergy = Number(player.max_energy || 100);
  const prevEnergyUpdatedAt = Number(player.energy_updated_at || Date.now());

  // Ca Thường Nhật không giới hạn lượt — chỉ giới hạn bằng điểm Năng Lượng (hồi 1 điểm / 1 phút)!
  if (isMystery) {
    if (mysDone >= 2) {
      return { ok: false, error: 'Bạn đã làm đủ 2 Job Bí Ẩn hôm nay rồi!' };
    }
    if (mysDone >= mysUnlocked) {
      return {
        ok: false,
        error: 'Chưa có Job Bí Ẩn nào mở khóa! Hãy chăm Hĩm & Xí để nhận Sự kiện May Mắn 12h nhé.',
      };
    }
  }

  if (energy < def.energyCost) {
    const missing = def.energyCost - energy;
    return {
      ok: false,
      error: `Không đủ Năng lượng! Cần ${def.energyCost}⚡ (hiện có ${energy}⚡, chờ ${missing} phút hồi đủ 1⚡/phút).`,
    };
  }

  // Nếu trước đó đang đầy 100⚡ -> bắt đầu tính mốc 1 phút hồi năng lượng từ bây giờ
  const nextEnergyUpdatedAt = energy >= maxEnergy ? Date.now() : prevEnergyUpdatedAt;

  if (isMystery) {
    db.prepare(
      `UPDATE players SET energy = energy - ?, energy_updated_at = ?, daily_mystery_jobs_done = daily_mystery_jobs_done + 1, mood = 'working', last_active_at = ?
       WHERE room_code = ? AND role = ?`
    ).run(def.energyCost, nextEnergyUpdatedAt, Date.now(), roomCode, role);
  } else {
    db.prepare(
      `UPDATE players SET energy = energy - ?, energy_updated_at = ?, daily_regular_jobs_done = daily_regular_jobs_done + 1, mood = 'working', last_active_at = ?
       WHERE room_code = ? AND role = ?`
    ).run(def.energyCost, nextEnergyUpdatedAt, Date.now(), roomCode, role);
  }

  // Hệ số Job Bí Ẩn: x2, x3 hoặc x5!
  let multiplier = 1;
  if (isMystery) {
    const r = Math.random();
    multiplier = r < 0.2 ? 5 : r < 0.55 ? 3 : 2;
  }

  const kpiTarget = fastMode ? def.kpiTargetFast : def.kpiTargetStandard;
  const durationSeconds = fastMode ? 45 : 180;
  const sessionId = crypto.randomUUID();

  activeSessions.set(sessionId, {
    sessionId,
    roomCode,
    role,
    jobId,
    isMystery,
    multiplier,
    kpiTarget,
    baseSalary: def.baseSalary,
    startedAt: Date.now(),
  });

  return {
    ok: true,
    sessionId,
    jobId,
    isMystery,
    multiplier,
    kpiTarget,
    durationSeconds,
    baseSalary: def.baseSalary,
  };
}

export function completeJobSession(
  sessionId: string,
  score: number,
  hitRate = 0
): JobCompleteResponse {
  const sess = activeSessions.get(sessionId);
  if (!sess) return { ok: false, error: 'Phiên làm việc không hợp lệ hoặc đã kết thúc.' };
  activeSessions.delete(sessionId);

  const def = SERVER_JOBS[sess.jobId];
  const player = db
    .prepare('SELECT display_name, wallet FROM players WHERE room_code = ? AND role = ?')
    .get(sess.roomCode, sess.role) as { display_name: string; wallet: number } | undefined;
  const name = player?.display_name || (sess.role === 'male' ? 'Anh Nam' : 'Chị Nữ');

  const injured = hitRate > 0.35;
  const kpiReached = !injured && score >= sess.kpiTarget;

  if (!kpiReached) {
    // Xử phạt khi không hoàn thành = 2 lần giá trị mức lương nhiệm vụ trả!
    const expectedSalary = Math.round(sess.baseSalary * sess.multiplier);
    const penalty = expectedSalary * 2;
    const currentWallet = Number(player?.wallet || 0);
    const walletDeduct = Math.min(currentWallet, penalty);
    const remainder = Math.max(0, penalty - walletDeduct);

    db.prepare(
      `UPDATE players SET wallet = wallet - ?, mood = 'tired', injured = ?, last_active_at = ? WHERE room_code = ? AND role = ?`
    ).run(walletDeduct, injured ? 1 : 0, Date.now(), sess.roomCode, sess.role);

    if (remainder > 0) {
      db.prepare(`UPDATE rooms SET shared_fund = MAX(0, shared_fund - ?) WHERE code = ?`).run(
        remainder,
        sess.roomCode
      );
    }

    const injuryText = injured
      ? ` + BỊ THƯƠNG do va chạm ${Math.round(hitRate * 100)}% (>35%), cần đi Bác Sĩ!`
      : '';

    addChatMessage(
      sess.roomCode,
      sess.role,
      name,
      `không hoàn thành ca "${def.title}" -> bị phạt 2× lương (-${penalty.toLocaleString('vi-VN')}đ)${injuryText} 🚑`,
      'fund'
    );

    return {
      ok: true,
      kpiReached: false,
      injured,
      hitRate,
      earned: 0,
      tip: 0,
      penalty,
      multiplier: sess.multiplier,
      message: injured
        ? `Va chạm ${Math.round(hitRate * 100)}% (>35%)! Bạn bị thương cần đi Bác Sĩ và bị phạt 2× lương (-${penalty.toLocaleString('vi-VN')}đ)!`
        : `Không đạt KPI (${score}/${sess.kpiTarget})! Bị xử phạt 2× mức lương (-${penalty.toLocaleString('vi-VN')}đ).`,
    };
  }

  const salary = Math.round(sess.baseSalary * sess.multiplier);
  const extra = Math.max(0, score - sess.kpiTarget);
  const tipRate = Math.min(0.3, extra * 0.04);
  const tip = Math.round(salary * tipRate);
  const totalEarned = salary + tip;

  db.prepare(
    `UPDATE players SET wallet = wallet + ?, mood = 'happy', last_active_at = ? WHERE room_code = ? AND role = ?`
  ).run(totalEarned, Date.now(), sess.roomCode, sess.role);

  // Liên kết đặc biệt: Hoàn thành Vườn Hoa Đà Lạt sẽ tặng thêm hoa tươi miễn phí thẳng vào kho Tiệm Hoa!
  let bonusHarvestNote = '';
  if (sess.jobId === 'flower_garden') {
    const harvestIds = ['fl_rose', 'fl_sunflower', 'fl_tulip'];
    const now = Date.now();
    for (const fid of harvestIds) {
      const existing = db
        .prepare('SELECT quantity FROM shop_inventory WHERE room_code = ? AND shop_model = ? AND item_id = ?')
        .get(sess.roomCode, 'flower_shop', fid) as { quantity: number } | undefined;
      if (existing) {
        db.prepare(
          'UPDATE shop_inventory SET quantity = quantity + 2, freshness = 100, updated_at = ? WHERE room_code = ? AND shop_model = ? AND item_id = ?'
        ).run(now, sess.roomCode, 'flower_shop', fid);
      } else {
        db.prepare(
          'INSERT INTO shop_inventory (room_code, shop_model, item_id, quantity, avg_cost, freshness, updated_at) VALUES (?, ?, ?, 2, 0, 100, ?)'
        ).run(sess.roomCode, 'flower_shop', fid, now);
      }
    }
    bonusHarvestNote = ' + Thu hoạch 6 bó hoa tươi miễn phí vào Kho Tiệm Hoa 🌹🌻🌷';
  }

  const badge = sess.isMystery ? ` [JOB BÍ ẨN x${sess.multiplier}]` : '';
  addChatMessage(
    sess.roomCode,
    sess.role,
    name,
    `hoàn thành xuất sắc "${def.title}"${badge} (${score}/${sess.kpiTarget} KPI) và nhận +${totalEarned.toLocaleString('vi-VN')}đ${bonusHarvestNote}! 💸`,
    'fund'
  );

  return {
    ok: true,
    kpiReached: true,
    injured: false,
    hitRate,
    earned: salary,
    tip,
    penalty: 0,
    multiplier: sess.multiplier,
    message: `Đạt KPI! Nhận ${salary.toLocaleString('vi-VN')}đ${tip > 0 ? ` + ${tip.toLocaleString('vi-VN')}đ tip` : ''}${bonusHarvestNote}!`,
  };
}

export function healInjuredPlayer(
  roomCode: string,
  role: CharacterRole,
  payFrom: 'wallet' | 'shared'
): { ok: boolean; error?: string; cost?: number } {
  const player = db
    .prepare('SELECT injured, wallet, display_name FROM players WHERE room_code = ? AND role = ?')
    .get(roomCode, role) as { injured: number; wallet: number; display_name: string } | undefined;
  if (!player) return { ok: false, error: 'Không tìm thấy nhân vật.' };
  if (Number(player.injured || 0) !== 1) return { ok: false, error: 'Bạn không bị thương!' };

  const cost = PLAYER_INJURY_HEAL_COST;
  if (payFrom === 'shared') {
    const room = db.prepare('SELECT shared_fund FROM rooms WHERE code = ?').get(roomCode) as
      | { shared_fund: number }
      | undefined;
    if (!room || room.shared_fund < cost) {
      return { ok: false, error: `Quỹ chung không đủ ${cost.toLocaleString('vi-VN')}đ!` };
    }
    db.prepare('UPDATE rooms SET shared_fund = shared_fund - ? WHERE code = ?').run(cost, roomCode);
  } else {
    if (player.wallet < cost) {
      return { ok: false, error: `Ví riêng không đủ ${cost.toLocaleString('vi-VN')}đ! Thử trả bằng Quỹ chung nhé.` };
    }
    db.prepare('UPDATE players SET wallet = wallet - ? WHERE room_code = ? AND role = ?').run(
      cost,
      roomCode,
      role
    );
  }

  db.prepare(
    `UPDATE players SET injured = 0, mood = 'happy', energy = MAX(energy, 40), last_active_at = ? WHERE room_code = ? AND role = ?`
  ).run(Date.now(), roomCode, role);

  addChatMessage(
    roomCode,
    role,
    player.display_name,
    `đã đi Bác Sĩ chữa vết thương (-${cost.toLocaleString('vi-VN')}đ) và khỏe lại rồi! 🏥✨`,
    'fund'
  );
  return { ok: true, cost };
}

export function restAtHome(
  roomCode: string,
  role: CharacterRole
): { ok: boolean; error?: string; energy: number; restLeft: number } {
  const row = db
    .prepare('SELECT energy, daily_rest_count FROM players WHERE room_code = ? AND role = ?')
    .get(roomCode, role) as { energy: number; daily_rest_count: number } | undefined;
  const used = Number(row?.daily_rest_count || 0);
  if (used >= 2) {
    return {
      ok: false,
      error: 'Bạn đã nghỉ ngơi đủ 2/2 lần hôm nay rồi! Năng lượng vẫn tự hồi theo giờ nhé.',
      energy: Number(row?.energy ?? 0),
      restLeft: 0,
    };
  }

  db.prepare(
    `UPDATE players SET energy = MIN(max_energy, energy + 25), daily_rest_count = daily_rest_count + 1, mood = 'happy', last_active_at = ? WHERE room_code = ? AND role = ?`
  ).run(Date.now(), roomCode, role);
  const fresh = db
    .prepare('SELECT energy, daily_rest_count FROM players WHERE room_code = ? AND role = ?')
    .get(roomCode, role) as { energy: number; daily_rest_count: number } | undefined;
  return {
    ok: true,
    energy: fresh?.energy ?? 100,
    restLeft: Math.max(0, 2 - Number(fresh?.daily_rest_count || 0)),
  };
}
