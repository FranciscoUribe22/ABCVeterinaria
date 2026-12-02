import { useState } from 'react';
import api, { getErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import PasswordInput from '../../components/PasswordInput';

const ProfilePage = () => {
  const { user, refresh } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const onChange = (event) =>
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));

  const onPasswordChange = (event) =>
    setPasswords((prev) => ({ ...prev, [event.target.name]: event.target.value }));

  const saveProfile = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      await api.patch('/auth/me', form);
      await refresh();
      setMessage('Datos actualizados correctamente');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const savePassword = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      await api.patch('/auth/me/password', passwords);
      setPasswords({ currentPassword: '', newPassword: '' });
      setMessage('Contraseña actualizada correctamente');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h1>Mi perfil</h1>
      <p className="muted">Actualiza tus datos personales y contraseña.</p>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="cards-grid" style={{ alignItems: 'start' }}>
        <form className="card" onSubmit={saveProfile}>
          <h3>Datos personales</h3>
          <div className="form-grid" style={{ marginTop: '0.75rem' }}>
            <label className="form-field">
              <span>Nombre</span>
              <input name="name" value={form.name} onChange={onChange} required />
            </label>
            <label className="form-field">
              <span>Correo</span>
              <input name="email" type="email" value={form.email} onChange={onChange} required />
            </label>
            <label className="form-field">
              <span>Teléfono</span>
              <input name="phone" value={form.phone} onChange={onChange} />
            </label>
            <label className="form-field">
              <span>Dirección</span>
              <input name="address" value={form.address} onChange={onChange} />
            </label>
          </div>
          <div className="modal-actions">
            <button className="btn btn-primary" type="submit" disabled={saving}>
              Guardar cambios
            </button>
          </div>
        </form>

        <form className="card" onSubmit={savePassword}>
          <h3>Contraseña</h3>
          <div className="form-grid" style={{ marginTop: '0.75rem' }}>
            <label className="form-field">
              <span>Contraseña actual</span>
              <PasswordInput
                name="currentPassword"
                value={passwords.currentPassword}
                onChange={onPasswordChange}
                required
              />
            </label>
            <label className="form-field">
              <span>Nueva contraseña</span>
              <PasswordInput
                name="newPassword"
                value={passwords.newPassword}
                onChange={onPasswordChange}
                required
                minLength={6}
              />
            </label>
          </div>
          <div className="modal-actions">
            <button className="btn btn-primary" type="submit" disabled={saving}>
              Cambiar contraseña
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
