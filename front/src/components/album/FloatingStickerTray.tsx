import { Box, HStack, Text, Button, useBreakpointValue } from '@chakra-ui/react';
import { HiChevronUp, HiChevronDown, HiChevronLeft, HiChevronRight } from 'react-icons/hi';
import { FC, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Draggable, Droppable } from '@hello-pangea/dnd';
import type { Sticker } from '../../types/album';
import Sticker from './Sticker';

interface FloatingStickerTrayProps {
  stickers: Sticker[];
  onDragStart: (start: any) => void;
  draggingStickerId: string | null;
  onDrop: (result: any) => void;
  show: boolean;
}

const STICKERS_PER_VIEW = 5;

const FloatingStickerTray: FC<FloatingStickerTrayProps> = ({ 
  stickers, 
  onDragStart, 
  draggingStickerId, 
  onDrop, 
  show 
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMinimized, setIsMinimized] = useState(false);
  const isMobile = useBreakpointValue({ base: true, md: false });

  // Reset to first page when stickers change
  useEffect(() => {
    setCurrentIndex(0);
  }, [stickers.length]);

  const toggleMinimized = () => {
    setIsMinimized(!isMinimized);
  };

  if (!show || stickers.length === 0) return null;

  // Sort stickers by number
  const sortedStickers = [...stickers].sort((a, b) => a.number - b.number);
  
  const totalStickers = sortedStickers.length;
  const canScrollLeft = currentIndex > 0;
  const canScrollRight = currentIndex + STICKERS_PER_VIEW < totalStickers;

  const handlePrev = () => {
    if (canScrollLeft) {
      setCurrentIndex(prev => Math.max(0, prev - 1));
    }
  };

  const handleNext = () => {
    if (canScrollRight) {
      setCurrentIndex(prev => Math.min(totalStickers - STICKERS_PER_VIEW, prev + 1));
    }
  };

  // Get visible stickers for current view (desktop only)
  const visibleStickers = sortedStickers.slice(currentIndex, currentIndex + STICKERS_PER_VIEW);
  
  // Use all stickers for mobile, paginated for desktop
  const displayStickers = isMobile ? sortedStickers : visibleStickers;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 100 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 100 }}
        transition={{ duration: 0.3 }}
        style={{
          position: 'fixed',
          bottom: '0',
          left: '0',
          right: '0',
          zIndex: 1000,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'flex-end',
          padding: '20px',
          pointerEvents: 'none',
        }}
      >
        <Box
          bg="white"
          borderRadius="12px"
          boxShadow="0 8px 30px rgba(0, 0, 0, 0.15)"
          border="1px solid #e2e8f0"
          p={isMobile && isMinimized ? 3 : 4}
          maxW="90vw"
          pointerEvents="auto"
          position="relative"
          transition="all 0.3s ease"
        >
          {/* Header with toggle button on mobile */}
          <Box mb={isMinimized ? 0 : 3} display="flex" alignItems="center" justifyContent="space-between">
            <Text fontSize="sm" fontWeight="bold" color="darkBlue" flex={1} textAlign={isMobile ? "left" : "center"}>
              {isMinimized && isMobile ? `${totalStickers} figuritas` : "Arrastra las figuritas al álbum"}
            </Text>
            {isMobile && (
              <Button
                aria-label={isMinimized ? "Mostrar figuritas" : "Ocultar figuritas"}
                size="sm"
                onClick={toggleMinimized}
                bg="transparent"
                color="darkBlue"
                _hover={{ bg: "gray.100" }}
                minW="auto"
                px={2}
                fontSize="lg"
              >
                {isMinimized ? <HiChevronUp /> : <HiChevronDown />}
              </Button>
            )}
          </Box>

          {/* Mobile: Scrollable Container */}
          {!(isMobile && isMinimized) && isMobile && (
          <Box 
            overflowX="auto" 
            overflowY="hidden"
            maxW="100%"
            sx={{
              '&::-webkit-scrollbar': {
                height: '8px',
              },
              '&::-webkit-scrollbar-track': {
                background: '#f1f1f1',
                borderRadius: '4px',
              },
              '&::-webkit-scrollbar-thumb': {
                background: '#c1c1c1',
                borderRadius: '4px',
                '&:hover': {
                  background: '#a1a1a1',
                }
              }
            }}
          >
            <Droppable droppableId="floating-tray" direction="horizontal" isDropDisabled={true}>
              {(provided) => (
                <HStack
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  spacing={3}
                  p={1}
                  position="relative"
                  minW="fit-content"
                >
                  {displayStickers.map((sticker, index) => (
                    <Draggable
                      key={`carousel-${sticker.id}`}
                      draggableId={String(sticker.id)}
                      index={index}
                    >
                      {(dragProvided, dragSnapshot) => (
                        <Box
                          ref={dragProvided.innerRef}
                          {...dragProvided.draggableProps}
                          {...dragProvided.dragHandleProps}
                          opacity={1}
                          transform={dragSnapshot.isDragging ? 'rotate(8deg) scale(1.05)' : 'none'}
                          transition="all 0.2s ease"
                          cursor="grab"
                          _hover={{ cursor: 'grab' }}
                          _active={{ cursor: 'grabbing' }}
                          flexShrink={0}
                        >
                          {/* Album-style sticker slot */}
                          <Box
                            position="relative"
                            width="90px"
                            height="90px"
                            borderRadius="6px"
                            border="2px solid"
                            borderColor={dragSnapshot.isDragging ? 'blue.400' : 'gray.200'}
                            boxShadow={
                              dragSnapshot.isDragging 
                                ? '0 6px 20px rgba(0, 0, 0, 0.3)' 
                                : '0 2px 8px rgba(0, 0, 0, 0.1)'
                            }
                            bg="offWhite"
                            display="flex"
                            alignItems="center"
                            justifyContent="center"
                            _hover={{
                              borderColor: 'blue.300',
                              transform: 'scale(1.05)',
                              boxShadow: '0 4px 15px rgba(0, 0, 0, 0.15)'
                            }}
                            transition="all 0.2s ease"
                          >
                            <Sticker
                              sticker={sticker}
                              number={sticker.number}
                              width={80}
                              height={80}
                              forceShowImage={true}
                            />
                          </Box>
                        </Box>
                      )}
                    </Draggable>
                  ))}
                  <Box position="absolute" opacity={0} pointerEvents="none">
                    {provided.placeholder}
                  </Box>
                </HStack>
              )}
            </Droppable>
          </Box>
          )}

          {/* Desktop: Carousel Container */}
          {!(isMobile && isMinimized) && !isMobile && (
          <Box position="relative" display="flex" alignItems="center" justifyContent="center">
            {/* Left Arrow */}
            {canScrollLeft && (
              <Button
                aria-label="Anterior"
                size="sm"
                onClick={handlePrev}
                position="absolute"
                left="-10px"
                zIndex={2}
                bg="darkBlue"
                color="white"
                boxShadow="md"
                borderRadius="full"
                minW="32px"
                h="32px"
                p={0}
                fontSize="16px"
                _hover={{ 
                  bg: 'blue',
                  color: 'white',
                  transform: 'scale(1.05)',
                  boxShadow: 'lg'
                }}
                _active={{ transform: 'scale(0.95)' }}
                transition="all 0.2s"
              >
                <HiChevronLeft />
              </Button>
            )}

            {/* Carousel Content */}
            <Box
              overflow="hidden"
              width="fit-content"
              maxW="100%"
            >
              <motion.div
                animate={{ x: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                style={{ display: 'flex' }}
              >
                <Droppable droppableId="floating-tray" direction="horizontal" isDropDisabled={true}>
                  {(provided) => (
                    <HStack
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      spacing={3}
                      p={1}
                      position="relative"
                    >
                      {displayStickers.map((sticker, index) => (
                        <Draggable
                          key={`carousel-${sticker.id}`}
                          draggableId={String(sticker.id)}
                          index={currentIndex + index}
                        >
                          {(dragProvided, dragSnapshot) => (
                            <Box
                              ref={dragProvided.innerRef}
                              {...dragProvided.draggableProps}
                              {...dragProvided.dragHandleProps}
                              opacity={1}
                              transform={dragSnapshot.isDragging ? 'rotate(8deg) scale(1.05)' : 'none'}
                              transition="all 0.2s ease"
                              cursor="grab"
                              _hover={{ cursor: 'grab' }}
                              _active={{ cursor: 'grabbing' }}
                            >
                              {/* Album-style sticker slot */}
                              <Box
                                position="relative"
                                width="90px"
                                height="90px"
                                borderRadius="6px"
                                border="2px solid"
                                borderColor={dragSnapshot.isDragging ? 'blue.400' : 'gray.200'}
                                boxShadow={
                                  dragSnapshot.isDragging 
                                    ? '0 6px 20px rgba(0, 0, 0, 0.3)' 
                                    : '0 2px 8px rgba(0, 0, 0, 0.1)'
                                }
                                bg="offWhite"
                                display="flex"
                                alignItems="center"
                                justifyContent="center"
                                _hover={{
                                  borderColor: 'blue.300',
                                  transform: 'scale(1.05)',
                                  boxShadow: '0 4px 15px rgba(0, 0, 0, 0.15)'
                                }}
                                transition="all 0.2s ease"
                              >
                                <Sticker
                                  sticker={sticker}
                                  number={sticker.number}
                                  width={80}
                                  height={80}
                                  forceShowImage={true}
                                />
                              </Box>
                            </Box>
                          )}
                        </Draggable>
                      ))}
                      <Box position="absolute" opacity={0} pointerEvents="none">
                        {provided.placeholder}
                      </Box>
                    </HStack>
                  )}
                </Droppable>
              </motion.div>
            </Box>

            {/* Right Arrow */}
            {canScrollRight && (
              <Button
                aria-label="Siguiente"
                size="sm"
                onClick={handleNext}
                position="absolute"
                right="-10px"
                zIndex={2}
                bg="darkBlue"
                color="white"
                boxShadow="md"
                borderRadius="full"
                minW="32px"
                h="32px"
                p={0}
                fontSize="16px"
                _hover={{ 
                  bg: 'blue',
                  color: 'white',
                  transform: 'scale(1.05)',
                  boxShadow: 'lg'
                }}
                _active={{ transform: 'scale(0.95)' }}
                transition="all 0.2s"
              >
                <HiChevronRight />
              </Button>
            )}
          </Box>
          )}

          {/* Progress/Count Indicator */}
          {!(isMobile && isMinimized) && (
            <Box mt={3} display="flex" justifyContent="center" alignItems="center">
              <Text fontSize="2xs" color="gray.600">
                {isMobile 
                  ? `${totalStickers} figuritas disponibles`
                  : `${currentIndex + 1} - ${Math.min(currentIndex + STICKERS_PER_VIEW, totalStickers)} de ${totalStickers}`
                }
              </Text>
            </Box>
          )}
        </Box>
      </motion.div>
    </AnimatePresence>
  );
};

export default FloatingStickerTray;