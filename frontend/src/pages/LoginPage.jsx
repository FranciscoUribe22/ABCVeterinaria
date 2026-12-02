import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api, { getErrorMessage } from '../api/client';
import PasswordInput from '../components/PasswordInput';

const homeByRole = {
  ADMIN: '/admin',
  EMPLOYEE: '/empleado',
  CLIENT: '/cliente',
};

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onChange = (event) => setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'register') {
        await api.post('/auth/register', form);
      }
      const user = await login(form.email, form.password);
      const redirectTo = location.state?.from?.pathname || homeByRole[user.role] || '/';
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const switchMode = () => {
    setMode((prev) => (prev === 'login' ? 'register' : 'login'));
    setError('');
  };

  return (
    <div className="page-center">
      <form className="card auth-card" onSubmit={handleSubmit}>
        <div className="brand brand-center">
          <span className="brand-mark">ABC</span>
          <span className="brand-name">Veterinaria</span>
        </div>
        <h1>{mode === 'login' ? 'Iniciar sesión' : 'Crear cuenta de cliente'}</h1>
        <p className="muted">
          {mode === 'login'
            ? 'Accede con tu cuenta de administrador, empleado o cliente.'
            : 'Regístrate para solicitar citas y consultar productos.'}
        </p>

        {mode === 'register' && (
          <label className="form-field">
            <span>Nombre completo</span>
            <input name="name" value={form.name} onChange={onChange} required />
          </label>
        )}

        <label className="form-field">
          <span>Correo electrónico</span>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={onChange}
            placeholder="correo@ejemplo.com"
            required
            autoComplete="email"
          />
        </label>

        <label className="form-field">
          <span>Contraseña</span>
          <PasswordInput
            name="password"
            value={form.password}
            onChange={onChange}
            placeholder="••••••••"
            required
            minLength={mode === 'register' ? 6 : undefined}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          />
        </label>

        {error && <div className="alert alert-error">{error}</div>}

        <button className="btn btn-primary btn-block" type="submit" disabled={submitting}>
          {submitting ? 'Procesando...' : mode === 'login' ? 'Entrar' : 'Registrarme'}
        </button>

        <button className="btn btn-ghost btn-block" type="button" onClick={switchMode}>
          {mode === 'login' ? 'Crear cuenta de cliente' : 'Ya tengo cuenta, iniciar sesión'}
        </button>

        {mode === 'login' && (
          <div className="demo-hint">
            <p className="muted">Cuentas demo:</p>
            <code>admin@abcveterinaria.com / admin123</code>
            <code>empleado@abcveterinaria.com / empleado123</code>
            <code>cliente@abcveterinaria.com / cliente123</code>
          </div>
        )}
      </form>
    </div>
  );
};

export default LoginPage;
