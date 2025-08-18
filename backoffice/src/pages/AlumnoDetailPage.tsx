import React, { useState } from 'react';
import {
  Box, Button, Heading, Spinner, Text, Flex, Badge, HStack, VStack, Table, Icon, Portal, Dialog, CloseButton
} from '@chakra-ui/react';
import { HiArrowLeft, HiTrash, HiGift } from 'react-icons/hi';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useNavigate } from 'react-router-dom';
import { getAlumnoStickers, deleteAlumno, sendPackToAlumno, sendEpicPackToAlumno } from '../api/alumnos';
import { RARITY_COLORS, RARITY_LABELS } from '../constants';

const STATUS_COLORS = {
  Late: 'green',
  Nola: 'red'
};

const STATUS_LABELS = {
  Late: 'Late',
  Nola: 'Nola'
};

const FILTER_OPTIONS = [
  { value: 'Nola', label: 'Nola' },
  { value: 'Late', label: 'Late' },
  { value: 'Todas', label: 'Todas' }
];

const AlumnoDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('Nola');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['alumno-stickers', id],
    queryFn: () => getAlumnoStickers(id!),
    enabled: !!id,
  });

  const deleteAlumnoMutation = useMutation(deleteAlumno, {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alumnos'] });
      navigate('/alumnos');
    },
    onError: (err: any) => {
      console.error(err.response?.data?.message || 'Error al eliminar alumno');
    },
  });

  const sendPackMutation = useMutation(sendPackToAlumno, {
    onSuccess: () => {
      console.log('Pack enviado exitosamente');
    },
    onError: (err: any) => {
      console.error(err.response?.data?.message || 'Error al enviar pack');
    },
  });

  const sendEpicPackMutation = useMutation(sendEpicPackToAlumno, {
    onSuccess: () => {
      console.log('Pack épico enviado exitosamente');
    },
    onError: (err: any) => {
      console.error(err.response?.data?.message || 'Error al enviar pack épico');
    },
  });

  const handleBack = () => {
    navigate('/alumnos');
  };

  const handleDelete = () => {
    if (id) {
      deleteAlumnoMutation.mutate(id);
      setDeleteModalOpen(false);
    }
  };

  const handleSendPack = () => {
    if (id) {
      sendPackMutation.mutate(id);
    }
  };

  const handleSendEpicPack = () => {
    if (id) {
      sendEpicPackMutation.mutate(id);
    }
  };

  const filteredStickers = data?.stickers?.filter((sticker: any) => {
    if (statusFilter === 'Todas') return true;
    return sticker.status === statusFilter;
  }) || [];

  if (isLoading) {
    return (
      <Flex justify="center" align="center" h="200px">
        <Spinner />
      </Flex>
    );
  }

  if (isError || !data) {
    return (
      <Box p={6} maxW="6xl" mx="auto">
        <Box color="red.500" p={4} textAlign="center">
          Error al cargar los detalles del alumno
        </Box>
      </Box>
    );
  }

  return (
    <Box p={6} maxW="6xl" mx="auto">
      <Flex justify="space-between" align="center" mb={6}>
        <Button variant="ghost" onClick={handleBack}>
          <Icon as={HiArrowLeft} boxSize="1em" mr={2} />
          Volver a la lista
        </Button>
        <HStack gap={3}>
          <Button
            colorScheme="green"
            onClick={handleSendPack}
            loading={sendPackMutation.isLoading}
          >
            <Icon as={HiGift} boxSize="1em" mr={2} />
            Enviar pack
          </Button>
          <Button
            bg="purple.600"
            color="white"
            _hover={{ bg: "purple.700", color: "white" }}
            onClick={handleSendEpicPack}
            loading={sendEpicPackMutation.isLoading}
          >
            <Icon as={HiGift} boxSize="1em" mr={2} />
            Enviar paquete sin repetidas
          </Button>
          <Button
            colorScheme="red"
            variant="outline"
            onClick={() => setDeleteModalOpen(true)}
          >
            <Icon as={HiTrash} boxSize="1em" mr={2} />
            Eliminar alumno
          </Button>
        </HStack>
      </Flex>

      {/* Alumno Info */}
      <Box bg="white" borderRadius="md" p={6} boxShadow="sm" mb={6}>
        <VStack align="start" gap={3}>
          <Heading size="lg">
            {data.alumno.nombre} {data.alumno.apellido}
          </Heading>
          <HStack gap={6} wrap="wrap">
            <Text><strong>Email:</strong> {data.alumno.email}</Text>
            <Text><strong>Padrón:</strong> {data.alumno.padron}</Text>
            <Text>
              <strong>Progreso:</strong> {data.progress.collected}/{data.progress.total} ({data.progress.percentage}%)
            </Text>
          </HStack>
        </VStack>
      </Box>

      {/* Filter */}
      <Box bg="white" borderRadius="md" p={4} boxShadow="sm" mb={4}>
        <HStack gap={4} align="center">
          <Text fontWeight="bold">Filtrar por estado:</Text>
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ maxWidth: '200px', padding: '8px', borderRadius: '4px', border: '1px solid #e2e8f0' }}
          >
            {FILTER_OPTIONS.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <Text color="gray.600">
            Mostrando {filteredStickers.length} de {data.stickers.length} figuritas
          </Text>
        </HStack>
      </Box>

      {/* Stickers Table */}
      <Box bg="white" borderRadius="md" p={4} boxShadow="sm">
        {filteredStickers.length === 0 ? (
          <Box color="gray.500" p={4} textAlign="center">
            No hay figuritas que coincidan con el filtro seleccionado.
          </Box>
        ) : (
          <Table.Root variant="outline" size="sm">
            <Table.Header>
              <Table.Row>
                <Table.ColumnHeader>Nombre</Table.ColumnHeader>
                <Table.ColumnHeader>Tema</Table.ColumnHeader>
                <Table.ColumnHeader>Número</Table.ColumnHeader>
                <Table.ColumnHeader>Rareza</Table.ColumnHeader>
                <Table.ColumnHeader>Estado</Table.ColumnHeader>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {filteredStickers.map((sticker: any) => (
                <Table.Row key={sticker.id}>
                  <Table.Cell>{sticker.name}</Table.Cell>
                  <Table.Cell>{sticker.theme}</Table.Cell>
                  <Table.Cell>{sticker.number}</Table.Cell>
                  <Table.Cell>
                    <Badge bg={RARITY_COLORS[sticker.rarity as keyof typeof RARITY_COLORS]} color="white" textTransform="capitalize">
                      {sticker.rarity}
                    </Badge>
                  </Table.Cell>
                  <Table.Cell>
                    <Badge colorScheme={STATUS_COLORS[sticker.status as keyof typeof STATUS_COLORS]}>
                      {STATUS_LABELS[sticker.status as keyof typeof STATUS_LABELS]}
                    </Badge>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Root>
        )}
      </Box>

      {/* Delete Confirmation Modal */}
      <Dialog.Root open={deleteModalOpen} onOpenChange={v => { if (!v) setDeleteModalOpen(false); }}>
        <Portal>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Content maxW="400px">
              <Dialog.Header>
                <Dialog.Title>Confirmar eliminación</Dialog.Title>
              </Dialog.Header>
              <Dialog.Body>
                <Text>
                  ¿Estás seguro de que deseas eliminar al alumno{' '}
                  <strong>{data?.alumno.nombre} {data?.alumno.apellido}</strong>?
                  Esta acción no se puede deshacer.
                </Text>
              </Dialog.Body>
              <Dialog.Footer>
                <Button variant="ghost" onClick={() => setDeleteModalOpen(false)}>
                  Cancelar
                </Button>
                <Button 
                  colorScheme="red" 
                  onClick={handleDelete}
                  loading={deleteAlumnoMutation.isLoading}
                >
                  Eliminar
                </Button>
              </Dialog.Footer>
              <CloseButton 
                size="sm" 
                onClick={() => setDeleteModalOpen(false)} 
                position="absolute" 
                top={2} 
                right={2} 
              />
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    </Box>
  );
};

export default AlumnoDetailPage;