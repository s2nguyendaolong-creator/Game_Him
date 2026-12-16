import React, { useEffect, useRef, useState } from 'react';
import { MiniGameHud } from './MiniGameHud';
import type { MiniGameProps } from './registry';
import { useMiniGameTimer } from './useMiniGameTimer';
import { sound } from '../services/sound';

interface ObstacleEntity {
  id: number;
  lane: 0 | 1 | 2;
  y: number; // 0..100
  emoji: string;
}

const OBSTACLES = ['🚧', '🚗', '🕳️', '🚛', '🚕'];

/**
 * Giao Đồ Ăn Tốc Hành (Thuần cơ chế né chướng ngại vật):
 * - Né thành công chướng ngại vật -> +1 KPI
 * - Va chạm > 35% tổng chướng ngại vật -> BỊ THƯƠNG (cần đi Bác Sĩ) + xử phạt 2× mức lương!
 */
export const FoodDeliveryGame: React.FC<MiniGameProps> = ({
  durationSeconds,
  kpiTarget,
  multiplier,
  onComplete,
  onAbort,
}) => {
  const [lane, setLane] = useState<0 | 1 | 2>(1);
  const [score, setScore] = useState(0);
  const [hits, setHits] = useState(0);
  const [totalObs, setTotalObs] = useState(0);
  const [combo, setCombo] = useState(0);
  const [entities, setEntities] = useState<ObstacleEntity[]>([]);
  const [flash, setFlash] = useState<'good' | 'bad' | null>(null);

  const laneRef = useRef<0 | 1 | 2>(1);
  const scoreRef = useRef(0);
  const hitsRef = useRef(0);
  const totalRef = useRef(0);

  laneRef.current = lane;
  scoreRef.current = score;
  hitsRef.current = hits;
  totalRef.current = totalObs;

  const timeLeft = useMiniGameTimer(durationSeconds, () => {
    const rate = totalRef.current > 0 ? hitsRef.current / totalRef.current : 0;
    onComplete({
      score: scoreRef.current,
      kpiTarget,
      kpiReached: rate <= 0.35 && scoreRef.current >= kpiTarget,
      accuracy: Math.round((1 - rate) * 100),
      hitRate: rate,
    });
  });

  useEffect(() => {
    let nextId = 1;
    let tickCount = 0;

    const loop = window.setInterval(() => {
      tickCount++;

      setEntities((prev) => {
        const next: ObstacleEntity[] = [];
        for (const e of prev) {
          const ny = e.y + 4.8;
          // Va chạm với shipper ở vùng y: 74..87
          if (ny >= 74 && ny <= 87 && e.lane === laneRef.current) {
            sound.playHit();
            setHits((h) => h + 1);
            setTotalObs((t) => t + 1);
            setCombo(0);
            setFlash('bad');
            window.setTimeout(() => setFlash(null), 240);
            continue;
          }
          // Né thành công khi chướng ngại vật đi qua hẳn phía sau shipper
          if (ny > 94) {
            setScore((s) => s + 1);
            setTotalObs((t) => t + 1);
            setCombo((c) => c + 1);
            setFlash('good');
            window.setTimeout(() => setFlash(null), 120);
            continue;
          }
          next.push({ ...e, y: ny });
        }

        // Chỉ sinh chướng ngại vật (1 hoặc đôi khi 2 làn cùng lúc để tăng độ kịch tính)
        if (tickCount % 11 === 0) {
          const lane1 = Math.floor(Math.random() * 3) as 0 | 1 | 2;
          next.push({
            id: nextId++,
            lane: lane1,
            y: -6,
            emoji: OBSTACLES[Math.floor(Math.random() * OBSTACLES.length)],
          });
          if (Math.random() < 0.3) {
            const lane2 = ((lane1 + (Math.random() > 0.5 ? 1 : 2)) % 3) as 0 | 1 | 2;
            next.push({
              id: nextId++,
              lane: lane2,
              y: -6,
              emoji: OBSTACLES[Math.floor(Math.random() * OBSTACLES.length)],
            });
          }
        }
        return next;
      });
    }, 65);

    return () => window.clearInterval(loop);
  }, []);

  const hitPct = totalObs > 0 ? Math.round((hits / totalObs) * 100) : 0;
  const danger = hitPct > 35;

  return (
    <div className="flex-1 flex flex-col bg-stone-800 overflow-hidden select-none">
      <MiniGameHud
        title="Giao Đồ Ăn (Né Chướng Ngại)"
        emoji="🛵"
        score={score}
        kpiTarget={kpiTarget}
        timeLeft={timeLeft}
        multiplier={multiplier}
        combo={combo}
        onAbort={onAbort}
      />

      {/* Thanh cảnh báo tỷ lệ va chạm 35% */}
      <div
        className={`px-3 py-1.5 text-[11px] font-black flex items-center justify-between border-b ${
          danger
            ? 'bg-red-600 text-white animate-pulse border-red-700'
            : 'bg-stone-900 text-amber-200 border-stone-700'
        }`}
      >
        <span>
          💥 Va chạm: {hits}/{totalObs} ({hitPct}%)
        </span>
        <span>{danger ? '⚠️ >35% BỊ THƯƠNG & PHẠT 2×!' : 'An toàn ≤ 35%'}</span>
      </div>

      {/* Đường phố 3 làn */}
      <div
        className={`relative flex-1 grid grid-cols-3 bg-stone-700 overflow-hidden transition-colors ${
          flash === 'bad'
            ? 'ring-4 ring-inset ring-red-500'
            : flash === 'good'
            ? 'ring-2 ring-inset ring-emerald-400/50'
            : ''
        }`}
      >
        {[0, 1, 2].map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => setLane(l as 0 | 1 | 2)}
            className="relative h-full border-x border-dashed border-amber-200/40 active:bg-white/5"
          />
        ))}

        {entities.map((e) => (
          <div
            key={e.id}
            style={{
              left: `${e.lane * 33.33 + 16.66}%`,
              top: `${e.y}%`,
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 text-3xl pointer-events-none drop-shadow-md"
          >
            {e.emoji}
          </div>
        ))}

        {/* Shipper Chibi */}
        <div
          style={{ left: `${lane * 33.33 + 16.66}%`, top: '81%' }}
          className="absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-100 pointer-events-none flex flex-col items-center"
        >
          <div className="text-4xl drop-shadow-lg">🛵</div>
          <span className="text-[10px] font-black bg-amber-300 text-amber-950 px-1.5 rounded-full">
            Shipper
          </span>
        </div>
      </div>

      <div className="bg-[#fffaf2] px-3 py-2 text-center text-[11px] font-extrabold text-[#6b5244] border-t border-[#e4cfba]">
        Chạm <b>3 làn đường</b> để né toàn bộ chướng ngại vật (🚧🚗🕳️) • Va chạm &gt;35% sẽ bị thương!
      </div>
    </div>
  );
};
