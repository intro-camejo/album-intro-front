import { Box, Button, Text, VStack, Spinner, Center } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Album from '../components/album/Album';
import { useAuthStore } from '../store/auth';
import { useState, useRef, useEffect } from 'react';
import { getUserAlbum, getUnplacedStickers, placeSticker } from '../api/album';
import { DragDropContext, Droppable, Draggable, DropResult, DragStart } from '@hello-pangea/dnd';
import type { Sticker } from '../types/album';
import PackButton from '../components/pack/PackButton';
import PackOpeningAnimation from '../components/pack/PackOpeningAnimation';
import StickerPackRevealDialog from '../components/pack/StickerPackRevealModal';
import InventoryModal from '../components/album/InventoryModal';
import FloatingStickerTray from '../components/album/FloatingStickerTray';
import { getPendingPacks, openPack, type StickerPack, type Sticker as BackendSticker } from '../api/packs';
import { toaster } from '../components/ui/toaster';

const PACK_SIZE = 5;

// Helper function to convert backend sticker to frontend format
const convertBackendStickerToFrontend = (backendSticker: BackendSticker): Sticker & { number?: number } => ({
  id: backendSticker.id.toString(),
  name: backendSticker.name,
  description: backendSticker.description || '',
  image: backendSticker.image,
  rarity: backendSticker.rarity,
  isCollected: false, // Will be determined by album logic
  pageNumber: Math.ceil(backendSticker.number / 10), // Rough page calculation
  position: {
    row: Math.floor((backendSticker.number - 1) % 10 / 5),
    col: (backendSticker.number - 1) % 5,
  },
  aspectRatio: '1:1' as const,
  number: backendSticker.number, // Include the backend sticker number
});

// Helper function to convert unplaced sticker to frontend format
const convertUnplacedStickerToFrontend = (unplacedSticker: any): Sticker => ({
  id: unplacedSticker.id.toString(),
  name: unplacedSticker.name,
  description: unplacedSticker.description || '',
  image: unplacedSticker.image,
  rarity: unplacedSticker.rarity,
  number: unplacedSticker.number,
  isCollected: false,
  aspectRatio: '1:1' as const,
});

const getRandomUncollectedStickers = (album: typeof albumData, collectedIds: Set<string>, count: number): Sticker[] => {
  const allUncollected = album.pages.flatMap(page => page.stickers.filter(s => !collectedIds.has(s.id)));
  const shuffled = allUncollected.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
};

const HomePage = () => {
  const navigate = useNavigate();
  const user = useAuthStore(state => state.user);
  const logout = useAuthStore(state => state.logout);
  const firstName = user?.nombre?.split(' ')[0] || user?.nombre || user?.email?.split('@')[0] || 'User';
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const queryClient = useQueryClient();

  // Fetch album data from API
  const { data: album, isLoading: isLoadingAlbum, error: albumError, refetch: refetchAlbum } = useQuery({
    queryKey: ['album'],
    queryFn: getUserAlbum,
    enabled: true,
    retry: 1
  });


  // Query for unplaced stickers
  const { data: unplacedStickers = [], refetch: refetchUnplacedStickers } = useQuery({
    queryKey: ['unplacedStickers'],
    queryFn: getUnplacedStickers,
    enabled: true,
  });

  // Convert unplaced stickers to frontend format
  const unplacedStickersFormatted = unplacedStickers.map(convertUnplacedStickerToFrontend);

  const collectedIds = album ? new Set(
    album.pages.flatMap((page: any) => page.stickers.filter((s: any) => s.isCollected).map((s: any) => s.id))
  ) : new Set();

  // Filter stickers for tray: only show stickers that have empty slots in the album (not yet placed)
  // and deduplicate by sticker ID
  const trayStickers = album ? (() => {
    // Get all empty slots (not collected) from the album
    const emptySlots = album.pages.flatMap((page: any) => 
      page.stickers.filter((s: any) => !s.isCollected)
    );
    const emptySlotIds = new Set(emptySlots.map((s: any) => s.id.toString()));
    
    // Filter unplaced stickers to only those that have corresponding empty slots
    const matchingUnplacedStickers = unplacedStickersFormatted.filter(sticker => 
      emptySlotIds.has(sticker.id)
    );
    
    // Deduplicate by sticker ID - keep only one instance per unique sticker
    const uniqueStickers = new Map();
    matchingUnplacedStickers.forEach(sticker => {
      if (!uniqueStickers.has(sticker.id)) {
        uniqueStickers.set(sticker.id, sticker);
      }
    });
    
    return Array.from(uniqueStickers.values());
  })() : [];

  // Pack opening state
  const [isOpening, setIsOpening] = useState(false);
  const [showDialog, setShowDialog] = useState(false);
  const [pendingPack, setPendingPack] = useState<Sticker[]>([]);
  const [newStickerIds, setNewStickerIds] = useState<Set<string>>(new Set());
  const [selectedPackId, setSelectedPackId] = useState<number | null>(null);
  const [currentPackType, setCurrentPackType] = useState<'normal' | 'epic'>('normal');
  // Drag-and-drop state
  const [draggingStickerId, setDraggingStickerId] = useState<string | null>(null);
  const [inventoryOpen, setInventoryOpen] = useState(false);

  // Query for pending packs
  const { data: pendingPacks = [], isLoading: isLoadingPacks } = useQuery({
    queryKey: ['pendingPacks'],
    queryFn: getPendingPacks,
    refetchInterval: 5000, // Check for new packs every 5 seconds
  });

  // Mutation for opening packs
  const openPackMutation = useMutation({
    mutationFn: openPack,
    onSuccess: (result) => {
      const frontendStickers = result.stickers.map(convertBackendStickerToFrontend);
      setPendingPack(frontendStickers);
      
      // Track which stickers are new for badge display
      const newIds = new Set(result.newStickers.map(s => s.id.toString()));
      setNewStickerIds(newIds);

      // Invalidate queries to update the data
      queryClient.invalidateQueries({ queryKey: ['pendingPacks'] });
      queryClient.invalidateQueries({ queryKey: ['unplacedStickers'] });
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Error al abrir pack',
        description: error.response?.data?.message || 'Error desconocido',
        status: 'error',
        duration: 5000,
      });
      setIsOpening(false);
    },
  });

  // Mutation for placing stickers
  const placeStickerMutation = useMutation({
    mutationFn: placeSticker,
    onSuccess: () => {
      // Show success feedback
      toaster.create({
        title: 'Sticker colocado',
        description: 'El sticker se colocó correctamente en el álbum',
        status: 'success',
        duration: 2000,
      });
      
      // Invalidate queries to update the data
      queryClient.invalidateQueries({ queryKey: ['album'] });
      queryClient.invalidateQueries({ queryKey: ['unplacedStickers'] });
    },
    onError: (error: any) => {
      console.error('Place sticker error:', error);
      toaster.create({
        title: 'Error al colocar sticker',
        description: error.response?.data?.message || 'Error desconocido',
        status: 'error',
        duration: 5000,
      });
    },
  });

  const handleOpenPack = () => {
    if (pendingPacks.length > 0 && !isOpening && !showDialog) {
      const packToOpen = pendingPacks[0]; // Open the oldest pack
      setSelectedPackId(packToOpen.id);
      setCurrentPackType(packToOpen.type || 'normal');
      setIsOpening(true);
    }
  };

  const handleAnimationEnd = () => {
    setIsOpening(false);
    if (selectedPackId) {
      openPackMutation.mutate(selectedPackId);
      setSelectedPackId(null);
      setShowDialog(true);
    }
  };

  const handleDialogClose = () => {
    setShowDialog(false);
    setPendingPack([]);
    setNewStickerIds(new Set());
    // Refetch unplaced stickers to update the floating tray
    refetchUnplacedStickers();
  };

  const handleDragStart = (start: DragStart) => {
    setDraggingStickerId(start.draggableId);
  };

  const handleDragEnd = (result: DropResult) => {
    setDraggingStickerId(null);
    if (!result.destination) return;
    const stickerId = result.draggableId;
    const slotId = result.destination.droppableId;
    
    // Check if the sticker matches the slot and the slot is not already filled
    if (stickerId !== slotId) return;
    
    // Find the slot in the album to check if it's already collected
    const pageIdx = album.pages.findIndex(page => page.stickers.some(s => s.id.toString() === slotId));
    if (pageIdx === -1) return;
    const stickerIdx = album.pages[pageIdx].stickers.findIndex(s => s.id.toString() === slotId);
    if (stickerIdx === -1) return;
    const slotSticker = album.pages[pageIdx].stickers[stickerIdx];
    if (slotSticker.isCollected) return;
    
    // Place the sticker using the API
    placeStickerMutation.mutate(parseInt(stickerId, 10));
  };

  // For fallback/manual drop (not used by dnd, but passed to AlbumPage)
  const handleStickerDrop = (stickerId: string, slotSticker: Sticker) => {
    if (!stickerId || !slotSticker || slotSticker.isCollected) return;
    if (stickerId !== slotSticker.id) return;
    // Place the sticker using the API
    placeStickerMutation.mutate(parseInt(stickerId, 10));
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };
  const handleChangePassword = () => {
    navigate('/cambiar-contraseña');
  };
  const handleMenuBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    if (!menuRef.current?.contains(e.relatedTarget as Node)) {
      setMenuOpen(false);
    }
  };

  // Use unplaced stickers for inventory (duplicates that can't be placed in album)
  const inventoryGrouped = unplacedStickers.map(sticker => ({
    id: sticker.id,
    name: sticker.name,
    number: sticker.number,
    image: sticker.image,
    rarity: sticker.rarity,
    pagenumber: Math.ceil(sticker.number / 8), // 8 stickers per page
    quantity: sticker.quantity,
  }));

  // Handle album loading states
  if (isLoadingAlbum) {
    return (
      <Center h="100vh" bg="offWhite">
        <VStack>
          <Spinner size="xl" color="blue" />
          <Text color="darkBlue">Cargando álbum...</Text>
        </VStack>
      </Center>
    );
  }

  if (albumError || !album) {
    return (
      <Center h="100vh" bg="offWhite">
        <VStack>
          <Text color="red.500">Error al cargar el álbum</Text>
          <Button 
            onClick={() => refetchAlbum()} 
            bg="darkBlue"
            color="white"
            _hover={{ bg: "blue", color: "white" }}
            fontWeight="bold"
          >
            Reintentar
          </Button>
        </VStack>
      </Center>
    );
  }

  return (
    <DragDropContext onDragEnd={handleDragEnd} onDragStart={handleDragStart}>
      <Box 
        minH="100vh" 
        width="100%" 
        bg="offWhite"
        py={{ base: 4, md: 8 }}
        px={{ base: 2, md: 4, lg: 8 }}
        overflowX="hidden"
      >
        <VStack gap={{ base: 2, md: 6 }} width="100%" maxW="100%">
          {/* Header */}
          <Box width="100%" mb={{ base: 2, md: 6 }} px={{ base: 2, md: 4 }}>
            {/* User Menu - positioned absolutely in top right */}
            <Box position="absolute" top={4} right={4} zIndex={100}>
              <Box position="relative" display="flex" alignItems="center" ref={menuRef} tabIndex={0} onBlur={handleMenuBlur}>
              <Text fontSize={{ base: 'sm', md: 'md' }} color="darkBlue" fontWeight="medium" mr={2}>
                ¡Hola, {firstName}!
              </Text>
              <Button
                onClick={() => setMenuOpen(open => !open)}
                aria-label="Menú de usuario"
                bg="transparent"
                color="darkBlue"
                _hover={{ bg: "gray.100", color: "darkBlue" }}
                size={{ base: 'sm', md: 'md' }}
                px={2}
                fontSize={{ base: 'lg', md: 'xl' }}
                tabIndex={0}
              >
                <span role="img" aria-label="user">👤</span>
              </Button>
              {menuOpen && (
                <Box
                  position="absolute"
                  right={0}
                  top="calc(100% + 8px)"
                  width={{ base: '60vw', sm: '220px', md: '220px' }}
                  maxWidth="100vw"
                  bg="offWhite"
                  boxShadow="md"
                  borderRadius="md"
                  zIndex={1400}
                  p={2}
                  tabIndex={-1}
                  overflowX="auto"
                  style={{ margin: 0 }}
                >
                  <Box px={2} py={1} borderBottom="1px solid #eee">
                    <Text fontWeight="bold" color="darkBlue">{user?.nombre} {user?.apellido}</Text>
                    <Text fontSize="sm" color="blue">{user?.email}</Text>
                    {user?.padron && (
                      <Text fontSize="sm" color="blue">Padrón: {user.padron}</Text>
                    )}
                  </Box>
                  <Button 
                    width="100%" 
                    bg="transparent"
                    color="darkBlue"
                    _hover={{ bg: "gray.100", color: "darkBlue" }}
                    onClick={handleChangePassword} 
                    mt={2} 
                    mb={1}
                    fontWeight="medium"
                  >
                    Cambiar contraseña
                  </Button>
                  <Button 
                    width="100%" 
                    bg="red"
                    color="white"
                    _hover={{ bg: "darkRed", color: "white" }}
                    onClick={handleLogout}
                    fontWeight="medium"
                  >
                    Cerrar sesión
                  </Button>
                </Box>
              )}
              </Box>
            </Box>
            
            {/* Centered Title */}
            <Box textAlign="center" mt={{ base: 12, md: 16 }}>
              <Text 
                fontSize={{ base: "xl", md: "2xl", lg: "3xl" }} 
                fontWeight="bold" 
                color="darkBlue" 
                lineHeight="1.2"
              >
                El Álbum de Figuritas Oficial
              </Text>
              <Text 
                fontSize={{ base: "sm", md: "md", lg: "lg" }} 
                color="blue" 
                mt={1}
                fontWeight="medium"
              >
                Introducción al Desarrollo de Software - FIUBA
              </Text>
            </Box>
          </Box>

          {/* Centered Action Buttons */}
          <Box width="100%" mb={{ base: 1, md: 4 }} display="flex" justifyContent="center">
            <Box display="flex" gap={4} alignItems="center" flexWrap="wrap" justifyContent="center">
              <Box>
                <PackButton availablePacks={pendingPacks.length} onOpenPack={handleOpenPack} />
                {isLoadingPacks && !isOpening && !showDialog && (
                  <Text color="blue.500" fontSize={{ base: 'sm', md: 'md' }} textAlign="center">
                    Cargando paquetes...
                  </Text>
                )}
              </Box>
              <Button 
                bg="darkBlue" 
                color="white" 
                _hover={{ bg: "blue", color: "white" }}
                minH={{ base: '40px', md: '48px' }} 
                minW={{ base: '120px', md: '140px' }} 
                fontSize={{ base: 'sm', md: 'md' }} 
                onClick={() => setInventoryOpen(true)}
                fontWeight="bold"
                px={6}
              >
                Inventario
              </Button>
            </Box>
          </Box>
          {isOpening && (
            <PackOpeningAnimation onAnimationEnd={handleAnimationEnd} packType={currentPackType} />
          )}
          <StickerPackRevealDialog
            isOpen={showDialog}
            stickers={pendingPack}
            newStickerIds={newStickerIds}
            onClose={handleDialogClose}
            packType={currentPackType}
          />
          <InventoryModal isOpen={inventoryOpen} onClose={() => setInventoryOpen(false)} stickers={inventoryGrouped} />

          {/* Album Component */}
          <Box width="100%" display="flex" justifyContent="center">
            <Album album={album} onStickerDrop={handleStickerDrop} draggingStickerId={draggingStickerId} />
          </Box>

          {/* Floating Sticker Tray (bottom modal) */}
          <FloatingStickerTray
            stickers={trayStickers}
            onDragStart={handleDragStart}
            draggingStickerId={draggingStickerId}
            onDrop={handleDragEnd}
            show={trayStickers.length > 0 && !isOpening && !showDialog}
          />
        </VStack>
      </Box>
    </DragDropContext>
  );
};

export default HomePage; 