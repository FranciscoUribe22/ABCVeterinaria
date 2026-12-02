import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/AdminDashboard';
import EmployeeDashboard from './pages/EmployeeDashboard';
import ClientDashboard from './pages/ClientDashboard';

const homeByRole = {
  ADMIN: '/admin',
  EMPLOYEE: '/empleado',
  CLIENT: '/cliente',
};

const HomeRedirect = () => {
  const { user, loading } = useAuth();
  if (loading) return <div className="page-center">Cargando...</div>;
  return <Navigate to={user ? homeByRole[user.role] || '/login' : '/login'} replace />;
};

const App = () => (
  <Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/" element={<HomeRedirect />} />

    <Route
      path="/admin"
      element={
        <ProtectedRoute roles={['ADMIN']}>
          <DashboardLayout />
        </ProtectedRoute>
      }
    >
      <Route index element={<AdminDashboard />} />
    </Route>

    <Route
      path="/empleado"
      element={
        <ProtectedRoute roles={['EMPLOYEE']}>
          <DashboardLayout />
        </ProtectedRoute>
      }
    >
      <Route index element={<EmployeeDashboard />} />
    </Route>

    <Route
      path="/cliente"
      element={
        <ProtectedRoute roles={['CLIENT']}>
          <DashboardLayout />
        </ProtectedRoute>
      }
    >
      <Route index element={<ClientDashboard />} />
    </Route>

    <Route path="*" element={<HomeRedirect />} />
  </Routes>
);

export default App;
