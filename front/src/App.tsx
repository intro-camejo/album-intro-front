import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Box, Flex, Heading, Spinner } from '@chakra-ui/react';
import { useAuthStore } from './store/auth';
import LoginPage from './pages/LoginPage';
import ChangePasswordPage from './pages/ChangePasswordPage';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import { Toaster } from './components/ui/toaster';

const Placeholder = ({ title }: { title: string }) => (
  <Flex direction="column" align="center" justify="center" h="100vh">
    <Heading mb={4}>{title}</Heading>
    <Spinner size="xl" />
  </Flex>
);

const RequirePasswordChange: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuthStore();
  if (user?.role === 'alumno' && user.isFirstLogin) {
    return <Navigate to="/cambiar-contraseña" replace />;
  }
  return <>{children}</>;
};

const BlockAdminAccess: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuthStore();
  if (user?.role === 'admin') {
    logout();
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

const App: React.FC = () => {
  return (
    <BrowserRouter>
        <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/cambiar-contraseña" element={<ProtectedRoute><BlockAdminAccess><ChangePasswordPage /></BlockAdminAccess></ProtectedRoute>} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <BlockAdminAccess>
                <RequirePasswordChange>
                  <HomePage />
                </RequirePasswordChange>
              </BlockAdminAccess>
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" />} />
        </Routes>
        <Toaster />
    </BrowserRouter>
  );
};

export default App; 