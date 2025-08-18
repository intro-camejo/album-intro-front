import axiosInstance from './axios';

export interface AnalyticsOverview {
  activeStudents: number;
  packsDelivered: number;
  packsOpened: number;
  averageCompletion: number;
}

export interface TopUser {
  userId: number;
  nombre: string;
  apellido: string;
  email: string;
  padron?: string;
  packsReceived?: number;
  placedStickers?: number;
  completionPercentage?: number;
}

export interface WeeklyData {
  week: string;
  packsDelivered?: number;
  uniqueStudents?: number;
}

export interface WeeklyStats {
  packsPerWeek: WeeklyData[];
  studentsPerWeek: WeeklyData[];
}

export const getAnalyticsOverview = async (): Promise<AnalyticsOverview> => {
  const response = await axiosInstance.get('/users/analytics/overview');
  return response.data;
};

export const getTopUsers = async (
  type: 'packs' | 'completion' = 'packs',
  limit: number = 10,
  offset: number = 0
): Promise<TopUser[]> => {
  const response = await axiosInstance.get('/users/analytics/top-users', {
    params: { type, limit, offset }
  });
  return response.data;
};

export const getWeeklyStats = async (): Promise<WeeklyStats> => {
  const response = await axiosInstance.get('/users/analytics/weekly-stats');
  return response.data;
};