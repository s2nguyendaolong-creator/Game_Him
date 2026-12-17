import type { CharacterRole } from '../../../shared/types';

export type FashionCollectionId = 'home_couple' | 'career' | 'festival';
export type FashionSlot = 'themeSet' | 'hat' | 'prop';

export interface FashionShopItem {
  id: string;
  name: string;
  emoji: string;
  collection: FashionCollectionId;
  slot: FashionSlot;
  price: number;
  primaryColor: string;
  accentColor: string;
  onlyRole?: CharacterRole;
  sprites: Partial<Record<CharacterRole, string>>;
  desc: string;
}

export const FASHION_COLLECTIONS: { id: FashionCollectionId; label: string; emoji: string }[] = [
  { id: 'home_couple', label: 'Đồ Đôi Ở Nhà', emoji: '🏠' },
  { id: 'career', label: 'Đồng Phục Nghề', emoji: '💼' },
  { id: 'festival', label: 'Mùa Lễ Hội', emoji: '🎉' },
];

export const FASHION_SHOP_ITEMS: FashionShopItem[] = [
  // ===== 1. ĐỒ ĐÔI Ở NHÀ =====
  {
    id: 'pajama_bear',
    name: 'Pajama Gấu Bông Đôi',
    emoji: '🧸',
    collection: 'home_couple',
    slot: 'themeSet',
    price: 120000,
    primaryColor: '#c8956c',
    accentColor: '#f6b3c6',
    sprites: {
      male: '/outfits/male_pajama_bear.png',
      female: '/outfits/female_pajama_bear.png',
    },
    desc: 'Bộ đồ ngủ liền thân tai gấu siêu ấm áp cho cả 2',
  },
  {
    id: 'couple_hoodie',
    name: 'Hoodie Đôi Pastel Hĩm Xí',
    emoji: '🧥',
    collection: 'home_couple',
    slot: 'themeSet',
    price: 150000,
    primaryColor: '#a7f3d0',
    accentColor: '#059669',
    sprites: {
      male: '/outfits/male_couple_hoodie.png',
      female: '/outfits/female_couple_hoodie.png',
    },
    desc: 'Áo hoodie xanh mint in hình cún Hĩm Xí cực xinh',
  },

  // ===== 2. ĐỒNG PHỤC NGHỀ NGHIỆP =====
  {
    id: 'career_shipper',
    name: 'Đồng Phục Shipper Giao Hàng',
    emoji: '🛵',
    collection: 'career',
    slot: 'themeSet',
    price: 140000,
    primaryColor: '#fb923c',
    accentColor: '#ffffff',
    sprites: {
      male: '/outfits/male_career_shipper.png',
      female: '/outfits/female_career_shipper.png',
    },
    desc: 'Áo khoác cam + mũ bảo hiểm năng động giao đồ ăn',
  },
  {
    id: 'career_florist',
    name: 'Tạp Dề Chủ Tiệm Hoa & Nông Dân',
    emoji: '💐',
    collection: 'career',
    slot: 'themeSet',
    price: 160000,
    primaryColor: '#a7c9a0',
    accentColor: '#facc15',
    sprites: {
      male: '/outfits/male_career_florist.png',
      female: '/outfits/female_career_florist.png',
    },
    desc: 'Tạp dề xanh sage, mũ rơm & bó hoa tươi rực rỡ',
  },

  // ===== 3. BỘ SƯU TẬP MÙA LỄ HỘI =====
  {
    id: 'fest_aodai',
    name: 'Áo Dài Tết Truyền Thống',
    emoji: '🧧',
    collection: 'festival',
    slot: 'themeSet',
    price: 250000,
    primaryColor: '#dc2626',
    accentColor: '#facc15',
    sprites: {
      male: '/outfits/male_fest_aodai.png',
      female: '/outfits/female_fest_aodai.png',
    },
    desc: 'Nam áo dài đỏ gấm khăn đóng • Nữ áo dài hoa đào du xuân',
  },
  {
    id: 'fest_noel',
    name: 'Đồ Noel Giáng Sinh Ấm Áp',
    emoji: '🎅',
    collection: 'festival',
    slot: 'themeSet',
    price: 220000,
    primaryColor: '#e11d48',
    accentColor: '#ffffff',
    sprites: {
      male: '/outfits/male_fest_noel.png',
      female: '/outfits/female_fest_noel.png',
    },
    desc: 'Áo choàng Noel đỏ viền bông trắng & mũ Giáng Sinh',
  },
  {
    id: 'fest_noel_reindeer',
    name: 'Áo Len Tuần Lộc Noel Đôi',
    emoji: '🦌',
    collection: 'festival',
    slot: 'themeSet',
    price: 240000,
    primaryColor: '#c84b4b',
    accentColor: '#fef3c7',
    sprites: {
      male: '/outfits/male_noel_reindeer.png',
      female: '/outfits/female_noel_reindeer.png',
    },
    desc: 'Áo len kem họa tiết tuần lộc, mũ sừng tuần lộc & bốt lông ấm áp',
  },
  {
    id: 'fest_beach',
    name: 'Đồ Đi Biển Mùa Hè Nắng Vàng',
    emoji: '🏖️',
    collection: 'festival',
    slot: 'themeSet',
    price: 185000,
    primaryColor: '#38bdf8',
    accentColor: '#fde047',
    sprites: {
      male: '/outfits/male_fest_beach.png',
      female: '/outfits/female_fest_beach.png',
    },
    desc: 'Nam sơ mi Hawaii mát mẻ • Nữ váy vàng mũ cói dạo biển',
  },
];

export const FASHION_ITEM_MAP: Record<string, FashionShopItem> = Object.fromEntries(
  FASHION_SHOP_ITEMS.map((item) => [item.id, item])
);

export function getFullSetSpriteUrl(role: CharacterRole, themeSetId?: string): string | null {
  if (!themeSetId) return null;
  const item = FASHION_ITEM_MAP[themeSetId];
  return item?.sprites[role] || null;
}
