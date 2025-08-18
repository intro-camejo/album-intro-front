import React, { useState, useRef } from 'react';
import {
  Box, Button, Heading, Flex, Text, IconButton, Spinner, Badge, Select, Input, HStack, VStack, Center, useDisclosure, Fieldset, Field, Dialog, Portal, CloseButton, Icon, Stack, Icon as ChakraIcon
} from '@chakra-ui/react';
import { HiPlus, HiPencil, HiTrash } from 'react-icons/hi';
import { Toaster, toaster } from '../components/ui/toaster';
import { useThemes } from '../api/useThemes';
import { useStickers } from '../api/useStickers';
import { createStore } from 'zustand';
import { useStore } from 'zustand';
import Cropper from 'react-easy-crop';
import { MdRemoveRedEye } from 'react-icons/md';
import { RARITY_COLORS, RARITY_OPTIONS } from '../constants';
import { CROPPER, FORM, SEARCH } from '../constants/ui';
import type { StickerRarity } from '../types/api';

// Zustand store for modal state (using createStore and useStore)
type StickerModalState = {
  editModalOpen: boolean;
  deleteModalOpen: boolean;
  editingSticker: any;
  openEdit: (sticker?: any) => void;
  openDelete: (sticker: any) => void;
  closeEdit: () => void;
  closeDelete: () => void;
};

const stickerModalStore = createStore<StickerModalState>((set) => ({
  editModalOpen: false,
  deleteModalOpen: false,
  editingSticker: null,
  openEdit: (sticker = null) => set({ editModalOpen: true, deleteModalOpen: false, editingSticker: sticker }),
  openDelete: (sticker) => set({ deleteModalOpen: true, editModalOpen: false, editingSticker: sticker }),
  closeEdit: () => set({ editModalOpen: false, editingSticker: null }),
  closeDelete: () => set({ deleteModalOpen: false, editingSticker: null }),
}));

const useStickerModalStore = <T,>(selector: (state: StickerModalState) => T): T => useStore(stickerModalStore, selector);

/**
 * Utility to convert base64 data URL to File object
 * @param base64 - Base64 data URL string
 * @param filename - Name for the resulting file
 * @returns File object
 */
const base64ToFile = (base64: string, filename: string): File => {
  const arr = base64.split(',');
  const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) u8arr[n] = bstr.charCodeAt(n);
  return new File([u8arr], filename, { type: mime });
};

interface StickerFormModalProps {
  readonly onSubmit: (formData: FormData) => void;
  readonly isLoading: boolean;
  readonly themes: Array<{ id: string; name: string }>;
}

interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Modal form component for creating and editing stickers
 */
const StickerFormModal: React.FC<StickerFormModalProps> = ({ onSubmit, isLoading, themes }) => {
  const { editModalOpen, editingSticker, closeEdit } = useStickerModalStore(state => state);
  const [name, setName] = useState(editingSticker?.name || '');
  const [description, setDescription] = useState(editingSticker?.description || '');
  const [rarity, setRarity] = useState<StickerRarity>(editingSticker?.rarity || 'common');
  const [themeId, setThemeId] = useState(editingSticker?.themeId || (themes[0]?.id || ''));
  const [image, setImage] = useState(editingSticker?.image || '');
  const [file, setFile] = useState<File | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(CROPPER.INITIAL_ZOOM);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<CropArea | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    setName(editingSticker?.name || '');
    setDescription(editingSticker?.description || '');
    setRarity(editingSticker?.rarity || 'common');
    setThemeId(editingSticker?.themeId || (themes[0]?.id || ''));
    setImage(editingSticker?.image || '');
    setFile(null);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
  }, [editingSticker, themes]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFile(file);
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target && typeof ev.target.result === 'string') {
          setImage(ev.target.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCropComplete = (_: unknown, croppedPixels: CropArea): void => {
    setCroppedAreaPixels(croppedPixels);
  };

  /**
   * Creates an Image element from a URL
   * @param url - Image URL
   * @returns Promise resolving to HTMLImageElement
   */
  const createImage = (url: string): Promise<HTMLImageElement> => {
    return new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new window.Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = url;
    });
  };

  /**
   * Crops image to specified dimensions and returns base64 data URL
   * @returns Promise resolving to base64 data URL or original image
   */
  const getCroppedImage = async (): Promise<string> => {
    if (!image || !croppedAreaPixels) return image;
    
    try {
      const img = await createImage(image);
      const canvas = document.createElement('canvas');
      canvas.width = croppedAreaPixels.width;
      canvas.height = croppedAreaPixels.height;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) return image;
      
      ctx.drawImage(
        img as CanvasImageSource,
        croppedAreaPixels.x,
        croppedAreaPixels.y,
        croppedAreaPixels.width,
        croppedAreaPixels.height,
        0,
        0,
        croppedAreaPixels.width,
        croppedAreaPixels.height
      );
      
      return canvas.toDataURL(CROPPER.CANVAS_FORMAT);
    } catch (error) {
      console.error('Error cropping image:', error);
      return image;
    }
  };

  const handleSubmit = async (): Promise<void> => {
    try {
      const croppedImg = await getCroppedImage();
      let imageFile = file;
      
      if (croppedImg && file && croppedImg !== image) {
        imageFile = base64ToFile(croppedImg, file.name);
      }
      
      const formData = new FormData();
      formData.append('name', name.trim());
      formData.append('description', description.trim());
      formData.append('rarity', rarity);
      formData.append('themeId', themeId);
      
      if (imageFile) {
        formData.append('image', imageFile);
      }
      
      onSubmit(formData);
    } catch (error) {
      console.error('Error preparing form data:', error);
    }
  };

  // Handler for backdrop click
  const handleBackdropOrPositionerClick = (event: React.MouseEvent) => {
    if (event.target === event.currentTarget) {
      closeEdit();
    }
  };

  return (
    <Dialog.Root open={editModalOpen} onOpenChange={v => { if (!v) closeEdit(); }}>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner onClick={handleBackdropOrPositionerClick}>
          <Dialog.Content onClick={e => e.stopPropagation()}>
            <Dialog.Header>
              <Dialog.Title>{editingSticker ? 'Editar Figurita' : 'Nueva Figurita'}</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <Fieldset.Root>
                <Fieldset.Legend>Detalles de la Figurita</Fieldset.Legend>
                <Fieldset.Content>
                  <Field.Root>
                    <Field.Label>Nombre</Field.Label>
                    <Input value={name} onChange={e => setName(e.target.value)} />
                  </Field.Root>
                  <Field.Root>
                    <Field.Label>Descripción</Field.Label>
                    <Input value={description} onChange={e => setDescription(e.target.value)} />
                  </Field.Root>
                  <Field.Root>
                    <Field.Label>Rareza</Field.Label>
                    <Box 
                      as="select" 
                      value={rarity} 
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setRarity(e.target.value as StickerRarity)}
                      style={{ 
                        width: FORM.SELECT_WIDTH, 
                        padding: FORM.INPUT_PADDING, 
                        borderRadius: '4px',
                        border: '1px solid #e2e8f0'
                      }}
                    >
                      {RARITY_OPTIONS.filter(r => r.value).map(r => (
                        <option key={r.value} value={r.value}>{r.label}</option>
                      ))}
                    </Box>
                  </Field.Root>
                  <Field.Root>
                    <Field.Label>Tema</Field.Label>
                    <Box 
                      as="select" 
                      value={themeId} 
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setThemeId(e.target.value)}
                      style={{ 
                        width: FORM.SELECT_WIDTH, 
                        padding: FORM.INPUT_PADDING, 
                        borderRadius: '4px',
                        border: '1px solid #e2e8f0'
                      }}
                    >
                      {themes.map(t => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </Box>
                  </Field.Root>
                  <Field.Root>
                    <Field.Label>Imagen</Field.Label>
                    <Input type="file" accept="image/png, image/jpeg, image/jpg" ref={inputRef} onChange={handleFileChange} />
                    {image && (
                      <Box mt={2} w="100%" h={CROPPER.CONTAINER_HEIGHT} position="relative">
                        <Cropper
                          image={image}
                          crop={crop}
                          zoom={zoom}
                          aspect={CROPPER.ASPECT_RATIO}
                          onCropChange={setCrop}
                          onZoomChange={setZoom}
                          onCropComplete={handleCropComplete}
                        />
                      </Box>
                    )}
                  </Field.Root>
                </Fieldset.Content>
              </Fieldset.Root>
            </Dialog.Body>
            <Dialog.Footer>
              <Button variant="ghost" onClick={closeEdit}>Cancelar</Button>
              <Button colorScheme="blue" loading={isLoading} onClick={handleSubmit}>{editingSticker ? 'Actualizar' : 'Crear'}</Button>
            </Dialog.Footer>
            <CloseButton size="sm" onClick={closeEdit} position="absolute" top={2} right={2} />
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
};

interface DeleteStickerDialogProps {
  readonly onDelete: (id: string) => void;
  readonly isLoading: boolean;
}

/**
 * Confirmation dialog for deleting stickers
 */
const DeleteStickerDialog: React.FC<DeleteStickerDialogProps> = ({ onDelete, isLoading }) => {
  const { deleteModalOpen, editingSticker, closeDelete } = useStickerModalStore(state => state);
  
  const handleBackdropClick = (event: React.MouseEvent): void => {
    if (event.target === event.currentTarget) {
      closeDelete();
    }
  };
  
  const handleDelete = (): void => {
    if (editingSticker?.id) {
      onDelete(editingSticker.id);
    }
  };
  return (
    <Dialog.Root open={deleteModalOpen} onOpenChange={v => { if (!v) closeDelete(); }}>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner onClick={handleBackdropClick}>
          <Dialog.Content onClick={e => e.stopPropagation()}>
            <Dialog.Header>
              <Dialog.Title>Eliminar Figurita</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <Text mb={4}>
                ¿Estás seguro de que quieres eliminar la figurita{' '}
                <Text as="span" fontWeight="bold">{editingSticker?.name}</Text>?
              </Text>
              <Text fontSize="sm" color="gray.600">
                Esta acción no se puede deshacer.
              </Text>
            </Dialog.Body>
            <Dialog.Footer>
              <Button variant="ghost" onClick={closeDelete}>
                Cancelar
              </Button>
              <Button 
                colorScheme="red" 
                loading={isLoading} 
                onClick={handleDelete}
                disabled={!editingSticker?.id}
              >
                Eliminar
              </Button>
            </Dialog.Footer>
            <CloseButton size="sm" onClick={closeDelete} position="absolute" top={2} right={2} />
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
};

// Table API from Chakra UI (Table.Root, Table.Header, etc.)
import { Table } from '@chakra-ui/react';

export default function StickersPage() {
  const [filters, setFilters] = useState({ name: '', rarity: '', themeId: '', limit: 10, offset: 0 });
  const { stickers, isLoading, createSticker, updateSticker, deleteSticker } = useStickers(filters);
  const { themes } = useThemes();
  const { openEdit, openDelete, closeEdit, closeDelete, editingSticker } = useStickerModalStore(state => state);
  const [page, setPage] = useState(0);
  const [previewSticker, setPreviewSticker] = useState<any | null>(null);

  // Pagination
  const handlePageChange = (newPage) => {
    setPage(newPage);
    setFilters(f => ({ ...f, offset: newPage * f.limit }));
  };

  // Filters
  const handleFilterChange = (key, value) => {
    setFilters(f => ({ ...f, [key]: value, offset: 0 }));
    setPage(0);
  };

  // Create or update sticker
  const handleSubmit = (formData: FormData) => {
    if (editingSticker) {
      updateSticker.mutate({ id: editingSticker.id, formData }, {
        onSuccess: () => {
          toaster.create({ description: 'Figurita actualizada', type: 'success' });
          closeEdit();
        },
        onError: () => void toaster.create({ description: 'Error al actualizar figurita', type: 'error' })
      });
    } else {
      createSticker.mutate(formData, {
        onSuccess: () => {
          toaster.create({ description: 'Figurita creada', type: 'success' });
          closeEdit();
        },
        onError: () => void toaster.create({ description: 'Error al crear figurita', type: 'error' })
      });
    }
  };

  // Delete sticker
  const handleDelete = (id: string): void => {
    console.log('Attempting to delete sticker with ID:', id);
    deleteSticker.mutate(id, {
      onSuccess: () => {
        console.log('Delete successful');
        toaster.create({ 
          title: 'Figurita eliminada',
          description: 'La figurita ha sido eliminada correctamente', 
          type: 'success' 
        });
        closeDelete();
      },
      onError: (error: any) => {
        console.error('Error deleting sticker:', error);
        
        let errorMessage = 'Error desconocido al eliminar figurita';
        let errorTitle = 'Error al eliminar';
        
        // Check for foreign key constraint error
        if (error?.response?.status === 500) {
          const errorText = error?.response?.data?.message || '';
          if (errorText.includes('foreign key constraint') || errorText.includes('FK_')) {
            errorTitle = 'No se puede eliminar';
            errorMessage = 'Esta figurita no puede ser eliminada porque algunos usuarios ya la tienen en su colección. Para eliminarla, primero debe ser removida de todos los inventarios de usuarios.';
          } else {
            errorMessage = 'Error interno del servidor. Contacta al administrador.';
          }
        } else if (error?.response?.status === 404) {
          errorTitle = 'Figurita no encontrada';
          errorMessage = 'La figurita que intentas eliminar no existe.';
        } else if (error?.response?.status === 403) {
          errorTitle = 'Sin permisos';
          errorMessage = 'No tienes permisos para eliminar esta figurita.';
        }
        
        toaster.create({ 
          title: errorTitle,
          description: errorMessage, 
          type: 'error',
          duration: 6000 // Show longer for error messages
        });
        closeDelete();
      }
    });
  };

  if (isLoading) return <Flex justify="center" align="center" h="100vh"><Spinner /></Flex>;

  return (
    <Box p={6} maxW="6xl" mx="auto">
      <Toaster />
      <Flex justify="space-between" align="center" mb={6}>
        <Heading size="lg">Figuritas</Heading>
        <Button colorScheme="blue" onClick={() => openEdit()}><Icon as={HiPlus} boxSize="1.2em" mr={2} />Nueva Figurita</Button>
      </Flex>
      <Flex mb={4} gap={4} wrap="wrap" align="center">
        <Input 
          placeholder="Buscar nombre" 
          value={filters.name} 
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFilterChange('name', e.target.value)} 
          maxW={SEARCH.INPUT_MAX_WIDTH.MD}
          bg="white"
          boxShadow="sm"
        />
        <Box 
          as="select" 
          value={filters.rarity} 
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFilterChange('rarity', e.target.value)}
          style={{ 
            maxWidth: SEARCH.INPUT_MAX_WIDTH.SM, 
            padding: FORM.INPUT_PADDING, 
            borderRadius: '4px',
            border: '1px solid #e2e8f0'
          }}
        >
          {RARITY_OPTIONS.map(r => (
            <option key={r.value} value={r.value}>{r.label}</option>
          ))}
        </Box>
        <Box 
          as="select" 
          value={filters.themeId} 
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFilterChange('themeId', e.target.value)}
          style={{ 
            maxWidth: SEARCH.INPUT_MAX_WIDTH.MD, 
            padding: FORM.INPUT_PADDING, 
            borderRadius: '4px',
            border: '1px solid #e2e8f0'
          }}
        >
          <option value="">Todos los Temas</option>
          {themes?.map(t => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </Box>
      </Flex>
      <Table.Root size="sm">
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeader>Nombre</Table.ColumnHeader>
            <Table.ColumnHeader>Número</Table.ColumnHeader>
            <Table.ColumnHeader>Tema</Table.ColumnHeader>
            <Table.ColumnHeader>Rareza</Table.ColumnHeader>
            <Table.ColumnHeader>Acciones</Table.ColumnHeader>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {stickers?.items?.map(sticker => (
            <Table.Row key={sticker.id}>
              <Table.Cell>{sticker.name}</Table.Cell>
              <Table.Cell><Badge colorScheme="blue">{sticker.number}</Badge></Table.Cell>
              <Table.Cell>{themes?.find(t => t.id === sticker.themeId)?.name || 'Sin Asignar'}</Table.Cell>
              <Table.Cell>
                <Badge bg={RARITY_COLORS[sticker.rarity]} color="white" textTransform="capitalize">
                  {sticker.rarity}
                </Badge>
              </Table.Cell>
              <Table.Cell>
                <IconButton aria-label="Vista previa" mr={2} onClick={() => setPreviewSticker(sticker)}>
                  <ChakraIcon as={MdRemoveRedEye} />
                </IconButton>
                <IconButton aria-label="Editar" mr={2} onClick={() => openEdit(sticker)}><Icon as={HiPencil} boxSize="1.2em" /></IconButton>
                <IconButton aria-label="Eliminar" colorScheme="red" onClick={() => openDelete(sticker)}><Icon as={HiTrash} boxSize="1.2em" /></IconButton>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
      <Flex mt={4} justify="flex-end" align="center" gap={2}>
        <Button onClick={() => handlePageChange(page - 1)} disabled={page === 0}>Anterior</Button>
        <Text>Página {page + 1}</Text>
        <Button onClick={() => handlePageChange(page + 1)} disabled={stickers?.items?.length < filters.limit}>Siguiente</Button>
      </Flex>
      <StickerFormModal
        onSubmit={handleSubmit}
        isLoading={createSticker.isPending || updateSticker.isPending}
        themes={themes || []}
      />
      <DeleteStickerDialog
        onDelete={handleDelete}
        isLoading={deleteSticker.isPending}
      />

      {/* Sticker Preview Dialog */}
      {previewSticker && (
        <Portal>
          <Box
            position="fixed"
            top={0}
            left={0}
            width="100vw"
            height="100vh"
            zIndex={1400}
            bg="rgba(0,0,0,0.6)"
            display="flex"
            alignItems="center"
            justifyContent="center"
            onClick={() => setPreviewSticker(null)}
            style={{ cursor: 'pointer' }}
          >
            <Box
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              onClick={e => e.stopPropagation()}
              boxShadow="2xl"
              outline="none"
              display="flex"
              flexDirection="column"
              alignItems="center"
              position="relative"
              bg="white"
              borderRadius="16px"
              px={{ base: 2, md: 6 }}
              py={{ base: 2, md: 6 }}
              maxW="90vw"
              maxH="90vh"
              style={{ cursor: 'default' }}
            >
              <Box
                boxShadow="lg"
                borderRadius="12px"
                border={`2px solid ${RARITY_COLORS[previewSticker.rarity]}`}
                bg="white"
                display="flex"
                flexDirection="column"
                alignItems="center"
                justifyContent="center"
                width="100%"
                maxW="500px"
                mx="auto"
                position="relative"
              >
                {/* Sticker number in top-right corner */}
                <Box
                  position="absolute"
                  top="-2px"
                  right="-2px"
                  zIndex={2}
                  px={2}
                  py={0.5}
                  borderTopRightRadius="8px"
                  borderBottomLeftRadius="8px"
                  bg={RARITY_COLORS[previewSticker.rarity]}
                  fontSize="sm"
                  fontWeight="bold"
                  color="white"
                  border={`2px solid ${RARITY_COLORS[previewSticker.rarity]}`}
                  borderLeft="none"
                  borderBottom="none"
                  pointerEvents="none"
                >
                  {previewSticker.number}
                </Box>
                
                {/* Image */}
                <img
                  src={previewSticker.image}
                  alt={previewSticker.name}
                  style={{
                    maxWidth: '100%',
                    maxHeight: '60vh',
                    objectFit: 'contain',
                    borderRadius: '12px'
                  }}
                />
                
                {/* Rarity indicator with text */}
                <Box
                  position="absolute"
                  bottom="8px"
                  right="8px"
                  minWidth="60px"
                  height="24px"
                  borderRadius="12px"
                  bg={RARITY_COLORS[previewSticker.rarity]}
                  color="white"
                  fontSize="xs"
                  fontWeight="bold"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  px={2}
                  textTransform="capitalize"
                >
                  {previewSticker.rarity}
                </Box>
              </Box>
              
              {/* Text content below image */}
              <Box mt={6} textAlign="center" width="100%">
                <Text 
                  fontWeight="bold" 
                  fontSize="lg" 
                  color={RARITY_COLORS[previewSticker.rarity]}
                  mb={2}
                >
                  {previewSticker.name}
                </Text>
                <Text 
                  fontSize="md" 
                  color="gray.700" 
                  mt={2}
                  mb={2}
                >
                  {previewSticker.description}
                </Text>
                <Text 
                  fontSize="sm" 
                  color="gray.500"
                >
                  {themes?.find(t => t.id === previewSticker.themeId)?.name || 'Sin Asignar'}
                </Text>
              </Box>
            </Box>
          </Box>
        </Portal>
      )}
    </Box>
  );
} 