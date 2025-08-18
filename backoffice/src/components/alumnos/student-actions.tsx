import React from 'react';
import { Flex, Button, Icon } from '@chakra-ui/react';
import { HiEye, HiGift } from 'react-icons/hi';
import type { Alumno } from '../../types/api';
import { BUTTON } from '../../constants/ui';

interface StudentActionsProps {
  readonly alumno: Alumno;
  readonly onViewDetails: (alumnoId: string) => void;
  readonly onSendPack: (alumnoId: string) => void;
  readonly isLoadingPack: boolean;
}

/**
 * Action buttons for student table rows
 */
const StudentActions: React.FC<StudentActionsProps> = ({
  alumno,
  onViewDetails,
  onSendPack,
  isLoadingPack
}) => {
  const handleViewDetails = (): void => {
    onViewDetails(alumno.id);
  };

  const handleSendPack = (): void => {
    onSendPack(alumno.id);
  };

  return (
    <Flex gap={2}>
      <Button
        size={BUTTON.SIZES.SM}
        colorScheme="blue"
        variant="outline"
        onClick={handleViewDetails}
        aria-label={`Ver detalles de ${alumno.nombre} ${alumno.apellido}`}
      >
        <Icon as={HiEye} boxSize="1em" mr={1} />
        Ver detalle
      </Button>
      <Button
        size={BUTTON.SIZES.SM}
        colorScheme="green"
        variant="outline"
        onClick={handleSendPack}
        loading={isLoadingPack}
        disabled={isLoadingPack}
        aria-label={`Enviar pack a ${alumno.nombre} ${alumno.apellido}`}
      >
        <Icon as={HiGift} boxSize="1em" mr={1} />
        Enviar pack
      </Button>
    </Flex>
  );
};

export default StudentActions;