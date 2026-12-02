import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { formatDateTime } from '../../utils/format';

const emptyForm = { serviceId: '', petId: '', preferredAt: '', notes: '' };

const badgeFor = (status) => {
  if (status === 'CANCELADA') return 'badge-red';
  if (status === 'ATENDIDA' || status === 'CONFIRMADA') return 'badge-green';
  return 'badge-amber';
};

const AppointmentsPage = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [services, setServices] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const pets = user?.client?.pets || [];

  const load = async () => {
    setLoading(true);
    try {
      const [appt, serv] = await Promise.all([api.get('/appointments'), api.get('/catalog/services')]);
      setAppointments(appt.data.appointments);
      setServices(serv.data.services);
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

  const onChange = (event) => setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      await api.post('/appointments', {
        serviceId: form.serviceId ? Number(form.serviceId) : null,
        petId: form.petId ? Number(form.petId) : null,
        preferredAt: form.preferredAt,
        notes: form.notes,
      });
      setForm(emptyForm);
      setNotice('Solicitud de cita registrada.');
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const cancel = async (id) => {
    if (!window.confirm('¿Cancelar esta cita?')) return;
    try {
      await api.patch(`/appointments/${id}/cancel`);
      setNotice('Cita cancelada.');
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div>
      <h1>Mis citas</h1>
      <p className="muted">Solicita una cita de servicio y consulta su estado.</p>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert alert-success">{notice}</div>}

      <form className="card" onSubmit={submit} style={{ marginTop: '1rem' }}>
        <h3>Nueva cita</h3>
        <div className="form-grid" style={{ marginTop: '0.75rem' }}>
          <label className="form-field">
            <span>Servicio</span>
            <select name="serviceId" value={form.serviceId} onChange={onChange}>
              <option value="">Selecciona un servicio</option>
              {services.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.name}
                </option>
              ))}
            </select>
          </label>
          <label className="form-field">
            <span>Mascota (opcional)</span>
            <select name="petId" value={form.petId} onChange={onChange}>
              <option value="">Sin mascota</option>
              {pets.map((pet) => (
                <option key={pet.id} value={pet.id}>
                  {pet.name} ({pet.species})
                </option>
              ))}
            </select>
          </label>
          <label className="form-field">
            <span>Fecha y hora</span>
            <input
              type="datetime-local"
              name="preferredAt"
              value={form.preferredAt}
              onChange={onChange}
              required
            />
          </label>
          <label className="form-field" style={{ gridColumn: '1 / -1' }}>
            <span>Notas</span>
            <input name="notes" value={form.notes} onChange={onChange} />
          </label>
        </div>
        <div className="modal-actions">
          <button className="btn btn-primary" type="submit" disabled={saving}>
            {saving ? 'Enviando...' : 'Solicitar cita'}
          </button>
        </div>
      </form>

      <h3 style={{ marginTop: '1.5rem' }}>Historial</h3>
      {loading ? (
        <p className="muted">Cargando...</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Servicio</th>
              <th>Mascota</th>
              <th>Estatus</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((appointment) => (
              <tr key={appointment.id}>
                <td>{formatDateTime(appointment.preferredAt)}</td>
                <td>{appointment.service?.name || '—'}</td>
                <td>{appointment.pet?.name || '—'}</td>
                <td>
                  <span className={`badge ${badgeFor(appointment.status)}`}>{appointment.status}</span>
                </td>
                <td>
                  {(appointment.status === 'PENDIENTE' || appointment.status === 'CONFIRMADA') && (
                    <button className="btn btn-danger btn-sm" onClick={() => cancel(appointment.id)}>
                      Cancelar
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {appointments.length === 0 && (
              <tr>
                <td colSpan={5} className="muted">
                  No tienes citas registradas.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AppointmentsPage;
