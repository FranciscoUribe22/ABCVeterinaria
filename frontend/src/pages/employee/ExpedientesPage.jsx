import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../../api/client';
import Modal from '../../components/Modal';
import { formatDateTime } from '../../utils/format';

const statusBadge = (status) => {
  if (status === 'ATENDIDO' || status === 'CERRADA') return 'badge-green';
  if (status === 'ABIERTO' || status === 'ABIERTA') return 'badge-amber';
  return '';
};

const ExpedientesPage = () => {
  const [expedientes, setExpedientes] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [detail, setDetail] = useState(null);
  const [orderForm, setOrderForm] = useState({ serviceId: '', description: '' });
  const [saving, setSaving] = useState(false);

  const loadList = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/employee/expedientes');
      setExpedientes(data.expedientes);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadList();
    api
      .get('/catalog/services')
      .then(({ data }) => setServices(data.services))
      .catch(() => {});
  }, []);

  const openDetail = async (id) => {
    setNotice('');
    try {
      const { data } = await api.get(`/employee/expedientes/${id}`);
      setDetail(data.expediente);
      setOrderForm({ serviceId: '', description: '' });
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const reloadDetail = async (id) => {
    const { data } = await api.get(`/employee/expedientes/${id}`);
    setDetail(data.expediente);
  };

  const createOrder = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.post(`/employee/expedientes/${detail.id}/orders`, {
        serviceId: orderForm.serviceId ? Number(orderForm.serviceId) : null,
        description: orderForm.description,
      });
      setOrderForm({ serviceId: '', description: '' });
      setNotice('Orden de servicio creada.');
      await reloadDetail(detail.id);
      await loadList();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const closeOrder = async (orderId) => {
    if (!window.confirm('¿Cerrar esta orden? El expediente quedará ATENDIDO.')) return;
    setSaving(true);
    setError('');
    try {
      await api.patch(`/employee/orders/${orderId}/close`);
      setNotice('Orden cerrada. Expediente marcado como atendido.');
      await reloadDetail(detail.id);
      await loadList();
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
          <h1>Expedientes</h1>
          <p className="muted">Gestiona órdenes de servicio y el estatus de atención.</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && !detail && <div className="alert alert-success">{notice}</div>}

      {loading ? (
        <p className="muted">Cargando...</p>
      ) : (
        <table className="table" style={{ marginTop: '1rem' }}>
          <thead>
            <tr>
              <th>Mascota</th>
              <th>Propietario</th>
              <th>Estatus</th>
              <th>Órdenes</th>
              <th>Abierto</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {expedientes.map((exp) => (
              <tr key={exp.id}>
                <td>
                  {exp.pet.name} <span className="muted">({exp.pet.species})</span>
                </td>
                <td>{exp.pet.client?.user?.name}</td>
                <td>
                  <span className={`badge ${statusBadge(exp.status)}`}>{exp.status}</span>
                </td>
                <td>{exp.serviceOrders.length}</td>
                <td className="muted">{formatDateTime(exp.openedAt)}</td>
                <td>
                  <button className="btn btn-ghost btn-sm" onClick={() => openDetail(exp.id)}>
                    Gestionar
                  </button>
                </td>
              </tr>
            ))}
            {expedientes.length === 0 && (
              <tr>
                <td colSpan={6} className="muted">
                  No hay expedientes.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      {detail && (
        <Modal title={`Expediente #${detail.id}`} onClose={() => setDetail(null)}>
          {notice && <div className="alert alert-success">{notice}</div>}
          <p>
            <strong>{detail.pet.name}</strong> ({detail.pet.species}) · Dueño:{' '}
            {detail.pet.client?.user?.name} ·{' '}
            <span className={`badge ${statusBadge(detail.status)}`}>{detail.status}</span>
          </p>

          <h3 style={{ marginTop: '1rem' }}>Órdenes de servicio</h3>
          <table className="table">
            <thead>
              <tr>
                <th>Descripción</th>
                <th>Servicio</th>
                <th>Estatus</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {detail.serviceOrders.map((order) => (
                <tr key={order.id}>
                  <td>{order.description}</td>
                  <td className="muted">{order.service?.name || '—'}</td>
                  <td>
                    <span className={`badge ${statusBadge(order.status)}`}>{order.status}</span>
                  </td>
                  <td>
                    {order.status === 'ABIERTA' && (
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => closeOrder(order.id)}
                        disabled={saving}
                      >
                        Cerrar orden
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {detail.serviceOrders.length === 0 && (
                <tr>
                  <td colSpan={4} className="muted">
                    Sin órdenes registradas.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          <form onSubmit={createOrder} style={{ marginTop: '1rem' }}>
            <h3>Nueva orden de servicio</h3>
            <div className="form-grid">
              <label className="form-field">
                <span>Servicio (opcional)</span>
                <select
                  value={orderForm.serviceId}
                  onChange={(e) => setOrderForm({ ...orderForm, serviceId: e.target.value })}
                >
                  <option value="">Sin servicio asociado</option>
                  {services.map((service) => (
                    <option key={service.id} value={service.id}>
                      {service.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="form-field" style={{ gridColumn: '1 / -1' }}>
                <span>Descripción</span>
                <textarea
                  rows={2}
                  value={orderForm.description}
                  onChange={(e) => setOrderForm({ ...orderForm, description: e.target.value })}
                  required
                  minLength={3}
                />
              </label>
            </div>
            <div className="modal-actions">
              <button className="btn btn-primary" type="submit" disabled={saving}>
                Crear orden
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default ExpedientesPage;
