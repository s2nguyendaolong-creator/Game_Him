import React, { useId } from 'react';
import type { AvatarOutfit, CharacterRole } from '../../../shared/types';
import { assetUrl, DEFAULT_CLIENT_OUTFITS } from '../data/avatarItems';
import { getFullSetSpriteUrl } from '../data/fashionShopCatalog';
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

  const fullSetUrl = getFullSetSpriteUrl(role, o.themeSet);
  // Tỉ lệ khung PNG chuẩn của BASICSBODY (444 x 700 px)
  const width = Math.round(size * (fullSetUrl ? 0.72 : 444 / 700));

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
        className="absolute left-1/2 -translate-x-1/2 bottom-[3%] rounded-full bg-amber-900/20 blur-[1.5px]"
        style={{ width: '58%', height: '6%' }}
      />

      {fullSetUrl ? (
        /* Bộ trang phục Full-Set vẽ tay đồng bộ 100% phong cách Adorable Home */
        <img
          src={fullSetUrl}
          alt={o.themeSet}
          draggable={false}
          className="absolute inset-0 w-full h-full object-contain object-bottom drop-shadow-[0_2px_3px_rgba(92,69,56,0.16)]"
        />
      ) : (
        /* Model BASICSBODY 9 lớp tùy biến tự do */
        layers.map((layerId, idx) => (
          <img
            key={`${idx}-${layerId}`}
            src={assetUrl(layerId)}
            alt=""
            draggable={false}
            className="absolute inset-0 w-full h-full object-contain drop-shadow-[0_1px_1px_rgba(0,0,0,0.06)]"
          />
        ))
      )}

      {/* Biểu cảm cảm xúc nổi nhẹ bên cạnh nhân vật (không đè lệch lên nét vẽ khuôn mặt) */}
      {expression !== 'normal' && (
        <div
          className="absolute top-[10%] right-[4%] z-10 flex items-center gap-0.5 drop-shadow-xs"
          style={{ transform: facing === 'left' ? 'scaleX(-1)' : undefined }}
        >
          {expression === 'joy' && <span className="text-sm animate-bounce">💖✨</span>}
          {expression === 'tired' && <span className="text-sm animate-pulse">💦💨</span>}
          {expression === 'injured' && <span className="text-sm animate-pulse">🩹💧</span>}
        </div>
      )}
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
  if (accessory === 'noel') {
    return (
      <div
        className={`relative select-none pointer-events-none shrink-0 ${className}`}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          transform: facing === 'left' ? 'scaleX(-1)' : undefined,
        }}
      >
        <div
          className="absolute left-1/2 -translate-x-1/2 bottom-[3%] rounded-full bg-amber-900/20 blur-[1.5px]"
          style={{ width: '64%', height: '8%' }}
        />
        <img
          src="/assets/pets/him_noel.png"
          alt="Hĩm Noel"
          draggable={false}
          className="w-full h-full object-contain object-bottom drop-shadow-[0_2px_3px_rgba(92,69,56,0.18)]"
        />
        {mood === 'sleep' && (
          <span
            className="absolute -top-1 right-0 text-[10px] font-bold text-indigo-400 animate-pulse"
            style={{ transform: facing === 'left' ? 'scaleX(-1)' : undefined }}
          >
            Zzz
          </span>
        )}
      </div>
    );
  }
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
  if (accessory === 'noel') {
    return (
      <div
        className={`relative select-none pointer-events-none shrink-0 ${className}`}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          transform: facing === 'left' ? 'scaleX(-1)' : undefined,
        }}
      >
        <div
          className="absolute left-1/2 -translate-x-1/2 bottom-[3%] rounded-full bg-slate-900/20 blur-[1.5px]"
          style={{ width: '60%', height: '8%' }}
        />
        <img
          src="/assets/pets/xi_noel.png"
          alt="Xí Noel"
          draggable={false}
          className="w-full h-full object-contain object-bottom drop-shadow-[0_2px_3px_rgba(50,45,48,0.2)]"
        />
        {mood === 'sleep' && (
          <span
            className="absolute -top-1 right-0 text-[10px] font-bold text-indigo-400 animate-pulse"
            style={{ transform: facing === 'left' ? 'scaleX(-1)' : undefined }}
          >
            Zzz
          </span>
        )}
      </div>
    );
  }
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
