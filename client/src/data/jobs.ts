import type { CharacterRole } from '../../../shared/types';

export interface JobConfig {
  id: string;
  title: string;
  emoji: string;
  role: CharacterRole | 'both';
  durationSeconds: number;
  energyCost: number;
  baseSalary: number;
  kpiTarget: number;
  description: string;
}

export const JOBS_CATALOG: JobConfig[] = [
  {
    id: 'food_delivery',
    title: 'Giao Đồ Ăn (Né Chướng Ngại)',
    emoji: '🛵',
    role: 'male',
    durationSeconds: 180,
    energyCost: 25,
    baseSalary: 180000,
    kpiTarget: 24,
    description: 'Lái xe né toàn bộ chướng ngại vật (va chạm >35% sẽ bị thương đi Bác Sĩ!).',
  },
  {
    id: 'cashier',
    title: 'Nhân Viên Thu Ngân',
    emoji: '🧾',
    role: 'male',
    durationSeconds: 180,
    energyCost: 20,
    baseSalary: 165000,
    kpiTarget: 16,
    description: 'Quét mã vạch nhanh tay và thối đúng mệnh giá tiền cho khách.',
  },
  {
    id: 'restaurant_server',
    title: 'Đứng Quầy Trà Sữa',
    emoji: '🧋',
    role: 'female',
    durationSeconds: 180,
    energyCost: 22,
    baseSalary: 175000,
    kpiTarget: 18,
    description: 'Pha chế đúng công thức topping và bưng ra đúng yêu cầu của khách.',
  },
  {
    id: 'livestream_sales',
    title: 'Livestream Chốt Đơn',
    emoji: '📱',
    role: 'female',
    durationSeconds: 180,
    energyCost: 25,
    baseSalary: 200000,
    kpiTarget: 22,
    description: 'Ghim đúng sản phẩm khách hỏi, chốt đơn liên hoàn và chặn comment spam!',
  },
  {
    id: 'cake_shop',
    title: 'Tiệm Bánh Kem Dì Út',
    emoji: '🍰',
    role: 'female',
    durationSeconds: 180,
    energyCost: 22,
    baseSalary: 190000,
    kpiTarget: 15,
    description: 'Canh nhiệt nướng cốt bánh không cháy -> phết kem -> gắn topping giao bánh sinh nhật!',
  },
  {
    id: 'sticky_rice',
    title: 'Tiệm Xôi Xá Xíu Đầu Hẻm',
    emoji: '🍚',
    role: 'both',
    durationSeconds: 180,
    energyCost: 20,
    baseSalary: 175000,
    kpiTarget: 18,
    description: 'Múc xôi nóng, gắp đúng xá xíu/chả/trứng cút và gói lá chuối hay hộp giấy theo ý khách.',
  },
  {
    id: 'orchid_pot',
    title: 'Ghép Chậu Lan Hồ Điệp',
    emoji: '🪴',
    role: 'female',
    durationSeconds: 180,
    energyCost: 24,
    baseSalary: 220000,
    kpiTarget: 14,
    description: 'Chọn đúng dáng chậu 3-5 cành, ghép đúng màu hoa lan và thắt nơ hợp đồng VIP!',
  },
  {
    id: 'flower_garden',
    title: 'Vườn Hoa Đà Lạt',
    emoji: '🌱',
    role: 'female',
    durationSeconds: 180,
    energyCost: 20,
    baseSalary: 160000,
    kpiTarget: 18,
    description: 'Gieo hạt, tưới nước, bắt sâu -> Đạt KPI tặng thêm 6 bó hoa tươi miễn phí vào Kho Tiệm Hoa!',
  },
  {
    id: 'mystery_fishing',
    title: 'Câu Cá Hố Xoáy Bí Ẩn',
    emoji: '🎣',
    role: 'both',
    durationSeconds: 180,
    energyCost: 18,
    baseSalary: 185000,
    kpiTarget: 14,
    description: 'Canh phao rung bấm giật cần đúng vùng xanh để kéo cá lớn & cá vàng may mắn!',
  },
  {
    id: 'fashion_boutique',
    title: 'Phối Đồ & Bán Quần Áo',
    emoji: '👗',
    role: 'both',
    durationSeconds: 180,
    energyCost: 20,
    baseSalary: 195000,
    kpiTarget: 15,
    description: 'Đọc hoàn cảnh của khách -> phối Áo + Quần/Váy + Giày trực tiếp lên model BASICSBODY!',
  },
];
