import axios from 'axios';
import type { LoginRequest, LoginResponse, RefreshTokenRequest, RefreshTokenResponse } from '../types/api';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002';

/**
 * Authenticates an admin user with email and password
 * @param email - Admin's email address
 * @param password - Admin's password
 * @returns Promise resolving to login response with tokens and user data
 */
export const login = async (email: string, password: string): Promise<LoginResponse> => {
  const loginData: LoginRequest = { email, password };
  const response = await axios.post<LoginResponse>(`${API_URL}/auth/login`, loginData);
  return response.data;
};

/**
 * Refreshes an expired access token using a refresh token
 * @param refreshToken - The refresh token
 * @returns Promise resolving to new tokens
 */
export const refresh = async (refreshToken: string): Promise<RefreshTokenResponse> => {
  const refreshData: RefreshTokenRequest = { refreshToken };
  const response = await axios.post<RefreshTokenResponse>(`${API_URL}/auth/refresh`, refreshData);
  return response.data;
}; 