/**
 * Shared constants for the sticker album application
 */

import type { Sticker as AlbumSticker } from './types/album';
import type { StickerRarity } from './types/api';

// Sticker rarity styling constants
export const RARITY_COLORS: Record<StickerRarity, string> = {
  common: '#3C3D37',
  rare: '#89AC46',
  epic: '#58A0C8',
  legendary: '#E9A319',
} as const;

export const RARITY_BORDERS: Record<StickerRarity, string> = {
  common: '2px solid #3C3D37',
  rare: '2px solid #89AC46',
  epic: '2px solid #58A0C8',
  legendary: '2px solid #E9A319',
} as const;

// Sticker size constants
export const STICKER_SIZES = {
  BASE: 90,
  SM: 110,
  MD: 130,
  MULTIPLIER: 2,
} as const;

// Sticker rarity order for sorting
export const STICKER_RARITY_ORDER: readonly StickerRarity[] = [
  'common',
  'rare',
  'epic',
  'legendary',
] as const;

export type Sticker = AlbumSticker;

export const SIMULATED_PACK_STICKERS: Sticker[] = [
  {
    id: 'sim-1',
    name: 'Player One',
    image: '/stickers/player1.png',
    rarity: 'common',
    isCollected: false,
    pageNumber: 1,
    position: { row: 0, col: 0 },
    aspectRatio: '1:1',
  },
  {
    id: 'sim-2',
    name: 'Player Two',
    image: '/stickers/player2.png',
    rarity: 'rare',
    isCollected: false,
    pageNumber: 1,
    position: { row: 0, col: 1 },
    aspectRatio: '1:1',
  },
  {
    id: 'sim-3',
    name: 'Player Three',
    image: '/stickers/player3.png',
    rarity: 'epic',
    isCollected: false,
    pageNumber: 2,
    position: { row: 0, col: 2 },
    aspectRatio: '1:1',
  },
  {
    id: 'sim-4',
    name: 'Player Four',
    image: '/stickers/player4.png',
    rarity: 'common',
    isCollected: false,
    pageNumber: 2,
    position: { row: 0, col: 3 },
    aspectRatio: '1:1',
  },
  {
    id: 'sim-5',
    name: 'Player Five',
    image: '/stickers/player5.png',
    rarity: 'legendary',
    isCollected: false,
    pageNumber: 3,
    position: { row: 1, col: 0 },
    aspectRatio: '1:1',
  },
];

// Pack availability
export const PACK_CONFIG = {
  AVAILABLE_COUNT: 3,
} as const;

// Dialog/Modal configuration
export const DIALOG_CONFIG = {
  MAX_WIDTH: 700,
  RESPONSIVE_WIDTHS: ['90vw', '70vw', '50vw'] as const,
} as const;

// Mock data for repeated stickers
export interface RepeatedSticker {
  id: string;
  name: string;
  number: number;
  image: string;
  rarity: StickerRarity;
  pagenumber: number;
  quantity: number;
}

export const REPEATED_STICKERS: readonly RepeatedSticker[] = [
  {
    id: 's001',
    name: 'Lionel Messi',
    number: 10,
    image: 'https://www.cmtv.com.ar/imagenes_artistas/1540.webp',
    rarity: 'legendary',
    pagenumber: 1,
    quantity: 3,
  },
  {
    id: 's002',
    name: 'Cristiano Ronaldo',
    number: 7,
    image: 'https://www.cmtv.com.ar/imagenes_artistas/1540.webp',
    rarity: 'legendary',
    pagenumber: 1,
    quantity: 2,
  },
  {
    id: 's003',
    name: 'Jude Bellingham',
    number: 22,
    image: 'https://www.cmtv.com.ar/imagenes_artistas/1540.webp',
    rarity: 'rare',
    pagenumber: 2,
    quantity: 4,
  },
  {
    id: 's004',
    name: 'Phil Foden',
    number: 47,
    image: 'https://www.cmtv.com.ar/imagenes_artistas/1540.webp',
    rarity: 'epic',
    pagenumber: 2,
    quantity: 1,
  },
  {
    id: 's005',
    name: 'Bukayo Saka',
    number: 7,
    image: 'https://www.cmtv.com.ar/imagenes_artistas/1540.webp',
    rarity: 'common',
    pagenumber: 3,
    quantity: 5,
  },
]; 