import axiosInstance from './axios';

export const getAlumnos = async (page?: number, limit?: number, sortBy?: string, sortOrder?: string, search?: string) => {
  const params = new URLSearchParams();
  if (page) params.append('page', page.toString());
  if (limit) params.append('limit', limit.toString());
  if (sortBy) params.append('sortBy', sortBy);
  if (sortOrder) params.append('sortOrder', sortOrder);
  if (search) params.append('search', search);
  
  const response = await axiosInstance.get(`/users/alumnos?${params.toString()}`);
  return response.data;
};

export const addAlumno = async (alumno: {
  nombre: string;
  apellido: string;
  padron: string;
  email: string;
}) => {
  const response = await axiosInstance.post('/users/alumnos', {
    ...alumno,
    password: alumno.padron, // Por defecto, password = padron
    role: 'alumno',
  });
  return response.data;
};

export const bulkUploadAlumnos = async (formData: FormData) => {
  const response = await axiosInstance.post('/alumnos/upload-csv', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const getAlumnoStickers = async (alumnoId: string) => {
  const response = await axiosInstance.get(`/users/alumnos/${alumnoId}/stickers`);
  return response.data;
};

export const sendPackToAlumno = async (alumnoId: string) => {
  const response = await axiosInstance.post(`/users/alumnos/${alumnoId}/send-pack`);
  return response.data;
};

export const sendEpicPackToAlumno = async (alumnoId: string) => {
  const response = await axiosInstance.post(`/users/alumnos/${alumnoId}/send-epic-pack`);
  return response.data;
};

export const getPackGenerationStats = async () => {
  const response = await axiosInstance.get('/users/pack-stats');
  return response.data;
};

export const deleteAlumno = async (alumnoId: string) => {
  const response = await axiosInstance.delete(`/users/alumnos/${alumnoId}`);
  return response.data;
};

export const sendPackToAllAlumnos = async () => {
  const response = await axiosInstance.post('/users/alumnos/send-pack-to-all');
  return response.data;
}; 