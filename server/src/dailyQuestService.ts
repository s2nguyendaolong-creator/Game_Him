import type { CharacterRole, DailyQuestItemState, DailyQuestsState } from '../../shared/types.js';
import { db } from './db.js';
import { addChatMessage } from './roomService.js';
import { addRoomXp } from './upgradeService.js';

function getVnDateKey(date: Date = new Date()): string {
  // Múi giờ Việt Nam UTC+7
  const vn = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  const y = vn.getUTCFullYear();
  const m = String(vn.getUTCMonth() + 1).padStart(2, '0');
  const d = String(vn.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function buildFreshQuests(): DailyQuestItemState[] {
  return [
    {
      id: 'dq_jobs',
      title: 'Hoàn thành 2 ca Mini-Game đạt KPI',
      emoji: '💼',
      targetRole: 'both',
      progress: 0,
      target: 2,
      rewardCash: 100000,
      rewardXp: 45,
      activityPoints: 20,
      claimed: false,
    },
    {
      id: 'dq_farm',
      title: 'Thu hoạch hoặc bán 3 lượt Nông Sản',
      emoji: '🌾',
      targetRole: 'both',
      progress: 0,
      target: 3,
      rewardCash: 90000,
      rewardXp: 40,
      activityPoints: 20,
      claimed: false,
    },
    {
      id: 'dq_shop',
      title: 'Phục vụ 2 khách hàng ở Tiệm Chính',
      emoji: '💐',
      targetRole: 'both',
      progress: 0,
      target: 2,
      rewardCash: 110000,
      rewardXp: 45,
      activityPoints: 20,
      claimed: false,
    },
    {
      id: 'dq_craft',
      title: 'Chế biến 1 món Đặc Sản hoặc Giao Sỉ',
      emoji: '🍰',
      targetRole: 'both',
      progress: 0,
      target: 1,
      rewardCash: 130000,
      rewardXp: 50,
      activityPoints: 20,
      claimed: false,
    },
    {
      id: 'dq_pet',
      title: 'Chăm sóc hoặc Chơi Cùng Hĩm & Xí 2 lần',
      emoji: '🐾',
      targetRole: 'both',
      progress: 0,
      target: 2,
      rewardCash: 90000,
      rewardXp: 40,
      activityPoints: 20,
      claimed: false,
    },
  ];
}

interface StoredDailyBlob {
  activityPoints: number;
  claimedChests: number[];
  quests: DailyQuestItemState[];
}

export function getDailyQuestsState(roomCode: string): DailyQuestsState {
  const today = getVnDateKey();
  const row = db
    .prepare('SELECT * FROM daily_quests WHERE room_code = ?')
    .get(roomCode) as
    | {
        date_key: string;
        streak_days: number;
        checked_in_date: string;
        state_json: string;
      }
    | undefined;

  if (!row || row.date_key !== today) {
    const prevStreak = Number(row?.streak_days || 0);
    const freshBlob: StoredDailyBlob = {
      activityPoints: 0,
      claimedChests: [],
      quests: buildFreshQuests(),
    };
    const nextStreak = row ? prevStreak : 1;
    db.prepare(
      `INSERT INTO daily_quests (room_code, date_key, streak_days, checked_in_date, state_json, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(room_code) DO UPDATE SET
         date_key = excluded.date_key,
         state_json = excluded.state_json,
         updated_at = excluded.updated_at`
    ).run(roomCode, today, nextStreak, row?.checked_in_date || '', JSON.stringify(freshBlob), Date.now());

    return {
      dateKey: today,
      streakDays: nextStreak,
      checkedInToday: row?.checked_in_date === today,
      activityPoints: 0,
      claimedChests: [],
      quests: freshBlob.quests,
    };
  }

  let blob: StoredDailyBlob;
  try {
    const parsed = JSON.parse(row.state_json || '{}') as Partial<StoredDailyBlob>;
    blob = {
      activityPoints: Number(parsed.activityPoints || 0),
      claimedChests: Array.isArray(parsed.claimedChests) ? parsed.claimedChests.map(Number) : [],
      quests: Array.isArray(parsed.quests) && parsed.quests.length ? parsed.quests : buildFreshQuests(),
    };
  } catch {
    blob = { activityPoints: 0, claimedChests: [], quests: buildFreshQuests() };
  }

  return {
    dateKey: today,
    streakDays: Math.max(1, Number(row.streak_days || 1)),
    checkedInToday: row.checked_in_date === today,
    activityPoints: blob.activityPoints,
    claimedChests: blob.claimedChests,
    quests: blob.quests,
  };
}

function saveDailyBlob(roomCode: string, state: DailyQuestsState): void {
  const blob: StoredDailyBlob = {
    activityPoints: state.activityPoints,
    claimedChests: state.claimedChests,
    quests: state.quests,
  };
  db.prepare('UPDATE daily_quests SET state_json = ?, updated_at = ? WHERE room_code = ?').run(
    JSON.stringify(blob),
    Date.now(),
    roomCode
  );
}

export function incrementDailyQuest(roomCode: string, questId: string, delta = 1): void {
  const state = getDailyQuestsState(roomCode);
  let changed = false;
  for (const q of state.quests) {
    if (q.id === questId && q.progress < q.target) {
      q.progress = Math.min(q.target, q.progress + delta);
      changed = true;
    }
  }
  if (changed) saveDailyBlob(roomCode, state);
}

export function claimDailyQuest(
  roomCode: string,
  questId: string,
  role: CharacterRole
): { ok: boolean; error?: string; rewardCash?: number; rewardXp?: number } {
  const state = getDailyQuestsState(roomCode);
  const quest = state.quests.find((q) => q.id === questId);
  if (!quest) return { ok: false, error: 'Không tìm thấy nhiệm vụ này.' };
  if (quest.claimed) return { ok: false, error: 'Nhiệm vụ này đã nhận thưởng rồi!' };
  if (quest.progress < quest.target) {
    return { ok: false, error: `Chưa hoàn thành (${quest.progress}/${quest.target})!` };
  }

  quest.claimed = true;
  state.activityPoints = Math.min(100, state.activityPoints + quest.activityPoints);
  saveDailyBlob(roomCode, state);

  db.prepare('UPDATE rooms SET shared_fund = shared_fund + ? WHERE code = ?').run(
    quest.rewardCash,
    roomCode
  );
  addRoomXp(roomCode, quest.rewardXp);

  const player = db
    .prepare('SELECT display_name FROM players WHERE room_code = ? AND role = ?')
    .get(roomCode, role) as { display_name: string } | undefined;
  addChatMessage(
    roomCode,
    role,
    player?.display_name || (role === 'male' ? 'Anh Nam' : 'Chị Nữ'),
    `đã hoàn thành Daily "${quest.title}" (+${(quest.rewardCash / 1000).toFixed(0)}k & +${quest.rewardXp} EXP)! 📋✨`,
    'system'
  );

  return { ok: true, rewardCash: quest.rewardCash, rewardXp: quest.rewardXp };
}

export function claimDailyChest(
  roomCode: string,
  milestone: number,
  role: CharacterRole
): { ok: boolean; error?: string; rewardCash?: number; bonusText?: string } {
  const rewards: Record<number, { cash: number; xp: number; bonusText: string }> = {
    40: { cash: 120000, xp: 40, bonusText: '+15⚡ cho cả 2' },
    80: { cash: 250000, xp: 60, bonusText: '+15% vui vẻ Hĩm & Xí' },
    100: { cash: 450000, xp: 100, bonusText: 'Mở ngay +1 Job Bí Ẩn!' },
  };
  const cfg = rewards[milestone];
  if (!cfg) return { ok: false, error: 'Mốc rương không hợp lệ.' };

  const state = getDailyQuestsState(roomCode);
  if (state.activityPoints < milestone) {
    return { ok: false, error: `Cần đạt ${milestone} điểm năng động (hiện có ${state.activityPoints})!` };
  }
  if (state.claimedChests.includes(milestone)) {
    return { ok: false, error: `Rương mốc ${milestone} đã mở hôm nay rồi!` };
  }

  state.claimedChests.push(milestone);
  saveDailyBlob(roomCode, state);

  db.prepare('UPDATE rooms SET shared_fund = shared_fund + ? WHERE code = ?').run(cfg.cash, roomCode);
  if (milestone === 40) {
    db.prepare('UPDATE players SET energy = MIN(max_energy, energy + 15) WHERE room_code = ?').run(roomCode);
  } else if (milestone === 80) {
    db.prepare(
      'UPDATE pets SET fun = MIN(100, fun + 15), social_bond = MIN(100, social_bond + 15) WHERE room_code = ?'
    ).run(roomCode);
  } else if (milestone === 100) {
    db.prepare(
      'UPDATE players SET mystery_jobs_unlocked = MIN(2, mystery_jobs_unlocked + 1) WHERE room_code = ?'
    ).run(roomCode);
  }
  addRoomXp(roomCode, cfg.xp);

  const player = db
    .prepare('SELECT display_name FROM players WHERE room_code = ? AND role = ?')
    .get(roomCode, role) as { display_name: string } | undefined;
  addChatMessage(
    roomCode,
    role,
    player?.display_name || (role === 'male' ? 'Anh Nam' : 'Chị Nữ'),
    `vừa mở Rương Năng Động ${milestone} điểm (+${(cfg.cash / 1000).toFixed(0)}k • ${cfg.bonusText})! 🎁🎉`,
    'fund'
  );

  return { ok: true, rewardCash: cfg.cash, bonusText: cfg.bonusText };
}

export function checkInDailyStreak(
  roomCode: string,
  role: CharacterRole
): { ok: boolean; error?: string; streakDays?: number; rewardCash?: number } {
  const state = getDailyQuestsState(roomCode);
  if (state.checkedInToday) {
    return { ok: false, error: 'Hôm nay nhà mình đã điểm danh rồi!' };
  }

  const nextStreak = state.streakDays >= 7 ? 1 : state.streakDays + 1;
  const rewardCash = nextStreak === 7 ? 500000 : 80000 + nextStreak * 20000;

  db.prepare(
    'UPDATE daily_quests SET streak_days = ?, checked_in_date = ?, updated_at = ? WHERE room_code = ?'
  ).run(nextStreak, state.dateKey, Date.now(), roomCode);
  db.prepare('UPDATE rooms SET shared_fund = shared_fund + ? WHERE code = ?').run(rewardCash, roomCode);
  addRoomXp(roomCode, 35);

  const player = db
    .prepare('SELECT display_name FROM players WHERE room_code = ? AND role = ?')
    .get(roomCode, role) as { display_name: string } | undefined;
  addChatMessage(
    roomCode,
    role,
    player?.display_name || (role === 'male' ? 'Anh Nam' : 'Chị Nữ'),
    `đã điểm danh Ngày ${nextStreak}/7 🔥 nhận +${rewardCash.toLocaleString('vi-VN')}đ Quỹ chung!`,
    'fund'
  );

  return { ok: true, streakDays: nextStreak, rewardCash };
}
