import React, { useEffect, useState } from 'react';
import { Cloud, Heart, Sparkles } from 'lucide-react';
import type { CharacterRole } from '../../../shared/types';
import { FemaleChibi, HimCorgiSprite, MaleChibi, XiPoodleSprite } from './ChibiSprites';

interface LobbyScreenProps {
  initialRoomCode?: string;
  onJoinSuccess: (roomCode: string, role: CharacterRole, displayName: string) => void;
}

interface HouseOverview {
  code: string;
  houseName: string;
  sharedFund: number;
  houseLevel: number;
  cloudSync: boolean;
  players: {
    male: { displayName: string; wallet: number; online: boolean };
    female: { displayName: string; wallet: number; online: boolean };
  };
}

function formatMoney(v: number): string {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(2).replace(/\.00$/, '')}tr`;
  return `${Math.round(v / 1000)}k`;
}

export const LobbyScreen: React.FC<LobbyScreenProps> = ({ onJoinSuccess }) => {
  const [role, setRole] = useState<CharacterRole>('male');
  const [displayName, setDisplayName] = useState('');
  const [house, setHouse] = useState<HouseOverview | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/house')
      .then((r) => r.json())
      .then((data) => {
        if (active && data?.ok) setHouse(data as HouseOverview);
      })
      .catch(() => {
        // Bỏ qua nếu server đang khởi động (Render free wake-up)
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/house');
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError('Không kết nối được máy chủ. Vui lòng thử lại sau vài giây!');
        setLoading(false);
        return;
      }
      const existingName = data.players?.[role]?.displayName;
      const finalName =
        displayName.trim() || existingName || (role === 'male' ? 'Anh Nam' : 'Chị Nữ');
      onJoinSuccess(data.code || 'HIMXI1', role, finalName);
    } catch {
      setError('Máy chủ đang khởi động lại, vui lòng bấm lại sau 5 giây nhé!');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh w-full bg-gradient-to-b from-amber-100 via-rose-50 to-sky-100 flex flex-col items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-md bg-white/95 backdrop-blur-md rounded-3xl shadow-xl border-2 border-amber-200 p-5 space-y-4">
        {/* Header dễ thương có Hĩm & Xí */}
        <div className="text-center space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-extrabold">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            2 NGƯỜI CHƠI ONLINE • LƯU REALTIME
          </div>
          <h1 className="text-2xl font-black text-amber-900 tracking-tight">
            🏡 {house?.houseName || 'Nhà của Hĩm Xí'}
          </h1>
          <p className="text-xs text-stone-500 font-semibold">
            Chọn nhân vật của bạn để vào thẳng nhà chung — không cần mã phòng!
          </p>

          <div className="flex items-end justify-center gap-3 pt-1">
            <div className="flex flex-col items-center">
              <HimCorgiSprite size={58} className="animate-float-slow" />
              <span className="text-[11px] font-extrabold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                Hĩm (Corgi)
              </span>
            </div>
            <Heart className="w-5 h-5 text-rose-400 fill-rose-400 mb-6 animate-pulse" />
            <div className="flex flex-col items-center">
              <XiPoodleSprite size={52} className="animate-float-slow" />
              <span className="text-[11px] font-extrabold text-stone-700 bg-stone-200 px-2 py-0.5 rounded-full">
                Xí (Teacup Đen)
              </span>
            </div>
          </div>

          {house && (
            <div className="pt-1 flex items-center justify-center gap-2 text-[11px] font-extrabold">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                🏦 Quỹ chung: {formatMoney(house.sharedFund)}
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border ${
                  house.cloudSync
                    ? 'bg-sky-50 text-sky-700 border-sky-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200'
                }`}
              >
                <Cloud className="w-3 h-3" />
                {house.cloudSync ? 'Cloud Save: Bật' : 'Tự động lưu'}
              </span>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Chọn nhân vật Nam / Nữ */}
          <div>
            <label className="block text-xs font-extrabold text-stone-600 mb-1.5">
              Chọn nhân vật của bạn
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setRole('male')}
                className={`p-2.5 rounded-2xl border-2 flex flex-col items-center transition relative ${
                  role === 'male'
                    ? 'border-sky-400 bg-sky-50 shadow-md scale-[1.02]'
                    : 'border-stone-200 bg-white opacity-75'
                }`}
              >
                {house?.players.male.online && (
                  <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded-full bg-emerald-500 text-white text-[9px] font-black">
                    ONLINE
                  </span>
                )}
                <MaleChibi size={108} />
                <span className="text-sm font-black text-sky-800 mt-0.5">
                  {house?.players.male.displayName || 'Nhân vật Nam'}
                </span>
                <span className="text-[10px] text-sky-600 font-bold text-center leading-tight">
                  {house
                    ? `Ví: ${formatMoney(house.players.male.wallet)} • Giảm 10% nhập hàng`
                    : 'Chợ đầu mối • Giao hàng • Đầu tư'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setRole('female')}
                className={`p-2.5 rounded-2xl border-2 flex flex-col items-center transition relative ${
                  role === 'female'
                    ? 'border-rose-400 bg-rose-50 shadow-md scale-[1.02]'
                    : 'border-stone-200 bg-white opacity-75'
                }`}
              >
                {house?.players.female.online && (
                  <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded-full bg-emerald-500 text-white text-[9px] font-black">
                    ONLINE
                  </span>
                )}
                <FemaleChibi size={108} />
                <span className="text-sm font-black text-rose-800 mt-0.5">
                  {house?.players.female.displayName || 'Nhân vật Nữ'}
                </span>
                <span className="text-[10px] text-rose-600 font-bold text-center leading-tight">
                  {house
                    ? `Ví: ${formatMoney(house.players.female.wallet)} • +15% tiền Tip`
                    : 'Livestream • Tiệm hoa • +15% Tip'}
                </span>
              </button>
            </div>
          </div>

          {/* Tên hiển thị (tùy chọn) */}
          <div>
            <label className="block text-xs font-extrabold text-stone-600 mb-1">
              Đổi tên hiển thị (để trống để giữ tên cũ)
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={18}
              placeholder={
                role === 'male'
                  ? house?.players.male.displayName || 'VD: Anh Minh'
                  : house?.players.female.displayName || 'VD: Bé Linh'
              }
              className="w-full px-3.5 py-2.5 rounded-2xl border-2 border-amber-200 bg-amber-50/40 text-sm font-bold text-stone-800 focus:outline-none focus:border-amber-400"
            />
          </div>

          {error && (
            <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold text-center">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 text-white font-black text-base shadow-lg hover:brightness-105 active:scale-[0.98] transition disabled:opacity-60"
          >
            {loading ? 'Đang mở cửa nhà...' : 'Vào Nhà của Hĩm Xí 🏡'}
          </button>
        </form>
      </div>
    </div>
  );
};
