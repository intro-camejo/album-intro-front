import { IconButton } from '@chakra-ui/react';
import { FC } from 'react';
import { AiOutlineLeft, AiOutlineRight } from 'react-icons/ai';

interface ArrowButtonProps {
  direction: 'left' | 'right';
  onClick: () => void;
  isDisabled?: boolean;
  ariaLabel: string;
}

const ArrowButton: FC<ArrowButtonProps> = ({ direction, onClick, isDisabled, ariaLabel }) => (
  <IconButton
    aria-label={ariaLabel}
    icon={direction === 'left' ? <AiOutlineLeft /> : <AiOutlineRight />}
    onClick={onClick}
    isDisabled={isDisabled}
    size={{ base: 'sm', md: 'md' }}
    variant="ghost"
    minW={{ base: '32px', md: '40px' }}
    minH={{ base: '32px', md: '40px' }}
    fontSize={{ base: 'lg', md: '2xl' }}
    borderRadius="full"
    bg="whiteAlpha.800"
    _hover={{ bg: 'gray.200' }}
    _active={{ bg: 'gray.300' }}
    boxShadow="md"
    tabIndex={0}
  />
);

export default ArrowButton; 