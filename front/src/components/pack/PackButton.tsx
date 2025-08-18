import { Button, Badge, HStack, Text } from '@chakra-ui/react';
import { FC } from 'react';

interface PackButtonProps {
  availablePacks: number;
  onOpenPack: () => void;
}

/**
 * Button to open a sticker pack, showing the number of available packs.
 */
const PackButton: FC<PackButtonProps> = ({ availablePacks, onOpenPack }) => {
  return (
    <Button
      bg="red"
      color="white"
      _hover={{ bg: "darkRed", color: "white" }}
      _disabled={{ bg: "gray.300", color: "gray.500" }}
      minH={{ base: '40px', md: '48px' }}
      minW={{ base: '120px', md: '140px' }}
      onClick={onOpenPack}
      aria-label="Abrir paquete de figuritas"
      tabIndex={0}
      disabled={availablePacks === 0}
      px={6}
      fontWeight="bold"
      fontSize={{ base: 'sm', md: 'md' }}
      position="relative"
    >
      <HStack gap={3}>
        <Text>Abrir Paquete</Text>
        <Badge
          bg="darkBlue"
          color="white"
          fontSize={{ base: 'xs', md: 'sm' }}
          borderRadius="full"
          px={3}
          py={1}
          aria-label={`Tienes ${availablePacks} paquetes`}
        >
          {availablePacks}
        </Badge>
      </HStack>
    </Button>
  );
};

export default PackButton; 