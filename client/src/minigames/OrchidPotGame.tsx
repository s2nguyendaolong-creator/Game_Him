import React, { useRef, useState } from 'react';
import { MiniGameHud } from './MiniGameHud';
import type { MiniGameProps } from './registry';
import { useMiniGameTimer } from './useMiniGameTimer';

const POTS = [
  { id: 'pot3', label: 'Chậu 3 Cành', emoji: '🪴', count: 3 },
  { id: 'pot5', label: 'Chậu 5 Cành', emoji: '🏺', count: 5 },
  { id: 'arch', label: 'Chậu Vòm VIP', emoji: '👑', count: 4 },
];

const COLORS = [
  { id: 'white', label: 'Lan Trắng', emoji: '🤍' },
  { id: 'purple', label: 'Lan Tím', emoji: '💜' },
  { id: 'yellow', label: 'Lan Vàng', emoji: '💛' },
];

const RIBBONS = [
  { id: 'red', label: 'Nơ Đỏ Phát Tài', emoji: '🎀' },
  { id: 'gold', label: 'Nơ Vàng Hội Nghị', emoji: '🎗️' },
];

function makeOrchidContract() {
  return {
    pot: POTS[Math.floor(Math.random() * POTS.length)],
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    ribbon: RIBBONS[Math.floor(Math.random() * RIBBONS.length)],
  };
}

export const OrchidPotGame: React.FC<MiniGameProps> = ({
  durationSeconds,
  kpiTarget,
  multiplier,
  onComplete,
  onAbort,
}) => {
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [contract, setContract] = useState(() => makeOrchidContract());
  const [potId, setPotId] = useState<string | null>(null);
  const [stems, setStems] = useState<string[]>([]);
  const [ribbonId, setRibbonId] = useState<string | null>(null);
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

  const handleAddStem = (colorId: string) => {
    if (stems.length >= contract.pot.count) return;
    setStems((prev) => [...prev, colorId]);
  };

  const handleFinishPot = () => {
    const ok =
      potId === contract.pot.id &&
      ribbonId === contract.ribbon.id &&
      stems.length === contract.pot.count &&
      stems.every((s) => s === contract.color.id);

    if (ok) {
      setScore((s) => s + 1);
      setCombo((c) => c + 1);
      setMsg('Chậu Lan Hồ Điệp quá sang trọng! +1 KPI 🪴✨');
      setContract(makeOrchidContract());
      setPotId(null);
      setStems([]);
      setRibbonId(null);
    } else {
      setCombo(0);
      setMsg(`Chưa đúng số cành (${contract.pot.count} cành ${contract.color.label}) hoặc nơ! 😅`);
      setStems([]);
    }
    window.setTimeout(() => setMsg(null), 1000);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#f8efe2] overflow-hidden select-none">
      <MiniGameHud
        title="Ghép Chậu Lan Hồ Điệp"
        emoji="🪴"
        score={score}
        kpiTarget={kpiTarget}
        timeLeft={timeLeft}
        multiplier={multiplier}
        combo={combo}
        onAbort={onAbort}
      />

      <div className="flex-1 p-3.5 flex flex-col justify-between gap-2.5 overflow-y-auto">
        <div className="bg-[#fffaf2] rounded-3xl p-3 border-2 border-[#e4cfba] space-y-1.5">
          <div className="text-xs font-black text-purple-800">Hợp đồng Lan Hồ Điệp VIP:</div>
          <div className="flex flex-wrap gap-1.5">
            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-black">
              {contract.pot.emoji} {contract.pot.label}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-900 text-xs font-black">
              {contract.color.emoji} {contract.pot.count} cành {contract.color.label}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-900 text-xs font-black">
              {contract.ribbon.emoji} {contract.ribbon.label}
            </span>
          </div>
          {msg && <div className="text-[11px] font-black text-emerald-700">{msg}</div>}
        </div>

        <div className="bg-[#fffaf2] rounded-3xl p-3 border-2 border-[#e4cfba] space-y-2.5">
          <div>
            <div className="text-[11px] font-black text-[#7a6254] mb-1">1. Chọn dáng chậu</div>
            <div className="grid grid-cols-3 gap-1.5">
              {POTS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPotId(p.id)}
                  className={`py-2 rounded-xl border-2 text-xs font-black active:scale-95 ${
                    potId === p.id ? 'bg-amber-200 border-[#7c6254]' : 'bg-white border-[#e6d5c1] text-[#6b5244]'
                  }`}
                >
                  {p.emoji} {p.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-[11px] font-black text-[#7a6254] mb-1">
              <span>2. Chạm cắm từng cành ({stems.length}/{contract.pot.count})</span>
              <button type="button" onClick={() => setStems([])} className="text-rose-600 underline">
                Cắm lại
              </button>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleAddStem(c.id)}
                  className="py-2 rounded-xl border-2 bg-white border-[#e6d5c1] hover:border-purple-400 text-xs font-black text-[#5c4538] active:scale-95"
                >
                  +1 {c.emoji} {c.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-black text-[#7a6254] mb-1">3. Thắt nơ chúc mừng</div>
            <div className="grid grid-cols-2 gap-1.5">
              {RIBBONS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRibbonId(r.id)}
                  className={`py-2 rounded-xl border-2 text-xs font-black active:scale-95 ${
                    ribbonId === r.id ? 'bg-rose-100 border-rose-400 text-rose-900' : 'bg-white border-[#e6d5c1] text-[#6b5244]'
                  }`}
                >
                  {r.emoji} {r.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            disabled={!potId || stems.length < contract.pot.count || !ribbonId}
            onClick={handleFinishPot}
            className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm font-black shadow-sm disabled:opacity-40 active:scale-95"
          >
            Bàn Giao Chậu Lan VIP 🪴✨
          </button>
        </div>
      </div>
    </div>
  );
};
