import { FC } from 'react';
import { Box } from '@chakra-ui/react';
import { Sticker as StickerType } from '../../types/album';
import Sticker from './Sticker';

interface AlbumSlotProps {
  sticker: StickerType;
  isDraggingOver: boolean;
  isDragCorrect: boolean;
  onDrop: (stickerId: string) => void;
  draggingStickerId?: string | null;
}

const AlbumSlot: FC<AlbumSlotProps> = ({
  sticker,
  isDraggingOver,
  isDragCorrect,
  onDrop,
  draggingStickerId,
}) => {
  return (
    <Box
      position="relative"
      width="130px"
      height="130px"
      borderRadius="8px"
      border={
        isDraggingOver && isDragCorrect 
          ? '3px solid #38A169' 
          : isDraggingOver 
          ? '3px solid #E53E3E' 
          : '3px solid transparent'
      }
      boxShadow={
        isDraggingOver && isDragCorrect 
          ? '0 0 0 2px #38A169' 
          : isDraggingOver 
          ? '0 0 0 2px #E53E3E' 
          : 'none'
      }
      bg={sticker.isCollected ? 'offWhite' : 'cream'}
      display="flex"
      alignItems="center"
      justifyContent="center"
    >
      <Sticker
        sticker={sticker}
        number={sticker.number}
        width={120}
        height={120}
      />
    </Box>
  );
};

export default AlbumSlot;