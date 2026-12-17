import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  Hand,
  Heart,
  Lock,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Star,
  Users,
  Wind,
  X,
} from 'lucide-react';
import type { Socket } from 'socket.io-client';
import type {
  CharacterRole,
  CoopCoupleChoiceId,
  CoopLobbyState,
  CoopPingEvent,
  CoopPlayerSyncState,
  CoopWorldSyncState,
  RoomState,
} from '../../../shared/types';
import {
  COOP_CHAPTERS,
  COOP_PINGS,
  isVisibleToRole,
  type CoopChapterDef,
} from '../data/coopChapters';
import { sound } from '../services/sound';

interface CoopAdventureModalProps {
  room: RoomState;
  myRole: CharacterRole;
  socket: Socket;
  onClose: () => void;
}

interface CoopCompletedPayload {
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
  choices?: { male?: CoopCoupleChoiceId; female?: CoopCoupleChoiceId };
}

const PLAYER_W = 34;
const PLAYER_H = 44;
const GRAVITY = 1260;
const MOVE_SPEED = 220;
const JUMP_VEL = -500;

function createInitialPlayer(x: number, y: number): CoopPlayerSyncState {
  return {
    x,
    y,
    vx: 0,
    vy: 0,
    facing: 'right',
    grounded: false,
    carryingKey: false,
    dizzyUntil: 0,
    atGoal: false,
    secretFound: false,
    pushPulse: 0,
  };
}

function createInitialWorld(ch: CoopChapterDef): CoopWorldSyncState {
  return {
    chapterId: ch.id,
    boxes: ch.boxes.map((b) => ({ id: b.id, x: b.x, y: b.y })),
    crossStates: {},
    keyHolder: null,
    keyPos: ch.keySpawn ? { ...ch.keySpawn } : { x: -100, y: -100 },
    codeProgress: 0,
    starsCollected: [],
    checkpointX: ch.spawnMale.x,
    checkpointY: ch.spawnMale.y,
  };
}

function rectsOverlap(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export const CoopAdventureModal: React.FC<CoopAdventureModalProps> = ({
  room,
  myRole,
  socket,
  onClose,
}) => {
  const [screen, setScreen] = useState<'lobby' | 'playing' | 'choice' | 'result'>('lobby');
  const [selectedChapterId, setSelectedChapterId] = useState<number>(1);
  const [soloMode, setSoloMode] = useState<boolean>(false);
  const [activeControlRole, setActiveControlRole] = useState<CharacterRole>(myRole);
  const [lobby, setLobby] = useState<CoopLobbyState>({
    chapterId: 1,
    ready: { male: false, female: false },
    started: false,
    choices: {},
  });
  const [pings, setPings] = useState<CoopPingEvent[]>([]);
  const [hudInfo, setHudInfo] = useState({
    stars: 0,
    secretMale: false,
    secretFemale: false,
    bothAtGoal: false,
    toast: '',
  });
  const [waitingPartnerChoice, setWaitingPartnerChoice] = useState(false);
  const [resultData, setResultData] = useState<CoopCompletedPayload | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const keysRef = useRef({ left: false, right: false, jump: false });
  const activeRoleRef = useRef<CharacterRole>(myRole);
  const soloModeRef = useRef<boolean>(false);
  const playersRef = useRef<Record<CharacterRole, CoopPlayerSyncState>>({
    male: createInitialPlayer(60, 400),
    female: createInitialPlayer(115, 400),
  });
  const worldRef = useRef<CoopWorldSyncState>(createInitialWorld(COOP_CHAPTERS[0]));
  const pingsRef = useRef<CoopPingEvent[]>([]);
  const toastTimerRef = useRef<number>(0);
  const lastSyncSentRef = useRef<number>(0);
  const goalReachedTriggeredRef = useRef<boolean>(false);

  const progressMap = new Map(
    (room.coopProgress || []).map((p) => [p.chapterId, p])
  );

  const chapter =
    COOP_CHAPTERS.find((c) => c.id === selectedChapterId) || COOP_CHAPTERS[0];

  const showToast = useCallback((text: string) => {
    setHudInfo((prev) => ({ ...prev, toast: text }));
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setHudInfo((prev) => ({ ...prev, toast: '' }));
    }, 2400);
  }, []);

  const startChapter = useCallback(
    (chapterId: number, isSolo: boolean) => {
      const ch = COOP_CHAPTERS.find((c) => c.id === chapterId) || COOP_CHAPTERS[0];
      setSelectedChapterId(ch.id);
      setSoloMode(isSolo);
      soloModeRef.current = isSolo;
      setActiveControlRole(myRole);
      activeRoleRef.current = myRole;
      playersRef.current = {
        male: createInitialPlayer(ch.spawnMale.x, ch.spawnMale.y),
        female: createInitialPlayer(ch.spawnFemale.x, ch.spawnFemale.y),
      };
      worldRef.current = createInitialWorld(ch);
      goalReachedTriggeredRef.current = false;
      setWaitingPartnerChoice(false);
      setResultData(null);
      setHudInfo({
        stars: 0,
        secretMale: false,
        secretFemale: false,
        bothAtGoal: false,
        toast: isSolo
          ? '🎮 Chế độ Tập 1 Máy: Bấm nút Đổi Vai để xem cả 2 thế giới!'
          : '🤝 Đã kết nối 2 thế giới! Dùng Ping để dẫn đường cho nhau nhé!',
      });
      setScreen('playing');
      sound.playPop();
    },
    [myRole]
  );

  // Sync lobby & real-time events from Socket.IO
  useEffect(() => {
    socket.emit('coop:lobby_get');

    const onLobbyState = (nextLobby: CoopLobbyState) => {
      setLobby(nextLobby);
      if (nextLobby.chapterId && screen === 'lobby') {
        setSelectedChapterId(nextLobby.chapterId);
      }
      if (nextLobby.started && screen === 'lobby') {
        startChapter(nextLobby.chapterId, false);
      }
    };

    const onPlayerSynced = (payload: { role: CharacterRole; state: CoopPlayerSyncState }) => {
      if (soloModeRef.current) return;
      if (payload.role !== myRole) {
        playersRef.current[payload.role] = payload.state;
      }
    };

    const onWorldSynced = (payload: { fromRole: CharacterRole; world: CoopWorldSyncState }) => {
      if (soloModeRef.current) return;
      if (payload.world.chapterId !== worldRef.current.chapterId) return;
      const mergedStars = Array.from(
        new Set([...worldRef.current.starsCollected, ...payload.world.starsCollected])
      );
      worldRef.current = {
        ...payload.world,
        starsCollected: mergedStars,
      };
    };

    const onPushed = (payload: {
      fromRole: CharacterRole;
      targetRole: CharacterRole;
      vx: number;
      vy: number;
      dizzyMs: number;
    }) => {
      const target = playersRef.current[payload.targetRole];
      if (!target) return;
      target.vx = payload.vx;
      target.vy = payload.vy;
      target.grounded = false;
      target.dizzyUntil = Date.now() + payload.dizzyMs;
      sound.playPop();
      if (payload.targetRole === activeRoleRef.current) {
        showToast('💥 Á á bị đẩy bay rồi!!');
      }
    };

    const onPinged = (evt: CoopPingEvent) => {
      pingsRef.current = [...pingsRef.current.slice(-5), evt];
      setPings([...pingsRef.current]);
      sound.playPop();
    };

    const onCompleted = (data: CoopCompletedPayload) => {
      setWaitingPartnerChoice(false);
      setResultData(data);
      setScreen('result');
      sound.playWin();
    };

    socket.on('coop:lobby_state', onLobbyState);
    socket.on('coop:player_synced', onPlayerSynced);
    socket.on('coop:world_synced', onWorldSynced);
    socket.on('coop:pushed', onPushed);
    socket.on('coop:pinged', onPinged);
    socket.on('coop:completed', onCompleted);

    return () => {
      socket.off('coop:lobby_state', onLobbyState);
      socket.off('coop:player_synced', onPlayerSynced);
      socket.off('coop:world_synced', onWorldSynced);
      socket.off('coop:pushed', onPushed);
      socket.off('coop:pinged', onPinged);
      socket.off('coop:completed', onCompleted);
    };
  }, [socket, myRole, screen, startChapter, showToast]);

  const emitWorldSync = useCallback(() => {
    if (!soloModeRef.current) {
      socket.emit('coop:world_sync', worldRef.current);
    }
  }, [socket]);

  // Action: Push (đẩy thùng / đẩy đối phương bay vui nhộn!)
  const handlePush = useCallback(() => {
    const role = activeRoleRef.current;
    const otherRole: CharacterRole = role === 'male' ? 'female' : 'male';
    const me = playersRef.current[role];
    const partner = playersRef.current[otherRole];
    const world = worldRef.current;
    const dir = me.facing === 'right' ? 1 : -1;
    me.pushPulse = Date.now() + 260;

    let hitSomething = false;

    // 1. Đẩy thùng gỗ
    for (const box of world.boxes) {
      const dx = box.x + 21 - (me.x + PLAYER_W / 2);
      const dy = Math.abs(box.y + 21 - (me.y + PLAYER_H / 2));
      if (Math.abs(dx) < 62 && dy < 44 && (dx === 0 || Math.sign(dx) === dir)) {
        box.x = Math.max(10, Math.min(910, box.x + dir * 44));
        hitSomething = true;
      }
    }

    // 2. Đẩy chính đối phương (đẩy lấy đà hoặc troll rơi hố!)
    const pdx = partner.x + PLAYER_W / 2 - (me.x + PLAYER_W / 2);
    const pdy = Math.abs(partner.y + PLAYER_H / 2 - (me.y + PLAYER_H / 2));
    if (Math.abs(pdx) < 58 && pdy < 46) {
      const pushDir = pdx === 0 ? dir : Math.sign(pdx);
      const vx = pushDir * 350;
      const vy = -290;
      if (soloModeRef.current) {
        partner.vx = vx;
        partner.vy = vy;
        partner.grounded = false;
        partner.dizzyUntil = Date.now() + 850;
      } else {
        socket.emit('coop:push_hit', {
          targetRole: otherRole,
          vx,
          vy,
          dizzyMs: 850,
        });
      }
      hitSomething = true;
      showToast('💨 Đã đẩy đối phương bay vèo!');
    }

    if (hitSomething) {
      sound.playPop();
      emitWorldSync();
    }
  }, [socket, emitWorldSync, showToast]);

  // Action: Interact (bật công tắc biến hình chéo, bấm mật mã, nhặt/chuyền Xương Vàng)
  const handleInteract = useCallback(() => {
    const role = activeRoleRef.current;
    const me = playersRef.current[role];
    const world = worldRef.current;
    const ch = COOP_CHAPTERS.find((c) => c.id === world.chapterId) || COOP_CHAPTERS[0];

    // 1. Nhặt / Thả Chìa khóa Xương Vàng
    if (ch.keySpawn) {
      if (world.keyHolder === role) {
        world.keyHolder = null;
        me.carryingKey = false;
        const dir = me.facing === 'right' ? 1 : -1;
        world.keyPos = {
          x: Math.max(20, Math.min(920, me.x + dir * 48)),
          y: me.y + 10,
        };
        sound.playPop();
        showToast('🦴 Đã chuyền Xương Vàng ra trước!');
        emitWorldSync();
        return;
      } else if (!world.keyHolder) {
        const dist = Math.hypot(
          me.x + PLAYER_W / 2 - world.keyPos.x,
          me.y + PLAYER_H / 2 - world.keyPos.y
        );
        if (dist < 56) {
          world.keyHolder = role;
          me.carryingKey = true;
          sound.playCoin();
          showToast('🦴 Đã nhặt Chìa Khóa Xương Vàng!');
          emitWorldSync();
          return;
        }
      }
    }

    // 2. Bật công tắc Toggle (Biến hình chéo) hoặc Mật mã (Code)
    for (const sw of ch.switches) {
      if (sw.kind === 'hold') continue;
      const near = rectsOverlap(
        me.x - 16,
        me.y - 10,
        PLAYER_W + 32,
        PLAYER_H + 20,
        sw.x,
        sw.y,
        sw.w,
        sw.h
      );
      if (!near) continue;

      if (sw.kind === 'toggle') {
        const nextVal = !world.crossStates[sw.targetId];
        world.crossStates[sw.targetId] = nextVal;
        sound.playCoin();
        showToast(
          nextVal
            ? `✨ Đã kích hoạt ${sw.label}! Thế giới bên kia đã biến hình!`
            : `🔄 Đã tắt ${sw.label}.`
        );
        emitWorldSync();
        return;
      }

      if (sw.kind === 'code' && ch.codeSequence) {
        const expected = ch.codeSequence[world.codeProgress];
        if (expected && expected.id === sw.targetId) {
          world.codeProgress += 1;
          sound.playCoin();
          if (world.codeProgress >= ch.codeSequence.length) {
            world.crossStates['code_bridge'] = true;
            showToast('🎉 ĐÚNG MẬT MÃ! Cầu Ánh Sáng đã hiện ra!');
          } else {
            showToast(`✅ Đúng ký hiệu ${world.codeProgress}/${ch.codeSequence.length}!`);
          }
        } else {
          world.codeProgress = 0;
          sound.playAlert();
          showToast('❌ Sai thứ tự rồi! Nhờ Nam đọc lại mật mã trên bảng neon nhé!');
        }
        emitWorldSync();
        return;
      }
    }
  }, [emitWorldSync, showToast]);

  const handleJump = useCallback(() => {
    const me = playersRef.current[activeRoleRef.current];
    if (me.grounded && Date.now() > me.dizzyUntil) {
      me.vy = JUMP_VEL;
      me.grounded = false;
      sound.playPop();
    }
  }, []);

  const handleSendPing = useCallback(
    (emoji: string, label: string) => {
      const me = playersRef.current[activeRoleRef.current];
      const evt: CoopPingEvent = {
        id: `${Date.now()}`,
        fromRole: activeRoleRef.current,
        emoji,
        label,
        x: me.x + PLAYER_W / 2,
        y: me.y - 10,
        createdAt: Date.now(),
      };
      if (soloModeRef.current) {
        pingsRef.current = [...pingsRef.current.slice(-5), evt];
        setPings([...pingsRef.current]);
        sound.playPop();
      } else {
        socket.emit('coop:ping', { emoji, label, x: evt.x, y: evt.y });
      }
    },
    [socket]
  );

  // Keyboard support for PC testing
  useEffect(() => {
    if (screen !== 'playing') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = true;
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        handleJump();
      }
      if (e.key === 'e' || e.key === 'E') handleInteract();
      if (e.key === 'f' || e.key === 'F') handlePush();
      if (e.key === 'Tab' && soloModeRef.current) {
        e.preventDefault();
        const next: CharacterRole = activeRoleRef.current === 'male' ? 'female' : 'male';
        activeRoleRef.current = next;
        setActiveControlRole(next);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [screen, handleJump, handleInteract, handlePush]);

  // Main 60fps Physics + Dual-World Canvas Render Loop
  useEffect(() => {
    if (screen !== 'playing') return;
    let rafId = 0;
    let lastTs = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.035, (now - lastTs) / 1000);
      lastTs = now;

      const ch = COOP_CHAPTERS.find((c) => c.id === worldRef.current.chapterId) || COOP_CHAPTERS[0];
      const world = worldRef.current;
      const viewRole = activeRoleRef.current;
      const me = playersRef.current[viewRole];
      const partnerRole: CharacterRole = viewRole === 'male' ? 'female' : 'male';
      const partner = playersRef.current[partnerRole];

      // 1. Evaluate Hold Switches (pressed by either player OR any box!)
      const activeHoldTargets = new Set<string>();
      for (const sw of ch.switches) {
        if (sw.kind !== 'hold') continue;
        const pressedByPlayer =
          rectsOverlap(me.x, me.y, PLAYER_W, PLAYER_H, sw.x, sw.y - 6, sw.w, sw.h + 10) ||
          rectsOverlap(partner.x, partner.y, PLAYER_W, PLAYER_H, sw.x, sw.y - 6, sw.w, sw.h + 10);
        const pressedByBox = world.boxes.some((b) =>
          rectsOverlap(b.x, b.y, 42, 42, sw.x, sw.y - 6, sw.w, sw.h + 10)
        );
        if (pressedByPlayer || pressedByBox) {
          activeHoldTargets.add(sw.targetId);
        }
      }

      const isTargetActive = (targetId?: string) => {
        if (!targetId) return true;
        return activeHoldTargets.has(targetId) || Boolean(world.crossStates[targetId]);
      };

      // 2. Build solid platform rectangles for physics
      const solidPlatforms = ch.platforms
        .map((p) => {
          const active = isTargetActive(p.requiresId);
          if (p.requiresId && !p.liftY && !active) return null;
          const y = p.liftY !== undefined && active ? p.liftY : p.y;
          return { ...p, curY: y, active };
        })
        .filter((p): p is NonNullable<typeof p> => Boolean(p));

      // 3. Update active player physics (and in solo mode, apply gravity to idle partner too)
      const rolesToSimulate: CharacterRole[] = soloModeRef.current
        ? ['male', 'female']
        : [viewRole];

      for (const simRole of rolesToSimulate) {
        const p = playersRef.current[simRole];
        const other = playersRef.current[simRole === 'male' ? 'female' : 'male'];
        const isControlled = simRole === viewRole;
        const isDizzy = Date.now() < p.dizzyUntil;

        if (isControlled && !isDizzy) {
          if (keysRef.current.left && !keysRef.current.right) {
            p.vx = -MOVE_SPEED;
            p.facing = 'left';
          } else if (keysRef.current.right && !keysRef.current.left) {
            p.vx = MOVE_SPEED;
            p.facing = 'right';
          } else {
            p.vx *= 0.72;
            if (Math.abs(p.vx) < 8) p.vx = 0;
          }
        } else {
          p.vx *= 0.88;
        }

        p.vy = Math.min(820, p.vy + GRAVITY * dt);
        const prevBottom = p.y + PLAYER_H;

        p.x = Math.max(4, Math.min(ch.worldWidth - PLAYER_W - 4, p.x + p.vx * dt));
        p.y += p.vy * dt;
        p.grounded = false;

        // Platform landing & solid collisions
        for (const plat of solidPlatforms) {
          if (rectsOverlap(p.x, p.y, PLAYER_W, PLAYER_H, plat.x, plat.curY, plat.w, plat.h)) {
            if (p.vy >= 0 && prevBottom <= plat.curY + 18) {
              p.y = plat.curY - PLAYER_H;
              p.vy = 0;
              p.grounded = true;
            }
          }
        }

        // Player Stacking: đứng lên đầu đối phương để nhảy cao hơn!
        if (
          p.vy >= 0 &&
          prevBottom <= other.y + 16 &&
          rectsOverlap(p.x + 4, p.y, PLAYER_W - 8, PLAYER_H, other.x + 2, other.y, PLAYER_W - 4, 16)
        ) {
          p.y = other.y - PLAYER_H;
          p.vy = 0;
          p.grounded = true;
        }

        // Box standing & gentle pushing while walking
        for (const box of world.boxes) {
          if (rectsOverlap(p.x, p.y, PLAYER_W, PLAYER_H, box.x, box.y, 42, 42)) {
            if (p.vy >= 0 && prevBottom <= box.y + 16) {
              p.y = box.y - PLAYER_H;
              p.vy = 0;
              p.grounded = true;
            } else if (isControlled && Math.abs(p.vx) > 20) {
              box.x = Math.max(10, Math.min(ch.worldWidth - 52, box.x + Math.sign(p.vx) * 105 * dt));
            }
          }
        }

        // Spring Mushrooms (Vật thể Biến Hình Chéo!)
        for (const sp of ch.springs) {
          const active = isTargetActive(sp.requiresId);
          if (
            active &&
            rectsOverlap(p.x, p.y, PLAYER_W, PLAYER_H, sp.x, sp.y, sp.w, sp.h)
          ) {
            p.vy = sp.power;
            p.grounded = false;
            sound.playPop();
          }
        }

        // Checkpoints
        for (const cp of ch.checkpoints) {
          if (Math.abs(p.x - cp.x) < 42 && Math.abs(p.y - cp.y) < 60 && world.checkpointX < cp.x) {
            world.checkpointX = cp.x;
            world.checkpointY = cp.y;
            showToast('🚩 Đã lưu Checkpoint!');
            emitWorldSync();
          }
        }

        // Hazards or Fall into pit -> Zero-Frustration Instant Respawn at Checkpoint!
        const hitHazard = ch.hazards.some((hz) =>
          rectsOverlap(p.x + 5, p.y + 8, PLAYER_W - 10, PLAYER_H - 8, hz.x, hz.y, hz.w, hz.h)
        );
        if (hitHazard || p.y > ch.worldHeight + 40) {
          p.x = world.checkpointX + (simRole === 'female' ? 36 : 0);
          p.y = world.checkpointY - 20;
          p.vx = 0;
          p.vy = 0;
          p.dizzyUntil = Date.now() + 500;
          sound.playAlert();
          if (isControlled) {
            showToast('💫 Úi té rồi! Hồi sinh ngay tại Checkpoint!');
          }
        }

        // Carry Golden Bone Key
        if (world.keyHolder === simRole) {
          world.keyPos = { x: p.x + PLAYER_W / 2, y: p.y - 12 };
          p.carryingKey = true;
        } else {
          p.carryingKey = false;
        }

        // Collect Stars & Secrets
        for (const col of ch.collectibles) {
          const dist = Math.hypot(p.x + PLAYER_W / 2 - col.x, p.y + PLAYER_H / 2 - col.y);
          if (dist > 34) continue;
          if (col.kind === 'star' && !world.starsCollected.includes(col.id)) {
            world.starsCollected.push(col.id);
            sound.playCoin();
            emitWorldSync();
          } else if (col.kind === 'secret_male' && simRole === 'male' && !p.secretFound) {
            p.secretFound = true;
            sound.playWin();
            showToast(`✨ Nam hoàn thành Bí mật: ${col.label}!`);
          } else if (col.kind === 'secret_female' && simRole === 'female' && !p.secretFound) {
            p.secretFound = true;
            sound.playWin();
            showToast(`✨ Nữ hoàn thành Bí mật: ${col.label}!`);
          }
        }

        // Check Goal Zone
        p.atGoal = rectsOverlap(
          p.x,
          p.y,
          PLAYER_W,
          PLAYER_H,
          ch.goal.x - 10,
          ch.goal.y,
          ch.goal.w + 20,
          ch.goal.h
        );
      }

      // Check both players at Goal + Key/Gate unlocked
      const keyOk = !ch.goal.requiresKey || Boolean(world.keyHolder);
      const gateOk = isTargetActive(ch.goal.requiresId);
      const bothAtGoal =
        playersRef.current.male.atGoal && playersRef.current.female.atGoal && keyOk && gateOk;

      if (bothAtGoal && !goalReachedTriggeredRef.current) {
        goalReachedTriggeredRef.current = true;
        sound.playWin();
        setScreen('choice');
      }

      // Update lightweight HUD state periodically
      setHudInfo((prev) => {
        const starsCount = world.starsCollected.length;
        const sm = playersRef.current.male.secretFound;
        const sf = playersRef.current.female.secretFound;
        if (
          prev.stars !== starsCount ||
          prev.secretMale !== sm ||
          prev.secretFemale !== sf ||
          prev.bothAtGoal !== bothAtGoal
        ) {
          return { ...prev, stars: starsCount, secretMale: sm, secretFemale: sf, bothAtGoal };
        }
        return prev;
      });

      // Emit ~25Hz Player Sync to partner
      if (!soloModeRef.current && now - lastSyncSentRef.current > 40) {
        lastSyncSentRef.current = now;
        socket.emit('coop:player_sync', { role: viewRole, state: me });
      }

      // =======================================================================
      // RENDER DUAL-WORLD CANVAS (Male = Sunlit Corgi | Female = Twilight Poodle)
      // =======================================================================
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, ch.worldWidth, ch.worldHeight);

        // Sky gradient based on viewing world!
        const sky = ctx.createLinearGradient(0, 0, 0, ch.worldHeight);
        if (viewRole === 'male') {
          sky.addColorStop(0, '#bae6fd');
          sky.addColorStop(0.65, '#fef3c7');
          sky.addColorStop(1, '#fde68a');
        } else {
          sky.addColorStop(0, '#c4b5fd');
          sky.addColorStop(0.6, '#fbcfe8');
          sky.addColorStop(1, '#fed7aa');
        }
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, ch.worldWidth, ch.worldHeight);

        // Decorative sun/moon & soft clouds
        ctx.fillStyle = viewRole === 'male' ? 'rgba(254,240,138,0.85)' : 'rgba(255,255,255,0.75)';
        ctx.beginPath();
        ctx.arc(viewRole === 'male' ? 110 : 840, 72, 34, 0, Math.PI * 2);
        ctx.fill();

        // Neon Code Billboard for Chapter 4 (CHỈ MÁY NAM NHÌN THẤY RÕ MẬT MÃ!)
        if (ch.codeSequence) {
          ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
          ctx.beginPath();
          ctx.roundRect(270, 56, 260, 74, 16);
          ctx.fill();
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 3;
          ctx.stroke();

          ctx.fillStyle = '#e0f2fe';
          ctx.font = 'bold 12px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(
            viewRole === 'male'
              ? '📡 BẢNG MẬT MÃ (Đọc cho Nữ bấm!)'
              : '📡 BẢNG MẬT MÃ (Chỉ máy Nam thấy rõ!)',
            400,
            78
          );
          ctx.font = 'bold 26px sans-serif';
          ch.codeSequence.forEach((item, idx) => {
            const x = 335 + idx * 65;
            const done = idx < world.codeProgress;
            ctx.fillStyle = done ? '#4ade80' : '#ffffff';
            ctx.fillText(viewRole === 'male' || done ? item.symbol : '❓', x, 114);
          });
        }

        // Checkpoints flags
        for (const cp of ch.checkpoints) {
          const reached = world.checkpointX >= cp.x;
          ctx.fillStyle = '#78350f';
          ctx.fillRect(cp.x, cp.y - 36, 4, 48);
          ctx.fillStyle = reached ? '#22c55e' : '#94a3b8';
          ctx.beginPath();
          ctx.moveTo(cp.x + 4, cp.y - 36);
          ctx.lineTo(cp.x + 30, cp.y - 26);
          ctx.lineTo(cp.x + 4, cp.y - 16);
          ctx.fill();
        }

        // Platforms (with Asymmetric Dual-World Visibility!)
        for (const p of ch.platforms) {
          const active = isTargetActive(p.requiresId);
          if (p.requiresId && !p.liftY && !active) {
            // Dashed outline showing inactive bridge
            ctx.save();
            ctx.setLineDash([6, 6]);
            ctx.strokeStyle = 'rgba(180,83,9,0.45)';
            ctx.lineWidth = 2;
            ctx.strokeRect(p.x, p.y, p.w, p.h);
            ctx.restore();
            continue;
          }

          const curY = p.liftY !== undefined && active ? p.liftY : p.y;
          const visible = isVisibleToRole(p.visibleTo, viewRole);

          if (!visible) {
            // Invisible on this phone -> faint shimmer only so partner MUST guide!
            ctx.save();
            ctx.setLineDash([4, 8]);
            ctx.strokeStyle = 'rgba(255,255,255,0.22)';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(p.x, curY, p.w, p.h);
            ctx.restore();
            continue;
          }

          if (p.style === 'ground') {
            ctx.fillStyle = viewRole === 'male' ? '#65a30d' : '#a855f7';
            ctx.fillRect(p.x, curY, p.w, 12);
            ctx.fillStyle = viewRole === 'male' ? '#b45309' : '#6b21a8';
            ctx.fillRect(p.x, curY + 12, p.w, p.h - 12);
          } else if (p.style === 'cloud') {
            ctx.fillStyle = p.visibleTo === 'male' ? '#38bdf8' : '#f472b6';
            ctx.beginPath();
            ctx.roundRect(p.x, curY, p.w, p.h, 10);
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.stroke();
          } else if (p.style === 'bridge') {
            ctx.fillStyle = '#f59e0b';
            ctx.beginPath();
            ctx.roundRect(p.x, curY, p.w, p.h, 6);
            ctx.fill();
            ctx.strokeStyle = '#78350f';
            ctx.lineWidth = 2;
            ctx.stroke();
          } else {
            ctx.fillStyle = '#d97706';
            ctx.beginPath();
            ctx.roundRect(p.x, curY, p.w, p.h, 6);
            ctx.fill();
          }
        }

        // Hazards (Hidden Thorns — only visible on Female phone in asymmetric chapters!)
        for (const hz of ch.hazards) {
          if (!isVisibleToRole(hz.visibleTo, viewRole)) continue;
          ctx.fillStyle = '#e11d48';
          const spikes = Math.max(3, Math.floor(hz.w / 14));
          const sw = hz.w / spikes;
          for (let i = 0; i < spikes; i++) {
            ctx.beginPath();
            ctx.moveTo(hz.x + i * sw, hz.y + hz.h);
            ctx.lineTo(hz.x + i * sw + sw / 2, hz.y);
            ctx.lineTo(hz.x + (i + 1) * sw, hz.y + hz.h);
            ctx.fill();
          }
        }

        // Switches
        for (const sw of ch.switches) {
          const visible = isVisibleToRole(sw.visibleTo, viewRole);
          const active = isTargetActive(sw.targetId);
          ctx.save();
          ctx.globalAlpha = visible ? 1 : 0.35;
          ctx.fillStyle = active ? '#22c55e' : sw.color;
          ctx.beginPath();
          ctx.roundRect(sw.x, sw.y + (active && sw.kind === 'hold' ? 5 : 0), sw.w, sw.h, 6);
          ctx.fill();
          ctx.font = 'bold 12px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#1e293b';
          ctx.fillText(sw.symbol ? `${sw.symbol} ${sw.label}` : sw.label, sw.x + sw.w / 2, sw.y - 6);
          ctx.restore();
        }

        // Spring Mushrooms (Cross-World Transforming Object!)
        for (const sp of ch.springs) {
          const active = isTargetActive(sp.requiresId);
          ctx.fillStyle = active ? '#f43f5e' : '#94a3b8';
          ctx.beginPath();
          ctx.roundRect(sp.x, sp.y + (active ? 0 : 12), sp.w, active ? sp.h : 12, 10);
          ctx.fill();
          ctx.font = '14px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(active ? '🍄 Bật!' : '🎈 Xẹp', sp.x + sp.w / 2, sp.y - 4);
        }

        // Pushable Crates
        for (const box of world.boxes) {
          ctx.fillStyle = '#b45309';
          ctx.beginPath();
          ctx.roundRect(box.x, box.y, 42, 42, 6);
          ctx.fill();
          ctx.strokeStyle = '#fef3c7';
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.font = '18px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('📦', box.x + 21, box.y + 28);
        }

        // Golden Bone Key
        if (ch.keySpawn) {
          ctx.font = '24px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('🦴', world.keyPos.x, world.keyPos.y + 8);
        }

        // Goal Portal
        const goalUnlocked = keyOk && gateOk;
        ctx.fillStyle = goalUnlocked ? 'rgba(250, 204, 21, 0.35)' : 'rgba(100, 116, 139, 0.35)';
        ctx.beginPath();
        ctx.roundRect(ch.goal.x, ch.goal.y, ch.goal.w, ch.goal.h, 24);
        ctx.fill();
        ctx.strokeStyle = goalUnlocked ? '#f59e0b' : '#64748b';
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.font = '24px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(goalUnlocked ? '🏡' : '🔒', ch.goal.x + ch.goal.w / 2, ch.goal.y + 42);
        ctx.font = 'bold 11px sans-serif';
        ctx.fillStyle = '#451a03';
        ctx.fillText(
          goalUnlocked ? 'ĐÍCH ĐÔI' : ch.goal.requiresKey ? 'Cần Xương 🦴' : 'Đang khóa',
          ch.goal.x + ch.goal.w / 2,
          ch.goal.y - 8
        );

        // Collectibles (Stars & Secret Role Items)
        const bob = Math.sin(now / 260) * 4;
        for (const col of ch.collectibles) {
          if (col.kind === 'star' && world.starsCollected.includes(col.id)) continue;
          if (col.kind === 'secret_male' && (viewRole !== 'male' || playersRef.current.male.secretFound))
            continue;
          if (
            col.kind === 'secret_female' &&
            (viewRole !== 'female' || playersRef.current.female.secretFound)
          )
            continue;
          ctx.font = '22px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(col.emoji, col.x, col.y + bob);
        }

        // Draw Male & Female Chibi Characters
        (['male', 'female'] as CharacterRole[]).forEach((r) => {
          const pl = playersRef.current[r];
          const isMe = r === viewRole;
          const dizzy = Date.now() < pl.dizzyUntil;
          const pushing = Date.now() < pl.pushPulse;

          ctx.save();
          // Shadow
          ctx.fillStyle = 'rgba(0,0,0,0.16)';
          ctx.beginPath();
          ctx.ellipse(pl.x + PLAYER_W / 2, pl.y + PLAYER_H, 14, 4, 0, 0, Math.PI * 2);
          ctx.fill();

          // Body
          ctx.fillStyle = r === 'male' ? '#38bdf8' : '#fb7185';
          ctx.beginPath();
          ctx.roundRect(pl.x + 5, pl.y + 18, PLAYER_W - 10, PLAYER_H - 20, 9);
          ctx.fill();

          // Head
          ctx.fillStyle = '#fde6d2';
          ctx.beginPath();
          ctx.arc(pl.x + PLAYER_W / 2, pl.y + 13, 13, 0, Math.PI * 2);
          ctx.fill();

          // Hair
          ctx.fillStyle = r === 'male' ? '#334155' : '#7c2d12';
          ctx.beginPath();
          ctx.arc(pl.x + PLAYER_W / 2, pl.y + 9, 13, Math.PI, Math.PI * 2);
          ctx.fill();

          // Eyes
          const eyeOff = pl.facing === 'right' ? 3 : -3;
          ctx.fillStyle = '#1e293b';
          ctx.beginPath();
          ctx.arc(pl.x + PLAYER_W / 2 - 4 + eyeOff, pl.y + 13, 2, 0, Math.PI * 2);
          ctx.arc(pl.x + PLAYER_W / 2 + 4 + eyeOff, pl.y + 13, 2, 0, Math.PI * 2);
          ctx.fill();

          // Name tag
          ctx.font = 'bold 10px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = isMe ? '#0f172a' : '#475569';
          ctx.fillText(
            `${r === 'male' ? '👦 Nam' : '👧 Nữ'}${isMe ? ' (Bạn)' : ''}`,
            pl.x + PLAYER_W / 2,
            pl.y - 6
          );

          if (dizzy) {
            ctx.font = '16px sans-serif';
            ctx.fillText('💫', pl.x + PLAYER_W / 2, pl.y - 18);
          } else if (pushing) {
            ctx.font = '16px sans-serif';
            ctx.fillText('💨', pl.x + PLAYER_W / 2 + (pl.facing === 'right' ? 22 : -22), pl.y + 24);
          }
          ctx.restore();
        });

        // Draw Live Pings (pulsing ring + speech bubble!)
        const activePings = pingsRef.current.filter((pg) => Date.now() - pg.createdAt < 3500);
        pingsRef.current = activePings;
        for (const pg of activePings) {
          const age = (Date.now() - pg.createdAt) / 3500;
          ctx.save();
          ctx.globalAlpha = 1 - age * 0.7;
          ctx.strokeStyle = pg.fromRole === 'male' ? '#0284c7' : '#db2777';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(pg.x, pg.y + 18, 18 + age * 26, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.roundRect(pg.x - 48, pg.y - 26, 96, 24, 12);
          ctx.fill();
          ctx.stroke();
          ctx.font = 'bold 11px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#0f172a';
          ctx.fillText(`${pg.emoji} ${pg.label}`, pg.x, pg.y - 10);
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [screen, socket, emitWorldSync, showToast]);

  const handleSubmitChoice = (choice: CoopCoupleChoiceId) => {
    setWaitingPartnerChoice(true);
    socket.emit(
      'coop:complete_choice',
      {
        chapterId: chapter.id,
        stars: Math.max(1, hudInfo.stars),
        secretMaleDone: hudInfo.secretMale,
        secretFemaleDone: hudInfo.secretFemale,
        choice,
        soloMode,
        partnerChoice: choice,
      },
      (res?: { ok: boolean; waitingPartner?: boolean }) => {
        if (res && !res.waitingPartner) {
          setWaitingPartnerChoice(false);
        }
      }
    );
  };

  const handleExit = () => {
    socket.emit('coop:lobby_action', { action: 'leave' });
    onClose();
  };

  const partnerRole: CharacterRole = myRole === 'male' ? 'female' : 'male';
  const partnerOnline = room.players[partnerRole].online;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-2">
      <div className="w-full max-w-2xl max-h-[94vh] bg-[#fffaf2] rounded-3xl border-2 border-[#e5d2bc] shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 py-2.5 bg-gradient-to-r from-sky-100 via-amber-50 to-rose-100 border-b border-[#e5d2bc] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xl">🧭</span>
            <div className="min-w-0">
              <h3 className="text-sm font-black text-[#4a3228] truncate">
                Hành Trình Co-op 2 Thế Giới
              </h3>
              <p className="text-[10px] font-bold text-[#8c705f] truncate">
                {screen === 'playing'
                  ? `${chapter.title} • ${
                      activeControlRole === 'male'
                        ? '☀️ Thế Giới Corgi (Nam)'
                        : '🌅 Thế Giới Poodle (Nữ)'
                    }`
                  : 'Giải đố bất đối xứng 2 màn hình kiểu BOKURA: planet'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {screen === 'playing' && (
              <button
                type="button"
                onClick={() => startChapter(chapter.id, soloMode)}
                title="Chơi lại chương này"
                className="p-1.5 rounded-full bg-white border border-amber-200 text-amber-800 hover:bg-amber-50"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={handleExit}
              className="p-1.5 rounded-full bg-white/90 hover:bg-rose-100 text-rose-700 border border-rose-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ================================================================= */}
        {/* SCREEN 1: LOBBY & CHỌN CHƯƠNG                                     */}
        {/* ================================================================= */}
        {screen === 'lobby' && (
          <div className="p-3.5 overflow-y-auto space-y-3">
            {/* Trạng thái 2 máy Online */}
            <div className="p-3 rounded-2xl bg-gradient-to-r from-sky-50 to-rose-50 border border-amber-200 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-amber-700 shrink-0" />
                <div className="text-[11px] font-bold text-[#5c4538]">
                  <div>
                    👦 Nam:{' '}
                    <span className={room.players.male.online ? 'text-emerald-700 font-black' : 'text-stone-400'}>
                      {room.players.male.online ? 'Online' : 'Offline'}
                    </span>
                    {lobby.ready.male && ' • ✅ Sẵn sàng'}
                  </div>
                  <div>
                    👧 Nữ:{' '}
                    <span className={room.players.female.online ? 'text-emerald-700 font-black' : 'text-stone-400'}>
                      {room.players.female.online ? 'Online' : 'Offline'}
                    </span>
                    {lobby.ready.female && ' • ✅ Sẵn sàng'}
                  </div>
                </div>
              </div>
              <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-white border border-amber-200 text-amber-900">
                {partnerOnline ? '🟢 Đủ 2 máy!' : '🟡 Chờ máy kia / Tập 1 máy'}
              </span>
            </div>

            {/* Danh sách 5 Chương */}
            <div className="space-y-2">
              {COOP_CHAPTERS.map((ch) => {
                const prog = progressMap.get(ch.id);
                const prevDone = ch.id === 1 || Boolean(progressMap.get(ch.id - 1)?.completed);
                const unlocked = prevDone;
                const isSelected = selectedChapterId === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => {
                      setSelectedChapterId(ch.id);
                      socket.emit('coop:lobby_action', {
                        action: 'select_chapter',
                        chapterId: ch.id,
                      });
                    }}
                    className={`w-full text-left p-3 rounded-2xl border-2 transition ${
                      !unlocked
                        ? 'bg-stone-100 border-stone-200 opacity-60 cursor-not-allowed'
                        : isSelected
                          ? 'bg-amber-50 border-amber-500 shadow-sm'
                          : 'bg-white border-[#ead9c6] hover:border-amber-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs font-black text-[#4a3228] flex items-center gap-1.5">
                          {!unlocked && <Lock className="w-3.5 h-3.5 text-stone-400" />}
                          {prog?.completed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                          <span>{ch.title}</span>
                        </div>
                        <p className="text-[10.5px] font-bold text-[#8c705f] mt-0.5">{ch.subtitle}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-xs">
                          {[1, 2, 3].map((s) => (
                            <span
                              key={s}
                              className={
                                (prog?.bestStars || 0) >= s ? 'opacity-100' : 'opacity-25 grayscale'
                              }
                            >
                              ⭐
                            </span>
                          ))}
                        </div>
                        <div className="text-[9.5px] font-black text-emerald-700">{ch.rewardText}</div>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-1 mt-1.5">
                      {ch.mechanicTags.map((tag) => (
                        <span
                          key={tag}
                          className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-amber-100/80 text-amber-900"
                        >
                          {tag}
                        </span>
                      ))}
                      {ch.firstClearGift && (
                        <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-rose-100 text-rose-700">
                          🎁 {ch.firstClearGift}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Nút hành động */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() =>
                  socket.emit('coop:lobby_action', {
                    action: 'toggle_ready',
                    chapterId: selectedChapterId,
                  })
                }
                className={`py-2.5 px-3 rounded-2xl font-black text-xs shadow-sm active:scale-95 transition flex items-center justify-center gap-1.5 ${
                  lobby.ready[myRole]
                    ? 'bg-emerald-500 text-white'
                    : 'bg-gradient-to-r from-sky-500 to-rose-500 text-white'
                }`}
              >
                <Compass className="w-4 h-4" />
                {lobby.ready[myRole]
                  ? '✅ Đã Sẵn Sàng (Đang chờ đối phương...)'
                  : `🤝 Sẵn Sàng Chơi 2 Máy (Chương ${selectedChapterId})`}
              </button>

              <button
                type="button"
                onClick={() => startChapter(selectedChapterId, true)}
                className="py-2.5 px-3 rounded-2xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-950 font-black text-xs active:scale-95 transition flex items-center justify-center gap-1.5"
              >
                <RefreshCw className="w-4 h-4" />
                🎮 Tập Chơi 1 Máy (Đổi Nam ↔ Nữ)
              </button>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* SCREEN 2: CHƠI REAL-TIME 2D CANVAS                                */}
        {/* ================================================================= */}
        {screen === 'playing' && (
          <div className="p-2.5 flex flex-col gap-2 overflow-y-auto">
            {/* Thanh trạng thái & Gợi ý Bí Mật riêng từng máy */}
            <div className="flex flex-wrap items-center justify-between gap-1.5 bg-white px-2.5 py-1.5 rounded-2xl border border-[#ead9c6] text-[10.5px] font-black text-[#5c4538]">
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-0.5 text-amber-600">
                  <Star className="w-3.5 h-3.5 fill-amber-400" /> {hudInfo.stars}/3
                </span>
                <span className="text-[10px] text-rose-700 truncate max-w-[260px] sm:max-w-[380px]">
                  {activeControlRole === 'male'
                    ? chapter.secretHintMale
                    : chapter.secretHintFemale}
                </span>
              </div>
              {soloMode && (
                <button
                  type="button"
                  onClick={() => {
                    const next: CharacterRole = activeRoleRef.current === 'male' ? 'female' : 'male';
                    activeRoleRef.current = next;
                    setActiveControlRole(next);
                    sound.playPop();
                  }}
                  className="px-2.5 py-1 rounded-xl bg-indigo-600 text-white text-[10px] font-black flex items-center gap-1 active:scale-95"
                >
                  <RefreshCw className="w-3 h-3" />
                  Đổi sang {activeControlRole === 'male' ? '👧 Nữ (Thế Giới Hồng)' : '👦 Nam (Thế Giới Xanh)'}
                </button>
              )}
            </div>

            {/* Canvas World */}
            <div className="relative w-full rounded-2xl overflow-hidden border-2 border-[#d9c1a7] bg-sky-100 shadow-inner">
              <canvas
                ref={canvasRef}
                width={chapter.worldWidth}
                height={chapter.worldHeight}
                className="w-full h-auto block select-none touch-none"
              />
              {hudInfo.toast && (
                <div className="absolute top-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-slate-900/85 text-white text-[11px] font-black shadow-md whitespace-nowrap max-w-[92%] truncate">
                  {hudInfo.toast}
                </div>
              )}
              {pings.length > 0 && (
                <div className="sr-only">{pings.length}</div>
              )}
            </div>

            {/* Thanh 6 Ping Nhanh 1 chạm (Giao tiếp không cần mic!) */}
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
              {COOP_PINGS.map((pg) => (
                <button
                  key={pg.label}
                  type="button"
                  onClick={() => handleSendPing(pg.emoji, pg.label)}
                  className="shrink-0 px-2 py-1 rounded-xl bg-white hover:bg-amber-50 border border-[#e5d2bc] text-[10px] font-black text-[#5c4538] active:scale-90 transition"
                >
                  {pg.emoji} {pg.label}
                </button>
              ))}
            </div>

            {/* Cụm nút điều khiển cảm ứng Mobile-First */}
            <div className="flex items-center justify-between gap-2 pt-0.5 select-none">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onPointerDown={() => {
                    keysRef.current.left = true;
                  }}
                  onPointerUp={() => {
                    keysRef.current.left = false;
                  }}
                  onPointerLeave={() => {
                    keysRef.current.left = false;
                  }}
                  className="w-14 h-12 rounded-2xl bg-amber-100 active:bg-amber-300 border-2 border-amber-300 flex items-center justify-center text-amber-950 shadow-sm touch-none"
                >
                  <ArrowLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onPointerDown={() => {
                    keysRef.current.right = true;
                  }}
                  onPointerUp={() => {
                    keysRef.current.right = false;
                  }}
                  onPointerLeave={() => {
                    keysRef.current.right = false;
                  }}
                  className="w-14 h-12 rounded-2xl bg-amber-100 active:bg-amber-300 border-2 border-amber-300 flex items-center justify-center text-amber-950 shadow-sm touch-none"
                >
                  <ArrowRight className="w-6 h-6" />
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onPointerDown={handlePush}
                  className="px-3 h-12 rounded-2xl bg-sky-500 active:bg-sky-600 text-white font-black text-xs flex items-center gap-1 shadow-sm touch-none"
                >
                  <Wind className="w-4 h-4" /> Đẩy
                </button>
                <button
                  type="button"
                  onPointerDown={handleInteract}
                  className="px-3 h-12 rounded-2xl bg-amber-500 active:bg-amber-600 text-white font-black text-xs flex items-center gap-1 shadow-sm touch-none"
                >
                  <Hand className="w-4 h-4" /> Bấm
                </button>
                <button
                  type="button"
                  onPointerDown={handleJump}
                  className="px-4 h-12 rounded-2xl bg-rose-500 active:bg-rose-600 text-white font-black text-xs shadow-sm touch-none"
                >
                  🦘 Nhảy
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* SCREEN 3: HÒM LỰA CHỌN ĐÔI CUỐI CHƯƠNG (COUPLE CHOICE)           */}
        {/* ================================================================= */}
        {screen === 'choice' && (
          <div className="p-5 space-y-4 text-center overflow-y-auto">
            <div className="text-4xl">🎁💞</div>
            <div>
              <h4 className="text-base font-black text-[#4a3228]">
                Cả 2 đã chạm Đích Đôi {chapter.title}!
              </h4>
              <p className="text-xs font-bold text-[#8c705f] mt-1">
                Hãy bí mật chọn cách chia Kho Báu cuối màn (máy kia sẽ không thấy lựa chọn của bạn cho đến khi mở quà!):
              </p>
            </div>

            {waitingPartnerChoice ? (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs font-black text-amber-900 animate-pulse">
                ⏳ Đã khóa lựa chọn! Đang chờ đối phương bấm chọn...
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-left">
                <button
                  type="button"
                  onClick={() => handleSubmitChoice('shared_fund')}
                  className="p-3.5 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border-2 border-emerald-300 space-y-1 active:scale-95 transition"
                >
                  <div className="text-2xl">🏦</div>
                  <div className="text-xs font-black text-emerald-950">Góp Quỹ Chung</div>
                  <p className="text-[10px] font-bold text-emerald-800">
                    Nếu cả 2 cùng chọn: thưởng thêm <b>+15% tiền</b> vào Quỹ chung!
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => handleSubmitChoice('gift_partner')}
                  className="p-3.5 rounded-2xl bg-rose-50 hover:bg-rose-100 border-2 border-rose-300 space-y-1 active:scale-95 transition"
                >
                  <div className="text-2xl">💝</div>
                  <div className="text-xs font-black text-rose-950">Tặng Ví Người Kia</div>
                  <p className="text-[10px] font-bold text-rose-800">
                    Gửi trọn phần thưởng của mình sang ví riêng cho đối phương mua đồ!
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => handleSubmitChoice('pet_treat')}
                  className="p-3.5 rounded-2xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-300 space-y-1 active:scale-95 transition"
                >
                  <div className="text-2xl">🐾</div>
                  <div className="text-xs font-black text-amber-950">Mua Quà Hĩm & Xí</div>
                  <p className="text-[10px] font-bold text-amber-800">
                    Hồi ngay <b>+25 Vui & +25 Gắn kết</b> cho cả Hĩm và Xí + góp quỹ!
                  </p>
                </button>
              </div>
            )}
          </div>
        )}

        {/* ================================================================= */}
        {/* SCREEN 4: KẾT QUẢ & TRAO THƯỞNG                                   */}
        {/* ================================================================= */}
        {screen === 'result' && resultData && (
          <div className="p-5 space-y-3.5 text-center overflow-y-auto">
            <div className="text-3xl">{'⭐'.repeat(resultData.stars)}</div>
            <h4 className="text-base font-black text-[#4a3228]">
              Hoàn Thành Chương {resultData.chapterId}!
            </h4>
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-black text-rose-900 flex items-center justify-center gap-1.5">
              <Heart className="w-4 h-4 fill-rose-500 text-rose-500 shrink-0" />
              <span>{resultData.choiceSummary}</span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-black">
              <div className="p-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900">
                💰 Tổng thưởng: +{Math.round(resultData.totalCash / 1000)}kđ
              </div>
              <div className="p-2.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900">
                <Sparkles className="w-3.5 h-3.5 inline mr-1" />+{resultData.xpGained} Couple EXP
              </div>
            </div>

            {resultData.firstClearGift && (
              <div className="p-2.5 rounded-2xl bg-gradient-to-r from-amber-100 to-rose-100 border border-amber-300 text-xs font-black text-amber-950">
                {resultData.firstClearGift}
              </div>
            )}

            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setScreen('lobby')}
                className="px-4 py-2 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-black"
              >
                Chọn Chương Khác
              </button>
              {resultData.chapterId < 5 && (
                <button
                  type="button"
                  onClick={() => startChapter(resultData.chapterId + 1, soloMode)}
                  className="px-4 py-2 rounded-2xl bg-gradient-to-r from-sky-500 to-rose-500 text-white text-xs font-black shadow-sm"
                >
                  Chơi tiếp Chương {resultData.chapterId + 1} →
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
