import React, { useState, useCallback } from 'react';
import {
  VStack, Text, Box, Table, Badge, Collapsible, Button, Icon, Flex
} from '@chakra-ui/react';
import { HiChevronDown, HiChevronRight } from 'react-icons/hi';
import { usePrizes } from '../../api/usePrizes';
import { DataStateWrapper } from '../common/loading-state';
import { LAYOUT } from '../../constants/ui';
import type { DailyPrizeHistory } from '../../types/api';

/**
 * Prize history tab with collapsible date sections
 */
const PrizeHistoryTab: React.FC = () => {
  const { prizeHistory, isLoadingHistory } = usePrizes();
  const [expandedDates, setExpandedDates] = useState<Set<string>>(new Set());

  const toggleDateExpansion = useCallback((date: string): void => {
    setExpandedDates(prev => {
      const newSet = new Set(prev);
      if (newSet.has(date)) {
        newSet.delete(date);
      } else {
        newSet.add(date);
      }
      return newSet;
    });
  }, []);

  const formatDate = useCallback((dateStr: string): string => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }, []);

  const getSortedEntries = useCallback((history: DailyPrizeHistory) => {
    return [...history.entries].sort((a, b) => {
      const totalA = a.amount + (a.epicAmount || 0);
      const totalB = b.amount + (b.epicAmount || 0);
      
      if (totalA !== totalB) {
        return totalB - totalA; // Descending by total
      }
      
      // In case of tie, sort by epic amount descending
      const epicA = a.epicAmount || 0;
      const epicB = b.epicAmount || 0;
      return epicB - epicA;
    });
  }, []);

  const isEmpty = prizeHistory.length === 0;

  return (
    <DataStateWrapper
      isLoading={isLoadingHistory}
      isError={false}
      isEmpty={isEmpty}
      loadingMessage="Cargando historial de premios..."
      emptyMessage="No hay historial de premios disponible."
    >
      <VStack align="stretch" gap={LAYOUT.SPACING.MD}>
        {prizeHistory.map((historyEntry) => {
          const isExpanded = expandedDates.has(historyEntry.date);
          const sortedEntries = getSortedEntries(historyEntry);
          const totalNormalPrizes = historyEntry.entries.reduce((sum, entry) => sum + entry.amount, 0);
          const totalEpicPrizes = historyEntry.entries.reduce((sum, entry) => sum + (entry.epicAmount || 0), 0);
          const totalPrizes = totalNormalPrizes + totalEpicPrizes;
          
          return (
            <Box
              key={historyEntry.date}
              border="1px solid"
              borderColor="gray.200"
              borderRadius={LAYOUT.BORDER_RADIUS.MD}
              overflow="hidden"
            >
              {/* Collapsible Header */}
              <Button
                variant="ghost"
                onClick={() => toggleDateExpansion(historyEntry.date)}
                w="full"
                h="auto"
                py={LAYOUT.SPACING.MD}
                px={LAYOUT.SPACING.LG}
                justifyContent="space-between"
                borderRadius={0}
                _hover={{ bg: 'gray.50' }}
              >
                <Flex align="center" gap={LAYOUT.SPACING.SM}>
                  <Icon
                    as={isExpanded ? HiChevronDown : HiChevronRight}
                    boxSize="1.2em"
                    color="gray.600"
                  />
                  <Text fontWeight="bold" fontSize="md">
                    Premios del {formatDate(historyEntry.date)}
                  </Text>
                </Flex>
                <VStack align="end" gap={1}>
                  <Text fontSize="sm" fontWeight="bold">
                    {historyEntry.entries.length} estudiantes • {totalPrizes} premios
                  </Text>
                  <Flex gap={2}>
                    <Badge colorScheme="purple" size="sm">
                      {totalEpicPrizes} Épicos
                    </Badge>
                    <Badge colorScheme="blue" size="sm">
                      {totalNormalPrizes} Normales
                    </Badge>
                  </Flex>
                </VStack>
              </Button>

              {/* Collapsible Content */}
              <Collapsible.Root open={isExpanded}>
                <Collapsible.Content>
                  <Box borderTop="1px solid" borderColor="gray.200" bg="gray.50">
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
                        </Table.Row>
                      </Table.Header>
                      <Table.Body>
                        {sortedEntries.map((entry) => {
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
                              <Table.Cell>
                                <Badge colorScheme="purple" size="md">
                                  {entry.epicAmount || 0}
                                </Badge>
                              </Table.Cell>
                              <Table.Cell>
                                <Badge colorScheme="blue" size="md">
                                  {entry.amount}
                                </Badge>
                              </Table.Cell>
                              <Table.Cell>
                                <Badge 
                                  colorScheme={totalAmount === 3 ? 'orange' : totalAmount === 2 ? 'yellow' : 'green'}
                                  size="lg"
                                >
                                  {totalAmount}
                                </Badge>
                              </Table.Cell>
                            </Table.Row>
                          );
                        })}
                      </Table.Body>
                    </Table.Root>

                    {sortedEntries.length === 0 && (
                      <Box p={LAYOUT.SPACING.LG} textAlign="center">
                        <Text color="gray.600" fontSize="sm">
                          No hay premios registrados para esta fecha
                        </Text>
                      </Box>
                    )}
                  </Box>
                </Collapsible.Content>
              </Collapsible.Root>
            </Box>
          );
        })}
      </VStack>
    </DataStateWrapper>
  );
};

export default PrizeHistoryTab;