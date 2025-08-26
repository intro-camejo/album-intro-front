import React from 'react';
import { Flex, Button, Text, Box } from '@chakra-ui/react';
import type { PaginationMeta } from '../../types/api';
import { TABLE } from '../../constants/ui';

interface PaginationProps {
  readonly pagination: PaginationMeta;
  readonly onPageChange: (page: number) => void;
  readonly onPageSizeChange: (pageSize: number) => void;
  readonly pageSize: number;
}

interface PaginationControlsProps {
  readonly pagination: PaginationMeta;
  readonly onPageChange: (page: number) => void;
}

interface PageSizeSelectProps {
  readonly pageSize: number;
  readonly onPageSizeChange: (pageSize: number) => void;
}

/**
 * Page size selector component
 */
const PageSizeSelect: React.FC<PageSizeSelectProps> = ({ pageSize, onPageSizeChange }) => {
  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>): void => {
    onPageSizeChange(Number(event.target.value));
  };

  return (
    <Flex align="center" gap={2}>
      <Text fontSize="sm" color="gray.600">Mostrar:</Text>
      <Box as="select"
        value={pageSize}
        onChange={handleChange}
        style={{
          padding: '4px 8px',
          borderRadius: '4px',
          border: '1px solid #e2e8f0',
          fontSize: '14px'
        }}
      >
        {TABLE.PAGE_SIZES.map((size) => (
          <option key={size} value={size}>{size}</option>
        ))}
      </Box>
    </Flex>
  );
};

/**
 * Pagination navigation buttons
 */
const PaginationControls: React.FC<PaginationControlsProps> = ({ pagination, onPageChange }) => {
  const handlePreviousPage = (e: React.MouseEvent): void => {
    e.preventDefault();
    if (pagination.hasPreviousPage) {
      onPageChange(pagination.page - 1);
    }
  };

  const handleNextPage = (e: React.MouseEvent): void => {
    e.preventDefault();
    if (pagination.hasNextPage) {
      onPageChange(pagination.page + 1);
    }
  };

  const handlePageClick = (pageNumber: number) => (e: React.MouseEvent): void => {
    e.preventDefault();
    onPageChange(pageNumber);
  };

  const generatePageNumbers = (): number[] => {
    const maxButtons = TABLE.MAX_PAGINATION_BUTTONS;
    const startPage = Math.max(1, pagination.page - 2);
    const endPage = Math.min(pagination.totalPages, startPage + maxButtons - 1);
    
    return Array.from(
      { length: endPage - startPage + 1 },
      (_, i) => startPage + i
    ).filter(pageNum => pageNum <= pagination.totalPages);
  };

  if (pagination.totalPages <= 1) {
    return null;
  }

  return (
    <Flex gap={2}>
      <Button
        variant="outline"
        onClick={handlePreviousPage}
        disabled={!pagination.hasPreviousPage}
        size="sm"
        aria-label="Página anterior"
      >
        Anterior
      </Button>
      
      {generatePageNumbers().map((pageNum) => (
        <Button
          key={pageNum}
          variant={pageNum === pagination.page ? "solid" : "outline"}
          colorScheme={pageNum === pagination.page ? "blue" : "gray"}
          onClick={handlePageClick(pageNum)}
          size="sm"
          aria-label={`Ir a página ${pageNum}`}
          aria-current={pageNum === pagination.page ? 'page' : undefined}
        >
          {pageNum}
        </Button>
      ))}
      
      <Button
        variant="outline"
        onClick={handleNextPage}
        disabled={!pagination.hasNextPage}
        size="sm"
        aria-label="Página siguiente"
      >
        Siguiente
      </Button>
    </Flex>
  );
};

/**
 * Complete pagination component with controls and page size selector
 */
const Pagination: React.FC<PaginationProps> = ({
  pagination,
  onPageChange,
  onPageSizeChange,
  pageSize
}) => {
  return (
    <Flex
      justify="space-between"
      align="center"
      mt={4}
      p={4}
      bg="white"
      borderRadius="md"
      boxShadow="sm"
      wrap="wrap"
      gap={4}
    >
      <Flex align="center" gap={4}>
        <Text color="gray.600" fontSize="sm">
          Página {pagination.page} de {pagination.totalPages}
          ({pagination.totalCount} elementos en total)
        </Text>
        <PageSizeSelect pageSize={pageSize} onPageSizeChange={onPageSizeChange} />
      </Flex>
      
      <PaginationControls pagination={pagination} onPageChange={onPageChange} />
    </Flex>
  );
};

export default Pagination;