import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Expand, Sprout, TrendingDown, TrendingUp } from 'lucide-react';
import type { RoomState } from '../../../shared/types';
import { FARM_ANIMALS, FARM_CRAFT_RECIPES, FARM_CROPS, PRODUCE_UI_MAP } from '../data/farmCatalog';
import { loadTimeOfDayMode, resolveTimeOfDay } from '../utils/timeOfDay';

interface FarmPanelProps {
  room: RoomState;
  onPlant: (plotIndex: number, cropId: string, payFrom: 'shared' | 'wallet') => void;
  onHarvest: (plotIndex: number) => void;
  onExpandPlots: () => void;
  onBuyAnimal: (animalType: 'chicken' | 'cow' | 'sheep') => void;
  onFeedAnimal: (animalType: 'chicken' | 'cow' | 'sheep') => void;
  onCollectAnimal: (animalType: 'chicken' | 'cow' | 'sheep') => void;
  onCraft: (recipeId: string) => void;
  onFulfillTruckOrder: () => void;
  onSellProduce: (produceId: string, quantity: number) => void;
  onRefreshRates: () => void;
}

function formatLeft(ms: number): string {
  if (ms <= 0) return 'Chín rồi!';
  const s = Math.ceil(ms / 1000);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export const FarmPanel: React.FC<FarmPanelProps> = ({
  room,
  onPlant,
  onHarvest,
  onExpandPlots,
  onBuyAnimal,
  onFeedAnimal,
  onCollectAnimal,
  onCraft,
  onFulfillTruckOrder,
  onSellProduce,
  onRefreshRates,
}) => {
  const [subTab, setSubTab] = useState<'fields' | 'animals' | 'craft' | 'market'>('fields');
  const [selectedCrop, setSelectedCrop] = useState<string>('wheat');
  const [payFrom, setPayFrom] = useState<'shared' | 'wallet'>('shared');
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  const expandCost = room.farmPlotCount === 6 ? 250000 : 450000;
  const farmTime = resolveTimeOfDay(loadTimeOfDayMode());

  return (
    <div className="flex-1 overflow-y-auto p-3 space-y-2.5 bg-gradient-to-b from-[#e8f5e1] to-[#f8efe2]">
      {/* Banner Nông Trại vẽ tay phong cách Hay Day x Adorable Home */}
      <div className="relative h-32 rounded-3xl overflow-hidden border-2 border-[#c8dcb8] shadow-sm select-none">
        <img
          src="/assets/farm/bg_farm.jpg"
          alt="Nông Trại Hĩm Xí"
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        {farmTime === 'sunset' && (
          <div className="absolute inset-0 bg-orange-400/20 pointer-events-none" />
        )}
        {farmTime === 'night' && (
          <div className="absolute inset-0 bg-indigo-950/35 pointer-events-none" />
        )}
        {/* Lá xanh / bồ công anh bay nhẹ qua cánh đồng */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[
            { top: '18%', delay: 0, dur: 7.5, emoji: '🍃' },
            { top: '42%', delay: 2.3, dur: 8.5, emoji: '🌼' },
            { top: '65%', delay: 1.1, dur: 6.8, emoji: '✨' },
          ].map((item, idx) => (
            <motion.span
              key={idx}
              initial={{ x: '-10%', opacity: 0 }}
              animate={{ x: '115%', y: [-6, 8, -4], opacity: [0, 0.85, 0.85, 0] }}
              transition={{ repeat: Infinity, duration: item.dur, delay: item.delay, ease: 'linear' }}
              style={{ top: item.top }}
              className="absolute left-0 text-xs"
            >
              {item.emoji}
            </motion.span>
          ))}
        </div>
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#2d4628]/75 via-[#2d4628]/35 to-transparent pointer-events-none" />
        <div className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-2">
          <div>
            <h3 className="text-sm font-black text-white drop-shadow-xs flex items-center gap-1">
              <Sprout className="w-4 h-4 text-emerald-200" /> Nông Trại Hĩm Xí
            </h3>
            <p className="text-[10px] font-bold text-emerald-50/95 drop-shadow-xs">
              Gieo hạt xịn • Nuôi gia súc • Chốt lời chợ tỉ giá!
            </p>
          </div>
          {room.farmPlotCount < 12 && (
            <button
              type="button"
              onClick={onExpandPlots}
              className="px-2.5 py-1 rounded-xl bg-[#fffaf2]/95 hover:bg-white border border-emerald-300 text-emerald-900 text-[10px] font-black flex items-center gap-1 shrink-0 shadow-xs active:scale-95"
            >
              <Expand className="w-3 h-3" /> +3 Ô ({expandCost / 1000}k)
            </button>
          )}
        </div>
      </div>

      {/* Thanh chuyển mục Nông Trại */}
      <div className="bg-[#fffaf2] rounded-2xl p-1.5 border-2 border-[#c8dcb8]">
        <div className="grid grid-cols-4 gap-1 bg-[#eef5e8] p-1 rounded-xl text-[10.5px] font-black">
          <button
            type="button"
            onClick={() => setSubTab('fields')}
            className={`py-1.5 rounded-lg transition ${
              subTab === 'fields' ? 'bg-white text-[#476b43] shadow-xs' : 'text-[#7c9476]'
            }`}
          >
            🌱 Ruộng
          </button>
          <button
            type="button"
            onClick={() => setSubTab('animals')}
            className={`py-1.5 rounded-lg transition ${
              subTab === 'animals' ? 'bg-white text-[#476b43] shadow-xs' : 'text-[#7c9476]'
            }`}
          >
            🐄 Chuồng
          </button>
          <button
            type="button"
            onClick={() => setSubTab('craft')}
            className={`py-1.5 rounded-lg transition ${
              subTab === 'craft' ? 'bg-white text-[#476b43] shadow-xs' : 'text-[#7c9476]'
            }`}
          >
            🍰 Chế Biến
          </button>
          <button
            type="button"
            onClick={() => setSubTab('market')}
            className={`py-1.5 rounded-lg transition ${
              subTab === 'market' ? 'bg-white text-[#476b43] shadow-xs' : 'text-[#7c9476]'
            }`}
          >
            📈 Chợ ({room.farmBarn.reduce((s, i) => s + i.quantity, 0)})
          </button>
        </div>
      </div>

      {/* ===== TAB CHẾ BIẾN ĐẶC SẢN CAO CẤP (LIÊN KẾT RUỘNG + CHUỒNG -> BÁN GIÁ x2.5-3) ===== */}
      {subTab === 'craft' && (
        <div className="space-y-2.5">
          <div className="bg-[#fffaf2] rounded-3xl p-3 border-2 border-[#e4cfba] space-y-2">
            <div>
              <div className="text-xs font-black text-[#5c4538]">🍰 Bếp Chế Biến Đặc Sản (Lãi x2.5 – x3)</div>
              <p className="text-[10px] font-bold text-[#8c705f]">
                Ghép nông sản & sản phẩm gia súc thành đặc sản cao cấp rồi đem bán trên Chợ Tỉ Giá!
              </p>
            </div>
            <div className="space-y-2">
              {FARM_CRAFT_RECIPES.map((recipe) => {
                const canCraft = recipe.ingredients.every((ing) => {
                  const found = room.farmBarn.find((b) => b.produceId === ing.produceId);
                  return (found?.quantity || 0) >= ing.qty;
                });
                return (
                  <div
                    key={recipe.id}
                    className="p-2.5 rounded-2xl bg-white border border-[#ead9c6] flex items-center justify-between gap-2"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span className="text-2xl">{recipe.emoji}</span>
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-xs font-black text-[#5c4538]">{recipe.name}</div>
                        <div className="flex flex-wrap gap-1">
                          {recipe.ingredients.map((ing) => {
                            const meta = PRODUCE_UI_MAP[ing.produceId];
                            const have =
                              room.farmBarn.find((b) => b.produceId === ing.produceId)?.quantity || 0;
                            const ok = have >= ing.qty;
                            return (
                              <span
                                key={ing.produceId}
                                className={`px-1.5 py-0.2 rounded-md text-[9.5px] font-black ${
                                  ok ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                                }`}
                              >
                                {meta?.emoji} {have}/{ing.qty} {meta?.name}
                              </span>
                            );
                          })}
                        </div>
                        <div className="text-[10px] font-extrabold text-amber-700">
                          Giá bán tham chiếu: ~{(recipe.baseSellPrice / 1000).toFixed(0)}k / món
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!canCraft}
                      onClick={() => onCraft(recipe.id)}
                      className={`px-3 py-2 rounded-xl text-xs font-black shrink-0 transition active:scale-95 ${
                        canCraft
                          ? 'bg-gradient-to-r from-amber-400 to-orange-400 text-white shadow-xs'
                          : 'bg-stone-100 text-stone-400 cursor-not-allowed'
                      }`}
                    >
                      Chế biến
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ===== TAB 1: CHỢ HẠT GIỐNG & LƯỚI Ô ĐẤT TRỒNG ===== */}
      {subTab === 'fields' && (
        <div className="space-y-2.5">
          {/* Chợ Hạt Giống (chọn hạt trước rồi chạm ô đất trống để gieo!) */}
          <div className="bg-[#fffaf2] rounded-3xl p-3 border-2 border-[#d9e5cc] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-[#476b43]">🌰 Chợ Hạt Giống (Chọn hạt để gieo):</span>
              <button
                type="button"
                onClick={() => setPayFrom(payFrom === 'shared' ? 'wallet' : 'shared')}
                className="text-[10px] font-black px-2 py-0.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800"
              >
                Trả: {payFrom === 'shared' ? 'Quỹ chung' : 'Ví riêng'}
              </button>
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {FARM_CROPS.map((crop) => {
                const active = selectedCrop === crop.id;
                return (
                  <button
                    key={crop.id}
                    type="button"
                    onClick={() => setSelectedCrop(crop.id)}
                    className={`min-w-[102px] p-2 rounded-2xl border-2 text-left shrink-0 transition active:scale-95 ${
                      active
                        ? 'bg-emerald-50 border-emerald-500 shadow-xs'
                        : 'bg-white border-[#e4dbc9]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xl">{crop.emoji}</span>
                      <span className="text-[9px] font-black px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-900">
                        {crop.growMinutes}p
                      </span>
                    </div>
                    <div className="text-[11px] font-black text-[#5c4538] truncate mt-0.5">
                      {crop.name}
                    </div>
                    <div className="text-[10px] font-extrabold text-emerald-700">
                      Hạt: {crop.seedPrice / 1000}k → ~{(crop.baseSellPrice * crop.yieldQty) / 1000}k
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Lưới ô đất nông trại */}
          <div className="bg-[#d7edc9] rounded-3xl p-3 border-2 border-[#a8cf94] space-y-2">
            <div className="text-[11px] font-black text-[#3e613a]">
              Ruộng của 2 bạn ({room.farmPlotCount} ô) — Chạm ô trống để gieo, chạm ô chín để thu hoạch!
            </div>
            <div className="grid grid-cols-3 gap-2">
              {room.farmPlots.map((plot) => {
                const cropMeta = plot.cropId ? FARM_CROPS.find((c) => c.id === plot.cropId) : null;
                const leftMs = plot.readyAt - now;
                const ready = Boolean(plot.cropId && leftMs <= 0);

                return (
                  <button
                    key={plot.plotIndex}
                    type="button"
                    onClick={() => {
                      if (!plot.cropId) onPlant(plot.plotIndex, selectedCrop, payFrom);
                      else if (ready) onHarvest(plot.plotIndex);
                    }}
                    className={`h-24 rounded-2xl border-2 flex flex-col items-center justify-center gap-0.5 p-1.5 transition active:scale-95 ${
                      !plot.cropId
                        ? 'bg-[#c9a47b] border-[#a37d56] text-[#fffaf2]'
                        : ready
                        ? 'bg-amber-100 border-amber-400 animate-pulse shadow-sm'
                        : 'bg-[#e9f5dc] border-[#9ec487]'
                    }`}
                  >
                    {!plot.cropId ? (
                      <>
                        <span className="text-xl opacity-80">🟫</span>
                        <span className="text-[10px] font-black">Chạm gieo hạt</span>
                      </>
                    ) : ready ? (
                      <>
                        <span className="text-3xl">{cropMeta?.emoji}</span>
                        <span className="text-[10px] font-black text-amber-900">Thu hoạch! ✨</span>
                      </>
                    ) : (
                      <>
                        <span className="text-2xl">🌱</span>
                        <span className="text-[10px] font-black text-[#476b43] truncate max-w-full">
                          {cropMeta?.name}
                        </span>
                        <span className="text-[10px] font-extrabold text-emerald-700 tabular-nums">
                          ⏱️ {formatLeft(leftMs)}
                        </span>
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ===== TAB 2: CHUỒNG GIA SÚC (GÀ, BÒ, CỪU) ===== */}
      {subTab === 'animals' && (
        <div className="space-y-2.5">
          {FARM_ANIMALS.map((meta) => {
            const state = room.farmAnimals.find((a) => a.animalType === meta.type);
            const owned = Boolean(state?.owned);
            const fed = Boolean(state && state.fedAt > 0);
            const leftMs = state ? state.readyAt - now : 0;
            const ready = owned && fed && leftMs <= 0;

            return (
              <div
                key={meta.type}
                className="bg-[#fffaf2] rounded-3xl p-3.5 border-2 border-[#d9e5cc] flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="text-4xl w-14 h-14 rounded-2xl bg-[#eef7e6] border border-[#cde0bc] flex items-center justify-center shrink-0">
                    {meta.emoji}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-black text-[#476b43]">{meta.name}</div>
                    <div className="text-[10px] font-bold text-[#7a8f72]">
                      Ăn: {meta.feedLabel} → 2 {meta.produceEmoji} {meta.produceName} ({meta.produceMinutes}p)
                    </div>
                    <div className="text-[10px] font-extrabold text-amber-800 mt-0.5">
                      Giá tham chiếu: {(meta.baseSellPrice / 1000).toFixed(0)}k / cái
                    </div>
                  </div>
                </div>

                {!owned ? (
                  <button
                    type="button"
                    onClick={() => onBuyAnimal(meta.type)}
                    className="px-3 py-2 rounded-xl bg-[#75a872] hover:bg-[#629660] text-white text-xs font-black shrink-0 active:scale-95"
                  >
                    Xây {meta.unlockCost / 1000}k
                  </button>
                ) : ready ? (
                  <button
                    type="button"
                    onClick={() => onCollectAnimal(meta.type)}
                    className="px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-amber-950 text-xs font-black shrink-0 animate-bounce active:scale-95"
                  >
                    Thu {meta.produceEmoji}
                  </button>
                ) : fed ? (
                  <div className="px-2.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-black tabular-nums shrink-0">
                    ⏱️ {formatLeft(leftMs)}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => onFeedAnimal(meta.type)}
                    className="px-3 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-black shrink-0 active:scale-95"
                  >
                    Cho Ăn 🌾
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ===== TAB 3: CHỢ NÔNG SẢN THEO TỈ GIÁ BIẾN ĐỘNG & ĐƠN GIAO SỈ ===== */}
      {subTab === 'market' && (
        <div className="space-y-2.5">
          {room.farmTruckOrder && (() => {
            const order = room.farmTruckOrder;
            const canDeliver = order.requirements.every((req) => {
              const have = room.farmBarn.find((b) => b.produceId === req.produceId)?.quantity || 0;
              return have >= req.qty;
            });
            return (
              <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-3xl p-3 border-2 border-amber-300 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-black text-amber-950">{order.title}</div>
                  <span className="px-2 py-0.5 rounded-full bg-amber-200 text-amber-950 text-[10px] font-black shrink-0">
                    +{(order.rewardCash / 1000).toFixed(0)}k • +{order.rewardXp} EXP
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex flex-wrap gap-1.5">
                    {order.requirements.map((req) => {
                      const meta = PRODUCE_UI_MAP[req.produceId];
                      const have =
                        room.farmBarn.find((b) => b.produceId === req.produceId)?.quantity || 0;
                      const ok = have >= req.qty;
                      return (
                        <span
                          key={req.produceId}
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-black ${
                            ok ? 'bg-emerald-100 text-emerald-800' : 'bg-white text-rose-700 border border-rose-200'
                          }`}
                        >
                          {meta?.emoji} {have}/{req.qty} {meta?.name}
                        </span>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    disabled={!canDeliver}
                    onClick={onFulfillTruckOrder}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-black transition active:scale-95 ${
                      canDeliver
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                        : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                    }`}
                  >
                    🚚 Giao Sỉ Ngay
                  </button>
                </div>
              </div>
            );
          })()}

        <div className="bg-[#fffaf2] rounded-3xl p-3 border-2 border-[#d9e5cc] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-black text-[#476b43]">📈 Sàn Tỉ Giá Nông Sản</div>
              <div className="text-[10px] font-bold text-[#7a8f72]">
                Tỉ giá tự động tăng/giảm — canh xanh đậm bán chốt lời, đỏ thì giữ kho chờ hồi!
              </div>
            </div>
            <button
              type="button"
              onClick={onRefreshRates}
              className="px-2.5 py-1.5 rounded-xl bg-amber-100 border border-amber-300 text-amber-900 text-[10px] font-black shrink-0 active:scale-95"
            >
              🔄 Đổi tỉ giá
            </button>
          </div>

          <div className="space-y-2">
            {Object.entries(PRODUCE_UI_MAP).map(([id, meta]) => {
              const rate = room.farmMarketRates[id] || {
                price: meta.baseSellPrice,
                ratePct: 0,
                trend: 'flat',
              };
              const barnItem = room.farmBarn.find((b) => b.produceId === id);
              const qty = barnItem?.quantity || 0;
              const pnlPerUnit = barnItem ? rate.price - barnItem.avgCost : 0;

              return (
                <div
                  key={id}
                  className="p-2.5 rounded-2xl bg-white border border-[#e3ecd9] flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-2xl">{meta.emoji}</span>
                    <div className="min-w-0">
                      <div className="text-xs font-black text-[#5c4538] flex items-center gap-1">
                        <span className="truncate">{meta.name}</span>
                        <span
                          className={`text-[10px] font-black px-1.5 py-0.2 rounded-full flex items-center gap-0.5 ${
                            rate.ratePct >= 0
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {rate.ratePct >= 0 ? (
                            <TrendingUp className="w-2.5 h-2.5" />
                          ) : (
                            <TrendingDown className="w-2.5 h-2.5" />
                          )}
                          {rate.ratePct >= 0 ? `+${rate.ratePct}%` : `${rate.ratePct}%`}
                        </span>
                      </div>
                      <div className="text-[10px] font-bold text-[#8a6f5e]">
                        Giá bán: <b className="text-emerald-700">{rate.price.toLocaleString('vi-VN')}đ</b> • Kho:{' '}
                        <b>{qty}</b>
                        {qty > 0 && (
                          <span className={pnlPerUnit >= 0 ? ' text-emerald-700' : ' text-red-600'}>
                            {' '}
                            ({pnlPerUnit >= 0 ? '+' : ''}
                            {(pnlPerUnit * qty).toLocaleString('vi-VN')}đ)
                          </span>
                        )}
                      </div>
                      {/* Biểu đồ mini lịch sử 5 phiên giá */}
                      {room.farmRateHistory?.[id] && room.farmRateHistory[id].length > 1 && (() => {
                        const series = room.farmRateHistory[id];
                        const minP = Math.min(...series);
                        const maxP = Math.max(...series);
                        const span = Math.max(1, maxP - minP);
                        return (
                          <div className="flex items-end gap-0.5 h-3 mt-1" title="Biến động 5 phiên gần nhất">
                            {series.map((p, idx) => {
                              const pct = 28 + Math.round(((p - minP) / span) * 72);
                              return (
                                <span
                                  key={idx}
                                  style={{ height: `${pct}%` }}
                                  className={`w-2 rounded-xs ${
                                    idx === series.length - 1
                                      ? rate.ratePct >= 0
                                        ? 'bg-emerald-500'
                                        : 'bg-rose-500'
                                      : 'bg-amber-300/80'
                                  }`}
                                />
                              );
                            })}
                          </div>
                        );
                      })()}
                    </div>
                  </div>

                  {qty > 0 ? (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onSellProduce(id, 1)}
                        className="px-2 py-1.5 rounded-xl bg-amber-100 text-amber-900 text-[10px] font-black active:scale-95"
                      >
                        Bán 1
                      </button>
                      <button
                        type="button"
                        onClick={() => onSellProduce(id, qty)}
                        className="px-2.5 py-1.5 rounded-xl bg-emerald-600 text-white text-[10px] font-black active:scale-95"
                      >
                        Bán hết
                      </button>
                    </div>
                  ) : (
                    <span className="text-[10px] font-bold text-stone-400 shrink-0">Chưa có hàng</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        </div>
      )}
    </div>
  );
};
