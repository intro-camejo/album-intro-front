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
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box maxW="sm" mx="auto" mt={24} p={8} borderRadius="lg" boxShadow="lg" bg="offWhite">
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
          <Button type="submit" colorScheme="brand" loading={loading} width="full" fontWeight="bold">
            Ingresar
          </Button>
        </VStack>
      </form>
    </Box>
  );
};

export default LoginPage; 