import React, { useState } from 'react';
import {
  Box, Button, Heading, Flex, Text, IconButton, Spinner, Badge, Input, Portal, CloseButton, Fieldset, Field, Dialog
} from '@chakra-ui/react';
import { Icon } from '@chakra-ui/react';
import { HiPlus, HiPencil, HiTrash } from 'react-icons/hi';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { useThemes } from '../api/useThemes';
import { Toaster, toaster } from '../components/ui/toaster';
import { createStore, useStore } from 'zustand';

// Zustand store for modal state (typed)
type ThemeModalState = {
  isOpen: boolean;
  editingTheme: any;
  open: (theme?: any) => void;
  close: () => void;
};
const themeModalStore = createStore<ThemeModalState>((set) => ({
  isOpen: false,
  editingTheme: null,
  open: (theme = null) => set({ isOpen: true, editingTheme: theme }),
  close: () => set({ isOpen: false, editingTheme: null }),
}));
const useThemeModalStore = <T,>(selector: (state: ThemeModalState) => T): T => useStore(themeModalStore, selector);

// Separate store for delete modal
const deleteModalStore = createStore<ThemeModalState>((set) => ({
  isOpen: false,
  editingTheme: null,
  open: (theme = null) => set({ isOpen: true, editingTheme: theme }),
  close: () => set({ isOpen: false, editingTheme: null }),
}));
const useDeleteModalStore = <T,>(selector: (state: ThemeModalState) => T): T => useStore(deleteModalStore, selector);

const ThemeFormModal = ({ onSubmit, isLoading, maxOrder }) => {
  const { isOpen, editingTheme, close } = useThemeModalStore(state => state);
  const [name, setName] = useState(editingTheme?.name || '');
  const [order, setOrder] = useState(editingTheme?.order || maxOrder);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    setName(editingTheme?.name || '');
    setOrder(editingTheme?.order || maxOrder);
    setError(null);
  }, [editingTheme, maxOrder]);

  // Handler for backdrop click
  const handleBackdropOrPositionerClick = (event: React.MouseEvent) => {
    if (event.target === event.currentTarget) {
      close();
    }
  };

  const handleFormSubmit = () => {
    if (!name.trim()) {
      setError('El nombre del tema no puede estar vacío.');
      return;
    }
    setError(null);
    onSubmit({ name, order });
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={v => { if (!v) close(); }}>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner onClick={handleBackdropOrPositionerClick}>
          <Dialog.Content onClick={e => e.stopPropagation()}>
            <Dialog.Header>
              <Dialog.Title>{editingTheme ? 'Editar Tema' : 'Nuevo Tema'}</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <Fieldset.Root>
                <Fieldset.Legend>Detalles del Tema</Fieldset.Legend>
                <Fieldset.Content>
                  <Field.Root>
                    <Field.Label>Nombre</Field.Label>
                    <Input value={name} onChange={e => setName(e.target.value)} />
                    {error && <Text color="red.500" fontSize="sm" mt={1}>{error}</Text>}
                  </Field.Root>
                  <Field.Root>
                    <Field.Label>Orden</Field.Label>
                    <select value={order} onChange={e => setOrder(Number(e.target.value))} style={{ width: '100%', padding: '8px', borderRadius: '4px' }}>
                      {Array.from({ length: maxOrder }, (_, i) => i + 1)
                        .filter(n => {
                          // On edition, hide last position unless editing 'Sin Asignar'
                          if (editingTheme && editingTheme.name !== 'Sin Asignar' && n === maxOrder) return false;
                          return true;
                        })
                        .map(n => (
                          <option key={n} value={n}>{n}</option>
                        ))}
                    </select>
                  </Field.Root>
                </Fieldset.Content>
              </Fieldset.Root>
            </Dialog.Body>
            <Dialog.Footer>
              <Button variant="ghost" onClick={close}>Cancelar</Button>
              <Button colorScheme="blue" loading={isLoading} onClick={handleFormSubmit}>
                {editingTheme ? 'Actualizar' : 'Crear'}
              </Button>
            </Dialog.Footer>
            <CloseButton size="sm" onClick={close} position="absolute" top={2} right={2} />
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
};

const DeleteThemeModal = ({ onDelete, isLoading }) => {
  const { isOpen, editingTheme, close } = useDeleteModalStore(state => state);

  // Handler for backdrop click
  const handleBackdropOrPositionerClick = (event: React.MouseEvent) => {
    if (event.target === event.currentTarget) {
      close();
    }
  };

  return (
    <Dialog.Root open={!!editingTheme && isOpen} onOpenChange={v => { if (!v) close(); }}>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner onClick={handleBackdropOrPositionerClick}>
          <Dialog.Content onClick={e => e.stopPropagation()}>
            <Dialog.Header>
              <Dialog.Title>Eliminar Tema</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <Text>¿Estás seguro de que quieres eliminar <b>{editingTheme?.name}</b>?<br />
                Las figuritas serán reasignadas a <b>Sin Asignar</b>.</Text>
            </Dialog.Body>
            <Dialog.Footer>
              <Button variant="ghost" onClick={close}>Cancelar</Button>
              <Button colorScheme="red" loading={isLoading} onClick={() => onDelete(editingTheme?.id)}>Eliminar</Button>
            </Dialog.Footer>
            <CloseButton size="sm" onClick={close} position="absolute" top={2} right={2} />
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
};

export default function ThemesPage() {
  const { themes, isLoading, createTheme, updateTheme, deleteTheme } = useThemes();
  const { open: openEdit, close: closeEdit, editingTheme } = useThemeModalStore(state => state);
  const { open: openDelete, close: closeDelete } = useDeleteModalStore(state => state);
  const [deleteId, setDeleteId] = useState(null);

  // Drag and drop reorder handler
  const onDragEnd = (result) => {
    if (!result.destination) return;
    const from = result.source.index;
    const to = result.destination.index;
    if (from === to) return;
    const draggedTheme = themes[from];
    // Only update the dragged theme's order
    updateTheme.mutate({ id: draggedTheme.id, name: draggedTheme.name, order: to + 1 });
  };

  // Create or update theme
  const handleSubmit = ({ name, order }) => {
    if (editingTheme) {
      updateTheme.mutate({ id: editingTheme.id, name, order }, {
        onSuccess: () => {
          toaster.create({ description: 'Tema actualizado', type: 'success' });
          closeEdit();
        },
        onError: () => void toaster.create({ description: 'Error al actualizar el tema', type: 'error' })
      });
    } else {
      createTheme.mutate({ name, order }, {
        onSuccess: () => {
          toaster.create({ description: 'Tema creado', type: 'success' });
          closeEdit();
        },
        onError: () => void toaster.create({ description: 'Error al crear el tema', type: 'error' })
      });
    }
  };

  // Delete theme
  const handleDelete = (id) => {
    deleteTheme.mutate(id, {
      onSuccess: () => {
        toaster.create({ description: 'Tema eliminado', type: 'success' });
        closeDelete();
      },
      onError: () => void toaster.create({ description: 'Error al eliminar el tema', type: 'error' })
    });
  };

  if (isLoading) return <Flex justify="center" align="center" h="100vh"><Spinner /></Flex>;

  return (
    <Box p={6} maxW="4xl" mx="auto">
      <Toaster />
      <Flex justify="space-between" align="center" mb={6}>
        <Heading size="lg">Temas de Figuritas</Heading>
        <Button colorScheme="blue" onClick={() => openEdit()}><Icon as={HiPlus} boxSize="1.2em" mr={2} />Nuevo Tema</Button>
      </Flex>
      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId="themes-list">
          {(provided) => (
            <Box ref={provided.innerRef} {...provided.droppableProps}>
              {themes?.map((theme, idx) => (
                <Draggable key={theme.id} draggableId={String(theme.id)} index={idx}>
                  {(provided, snapshot) => (
                    <Flex
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      {...provided.dragHandleProps}
                      align="center"
                      p={4}
                      mb={2}
                      borderWidth={1}
                      borderRadius="md"
                      bg={snapshot.isDragging ? 'gray.50' : 'white'}
                      boxShadow={snapshot.isDragging ? 'md' : 'sm'}
                    >
                      <Box flex={1}>
                        <Text fontWeight="bold">{theme.name}</Text>
                        <Text fontSize="sm" color="gray.500">Orden: {theme.order}</Text>
                        <Badge colorScheme="purple" mt={1}>{theme.stickersCount ?? 0} figuritas</Badge>
                      </Box>
                      {theme.name !== 'Sin Asignar' && (
                        <IconButton aria-label="Editar" mr={2} onClick={() => openEdit(theme)}><Icon as={HiPencil} boxSize="1.2em" /></IconButton>
                      )}
                      {theme.name !== 'Sin Asignar' && (
                        <IconButton aria-label="Eliminar" colorScheme="red" onClick={() => openDelete(theme)}><Icon as={HiTrash} boxSize="1.2em" /></IconButton>
                      )}
                    </Flex>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </Box>
          )}
        </Droppable>
      </DragDropContext>
      <ThemeFormModal
        onSubmit={handleSubmit}
        isLoading={createTheme.isLoading || updateTheme.isLoading}
        maxOrder={themes?.length ? themes.length : 1}
      />
      <DeleteThemeModal
        onDelete={handleDelete}
        isLoading={deleteTheme.isLoading}
      />
    </Box>
  );
} 