import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from './axios';
import type { StickerFilters, StickerListResponse } from '../types/api';

export interface UpdateStickerDto {
  readonly id: string;
  readonly formData: FormData;
}

export const useStickers = (filters: StickerFilters) => {
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery<StickerListResponse>({
    queryKey: ['stickers', filters],
    queryFn: async () => {
      const res = await axios.get<StickerListResponse>('/stickers', { params: filters });
      return res.data;
    }
  });

  const createSticker = useMutation({
    mutationFn: (formData: FormData) => axios.post('/stickers/upload', formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stickers'] });
      queryClient.invalidateQueries({ queryKey: ['themes'] });
    },
    onError: (error) => {
      console.error('Error creating sticker:', error);
    }
  });

  const updateSticker = useMutation({
    mutationFn: ({ id, formData }: UpdateStickerDto) => axios.put(`/stickers/${id}`, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stickers'] });
      queryClient.invalidateQueries({ queryKey: ['themes'] });
    },
    onError: (error) => {
      console.error('Error updating sticker:', error);
    }
  });

  const deleteSticker = useMutation({
    mutationFn: (id: string) => {
      console.log('Deleting sticker with ID:', id);
      return axios.delete(`/stickers/${id}`);
    },
    onSuccess: (data, variables) => {
      console.log('Successfully deleted sticker:', variables);
      queryClient.invalidateQueries({ queryKey: ['stickers'] });
      queryClient.invalidateQueries({ queryKey: ['themes'] });
    },
    onError: (error, variables) => {
      console.error('Error deleting sticker:', error);
      console.error('Failed to delete sticker ID:', variables);
    }
  });

  return {
    stickers: data,
    isLoading,
    error,
    createSticker,
    updateSticker,
    deleteSticker,
  };
}; 
