import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { formatDateTime } from '../../utils/format';
import { SLOT_HOURS, SLOT_RULE_TEXT, hourLabel, isWeekdayStr, slotValue, todayStr } from '../../utils/slots';

const emptyForm = { serviceId: '', petId: '', date: '', hour: '', notes: '' };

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
  const dateValid = isWeekdayStr(form.date);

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

  const onChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value, ...(name === 'date' ? { hour: '' } : {}) }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    if (!dateValid) {
      setError('Selecciona un día entre lunes y viernes');
      return;
    }
    if (!form.hour) {
      setError('Selecciona una hora disponible');
      return;
    }
    setSaving(true);
    try {
      await api.post('/appointments', {
        serviceId: form.serviceId ? Number(form.serviceId) : null,
        petId: form.petId ? Number(form.petId) : null,
        preferredAt: slotValue(form.date, form.hour),
        notes: form.notes,
      });
      setForm(emptyForm);
      setNotice('Solicitud de cita registrada. El personal confirmará o propondrá fechas.');
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const choose = async (appointment, optionId) => {
    setSaving(true);
    setError('');
    setNotice('');
    try {
      await api.patch(`/appointments/${appointment.id}/choose`, { optionId });
      setNotice('Cita confirmada con la fecha elegida.');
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
        <p className="muted" style={{ marginTop: 0 }}>
          {SLOT_RULE_TEXT}.
        </p>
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
            <span>Fecha (lunes a viernes)</span>
            <input type="date" name="date" min={todayStr()} value={form.date} onChange={onChange} required />
          </label>
          <label className="form-field">
            <span>Hora</span>
            <select name="hour" value={form.hour} onChange={onChange} disabled={!dateValid} required>
              <option value="">{dateValid ? 'Selecciona una hora' : 'Elige un día válido'}</option>
              {SLOT_HOURS.map((hour) => (
                <option key={hour} value={hour}>
                  {hourLabel(hour)}
                </option>
              ))}
            </select>
          </label>
          <label className="form-field" style={{ gridColumn: '1 / -1' }}>
            <span>Notas</span>
            <input name="notes" value={form.notes} onChange={onChange} />
          </label>
        </div>
        {form.date && !dateValid && (
          <div className="alert alert-error">Los sábados y domingos no hay citas.</div>
        )}
        <div className="modal-actions">
          <button className="btn btn-primary" type="submit" disabled={saving || !dateValid}>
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
              <th>Fecha solicitada</th>
              <th>Servicio</th>
              <th>Mascota</th>
              <th>Estatus</th>
              <th>Acciones</th>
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
                  {appointment.status === 'PROPUESTA' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                      <span className="muted">Elige una de las opciones:</span>
                      {appointment.options.map((option) => (
                        <button
                          key={option.id}
                          className="btn btn-primary btn-sm"
                          disabled={saving}
                          onClick={() => choose(appointment, option.id)}
                        >
                          {formatDateTime(option.proposedAt)}
                        </button>
                      ))}
                    </div>
                  )}
                  {(appointment.status === 'PENDIENTE' ||
                    appointment.status === 'CONFIRMADA' ||
                    appointment.status === 'PROPUESTA') && (
                    <button className="btn btn-danger btn-sm" onClick={() => cancel(appointment.id)}>
                      Cancelar
                    </button>
                  )}
                  {(appointment.status === 'ATENDIDA' || appointment.status === 'CANCELADA') && (
                    <span className="muted">—</span>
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
