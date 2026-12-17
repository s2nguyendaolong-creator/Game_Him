import React from 'react';
import { FURNITURE_MAP } from '../data/furnitureCatalog';

interface AdorableFurnitureSpriteProps {
  furnitureId: string;
  skinId?: string;
  size?: number; // Nếu truyền size (cho thumbnail), tự scale giữ đúng tỉ lệ Base chuẩn!
}

/**
 * Hệ thống Render Nội Thất Base + Skin chuẩn kích thước (24 Base đồng bộ Adorable Home)
 * - Mỗi món có khung tỉ lệ chuẩn (baseWidth x baseHeight) để sau này gắn Skin PNG/SVG không bao giờ bị lệch!
 */
export const AdorableFurnitureSprite: React.FC<AdorableFurnitureSpriteProps> = ({
  furnitureId,
  skinId = 'default',
  size,
}) => {
  const meta = FURNITURE_MAP[furnitureId];
  const stroke = '#7c6254';
  const skin =
    meta?.skins.find((s) => s.id === skinId) ||
    meta?.skins[0] || { id: 'default', label: 'Base', primary: '#f5e1ce', accent: '#a9c5a0' };

  const scaleMult = !size && skin.scaleMultiplier ? skin.scaleMultiplier : 1;
  const baseW = Math.round((meta?.baseWidth || 90) * scaleMult);
  const baseH = Math.round((meta?.baseHeight || 90) * scaleMult);
  const maxDim = Math.max(baseW, baseH);
  const drawW = size ? Math.round((baseW / maxDim) * size) : baseW;
  const drawH = size ? Math.round((baseH / maxDim) * size) : baseH;

  // Các điểm đèn nháy & hạt sao lấp lánh kỳ ảo cho Cây Thông Noel
  const twinkleOrbs = [
    { left: '49%', top: '21%', color: '#fef08a', delay: '0s', dur: '1.8s', sz: 7 },
    { left: '42%', top: '29%', color: '#fde68a', delay: '0.5s', dur: '2.2s', sz: 6 },
    { left: '57%', top: '31%', color: '#fffbeb', delay: '1.1s', dur: '1.9s', sz: 7 },
    { left: '36%', top: '39%', color: '#fbcfe8', delay: '0.3s', dur: '2.4s', sz: 6 },
    { left: '52%', top: '41%', color: '#fef08a', delay: '1.4s', dur: '1.7s', sz: 8 },
    { left: '63%', top: '44%', color: '#fde68a', delay: '0.8s', dur: '2.3s', sz: 6 },
    { left: '32%', top: '52%', color: '#fef08a', delay: '1.7s', dur: '2.0s', sz: 7 },
    { left: '46%', top: '54%', color: '#fffbeb', delay: '0.2s', dur: '1.8s', sz: 7 },
    { left: '60%', top: '56%', color: '#fbcfe8', delay: '1.2s', dur: '2.5s', sz: 6 },
    { left: '70%', top: '59%', color: '#fef08a', delay: '0.6s', dur: '2.1s', sz: 7 },
    { left: '27%', top: '65%', color: '#fde68a', delay: '1.5s', dur: '1.9s', sz: 7 },
    { left: '41%', top: '68%', color: '#fef08a', delay: '0.9s', dur: '2.2s', sz: 8 },
    { left: '56%', top: '70%', color: '#fffbeb', delay: '0.1s', dur: '2.0s', sz: 7 },
    { left: '71%', top: '72%', color: '#fde68a', delay: '1.8s', dur: '1.7s', sz: 6 },
  ];

  const magicSparkles = [
    { left: '22%', top: '26%', delay: '0.2s' },
    { left: '78%', top: '24%', delay: '1.1s' },
    { left: '16%', top: '54%', delay: '1.9s' },
    { left: '84%', top: '50%', delay: '0.7s' },
    { left: '50%', top: '4%', delay: '1.5s' },
  ];

  // Hỗ trợ ghi đè bằng ảnh PNG Skin nếu đã bổ sung file ảnh cho Skin này
  if (skin.pngUrl) {
    if (skin.effect === 'twinkle_lights') {
      const glowScale = size ? Math.max(0.45, size / 180) : 1;
      return (
        <div
          className="relative select-none pointer-events-none"
          style={{ width: `${drawW}px`, height: `${drawH}px` }}
        >
          {/* Vầng hào quang ấm lan tỏa phía sau thân cây */}
          <div
            className="absolute inset-[10%] rounded-full blur-xl opacity-40 animate-pulse"
            style={{
              background:
                'radial-gradient(circle, rgba(254,240,138,0.75) 0%, rgba(251,191,36,0.28) 52%, transparent 78%)',
            }}
          />

          <img
            src={skin.pngUrl}
            alt={meta?.name || furnitureId}
            draggable={false}
            className="relative z-10 w-full h-full object-contain drop-shadow-[0_4px_8px_rgba(92,69,56,0.2)]"
          />

          {/* Hào quang ngôi sao đỉnh cây */}
          <div
            className="absolute z-20 rounded-full animate-xmas-star-pulse"
            style={{
              left: '50%',
              top: '9%',
              width: `${Math.round(42 * glowScale)}px`,
              height: `${Math.round(42 * glowScale)}px`,
              background:
                'radial-gradient(circle, rgba(255,251,235,0.95) 0%, rgba(254,240,138,0.72) 38%, rgba(251,191,36,0) 75%)',
            }}
          />

          {/* Dãy đèn lấp lánh dọc tán thông */}
          {twinkleOrbs.map((orb, idx) => (
            <span
              key={idx}
              className="absolute z-20 rounded-full animate-xmas-twinkle"
              style={{
                left: orb.left,
                top: orb.top,
                width: `${Math.max(3, Math.round(orb.sz * glowScale))}px`,
                height: `${Math.max(3, Math.round(orb.sz * glowScale))}px`,
                backgroundColor: orb.color,
                boxShadow: `0 0 ${Math.round(8 * glowScale)}px ${Math.round(3 * glowScale)}px ${orb.color}`,
                animationDelay: orb.delay,
                animationDuration: orb.dur,
              }}
            />
          ))}

          {/* Hạt sao lấp lánh bay nhẹ kỳ ảo xung quanh cây (chỉ hiện ở kích thước phòng khách) */}
          {!size &&
            magicSparkles.map((sp, idx) => (
              <span
                key={`sp-${idx}`}
                className="absolute z-20 text-amber-200 drop-shadow-[0_0_5px_rgba(254,240,138,0.95)] animate-xmas-sparkle text-xs leading-none"
                style={{
                  left: sp.left,
                  top: sp.top,
                  animationDelay: sp.delay,
                }}
              >
                ✦
              </span>
            ))}
        </div>
      );
    }

    return (
      <img
        src={skin.pngUrl}
        alt={meta?.name || furnitureId}
        draggable={false}
        style={{ width: `${drawW}px`, height: `${drawH}px` }}
        className="object-contain select-none pointer-events-none drop-shadow-[0_2px_3px_rgba(92,69,56,0.16)]"
      />
    );
  }

  const p = skin.primary;
  const a = skin.accent;

  const renderGraphic = () => {
    switch (furnitureId) {
      case 'sofa_base':
        return (
          <g>
            <ellipse cx="110" cy="108" rx="96" ry="13" fill="#b89572" opacity="0.35" />
            <rect x="20" y="24" width="180" height="54" rx="16" fill={p} stroke={stroke} strokeWidth="2.6" />
            <rect x="12" y="54" width="196" height="38" rx="12" fill={p} fillOpacity="0.82" stroke={stroke} strokeWidth="2.6" />
            <rect x="6" y="40" width="22" height="52" rx="9" fill={p} stroke={stroke} strokeWidth="2.4" />
            <rect x="192" y="40" width="22" height="52" rx="9" fill={p} stroke={stroke} strokeWidth="2.4" />
            <line x1="24" y1="92" x2="24" y2="106" stroke="#8d6b55" strokeWidth="6" strokeLinecap="round" />
            <line x1="196" y1="92" x2="196" y2="106" stroke="#8d6b55" strokeWidth="6" strokeLinecap="round" />
            <rect x="38" y="34" width="32" height="26" rx="9" transform="rotate(-8 54 47)" fill={a} stroke={stroke} strokeWidth="2" />
            <rect x="150" y="34" width="32" height="26" rx="9" transform="rotate(8 166 47)" fill="#fae09e" stroke={stroke} strokeWidth="2" />
          </g>
        );

      case 'round_rug_base':
        return (
          <g>
            <ellipse cx="110" cy="60" rx="102" ry="46" fill={p} stroke="#d9c6af" strokeWidth="2.8" />
            <ellipse cx="110" cy="60" rx="86" ry="37" fill="none" stroke={a} strokeWidth="3.5" strokeDasharray="10 7" />
          </g>
        );

      case 'pet_bed_base':
        return (
          <g>
            <ellipse cx="76" cy="52" rx="54" ry="25" fill={a} stroke={stroke} strokeWidth="2.4" />
            <ellipse cx="76" cy="48" rx="48" ry="20" fill={p} stroke={stroke} strokeWidth="2" />
            <ellipse cx="76" cy="49" rx="33" ry="13" fill="#fffaf2" stroke={a} strokeWidth="1.6" />
            <ellipse cx="40" cy="86" rx="16" ry="7.5" fill="#9bc4cb" stroke={stroke} strokeWidth="1.8" />
            <ellipse cx="82" cy="92" rx="16" ry="7.5" fill="#f4bfc7" stroke={stroke} strokeWidth="1.8" />
          </g>
        );

      case 'wall_clock_base':
        return (
          <g>
            <circle cx="60" cy="60" r="46" fill={p} stroke={stroke} strokeWidth="3.5" />
            <circle cx="60" cy="60" r="38" fill="none" stroke={a} strokeWidth="1.8" strokeDasharray="4 8" />
            <line x1="60" y1="60" x2="60" y2="28" stroke={stroke} strokeWidth="4.5" strokeLinecap="round" />
            <line x1="60" y1="60" x2="84" y2="68" stroke={a} strokeWidth="4" strokeLinecap="round" />
            <circle cx="60" cy="60" r="4.5" fill={stroke} />
          </g>
        );

      case 'wall_art_base':
        return (
          <g>
            <rect x="8" y="10" width="66" height="82" rx="6" fill="#fffaf3" stroke={stroke} strokeWidth="2.8" />
            <rect x="16" y="18" width="50" height="66" rx="3" fill={p} />
            <circle cx="41" cy="50" r="13" fill="#f497a9" />
            <rect x="88" y="22" width="66" height="82" rx="6" fill="#fffaf3" stroke={stroke} strokeWidth="2.8" />
            <rect x="96" y="30" width="50" height="66" rx="3" fill={a} />
            <path d="M108,82 Q121,46 134,82 Z" fill="#8dc08b" />
          </g>
        );

      case 'wall_shelf_base':
        return (
          <g>
            <rect x="8" y="64" width="164" height="14" rx="5" fill={p} stroke={stroke} strokeWidth="2.4" />
            <rect x="22" y="32" width="16" height="32" rx="2.5" fill={a} stroke={stroke} strokeWidth="2" />
            <rect x="40" y="38" width="15" height="26" rx="2.5" fill="#f2b8a2" stroke={stroke} strokeWidth="2" />
            <rect x="57" y="28" width="16" height="36" rx="2.5" fill="#fae09e" stroke={stroke} strokeWidth="2" />
            <path d="M128,44 L154,44 L150,64 L132,64 Z" fill="#e29578" stroke={stroke} strokeWidth="2" />
            <circle cx="141" cy="34" r="11" fill="#8ab886" stroke={stroke} strokeWidth="2" />
          </g>
        );

      case 'fridge_base':
        return (
          <g>
            <ellipse cx="60" cy="182" rx="44" ry="9" fill="#b89572" opacity="0.35" />
            <rect x="16" y="12" width="88" height="168" rx="16" fill={p} stroke={stroke} strokeWidth="3" />
            <line x1="16" y1="78" x2="104" y2="78" stroke={stroke} strokeWidth="2.5" />
            <line x1="90" y1="38" x2="90" y2="62" stroke={a} strokeWidth="5" strokeLinecap="round" />
            <line x1="90" y1="96" x2="90" y2="128" stroke={a} strokeWidth="5" strokeLinecap="round" />
            <rect x="30" y="30" width="22" height="16" rx="3" fill="#fffaf0" stroke={stroke} strokeWidth="1.6" />
          </g>
        );

      case 'kitchen_counter_base':
        return (
          <g>
            <ellipse cx="100" cy="120" rx="88" ry="11" fill="#b89572" opacity="0.35" />
            <rect x="16" y="42" width="168" height="76" rx="8" fill={p} stroke={stroke} strokeWidth="2.6" />
            <rect x="10" y="34" width="180" height="14" rx="5" fill={a} stroke={stroke} strokeWidth="2.4" />
            <line x1="72" y1="48" x2="72" y2="118" stroke={stroke} strokeWidth="1.8" />
            <line x1="128" y1="48" x2="128" y2="118" stroke={stroke} strokeWidth="1.8" />
            <circle cx="52" cy="24" r="12" fill="#f4bfc7" stroke={stroke} strokeWidth="2" />
            <rect x="102" y="16" width="32" height="18" rx="4" fill="#fae09e" stroke={stroke} strokeWidth="2" />
          </g>
        );

      case 'dining_table_base':
        return (
          <g>
            <ellipse cx="86" cy="96" rx="74" ry="18" fill="#c2a17f" opacity="0.35" />
            <line x1="32" y1="72" x2="26" y2="96" stroke="#9b785d" strokeWidth="6" strokeLinecap="round" />
            <line x1="140" y1="72" x2="146" y2="96" stroke="#9b785d" strokeWidth="6" strokeLinecap="round" />
            <rect x="18" y="36" width="136" height="48" rx="16" fill={p} stroke={stroke} strokeWidth="2.6" />
            <circle cx="62" cy="58" r="14" fill={a} stroke={stroke} strokeWidth="1.8" />
            <circle cx="110" cy="58" r="14" fill={a} stroke={stroke} strokeWidth="1.8" />
          </g>
        );

      case 'pet_spa_base':
        return (
          <g>
            <ellipse cx="76" cy="68" rx="64" ry="30" fill={p} stroke={stroke} strokeWidth="2.6" />
            <ellipse cx="76" cy="60" rx="54" ry="22" fill="#ffffff" fillOpacity="0.7" stroke={a} strokeWidth="2" />
            <circle cx="48" cy="40" r="10" fill="#ffffff" stroke={a} strokeWidth="1.6" />
            <circle cx="68" cy="32" r="13" fill="#ffffff" stroke={a} strokeWidth="1.6" />
            <circle cx="96" cy="42" r="9" fill="#ffffff" stroke={a} strokeWidth="1.6" />
          </g>
        );

      case 'fiddle_plant':
        return (
          <g>
            <ellipse cx="60" cy="110" rx="28" ry="8" fill="#b89572" opacity="0.38" />
            <path d="M40,76 L80,76 L74,108 Q60,113 46,108 Z" fill={p} stroke={stroke} strokeWidth="2.4" />
            <rect x="36" y="70" width="48" height="9" rx="4" fill={p} stroke={stroke} strokeWidth="2.2" />
            <line x1="60" y1="70" x2="60" y2="30" stroke="#7d5c43" strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="42" cy="48" rx="18" ry="11" transform="rotate(-24 42 48)" fill={a} stroke={stroke} strokeWidth="2.2" />
            <ellipse cx="78" cy="46" rx="18" ry="11" transform="rotate(22 78 46)" fill={a} stroke={stroke} strokeWidth="2.2" />
            <ellipse cx="48" cy="28" rx="16" ry="10" transform="rotate(-14 48 28)" fill={a} stroke={stroke} strokeWidth="2.2" />
            <ellipse cx="73" cy="26" rx="16" ry="10" transform="rotate(18 73 26)" fill={a} stroke={stroke} strokeWidth="2.2" />
            <ellipse cx="60" cy="18" rx="14" ry="9" fill={a} stroke={stroke} strokeWidth="2.2" />
          </g>
        );

      case 'plush_rug':
        return (
          <g>
            <ellipse cx="60" cy="86" rx="54" ry="25" fill={p} stroke={stroke} strokeWidth="2.4" />
            <ellipse cx="60" cy="86" rx="44" ry="19" fill="#fffaf2" stroke={a} strokeWidth="2.4" strokeDasharray="7 5" />
            <ellipse cx="60" cy="86" rx="26" ry="11" fill={p} />
          </g>
        );

      case 'cozy_lamp':
        return (
          <g>
            <ellipse cx="60" cy="110" rx="24" ry="7" fill="#b89572" opacity="0.38" />
            <circle cx="60" cy="36" r="34" fill="#fef08a" opacity="0.28" />
            <ellipse cx="60" cy="108" rx="17" ry="6" fill={a} stroke={stroke} strokeWidth="2.2" />
            <line x1="60" y1="106" x2="60" y2="42" stroke="#9b785d" strokeWidth="5" strokeLinecap="round" />
            <path d="M36,48 L47,16 L73,16 L84,48 Q60,55 36,48 Z" fill={p} stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
          </g>
        );

      case 'full_mirror':
        return (
          <g>
            <ellipse cx="60" cy="112" rx="26" ry="7" fill="#b89572" opacity="0.38" />
            <rect x="34" y="10" width="52" height="98" rx="24" fill={p} stroke={stroke} strokeWidth="2.6" />
            <rect x="41" y="17" width="38" height="84" rx="18" fill={a} stroke={stroke} strokeWidth="1.8" />
            <line x1="47" y1="42" x2="68" y2="24" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
          </g>
        );

      case 'tea_table':
        return (
          <g>
            <ellipse cx="60" cy="102" rx="46" ry="15" fill="#b89572" opacity="0.35" />
            <line x1="30" y1="78" x2="26" y2="102" stroke="#9b785d" strokeWidth="5.5" strokeLinecap="round" />
            <line x1="90" y1="78" x2="94" y2="102" stroke="#9b785d" strokeWidth="5.5" strokeLinecap="round" />
            <rect x="16" y="64" width="88" height="20" rx="8" fill={p} stroke={stroke} strokeWidth="2.4" />
            <ellipse cx="52" cy="54" rx="12" ry="9" fill={a} stroke={stroke} strokeWidth="2" />
            <rect x="74" y="54" width="10" height="9" rx="3" fill="#fffaf0" stroke={stroke} strokeWidth="1.8" />
          </g>
        );

      case 'bookshelf':
        return (
          <g>
            <ellipse cx="60" cy="112" rx="44" ry="8" fill="#b89572" opacity="0.38" />
            <rect x="18" y="16" width="84" height="94" rx="8" fill={p} stroke={stroke} strokeWidth="2.6" />
            <rect x="24" y="24" width="72" height="24" rx="3" fill="#fff6e8" stroke={stroke} strokeWidth="1.6" />
            <rect x="24" y="54" width="72" height="24" rx="3" fill="#fff6e8" stroke={stroke} strokeWidth="1.6" />
            <rect x="24" y="84" width="72" height="20" rx="3" fill="#f3dfc5" stroke={stroke} strokeWidth="1.6" />
            <rect x="28" y="28" width="9" height="20" rx="1.5" fill={a} stroke={stroke} strokeWidth="1.4" />
            <rect x="38" y="30" width="9" height="18" rx="1.5" fill="#f4bfc7" stroke={stroke} strokeWidth="1.4" />
            <rect x="48" y="27" width="10" height="21" rx="1.5" fill="#fae09e" stroke={stroke} strokeWidth="1.4" />
          </g>
        );

      case 'rattan_chair':
        return (
          <g>
            <ellipse cx="60" cy="108" rx="36" ry="10" fill="#b89572" opacity="0.38" />
            <line x1="36" y1="88" x2="30" y2="108" stroke="#9b785d" strokeWidth="5" strokeLinecap="round" />
            <line x1="84" y1="88" x2="90" y2="108" stroke="#9b785d" strokeWidth="5" strokeLinecap="round" />
            <path d="M24,62 C22,22 98,22 96,62 C94,88 80,94 60,94 C40,94 26,88 24,62 Z" fill={p} stroke={stroke} strokeWidth="2.6" />
            <ellipse cx="60" cy="70" rx="28" ry="18" fill="#fffaf0" stroke={stroke} strokeWidth="2.2" />
            <rect x="46" y="48" width="28" height="20" rx="8" fill={a} stroke={stroke} strokeWidth="1.8" />
          </g>
        );

      case 'tatami_mat':
        return (
          <g>
            <polygon points="10,88 32,62 110,62 88,88" fill={p} stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
            <polygon points="10,88 88,88 88,95 10,95" fill={a} stroke={stroke} strokeWidth="2" />
            <ellipse cx="44" cy="74" rx="15" ry="7" fill="#f4bfc7" stroke={stroke} strokeWidth="2" />
            <ellipse cx="76" cy="74" rx="15" ry="7" fill="#9bc4cb" stroke={stroke} strokeWidth="2" />
          </g>
        );

      case 'cat_tree':
        return (
          <g>
            <ellipse cx="60" cy="112" rx="40" ry="9" fill="#b89572" opacity="0.38" />
            <rect x="22" y="96" width="76" height="14" rx="6" fill={p} stroke={stroke} strokeWidth="2.4" />
            <rect x="34" y="48" width="12" height="50" rx="4" fill="#d4a373" stroke={stroke} strokeWidth="2.2" />
            <rect x="74" y="64" width="12" height="34" rx="4" fill="#d4a373" stroke={stroke} strokeWidth="2.2" />
            <rect x="22" y="38" width="46" height="14" rx="6" fill={a} stroke={stroke} strokeWidth="2.2" />
            <rect x="58" y="54" width="42" height="13" rx="6" fill="#f4bfc7" stroke={stroke} strokeWidth="2.2" />
          </g>
        );

      case 'pet_house_vip':
        return (
          <g>
            <ellipse cx="60" cy="110" rx="46" ry="10" fill="#b89572" opacity="0.38" />
            <path d="M14,56 L60,18 L106,56 Z" fill={p} stroke={stroke} strokeWidth="2.6" strokeLinejoin="round" />
            <rect x="22" y="56" width="76" height="54" rx="7" fill={a} stroke={stroke} strokeWidth="2.4" />
            <path d="M44,110 L44,78 A16,16 0 0 1 76,78 L76,110 Z" fill="#8f6c56" stroke={stroke} strokeWidth="2.2" />
          </g>
        );

      case 'auto_feeder':
        return (
          <g>
            <ellipse cx="60" cy="106" rx="42" ry="10" fill="#b89572" opacity="0.35" />
            <rect x="20" y="76" width="80" height="28" rx="10" fill={p} stroke={stroke} strokeWidth="2.4" />
            <rect x="66" y="42" width="24" height="38" rx="10" fill={a} stroke={stroke} strokeWidth="2.2" />
            <ellipse cx="42" cy="84" rx="14" ry="7" fill="#d97736" stroke={stroke} strokeWidth="2" />
            <ellipse cx="78" cy="84" rx="14" ry="7" fill="#7dd3fc" stroke={stroke} strokeWidth="2" />
          </g>
        );

      case 'music_box':
        return (
          <g>
            <ellipse cx="60" cy="112" rx="38" ry="8" fill="#b89572" opacity="0.38" />
            <rect x="24" y="64" width="72" height="44" rx="8" fill={p} stroke={stroke} strokeWidth="2.4" />
            <ellipse cx="52" cy="62" rx="22" ry="7" fill="#334155" stroke={stroke} strokeWidth="2" />
            <path d="M76,62 L76,40 L94,24 C104,32 104,46 92,50 L76,46 Z" fill={a} stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
          </g>
        );

      case 'mini_xmas_tree':
        return (
          <g>
            <ellipse cx="60" cy="112" rx="34" ry="8" fill="#b89572" opacity="0.38" />
            <rect x="52" y="96" width="16" height="16" rx="3" fill="#8f6c56" stroke={stroke} strokeWidth="2" />
            <polygon points="60,48 20,98 100,98" fill={p} stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
            <polygon points="60,28 30,72 90,72" fill={p} stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
            <circle cx="60" cy="18" r="8" fill="#fde047" stroke="#d97706" strokeWidth="1.8" />
            <circle cx="48" cy="54" r="5" fill={a} />
            <circle cx="72" cy="76" r="5" fill={a} />
          </g>
        );

      case 'peach_blossom':
        return (
          <g>
            <ellipse cx="60" cy="112" rx="30" ry="8" fill="#b89572" opacity="0.38" />
            <path d="M40,80 L80,80 L74,110 Q60,114 46,110 Z" fill={p} stroke={stroke} strokeWidth="2.4" />
            <path d="M60,80 Q56,56 40,36 M60,72 Q72,54 84,34 M60,64 Q60,40 64,20" fill="none" stroke="#7c563a" strokeWidth="4.5" strokeLinecap="round" />
            {[
              [40, 36], [32, 46], [50, 28], [64, 20], [76, 28], [84, 34], [72, 46],
            ].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="7.5" fill={a} stroke="#be185d" strokeWidth="1.4" />
            ))}
          </g>
        );

      default:
        return (
          <g>
            <ellipse cx="60" cy="108" rx="30" ry="8" fill="#b89572" opacity="0.38" />
            <rect x="30" y="42" width="60" height="62" rx="12" fill={p} stroke={stroke} strokeWidth="2.4" />
          </g>
        );
    }
  };

  // Chọn viewBox khớp tỉ lệ từng Base lớn
  const viewBox =
    furnitureId === 'sofa_base' || furnitureId === 'round_rug_base'
      ? '0 0 220 120'
      : furnitureId === 'fridge_base'
        ? '0 0 120 192'
        : furnitureId === 'kitchen_counter_base'
          ? '0 0 200 130'
          : furnitureId === 'dining_table_base'
            ? '0 0 172 114'
            : furnitureId === 'wall_art_base'
              ? '0 0 162 114'
              : furnitureId === 'wall_shelf_base'
                ? '0 0 180 92'
                : furnitureId === 'pet_bed_base' || furnitureId === 'pet_spa_base'
                  ? '0 0 152 104'
                  : '0 0 120 120';

  return (
    <svg
      width={drawW}
      height={drawH}
      viewBox={viewBox}
      className="drop-shadow-[0_2px_3px_rgba(92,69,56,0.16)] select-none pointer-events-none"
    >
      {renderGraphic()}
    </svg>
  );
};
