import crypto from 'node:crypto';
import type { CharacterRole, LuckyEventState, PetHealthStatus, PetId } from '../../shared/types.js';
import { db } from './db.js';
import { addChatMessage } from './roomService.js';

export const SOCIAL_DECAY_HOURS = 42; // 100% -> 0% trong 42 tiếng
export const TWELVE_HOURS_MS = 12 * 60 * 60 * 1000;
const PLAY_INVITE_TTL_MS = 10 * 60 * 1000; // 10 phút chờ người kia bấm chơi cùng

export interface PetCareItemDef {
  id: string;
  category: 'food' | 'toy' | 'spa';
  name: string;
  price: number;
  hungerDelta?: number;
  funDelta?: number;
  hygieneDelta?: number;
  socialDelta?: number;
  energyRestoreBoth?: number;
}

export const PET_CARE_CATALOG: Record<string, PetCareItemDef> = {
  food_kibble: { id: 'food_kibble', category: 'food', name: 'Hạt Dinh Dưỡng', price: 30000, hungerDelta: 25 },
  food_pate: { id: 'food_pate', category: 'food', name: 'Pate Cá Hồi Tươi', price: 75000, hungerDelta: 50, funDelta: 8 },
  food_cat_tuna: { id: 'food_cat_tuna', category: 'food', name: 'Súp Thưởng Cá Ngừ Mèo', price: 95000, hungerDelta: 62, funDelta: 14 },
  food_wagyu: { id: 'food_wagyu', category: 'food', name: 'Thịt Bò Wagyu Sấy', price: 150000, hungerDelta: 85, funDelta: 15 },
  toy_ball: { id: 'toy_ball', category: 'toy', name: 'Bóng Nảy Pastel', price: 40000, funDelta: 28 },
  toy_yarn: { id: 'toy_yarn', category: 'toy', name: 'Cuộn Len & Cần Câu Mèo', price: 65000, funDelta: 46, socialDelta: 6 },
  toy_bone: { id: 'toy_bone', category: 'toy', name: 'Xương Gặm Sạch Răng', price: 90000, funDelta: 52, hygieneDelta: 5 },
  toy_puzzle: { id: 'toy_puzzle', category: 'toy', name: 'Đồ Chơi Trí Tuệ', price: 160000, funDelta: 80, socialDelta: 10 },
  spa_bath: { id: 'spa_bath', category: 'spa', name: 'Tắm Sữa Tắm Hoa Cúc', price: 60000, hygieneDelta: 38 },
  spa_brush: { id: 'spa_brush', category: 'spa', name: 'Chải Gỡ Rối Lông Dài', price: 85000, hygieneDelta: 55, funDelta: 12 },
  spa_groom: { id: 'spa_groom', category: 'spa', name: 'Cắt Tỉa Lông Tạo Kiểu', price: 130000, hygieneDelta: 72, funDelta: 15 },
  spa_royal: {
    id: 'spa_royal',
    category: 'spa',
    name: 'Pet Spa Hoàng Gia',
    price: 240000,
    hygieneDelta: 100,
    funDelta: 25,
    energyRestoreBoth: 15,
  },
};

export function calcVetCost(sickCount: number): number {
  return Math.round(300000 * Math.pow(1.5, Math.max(0, sickCount)));
}

function evaluateHealthStatus(
  currentStatus: PetHealthStatus,
  socialBond: number,
  hunger: number
): PetHealthStatus {
  // Đã ốm thì chỉ khỏi khi đi bác sĩ
  if (currentStatus === 'sick') return 'sick';
  if (socialBond <= 35) {
    if (socialBond <= 14 || (currentStatus === 'anorexia' && hunger <= 28)) {
      return 'sick';
    }
    if (socialBond <= 26 || hunger <= 42) {
      return 'anorexia';
    }
    return 'stressed';
  }
  return 'healthy';
}

export function syncPetsDecay(roomCode: string, houseLevel: number): void {
  const now = Date.now();
  const rows = db
    .prepare('SELECT * FROM pets WHERE room_code = ?')
    .all(roomCode) as Record<string, unknown>[];

  const funDecayPerHour = houseLevel >= 3 ? 1.8 : 2.4;
  const socialDecayPerHour = 100 / SOCIAL_DECAY_HOURS; // ~2.38%/giờ -> 42 tiếng về 0%

  for (const r of rows) {
    const lastUpdated = Number(r.last_updated_at || now);
    const elapsedHours = Math.max(0, (now - lastUpdated) / (1000 * 60 * 60));
    if (elapsedHours < 0.002) continue; // dưới ~7 giây thì bỏ qua để tránh ghi thừa

    const prevStatus = (String(r.health_status || 'healthy') as PetHealthStatus);
    const hunger = Math.max(0, Number(r.hunger) - elapsedHours * 2.8);
    const fun = Math.max(0, Number(r.fun) - elapsedHours * funDecayPerHour);
    const hygiene = Math.max(0, Number(r.hygiene) - elapsedHours * 1.8);
    const socialBond = Math.max(0, Number(r.social_bond ?? 100) - elapsedHours * socialDecayPerHour);

    const nextStatus = evaluateHealthStatus(prevStatus, socialBond, hunger);

    // Xóa lời mời chơi cùng nếu đã hết hạn
    const expiresAt = Number(r.play_invite_expires_at || 0);
    const inviteBy = expiresAt > now ? (r.play_invite_by as string | null) : null;

    db.prepare(
      `UPDATE pets
       SET hunger = ?, fun = ?, hygiene = ?, social_bond = ?, health_status = ?,
           play_invite_by = ?, play_invite_expires_at = ?, last_updated_at = ?
       WHERE room_code = ? AND pet_id = ?`
    ).run(
      hunger,
      fun,
      hygiene,
      socialBond,
      nextStatus,
      inviteBy,
      inviteBy ? expiresAt : 0,
      now,
      roomCode,
      String(r.pet_id)
    );

    if (prevStatus !== nextStatus && (nextStatus === 'anorexia' || nextStatus === 'sick')) {
      const petName = String(r.name);
      const alertText =
        nextStatus === 'sick'
          ? `🚨 ${petName} bị ỐM rồi! Cần đưa đi Bác Sĩ Thú Y chữa trị (trừ vào Quỹ chung)!`
          : `⚠️ ${petName} bị Stress do lâu không được cả 2 chơi cùng -> rơi vào Debuff Chán ăn!`;
      addChatMessage(roomCode, 'system', 'Cảnh báo sức khỏe', alertText, 'system');
    }
  }
}

export function giveWaterToPet(
  roomCode: string,
  petId: PetId,
  role: CharacterRole
): { ok: boolean; error?: string; message?: string } {
  const pet = db
    .prepare('SELECT * FROM pets WHERE room_code = ? AND pet_id = ?')
    .get(roomCode, petId) as Record<string, unknown> | undefined;
  if (!pet) return { ok: false, error: 'Không tìm thấy thú cưng.' };

  const status = String(pet.health_status || 'healthy') as PetHealthStatus;
  if (status === 'sick') {
    return {
      ok: false,
      error: `${String(pet.name)} đang bị ỐM! Hãy đưa bé đi Bác Sĩ Thú Y trước nhé.`,
    };
  }

  const nextHunger = Math.min(100, Number(pet.hunger) + 5);
  const nextFun = Math.min(100, Number(pet.fun) + 6);
  const nextHygiene = Math.min(100, Number(pet.hygiene) + 4);
  const now = Date.now();

  // Di chuyển bé lại gần khu bát nước bên trái phòng khách
  const bowlPos: Record<PetId, { x: number; y: number }> = {
    him: { x: 31, y: 68 },
    xi: { x: 36, y: 71 },
    sau: { x: 41, y: 69 },
    tet: { x: 46, y: 72 },
  };
  const bowlX = bowlPos[petId].x;
  const bowlY = bowlPos[petId].y;

  db.prepare(
    `UPDATE pets
     SET hunger = ?, fun = ?, hygiene = ?, pos_x = ?, pos_y = ?, action = 'happy', last_updated_at = ?
     WHERE room_code = ? AND pet_id = ?`
  ).run(nextHunger, nextFun, nextHygiene, bowlX, bowlY, now, roomCode, petId);

  const player = db
    .prepare('SELECT display_name FROM players WHERE room_code = ? AND role = ?')
    .get(roomCode, role) as { display_name: string } | undefined;

  addChatMessage(
    roomCode,
    role,
    player?.display_name || (role === 'male' ? 'Anh Nam' : 'Chị Nữ'),
    `đã rót nước mát cho ${String(pet.name)} uống! 💧`,
    'chat'
  );

  return { ok: true, message: `${String(pet.name)} uống nước mát rượi! 💧` };
}

export function careForPet(
  roomCode: string,
  petId: PetId,
  itemId: string,
  role: CharacterRole,
  payFrom: 'shared' | 'wallet'
): { ok: boolean; error?: string; message?: string } {
  const item = PET_CARE_CATALOG[itemId];
  if (!item) return { ok: false, error: 'Món đồ chăm sóc không tồn tại.' };

  const pet = db
    .prepare('SELECT * FROM pets WHERE room_code = ? AND pet_id = ?')
    .get(roomCode, petId) as Record<string, unknown> | undefined;
  if (!pet) return { ok: false, error: 'Không tìm thấy thú cưng.' };

  const status = String(pet.health_status || 'healthy') as PetHealthStatus;
  if (status === 'sick') {
    return {
      ok: false,
      error: `${String(pet.name)} đang bị ỐM! Hãy đưa bé đi Bác Sĩ Thú Y chữa khỏi trước nhé.`,
    };
  }

  const player = db
    .prepare('SELECT wallet, display_name FROM players WHERE room_code = ? AND role = ?')
    .get(roomCode, role) as { wallet: number; display_name: string } | undefined;
  const room = db.prepare('SELECT shared_fund FROM rooms WHERE code = ?').get(roomCode) as
    | { shared_fund: number }
    | undefined;
  if (!player || !room) return { ok: false, error: 'Không tìm thấy dữ liệu phòng.' };

  if (payFrom === 'shared') {
    if (room.shared_fund < item.price) {
      return { ok: false, error: 'Quỹ chung không đủ tiền!' };
    }
    db.prepare('UPDATE rooms SET shared_fund = shared_fund - ? WHERE code = ?').run(
      item.price,
      roomCode
    );
  } else {
    if (player.wallet < item.price) {
      return { ok: false, error: 'Ví riêng không đủ tiền!' };
    }
    db.prepare('UPDATE players SET wallet = wallet - ? WHERE room_code = ? AND role = ?').run(
      item.price,
      roomCode,
      role
    );
  }

  // Nếu bị Debuff Chán ăn (anorexia), đồ ăn chỉ hồi 40% hiệu quả
  const hungerMultiplier = item.category === 'food' && status === 'anorexia' ? 0.4 : 1;
  const nextHunger = Math.min(100, Number(pet.hunger) + (item.hungerDelta || 0) * hungerMultiplier);
  const nextFun = Math.min(100, Number(pet.fun) + (item.funDelta || 0));
  const nextHygiene = Math.min(100, Number(pet.hygiene) + (item.hygieneDelta || 0));
  const nextSocial = Math.min(100, Number(pet.social_bond ?? 100) + (item.socialDelta || 0));
  const nextStatus = evaluateHealthStatus(status, nextSocial, nextHunger);

  const foodPosMap: Record<PetId, { posX: number; posY: number }> = {
    him: { posX: 30, posY: 66 },
    xi: { posX: 35, posY: 69 },
    sau: { posX: 40, posY: 67 },
    tet: { posX: 45, posY: 70 },
  };
  const bowlUpdate = item.category === 'food' ? foodPosMap[petId] : null;

  if (bowlUpdate) {
    db.prepare(
      `UPDATE pets
       SET hunger = ?, fun = ?, hygiene = ?, social_bond = ?, health_status = ?,
           pos_x = ?, pos_y = ?, action = 'happy', last_updated_at = ?
       WHERE room_code = ? AND pet_id = ?`
    ).run(
      nextHunger,
      nextFun,
      nextHygiene,
      nextSocial,
      nextStatus,
      bowlUpdate.posX,
      bowlUpdate.posY,
      Date.now(),
      roomCode,
      petId
    );
  } else {
    db.prepare(
      `UPDATE pets
       SET hunger = ?, fun = ?, hygiene = ?, social_bond = ?, health_status = ?, action = 'happy', last_updated_at = ?
       WHERE room_code = ? AND pet_id = ?`
    ).run(nextHunger, nextFun, nextHygiene, nextSocial, nextStatus, Date.now(), roomCode, petId);
  }

  if (item.energyRestoreBoth) {
    db.prepare(
      `UPDATE players SET energy = MIN(max_energy, energy + ?) WHERE room_code = ?`
    ).run(item.energyRestoreBoth, roomCode);
  }

  const note =
    item.category === 'food' && status === 'anorexia'
      ? ` (${String(pet.name)} đang chán ăn nên chỉ ăn được 40%, hãy chơi cùng cả 2 nhé!)`
      : '';

  addChatMessage(
    roomCode,
    role,
    player.display_name,
    `đã dùng ${item.name} cho ${String(pet.name)}!${note}`,
    'chat'
  );

  return { ok: true, message: `Đã chăm sóc ${String(pet.name)} với ${item.name}!${note}` };
}

export function playTogetherWithPet(
  roomCode: string,
  petId: PetId,
  role: CharacterRole,
  onlineRoles: Set<CharacterRole>
): { ok: boolean; completed?: boolean; message: string } {
  const pet = db
    .prepare('SELECT * FROM pets WHERE room_code = ? AND pet_id = ?')
    .get(roomCode, petId) as Record<string, unknown> | undefined;
  if (!pet) return { ok: false, message: 'Không tìm thấy thú cưng.' };

  const status = String(pet.health_status || 'healthy') as PetHealthStatus;
  if (status === 'sick') {
    return {
      ok: false,
      message: `${String(pet.name)} đang bị Ốm, cần đi Bác Sĩ Thú Y trước khi chơi!`,
    };
  }

  const player = db
    .prepare('SELECT display_name FROM players WHERE room_code = ? AND role = ?')
    .get(roomCode, role) as { display_name: string } | undefined;
  const senderName = player?.display_name || (role === 'male' ? 'Anh Nam' : 'Chị Nữ');

  const now = Date.now();
  const partnerRole: CharacterRole = role === 'male' ? 'female' : 'male';
  const existingInviteBy = pet.play_invite_by as CharacterRole | null;
  const inviteValid = Number(pet.play_invite_expires_at || 0) > now;

  // Hoàn tất chơi cùng cả 2 nếu: cả 2 đang online HOẶC người kia vừa gửi lời mời
  const bothPresent = onlineRoles.has('male') && onlineRoles.has('female');
  const partnerInvited = inviteValid && existingInviteBy === partnerRole;

  if (bothPresent || partnerInvited) {
    const nextFun = Math.min(100, Number(pet.fun) + 22);
    db.prepare(
      `UPDATE pets
       SET social_bond = 100, fun = ?, health_status = 'healthy',
           play_invite_by = NULL, play_invite_expires_at = 0, action = 'happy', last_updated_at = ?
       WHERE room_code = ? AND pet_id = ?`
    ).run(nextFun, now, roomCode, petId);

    addChatMessage(
      roomCode,
      'system',
      'Gắn kết 100% 💕',
      `Cả hai bạn đã cùng chơi với ${String(pet.name)}! Bé siêu vui 100% và hết sạch Stress (duy trì trong 42 tiếng) 🐾`,
      'system'
    );
    return {
      ok: true,
      completed: true,
      message: `Cả 2 đã chơi cùng ${String(pet.name)}! Gắn kết đầy 100% (42 tiếng) 💕`,
    };
  }

  // Nếu chỉ mới có 1 người bấm -> gửi lời mời chờ người kia vào bấm xác nhận
  db.prepare(
    `UPDATE pets SET play_invite_by = ?, play_invite_expires_at = ? WHERE room_code = ? AND pet_id = ?`
  ).run(role, now + PLAY_INVITE_TTL_MS, roomCode, petId);

  addChatMessage(
    roomCode,
    role,
    senderName,
    `đang gọi bạn vào chơi cùng ${String(pet.name)} để bé không bị Stress! 🐾💕`,
    'chat'
  );

  return {
    ok: true,
    completed: false,
    message: `Đã gửi lời mời! Đợi người kia bấm "Chơi cùng" (hoặc cả 2 cùng online) để đầy 100% nhé!`,
  };
}

export function treatSickPet(
  roomCode: string,
  petId: PetId,
  role: CharacterRole
): { ok: boolean; error?: string; cost?: number; nextCost?: number } {
  const pet = db
    .prepare('SELECT * FROM pets WHERE room_code = ? AND pet_id = ?')
    .get(roomCode, petId) as Record<string, unknown> | undefined;
  if (!pet) return { ok: false, error: 'Không tìm thấy thú cưng.' };

  if (String(pet.health_status) !== 'sick') {
    return { ok: false, error: `${String(pet.name)} hiện không bị ốm!` };
  }

  const sickCount = Number(pet.sick_count || 0);
  const cost = calcVetCost(sickCount);

  const room = db.prepare('SELECT shared_fund FROM rooms WHERE code = ?').get(roomCode) as
    | { shared_fund: number }
    | undefined;
  if (!room) return { ok: false, error: 'Không tìm thấy phòng.' };

  if (room.shared_fund < cost) {
    return {
      ok: false,
      error: `Quỹ chung cần ${cost.toLocaleString('vi-VN')}đ để chữa trị (hiện có ${room.shared_fund.toLocaleString('vi-VN')}đ). Hãy góp thêm vào Quỹ chung!`,
    };
  }

  const player = db
    .prepare('SELECT display_name FROM players WHERE room_code = ? AND role = ?')
    .get(roomCode, role) as { display_name: string } | undefined;

  const newSickCount = sickCount + 1;
  const nextCost = calcVetCost(newSickCount);

  db.prepare('UPDATE rooms SET shared_fund = shared_fund - ? WHERE code = ?').run(cost, roomCode);
  db.prepare(
    `UPDATE pets
     SET health_status = 'healthy', sick_count = ?,
         hunger = MAX(hunger, 75), fun = MAX(fun, 75), hygiene = MAX(hygiene, 75),
         social_bond = MAX(social_bond, 65), action = 'happy', last_updated_at = ?
     WHERE room_code = ? AND pet_id = ?`
  ).run(newSickCount, Date.now(), roomCode, petId);

  addChatMessage(
    roomCode,
    role,
    player?.display_name || (role === 'male' ? 'Anh Nam' : 'Chị Nữ'),
    `đã đưa ${String(pet.name)} đi Bác Sĩ Thú Y hết ${cost.toLocaleString('vi-VN')}đ (Quỹ chung). Lần ốm sau sẽ tốn ${nextCost.toLocaleString('vi-VN')}đ (x1.5), nhớ chơi cùng bé thường xuyên nhé! 🩺`,
    'fund'
  );

  return { ok: true, cost, nextCost };
}

/**
 * Dùng cho nút Test Nhanh (giả lập Hĩm/Xí tụt xuống ngưỡng Stress -> Ốm để người dùng trải nghiệm ngay cơ chế Bác sĩ x1.5)
 */
export function simulatePetStress(roomCode: string, petId: PetId): { ok: boolean; status: PetHealthStatus } {
  const pet = db
    .prepare('SELECT health_status, social_bond FROM pets WHERE room_code = ? AND pet_id = ?')
    .get(roomCode, petId) as { health_status: PetHealthStatus; social_bond: number } | undefined;
  if (!pet) return { ok: false, status: 'healthy' };

  let nextBond = 32;
  let nextStatus: PetHealthStatus = 'stressed';
  if (pet.health_status === 'stressed') {
    nextBond = 22;
    nextStatus = 'anorexia';
  } else if (pet.health_status === 'anorexia') {
    nextBond = 10;
    nextStatus = 'sick';
  } else if (pet.health_status === 'sick') {
    return { ok: true, status: 'sick' };
  }

  db.prepare(
    `UPDATE pets SET social_bond = ?, health_status = ?, last_updated_at = ? WHERE room_code = ? AND pet_id = ?`
  ).run(nextBond, nextStatus, Date.now(), roomCode, petId);

  return { ok: true, status: nextStatus };
}

interface PetBuffInput {
  hunger: number;
  fun: number;
  hygiene: number;
  socialBond: number;
  healthStatus: PetHealthStatus;
}

export function computeRoomPetBuffs(
  pets: { him: PetBuffInput; xi: PetBuffInput; sau?: PetBuffInput; tet?: PetBuffInput },
  houseLevel: number
): { antiTheftRate: number; luckScore: number; fourPetsBonusActive: boolean } {
  const avg = (p: PetBuffInput) => (p.hunger + p.fun + p.hygiene + p.socialBond) / 4;

  const penalty = (s: PetHealthStatus) =>
    s === 'sick' ? 0.25 : s === 'anorexia' ? 0.55 : s === 'stressed' ? 0.78 : 1;

  const himEff = avg(pets.him) * penalty(pets.him.healthStatus);
  const xiEff = avg(pets.xi) * penalty(pets.xi.healthStatus);
  const sauEff = pets.sau ? avg(pets.sau) * penalty(pets.sau.healthStatus) : himEff;
  const tetEff = pets.tet ? avg(pets.tet) * penalty(pets.tet.healthStatus) : xiEff;

  const allFour = [pets.him, pets.xi, pets.sau, pets.tet].filter(Boolean) as PetBuffInput[];
  const fourPetsBonusActive =
    allFour.length === 4 &&
    allFour.every((p) => p.healthStatus === 'healthy' && p.fun > 70);

  const antiTheftRate = Math.min(98, Math.round((himEff * 0.65 + tetEff * 0.35) * 0.96 + (fourPetsBonusActive ? 4 : 0)));
  const houseBonus = houseLevel >= 4 ? 10 : 0;
  const fourBonus = fourPetsBonusActive ? 10 : 0;
  const luckScore = Math.min(
    100,
    Math.round(himEff * 0.22 + xiEff * 0.33 + sauEff * 0.25 + tetEff * 0.2 + houseBonus + fourBonus)
  );

  return { antiTheftRate, luckScore, fourPetsBonusActive };
}

export function checkAndSpawnLuckyEvent(roomCode: string, forceNow = false): LuckyEventState | null {
  const room = db.prepare('SELECT next_lucky_event_at, house_level FROM rooms WHERE code = ?').get(roomCode) as
    | { next_lucky_event_at: number; house_level: number }
    | undefined;
  if (!room) return null;

  const existing = db
    .prepare('SELECT * FROM lucky_events WHERE room_code = ? AND claimed = 0 ORDER BY created_at DESC LIMIT 1')
    .get(roomCode) as Record<string, unknown> | undefined;
  if (existing) {
    return {
      id: String(existing.id),
      title: String(existing.title),
      description: String(existing.description),
      category: existing.category as LuckyEventState['category'],
      multiplier: existing.multiplier ? Number(existing.multiplier) : undefined,
      rewardAmount: existing.reward_amount ? Number(existing.reward_amount) : undefined,
      claimed: false,
      createdAt: Number(existing.created_at),
    };
  }

  const now = Date.now();
  if (!forceNow && now < room.next_lucky_event_at) return null;

  // Tính vận may dựa trên tình trạng hiện tại của Hĩm & Xí
  const petRows = db.prepare('SELECT * FROM pets WHERE room_code = ?').all(roomCode) as Record<string, unknown>[];
  const healthyCount = petRows.filter((p) => String(p.health_status) === 'healthy').length;
  const highLuck = healthyCount === 2;

  const pool: Omit<LuckyEventState, 'id' | 'claimed' | 'createdAt'>[] = [
    {
      title: '🎟️ Xí nhặt được Vé Số Trúng Thưởng!',
      description: highLuck
        ? 'Nhờ chăm Xí siêu tốt, tờ vé số trúng giải đặc biệt mang về khoản lộc lớn cho Quỹ chung!'
        : 'Xí tha về tờ vé số trúng giải khuyến khích cho hai bạn!',
      category: 'lottery',
      rewardAmount: highLuck ? 350000 : 120000,
    },
    {
      title: '📈 Cơ Hội Đầu Tư Vàng Từ Hĩm & Xí!',
      description: 'Hĩm & Xí dẫn đường gặp mối đầu tư ngắn hạn siêu hời, chốt lời ngay vào Quỹ chung!',
      category: 'investment',
      rewardAmount: highLuck ? 420000 : 180000,
    },
    {
      title: '🏪 Cơ Hội Kinh Doanh Đơn Hàng Sỉ VIP!',
      description: 'Một khách VIP ghé thăm nhà và đặt lô hàng lớn trả hoa hồng trực tiếp!',
      category: 'business',
      rewardAmount: highLuck ? 300000 : 150000,
    },
    {
      title: highLuck ? '✨ Triệu Hồi Job Bí Ẩn VIP (x3 / x5)!' : '✨ Triệu Hồi Job Bí Ẩn (x2)!',
      description: 'Hĩm & Xí mang lại vận may công việc cực khủng: mở khóa thêm Job Bí Ẩn thưởng đậm hôm nay!',
      category: 'mystery_job',
      multiplier: highLuck ? (Math.random() > 0.45 ? 5 : 3) : 2,
      rewardAmount: highLuck ? 100000 : 50000,
    },
  ];

  const picked = pool[crypto.randomInt(0, pool.length)];
  const event: LuckyEventState = {
    id: crypto.randomUUID(),
    ...picked,
    claimed: false,
    createdAt: now,
  };

  db.prepare(
    `INSERT INTO lucky_events (id, room_code, title, description, category, multiplier, reward_amount, claimed, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)`
  ).run(
    event.id,
    roomCode,
    event.title,
    event.description,
    event.category,
    event.multiplier ?? null,
    event.rewardAmount ?? null,
    now
  );

  // Đặt lại đồng hồ 12 tiếng kế tiếp
  db.prepare('UPDATE rooms SET next_lucky_event_at = ? WHERE code = ?').run(now + TWELVE_HOURS_MS, roomCode);

  addChatMessage(roomCode, 'system', 'May Mắn 12h 🍀', `${event.title} Hãy bấm nhận thưởng ngay!`, 'system');
  return event;
}

export function claimLuckyEvent(
  roomCode: string,
  eventId: string,
  role: CharacterRole
): { ok: boolean; error?: string; summary?: string } {
  const row = db
    .prepare('SELECT * FROM lucky_events WHERE id = ? AND room_code = ? AND claimed = 0')
    .get(eventId, roomCode) as Record<string, unknown> | undefined;
  if (!row) return { ok: false, error: 'Sự kiện may mắn này đã được nhận rồi!' };

  db.prepare('UPDATE lucky_events SET claimed = 1 WHERE id = ?').run(eventId);

  const reward = Number(row.reward_amount || 0);
  if (reward > 0) {
    db.prepare('UPDATE rooms SET shared_fund = shared_fund + ? WHERE code = ?').run(reward, roomCode);
  }

  let bonusText = reward > 0 ? `+${reward.toLocaleString('vi-VN')}đ vào Quỹ chung` : '';
  if (String(row.category) === 'mystery_job') {
    db.prepare(
      `UPDATE players SET mystery_jobs_unlocked = MIN(2, mystery_jobs_unlocked + 1) WHERE room_code = ?`
    ).run(roomCode);
    bonusText += `${bonusText ? ' & ' : ''}Mở khóa +1 Job Bí Ẩn (x${Number(row.multiplier || 2)}) cho cả 2!`;
  }

  const player = db
    .prepare('SELECT display_name FROM players WHERE room_code = ? AND role = ?')
    .get(roomCode, role) as { display_name: string } | undefined;

  addChatMessage(
    roomCode,
    role,
    player?.display_name || (role === 'male' ? 'Anh Nam' : 'Chị Nữ'),
    `đã nhận Sự Kiện May Mắn 12h: ${bonusText} 🍀🎉`,
    'fund'
  );

  return { ok: true, summary: bonusText };
}
