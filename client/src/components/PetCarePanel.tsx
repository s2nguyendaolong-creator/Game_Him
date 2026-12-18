import React, { useState } from 'react';
import { AlertTriangle, HeartHandshake, ShieldCheck, Sparkles, Stethoscope } from 'lucide-react';
import type { CharacterRole, PetHealthStatus, PetId, RoomState } from '../../../shared/types';
import { PET_CARE_ITEMS } from '../data/petItems';
import {
  loadPetAccessories,
  PET_ACCESSORIES,
  setPetAccessory,
  type PetAccessoryId,
} from '../services/petAccessories';
import { sound } from '../services/sound';
import { HimCorgiSprite, SauCatSprite, TetCatSprite, XiPoodleSprite } from './ChibiSprites';

interface PetCarePanelProps {
  room: RoomState;
  myRole: CharacterRole;
  onCarePet: (petId: PetId, itemId: string, payFrom: 'shared' | 'wallet') => void;
  onPlayTogether: (petId: PetId) => void;
  onVetTreat: (petId: PetId) => void;
  onChangePetAccessory: (petId: PetId, accessory: PetAccessoryId) => void;
  onTriggerLuckyTest: () => void;
  onSimulateStressTest: (petId: PetId) => void;
}

const STATUS_BADGE: Record<PetHealthStatus, { label: string; cls: string }> = {
  healthy: { label: 'Khỏe mạnh ✨', cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  stressed: { label: 'Bị Stress 😟', cls: 'bg-amber-100 text-amber-800 border-amber-300' },
  anorexia: { label: 'Debuff: Chán ăn 🤢', cls: 'bg-orange-100 text-orange-800 border-orange-300' },
  sick: { label: 'ĐANG BỊ ỐM! 🤒', cls: 'bg-red-100 text-red-700 border-red-300 animate-pulse' },
};

const StatBar: React.FC<{ label: string; value: number; color: string; hint?: string }> = ({
  label,
  value,
  color,
  hint,
}) => (
  <div className="space-y-0.5">
    <div className="flex items-center justify-between text-[11px] font-extrabold text-[#6b5244]">
      <span>{label}</span>
      <span>
        {Math.round(value)}% {hint && <span className="text-[10px] text-[#9b7d6c]">{hint}</span>}
      </span>
    </div>
    <div className="h-2 rounded-full bg-[#efe2d2] overflow-hidden">
      <div
        className={`h-full rounded-full transition-all duration-300 ${color}`}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  </div>
);

export const PetCarePanel: React.FC<PetCarePanelProps> = ({
  room,
  myRole,
  onCarePet,
  onPlayTogether,
  onVetTreat,
  onChangePetAccessory,
  onTriggerLuckyTest,
  onSimulateStressTest,
}) => {
  const [selectedPet, setSelectedPet] = useState<PetId>('him');
  const [category, setCategory] = useState<'food' | 'toy' | 'spa'>('food');
  const [payFrom, setPayFrom] = useState<'shared' | 'wallet'>('shared');
  const [petAcc, setPetAcc] = useState<Record<PetId, PetAccessoryId>>(() => loadPetAccessories());

  const pet = room.pets[selectedPet];
  const badge = STATUS_BADGE[pet.healthStatus];
  const partnerRole: CharacterRole = myRole === 'male' ? 'female' : 'male';
  const partnerInvited =
    pet.playInviteBy === partnerRole && pet.playInviteExpiresAt > Date.now();
  const bothOnline = room.players.male.online && room.players.female.online;

  const filteredItems = PET_CARE_ITEMS.filter((i) => i.category === category);

  return (
    <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#f8efe2]">
      {/* Tổng quan Buff Chống trộm & May mắn 12h + Buff Tứ Quý */}
      <div className="grid grid-cols-2 gap-2">
        <div className="bg-[#fffaf2] rounded-2xl p-2.5 border-2 border-[#e4cfba] flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-[#69a165] shrink-0" />
          <div>
            <div className="text-[10px] font-bold text-[#8a6f5e]">Chống trộm (Hĩm & Tẹt)</div>
            <div className="text-sm font-black text-[#4f7d4c]">{room.antiTheftRate}% hiệu quả</div>
          </div>
        </div>
        <div className="bg-[#fffaf2] rounded-2xl p-2.5 border-2 border-[#e4cfba] flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-[#d98296] shrink-0" />
          <div>
            <div className="text-[10px] font-bold text-[#8a6f5e]">Vận may 12h (4 bé)</div>
            <div className="text-sm font-black text-[#b5556c]">{room.luckScore}% may mắn</div>
          </div>
        </div>
      </div>

      {room.fourPetsBonusActive && (
        <div className="px-3 py-2 rounded-2xl bg-gradient-to-r from-amber-100 via-rose-100 to-sky-100 border border-amber-300 text-[11px] font-black text-amber-950 flex items-center justify-between gap-2">
          <span>✨ Buff Tứ Quý Đủ Đầy (Hĩm + Xí + Sâu + Tẹt khỏe & vui &gt;70%)</span>
          <span className="px-2 py-0.5 rounded-full bg-white/80 text-emerald-700 shrink-0">+10% Lộc!</span>
        </div>
      )}

      {/* Chọn 1 trong 4 thú cưng: Hĩm, Xí, Sâu, Tẹt */}
      <div className="grid grid-cols-2 gap-2">
        {(['him', 'xi', 'sau', 'tet'] as PetId[]).map((id) => {
          const p = room.pets[id];
          if (!p) return null;
          const active = selectedPet === id;
          const subtitle =
            id === 'him'
              ? 'Corgi • Canh nhà'
              : id === 'xi'
                ? 'Poodle • Hút lộc'
                : id === 'sau'
                  ? 'Himalaya • Nghịch ngợm'
                  : 'Ba Tư • Sang chảnh';
          return (
            <button
              key={id}
              type="button"
              onClick={() => setSelectedPet(id)}
              className={`p-2 rounded-2xl border-2 flex items-center gap-2 transition ${
                active
                  ? 'bg-[#fffaf2] border-[#d69f74] shadow-sm'
                  : 'bg-[#f4e7d7] border-[#e6d5c1] opacity-80'
              }`}
            >
              {id === 'him' ? (
                <HimCorgiSprite size={44} accessory={p.accessory || petAcc.him} />
              ) : id === 'xi' ? (
                <XiPoodleSprite size={42} accessory={p.accessory || petAcc.xi} />
              ) : id === 'sau' ? (
                <SauCatSprite size={44} accessory={p.accessory || petAcc.sau} />
              ) : (
                <TetCatSprite size={44} accessory={p.accessory || petAcc.tet} />
              )}
              <div className="text-left min-w-0">
                <div className="text-xs font-black text-[#5c4538]">{p.name}</div>
                <div className="text-[9.5px] font-extrabold text-[#8c705f] truncate">
                  {subtitle}
                </div>
                {p.healthStatus !== 'healthy' && (
                  <span className="inline-block mt-0.5 text-[8.5px] font-black px-1.5 py-0.2 rounded-full bg-red-100 text-red-700">
                    {STATUS_BADGE[p.healthStatus].label}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Thẻ chỉ số chi tiết của bé đang chọn */}
      <div className="bg-[#fffaf2] rounded-3xl p-3.5 border-2 border-[#e4cfba] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-black text-[#5c4538]">Tình trạng của {pet.name}</span>
          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-black border ${badge.cls}`}>
            {badge.label}
          </span>
        </div>

        <StatBar label="🍗 Độ No (Đồ ăn)" value={pet.hunger} color="bg-amber-400" />
        <StatBar label="🎾 Độ Vui (Đồ chơi)" value={pet.fun} color="bg-emerald-400" />
        <StatBar label="🛁 Sạch & Xinh (Spa)" value={pet.hygiene} color="bg-sky-400" />
        <StatBar
          label="💕 Gắn kết Cả 2 (42h)"
          value={pet.socialBond}
          color={pet.socialBond <= 35 ? 'bg-red-400' : 'bg-rose-400'}
          hint={pet.socialBond <= 35 ? '(≤35% dễ Stress/Ốm!)' : ''}
        />

        {/* Cảnh báo & Nút Bác Sĩ Thú Y khi bị Ốm */}
        {pet.healthStatus === 'sick' ? (
          <div className="p-3 rounded-2xl bg-red-50 border-2 border-red-200 space-y-2">
            <div className="flex items-start gap-2 text-xs font-bold text-red-800">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div>
                <b>{pet.name} đang bị ỐM!</b> Không thể ăn uống hay chơi bình thường. Cần đưa đi{' '}
                <b>Bác Sĩ Thú Y</b> (trừ trực tiếp từ Quỹ chung, lần sau tăng x1.5).
              </div>
            </div>
            <button
              type="button"
              onClick={() => onVetTreat(pet.id)}
              className="w-full py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition"
            >
              <Stethoscope className="w-4 h-4" />
              Đưa {pet.name} đi Bác Sĩ (-{pet.nextVetCost.toLocaleString('vi-VN')}đ Quỹ chung)
            </button>
          </div>
        ) : (
          /* Nút Chơi Cùng Cả 2 để hồi 100% Gắn kết (42 tiếng) */
          <button
            type="button"
            onClick={() => onPlayTogether(pet.id)}
            className={`w-full py-2.5 rounded-2xl text-xs font-black flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition ${
              partnerInvited
                ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white animate-bounce'
                : 'bg-gradient-to-r from-[#f0a2b0] to-[#e6879a] text-white'
            }`}
          >
            <HeartHandshake className="w-4 h-4" />
            {partnerInvited
              ? `Người kia đang gọi! Bấm Chơi Cùng ${pet.name} (+100%) 💕`
              : bothOnline
              ? `Chơi Cùng Cả 2 với ${pet.name} (Đầy 100% • 42h)`
              : `Gọi người thương vào Chơi Cùng ${pet.name} 💕`}
          </button>
        )}
      </div>

      {/* Cửa hàng Đồ ăn / Đồ chơi / Pet Spa */}
      <div className="bg-[#fffaf2] rounded-3xl p-3.5 border-2 border-[#e4cfba] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex gap-1">
            {(
              [
                { id: 'food', label: '🍗 Đồ ăn' },
                { id: 'toy', label: '🎾 Đồ chơi' },
                { id: 'spa', label: '🛁 Spa' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setCategory(t.id)}
                className={`px-2.5 py-1 rounded-xl text-xs font-black transition ${
                  category === t.id
                    ? 'bg-[#e6c8a8] text-[#5c4538]'
                    : 'bg-[#f4e9dc] text-[#9b8272]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setPayFrom(payFrom === 'shared' ? 'wallet' : 'shared')}
            className="text-[10px] font-black px-2 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800"
          >
            Trả: {payFrom === 'shared' ? 'Quỹ chung' : 'Ví riêng'}
          </button>
        </div>

        <div className="space-y-2">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="p-2.5 rounded-2xl bg-white border border-[#ead9c6] flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-2xl">{item.emoji}</span>
                <div className="min-w-0">
                  <div className="text-xs font-black text-[#5c4538] truncate">{item.name}</div>
                  <div className="text-[10px] font-bold text-[#8c705f]">{item.effectText}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onCarePet(pet.id, item.id, payFrom)}
                className="px-3 py-1.5 rounded-xl bg-[#75a872] hover:bg-[#629660] text-white text-xs font-black shrink-0 active:scale-95 transition"
              >
                {(item.price / 1000).toFixed(0)}k
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Tủ Phụ Kiện Thời Trang cho Hĩm & Xí */}
      <div className="bg-[#fffaf2] rounded-3xl p-3 border-2 border-[#e4cfba] space-y-2">
        <div className="text-xs font-black text-[#5c4538]">
          🎀 Phụ kiện đeo cho {pet.name} (hiển thị ngay ở Phòng khách):
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-0.5">
          {PET_ACCESSORIES.map((acc) => {
            const active = (pet.accessory || petAcc[pet.id]) === acc.id;
            return (
              <button
                key={acc.id}
                type="button"
                onClick={() => {
                  sound.playPop();
                  setPetAcc(setPetAccessory(pet.id, acc.id));
                  onChangePetAccessory(pet.id, acc.id);
                }}
                className={`px-2.5 py-1.5 rounded-2xl border-2 text-[10.5px] font-black shrink-0 flex items-center gap-1 transition active:scale-95 ${
                  active
                    ? 'bg-rose-50 border-rose-400 text-rose-800 shadow-xs'
                    : 'bg-white border-[#ead9c6] text-[#6b5244]'
                }`}
              >
                <span>{acc.emoji}</span>
                <span>{acc.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Khu vực Test Nhanh GĐ 2 (giúp trải nghiệm ngay không phải chờ 12h / 42h) */}
      <div className="bg-[#f2e4d4] rounded-2xl p-2.5 border border-[#dec8b0] space-y-1.5">
        <div className="text-[10px] font-black text-[#8a6f5e] uppercase">
          🧪 Công cụ kiểm thử nhanh (Không cần chờ 12h / 42h)
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onTriggerLuckyTest}
            className="py-1.5 px-2 rounded-xl bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-black active:scale-95 transition"
          >
            🍀 Gọi Sự Kiện 12h
          </button>
          <button
            type="button"
            onClick={() => onSimulateStressTest(pet.id)}
            className="py-1.5 px-2 rounded-xl bg-rose-100 border border-rose-300 text-rose-900 text-[11px] font-black active:scale-95 transition"
          >
            🩺 Test Stress/Ốm ({pet.name})
          </button>
        </div>
      </div>
    </div>
  );
};
