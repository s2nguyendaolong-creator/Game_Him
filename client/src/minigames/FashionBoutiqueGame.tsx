import React, { useRef, useState } from 'react';
import type { AvatarOutfit } from '../../../shared/types';
import { FashionChibiAvatar } from '../components/ChibiSprites';
import { DEFAULT_CLIENT_OUTFITS } from '../data/avatarItems';
import { MiniGameHud } from './MiniGameHud';
import type { MiniGameProps } from './registry';
import { useMiniGameTimer } from './useMiniGameTimer';

const TOP_CHOICES = [
  { id: 'basics_top1', label: 'Áo Thun Basic', emoji: '👕' },
  { id: 'basics_topB_1', label: 'Áo Hai Dây Nơ', emoji: '🎀' },
  { id: 'basics_topC_1', label: 'Áo Quây Xếp Ly', emoji: '✨' },
];

const BOTTOM_CHOICES = [
  { id: 'basics_bottom1', label: 'Quần Lửng', emoji: '👖' },
  { id: 'basics_bottomB_1', label: 'Chân Váy Quấn', emoji: '👗' },
  { id: 'basics_bottomC_1', label: 'Quần Short Ngắn', emoji: '🩳' },
];

const SCENARIOS = [
  {
    text: 'Đi biển mùa hè thật mát mẻ & nữ tính: Áo Hai Dây Nơ + Chân Váy Quấn!',
    top: 'basics_topB_1',
    bottom: 'basics_bottomB_1',
  },
  {
    text: 'Đi dạo phố năng động thoải mái: Áo Thun Basic + Quần Lửng!',
    top: 'basics_top1',
    bottom: 'basics_bottom1',
  },
  {
    text: 'Đi chơi cuối tuần trẻ trung cá tính: Áo Quây Xếp Ly + Quần Short Ngắn!',
    top: 'basics_topC_1',
    bottom: 'basics_bottomC_1',
  },
  {
    text: 'Đi cà phê nhẹ nhàng: Áo Thun Basic + Chân Váy Quấn!',
    top: 'basics_top1',
    bottom: 'basics_bottomB_1',
  },
];

export const FashionBoutiqueGame: React.FC<MiniGameProps> = ({
  durationSeconds,
  kpiTarget,
  multiplier,
  onComplete,
  onAbort,
}) => {
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [scenarioIdx, setScenarioIdx] = useState(() => Math.floor(Math.random() * SCENARIOS.length));
  const [pickedTop, setPickedTop] = useState('basics_top1');
  const [pickedBottom, setPickedBottom] = useState('basics_bottom1');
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

  const scenario = SCENARIOS[scenarioIdx];
  const previewOutfit: AvatarOutfit = {
    ...DEFAULT_CLIENT_OUTFITS.female,
    top: pickedTop,
    bottom: pickedBottom,
  };

  const handleSell = () => {
    if (pickedTop === scenario.top && pickedBottom === scenario.bottom) {
      setScore((s) => s + 1);
      setCombo((c) => c + 1);
      setMsg('Phối đồ quá đẹp! Khách chốt liền tay +1 KPI 👗✨');
      setScenarioIdx((i) => (i + 1 + Math.floor(Math.random() * 2)) % SCENARIOS.length);
    } else {
      setCombo(0);
      setMsg('Chưa hợp hoàn cảnh khách yêu cầu rồi! Thử lại nhé 😅');
    }
    window.setTimeout(() => setMsg(null), 900);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#f8efe2] overflow-hidden select-none">
      <MiniGameHud
        title="Phối Đồ & Bán Quần Áo"
        emoji="👗"
        score={score}
        kpiTarget={kpiTarget}
        timeLeft={timeLeft}
        multiplier={multiplier}
        combo={combo}
        onAbort={onAbort}
      />

      <div className="flex-1 p-3.5 flex flex-col justify-between gap-2.5 overflow-y-auto">
        <div className="bg-[#fffaf2] rounded-3xl p-3 border-2 border-[#e4cfba] flex items-center gap-3">
          <FashionChibiAvatar role="female" outfit={previewOutfit} size={118} facing="right" />
          <div className="flex-1 space-y-1.5">
            <div className="text-[11px] font-black text-rose-700">Yêu cầu phối đồ của khách:</div>
            <div className="text-xs font-bold text-[#5c4538] leading-snug">"{scenario.text}"</div>
            {msg && <div className="text-[11px] font-black text-emerald-700">{msg}</div>}
          </div>
        </div>

        <div className="bg-[#fffaf2] rounded-3xl p-3 border-2 border-[#e4cfba] space-y-2.5">
          <div>
            <div className="text-[11px] font-black text-[#7a6254] mb-1">1. Chọn Áo</div>
            <div className="grid grid-cols-3 gap-1.5">
              {TOP_CHOICES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setPickedTop(t.id)}
                  className={`py-2 px-1 rounded-xl border-2 text-[11px] font-black active:scale-95 ${
                    pickedTop === t.id ? 'bg-rose-100 border-rose-400 text-rose-900' : 'bg-white border-[#e6d5c1] text-[#6b5244]'
                  }`}
                >
                  {t.emoji} {t.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-black text-[#7a6254] mb-1">2. Chọn Quần / Váy</div>
            <div className="grid grid-cols-3 gap-1.5">
              {BOTTOM_CHOICES.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setPickedBottom(b.id)}
                  className={`py-2 px-1 rounded-xl border-2 text-[11px] font-black active:scale-95 ${
                    pickedBottom === b.id ? 'bg-sky-100 border-sky-400 text-sky-900' : 'bg-white border-[#e6d5c1] text-[#6b5244]'
                  }`}
                >
                  {b.emoji} {b.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleSell}
            className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-rose-400 to-pink-500 text-white text-sm font-black shadow-sm active:scale-95"
          >
            Chốt Bộ Trang Phục Này 🛍️✨
          </button>
        </div>
      </div>
    </div>
  );
};
