import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface JuiceBurst {
  id: number;
  label: string;
  confetti: boolean;
}

const JUICE_EVENT = 'himxi:juice-burst';

/**
 * Kích hoạt hiệu ứng đồng xu vàng bay + chữ nổi bật nảy (+150k / PERFECT x2!) + pháo giấy
 */
export function triggerCoinJuice(label: string, confetti = false): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(JUICE_EVENT, {
      detail: { id: Date.now() + Math.random(), label, confetti },
    })
  );
}

const CONFETTI_COLORS = ['#f59e0b', '#ec4899', '#10b981', '#38bdf8', '#a855f7', '#fb7185'];

export const JuiceEffects: React.FC = () => {
  const [bursts, setBursts] = useState<JuiceBurst[]>([]);

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<JuiceBurst>).detail;
      if (!detail) return;
      setBursts((prev) => [...prev.slice(-4), detail]);
      window.setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== detail.id));
      }, 1500);
    };
    window.addEventListener(JUICE_EVENT, handler);
    return () => window.removeEventListener(JUICE_EVENT, handler);
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none z-50 overflow-hidden">
      <AnimatePresence>
        {bursts.map((burst) => (
          <div key={burst.id} className="absolute inset-0">
            {/* Chữ thưởng bật nảy ở giữa màn hình */}
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.6 }}
              animate={{ opacity: [0, 1, 1, 0], y: -56, scale: [0.6, 1.15, 1, 0.95] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.25, ease: 'easeOut' }}
              className="absolute left-1/2 top-[42%] -translate-x-1/2 px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-400 text-white text-sm font-black shadow-lg border-2 border-white whitespace-nowrap"
            >
              {burst.label}
            </motion.div>

            {/* 5 đồng xu vàng bay cong về phía thanh tiền trên cùng */}
            {[0, 1, 2, 3, 4].map((i) => (
              <motion.span
                key={`coin-${i}`}
                initial={{
                  left: `${42 + i * 4}%`,
                  top: '52%',
                  scale: 0.7,
                  opacity: 1,
                }}
                animate={{
                  left: `${22 + i * 6}%`,
                  top: '8%',
                  scale: [0.8, 1.15, 0.6],
                  opacity: [1, 1, 0],
                  rotate: [0, 360],
                }}
                transition={{ duration: 0.85, delay: i * 0.06, ease: 'easeInOut' }}
                className="absolute text-base"
              >
                🪙
              </motion.span>
            ))}

            {/* Pháo giấy Confetti khi đạt mốc lớn / Perfect / Thắng KPI */}
            {burst.confetti &&
              Array.from({ length: 16 }).map((_, idx) => {
                const angle = (idx / 16) * Math.PI * 2;
                const dist = 85 + (idx % 3) * 35;
                const dx = Math.cos(angle) * dist;
                const dy = Math.sin(angle) * dist - 20;
                return (
                  <motion.span
                    key={`cf-${idx}`}
                    initial={{ left: '50%', top: '40%', scale: 0.5, opacity: 1, rotate: 0 }}
                    animate={{
                      left: `calc(50% + ${Math.round(dx)}px)`,
                      top: `calc(40% + ${Math.round(dy)}px)`,
                      scale: [0.6, 1.1, 0.4],
                      opacity: [1, 1, 0],
                      rotate: 260 + idx * 25,
                    }}
                    transition={{ duration: 1.1, ease: 'easeOut' }}
                    style={{ backgroundColor: CONFETTI_COLORS[idx % CONFETTI_COLORS.length] }}
                    className="absolute w-2.5 h-2.5 rounded-xs"
                  />
                );
              })}
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
};
