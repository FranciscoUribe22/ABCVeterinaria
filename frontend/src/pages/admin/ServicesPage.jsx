import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../../api/client';
import Modal from '../../components/Modal';
import { formatMoney } from '../../utils/format';

const emptyForm = { name: '', description: '', price: '', active: true };

const ServicesPage = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/services', { params: { includeInactive: true } });
      setServices(data.services);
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

  const openEdit = (service) => {
    setEditing(service);
    setForm({
      name: service.name,
      description: service.description || '',
      price: service.price,
      active: service.active,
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
        await api.put(`/admin/services/${editing.id}`, form);
      } else {
        await api.post('/admin/services', form);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (service) => {
    if (!window.confirm(`¿Eliminar "${service.name}"?`)) return;
    try {
      const { data } = await api.delete(`/admin/services/${service.id}`);
      setNotice(data.message);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Servicios</h1>
          <p className="muted">Servicios que ofrece la clínica.</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          Nuevo servicio
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert alert-success">{notice}</div>}

      {loading ? (
        <p className="muted">Cargando...</p>
      ) : (
        <table className="table" style={{ marginTop: '1rem' }}>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Descripción</th>
              <th>Precio</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {services.map((service) => (
              <tr key={service.id}>
                <td>{service.name}</td>
                <td className="muted">{service.description || '—'}</td>
                <td>{formatMoney(service.price)}</td>
                <td>
                  <span className={`badge ${service.active ? 'badge-green' : 'badge-red'}`}>
                    {service.active ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                <td>
                  <button className="btn btn-ghost btn-sm" onClick={() => openEdit(service)}>
                    Editar
                  </button>{' '}
                  <button className="btn btn-danger btn-sm" onClick={() => remove(service)}>
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
            {services.length === 0 && (
              <tr>
                <td colSpan={5} className="muted">
                  No hay servicios.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      {modalOpen && (
        <Modal title={editing ? 'Editar servicio' : 'Nuevo servicio'} onClose={() => setModalOpen(false)}>
          <form onSubmit={onSubmit}>
            <div className="form-grid">
              <label className="form-field">
                <span>Nombre</span>
                <input name="name" value={form.name} onChange={onChange} required />
              </label>
              <label className="form-field">
                <span>Precio (MXN)</span>
                <input name="price" type="number" step="0.01" min="0" value={form.price} onChange={onChange} required />
              </label>
              <label className="form-field" style={{ gridColumn: '1 / -1' }}>
                <span>Descripción</span>
                <textarea name="description" rows={2} value={form.description} onChange={onChange} />
              </label>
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

export default ServicesPage;
