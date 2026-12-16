import React from 'react';

interface AdorableFurnitureSpriteProps {
  furnitureId: string;
  size?: number;
}

/**
 * 14 món đồ nội thất vẽ tay đồng bộ 100% phong cách Adorable Home
 * - Viền nâu ấm (#7c6254), tông màu pastel mềm mại, bóng đổ sàn 2.5D
 * - Tỉ lệ kích thước cân đối với nhân vật Nam/Nữ (106px) và Hĩm/Xí (60px)!
 */
export const AdorableFurnitureSprite: React.FC<AdorableFurnitureSpriteProps> = ({
  furnitureId,
  size = 86,
}) => {
  const stroke = '#7c6254';

  const renderGraphic = () => {
    switch (furnitureId) {
      case 'fiddle_plant':
        return (
          <g>
            <ellipse cx="60" cy="110" rx="28" ry="8" fill="#b89572" opacity="0.38" />
            <path d="M40,76 L80,76 L74,108 Q60,113 46,108 Z" fill="#d98a6c" stroke={stroke} strokeWidth="2.4" />
            <rect x="36" y="70" width="48" height="9" rx="4" fill="#e59d81" stroke={stroke} strokeWidth="2.2" />
            <line x1="60" y1="70" x2="60" y2="30" stroke="#7d5c43" strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="42" cy="48" rx="18" ry="11" transform="rotate(-24 42 48)" fill="#7fb37c" stroke={stroke} strokeWidth="2.2" />
            <ellipse cx="78" cy="46" rx="18" ry="11" transform="rotate(22 78 46)" fill="#95c791" stroke={stroke} strokeWidth="2.2" />
            <ellipse cx="48" cy="28" rx="16" ry="10" transform="rotate(-14 48 28)" fill="#6fa36c" stroke={stroke} strokeWidth="2.2" />
            <ellipse cx="73" cy="26" rx="16" ry="10" transform="rotate(18 73 26)" fill="#88bf83" stroke={stroke} strokeWidth="2.2" />
            <ellipse cx="60" cy="18" rx="14" ry="9" fill="#9bd097" stroke={stroke} strokeWidth="2.2" />
          </g>
        );

      case 'plush_rug':
        return (
          <g>
            <ellipse cx="60" cy="86" rx="54" ry="25" fill="#fde4e8" stroke={stroke} strokeWidth="2.4" />
            <ellipse cx="60" cy="86" rx="44" ry="19" fill="#fff5f7" stroke="#f4a8b8" strokeWidth="2.4" strokeDasharray="7 5" />
            <ellipse cx="60" cy="86" rx="26" ry="11" fill="#fde9ee" />
            <circle cx="46" cy="85" r="3" fill="#f497a9" />
            <circle cx="74" cy="85" r="3" fill="#f497a9" />
          </g>
        );

      case 'cozy_lamp':
        return (
          <g>
            <ellipse cx="60" cy="110" rx="24" ry="7" fill="#b89572" opacity="0.38" />
            <circle cx="60" cy="36" r="34" fill="#fef08a" opacity="0.28" />
            <ellipse cx="60" cy="108" rx="17" ry="6" fill="#d9b289" stroke={stroke} strokeWidth="2.2" />
            <line x1="60" y1="106" x2="60" y2="42" stroke="#9b785d" strokeWidth="5" strokeLinecap="round" />
            <path d="M36,48 L47,16 L73,16 L84,48 Q60,55 36,48 Z" fill="#fff1b8" stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
            <line x1="52" y1="48" x2="52" y2="57" stroke="#e07a5f" strokeWidth="2" />
            <circle cx="52" cy="59" r="3" fill="#e07a5f" />
          </g>
        );

      case 'full_mirror':
        return (
          <g>
            <ellipse cx="60" cy="112" rx="26" ry="7" fill="#b89572" opacity="0.38" />
            <line x1="44" y1="106" x2="40" y2="112" stroke="#9b785d" strokeWidth="4.5" strokeLinecap="round" />
            <line x1="76" y1="106" x2="80" y2="112" stroke="#9b785d" strokeWidth="4.5" strokeLinecap="round" />
            <rect x="34" y="10" width="52" height="98" rx="24" fill="#d9b289" stroke={stroke} strokeWidth="2.6" />
            <rect x="41" y="17" width="38" height="84" rx="18" fill="#e0f4fb" stroke={stroke} strokeWidth="1.8" />
            <line x1="47" y1="42" x2="68" y2="24" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
            <line x1="50" y1="54" x2="62" y2="44" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
          </g>
        );

      case 'tea_table':
        return (
          <g>
            <ellipse cx="60" cy="102" rx="46" ry="15" fill="#b89572" opacity="0.35" />
            <line x1="30" y1="78" x2="26" y2="102" stroke="#9b785d" strokeWidth="5.5" strokeLinecap="round" />
            <line x1="90" y1="78" x2="94" y2="102" stroke="#9b785d" strokeWidth="5.5" strokeLinecap="round" />
            <rect x="16" y="64" width="88" height="20" rx="8" fill="#e8c396" stroke={stroke} strokeWidth="2.4" />
            <rect x="20" y="60" width="80" height="10" rx="5" fill="#f5d9b6" stroke={stroke} strokeWidth="2" />
            {/* Ấm trà xanh & 2 tách trà */}
            <ellipse cx="52" cy="54" rx="12" ry="9" fill="#a9c5a0" stroke={stroke} strokeWidth="2" />
            <path d="M64,53 Q71,50 68,58" fill="none" stroke={stroke} strokeWidth="2.2" />
            <rect x="74" y="54" width="10" height="9" rx="3" fill="#fffaf0" stroke={stroke} strokeWidth="1.8" />
            <rect x="30" y="55" width="9" height="8" rx="3" fill="#fffaf0" stroke={stroke} strokeWidth="1.8" />
          </g>
        );

      case 'bookshelf':
        return (
          <g>
            <ellipse cx="60" cy="112" rx="44" ry="8" fill="#b89572" opacity="0.38" />
            <rect x="18" y="16" width="84" height="94" rx="8" fill="#d9b289" stroke={stroke} strokeWidth="2.6" />
            <rect x="24" y="24" width="72" height="24" rx="3" fill="#fff6e8" stroke={stroke} strokeWidth="1.6" />
            <rect x="24" y="54" width="72" height="24" rx="3" fill="#fff6e8" stroke={stroke} strokeWidth="1.6" />
            <rect x="24" y="84" width="72" height="20" rx="3" fill="#f3dfc5" stroke={stroke} strokeWidth="1.6" />
            {/* Sách pastel */}
            <rect x="28" y="28" width="9" height="20" rx="1.5" fill="#9bc4cb" stroke={stroke} strokeWidth="1.4" />
            <rect x="38" y="30" width="9" height="18" rx="1.5" fill="#f4bfc7" stroke={stroke} strokeWidth="1.4" />
            <rect x="48" y="27" width="10" height="21" rx="1.5" fill="#fae09e" stroke={stroke} strokeWidth="1.4" />
            <circle cx="80" cy="40" r="7" fill="#88bf83" stroke={stroke} strokeWidth="1.4" />
            <rect x="54" y="58" width="9" height="20" rx="1.5" fill="#a9c5a0" stroke={stroke} strokeWidth="1.4" />
            <rect x="64" y="60" width="9" height="18" rx="1.5" fill="#e8a598" stroke={stroke} strokeWidth="1.4" />
            <rect x="74" y="57" width="10" height="21" rx="1.5" fill="#c4b5fd" stroke={stroke} strokeWidth="1.4" />
          </g>
        );

      case 'rattan_chair':
        return (
          <g>
            <ellipse cx="60" cy="108" rx="36" ry="10" fill="#b89572" opacity="0.38" />
            <line x1="36" y1="88" x2="30" y2="108" stroke="#9b785d" strokeWidth="5" strokeLinecap="round" />
            <line x1="84" y1="88" x2="90" y2="108" stroke="#9b785d" strokeWidth="5" strokeLinecap="round" />
            <path d="M24,62 C22,22 98,22 96,62 C94,88 80,94 60,94 C40,94 26,88 24,62 Z" fill="#e5be8a" stroke={stroke} strokeWidth="2.6" />
            <ellipse cx="60" cy="70" rx="28" ry="18" fill="#fffaf0" stroke={stroke} strokeWidth="2.2" />
            <rect x="46" y="48" width="28" height="20" rx="8" fill="#f4bfc7" stroke={stroke} strokeWidth="1.8" />
          </g>
        );

      case 'tatami_mat':
        return (
          <g>
            <polygon points="10,88 32,62 110,62 88,88" fill="#d9dfb8" stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
            <polygon points="10,88 88,88 88,95 10,95" fill="#8ca67c" stroke={stroke} strokeWidth="2" />
            <ellipse cx="44" cy="74" rx="15" ry="7" fill="#f4bfc7" stroke={stroke} strokeWidth="2" />
            <ellipse cx="76" cy="74" rx="15" ry="7" fill="#9bc4cb" stroke={stroke} strokeWidth="2" />
          </g>
        );

      case 'cat_tree':
        return (
          <g>
            <ellipse cx="60" cy="112" rx="40" ry="9" fill="#b89572" opacity="0.38" />
            <rect x="22" y="96" width="76" height="14" rx="6" fill="#e6c49f" stroke={stroke} strokeWidth="2.4" />
            <rect x="34" y="48" width="12" height="50" rx="4" fill="#d4a373" stroke={stroke} strokeWidth="2.2" />
            <rect x="74" y="64" width="12" height="34" rx="4" fill="#d4a373" stroke={stroke} strokeWidth="2.2" />
            <rect x="22" y="38" width="46" height="14" rx="6" fill="#fae09e" stroke={stroke} strokeWidth="2.2" />
            <rect x="58" y="54" width="42" height="13" rx="6" fill="#f4bfc7" stroke={stroke} strokeWidth="2.2" />
            <circle cx="44" cy="28" r="9" fill="#fffaf0" stroke={stroke} strokeWidth="2" />
            <text x="44" y="32" textAnchor="middle" fontSize="11">🐾</text>
          </g>
        );

      case 'pet_house_vip':
        return (
          <g>
            <ellipse cx="60" cy="110" rx="46" ry="10" fill="#b89572" opacity="0.38" />
            <path d="M14,56 L60,18 L106,56 Z" fill="#e8a598" stroke={stroke} strokeWidth="2.6" strokeLinejoin="round" />
            <rect x="22" y="56" width="76" height="54" rx="7" fill="#fff6e8" stroke={stroke} strokeWidth="2.4" />
            <path d="M44,110 L44,78 A16,16 0 0 1 76,78 L76,110 Z" fill="#8f6c56" stroke={stroke} strokeWidth="2.2" />
            <circle cx="60" cy="40" r="8" fill="#fae09e" stroke={stroke} strokeWidth="1.8" />
            <text x="60" y="44" textAnchor="middle" fontSize="10">👑</text>
          </g>
        );

      case 'auto_feeder':
        return (
          <g>
            <ellipse cx="60" cy="106" rx="42" ry="10" fill="#b89572" opacity="0.35" />
            <rect x="20" y="76" width="80" height="28" rx="10" fill="#fffaf2" stroke={stroke} strokeWidth="2.4" />
            <rect x="66" y="42" width="24" height="38" rx="10" fill="#d4eff7" stroke={stroke} strokeWidth="2.2" />
            <ellipse cx="42" cy="84" rx="14" ry="7" fill="#d97736" stroke={stroke} strokeWidth="2" />
            <ellipse cx="78" cy="84" rx="14" ry="7" fill="#7dd3fc" stroke={stroke} strokeWidth="2" />
          </g>
        );

      case 'music_box':
        return (
          <g>
            <ellipse cx="60" cy="112" rx="38" ry="8" fill="#b89572" opacity="0.38" />
            <rect x="24" y="64" width="72" height="44" rx="8" fill="#c68b59" stroke={stroke} strokeWidth="2.4" />
            <line x1="34" y1="108" x2="32" y2="114" stroke="#7c563a" strokeWidth="5" strokeLinecap="round" />
            <line x1="86" y1="108" x2="88" y2="114" stroke="#7c563a" strokeWidth="5" strokeLinecap="round" />
            <ellipse cx="52" cy="62" rx="22" ry="7" fill="#334155" stroke={stroke} strokeWidth="2" />
            <circle cx="52" cy="62" r="5" fill="#f43f5e" />
            <path d="M76,62 L76,40 L94,24 C104,32 104,46 92,50 L76,46 Z" fill="#facc15" stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
          </g>
        );

      case 'mini_xmas_tree':
        return (
          <g>
            <ellipse cx="60" cy="112" rx="34" ry="8" fill="#b89572" opacity="0.38" />
            <rect x="52" y="96" width="16" height="16" rx="3" fill="#8f6c56" stroke={stroke} strokeWidth="2" />
            <polygon points="60,48 20,98 100,98" fill="#5b9a68" stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
            <polygon points="60,30 28,74 92,74" fill="#6fb07b" stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
            <polygon points="60,14 38,52 82,52" fill="#82c48e" stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
            <circle cx="60" cy="14" r="7" fill="#fde047" stroke="#d97706" strokeWidth="1.8" />
            <circle cx="48" cy="46" r="4" fill="#f43f5e" />
            <circle cx="72" cy="60" r="4" fill="#fde047" />
            <circle cx="44" cy="80" r="4.5" fill="#38bdf8" />
            <circle cx="74" cy="86" r="4.5" fill="#f43f5e" />
          </g>
        );

      case 'peach_blossom':
        return (
          <g>
            <ellipse cx="60" cy="112" rx="30" ry="8" fill="#b89572" opacity="0.38" />
            <path d="M40,80 L80,80 L74,110 Q60,114 46,110 Z" fill="#dc2626" stroke={stroke} strokeWidth="2.4" />
            <path d="M60,80 Q56,56 40,36 M60,72 Q72,54 84,34 M60,64 Q60,40 64,20" fill="none" stroke="#7c563a" strokeWidth="4.5" strokeLinecap="round" />
            {[
              [40, 36], [32, 46], [50, 28], [64, 20], [76, 28], [84, 34], [72, 46], [52, 48],
            ].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="7.5" fill={i % 2 === 0 ? '#f9a8d4' : '#fbcfe8'} stroke="#be185d" strokeWidth="1.4" />
            ))}
            <rect x="70" y="54" width="9" height="13" rx="2" fill="#ef4444" stroke="#facc15" strokeWidth="1.4" />
          </g>
        );

      default:
        return (
          <g>
            <ellipse cx="60" cy="108" rx="30" ry="8" fill="#b89572" opacity="0.38" />
            <rect x="30" y="42" width="60" height="62" rx="12" fill="#f5e1ce" stroke={stroke} strokeWidth="2.4" />
          </g>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className="drop-shadow-[0_2px_3px_rgba(92,69,56,0.16)] select-none pointer-events-none"
    >
      {renderGraphic()}
    </svg>
  );
};
