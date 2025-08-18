import axiosInstance from './axios';

export interface StickerPack {
  id: number;
  userId: number;
  status: 'pending' | 'opened';
  type: 'normal' | 'epic';
  stickerIds: number[];
  createdAt: string;
  openedAt?: string;
  sentByAdminId?: number;
  sentByAdmin?: {
    id: number;
    nombre: string;
    apellido: string;
    email: string;
  };
}

export interface Sticker {
  id: number;
  name: string;
  description: string;
  image: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  number: number;
  themeId: number;
  theme: {
    id: number;
    name: string;
    order: number;
  };
}

export interface PackOpenResult {
  stickers: Sticker[];
  newStickers: Sticker[];
  duplicateStickers: Sticker[];
}

export interface UserInventoryItem {
  id: number;
  userId: number;
  stickerId: number;
  quantity: number;
  isPlacedInAlbum: boolean;
  obtainedAt: string;
  sticker: Sticker;
}

export interface UserInventory {
  inventory: UserInventoryItem[];
  totalStickers: number;
  uniqueStickers: number;
}

export const getPendingPacks = async (): Promise<StickerPack[]> => {
  const response = await axiosInstance.get('/users/packs/pending');
  return response.data;
};

export const openPack = async (packId: number): Promise<PackOpenResult> => {
  const response = await axiosInstance.post(`/users/packs/${packId}/open`);
  return response.data;
};

export const getUserInventory = async (): Promise<UserInventory> => {
  const response = await axiosInstance.get('/users/inventory');
  return response.data;
};