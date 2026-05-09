import { Navigate, Route, Routes } from 'react-router-dom';
import LoginPage from '../pages/auth/LoginPage.jsx';
import RegisterPage from '../pages/auth/RegisterPage.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';
import UnauthorizedPage from '../pages/auth/UnauthorizedPage.jsx';
import { useAuthStore } from '../store/authStore.js';
import PatientDashboard from '../pages/patient/PatientDashboard.jsx';
import DriverDashboard from '../pages/driver/DriverDashboard.jsx';
import HospitalDashboard from '../pages/hospital/HospitalDashboard.jsx';
import CFRDashboard from '../pages/cfr/CFRDashboard.jsx';

function HomeRedirect() {
  const { isAuthenticated, user } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role === 'patient') return <Navigate to="/patient" replace />;
  if (user?.role === 'driver') return <Navigate to="/driver" replace />;
  if (user?.role === 'hospital_admin') return <Navigate to="/hospital" replace />;
  if (user?.role === 'cfr_responder') return <Navigate to="/cfr" replace />;
  return <Navigate to="/login" replace />;
}

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      <Route
        path="/patient/*"
        element={
          <ProtectedRoute requiredRole="patient">
            <PatientDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/driver/*"
        element={
          <ProtectedRoute requiredRole="driver">
            <DriverDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/hospital/*"
        element={
          <ProtectedRoute requiredRole="hospital_admin">
            <HospitalDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/cfr/*"
        element={
          <ProtectedRoute requiredRole="cfr_responder">
            <CFRDashboard />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

