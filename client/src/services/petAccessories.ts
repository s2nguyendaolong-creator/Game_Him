import type { PetId } from '../../../shared/types';

export type PetAccessoryId = 'none' | 'bell' | 'scarf' | 'bow' | 'crown' | 'noel' | 'tet_aodai';

export interface PetAccessoryDef {
  id: PetAccessoryId;
  name: string;
  emoji: string;
  desc: string;
}

export const PET_ACCESSORIES: PetAccessoryDef[] = [
  { id: 'none', name: 'Mặc định', emoji: '🐾', desc: 'Tự nhiên dễ thương' },
  { id: 'bell', name: 'Vòng Cổ Chuông', emoji: '🔔', desc: 'Chuông vàng leng keng' },
  { id: 'scarf', name: 'Khăn Len Đỏ', emoji: '🧣', desc: 'Ấm áp mùa đông' },
  { id: 'bow', name: 'Nơ Hồng Cài Tai', emoji: '🎀', desc: 'Dễ thương ngọt ngào' },
  { id: 'crown', name: 'Vương Miện Nhỏ', emoji: '👑', desc: 'Boss nhỏ của căn nhà' },
  {
    id: 'noel',
    name: 'Skin Lễ Hội Noel',
    emoji: '🎄',
    desc: 'Hĩm, Xí, Sâu & Tẹt mặc đồ Giáng Sinh vẽ tay siêu cưng!',
  },
  {
    id: 'tet_aodai',
    name: 'Skin Lễ Hội Tết',
    emoji: '🧧',
    desc: 'Áo Dài gấm đỏ hoa mai & mấn Tết rực rỡ cho Sâu & Tẹt!',
  },
];

const STORAGE_KEY = 'himxi_pet_accessories_v1';
const EVENT_NAME = 'himxi:pet-accessory-changed';

export function loadPetAccessories(): Record<PetId, PetAccessoryId> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Record<PetId, PetAccessoryId>>;
      return {
        him: parsed.him || 'bell',
        xi: parsed.xi || 'bow',
        sau: parsed.sau || 'scarf',
        tet: parsed.tet || 'crown',
      };
    }
  } catch {
    // ignore
  }
  return { him: 'bell', xi: 'bow', sau: 'scarf', tet: 'crown' };
}

export function setPetAccessory(petId: PetId, acc: PetAccessoryId): Record<PetId, PetAccessoryId> {
  const next = { ...loadPetAccessories(), [petId]: acc };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: next }));
  } catch {
    // ignore
  }
  return next;
}

export function onPetAccessoryChange(
  cb: (val: Record<PetId, PetAccessoryId>) => void
): () => void {
  const handler = (e: Event) => {
    const ce = e as CustomEvent<Record<PetId, PetAccessoryId>>;
    cb(ce.detail || loadPetAccessories());
  };
  window.addEventListener(EVENT_NAME, handler);
  return () => window.removeEventListener(EVENT_NAME, handler);
}
