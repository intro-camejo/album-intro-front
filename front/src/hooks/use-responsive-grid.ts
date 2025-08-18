import { useBreakpointValue } from '@chakra-ui/react';

interface ResponsiveGridConfig {
  readonly numStickers: number;
}

interface ResponsiveGridResult {
  readonly columns: number;
  readonly isMobile: boolean;
  readonly maxWidth: string;
}

/**
 * Custom hook for responsive grid layout calculations
 */
export const useResponsiveGrid = ({ numStickers }: ResponsiveGridConfig): ResponsiveGridResult => {
  const isMobile = useBreakpointValue({ base: true, md: false }) ?? false;
  
  // Calculate optimal columns based on screen size and number of stickers
  const getOptimalColumns = () => {
    if (isMobile) {
      // Mobile: 1-2 columns max
      return numStickers === 1 ? 1 : Math.min(numStickers, 2);
    } else {
      // Desktop: 2-4 columns based on sticker count
      if (numStickers <= 2) return 2;
      if (numStickers <= 6) return 3;
      return 4;
    }
  };
  
  const columns = getOptimalColumns();
  
  // Calculate max width based on columns and sticker size
  const stickerWidth = isMobile ? 120 : 160; // Adjusted for better spacing
  const gapSize = isMobile ? 16 : 24; // Gap between stickers
  const padding = isMobile ? 16 : 32; // Container padding
  
  const calculatedWidth = columns * stickerWidth + (columns - 1) * gapSize + padding;
  const maxWidth = isMobile ? '100%' : `${Math.min(calculatedWidth, 800)}px`;
  
  return {
    columns,
    isMobile,
    maxWidth,
  };
};