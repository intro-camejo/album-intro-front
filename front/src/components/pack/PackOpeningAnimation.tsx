import { Box, Center } from '@chakra-ui/react';
import { motion, useAnimation } from 'framer-motion';
import { useEffect } from 'react';

interface PackOpeningAnimationProps {
  onAnimationEnd: () => void;
  packType?: 'normal' | 'epic';
}

/**
 * Plays a foil pack opening animation and calls onAnimationEnd when done.
 * Floats above the rest of the page content.
 */
const PackOpeningAnimation = ({ onAnimationEnd, packType = 'normal' }: PackOpeningAnimationProps) => {
  const controls = useAnimation();
  
  const isEpic = packType === 'epic';
  const colors = isEpic 
    ? {
        gradient: 'linear-gradient(135deg, #d6b3f5 60%, #8b5a9f 100%)',
        border: '#9b59b6',
        bgGradient: 'linear(to-br, purple.200, purple.400, purple.600)',
        text: 'Paquete Épico'
      }
    : {
        gradient: 'linear-gradient(135deg, #f7e9a0 60%, #bfae5a 100%)',
        border: '#e2c044',
        bgGradient: 'linear(to-br, yellow.200, yellow.400, yellow.600)',
        text: 'El Album de Intro'
      };

  useEffect(() => {
    controls.start('open').then(() => {
      setTimeout(onAnimationEnd, 400); // slight pause after animation
    });
    // eslint-disable-next-line
  }, []);

  return (
    <Box
      position="fixed"
      top={0}
      left={0}
      w="100vw"
      h="100vh"
      zIndex={2000}
      display="flex"
      alignItems="center"
      justifyContent="center"
      bg="rgba(0,0,0,0.35)"
      pointerEvents="auto"
    >
      <Box position="relative">
        <motion.div
          initial="closed"
          animate={controls}
          variants={{
            closed: { scale: 1, rotate: 0, boxShadow: '0 8px 32px #aaa' },
            open: {
              scale: 1.1,
              rotate: 8,
              boxShadow: '0 2px 8px #aaa',
              transition: { duration: 0.7, ease: 'easeInOut' },
            },
          }}
          style={{
            width: 220,
            height: 300,
            borderRadius: 18,
            background: colors.gradient,
            border: `4px solid ${colors.border}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 32px #aaa',
            position: 'relative',
            overflow: 'hidden',
          }}
          aria-label="Sticker pack opening animation"
          tabIndex={0}
        >
          <Box
            position="absolute"
            top={0}
            left={0}
            w="100%"
            h="100%"
            bgGradient={colors.bgGradient}
            opacity={0.3}
            zIndex={1}
          />
          <Box
            as="span"
            fontWeight="bold"
            fontSize="xl"
            color="gray.800"
            zIndex={2}
            position="relative"
            textAlign="center"
            lineHeight="1.2"
          >
{colors.text}
          </Box>
        </motion.div>
      </Box>
    </Box>
  );
};

export default PackOpeningAnimation; 