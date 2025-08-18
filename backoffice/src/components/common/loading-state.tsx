import React from 'react';
import { Flex, Spinner, Text, Box } from '@chakra-ui/react';

interface LoadingStateProps {
  readonly message?: string;
  readonly height?: string;
}

interface ErrorStateProps {
  readonly message?: string;
  readonly height?: string;
}

interface EmptyStateProps {
  readonly message: string;
  readonly height?: string;
}

/**
 * Loading spinner component
 */
export const LoadingState: React.FC<LoadingStateProps> = ({ 
  message = 'Cargando...', 
  height = '200px' 
}) => {
  return (
    <Flex justify="center" align="center" h={height} flexDirection="column" gap={3}>
      <Spinner size="lg" color="blue.500" />
      <Text color="gray.600" fontSize="sm">{message}</Text>
    </Flex>
  );
};

/**
 * Error state component
 */
export const ErrorState: React.FC<ErrorStateProps> = ({ 
  message = 'Error al cargar los datos', 
  height = '200px' 
}) => {
  return (
    <Flex justify="center" align="center" h={height}>
      <Box color="red.500" p={4} textAlign="center" role="alert">
        <Text fontWeight="semibold" mb={2}>⚠️ Error</Text>
        <Text>{message}</Text>
      </Box>
    </Flex>
  );
};

/**
 * Empty state component
 */
export const EmptyState: React.FC<EmptyStateProps> = ({ 
  message, 
  height = '200px' 
}) => {
  return (
    <Flex justify="center" align="center" h={height}>
      <Box color="gray.500" p={4} textAlign="center">
        <Text fontSize="2xl" mb={2}>📭</Text>
        <Text>{message}</Text>
      </Box>
    </Flex>
  );
};

/**
 * Generic data state wrapper that handles loading, error, and empty states
 */
interface DataStateWrapperProps {
  readonly isLoading: boolean;
  readonly isError: boolean;
  readonly isEmpty: boolean;
  readonly loadingMessage?: string;
  readonly errorMessage?: string;
  readonly emptyMessage: string;
  readonly children: React.ReactNode;
  readonly height?: string;
}

export const DataStateWrapper: React.FC<DataStateWrapperProps> = ({
  isLoading,
  isError,
  isEmpty,
  loadingMessage,
  errorMessage,
  emptyMessage,
  children,
  height
}) => {
  if (isLoading) {
    return <LoadingState message={loadingMessage} height={height} />;
  }
  
  if (isError) {
    return <ErrorState message={errorMessage} height={height} />;
  }
  
  if (isEmpty) {
    return <EmptyState message={emptyMessage} height={height} />;
  }
  
  return <>{children}</>;
};