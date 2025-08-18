import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Flex, Box } from '@chakra-ui/react';
import { useAuthStore } from '../../store/auth';
import { useSidebarStore } from '../../store/sidebar';
import Topbar from '../Topbar';
import Sidebar from '../Sidebar';
import { LAYOUT, SIDEBAR } from '../../constants/ui';

interface ProtectedRouteProps {
  readonly children: React.ReactNode;
}

/**
 * Protected route wrapper that requires authentication
 * and provides the main layout structure
 */
const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  const { isCollapsed } = useSidebarStore();
  const location = useLocation();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  
  return (
    <Flex minH="100vh">
      <Sidebar />
      <Box 
        flex={1} 
        transition={SIDEBAR.TRANSITION}
        ml={0} // Let sidebar handle its own positioning
      >
        <Topbar />
        <Box 
          mt={LAYOUT.SPACING.LG} 
          p={LAYOUT.SPACING.LG}
          transition={SIDEBAR.TRANSITION}
        >
          {children}
        </Box>
      </Box>
    </Flex>
  );
};

export default ProtectedRoute;