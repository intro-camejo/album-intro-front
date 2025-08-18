import { create } from 'zustand';
import type { User } from '../types/api';

interface AuthState {
  readonly accessToken: string | null;
  readonly refreshToken: string | null;
  readonly user: User | null;
  readonly isAuthenticated: boolean;
  setTokens: (accessToken: string, refreshToken: string) => void;
  setUser: (user: User) => void;
  login: (accessToken: string, refreshToken: string, user: User) => void;
  logout: () => void;
}

interface StoredAuthData {
  accessToken: string | null;
  refreshToken: string | null;
  user: User | null;
  isAuthenticated: boolean;
}

const LOCAL_STORAGE_KEY = 'backoffice-auth' as const;

const DEFAULT_AUTH_STATE: StoredAuthData = {
  accessToken: null,
  refreshToken: null,
  user: null,
  isAuthenticated: false,
} as const;

/**
 * Loads authentication data from localStorage with error handling
 * @returns Stored auth data or default state if loading fails
 */
const loadAuthFromStorage = (): StoredAuthData => {
  try {
    const data = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!data) return DEFAULT_AUTH_STATE;
    
    const parsed: unknown = JSON.parse(data);
    if (typeof parsed !== 'object' || parsed === null) {
      return DEFAULT_AUTH_STATE;
    }
    
    const authData = parsed as Record<string, unknown>;
    return {
      accessToken: typeof authData.accessToken === 'string' ? authData.accessToken : null,
      refreshToken: typeof authData.refreshToken === 'string' ? authData.refreshToken : null,
      user: authData.user && typeof authData.user === 'object' ? authData.user as User : null,
      isAuthenticated: Boolean(authData.accessToken),
    };
  } catch (error) {
    console.error('Failed to load auth data from localStorage:', error);
    return DEFAULT_AUTH_STATE;
  }
};

/**
 * Saves authentication data to localStorage
 * @param authData - The auth data to save
 */
const saveAuthToStorage = (authData: StoredAuthData): void => {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(authData));
  } catch (error) {
    console.error('Failed to save auth data to localStorage:', error);
  }
};

/**
 * Removes authentication data from localStorage
 */
const clearAuthFromStorage = (): void => {
  try {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear auth data from localStorage:', error);
  }
};

export const useAuthStore = create<AuthState>((set) => ({
  ...loadAuthFromStorage(),
  
  setTokens: (accessToken: string, refreshToken: string): void => {
    set((state) => {
      const newState: AuthState = {
        ...state,
        accessToken,
        refreshToken,
        isAuthenticated: Boolean(accessToken),
      };
      saveAuthToStorage({
        accessToken,
        refreshToken,
        user: state.user,
        isAuthenticated: Boolean(accessToken),
      });
      return newState;
    });
  },
  
  setUser: (user: User): void => {
    set((state) => {
      const newState: AuthState = { ...state, user };
      saveAuthToStorage({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        user,
        isAuthenticated: state.isAuthenticated,
      });
      return newState;
    });
  },
  
  login: (accessToken: string, refreshToken: string, user: User): void => {
    set(() => {
      const newState: AuthState = {
        accessToken,
        refreshToken,
        user,
        isAuthenticated: true,
      };
      saveAuthToStorage({
        accessToken,
        refreshToken,
        user,
        isAuthenticated: true,
      });
      return newState;
    });
  },
  
  logout: (): void => {
    set(() => {
      clearAuthFromStorage();
      return DEFAULT_AUTH_STATE;
    });
  },
})); 