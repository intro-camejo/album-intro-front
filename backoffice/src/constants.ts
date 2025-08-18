/**
 * Shared constants for the backoffice application
 */

import type { StickerRarity } from './types/api';
import { HiHome, HiUsers, HiUserGroup, HiColorSwatch, HiPhotograph, HiGift } from 'react-icons/hi';

// Sticker rarity styling constants
export const RARITY_COLORS: Record<StickerRarity, string> = {
  common: '#3C3D37',
  rare: '#89AC46',
  epic: '#58A0C8',
  legendary: '#E9A319',
} as const;

export const RARITY_LABELS: Record<StickerRarity, string> = {
  common: 'Common',
  rare: 'Rare',
  epic: 'Epic',
  legendary: 'Legendary',
} as const;

// Sticker rarity order for sorting and display
export const STICKER_RARITY_ORDER: readonly StickerRarity[] = [
  'common',
  'rare',
  'epic',
  'legendary',
] as const;

// Rarity options for filters and forms
export const RARITY_OPTIONS: readonly Array<{
  readonly value: StickerRarity | '';
  readonly label: string;
}> = [
  { value: '', label: 'Todas' },
  { value: 'common', label: RARITY_LABELS.common },
  { value: 'rare', label: RARITY_LABELS.rare },
  { value: 'epic', label: RARITY_LABELS.epic },
  { value: 'legendary', label: RARITY_LABELS.legendary },
] as const;

// Navigation items for sidebar
export const NAV_ITEMS: readonly Array<{
  readonly label: string;
  readonly path: string;
  readonly icon?: any;
}> = [
  { label: 'Panel Principal', path: '/', icon: HiHome },
  { label: 'Alumnos', path: '/alumnos', icon: HiUsers },
  { label: 'Administradores', path: '/admins', icon: HiUserGroup },
  { label: 'Temas', path: '/themes', icon: HiColorSwatch },
  { label: 'Figuritas', path: '/stickers', icon: HiPhotograph },
  { label: 'Premios de clase', path: '/premios', icon: HiGift },
] as const;