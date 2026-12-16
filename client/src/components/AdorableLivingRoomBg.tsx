import React from 'react';

interface AdorableLivingRoomBgProps {
  houseLevel: number;
}

/**
 * Phối cảnh Toàn Cảnh Rộng (980x560) phong cách Adorable Home
 * - Trung tâm (Level 1): Phòng khách rộng rãi, cửa sổ ban công nắng, sofa sage, bàn trà, thảm tròn & góc Hĩm Xí
 * - Cánh Phải (Level 2): Khu Bếp & Bàn Ăn Pastel (mở bằng 500k Quỹ chung)
 * - Cánh Trái (Level 3): Góc Sân Chơi & Pet Spa cho Hĩm Xí (mở bằng 1.2tr Quỹ chung)
 * - Nâng cấp Toàn Nhà (Level 4): Dây đèn cổ tích, vườn ban công & xích đu mây (mở bằng 2.5tr Quỹ chung)
 */
export const AdorableLivingRoomBg: React.FC<AdorableLivingRoomBgProps> = ({ houseLevel }) => {
  const stroke = '#7c6254';
  const hasKitchen = houseLevel >= 2;
  const hasPetZone = houseLevel >= 3;
  const hasGardenUpgrade = houseLevel >= 4;

  return (
    <svg
      viewBox="0 0 980 560"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 w-full h-full select-none pointer-events-none"
    >
      <defs>
        <linearGradient id="ahw-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff9ef" />
          <stop offset="100%" stopColor="#f5e6d1" />
        </linearGradient>
        <linearGradient id="ahw-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#edd0aa" />
          <stop offset="100%" stopColor="#dfba8e" />
        </linearGradient>
        <linearGradient id="ahw-sun" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff7cc" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#fff7cc" stopOpacity="0" />
        </linearGradient>
        <pattern id="ahw-blueprint" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#c5ad96" strokeWidth="1" strokeDasharray="3 3" opacity="0.55" />
        </pattern>
      </defs>

      {/* ===== TƯỜNG TOÀN CẢNH RỘNG (y: 0 -> 248) ===== */}
      <rect x="0" y="0" width="980" height="248" fill="url(#ahw-wall)" />
      {/* Đường nẹp tường & len chân tường kiểu nhà gỗ ấm cúng */}
      <line x1="0" y1="226" x2="980" y2="226" stroke="#e6d3bd" strokeWidth="2" />
      <rect x="0" y="232" width="980" height="16" fill="#fff6e9" stroke={stroke} strokeWidth="1.5" />

      {/* ===== SÀN GỖ MẬT ONG RỘNG RÃI (y: 248 -> 560) ===== */}
      <rect x="0" y="248" width="980" height="312" fill="url(#ahw-floor)" />
      {/* Các đường ván gỗ dài tạo cảm giác rộng & sâu */}
      <g stroke="#c8a176" strokeWidth="1.2" opacity="0.5">
        <line x1="0" y1="278" x2="980" y2="278" />
        <line x1="0" y1="312" x2="980" y2="312" />
        <line x1="0" y1="348" x2="980" y2="348" />
        <line x1="0" y1="386" x2="980" y2="386" />
        <line x1="0" y1="426" x2="980" y2="426" />
        <line x1="0" y1="468" x2="980" y2="468" />
        <line x1="0" y1="512" x2="980" y2="512" />
        {/* Đường nối ván chéo nhẹ kiểu phối cảnh 2.5D */}
        <line x1="110" y1="248" x2="50" y2="560" opacity="0.35" />
        <line x1="290" y1="248" x2="255" y2="560" opacity="0.35" />
        <line x1="490" y1="248" x2="490" y2="560" opacity="0.35" />
        <line x1="690" y1="248" x2="725" y2="560" opacity="0.35" />
        <line x1="870" y1="248" x2="930" y2="560" opacity="0.35" />
      </g>

      {/* ======================================================================= */}
      {/* KHU TRUNG TÂM (x: 270..710) — PHÒNG KHÁCH KHỞI ĐẦU (LEVEL 1)            */}
      {/* ======================================================================= */}
      <g>
        {/* Cửa sổ ban công lớn nhìn ra vườn nắng */}
        <rect x="330" y="64" width="166" height="142" rx="10" fill="#fffaf0" stroke={stroke} strokeWidth="2.4" />
        <rect x="339" y="73" width="148" height="124" rx="6" fill="#d0eff8" stroke={stroke} strokeWidth="1.5" />
        {/* Mây & vườn cây ngoài cửa sổ */}
        <ellipse cx="378" cy="108" rx="22" ry="9" fill="#ffffff" opacity="0.88" />
        <ellipse cx="445" cy="96" rx="18" ry="8" fill="#ffffff" opacity="0.82" />
        <circle cx="464" cy="92" r="10" fill="#fef08a" opacity="0.9" />
        <path d="M339,197 L339,165 Q375,142 414,158 Q450,136 487,154 L487,197 Z" fill="#a8d5a2" />
        <path d="M339,197 L339,178 Q382,162 426,174 Q462,158 487,170 L487,197 Z" fill="#88bf83" />
        {/* Khung chia kính */}
        <line x1="413" y1="73" x2="413" y2="197" stroke="#fffaf0" strokeWidth="4.5" />
        <line x1="413" y1="73" x2="413" y2="197" stroke={stroke} strokeWidth="1.4" />
        <line x1="339" y1="138" x2="487" y2="138" stroke="#fffaf0" strokeWidth="4" />
        <line x1="339" y1="138" x2="487" y2="138" stroke={stroke} strokeWidth="1.2" />
        {/* Rèm voan hồng phấn buộc 2 bên */}
        <path d="M324,62 L362,62 C356,112 346,154 334,210 L320,210 C322,152 324,106 324,62 Z" fill="#f9dfe4" stroke={stroke} strokeWidth="1.6" />
        <path d="M502,62 L464,62 C470,112 480,154 492,210 L506,210 C504,152 502,106 502,62 Z" fill="#f9dfe4" stroke={stroke} strokeWidth="1.6" />
        <line x1="314" y1="60" x2="512" y2="60" stroke="#9d7b66" strokeWidth="4.5" strokeLinecap="round" />

        {/* Vệt nắng vàng chiếu chéo xuống sàn gỗ */}
        <polygon points="339,197 487,197 560,348 310,348" fill="url(#ahw-sun)" />

        {/* 3 khung tranh pastel & kệ treo tường bên phải cửa sổ */}
        <rect x="530" y="76" width="38" height="46" rx="4" fill="#fffaf3" stroke={stroke} strokeWidth="1.8" />
        <rect x="535" y="81" width="28" height="36" rx="2" fill="#fde4e8" />
        <circle cx="549" cy="99" r="6" fill="#f497a9" />

        <rect x="578" y="86" width="38" height="46" rx="4" fill="#fffaf3" stroke={stroke} strokeWidth="1.8" />
        <rect x="583" y="91" width="28" height="36" rx="2" fill="#e5f3e2" />
        <path d="M590,118 Q597,100 604,118 Z" fill="#8dc08b" />

        {/* Đồng hồ tròn */}
        <circle cx="654" cy="94" r="19" fill="#fffaf2" stroke={stroke} strokeWidth="1.9" />
        <line x1="654" y1="94" x2="654" y2="82" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
        <line x1="654" y1="94" x2="663" y2="97" stroke="#e07a5f" strokeWidth="2" strokeLinecap="round" />

        {/* Kệ sách gỗ nhỏ */}
        <rect x="542" y="162" width="128" height="9" rx="3" fill="#d7ae82" stroke={stroke} strokeWidth="1.6" />
        <rect x="554" y="140" width="11" height="22" rx="1.5" fill="#9bc4cb" stroke={stroke} strokeWidth="1.3" />
        <rect x="566" y="143" width="10" height="19" rx="1.5" fill="#f2b8a2" stroke={stroke} strokeWidth="1.3" />
        <rect x="577" y="138" width="11" height="24" rx="1.5" fill="#fae09e" stroke={stroke} strokeWidth="1.3" />
        <path d="M634,148 L652,148 L649,162 L637,162 Z" fill="#e29578" stroke={stroke} strokeWidth="1.3" />
        <circle cx="643" cy="142" r="7" fill="#8ab886" stroke={stroke} strokeWidth="1.3" />

        {/* Chậu cây Monstera góc trái phòng khách */}
        <ellipse cx="300" cy="256" rx="19" ry="7" fill="#bfa184" opacity="0.45" />
        <path d="M286,228 L314,228 L310,255 Q300,260 290,255 Z" fill="#d98a6c" stroke={stroke} strokeWidth="1.8" />
        <path d="M300,228 Q278,205 274,186 Q294,188 302,214 Z" fill="#7fb37c" stroke={stroke} strokeWidth="1.5" />
        <path d="M300,228 Q322,205 328,188 Q308,188 300,214 Z" fill="#95c791" stroke={stroke} strokeWidth="1.5" />
        <path d="M300,226 Q296,192 302,172 Q314,188 305,218 Z" fill="#6fa36c" stroke={stroke} strokeWidth="1.5" />

        {/* Thảm tròn lớn giữa phòng khách */}
        <ellipse cx="490" cy="398" rx="164" ry="68" fill="#fcf5e8" stroke="#d9c6af" strokeWidth="2.4" />
        <ellipse cx="490" cy="398" rx="142" ry="56" fill="none" stroke="#c3d4b8" strokeWidth="3" strokeDasharray="9 7" />

        {/* Ghế Sofa xanh sage 3 chỗ ngồi (x: 420..620) */}
        <ellipse cx="520" cy="285" rx="108" ry="16" fill="#b89572" opacity="0.38" />
        <rect x="424" y="206" width="192" height="58" rx="16" fill="#a9c5a0" stroke={stroke} strokeWidth="2.1" />
        <rect x="416" y="236" width="208" height="40" rx="12" fill="#bed6b6" stroke={stroke} strokeWidth="2.1" />
        <rect x="410" y="222" width="22" height="54" rx="9" fill="#9ab890" stroke={stroke} strokeWidth="2" />
        <rect x="608" y="222" width="22" height="54" rx="9" fill="#9ab890" stroke={stroke} strokeWidth="2" />
        <line x1="428" y1="276" x2="428" y2="288" stroke="#8d6b55" strokeWidth="5" strokeLinecap="round" />
        <line x1="612" y1="276" x2="612" y2="288" stroke="#8d6b55" strokeWidth="5" strokeLinecap="round" />
        {/* Gối ôm pastel trên sofa */}
        <rect x="444" y="216" width="32" height="26" rx="9" transform="rotate(-8 460 229)" fill="#f4bfc7" stroke={stroke} strokeWidth="1.6" />
        <rect x="564" y="216" width="32" height="26" rx="9" transform="rotate(8 580 229)" fill="#fae09e" stroke={stroke} strokeWidth="1.6" />

        {/* Bàn trà gỗ tròn phía trước sofa */}
        <ellipse cx="518" cy="378" rx="52" ry="22" fill="#c2a17f" opacity="0.34" />
        <line x1="490" y1="358" x2="486" y2="378" stroke="#9b785d" strokeWidth="4" strokeLinecap="round" />
        <line x1="546" y1="358" x2="550" y2="378" stroke="#9b785d" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="518" cy="352" rx="52" ry="22" fill="#f3d5b2" stroke={stroke} strokeWidth="2" />
        <rect x="498" y="340" width="11" height="9" rx="3" fill="#fffaf0" stroke={stroke} strokeWidth="1.3" />
        <ellipse cx="534" cy="346" rx="6" ry="8" fill="#b7d9e0" stroke={stroke} strokeWidth="1.3" />
        <circle cx="531" cy="336" r="3.8" fill="#ffffff" stroke={stroke} strokeWidth="1" />
        <circle cx="538" cy="338" r="3.8" fill="#fde047" stroke={stroke} strokeWidth="1" />

        {/* Ổ nệm & 2 bát ăn của Hĩm Xí */}
        <ellipse cx="348" cy="348" rx="46" ry="21" fill="#e2c2a2" stroke={stroke} strokeWidth="2" />
        <ellipse cx="348" cy="344" rx="41" ry="17" fill="#f7e2c8" stroke={stroke} strokeWidth="1.7" />
        <ellipse cx="348" cy="345" rx="28" ry="11" fill="#fff5e6" stroke="#d8b590" strokeWidth="1.3" />
        <ellipse cx="318" cy="382" rx="13" ry="6" fill="#9bc4cb" stroke={stroke} strokeWidth="1.5" />
        <ellipse cx="352" cy="388" rx="13" ry="6" fill="#f4bfc7" stroke={stroke} strokeWidth="1.5" />

        {/* Đèn cây đứng ấm áp */}
        <ellipse cx="662" cy="284" rx="15" ry="6" fill="#b89572" opacity="0.4" />
        <line x1="662" y1="282" x2="662" y2="196" stroke="#9b785d" strokeWidth="4" strokeLinecap="round" />
        <path d="M644,200 L653,172 L671,172 L680,200 Q662,206 644,200 Z" fill="#fff3c4" stroke={stroke} strokeWidth="1.8" />
      </g>

      {/* ======================================================================= */}
      {/* CÁNH PHẢI (x: 710..980) — KHU BẾP & BÀN ĂN PASTEL (MỞ KHÓA LEVEL 2)     */}
      {/* ======================================================================= */}
      {hasKitchen ? (
        <g>
          {/* Vách gỗ chia nhẹ phòng khách & bếp */}
          <rect x="702" y="20" width="8" height="228" fill="#e6cfba" stroke={stroke} strokeWidth="1.5" />
          {/* Tủ lạnh pastel xanh mint */}
          <rect x="734" y="114" width="66" height="148" rx="12" fill="#d3ebe2" stroke={stroke} strokeWidth="2.1" />
          <line x1="734" y1="170" x2="800" y2="170" stroke={stroke} strokeWidth="1.8" />
          <line x1="788" y1="138" x2="788" y2="158" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
          <line x1="788" y1="184" x2="788" y2="210" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
          {/* Kệ bếp gỗ & tủ treo tường */}
          <rect x="814" y="176" width="136" height="86" rx="6" fill="#fff6e8" stroke={stroke} strokeWidth="2" />
          <rect x="810" y="170" width="144" height="12" rx="4" fill="#d9b289" stroke={stroke} strokeWidth="1.8" />
          <rect x="818" y="88" width="128" height="44" rx="6" fill="#f7e4cd" stroke={stroke} strokeWidth="1.8" />
          {/* Ấm đun & lọ gia vị dễ thương */}
          <circle cx="848" cy="160" r="10" fill="#f4bfc7" stroke={stroke} strokeWidth="1.5" />
          <rect x="884" y="152" width="28" height="18" rx="4" fill="#fae09e" stroke={stroke} strokeWidth="1.5" />
          {/* Bàn ăn 2 người dễ thương phía trước bếp */}
          <ellipse cx="835" cy="378" rx="64" ry="26" fill="#c2a17f" opacity="0.35" />
          <rect x="780" y="340" width="110" height="46" rx="14" fill="#f2d2ad" stroke={stroke} strokeWidth="2" />
          <circle cx="816" cy="360" r="11" fill="#ffffff" stroke={stroke} strokeWidth="1.4" />
          <circle cx="854" cy="360" r="11" fill="#ffffff" stroke={stroke} strokeWidth="1.4" />
        </g>
      ) : (
        /* Vùng đất mở rộng chưa mở khóa (Blueprint mờ tinh tế kiểu Adorable Home) */
        <g>
          <rect x="708" y="0" width="272" height="560" fill="#f5eadc" opacity="0.82" />
          <rect x="720" y="24" width="244" height="512" rx="22" fill="url(#ahw-blueprint)" stroke="#c5a68a" strokeWidth="2.5" strokeDasharray="10 8" />
        </g>
      )}

      {/* ======================================================================= */}
      {/* CÁNH TRÁI (x: 0..270) — GÓC SÂN CHƠI & SPA HĨM XÍ (MỞ KHÓA LEVEL 3)     */}
      {/* ======================================================================= */}
      {hasPetZone ? (
        <g>
          <rect x="266" y="20" width="8" height="228" fill="#e6cfba" stroke={stroke} strokeWidth="1.5" />
          {/* Nhà gỗ nhỏ cho Hĩm & Xí */}
          <path d="M56,196 L112,150 L168,196 Z" fill="#e8a598" stroke={stroke} strokeWidth="2.1" strokeLinejoin="round" />
          <rect x="68" y="196" width="88" height="68" rx="6" fill="#fff6e8" stroke={stroke} strokeWidth="2" />
          <path d="M96,264 L96,226 A16,16 0 0 1 128,226 L128,264 Z" fill="#8f6c56" stroke={stroke} strokeWidth="1.8" />
          {/* Bồn tắm Pet Spa bong bóng */}
          <ellipse cx="186" cy="348" rx="50" ry="26" fill="#d4eff7" stroke={stroke} strokeWidth="2" />
          <ellipse cx="186" cy="342" rx="42" ry="18" fill="#eefaff" stroke="#9bc4cb" strokeWidth="1.5" />
          <circle cx="164" cy="326" r="7" fill="#ffffff" stroke="#9bc4cb" strokeWidth="1.2" opacity="0.9" />
          <circle cx="178" cy="320" r="9" fill="#ffffff" stroke="#9bc4cb" strokeWidth="1.2" opacity="0.9" />
          <circle cx="204" cy="328" r="6" fill="#ffffff" stroke="#9bc4cb" strokeWidth="1.2" opacity="0.9" />
          {/* Thảm chơi & bóng của 2 bé cún */}
          <ellipse cx="96" cy="392" rx="56" ry="24" fill="#fde4e8" stroke="#e4b2bd" strokeWidth="2" />
          <circle cx="78" cy="390" r="10" fill="#fae09e" stroke={stroke} strokeWidth="1.5" />
        </g>
      ) : (
        <g>
          <rect x="0" y="0" width="272" height="560" fill="#f5eadc" opacity="0.82" />
          <rect x="16" y="24" width="244" height="512" rx="22" fill="url(#ahw-blueprint)" stroke="#c5a68a" strokeWidth="2.5" strokeDasharray="10 8" />
        </g>
      )}

      {/* ======================================================================= */}
      {/* LEVEL 4: DÂY ĐÈN CỔ TÍCH & GIÀN HOA TOÀN NHÀ                            */}
      {/* ======================================================================= */}
      {hasGardenUpgrade && (
        <g>
          <path d="M20,34 Q245,86 490,34 Q735,86 960,34" stroke="#9b785d" strokeWidth="2" fill="none" />
          {[90, 175, 260, 345, 430, 550, 635, 720, 805, 890].map((cx, i) => (
            <g key={cx}>
              <circle cx={cx} cy={i % 2 === 0 ? 54 : 62} r="9" fill="#fde68a" opacity="0.35" />
              <circle cx={cx} cy={i % 2 === 0 ? 54 : 62} r="4.5" fill="#fef08a" stroke="#d97706" strokeWidth="1" />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
};
