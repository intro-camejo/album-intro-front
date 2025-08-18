import { useEffect, useRef, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { socketService } from '../services/socket';
import { useAuthStore } from '../store/auth';

/**
 * Hook for managing socket connections and real-time updates
 */
export const useSocket = () => {
  const { isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();
  const isConnected = useRef(false);

  // Connect socket when authenticated
  useEffect(() => {
    if (isAuthenticated && !isConnected.current) {
      socketService.connect();
      isConnected.current = true;
    }

    if (!isAuthenticated && isConnected.current) {
      socketService.disconnect();
      isConnected.current = false;
    }

    return () => {
      if (isConnected.current) {
        socketService.disconnect();
        isConnected.current = false;
      }
    };
  }, [isAuthenticated]);

  const subscribeToDailyPrizes = useCallback(() => {
    const handleUpdate = (data: any) => {
      console.log('Daily prizes updated:', data);
      
      // Invalidate relevant queries to trigger refetch
      queryClient.invalidateQueries({ queryKey: ['daily-prizes', 'today'] });
      queryClient.invalidateQueries({ queryKey: ['daily-prizes', 'history'] });
    };

    socketService.subscribeToDailyPrizes(handleUpdate);

    // Return cleanup function
    return () => {
      socketService.unsubscribeFromDailyPrizes(handleUpdate);
    };
  }, [queryClient]);

  return {
    subscribeToDailyPrizes,
    isConnected: isConnected.current,
    socket: socketService.getSocket(),
  };
};