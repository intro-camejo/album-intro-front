import React, { useState, useCallback } from 'react';
import {
  Box, Button, Heading, VStack, Flex, Portal, Dialog, CloseButton, Fieldset, Field, Icon, Input, Text
} from '@chakra-ui/react';
import { HiPlus, HiUpload, HiGift } from 'react-icons/hi';
import { GiHammerSickle } from 'react-icons/gi';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { getAlumnos, addAlumno, bulkUploadAlumnos, sendPackToAlumno, sendPackToAllAlumnos } from '../api/alumnos';
import type { CreateAlumnoRequest, SortOrder, BulkUploadResult } from '../types/api';
import { DataStateWrapper } from '../components/common/loading-state';
import SearchInput from '../components/common/search-input';
import Pagination from '../components/common/pagination';
import StudentTable from '../components/alumnos/student-table';
import { Toaster, toaster } from '../components/ui/toaster';
import { TABLE, LAYOUT, MODAL, FORM } from '../constants/ui';

interface AlumnoForm extends CreateAlumnoRequest {}

/**
 * Students management page component
 */
const AlumnosPage: React.FC = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  
  // State management
  const [form, setForm] = useState<AlumnoForm>({
    nombre: '',
    apellido: '',
    padron: '',
    email: ''
  });
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvResult, setCsvResult] = useState<BulkUploadResult | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [sendToAllModalOpen, setSendToAllModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(TABLE.DEFAULT_PAGE_SIZE);
  const [sortBy, setSortBy] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [loadingPackAlumnoId, setLoadingPackAlumnoId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Handlers
  const handleSearch = useCallback((term: string): void => {
    setSearchTerm(term);
    setCurrentPage(1); // Reset to first page when search changes
  }, []);

  // API queries and mutations
  const { data, isLoading, isError } = useQuery({ 
    queryKey: ['alumnos', currentPage, pageSize, sortBy, sortOrder, searchTerm], 
    queryFn: () => getAlumnos(currentPage, pageSize, sortBy, sortOrder, searchTerm)
  });
  const addAlumnoMutation = useMutation({
    mutationFn: addAlumno,
    onSuccess: () => {
      handleResetForm();
      setAddModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ['alumnos'] });
    },
    onError: (err: unknown) => {
      console.error('Error al agregar alumno:', err);
    },
  });
  const bulkUploadMutation = useMutation({
    mutationFn: bulkUploadAlumnos,
    onSuccess: (result: BulkUploadResult) => {
      setCsvResult(result);
      setCsvFile(null);
      setBulkModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ['alumnos'] });
      toaster.create({
        title: 'Carga masiva completada',
        description: `${result.success} alumnos procesados exitosamente`,
        type: 'success'
      });
    },
    onError: (err: unknown) => {
      console.error('Error en carga masiva:', err);
      toaster.create({
        title: 'Error en carga masiva',
        description: 'No se pudo procesar el archivo CSV. Verifique el formato del archivo.',
        type: 'error'
      });
    },
  });

  const sendPackMutation = useMutation({
    mutationFn: sendPackToAlumno,
    onSuccess: () => {
      console.log('Pack enviado exitosamente');
      setLoadingPackAlumnoId(null);
    },
    onError: (err: unknown) => {
      console.error('Error al enviar pack:', err);
      setLoadingPackAlumnoId(null);
    },
  });

  const sendToAllMutation = useMutation({
    mutationFn: sendPackToAllAlumnos,
    onSuccess: (result: { success: number; errors: Array<{ alumnoId: number; error: string }> }) => {
      setSendToAllModalOpen(false);
      toaster.create({
        title: 'Packs enviados',
        description: `${result.success} packs enviados exitosamente${result.errors.length > 0 ? ` (${result.errors.length} errores)` : ''}`,
        type: result.errors.length > 0 ? 'warning' : 'success'
      });
    },
    onError: (err: unknown) => {
      console.error('Error al enviar packs a todos:', err);
      setSendToAllModalOpen(false);
      toaster.create({
        title: 'Error al enviar packs',
        description: 'No se pudieron enviar los packs a todos los alumnos',
        type: 'error'
      });
    },
  });

  // Form and action handlers
  const handleResetForm = (): void => {
    setForm({ nombre: '', apellido: '', padron: '', email: '' });
  };
  
  const handleFormChange = (field: keyof AlumnoForm, value: string): void => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleAddAlumno = (e: React.FormEvent): void => {
    e.preventDefault();
    addAlumnoMutation.mutate(form);
  };

  const handleBulkUpload = (e: React.FormEvent): void => {
    e.preventDefault();
    if (!csvFile) return;
    const formData = new FormData();
    formData.append('file', csvFile);
    bulkUploadMutation.mutate(formData);
  };

  const handleViewDetails = useCallback((alumnoId: string): void => {
    navigate(`/alumnos/${alumnoId}`);
  }, [navigate]);

  const handlePageChange = useCallback((page: number): void => {
    setCurrentPage(page);
  }, []);

  const handlePageSizeChange = useCallback((newPageSize: number): void => {
    setPageSize(newPageSize);
    setCurrentPage(1);
  }, []);

  const handleSort = useCallback((column: string): void => {
    if (sortBy === column) {
      setSortOrder(current => current === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
    setCurrentPage(1);
  }, [sortBy]);

  const handleSendPack = useCallback((alumnoId: string): void => {
    setLoadingPackAlumnoId(alumnoId);
    sendPackMutation.mutate(alumnoId);
  }, [sendPackMutation]);

  const handleSendToAll = (): void => {
    sendToAllMutation.mutate();
  };

  // Modal handlers
  const handleCloseAddModal = (): void => {
    setAddModalOpen(false);
    handleResetForm();
  };
  
  const handleCloseBulkModal = (): void => {
    setBulkModalOpen(false);
    setCsvFile(null);
    setCsvResult(null);
  };

  const alumnos = data?.data || [];
  const isEmpty = !isLoading && !isError && alumnos.length === 0;

  return (
    <Box p={LAYOUT.SPACING.XL} maxW="6xl" mx="auto">
      <VStack align="stretch" gap={LAYOUT.SPACING.LG} mb={LAYOUT.SPACING.XL}>
        <Heading size="lg">Listado de alumnos</Heading>
        <Flex gap={3} align="center" justify="space-between" wrap="wrap">
          <SearchInput
            placeholder="Buscar por nombre, apellido, padrón o email..."
            onSearch={handleSearch}
            value={searchTerm}
          />
          <Flex gap={3}>
            <Button colorScheme="blue" onClick={() => setAddModalOpen(true)}>
              <Icon as={HiPlus} boxSize="1.2em" mr={2} />
              Agregar alumno
            </Button>
            <Button colorScheme="green" onClick={() => setBulkModalOpen(true)}>
              <Icon as={HiUpload} boxSize="1.2em" mr={2} />
              Carga masiva de alumnos
            </Button>
            <Button colorScheme="red" onClick={() => setSendToAllModalOpen(true)}>
              <Icon as={GiHammerSickle} boxSize="1.2em" mr={2} />
              Figuritas para todos
            </Button>
          </Flex>
        </Flex>
      </VStack>

      {/* Main table */}
      <Box bg="white" borderRadius={LAYOUT.BORDER_RADIUS.MD} p={LAYOUT.SPACING.LG} boxShadow="sm">
        <DataStateWrapper
          isLoading={isLoading}
          isError={isError}
          isEmpty={isEmpty}
          loadingMessage="Cargando alumnos..."
          errorMessage="Error al cargar alumnos"
          emptyMessage="No hay alumnos registrados."
        >
          <StudentTable
            alumnos={alumnos}
            onViewDetails={handleViewDetails}
            onSendPack={handleSendPack}
            loadingPackAlumnoId={loadingPackAlumnoId}
            sortBy={sortBy}
            sortOrder={sortOrder}
            onSort={handleSort}
          />
        </DataStateWrapper>
      </Box>

      {/* Pagination Controls */}
      {data?.pagination && (
        <Pagination
          pagination={data.pagination}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          pageSize={pageSize}
        />
      )}

      {/* Add Alumno Modal */}
      <Dialog.Root open={addModalOpen} onOpenChange={(details) => { if (!details.open) handleCloseAddModal(); }}>
        <Portal>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Content maxW={MODAL.MAX_WIDTH.SM}>
              <Dialog.Header>
                <Dialog.Title>Agregar alumno</Dialog.Title>
              </Dialog.Header>
              <Dialog.Body>
                <form onSubmit={handleAddAlumno}>
                  <Fieldset.Root>
                    <Fieldset.Content>
                      <VStack gap={FORM.FIELD_SPACING}>
                        <Field.Root>
                          <Field.Label>Nombre</Field.Label>
                          <Input 
                            value={form.nombre} 
                            onChange={(e) => handleFormChange('nombre', e.target.value)}
                            required 
                            placeholder="Ingrese el nombre"
                          />
                        </Field.Root>
                        <Field.Root>
                          <Field.Label>Apellido</Field.Label>
                          <Input 
                            value={form.apellido} 
                            onChange={(e) => handleFormChange('apellido', e.target.value)}
                            required 
                            placeholder="Ingrese el apellido"
                          />
                        </Field.Root>
                        <Field.Root>
                          <Field.Label>Padrón</Field.Label>
                          <Input 
                            value={form.padron} 
                            onChange={(e) => handleFormChange('padron', e.target.value)}
                            required 
                            placeholder="Ingrese el padrón"
                          />
                        </Field.Root>
                        <Field.Root>
                          <Field.Label>Correo electrónico</Field.Label>
                          <Input 
                            value={form.email} 
                            onChange={(e) => handleFormChange('email', e.target.value)}
                            required 
                            type="email"
                            placeholder="correo@ejemplo.com"
                          />
                        </Field.Root>
                      </VStack>
                    </Fieldset.Content>
                  </Fieldset.Root>
                  <Dialog.Footer mt={LAYOUT.SPACING.LG}>
                    <Button variant="ghost" onClick={handleCloseAddModal}>Cancelar</Button>
                    <Button 
                      type="submit" 
                      colorScheme="blue" 
                      loading={addAlumnoMutation.isPending}
                      disabled={addAlumnoMutation.isPending}
                    >
                      Agregar
                    </Button>
                  </Dialog.Footer>
                </form>
              </Dialog.Body>
              <CloseButton 
                size="sm" 
                onClick={handleCloseAddModal} 
                position="absolute" 
                top={2} 
                right={2} 
                aria-label="Cerrar modal"
              />
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>

      {/* Bulk Upload Modal */}
      <Dialog.Root open={bulkModalOpen} onOpenChange={(details) => { if (!details.open) handleCloseBulkModal(); }}>
        <Portal>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Content maxW={MODAL.MAX_WIDTH.MD}>
              <Dialog.Header>
                <Dialog.Title>Carga masiva por CSV</Dialog.Title>
              </Dialog.Header>
              <Dialog.Body>
                <VStack gap={LAYOUT.SPACING.LG} align="stretch">
                  <form onSubmit={handleBulkUpload}>
                    <Fieldset.Root>
                      <Fieldset.Content>
                        <Field.Root>
                          <Field.Label>Archivo CSV (nombre,apellido,padron,email)</Field.Label>
                          <Input
                            type="file"
                            accept=".csv"
                            onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
                            required
                          />
                          <Field.HelperText>
                            El archivo debe tener el formato: nombre,apellido,padron,email (una línea por alumno)
                          </Field.HelperText>
                        </Field.Root>
                      </Fieldset.Content>
                    </Fieldset.Root>
                    <Dialog.Footer mt={LAYOUT.SPACING.LG}>
                      <Button variant="ghost" onClick={handleCloseBulkModal}>Cancelar</Button>
                      <Button 
                        type="submit" 
                        colorScheme="green" 
                        loading={bulkUploadMutation.isPending}
                        disabled={bulkUploadMutation.isPending || !csvFile}
                      >
                        Subir CSV
                      </Button>
                    </Dialog.Footer>
                  </form>
                  
                  {csvResult && (
                    <Box p={3} bg="gray.50" borderRadius={LAYOUT.BORDER_RADIUS.MD}>
                      <Text color="green.600" fontWeight="bold" mb={2}>
                        ✓ {csvResult.success} alumnos agregados exitosamente
                      </Text>
                      {csvResult.errors.length > 0 && (
                        <Box>
                          <Text fontWeight="bold" color="red.500" mb={2}>
                            ⚠️ Errores encontrados:
                          </Text>
                          <Box 
                            as="ul" 
                            pl={4} 
                            maxH="200px" 
                            overflowY="auto"
                            fontSize="sm"
                          >
                            {csvResult.errors.map((err, i) => (
                              <Box as="li" key={i} color="red.600" mb={1}>
                                Fila {err.row}: {err.error}
                              </Box>
                            ))}
                          </Box>
                        </Box>
                      )}
                    </Box>
                  )}
                </VStack>
              </Dialog.Body>
              <CloseButton 
                size="sm" 
                onClick={handleCloseBulkModal} 
                position="absolute" 
                top={2} 
                right={2}
                aria-label="Cerrar modal" 
              />
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>

      {/* Send to All Confirmation Modal */}
      <Dialog.Root open={sendToAllModalOpen} onOpenChange={(details) => { if (!details.open) setSendToAllModalOpen(false); }}>
        <Portal>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Content maxW={MODAL.MAX_WIDTH.SM}>
              <Dialog.Header>
                <Dialog.Title>Confirmar envío de figuritas</Dialog.Title>
              </Dialog.Header>
              <Dialog.Body>
                <VStack gap={LAYOUT.SPACING.MD} align="stretch">
                  <Text>
                    ¿Estás seguro de que quieres enviar un pack de figuritas a <strong>todos los alumnos</strong> registrados?
                  </Text>
                  <Box p={3} bg="orange.50" borderRadius={LAYOUT.BORDER_RADIUS.MD} border="1px solid" borderColor="orange.200">
                    <Text fontSize="sm" color="orange.800">
                      <strong>Nota:</strong> Esta acción enviará un pack común (5 figuritas) a cada alumno en la base de datos. No se puede deshacer.
                    </Text>
                  </Box>
                </VStack>
              </Dialog.Body>
              <Dialog.Footer>
                <Button variant="ghost" onClick={() => setSendToAllModalOpen(false)}>
                  Cancelar
                </Button>
                <Button 
                  colorScheme="red"
                  onClick={handleSendToAll}
                  loading={sendToAllMutation.isPending}
                  disabled={sendToAllMutation.isPending}
                >
                  Enviar a todos
                </Button>
              </Dialog.Footer>
              <CloseButton 
                size="sm" 
                onClick={() => setSendToAllModalOpen(false)}
                position="absolute" 
                top={2} 
                right={2}
                aria-label="Cerrar modal" 
              />
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
      
      <Toaster />
    </Box>
  );
};

export default AlumnosPage; 