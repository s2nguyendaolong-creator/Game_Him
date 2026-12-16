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
import {
  FASHION_COLLECTIONS,
  FASHION_SHOP_ITEMS,
  type FashionCollectionId,
  type FashionShopItem,
} from '../data/fashionShopCatalog';
import { sound } from '../services/sound';
import { FashionChibiAvatar } from './ChibiSprites';

interface WardrobeModalProps {
  role: CharacterRole;
  displayName: string;
  outfit: AvatarOutfit;
  wallet: number;
  sharedFund: number;
  onUpdateOutfit: (partial: Partial<AvatarOutfit>) => void;
  onBuyFashion: (item: FashionShopItem, payFrom: 'wallet' | 'shared') => void;
  onClose: () => void;
}

type CategoryTab = 'shop' | 'hair' | 'top' | 'bottom' | 'shoes' | 'face';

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
  wallet,
  sharedFund,
  onUpdateOutfit,
  onBuyFashion,
  onClose,
}) => {
  const [tab, setTab] = useState<CategoryTab>('shop');
  const [collection, setCollection] = useState<FashionCollectionId>('home_couple');
  const [payFrom, setPayFrom] = useState<'wallet' | 'shared'>(() =>
    wallet >= 120000 ? 'wallet' : 'shared'
  );
  const [previewPatch, setPreviewPatch] = useState<Partial<AvatarOutfit>>({});

  const ownedSet = new Set(outfit.ownedItems || []);
  const previewOutfit: AvatarOutfit = { ...outfit, ...previewPatch };
  const shopItems = FASHION_SHOP_ITEMS.filter(
    (i) => i.collection === collection && (!i.onlyRole || i.onlyRole === role)
  );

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

        {/* Sân khấu xem trước Model PNG tách lớp + Trang phục chủ đề */}
        <div className="relative py-2 bg-gradient-to-b from-amber-50 via-rose-50/50 to-white flex flex-col items-center justify-center border-b border-amber-100">
          <FashionChibiAvatar role={role} outfit={previewOutfit} size={172} expression="joy" />
          <div className="flex items-center gap-2 text-[10px] font-extrabold text-stone-500 -mt-1">
            <span>Ví: {Math.round(wallet / 1000)}k</span>
            <span>•</span>
            <span>Quỹ chung: {Math.round(sharedFund / 1000)}k</span>
          </div>
        </div>

        {/* 6 Tabs danh mục (có Shop Thời Trang Chủ Đề 36 món!) */}
        <div className="grid grid-cols-6 gap-1 px-2.5 pt-2.5 pb-1 bg-white">
          {(
            [
              { id: 'shop', label: '🛍️ Shop' },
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
              onClick={() => {
                setTab(t.id);
                setPreviewPatch({});
              }}
              className={`py-1.5 rounded-xl text-[10.5px] font-black transition ${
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
          {tab === 'shop' && (
            <div className="space-y-2.5">
              {/* Chọn Bộ Sưu Tập & Ví thanh toán */}
              <div className="flex items-center justify-between gap-1.5 flex-wrap">
                <div className="flex gap-1">
                  {FASHION_COLLECTIONS.map((col) => (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() => {
                        setCollection(col.id);
                        setPreviewPatch({});
                      }}
                      className={`px-2 py-1 rounded-xl text-[10.5px] font-black transition ${
                        collection === col.id
                          ? 'bg-amber-400 text-amber-950 shadow-xs'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}
                    >
                      {col.emoji} {col.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setPayFrom(payFrom === 'wallet' ? 'shared' : 'wallet')}
                  className="px-2 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-black"
                >
                  Trả: {payFrom === 'wallet' ? 'Ví riêng' : 'Quỹ chung'}
                </button>
              </div>

              {/* Nút tháo nhanh trang phục chủ đề nếu đang mặc */}
              {(outfit.themeSet || outfit.hat || outfit.prop) && (
                <div className="flex gap-1.5 flex-wrap">
                  {outfit.themeSet && (
                    <button
                      type="button"
                      onClick={() => onUpdateOutfit({ themeSet: '' })}
                      className="px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 text-[10px] font-bold"
                    >
                      ✕ Tháo bộ chủ đề (về đồ cơ bản)
                    </button>
                  )}
                  {outfit.hat && (
                    <button
                      type="button"
                      onClick={() => onUpdateOutfit({ hat: '' })}
                      className="px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 text-[10px] font-bold"
                    >
                      ✕ Tháo mũ/bờm
                    </button>
                  )}
                  {outfit.prop && (
                    <button
                      type="button"
                      onClick={() => onUpdateOutfit({ prop: '' })}
                      className="px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 text-[10px] font-bold"
                    >
                      ✕ Tháo phụ kiện
                    </button>
                  )}
                </div>
              )}

              {/* Danh sách bộ Full-Set vẽ tay đồng bộ phong cách Adorable Home */}
              <div className="grid grid-cols-2 gap-2.5">
                {shopItems.map((item) => {
                  const isOwned = ownedSet.has(item.id);
                  const isEquipped = outfit[item.slot] === item.id;
                  const spriteSrc = item.sprites[role];
                  return (
                    <div
                      key={item.id}
                      onClick={() => setPreviewPatch({ [item.slot]: item.id })}
                      className={`p-2.5 rounded-2xl border-2 space-y-1.5 cursor-pointer transition flex flex-col justify-between ${
                        isEquipped
                          ? 'border-rose-400 bg-rose-50/70 shadow-xs'
                          : 'border-amber-100 bg-amber-50/30 hover:border-amber-300'
                      }`}
                    >
                      <div className="space-y-1">
                        {spriteSrc && (
                          <div className="h-28 w-full rounded-xl bg-white/90 border border-amber-100 flex items-center justify-center p-1 overflow-hidden">
                            <img
                              src={spriteSrc}
                              alt={item.name}
                              draggable={false}
                              className="h-full w-auto object-contain"
                            />
                          </div>
                        )}
                        <div className="text-[11px] font-black text-stone-800 leading-tight pt-0.5">
                          {item.emoji} {item.name}
                        </div>
                        <div className="text-[9.5px] font-bold text-stone-500 leading-tight">
                          {item.desc}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (isEquipped) {
                            sound.playPop();
                            onUpdateOutfit({ [item.slot]: '' });
                            setPreviewPatch({});
                          } else if (isOwned) {
                            sound.playPop();
                            onUpdateOutfit({ [item.slot]: item.id });
                            setPreviewPatch({});
                          } else {
                            onBuyFashion(item, payFrom);
                            setPreviewPatch({});
                          }
                        }}
                        className={`w-full py-1.5 rounded-xl text-[10.5px] font-black transition active:scale-95 ${
                          isEquipped
                            ? 'bg-rose-400 text-white'
                            : isOwned
                              ? 'bg-emerald-500 text-white'
                              : 'bg-amber-400 hover:bg-amber-500 text-amber-950'
                        }`}
                      >
                        {isEquipped
                          ? '✓ Đang mặc (Tháo)'
                          : isOwned
                            ? 'Mặc ngay'
                            : `Mua ${(item.price / 1000).toFixed(0)}k`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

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
