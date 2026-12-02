import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const homeByRole = {
  ADMIN: '/admin',
  EMPLOYEE: '/empleado',
  CLIENT: '/cliente',
};

const ProtectedRoute = ({ roles, children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div className="page-center">Cargando...</div>;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={homeByRole[user.role] || '/login'} replace />;
  }
  return children;
};

export default ProtectedRoute;
