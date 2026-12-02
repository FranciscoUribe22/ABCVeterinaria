import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../../api/client';
import Modal from '../../components/Modal';
import PasswordInput from '../../components/PasswordInput';

const emptyForm = {
  name: '',
  email: '',
  password: '',
  phone: '',
  address: '',
  position: '',
  active: true,
};

const EmployeesPage = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/employees');
      setEmployees(data.employees);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (employee) => {
    setEditing(employee);
    setForm({
      name: employee.name,
      email: employee.email,
      password: '',
      phone: employee.phone || '',
      address: employee.address || '',
      position: employee.employee?.position || '',
      active: employee.active,
    });
    setModalOpen(true);
  };

  const onChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editing) {
        const payload = { ...form };
        if (!payload.password) delete payload.password;
        await api.put(`/admin/employees/${editing.id}`, payload);
      } else {
        await api.post('/admin/employees', form);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const deactivate = async (employee) => {
    if (!window.confirm(`¿Dar de baja a ${employee.name}?`)) return;
    try {
      await api.delete(`/admin/employees/${employee.id}`);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Empleados</h1>
          <p className="muted">Registra, modifica o da de baja al personal.</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          Nuevo empleado
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p className="muted">Cargando...</p>
      ) : (
        <table className="table" style={{ marginTop: '1rem' }}>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Correo</th>
              <th>Teléfono</th>
              <th>Puesto</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((employee) => (
              <tr key={employee.id}>
                <td>{employee.name}</td>
                <td>{employee.email}</td>
                <td>{employee.phone || '—'}</td>
                <td>{employee.employee?.position || '—'}</td>
                <td>
                  <span className={`badge ${employee.active ? 'badge-green' : 'badge-red'}`}>
                    {employee.active ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                <td>
                  <button className="btn btn-ghost btn-sm" onClick={() => openEdit(employee)}>
                    Editar
                  </button>{' '}
                  {employee.active && (
                    <button className="btn btn-danger btn-sm" onClick={() => deactivate(employee)}>
                      Baja
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {employees.length === 0 && (
              <tr>
                <td colSpan={6} className="muted">
                  No hay empleados registrados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      {modalOpen && (
        <Modal title={editing ? 'Editar empleado' : 'Nuevo empleado'} onClose={() => setModalOpen(false)}>
          <form onSubmit={onSubmit}>
            <div className="form-grid">
              <label className="form-field">
                <span>Nombre</span>
                <input name="name" value={form.name} onChange={onChange} required />
              </label>
              <label className="form-field">
                <span>Correo</span>
                <input name="email" type="email" value={form.email} onChange={onChange} required />
              </label>
              <label className="form-field">
                <span>{editing ? 'Nueva contraseña (opcional)' : 'Contraseña'}</span>
                <PasswordInput
                  name="password"
                  value={form.password}
                  onChange={onChange}
                  required={!editing}
                  placeholder={editing ? 'Dejar vacío para no cambiar' : ''}
                />
              </label>
              <label className="form-field">
                <span>Puesto</span>
                <input name="position" value={form.position} onChange={onChange} required />
              </label>
              <label className="form-field">
                <span>Teléfono</span>
                <input name="phone" value={form.phone} onChange={onChange} />
              </label>
              <label className="form-field">
                <span>Dirección</span>
                <input name="address" value={form.address} onChange={onChange} />
              </label>
              {editing && (
                <label className="form-field" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.5rem' }}>
                  <input
                    type="checkbox"
                    name="active"
                    checked={form.active}
                    onChange={onChange}
                    style={{ width: 'auto' }}
                  />
                  <span>Activo</span>
                </label>
              )}
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default EmployeesPage;
