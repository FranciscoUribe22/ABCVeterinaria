import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../../api/client';
import Modal from '../../components/Modal';
import { formatDateTime } from '../../utils/format';
import { SLOT_HOURS, SLOT_RULE_TEXT, hourLabel, isWeekdayStr, slotValue, todayStr } from '../../utils/slots';

const emptyRows = () => [
  { date: '', hour: '' },
  { date: '', hour: '' },
  { date: '', hour: '' },
];

const badgeFor = (status) => {
  if (status === 'CANCELADA') return 'badge-red';
  if (status === 'ATENDIDA' || status === 'CONFIRMADA') return 'badge-green';
  return 'badge-amber';
};

const AppointmentsPage = () => {
  const [appointments, setAppointments] = useState([]);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [proposeTarget, setProposeTarget] = useState(null);
  const [rows, setRows] = useState(emptyRows());
  const [availability, setAvailability] = useState({});

  const load = async (filter = status) => {
    setLoading(true);
    try {
      const { data } = await api.get('/employee/appointments', {
        params: filter ? { status: filter } : {},
      });
      setAppointments(data.appointments);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load('');
  }, []);

  const onFilter = (event) => {
    setStatus(event.target.value);
    load(event.target.value);
  };

  const changeStatus = async (appointment, next) => {
    setSaving(true);
    setError('');
    setNotice('');
    try {
      await api.patch(`/employee/appointments/${appointment.id}/status`, { status: next });
      setNotice(`Cita #${appointment.id} actualizada a ${next}.`);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const openPropose = (appointment) => {
    setError('');
    setNotice('');
    setRows(emptyRows());
    setAvailability({});
    setProposeTarget(appointment);
  };

  const loadAvailability = async (date) => {
    if (!date || availability[date]) return;
    try {
      const { data } = await api.get('/employee/appointments/availability', { params: { date } });
      setAvailability((prev) => ({ ...prev, [date]: data }));
    } catch {
      /* silencioso: el backend validará al proponer */
    }
  };

  const updateRow = (index, field, value) => {
    setRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value, ...(field === 'date' ? { hour: '' } : {}) } : row)),
    );
    if (field === 'date') loadAvailability(value);
  };

  const busyHours = (date) => {
    const data = availability[date];
    if (!data?.slots) return new Set();
    return new Set(
      data.slots.filter((slot) => !slot.available).map((slot) => new Date(slot.at).getHours()),
    );
  };

  const submitPropose = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');

    for (let i = 0; i < rows.length; i += 1) {
      if (!isWeekdayStr(rows[i].date) || !rows[i].hour) {
        setError('Cada una de las 3 opciones necesita un día (lunes a viernes) y una hora');
        return;
      }
    }
    const values = rows.map((row) => slotValue(row.date, row.hour));
    if (new Set(values).size !== 3) {
      setError('Las 3 opciones deben ser distintas');
      return;
    }

    setSaving(true);
    try {
      await api.post(`/employee/appointments/${proposeTarget.id}/options`, { options: values });
      setNotice('Se enviaron 3 fechas al cliente.');
      setProposeTarget(null);
      setRows(emptyRows());
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Citas</h1>
          <p className="muted">Confirma, atiende, cancela o propón 3 fechas alternativas.</p>
        </div>
        <label className="form-field">
          <span>Filtrar por estado</span>
          <select value={status} onChange={onFilter}>
            <option value="">Todas</option>
            <option value="PENDIENTE">Pendientes</option>
            <option value="PROPUESTA">Con propuesta</option>
            <option value="CONFIRMADA">Confirmadas</option>
            <option value="ATENDIDA">Atendidas</option>
            <option value="CANCELADA">Canceladas</option>
          </select>
        </label>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert alert-success">{notice}</div>}

      {loading ? (
        <p className="muted">Cargando...</p>
      ) : (
        <table className="table" style={{ marginTop: '1rem' }}>
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Cliente</th>
              <th>Mascota</th>
              <th>Servicio</th>
              <th>Estatus</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((appointment) => (
              <tr key={appointment.id}>
                <td>
                  {formatDateTime(appointment.preferredAt)}
                  {appointment.preferredAtBusy && (
                    <div>
                      <span className="badge badge-red">Horario ocupado</span>
                    </div>
                  )}
                </td>
                <td>
                  {appointment.client?.user?.name}
                  <div className="muted">{appointment.client?.user?.phone || appointment.client?.user?.email}</div>
                </td>
                <td>{appointment.pet?.name || '—'}</td>
                <td>{appointment.service?.name || '—'}</td>
                <td>
                  <span className={`badge ${badgeFor(appointment.status)}`}>{appointment.status}</span>
                  {appointment.status === 'PROPUESTA' && appointment.options?.length > 0 && (
                    <ul className="option-list">
                      {appointment.options.map((option) => (
                        <li key={option.id}>{formatDateTime(option.proposedAt)}</li>
                      ))}
                    </ul>
                  )}
                </td>
                <td>
                  {appointment.status === 'PENDIENTE' && (
                    <>
                      <button
                        className="btn btn-primary btn-sm"
                        disabled={saving || appointment.preferredAtBusy}
                        title={appointment.preferredAtBusy ? 'El horario está ocupado' : ''}
                        onClick={() => changeStatus(appointment, 'CONFIRMADA')}
                      >
                        Confirmar
                      </button>{' '}
                      <button className="btn btn-ghost btn-sm" onClick={() => openPropose(appointment)}>
                        Proponer 3 fechas
                      </button>{' '}
                      <button
                        className="btn btn-danger btn-sm"
                        disabled={saving}
                        onClick={() => changeStatus(appointment, 'CANCELADA')}
                      >
                        Cancelar
                      </button>
                    </>
                  )}
                  {appointment.status === 'PROPUESTA' && (
                    <>
                      <span className="muted">Esperando elección del cliente</span>{' '}
                      <button
                        className="btn btn-danger btn-sm"
                        disabled={saving}
                        onClick={() => changeStatus(appointment, 'CANCELADA')}
                      >
                        Cancelar
                      </button>
                    </>
                  )}
                  {appointment.status === 'CONFIRMADA' && (
                    <>
                      <button
                        className="btn btn-primary btn-sm"
                        disabled={saving}
                        onClick={() => changeStatus(appointment, 'ATENDIDA')}
                      >
                        Atender
                      </button>{' '}
                      <button
                        className="btn btn-danger btn-sm"
                        disabled={saving}
                        onClick={() => changeStatus(appointment, 'CANCELADA')}
                      >
                        Cancelar
                      </button>
                    </>
                  )}
                  {(appointment.status === 'ATENDIDA' || appointment.status === 'CANCELADA') && (
                    <span className="muted">—</span>
                  )}
                </td>
              </tr>
            ))}
            {appointments.length === 0 && (
              <tr>
                <td colSpan={6} className="muted">
                  No hay citas para este filtro.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      {proposeTarget && (
        <Modal title={`Proponer 3 fechas · cita #${proposeTarget.id}`} onClose={() => setProposeTarget(null)}>
          <form onSubmit={submitPropose}>
            <p className="muted" style={{ marginTop: 0 }}>
              {SLOT_RULE_TEXT}.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {rows.map((row, index) => {
                const busy = busyHours(row.date);
                return (
                  <div className="form-grid" key={index}>
                    <label className="form-field">
                      <span>Opción {index + 1} · fecha</span>
                      <input
                        type="date"
                        min={todayStr()}
                        value={row.date}
                        onChange={(e) => updateRow(index, 'date', e.target.value)}
                        required
                      />
                    </label>
                    <label className="form-field">
                      <span>Hora</span>
                      <select
                        value={row.hour}
                        onChange={(e) => updateRow(index, 'hour', e.target.value)}
                        disabled={!isWeekdayStr(row.date)}
                        required
                      >
                        <option value="">{isWeekdayStr(row.date) ? 'Selecciona' : 'Elige un día válido'}</option>
                        {SLOT_HOURS.map((hour) => (
                          <option key={hour} value={hour} disabled={busy.has(hour)}>
                            {hourLabel(hour)}
                            {busy.has(hour) ? ' (ocupado)' : ''}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                );
              })}
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setProposeTarget(null)}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Enviando...' : 'Enviar propuesta'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default AppointmentsPage;
