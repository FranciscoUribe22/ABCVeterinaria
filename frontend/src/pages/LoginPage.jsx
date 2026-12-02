import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/client';

const homeByRole = {
  ADMIN: '/admin',
  EMPLOYEE: '/empleado',
  CLIENT: '/cliente',
};

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(email, password);
      const redirectTo = location.state?.from?.pathname || homeByRole[user.role] || '/';
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-center">
      <form className="card auth-card" onSubmit={handleSubmit}>
        <div className="brand brand-center">
          <span className="brand-mark">ABC</span>
          <span className="brand-name">Veterinaria</span>
        </div>
        <h1>Iniciar sesión</h1>
        <p className="muted">Accede con tu cuenta de administrador, empleado o cliente.</p>

        <label className="form-field">
          <span>Correo electrónico</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="correo@ejemplo.com"
            required
            autoComplete="email"
          />
        </label>

        <label className="form-field">
          <span>Contraseña</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            autoComplete="current-password"
          />
        </label>

        {error && <div className="alert alert-error">{error}</div>}

        <button className="btn btn-primary btn-block" type="submit" disabled={submitting}>
          {submitting ? 'Ingresando...' : 'Entrar'}
        </button>

        <div className="demo-hint">
          <p className="muted">Cuentas demo:</p>
          <code>admin@abcveterinaria.com / admin123</code>
          <code>empleado@abcveterinaria.com / empleado123</code>
          <code>cliente@abcveterinaria.com / cliente123</code>
        </div>
      </form>
    </div>
  );
};

export default LoginPage;
