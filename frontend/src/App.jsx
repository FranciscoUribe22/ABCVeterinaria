import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/AdminDashboard';
import EmployeeDashboard from './pages/EmployeeDashboard';
import ClientDashboard from './pages/ClientDashboard';
import EmployeesPage from './pages/admin/EmployeesPage';
import ProductsPage from './pages/admin/ProductsPage';
import ServicesPage from './pages/admin/ServicesPage';
import StatsPage from './pages/admin/StatsPage';
import ProfilePage from './pages/employee/ProfilePage';
import CatalogPage from './pages/employee/CatalogPage';
import ClientsPage from './pages/employee/ClientsPage';
import ExpedientesPage from './pages/employee/ExpedientesPage';
import FacturasPage from './pages/employee/FacturasPage';
import EmployeeAppointmentsPage from './pages/employee/AppointmentsPage';
import ClientProductsPage from './pages/client/ClientProductsPage';
import AppointmentsPage from './pages/client/AppointmentsPage';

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
      <Route path="empleados" element={<EmployeesPage />} />
      <Route path="productos" element={<ProductsPage />} />
      <Route path="servicios" element={<ServicesPage />} />
      <Route path="estadisticas" element={<StatsPage />} />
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
      <Route path="perfil" element={<ProfilePage />} />
      <Route path="catalogo" element={<CatalogPage />} />
      <Route path="clientes" element={<ClientsPage />} />
      <Route path="expedientes" element={<ExpedientesPage />} />
      <Route path="facturas" element={<FacturasPage />} />
      <Route path="citas" element={<EmployeeAppointmentsPage />} />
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
      <Route path="productos" element={<ClientProductsPage />} />
      <Route path="citas" element={<AppointmentsPage />} />
    </Route>

    <Route path="*" element={<HomeRedirect />} />
  </Routes>
);

export default App;
