import React, { useEffect, useState } from 'react';
import { Heart, Home, Sparkles, Users } from 'lucide-react';
import type { CharacterRole } from '../../../shared/types';
import { FemaleChibi, HimCorgiSprite, MaleChibi, XiPoodleSprite } from './ChibiSprites';

interface LobbyScreenProps {
  initialRoomCode?: string;
  onJoinSuccess: (roomCode: string, role: CharacterRole, displayName: string) => void;
}

export const LobbyScreen: React.FC<LobbyScreenProps> = ({ initialRoomCode = '', onJoinSuccess }) => {
  const [mode, setMode] = useState<'create' | 'join'>(initialRoomCode ? 'join' : 'create');
  const [role, setRole] = useState<CharacterRole>('male');
  const [displayName, setDisplayName] = useState('');
  const [houseName, setHouseName] = useState('Nhà của Hĩm Xí');
  const [roomCode, setRoomCode] = useState(initialRoomCode.toUpperCase());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialRoomCode) {
      setMode('join');
      setRoomCode(initialRoomCode.toUpperCase());
    }
  }, [initialRoomCode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const finalName = displayName.trim() || (role === 'male' ? 'Anh Nam' : 'Chị Nữ');

    if (mode === 'create') {
      setLoading(true);
      try {
        const res = await fetch('/api/rooms', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ houseName, role, displayName: finalName }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          setError(data.error || 'Không tạo được phòng mới.');
          setLoading(false);
          return;
        }
        onJoinSuccess(data.code, role, finalName);
      } catch {
        setError('Không kết nối được máy chủ. Hãy kiểm tra lại mạng nhé!');
        setLoading(false);
      }
    } else {
      const cleanCode = roomCode.trim().toUpperCase();
      if (cleanCode.length < 4) {
        setError('Vui lòng nhập mã nhà gồm 6 ký tự.');
        return;
      }
      setLoading(true);
      try {
        const res = await fetch(`/api/rooms/${encodeURIComponent(cleanCode)}`);
        const data = await res.json();
        if (!res.ok || !data.ok) {
          setError('Không tìm thấy mã nhà này! Kiểm tra lại mã từ máy kia nhé.');
          setLoading(false);
          return;
        }
        onJoinSuccess(cleanCode, role, finalName);
      } catch {
        setError('Không kết nối được máy chủ.');
        setLoading(false);
      }
    }
  };

  return (
    <div className="min-h-dvh w-full bg-gradient-to-b from-amber-100 via-rose-50 to-sky-100 flex flex-col items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-md bg-white/90 backdrop-blur-md rounded-3xl shadow-xl border-2 border-amber-200 p-5 space-y-4">
        {/* Header dễ thương có Hĩm & Xí */}
        <div className="text-center space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-extrabold">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            2 NGƯỜI CHƠI ONLINE • CO-OP
          </div>
          <h1 className="text-2xl font-black text-amber-900 tracking-tight">🏡 Nhà của Hĩm Xí</h1>
          <p className="text-xs text-stone-500 font-semibold">
            Cùng kiếm tiền, mua bán, trang trí nhà & chăm 2 bé cún may mắn!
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
        </div>

        {/* Tab Tạo nhà / Vào nhà */}
        <div className="grid grid-cols-2 gap-1.5 bg-amber-50 p-1 rounded-2xl border border-amber-200">
          <button
            type="button"
            onClick={() => {
              setMode('create');
              setError('');
            }}
            className={`py-2 rounded-xl text-sm font-extrabold flex items-center justify-center gap-1.5 transition ${
              mode === 'create'
                ? 'bg-amber-400 text-amber-950 shadow-sm'
                : 'text-stone-500 hover:text-stone-700'
            }`}
          >
            <Home className="w-4 h-4" /> Tạo Nhà Mới
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('join');
              setError('');
            }}
            className={`py-2 rounded-xl text-sm font-extrabold flex items-center justify-center gap-1.5 transition ${
              mode === 'join'
                ? 'bg-rose-400 text-white shadow-sm'
                : 'text-stone-500 hover:text-stone-700'
            }`}
          >
            <Users className="w-4 h-4" /> Vào Bằng Mã
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Chọn nhân vật Nam / Nữ */}
          <div>
            <label className="block text-xs font-extrabold text-stone-600 mb-1.5">
              1. Chọn nhân vật của bạn
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setRole('male')}
                className={`p-2.5 rounded-2xl border-2 flex flex-col items-center transition ${
                  role === 'male'
                    ? 'border-sky-400 bg-sky-50 shadow-md scale-[1.02]'
                    : 'border-stone-200 bg-white opacity-75'
                }`}
              >
                <MaleChibi size={108} />
                <span className="text-sm font-black text-sky-800 mt-0.5">Nhân vật Nam</span>
                <span className="text-[10px] text-sky-600 font-bold text-center leading-tight">
                  Chợ đầu mối • Giao hàng • Đầu tư
                </span>
              </button>

              <button
                type="button"
                onClick={() => setRole('female')}
                className={`p-2.5 rounded-2xl border-2 flex flex-col items-center transition ${
                  role === 'female'
                    ? 'border-rose-400 bg-rose-50 shadow-md scale-[1.02]'
                    : 'border-stone-200 bg-white opacity-75'
                }`}
              >
                <FemaleChibi size={108} />
                <span className="text-sm font-black text-rose-800 mt-0.5">Nhân vật Nữ</span>
                <span className="text-[10px] text-rose-600 font-bold text-center leading-tight">
                  Livestream • Pha chế • Trang trí
                </span>
              </button>
            </div>
          </div>

          {/* Tên hiển thị */}
          <div>
            <label className="block text-xs font-extrabold text-stone-600 mb-1">
              2. Tên gọi thân mật của bạn
            </label>
            <input
              type="text"
              maxLength={18}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder={role === 'male' ? 'VD: Anh Ba, Cún Bự...' : 'VD: Bé Bông, Mèo Nhỏ...'}
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-amber-200 focus:border-amber-400 focus:outline-none text-sm font-bold bg-amber-50/40"
            />
          </div>

          {mode === 'create' ? (
            <div>
              <label className="block text-xs font-extrabold text-stone-600 mb-1">
                3. Đặt tên cho ngôi nhà chung
              </label>
              <input
                type="text"
                maxLength={32}
                value={houseName}
                onChange={(e) => setHouseName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-amber-200 focus:border-amber-400 focus:outline-none text-sm font-bold bg-amber-50/40"
              />
            </div>
          ) : (
            <div>
              <label className="block text-xs font-extrabold text-stone-600 mb-1">
                3. Nhập Mã Nhà (6 ký tự từ máy kia)
              </label>
              <input
                type="text"
                maxLength={8}
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                placeholder="VD: HIMXI8"
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-rose-200 focus:border-rose-400 focus:outline-none text-center text-lg tracking-widest font-black uppercase bg-rose-50/40"
              />
            </div>
          )}

          {error && (
            <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-bold text-center">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3.5 rounded-2xl text-base font-black shadow-md active:scale-95 transition disabled:opacity-60 ${
              mode === 'create'
                ? 'bg-gradient-to-r from-amber-400 to-orange-400 text-amber-950'
                : 'bg-gradient-to-r from-rose-400 to-pink-500 text-white'
            }`}
          >
            {loading
              ? 'Đang mở cửa nhà...'
              : mode === 'create'
              ? '🏡 Tạo Nhà & Vào Chơi Ngay'
              : '🔑 Vào Nhà Cùng Nhau'}
          </button>
        </form>
      </div>
    </div>
  );
};
