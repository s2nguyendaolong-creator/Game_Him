import React from 'react';
import { JOBS_CATALOG } from '../data/jobs';
import { MARKET_ITEMS } from '../data/marketItems';
import type { NavTab } from './BottomNav';

interface ComingSoonTabProps {
  tab: Exclude<NavTab, 'home'>;
}

export const ComingSoonTab: React.FC<ComingSoonTabProps> = ({ tab }) => {
  if (tab === 'jobs') {
    return (
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gradient-to-b from-amber-50 to-orange-50">
        <div className="bg-white rounded-3xl p-4 border-2 border-amber-200 shadow-xs">
          <div className="text-xs font-black text-amber-600 uppercase">Sắp mở ở Giai đoạn 3</div>
          <h3 className="text-lg font-black text-amber-950">💼 Đi Làm & Mini-Game 3 Phút</h3>
          <p className="text-xs text-stone-600 font-semibold mt-1">
            Mỗi ngày tối đa <b>4 Job</b> (2 Job thường nhật + 2 Job bí ẩn x2/x3/x5 từ may mắn Hĩm & Xí). Đạt KPI nhận lương, trượt KPI nhận 0đ và mất năng lượng!
          </p>
        </div>

        <div className="space-y-2">
          {JOBS_CATALOG.map((job) => (
            <div
              key={job.id}
              className="bg-white rounded-2xl p-3 border border-amber-200 flex items-center gap-3"
            >
              <div className="text-2xl w-11 h-11 rounded-2xl bg-amber-100 flex items-center justify-center shrink-0">
                {job.emoji}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-black text-stone-800 truncate">{job.title}</span>
                  <span
                    className={`text-[10px] font-black px-1.5 py-0.5 rounded-full ${
                      job.role === 'male'
                        ? 'bg-sky-100 text-sky-700'
                        : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {job.role === 'male' ? 'Nam' : 'Nữ'}
                  </span>
                </div>
                <p className="text-[11px] text-stone-500 font-semibold line-clamp-1">{job.description}</p>
                <div className="text-[11px] font-extrabold text-emerald-700 mt-0.5">
                  Lương cơ bản: {job.baseSalary.toLocaleString('vi-VN')}đ • ⚡ -{job.energyCost}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tab === 'market') {
    return (
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gradient-to-b from-amber-50 to-emerald-50">
        <div className="bg-white rounded-3xl p-4 border-2 border-emerald-200 shadow-xs">
          <div className="text-xs font-black text-emerald-600 uppercase">Sắp mở ở Giai đoạn 4</div>
          <h3 className="text-lg font-black text-emerald-950">📈 Chợ Mua Đi Bán Lại (Lời / Lỗ)</h3>
          <p className="text-xs text-stone-600 font-semibold mt-1">
            Giá hàng hóa biến động liên tục. Khi giá giảm dưới giá mua trung bình, bạn phải chọn{' '}
            <b className="text-rose-600">Cắt lỗ ngay</b> hay <b className="text-amber-700">Giữ hàng chờ hồi</b>{' '}
            (tăng thì có lãi, rớt tiếp sẽ lỗ sâu thêm!).
          </p>
        </div>

        <div className="space-y-2">
          {MARKET_ITEMS.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl p-3 border border-emerald-200 flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2.5">
                <span className="text-2xl">{item.emoji}</span>
                <div>
                  <div className="text-sm font-black text-stone-800">{item.name}</div>
                  <div className="text-[11px] text-stone-500 font-bold">
                    Biên độ: {(item.minPrice / 1000).toFixed(0)}k – {(item.maxPrice / 1000).toFixed(0)}k
                    {item.perishableHours ? ' • Hàng tươi dễ hao hụt' : ''}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs font-black text-amber-800">
                  {item.basePrice.toLocaleString('vi-VN')}đ
                </div>
                <div className="text-[10px] font-extrabold text-rose-500">
                  Rủi ro ±{Math.round(item.volatility * 100)}%
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gradient-to-b from-amber-50 to-rose-50">
      <div className="bg-white rounded-3xl p-4 border-2 border-rose-200 shadow-xs space-y-2">
        <div className="text-xs font-black text-rose-600 uppercase">Sắp mở ở Giai đoạn 2 & 4</div>
        <h3 className="text-lg font-black text-rose-950">🛍️ Pet Shop (Hĩm & Xí) & Nội Thất</h3>
        <p className="text-xs text-stone-600 font-semibold">
          • <b>Đồ ăn, Đồ chơi, Pet Spa</b> cho Hĩm (Corgi) & Xí (Poodle Teacup đen) để duy trì chống trộm và kích hoạt Sự kiện May Mắn 12h.
          <br />• <b>Nội thất trang trí nhà cửa:</b> Sofa, đèn, thảm, ổ cún cao cấp giúp tăng hồi năng lượng!
        </p>
      </div>
    </div>
  );
};
