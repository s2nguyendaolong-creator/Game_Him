import React, { useRef, useState } from 'react';
import { Ban, Eye } from 'lucide-react';
import { MiniGameHud } from './MiniGameHud';
import type { MiniGameProps } from './registry';
import { useMiniGameTimer } from './useMiniGameTimer';

const PRODUCTS = [
  { id: 'dress', name: 'Váy Hoa Pastel', emoji: '👗' },
  { id: 'bag', name: 'Túi Xinh Mini', emoji: '👜' },
  { id: 'lip', name: 'Son Kem Lì', emoji: '💄' },
  { id: 'shoe', name: 'Sneaker Trắng', emoji: '👟' },
];

interface LiveComment {
  id: number;
  user: string;
  text: string;
  targetProductId: string | 'spam';
}

const NAMES = ['Bé Na', 'Mèo Ú', 'Minh Anh', 'Thảo Vy', 'Lan Chi', 'Cún Con'];

function makeComment(id: number): LiveComment {
  const isSpam = Math.random() < 0.24;
  if (isSpam) {
    return {
      id,
      user: 'Bot_Spam99',
      text: '⚠️ Nhấn link nhận quà miễn phí lừa đảo!!!',
      targetProductId: 'spam',
    };
  }
  const prod = PRODUCTS[Math.floor(Math.random() * PRODUCTS.length)];
  const phrases = [
    `Shop ơi chốt 1 ${prod.name} nhé!`,
    `Ghim giùm mình ${prod.name} với ạ!`,
    `Lấy 2 cái ${prod.name} nha shop ơi!`,
  ];
  return {
    id,
    user: NAMES[Math.floor(Math.random() * NAMES.length)],
    text: phrases[Math.floor(Math.random() * phrases.length)],
    targetProductId: prod.id,
  };
}

export const LivestreamSalesGame: React.FC<MiniGameProps> = ({
  durationSeconds,
  kpiTarget,
  multiplier,
  onComplete,
  onAbort,
}) => {
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [viewers, setViewers] = useState(128);
  const [comment, setComment] = useState<LiveComment>(() => makeComment(1));
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const nextIdRef = useRef(2);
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

  const handleAction = (picked: string | 'spam') => {
    if (picked === comment.targetProductId) {
      setScore((s) => s + 1);
      setCombo((c) => c + 1);
      setViewers((v) => v + Math.floor(Math.random() * 25 + 12));
      setStatusMsg(picked === 'spam' ? 'Đã chặn Spam! +1 KPI 🛡️' : 'Chốt đơn thành công! +1 KPI 🛍️');
      setComment(makeComment(nextIdRef.current++));
    } else {
      setCombo(0);
      setViewers((v) => Math.max(40, v - 18));
      setStatusMsg('Bấm nhầm rồi! Đọc kỹ bình luận nhé 😅');
    }
    window.setTimeout(() => setStatusMsg(null), 800);
  };

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-b from-rose-100 via-pink-50 to-[#f8efe2] overflow-hidden select-none">
      <MiniGameHud
        title="Livestream Chốt Đơn"
        emoji="📱"
        score={score}
        kpiTarget={kpiTarget}
        timeLeft={timeLeft}
        multiplier={multiplier}
        combo={combo}
        onAbort={onAbort}
      />

      <div className="flex-1 p-3.5 flex flex-col justify-between gap-3">
        {/* Khung phát trực tiếp */}
        <div className="bg-white rounded-3xl p-3.5 border-2 border-rose-200 shadow-sm space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="px-2.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-black animate-pulse">
              ● ĐANG LIVE
            </span>
            <span className="flex items-center gap-1 text-xs font-black text-rose-800 bg-rose-50 px-2.5 py-0.5 rounded-full">
              <Eye className="w-3.5 h-3.5" /> {viewers} mắt xem
            </span>
          </div>

          {/* Bình luận đang nổi bật cần xử lý */}
          <div
            className={`p-3 rounded-2xl border-2 transition ${
              comment.targetProductId === 'spam'
                ? 'bg-red-50 border-red-300'
                : 'bg-amber-50 border-amber-300'
            }`}
          >
            <div className="text-[11px] font-black text-stone-500">{comment.user} bình luận:</div>
            <div className="text-sm font-black text-stone-800 mt-0.5">{comment.text}</div>
          </div>

          {statusMsg && (
            <div className="text-center text-xs font-black text-emerald-700">{statusMsg}</div>
          )}
        </div>

        {/* Giỏ hàng Ghim sản phẩm + Nút chặn Spam */}
        <div className="space-y-2">
          <div className="text-[11px] font-black text-[#6b5244]">
            Bấm đúng sản phẩm khách hỏi để Ghim & Chốt đơn:
          </div>
          <div className="grid grid-cols-2 gap-2">
            {PRODUCTS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handleAction(p.id)}
                className="p-3 rounded-2xl bg-white border-2 border-[#e4cfba] hover:border-rose-400 flex items-center gap-2 shadow-xs active:scale-95 transition"
              >
                <span className="text-2xl">{p.emoji}</span>
                <span className="text-xs font-black text-[#5c4538] text-left">{p.name}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => handleAction('spam')}
            className="w-full py-2.5 rounded-2xl bg-red-100 hover:bg-red-200 border-2 border-red-300 text-red-800 text-xs font-black flex items-center justify-center gap-1.5 active:scale-95 transition"
          >
            <Ban className="w-4 h-4" /> Chặn Bình Luận Spam / Link Rác
          </button>
        </div>
      </div>
    </div>
  );
};
