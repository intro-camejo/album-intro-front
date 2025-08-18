import { Dialog, Portal, Box, Text, Flex, IconButton } from '@chakra-ui/react';
import { FC } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import RepeatedStickerCard from './RepeatedStickerCard';
import { STICKER_RARITY_ORDER } from '../../constants';

interface InventoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  stickers: Array<{
    id: string;
    name: string;
    description?: string;
    number: number;
    image: string;
    rarity: 'common' | 'rare' | 'epic' | 'legendary';
    pagenumber: number;
    quantity: number;
  }>;
}

const InventoryModal: FC<InventoryModalProps> = ({ isOpen, onClose, stickers }) => {
  // Sort stickers by rarity, then number
  const sorted = [...stickers].sort((a, b) => {
    const rarityA = STICKER_RARITY_ORDER.indexOf(a.rarity);
    const rarityB = STICKER_RARITY_ORDER.indexOf(b.rarity);
    if (rarityA !== rarityB) return rarityB - rarityA; // Descending
    return a.number - b.number;
  });

  return (
    <Dialog.Root open={isOpen} onOpenChange={e => { if (!e.open) onClose(); }} size="lg" placement="center" motionPreset="scale">
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content bg="white" borderRadius="2xl" boxShadow="2xl" minW="340px" maxW="90vw">
            <Dialog.Header textAlign="center" fontWeight="bold" fontSize="2xl" position="relative">
              <Text>Inventario / Duplicados</Text>
              <Dialog.CloseTrigger asChild>
                <Box
                  as="button"
                  aria-label="Cerrar"
                  position="absolute"
                  top={2}
                  right={2}
                  fontSize="xl"
                  bg="none"
                  border="none"
                  cursor="pointer"
                  color="gray.500"
                  _hover={{ color: 'red.500' }}
                >
                  ×
                </Box>
              </Dialog.CloseTrigger>
            </Dialog.Header>
            <Dialog.Body>
              <AnimatePresence>
                <Flex 
                  wrap="wrap" 
                  gap={2} 
                  width="60%" 
                  justify="flex-start"
                  align="flex-start"
                >
                  {sorted.map(sticker => (
                    <RepeatedStickerCard key={sticker.id} {...sticker} />
                  ))}
                </Flex>
              </AnimatePresence>
            </Dialog.Body>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
};

export default InventoryModal; 