import React, { useState } from 'react';
import {
  Box, Heading, Tabs, VStack
} from '@chakra-ui/react';
import { LAYOUT } from '../constants/ui';
import TodayPrizesTab from '../components/premios/TodayPrizesTab';
import PrizeHistoryTab from '../components/premios/PrizeHistoryTab';

/**
 * Main page for managing daily class prizes
 */
const PremiosPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState(0);

  const handleTabChange = (index: number): void => {
    setActiveTab(index);
  };

  return (
    <Box p={LAYOUT.SPACING.XL} maxW="7xl" mx="auto">
      <VStack align="stretch" gap={LAYOUT.SPACING.XL} mb={LAYOUT.SPACING.XL}>
        <Heading size="lg">Premios de clase</Heading>
        
        <Tabs.Root 
          value={activeTab.toString()} 
          onValueChange={(details) => handleTabChange(parseInt(details.value))}
          variant="enclosed"
        >
          <Tabs.List>
            <Tabs.Trigger value="0">Premios de hoy</Tabs.Trigger>
            <Tabs.Trigger value="1">Historial de Premios</Tabs.Trigger>
          </Tabs.List>
          
          <Tabs.Content value="0" pt={LAYOUT.SPACING.LG}>
            <TodayPrizesTab />
          </Tabs.Content>
          
          <Tabs.Content value="1" pt={LAYOUT.SPACING.LG}>
            <PrizeHistoryTab />
          </Tabs.Content>
        </Tabs.Root>
      </VStack>
    </Box>
  );
};

export default PremiosPage;