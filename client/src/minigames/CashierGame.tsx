import React, { useRef, useState } from 'react';
import { MiniGameHud } from './MiniGameHud';
import type { MiniGameProps } from './registry';
import { useMiniGameTimer } from './useMiniGameTimer';

interface ScanItem {
  id: number;
  name: string;
  emoji: string;
  price: number;
  scanned: boolean;
}

const GROCERIES = [
  { name: 'Sữa tươi', emoji: '🥛', price: 15000 },
  { name: 'Bánh mì', emoji: '🥖', price: 10000 },
  { name: 'Táo giòn', emoji: '🍎', price: 20000 },
  { name: 'Trứng gà', emoji: '🥚', price: 25000 },
  { name: 'Mì ly', emoji: '🍜', price: 15000 },
  { name: 'Nước ép', emoji: '🧃', price: 20000 },
  { name: 'Bánh quy', emoji: '🍪', price: 30000 },
];

const BILLS = [50000, 20000, 10000, 5000];

function generateOrder() {
  const count = Math.random() > 0.45 ? 3 : 2;
  const items: ScanItem[] = [];
  for (let i = 0; i < count; i++) {
    const g = GROCERIES[Math.floor(Math.random() * GROCERIES.length)];
    items.push({ ...g, id: i + 1, scanned: false });
  }
  const total = items.reduce((s, i) => s + i.price, 0);
  // Khách đưa tờ tiền tròn lớn hơn tổng tiền
  const paidOptions = [50000, 100000, 150000, 200000].filter((p) => p >= total);
  const customerPaid = paidOptions[0] || 200000;
  return { items, total, customerPaid, expectedChange: customerPaid - total };
}

export const CashierGame: React.FC<MiniGameProps> = ({
  durationSeconds,
  kpiTarget,
  multiplier,
  onComplete,
  onAbort,
}) => {
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [order, setOrder] = useState(() => generateOrder());
  const [givenChange, setGivenChange] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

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

  const allScanned = order.items.every((i) => i.scanned);

  const handleScan = (id: number) => {
    setOrder((prev) => ({
      ...prev,
      items: prev.items.map((it) => (it.id === id ? { ...it, scanned: true } : it)),
    }));
  };

  const handleConfirmChange = () => {
    if (!allScanned) return;
    if (givenChange === order.expectedChange) {
      setScore((s) => s + 1);
      setCombo((c) => c + 1);
      setFeedback('Chính xác! +1 KPI 💸');
      setOrder(generateOrder());
      setGivenChange(0);
    } else {
      setCombo(0);
      setFeedback(`Sai tiền thối! Cần thối ${(order.expectedChange / 1000).toFixed(0)}k 😅`);
      setGivenChange(0);
    }
    window.setTimeout(() => setFeedback(null), 900);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#f8efe2] overflow-hidden select-none">
      <MiniGameHud
        title="Nhân Viên Thu Ngân"
        emoji="🧾"
        score={score}
        kpiTarget={kpiTarget}
        timeLeft={timeLeft}
        multiplier={multiplier}
        combo={combo}
        onAbort={onAbort}
      />

      <div className="flex-1 p-3.5 flex flex-col justify-between gap-3 overflow-y-auto">
        {/* Bước 1: Quét mã vạch sản phẩm trên băng chuyền */}
        <div className="bg-[#fffaf2] rounded-3xl p-3.5 border-2 border-[#e4cfba] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-[#5c4538]">
              Bước 1: Chạm quét mã vạch từng món
            </span>
            {feedback && (
              <span className="text-[11px] font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                {feedback}
              </span>
            )}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {order.items.map((item) => (
              <button
                key={item.id}
                type="button"
                disabled={item.scanned}
                onClick={() => handleScan(item.id)}
                className={`p-2.5 rounded-2xl border-2 flex flex-col items-center gap-0.5 transition active:scale-95 ${
                  item.scanned
                    ? 'bg-emerald-50 border-emerald-300 opacity-75'
                    : 'bg-white border-amber-300 shadow-sm animate-pulse'
                }`}
              >
                <span className="text-2xl">{item.emoji}</span>
                <span className="text-[11px] font-black text-[#5c4538]">{item.name}</span>
                <span className="text-[10px] font-extrabold text-amber-800">
                  {item.scanned ? 'Bíp! ✓' : `${item.price / 1000}k`}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Màn hình máy tính tiền */}
        <div className="bg-stone-800 text-emerald-300 rounded-2xl p-3 font-mono text-xs space-y-1 shadow-inner">
          <div className="flex justify-between">
            <span>TỔNG HÓA ĐƠN:</span>
            <span className="font-black text-amber-300">{order.total.toLocaleString('vi-VN')}đ</span>
          </div>
          <div className="flex justify-between">
            <span>KHÁCH ĐƯA:</span>
            <span className="font-black text-white">{order.customerPaid.toLocaleString('vi-VN')}đ</span>
          </div>
          <div className="flex justify-between border-t border-stone-600 pt-1 text-sm">
            <span>TIỀN THỐI ĐANG CHỌN:</span>
            <span className="font-black text-emerald-400">
              {givenChange.toLocaleString('vi-VN')}đ
            </span>
          </div>
        </div>

        {/* Bước 2: Bấm chọn mệnh giá tiền thối */}
        <div className="bg-[#fffaf2] rounded-3xl p-3.5 border-2 border-[#e4cfba] space-y-2.5">
          <div className="text-xs font-black text-[#5c4538]">
            Bước 2: Chọn mệnh giá tiền thối {!allScanned && '(Quét xong món trước!)'}
          </div>
          <div className="grid grid-cols-4 gap-2">
            {BILLS.map((b) => (
              <button
                key={b}
                type="button"
                disabled={!allScanned}
                onClick={() => setGivenChange((c) => c + b)}
                className="py-2.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 border-2 border-emerald-300 text-emerald-900 text-xs font-black disabled:opacity-40 active:scale-95 transition"
              >
                +{b / 1000}k
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setGivenChange(0)}
              className="py-2.5 rounded-xl bg-stone-200 text-stone-700 text-xs font-black active:scale-95"
            >
              Xóa chọn
            </button>
            <button
              type="button"
              disabled={!allScanned}
              onClick={handleConfirmChange}
              className="col-span-2 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 text-amber-950 text-sm font-black shadow-sm disabled:opacity-40 active:scale-95"
            >
              Trả Tiền Thối & Hoàn Tất ✓
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
