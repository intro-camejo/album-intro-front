import { motion } from 'framer-motion';
import { Box, Text, VStack } from '@chakra-ui/react';
import { AlbumPage as AlbumPageType, Sticker as StickerType } from '../../types/album';
import Sticker from './Sticker';
import { useMemo } from 'react';
import { Droppable } from '@hello-pangea/dnd';
import AlbumSlot from './AlbumSlot';

type AlbumPageProps = {
  page: AlbumPageType;
  isActive: boolean;
  direction: 'left' | 'right';
  stickerStartNumber?: number;
  onStickerDrop?: (stickerId: string, slotSticker: StickerType) => void;
  draggingStickerId?: string | null;
};

const AlbumPage = ({ 
  page, 
  isActive, 
  direction, 
  stickerStartNumber = 1, 
  onStickerDrop, 
  draggingStickerId 
}: AlbumPageProps) => {
  const containerHeight = 600;
  const containerPadding = 32;
  const maxRows = Math.ceil(Math.sqrt(page.stickers.length));
  const maxStickerHeight = Math.floor((containerHeight - containerPadding) / maxRows);

  const stickerSizes = useMemo(() => page.stickers.map(sticker => {
    let width = maxStickerHeight, height = maxStickerHeight;
    if (sticker.aspectRatio === '4:3') width = Math.round(maxStickerHeight * 4 / 3);
    if (sticker.aspectRatio === '1:1') width = height = maxStickerHeight;
    return { width, height };
  }), [page.stickers, maxStickerHeight]);

  return (
    <motion.div
      initial={{
        x: direction === 'right' ? 1000 : -1000,
        opacity: 0,
      }}
      animate={{
        x: isActive ? 0 : (direction === 'right' ? -1000 : 1000),
        opacity: isActive ? 1 : 0,
      }}
      transition={{ duration: 0.8 }}
      style={{
        position: 'absolute',
        width: '100%',
        height: '100%',
      }}
    >
      <Box
        width="100%"
        height="100%"
        bg="white"
        borderRadius="12px"
        boxShadow="0 4px 20px rgba(0,0,0,0.1)"
        p={{ base: 3, sm: 4, md: 6 }}
        overflow="hidden"
        maxW="100%"
        px={{ base: 0, md: 4 }}
      >
        <VStack gap={{ base: 2, sm: 3, md: 4 }} height="100%">
          <Box
            width="100%"
            textAlign="center"
            pb={{ base: 2, sm: 3, md: 4 }}
            borderBottom="2px solid"
            borderColor="cream"
            flexShrink={0}
          >
            <Text
              fontSize={{ base: 'lg', sm: 'xl', md: '2xl' }}
              fontWeight="bold"
              color="darkBlue"
              textAlign="center"
            >
              {page.themeName}
            </Text>
            <Text
              fontSize={{ base: 'xs', sm: 'sm' }}
              color="blue"
            >
              {page.collectedInTheme} / {page.totalStickersInTheme} figuritas
            </Text>
          </Box>
          <Box
            width="100%"
            flex={1}
            display="flex"
            alignItems="center"
            justifyContent="center"
            overflow="hidden"
            maxW="100%"
            px={0}
          >
            <Box
              display="flex"
              flexWrap="wrap"
              gap={{ base: 2, sm: 3, md: 4 }}
              width="100%"
              maxW="100%"
              alignItems="center"
              justifyContent="center"
              px={0}
            >
              {page.stickers.map((sticker, index) => (
                <Droppable 
                  droppableId={String(sticker.id)} 
                  key={sticker.id} 
                  isDropDisabled={sticker.isCollected}
                >
                  {(provided, snapshot) => {
                    const isDraggingOver = snapshot.isDraggingOver;
                    const isDragCorrect = !sticker.isCollected && 
                      Boolean(draggingStickerId) && 
                      draggingStickerId === String(sticker.id);
                    
                    return (
                      <Box
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        position="relative"
                      >
                        <AlbumSlot
                          sticker={sticker}
                          isDraggingOver={isDraggingOver}
                          isDragCorrect={isDragCorrect}
                          onDrop={onStickerDrop ? (stickerId) => onStickerDrop(stickerId, sticker) : () => {}}
                          draggingStickerId={draggingStickerId}
                        />
                        <Box position="absolute" opacity={0} pointerEvents="none">
                          {provided.placeholder}
                        </Box>
                      </Box>
                    );
                  }}
                </Droppable>
              ))}
            </Box>
          </Box>
          <Box width="100%" mt={8}>
            {/* UnplacedStickersGrid removed */}
          </Box>
        </VStack>
      </Box>
    </motion.div>
  );
};

export default AlbumPage;