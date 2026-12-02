import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../../api/client';
import { formatDateTime } from '../../utils/format';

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

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Citas</h1>
          <p className="muted">Confirma, atiende o cancela las citas solicitadas por los clientes.</p>
        </div>
        <label className="form-field">
          <span>Filtrar por estado</span>
          <select value={status} onChange={onFilter}>
            <option value="">Todas</option>
            <option value="PENDIENTE">Pendientes</option>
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
                <td>{formatDateTime(appointment.preferredAt)}</td>
                <td>
                  {appointment.client?.user?.name}
                  <div className="muted">{appointment.client?.user?.phone || appointment.client?.user?.email}</div>
                </td>
                <td>{appointment.pet?.name || '—'}</td>
                <td>{appointment.service?.name || '—'}</td>
                <td>
                  <span className={`badge ${badgeFor(appointment.status)}`}>{appointment.status}</span>
                </td>
                <td>
                  {appointment.status === 'PENDIENTE' && (
                    <>
                      <button
                        className="btn btn-primary btn-sm"
                        disabled={saving}
                        onClick={() => changeStatus(appointment, 'CONFIRMADA')}
                      >
                        Confirmar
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
    </div>
  );
};

export default AppointmentsPage;
