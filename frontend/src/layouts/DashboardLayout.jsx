import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navByRole = {
  ADMIN: [
    { to: '/admin', label: 'Inicio', end: true },
    { to: '/admin/empleados', label: 'Empleados' },
    { to: '/admin/productos', label: 'Productos' },
    { to: '/admin/servicios', label: 'Servicios' },
    { to: '/admin/estadisticas', label: 'Estadísticas' },
  ],
  EMPLOYEE: [
    { to: '/empleado', label: 'Inicio', end: true },
    { to: '/empleado/perfil', label: 'Mi perfil' },
    { to: '/empleado/catalogo', label: 'Catálogo' },
    { to: '/empleado/clientes', label: 'Propietarios y mascotas' },
    { to: '/empleado/expedientes', label: 'Expedientes' },
    { to: '/empleado/citas', label: 'Citas' },
    { to: '/empleado/facturas', label: 'Facturación' },
  ],
  CLIENT: [
    { to: '/cliente', label: 'Inicio', end: true },
    { to: '/cliente/productos', label: 'Productos' },
    { to: '/cliente/citas', label: 'Mis citas' },
  ],
};

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = navByRole[user?.role] || [];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">ABC</span>
          <span className="brand-name">Veterinaria</span>
        </div>
        <nav className="nav">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="main">
        <header className="topbar">
          <div>
            <strong>{user?.name}</strong>
            <span className="muted"> · {user?.role}</span>
          </div>
          <button className="btn btn-ghost" onClick={handleLogout}>
            Cerrar sesión
          </button>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
