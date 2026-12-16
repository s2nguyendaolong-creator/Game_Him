import React, { useEffect, useMemo, useState } from 'react';
import {
  Heart,
  PackagePlus,
  RefreshCw,
  ShieldCheck,
  Store,
  TrendingDown,
  TrendingUp,
  Users,
} from 'lucide-react';
import type { CharacterRole, MainShopModel, RoomState, ShopCustomerState } from '../../../shared/types';
import {
  CUSTOMER_NEED_SCENARIOS,
  MAIN_SHOP_PRODUCTS,
  type CustomerNeedScenario,
} from '../data/mainShopCatalog';
import { FashionChibiAvatar } from './ChibiSprites';
import { generateCustomerOutfit, ShopCounterStage } from './ShopCounterStage';

interface SellOrderResult {
  ok: boolean;
  error?: string;
  rating?: 'perfect' | 'good' | 'miss';
  isDoublePerfect?: boolean;
  loyaltyGain?: number;
  newLoyaltyLevel?: number;
  revenue?: number;
  stolenAmount?: number;
  femaleBonus?: boolean;
}

interface MainShopPanelProps {
  room: RoomState;
  myRole: CharacterRole;
  onSelectModel: (model: MainShopModel) => void;
  onBuyStock: (itemId: string, quantity: number, payFrom: 'shared' | 'wallet') => void;
  onLiquidateStock: (shopModel: MainShopModel, itemId: string, quantity: number) => void;
  onRefreshMarket: () => void;
  onSellOrder: (
    shopModel: MainShopModel,
    customerId: string,
    requiredItemIds: string[],
    offeredItems: { itemId: string; qty: number }[]
  ) => Promise<SellOrderResult>;
}

/**
 * Chọn khách ghé tiệm theo trọng số Độ Thân Thiết:
 * Khách có loyaltyLevel càng cao thì tần suất quay lại càng thường xuyên!
 */
function pickWeightedCustomer(customers: ShopCustomerState[]): ShopCustomerState {
  const weights = customers.map((c) => 1 + (c.loyaltyLevel - 1) * 1.6 + c.perfectStreak * 0.8);
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < customers.length; i++) {
    r -= weights[i];
    if (r <= 0) return customers[i];
  }
  return customers[0];
}

export const MainShopPanel: React.FC<MainShopPanelProps> = ({
  room,
  myRole,
  onSelectModel,
  onBuyStock,
  onLiquidateStock,
  onRefreshMarket,
  onSellOrder,
}) => {
  const [subTab, setSubTab] = useState<'counter' | 'stock' | 'regulars'>('counter');
  const [payFrom, setPayFrom] = useState<'shared' | 'wallet'>('shared');

  // Nhịp đón khách tự nhiên (không dồn dập quá nhanh; giảm dần thời gian chờ khi có nhiều khách quen!)
  const [visitKey, setVisitKey] = useState(1);
  const [activeCustomerId, setActiveCustomerId] = useState<string | null>(null);
  const [activeScenario, setActiveScenario] = useState<CustomerNeedScenario | null>(null);
  const [waitSeconds, setWaitSeconds] = useState(4);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [saleToast, setSaleToast] = useState<string | null>(null);
  const [celebration, setCelebration] = useState<{
    text: string;
    tone: 'perfect' | 'good' | 'miss';
  } | null>(null);

  const model = room.mainShopModel;

  // Tổng cấp độ thân thiết càng cao -> khách ghé thường xuyên hơn (giảm thời gian chờ từ 9s -> 4s)
  const avgLoyalty = useMemo(() => {
    if (!room.shopCustomers.length) return 1;
    return (
      room.shopCustomers.reduce((s, c) => s + c.loyaltyLevel, 0) / room.shopCustomers.length
    );
  }, [room.shopCustomers]);

  const spawnNextCustomer = (shopModel: MainShopModel) => {
    const scenarios = CUSTOMER_NEED_SCENARIOS.filter((s) => s.shopModel === shopModel);
    const chosenScenario = scenarios[Math.floor(Math.random() * scenarios.length)];
    const chosenCustomer = pickWeightedCustomer(room.shopCustomers);
    setActiveCustomerId(chosenCustomer.customerId);
    setActiveScenario(chosenScenario);
    setVisitKey((k) => k + 1);
    setSelectedIds([]);
  };

  // Bộ đếm chờ khách ghé tiệm tự nhiên
  useEffect(() => {
    if (!model || activeCustomerId) return;
    if (waitSeconds <= 0) {
      spawnNextCustomer(model);
      return;
    }
    const timer = window.setTimeout(() => setWaitSeconds((w) => Math.max(0, w - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [model, activeCustomerId, waitSeconds]);

  // Reset khách khi đổi mô hình tiệm
  useEffect(() => {
    setActiveCustomerId(null);
    setActiveScenario(null);
    setSelectedIds([]);
    setWaitSeconds(3);
  }, [model]);

  const inventoryById = useMemo(() => {
    const map: Record<string, (typeof room.shopInventory)[number]> = {};
    for (const inv of room.shopInventory) {
      if (inv.shopModel === model) map[inv.itemId] = inv;
    }
    return map;
  }, [room.shopInventory, model]);

  if (!model) {
    return (
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#f8efe2]">
        <div className="bg-[#fffaf2] rounded-3xl p-4 border-2 border-[#e4cfba] text-center space-y-1">
          <div className="text-xs font-black text-amber-700 uppercase">Công Việc Chính • Cơ Ngơi Riêng</div>
          <h3 className="text-lg font-black text-[#5c4538]">🏪 Chọn Mô Hình Kinh Doanh</h3>
          <p className="text-xs font-semibold text-[#856b5c]">
            Cân đối nhập hàng theo biến động giá (tránh ôm lỗ/héo), tư vấn đúng nhu cầu khách để đạt <b>Perfect & x2 Perfect</b> xây dựng nguồn Khách Quen!
          </p>
        </div>

        <button
          type="button"
          onClick={() => onSelectModel('flower_shop')}
          className="w-full p-4 rounded-3xl bg-[#fffaf2] hover:bg-rose-50 border-2 border-rose-300 text-left flex items-center gap-3.5 shadow-sm active:scale-[0.98] transition"
        >
          <div className="text-4xl w-14 h-14 rounded-2xl bg-rose-100 flex items-center justify-center shrink-0">
            💐
          </div>
          <div>
            <div className="text-base font-black text-rose-950">Tiệm Hoa Tươi Chợ Đêm</div>
            <p className="text-xs font-semibold text-stone-600 mt-0.5">
              Biên lợi nhuận cao nhưng hoa tươi héo nhanh — cần cân đối lượng nhập và tư vấn đúng gu khách!
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectModel('grocery_shop')}
          className="w-full p-4 rounded-3xl bg-[#fffaf2] hover:bg-emerald-50 border-2 border-emerald-300 text-left flex items-center gap-3.5 shadow-sm active:scale-[0.98] transition"
        >
          <div className="text-4xl w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center shrink-0">
            🏪
          </div>
          <div>
            <div className="text-base font-black text-emerald-950">Tiệm Tạp Hóa Đầu Hẻm</div>
            <p className="text-xs font-semibold text-stone-600 mt-0.5">
              Hàng giữ được lâu hơn, dễ xoay vòng vốn và đón hàng xóm quen thuộc ghé mua hằng ngày!
            </p>
          </div>
        </button>
      </div>
    );
  }

  const catalog = MAIN_SHOP_PRODUCTS.filter((p) => p.shopModel === model);
  const activeCustomer =
    room.shopCustomers.find((c) => c.customerId === activeCustomerId) || null;

  const togglePickItem = (itemId: string) => {
    const stock = inventoryById[itemId]?.quantity || 0;
    if (stock <= 0) return;
    setSelectedIds((prev) => {
      if (prev.includes(itemId)) return prev.filter((id) => id !== itemId);
      if (prev.length >= 2) return [prev[1], itemId];
      return [...prev, itemId];
    });
  };

  const scheduleNextCustomer = () => {
    setActiveCustomerId(null);
    setActiveScenario(null);
    setSelectedIds([]);
    // Nhịp đón khách tự nhiên: 9 giây lúc mới mở, giảm còn ~4 giây khi khách quen đông!
    const nextWait = Math.max(4, Math.round(10 - avgLoyalty * 1.4));
    setWaitSeconds(nextWait);
  };

  const handleServeCustomer = async () => {
    if (!activeCustomer || !activeScenario || selectedIds.length === 0) return;

    const res = await onSellOrder(
      model,
      activeCustomer.customerId,
      activeScenario.requiredItemIds,
      selectedIds.map((id) => ({ itemId: id, qty: 1 }))
    );

    if (!res.ok) {
      setSaleToast(res.error || 'Chưa bán được đơn này!');
      window.setTimeout(() => setSaleToast(null), 2200);
      return;
    }

    if (res.rating === 'perfect') {
      const label = res.isDoublePerfect
        ? `🌟 x2 PERFECT! +${res.revenue?.toLocaleString('vi-VN')}đ (+${res.loyaltyGain} ❤️)`
        : `⭐ PERFECT! +${res.revenue?.toLocaleString('vi-VN')}đ (+${res.loyaltyGain} ❤️)`;
      setCelebration({ text: label, tone: 'perfect' });
      setSaleToast(
        `${activeCustomer.name} cực kỳ hài lòng và hứa sẽ quay lại lần sau! (Thân thiết Cấp ${res.newLoyaltyLevel})`
      );
    } else if (res.rating === 'good') {
      setCelebration({
        text: `👍 Khớp 1 phần • +${res.revenue?.toLocaleString('vi-VN')}đ`,
        tone: 'good',
      });
      setSaleToast('Đúng 1 phần nhu cầu! Lần sau chọn đủ 2 món đúng gu để đạt Perfect nhé!');
    } else {
      setCelebration({ text: '😅 Không đúng nhu cầu (-5 ❤️)', tone: 'miss' });
      setSaleToast(`${activeCustomer.name} thấy món chưa hợp nhu cầu nên đã rời đi!`);
    }

    window.setTimeout(() => setCelebration(null), 1500);
    window.setTimeout(() => setSaleToast(null), 3200);
    scheduleNextCustomer();
  };

  return (
    <div className="flex-1 overflow-y-auto p-3 space-y-2.5 bg-[#f8efe2]">
      {/* Header Tiệm + 3 Sub-tabs */}
      <div className="bg-[#fffaf2] rounded-3xl p-2.5 border-2 border-[#e4cfba] space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xl">{model === 'flower_shop' ? '💐' : '🏪'}</span>
            <div className="min-w-0">
              <div className="text-xs font-black text-[#5c4538] truncate">
                {model === 'flower_shop' ? 'Tiệm Hoa Tươi' : 'Tiệm Tạp Hóa Đầu Hẻm'}
              </div>
              <div className="text-[10px] font-extrabold text-[#75a872] flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> Hĩm canh: {room.antiTheftRate}% •{' '}
                {myRole === 'male' ? 'Nam nhập -10%' : 'Nữ bán +12%'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onSelectModel(model === 'flower_shop' ? 'grocery_shop' : 'flower_shop')}
            className="px-2 py-1 rounded-xl bg-[#f3e6d6] text-[#6b5244] text-[10px] font-black flex items-center gap-1 shrink-0"
          >
            <RefreshCw className="w-3 h-3" /> Đổi tiệm
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1 bg-[#f3e6d6] p-1 rounded-xl text-[11px] font-black">
          <button
            type="button"
            onClick={() => setSubTab('counter')}
            className={`py-1.5 rounded-lg flex items-center justify-center gap-1 transition ${
              subTab === 'counter' ? 'bg-white text-[#5c4538] shadow-xs' : 'text-[#8a6f5e]'
            }`}
          >
            <Store className="w-3.5 h-3.5" /> Đứng Quầy
          </button>
          <button
            type="button"
            onClick={() => setSubTab('stock')}
            className={`py-1.5 rounded-lg flex items-center justify-center gap-1 transition ${
              subTab === 'stock' ? 'bg-white text-[#5c4538] shadow-xs' : 'text-[#8a6f5e]'
            }`}
          >
            <PackagePlus className="w-3.5 h-3.5" /> Kho & Cắt Lỗ
          </button>
          <button
            type="button"
            onClick={() => setSubTab('regulars')}
            className={`py-1.5 rounded-lg flex items-center justify-center gap-1 transition ${
              subTab === 'regulars' ? 'bg-white text-[#5c4538] shadow-xs' : 'text-[#8a6f5e]'
            }`}
          >
            <Users className="w-3.5 h-3.5" /> Khách Quen
          </button>
        </div>
      </div>

      {saleToast && (
        <div className="p-2.5 rounded-2xl bg-amber-100 border border-amber-300 text-amber-950 text-[11px] font-black text-center">
          {saleToast}
        </div>
      )}

      {/* ===== TAB 1: ĐỨNG QUẦY TƯ VẤN THEO NHU CẦU ===== */}
      {subTab === 'counter' && (
        <div className="space-y-2.5">
          <ShopCounterStage
            model={model}
            visitKey={visitKey}
            customer={activeCustomer}
            waitSeconds={waitSeconds}
            requestText={activeScenario?.requestText || ''}
            hint={activeScenario?.hint || ''}
            trayItems={selectedIds
              .map((id) => catalog.find((p) => p.id === id))
              .filter((p): p is (typeof catalog)[number] => Boolean(p))
              .map((product) => ({ product, qty: 1 }))}
            antiTheftRate={room.antiTheftRate}
            celebration={celebration}
          />

          <div className="bg-[#fffaf2] rounded-3xl p-3 border-2 border-[#e4cfba] space-y-2">
            <div className="flex items-center justify-between text-[11px] font-black text-[#5c4538]">
              <span>Chọn 2 món trong Kho phù hợp nhất với khách:</span>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="text-rose-600 underline"
              >
                Chọn lại
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {catalog.map((p) => {
                const inv = inventoryById[p.id];
                const stock = inv?.quantity || 0;
                const picked = selectedIds.includes(p.id);
                const fresh = Math.round(inv?.freshness ?? 100);
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={stock <= 0 || !activeCustomer}
                    onClick={() => togglePickItem(p.id)}
                    className={`p-2 rounded-2xl border-2 text-left flex items-center gap-2 transition active:scale-95 ${
                      picked
                        ? 'bg-amber-50 border-amber-500 shadow-xs'
                        : stock > 0
                        ? 'bg-white border-[#e4cfba] hover:border-amber-300'
                        : 'bg-stone-100 border-stone-200 opacity-55'
                    }`}
                  >
                    <span className="text-2xl">{p.emoji}</span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-black text-[#5c4538] truncate">{p.name}</div>
                      <div className="text-[9.5px] font-bold text-[#8a6f5e] truncate">{p.tags}</div>
                      <div className="text-[10px] font-extrabold text-amber-800">
                        Kho: <b>{stock}</b> {stock > 0 && fresh < 60 && <span className="text-red-600">• Héo {fresh}%</span>}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={!activeCustomer || selectedIds.length === 0}
              onClick={handleServeCustomer}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#75a872] to-[#5d965a] text-white text-sm font-black shadow-sm disabled:opacity-45 active:scale-95 transition"
            >
              Tư Vấn & Giao Cho Khách 💸
            </button>
          </div>
        </div>
      )}

      {/* ===== TAB 2: KHO HÀNG BIẾN ĐỘNG GIÁ & CẮT LỖ / GIỮ HÀNG ===== */}
      {subTab === 'stock' && (
        <div className="space-y-2.5">
          <div className="bg-[#fffaf2] rounded-3xl p-3 border-2 border-[#e4cfba] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-black text-[#5c4538]">📊 Thị Trường & Cân Đối Kho</div>
                <div className="text-[10px] font-bold text-[#8a6f5e]">
                  Nhập quá nhiều dễ héo & rớt giá → cân nhắc <b>Cắt Lỗ</b> hoặc <b>Giữ Hàng</b>!
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={onRefreshMarket}
                  className="px-2 py-1 rounded-lg bg-amber-100 border border-amber-300 text-amber-900 text-[10px] font-black active:scale-95"
                  title="Cập nhật phiên biến động giá mới"
                >
                  🔄 Phiên giá
                </button>
                <button
                  type="button"
                  onClick={() => setPayFrom(payFrom === 'shared' ? 'wallet' : 'shared')}
                  className="px-2 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-black"
                >
                  {payFrom === 'shared' ? 'Quỹ chung' : 'Ví riêng'}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              {catalog.map((p) => {
                const inv = inventoryById[p.id];
                const stock = inv?.quantity || 0;
                const marketInfo = room.shopMarketPrices[p.id] || { price: p.buyPrice, trend: 'flat' };
                const liveBuy = myRole === 'male' ? Math.round(marketInfo.price * 0.9) : marketInfo.price;
                const avgCost = inv?.avgCost || 0;
                const fresh = Math.round(inv?.freshness ?? 100);
                const freshFactor = fresh < 60 ? 0.8 : 1;
                const liquidateUnit = Math.round(marketInfo.price * freshFactor);
                const unrealizedPerUnit = stock > 0 ? liquidateUnit - avgCost : 0;
                const totalUnrealized = unrealizedPerUnit * stock;

                return (
                  <div
                    key={p.id}
                    className="p-2.5 rounded-2xl bg-white border border-[#ead9c6] space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-2xl">{p.emoji}</span>
                        <div className="min-w-0">
                          <div className="text-xs font-black text-[#5c4538] flex items-center gap-1">
                            <span className="truncate">{p.name}</span>
                            {marketInfo.trend === 'up' && (
                              <TrendingUp className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            )}
                            {marketInfo.trend === 'down' && (
                              <TrendingDown className="w-3.5 h-3.5 text-red-500 shrink-0" />
                            )}
                          </div>
                          <div className="text-[10px] font-bold text-[#8c705f]">
                            Giá TT: <b>{(liveBuy / 1000).toFixed(1).replace(/\.0$/, '')}k</b> • Bán lẻ:{' '}
                            <b className="text-emerald-700">{(p.sellPrice / 1000).toFixed(0)}k</b>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onBuyStock(p.id, 1, payFrom)}
                          className="px-2 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-[11px] font-black active:scale-95"
                        >
                          +1
                        </button>
                        <button
                          type="button"
                          onClick={() => onBuyStock(p.id, 3, payFrom)}
                          className="px-2 py-1.5 rounded-xl bg-[#75a872] hover:bg-[#629660] text-white text-[11px] font-black active:scale-95"
                        >
                          +3
                        </button>
                      </div>
                    </div>

                    {/* Khối theo dõi tồn kho, Độ tươi & Lời/Lỗ tạm tính + Nút Cắt Lỗ / Chốt Lời */}
                    {stock > 0 && (
                      <div
                        className={`p-2 rounded-xl border flex items-center justify-between gap-2 text-[10px] font-extrabold ${
                          totalUnrealized < 0
                            ? 'bg-red-50 border-red-200 text-red-800'
                            : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        }`}
                      >
                        <div className="leading-tight">
                          <div>
                            Kho: <b>{stock}</b> • Vốn TB: <b>{(avgCost / 1000).toFixed(1)}k</b> • Tươi:{' '}
                            <b>{fresh}%</b>
                          </div>
                          <div>
                            {totalUnrealized < 0 ? 'Lỗ tạm tính: ' : 'Lãi xả kho: '}
                            <b>
                              {totalUnrealized >= 0 ? '+' : ''}
                              {totalUnrealized.toLocaleString('vi-VN')}đ
                            </b>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onLiquidateStock(model, p.id, stock)}
                          className={`px-2.5 py-1.5 rounded-xl text-white text-[10px] font-black shrink-0 active:scale-95 ${
                            totalUnrealized < 0
                              ? 'bg-red-500 hover:bg-red-600'
                              : 'bg-emerald-600 hover:bg-emerald-700'
                          }`}
                        >
                          {totalUnrealized < 0 ? 'Cắt Lỗ Hết' : 'Chốt Lời Hết'}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ===== TAB 3: SỔ KHÁCH QUEN & ĐỘ THÂN THIẾT ===== */}
      {subTab === 'regulars' && (
        <div className="bg-[#fffaf2] rounded-3xl p-3.5 border-2 border-[#e4cfba] space-y-2.5">
          <div>
            <div className="text-sm font-black text-[#5c4538]">❤️ Sổ Khách Hàng Quen Thuộc</div>
            <p className="text-[11px] font-bold text-[#8a6f5e]">
              Tư vấn đúng 100% đạt <b>Perfect</b> → lần sau quay lại đạt tiếp sẽ nhận <b>x2 Perfect</b>, tăng độ thân thiết và khách ghé tiệm thường xuyên hơn!
            </p>
          </div>

          <div className="space-y-2">
            {room.shopCustomers.map((c) => (
              <div
                key={c.customerId}
                className="p-2.5 rounded-2xl bg-white border border-[#ead9c6] flex items-center gap-2.5"
              >
                <div className="w-11 h-14 flex items-center justify-center overflow-hidden shrink-0">
                  <FashionChibiAvatar
                    role="female"
                    outfit={generateCustomerOutfit(c.avatarSeed)}
                    size={56}
                    facing="right"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-black text-[#5c4538]">{c.name}</span>
                    <span className="flex items-center gap-0.5 text-[11px] font-black text-rose-600">
                      <Heart className="w-3 h-3 fill-rose-500" /> Cấp {c.loyaltyLevel}/5
                    </span>
                  </div>
                  <div className="text-[10px] font-bold text-[#8a6f5e]">{c.persona}</div>
                  <div className="text-[10px] font-extrabold text-amber-800 mt-0.5">
                    Đã ghé: {c.visits} lần • Chuỗi Perfect: <b>{c.perfectStreak}</b>{' '}
                    {c.perfectStreak >= 1 && <span className="text-rose-600">(Lần tới x2!)</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
