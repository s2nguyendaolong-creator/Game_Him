import React, { useEffect, useRef } from 'react';
import { Clock, Target, X } from 'lucide-react';
import { sound } from '../services/sound';

interface MiniGameHudProps {
  title: string;
  emoji: string;
  score: number;
  kpiTarget: number;
  timeLeft: number;
  multiplier: number;
  combo?: number;
  onAbort: () => void;
}

export const MiniGameHud: React.FC<MiniGameHudProps> = ({
  title,
  emoji,
  score,
  kpiTarget,
  timeLeft,
  multiplier,
  combo = 0,
  onAbort,
}) => {
  const pct = Math.min(100, Math.round((score / Math.max(1, kpiTarget)) * 100));
  const reached = score >= kpiTarget;
  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;

  const prevScoreRef = useRef(score);
  const kpiCelebratedRef = useRef(false);

  // Tiếng tăng điểm & đạt KPI tự động cho cả 10 mini-game
  useEffect(() => {
    if (score > prevScoreRef.current) {
      if (score >= kpiTarget && !kpiCelebratedRef.current) {
        kpiCelebratedRef.current = true;
        sound.playPerfect(2);
      } else {
        sound.playCombo(Math.max(1, combo));
      }
    }
    prevScoreRef.current = score;
  }, [score, combo, kpiTarget]);

  // Tiếng tích-tắc 5 giây cuối
  useEffect(() => {
    if (timeLeft > 0 && timeLeft <= 5) {
      sound.playTick(timeLeft <= 3);
    }
  }, [timeLeft]);

  return (
    <div className="bg-[#fffaf2] border-b-2 border-[#e4cfba] px-3 py-2 space-y-1.5 shrink-0">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-lg">{emoji}</span>
          <span className="text-xs font-black text-[#5c4538] truncate">{title}</span>
          {multiplier > 1 && (
            <span className="px-1.5 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[10px] font-black shrink-0">
              BÍ ẨN x{multiplier}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div
            className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-black tabular-nums ${
              timeLeft <= 15
                ? 'bg-red-100 text-red-700 animate-pulse'
                : 'bg-amber-100 text-amber-900'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
          </div>
          <button
            type="button"
            onClick={onAbort}
            className="p-1 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600"
            title="Hủy ca làm"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Thanh tiến độ KPI trực quan */}
      <div className="space-y-0.5">
        <div className="flex items-center justify-between text-[11px] font-black">
          <span className="flex items-center gap-1 text-[#6b5244]">
            <Target className="w-3.5 h-3.5 text-emerald-600" />
            KPI: {score}/{kpiTarget} {reached && <span className="text-emerald-600">• ĐẠT KPI! ✓</span>}
          </span>
          {combo >= 2 && <span className="text-orange-600">🔥 Combo x{combo}</span>}
        </div>
        <div className="h-2.5 rounded-full bg-[#efe2d2] overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-200 ${
              reached ? 'bg-emerald-500' : pct >= 60 ? 'bg-amber-400' : 'bg-rose-400'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </div>
  );
};
