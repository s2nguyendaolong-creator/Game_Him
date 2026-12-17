import crypto from 'node:crypto';
import type { CoopCoupleChoiceId, CoopProgressEntry } from '../../shared/types.js';
import { scheduleCloudSave } from './cloudSaveService.js';
import { incrementDailyQuest } from './dailyQuestService.js';
import { db } from './db.js';
import { addRoomXp } from './upgradeService.js';

export const COOP_CHAPTER_REWARDS: Record<
  number,
  { name: string; baseCash: number; baseXp: number; bonusFurnitureId?: string; bonusFurnitureName?: string }
> = {
  1: {
    name: 'Chương 1: Công Viên Nắng Sớm',
    baseCash: 180000,
    baseXp: 50,
    bonusFurnitureId: 'floor_pillow',
    bonusFurnitureName: 'Gối Tựa Sàn',
  },
  2: {
    name: 'Chương 2: Khu Vườn Hai Thế Giới',
    baseCash: 240000,
    baseXp: 70,
  },
  3: {
    name: 'Chương 3: Xưởng Bánh Biến Hình',
    baseCash: 300000,
    baseXp: 90,
    bonusFurnitureId: 'wall_clock',
    bonusFurnitureName: 'Đồng Hồ Treo Tường',
  },
  4: {
    name: 'Chương 4: Phố Đêm Mật Mã',
    baseCash: 380000,
    baseXp: 110,
  },
  5: {
    name: 'Chương 5: Đỉnh Đồi Hĩm Xí',
    baseCash: 500000,
    baseXp: 150,
    bonusFurnitureId: 'fairy_lights',
    bonusFurnitureName: 'Dây Đèn Cổ Tích',
  },
};

function getVietnamDateKey(ts: number = Date.now()): string {
  return new Date(ts + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export function getCoopProgress(roomCode: string): CoopProgressEntry[] {
  const rows = db
    .prepare('SELECT * FROM coop_progress WHERE room_code = ? ORDER BY chapter_id ASC')
    .all(roomCode) as Record<string, unknown>[];

  const byChapter = new Map<number, Record<string, unknown>>();
  for (const r of rows) {
    byChapter.set(Number(r.chapter_id), r);
  }

  return [1, 2, 3, 4, 5].map((chapterId) => {
    const row = byChapter.get(chapterId);
    return {
      chapterId,
      completed: Boolean(row && Number(row.completed) === 1),
      bestStars: row ? Number(row.best_stars || 0) : 0,
      secretMaleDone: Boolean(row && Number(row.secret_male_done) === 1),
      secretFemaleDone: Boolean(row && Number(row.secret_female_done) === 1),
      lastRewardDate: row ? String(row.last_reward_date || '') : '',
      completions: row ? Number(row.completions || 0) : 0,
    };
  });
}

export interface CoopCompleteResult {
  ok: boolean;
  chapterId: number;
  stars: number;
  totalCash: number;
  sharedFundDelta: number;
  maleWalletDelta: number;
  femaleWalletDelta: number;
  petBonus: boolean;
  xpGained: number;
  isDailyFullReward: boolean;
  firstClearGift?: string;
  choiceSummary: string;
}

export function completeCoopChapter(
  roomCode: string,
  chapterId: number,
  starsInput: number,
  secretMaleDone: boolean,
  secretFemaleDone: boolean,
  maleChoice: CoopCoupleChoiceId,
  femaleChoice: CoopCoupleChoiceId
): CoopCompleteResult {
  const safeChapter = Math.max(1, Math.min(5, Math.round(chapterId)));
  const stars = Math.max(1, Math.min(3, Math.round(starsInput || 1)));
  const meta = COOP_CHAPTER_REWARDS[safeChapter] || COOP_CHAPTER_REWARDS[1];
  const today = getVietnamDateKey();

  const existing = db
    .prepare('SELECT * FROM coop_progress WHERE room_code = ? AND chapter_id = ?')
    .get(roomCode, safeChapter) as Record<string, unknown> | undefined;

  const isFirstClear = !existing || Number(existing.completed || 0) === 0;
  const alreadyRewardedToday = existing && String(existing.last_reward_date || '') === today;
  const isDailyFullReward = !alreadyRewardedToday;

  const secretCount = (secretMaleDone ? 1 : 0) + (secretFemaleDone ? 1 : 0);
  let totalCash = isDailyFullReward
    ? meta.baseCash + (stars - 1) * 35000 + secretCount * 50000
    : 35000 + secretCount * 15000;
  const xpGained = isDailyFullReward ? meta.baseXp + stars * 15 + secretCount * 20 : 15;

  let sharedFundDelta = 0;
  let maleWalletDelta = 0;
  let femaleWalletDelta = 0;
  let petBonus = false;
  let choiceSummary = '';

  if (maleChoice === 'shared_fund' && femaleChoice === 'shared_fund') {
    totalCash = Math.round(totalCash * 1.15);
    sharedFundDelta = totalCash;
    choiceSummary = '💞 Cả 2 cùng chọn Góp Quỹ Chung — Đồng lòng thưởng thêm +15%!';
  } else if (maleChoice === 'gift_partner' && femaleChoice === 'gift_partner') {
    const half = Math.round(totalCash / 2);
    maleWalletDelta = half;
    femaleWalletDelta = half;
    choiceSummary = '💝 Cả 2 đều nhường ví cho nhau — Ngọt ngào chia đôi vào ví riêng mỗi người!';
  } else {
    const half = Math.round(totalCash / 2);
    const choices: [CoopCoupleChoiceId, 'male' | 'female'][] = [
      [maleChoice, 'male'],
      [femaleChoice, 'female'],
    ];
    const parts: string[] = [];
    for (const [choice, who] of choices) {
      const label = who === 'male' ? 'Nam' : 'Nữ';
      if (choice === 'shared_fund') {
        sharedFundDelta += half;
        parts.push(`${label} góp Quỹ chung`);
      } else if (choice === 'gift_partner') {
        if (who === 'male') femaleWalletDelta += half;
        else maleWalletDelta += half;
        parts.push(`${label} tặng ví cho người kia`);
      } else {
        sharedFundDelta += Math.round(half * 0.8);
        petBonus = true;
        parts.push(`${label} mua quà cho Hĩm & Xí`);
      }
    }
    choiceSummary = `✨ ${parts.join(' • ')}!`;
  }

  if (sharedFundDelta > 0) {
    db.prepare('UPDATE rooms SET shared_fund = shared_fund + ? WHERE code = ?').run(
      sharedFundDelta,
      roomCode
    );
  }
  if (maleWalletDelta > 0) {
    db.prepare(`UPDATE players SET wallet = wallet + ? WHERE room_code = ? AND role = 'male'`).run(
      maleWalletDelta,
      roomCode
    );
  }
  if (femaleWalletDelta > 0) {
    db.prepare(`UPDATE players SET wallet = wallet + ? WHERE room_code = ? AND role = 'female'`).run(
      femaleWalletDelta,
      roomCode
    );
  }
  if (petBonus) {
    db.prepare(
      `UPDATE pets SET fun = MIN(100, fun + 25), social_bond = MIN(100, social_bond + 25), hunger = MIN(100, hunger + 15) WHERE room_code = ?`
    ).run(roomCode);
  }

  // Quà Decor độc quyền lần đầu vượt ải (nếu chưa có trong phòng)
  let firstClearGift: string | undefined;
  if (isFirstClear && meta.bonusFurnitureId) {
    const alreadyOwned = db
      .prepare('SELECT 1 FROM furniture_placements WHERE room_code = ? AND furniture_id = ? LIMIT 1')
      .get(roomCode, meta.bonusFurnitureId);
    if (!alreadyOwned) {
      const isWall = meta.bonusFurnitureId === 'wall_clock' || meta.bonusFurnitureId === 'fairy_lights';
      db.prepare(
        'INSERT INTO furniture_placements (id, room_code, furniture_id, x, y, skin_id) VALUES (?, ?, ?, ?, ?, ?)'
      ).run(
        crypto.randomUUID(),
        roomCode,
        meta.bonusFurnitureId,
        isWall ? 32 : 68,
        isWall ? 22 : 72,
        'default'
      );
      firstClearGift = `🎁 Tặng nội thất "${meta.bonusFurnitureName}" vào phòng khách!`;
    }
  }

  const nextBestStars = Math.max(stars, Number(existing?.best_stars || 0));
  const nextSecretMale = secretMaleDone || Number(existing?.secret_male_done || 0) === 1 ? 1 : 0;
  const nextSecretFemale = secretFemaleDone || Number(existing?.secret_female_done || 0) === 1 ? 1 : 0;
  const nextCompletions = Number(existing?.completions || 0) + 1;

  db.prepare(
    `INSERT OR REPLACE INTO coop_progress
      (room_code, chapter_id, completed, best_stars, secret_male_done, secret_female_done, last_reward_date, completions, updated_at)
     VALUES (?, ?, 1, ?, ?, ?, ?, ?, ?)`
  ).run(
    roomCode,
    safeChapter,
    nextBestStars,
    nextSecretMale,
    nextSecretFemale,
    today,
    nextCompletions,
    Date.now()
  );

  // Cộng EXP cặp đôi + tiến độ Nhiệm vụ Daily
  addRoomXp(roomCode, xpGained);
  incrementDailyQuest(roomCode, 'dq_job', 1);

  // Ghi thông báo lên khung chat chung
  db.prepare(
    'INSERT INTO chat_messages (id, room_code, sender_role, sender_name, text, type, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(
    crypto.randomUUID(),
    roomCode,
    'system',
    'Hành Trình Co-op',
    `🎉 Vượt qua ${meta.name} (${'⭐'.repeat(stars)}) • +${Math.round(totalCash / 1000)}kđ & +${xpGained} EXP! ${choiceSummary}`,
    'system',
    Date.now()
  );

  scheduleCloudSave(roomCode);

  return {
    ok: true,
    chapterId: safeChapter,
    stars,
    totalCash,
    sharedFundDelta,
    maleWalletDelta,
    femaleWalletDelta,
    petBonus,
    xpGained,
    isDailyFullReward,
    firstClearGift,
    choiceSummary,
  };
}
