import axiosInstance from './axios';

export const getAdmins = async () => {
  const response = await axiosInstance.get('/users/admins');
  return response.data;
};

export const addAdmin = async (admin: {
  nombre: string;
  apellido: string;
  email: string;
  password: string;
}) => {
  const response = await axiosInstance.post('/users/admins', {
    ...admin,
    role: 'admin',
  });
  return response.data;
};

export const changeOwnPassword = async (newPassword: string) => {
  const response = await axiosInstance.patch('/users/password', { newPassword });
  return response.data;
}; 