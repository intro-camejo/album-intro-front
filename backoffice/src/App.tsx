import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import AlumnosPage from './pages/AlumnosPage';
import AlumnoDetailPage from './pages/AlumnoDetailPage';
import AdminsPage from './pages/AdminsPage';
import StickersPage from './pages/StickersPage';
import DashboardPage from './pages/DashboardPage';
import ThemesPage from './pages/ThemesPage';
import PremiosPage from './pages/PremiosPage';
import ProtectedRoute from './components/common/protected-route';

interface RouteConfig {
  readonly path: string;
  readonly element: React.ReactElement;
}

/**
 * Protected route configurations
 */
const PROTECTED_ROUTES: readonly RouteConfig[] = [
  { path: '/', element: <DashboardPage /> },
  { path: '/alumnos', element: <AlumnosPage /> },
  { path: '/alumnos/:id', element: <AlumnoDetailPage /> },
  { path: '/admins', element: <AdminsPage /> },
  { path: '/stickers', element: <StickersPage /> },
  { path: '/themes', element: <ThemesPage /> },
  { path: '/premios', element: <PremiosPage /> },
] as const;

/**
 * Main application component with routing configuration
 */
const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<LoginPage />} />
        
        {/* Protected routes */}
        {PROTECTED_ROUTES.map(({ path, element }) => (
          <Route
            key={path}
            path={path}
            element={<ProtectedRoute>{element}</ProtectedRoute>}
          />
        ))}
        
        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App; 