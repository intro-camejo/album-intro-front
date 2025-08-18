import React, { useEffect } from 'react';
import { Box, VStack, Button, IconButton, Flex, Icon, useBreakpointValue } from '@chakra-ui/react';
import { useNavigate, useLocation } from 'react-router-dom';
import { HiMenuAlt2, HiMenuAlt3, HiChevronLeft, HiChevronRight } from 'react-icons/hi';
import { NAV_ITEMS } from '../constants';
import { SIDEBAR, LAYOUT } from '../constants/ui';
import { useSidebarStore } from '../store/sidebar';

/**
 * Navigation sidebar component for backoffice
 */
const Sidebar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isCollapsed, toggleSidebar, collapseSidebar } = useSidebarStore();
  
  // Auto-collapse on mobile screens
  const isMobile = useBreakpointValue({ base: true, md: false });
  
  useEffect(() => {
    if (isMobile) {
      collapseSidebar();
    }
  }, [isMobile, collapseSidebar]);
  
  const handleNavigation = (path: string): void => {
    navigate(path);
    // Auto-collapse on mobile after navigation
    if (isMobile) {
      collapseSidebar();
    }
  };
  
  const isActiveRoute = (path: string): boolean => {
    return location.pathname === path;
  };
  
  const sidebarWidth = isCollapsed 
    ? { base: SIDEBAR.WIDTH.COLLAPSED, md: SIDEBAR.WIDTH.COLLAPSED }
    : { base: SIDEBAR.WIDTH.MOBILE, md: SIDEBAR.WIDTH.DESKTOP };
  
  return (
    <Box 
      as="nav" 
      w={sidebarWidth}
      px={isCollapsed ? LAYOUT.SPACING.SM : LAYOUT.SPACING.LG}
      py={LAYOUT.SPACING.LG}
      bg="cream" 
      minH="100vh" 
      boxShadow="md"
      role="navigation"
      aria-label="Navegación principal"
      transition={SIDEBAR.TRANSITION}
      overflow="hidden"
    >
      <VStack align="stretch" gap={LAYOUT.SPACING.MD}>
        {/* Toggle Button */}
        <Box h="44px" mb={LAYOUT.SPACING.MD}>
          <Flex 
            justify={isCollapsed ? 'center' : 'flex-end'} 
            align="center" 
            h="full"
            transition={SIDEBAR.TRANSITION}
          >
            <IconButton
              size="sm"
              variant="ghost"
              onClick={toggleSidebar}
              aria-label={isCollapsed ? 'Expandir sidebar' : 'Contraer sidebar'}
              bg="transparent"
              color="darkBlue"
              border="none"
              h="32px"
              w="32px"
              _hover={{ 
                bg: 'darkBlue', 
                color: 'cream',
                transform: 'scale(1.1)'
              }}
              _active={{
                bg: 'darkBlue',
                color: 'cream'
              }}
              borderRadius={LAYOUT.BORDER_RADIUS.SM}
            >
              <Icon 
                as={isCollapsed ? HiChevronRight : HiChevronLeft} 
                boxSize={SIDEBAR.ICON_SIZE}
              />
            </IconButton>
          </Flex>
        </Box>
        
        {/* Navigation Items */}
        <VStack 
          align="center" 
          gap={LAYOUT.SPACING.SM} 
          w="full"
          transition={SIDEBAR.TRANSITION}
        >
          {NAV_ITEMS.map((item) => {
            const isActive = isActiveRoute(item.path);
            
            if (isCollapsed) {
              // Show only icon buttons when collapsed
              return (
                <IconButton
                  key={item.path}
                  variant={isActive ? 'solid' : 'ghost'}
                  size="md"
                  onClick={() => handleNavigation(item.path)}
                  bg={isActive ? 'darkBlue' : 'transparent'}
                  color={isActive ? 'cream' : 'darkBlue'}
                  border="none"
                  h="44px"
                  minH="44px"
                  w="44px"
                  _hover={{ 
                    bg: 'darkBlue', 
                    color: 'cream',
                    transform: 'scale(1.05)'
                  }}
                  _active={{
                    bg: 'darkBlue',
                    color: 'cream'
                  }}
                  borderRadius={LAYOUT.BORDER_RADIUS.MD}
                  transition={SIDEBAR.TRANSITION}
                  aria-current={isActive ? 'page' : undefined}
                  aria-label={item.label}
                  title={item.label}
                >
                  <Icon 
                    as={item.icon || HiMenuAlt2} 
                    boxSize={SIDEBAR.ICON_SIZE}
                  />
                </IconButton>
              );
            }
            
            return (
              <Button
                key={item.path}
                variant={isActive ? 'solid' : 'ghost'}
                size="md"
                onClick={() => handleNavigation(item.path)}
                justifyContent="flex-start"
                fontWeight="bold"
                bg={isActive ? 'darkBlue' : 'transparent'}
                color={isActive ? 'cream' : 'darkBlue'}
                border="none"
                w="full"
                _hover={{ 
                  bg: 'darkBlue', 
                  color: 'cream',
                  transform: 'translateX(4px)'
                }}
                _active={{
                  bg: 'darkBlue',
                  color: 'cream'
                }}
                borderRadius={LAYOUT.BORDER_RADIUS.MD}
                fontSize={{ base: 'sm', md: 'sm' }}
                px={LAYOUT.SPACING.MD}
                py="0"
                h="44px"
                minH="44px"
                maxH="44px"
                whiteSpace="nowrap"
                textAlign="left"
                transition={SIDEBAR.TRANSITION}
                aria-current={isActive ? 'page' : undefined}
                overflow="hidden"
              >
                <Flex align="center" gap={LAYOUT.SPACING.SM} w="full" h="full">
                  {item.icon && (
                    <Icon 
                      as={item.icon} 
                      boxSize={SIDEBAR.ICON_SIZE}
                      flexShrink={0}
                    />
                  )}
                  <Box 
                    flex={1} 
                    textAlign="left" 
                    lineHeight="1.2" 
                    overflow="hidden"
                    textOverflow="ellipsis"
                    whiteSpace="nowrap"
                    opacity={isCollapsed ? 0 : 1}
                    transition={SIDEBAR.TRANSITION}
                  >
                    {item.label}
                  </Box>
                </Flex>
              </Button>
            );
          })}
        </VStack>
      </VStack>
    </Box>
  );
};

export default Sidebar; 