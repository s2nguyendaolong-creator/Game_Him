import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Check, ChevronLeft, ChevronRight, Droplets, Expand, FlipHorizontal2, Gift, Hammer, Lock, ShieldCheck, Shirt, Sparkles, Trash2, Utensils, X } from 'lucide-react';
import type { CharacterRole, HeartBurstEvent, PetActionAnimationEvent, PetId, RenovationSlotId, RoomState } from '../../../shared/types';
import { FURNITURE_CATALOG, type FurnitureLayer } from '../data/furnitureCatalog';
import { HOUSE_EXPANSION_PLANS } from '../data/houseExpansions';
import { LIVING_RENOVATION_SLOTS } from '../data/renovationCatalog';
import { AdorableFurnitureSprite } from './AdorableFurnitureSprite';
import { AdorableLivingRoomBg } from './AdorableLivingRoomBg';
import {
  FemaleChibi,
  HimCorgiSprite,
  MaleChibi,
  SauCatSprite,
  TetCatSprite,
  XiPoodleSprite,
  type PetMood,
} from './ChibiSprites';
import { loadPetAccessories, onPetAccessoryChange, type PetAccessoryId } from '../services/petAccessories';
import { sound } from '../services/sound';
import {
  getTimeOfDayLabel,
  loadTimeOfDayMode,
  nextTimeOfDayMode,
  resolveTimeOfDay,
  saveTimeOfDayMode,
  type TimeOfDayMode,
} from '../utils/timeOfDay';

interface HomeSceneProps {
  room: RoomState;
  myRole: CharacterRole;
  hearts: HeartBurstEvent[];
  petSpeech: Partial<Record<PetId, string>>;
  petAnims: Partial<Record<PetId, PetActionAnimationEvent>>;
  onMove: (x: number, y: number) => void;
  onPatPet: (petId: PetId) => void;
  onQuickFeed: (petId: PetId) => void;
  onQuickDrink: (petId: PetId) => void;
  onOpenWardrobe: () => void;
  onExpandHouse: () => void;
  onOpenPetCare: () => void;
  onBuyFurniture: (furnitureId: string, x: number, y: number) => void;
  onMoveFurniture: (placementId: string, x: number, y: number) => void;
  onTransformFurniture: (placementId: string, scale?: number, flipX?: boolean) => void;
  onChangeFurnitureSkin: (placementId: string, skinId: string) => void;
  onPinFurniture: (placementId: string, pinned: boolean) => void;
  onRemoveFurniture: (placementId: string) => void;
  onRenovateRoom: (slotId: RenovationSlotId, styleId: string, price: number, label: string) => void;
  onClaimLivingChest: () => void;
  onSaveLayout: (slotKey: string, name: string) => void;
  onLoadLayout: (slotKey: string) => void;
}

const WORLD_WIDTH = 980;

export const HomeScene: React.FC<HomeSceneProps> = ({
  room,
  myRole,
  hearts,
  petSpeech,
  petAnims,
  onMove,
  onPatPet,
  onQuickFeed,
  onQuickDrink,
  onOpenWardrobe,
  onExpandHouse,
  onOpenPetCare,
  onBuyFurniture,
  onMoveFurniture,
  onTransformFurniture,
  onChangeFurnitureSkin,
  onPinFurniture,
  onRemoveFurniture,
  onRenovateRoom,
  onClaimLivingChest,
  onSaveLayout,
  onLoadLayout,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef({ active: false, startX: 0, startScrollLeft: 0, moved: false });
  const furnDragRef = useRef<{
    id: string;
    startClientX: number;
    startClientY: number;
    moved: boolean;
    x: number;
    y: number;
  } | null>(null);
  const [draggingFurn, setDraggingFurn] = useState<{ id: string; x: number; y: number } | null>(null);
  const [tapRipple, setTapRipple] = useState<{ id: number; x: number; y: number } | null>(null);
  const [expandModalOpen, setExpandModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState<'expand' | 'decor'>('expand');
  const [decorFilter, setDecorFilter] = useState<'all' | FurnitureLayer>('all');
  const [movingFurnitureId, setMovingFurnitureId] = useState<string | null>(null);
  const [decorLocked, setDecorLocked] = useState<boolean>(true); // Mặc định khóa kéo đồ để quẹt ngang mượt mà!
  const [renovateOpen, setRenovateOpen] = useState(false);
  const [activeSlotId, setActiveSlotId] = useState<RenovationSlotId>('sofa');
  const [previewStyles, setPreviewStyles] = useState<Partial<Record<RenovationSlotId, string>>>({});
  const [makeoverFx, setMakeoverFx] = useState<{ id: number; x: number; y: number } | null>(null);
  const [photoMode, setPhotoMode] = useState(false);
  const [interactMsg, setInteractMsg] = useState<string | null>(null);
  const bgmIndexRef = useRef(0);
  const [timeMode, setTimeMode] = useState<TimeOfDayMode>(() => loadTimeOfDayMode());
  const [, setTimeTick] = useState(0);
  const [petAcc, setPetAcc] = useState<Record<PetId, PetAccessoryId>>(() => loadPetAccessories());

  useEffect(() => {
    const unsub = onPetAccessoryChange(setPetAcc);
    const t = window.setInterval(() => setTimeTick((n) => n + 1), 60_000);
    return () => {
      unsub();
      window.clearInterval(t);
    };
  }, []);

  const timeOfDay = resolveTimeOfDay(timeMode);
  const timeBadge = getTimeOfDayLabel(timeMode, timeOfDay);

  const handleCycleTime = () => {
    sound.playPop();
    const next = nextTimeOfDayMode(timeMode);
    setTimeMode(next);
    saveTimeOfDayMode(next);
  };

  // Tự động căn giữa vào Phòng Khách khi mở game
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollLeft = Math.max(0, (WORLD_WIDTH - el.clientWidth) / 2);
  }, []);

  // Giới hạn vùng đi lại của nhân vật theo cấp độ mở rộng của ngôi nhà
  const minWalkX = room.houseLevel >= 3 ? 6 : 29;
  const maxWalkX = room.houseLevel >= 2 ? 94 : 71;

  const clampX = (x: number) => Math.max(minWalkX, Math.min(maxWalkX, x));
  const clampY = (y: number) => Math.max(50, Math.min(89, y));

  // Vùng đặt tự do toàn khung hình theo từng lớp nội thất (Tường / Kê sát tường & Sàn / Thảm)
  const clampFurnX = (x: number) => Math.max(minWalkX - 2, Math.min(maxWalkX + 2, x));
  const clampFurnY = (y: number, layer: FurnitureLayer) => {
    if (layer === 'wall') return Math.max(12, Math.min(48, y));
    if (layer === 'rug') return Math.max(44, Math.min(92, y));
    return Math.max(36, Math.min(92, y)); // Đồ sàn kê sát chân tường (36%) đến mép đáy (92%)!
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el) return;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el || !dragStateRef.current.active) return;
    const dx = e.clientX - dragStateRef.current.startX;
    if (Math.abs(dx) > 6) {
      dragStateRef.current.moved = true;
      el.scrollLeft = dragStateRef.current.startScrollLeft - dx;
    }
  };

  const handlePointerUp = () => {
    dragStateRef.current.active = false;
  };

  const handleFloorClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (dragStateRef.current.moved) {
      dragStateRef.current.moved = false;
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const rawX = ((e.clientX - rect.left) / rect.width) * 100;
    const rawY = ((e.clientY - rect.top) / rect.height) * 100;

    // Nếu chạm vào vùng chưa mở khóa -> mở bảng Mở Rộng Nhà
    if ((rawX < 28 && room.houseLevel < 3) || (rawX > 72 && room.houseLevel < 2)) {
      setExpandModalOpen(true);
      return;
    }

    if (movingFurnitureId) {
      const targetPl = room.furniture.find((f) => f.id === movingFurnitureId);
      const targetMeta = FURNITURE_CATALOG.find((m) => m.id === targetPl?.furnitureId);
      const fx = clampFurnX(rawX);
      const fy = clampFurnY(rawY, targetMeta?.layer || 'floor');
      onMoveFurniture(movingFurnitureId, fx, fy);
      setMovingFurnitureId(null);
      return;
    }
    const x = clampX(rawX);
    const y = clampY(rawY);
    setTapRipple({ id: Date.now(), x, y });
    onMove(x, y);
  };

  const panBy = (delta: number) => {
    scrollRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const { male, female } = room.players;
  const { him, xi } = room.pets;

  const maleX = clampX(male.pos.x);
  const maleY = clampY(male.pos.y);
  const femaleX = clampX(female.pos.x);
  const femaleY = clampY(female.pos.y);
  const himX = clampX(him.pos.x);
  const himY = clampY(him.pos.y);
  const xiX = clampX(xi.pos.x);
  const xiY = clampY(xi.pos.y);

  const nextPlan = HOUSE_EXPANSION_PLANS.find((p) => p.level === room.houseLevel + 1);
  const currentPlan =
    HOUSE_EXPANSION_PLANS.find((p) => p.level === room.houseLevel) || HOUSE_EXPANSION_PLANS[0];

  const mergedRoomStyles = {
    ...(room.renovation?.styles || {}),
    ...previewStyles,
  };
  const upgradedSlotsCount = LIVING_RENOVATION_SLOTS.filter((s) => {
    const val = room.renovation?.styles?.[s.id];
    return Boolean(val && val !== 'default');
  }).length;
  const activeSlotDef =
    LIVING_RENOVATION_SLOTS.find((s) => s.id === activeSlotId) || LIVING_RENOVATION_SLOTS[0];

  const handleOpenRenovate = () => {
    sound.playPop();
    setRenovateOpen(true);
    setPreviewStyles({});
    const el = scrollRef.current;
    if (el) {
      el.scrollTo({ left: Math.max(0, (WORLD_WIDTH - el.clientWidth) / 2), behavior: 'smooth' });
    }
  };

  return (
    <div className="relative z-0 isolate flex-1 w-full overflow-hidden flex flex-col bg-[#f5eadc]">
      {/* Thanh trạng thái Hĩm & Xí cố định phía trên (ẩn khi Chụp Ảnh Kỷ Niệm) */}
      {!photoMode && (
      <div className="absolute top-2.5 left-2.5 right-2.5 z-20 flex items-center justify-between gap-1.5 pointer-events-none">
        <button
          type="button"
          onClick={onOpenPetCare}
          className={`pointer-events-auto bg-[#fffaf2]/92 backdrop-blur-xs border-2 rounded-full px-2.5 py-1 shadow-xs flex items-center gap-1 text-[10.5px] font-extrabold active:scale-95 transition ${
            him.healthStatus === 'sick'
              ? 'border-red-400 text-red-700 animate-pulse'
              : 'border-[#e4cfba] text-[#6b5244]'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5 text-[#75a872]" />
          <span>Hĩm: {room.antiTheftRate}%</span>
          {him.healthStatus !== 'healthy' && (
            <span>{him.healthStatus === 'sick' ? '🤒' : '⚠️'}</span>
          )}
        </button>
        <div className="pointer-events-auto flex items-center gap-1">
          <button
            type="button"
            onClick={handleCycleTime}
            title="Đổi khung giờ Sáng / Chiều / Tối"
            className="bg-[#fffaf2]/92 backdrop-blur-xs border-2 border-[#e4cfba] rounded-full px-2 py-1 shadow-xs flex items-center gap-1 text-[10px] font-black text-[#6b5244] active:scale-95 transition"
          >
            <span>{timeBadge.emoji}</span>
            <span>{timeMode === 'auto' ? timeBadge.label : `${timeBadge.label}*`}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playPop();
              setDecorLocked((prev) => !prev);
              setDraggingFurn(null);
              furnDragRef.current = null;
            }}
            title={
              decorLocked
                ? 'Đang khóa vị trí đồ để quẹt ngang mượt (Bấm để mở chế độ kéo đồ)'
                : 'Đang ở chế độ kéo sắp xếp đồ (Bấm để khóa lại khi quẹt ngang)'
            }
            className={`px-2 py-1 rounded-full border-2 text-[10px] font-black shadow-xs active:scale-95 transition flex items-center gap-0.5 ${
              decorLocked
                ? 'bg-[#fffaf2]/92 border-[#e4cfba] text-[#6b5244]'
                : 'bg-amber-400 border-amber-500 text-amber-950 animate-pulse'
            }`}
          >
            <span>{decorLocked ? '📌' : '✋'}</span>
            <span>{decorLocked ? 'Đã ghim' : 'Kéo đồ'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playPop();
              setRenovateOpen(false);
              setMovingFurnitureId(null);
              setPhotoMode(true);
            }}
            title="Chế độ Chụp Ảnh Kỷ Niệm"
            className="p-1.5 rounded-full bg-[#fffaf2]/92 border-2 border-[#e4cfba] text-[#6b5244] shadow-xs active:scale-95 transition"
          >
            <Camera className="w-3.5 h-3.5" />
          </button>
        </div>
        <button
          type="button"
          onClick={onOpenPetCare}
          className={`pointer-events-auto bg-[#fffaf2]/92 backdrop-blur-xs border-2 rounded-full px-2.5 py-1 shadow-xs flex items-center gap-1 text-[10.5px] font-extrabold active:scale-95 transition ${
            xi.healthStatus === 'sick'
              ? 'border-red-400 text-red-700 animate-pulse'
              : 'border-[#e4cfba] text-[#6b5244]'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-[#d98899]" />
          <span>Xí: Lộc {room.luckScore}%</span>
          {xi.healthStatus !== 'healthy' && (
            <span>{xi.healthStatus === 'sick' ? '🤒' : '⚠️'}</span>
          )}
        </button>
      </div>
      )}

      {/* Khung Polaroid Chế Độ Chụp Ảnh Kỷ Niệm */}
      {photoMode && (
        <div className="absolute inset-0 z-40 pointer-events-none border-[10px] border-white/95 shadow-inner flex flex-col justify-between p-3">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setPhotoMode(false)}
              className="pointer-events-auto px-3 py-1 rounded-full bg-stone-900/75 text-white text-[11px] font-black shadow-md active:scale-95"
            >
              ✕ Thoát chụp ảnh
            </button>
          </div>
          <div className="bg-white/95 rounded-2xl px-4 py-2 text-center shadow-md border border-amber-100">
            <div className="text-xs font-black text-[#5c4538]">
              🏡 {room.houseName} • {male.displayName} ❤️ {female.displayName}
            </div>
            <div className="text-[10px] font-bold text-[#8c705f]">
              Hĩm & Xí • {new Date().toLocaleDateString('vi-VN')} (Chụp màn hình điện thoại để lưu ảnh nhé 📸)
            </div>
          </div>
        </div>
      )}

      {/* Bong bóng tương tác nội thất */}
      {interactMsg && (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 z-40 px-3.5 py-1.5 rounded-full bg-[#fffaf2]/95 border-2 border-amber-300 text-[#5c4538] text-xs font-black shadow-md pointer-events-none">
          {interactMsg}
        </div>
      )}

      {/* Nút điều hướng camera trái/phải nhanh */}
      <button
        type="button"
        onClick={() => panBy(-240)}
        title="Xem cánh trái"
        className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-[#fffaf2]/85 border border-[#dec8b0] text-[#7c6254] flex items-center justify-center shadow-sm active:scale-90 transition"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={() => panBy(240)}
        title="Xem cánh phải"
        className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-[#fffaf2]/85 border border-[#dec8b0] text-[#7c6254] flex items-center justify-center shadow-sm active:scale-90 transition"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      {/* Khung kéo vuốt ngang (Panoramic Horizontal Scroll) kiểu Adorable Home */}
      <div
        ref={scrollRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="relative z-0 isolate flex-1 w-full overflow-x-auto overflow-y-hidden touch-pan-x cursor-grab active:cursor-grabbing"
      >
        <div
          ref={worldRef}
          onClick={handleFloorClick}
          style={{ width: `${WORLD_WIDTH}px` }}
          className="relative h-full select-none"
        >
          <AdorableLivingRoomBg
            houseLevel={room.houseLevel}
            timeOfDay={timeOfDay}
            roomStyles={mergedRoomStyles}
          />

          {/* Hiệu ứng Lột Xác (Makeover Dust & Sparkle Burst) kiểu Homescapes */}
          <AnimatePresence>
            {makeoverFx && (
              <div
                key={makeoverFx.id}
                style={{ left: `${makeoverFx.x}%`, top: `${makeoverFx.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none z-40"
              >
                {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
                  const angle = (i / 8) * Math.PI * 2;
                  const dx = Math.cos(angle) * 52;
                  const dy = Math.sin(angle) * 38;
                  return (
                    <motion.span
                      key={i}
                      initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
                      animate={{ x: dx, y: dy, scale: [0.6, 1.4, 0.2], opacity: [1, 1, 0] }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.85, ease: 'easeOut' }}
                      className="absolute text-xl"
                    >
                      {i % 2 === 0 ? '✨' : '☁️'}
                    </motion.span>
                  );
                })}
              </div>
            )}
          </AnimatePresence>

          {/* Hiệu ứng hạt nắng lấp lánh (Sáng/Chiều) hoặc đom đóm ấm áp (Tối) */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden z-[5]">
            {[
              { left: '36%', top: '28%', delay: 0, dur: 4.2 },
              { left: '44%', top: '42%', delay: 1.1, dur: 5.0 },
              { left: '52%', top: '34%', delay: 0.6, dur: 4.6 },
              { left: '66%', top: '38%', delay: 1.8, dur: 5.4 },
              { left: '84%', top: '30%', delay: 0.9, dur: 4.8 },
              { left: '18%', top: '44%', delay: 1.4, dur: 5.2 },
            ].map((p, idx) => (
              <motion.span
                key={idx}
                initial={{ opacity: 0.15, y: 0 }}
                animate={{
                  opacity: timeOfDay === 'night' ? [0.15, 0.85, 0.15] : [0.1, 0.55, 0.1],
                  y: [-8, 8, -8],
                  x: [-4, 4, -4],
                }}
                transition={{
                  repeat: Infinity,
                  duration: p.dur,
                  delay: p.delay,
                  ease: 'easeInOut',
                }}
                style={{ left: p.left, top: p.top }}
                className={`absolute rounded-full ${
                  timeOfDay === 'night'
                    ? 'w-1.5 h-1.5 bg-amber-200 shadow-[0_0_8px_2px_rgba(253,230,138,0.85)]'
                    : timeOfDay === 'sunset'
                      ? 'w-2 h-2 bg-orange-200/80 blur-[0.5px]'
                      : 'w-2 h-2 bg-amber-100/90 blur-[0.5px]'
                }`}
              />
            ))}
          </div>

          {/* Các món nội thất Base + Skin kéo thả tự do toàn khung hình (Tường / Sát tường / Toàn sàn / Thảm) */}
          {room.furniture.map((placement) => {
            const meta = FURNITURE_CATALOG.find((f) => f.id === placement.furnitureId);
            if (!meta) return null;
            const isDragging = draggingFurn?.id === placement.id;
            const isMoving = movingFurnitureId === placement.id;
            const isPinned = Boolean(placement.pinned);
            const canDrag = !decorLocked && !isPinned;
            const drawX = isDragging ? draggingFurn.x : clampFurnX(placement.x);
            const drawY = isDragging ? draggingFurn.y : clampFurnY(placement.y, meta.layer);
            const layerZ =
              isDragging
                ? 95
                : meta.layer === 'rug'
                  ? 4
                  : meta.layer === 'wall'
                    ? 8
                    : Math.round(drawY) - 1;
            const anchorClass =
              meta.layer === 'floor'
                ? '-translate-x-1/2 -translate-y-[82%]'
                : '-translate-x-1/2 -translate-y-1/2';

            return (
              <div
                key={placement.id}
                onPointerDown={(e) => {
                  if (photoMode || !canDrag) return;
                  e.stopPropagation();
                  e.currentTarget.setPointerCapture(e.pointerId);
                  furnDragRef.current = {
                    id: placement.id,
                    startClientX: e.clientX,
                    startClientY: e.clientY,
                    moved: false,
                    x: clampFurnX(placement.x),
                    y: clampFurnY(placement.y, meta.layer),
                  };
                }}
                onPointerMove={(e) => {
                  if (!canDrag) return;
                  const d = furnDragRef.current;
                  if (!d || d.id !== placement.id || !worldRef.current) return;
                  e.stopPropagation();
                  const dist = Math.hypot(e.clientX - d.startClientX, e.clientY - d.startClientY);
                  if (dist > 5) d.moved = true;
                  if (!d.moved) return;
                  const rect = worldRef.current.getBoundingClientRect();
                  const nx = clampFurnX(((e.clientX - rect.left) / rect.width) * 100);
                  const ny = clampFurnY(((e.clientY - rect.top) / rect.height) * 100, meta.layer);
                  d.x = nx;
                  d.y = ny;
                  setDraggingFurn({ id: placement.id, x: nx, y: ny });
                }}
                onPointerUp={(e) => {
                  if (!canDrag) return;
                  const d = furnDragRef.current;
                  if (!d || d.id !== placement.id) return;
                  e.stopPropagation();
                  try {
                    e.currentTarget.releasePointerCapture(e.pointerId);
                  } catch {
                    // ignore
                  }
                  furnDragRef.current = null;
                  if (d.moved) {
                    setDraggingFurn(null);
                    onMoveFurniture(placement.id, Number(d.x.toFixed(1)), Number(d.y.toFixed(1)));
                  } else {
                    setMovingFurnitureId(isMoving ? null : placement.id);
                  }
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  if (photoMode) return;
                  if (!canDrag && !dragStateRef.current.moved) {
                    setMovingFurnitureId(isMoving ? null : placement.id);
                  }
                }}
                style={{
                  left: `${drawX}%`,
                  top: `${drawY}%`,
                  zIndex: layerZ,
                }}
                className={`absolute ${anchorClass} ${canDrag ? 'touch-none' : 'touch-pan-x'} flex flex-col items-center ${
                  isDragging
                    ? 'cursor-grabbing scale-105 drop-shadow-xl'
                    : canDrag
                      ? 'cursor-grab hover:scale-[1.03] transition'
                      : 'cursor-pointer transition'
                }`}
                title={`${meta.name}${isPinned ? ' (Đã ghim cố định)' : decorLocked ? ' (Chạm để tùy chỉnh hoặc bấm Kéo đồ để di chuyển)' : ' (Giữ kéo để đặt chính xác)'}`}
              >
                {!decorLocked && isPinned && !isMoving && !photoMode && (
                  <div className="mb-0.5 px-1.5 py-0.2 rounded-full bg-stone-800/80 text-amber-200 text-[9px] font-black shadow-xs pointer-events-none">
                    📌
                  </div>
                )}
                {isDragging && (
                  <div className="mb-1 px-2 py-0.5 rounded-full bg-amber-500 text-white text-[9px] font-black shadow-md whitespace-nowrap">
                    📍 {meta.layer === 'wall' ? 'Vùng tường' : 'Thả tay để đặt'}
                  </div>
                )}
                {isMoving && !photoMode && (
                  <div
                    onPointerDown={(e) => e.stopPropagation()}
                    onPointerUp={(e) => e.stopPropagation()}
                    onClick={(e) => e.stopPropagation()}
                    className="mb-1 flex items-center gap-1.5 bg-stone-900/95 text-white px-2.5 py-1.5 rounded-full text-[9px] font-black whitespace-nowrap shadow-md"
                  >
                    {/* Nút đổi Skin ngoại trang trực tiếp trên từng Base */}
                    {meta.skins.map((sk) => {
                      const isNoelSkin = sk.id === 'noel';
                      const isSelected = (placement.skinId || 'default') === sk.id;
                      return (
                        <button
                          key={sk.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            sound.playPop();
                            onChangeFurnitureSkin(placement.id, sk.id);
                          }}
                          title={`Skin: ${sk.label}`}
                          style={{ backgroundColor: sk.primary }}
                          className={`rounded-full border flex items-center justify-center transition active:scale-95 ${
                            isNoelSkin ? 'px-1.5 h-5 text-[10px] gap-0.5' : 'w-4 h-4'
                          } ${
                            isSelected
                              ? 'border-amber-300 ring-2 ring-amber-400 scale-110'
                              : 'border-white/75'
                          }`}
                        >
                          {isNoelSkin && <span className="leading-none">🎄</span>}
                        </button>
                      );
                    })}
                    <span className="text-white/30">|</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        sound.playPop();
                        if (placement.furnitureId === 'music_box') {
                          const themes = ['home', 'shop', 'farm', 'minigame'] as const;
                          bgmIndexRef.current = (bgmIndexRef.current + 1) % themes.length;
                          sound.setBgmTheme(themes[bgmIndexRef.current]);
                          setInteractMsg('📻 Đã đổi giai điệu đĩa than cực chill! 🎵');
                        } else {
                          onMove(clampX(placement.x), clampY(placement.y + 4));
                          setInteractMsg(`✨ Thư giãn cùng ${meta.name}!`);
                        }
                        setMovingFurnitureId(null);
                        window.setTimeout(() => setInteractMsg(null), 2200);
                      }}
                      className="px-1.5 py-0.5 rounded-full bg-amber-400 text-amber-950"
                      title="Tương tác với món đồ"
                    >
                      ✨
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        sound.playPop();
                        onPinFurniture(placement.id, !isPinned);
                      }}
                      className={`px-1.5 py-0.5 rounded-full text-[9px] font-black transition ${
                        isPinned
                          ? 'bg-emerald-400 text-emerald-950'
                          : 'bg-white/15 hover:bg-white/25 text-white'
                      }`}
                      title={isPinned ? 'Đang ghim cố định (bấm để bỏ ghim)' : 'Ghim cố định vị trí món đồ này'}
                    >
                      {isPinned ? '📌 Đã ghim' : '📌 Ghim'}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        sound.playPop();
                        onTransformFurniture(placement.id, undefined, !placement.flipX);
                      }}
                      className="p-0.5 hover:text-amber-300"
                      title="Lật trái/phải"
                    >
                      <FlipHorizontal2 className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        sound.playPop();
                        const nextScale = Number(placement.scale || 1) >= 1.2 ? 0.85 : Number(placement.scale || 1) + 0.15;
                        onTransformFurniture(placement.id, Number(nextScale.toFixed(2)), undefined);
                      }}
                      className="px-1 hover:text-amber-300"
                      title="Đổi kích thước"
                    >
                      ±
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveFurniture(placement.id);
                        setMovingFurnitureId(null);
                      }}
                      className="text-red-300 hover:text-red-200"
                      title="Cất món đồ này"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                )}
                <div
                  style={{
                    transform: `${placement.flipX ? 'scaleX(-1)' : ''} scale(${placement.scale || 1})`,
                  }}
                >
                  <AdorableFurnitureSprite
                    furnitureId={placement.furnitureId}
                    skinId={placement.skinId}
                  />
                </div>
              </div>
            );
          })}

          {/* Thẻ khóa vùng Cánh Trái (Mở khóa ở Level 3) */}
          {room.houseLevel < 3 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setExpandModalOpen(true);
              }}
              style={{ left: '14%', top: '48%' }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-20 px-4 py-2.5 rounded-3xl bg-[#fffaf2]/95 border-2 border-[#d9b89c] shadow-md flex flex-col items-center gap-0.5 active:scale-95 transition"
            >
              <Lock className="w-4 h-4 text-[#b38767]" />
              <span className="text-xs font-black text-[#6b5244]">Sân Chơi & Spa Hĩm Xí</span>
              <span className="text-[10px] font-extrabold text-[#c47d4e]">Mở ở Cấp 3 • 1.2tr</span>
            </button>
          )}

          {/* Thẻ khóa vùng Cánh Phải (Mở khóa ở Level 2) */}
          {room.houseLevel < 2 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setExpandModalOpen(true);
              }}
              style={{ left: '86%', top: '48%' }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-20 px-4 py-2.5 rounded-3xl bg-[#fffaf2]/95 border-2 border-[#d9b89c] shadow-md flex flex-col items-center gap-0.5 active:scale-95 transition"
            >
              <Lock className="w-4 h-4 text-[#b38767]" />
              <span className="text-xs font-black text-[#6b5244]">Khu Bếp & Bàn Ăn</span>
              <span className="text-[10px] font-extrabold text-[#5a9357]">Mở ở Cấp 2 • 500k</span>
            </button>
          )}

          {/* Gợn sóng khi chạm sàn gỗ */}
          <AnimatePresence>
            {tapRipple && (
              <motion.div
                key={tapRipple.id}
                initial={{ scale: 0.35, opacity: 0.85 }}
                animate={{ scale: 1.9, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45 }}
                className="absolute w-8 h-5 -ml-4 -mt-2.5 rounded-full border-2 border-[#9e7c62] pointer-events-none z-10"
                style={{ left: `${tapRipple.x}%`, top: `${tapRipple.y}%` }}
              />
            )}
          </AnimatePresence>

          {/* Nhân vật Nam (tỉ lệ gọn hơn để phòng khách cảm giác rộng rãi) */}
          <motion.div
            animate={{ left: `${maleX}%`, top: `${maleY}%` }}
            transition={{ type: 'spring', stiffness: 115, damping: 18 }}
            style={{ zIndex: Math.round(maleY) }}
            className="absolute -translate-x-1/2 -translate-y-[84%] flex flex-col items-center pointer-events-none"
          >
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-black mb-0.5 shadow-xs whitespace-nowrap border ${
                myRole === 'male'
                  ? 'bg-[#8cb7c9] text-white border-[#6e98aa]'
                  : 'bg-[#fffaf2]/95 text-[#5e4a3f] border-[#e2cdb7]'
              }`}
            >
              {male.displayName} {myRole === 'male' ? '(Bạn)' : ''}
              {male.injured ? ' 🩹' : male.energy < 20 ? ' 💦' : ''}
            </span>
            <div className={male.online ? 'animate-float-slow' : 'opacity-60 grayscale-[35%]'}>
              <MaleChibi
                size={106}
                facing={male.facing}
                outfit={male.outfit}
                expression={
                  male.injured
                    ? 'injured'
                    : male.energy < 20
                      ? 'tired'
                      : hearts.length > 0
                        ? 'joy'
                        : 'normal'
                }
              />
            </div>
          </motion.div>

          {/* Nhân vật Nữ */}
          <motion.div
            animate={{ left: `${femaleX}%`, top: `${femaleY}%` }}
            transition={{ type: 'spring', stiffness: 115, damping: 18 }}
            style={{ zIndex: Math.round(femaleY) }}
            className="absolute -translate-x-1/2 -translate-y-[84%] flex flex-col items-center pointer-events-none"
          >
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-black mb-0.5 shadow-xs whitespace-nowrap border ${
                myRole === 'female'
                  ? 'bg-[#e69ca9] text-white border-[#c97e8c]'
                  : 'bg-[#fffaf2]/95 text-[#5e4a3f] border-[#e2cdb7]'
              }`}
            >
              {female.displayName} {myRole === 'female' ? '(Bạn)' : ''}
              {female.injured ? ' 🩹' : female.energy < 20 ? ' 💦' : ''}
            </span>
            <div className={female.online ? 'animate-float-slow' : 'opacity-60 grayscale-[35%]'}>
              <FemaleChibi
                size={106}
                facing={female.facing}
                outfit={female.outfit}
                expression={
                  female.injured
                    ? 'injured'
                    : female.energy < 20
                      ? 'tired'
                      : hearts.length > 0
                        ? 'joy'
                        : 'normal'
                }
              />
            </div>
          </motion.div>

          {/* Hĩm (Corgi) + Animation Cho Ăn / Uống Nước */}
          <motion.button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onPatPet('him');
            }}
            animate={{ left: `${himX}%`, top: `${himY}%` }}
            transition={{ duration: 1.4, ease: 'easeInOut' }}
            style={{ zIndex: Math.round(himY) + 1 }}
            className="absolute -translate-x-1/2 -translate-y-[78%] flex flex-col items-center cursor-pointer active:scale-110 transition-transform"
          >
            <AnimatePresence>
              {(petAnims.him?.speech || petSpeech.him) && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="mb-0.5 px-2.5 py-0.5 rounded-full bg-[#fffaf2] border-2 border-[#e2b686] text-[#7a5235] text-[10px] font-black shadow-sm whitespace-nowrap"
                >
                  {petAnims.him?.speech || petSpeech.him}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Hạt thức ăn / Giọt nước rơi & bắn tung tóe khi ăn/uống */}
            <AnimatePresence>
              {petAnims.him && (
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 pointer-events-none">
                  {[0, 1, 2].map((i) => (
                    <motion.span
                      key={`${petAnims.him!.id}-${i}`}
                      initial={{ opacity: 0, y: -12, x: (i - 1) * 14, scale: 0.6 }}
                      animate={{
                        opacity: [0, 1, 1, 0],
                        y: petAnims.him!.actionType === 'eat' ? [0, 18, 26] : [16, -6, -16],
                        scale: [0.7, 1.2, 0.9],
                      }}
                      transition={{ duration: 1.05, repeat: 2, delay: i * 0.22 }}
                      className="absolute text-base"
                    >
                      {petAnims.him!.actionType === 'eat'
                        ? i === 1
                          ? petAnims.him!.itemEmoji
                          : '✨'
                        : i === 1
                        ? '💧'
                        : '🫧'}
                    </motion.span>
                  ))}
                </div>
              )}
            </AnimatePresence>

            <div
              className={
                petAnims.him?.actionType === 'eat'
                  ? 'animate-pet-munch'
                  : petAnims.him?.actionType === 'drink'
                  ? 'animate-pet-drink'
                  : ''
              }
            >
              <HimCorgiSprite
                size={60}
                facing={him.facing}
                accessory={him.accessory || petAcc.him}
                mood={
                  (him.healthStatus === 'sick' || him.healthStatus === 'anorexia'
                    ? 'sick'
                    : petAnims.him
                      ? 'eat'
                      : petSpeech.him
                        ? 'happy'
                        : timeOfDay === 'night'
                          ? 'sleep'
                          : 'idle') as PetMood
                }
              />
            </div>

            {/* Bát thức ăn / Bát nước hiện ngay trước chân khi Hĩm đang ăn/uống */}
            <AnimatePresence>
              {petAnims.him && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  className="-mt-2 text-lg drop-shadow-xs"
                >
                  {petAnims.him.actionType === 'eat' ? petAnims.him.itemEmoji : '🥣💧'}
                </motion.div>
              )}
            </AnimatePresence>

            <span className="px-2 py-0.2 rounded-full bg-[#fffaf2]/90 border border-[#e2cdb7] text-[#6b5244] text-[10px] font-black -mt-1">
              Hĩm
            </span>
          </motion.button>

          {/* Xí (Poodle đen xám) + Animation Cho Ăn / Uống Nước */}
          <motion.button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onPatPet('xi');
            }}
            animate={{ left: `${xiX}%`, top: `${xiY}%` }}
            transition={{ duration: 1.4, ease: 'easeInOut' }}
            style={{ zIndex: Math.round(xiY) + 1 }}
            className="absolute -translate-x-1/2 -translate-y-[78%] flex flex-col items-center cursor-pointer active:scale-110 transition-transform"
          >
            <AnimatePresence>
              {(petAnims.xi?.speech || petSpeech.xi) && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="mb-0.5 px-2.5 py-0.5 rounded-full bg-[#4a4e57] border-2 border-[#e2cdb7] text-[#fffaf2] text-[10px] font-black shadow-sm whitespace-nowrap"
                >
                  {petAnims.xi?.speech || petSpeech.xi}
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {petAnims.xi && (
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 pointer-events-none">
                  {[0, 1, 2].map((i) => (
                    <motion.span
                      key={`${petAnims.xi!.id}-${i}`}
                      initial={{ opacity: 0, y: -12, x: (i - 1) * 14, scale: 0.6 }}
                      animate={{
                        opacity: [0, 1, 1, 0],
                        y: petAnims.xi!.actionType === 'eat' ? [0, 18, 26] : [16, -6, -16],
                        scale: [0.7, 1.2, 0.9],
                      }}
                      transition={{ duration: 1.05, repeat: 2, delay: i * 0.22 }}
                      className="absolute text-base"
                    >
                      {petAnims.xi!.actionType === 'eat'
                        ? i === 1
                          ? petAnims.xi!.itemEmoji
                          : '✨'
                        : i === 1
                        ? '💧'
                        : '🫧'}
                    </motion.span>
                  ))}
                </div>
              )}
            </AnimatePresence>

            <div
              className={
                petAnims.xi?.actionType === 'eat'
                  ? 'animate-pet-munch'
                  : petAnims.xi?.actionType === 'drink'
                  ? 'animate-pet-drink'
                  : ''
              }
            >
              <XiPoodleSprite
                size={54}
                facing={xi.facing}
                accessory={xi.accessory || petAcc.xi}
                mood={
                  (xi.healthStatus === 'sick' || xi.healthStatus === 'anorexia'
                    ? 'sick'
                    : petAnims.xi
                      ? 'eat'
                      : petSpeech.xi
                        ? 'happy'
                        : timeOfDay === 'night'
                          ? 'sleep'
                          : 'idle') as PetMood
                }
              />
            </div>

            <AnimatePresence>
              {petAnims.xi && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  className="-mt-2 text-lg drop-shadow-xs"
                >
                  {petAnims.xi.actionType === 'eat' ? petAnims.xi.itemEmoji : '🥣💧'}
                </motion.div>
              )}
            </AnimatePresence>

            <span className="px-2 py-0.2 rounded-full bg-[#4a4e57]/90 border border-[#d6c2ae] text-[#fffaf2] text-[10px] font-black -mt-1">
              Xí
            </span>
          </motion.button>

          {/* Mèo Sâu (Anh Lông Dài Xám Himalaya) + Hoạt ảnh chạy zoomies / vờn len / nghịch ngợm */}
          {room.pets.sau && (() => {
            const sau = room.pets.sau;
            const isZoomies = sau.action === 'zoomies';
            const isYarn = sau.action === 'play_yarn';
            const isMischief = sau.action === 'mischief';
            const isSleep = sau.action === 'sleep' || timeOfDay === 'night';
            return (
              <motion.button
                type="button"
                data-interactive="true"
                onClick={(e) => {
                  e.stopPropagation();
                  onPatPet('sau');
                }}
                animate={{
                  left: `${clampX(sau.pos.x)}%`,
                  top: `${clampY(sau.pos.y)}%`,
                }}
                transition={
                  isZoomies
                    ? { type: 'spring', stiffness: 120, damping: 14 }
                    : { type: 'spring', stiffness: 68, damping: 18 }
                }
                style={{ zIndex: Math.round(clampY(sau.pos.y)) + 1 }}
                className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer active:scale-95"
              >
                <AnimatePresence>
                  {(petSpeech.sau || petAnims.sau?.speech || isZoomies || isMischief) && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.8 }}
                      animate={{ opacity: 1, y: -4, scale: 1 }}
                      exit={{ opacity: 0, y: -12 }}
                      className="mb-0.5 px-2.5 py-0.5 rounded-full bg-sky-50 border border-sky-300 text-[#1e3a8a] text-[10px] font-black shadow-sm whitespace-nowrap"
                    >
                      {petAnims.sau?.speech ||
                        petSpeech.sau ||
                        (isZoomies ? 'Meow~ chạy đua nào! 💨' : 'Vồ bướm nè! 🦋')}
                    </motion.div>
                  )}
                </AnimatePresence>

                {sau.healthStatus !== 'healthy' && !petAnims.sau && (
                  <div
                    className={`mb-0.5 px-2 py-0.5 rounded-full text-[9px] font-black border shadow-xs animate-bounce ${
                      sau.healthStatus === 'sick'
                        ? 'bg-red-100 text-red-700 border-red-300'
                        : 'bg-amber-100 text-amber-800 border-amber-300'
                    }`}
                  >
                    {sau.healthStatus === 'sick' ? '🤒 Ốm' : '😿 Stress'}
                  </div>
                )}

                <motion.div
                  animate={
                    petAnims.sau
                      ? { y: [0, -5, 0] }
                      : isZoomies
                        ? { y: [0, -9, 0], rotate: sau.facing === 'right' ? [0, 6, -4, 0] : [0, -6, 4, 0] }
                        : isYarn || isMischief
                          ? { y: [0, -6, 0], rotate: [-4, 4, -4] }
                          : { y: [0, -2, 0] }
                  }
                  transition={{
                    repeat: Infinity,
                    duration: isZoomies ? 0.36 : isYarn || isMischief ? 0.65 : 2.2,
                  }}
                  className="relative flex items-center"
                >
                  {isZoomies && (
                    <span
                      className={`text-sm pointer-events-none select-none ${
                        sau.facing === 'right' ? '-mr-2' : 'order-2 -ml-2'
                      }`}
                    >
                      💨
                    </span>
                  )}
                  <SauCatSprite
                    size={58}
                    facing={sau.facing}
                    accessory={sau.accessory || petAcc.sau}
                    mood={
                      (sau.healthStatus === 'sick' || sau.healthStatus === 'anorexia'
                        ? 'sick'
                        : petAnims.sau
                          ? 'eat'
                          : petSpeech.sau || isZoomies || isYarn
                            ? 'happy'
                            : isSleep
                              ? 'sleep'
                              : 'idle') as PetMood
                    }
                  />
                  {isYarn && (
                    <motion.span
                      animate={{ x: [0, 6, 0], rotate: [0, 180, 360] }}
                      transition={{ repeat: Infinity, duration: 1.1 }}
                      className="text-sm -ml-2 mt-6 pointer-events-none select-none"
                    >
                      🧶
                    </motion.span>
                  )}
                  {isMischief && (
                    <motion.span
                      animate={{ y: [-4, -12, -4], x: [-2, 4, -2] }}
                      transition={{ repeat: Infinity, duration: 1.3 }}
                      className="text-xs -ml-2 -mt-6 pointer-events-none select-none"
                    >
                      🦋
                    </motion.span>
                  )}
                </motion.div>

                <AnimatePresence>
                  {petAnims.sau && (
                    <motion.div
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      className="-mt-2 text-lg drop-shadow-xs"
                    >
                      {petAnims.sau.actionType === 'eat' ? petAnims.sau.itemEmoji : '🥣💧'}
                    </motion.div>
                  )}
                </AnimatePresence>

                <span className="px-2 py-0.2 rounded-full bg-slate-600/90 border border-sky-200 text-white text-[10px] font-black -mt-1">
                  Sâu
                </span>
              </motion.button>
            );
          })()}

          {/* Mèo Tẹt (Ba Tư Xám Đen) + Hoạt ảnh chạy zoomies / vờn len / nghịch ngợm */}
          {room.pets.tet && (() => {
            const tet = room.pets.tet;
            const isZoomies = tet.action === 'zoomies';
            const isYarn = tet.action === 'play_yarn';
            const isMischief = tet.action === 'mischief';
            const isSleep = tet.action === 'sleep' || timeOfDay === 'night';
            return (
              <motion.button
                type="button"
                data-interactive="true"
                onClick={(e) => {
                  e.stopPropagation();
                  onPatPet('tet');
                }}
                animate={{
                  left: `${clampX(tet.pos.x)}%`,
                  top: `${clampY(tet.pos.y)}%`,
                }}
                transition={
                  isZoomies
                    ? { type: 'spring', stiffness: 115, damping: 14 }
                    : { type: 'spring', stiffness: 65, damping: 18 }
                }
                style={{ zIndex: Math.round(clampY(tet.pos.y)) + 1 }}
                className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer active:scale-95"
              >
                <AnimatePresence>
                  {(petSpeech.tet || petAnims.tet?.speech || isYarn || isMischief) && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.8 }}
                      animate={{ opacity: 1, y: -4, scale: 1 }}
                      exit={{ opacity: 0, y: -12 }}
                      className="mb-0.5 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-300 text-slate-900 text-[10px] font-black shadow-sm whitespace-nowrap"
                    >
                      {petAnims.tet?.speech ||
                        petSpeech.tet ||
                        (isYarn ? 'Cuộn len của Tẹt! 🧶' : 'Mặt tẹt chạy lẹ nè! 💨')}
                    </motion.div>
                  )}
                </AnimatePresence>

                {tet.healthStatus !== 'healthy' && !petAnims.tet && (
                  <div
                    className={`mb-0.5 px-2 py-0.5 rounded-full text-[9px] font-black border shadow-xs animate-bounce ${
                      tet.healthStatus === 'sick'
                        ? 'bg-red-100 text-red-700 border-red-300'
                        : 'bg-amber-100 text-amber-800 border-amber-300'
                    }`}
                  >
                    {tet.healthStatus === 'sick' ? '🤒 Ốm' : '😿 Stress'}
                  </div>
                )}

                <motion.div
                  animate={
                    petAnims.tet
                      ? { y: [0, -5, 0] }
                      : isZoomies
                        ? { y: [0, -8, 0], rotate: tet.facing === 'right' ? [0, 5, -4, 0] : [0, -5, 4, 0] }
                        : isYarn || isMischief
                          ? { y: [0, -5, 0], rotate: [-5, 5, -5] }
                          : { y: [0, -2, 0] }
                  }
                  transition={{
                    repeat: Infinity,
                    duration: isZoomies ? 0.38 : isYarn || isMischief ? 0.7 : 2.4,
                  }}
                  className="relative flex items-center"
                >
                  {isZoomies && (
                    <span
                      className={`text-sm pointer-events-none select-none ${
                        tet.facing === 'right' ? '-mr-2' : 'order-2 -ml-2'
                      }`}
                    >
                      💨
                    </span>
                  )}
                  <TetCatSprite
                    size={58}
                    facing={tet.facing}
                    accessory={tet.accessory || petAcc.tet}
                    mood={
                      (tet.healthStatus === 'sick' || tet.healthStatus === 'anorexia'
                        ? 'sick'
                        : petAnims.tet
                          ? 'eat'
                          : petSpeech.tet || isZoomies || isYarn
                            ? 'happy'
                            : isSleep
                              ? 'sleep'
                              : 'idle') as PetMood
                    }
                  />
                  {isYarn && (
                    <motion.span
                      animate={{ x: [0, -6, 0], rotate: [0, -180, -360] }}
                      transition={{ repeat: Infinity, duration: 1.15 }}
                      className="text-sm -ml-2 mt-6 pointer-events-none select-none"
                    >
                      🧶
                    </motion.span>
                  )}
                </motion.div>

                <AnimatePresence>
                  {petAnims.tet && (
                    <motion.div
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      className="-mt-2 text-lg drop-shadow-xs"
                    >
                      {petAnims.tet.actionType === 'eat' ? petAnims.tet.itemEmoji : '🥣💧'}
                    </motion.div>
                  )}
                </AnimatePresence>

                <span className="px-2 py-0.2 rounded-full bg-slate-800/90 border border-amber-300 text-amber-100 text-[10px] font-black -mt-1">
                  Tẹt
                </span>
              </motion.button>
            );
          })()}

          {/* Hiệu ứng Thả Tim bay lên */}
          <AnimatePresence>
            {hearts.map((h) => (
              <motion.div
                key={h.id}
                initial={{ opacity: 1, y: 0, scale: 0.6 }}
                animate={{ opacity: 0, y: -74, scale: 1.45 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.25, ease: 'easeOut' }}
                className="absolute text-2xl pointer-events-none z-50"
                style={{ left: `${clampX(h.x)}%`, top: `${Math.max(20, clampY(h.y) - 14)}%` }}
              >
                {h.fromRole === 'male' ? '🩵' : '🩷'}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Cụm nút nổi cố định góc dưới (ẩn đi khi đang mở thanh Cải Tạo hoặc Chụp Ảnh) */}
      {!renovateOpen && !photoMode && (
        <div className="absolute left-2 right-2 bottom-8 z-30 flex items-center justify-between gap-1 pointer-events-none">
          <div className="pointer-events-auto flex items-center gap-1">
            <button
              type="button"
              onClick={() => setExpandModalOpen(true)}
              className="flex items-center gap-1 px-2.5 py-2 rounded-full bg-[#fffaf2] hover:bg-[#fff3e0] border-2 border-[#d9b89c] text-[#6b5244] text-[10.5px] font-black shadow-md active:scale-95 transition"
            >
              <Expand className="w-3.5 h-3.5 text-[#75a872]" />
              <span>Cấp {room.houseLevel}/4</span>
            </button>
            <button
              type="button"
              onClick={handleOpenRenovate}
              className="flex items-center gap-1 px-2.5 py-2 rounded-full bg-gradient-to-r from-amber-100 to-rose-100 hover:brightness-105 border-2 border-amber-300 text-[#6b462c] text-[10.5px] font-black shadow-md active:scale-95 transition"
              title="Cải tạo 6 mục Phòng Khách theo 3 phong cách"
            >
              <Hammer className="w-3.5 h-3.5 text-amber-600" />
              <span>Cải Tạo ({upgradedSlotsCount}/6)</span>
            </button>
          </div>

          <div className="pointer-events-auto flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                const allPets = [room.pets.him, room.pets.xi, room.pets.sau, room.pets.tet].filter(Boolean);
                const hungriest = allPets.reduce((min, cur) => (cur.hunger < min.hunger ? cur : min), allPets[0]);
                onQuickFeed(hungriest.id);
              }}
              className="flex items-center gap-1 px-2 py-2 rounded-full bg-[#fff3d6] hover:bg-[#ffe9b8] border-2 border-[#e0b878] text-[#7a4f25] text-[10.5px] font-black shadow-md active:scale-95 transition"
              title="Cho bé đói nhất trong 4 bé ăn Hạt Dinh Dưỡng (30k Quỹ chung)"
            >
              <Utensils className="w-3.5 h-3.5 text-[#d4822a]" />
              <span>Ăn</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onQuickDrink('him');
                window.setTimeout(() => onQuickDrink('xi'), 260);
                window.setTimeout(() => onQuickDrink('sau'), 520);
                window.setTimeout(() => onQuickDrink('tet'), 780);
              }}
              className="flex items-center gap-1 px-2 py-2 rounded-full bg-[#e3f5fa] hover:bg-[#cdecf5] border-2 border-[#94c9d8] text-[#2c6273] text-[10.5px] font-black shadow-md active:scale-95 transition"
              title="Rót nước mát cho cả 4 bé Hĩm, Xí, Sâu & Tẹt uống (Miễn phí)"
            >
              <Droplets className="w-3.5 h-3.5 text-[#3b9bb8]" />
              <span>Nước</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenWardrobe}
            className="pointer-events-auto flex items-center gap-1 px-2.5 py-2 rounded-full bg-[#fffaf2] hover:bg-[#fff3e0] border-2 border-[#d9b89c] text-[#6b5244] text-[10.5px] font-black shadow-md active:scale-95 transition"
          >
            <Shirt className="w-3.5 h-3.5 text-[#e0899a]" /> Tủ Đồ
          </button>
        </div>
      )}

      {/* Thanh Cải Tạo Phòng Khách kiểu Homescapes (xem trước trực tiếp 3 phong cách + Rương 6/6) */}
      <AnimatePresence>
        {renovateOpen && (
          <motion.div
            initial={{ y: 120, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 120, opacity: 0 }}
            className="absolute inset-x-2 bottom-2 z-40 bg-[#fffaf2]/97 backdrop-blur-md rounded-3xl border-2 border-[#dfb88f] shadow-2xl p-3 space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-black text-[#5c4538]">
                    🔨 Cải Tạo Phòng Khách ({upgradedSlotsCount}/6)
                  </span>
                  {upgradedSlotsCount >= 6 && !room.renovation?.livingChestClaimed && (
                    <button
                      type="button"
                      onClick={onClaimLivingChest}
                      className="px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-rose-400 text-white text-[10px] font-black shadow-xs animate-bounce flex items-center gap-0.5"
                    >
                      <Gift className="w-3 h-3" /> Nhận Rương +500k!
                    </button>
                  )}
                  {room.renovation?.livingChestClaimed && (
                    <span className="px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[9.5px] font-black">
                      ✓ Đã nhận Rương
                    </span>
                  )}
                </div>
                <div className="h-1.5 mt-1 rounded-full bg-[#efe2d2] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 to-emerald-500 transition-all duration-300"
                    style={{ width: `${Math.round((upgradedSlotsCount / 6) * 100)}%` }}
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setRenovateOpen(false);
                  setPreviewStyles({});
                }}
                className="p-1.5 rounded-full bg-[#f4e7d7] text-[#6b5244] shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 6 Slot kiến trúc Phòng Khách */}
            <div className="flex gap-1 overflow-x-auto pb-0.5">
              {LIVING_RENOVATION_SLOTS.map((slot) => {
                const isUpgraded = Boolean(
                  room.renovation?.styles?.[slot.id] && room.renovation.styles[slot.id] !== 'default'
                );
                const active = activeSlotId === slot.id;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => {
                      sound.playPop();
                      setActiveSlotId(slot.id);
                    }}
                    className={`px-2.5 py-1 rounded-xl text-[10.5px] font-black shrink-0 flex items-center gap-1 border transition ${
                      active
                        ? 'bg-[#6b5244] text-white border-[#6b5244]'
                        : isUpgraded
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-white text-[#6b5244] border-[#e4cfba]'
                    }`}
                  >
                    <span>{slot.emoji}</span>
                    <span>{slot.name}</span>
                    {isUpgraded && <span className="text-[9px]">✓</span>}
                  </button>
                );
              })}
            </div>

            {/* 3 Phương án phong cách của Slot đang chọn */}
            <div className="grid grid-cols-3 gap-1.5">
              {activeSlotDef.options.map((opt) => {
                const currentApplied = room.renovation?.styles?.[activeSlotDef.id] || 'default';
                const currentPreview = previewStyles[activeSlotDef.id] ?? currentApplied;
                const isOwned =
                  opt.id === 'default' ||
                  (room.renovation?.ownedStyles || []).includes(`${activeSlotDef.id}:${opt.id}`);
                const isApplied = currentApplied === opt.id;
                const isSelected = currentPreview === opt.id;

                return (
                  <div
                    key={opt.id}
                    onClick={() => {
                      sound.playPop();
                      setPreviewStyles((prev) => ({ ...prev, [activeSlotDef.id]: opt.id }));
                    }}
                    className={`p-2 rounded-2xl border-2 cursor-pointer transition flex flex-col justify-between gap-1.5 ${
                      isSelected
                        ? 'border-amber-500 bg-amber-50/70 shadow-xs'
                        : 'border-[#e6d5c1] bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-6 h-6 rounded-full border-2 border-[#7c6254]/40 shrink-0"
                        style={{
                          background: `linear-gradient(135deg, ${opt.swatch} 55%, ${opt.accent} 55%)`,
                        }}
                      />
                      <span className="text-[10px] font-black text-[#5c4538] leading-tight">
                        {opt.label}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={isApplied}
                      onClick={(e) => {
                        e.stopPropagation();
                        onRenovateRoom(activeSlotDef.id, opt.id, opt.price, `${activeSlotDef.name} - ${opt.label}`);
                        setPreviewStyles((prev) => {
                          const next = { ...prev };
                          delete next[activeSlotDef.id];
                          return next;
                        });
                        setMakeoverFx({
                          id: Date.now(),
                          x: activeSlotDef.fxPos.x,
                          y: activeSlotDef.fxPos.y,
                        });
                        window.setTimeout(() => setMakeoverFx(null), 950);
                      }}
                      className={`w-full py-1 rounded-xl text-[10px] font-black transition active:scale-95 ${
                        isApplied
                          ? 'bg-emerald-100 text-emerald-700'
                          : isOwned
                            ? 'bg-emerald-500 text-white'
                            : 'bg-amber-400 hover:bg-amber-500 text-amber-950'
                      }`}
                    >
                      {isApplied ? '✓ Đang dùng' : isOwned ? 'Dùng ngay' : `Mua ${opt.price / 1000}k`}
                    </button>
                  </div>
                );
              })}
            </div>
            {/* 3 Ô Lưu & Nạp nhanh Layout phòng (Ngày thường / Tết / Noel) */}
            <div className="pt-1 border-t border-[#efe2d2] flex items-center justify-between gap-1">
              {[
                { key: 'slot1', label: '🏡 Thường' },
                { key: 'slot2', label: '🌺 Tết' },
                { key: 'slot3', label: '🎄 Noel' },
              ].map((preset) => {
                const hasSaved = Boolean(room.renovation?.savedLayouts?.[preset.key]);
                return (
                  <div
                    key={preset.key}
                    className="flex-1 flex items-center justify-between gap-1 px-2 py-1 rounded-xl bg-white border border-[#e6d5c1] text-[9.5px] font-black"
                  >
                    <span className="truncate text-[#5c4538]">{preset.label}</span>
                    <div className="flex gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onSaveLayout(preset.key, preset.label)}
                        className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 hover:bg-amber-200"
                        title="Lưu bố cục hiện tại"
                      >
                        Lưu
                      </button>
                      {hasSaved && (
                        <button
                          type="button"
                          onClick={() => onLoadLayout(preset.key)}
                          className="px-1.5 py-0.5 rounded bg-emerald-500 text-white hover:bg-emerald-600"
                          title="Áp dụng bố cục đã lưu"
                        >
                          Dùng
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Gợi ý thao tác ở đáy */}
      <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 z-20 px-3 py-0.5 rounded-full bg-[#fffaf2]/85 border border-[#e6d5c1] text-[10px] font-bold text-[#7a6254] pointer-events-none whitespace-nowrap">
        Vuốt ngang xem toàn nhà • Chạm sàn để đi lại 🏡
      </div>

      {/* Modal Mở Rộng Không Gian & Mua Nội Thất Trang Trí */}
      {expandModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-md bg-[#fffaf2] rounded-t-3xl sm:rounded-3xl border-t-4 sm:border-2 border-[#e0cbb4] shadow-2xl overflow-hidden flex flex-col max-h-[85dvh]">
            <div className="px-4 py-3 bg-[#f6e8d7] border-b border-[#e5d2bc] flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-[#5c4538]">🏡 Nhà & Nội Thất Trang Trí</h3>
                <p className="text-[11px] font-bold text-[#8a6f5e]">
                  Quỹ chung:{' '}
                  <span className="text-emerald-700 font-black">
                    {room.sharedFund.toLocaleString('vi-VN')}đ
                  </span>{' '}
                  • Ô trang trí: {room.furniture.length}/{currentPlan.decorSlots}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setExpandModalOpen(false)}
                className="p-1.5 rounded-full bg-white/80 text-[#6b5244]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 2 Tab: Mở Rộng Nhà / Mua Nội Thất */}
            <div className="grid grid-cols-2 gap-1.5 p-2.5 bg-[#f6e8d7]/50 border-b border-[#e5d2bc]">
              <button
                type="button"
                onClick={() => setModalTab('expand')}
                className={`py-1.5 rounded-xl text-xs font-black transition ${
                  modalTab === 'expand' ? 'bg-white text-[#5c4538] shadow-xs' : 'text-[#8a6f5e]'
                }`}
              >
                🏗️ Mở Rộng Nhà ({room.houseLevel}/4)
              </button>
              <button
                type="button"
                onClick={() => setModalTab('decor')}
                className={`py-1.5 rounded-xl text-xs font-black transition ${
                  modalTab === 'decor' ? 'bg-white text-[#5c4538] shadow-xs' : 'text-[#8a6f5e]'
                }`}
              >
                🛋️ Mua Nội Thất
              </button>
            </div>

            {modalTab === 'decor' ? (
              <div className="p-3.5 space-y-2 overflow-y-auto">
                <div className="text-[11px] font-bold text-[#856b5c]">
                  Mua xong giữ kéo đặt tự do khắp tường & sàn — chạm món đồ để đổi 3 Skin ngoại trang!
                </div>
                <div className="flex gap-1 overflow-x-auto pb-0.5">
                  {(
                    [
                      { id: 'all', label: `Tất cả (${FURNITURE_CATALOG.length})` },
                      { id: 'floor', label: '🛋️ Đặt Sàn & Bếp' },
                      { id: 'wall', label: '🖼️ Treo Tường' },
                      { id: 'rug', label: '🧶 Thảm Sàn' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setDecorFilter(f.id)}
                      className={`px-2.5 py-1 rounded-xl text-[10px] font-black shrink-0 transition ${
                        decorFilter === f.id
                          ? 'bg-[#6b5244] text-white'
                          : 'bg-[#f4e7d7] text-[#6b5244]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                {FURNITURE_CATALOG.filter((i) => decorFilter === 'all' || i.layer === decorFilter).map((item) => {
                  const canAfford = room.sharedFund >= item.price;
                  return (
                    <div
                      key={item.id}
                      className="p-2.5 rounded-2xl bg-white border border-[#e6d5c1] flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-12 h-12 rounded-xl bg-[#fffaf2] border border-[#ead9c6] flex items-center justify-center shrink-0">
                          <AdorableFurnitureSprite furnitureId={item.id} size={44} />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-black text-[#5c4538] truncate flex items-center gap-1">
                            <span>{item.name}</span>
                            <span className="px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 text-[9px]">
                              {item.layer === 'wall' ? 'Tường' : item.layer === 'rug' ? 'Thảm' : 'Sàn'}
                            </span>
                          </div>
                          <div className="text-[10px] font-semibold text-[#8a6f5e] truncate">
                            {item.desc}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => {
                          const rx = Math.round(minWalkX + 12 + Math.random() * Math.max(10, maxWalkX - minWalkX - 24));
                          const ry =
                            item.layer === 'wall'
                              ? 26
                              : item.layer === 'rug'
                                ? 70
                                : 52;
                          onBuyFurniture(item.id, rx, ry);
                          setExpandModalOpen(false);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-[#75a872] hover:bg-[#629660] text-white text-xs font-black disabled:bg-stone-300 disabled:text-stone-500 shrink-0 active:scale-95"
                      >
                        {(item.price / 1000).toFixed(0)}k
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
            <div className="p-3.5 space-y-2.5 overflow-y-auto">
              {HOUSE_EXPANSION_PLANS.map((plan) => {
                const unlocked = room.houseLevel >= plan.level;
                const isNext = plan.level === room.houseLevel + 1;
                const canAfford = room.sharedFund >= plan.cost;

                return (
                  <div
                    key={plan.level}
                    className={`p-3 rounded-2xl border-2 flex items-center gap-3 ${
                      unlocked
                        ? 'bg-[#edf7eb] border-[#b7d9b2]'
                        : isNext
                        ? 'bg-white border-[#dfb88f] shadow-xs'
                        : 'bg-[#f7efe4] border-[#e6d7c6] opacity-75'
                    }`}
                  >
                    <div className="text-2xl w-11 h-11 rounded-2xl bg-white border border-[#e6d5c1] flex items-center justify-center shrink-0">
                      {plan.emoji}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-black text-[#5c4538] truncate">
                          Cấp {plan.level}: {plan.name}
                        </span>
                        {unlocked && <Check className="w-4 h-4 text-emerald-600 shrink-0" />}
                      </div>
                      <p className="text-[11px] font-bold text-[#856b5c] leading-snug mt-0.5">
                        {plan.perk}
                      </p>
                      {!unlocked && (
                        <div className="mt-1.5 flex items-center justify-between gap-2">
                          <span className="text-xs font-black text-[#b86d3b]">
                            Giá: {plan.cost.toLocaleString('vi-VN')}đ
                          </span>
                          {isNext && (
                            <button
                              type="button"
                              disabled={!canAfford}
                              onClick={() => {
                                onExpandHouse();
                                setExpandModalOpen(false);
                              }}
                              className="px-3 py-1 rounded-full text-xs font-black bg-[#75a872] hover:bg-[#629660] text-white disabled:bg-stone-300 disabled:text-stone-500 active:scale-95 transition"
                            >
                              {canAfford ? 'Mở Rộng Ngay' : 'Thiếu Quỹ Chung'}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {!nextPlan && (
                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-center text-xs font-black text-emerald-800">
                  🎉 Ngôi nhà đã mở rộng tối đa 28 ô trang trí!
                </div>
              )}
            </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
