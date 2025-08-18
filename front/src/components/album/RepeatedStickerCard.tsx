import { Box, Badge } from '@chakra-ui/react';
import { motion } from 'framer-motion';
import { FC } from 'react';
import Sticker from './Sticker';

interface RepeatedStickerCardProps {
  id: string;
  name: string;
  description?: string;
  number: number;
  image: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  pagenumber: number;
  quantity: number;
}

const RepeatedStickerCard: FC<RepeatedStickerCardProps> = (props) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      style={{ outline: 'none', position: 'relative', width: '80px', height: '80px' }}
    >
      <Box position="relative" width="80px" height="80px">
        <Sticker
          sticker={{
            id: props.id,
            name: props.name,
            description: props.description || '',
            image: props.image,
            rarity: props.rarity,
            number: props.number,
            isCollected: true,
            aspectRatio: '1:1' as const,
          }}
          number={props.number}
          width={80}
          height={80}
          forceShowImage={true}
          disableModal={true}
        />
        <Badge
          position="absolute"
          bottom={1}
          left={2}
          fontSize="xs"
          px={2}
          py={0.5}
          borderRadius="full"
          color="white"
          bg="gray.700"
          zIndex={3}
        >
          x{props.quantity}
        </Badge>
      </Box>
    </motion.div>
  );
};

export default RepeatedStickerCard; 