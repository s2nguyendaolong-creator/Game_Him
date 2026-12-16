import type { AvatarOutfit, CharacterRole } from '../../../shared/types';

export const ASSET_BASE = '/assets/basicsbody';

export function assetUrl(id: string): string {
  return `${ASSET_BASE}/${id}.png`;
}

export interface AssetGroup {
  groupId: string;
  label: string;
  items: string[];
}

export const BODY_OPTIONS = [
  'basics_body1',
  'basics_body2',
  'basics_body3',
  'basics_body4',
  'basics_body5',
];

export const EYES_OPTIONS = [
  'basics_eyes1',
  'basics_eyes2',
  'basics_eyes3',
  'basics_eyes4',
  'basics_eyes5',
];

export const EYELASHES_OPTIONS = [
  'basics_eyelashes1',
  'basics_eyelashes2',
  'basics_eyelashes3',
  'basics_eyelashes4',
  'basics_eyelashes5',
];

export const EYEBROW_OPTIONS = [
  'basics_eyebrow1',
  'basics_eyebrow2',
  'basics_eyebrow3',
  'basics_eyebrow4',
  'basics_eyebrow5',
];

export const MOUTH_OPTIONS = [
  'basics_mouth1',
  'basics_mouth2',
  'basics_mouth3',
  'basics_mouth4',
];

export const HAIR_GROUPS: AssetGroup[] = [
  {
    groupId: 'hairE',
    label: 'Tóc Ngắn Xoăn (Nam / Cá tính)',
    items: ['basics_hairE_1', 'basics_hairE_2', 'basics_hairE_3', 'basics_hairE_4', 'basics_hairE_5'],
  },
  {
    groupId: 'hairD',
    label: 'Tóc Bob Ngắn',
    items: ['basics_hairD_1', 'basics_hairD_2', 'basics_hairD_3', 'basics_hairD_4', 'basics_hairD_5'],
  },
  {
    groupId: 'hairA',
    label: 'Tóc Dài Uốn Sóng',
    items: ['basics_hairA_1', 'basics_hairA_2', 'basics_hairA_3', 'basics_hairA_4', 'basics_hairA_5'],
  },
  {
    groupId: 'hairB',
    label: 'Tóc Đuôi Ngựa Cao',
    items: ['basics_hairB_1', 'basics_hairB_2', 'basics_hairB_3', 'basics_hairB_4'],
  },
  {
    groupId: 'hairC',
    label: 'Tóc Lỡ Uốn Bồng',
    items: ['basics_hairC_1', 'basics_hairC_2', 'basics_hairC_3', 'basics_hairC_4', 'basics_hairC_5'],
  },
];

export const TOP_GROUPS: AssetGroup[] = [
  {
    groupId: 'topA',
    label: 'Áo Thun Basic',
    items: ['basics_top1', 'basics_top2', 'basics_top3', 'basics_top4', 'basics_top5'],
  },
  {
    groupId: 'topB',
    label: 'Áo Hai Dây Nơ Ngực',
    items: ['basics_topB_1', 'basics_topB_2', 'basics_topB_3', 'basics_topB_4', 'basics_topB_5'],
  },
  {
    groupId: 'topC',
    label: 'Áo Quây Xếp Ly',
    items: ['basics_topC_1', 'basics_topC_2', 'basics_topC_3', 'basics_topC_4', 'basics_topC_5'],
  },
];

export const BOTTOM_GROUPS: AssetGroup[] = [
  {
    groupId: 'bottomA',
    label: 'Quần Lửng Năng Động',
    items: ['basics_bottom1', 'basics_bottom2', 'basics_bottom3', 'basics_bottom4', 'basics_bottom5'],
  },
  {
    groupId: 'bottomB',
    label: 'Chân Váy Quấn Dễ Thương',
    items: ['basics_bottomB_1', 'basics_bottomB_2', 'basics_bottomB_3', 'basics_bottomB_4', 'basics_bottomB_5'],
  },
  {
    groupId: 'bottomC',
    label: 'Quần Short Ngắn',
    items: ['basics_bottomC_1', 'basics_bottomC_2', 'basics_bottomC_3', 'basics_bottomC_4', 'basics_bottomC_5'],
  },
];

export const SHOE_OPTIONS = [
  'basics_shoes1',
  'basics_shoes2',
  'basics_shoes3',
  'basics_shoes4',
  'basics_shoes5',
];

export const DEFAULT_CLIENT_OUTFITS: Record<CharacterRole, AvatarOutfit> = {
  male: {
    body: 'basics_body1',
    eyes: 'basics_eyes1',
    eyelashes: 'basics_eyelashes3',
    eyebrow: 'basics_eyebrow1',
    mouth: 'basics_mouth2',
    hair: 'basics_hairE_1',
    top: 'basics_top1',
    bottom: 'basics_bottom1',
    shoes: 'basics_shoes1',
  },
  female: {
    body: 'basics_body1',
    eyes: 'basics_eyes2',
    eyelashes: 'basics_eyelashes1',
    eyebrow: 'basics_eyebrow2',
    mouth: 'basics_mouth2',
    hair: 'basics_hairA_2',
    top: 'basics_topB_1',
    bottom: 'basics_bottomB_1',
    shoes: 'basics_shoes2',
  },
};
