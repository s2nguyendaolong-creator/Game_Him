import React, { useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import type { AvatarOutfit, CharacterRole } from '../../../shared/types';
import {
  assetUrl,
  BODY_OPTIONS,
  BOTTOM_GROUPS,
  EYEBROW_OPTIONS,
  EYELASHES_OPTIONS,
  EYES_OPTIONS,
  HAIR_GROUPS,
  MOUTH_OPTIONS,
  SHOE_OPTIONS,
  TOP_GROUPS,
  type AssetGroup,
} from '../data/avatarItems';
import { FashionChibiAvatar } from './ChibiSprites';

interface WardrobeModalProps {
  role: CharacterRole;
  displayName: string;
  outfit: AvatarOutfit;
  onUpdateOutfit: (partial: Partial<AvatarOutfit>) => void;
  onClose: () => void;
}

type CategoryTab = 'hair' | 'top' | 'bottom' | 'shoes' | 'face';

const AssetThumb: React.FC<{
  id: string;
  active: boolean;
  zoomClass?: string;
  onClick: () => void;
}> = ({ id, active, zoomClass = 'scale-150', onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`relative h-16 rounded-2xl border-2 overflow-hidden flex items-center justify-center transition active:scale-95 ${
      active
        ? 'border-rose-400 bg-rose-50 shadow-sm ring-2 ring-rose-200'
        : 'border-stone-200 bg-amber-50/40 hover:border-amber-300'
    }`}
  >
    <img
      src={assetUrl(id)}
      alt={id}
      draggable={false}
      className={`w-full h-full object-contain pointer-events-none ${zoomClass}`}
    />
  </button>
);

const GroupSection: React.FC<{
  groups: AssetGroup[];
  selectedId: string;
  zoomClass: string;
  onPick: (id: string) => void;
}> = ({ groups, selectedId, zoomClass, onPick }) => (
  <div className="space-y-3">
    {groups.map((g) => (
      <div key={g.groupId}>
        <div className="text-[11px] font-black text-stone-500 mb-1.5">{g.label}</div>
        <div className="grid grid-cols-5 gap-1.5">
          {g.items.map((id) => (
            <AssetThumb
              key={id}
              id={id}
              active={selectedId === id}
              zoomClass={zoomClass}
              onClick={() => onPick(id)}
            />
          ))}
        </div>
      </div>
    ))}
  </div>
);

export const WardrobeModal: React.FC<WardrobeModalProps> = ({
  role,
  displayName,
  outfit,
  onUpdateOutfit,
  onClose,
}) => {
  const [tab, setTab] = useState<CategoryTab>('hair');

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl border-t-4 sm:border-2 border-rose-200 shadow-2xl overflow-hidden flex flex-col max-h-[90dvh]">
        {/* Header */}
        <div className="px-4 py-3 bg-gradient-to-r from-rose-100 via-amber-50 to-sky-100 flex items-center justify-between border-b border-rose-200">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-rose-500" />
            <h3 className="text-base font-black text-rose-950">Tủ Đồ Thời Trang • {displayName}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/80 hover:bg-white text-stone-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sân khấu xem trước Model PNG tách lớp */}
        <div className="relative py-2 bg-gradient-to-b from-amber-50 via-rose-50/50 to-white flex flex-col items-center justify-center border-b border-amber-100">
          <FashionChibiAvatar role={role} outfit={outfit} size={172} />
          <span className="text-[11px] font-bold text-stone-500 -mt-1">
            Thay đổi đồng bộ ngay sang máy của người kia ✨
          </span>
        </div>

        {/* 5 Tabs danh mục */}
        <div className="grid grid-cols-5 gap-1 px-3 pt-2.5 pb-1 bg-white">
          {(
            [
              { id: 'hair', label: '💇 Tóc' },
              { id: 'top', label: '👕 Áo' },
              { id: 'bottom', label: '👖 Quần' },
              { id: 'shoes', label: '👟 Giày' },
              { id: 'face', label: '😊 Mặt' },
            ] as { id: CategoryTab; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-1.5 rounded-xl text-[11px] font-black transition ${
                tab === t.id
                  ? 'bg-rose-400 text-white shadow-xs'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Nội dung từng danh mục */}
        <div className="p-3 overflow-y-auto space-y-3 flex-1">
          {tab === 'hair' && (
            <GroupSection
              groups={HAIR_GROUPS}
              selectedId={outfit.hair}
              zoomClass="scale-[1.45] translate-y-2"
              onPick={(hair) => onUpdateOutfit({ hair })}
            />
          )}

          {tab === 'top' && (
            <GroupSection
              groups={TOP_GROUPS}
              selectedId={outfit.top}
              zoomClass="scale-[2.8] -translate-y-4"
              onPick={(top) => onUpdateOutfit({ top })}
            />
          )}

          {tab === 'bottom' && (
            <GroupSection
              groups={BOTTOM_GROUPS}
              selectedId={outfit.bottom}
              zoomClass="scale-[2.5] -translate-y-8"
              onPick={(bottom) => onUpdateOutfit({ bottom })}
            />
          )}

          {tab === 'shoes' && (
            <div>
              <div className="text-[11px] font-black text-stone-500 mb-1.5">Giày dép</div>
              <div className="grid grid-cols-5 gap-1.5">
                {SHOE_OPTIONS.map((id) => (
                  <AssetThumb
                    key={id}
                    id={id}
                    active={outfit.shoes === id}
                    zoomClass="scale-[2.8] -translate-y-12"
                    onClick={() => onUpdateOutfit({ shoes: id })}
                  />
                ))}
              </div>
            </div>
          )}

          {tab === 'face' && (
            <div className="space-y-3">
              <div>
                <div className="text-[11px] font-black text-stone-500 mb-1.5">Màu da (Base Body)</div>
                <div className="grid grid-cols-5 gap-1.5">
                  {BODY_OPTIONS.map((id) => (
                    <AssetThumb
                      key={id}
                      id={id}
                      active={outfit.body === id}
                      zoomClass="scale-110"
                      onClick={() => onUpdateOutfit({ body: id })}
                    />
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-black text-stone-500 mb-1.5">Màu mắt</div>
                <div className="grid grid-cols-5 gap-1.5">
                  {EYES_OPTIONS.map((id) => (
                    <AssetThumb
                      key={id}
                      id={id}
                      active={outfit.eyes === id}
                      zoomClass="scale-[3.2] translate-y-1"
                      onClick={() => onUpdateOutfit({ eyes: id })}
                    />
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-black text-stone-500 mb-1.5">Lông mi</div>
                <div className="grid grid-cols-5 gap-1.5">
                  {EYELASHES_OPTIONS.map((id) => (
                    <AssetThumb
                      key={id}
                      id={id}
                      active={outfit.eyelashes === id}
                      zoomClass="scale-[3.0] translate-y-2"
                      onClick={() => onUpdateOutfit({ eyelashes: id })}
                    />
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-black text-stone-500 mb-1.5">Lông mày</div>
                <div className="grid grid-cols-5 gap-1.5">
                  {EYEBROW_OPTIONS.map((id) => (
                    <AssetThumb
                      key={id}
                      id={id}
                      active={outfit.eyebrow === id}
                      zoomClass="scale-[3.0] translate-y-3"
                      onClick={() => onUpdateOutfit({ eyebrow: id })}
                    />
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-black text-stone-500 mb-1.5">Biểu cảm miệng</div>
                <div className="grid grid-cols-4 gap-1.5">
                  {MOUTH_OPTIONS.map((id) => (
                    <AssetThumb
                      key={id}
                      id={id}
                      active={outfit.mouth === id}
                      zoomClass="scale-[3.4]"
                      onClick={() => onUpdateOutfit({ mouth: id })}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="p-3 border-t border-stone-100 bg-white">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-rose-400 to-pink-500 text-white font-black text-sm shadow-sm active:scale-95 transition"
          >
            Xong! Mặc bộ này ✨
          </button>
        </div>
      </div>
    </div>
  );
};
