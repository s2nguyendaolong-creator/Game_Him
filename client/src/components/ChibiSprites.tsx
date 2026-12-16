import React, { useId } from 'react';
import type { AvatarOutfit, CharacterRole } from '../../../shared/types';
import { assetUrl, DEFAULT_CLIENT_OUTFITS } from '../data/avatarItems';
import { FASHION_ITEM_MAP } from '../data/fashionShopCatalog';
import type { PetAccessoryId } from '../services/petAccessories';

export type PetMood = 'idle' | 'happy' | 'sleep' | 'sick' | 'eat';
export type AvatarExpression = 'normal' | 'joy' | 'tired' | 'injured';

interface SpriteProps {
  size?: number;
  facing?: 'left' | 'right';
  className?: string;
}

interface PetSpriteProps extends SpriteProps {
  mood?: PetMood;
  accessory?: PetAccessoryId;
}

interface FashionChibiProps extends SpriteProps {
  role: CharacterRole;
  outfit?: AvatarOutfit;
  expression?: AvatarExpression;
}

/**
 * Model Chibi Thời Trang PNG tách lớp từ bộ BASICSBODY
 * Xếp chồng 9 lớp PNG đồng bộ tọa độ chuẩn pixel-perfect:
 * Body -> Shoes -> Bottom -> Top -> Eyes -> Eyelashes -> Eyebrow -> Mouth -> Hair
 */
export const FashionChibiAvatar: React.FC<FashionChibiProps> = ({
  role,
  outfit,
  size = 136,
  facing = 'right',
  className = '',
  expression = 'normal',
}) => {
  const fallback = DEFAULT_CLIENT_OUTFITS[role];
  const o: AvatarOutfit =
    outfit && outfit.body && outfit.body.startsWith('basics_')
      ? { ...fallback, ...outfit }
      : fallback;

  const layers = [
    o.body,
    o.shoes,
    o.bottom,
    o.top,
    o.eyes,
    o.eyelashes,
    o.eyebrow,
    o.mouth,
    o.hair,
  ];

  const themeItem = o.themeSet ? FASHION_ITEM_MAP[o.themeSet] : undefined;
  const hatItem = o.hat ? FASHION_ITEM_MAP[o.hat] : undefined;
  const propItem = o.prop ? FASHION_ITEM_MAP[o.prop] : undefined;
  const isLongDress =
    o.themeSet?.startsWith('fest_aodai') || o.themeSet === 'fest_beach_sundress';
  const isApron =
    o.themeSet?.includes('apron') || o.themeSet === 'job_farmer_overall';

  // Tỉ lệ khung PNG của BASICSBODY (~0.625 width/height)
  const width = Math.round(size * 0.64);

  return (
    <div
      className={`relative select-none pointer-events-none shrink-0 ${className}`}
      style={{
        width: `${width}px`,
        height: `${size}px`,
        transform: facing === 'left' ? 'scaleX(-1)' : undefined,
      }}
    >
      {/* Bóng nền nhẹ dưới chân */}
      <div
        className="absolute left-1/2 -translate-x-1/2 bottom-[4%] rounded-full bg-amber-900/20 blur-[1.5px]"
        style={{ width: '58%', height: '7%' }}
      />
      {layers.map((layerId, idx) => (
        <img
          key={`${idx}-${layerId}`}
          src={assetUrl(layerId)}
          alt=""
          draggable={false}
          className="absolute inset-0 w-full h-full object-contain drop-shadow-[0_1px_1px_rgba(0,0,0,0.06)]"
        />
      ))}

      {/* Lớp SVG mở rộng: Trang phục chủ đề + Biểu cảm khuôn mặt 4 trạng thái + Mũ + Phụ kiện */}
      <svg
        viewBox="0 0 100 156"
        className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
      >
        {/* 1. TRANG PHỤC CHỦ ĐỀ (Đồ đôi, Đồng phục nghề, Áo dài Tết, Noel, Đi biển) */}
        {themeItem && (
          <g>
            {/* Thân áo / váy / tạp dề */}
            <path
              d={
                isLongDress
                  ? 'M32,68 Q50,62 68,68 L74,126 Q50,132 26,126 Z'
                  : 'M31,68 Q50,63 69,68 L72,102 Q50,106 28,102 Z'
              }
              fill={themeItem.primaryColor}
              stroke="#5c4538"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {/* Dây tạp dề hoặc cổ áo cao (Áo dài / Noel / Shipper) */}
            {isApron ? (
              <g>
                <line x1="39" y1="62" x2="39" y2="74" stroke={themeItem.accentColor} strokeWidth="3" />
                <line x1="61" y1="62" x2="61" y2="74" stroke={themeItem.accentColor} strokeWidth="3" />
                <rect x="40" y="83" width="20" height="12" rx="3" fill={themeItem.accentColor} opacity="0.88" stroke="#5c4538" strokeWidth="1.2" />
              </g>
            ) : (
              <path
                d="M41,65 Q50,72 59,65"
                fill="none"
                stroke={themeItem.accentColor}
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            )}
            {/* Viền bông trắng Noel hoặc viền vàng Áo dài */}
            {o.themeSet === 'fest_santa_suit' && (
              <rect x="27" y="96" width="46" height="7" rx="3.5" fill="#ffffff" stroke="#5c4538" strokeWidth="1.2" />
            )}
            {o.themeSet?.startsWith('fest_aodai') && (
              <line x1="50" y1="70" x2="50" y2="127" stroke={themeItem.accentColor} strokeWidth="2.2" strokeDasharray="3 2" />
            )}
            {/* Họa tiết / biểu tượng trên ngực áo */}
            {themeItem.badge && (
              <text x="50" y="88" textAnchor="middle" fontSize="13">
                {themeItem.badge}
              </text>
            )}
          </g>
        )}

        {/* 2. BIỂU CẢM KHUÔN MẶT ĐỘNG (4 trạng thái: normal / joy / tired / injured) */}
        {expression === 'joy' && (
          <g>
            {/* Má hồng rạng rỡ + lấp lánh vui vẻ khi nhận tim / thắng KPI */}
            <ellipse cx="35" cy="48" rx="5.5" ry="3" fill="#fb7185" opacity="0.55" />
            <ellipse cx="65" cy="48" rx="5.5" ry="3" fill="#fb7185" opacity="0.55" />
            <text x="74" y="34" fontSize="12">✨</text>
            <text x="18" y="36" fontSize="10">💖</text>
          </g>
        )}
        {expression === 'tired' && (
          <g>
            {/* Mí mắt mệt mỏi + hơi thở dài khi năng lượng < 20% */}
            <rect x="33" y="38" width="13" height="5" rx="2" fill="#94a3b8" opacity="0.55" />
            <rect x="54" y="38" width="13" height="5" rx="2" fill="#94a3b8" opacity="0.55" />
            <path d="M72,30 L76,34 M76,30 L72,34" stroke="#60a5fa" strokeWidth="1.8" strokeLinecap="round" />
            <text x="73" y="45" fontSize="11">💨</text>
          </g>
        )}
        {expression === 'injured' && (
          <g>
            {/* Giọt mồ hôi trên thái dương + băng gạc chữ thập trên má khi bị thương */}
            <path d="M72,30 Q76,37 72,41 Q68,37 72,30 Z" fill="#38bdf8" stroke="#0284c7" strokeWidth="1.1" />
            <g transform="translate(34, 48) rotate(-14)">
              <rect x="-6" y="-2.8" width="12" height="5.6" rx="1.6" fill="#ffffff" stroke="#ef4444" strokeWidth="1.1" />
              <line x1="-2" y1="0" x2="2" y2="0" stroke="#ef4444" strokeWidth="1.2" />
              <line x1="0" y1="-1.8" x2="0" y2="1.8" stroke="#ef4444" strokeWidth="1.2" />
            </g>
          </g>
        )}

        {/* 3. MŨ / BỜM / KHĂN ĐÓNG (hat) */}
        {hatItem && (
          <g>
            {o.hat === 'hat_bear_ears' && (
              <g>
                <circle cx="30" cy="14" r="9" fill={hatItem.primaryColor} stroke="#5c4538" strokeWidth="2" />
                <circle cx="30" cy="14" r="4.5" fill={hatItem.accentColor} />
                <circle cx="70" cy="14" r="9" fill={hatItem.primaryColor} stroke="#5c4538" strokeWidth="2" />
                <circle cx="70" cy="14" r="4.5" fill={hatItem.accentColor} />
              </g>
            )}
            {o.hat === 'hat_bunny_ears' && (
              <g>
                <ellipse cx="36" cy="4" rx="5.5" ry="15" transform="rotate(-12 36 4)" fill="#ffffff" stroke="#5c4538" strokeWidth="1.8" />
                <ellipse cx="36" cy="4" rx="2.5" ry="10" transform="rotate(-12 36 4)" fill="#f9a8d4" />
                <ellipse cx="64" cy="4" rx="5.5" ry="15" transform="rotate(12 64 4)" fill="#ffffff" stroke="#5c4538" strokeWidth="1.8" />
                <ellipse cx="64" cy="4" rx="2.5" ry="10" transform="rotate(12 64 4)" fill="#f9a8d4" />
              </g>
            )}
            {o.hat === 'hat_sleep_mask' && (
              <rect x="29" y="18" width="42" height="11" rx="5.5" fill={hatItem.primaryColor} stroke="#5c4538" strokeWidth="1.8" />
            )}
            {(o.hat === 'hat_straw_farmer' || o.hat === 'hat_sun_hat') && (
              <g>
                <ellipse cx="50" cy="18" rx="34" ry="7" fill={hatItem.primaryColor} stroke="#5c4538" strokeWidth="1.8" />
                <path d="M32,17 Q50,-2 68,17 Z" fill={hatItem.primaryColor} stroke="#5c4538" strokeWidth="1.8" />
                <path d="M33,15 Q50,19 67,15" fill="none" stroke={hatItem.accentColor} strokeWidth="3.5" />
              </g>
            )}
            {o.hat === 'hat_shipper_helmet' && (
              <g>
                <path d="M24,24 Q50,-6 76,24 Z" fill={hatItem.primaryColor} stroke="#5c4538" strokeWidth="2" />
                <rect x="30" y="18" width="40" height="7" rx="3.5" fill="#e0f2fe" stroke="#5c4538" strokeWidth="1.4" opacity="0.85" />
              </g>
            )}
            {o.hat === 'hat_chef_toque' && (
              <path d="M32,18 C24,6 36,-4 50,0 C64,-4 76,6 68,18 Z" fill="#ffffff" stroke="#5c4538" strokeWidth="1.8" />
            )}
            {o.hat === 'hat_tet_khan' && (
              <g>
                <rect x="28" y="8" width="44" height="12" rx="6" fill={hatItem.primaryColor} stroke="#5c4538" strokeWidth="1.8" />
                <line x1="30" y1="14" x2="70" y2="14" stroke={hatItem.accentColor} strokeWidth="2.4" />
              </g>
            )}
            {o.hat === 'hat_santa' && (
              <g>
                <path d="M27,20 Q48,-10 76,12 L68,20 Z" fill="#dc2626" stroke="#5c4538" strokeWidth="1.8" />
                <rect x="26" y="17" width="48" height="7" rx="3.5" fill="#ffffff" stroke="#5c4538" strokeWidth="1.4" />
                <circle cx="77" cy="13" r="5" fill="#ffffff" stroke="#5c4538" strokeWidth="1.4" />
              </g>
            )}
          </g>
        )}

        {/* 4. PHỤ KIỆN KÈM THEO (Kính râm, Bó hoa, Gấu bông Hĩm) */}
        {propItem && (
          <g>
            {o.prop === 'prop_sunglasses' && (
              <g>
                <rect x="31" y="38" width="16" height="10" rx="4" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.6" />
                <rect x="53" y="38" width="16" height="10" rx="4" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.6" />
                <line x1="47" y1="42" x2="53" y2="42" stroke="#38bdf8" strokeWidth="2" />
              </g>
            )}
            {o.prop === 'prop_flower_bouquet' && (
              <text x="78" y="96" fontSize="20">💐</text>
            )}
            {o.prop === 'prop_plush_corgi' && (
              <text x="76" y="98" fontSize="18">🧸</text>
            )}
          </g>
        )}
      </svg>
    </div>
  );
};

export const MaleChibi: React.FC<SpriteProps & { outfit?: AvatarOutfit; expression?: AvatarExpression }> = ({
  size = 136,
  facing = 'right',
  className = '',
  outfit,
  expression = 'normal',
}) => (
  <FashionChibiAvatar
    role="male"
    outfit={outfit}
    size={size}
    facing={facing}
    className={className}
    expression={expression}
  />
);

export const FemaleChibi: React.FC<SpriteProps & { outfit?: AvatarOutfit; expression?: AvatarExpression }> = ({
  size = 136,
  facing = 'left',
  className = '',
  outfit,
  expression = 'normal',
}) => (
  <FashionChibiAvatar
    role="female"
    outfit={outfit}
    size={size}
    facing={facing}
    className={className}
    expression={expression}
  />
);

/**
 * Hĩm (Corgi) - Thiết kế sát ảnh CorgiDog.jpg
 */
export const HimCorgiSprite: React.FC<PetSpriteProps> = ({
  size = 72,
  facing = 'right',
  className = '',
  mood = 'idle',
  accessory = 'none',
}) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 150 145"
      className={`drop-shadow-sm select-none ${className}`}
      style={{ transform: facing === 'left' ? 'scaleX(-1)' : undefined }}
    >
      <defs>
        <linearGradient id={`corgi-fur-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f6ab5c" />
          <stop offset="100%" stopColor="#d97736" />
        </linearGradient>
        <linearGradient id={`corgi-ear-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#42231b" />
          <stop offset="45%" stopColor="#a85b35" />
          <stop offset="100%" stopColor="#d97b43" />
        </linearGradient>
        <radialGradient id={`corgi-eye-${uid}`} cx="45%" cy="40%" r="58%">
          <stop offset="0%" stopColor="#240f0a" />
          <stop offset="65%" stopColor="#4c190d" />
          <stop offset="100%" stopColor="#d95d2b" />
        </radialGradient>
      </defs>

      <ellipse cx="72" cy="131" rx="50" ry="8" fill="#a87c6c" opacity="0.45" />

      <g className="animate-tail-wag">
        <path
          d="M107 104 C124 98, 134 86, 129 69 C139 78, 141 96, 131 112 C125 121, 114 122, 106 118 Z"
          fill="#fdf2ea"
          stroke="#4a281f"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path d="M111 112 C122 108, 129 98, 131 86" stroke="#d4b5a6" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.6" />
      </g>

      <path
        d="M32 95 C24 108, 28 124, 42 128 L106 128 C118 122, 120 105, 112 94 Z"
        fill="#8c5342"
        stroke="#4a281f"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <ellipse cx="111" cy="124" rx="11" ry="6.5" fill="#fdf2ea" stroke="#4a281f" strokeWidth="2.2" />

      <path
        d="M36 69 C18 52, 15 26, 26 14 C41 11, 56 26, 62 43 Z"
        fill={`url(#corgi-ear-${uid})`}
        stroke="#4a281f"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path d="M35 61 C25 48, 25 32, 33 23 C43 24, 52 35, 55 47 Z" fill="#f8d4b4" />
      <path d="M40 58 C34 49, 34 39, 40 35 C46 37, 50 45, 51 53 Z" fill="#f07e70" />

      <path
        d="M108 69 C126 52, 129 26, 118 14 C103 11, 88 26, 82 43 Z"
        fill={`url(#corgi-ear-${uid})`}
        stroke="#4a281f"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path d="M109 61 C119 48, 119 32, 111 23 C101 24, 92 35, 89 47 Z" fill="#f8d4b4" />
      <path d="M104 58 C110 49, 110 39, 104 35 C98 37, 94 45, 93 53 Z" fill="#f07e70" />

      <path
        d="M33 93 C35 114, 53 127, 72 130 C91 127, 109 114, 111 93 Z"
        fill="#f7e3d4"
        stroke="#4a281f"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />

      <path
        d="M34 64 C34 40, 52 33, 72 33 C92 33, 110 40, 110 64 L117 70 L111 78 L116 88 C105 103, 90 107, 72 108 C54 107, 39 103, 28 88 L33 78 L27 70 Z"
        fill={`url(#corgi-fur-${uid})`}
        stroke="#4a281f"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      <path
        d="M61 34 C66 47, 67 57, 65 66 C53 69, 41 72, 29 79 L33 88 C43 102, 57 107, 72 108 C87 107, 101 102, 111 88 L115 79 C103 72, 91 69, 79 66 C77 57, 78 47, 83 34 C76 33, 68 33, 61 34 Z"
        fill="#fff8f2"
      />

      <ellipse cx="57" cy="54" rx="4.6" ry="3.6" fill="#fff8f2" transform="rotate(-18 57 54)" />
      <ellipse cx="87" cy="54" rx="4.6" ry="3.6" fill="#fff8f2" transform="rotate(18 87 54)" />

      {mood === 'sleep' ? (
        <g>
          <path d="M46 70 Q54 76 62 70" stroke="#4a281f" strokeWidth="2.8" fill="none" strokeLinecap="round" />
          <path d="M82 70 Q90 76 98 70" stroke="#4a281f" strokeWidth="2.8" fill="none" strokeLinecap="round" />
        </g>
      ) : mood === 'happy' ? (
        <g>
          <path d="M46 72 Q54 62 62 72" stroke="#4a281f" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M82 72 Q90 62 98 72" stroke="#4a281f" strokeWidth="3" fill="none" strokeLinecap="round" />
          <ellipse cx="42" cy="80" rx="6" ry="3.5" fill="#fda4af" opacity="0.7" />
          <ellipse cx="102" cy="80" rx="6" ry="3.5" fill="#fda4af" opacity="0.7" />
        </g>
      ) : (
        <g>
          <circle cx="54" cy="69" r="9.5" fill={`url(#corgi-eye-${uid})`} stroke="#2b120c" strokeWidth="1.6" />
          <circle cx="90" cy="69" r="9.5" fill={`url(#corgi-eye-${uid})`} stroke="#2b120c" strokeWidth="1.6" />
          <circle cx="51" cy="65.5" r="3" fill="#ffffff" />
          <circle cx="87" cy="65.5" r="3" fill="#ffffff" />
          <circle cx="57" cy="73" r="1.4" fill="#ffffff" opacity="0.9" />
          <circle cx="93" cy="73" r="1.4" fill="#ffffff" opacity="0.9" />
          {mood === 'sick' && (
            <g>
              <line x1="45" y1="58" x2="62" y2="62" stroke="#4a281f" strokeWidth="2.4" strokeLinecap="round" />
              <line x1="99" y1="58" x2="82" y2="62" stroke="#4a281f" strokeWidth="2.4" strokeLinecap="round" />
            </g>
          )}
        </g>
      )}

      <ellipse cx="72" cy="77" rx="7.2" ry="5.2" fill="#3a2019" />
      <ellipse cx="70" cy="75.2" rx="2.3" ry="1.3" fill="#ffffff" opacity="0.45" />

      {mood === 'sick' ? (
        <g>
          <path d="M62 90 Q72 84 82 90" stroke="#4a281f" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <line x1="78" y1="88" x2="98" y2="82" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
          <line x1="78" y1="88" x2="98" y2="82" stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      ) : (
        <g>
          <path d="M58 85 Q65 92 72 86 Q79 92 86 85" stroke="#4a281f" strokeWidth="2.3" fill="none" strokeLinecap="round" />
          <path d="M66 88 C66 98, 78 98, 78 88 Z" fill="#f0727a" stroke="#4a281f" strokeWidth="1.8" />
          <path d="M72 88 L72 93" stroke="#b93e49" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      )}

      {/* Phụ kiện thời trang cho Hĩm */}
      {accessory === 'bell' && (
        <g>
          <path d="M46 105 Q72 115 98 105" stroke="#ef4444" strokeWidth="5.5" fill="none" strokeLinecap="round" />
          <circle cx="72" cy="113" r="6.5" fill="#fbbf24" stroke="#78350f" strokeWidth="1.8" />
          <circle cx="72" cy="114.5" r="1.8" fill="#78350f" />
        </g>
      )}
      {accessory === 'scarf' && (
        <g>
          <path d="M44 103 Q72 116 100 103" stroke="#dc2626" strokeWidth="9" fill="none" strokeLinecap="round" />
          <path d="M82 108 L92 126 L80 128 L74 111 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.6" />
        </g>
      )}
      {accessory === 'bow' && (
        <g transform="translate(88, 22) rotate(18)">
          <ellipse cx="-8" cy="0" rx="8" ry="5.5" fill="#f472b6" stroke="#831843" strokeWidth="1.5" />
          <ellipse cx="8" cy="0" rx="8" ry="5.5" fill="#f472b6" stroke="#831843" strokeWidth="1.5" />
          <circle cx="0" cy="0" r="3.6" fill="#fbcfe8" stroke="#831843" strokeWidth="1.4" />
        </g>
      )}
      {accessory === 'crown' && (
        <path
          d="M55 34 L59 17 L68 26 L72 14 L76 26 L85 17 L89 34 Z"
          fill="#facc15"
          stroke="#854d0e"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}

      <ellipse cx="49" cy="126" rx="13" ry="7.5" fill="#fff5ec" stroke="#4a281f" strokeWidth="2.4" />
      <ellipse cx="95" cy="126" rx="13" ry="7.5" fill="#fff5ec" stroke="#4a281f" strokeWidth="2.4" />

      {mood === 'sleep' ? (
        <text x="114" y="42" fontSize="16" fontWeight="900" fill="#6366f1">Zzz</text>
      ) : (
        <>
          <path d="M126 62 L128 57 L130 62 L135 64 L130 66 L128 71 L126 66 L121 64 Z" fill="#f59e0b" />
          <path d="M137 61 L138.2 58 L139.4 61 L142 62 L139.4 63 L138.2 66 L137 63 L134 62 Z" fill="#fbbf24" />
        </>
      )}
    </svg>
  );
};

/**
 * Xí (Poodle Teacup màu đen xám)
 */
export const XiPoodleSprite: React.FC<PetSpriteProps> = ({
  size = 66,
  facing = 'left',
  className = '',
  mood = 'idle',
  accessory = 'none',
}) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 150 158"
      className={`drop-shadow-sm select-none ${className}`}
      style={{ transform: facing === 'left' ? 'scaleX(-1)' : undefined }}
    >
      <defs>
        <radialGradient id={`poodle-afro-${uid}`} cx="50%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#525866" />
          <stop offset="65%" stopColor="#323640" />
          <stop offset="100%" stopColor="#1e2026" />
        </radialGradient>
        <linearGradient id={`poodle-face-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4b515e" />
          <stop offset="100%" stopColor="#2e323b" />
        </linearGradient>
      </defs>

      <ellipse cx="75" cy="144" rx="44" ry="7" fill="#64748b" opacity="0.4" />

      <path
        d="M42 114 C33 116, 30 130, 38 139 L53 139 L53 116 Z"
        fill="#353944"
        stroke="#111318"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      <path
        d="M108 114 C117 116, 120 130, 112 139 L97 139 L97 116 Z"
        fill="#353944"
        stroke="#111318"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />

      <path
        d="M49 91 Q75 86 101 91 L109 124 L95 129 L93 114 L94 139 L56 139 L57 114 L55 129 L41 124 Z"
        fill="#334155"
        stroke="#111318"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path d="M54 88 Q75 97 96 88 Q92 98 75 99 Q58 98 54 88 Z" fill="#1e293b" stroke="#111318" strokeWidth="2" />
      <rect x="61" y="102" width="28" height="21" rx="3" fill="#f1f5f9" stroke="#111318" strokeWidth="1.5" />
      <path d="M62 107 H88 M62 112 H88 M62 117 H88" stroke="#475569" strokeWidth="2" />
      <line x1="75" y1="96" x2="75" y2="139" stroke="#e2e8f0" strokeWidth="3.2" />
      <line x1="75" y1="96" x2="75" y2="139" stroke="#111318" strokeWidth="1.2" />
      <circle cx="75" cy="98" r="2.6" fill="#ffffff" stroke="#111318" strokeWidth="1.3" />
      <path d="M41 120 L55 124 L54 129 L40 125 Z" fill="#64748b" stroke="#111318" strokeWidth="1.8" />
      <path d="M109 120 L95 124 L96 129 L110 125 Z" fill="#64748b" stroke="#111318" strokeWidth="1.8" />

      <path
        d="M46 126 C44 134, 46 143, 56 143 C64 143, 68 139, 67 129 Z"
        fill="#3f4450"
        stroke="#111318"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      <path
        d="M104 126 C106 134, 104 143, 94 143 C86 143, 82 139, 83 129 Z"
        fill="#3f4450"
        stroke="#111318"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      <path d="M52 142 V137 M59 142 V137 M91 142 V137 M98 142 V137" stroke="#111318" strokeWidth="1.8" strokeLinecap="round" />

      <path
        d="M35 84 C20 82, 16 67, 25 56 C19 44, 28 30, 41 29 C46 17, 62 12, 75 16 C88 12, 104 17, 109 29 C122 30, 131 44, 125 56 C134 67, 130 82, 115 84 C112 91, 102 93, 95 87 L55 87 C48 93, 38 91, 35 84 Z"
        fill={`url(#poodle-afro-${uid})`}
        stroke="#111318"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M44 35 Q50 29 56 35 M68 28 Q75 23 82 29 M93 36 Q100 31 104 38 M32 58 Q37 52 40 60 M112 58 Q117 52 120 60"
        stroke="#94a3b8"
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
        opacity="0.55"
      />

      <path
        d="M49 58 C49 48, 101 48, 101 58 C103 74, 96 89, 75 90 C54 89, 47 74, 49 58 Z"
        fill={`url(#poodle-face-${uid})`}
        stroke="#111318"
        strokeWidth="2.3"
      />

      {mood === 'sleep' ? (
        <g>
          <path d="M56 66 Q62 71 68 66" stroke="#f8fafc" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <path d="M82 66 Q88 71 94 66" stroke="#f8fafc" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </g>
      ) : mood === 'happy' ? (
        <g>
          <path d="M56 67 Q62 59 68 67" stroke="#f8fafc" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <path d="M82 67 Q88 59 94 67" stroke="#f8fafc" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <ellipse cx="55" cy="74" rx="5" ry="3" fill="#fda4af" opacity="0.65" />
          <ellipse cx="95" cy="74" rx="5" ry="3" fill="#fda4af" opacity="0.65" />
        </g>
      ) : (
        <g>
          <circle cx="62" cy="65" r="5.6" fill="#09090b" />
          <circle cx="88" cy="65" r="5.6" fill="#09090b" />
          <circle cx="60.3" cy="62.8" r="2" fill="#ffffff" />
          <circle cx="86.3" cy="62.8" r="2" fill="#ffffff" />
          <circle cx="63.6" cy="67.2" r="0.9" fill="#ffffff" opacity="0.8" />
          <circle cx="89.6" cy="67.2" r="0.9" fill="#ffffff" opacity="0.8" />
        </g>
      )}

      <ellipse cx="75" cy="75" rx="6" ry="4.4" fill="#09090b" />
      <ellipse cx="73.5" cy="73.5" rx="2" ry="1.1" fill="#ffffff" opacity="0.45" />
      {mood === 'sick' ? (
        <g>
          <path d="M68 84 Q75 80 82 84" stroke="#cbd5e1" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          <line x1="80" y1="82" x2="100" y2="76" stroke="#ffffff" strokeWidth="3.6" strokeLinecap="round" />
          <line x1="80" y1="82" x2="100" y2="76" stroke="#ef4444" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      ) : (
        <path d="M75 79 V83 M70 84 Q75 81 80 84" stroke="#cbd5e1" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      )}

      {/* Phụ kiện thời trang cho Xí */}
      {accessory === 'bell' && (
        <g>
          <path d="M54 91 Q75 100 96 91" stroke="#f59e0b" strokeWidth="4.5" fill="none" strokeLinecap="round" />
          <circle cx="75" cy="99" r="5.5" fill="#fde047" stroke="#78350f" strokeWidth="1.6" />
        </g>
      )}
      {accessory === 'scarf' && (
        <g>
          <path d="M52 90 Q75 101 98 90" stroke="#e11d48" strokeWidth="7.5" fill="none" strokeLinecap="round" />
          <path d="M84 95 L93 112 L83 114 L77 98 Z" fill="#f43f5e" stroke="#881337" strokeWidth="1.4" />
        </g>
      )}
      {accessory === 'bow' && (
        <g transform="translate(97, 24) rotate(20)">
          <ellipse cx="-8" cy="0" rx="8" ry="5.5" fill="#f472b6" stroke="#831843" strokeWidth="1.5" />
          <ellipse cx="8" cy="0" rx="8" ry="5.5" fill="#f472b6" stroke="#831843" strokeWidth="1.5" />
          <circle cx="0" cy="0" r="3.6" fill="#fbcfe8" stroke="#831843" strokeWidth="1.4" />
        </g>
      )}
      {accessory === 'crown' && (
        <path
          d="M60 18 L63 4 L71 12 L75 2 L79 12 L87 4 L90 18 Z"
          fill="#facc15"
          stroke="#854d0e"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      )}
      {mood === 'sleep' && (
        <text x="112" y="34" fontSize="15" fontWeight="900" fill="#818cf8">Zzz</text>
      )}

      <g>
        <rect
          x="47"
          y="55"
          width="25"
          height="19"
          rx="7"
          fill="#e2e8f0"
          fillOpacity="0.22"
          stroke="#d98a36"
          strokeWidth="3.2"
        />
        <rect
          x="78"
          y="55"
          width="25"
          height="19"
          rx="7"
          fill="#e2e8f0"
          fillOpacity="0.22"
          stroke="#d98a36"
          strokeWidth="3.2"
        />
        <path d="M72 62 Q75 60 78 62" stroke="#d98a36" strokeWidth="3.2" fill="none" />
        <rect x="47" y="55" width="25" height="19" rx="7" fill="none" stroke="#111318" strokeWidth="1.2" />
        <rect x="78" y="55" width="25" height="19" rx="7" fill="none" stroke="#111318" strokeWidth="1.2" />
      </g>
    </svg>
  );
};
