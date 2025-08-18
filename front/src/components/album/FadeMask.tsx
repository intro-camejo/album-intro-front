import { Box } from '@chakra-ui/react';
import { FC } from 'react';

interface FadeMaskProps {
  side: 'left' | 'right';
}

const FadeMask: FC<FadeMaskProps> = ({ side }) => (
  <Box
    position="absolute"
    top={0}
    bottom={0}
    left={side === 'left' ? 0 : 'auto'}
    right={side === 'right' ? 0 : 'auto'}
    width="32px"
    height="100%"
    pointerEvents="none"
    zIndex={2}
    bgGradient={side === 'left'
      ? 'linear(to-r, white, transparent)'
      : 'linear(to-l, white, transparent)'}
    opacity={0.8}
  />
);

export default FadeMask; 