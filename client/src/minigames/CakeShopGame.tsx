import React, { useEffect, useRef, useState } from 'react';
import { MiniGameHud } from './MiniGameHud';
import type { MiniGameProps } from './registry';
import { useMiniGameTimer } from './useMiniGameTimer';

const CREAMS = [
  { id: 'vanilla', label: 'Kem Vani', emoji: '🤍', cls: 'bg-amber-50' },
  { id: 'strawberry', label: 'Kem Dâu', emoji: '🩷', cls: 'bg-rose-100' },
  { id: 'choco', label: 'Socola', emoji: '🤎', cls: 'bg-amber-200' },
];

const TOPPINGS = [
  { id: 'berry', label: 'Dâu Tây', emoji: '🍓' },
  { id: 'candle', label: 'Nến Sinh Nhật', emoji: '🕯️' },
  { id: 'cherry', label: 'Cherry', emoji: '🍒' },
];

function makeCakeOrder() {
  return {
    cream: CREAMS[Math.floor(Math.random() * CREAMS.length)],
    topping: TOPPINGS[Math.floor(Math.random() * TOPPINGS.length)],
  };
}

export const CakeShopGame: React.FC<MiniGameProps> = ({
  durationSeconds,
  kpiTarget,
  multiplier,
  onComplete,
  onAbort,
}) => {
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [order, setOrder] = useState(() => makeCakeOrder());
  const [baked, setBaked] = useState(false);
  const [ovenPos, setOvenPos] = useState(10);
  const [cream, setCream] = useState<string | null>(null);
  const [topping, setTopping] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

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

  // Thanh canh nhiệt lò nướng chạy qua lại khi chưa nướng xong cốt bánh
  useEffect(() => {
    if (baked) return;
    const loop = window.setInterval(() => {
      setOvenPos((p) => {
        let next = p + dirRef.current * 4.5;
        if (next >= 96) {
          next = 96;
          dirRef.current = -1;
        } else if (next <= 4) {
          next = 4;
          dirRef.current = 1;
        }
        return next;
      });
    }, 45);
    return () => window.clearInterval(loop);
  }, [baked]);

  const handleBakeStop = () => {
    if (ovenPos >= 38 && ovenPos <= 74) {
      setBaked(true);
      setMsg('Cốt bánh vàng thơm hoàn hảo! Giờ phết kem nhé 🍰');
    } else {
      setCombo(0);
      setMsg(ovenPos < 38 ? 'Còn sống rồi! Canh vào vùng xanh nhé 🔥' : 'Cháy khét rồi! Nướng lại nào 😅');
    }
    window.setTimeout(() => setMsg(null), 900);
  };

  const handleDeliver = () => {
    if (!baked || !cream || !topping) return;
    if (cream === order.cream.id && topping === order.topping.id) {
      setScore((s) => s + 1);
      setCombo((c) => c + 1);
      setMsg('Bánh tuyệt đẹp! +1 KPI 🎂✨');
      setOrder(makeCakeOrder());
      setBaked(false);
      setCream(null);
      setTopping(null);
    } else {
      setCombo(0);
      setMsg('Sai màu kem hoặc topping khách đặt rồi! 😅');
    }
    window.setTimeout(() => setMsg(null), 900);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#f8efe2] overflow-hidden select-none">
      <MiniGameHud
        title="Tiệm Bánh Kem Dì Út"
        emoji="🍰"
        score={score}
        kpiTarget={kpiTarget}
        timeLeft={timeLeft}
        multiplier={multiplier}
        combo={combo}
        onAbort={onAbort}
      />

      <div className="flex-1 p-3.5 flex flex-col justify-between gap-2.5 overflow-y-auto">
        <div className="bg-[#fffaf2] rounded-3xl p-3 border-2 border-[#e4cfba] flex items-center gap-3">
          <div className="text-4xl w-14 h-14 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center shrink-0">
            🎂
          </div>
          <div className="flex-1 space-y-1">
            <div className="text-xs font-black text-rose-700">Đơn đặt bánh sinh nhật:</div>
            <div className="flex flex-wrap gap-1.5">
              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-black">
                {order.cream.emoji} {order.cream.label}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-900 text-xs font-black">
                {order.topping.emoji} {order.topping.label}
              </span>
            </div>
            {msg && <div className="text-[11px] font-black text-emerald-700">{msg}</div>}
          </div>
        </div>

        {/* Bước 1: Canh nhiệt nướng cốt bánh */}
        <div className="bg-[#fffaf2] rounded-3xl p-3 border-2 border-[#e4cfba] space-y-2">
          <div className="flex items-center justify-between text-xs font-black text-[#5c4538]">
            <span>Bước 1: Canh vùng xanh nướng cốt bánh</span>
            {baked && <span className="text-emerald-600">Đã chín vàng ✓</span>}
          </div>
          <div className="relative h-6 rounded-full bg-stone-200 overflow-hidden border border-[#d6bfa8]">
            <div className="absolute inset-y-0 left-[38%] w-[36%] bg-emerald-400/80" />
            <div
              className="absolute top-0 bottom-0 w-2.5 bg-rose-600 rounded-full shadow-md"
              style={{ left: `calc(${ovenPos}% - 5px)` }}
            />
          </div>
          {!baked && (
            <button
              type="button"
              onClick={handleBakeStop}
              className="w-full py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-amber-950 text-xs font-black active:scale-95"
            >
              🔥 Lấy Cốt Bánh Ra Ngay!
            </button>
          )}
        </div>

        {/* Bước 2: Phết kem & gắn topping */}
        <div className="bg-[#fffaf2] rounded-3xl p-3 border-2 border-[#e4cfba] space-y-2.5">
          <div>
            <div className="text-[11px] font-black text-[#7a6254] mb-1">Bước 2: Phết lớp kem</div>
            <div className="grid grid-cols-3 gap-1.5">
              {CREAMS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  disabled={!baked}
                  onClick={() => setCream(c.id)}
                  className={`py-2 rounded-xl border-2 text-xs font-black disabled:opacity-40 active:scale-95 ${
                    cream === c.id ? `${c.cls} border-[#7c6254]` : 'bg-white border-[#e6d5c1] text-[#6b5244]'
                  }`}
                >
                  {c.emoji} {c.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-black text-[#7a6254] mb-1">Bước 3: Gắn Topping</div>
            <div className="grid grid-cols-3 gap-1.5">
              {TOPPINGS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  disabled={!baked}
                  onClick={() => setTopping(t.id)}
                  className={`py-2 rounded-xl border-2 text-xs font-black disabled:opacity-40 active:scale-95 ${
                    topping === t.id ? 'bg-rose-100 border-rose-400 text-rose-900' : 'bg-white border-[#e6d5c1] text-[#6b5244]'
                  }`}
                >
                  {t.emoji} {t.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            disabled={!baked || !cream || !topping}
            onClick={handleDeliver}
            className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-rose-400 to-pink-500 text-white text-sm font-black shadow-sm disabled:opacity-40 active:scale-95"
          >
            Giao Bánh Sinh Nhật 🎂
          </button>
        </div>
      </div>
    </div>
  );
};
