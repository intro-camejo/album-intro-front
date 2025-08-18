import { motion } from 'framer-motion';
import { Box, Image, Text, Portal, useDisclosure } from '@chakra-ui/react';
import { Sticker as StickerType } from '../../types/album';
import {
  RARITY_COLORS,
  RARITY_BORDERS,
  STICKER_SIZES,
  DIALOG_CONFIG
} from '../../constants';

type StickerProps = {
  sticker: StickerType;
  onClick?: () => void;
  number?: number;
  width?: number;
  height?: number;
  forceShowImage?: boolean; // For stickers in the tray
  disableModal?: boolean; // For stickers in inventory modal
};

const Sticker = ({ sticker, onClick, number, width, height, forceShowImage = false, disableModal = false }: StickerProps) => {
  const isCollected = sticker.isCollected;
  const shouldShowImage = isCollected || forceShowImage;
  const cardBg = isCollected ? 'offWhite' : 'cream';

  let aspectRatio = '1 / 1';
  let baseW = STICKER_SIZES.BASE, smW = STICKER_SIZES.SM, mdW = STICKER_SIZES.MD;
  if (sticker.aspectRatio === '4:3') aspectRatio = '4 / 3';
  baseW *= STICKER_SIZES.MULTIPLIER;
  smW *= STICKER_SIZES.MULTIPLIER;
  mdW *= STICKER_SIZES.MULTIPLIER;

  const boxProps = width && height
    ? { width: `${width}px`, height: `${height}px` }
    : { width: { base: `${baseW}px`, sm: `${smW}px`, md: `${mdW}px` }, aspectRatio };

  const { open, onOpen, onClose } = useDisclosure();
  
  const handleStickerClick = (e: React.MouseEvent) => {
    if (onClick) onClick();
    if (!disableModal) {
      onOpen();
    }
  };

  return (
    <>
      <motion.div
        whileHover={{ scale: 1.0, rotateY: 0, boxShadow: '0 10px 20px rgba(0,0,0,0.2)', cursor: 'pointer' }}
        whileTap={{ scale: 0.95 }}
        transition={{ duration: 0.2 }}
        style={{ cursor: 'pointer' }}
        title={`${sticker.name} (${sticker.rarity})`}
        onClick={handleStickerClick}
        tabIndex={0}
        aria-label={`Preview sticker ${sticker.name}`}
        onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') handleStickerClick(e as any); }}
        role="button"
      >
        <Box
          position="relative"
          {...boxProps}
          borderRadius="8px"
          border={RARITY_BORDERS[sticker.rarity]}
          overflow="hidden"
          bg={cardBg}
          opacity={1}
          transition="all 0.3s ease"
        >
          <Box
            position="absolute"
            top="-2px"
            right="-2px"
            zIndex={2}
            px={2}
            py={0.5}
            borderTopRightRadius="8px"
            borderBottomLeftRadius="8px"
            bg={RARITY_COLORS[sticker.rarity]}
            fontSize={{ base: '2xs', sm: 'xs', md: 'sm' }}
            fontWeight="bold"
            color="white"
            border={`2px solid ${RARITY_COLORS[sticker.rarity]}`}
            borderLeft="none"
            borderBottom="none"
            pointerEvents="none"
          >
            {number}
          </Box>
          {sticker.image && shouldShowImage ? (
            <Image
              src={sticker.image}
              alt={sticker.name}
              width="100%"
              height="100%"
              objectFit="cover"
            />
          ) : (
            <Box
              width="100%"
              height="100%"
              display="flex"
              alignItems="center"
              justifyContent="center"
              bg="cream"
            >
              {/* Empty slot - no content shown for missing stickers */}
            </Box>
          )}
        </Box>
      </motion.div>
      {open && (
        (() => {
          return (
            <Portal>
              <Box
                position="fixed"
                top={0}
                left={0}
                width="100vw"
                height="100vh"
                zIndex={9999}
                bg="rgba(0,0,0,0.6)"
                display="flex"
                alignItems="center"
                justifyContent="center"
                onClick={onClose}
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
                  bg="offWhite"
                  borderRadius="16px"
                  px={{ base: 2, md: 6 }}
                  py={{ base: 2, md: 6 }}
                  maxW="90vw"
                  maxH="90vh"
                  width={shouldShowImage ? "auto" : "400px"}
                  style={{ cursor: 'default' }}
                >
                 
                  <Box
                    boxShadow="lg"
                    borderRadius="12px"
                    border={RARITY_BORDERS[sticker.rarity]}
                    bg={cardBg}
                    display="flex"
                    flexDirection="column"
                    alignItems="center"
                    justifyContent="center"
                    width="100%"
                    maxW={`${DIALOG_CONFIG.MAX_WIDTH}px`}
                    mx="auto"
                    position="relative"
                  >
                    <Box
                      position="absolute"
                      top="-2px"
                      right="-2px"
                      zIndex={2}
                      px={2}
                      py={0.5}
                      borderTopRightRadius="8px"
                      borderBottomLeftRadius="8px"
                      bg={RARITY_COLORS[sticker.rarity]}
                      fontSize={{ base: '2xs', sm: 'xs', md: 'sm' }}
                      fontWeight="bold"
                      color="white"
                      border={`2px solid ${RARITY_COLORS[sticker.rarity]}`}
                      borderLeft="none"
                      borderBottom="none"
                      pointerEvents="none"
                    >
                      {number}
                    </Box>
                    {sticker.image && shouldShowImage ? (
                      <Image
                        src={sticker.image}
                        alt={sticker.name}
                        maxW="100%"
                        maxH="60vh"
                        objectFit="contain"
                        borderRadius="12px"
                      />
                    ) : (
                      <Box
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        maxW="100%"
                        maxH="60vh"
                        minH="300px"
                        fontSize="6xl"
                        color="gray.400"
                        fontWeight="bold"
                      >
                        ???
                      </Box>
                    )}
                    
                    {/* Rarity indicator with text */}
                    <Box
                      position="absolute"
                      bottom="8px"
                      right="8px"
                      minWidth="60px"
                      height="24px"
                      borderRadius="12px"
                      bg={RARITY_COLORS[sticker.rarity]}
                      color="white"
                      fontSize="xs"
                      fontWeight="bold"
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                      px={2}
                      textTransform="capitalize"
                    >
                      {(() => {
                        switch (sticker.rarity) {
                          case 'legendary': return 'Legendaria';
                          case 'rare': return 'Rara';
                          case 'epic': return 'Épica';
                          case 'common': return 'Común';
                          default: return sticker.rarity;
                        }
                      })()}
                    </Box>
                  </Box>
                  <Box mt={6} textAlign="center" width="100%">
                    <Text fontWeight="bold" fontSize={{ base: 'md', md: 'lg' }} color="darkBlue">
                      {sticker.name}
                    </Text>
                    <Text fontSize={{ base: 'sm', md: 'md' }} color="gray.600" mt={2}>
                      {sticker.description}
                    </Text>
                  </Box>
                </Box>
              </Box>
            </Portal>
          );
        })()
      )}
    </>
  );
};

export default Sticker; 