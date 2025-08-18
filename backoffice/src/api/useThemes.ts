import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from './axios';

// Add DTO types
export type CreateThemeDto = { name: string; order: number };
export type UpdateThemeDto = { id: number; name: string; order: number };

export const useThemes = () => {
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['themes'],
    queryFn: async () => {
      const res = await axios.get('/themes');
      return res.data;
    }
  });

  const createTheme = useMutation<unknown, unknown, CreateThemeDto>(
    (newTheme) => axios.post('/themes', newTheme),
    { onSuccess: () => queryClient.invalidateQueries({ queryKey: ['themes'] }) }
  );

  const updateTheme = useMutation<unknown, unknown, UpdateThemeDto>(
    ({ id, ...updates }) => axios.put(`/themes/${id}`, updates),
    { onSuccess: () => queryClient.invalidateQueries({ queryKey: ['themes'] }) }
  );

  const deleteTheme = useMutation(
    (id) => axios.delete(`/themes/${id}`),
    { onSuccess: () => queryClient.invalidateQueries({ queryKey: ['themes'] }) }
  );

  return {
    themes: data,
    isLoading,
    error,
    createTheme,
    updateTheme,
    deleteTheme,
  };
}; 