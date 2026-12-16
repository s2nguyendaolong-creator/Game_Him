import React from 'react';
import { Briefcase, Home, ShoppingBag, Sprout, TrendingUp } from 'lucide-react';

export type NavTab = 'home' | 'farm' | 'jobs' | 'market' | 'shop';

interface BottomNavProps {
  activeTab: NavTab;
  onSelect: (tab: NavTab) => void;
}

const ITEMS: { id: NavTab; label: string; icon: React.ReactNode }[] = [
  { id: 'home', label: 'Nhà', icon: <Home className="w-4 h-4" /> },
  { id: 'farm', label: 'Nông Trại', icon: <Sprout className="w-4 h-4" /> },
  { id: 'jobs', label: 'Đi Làm', icon: <Briefcase className="w-4 h-4" /> },
  { id: 'market', label: 'Tiệm', icon: <TrendingUp className="w-4 h-4" /> },
  { id: 'shop', label: 'Hĩm Xí', icon: <ShoppingBag className="w-4 h-4" /> },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelect }) => (
  <nav className="w-full bg-[#fffaf2] border-t-2 border-[#e5d2bc] px-1.5 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] grid grid-cols-5 gap-1 shrink-0 z-20">
    {ITEMS.map((item) => {
      const active = activeTab === item.id;
      return (
        <button
          key={item.id}
          type="button"
          onClick={() => onSelect(item.id)}
          className={`flex flex-col items-center justify-center py-1.5 rounded-2xl transition ${
            active
              ? 'bg-[#f4e4d0] text-[#6b5244] font-black'
              : 'text-[#a68f7f] hover:text-[#6b5244] font-bold'
          }`}
        >
          {item.icon}
          <span className="text-[10px] mt-0.5 truncate">{item.label}</span>
        </button>
      );
    })}
  </nav>
);
