import React from 'react';
import { Table, Text, Flex, Icon } from '@chakra-ui/react';
import { HiChevronUp, HiChevronDown } from 'react-icons/hi';
import type { Alumno, SortOrder } from '../../types/api';
import StudentActions from './student-actions';

interface StudentTableProps {
  readonly alumnos: Alumno[];
  readonly onViewDetails: (alumnoId: string) => void;
  readonly onSendPack: (alumnoId: string) => void;
  readonly loadingPackAlumnoId: string | null;
  readonly sortBy: string;
  readonly sortOrder: SortOrder;
  readonly onSort: (column: string) => void;
}

interface SortableHeaderProps {
  readonly column?: string;
  readonly sortBy: string;
  readonly sortOrder: SortOrder;
  readonly onSort: (column: string) => void;
  readonly children: React.ReactNode;
}

/**
 * Sortable table header component
 */
const SortableHeader: React.FC<SortableHeaderProps> = ({ 
  column, 
  sortBy, 
  sortOrder, 
  onSort, 
  children 
}) => {
  const handleClick = (): void => {
    if (column) {
      onSort(column);
    }
  };

  const getSortIcon = (): React.ReactElement | null => {
    if (!column || sortBy !== column) return null;
    return sortOrder === 'asc' 
      ? <Icon as={HiChevronUp} boxSize="1em" /> 
      : <Icon as={HiChevronDown} boxSize="1em" />;
  };

  if (!column) {
    return <Table.ColumnHeader>{children}</Table.ColumnHeader>;
  }

  return (
    <Table.ColumnHeader>
      <Flex 
        align="center" 
        cursor="pointer" 
        onClick={handleClick}
        _hover={{ bg: 'gray.50' }}
        p={2}
        borderRadius="sm"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleClick();
          }
        }}
        aria-label={`Ordenar por ${children} ${sortBy === column ? (sortOrder === 'asc' ? 'descendente' : 'ascendente') : ''}`}
      >
        {children}
        {getSortIcon()}
      </Flex>
    </Table.ColumnHeader>
  );
};

/**
 * Student data table component
 */
const StudentTable: React.FC<StudentTableProps> = ({
  alumnos,
  onViewDetails,
  onSendPack,
  loadingPackAlumnoId,
  sortBy,
  sortOrder,
  onSort
}) => {
  return (
    <Table.Root variant="outline" size="sm">
      <Table.Header>
        <Table.Row>
          <SortableHeader 
            column="apellido" 
            sortBy={sortBy} 
            sortOrder={sortOrder} 
            onSort={onSort}
          >
            Apellido
          </SortableHeader>
          <SortableHeader sortBy={sortBy} sortOrder={sortOrder} onSort={onSort}>
            Nombre
          </SortableHeader>
          <SortableHeader sortBy={sortBy} sortOrder={sortOrder} onSort={onSort}>
            Padrón
          </SortableHeader>
          <SortableHeader sortBy={sortBy} sortOrder={sortOrder} onSort={onSort}>
            Correo
          </SortableHeader>
          <SortableHeader 
            column="figuritas" 
            sortBy={sortBy} 
            sortOrder={sortOrder} 
            onSort={onSort}
          >
            Figuritas
          </SortableHeader>
          <SortableHeader sortBy={sortBy} sortOrder={sortOrder} onSort={onSort}>
            Acciones
          </SortableHeader>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {alumnos.map((alumno) => (
          <Table.Row key={alumno.id}>
            <Table.Cell>{alumno.apellido}</Table.Cell>
            <Table.Cell>{alumno.nombre}</Table.Cell>
            <Table.Cell>{alumno.padron}</Table.Cell>
            <Table.Cell>{alumno.email}</Table.Cell>
            <Table.Cell>
              <Text fontWeight="bold" color="blue.600">
                {alumno.collectedStickers || 0}/{alumno.totalStickers || 0}
              </Text>
            </Table.Cell>
            <Table.Cell>
              <StudentActions
                alumno={alumno}
                onViewDetails={onViewDetails}
                onSendPack={onSendPack}
                isLoadingPack={loadingPackAlumnoId === alumno.id}
              />
            </Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table.Root>
  );
};

export default StudentTable;