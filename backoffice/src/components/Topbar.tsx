import React from 'react';
import { Flex, Box, Button, Text } from '@chakra-ui/react';
import { useAuthStore } from '../store/auth';
import { useNavigate } from 'react-router-dom';

const Topbar: React.FC = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <Flex as="header" align="center" justify="space-between" p={4} bg="darkBlue" color="cream" boxShadow="md" width="100%">
      <Box fontWeight="bold" fontSize={{ base: 'md', md: 'lg' }} color="cream">
        Backoffice Álbum
      </Box>
      <Flex align="center" gap={4}>
        {user && (
          <Text fontSize="sm" color="cream">
            {user.nombre} {user.apellido} ({user.email})
          </Text>
        )}
        <Button colorScheme="red" size="sm" onClick={handleLogout} fontWeight="bold">
          Cerrar sesión
        </Button>
      </Flex>
    </Flex>
  );
};

export default Topbar; 