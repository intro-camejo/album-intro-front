import React, { useState } from 'react';
import { Box, Button, Input, Heading, Text, VStack } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { login } from '../api/auth';
import { useAuthStore } from '../store/auth';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const loginStore = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await login(email, password);
      
      loginStore.login(data.accessToken, data.refreshToken, data.user);
      
      // Check if user is admin after login - they will be redirected by route protection
      if (data.user.role === 'admin') {
        setError('Los administradores no pueden acceder al álbum. Use el panel de administración.');
        return;
      }
      
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al iniciar sesión');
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
      <Heading mb={6} textAlign="center" color="darkBlue">Iniciar sesión</Heading>
      <form onSubmit={handleSubmit}>
        <VStack gap={4} align="stretch">
          <Box>
            <Text mb={1} color="darkBlue">Correo electrónico</Text>
            <Input type="email" value={email} onChange={e => setEmail(e.target.value)} autoFocus required bg="white" />
          </Box>
          <Box>
            <Text mb={1} color="darkBlue">Contraseña</Text>
            <Input type="password" value={password} onChange={e => setPassword(e.target.value)} required bg="white" />
          </Box>
          {error && (
            <Box color="red" p={2} borderRadius="md" bg="cream">{error}</Box>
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
            Ingresar
          </Button>
        </VStack>
      </form>
    </Box>
  );
};

export default LoginPage; 