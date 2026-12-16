import React, { useRef, useState } from 'react';
import { MiniGameHud } from './MiniGameHud';
import type { MiniGameProps } from './registry';
import { useMiniGameTimer } from './useMiniGameTimer';

const BASES = [
  { id: 'milktea', label: 'Trà Sữa', emoji: '🧋', color: 'bg-amber-200' },
  { id: 'peach', label: 'Trà Đào', emoji: '🍑', color: 'bg-rose-200' },
  { id: 'matcha', label: 'Matcha', emoji: '🍵', color: 'bg-emerald-200' },
] as const;

const TOPPINGS = [
  { id: 'boba', label: 'Trân Châu', emoji: '⚫' },
  { id: 'jelly', label: 'Thạch Đào', emoji: '🟠' },
  { id: 'cheese', label: 'Kem Cheese', emoji: '🧀' },
] as const;

const CUSTOMERS = ['👩🏻', '🧑🏻‍💼', '👧🏻', '👱🏻‍♀️', '👨🏻'];

function makeDrinkOrder() {
  return {
    customer: CUSTOMERS[Math.floor(Math.random() * CUSTOMERS.length)],
    base: BASES[Math.floor(Math.random() * BASES.length)],
    topping: TOPPINGS[Math.floor(Math.random() * TOPPINGS.length)],
    iced: Math.random() > 0.35,
  };
}

export const MilkTeaServerGame: React.FC<MiniGameProps> = ({
  durationSeconds,
  kpiTarget,
  multiplier,
  onComplete,
  onAbort,
}) => {
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [order, setOrder] = useState(() => makeDrinkOrder());
  const [pickedBase, setPickedBase] = useState<string | null>(null);
  const [pickedTopping, setPickedTopping] = useState<string | null>(null);
  const [pickedIced, setPickedIced] = useState<boolean | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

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

  const handleServe = () => {
    const match =
      pickedBase === order.base.id &&
      pickedTopping === order.topping.id &&
      pickedIced === order.iced;

    if (match) {
      setScore((s) => s + 1);
      setCombo((c) => c + 1);
      setMsg('Khách khen ngon quá! +1 KPI 💖');
      setOrder(makeDrinkOrder());
      setPickedBase(null);
      setPickedTopping(null);
      setPickedIced(null);
    } else {
      setCombo(0);
      setMsg('Sai công thức rồi! Kiểm tra lại ly nhé 😅');
    }
    window.setTimeout(() => setMsg(null), 900);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#f8efe2] overflow-hidden select-none">
      <MiniGameHud
        title="Đứng Quầy Quán Trà Sữa"
        emoji="🧋"
        score={score}
        kpiTarget={kpiTarget}
        timeLeft={timeLeft}
        multiplier={multiplier}
        combo={combo}
        onAbort={onAbort}
      />

      <div className="flex-1 p-3.5 flex flex-col justify-between gap-2.5 overflow-y-auto">
        {/* Khu vực khách đứng quầy kiểu Cơ Ngơi của Dì Út */}
        <div className="bg-[#fffaf2] rounded-3xl p-3.5 border-2 border-[#e4cfba] flex items-center gap-3 shadow-xs">
          <div className="text-5xl w-16 h-16 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center shrink-0">
            {order.customer}
          </div>
          <div className="flex-1 space-y-1">
            <div className="text-[11px] font-black text-rose-700">Khách gọi món:</div>
            <div className="flex flex-wrap gap-1.5">
              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-black">
                {order.base.emoji} {order.base.label}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-900 text-xs font-black">
                {order.topping.emoji} {order.topping.label}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-900 text-xs font-black">
                {order.iced ? '🧊 Có Đá' : '♨️ Không Đá'}
              </span>
            </div>
            {msg && <div className="text-[11px] font-black text-emerald-700">{msg}</div>}
          </div>
        </div>

        {/* Quầy pha chế thao tác tay */}
        <div className="bg-[#fffaf2] rounded-3xl p-3.5 border-2 border-[#e4cfba] space-y-3">
          <div>
            <div className="text-[11px] font-black text-[#7a6254] mb-1">1. Chọn nền trà</div>
            <div className="grid grid-cols-3 gap-2">
              {BASES.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setPickedBase(b.id)}
                  className={`py-2 rounded-2xl border-2 text-xs font-black transition active:scale-95 ${
                    pickedBase === b.id
                      ? `${b.color} border-[#7c6254] shadow-sm`
                      : 'bg-white border-[#e6d5c1] text-[#6b5244]'
                  }`}
                >
                  {b.emoji} {b.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-black text-[#7a6254] mb-1">2. Thêm Topping</div>
            <div className="grid grid-cols-3 gap-2">
              {TOPPINGS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setPickedTopping(t.id)}
                  className={`py-2 rounded-2xl border-2 text-xs font-black transition active:scale-95 ${
                    pickedTopping === t.id
                      ? 'bg-rose-100 border-rose-400 text-rose-900 shadow-sm'
                      : 'bg-white border-[#e6d5c1] text-[#6b5244]'
                  }`}
                >
                  {t.emoji} {t.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-black text-[#7a6254] mb-1">3. Đá / Nhiệt độ</div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPickedIced(true)}
                className={`py-2 rounded-2xl border-2 text-xs font-black transition active:scale-95 ${
                  pickedIced === true
                    ? 'bg-sky-100 border-sky-400 text-sky-900'
                    : 'bg-white border-[#e6d5c1] text-[#6b5244]'
                }`}
              >
                🧊 Có Đá
              </button>
              <button
                type="button"
                onClick={() => setPickedIced(false)}
                className={`py-2 rounded-2xl border-2 text-xs font-black transition active:scale-95 ${
                  pickedIced === false
                    ? 'bg-orange-100 border-orange-400 text-orange-900'
                    : 'bg-white border-[#e6d5c1] text-[#6b5244]'
                }`}
              >
                ♨️ Không Đá
              </button>
            </div>
          </div>

          <button
            type="button"
            disabled={!pickedBase || !pickedTopping || pickedIced === null}
            onClick={handleServe}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-rose-400 to-pink-500 text-white text-sm font-black shadow-md disabled:opacity-40 active:scale-95 transition"
          >
            Giao Ly Cho Khách 🧋✨
          </button>
        </div>
      </div>
    </div>
  );
};
