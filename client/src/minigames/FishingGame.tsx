import React, { useEffect, useRef, useState } from 'react';
import { MiniGameHud } from './MiniGameHud';
import type { MiniGameProps } from './registry';
import { useMiniGameTimer } from './useMiniGameTimer';

export const FishingGame: React.FC<MiniGameProps> = ({
  durationSeconds,
  kpiTarget,
  multiplier,
  onComplete,
  onAbort,
}) => {
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [phase, setPhase] = useState<'idle' | 'waiting' | 'biting'>('idle');
  const [cursor, setCursor] = useState(15);
  const [catchLog, setCatchLog] = useState<string>('Bấm Thả Cần xuống Hố Xoáy Bí Ẩn nhé! 🎣');

  const dirRef = useRef(1);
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

  // Thanh kéo cá chạy khi cá cắn câu
  useEffect(() => {
    if (phase !== 'biting') return;
    const loop = window.setInterval(() => {
      setCursor((c) => {
        let next = c + dirRef.current * 5.2;
        if (next >= 96) {
          next = 96;
          dirRef.current = -1;
        } else if (next <= 4) {
          next = 4;
          dirRef.current = 1;
        }
        return next;
      });
    }, 40);
    return () => window.clearInterval(loop);
  }, [phase]);

  const handleCast = () => {
    setPhase('waiting');
    setCatchLog('Đang thả phao... chờ cá cắn câu 🌊');
    const delay = 900 + Math.floor(Math.random() * 1100);
    window.setTimeout(() => {
      setPhase((curr) => (curr === 'waiting' ? 'biting' : curr));
      setCatchLog('💥 CÁ CẮN CÂU! Bấm Giật Cần đúng vùng xanh lá!');
    }, delay);
  };

  const handlePull = () => {
    if (phase !== 'biting') return;
    if (cursor >= 35 && cursor <= 72) {
      const isRare = cursor >= 48 && cursor <= 59;
      const pts = isRare ? 2 : 1;
      setScore((s) => s + pts);
      setCombo((c) => c + 1);
      setCatchLog(
        isRare
          ? '🌟 KÉO ĐƯỢC CÁ VÀNG HỐ XOÁY! (+2 KPI) 🐠✨'
          : '🐟 Câu được cá tươi ngon! (+1 KPI)'
      );
    } else {
      setCombo(0);
      setCatchLog('💨 Cá tuột mất rồi! Thả cần lại nào 😅');
    }
    setPhase('idle');
  };

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-b from-sky-200 via-cyan-100 to-teal-200 overflow-hidden select-none">
      <MiniGameHud
        title="Câu Cá Hố Xoáy Bí Ẩn"
        emoji="🎣"
        score={score}
        kpiTarget={kpiTarget}
        timeLeft={timeLeft}
        multiplier={multiplier}
        combo={combo}
        onAbort={onAbort}
      />

      <div className="flex-1 p-4 flex flex-col justify-between items-center">
        {/* Mặt hồ & Hố xoáy bí ẩn */}
        <div className="w-full flex-1 rounded-3xl bg-gradient-to-b from-sky-300/60 to-teal-400/70 border-2 border-white/70 flex flex-col items-center justify-center relative overflow-hidden p-4">
          <div
            className={`w-36 h-36 rounded-full border-4 border-dashed border-white/60 flex items-center justify-center ${
              phase === 'biting' ? 'animate-spin' : 'animate-pulse'
            }`}
          >
            <span className="text-5xl">
              {phase === 'biting' ? '🐠💦' : phase === 'waiting' ? '🔴🌊' : '🌀'}
            </span>
          </div>
          <div className="mt-4 px-3 py-1.5 rounded-2xl bg-white/90 text-[#2c5766] text-xs font-black text-center shadow-xs">
            {catchLog}
          </div>
        </div>

        {/* Thanh giật cần */}
        <div className="w-full bg-[#fffaf2] rounded-3xl p-3.5 border-2 border-[#d9c4ae] mt-3 space-y-2.5">
          <div className="relative h-7 rounded-full bg-stone-200 overflow-hidden border border-[#cdb59c]">
            <div className="absolute inset-y-0 left-[35%] w-[37%] bg-emerald-400/75" />
            <div className="absolute inset-y-0 left-[48%] w-[11%] bg-amber-300/90" />
            <div
              className="absolute top-0 bottom-0 w-2.5 bg-rose-600 rounded-full shadow-md"
              style={{ left: `calc(${cursor}% - 5px)` }}
            />
          </div>

          {phase === 'idle' ? (
            <button
              type="button"
              onClick={handleCast}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-sky-500 to-teal-500 text-white text-sm font-black shadow-md active:scale-95"
            >
              🎣 Thả Cần Xuống Hồ
            </button>
          ) : phase === 'waiting' ? (
            <button
              type="button"
              disabled
              className="w-full py-3 rounded-2xl bg-stone-300 text-stone-600 text-sm font-black"
            >
              Đang chờ cá cắn câu...
            </button>
          ) : (
            <button
              type="button"
              onClick={handlePull}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-rose-500 text-white text-sm font-black shadow-md animate-bounce active:scale-95"
            >
              ⚡ GIẬT CẦN NGAY!
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
