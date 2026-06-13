import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/layout/DashboardLayout';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import Dashboard from './pages/Dashboard';
import Clients from './pages/clients/Clients';
import ClientDetail from './pages/clients/ClientDetail';
import Appointments from './pages/appointments/Appointments';
import Consultations from './pages/consultations/Consultations';
import ConsultationDetail from './pages/consultations/ConsultationDetail';
import Reports from './pages/Reports';
import Notifications from './pages/Notifications';
import AITools from './pages/AITools';
import Billing from './pages/Billing';
import Leads from './pages/Leads';
import Packages from './pages/Packages';
import Astrology from './pages/Astrology';
import Gemstones from './pages/Gemstones';
import Remedies from './pages/Remedies';
import Availability from './pages/Availability';
import Insights from './pages/Insights';
import Messaging from './pages/Messaging';
import Settings from './pages/Settings';
import ActivityLogs from './pages/ActivityLogs';
import PortalLogin from './pages/portal/PortalLogin';
import PortalDashboard from './pages/portal/PortalDashboard';
import LoadingSpinner from './components/LoadingSpinner';

const App = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-900">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Login />} />
      <Route path="/register" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Register />} />
      <Route path="/forgot-password" element={isAuthenticated ? <Navigate to="/dashboard" /> : <ForgotPassword />} />
      <Route path="/portal" element={<PortalLogin />} />
      <Route path="/portal/dashboard" element={<PortalDashboard />} />

      <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/clients" element={<Clients />} />
        <Route path="/clients/:id" element={<ClientDetail />} />
        <Route path="/appointments" element={<Appointments />} />
        <Route path="/consultations" element={<Consultations />} />
        <Route path="/consultations/:id" element={<ConsultationDetail />} />
        <Route path="/billing" element={<Billing />} />
        <Route path="/leads" element={<Leads />} />
        <Route path="/packages" element={<Packages />} />
        <Route path="/astrology" element={<Astrology />} />
        <Route path="/gemstones" element={<Gemstones />} />
        <Route path="/remedies" element={<Remedies />} />
        <Route path="/availability" element={<Availability />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/insights" element={<Insights />} />
        <Route path="/messaging" element={<Messaging />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/ai-tools" element={<AITools />} />
        <Route path="/activity" element={<ActivityLogs />} />
        <Route path="/settings" element={<Settings />} />
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

export default App;
