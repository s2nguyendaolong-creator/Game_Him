import React from 'react';
import { Award, CheckCircle2, Heart, Smartphone, Sparkles, X } from 'lucide-react';
import type { RoomState } from '../../../shared/types';
import { FURNITURE_SETS } from '../data/furnitureCatalog';

interface CoupleModalProps {
  room: RoomState;
  onClose: () => void;
}

function formatMoney(v: number): string {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(2).replace(/\.00$/, '')}tr`;
  return `${Math.round(v / 1000)}k`;
}

export const CoupleModal: React.FC<CoupleModalProps> = ({ room, onClose }) => {
  const totalAssets =
    room.sharedFund + room.players.male.wallet + room.players.female.wallet;

  const coupleTitle =
    totalAssets >= 8_000_000
      ? '👑 Tỷ Phú Nhà Hĩm Xí'
      : totalAssets >= 3_500_000
        ? '💐 Chủ Tiệm Phố Hoa Thành Đạt'
        : totalAssets >= 1_800_000
          ? '🌾 Đôi Uyên Ương Chăm Chỉ'
          : '🏡 Tân Thủ Dọn Về Ở Chung';

  const ownedFurnitureIds = new Set(room.furniture.map((f) => f.furnitureId));

  // 3 Nhiệm vụ đôi hằng ngày tự động đồng bộ realtime từ RoomState
  const totalJobsToday =
    room.players.male.dailyRegularJobsDone +
    room.players.female.dailyRegularJobsDone +
    room.players.male.dailyMysteryJobsDone +
    room.players.female.dailyMysteryJobsDone;
  const bothPetsHappy = room.pets.him.socialBond >= 70 && room.pets.xi.socialBond >= 70;
  const loyalCustomers = room.shopCustomers.filter((c) => c.loyaltyLevel >= 2).length;

  const quests = [
    {
      id: 'q_jobs',
      title: 'Cả 2 cùng đi làm kiếm tiền (tổng 2 ca hôm nay)',
      progress: `${Math.min(2, totalJobsToday)}/2`,
      done: totalJobsToday >= 2,
      emoji: '💼',
    },
    {
      id: 'q_pets',
      title: 'Giữ Hĩm & Xí vui vẻ (Gắn kết ≥ 70%)',
      progress: `${Math.round(Math.min(room.pets.him.socialBond, room.pets.xi.socialBond))}%`,
      done: bothPetsHappy,
      emoji: '🐾',
    },
    {
      id: 'q_loyal',
      title: 'Xây dựng khách quen thân thiết Lv.2 tại Tiệm chính',
      progress: `${Math.min(1, loyalCustomers)}/1`,
      done: loyalCustomers >= 1,
      emoji: '🌟',
    },
  ];

  return (
    <div className="absolute inset-0 z-50 bg-stone-900/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-2.5">
      <div className="w-full max-w-md max-h-[86dvh] bg-[#fffaf2] rounded-3xl border-2 border-[#e4cfba] shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3 bg-gradient-to-r from-rose-100 via-amber-100 to-sky-100 border-b-2 border-[#e4cfba] flex items-center justify-between">
          <div>
            <h3 className="text-sm font-black text-[#5c4538] flex items-center gap-1.5">
              <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
              Sổ Kỷ Niệm & Bộ Sưu Tập
            </h3>
            <p className="text-[10px] font-extrabold text-[#8c705f]">
              {room.players.male.displayName} ❤️ {room.players.female.displayName} • {room.houseName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/80 hover:bg-white text-[#6b5244]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
          {/* Thẻ Danh hiệu & Tổng tài sản cặp đôi */}
          <div className="p-3 rounded-2xl bg-gradient-to-br from-amber-50 to-rose-50 border-2 border-amber-200 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black text-amber-900 flex items-center gap-1">
                <Award className="w-4 h-4 text-amber-500" /> {coupleTitle}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-white text-[10px] font-black text-amber-800 border border-amber-200">
                Nhà Cấp {room.houseLevel}/4
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 text-center">
              <div className="p-2 rounded-xl bg-white/90 border border-amber-100">
                <div className="text-[10px] font-bold text-stone-500">Tổng tài sản</div>
                <div className="text-xs font-black text-emerald-700">{formatMoney(totalAssets)}</div>
              </div>
              <div className="p-2 rounded-xl bg-white/90 border border-amber-100">
                <div className="text-[10px] font-bold text-stone-500">Nội thất</div>
                <div className="text-xs font-black text-amber-700">{room.furniture.length} món</div>
              </div>
              <div className="p-2 rounded-xl bg-white/90 border border-amber-100">
                <div className="text-[10px] font-bold text-stone-500">Đất nông trại</div>
                <div className="text-xs font-black text-sky-700">{room.farmPlotCount} ô</div>
              </div>
            </div>
          </div>

          {/* 3 Nhiệm vụ đôi hằng ngày */}
          <div className="space-y-1.5">
            <div className="text-xs font-black text-[#5c4538] flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Nhiệm Vụ Đôi Hôm Nay
            </div>
            <div className="space-y-1.5">
              {quests.map((q) => (
                <div
                  key={q.id}
                  className={`p-2.5 rounded-2xl border flex items-center justify-between gap-2 ${
                    q.done
                      ? 'bg-emerald-50 border-emerald-200'
                      : 'bg-white border-[#ead9c6]'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-lg">{q.emoji}</span>
                    <span className="text-[11px] font-bold text-[#5c4538] leading-snug">
                      {q.title}
                    </span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-black shrink-0 flex items-center gap-0.5 ${
                      q.done ? 'bg-emerald-500 text-white' : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {q.done && <CheckCircle2 className="w-3 h-3" />}
                    {q.progress}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Tiến độ 4 Bộ Nội Thất Theo Set */}
          <div className="space-y-1.5">
            <div className="text-xs font-black text-[#5c4538]">🛋️ Bộ Sưu Tập Nội Thất Theo Set</div>
            <div className="grid grid-cols-2 gap-2">
              {FURNITURE_SETS.map((set) => {
                const count = set.itemIds.filter((id) => ownedFurnitureIds.has(id)).length;
                const completed = count >= set.itemIds.length;
                return (
                  <div
                    key={set.id}
                    className={`p-2.5 rounded-2xl border space-y-1 ${
                      completed
                        ? 'bg-amber-50 border-amber-400'
                        : 'bg-white border-[#ead9c6]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-base">{set.emoji}</span>
                      <span
                        className={`text-[10px] font-black px-1.5 py-0.5 rounded-full ${
                          completed ? 'bg-amber-400 text-amber-950' : 'bg-stone-100 text-stone-600'
                        }`}
                      >
                        {count}/{set.itemIds.length}
                      </span>
                    </div>
                    <div className="text-[11px] font-black text-[#5c4538] leading-tight">
                      {set.name}
                    </div>
                    <div className="text-[9.5px] font-bold text-[#8c705f] leading-tight">
                      {completed ? '✨ Đã kích hoạt: ' : ''}
                      {set.buffLabel}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mẹo cài đặt ra màn hình chính như App thật (PWA) */}
          <div className="p-2.5 rounded-2xl bg-sky-50 border border-sky-200 flex items-start gap-2">
            <Smartphone className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
            <div className="text-[10px] font-bold text-sky-900 leading-relaxed">
              <b>Mẹo chơi như App thật:</b> Trên iPhone bấm <i>Chia sẻ → Thêm vào MH chính</i>; trên
              Android bấm <i>⋮ → Cài đặt ứng dụng</i> để mở game toàn màn hình 1 chạm!
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
