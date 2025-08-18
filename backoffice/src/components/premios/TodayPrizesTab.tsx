import React, { useCallback, useEffect } from 'react';
import {
  VStack, Flex, Button, Table, IconButton, Text, Badge, Box, HStack
} from '@chakra-ui/react';
import { HiPlus, HiMinus, HiTrash } from 'react-icons/hi';
import { Toaster, toaster } from '../ui/toaster';
import { usePrizes } from '../../api/usePrizes';
import { useSocket } from '../../hooks/useSocket';
import StudentSearchInput from './StudentSearchInput';
import { DataStateWrapper } from '../common/loading-state';
import { LAYOUT } from '../../constants/ui';
import type { DailyPrizeEntry, DailyPrizeSearchResult } from '../../types/api';

/**
 * Today's prizes tab component with real-time updates
 */
const TodayPrizesTab: React.FC = () => {
  const { 
    todayPrizes, 
    isLoadingToday,
    updatePrizeEntry,
    deletePrizeEntry,
    sendDailyPrizes,
    isUpdating,
    isDeleting,
    isSending
  } = usePrizes();

  const { subscribeToDailyPrizes } = useSocket();

  // Subscribe to real-time updates
  useEffect(() => {
    const cleanup = subscribeToDailyPrizes();
    return cleanup;
  }, [subscribeToDailyPrizes]);

  const handleStudentSelected = useCallback((student: DailyPrizeSearchResult): void => {
    toaster.create({
      title: 'Estudiante agregado',
      description: `${student.nombre} ${student.apellido} agregado con 1 premio`,
      type: 'success'
    });
  }, []);

  const handleIncreaseNormalAmount = useCallback((entry: DailyPrizeEntry): void => {
    const totalAmount = entry.amount + (entry.epicAmount || 0);
    if (totalAmount >= 3) {
      toaster.create({
        title: 'Límite alcanzado',
        description: 'Un estudiante puede recibir máximo 3 premios por día (normal + épico)',
        type: 'warning'
      });
      return;
    }

    updatePrizeEntry.mutate({
      id: entry.id,
      data: { amount: entry.amount + 1 }
    }, {
      onSuccess: () => {
        toaster.create({
          title: 'Paquete normal agregado',
          description: `${entry.alumno.nombre} ${entry.alumno.apellido} ahora tiene ${entry.amount + 1} paquetes normales`,
          type: 'success'
        });
      }
    });
  }, [updatePrizeEntry]);

  const handleDecreaseNormalAmount = useCallback((entry: DailyPrizeEntry): void => {
    if (entry.amount <= 0) {
      return;
    }

    updatePrizeEntry.mutate({
      id: entry.id,
      data: { amount: entry.amount - 1 }
    }, {
      onSuccess: () => {
        toaster.create({
          title: 'Paquete normal removido',
          description: `${entry.alumno.nombre} ${entry.alumno.apellido} ahora tiene ${entry.amount - 1} paquetes normales`,
          type: 'info'
        });
      }
    });
  }, [updatePrizeEntry]);

  const handleIncreaseEpicAmount = useCallback((entry: DailyPrizeEntry): void => {
    const totalAmount = entry.amount + (entry.epicAmount || 0);
    if (totalAmount >= 3) {
      toaster.create({
        title: 'Límite alcanzado',
        description: 'Un estudiante puede recibir máximo 3 premios por día (normal + épico)',
        type: 'warning'
      });
      return;
    }

    updatePrizeEntry.mutate({
      id: entry.id,
      data: { epicAmount: (entry.epicAmount || 0) + 1 }
    }, {
      onSuccess: () => {
        toaster.create({
          title: 'Paquete épico agregado',
          description: `${entry.alumno.nombre} ${entry.alumno.apellido} ahora tiene ${(entry.epicAmount || 0) + 1} paquetes épicos`,
          type: 'success'
        });
      }
    });
  }, [updatePrizeEntry]);

  const handleDecreaseEpicAmount = useCallback((entry: DailyPrizeEntry): void => {
    if ((entry.epicAmount || 0) <= 0) {
      return;
    }

    updatePrizeEntry.mutate({
      id: entry.id,
      data: { epicAmount: (entry.epicAmount || 0) - 1 }
    }, {
      onSuccess: () => {
        toaster.create({
          title: 'Paquete épico removido',
          description: `${entry.alumno.nombre} ${entry.alumno.apellido} ahora tiene ${(entry.epicAmount || 0) - 1} paquetes épicos`,
          type: 'info'
        });
      }
    });
  }, [updatePrizeEntry]);

  const handleDeleteEntry = useCallback((entry: DailyPrizeEntry): void => {
    deletePrizeEntry.mutate(entry.id, {
      onSuccess: () => {
        toaster.create({
          title: 'Entrada eliminada',
          description: `${entry.alumno.nombre} ${entry.alumno.apellido} removido de premios de hoy`,
          type: 'info'
        });
      }
    });
  }, [deletePrizeEntry]);

  const handleSendPrizes = useCallback((): void => {
    const today = new Date().toISOString().split('T')[0];
    const totalNormalPrizes = todayPrizes.reduce((sum, entry) => sum + entry.amount, 0);
    const totalEpicPrizes = todayPrizes.reduce((sum, entry) => sum + (entry.epicAmount || 0), 0);
    const totalPrizes = totalNormalPrizes + totalEpicPrizes;
    
    if (totalPrizes === 0) {
      toaster.create({
        title: 'No hay premios',
        description: 'No hay premios para enviar hoy',
        type: 'warning'
      });
      return;
    }

    sendDailyPrizes.mutate({
      date: today
    }, {
      onSuccess: () => {
        const studentsWithPrizes = todayPrizes.filter(entry => 
          entry.amount > 0 || (entry.epicAmount || 0) > 0
        ).length;
        
        toaster.create({
          title: 'Premios enviados',
          description: studentsWithPrizes > 0 
            ? `Se enviaron ${totalEpicPrizes} paquetes épicos y ${totalNormalPrizes} normales a ${studentsWithPrizes} estudiantes`
            : 'No había estudiantes con premios para enviar',
          type: 'success'
        });
      },
      onError: () => {
        toaster.create({
          title: 'Error al enviar',
          description: 'No se pudieron enviar los premios. Intenta nuevamente.',
          type: 'error'
        });
      }
    });
  }, [sendDailyPrizes, todayPrizes]);

  const totalNormalPrizes = todayPrizes.reduce((sum, entry) => sum + entry.amount, 0);
  const totalEpicPrizes = todayPrizes.reduce((sum, entry) => sum + (entry.epicAmount || 0), 0);
  const totalPrizes = totalNormalPrizes + totalEpicPrizes;
  const isEmpty = todayPrizes.length === 0;

  return (
    <Box>
      <Toaster />
      <VStack align="stretch" gap={LAYOUT.SPACING.LG}>
        {/* Search Input */}
        <Box>
          <Text mb={LAYOUT.SPACING.MD} fontWeight="bold">
            Agregar estudiante
          </Text>
          <StudentSearchInput onStudentSelected={handleStudentSelected} />
        </Box>

        {/* Summary */}
        <Flex justify="space-between" align="center" p={LAYOUT.SPACING.MD} bg="gray.50" borderRadius={LAYOUT.BORDER_RADIUS.MD}>
          <VStack align="start" gap={1}>
            <Text fontWeight="bold">
              Total: {todayPrizes.length} estudiantes • {totalPrizes} premios
            </Text>
            <HStack gap={4}>
              <Badge colorScheme="purple" size="md">
                {totalEpicPrizes} Épicos
              </Badge>
              <Badge colorScheme="blue" size="md">
                {totalNormalPrizes} Normales
              </Badge>
            </HStack>
          </VStack>
          <Button
            colorScheme="blue"
            onClick={handleSendPrizes}
            loading={isSending}
            disabled={isEmpty || isSending}
            leftIcon={<HiPlus />}
          >
            Enviar premios por participación
          </Button>
        </Flex>

        {/* Prizes Table */}
        <DataStateWrapper
          isLoading={isLoadingToday}
          isError={false}
          isEmpty={isEmpty}
          loadingMessage="Cargando premios de hoy..."
          emptyMessage="No hay premios asignados para hoy. Usa el buscador para agregar estudiantes."
        >
          <Table.Root size="sm">
            <Table.Header>
              <Table.Row>
                <Table.ColumnHeader>Nombre</Table.ColumnHeader>
                <Table.ColumnHeader>Apellido</Table.ColumnHeader>
                <Table.ColumnHeader>Padrón</Table.ColumnHeader>
                <Table.ColumnHeader>Email</Table.ColumnHeader>
                <Table.ColumnHeader>Paquetes épicos</Table.ColumnHeader>
                <Table.ColumnHeader>Paquetes normales</Table.ColumnHeader>
                <Table.ColumnHeader>Total</Table.ColumnHeader>
                <Table.ColumnHeader>Acciones</Table.ColumnHeader>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {todayPrizes.map((entry) => {
                const totalAmount = entry.amount + (entry.epicAmount || 0);
                return (
                  <Table.Row key={entry.id}>
                    <Table.Cell>{entry.alumno.nombre}</Table.Cell>
                    <Table.Cell>{entry.alumno.apellido}</Table.Cell>
                    <Table.Cell>
                      <Badge variant="outline" colorScheme="blue">
                        {entry.alumno.padron}
                      </Badge>
                    </Table.Cell>
                    <Table.Cell>{entry.alumno.email}</Table.Cell>
                    
                    {/* Epic Prizes */}
                    <Table.Cell>
                      <HStack gap={2} align="center">
                        <IconButton
                          size="xs"
                          variant="ghost"
                          colorScheme="red"
                          onClick={() => handleDecreaseEpicAmount(entry)}
                          disabled={(entry.epicAmount || 0) <= 0 || isUpdating}
                          aria-label="Reducir paquetes épicos"
                        >
                          <HiMinus />
                        </IconButton>
                        <Badge colorScheme="purple" size="md">
                          {entry.epicAmount || 0}
                        </Badge>
                        <IconButton
                          size="xs"
                          variant="ghost"
                          colorScheme="green"
                          onClick={() => handleIncreaseEpicAmount(entry)}
                          disabled={totalAmount >= 3 || isUpdating}
                          aria-label="Agregar paquete épico"
                        >
                          <HiPlus />
                        </IconButton>
                      </HStack>
                    </Table.Cell>

                    {/* Normal Prizes */}
                    <Table.Cell>
                      <HStack gap={2} align="center">
                        <IconButton
                          size="xs"
                          variant="ghost"
                          colorScheme="red"
                          onClick={() => handleDecreaseNormalAmount(entry)}
                          disabled={entry.amount <= 0 || isUpdating}
                          aria-label="Reducir paquetes normales"
                        >
                          <HiMinus />
                        </IconButton>
                        <Badge colorScheme="blue" size="md">
                          {entry.amount}
                        </Badge>
                        <IconButton
                          size="xs"
                          variant="ghost"
                          colorScheme="green"
                          onClick={() => handleIncreaseNormalAmount(entry)}
                          disabled={totalAmount >= 3 || isUpdating}
                          aria-label="Agregar paquete normal"
                        >
                          <HiPlus />
                        </IconButton>
                      </HStack>
                    </Table.Cell>

                    {/* Total */}
                    <Table.Cell>
                      <Badge 
                        colorScheme={totalAmount === 3 ? 'orange' : totalAmount === 2 ? 'yellow' : 'green'}
                        size="lg"
                      >
                        {totalAmount}
                      </Badge>
                    </Table.Cell>

                    {/* Actions */}
                    <Table.Cell>
                      <IconButton
                        size="sm"
                        variant="ghost"
                        colorScheme="red"
                        onClick={() => handleDeleteEntry(entry)}
                        disabled={isDeleting}
                        aria-label="Eliminar entrada"
                      >
                        <HiTrash />
                      </IconButton>
                    </Table.Cell>
                  </Table.Row>
                );
              })}
            </Table.Body>
          </Table.Root>
        </DataStateWrapper>
      </VStack>
    </Box>
  );
};

export default TodayPrizesTab;