import React from 'react';
import type { RenovationSlotId } from '../../../shared/types';
import type { TimeOfDay } from '../utils/timeOfDay';

interface AdorableLivingRoomBgProps {
  houseLevel: number;
  timeOfDay?: TimeOfDay;
  roomStyles?: Partial<Record<RenovationSlotId, string>>;
}

/**
 * Phối cảnh Sàn Nhà Trống Khởi Đầu (Level 0 — Empty Canvas 980x560) phong cách Adorable Home
 * - Chỉ giữ lại phần KIẾN TRÚC THÔ: Tường, Len chân tường, Cửa sổ (Sáng/Chiều/Tối + Rèm) và Sàn gỗ trống.
 * - Toàn bộ nội thất (Sofa, Tủ lạnh, Kệ bếp, Bàn ăn, Thảm, Tranh, Đồng hồ, Ổ nệm & Spa Hĩm Xí...)
 *   đã được bóc tách thành Hệ thống Base + Skin để người chơi tự tích lũy mua và kéo thả tự do khắp tường & sàn!
 */
export const AdorableLivingRoomBg: React.FC<AdorableLivingRoomBgProps> = ({
  houseLevel,
  timeOfDay = 'morning',
  roomStyles = {},
}) => {
  const stroke = '#7c6254';
  const hasKitchen = houseLevel >= 2;
  const hasPetZone = houseLevel >= 3;
  const hasGardenUpgrade = houseLevel >= 4;
  const isNight = timeOfDay === 'night';
  const isSunset = timeOfDay === 'sunset';

  const wallStyle = roomStyles.wall || 'default';
  const floorStyle = roomStyles.floor || 'default';
  const curtainStyle = roomStyles.curtain || 'default';

  const wallTop =
    wallStyle === 'mint'
      ? isNight ? '#cde3da' : '#e6f7f0'
      : wallStyle === 'blush'
        ? isNight ? '#ead5dc' : '#fff0f4'
        : isNight ? '#efe3d2' : isSunset ? '#fff3e2' : '#fff9ef';
  const wallBottom =
    wallStyle === 'mint'
      ? isNight ? '#b9d4c9' : '#d2ece1'
      : wallStyle === 'blush'
        ? isNight ? '#dcc1ca' : '#fae0e8'
        : isNight ? '#e0ceb8' : isSunset ? '#f5dcc2' : '#f5e6d1';

  const floorTop =
    floorStyle === 'nordic'
      ? isNight ? '#dfd2be' : '#f5e8d4'
      : floorStyle === 'walnut'
        ? isNight ? '#9d7452' : '#bc8f66'
        : isNight ? '#d9bc97' : isSunset ? '#edc49b' : '#edd0aa';
  const floorBottom =
    floorStyle === 'nordic'
      ? isNight ? '#cebfa8' : '#e6d5bc'
      : floorStyle === 'walnut'
        ? isNight ? '#825d3f' : '#9c714c'
        : isNight ? '#c8a378' : isSunset ? '#ddad80' : '#dfba8e';

  const curtainFill =
    curtainStyle === 'linen' ? '#f6ecd9' : curtainStyle === 'sky' ? '#d2ebf7' : '#f9dfe4';

  return (
    <svg
      viewBox="0 0 980 560"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 w-full h-full select-none pointer-events-none"
    >
      <defs>
        <linearGradient id="ahw-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={wallTop} />
          <stop offset="100%" stopColor={wallBottom} />
        </linearGradient>
        <linearGradient id="ahw-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={floorTop} />
          <stop offset="100%" stopColor={floorBottom} />
        </linearGradient>
        <linearGradient id="ahw-sky" x1="0" y1="0" x2="0" y2="1">
          {isNight ? (
            <>
              <stop offset="0%" stopColor="#1d2850" />
              <stop offset="100%" stopColor="#3c4c85" />
            </>
          ) : isSunset ? (
            <>
              <stop offset="0%" stopColor="#f59e8b" />
              <stop offset="55%" stopColor="#fcd39d" />
              <stop offset="100%" stopColor="#fde6b8" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#b8e7fb" />
              <stop offset="100%" stopColor="#e2f6ff" />
            </>
          )}
        </linearGradient>
        <linearGradient id="ahw-sun" x1="0" y1="0" x2="1" y2="1">
          <stop
            offset="0%"
            stopColor={isNight ? '#c7d2fe' : isSunset ? '#fb923c' : '#fff7cc'}
            stopOpacity={isNight ? 0.2 : isSunset ? 0.4 : 0.44}
          />
          <stop
            offset="100%"
            stopColor={isNight ? '#c7d2fe' : isSunset ? '#fda4af' : '#fff7cc'}
            stopOpacity="0"
          />
        </linearGradient>
        <pattern id="ahw-blueprint" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#c5ad96" strokeWidth="1" strokeDasharray="3 3" opacity="0.55" />
        </pattern>
      </defs>

      {/* ===== TƯỜNG TRỐNG TOÀN CẢNH RỘNG (y: 0 -> 248) ===== */}
      <rect x="0" y="0" width="980" height="248" fill="url(#ahw-wall)" />
      <line x1="0" y1="226" x2="980" y2="226" stroke="#e6d3bd" strokeWidth="2" />
      <rect x="0" y="232" width="980" height="16" fill="#fff6e9" stroke={stroke} strokeWidth="1.5" />

      {/* ===== SÀN GỖ TRỐNG RỘNG RÃI (y: 248 -> 560) ===== */}
      <rect x="0" y="248" width="980" height="312" fill="url(#ahw-floor)" />
      <g stroke="#c8a176" strokeWidth="1.2" opacity="0.5">
        <line x1="0" y1="278" x2="980" y2="278" />
        <line x1="0" y1="312" x2="980" y2="312" />
        <line x1="0" y1="348" x2="980" y2="348" />
        <line x1="0" y1="386" x2="980" y2="386" />
        <line x1="0" y1="426" x2="980" y2="426" />
        <line x1="0" y1="468" x2="980" y2="468" />
        <line x1="0" y1="512" x2="980" y2="512" />
        <line x1="110" y1="248" x2="50" y2="560" opacity="0.35" />
        <line x1="290" y1="248" x2="255" y2="560" opacity="0.35" />
        <line x1="490" y1="248" x2="490" y2="560" opacity="0.35" />
        <line x1="690" y1="248" x2="725" y2="560" opacity="0.35" />
        <line x1="870" y1="248" x2="930" y2="560" opacity="0.35" />
      </g>

      {/* ===== CỬA SỔ KIẾN TRÚC TRUNG TÂM (KHÔNG CÓ NỘI THẤT CỨNG XUNG QUANH) ===== */}
      <g>
        <rect x="330" y="64" width="166" height="142" rx="10" fill="#fffaf0" stroke={stroke} strokeWidth="2.4" />
        <rect x="339" y="73" width="148" height="124" rx="6" fill="url(#ahw-sky)" stroke={stroke} strokeWidth="1.5" />
        {isNight ? (
          <g>
            <circle cx="458" cy="96" r="11" fill="#fef9c3" />
            <circle cx="463" cy="92" r="9" fill="#23305e" />
            <circle cx="362" cy="92" r="1.8" fill="#fef9c3" opacity="0.95" />
            <circle cx="386" cy="84" r="1.4" fill="#ffffff" opacity="0.85" />
            <circle cx="424" cy="90" r="1.8" fill="#fef08a" opacity="0.9" />
            <circle cx="352" cy="116" r="1.2" fill="#ffffff" opacity="0.8" />
            <circle cx="436" cy="112" r="1.4" fill="#fef9c3" opacity="0.8" />
          </g>
        ) : (
          <g>
            <ellipse cx="378" cy="108" rx="22" ry="9" fill={isSunset ? '#ffe4d6' : '#ffffff'} opacity="0.88" />
            <ellipse cx="445" cy="96" rx="18" ry="8" fill={isSunset ? '#ffd6c2' : '#ffffff'} opacity="0.82" />
            <circle
              cx={isSunset ? 454 : 464}
              cy={isSunset ? 124 : 92}
              r={isSunset ? 13 : 10}
              fill={isSunset ? '#fdba74' : '#fef08a'}
              opacity="0.95"
            />
          </g>
        )}
        <path
          d="M339,197 L339,165 Q375,142 414,158 Q450,136 487,154 L487,197 Z"
          fill={isNight ? '#3f5f60' : isSunset ? '#9ab67c' : '#a8d5a2'}
        />
        <path
          d="M339,197 L339,178 Q382,162 426,174 Q462,158 487,170 L487,197 Z"
          fill={isNight ? '#2e494d' : isSunset ? '#7c9c64' : '#88bf83'}
        />
        <line x1="413" y1="73" x2="413" y2="197" stroke="#fffaf0" strokeWidth="4.5" />
        <line x1="413" y1="73" x2="413" y2="197" stroke={stroke} strokeWidth="1.4" />
        <line x1="339" y1="138" x2="487" y2="138" stroke="#fffaf0" strokeWidth="4" />
        <line x1="339" y1="138" x2="487" y2="138" stroke={stroke} strokeWidth="1.2" />
        {/* Rèm cửa sổ */}
        <path d="M324,62 L362,62 C356,112 346,154 334,210 L320,210 C322,152 324,106 324,62 Z" fill={curtainFill} stroke={stroke} strokeWidth="1.6" />
        <path d="M502,62 L464,62 C470,112 480,154 492,210 L506,210 C504,152 502,106 502,62 Z" fill={curtainFill} stroke={stroke} strokeWidth="1.6" />
        <line x1="314" y1="60" x2="512" y2="60" stroke="#9d7b66" strokeWidth="4.5" strokeLinecap="round" />
        {/* Vệt nắng chiếu xuống sàn trống */}
        <polygon points="339,197 487,197 560,348 310,348" fill="url(#ahw-sun)" />
      </g>

      {/* ===== CÁNH PHẢI (LEVEL 2): KHÔNG GIAN BẾP TRỐNG HOẶC KHÓA BLUEPRINT ===== */}
      {hasKitchen ? (
        <rect x="702" y="20" width="8" height="228" fill="#e6cfba" stroke={stroke} strokeWidth="1.5" />
      ) : (
        <g>
          <rect x="708" y="0" width="272" height="560" fill="#f5eadc" opacity="0.84" />
          <rect x="720" y="24" width="244" height="512" rx="22" fill="url(#ahw-blueprint)" stroke="#c5a68a" strokeWidth="2.5" strokeDasharray="10 8" />
        </g>
      )}

      {/* ===== CÁNH TRÁI (LEVEL 3): KHÔNG GIAN PET TRỐNG HOẶC KHÓA BLUEPRINT ===== */}
      {hasPetZone ? (
        <rect x="266" y="20" width="8" height="228" fill="#e6cfba" stroke={stroke} strokeWidth="1.5" />
      ) : (
        <g>
          <rect x="0" y="0" width="272" height="560" fill="#f5eadc" opacity="0.84" />
          <rect x="16" y="24" width="244" height="512" rx="22" fill="url(#ahw-blueprint)" stroke="#c5a68a" strokeWidth="2.5" strokeDasharray="10 8" />
        </g>
      )}

      {/* ===== LEVEL 4: DÂY ĐÈN CỔ TÍCH TOÀN NHÀ ===== */}
      {hasGardenUpgrade && (
        <g>
          <path d="M20,34 Q245,86 490,34 Q735,86 960,34" stroke="#9b785d" strokeWidth="2" fill="none" />
          {[90, 175, 260, 345, 430, 550, 635, 720, 805, 890].map((cx, i) => (
            <g key={cx}>
              <circle cx={cx} cy={i % 2 === 0 ? 54 : 62} r={isNight ? 18 : 9} fill="#fde68a" opacity={isNight ? 0.52 : 0.35} />
              <circle cx={cx} cy={i % 2 === 0 ? 54 : 62} r="4.5" fill="#fef08a" stroke="#d97706" strokeWidth="1" />
            </g>
          ))}
        </g>
      )}

      {isSunset && <rect x="0" y="0" width="980" height="560" fill="#fb923c" opacity="0.11" />}
      {isNight && <rect x="0" y="0" width="980" height="560" fill="#1e2348" opacity="0.22" />}
    </svg>
  );
};
