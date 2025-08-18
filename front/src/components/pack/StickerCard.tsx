import { Box, Badge, Text, Image, AspectRatio } from '@chakra-ui/react';
import { motion } from 'framer-motion';
import { FC } from 'react';
import { Sticker, RARITY_COLORS } from '../../constants';

const rarityLabels: Record<Sticker['rarity'], string> = {
  common: 'Común',
  rare: 'Rara',
  epic: 'Épica',
  legendary: 'Legendaria',
};

type StickerCardSize = 'pack' | 'album';

interface StickerCardProps {
  sticker: Sticker;
  delay?: number;
  size?: StickerCardSize;
  isNew?: boolean;
}

/**
 * Displays a sticker card with image, number, and rarity, with animation.
 */
const StickerCard: FC<StickerCardProps> = ({ sticker, delay = 0, size = 'album', isNew = false }) => {
  // Larger card size for all stickers
  const cardW = size === 'pack' ? 130 : 200;
  const cardH = size === 'pack' ? 130 : 260;
  const imageH = size === 'pack' ? 100 : 180;
  const fontSize = size === 'pack' ? 'xs' : 'lg';
  const badgeFontSize = size === 'pack' ? 'xs' : 'sm';
  const badgePx = size === 'pack' ? 1 : 2;
  const badgeTop = size === 'pack' ? 1 : 2;
  const badgeRight = size === 'pack' ? 1 : 2;
  // Always use 1:1 for all stickers
  const aspect = 1 / 1;

  // Card number: use number property if available, otherwise use position calculation
  const cardNumber = (sticker as any).number || (sticker.position ? `${sticker.pageNumber}-${sticker.position.row * 4 + sticker.position.col + 1}` : undefined);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay }}
      aria-label={`Sticker: ${sticker.name}, ${rarityLabels[sticker.rarity]}`}
      tabIndex={0}
      style={{ outline: 'none' }}
    >
      <Box
        borderWidth={2}
        borderColor={RARITY_COLORS[sticker.rarity]}
        borderRadius="lg"
        boxShadow="md"
        bg="white"
        p={size === 'pack' ? 1 : 3}
        w={cardW}
        h={cardH}
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="flex-start"
        position="relative"
        overflow="hidden"
      >
        {/* Rarity badge with custom color - no text, just color indicator */}
        <Box
          position="absolute"
          top={badgeTop}
          left={badgeRight}
          w={size === 'pack' ? 3 : 4}
          h={size === 'pack' ? 3 : 4}
          bg={RARITY_COLORS[sticker.rarity]}
          borderRadius="full"
          border="2px solid white"
          zIndex={2}
        />
        
        {/* Nueva badge for new stickers */}
        {isNew && (
          <Badge
            bg="darkBlue"
            color="white"
            position="absolute"
            top={badgeTop}
            left={badgeRight}
            fontSize={badgeFontSize}
            px={badgePx}
            borderRadius="full"
            zIndex={2}
          >
            Nueva
          </Badge>
        )}
        <AspectRatio ratio={aspect} w="100%" maxH={imageH}>
          <Image
            src={sticker.image}
            alt={sticker.name}
            objectFit="cover"
            borderRadius="md"
            bg="gray.50"
            w="100%"
            h="100%"
          />
        </AspectRatio>
        {/* Name inside card, below image, wraps if needed */}
        <Text
          fontWeight="bold"
          fontSize={fontSize}
          color="gray.700"
          textAlign="center"
          mt={1}
          lineHeight="short"
          whiteSpace="normal"
          wordBreak="break-word"
          maxW="100%"
          flex={1}
          display="flex"
          alignItems="center"
          justifyContent="center"
        >
          {sticker.name}
        </Text>
        {/* Card number in top right corner for pack size */}
        {size === 'pack' && cardNumber && (
          <Box
            position="absolute"
            top={1}
            right={2}
            fontSize="xs"
            color="gray.500"
            fontWeight="bold"
            bg="whiteAlpha.800"
            px={1}
            borderRadius="sm"
            zIndex={2}
            pointerEvents="none"
          >
            {cardNumber}
          </Box>
        )}
      </Box>
    </motion.div>
  );
};

export default StickerCard; 