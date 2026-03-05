import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Public Pages
import Landing from './pages/Landing';
import ResidentPortal from './pages/Portals/ResidentPortal';
import ServiceProviderPortal from './pages/Portals/ServiceProviderPortal';
import AdminPortal from './pages/Portals/AdminPortal';
import SuperAdminLogin from './pages/Portals/SuperAdminLogin';

// Protected Dashboards
import ResidentDashboard from './pages/Dashboards/ResidentDashboard';
import ProviderDashboard from './pages/Dashboards/ProviderDashboard';
import AdminDashboard from './pages/Dashboards/AdminDashboard';
import SuperAdminDashboard from './pages/Dashboards/SuperAdminDashboard';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>

          {/* ================= PUBLIC ROUTES ================= */}
          <Route path="/" element={<Landing />} />

          {/* Portal entry pages (go here FIRST before login) */}
          <Route path="/portals/resident" element={<ResidentPortal />} />
          <Route path="/portals/provider" element={<ServiceProviderPortal />} />
          <Route path="/portals/admin" element={<AdminPortal />} />
          <Route path="/portals/super-admin" element={<SuperAdminLogin />} />

          {/* ================= PROTECTED ROUTES ================= */}

          {/* Resident Dashboard */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={['Resident']}>
                <ResidentDashboard />
              </ProtectedRoute>
            }
          />

          {/* Service Provider Dashboard */}
          <Route
            path="/provider"
            element={
              <ProtectedRoute allowedRoles={['Service Provider']}>
                <ProviderDashboard />
              </ProtectedRoute>
            }
          />

          {/* Admin Dashboard */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['Admin', 'Super Admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Super Admin Dashboard */}
          <Route
            path="/super-admin"
            element={
              <ProtectedRoute allowedRoles={['Super Admin']}>
                <SuperAdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* ================= FALLBACK ================= */}
          {/* Any unknown URL goes back to Landing */}
          <Route path="*" element={<Navigate to="/" replace />} />

        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;