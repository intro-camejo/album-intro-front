import React, { useState } from 'react';
import {
  Box, Button, Heading, Spinner, VStack, Input, Text, Table
} from '@chakra-ui/react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getAdmins, addAdmin, changeOwnPassword } from '../api/admins';
import { useAuthStore } from '../store/auth';

const AdminsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ nombre: '', apellido: '', email: '', password: '' });
  const [pwForm, setPwForm] = useState({ newPassword: '' });
  const [pwSuccess, setPwSuccess] = useState('');
  const { user } = useAuthStore();

  const { data, isLoading, isError } = useQuery({ queryKey: ['admins'], queryFn: getAdmins });
  const addAdminMutation = useMutation(addAdmin, {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admins'] });
    },
    onError: (err: any) => {
      console.error(err.response?.data?.message || 'Error al agregar admin');
    },
  });
  const changePwMutation = useMutation(changeOwnPassword, {
    onSuccess: () => {
      setPwSuccess('Contraseña actualizada correctamente');
      setPwForm({ newPassword: '' });
    },
    onError: (err: any) => {
      console.error(err.response?.data?.message || 'Error al cambiar contraseña');
    },
  });

  const handleAddAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    addAdminMutation.mutate(form);
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPwSuccess('');
    changePwMutation.mutate(pwForm.newPassword);
  };

  return (
    <Box maxW="5xl" mx="auto" p={4}>
      <Heading mb={6} color="darkBlue">Gestión de administradores</Heading>
      <VStack align="stretch" gap={8}>
        <Box bg="cream" borderRadius="md" p={4} boxShadow="sm">
          <Heading size="md" mb={2} color="darkBlue">Agregar administrador</Heading>
          <form onSubmit={handleAddAdmin}>
            <VStack align="stretch" gap={2}>
              <Box>
                <Text mb={1} color="darkBlue">Nombre</Text>
                <Input value={form.nombre} onChange={e => setForm(f => ({ ...f, nombre: e.target.value }))} required bg="white" />
              </Box>
              <Box>
                <Text mb={1} color="darkBlue">Apellido</Text>
                <Input value={form.apellido} onChange={e => setForm(f => ({ ...f, apellido: e.target.value }))} required bg="white" />
              </Box>
              <Box>
                <Text mb={1} color="darkBlue">Correo electrónico</Text>
                <Input value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required bg="white" />
              </Box>
              <Box>
                <Text mb={1} color="darkBlue">Contraseña</Text>
                <Input type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required bg="white" />
              </Box>
              <Button type="submit" colorScheme="brand" loading={addAdminMutation.isLoading} fontWeight="bold">Agregar</Button>
            </VStack>
          </form>
        </Box>
        <Box bg="cream" borderRadius="md" p={4} boxShadow="sm">
          <Heading size="md" mb={2} color="darkBlue">Cambiar mi contraseña</Heading>
          <form onSubmit={handleChangePassword}>
            <VStack align="stretch" gap={2}>
              <Box>
                <Text mb={1} color="darkBlue">Nueva contraseña</Text>
                <Input type="password" value={pwForm.newPassword} onChange={e => setPwForm({ newPassword: e.target.value })} required bg="white" />
              </Box>
              <Button type="submit" colorScheme="brand" loading={changePwMutation.isLoading} fontWeight="bold">Cambiar contraseña</Button>
              {pwSuccess && <Box color="blue" p={2} borderRadius="md" bg="cream">{pwSuccess}</Box>}
            </VStack>
          </form>
        </Box>
        <Box bg="cream" borderRadius="md" p={4} boxShadow="sm">
          <Heading size="md" mb={2} color="darkBlue">Listado de administradores</Heading>
          {isLoading ? (
            <Spinner color="blue" />
          ) : isError ? (
            <Box color="red" p={2} borderRadius="md" bg="cream">Error al cargar administradores</Box>
          ) : data && data.length === 0 ? (
            <Box color="blue" p={2} borderRadius="md" bg="cream">No hay administradores registrados.</Box>
          ) : (
            <Table.Root variant="outline" size="sm">
              <Table.Header>
                <Table.Row>
                  <Table.ColumnHeader color="darkBlue">Nombre</Table.ColumnHeader>
                  <Table.ColumnHeader color="darkBlue">Apellido</Table.ColumnHeader>
                  <Table.ColumnHeader color="darkBlue">Correo</Table.ColumnHeader>
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {data && data.map((admin: any) => (
                  <Table.Row key={admin.id} bg={user?.id === admin.id ? 'blue' : undefined}>
                    <Table.Cell>{admin.nombre}</Table.Cell>
                    <Table.Cell>{admin.apellido}</Table.Cell>
                    <Table.Cell>{admin.email}</Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table.Root>
          )}
        </Box>
      </VStack>
    </Box>
  );
};

export default AdminsPage; 