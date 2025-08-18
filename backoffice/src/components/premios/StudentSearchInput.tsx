import React, { useState, useCallback, useEffect } from 'react';
import {
  Box, Input, VStack, Button, Text, Spinner, Flex, Icon
} from '@chakra-ui/react';
import { HiPlus } from 'react-icons/hi';
import { usePrizes } from '../../api/usePrizes';
import { SEARCH, LAYOUT } from '../../constants/ui';
import type { DailyPrizeSearchResult, CreateDailyPrizeRequest } from '../../types/api';

interface StudentSearchInputProps {
  readonly onStudentSelected: (student: DailyPrizeSearchResult) => void;
}

/**
 * Predictive search input for finding students with debounce
 */
const StudentSearchInput: React.FC<StudentSearchInputProps> = ({ onStudentSelected }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedTerm, setDebouncedTerm] = useState('');
  const [showResults, setShowResults] = useState(false);
  
  const { searchStudents, createPrizeEntry } = usePrizes();
  const searchQuery = searchStudents(debouncedTerm);

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedTerm(searchTerm);
    }, SEARCH.DEBOUNCE_DELAY);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Show/hide results based on search term and focus
  useEffect(() => {
    setShowResults(debouncedTerm.length > 0);
  }, [debouncedTerm]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>): void => {
    setSearchTerm(e.target.value);
  }, []);

  const handleInputFocus = useCallback((): void => {
    if (debouncedTerm.length > 0) {
      setShowResults(true);
    }
  }, [debouncedTerm]);

  const handleInputBlur = useCallback((): void => {
    // Delay hiding to allow clicking on results
    setTimeout(() => setShowResults(false), 150);
  }, []);

  const handleSelectStudent = useCallback((student: DailyPrizeSearchResult): void => {
    setSearchTerm('');
    setDebouncedTerm('');
    setShowResults(false);
    
    createPrizeEntry.mutate(
      {
        alumnoId: student.id,
        amount: 1,
      },
      {
        onSuccess: () => {
          onStudentSelected(student);
        }
      }
    );
  }, [createPrizeEntry, onStudentSelected]);

  const handleKeyDown = useCallback((e: React.KeyEvent): void => {
    if (e.key === 'Escape') {
      setShowResults(false);
      setSearchTerm('');
      setDebouncedTerm('');
    }
  }, []);

  const isLoading = searchQuery.isLoading;
  const students = searchQuery.data || [];
  const hasResults = students.length > 0;

  return (
    <Box position="relative" w="full" maxW={SEARCH.INPUT_MAX_WIDTH.LG}>
      <Input
        placeholder="Buscar estudiante por nombre o apellido..."
        value={searchTerm}
        onChange={handleInputChange}
        onFocus={handleInputFocus}
        onBlur={handleInputBlur}
        onKeyDown={handleKeyDown}
        bg="white"
        boxShadow="sm"
        borderRadius={LAYOUT.BORDER_RADIUS.MD}
      />
      
      {showResults && (
        <Box
          position="absolute"
          top="100%"
          left={0}
          right={0}
          bg="white"
          boxShadow="lg"
          borderRadius={LAYOUT.BORDER_RADIUS.MD}
          border="1px solid"
          borderColor="gray.200"
          zIndex={10}
          maxH="300px"
          overflowY="auto"
          mt={1}
        >
          {isLoading && (
            <Flex justify="center" align="center" p={LAYOUT.SPACING.LG}>
              <Spinner size="sm" />
              <Text ml={2} fontSize="sm" color="gray.600">
                Buscando...
              </Text>
            </Flex>
          )}
          
          {!isLoading && !hasResults && debouncedTerm && (
            <Box p={LAYOUT.SPACING.LG} textAlign="center">
              <Text fontSize="sm" color="gray.500">
                No se encontraron estudiantes
              </Text>
            </Box>
          )}
          
          {!isLoading && hasResults && (
            <VStack align="stretch" gap={0}>
              {students.map((student) => (
                <Button
                  key={student.id}
                  variant="ghost"
                  justifyContent="flex-start"
                  onClick={() => handleSelectStudent(student)}
                  borderRadius={0}
                  py={LAYOUT.SPACING.MD}
                  px={LAYOUT.SPACING.LG}
                  h="auto"
                  minH="60px"
                  _hover={{ bg: 'gray.50' }}
                  _active={{ bg: 'gray.100' }}
                  leftIcon={
                    <Icon 
                      as={HiPlus} 
                      color="green.500"
                      boxSize="1.2em"
                    />
                  }
                  disabled={createPrizeEntry.isPending}
                >
                  <VStack align="flex-start" gap={0} flex={1}>
                    <Text fontWeight="bold" fontSize="sm">
                      {student.nombre} {student.apellido}
                    </Text>
                    <Text fontSize="xs" color="gray.600">
                      Padrón: {student.padron} • {student.email}
                    </Text>
                  </VStack>
                </Button>
              ))}
            </VStack>
          )}
        </Box>
      )}
    </Box>
  );
};

export default StudentSearchInput;