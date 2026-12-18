import crypto from 'node:crypto';
import type { Server, Socket } from 'socket.io';
import type {
  ActiveJobStartResponse,
  AvatarOutfit,
  CharacterRole,
  CoopCoupleChoiceId,
  CoopLobbyState,
  CoopPingEvent,
  CoopPlayerSyncState,
  CoopWorldSyncState,
  HeartBurstEvent,
  JobCompleteResponse,
  JoinRoomPayload,
  MainShopModel,
  PetAccessoryId,
  PetActionAnimationEvent,
  PetId,
  RenovationSlotId,
  UpgradeId,
} from '../../shared/types.js';
import { completeCoopChapter } from './coopService.js';
import {
  buyAnimalPen,
  collectAnimalProduce,
  craftFarmProduct,
  expandFarmPlots,
  feedAnimal,
  fulfillTruckOrder,
  getOrRefreshFarmRates,
  harvestPlot,
  plantCrop,
  sellFarmProduce,
} from './farmService.js';
import {
  checkInDailyStreak,
  claimDailyChest,
  claimDailyQuest,
  incrementDailyQuest,
} from './dailyQuestService.js';
import {
  addRoomXp,
  buyRoomUpgrade,
  claimCoupleLevelReward,
} from './upgradeService.js';
import {
  completeJobSession,
  healInjuredPlayer,
  restAtHome,
  startJobSession,
} from './jobService.js';
import {
  buyShopStock,
  getOrRefreshMarketPrices,
  liquidateShopStock,
  selectMainShopModel,
  sellShopOrder,
} from './mainShopService.js';
import {
  careForPet,
  checkAndSpawnLuckyEvent,
  claimLuckyEvent,
  giveWaterToPet,
  PET_CARE_CATALOG,
  playTogetherWithPet,
  simulatePetStress,
  treatSickPet,
} from './petService.js';
import {
  addChatMessage,
  applyRoomRenovation,
  buyAndPlaceFurniture,
  buyFashionItem,
  claimLivingRenovationChest,
  contributeToSharedFund,
  ensureDefaultHouse,
  expandHouse,
  getRoomState,
  loadRoomLayoutPreset,
  moveFurniturePlacement,
  patPet,
  removeFurniturePlacement,
  roomExists,
  saveRoomLayoutPreset,
  setFurniturePinned,
  setFurnitureSkin,
  transformFurniturePlacement,
  updatePetAccessory,
  updatePlayerDisplayName,
  updatePlayerOutfit,
  updatePlayerPosition,
  wanderPets,
} from './roomService.js';
import { saveCloudNow, scheduleCloudSave } from './cloudSaveService.js';

interface SocketSession {
  roomCode: string;
  role: CharacterRole;
}

const roomPresence = new Map<string, Map<CharacterRole, Set<string>>>();
const socketSessions = new Map<string, SocketSession>();
const coopLobbies = new Map<string, CoopLobbyState>();

export function getOnlineRoles(roomCode: string): Set<CharacterRole> {
  const code = roomCode.toUpperCase();
  const roles = new Set<CharacterRole>();
  const map = roomPresence.get(code);
  if (!map) return roles;
  for (const [role, sockets] of map.entries()) {
    if (sockets.size > 0) roles.add(role);
  }
  return roles;
}

function addPresence(roomCode: string, role: CharacterRole, socketId: string): void {
  if (!roomPresence.has(roomCode)) {
    roomPresence.set(roomCode, new Map());
  }
  const roleMap = roomPresence.get(roomCode)!;
  if (!roleMap.has(role)) {
    roleMap.set(role, new Set());
  }
  roleMap.get(role)!.add(socketId);
}

function removePresence(roomCode: string, role: CharacterRole, socketId: string): void {
  const roleMap = roomPresence.get(roomCode);
  if (!roleMap) return;
  const set = roleMap.get(role);
  if (set) {
    set.delete(socketId);
    if (set.size === 0) roleMap.delete(role);
  }
  if (roleMap.size === 0) {
    roomPresence.delete(roomCode);
  }
}

export function registerSocketHandlers(io: Server): void {
  setInterval(() => {
    for (const roomCode of roomPresence.keys()) {
      const updatedPets = wanderPets(roomCode);
      if (updatedPets) {
        io.to(roomCode).emit('pets:updated', updatedPets);
      }
    }
  }, 4500);

  // Đồng bộ hồi năng lượng 1 phút = +1⚡ tự động lên cả 2 máy đang mở game
  setInterval(() => {
    for (const roomCode of roomPresence.keys()) {
      const state = getRoomState(roomCode, getOnlineRoles(roomCode));
      if (state) io.to(roomCode).emit('room:state', state);
    }
  }, 15000);

  io.on('connection', (socket: Socket) => {
    // Tự động kích hoạt Cloud Save Realtime + tích tiến độ Daily Quest & EXP sau mọi thao tác
    socket.onAny((eventName: string) => {
      if (eventName === 'room:join') return;
      const session = socketSessions.get(socket.id);
      if (!session) return;
      scheduleCloudSave(session.roomCode);
      if (eventName === 'job:complete') {
        incrementDailyQuest(session.roomCode, 'dq_jobs', 1);
        addRoomXp(session.roomCode, 25);
      } else if (
        eventName === 'farm:harvest' ||
        eventName === 'farm:collect_animal' ||
        eventName === 'farm:sell'
      ) {
        incrementDailyQuest(session.roomCode, 'dq_farm', 1);
        addRoomXp(session.roomCode, 18);
      } else if (eventName === 'shop:sell_order') {
        incrementDailyQuest(session.roomCode, 'dq_shop', 1);
        addRoomXp(session.roomCode, 22);
      } else if (eventName === 'farm:craft' || eventName === 'farm:truck_fulfill') {
        incrementDailyQuest(session.roomCode, 'dq_craft', 1);
        addRoomXp(session.roomCode, 30);
      } else if (
        eventName === 'pet:care' ||
        eventName === 'pet:play_together' ||
        eventName === 'pet:pat'
      ) {
        incrementDailyQuest(session.roomCode, 'dq_pet', 1);
        addRoomXp(session.roomCode, 10);
      }
    });

    socket.on(
      'room:join',
      (
        payload: JoinRoomPayload,
        ack?: (res: { ok: boolean; error?: string; state?: ReturnType<typeof getRoomState> }) => void
      ) => {
        const requested = payload.roomCode?.trim().toUpperCase();
        const roomCode = requested && roomExists(requested) ? requested : ensureDefaultHouse();
        const role = payload.role;

        if (role !== 'male' && role !== 'female') {
          ack?.({ ok: false, error: 'Vai trò nhân vật không hợp lệ.' });
          return;
        }

        const prev = socketSessions.get(socket.id);
        if (prev) {
          socket.leave(prev.roomCode);
          removePresence(prev.roomCode, prev.role, socket.id);
        }

        updatePlayerDisplayName(roomCode, role, payload.displayName);
        socket.join(roomCode);
        socketSessions.set(socket.id, { roomCode, role });
        addPresence(roomCode, role, socket.id);

        const state = getRoomState(roomCode, getOnlineRoles(roomCode));
        if (!state) {
          ack?.({ ok: false, error: 'Không tải được dữ liệu phòng.' });
          return;
        }

        io.to(roomCode).emit('room:state', state);
        ack?.({ ok: true, state });
      }
    );

    socket.on('player:move', (pos: { x: number; y: number }) => {
      const session = socketSessions.get(socket.id);
      if (!session) return;
      const updated = updatePlayerPosition(session.roomCode, session.role, pos.x, pos.y);
      io.to(session.roomCode).emit('player:moved', {
        role: session.role,
        pos: { x: updated.x, y: updated.y },
        facing: updated.facing,
      });
    });

    socket.on('player:outfit', (partial: Partial<AvatarOutfit>) => {
      const session = socketSessions.get(socket.id);
      if (!session || !partial || typeof partial !== 'object') return;
      const outfit = updatePlayerOutfit(session.roomCode, session.role, partial);
      io.to(session.roomCode).emit('player:outfit_updated', {
        role: session.role,
        outfit,
      });
    });

    socket.on(
      'player:buy_fashion',
      (
        payload: {
          itemId: string;
          slot: 'themeSet' | 'hat' | 'prop';
          price: number;
          itemName: string;
          payFrom: 'wallet' | 'shared';
        },
        ack?: (res: { ok: boolean; error?: string; outfit?: AvatarOutfit }) => void
      ) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const result = buyFashionItem(
          session.roomCode,
          session.role,
          payload.itemId,
          payload.slot,
          payload.price,
          payload.itemName,
          payload.payFrom
        );
        if (result.ok && result.outfit) {
          io.to(session.roomCode).emit('player:outfit_updated', {
            role: session.role,
            outfit: result.outfit,
          });
          const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
          if (state) io.to(session.roomCode).emit('room:state', state);
        }
        ack?.(result);
      }
    );

    socket.on('player:chat', (payload: { text: string }) => {
      const session = socketSessions.get(socket.id);
      if (!session || !payload.text?.trim()) return;
      const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
      if (!state) return;

      const senderName = state.players[session.role].displayName;
      const msg = addChatMessage(session.roomCode, session.role, senderName, payload.text, 'chat');
      io.to(session.roomCode).emit('chat:message', msg);
    });

    socket.on('player:heart', () => {
      const session = socketSessions.get(socket.id);
      if (!session) return;
      const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
      if (!state) return;

      const me = state.players[session.role];
      const burst: HeartBurstEvent = {
        id: crypto.randomUUID(),
        fromRole: session.role,
        x: me.pos.x,
        y: me.pos.y,
      };
      io.to(session.roomCode).emit('heart:burst', burst);
    });

    socket.on('pet:pat', (payload: { petId: PetId }) => {
      const session = socketSessions.get(socket.id);
      if (!session) return;
      const updatedPet = patPet(session.roomCode, payload.petId);
      if (!updatedPet) return;
      io.to(session.roomCode).emit('pet:patted', {
        pet: updatedPet,
        byRole: session.role,
      });
    });

    socket.on(
      'fund:contribute',
      (payload: { amount: number }, ack?: (res: { ok: boolean; error?: string }) => void) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const result = contributeToSharedFund(session.roomCode, session.role, payload.amount);
        if (!result.ok) {
          ack?.(result);
          return;
        }
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
        ack?.({ ok: true });
      }
    );

    socket.on(
      'house:expand',
      (ack?: (res: { ok: boolean; error?: string; newLevel?: number; areaName?: string }) => void) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const result = expandHouse(session.roomCode, session.role);
        if (!result.ok) {
          ack?.(result);
          return;
        }
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
        ack?.(result);
      }
    );

    socket.on(
      'house:renovate',
      (
        payload: { slotId: RenovationSlotId; styleId: string; price: number; label: string },
        ack?: (res: { ok: boolean; error?: string }) => void
      ) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const result = applyRoomRenovation(
          session.roomCode,
          payload.slotId,
          payload.styleId,
          payload.price,
          payload.label,
          session.role
        );
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
        ack?.(result);
      }
    );

    socket.on(
      'house:claim_chest',
      (ack?: (res: { ok: boolean; error?: string; reward?: number }) => void) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const result = claimLivingRenovationChest(session.roomCode, session.role);
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
        ack?.(result);
      }
    );

    socket.on(
      'pet:accessory',
      (payload: { petId: PetId; accessory: PetAccessoryId }) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        updatePetAccessory(session.roomCode, payload.petId, payload.accessory);
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
      }
    );

    socket.on(
      'furniture:transform',
      (payload: { placementId: string; scale?: number; flipX?: boolean }) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        transformFurniturePlacement(
          session.roomCode,
          payload.placementId,
          payload.scale,
          payload.flipX
        );
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
      }
    );

    socket.on(
      'furniture:skin',
      (payload: { placementId: string; skinId: string }) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        setFurnitureSkin(session.roomCode, payload.placementId, payload.skinId);
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
      }
    );

    socket.on(
      'furniture:pin',
      (payload: { placementId: string; pinned: boolean }) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        setFurniturePinned(session.roomCode, payload.placementId, Boolean(payload.pinned));
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
      }
    );

    socket.on(
      'house:save_layout',
      (
        payload: { slotKey: string; name: string },
        ack?: (res: { ok: boolean; error?: string }) => void
      ) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const result = saveRoomLayoutPreset(session.roomCode, payload.slotKey, payload.name);
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
        ack?.(result);
      }
    );

    socket.on(
      'house:load_layout',
      (
        payload: { slotKey: string },
        ack?: (res: { ok: boolean; error?: string; name?: string }) => void
      ) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const result = loadRoomLayoutPreset(session.roomCode, payload.slotKey);
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
        ack?.(result);
      }
    );

    // ===== GIAI ĐOẠN 2: CHĂM SÓC HĨM XÍ, UỐNG NƯỚC, CHƠI ĐÔI, BÁC SĨ THÚ Y & SỰ KIỆN 12H =====
    socket.on(
      'pet:care',
      (
        payload: { petId: PetId; itemId: string; payFrom: 'shared' | 'wallet' },
        ack?: (res: { ok: boolean; error?: string; message?: string }) => void
      ) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const result = careForPet(
          session.roomCode,
          payload.petId,
          payload.itemId,
          session.role,
          payload.payFrom || 'shared'
        );
        if (!result.ok) {
          ack?.(result);
          return;
        }
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);

        const def = PET_CARE_CATALOG[payload.itemId];
        if (def && def.category === 'food') {
          const anim: PetActionAnimationEvent = {
            id: crypto.randomUUID(),
            petId: payload.petId,
            actionType: 'eat',
            byRole: session.role,
            itemEmoji:
              payload.itemId === 'food_wagyu' ? '🥩' : payload.itemId === 'food_pate' ? '🐟' : '🥣',
            speech:
              payload.petId === 'him'
                ? 'Nham nham! Ngon quá 🍖'
                : payload.petId === 'xi'
                  ? 'Chóp chép! Thơm quá 🥣'
                  : payload.petId === 'sau'
                    ? 'Meow~ pate cá ngon xỉu! 🐟'
                    : 'Tẹt măm măm~ đã quá! 🥫',
          };
          io.to(session.roomCode).emit('pet:animation', anim);
        }
        ack?.(result);
      }
    );

    socket.on(
      'pet:drink',
      (
        payload: { petId: PetId },
        ack?: (res: { ok: boolean; error?: string; message?: string }) => void
      ) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const result = giveWaterToPet(session.roomCode, payload.petId, session.role);
        if (!result.ok) {
          ack?.(result);
          return;
        }
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);

        const anim: PetActionAnimationEvent = {
          id: crypto.randomUUID(),
          petId: payload.petId,
          actionType: 'drink',
          byRole: session.role,
          itemEmoji: '💧',
          speech:
            payload.petId === 'him'
              ? 'Ực ực! Mát quá 💧'
              : payload.petId === 'xi'
                ? 'Chẹp chẹp! Đã khát 🫧'
                : payload.petId === 'sau'
                  ? 'Meow~ nước mát rượi! 💧'
                  : 'Tẹt liếm mép~ mát quá! 🫧',
        };
        io.to(session.roomCode).emit('pet:animation', anim);
        ack?.(result);
      }
    );

    socket.on(
      'pet:play_together',
      (
        payload: { petId: PetId },
        ack?: (res: { ok: boolean; completed?: boolean; message: string }) => void
      ) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const result = playTogetherWithPet(
          session.roomCode,
          payload.petId,
          session.role,
          getOnlineRoles(session.roomCode)
        );
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
        ack?.(result);
      }
    );

    socket.on(
      'pet:vet_treat',
      (
        payload: { petId: PetId },
        ack?: (res: { ok: boolean; error?: string; cost?: number; nextCost?: number }) => void
      ) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const result = treatSickPet(session.roomCode, payload.petId, session.role);
        if (!result.ok) {
          ack?.(result);
          return;
        }
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
        ack?.(result);
      }
    );

    socket.on(
      'lucky:claim',
      (
        payload: { eventId: string },
        ack?: (res: { ok: boolean; error?: string; summary?: string }) => void
      ) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const result = claimLuckyEvent(session.roomCode, payload.eventId, session.role);
        if (!result.ok) {
          ack?.(result);
          return;
        }
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
        ack?.(result);
      }
    );

    socket.on('lucky:trigger_test', (ack?: (res: { ok: boolean }) => void) => {
      const session = socketSessions.get(socket.id);
      if (!session) return;
      checkAndSpawnLuckyEvent(session.roomCode, true);
      const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
      if (state) io.to(session.roomCode).emit('room:state', state);
      ack?.({ ok: true });
    });

    socket.on(
      'pet:simulate_stress_test',
      (payload: { petId: PetId }, ack?: (res: { ok: boolean; status: string }) => void) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const res = simulatePetStress(session.roomCode, payload.petId);
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
        ack?.(res);
      }
    );

    // ===== GIAI ĐOẠN 3: CÔNG VIỆC, KPI, NĂNG LƯỢNG & MINI-GAME =====
    socket.on(
      'job:start',
      (
        payload: { jobId: string; isMystery?: boolean; fastMode?: boolean },
        ack?: (res: ActiveJobStartResponse) => void
      ) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const result = startJobSession(
          session.roomCode,
          session.role,
          payload.jobId,
          Boolean(payload.isMystery),
          Boolean(payload.fastMode)
        );
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
        ack?.(result);
      }
    );

    socket.on(
      'job:complete',
      (
        payload: { sessionId: string; score: number; hitRate?: number },
        ack?: (res: JobCompleteResponse) => void
      ) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const result = completeJobSession(
          payload.sessionId,
          Math.max(0, Math.floor(payload.score)),
          Number(payload.hitRate || 0)
        );
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
        ack?.(result);
      }
    );

    socket.on(
      'player:heal',
      (
        payload: { payFrom: 'wallet' | 'shared' },
        ack?: (res: { ok: boolean; error?: string; cost?: number }) => void
      ) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const result = healInjuredPlayer(session.roomCode, session.role, payload.payFrom || 'wallet');
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
        ack?.(result);
      }
    );

    // ===== CÔNG VIỆC CHÍNH: TIỆM HOA TƯƠI & TIỆM TẠP HÓA (KIỂU CƠ NGƠI DÌ ÚT) =====
    socket.on(
      'shop:select_model',
      (payload: { model: MainShopModel }, ack?: (res: { ok: boolean; error?: string }) => void) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const result = selectMainShopModel(session.roomCode, payload.model, session.role);
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
        ack?.(result);
      }
    );

    socket.on(
      'shop:buy_stock',
      (
        payload: { itemId: string; quantity: number; payFrom: 'shared' | 'wallet' },
        ack?: (res: { ok: boolean; error?: string; totalCost?: number; discountApplied?: boolean }) => void
      ) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const result = buyShopStock(
          session.roomCode,
          payload.itemId,
          payload.quantity,
          session.role,
          payload.payFrom || 'shared'
        );
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
        ack?.(result);
      }
    );

    socket.on(
      'shop:sell_order',
      (
        payload: {
          shopModel: MainShopModel;
          customerId: string;
          requiredItemIds: string[];
          offeredItems: { itemId: string; qty: number }[];
        },
        ack?: (res: ReturnType<typeof sellShopOrder>) => void
      ) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const preState = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        const antiTheft = preState?.antiTheftRate ?? 80;
        const result = sellShopOrder(
          session.roomCode,
          payload.shopModel,
          payload.customerId,
          payload.requiredItemIds,
          payload.offeredItems,
          session.role,
          antiTheft
        );
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
        ack?.(result);
      }
    );

    socket.on(
      'shop:liquidate',
      (
        payload: { shopModel: MainShopModel; itemId: string; quantity: number },
        ack?: (res: { ok: boolean; error?: string; proceeds?: number; pnl?: number }) => void
      ) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const result = liquidateShopStock(
          session.roomCode,
          payload.shopModel,
          payload.itemId,
          payload.quantity,
          session.role
        );
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
        ack?.(result);
      }
    );

    socket.on('shop:refresh_market', (ack?: (res: { ok: boolean }) => void) => {
      const session = socketSessions.get(socket.id);
      if (!session) return;
      getOrRefreshMarketPrices(session.roomCode, true);
      const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
      if (state) io.to(session.roomCode).emit('room:state', state);
      ack?.({ ok: true });
    });

    // ===== TRANG TRÍ NỘI THẤT TỰ DO TRONG NHÀ =====
    socket.on(
      'furniture:buy',
      (
        payload: { furnitureId: string; x: number; y: number },
        ack?: (res: { ok: boolean; error?: string; placementId?: string }) => void
      ) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const result = buyAndPlaceFurniture(
          session.roomCode,
          payload.furnitureId,
          payload.x,
          payload.y,
          session.role
        );
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
        ack?.(result);
      }
    );

    socket.on(
      'furniture:move',
      (payload: { placementId: string; x: number; y: number }) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        moveFurniturePlacement(session.roomCode, payload.placementId, payload.x, payload.y);
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
      }
    );

    socket.on('furniture:remove', (payload: { placementId: string }) => {
      const session = socketSessions.get(socket.id);
      if (!session) return;
      removeFurniturePlacement(session.roomCode, payload.placementId);
      const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
      if (state) io.to(session.roomCode).emit('room:state', state);
    });

    // ===== NÔNG TRẠI KIỂU HAY DAY (TRỒNG CÂY, GIA SÚC & CHỢ NÔNG SẢN TỈ GIÁ) =====
    socket.on(
      'farm:plant',
      (
        payload: { plotIndex: number; cropId: string; payFrom: 'shared' | 'wallet' },
        ack?: (res: { ok: boolean; error?: string; message?: string }) => void
      ) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const result = plantCrop(
          session.roomCode,
          payload.plotIndex,
          payload.cropId,
          session.role,
          payload.payFrom || 'shared'
        );
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
        ack?.(result);
      }
    );

    socket.on(
      'farm:harvest',
      (
        payload: { plotIndex: number },
        ack?: (res: { ok: boolean; error?: string; cropName?: string; yieldQty?: number }) => void
      ) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const result = harvestPlot(session.roomCode, payload.plotIndex);
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
        ack?.(result);
      }
    );

    socket.on(
      'farm:expand_plots',
      (ack?: (res: { ok: boolean; error?: string; newCount?: number }) => void) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const result = expandFarmPlots(session.roomCode, session.role);
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
        ack?.(result);
      }
    );

    socket.on(
      'farm:buy_animal',
      (
        payload: { animalType: 'chicken' | 'cow' | 'sheep' },
        ack?: (res: { ok: boolean; error?: string; name?: string }) => void
      ) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const result = buyAnimalPen(session.roomCode, payload.animalType, session.role);
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
        ack?.(result);
      }
    );

    socket.on(
      'farm:feed_animal',
      (
        payload: { animalType: 'chicken' | 'cow' | 'sheep' },
        ack?: (res: { ok: boolean; error?: string; message?: string }) => void
      ) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const result = feedAnimal(session.roomCode, payload.animalType);
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
        ack?.(result);
      }
    );

    socket.on(
      'farm:collect_animal',
      (
        payload: { animalType: 'chicken' | 'cow' | 'sheep' },
        ack?: (res: { ok: boolean; error?: string; produceName?: string; yieldQty?: number }) => void
      ) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const result = collectAnimalProduce(session.roomCode, payload.animalType);
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
        ack?.(result);
      }
    );

    socket.on(
      'farm:sell',
      (
        payload: { produceId: string; quantity: number },
        ack?: (res: { ok: boolean; error?: string; proceeds?: number; pnl?: number; ratePct?: number }) => void
      ) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const result = sellFarmProduce(session.roomCode, payload.produceId, payload.quantity, session.role);
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
        ack?.(result);
      }
    );

    socket.on('farm:refresh_rates', (ack?: (res: { ok: boolean }) => void) => {
      const session = socketSessions.get(socket.id);
      if (!session) return;
      getOrRefreshFarmRates(session.roomCode, true);
      const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
      if (state) io.to(session.roomCode).emit('room:state', state);
      ack?.({ ok: true });
    });

    socket.on(
      'farm:craft',
      (
        payload: { recipeId: string },
        ack?: (res: { ok: boolean; error?: string; productName?: string }) => void
      ) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const result = craftFarmProduct(session.roomCode, payload.recipeId, session.role);
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
        ack?.(result);
      }
    );

    socket.on(
      'farm:truck_fulfill',
      (ack?: (res: { ok: boolean; error?: string; rewardCash?: number; rewardXp?: number }) => void) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const result = fulfillTruckOrder(session.roomCode, session.role);
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
        ack?.(result);
      }
    );

    socket.on(
      'daily:claim',
      (
        payload: { questId: string },
        ack?: (res: { ok: boolean; error?: string; rewardCash?: number; rewardXp?: number }) => void
      ) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const result = claimDailyQuest(session.roomCode, payload.questId, session.role);
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
        ack?.(result);
      }
    );

    socket.on(
      'daily:chest',
      (
        payload: { milestone: number },
        ack?: (res: { ok: boolean; error?: string; rewardCash?: number; bonusText?: string }) => void
      ) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const result = claimDailyChest(session.roomCode, payload.milestone, session.role);
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
        ack?.(result);
      }
    );

    socket.on(
      'daily:checkin',
      (ack?: (res: { ok: boolean; error?: string; streakDays?: number; rewardCash?: number }) => void) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const result = checkInDailyStreak(session.roomCode, session.role);
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
        ack?.(result);
      }
    );

    socket.on(
      'upgrade:buy',
      (
        payload: { upgradeId: UpgradeId },
        ack?: (res: { ok: boolean; error?: string; newLevel?: number }) => void
      ) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const result = buyRoomUpgrade(session.roomCode, payload.upgradeId, session.role);
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
        ack?.(result);
      }
    );

    socket.on(
      'level:claim',
      (
        payload: { level: number },
        ack?: (res: { ok: boolean; error?: string; rewardCash?: number }) => void
      ) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const result = claimCoupleLevelReward(session.roomCode, payload.level, session.role);
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
        ack?.(result);
      }
    );

    socket.on(
      'player:rest',
      (ack?: (res: { ok: boolean; error?: string; energy: number; restLeft: number }) => void) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const result = restAtHome(session.roomCode, session.role);
        const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
        if (state) io.to(session.roomCode).emit('room:state', state);
        ack?.(result);
      }
    );

    // =========================================================================
    // CHẾ ĐỘ CO-OP 2 NGƯỜI THỜI GIAN THỰC "HÀNH TRÌNH HĨM XÍ" (BOKURA: PLANET)
    // =========================================================================
    const getOrInitCoopLobby = (roomCode: string): CoopLobbyState => {
      let lobby = coopLobbies.get(roomCode);
      if (!lobby) {
        lobby = {
          chapterId: 1,
          ready: { male: false, female: false },
          started: false,
          choices: {},
        };
        coopLobbies.set(roomCode, lobby);
      }
      return lobby;
    };

    socket.on('coop:lobby_get', (ack?: (lobby: CoopLobbyState) => void) => {
      const session = socketSessions.get(socket.id);
      if (!session) return;
      const lobby = getOrInitCoopLobby(session.roomCode);
      ack?.(lobby);
      socket.emit('coop:lobby_state', lobby);
    });

    socket.on(
      'coop:lobby_action',
      (payload: {
        action: 'select_chapter' | 'toggle_ready' | 'start' | 'leave';
        chapterId?: number;
      }) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const lobby = getOrInitCoopLobby(session.roomCode);
        if (payload.action === 'select_chapter' && payload.chapterId) {
          lobby.chapterId = Math.max(1, Math.min(5, Math.round(payload.chapterId)));
          lobby.ready = { male: false, female: false };
          lobby.started = false;
          lobby.choices = {};
        } else if (payload.action === 'toggle_ready') {
          lobby.ready[session.role] = !lobby.ready[session.role];
          if (lobby.ready.male && lobby.ready.female) {
            lobby.started = true;
            lobby.choices = {};
          }
        } else if (payload.action === 'start') {
          if (payload.chapterId) {
            lobby.chapterId = Math.max(1, Math.min(5, Math.round(payload.chapterId)));
          }
          lobby.started = true;
          lobby.choices = {};
        } else if (payload.action === 'leave') {
          lobby.ready[session.role] = false;
          lobby.started = false;
          lobby.choices = {};
        }
        io.to(session.roomCode).emit('coop:lobby_state', lobby);
      }
    );

    socket.on(
      'coop:player_sync',
      (payload: { role?: CharacterRole; state: CoopPlayerSyncState }) => {
        const session = socketSessions.get(socket.id);
        if (!session || !payload?.state) return;
        socket.to(session.roomCode).emit('coop:player_synced', {
          role: payload.role || session.role,
          state: payload.state,
        });
      }
    );

    socket.on('coop:world_sync', (world: CoopWorldSyncState) => {
      const session = socketSessions.get(socket.id);
      if (!session || !world) return;
      socket.to(session.roomCode).emit('coop:world_synced', {
        fromRole: session.role,
        world,
      });
    });

    socket.on(
      'coop:push_hit',
      (payload: { targetRole: CharacterRole; vx: number; vy: number; dizzyMs?: number }) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        io.to(session.roomCode).emit('coop:pushed', {
          fromRole: session.role,
          targetRole: payload.targetRole,
          vx: payload.vx,
          vy: payload.vy,
          dizzyMs: payload.dizzyMs ?? 900,
        });
      }
    );

    socket.on('coop:ping', (payload: { emoji: string; label: string; x: number; y: number }) => {
      const session = socketSessions.get(socket.id);
      if (!session) return;
      const evt: CoopPingEvent = {
        id: crypto.randomUUID(),
        fromRole: session.role,
        emoji: String(payload.emoji || '👆').slice(0, 4),
        label: String(payload.label || 'Chú ý!').slice(0, 24),
        x: Number(payload.x || 0),
        y: Number(payload.y || 0),
        createdAt: Date.now(),
      };
      io.to(session.roomCode).emit('coop:pinged', evt);
    });

    socket.on(
      'coop:complete_choice',
      (
        payload: {
          chapterId: number;
          stars: number;
          secretMaleDone: boolean;
          secretFemaleDone: boolean;
          choice: CoopCoupleChoiceId;
          soloMode?: boolean;
          partnerChoice?: CoopCoupleChoiceId;
        },
        ack?: (res: { ok: boolean; waitingPartner?: boolean }) => void
      ) => {
        const session = socketSessions.get(socket.id);
        if (!session) return;
        const lobby = getOrInitCoopLobby(session.roomCode);
        lobby.choices[session.role] = payload.choice;

        if (payload.soloMode) {
          const otherRole: CharacterRole = session.role === 'male' ? 'female' : 'male';
          lobby.choices[otherRole] = payload.partnerChoice || payload.choice;
        }

        if (lobby.choices.male && lobby.choices.female) {
          const result = completeCoopChapter(
            session.roomCode,
            payload.chapterId,
            payload.stars,
            payload.secretMaleDone,
            payload.secretFemaleDone,
            lobby.choices.male,
            lobby.choices.female
          );
          const choicesSnapshot = { ...lobby.choices };
          lobby.started = false;
          lobby.ready = { male: false, female: false };
          lobby.choices = {};
          io.to(session.roomCode).emit('coop:lobby_state', lobby);
          io.to(session.roomCode).emit('coop:completed', {
            ...result,
            choices: choicesSnapshot,
          });
          const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
          if (state) io.to(session.roomCode).emit('room:state', state);
          ack?.({ ok: true, waitingPartner: false });
        } else {
          io.to(session.roomCode).emit('coop:lobby_state', lobby);
          ack?.({ ok: true, waitingPartner: true });
        }
      }
    );

    socket.on('disconnect', () => {
      const session = socketSessions.get(socket.id);
      if (!session) return;
      socketSessions.delete(socket.id);
      removePresence(session.roomCode, session.role, socket.id);

      const lobby = coopLobbies.get(session.roomCode);
      if (lobby) {
        lobby.ready[session.role] = false;
        io.to(session.roomCode).emit('coop:lobby_state', lobby);
      }

      const state = getRoomState(session.roomCode, getOnlineRoles(session.roomCode));
      if (state) {
        io.to(session.roomCode).emit('room:state', state);
      }
      // Lưu ngay lên Cloud DB khi người chơi thoát game
      void saveCloudNow(session.roomCode);
    });
  });
}
