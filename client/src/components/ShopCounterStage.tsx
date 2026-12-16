import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { AvatarOutfit, MainShopModel, ShopCustomerState } from '../../../shared/types';
import {
  BODY_OPTIONS,
  BOTTOM_GROUPS,
  EYEBROW_OPTIONS,
  EYELASHES_OPTIONS,
  EYES_OPTIONS,
  HAIR_GROUPS,
  MOUTH_OPTIONS,
  SHOE_OPTIONS,
  TOP_GROUPS,
} from '../data/avatarItems';
import type { MainShopProductUI } from '../data/mainShopCatalog';
import { FashionChibiAvatar, HimCorgiSprite } from './ChibiSprites';

interface ShopCounterStageProps {
  model: MainShopModel;
  visitKey: number;
  customer: ShopCustomerState | null;
  waitSeconds: number;
  requestText: string;
  hint: string;
  trayItems: { product: MainShopProductUI; qty: number }[];
  antiTheftRate: number;
  celebration: { text: string; tone: 'perfect' | 'good' | 'miss' } | null;
}

const ALL_HAIRS = HAIR_GROUPS.flatMap((g) => g.items);
const ALL_TOPS = TOP_GROUPS.flatMap((g) => g.items);
const ALL_BOTTOMS = BOTTOM_GROUPS.flatMap((g) => g.items);

function pickBySeed<T>(arr: T[], seed: number): T {
  return arr[Math.abs(seed) % arr.length];
}

export function generateCustomerOutfit(seed: number): AvatarOutfit {
  return {
    body: pickBySeed(BODY_OPTIONS, seed * 3 + 1),
    eyes: pickBySeed(EYES_OPTIONS, seed * 5 + 2),
    eyelashes: pickBySeed(EYELASHES_OPTIONS, seed * 7 + 3),
    eyebrow: pickBySeed(EYEBROW_OPTIONS, seed * 11 + 1),
    mouth: pickBySeed(MOUTH_OPTIONS, seed * 13 + 2),
    hair: pickBySeed(ALL_HAIRS, seed * 17 + 4),
    top: pickBySeed(ALL_TOPS, seed * 19 + 5),
    bottom: pickBySeed(ALL_BOTTOMS, seed * 23 + 3),
    shoes: pickBySeed(SHOE_OPTIONS, seed * 29 + 1),
  };
}

export const ShopCounterStage: React.FC<ShopCounterStageProps> = ({
  model,
  visitKey,
  customer,
  waitSeconds,
  requestText,
  hint,
  trayItems,
  antiTheftRate,
  celebration,
}) => {
  const isFlower = model === 'flower_shop';
  const totalInTray = trayItems.reduce((s, t) => s + t.qty, 0);

  return (
    <div className="relative w-full h-72 rounded-3xl overflow-hidden border-2 border-[#dfc8b0] shadow-md select-none bg-[#f9efe1]">
      {/* Ảnh nền tiệm vẽ tay phong cách Adorable Home */}
      <img
        src={isFlower ? '/assets/shop/bg_flower_shop.jpg' : '/assets/shop/bg_grocery_shop.jpg'}
        alt={isFlower ? 'Tiệm Hoa Tươi' : 'Tiệm Tạp Hóa'}
        draggable={false}
        className="absolute inset-0 w-full h-[76%] object-cover object-center pointer-events-none"
      />
      <div className="absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#fffaf2]/65 to-transparent pointer-events-none" />

      {/* Cánh hoa bay nhẹ ở Tiệm Hoa Tươi */}
      {isFlower && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-[4]">
          {[
            { left: '14%', emoji: '🌸', dur: 5.5, delay: 0 },
            { left: '38%', emoji: '🌼', dur: 6.4, delay: 1.3 },
            { left: '66%', emoji: '🌸', dur: 5.8, delay: 2.1 },
            { left: '84%', emoji: '🌷', dur: 6.8, delay: 0.7 },
          ].map((petal, idx) => (
            <motion.span
              key={idx}
              initial={{ y: -16, x: 0, opacity: 0, rotate: 0 }}
              animate={{
                y: [0, 175],
                x: [0, 14, -10, 8],
                opacity: [0, 0.85, 0.85, 0],
                rotate: [0, 180],
              }}
              transition={{
                repeat: Infinity,
                duration: petal.dur,
                delay: petal.delay,
                ease: 'linear',
              }}
              style={{ left: petal.left, top: 0 }}
              className="absolute text-xs"
            >
              {petal.emoji}
            </motion.span>
          ))}
        </div>
      )}

      {/* Biển hiệu tiệm */}
      <div className="relative z-10 flex justify-center pt-2 pointer-events-none">
        <span className="px-3 py-0.5 rounded-full bg-[#fffaf2]/95 border border-[#d6ba9e] text-[10px] font-black text-[#6b5244] shadow-xs">
          {isFlower ? '💐 Tiệm Hoa Chợ Đêm • Nhà Hĩm Xí' : '🏪 Tạp Hóa Đầu Hẻm • Nhà Hĩm Xí'}
        </span>
      </div>

      {/* Khách hàng bước vào hoặc Đang chờ khách ghé tiệm */}
      <AnimatePresence mode="wait">
        {customer ? (
          <motion.div
            key={`cust-${visitKey}`}
            initial={{ x: -95, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 110, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 115, damping: 16 }}
            className="absolute left-3.5 bottom-[30%] z-10 flex items-end gap-1.5"
          >
            <div className="flex flex-col items-center relative">
              {/* Biểu cảm trực tiếp trên đầu NPC khách hàng */}
              <motion.span
                key={`${visitKey}-${celebration?.tone || 'wait'}`}
                initial={{ scale: 0.5, y: 6, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                className="absolute -top-2 right-1 z-20 w-7 h-7 rounded-full bg-white/95 border border-[#dfc5aa] shadow-xs flex items-center justify-center text-sm"
              >
                {celebration?.tone === 'perfect'
                  ? '🤩'
                  : celebration?.tone === 'good'
                    ? '😊'
                    : celebration?.tone === 'miss'
                      ? '😅'
                      : customer.perfectStreak >= 1
                        ? '🥰'
                        : '🤔'}
              </motion.span>
              <div className="animate-float-slow">
                <FashionChibiAvatar
                  role="female"
                  outfit={generateCustomerOutfit(customer.avatarSeed)}
                  size={114}
                  facing="right"
                />
              </div>
              <span className="-mt-2 px-2 py-0.5 rounded-full bg-[#fffaf2]/95 border border-[#d9b89c] text-[9px] font-black text-[#5c4538] shadow-xs whitespace-nowrap">
                {customer.name} • ❤️Lv.{customer.loyaltyLevel}
                {customer.perfectStreak >= 1 && ' 🔥'}
              </span>
            </div>

            {/* Bong bóng nhu cầu (không lộ đáp án trực tiếp để người chơi tự chọn đồ phù hợp!) */}
            <div className="mb-10 max-w-[215px] bg-[#fffaf2]/95 border-2 border-[#d9b89c] rounded-2xl rounded-bl-xs px-2.5 py-2 shadow-sm space-y-1">
              <div className="flex items-center justify-between gap-1 text-[9px] font-black text-rose-600">
                <span>
                  {customer.perfectStreak >= 1
                    ? '🌟 Khách quen quay lại (x2 Perfect!)'
                    : '💬 Nhu cầu của khách:'}
                </span>
              </div>
              <div className="text-[11px] font-bold text-[#5c4538] leading-snug">"{requestText}"</div>
              <div className="text-[9.5px] font-extrabold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-lg inline-block">
                💡 {hint}
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="waiting"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute left-1/2 -translate-x-1/2 top-[34%] z-10 px-4 py-2 rounded-2xl bg-[#fffaf2]/92 border-2 border-[#dfc5aa] text-center shadow-sm"
          >
            <div className="text-xs font-black text-[#6b5244]">🔔 Đang chờ khách ghé tiệm...</div>
            <div className="text-[10px] font-bold text-[#9c7e6a]">
              Dự kiến {waitSeconds}s nữa (Khách quen cấp cao sẽ ghé nhanh hơn!)
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hĩm (Corgi) ngồi canh cửa tiệm */}
      <div className="absolute right-2.5 bottom-[36%] z-10 flex flex-col items-center pointer-events-none">
        <HimCorgiSprite size={44} facing="left" />
        <span className="text-[9px] font-black px-1.5 rounded-full bg-[#fffaf2]/90 border border-[#dfc5aa] text-[#5c7d58] -mt-1">
          🛡️ {antiTheftRate}%
        </span>
      </div>

      {/* Quầy gỗ đứng bán */}
      <div className="absolute inset-x-0 bottom-0 h-[34%] bg-gradient-to-b from-[#e4be93] to-[#d2a576] border-t-4 border-[#8c6954] z-20 px-3 py-2 flex items-center justify-between gap-2">
        <div className="flex-1 h-full rounded-2xl bg-[#fff7eb]/90 border-2 border-dashed border-[#c79e75] px-2.5 py-1 flex items-center gap-2 overflow-hidden">
          <div className="text-2xl shrink-0">{isFlower ? '💐' : '🛍️'}</div>
          <div className="min-w-0 flex-1">
            <div className="text-[10px] font-black text-[#7a5d4a]">
              {isFlower ? 'Bó hoa đang chọn (chọn 2 món phù hợp):' : 'Túi đồ đang chọn (chọn 2 món phù hợp):'}
            </div>
            {totalInTray === 0 ? (
              <div className="text-[10px] font-bold text-[#a38570] truncate">
                Đọc nhu cầu khách rồi chọn hàng trong kho bên dưới...
              </div>
            ) : (
              <div className="flex items-center gap-1.5 flex-wrap">
                {trayItems.map((t) => (
                  <motion.span
                    key={t.product.id}
                    initial={{ scale: 0, y: -10 }}
                    animate={{ scale: 1, y: 0 }}
                    className="px-2 py-0.5 rounded-full bg-white border border-[#d6b798] text-[11px] font-black text-[#5c4538]"
                  >
                    {t.product.emoji} {t.product.name}
                  </motion.span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Hiệu ứng Perfect / x2 Perfect / Miss bay lên */}
      <AnimatePresence>
        {celebration && (
          <motion.div
            key={`cel-${visitKey}-${celebration.text}`}
            initial={{ opacity: 0, y: 12, scale: 0.7 }}
            animate={{ opacity: 1, y: -36, scale: 1.05 }}
            exit={{ opacity: 0, y: -62 }}
            transition={{ duration: 1.3 }}
            className={`absolute left-1/2 -translate-x-1/2 bottom-16 z-30 px-3.5 py-1.5 rounded-full text-white text-xs font-black shadow-lg whitespace-nowrap ${
              celebration.tone === 'perfect'
                ? 'bg-gradient-to-r from-amber-500 to-rose-500'
                : celebration.tone === 'good'
                ? 'bg-emerald-500'
                : 'bg-stone-600'
            }`}
          >
            {celebration.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
