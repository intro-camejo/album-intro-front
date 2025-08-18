import { Dialog, Button, HStack, Center, CloseButton, Portal, SimpleGrid } from '@chakra-ui/react';
import { FC, useEffect, useState } from 'react';
import { Sticker, STICKER_RARITY_ORDER } from '../../constants';
import StickerCard from './StickerCard';

interface StickerPackRevealDialogProps {
  isOpen: boolean;
  stickers: Sticker[];
  newStickerIds: Set<string>;
  onClose: () => void;
  packType?: 'normal' | 'epic';
}

/**
 * Dialog that reveals stickers one by one in ascending rarity order.
 */
const StickerPackRevealDialog: FC<StickerPackRevealDialogProps> = ({ isOpen, stickers, newStickerIds, onClose, packType = 'normal' }) => {
  const [revealedCount, setRevealedCount] = useState(0);

  // Sort stickers by rarity order only
  const sortedStickers = [...stickers].sort((a, b) => {
    const rarityA = STICKER_RARITY_ORDER.indexOf(a.rarity);
    const rarityB = STICKER_RARITY_ORDER.indexOf(b.rarity);
    return rarityA - rarityB;
  });

  useEffect(() => {
    if (isOpen) setRevealedCount(1);
  }, [isOpen]);

  const handleNext = () => {
    setRevealedCount((prev) => Math.min(prev + 1, sortedStickers.length));
  };

  const handleClose = () => {
    setRevealedCount(0);
    onClose();
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={e => { if (!e.open) handleClose(); }} placement="center" motionPreset="scale">
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content bg="gray.50" borderRadius="2xl" boxShadow="2xl" width="auto" minW={{ base: '90vw', md: '680px' }} maxW="90vw" px={{ base: 4, md: 8 }} py={6}>
            <Dialog.Header textAlign="center" fontWeight="bold" fontSize="2xl">
              {packType === 'epic' ? '¡Paquete Épico!' : '¡Nuevas Figuritas!'}
            </Dialog.Header>
            <Dialog.Body>
              <Center>
                <SimpleGrid 
                  columns={packType === 'epic' ? { base: Math.min(2, revealedCount), sm: Math.min(3, revealedCount) } : { base: 2, sm: 3, md: 5 }}
                  gap={4} 
                  justifyItems="center"
                  justifyContent="center"
                  w="100%"
                >
                  {sortedStickers.slice(0, revealedCount).map((sticker, idx) => (
                    <StickerCard 
                      key={sticker.id} 
                      sticker={sticker} 
                      delay={0.1 * idx} 
                      size="pack" 
                      isNew={newStickerIds.has(sticker.id)} 
                    />
                  ))}
                </SimpleGrid>
              </Center>
            </Dialog.Body>
            <Dialog.Footer>
              {revealedCount < sortedStickers.length ? (
                <Button 
                  bg="darkBlue" 
                  color="white" 
                  _hover={{ bg: "blue", color: "white" }}
                  minH={{ base: '40px', md: '48px' }} 
                  minW={{ base: '120px', md: '140px' }} 
                  fontSize={{ base: 'sm', md: 'md' }} 
                  onClick={handleNext} 
                  aria-label="Revelar siguiente figurita"
                  fontWeight="bold"
                  px={6}
                >
                  Siguiente
                </Button>
              ) : (
                <Button 
                  bg="darkBlue" 
                  color="white" 
                  _hover={{ bg: "blue", color: "white" }}
                  minH={{ base: '40px', md: '48px' }} 
                  minW={{ base: '120px', md: '140px' }} 
                  fontSize={{ base: 'sm', md: 'md' }} 
                  onClick={handleClose} 
                  aria-label="Cerrar diálogo de paquete"
                  fontWeight="bold"
                  px={6}
                >
                  Cerrar
                </Button>
              )}
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
};

export default StickerPackRevealDialog; 