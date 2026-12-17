import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Download,
  Flame,
  Gift,
  Heart,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Upload,
  X,
  Zap,
} from 'lucide-react';
import type { RoomState, UpgradeId } from '../../../shared/types';
import { FURNITURE_SETS } from '../data/furnitureCatalog';

interface CoupleModalProps {
  room: RoomState;
  onClaimDailyQuest: (questId: string) => void;
  onClaimDailyChest: (milestone: number) => void;
  onDailyCheckIn: () => void;
  onBuyUpgrade: (upgradeId: UpgradeId) => void;
  onClaimLevelReward: (level: number) => void;
  onClose: () => void;
}

const UPGRADE_UI_LIST: {
  id: UpgradeId;
  name: string;
  emoji: string;
  costs: number[];
  descByLevel: string[];
}[] = [
  {
    id: 'energy',
    name: 'Thể Lực & Hồi Năng Lượng',
    emoji: '⚡',
    costs: [400000, 900000, 1800000, 3500000],
    descByLevel: ['100⚡ • Hồi 60s', '120⚡ • Hồi 52s', '140⚡ • Hồi 45s', '160⚡ • Hồi 38s', '200⚡ • Hồi 30s'],
  },
  {
    id: 'farm_soil',
    name: 'Đất Màu Mỡ Nông Trại',
    emoji: '🌾',
    costs: [350000, 800000, 1600000, 3200000],
    descByLevel: ['Chuẩn 100%', 'Chín nhanh -8%', 'Chín -16% • +10% x2', 'Chín -24% • +20% x2', 'Chín -32% • +35% x2'],
  },
  {
    id: 'shop_display',
    name: 'Tủ Mát & Quầy Tiệm Chính',
    emoji: '🏪',
    costs: [400000, 900000, 1800000, 3600000],
    descByLevel: ['Độ tươi chuẩn', 'Chậm hỏng -15%', '-30% • Tip +5%', '-45% • Tip +10%', '-60% • Tip +18%'],
  },
  {
    id: 'kitchen_craft',
    name: 'Bếp Chế Biến Cao Cấp',
    emoji: '🍰',
    costs: [450000, 1000000, 2000000, 4000000],
    descByLevel: ['Giá bán 100%', 'Giá bán +10%', '+20% • Giao sỉ x1.2', '+30% • Giao sỉ x1.3', '+45% • Giao sỉ x1.4'],
  },
  {
    id: 'pet_comfort',
    name: 'Tiện Nghi Hĩm & Xí',
    emoji: '🐾',
    costs: [350000, 850000, 1700000, 3400000],
    descByLevel: ['Lộc chuẩn', 'Lộc +4% • Bớt Stress', 'Lộc +8% • Bớt Stress', 'Lộc +12% • Bớt Stress', 'Lộc +16% • Siêu may'],
  },
];

const LEVEL_MILESTONES_UI = [
  { level: 2, cash: '250k', perk: 'Mở khóa Bếp Chế Biến nâng cao (+5 công thức)' },
  { level: 3, cash: '400k', perk: 'Mở khóa Đơn Hàng Giao Sỉ (Truck Order)' },
  { level: 4, cash: '600k', perk: 'Tăng thưởng Rương Năng Động & Quỹ chung' },
  { level: 5, cash: '900k', perk: 'Danh hiệu Nhà Kinh Doanh Vàng' },
  { level: 6, cash: '1.2tr', perk: 'Quà Tài Phú Cấp 6' },
  { level: 8, cash: '1.8tr', perk: 'Quà Đại Gia Phố Hoa Cấp 8' },
  { level: 10, cash: '3tr', perk: 'Huy hiệu Huyền Thoại Nhà Hĩm Xí' },
];

function formatMoney(v: number): string {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(2).replace(/\.00$/, '')}tr`;
  return `${Math.round(v / 1000)}k`;
}

export const CoupleModal: React.FC<CoupleModalProps> = ({
  room,
  onClaimDailyQuest,
  onClaimDailyChest,
  onDailyCheckIn,
  onBuyUpgrade,
  onClaimLevelReward,
  onClose,
}) => {
  const [tab, setTab] = useState<'daily' | 'upgrades' | 'level'>('daily');
  const [backupStatus, setBackupStatus] = useState<{
    enabled: boolean;
    verified: boolean;
    error: string | null;
    writeAllowed: boolean;
    schemaVersion: number;
    lastCloudSaveAt: number;
    backupCount: number;
  } | null>(null);
  const [backupFeedback, setBackupFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [importingBackup, setImportingBackup] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (tab !== 'level') return;
    let cancelled = false;
    fetch('/api/backup/status')
      .then((r) => r.json())
      .then((data) => {
        if (cancelled || !data?.ok) return;
        setBackupStatus({
          enabled: Boolean(data.enabled),
          verified: Boolean(data.verified),
          error: data.error ? String(data.error) : null,
          writeAllowed: Boolean(data.writeAllowed),
          schemaVersion: Number(data.schemaVersion || 1),
          lastCloudSaveAt: Number(data.lastCloudSaveAt || 0),
          backupCount: Array.isArray(data.backups) ? data.backups.length : 0,
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [tab]);

  const handleImportBackupFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const confirmed = window.confirm(
      `Khôi phục dữ liệu từ "${file.name}"?\n\nHệ thống sẽ tự tạo 1 bản sao lưu dự phòng cho dữ liệu hiện tại trước khi nạp.`
    );
    if (!confirmed) return;

    setImportingBackup(true);
    setBackupFeedback(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = await fetch('/api/backup/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        setBackupFeedback({ ok: false, text: data?.error || 'Khôi phục thất bại.' });
      } else {
        setBackupFeedback({ ok: true, text: '✅ Đã khôi phục & đồng bộ toàn bộ dữ liệu thành công!' });
      }
    } catch {
      setBackupFeedback({ ok: false, text: 'File không đúng định dạng JSON backup hợp lệ.' });
    } finally {
      setImportingBackup(false);
    }
  };

  const totalAssets =
    room.sharedFund + room.players.male.wallet + room.players.female.wallet;
  const ownedFurnitureIds = new Set(room.furniture.map((f) => f.furnitureId));

  const dq = room.dailyQuests;
  const cl = room.coupleLevel;
  const xpPct = Math.min(100, Math.round((cl.xp / Math.max(1, cl.nextLevelXp)) * 100));

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-2">
      <div className="w-full max-w-md max-h-[88dvh] bg-[#fffaf2] rounded-3xl border-2 border-[#e4cfba] shadow-2xl flex flex-col overflow-hidden">
        {/* Header + Thanh Level Tài Nguyên */}
        <div className="px-4 py-3 bg-gradient-to-r from-rose-100 via-amber-100 to-sky-100 border-b-2 border-[#e4cfba] space-y-1.5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-black text-[#5c4538] flex items-center gap-1.5">
                <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
                Trung Tâm Phát Triển • Lv.{cl.level}
              </h3>
              <p className="text-[10px] font-extrabold text-[#8c705f]">
                {room.players.male.displayName} ❤️ {room.players.female.displayName} • Quỹ:{' '}
                <span className="text-emerald-700">{formatMoney(room.sharedFund)}</span>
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
          {/* Thanh EXP Level */}
          <div className="space-y-0.5">
            <div className="flex justify-between text-[10px] font-black text-amber-900">
              <span>🌟 Cấp Độ Thu Thập Lv.{cl.level}</span>
              <span>
                {cl.xp}/{cl.nextLevelXp} EXP
              </span>
            </div>
            <div className="h-2 rounded-full bg-white/80 overflow-hidden border border-amber-200">
              <div
                className="h-full bg-gradient-to-r from-amber-400 to-rose-400 transition-all duration-300"
                style={{ width: `${xpPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* 3 Tab chính: Daily (Nhánh 3) | Nâng Cấp (Nhánh 4) | Level & Kỷ Niệm */}
        <div className="grid grid-cols-3 gap-1 p-2 bg-[#f6e8d7]/60 border-b border-[#e4cfba]">
          <button
            type="button"
            onClick={() => setTab('daily')}
            className={`py-1.5 rounded-xl text-[11px] font-black transition ${
              tab === 'daily' ? 'bg-white text-[#5c4538] shadow-xs' : 'text-[#8c705f]'
            }`}
          >
            📋 Daily
          </button>
          <button
            type="button"
            onClick={() => setTab('upgrades')}
            className={`py-1.5 rounded-xl text-[11px] font-black transition ${
              tab === 'upgrades' ? 'bg-white text-[#5c4538] shadow-xs' : 'text-[#8c705f]'
            }`}
          >
            ⚡ Nâng Cấp
          </button>
          <button
            type="button"
            onClick={() => setTab('level')}
            className={`py-1.5 rounded-xl text-[11px] font-black transition ${
              tab === 'level' ? 'bg-white text-[#5c4538] shadow-xs' : 'text-[#8c705f]'
            }`}
          >
            🌟 Level & Set
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
          {/* ===== TAB 1: NHIỆM VỤ DAILY, RƯƠNG NĂNG ĐỘNG & ĐIỂM DANH 7 NGÀY (NHÁNH 03) ===== */}
          {tab === 'daily' && (
            <div className="space-y-3">
              {/* Điểm danh chuỗi 7 ngày */}
              <div className="p-3 rounded-2xl bg-gradient-to-r from-orange-50 to-amber-50 border-2 border-amber-200 flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-black text-amber-950 flex items-center gap-1">
                    <Flame className="w-4 h-4 text-orange-500" />
                    Chuỗi Điểm Danh Ngày {dq.streakDays}/7
                  </div>
                  <div className="text-[10px] font-bold text-amber-800">
                    Ngày 7 thưởng nóng +500k Quỹ chung!
                  </div>
                </div>
                <button
                  type="button"
                  disabled={dq.checkedInToday}
                  onClick={onDailyCheckIn}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black shrink-0 transition active:scale-95 ${
                    dq.checkedInToday
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-gradient-to-r from-amber-400 to-orange-400 text-white shadow-xs'
                  }`}
                >
                  {dq.checkedInToday ? '✓ Đã điểm danh' : 'Điểm danh'}
                </button>
              </div>

              {/* Thanh Năng Động 0 -> 100 & 3 Rương Mốc */}
              <div className="p-3 rounded-2xl bg-white border-2 border-[#e4cfba] space-y-2">
                <div className="flex items-center justify-between text-xs font-black text-[#5c4538]">
                  <span className="flex items-center gap-1">
                    <Gift className="w-4 h-4 text-rose-500" /> Điểm Năng Động Ngày
                  </span>
                  <span className="text-amber-700">{dq.activityPoints}/100 điểm</span>
                </div>
                <div className="h-2 rounded-full bg-[#efe2d2] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 to-emerald-500 transition-all"
                    style={{ width: `${dq.activityPoints}%` }}
                  />
                </div>
                <div className="grid grid-cols-3 gap-1.5 pt-1">
                  {[
                    { m: 40, label: '120k + 15⚡' },
                    { m: 80, label: '250k + Pet' },
                    { m: 100, label: '450k + Bí Ẩn' },
                  ].map((c) => {
                    const claimed = dq.claimedChests.includes(c.m);
                    const ready = dq.activityPoints >= c.m && !claimed;
                    return (
                      <button
                        key={c.m}
                        type="button"
                        disabled={!ready}
                        onClick={() => onClaimDailyChest(c.m)}
                        className={`p-2 rounded-xl border text-center transition active:scale-95 ${
                          claimed
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                            : ready
                              ? 'bg-amber-100 border-amber-400 text-amber-950 animate-pulse shadow-xs'
                              : 'bg-stone-50 border-stone-200 text-stone-400'
                        }`}
                      >
                        <div className="text-sm">{claimed ? '✅' : '🎁'}</div>
                        <div className="text-[10px] font-black">Mốc {c.m}</div>
                        <div className="text-[9px] font-bold">{c.label}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Danh sách 5 Nhiệm vụ Daily */}
              <div className="space-y-1.5">
                {dq.quests.map((q) => {
                  const done = q.progress >= q.target;
                  return (
                    <div
                      key={q.id}
                      className={`p-2.5 rounded-2xl border flex items-center justify-between gap-2 ${
                        q.claimed
                          ? 'bg-emerald-50/70 border-emerald-200'
                          : done
                            ? 'bg-amber-50 border-amber-300'
                            : 'bg-white border-[#ead9c6]'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xl">{q.emoji}</span>
                        <div className="min-w-0">
                          <div className="text-[11px] font-black text-[#5c4538] leading-snug">
                            {q.title}
                          </div>
                          <div className="text-[9.5px] font-bold text-[#8c705f]">
                            Thưởng: +{(q.rewardCash / 1000).toFixed(0)}k • +{q.rewardXp} EXP • +{q.activityPoints} điểm
                          </div>
                        </div>
                      </div>
                      {q.claimed ? (
                        <span className="px-2 py-1 rounded-xl bg-emerald-100 text-emerald-700 text-[10px] font-black shrink-0 flex items-center gap-0.5">
                          <CheckCircle2 className="w-3 h-3" /> Xong
                        </span>
                      ) : done ? (
                        <button
                          type="button"
                          onClick={() => onClaimDailyQuest(q.id)}
                          className="px-2.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-amber-950 text-[10.5px] font-black shrink-0 active:scale-95"
                        >
                          Nhận
                        </button>
                      ) : (
                        <span className="px-2 py-1 rounded-xl bg-stone-100 text-stone-600 text-[10px] font-black shrink-0">
                          {q.progress}/{q.target}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ===== TAB 2: CÂY NÂNG CẤP TÀI NGUYÊN 5 TRỤ CỘT (NHÁNH 04) ===== */}
          {tab === 'upgrades' && (
            <div className="space-y-2.5">
              <div className="text-[11px] font-bold text-[#8c705f]">
                Tái đầu tư Quỹ chung để nâng cấp vĩnh viễn 5 trụ cột (+60 EXP mỗi lần nâng cấp):
              </div>
              {UPGRADE_UI_LIST.map((u) => {
                const lv = room.upgrades?.[u.id] || 1;
                const isMax = lv >= 5;
                const nextCost = isMax ? 0 : u.costs[lv - 1];
                const canAfford = !isMax && room.sharedFund >= nextCost;
                return (
                  <div
                    key={u.id}
                    className="p-3 rounded-2xl bg-white border-2 border-[#ead9c6] flex items-center justify-between gap-2"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span className="text-2xl">{u.emoji}</span>
                      <div className="min-w-0">
                        <div className="text-xs font-black text-[#5c4538] flex items-center gap-1.5">
                          <span className="truncate">{u.name}</span>
                          <span className="px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-900 text-[9.5px] shrink-0">
                            Lv.{lv}/5
                          </span>
                        </div>
                        <div className="text-[10px] font-bold text-emerald-700 mt-0.5">
                          Hiện tại: {u.descByLevel[lv - 1]}
                        </div>
                        {!isMax && (
                          <div className="text-[9.5px] font-bold text-stone-500">
                            Cấp kế (Lv.{lv + 1}): {u.descByLevel[lv]}
                          </div>
                        )}
                      </div>
                    </div>
                    {isMax ? (
                      <span className="px-2.5 py-1.5 rounded-xl bg-emerald-100 text-emerald-700 text-[10px] font-black shrink-0">
                        MAX ✓
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onBuyUpgrade(u.id)}
                        className={`px-3 py-1.5 rounded-xl text-[10.5px] font-black shrink-0 transition active:scale-95 flex items-center gap-1 ${
                          canAfford
                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                            : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                        }`}
                      >
                        <Zap className="w-3 h-3" /> {formatMoney(nextCost)}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* ===== TAB 3: LEVEL MỞ KHÓA, BỘ SET NỘI THẤT & KỶ NIỆM ===== */}
          {tab === 'level' && (
            <div className="space-y-3">
              {/* Tổng quan tài sản */}
              <div className="grid grid-cols-3 gap-1.5 text-center">
                <div className="p-2 rounded-xl bg-white border border-amber-200">
                  <div className="text-[10px] font-bold text-stone-500">Tổng tài sản</div>
                  <div className="text-xs font-black text-emerald-700">{formatMoney(totalAssets)}</div>
                </div>
                <div className="p-2 rounded-xl bg-white border border-amber-200">
                  <div className="text-[10px] font-bold text-stone-500">Nội thất</div>
                  <div className="text-xs font-black text-amber-700">{room.furniture.length} món</div>
                </div>
                <div className="p-2 rounded-xl bg-white border border-amber-200">
                  <div className="text-[10px] font-bold text-stone-500">Đất vườn</div>
                  <div className="text-xs font-black text-sky-700">{room.farmPlotCount} ô</div>
                </div>
              </div>

              {/* Mốc thưởng Level thu thập tài nguyên */}
              <div className="space-y-1.5">
                <div className="text-xs font-black text-[#5c4538] flex items-center gap-1">
                  <Award className="w-4 h-4 text-amber-500" /> Mốc Quà & Mở Khóa Theo Level
                </div>
                {LEVEL_MILESTONES_UI.map((m) => {
                  const unlocked = cl.level >= m.level;
                  const claimed = cl.claimedLevels.includes(m.level);
                  return (
                    <div
                      key={m.level}
                      className={`p-2.5 rounded-2xl border flex items-center justify-between gap-2 ${
                        claimed
                          ? 'bg-emerald-50 border-emerald-200'
                          : unlocked
                            ? 'bg-amber-50 border-amber-400'
                            : 'bg-white border-[#ead9c6] opacity-80'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-[11px] font-black text-[#5c4538]">
                          🌟 Level {m.level} • Thưởng +{m.cash}
                        </div>
                        <div className="text-[9.5px] font-bold text-[#8c705f]">{m.perk}</div>
                      </div>
                      {claimed ? (
                        <span className="px-2 py-1 rounded-xl bg-emerald-100 text-emerald-700 text-[10px] font-black shrink-0">
                          ✓ Đã nhận
                        </span>
                      ) : unlocked ? (
                        <button
                          type="button"
                          onClick={() => onClaimLevelReward(m.level)}
                          className="px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-rose-400 text-white text-[10.5px] font-black shrink-0 animate-bounce"
                        >
                          Nhận quà!
                        </button>
                      ) : (
                        <span className="px-2 py-1 rounded-xl bg-stone-100 text-stone-500 text-[10px] font-black shrink-0">
                          Khóa
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Bộ Sưu Tập Nội Thất Theo Set */}
              <div className="space-y-1.5">
                <div className="text-xs font-black text-[#5c4538] flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Bộ Sưu Tập Nội Thất Theo Set
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {FURNITURE_SETS.map((set) => {
                    const count = set.itemIds.filter((id) => ownedFurnitureIds.has(id)).length;
                    const completed = count >= set.itemIds.length;
                    return (
                      <div
                        key={set.id}
                        className={`p-2 rounded-2xl border space-y-0.5 ${
                          completed ? 'bg-amber-50 border-amber-400' : 'bg-white border-[#ead9c6]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span>{set.emoji}</span>
                          <span className="text-[10px] font-black text-amber-800">
                            {count}/{set.itemIds.length}
                          </span>
                        </div>
                        <div className="text-[10.5px] font-black text-[#5c4538] leading-tight">
                          {set.name}
                        </div>
                        <div className="text-[9px] font-bold text-[#8c705f] leading-tight">
                          {completed ? '✨ Đã kích hoạt: ' : ''}
                          {set.buffLabel}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Bảo toàn dữ liệu & Sao lưu / Khôi phục JSON */}
              <div className="p-2.5 rounded-2xl bg-emerald-50/90 border border-emerald-200 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-black text-emerald-900 flex items-center gap-1">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" /> Bảo Toàn Dữ Liệu
                  </div>
                  <span
                    className={`text-[9.5px] font-black px-2 py-0.5 rounded-full ${
                      backupStatus?.verified
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {backupStatus
                      ? backupStatus.verified
                        ? `🟢 Cloud v${backupStatus.schemaVersion} • ${backupStatus.backupCount} bản lưu`
                        : `📱 Lưu gương máy • v${backupStatus.schemaVersion}`
                      : 'Đang kiểm tra...'}
                  </span>
                </div>
                {backupStatus && !backupStatus.verified && (
                  <div className="text-[9.5px] font-bold text-amber-900 bg-amber-100/80 border border-amber-300 rounded-xl px-2 py-1">
                    ⚠️ <b>Lưu ý:</b> {backupStatus.error || 'Chưa kết nối Supabase Cloud'}. Hệ thống đã bật <b>Lớp 2 (Lưu gương trên điện thoại)</b> để tự khôi phục tài nguyên sau mỗi lần cập nhật!
                  </div>
                )}
                <p className="text-[10px] font-bold text-emerald-800 leading-relaxed">
                  Toàn bộ tiền, đồ decor (cả vị trí & skin), tủ đồ, nông trại, cửa hàng & level được tự động giữ nguyên qua mọi bản cập nhật.
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  <a
                    href="/api/backup/export"
                    download
                    className="py-1.5 px-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[10.5px] font-black flex items-center justify-center gap-1 active:scale-95 transition"
                  >
                    <Download className="w-3.5 h-3.5" /> Tải Backup (.json)
                  </a>
                  <button
                    type="button"
                    disabled={importingBackup}
                    onClick={() => fileInputRef.current?.click()}
                    className="py-1.5 px-2 rounded-xl bg-white hover:bg-emerald-100 border border-emerald-300 text-emerald-900 text-[10.5px] font-black flex items-center justify-center gap-1 active:scale-95 transition disabled:opacity-50"
                  >
                    <Upload className="w-3.5 h-3.5" /> {importingBackup ? 'Đang nạp...' : 'Khôi phục (.json)'}
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    onChange={handleImportBackupFile}
                    className="hidden"
                  />
                </div>
                {backupFeedback && (
                  <div
                    className={`text-[10px] font-black px-2 py-1 rounded-xl ${
                      backupFeedback.ok
                        ? 'bg-emerald-100 text-emerald-900'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {backupFeedback.text}
                  </div>
                )}
              </div>

              <div className="p-2.5 rounded-2xl bg-sky-50 border border-sky-200 flex items-start gap-2">
                <Smartphone className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                <div className="text-[10px] font-bold text-sky-900 leading-relaxed">
                  <b>Cài App toàn màn hình:</b> iPhone bấm <i>Chia sẻ → Thêm vào MH chính</i>; Android bấm{' '}
                  <i>⋮ → Cài đặt ứng dụng</i>!
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
