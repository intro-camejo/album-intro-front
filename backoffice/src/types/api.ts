/**
 * API-related types and interfaces for backoffice
 */

// Base API response structure
export interface ApiResponse<T = unknown> {
  data: T;
  message?: string;
  success: boolean;
}

// Pagination types
export interface PaginationMeta {
  page: number;
  totalPages: number;
  totalCount: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationMeta;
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

// Alumno (Student) types
export interface Alumno {
  id: string;
  nombre: string;
  apellido: string;
  padron: string;
  email: string;
  collectedStickers?: number;
  totalStickers?: number;
}

export interface CreateAlumnoRequest {
  nombre: string;
  apellido: string;
  padron: string;
  email: string;
}

export interface BulkUploadResult {
  success: number;
  errors: Array<{
    row: number;
    error: string;
  }>;
}

// Admin types
export interface Admin {
  id: string;
  email: string;
  nombre?: string;
  apellido?: string;
}

export interface CreateAdminRequest {
  email: string;
  nombre?: string;
  apellido?: string;
}

// Theme types
export interface Theme {
  id: string;
  name: string;
  description?: string;
}

export interface CreateThemeRequest {
  name: string;
  description?: string;
}

export interface UpdateThemeRequest extends CreateThemeRequest {
  id: string;
}

// Sticker types
export interface Sticker {
  id: string;
  name: string;
  description: string;
  image: string;
  rarity: StickerRarity;
  number: number;
  themeId: string;
}

export interface CreateStickerRequest {
  name: string;
  description: string;
  rarity: StickerRarity;
  themeId: string;
  image: File;
}

export interface UpdateStickerRequest extends Omit<CreateStickerRequest, 'image'> {
  id: string;
  image?: File;
}

export interface StickerFilters {
  name?: string;
  rarity?: StickerRarity | '';
  themeId?: string;
  limit?: number;
  offset?: number;
}

export interface StickerListResponse {
  items: Sticker[];
  total: number;
}

// Analytics types
export interface AnalyticsData {
  totalAlumnos: number;
  totalStickers: number;
  totalThemes: number;
  completionRate: number;
  stickersByRarity: Record<StickerRarity, number>;
  themeCompletion: Array<{
    themeId: string;
    themeName: string;
    completionRate: number;
  }>;
}

// Daily Prizes types
export interface DailyPrizeEntry {
  readonly id: string;
  readonly alumnoId: string;
  readonly alumno: {
    readonly id: string;
    readonly nombre: string;
    readonly apellido: string;
    readonly padron: string;
    readonly email: string;
  };
  readonly amount: number;
  readonly epicAmount: number;
  readonly date: string; // YYYY-MM-DD format
}

export interface CreateDailyPrizeRequest {
  readonly alumnoId: string;
  readonly amount: number;
  readonly epicAmount?: number;
}

export interface UpdateDailyPrizeRequest {
  readonly amount?: number;
  readonly epicAmount?: number;
}

export interface DailyPrizeHistory {
  readonly date: string; // YYYY-MM-DD format
  readonly entries: readonly DailyPrizeEntry[];
}

export interface SendDailyPrizesRequest {
  readonly date: string; // YYYY-MM-DD format
}

export interface DailyPrizeSearchResult {
  readonly id: string;
  readonly nombre: string;
  readonly apellido: string;
  readonly padron: string;
  readonly email: string;
}

// Utility types
export type StickerRarity = 'common' | 'rare' | 'epic' | 'legendary';

export type SortOrder = 'asc' | 'desc';

// Error response structure
export interface ApiError {
  message: string;
  statusCode: number;
  error?: string;
}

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
  'GET /alumnos': {
    request: {
      page?: number;
      limit?: number;
      sortBy?: string;
      sortOrder?: SortOrder;
      search?: string;
    };
    response: PaginatedResponse<Alumno>;
  };
  'POST /alumnos': {
    request: CreateAlumnoRequest;
    response: Alumno;
  };
  'POST /alumnos/bulk': {
    request: FormData;
    response: BulkUploadResult;
  };
  'GET /admins': {
    request: never;
    response: Admin[];
  };
  'POST /admins': {
    request: CreateAdminRequest;
    response: Admin;
  };
  'GET /themes': {
    request: never;
    response: Theme[];
  };
  'POST /themes': {
    request: CreateThemeRequest;
    response: Theme;
  };
  'PUT /themes/:id': {
    request: UpdateThemeRequest;
    response: Theme;
  };
  'DELETE /themes/:id': {
    request: never;
    response: void;
  };
  'GET /stickers': {
    request: StickerFilters;
    response: StickerListResponse;
  };
  'POST /stickers': {
    request: FormData;
    response: Sticker;
  };
  'PUT /stickers/:id': {
    request: FormData;
    response: Sticker;
  };
  'DELETE /stickers/:id': {
    request: never;
    response: void;
  };
  'GET /analytics': {
    request: never;
    response: AnalyticsData;
  };
}