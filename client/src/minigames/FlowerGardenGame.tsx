import React, { useEffect, useRef, useState } from 'react';
import { MiniGameHud } from './MiniGameHud';
import type { MiniGameProps } from './registry';
import { useMiniGameTimer } from './useMiniGameTimer';

type PlotStage = 'empty' | 'thirsty' | 'bug' | 'growing' | 'bloom';

interface Plot {
  id: number;
  stage: PlotStage;
  flowerEmoji: string;
}

const FLOWERS = ['🌹', '🌻', '🌷', '🌸'];

export const FlowerGardenGame: React.FC<MiniGameProps> = ({
  durationSeconds,
  kpiTarget,
  multiplier,
  onComplete,
  onAbort,
}) => {
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [plots, setPlots] = useState<Plot[]>(() =>
    Array.from({ length: 6 }, (_, i) => ({
      id: i,
      stage: i < 2 ? 'thirsty' : 'empty',
      flowerEmoji: FLOWERS[i % FLOWERS.length],
    }))
  );

  const scoreRef = useRef(0);
  scoreRef.current = score;

  const timeLeft = useMiniGameTimer(durationSeconds, () => {
    onComplete({
      score: scoreRef.current,
      kpiTarget,
      kpiReached: scoreRef.current >= kpiTarget,
      accuracy: 100,
    });
  });

  // Tự động phát triển cây mỗi 1.2 giây
  useEffect(() => {
    const growTimer = window.setInterval(() => {
      setPlots((prev) =>
        prev.map((p) => {
          if (p.stage === 'growing') {
            return { ...p, stage: Math.random() < 0.28 ? 'bug' : 'bloom' };
          }
          return p;
        })
      );
    }, 1150);
    return () => window.clearInterval(growTimer);
  }, []);

  const handleTapPlot = (id: number) => {
    setPlots((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        if (p.stage === 'empty') {
          return {
            ...p,
            stage: 'thirsty',
            flowerEmoji: FLOWERS[Math.floor(Math.random() * FLOWERS.length)],
          };
        }
        if (p.stage === 'thirsty') {
          return { ...p, stage: 'growing' };
        }
        if (p.stage === 'bug') {
          return { ...p, stage: 'bloom' };
        }
        if (p.stage === 'bloom') {
          setScore((s) => s + 1);
          setCombo((c) => c + 1);
          return { ...p, stage: 'empty' };
        }
        return p;
      })
    );
  };

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-b from-emerald-100 to-[#f8efe2] overflow-hidden select-none">
      <MiniGameHud
        title="Vườn Hoa Đà Lạt (+6 bó vào kho!)"
        emoji="🌱"
        score={score}
        kpiTarget={kpiTarget}
        timeLeft={timeLeft}
        multiplier={multiplier}
        combo={combo}
        onAbort={onAbort}
      />

      <div className="flex-1 p-4 flex flex-col justify-between gap-3">
        <div className="bg-[#fffaf2] rounded-2xl p-2.5 border border-[#d6c2ae] text-center text-[11px] font-extrabold text-[#5c4538]">
          Chạm luống đất: <b>Gieo hạt 🟫 → Tưới nước 💧 → Bắt sâu 🐛 → Thu hoạch 🌹!</b>
        </div>

        <div className="grid grid-cols-2 gap-3 flex-1">
          {plots.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => handleTapPlot(p.id)}
              className={`rounded-3xl border-2 flex flex-col items-center justify-center gap-1 shadow-xs active:scale-95 transition ${
                p.stage === 'bloom'
                  ? 'bg-rose-50 border-rose-400 animate-pulse'
                  : p.stage === 'bug'
                  ? 'bg-red-50 border-red-400'
                  : p.stage === 'thirsty'
                  ? 'bg-sky-50 border-sky-300'
                  : p.stage === 'growing'
                  ? 'bg-emerald-50 border-emerald-300'
                  : 'bg-[#e8d5be] border-[#bfa080]'
              }`}
            >
              <span className="text-4xl">
                {p.stage === 'empty'
                  ? '🟫'
                  : p.stage === 'thirsty'
                  ? '🌱💧'
                  : p.stage === 'growing'
                  ? '🌿'
                  : p.stage === 'bug'
                  ? '🌿🐛'
                  : p.flowerEmoji}
              </span>
              <span className="text-[11px] font-black text-[#5c4538]">
                {p.stage === 'empty'
                  ? 'Chạm gieo hạt'
                  : p.stage === 'thirsty'
                  ? 'Chạm tưới nước'
                  : p.stage === 'growing'
                  ? 'Đang lớn...'
                  : p.stage === 'bug'
                  ? 'Chạm bắt sâu!'
                  : 'Thu hoạch ngay! ✨'}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
