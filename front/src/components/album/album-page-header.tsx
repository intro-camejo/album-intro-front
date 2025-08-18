import { Box, Text } from '@chakra-ui/react';
import type { AlbumPage } from '../../types/album';

interface AlbumPageHeaderProps {
  readonly page: AlbumPage;
}

/**
 * Header component for album pages showing theme name and collection progress
 */
const AlbumPageHeader: React.FC<AlbumPageHeaderProps> = ({ page }) => {
  return (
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
        aria-label={`Progreso: ${page.collectedInTheme} de ${page.totalStickersInTheme} figuritas completadas`}
      >
        {page.collectedInTheme} / {page.totalStickersInTheme} figuritas
      </Text>
    </Box>
  );
};

export default AlbumPageHeader;