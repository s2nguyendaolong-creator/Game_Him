import type { RenovationSlotId } from '../../../shared/types';

export interface RenovationStyleOption {
  id: string;
  label: string;
  swatch: string;
  accent: string;
  price: number;
}

export interface RenovationSlotDef {
  id: RenovationSlotId;
  name: string;
  emoji: string;
  fxPos: { x: number; y: number }; // Tọa độ % trên 980x560 để nổ hiệu ứng lột xác
  options: RenovationStyleOption[];
}

export const LIVING_RENOVATION_SLOTS: RenovationSlotDef[] = [
  {
    id: 'wall',
    name: 'Tường Phòng',
    emoji: '🎨',
    fxPos: { x: 52, y: 24 },
    options: [
      { id: 'default', label: 'Kem Ấm Cổ Điển', swatch: '#fff5e6', accent: '#e6d3bd', price: 0 },
      { id: 'mint', label: 'Xanh Mint Pastel', swatch: '#dff4ec', accent: '#a7d7c5', price: 150000 },
      { id: 'blush', label: 'Hồng Phấn Dịu', swatch: '#fde9ee', accent: '#f4bfc7', price: 150000 },
    ],
  },
  {
    id: 'floor',
    name: 'Sàn Gỗ',
    emoji: '🪵',
    fxPos: { x: 50, y: 68 },
    options: [
      { id: 'default', label: 'Gỗ Mật Ong', swatch: '#e6c195', accent: '#c8a176', price: 0 },
      { id: 'nordic', label: 'Sồi Sáng Bắc Âu', swatch: '#f3e3cb', accent: '#d8c3a5', price: 180000 },
      { id: 'walnut', label: 'Óc Chó Sang Trọng', swatch: '#b98b63', accent: '#8c6240', price: 220000 },
    ],
  },
  {
    id: 'curtain',
    name: 'Rèm Cửa Sổ',
    emoji: '🪟',
    fxPos: { x: 42, y: 26 },
    options: [
      { id: 'default', label: 'Voan Hồng Phấn', swatch: '#f9dfe4', accent: '#e598a6', price: 0 },
      { id: 'linen', label: 'Linen Kem Nhật', swatch: '#f6ecd9', accent: '#d6ba94', price: 140000 },
      { id: 'sky', label: 'Xanh Biển Nhạt', swatch: '#d2ebf7', accent: '#84b9d4', price: 140000 },
    ],
  },
  {
    id: 'sofa',
    name: 'Ghế Sofa',
    emoji: '🛋️',
    fxPos: { x: 53, y: 45 },
    options: [
      { id: 'default', label: 'Xanh Sage Mát', swatch: '#a9c5a0', accent: '#bed6b6', price: 0 },
      { id: 'pink', label: 'Hồng Kem Pastel', swatch: '#f4bfc7', accent: '#fde2e6', price: 250000 },
      { id: 'leather', label: 'Nâu Da Bò Sang', swatch: '#c68b59', accent: '#dda15e', price: 300000 },
    ],
  },
  {
    id: 'rug_table',
    name: 'Thảm & Bàn Trà',
    emoji: '🍵',
    fxPos: { x: 52, y: 68 },
    options: [
      { id: 'default', label: 'Tròn Gỗ Kem', swatch: '#fcf5e8', accent: '#c3d4b8', price: 0 },
      { id: 'japan', label: 'Nhật Bản Tối Giản', swatch: '#e8e2d0', accent: '#8ca67c', price: 200000 },
      { id: 'daisy', label: 'Hoa Cúc Pastel', swatch: '#fff2cc', accent: '#f4a261', price: 220000 },
    ],
  },
  {
    id: 'pet_bed',
    name: 'Góc Hĩm & Xí',
    emoji: '🐾',
    fxPos: { x: 35, y: 64 },
    options: [
      { id: 'default', label: 'Nệm Mây Ấm', swatch: '#f7e2c8', accent: '#e2c2a2', price: 0 },
      { id: 'princess', label: 'Nệm Hồng Nhung', swatch: '#fbcfe8', accent: '#f472b6', price: 180000 },
      { id: 'woodhouse', label: 'Nệm Vương Quốc Cún', swatch: '#dbeafe', accent: '#60a5fa', price: 260000 },
    ],
  },
];
