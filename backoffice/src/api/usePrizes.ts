import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from './axios';
import type { 
  DailyPrizeEntry, 
  DailyPrizeHistory, 
  CreateDailyPrizeRequest, 
  UpdateDailyPrizeRequest,
  SendDailyPrizesRequest,
  DailyPrizeSearchResult
} from '../types/api';

/**
 * Hook for managing daily prizes
 */
export const usePrizes = () => {
  const queryClient = useQueryClient();

  // Get today's prize entries
  const getTodayPrizes = useQuery<DailyPrizeEntry[]>({
    queryKey: ['daily-prizes', 'today'],
    queryFn: async () => {
      const today = new Date().toISOString().split('T')[0];
      const res = await axios.get<DailyPrizeEntry[]>(`/daily-prizes/date/${today}`);
      return res.data;
    },
    refetchInterval: 5000, // Refresh every 5 seconds for real-time updates
  });

  // Get prize history
  const getPrizeHistory = useQuery<DailyPrizeHistory[]>({
    queryKey: ['daily-prizes', 'history'],
    queryFn: async () => {
      const res = await axios.get<DailyPrizeHistory[]>('/daily-prizes/history');
      return res.data;
    },
  });

  // Search students for adding prizes
  const searchStudents = (query: string) => useQuery<DailyPrizeSearchResult[]>({
    queryKey: ['students', 'search', query],
    queryFn: async () => {
      if (!query.trim()) return [];
      const res = await axios.get<DailyPrizeSearchResult[]>(`/alumnos/search`, {
        params: { q: query, limit: 10 }
      });
      return res.data;
    },
    enabled: query.length > 0,
    staleTime: 30000, // Cache for 30 seconds
  });

  // Create daily prize entry
  const createPrizeEntry = useMutation({
    mutationFn: (data: CreateDailyPrizeRequest) => {
      return axios.post('/daily-prizes', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['daily-prizes', 'today'] });
    },
    onError: (error) => {
      console.error('Error creating prize entry:', error);
    }
  });

  // Update daily prize entry amount
  const updatePrizeEntry = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateDailyPrizeRequest }) => {
      return axios.put(`/daily-prizes/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['daily-prizes', 'today'] });
    },
    onError: (error) => {
      console.error('Error updating prize entry:', error);
    }
  });

  // Delete daily prize entry
  const deletePrizeEntry = useMutation({
    mutationFn: (id: string) => {
      return axios.delete(`/daily-prizes/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['daily-prizes', 'today'] });
    },
    onError: (error) => {
      console.error('Error deleting prize entry:', error);
    }
  });

  // Send daily prizes
  const sendDailyPrizes = useMutation({
    mutationFn: (data: SendDailyPrizesRequest) => {
      return axios.post('/daily-prizes/send', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['daily-prizes'] });
    },
    onError: (error) => {
      console.error('Error sending daily prizes:', error);
    }
  });

  return {
    // Queries
    todayPrizes: getTodayPrizes.data || [],
    prizeHistory: getPrizeHistory.data || [],
    isLoadingToday: getTodayPrizes.isLoading,
    isLoadingHistory: getPrizeHistory.isLoading,
    
    // Search
    searchStudents,
    
    // Mutations
    createPrizeEntry,
    updatePrizeEntry,
    deletePrizeEntry,
    sendDailyPrizes,
    
    // Loading states
    isCreating: createPrizeEntry.isPending,
    isUpdating: updatePrizeEntry.isPending,
    isDeleting: deletePrizeEntry.isPending,
    isSending: sendDailyPrizes.isPending,
  };
};