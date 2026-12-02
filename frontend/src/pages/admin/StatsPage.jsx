import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../../api/client';
import { formatMoney } from '../../utils/format';

const today = () => new Date().toISOString().slice(0, 10);
const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);

const StatsPage = () => {
  const [from, setFrom] = useState(daysAgo(30));
  const [to, setTo] = useState(today());
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async (params = { from, to }) => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/admin/stats', { params });
      setStats(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onSubmit = (event) => {
    event.preventDefault();
    load({ from, to });
  };

  const maxDay = stats ? Math.max(1, ...stats.salesByDay.map((d) => d.total)) : 1;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Estadísticas</h1>
          <p className="muted">Ventas y servicios ofrecidos por periodo.</p>
        </div>
        <form className="toolbar" onSubmit={onSubmit} style={{ margin: 0 }}>
          <label className="form-field">
            <span>Desde</span>
            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </label>
          <label className="form-field">
            <span>Hasta</span>
            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </label>
          <button className="btn btn-primary" type="submit">
            Filtrar
          </button>
        </form>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {loading && <p className="muted">Cargando...</p>}

      {stats && !loading && (
        <>
          <div className="cards-grid">
            <div className="stat-card">
              <div className="muted">Ingresos totales</div>
              <div className="stat-value">{formatMoney(stats.totals.revenue)}</div>
              <div className="muted">{stats.totals.invoiceCount} facturas</div>
            </div>
            <div className="stat-card">
              <div className="muted">Subtotal / IVA</div>
              <div className="stat-value">{formatMoney(stats.totals.subtotal)}</div>
              <div className="muted">IVA {formatMoney(stats.totals.iva)}</div>
            </div>
            <div className="stat-card">
              <div className="muted">Órdenes de servicio</div>
              <div className="stat-value">
                {stats.totals.ordersOpened} / {stats.totals.ordersClosed}
              </div>
              <div className="muted">abiertas / cerradas</div>
            </div>
          </div>

          <h3 style={{ marginTop: '1.5rem' }}>Ventas por día</h3>
          {stats.salesByDay.length === 0 ? (
            <p className="muted">Sin ventas en el periodo.</p>
          ) : (
            <div className="card">
              {stats.salesByDay.map((day) => (
                <div className="bar-row" key={day.date}>
                  <span className="bar-label">{day.date}</span>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${(day.total / maxDay) * 100}%` }} />
                  </div>
                  <span className="bar-value">
                    {formatMoney(day.total)} ({day.count})
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="cards-grid" style={{ alignItems: 'start' }}>
            <div>
              <h3 style={{ marginTop: '1.5rem' }}>Productos más vendidos</h3>
              <table className="table">
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Cantidad</th>
                    <th>Ingreso</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.topProducts.map((p) => (
                    <tr key={p.productId}>
                      <td>{p.name}</td>
                      <td>{p.quantity}</td>
                      <td>{formatMoney(p.revenue)}</td>
                    </tr>
                  ))}
                  {stats.topProducts.length === 0 && (
                    <tr>
                      <td colSpan={3} className="muted">
                        Sin datos.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div>
              <h3 style={{ marginTop: '1.5rem' }}>Servicios más facturados</h3>
              <table className="table">
                <thead>
                  <tr>
                    <th>Servicio</th>
                    <th>Cantidad</th>
                    <th>Ingreso</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.topServices.map((s) => (
                    <tr key={s.serviceId}>
                      <td>{s.name}</td>
                      <td>{s.quantity}</td>
                      <td>{formatMoney(s.revenue)}</td>
                    </tr>
                  ))}
                  {stats.topServices.length === 0 && (
                    <tr>
                      <td colSpan={3} className="muted">
                        Sin datos.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="cards-grid" style={{ alignItems: 'start' }}>
            <div>
              <h3 style={{ marginTop: '1.5rem' }}>Servicios ofrecidos</h3>
              <table className="table">
                <thead>
                  <tr>
                    <th>Servicio</th>
                    <th>Órdenes</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.servicesOffered.map((s) => (
                    <tr key={s.serviceId ?? 'none'}>
                      <td>{s.name}</td>
                      <td>{s.count}</td>
                    </tr>
                  ))}
                  {stats.servicesOffered.length === 0 && (
                    <tr>
                      <td colSpan={2} className="muted">
                        Sin datos.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div>
              <h3 style={{ marginTop: '1.5rem' }}>Formas de pago</h3>
              <table className="table">
                <thead>
                  <tr>
                    <th>Método</th>
                    <th>Facturas</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.paymentMethods.map((p) => (
                    <tr key={p.method}>
                      <td>{p.method}</td>
                      <td>{p.count}</td>
                      <td>{formatMoney(p.total)}</td>
                    </tr>
                  ))}
                  {stats.paymentMethods.length === 0 && (
                    <tr>
                      <td colSpan={3} className="muted">
                        Sin datos.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default StatsPage;
