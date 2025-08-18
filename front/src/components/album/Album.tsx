import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import {
  Box,
  IconButton,
  VStack,
  Text,
  HStack,
} from '@chakra-ui/react';
import { Album as AlbumType, Sticker as StickerType } from '../../types/album';
import AlbumPage from './AlbumPage';
import { AiFillCaretRight, AiFillCaretLeft } from "react-icons/ai";
import { useSwipeable } from 'react-swipeable';
import { useBreakpointValue } from '@chakra-ui/react';


type AlbumProps = {
  album: AlbumType;
  onStickerDrop?: (stickerId: string, slotSticker: StickerType) => void;
  draggingStickerId?: string | null;
};

const Album = ({ album, onStickerDrop, draggingStickerId }: AlbumProps) => {
  const [currentPage, setCurrentPage] = useState(0);
  const [direction, setDirection] = useState<'left' | 'right'>('right');

  const isMobile = useBreakpointValue({ base: true, md: false });

  const handleNextPage = () => {
    if (currentPage >= album.pages.length - 1) return;
    setDirection('right');
    setCurrentPage(currentPage + 1);
  };

  const handlePrevPage = () => {
    if (currentPage <= 0) return;
    setDirection('left');
    setCurrentPage(currentPage - 1);
  };

  const handlePageIndicatorClick = (index: number) => {
    if (index === currentPage) return;
    setDirection(index > currentPage ? 'right' : 'left');
    setCurrentPage(index);
  };

  // Swipe handlers (only active on mobile)
  const swipeHandlers = useSwipeable({
    onSwipedLeft: () => { if (isMobile) handleNextPage(); },
    onSwipedRight: () => { if (isMobile) handlePrevPage(); },
    trackMouse: false
  });

  const progress = (album.collectedStickers / album.totalStickers) * 100;
  const currentPageData = album.pages[currentPage];

  const getStickerStartNumber = () => {
    let count = 1;
    for (let i = 0; i < currentPage; i++) {
      count += album.pages[i].stickers.length;
    }
    return count;
  };

  return (
    <VStack
      gap={{ base: 1, sm: 2, md: 6 }}
      width="100%"
      maxW={{ base: '100%', md: '1200px', lg: '1400px' }}
      mx="auto"
      px={{ base: 1, sm: 2, md: 4 }}
      py={{ base: 1, sm: 2, md: 6 }}
      alignItems="stretch"
    >
      <Box width="100%" textAlign="center" px={{ base: 1, sm: 2, md: 0 }}>
        <Box width="100%" mb={{ base: 2, sm: 3, md: 4 }} px={{ base: 1, sm: 2, md: 0 }}>
          <Text fontSize={{ base: '2xs', sm: 'xs', md: 'sm' }} color="darkBlue" mb={2}>
            Progreso: {album.collectedStickers} / {album.totalStickers} figuritas
          </Text>
          <Box
            width="100%"
            height={{ base: '5px', sm: '6px', md: '8px' }}
            bg="lightGrey"
            borderRadius="full"
            overflow="hidden"
          >
            <Box
              width={`${progress}%`}
              height="100%"
              bg="darkBlue"
              transition="width 0.3s ease"
            />
          </Box>
        </Box>
      </Box>
      <HStack
        gap={{ base: 1, sm: 2, md: 4 }}
        width="100%"
        justifyContent="center"
        flexWrap="wrap"
        py={{ base: 1, sm: 2, md: 0 }}
      >
        <IconButton
          aria-label="Página anterior"
          onClick={handlePrevPage}
          tabIndex={0}
          disabled={currentPage === 0}
          bg="darkBlue"
          color="white"
          _hover={{ bg: "blue", color: "white" }}
          _disabled={{ bg: "gray.300", color: "gray.500" }}
          size={{ base: 'sm', sm: 'md', md: 'md' }}
          minW={{ base: '32px', sm: '40px', md: '48px' }}
          minH={{ base: '32px', sm: '40px', md: '48px' }}
          fontSize={{ base: 'lg', sm: 'xl' }}
          onKeyDown={e => { if ((e.key === 'Enter' || e.key === ' ') && currentPage > 0) handlePrevPage(); }}
        >
          <AiFillCaretLeft />
        </IconButton>
        <Text
          fontSize={{ base: 'sm', sm: 'md', md: 'lg' }}
          fontWeight="bold"
          minW={{ base: '60px', sm: '80px', md: '100px' }}
          textAlign="center"
        >
          Página {currentPage + 1} de {album.pages.length}
        </Text>
        <IconButton
          aria-label="Página siguiente"
          onClick={handleNextPage}
          tabIndex={0}
          disabled={currentPage === album.pages.length - 1}
          bg="darkBlue"
          color="white"
          _hover={{ bg: "blue", color: "white" }}
          _disabled={{ bg: "gray.300", color: "gray.500" }}
          size={{ base: 'sm', sm: 'md', md: 'md' }}
          minW={{ base: '32px', sm: '40px', md: '48px' }}
          minH={{ base: '32px', sm: '40px', md: '48px' }}
          fontSize={{ base: 'lg', sm: 'xl' }}
          onKeyDown={e => { if ((e.key === 'Enter' || e.key === ' ') && currentPage < album.pages.length - 1) handleNextPage(); }}
        >
          <AiFillCaretRight />
        </IconButton>
      </HStack>
      <Box
        position="relative"
        width="100%"
        maxW="100%"
        mx="auto"
        height="auto"
        bg="white"
        borderRadius="12px"
        boxShadow="lg"
        overflow="visible"
        {...(isMobile ? swipeHandlers : {})}
        minH={{ base: '400px', sm: '300px', md: '500px', lg: '500px' }}
      >
        <AnimatePresence mode="wait">
          <AlbumPage
            key={currentPage}
            page={currentPageData}
            isActive={true}
            direction={direction}
            stickerStartNumber={getStickerStartNumber()}
            onStickerDrop={onStickerDrop}
            draggingStickerId={draggingStickerId}
          />
        </AnimatePresence>
      </Box>
      <HStack gap={2} flexWrap="wrap" justifyContent="center" py={{ base: 0, sm: 1, md: 1 }}>
        {album.pages.map((_, index) => (
          <Box
            key={index}
            width={{ base: '8px', sm: '10px', md: '12px' }}
            height={{ base: '8px', sm: '10px', md: '12px' }}
            borderRadius="50%"
            bg={index === currentPage ? 'darkBlue' : 'lightGrey'}
            cursor="pointer"
            tabIndex={0}
            aria-label={`Ir a la página ${index + 1}`}
            onClick={() => handlePageIndicatorClick(index)}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') handlePageIndicatorClick(index); }}
            transition="all 0.2s"
            _hover={{ bg: index === currentPage ? 'darkBlue' : 'blue' }}
          />
        ))}
      </HStack>
    </VStack>
  );
};

export default Album; 