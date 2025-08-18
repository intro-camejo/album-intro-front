export type Sticker = {
  id: string;
  name: string;
  description: string;
  image: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  number: number;
  isCollected: boolean;
  aspectRatio?: '4:3' | '1:1';
};

export type AlbumPage = {
  pageNumber: number;
  themeName: string;
  themeId: number;
  collectedInTheme: number;
  totalStickersInTheme: number;
  stickers: Sticker[];
};

export type Album = {
  totalPages: number;
  totalStickers: number;
  collectedStickers: number;
  pages: AlbumPage[];
}; 