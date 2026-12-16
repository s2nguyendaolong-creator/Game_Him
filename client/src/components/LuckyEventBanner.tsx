import React from 'react';
import { Sparkles } from 'lucide-react';
import type { LuckyEventState } from '../../../shared/types';

interface LuckyEventBannerProps {
  event: LuckyEventState;
  onClaim: (eventId: string) => void;
}

export const LuckyEventBanner: React.FC<LuckyEventBannerProps> = ({ event, onClaim }) => (
  <div className="mx-3 mt-2 p-3 rounded-2xl bg-gradient-to-r from-amber-100 via-yellow-50 to-rose-100 border-2 border-amber-300 shadow-md flex items-center justify-between gap-2.5 animate-pulse">
    <div className="min-w-0 flex-1">
      <div className="flex items-center gap-1 text-[10px] font-black text-amber-700 uppercase">
        <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Sự Kiện May Mắn 12 Tiếng
      </div>
      <div className="text-xs font-black text-amber-950 truncate">{event.title}</div>
      <div className="text-[11px] font-semibold text-stone-600 line-clamp-2 leading-tight">
        {event.description}
      </div>
    </div>
    <button
      type="button"
      onClick={() => onClaim(event.id)}
      className="px-3 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 text-amber-950 text-xs font-black shadow-sm active:scale-95 transition shrink-0"
    >
      Nhận Lộc 🍀
    </button>
  </div>
);
