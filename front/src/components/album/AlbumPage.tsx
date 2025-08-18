import { motion } from 'framer-motion';
import { Box, VStack, SimpleGrid, Grid } from '@chakra-ui/react';
import type { AlbumPage as AlbumPageType, Sticker as StickerType } from '../../types/album';
import { Droppable } from '@hello-pangea/dnd';
import AlbumSlot from './AlbumSlot';
import AlbumPageHeader from './album-page-header';
import { useResponsiveGrid } from '../../hooks/use-responsive-grid';
import { ANIMATION, LAYOUT, PAGE_HEIGHT } from '../../constants/ui';

interface AlbumPageProps {
  readonly page: AlbumPageType;
  readonly isActive: boolean;
  readonly direction: 'left' | 'right';
  readonly stickerStartNumber?: number;
  readonly onStickerDrop?: (stickerId: string, slotSticker: StickerType) => void;
  readonly draggingStickerId?: string | null;
}

type AnimationDirection = 'left' | 'right';

interface AnimationConfig {
  readonly direction: AnimationDirection;
  readonly isActive: boolean;
}

/**
 * Gets animation properties based on direction and active state
 */
const getAnimationProps = ({ direction, isActive }: AnimationConfig) => ({
  initial: {
    x: direction === 'right' ? ANIMATION.SLIDE_DISTANCE : -ANIMATION.SLIDE_DISTANCE,
    opacity: 0,
  },
  animate: {
    x: isActive ? 0 : (direction === 'right' ? -ANIMATION.SLIDE_DISTANCE : ANIMATION.SLIDE_DISTANCE),
    opacity: isActive ? 1 : 0,
  },
  transition: { duration: ANIMATION.PACK_OPENING_DURATION },
});

/**
 * Album page component displaying stickers in a responsive grid layout
 */
const AlbumPage: React.FC<AlbumPageProps> = ({ 
  page, 
  isActive, 
  direction, 
  stickerStartNumber = 1, 
  onStickerDrop, 
  draggingStickerId 
}) => {
  const { columns, isMobile, maxWidth } = useResponsiveGrid({ 
    numStickers: page.stickers.length 
  });
  
  const animationProps = getAnimationProps({ direction, isActive });
  
  const handleStickerDrop = (stickerId: string, sticker: StickerType): void => {
    onStickerDrop?.(stickerId, sticker);
  };

  return (
    <motion.div
      {...animationProps}
      style={{
        position: 'relative',
        width: '100%',
        height: 'auto',
        minHeight: 'fit-content',
      }}
    >
      <Box
        width="100%"
        height="fit-content"
        minHeight="fit-content"
        borderRadius={LAYOUT.BORDER_RADIUS.MD}
        p={{ base: 2, sm: 3, md: 4, lg: 6 }}
        overflow="hidden"
        maxW="100%"
        backgroundColor="transparent"
      >
        <VStack 
          gap={{ base: LAYOUT.SPACING.SM, sm: LAYOUT.SPACING.MD, md: LAYOUT.SPACING.LG }} 
          height="auto" 
          minHeight="fit-content"
        >
          <AlbumPageHeader page={page} />
          <Box
            width="100%"
            display="flex"
            alignItems="center"
            justifyContent="center"
            overflow="hidden"
            maxW="100%"
            px={0}
            py={{ base: LAYOUT.SPACING.LG, md: LAYOUT.SPACING.XL }}
            minH={{ base: PAGE_HEIGHT.MOBILE_MIN, md: PAGE_HEIGHT.DESKTOP_MIN }}
          >
            <VStack 
              gap={{ base: LAYOUT.SPACING.MD, sm: LAYOUT.SPACING.MD, md: LAYOUT.SPACING.LG, lg: LAYOUT.SPACING.XL }}
              width="100%"
              maxW={maxWidth}
              mx="auto"
              alignItems="center"
            >
              {(() => {
                // Chunk stickers into rows
                const rows = [];
                for (let i = 0; i < page.stickers.length; i += columns) {
                  rows.push(page.stickers.slice(i, i + columns));
                }
                
                return rows.map((row, rowIndex) => (
                  <Box
                    key={rowIndex}
                    display="flex"
                    gap={{ base: LAYOUT.SPACING.SM, sm: LAYOUT.SPACING.MD, md: LAYOUT.SPACING.LG, lg: LAYOUT.SPACING.XL }}
                    justifyContent="center"
                    alignItems="center"
                    width="100%"
                  >
                    {row.map((sticker) => {
                      const isDropDisabled = sticker.isCollected;
                      
                      return (
                        <Droppable 
                          droppableId={String(sticker.id)} 
                          key={sticker.id} 
                          isDropDisabled={isDropDisabled}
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
                                role="button"
                                tabIndex={isDropDisabled ? -1 : 0}
                                aria-label={`Slot para figurita ${sticker.name}${sticker.isCollected ? ' - ya completado' : ''}`}
                              >
                                <AlbumSlot
                                  sticker={sticker}
                                  isDraggingOver={isDraggingOver}
                                  isDragCorrect={isDragCorrect}
                                  onDrop={(stickerId) => handleStickerDrop(stickerId, sticker)}
                                  draggingStickerId={draggingStickerId}
                                />
                                <Box position="absolute" opacity={0} pointerEvents="none">
                                  {provided.placeholder}
                                </Box>
                              </Box>
                            );
                          }}
                        </Droppable>
                      );
                    })}
                  </Box>
                ));
              })()}
            </VStack>
          </Box>
        </VStack>
      </Box>
    </motion.div>
  );
};

export default AlbumPage;