import React, { useRef, useState } from 'react';
import { MiniGameHud } from './MiniGameHud';
import type { MiniGameProps } from './registry';
import { useMiniGameTimer } from './useMiniGameTimer';

const RICE_BASES = [
  { id: 'savory', label: 'Xôi Mặn', emoji: '🍚' },
  { id: 'gac', label: 'Xôi Gấc Đỏ', emoji: '🟠' },
  { id: 'bean', label: 'Xôi Đậu Xanh', emoji: '🟡' },
];

const TOPPINGS = [
  { id: 'xaxiu', label: 'Xá Xíu', emoji: '🥩' },
  { id: 'cha', label: 'Chả Lụa', emoji: '🍥' },
  { id: 'egg', label: 'Trứng Cút', emoji: '🥚' },
  { id: 'onion', label: 'Hành Phi', emoji: '🧅' },
];

const WRAPS = [
  { id: 'leaf', label: 'Gói Lá Chuối', emoji: '🍃' },
  { id: 'box', label: 'Đóng Hộp', emoji: '🥡' },
];

function makeXoiOrder() {
  const base = RICE_BASES[Math.floor(Math.random() * RICE_BASES.length)];
  const shuffled = [...TOPPINGS].sort(() => Math.random() - 0.5);
  const tops = [shuffled[0], shuffled[1]];
  const wrap = WRAPS[Math.floor(Math.random() * WRAPS.length)];
  return { base, tops, wrap };
}

export const StickyRiceGame: React.FC<MiniGameProps> = ({
  durationSeconds,
  kpiTarget,
  multiplier,
  onComplete,
  onAbort,
}) => {
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [order, setOrder] = useState(() => makeXoiOrder());
  const [baseId, setBaseId] = useState<string | null>(null);
  const [topIds, setTopIds] = useState<string[]>([]);
  const [wrapId, setWrapId] = useState<string | null>(null);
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

  const toggleTop = (id: string) => {
    setTopIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const handleServe = () => {
    const reqTops = order.tops.map((t) => t.id);
    const match =
      baseId === order.base.id &&
      wrapId === order.wrap.id &&
      topIds.length === 2 &&
      reqTops.every((id) => topIds.includes(id));

    if (match) {
      setScore((s) => s + 1);
      setCombo((c) => c + 1);
      setMsg('Gói xôi nóng hổi chuẩn vị! +1 KPI 🍚');
      setOrder(makeXoiOrder());
      setBaseId(null);
      setTopIds([]);
      setWrapId(null);
    } else {
      setCombo(0);
      setMsg('Nhầm topping hoặc kiểu gói rồi! Kiểm tra lại nhé 😅');
    }
    window.setTimeout(() => setMsg(null), 900);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#f8efe2] overflow-hidden select-none">
      <MiniGameHud
        title="Tiệm Xôi Xá Xíu Đầu Hẻm"
        emoji="🍚"
        score={score}
        kpiTarget={kpiTarget}
        timeLeft={timeLeft}
        multiplier={multiplier}
        combo={combo}
        onAbort={onAbort}
      />

      <div className="flex-1 p-3.5 flex flex-col justify-between gap-2.5 overflow-y-auto">
        <div className="bg-[#fffaf2] rounded-3xl p-3 border-2 border-[#e4cfba] space-y-1.5">
          <div className="text-xs font-black text-amber-800">Khách đi làm ghé mua xôi sáng:</div>
          <div className="flex flex-wrap gap-1.5">
            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-950 text-xs font-black">
              {order.base.emoji} {order.base.label}
            </span>
            {order.tops.map((t) => (
              <span key={t.id} className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-900 text-xs font-black">
                {t.emoji} {t.label}
              </span>
            ))}
            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-xs font-black">
              {order.wrap.emoji} {order.wrap.label}
            </span>
          </div>
          {msg && <div className="text-[11px] font-black text-emerald-700">{msg}</div>}
        </div>

        <div className="bg-[#fffaf2] rounded-3xl p-3 border-2 border-[#e4cfba] space-y-2.5">
          <div>
            <div className="text-[11px] font-black text-[#7a6254] mb-1">1. Múc loại xôi</div>
            <div className="grid grid-cols-3 gap-1.5">
              {RICE_BASES.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBaseId(b.id)}
                  className={`py-2 rounded-xl border-2 text-xs font-black active:scale-95 ${
                    baseId === b.id ? 'bg-amber-200 border-[#7c6254]' : 'bg-white border-[#e6d5c1] text-[#6b5244]'
                  }`}
                >
                  {b.emoji} {b.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-black text-[#7a6254] mb-1">2. Gắp đúng 2 Topping</div>
            <div className="grid grid-cols-2 gap-1.5">
              {TOPPINGS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => toggleTop(t.id)}
                  className={`py-2 rounded-xl border-2 text-xs font-black active:scale-95 ${
                    topIds.includes(t.id)
                      ? 'bg-rose-100 border-rose-400 text-rose-900'
                      : 'bg-white border-[#e6d5c1] text-[#6b5244]'
                  }`}
                >
                  {t.emoji} {t.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-black text-[#7a6254] mb-1">3. Kiểu gói</div>
            <div className="grid grid-cols-2 gap-1.5">
              {WRAPS.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setWrapId(w.id)}
                  className={`py-2 rounded-xl border-2 text-xs font-black active:scale-95 ${
                    wrapId === w.id
                      ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                      : 'bg-white border-[#e6d5c1] text-[#6b5244]'
                  }`}
                >
                  {w.emoji} {w.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            disabled={!baseId || topIds.length < 2 || !wrapId}
            onClick={handleServe}
            className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-400 text-amber-950 text-sm font-black shadow-sm disabled:opacity-40 active:scale-95"
          >
            Giao Gói Xôi Nóng 🍚🔥
          </button>
        </div>
      </div>
    </div>
  );
};
