import React, { useState } from 'react';
import { Heart, PiggyBank, Send } from 'lucide-react';
import type { ChatMessage } from '../../../shared/types';

interface QuickChatBarProps {
  messages: ChatMessage[];
  onSendChat: (text: string) => void;
  onSendHeart: () => void;
  onContributeFund: (amount: number) => void;
}

const QUICK_PHRASES = ['Đi làm thôi! 💪', 'Cho Hĩm Xí ăn nhé 🐾', 'Yêu quá đi ❤️', 'Đợi chút nha!'];

export const QuickChatBar: React.FC<QuickChatBarProps> = ({
  messages,
  onSendChat,
  onSendHeart,
  onContributeFund,
}) => {
  const [text, setText] = useState('');
  const latest = messages.slice(-2);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSendChat(text.trim());
    setText('');
  };

  return (
    <div className="bg-white/95 border-t-2 border-amber-200 px-3 py-2 space-y-1.5 shrink-0">
      {/* 2 tin nhắn mới nhất */}
      <div className="space-y-0.5 max-h-12 overflow-hidden">
        {latest.map((m) => (
          <div key={m.id} className="text-[11px] leading-snug truncate">
            <span
              className={`font-black mr-1 ${
                m.senderRole === 'male'
                  ? 'text-sky-600'
                  : m.senderRole === 'female'
                  ? 'text-rose-500'
                  : 'text-amber-700'
              }`}
            >
              {m.senderName}:
            </span>
            <span className="text-stone-700 font-semibold">{m.text}</span>
          </div>
        ))}
      </div>

      {/* Các nút câu nói nhanh */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
        {QUICK_PHRASES.map((phrase) => (
          <button
            key={phrase}
            type="button"
            onClick={() => onSendChat(phrase)}
            className="px-2.5 py-1 rounded-full bg-amber-50 hover:bg-amber-100 border border-amber-200 text-[11px] font-bold text-amber-900 whitespace-nowrap active:scale-95 transition"
          >
            {phrase}
          </button>
        ))}
      </div>

      {/* Ô nhập chat + Thả tim + Góp quỹ nhanh 50k */}
      <form onSubmit={handleSubmit} className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onSendHeart}
          title="Thả tim realtime"
          className="p-2 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-500 active:scale-90 transition shrink-0"
        >
          <Heart className="w-4 h-4 fill-rose-500" />
        </button>

        <button
          type="button"
          onClick={() => onContributeFund(50000)}
          title="Góp nhanh 50k vào Quỹ chung"
          className="px-2 py-2 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-[11px] font-black flex items-center gap-1 active:scale-95 transition shrink-0"
        >
          <PiggyBank className="w-3.5 h-3.5" /> +50k
        </button>

        <input
          type="text"
          maxLength={120}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Nhắn gì cho người thương..."
          className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-stone-100 focus:bg-white border border-stone-200 focus:border-amber-400 focus:outline-none text-xs font-bold"
        />

        <button
          type="submit"
          className="p-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-amber-950 active:scale-95 transition shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
