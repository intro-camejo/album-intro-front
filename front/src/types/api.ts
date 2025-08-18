/**
 * API-related types and interfaces
 */

// Base API response structure
export interface ApiResponse<T = unknown> {
  data: T;
  message?: string;
  success: boolean;
}

// Error response structure
export interface ApiError {
  message: string;
  statusCode: number;
  error?: string;
}

// Authentication types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface RefreshTokenResponse {
  accessToken: string;
  refreshToken: string;
}

// User types
export interface User {
  id: number;
  email: string;
  role: 'admin' | 'alumno';
  nombre?: string;
  apellido?: string;
  padron?: string;
  isFirstLogin?: boolean;
}

// Pack types
export interface PackResponse {
  id: string;
  stickers: StickerResponse[];
  type: PackType;
}

export interface StickerResponse {
  id: string;
  name: string;
  description: string;
  image: string;
  rarity: StickerRarity;
  number: number;
  isCollected: boolean;
  aspectRatio?: AspectRatio;
}

export interface AlbumResponse {
  totalPages: number;
  totalStickers: number;
  collectedStickers: number;
  pages: AlbumPageResponse[];
}

export interface AlbumPageResponse {
  pageNumber: number;
  themeName: string;
  themeId: number;
  collectedInTheme: number;
  totalStickersInTheme: number;
  stickers: StickerResponse[];
}

// Utility types
export type PackType = 'normal' | 'epic';
export type StickerRarity = 'common' | 'rare' | 'epic' | 'legendary';
export type AspectRatio = '4:3' | '1:1';

// Request/Response mapping for type safety
export interface ApiEndpoints {
  'POST /auth/login': {
    request: LoginRequest;
    response: LoginResponse;
  };
  'POST /auth/refresh': {
    request: RefreshTokenRequest;
    response: RefreshTokenResponse;
  };
  'GET /album': {
    request: never;
    response: AlbumResponse;
  };
  'POST /packs/open': {
    request: { packId: string };
    response: PackResponse;
  };
}