import React, { useState } from 'react';
import { Box, Button, Input, Heading, Text, VStack } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/auth';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002';

const ChangePasswordPage: React.FC = () => {
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();
  const { accessToken, user, setUser } = useAuthStore();

  if (!user) {
    navigate('/login');
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      await axios.patch(
        `${API_URL}/users/password`,
        { newPassword },
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      setUser({ ...user, isFirstLogin: false });
      setSuccess('Contraseña actualizada correctamente.');
      setTimeout(() => navigate('/album'), 1000);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || 'Error al cambiar la contraseña');
      } else {
        setError('Error al cambiar la contraseña');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box maxW="sm" mx="auto" mt={16} p={8} borderRadius="lg" boxShadow="lg" bg="offWhite">
      {/* Logo */}
      <Box textAlign="center" mb={8}>
        <Text 
          fontSize={{ base: "lg", md: "xl" }} 
          fontWeight="bold" 
          color="darkBlue" 
          lineHeight="1.2"
        >
          El Álbum de Intro
        </Text>
        <Text 
          fontSize="sm" 
          color="blue" 
          mt={1}
          fontWeight="medium"
        >
          Introducción al Desarrollo de Software - FIUBA
        </Text>
      </Box>
      <Heading mb={6} textAlign="center" color="darkBlue">Cambiar contraseña</Heading>
      {user.isFirstLogin && (
        <Box mb={6} p={4} bg="blue.50" borderRadius="md" border="1px solid" borderColor="blue.200">
          <Text color="blue.700" fontSize="sm" textAlign="center">
            Bienvenido/a al álbum de figuritas. Para continuar, necesitas crear una nueva contraseña personalizada que reemplazará tu contraseña temporal.
          </Text>
        </Box>
      )}
      <form onSubmit={handleSubmit}>
        <VStack gap={4} align="stretch">
          <Box>
            <Text mb={1} color="darkBlue">Nueva contraseña</Text>
            <Input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} autoFocus required bg="white" />
          </Box>
          {error && (
            <Box color="red" p={2} borderRadius="md" bg="cream">{error}</Box>
          )}
          {success && (
            <Box color="blue" p={2} borderRadius="md" bg="cream">{success}</Box>
          )}
          <Button 
            type="submit" 
            bg="darkBlue" 
            color="white" 
            _hover={{ bg: "blue", color: "white" }} 
            loading={loading} 
            width="full" 
            fontWeight="bold"
          >
            Cambiar contraseña
          </Button>
        </VStack>
      </form>
    </Box>
  );
};

export default ChangePasswordPage; 