import React, { useEffect, useState } from 'react';
import { Check, Clock, Coins, Copy, Music, PiggyBank, Volume2, VolumeX, Zap } from 'lucide-react';
import type { CharacterRole, RoomState } from '../../../shared/types';
import type { SaveHealthInfo } from '../services/localMirrorSave';
import { sound } from '../services/sound';

interface TopStatusBarProps {
  room: RoomState;
  myRole: CharacterRole;
  saveHealth?: SaveHealthInfo | null;
  onLeaveRoom: () => void;
  onOpenCouple: () => void;
  onOpenCoop: () => void;
}

function formatMoney(amount: number): string {
  if (amount >= 1_000_000) {
    return `${(amount / 1_000_000).toFixed(2).replace(/\.00$/, '')}tr`;
  }
  return `${Math.round(amount / 1000)}k`;
}

function formatCountdown(ms: number): string {
  if (ms <= 0) return 'Sẵn sàng!';
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const TopStatusBar: React.FC<TopStatusBarProps> = ({
  room,
  myRole,
  saveHealth,
  onLeaveRoom,
  onOpenCouple,
  onOpenCoop,
}) => {
  const [copied, setCopied] = useState(false);
  const [bgmMuted, setBgmMuted] = useState(() => sound.isBgmMuted());
  const [sfxMuted, setSfxMuted] = useState(() => sound.isSfxMuted());
  const [nowOffset] = useState(() => room.serverTime - Date.now());
  const [remainingMs, setRemainingMs] = useState(() =>
    Math.max(0, room.nextLuckyEventAt - room.serverTime)
  );

  useEffect(() => {
    const timer = setInterval(() => {
      const approxServerNow = Date.now() + nowOffset;
      setRemainingMs(Math.max(0, room.nextLuckyEventAt - approxServerNow));
    }, 1000);
    return () => clearInterval(timer);
  }, [room.nextLuckyEventAt, nowOffset]);

  const me = room.players[myRole];
  const partnerRole: CharacterRole = myRole === 'male' ? 'female' : 'male';
  const partner = room.players[partnerRole];

  const handleCopyInvite = async () => {
    const inviteUrl = window.location.origin;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copy link gửi cho máy kia:', inviteUrl);
    }
  };

  return (
    <header className="w-full bg-[#fffaf2]/95 backdrop-blur-md border-b-2 border-[#e5d2bc] px-3 py-2 space-y-1.5 shrink-0 z-20 shadow-xs">
      {/* Hàng 1: Tên nhà + Mã phòng + Trạng thái 2 người */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            onClick={onLeaveRoom}
            title="Đổi nhân vật Nam/Nữ"
            className="text-xs px-2 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 font-black text-amber-900 shrink-0"
          >
            🏡
          </button>
          <div className="min-w-0">
            <h2 className="text-sm font-black text-amber-950 truncate leading-tight">
              {room.houseName}
            </h2>
            <button
              type="button"
              onClick={handleCopyInvite}
              title={
                saveHealth?.cloudVerified
                  ? 'Đã đồng bộ Cloud Supabase + Lưu gương trên máy'
                  : saveHealth?.cloudError || 'Đang dùng chế độ Lưu gương tự động trên điện thoại'
              }
              className="inline-flex items-center gap-1 text-[11px] font-extrabold text-amber-700 hover:text-amber-900"
            >
              {saveHealth?.cloudVerified ? (
                <span className="bg-emerald-100 text-emerald-800 px-1.5 rounded">🟢 Cloud OK</span>
              ) : saveHealth?.hasLocalMirror ? (
                <span className="bg-amber-100 text-amber-900 px-1.5 rounded">📱 Lưu trên máy</span>
              ) : (
                <span className="bg-orange-100 text-orange-800 px-1.5 rounded">🟠 Chưa nối Cloud</span>
              )}
              {copied ? (
                <Check className="w-3 h-3 text-emerald-600" />
              ) : (
                <Copy className="w-3 h-3" />
              )}
            </button>
          </div>
        </div>

        {/* Trạng thái Online của 2 nhân vật + Co-op 2 Thế Giới + Sổ Kỷ Niệm + Nút tắt/bật Nhạc nền & Hiệu ứng */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => {
              sound.playPop();
              onOpenCoop();
            }}
            title="Hành Trình Co-op 2 Thế Giới (kiểu BOKURA: planet)"
            className="px-2 py-1 rounded-full bg-gradient-to-r from-sky-100 to-rose-100 hover:from-sky-200 hover:to-rose-200 border border-sky-200 text-sky-900 text-[10.5px] font-black active:scale-90 transition flex items-center gap-0.5"
          >
            <span>🧭</span>
            <span>Co-op</span>
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playPop();
              onOpenCouple();
            }}
            title="Nhiệm vụ Daily, Nâng Cấp Tài Nguyên & Level Cặp Đôi"
            className="relative px-2 py-1 rounded-full bg-rose-100 hover:bg-rose-200 text-rose-800 text-[10.5px] font-black active:scale-90 transition flex items-center gap-0.5"
          >
            <span>🏆</span>
            <span>Lv.{room.coupleLevel?.level || 1}</span>
            {((room.dailyQuests && !room.dailyQuests.checkedInToday) ||
              room.dailyQuests?.quests.some((q) => q.progress >= q.target && !q.claimed)) && (
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-red-500 border border-white animate-ping" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setBgmMuted(sound.toggleBgmMute())}
            title={bgmMuted ? 'Bật nhạc nền (BGM)' : 'Tắt nhạc nền (BGM)'}
            className={`p-1.5 rounded-full active:scale-90 transition ${
              bgmMuted
                ? 'bg-stone-200/80 text-stone-400 line-through'
                : 'bg-amber-100 hover:bg-amber-200 text-amber-800'
            }`}
          >
            <Music className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setSfxMuted(sound.toggleSfxMute())}
            title={sfxMuted ? 'Bật hiệu ứng (SFX)' : 'Tắt hiệu ứng (SFX)'}
            className={`p-1.5 rounded-full active:scale-90 transition ${
              sfxMuted
                ? 'bg-stone-200/80 text-stone-400'
                : 'bg-[#f4e7d7] hover:bg-[#ead8c3] text-[#6b5244]'
            }`}
          >
            {sfxMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
          <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-sky-50 border border-sky-200 text-[11px] font-extrabold text-sky-900">
            <span
              className={`w-2 h-2 rounded-full ${
                room.players.male.online ? 'bg-emerald-500 animate-pulse' : 'bg-stone-300'
              }`}
            />
            <span className="max-w-[56px] truncate">{room.players.male.displayName}</span>
          </div>
          <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-rose-50 border border-rose-200 text-[11px] font-extrabold text-rose-900">
            <span
              className={`w-2 h-2 rounded-full ${
                room.players.female.online ? 'bg-emerald-500 animate-pulse' : 'bg-stone-300'
              }`}
            />
            <span className="max-w-[56px] truncate">{room.players.female.displayName}</span>
          </div>
        </div>
      </div>

      {/* Hàng 2: Ví riêng, Quỹ chung, Năng lượng, Đếm ngược 12h May Mắn */}
      <div className="grid grid-cols-4 gap-1.5 text-[11px] font-extrabold">
        <div className="flex items-center gap-1 px-2 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
          <Coins className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span className="truncate" title={`Ví riêng: ${me.wallet.toLocaleString('vi-VN')}đ`}>
            {formatMoney(me.wallet)}
          </span>
        </div>

        <div className="flex items-center gap-1 px-2 py-1 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
          <PiggyBank className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
          <span className="truncate" title={`Quỹ chung: ${room.sharedFund.toLocaleString('vi-VN')}đ`}>
            {formatMoney(room.sharedFund)}
          </span>
        </div>

        <div className="flex items-center gap-1 px-2 py-1 rounded-xl bg-sky-50 border border-sky-200 text-sky-900">
          <Zap className="w-3.5 h-3.5 text-sky-500 shrink-0" />
          <span>
            {me.energy}/{me.maxEnergy}
          </span>
        </div>

        <div
          className="flex items-center gap-1 px-2 py-1 rounded-xl bg-purple-50 border border-purple-200 text-purple-900"
          title={`Sự kiện May Mắn 12h từ Hĩm & Xí (${partner.online ? 'Cả 2 đang online!' : 'Chờ người thương online'})`}
        >
          <Clock className="w-3.5 h-3.5 text-purple-500 shrink-0" />
          <span className="truncate tabular-nums">{formatCountdown(remainingMs)}</span>
        </div>
      </div>
    </header>
  );
};
