import { useEffect, useMemo, useState } from 'react';
import api, { getErrorMessage } from '../../api/client';
import Modal from '../../components/Modal';
import { formatDateTime, formatMoney } from '../../utils/format';

const IVA_RATE = 0.16;
const emptyDraft = { itemType: 'PRODUCT', productId: '', serviceId: '', quantity: 1, description: '' };

const FacturasPage = () => {
  const [invoices, setInvoices] = useState([]);
  const [clients, setClients] = useState([]);
  const [products, setProducts] = useState([]);
  const [services, setServices] = useState([]);
  const [expedientes, setExpedientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [detail, setDetail] = useState(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({ clientId: '', expedienteId: '', paymentMethod: 'EFECTIVO', items: [] });
  const [draft, setDraft] = useState(emptyDraft);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [inv, cli, prod, serv, exp] = await Promise.all([
        api.get('/invoices'),
        api.get('/employee/clients'),
        api.get('/catalog/products'),
        api.get('/catalog/services'),
        api.get('/employee/expedientes'),
      ]);
      setInvoices(inv.data.invoices);
      setClients(cli.data.clients);
      setProducts(prod.data.products);
      setServices(serv.data.services);
      setExpedientes(exp.data.expedientes);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const clientExpedientes = useMemo(() => {
    if (!form.clientId) return [];
    return expedientes.filter((exp) => exp.pet.client?.user?.id === Number(form.clientId));
  }, [expedientes, form.clientId]);

  const priceOf = (line) => {
    if (line.itemType === 'PRODUCT') {
      return Number(products.find((p) => p.id === line.productId)?.price || 0);
    }
    return Number(services.find((s) => s.id === line.serviceId)?.price || 0);
  };

  const totals = useMemo(() => {
    const subtotal = form.items.reduce((acc, line) => acc + priceOf(line) * line.quantity, 0);
    const iva = Math.round((subtotal * IVA_RATE + Number.EPSILON) * 100) / 100;
    const total = Math.round((subtotal + iva + Number.EPSILON) * 100) / 100;
    return { subtotal, iva, total };
  }, [form.items, products, services]);

  const openCreate = () => {
    setForm({ clientId: '', expedienteId: '', paymentMethod: 'EFECTIVO', items: [] });
    setDraft(emptyDraft);
    setNotice('');
    setCreateOpen(true);
  };

  const addLine = () => {
    if (draft.itemType === 'PRODUCT' && !draft.productId) {
      setError('Selecciona un producto');
      return;
    }
    if (draft.itemType === 'SERVICE' && !draft.serviceId) {
      setError('Selecciona un servicio');
      return;
    }
    setError('');
    setForm((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          itemType: draft.itemType,
          productId: draft.itemType === 'PRODUCT' ? Number(draft.productId) : null,
          serviceId: draft.itemType === 'SERVICE' ? Number(draft.serviceId) : null,
          quantity: Number(draft.quantity),
          description: draft.description,
        },
      ],
    }));
    setDraft(emptyDraft);
  };

  const removeLine = (index) => {
    setForm((prev) => ({ ...prev, items: prev.items.filter((_, i) => i !== index) }));
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!form.clientId) {
      setError('Selecciona un propietario');
      return;
    }
    if (form.items.length === 0) {
      setError('Agrega al menos un concepto');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const { data } = await api.post('/invoices', {
        clientId: Number(form.clientId),
        expedienteId: form.expedienteId ? Number(form.expedienteId) : null,
        paymentMethod: form.paymentMethod,
        items: form.items,
      });
      setCreateOpen(false);
      setDetail(data.invoice);
      setNotice(`Factura #${data.invoice.id} emitida correctamente.`);
      await loadAll();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const openDetail = async (id) => {
    try {
      const { data } = await api.get(`/invoices/${id}`);
      setDetail(data.invoice);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Facturación</h1>
          <p className="muted">Emite facturas con IVA y forma de pago.</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          Nueva factura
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
              <th>#</th>
              <th>Fecha</th>
              <th>Propietario</th>
              <th>Forma de pago</th>
              <th>Total</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((invoice) => (
              <tr key={invoice.id}>
                <td>{invoice.id}</td>
                <td className="muted">{formatDateTime(invoice.createdAt)}</td>
                <td>{invoice.client?.user?.name}</td>
                <td>{invoice.paymentMethod}</td>
                <td>{formatMoney(invoice.total)}</td>
                <td>
                  <button className="btn btn-ghost btn-sm" onClick={() => openDetail(invoice.id)}>
                    Ver
                  </button>
                </td>
              </tr>
            ))}
            {invoices.length === 0 && (
              <tr>
                <td colSpan={6} className="muted">
                  No hay facturas emitidas.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      {createOpen && (
        <Modal title="Nueva factura" onClose={() => setCreateOpen(false)}>
          <form onSubmit={submit}>
            <div className="form-grid">
              <label className="form-field">
                <span>Propietario</span>
                <select
                  value={form.clientId}
                  onChange={(e) => setForm({ ...form, clientId: e.target.value, expedienteId: '' })}
                  required
                >
                  <option value="">Selecciona</option>
                  {clients.map((client) => (
                    <option key={client.userId} value={client.userId}>
                      {client.user.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="form-field">
                <span>Expediente (opcional)</span>
                <select
                  value={form.expedienteId}
                  onChange={(e) => setForm({ ...form, expedienteId: e.target.value })}
                  disabled={!form.clientId}
                >
                  <option value="">Sin expediente</option>
                  {clientExpedientes.map((exp) => (
                    <option key={exp.id} value={exp.id}>
                      #{exp.id} · {exp.pet.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="form-field">
                <span>Forma de pago</span>
                <select
                  value={form.paymentMethod}
                  onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                >
                  <option value="EFECTIVO">Efectivo</option>
                  <option value="TARJETA">Tarjeta</option>
                  <option value="TRANSFERENCIA">Transferencia</option>
                </select>
              </label>
            </div>

            <h3 style={{ marginTop: '1rem' }}>Conceptos</h3>
            <table className="table">
              <thead>
                <tr>
                  <th>Tipo</th>
                  <th>Concepto</th>
                  <th>Cant.</th>
                  <th>Precio</th>
                  <th>Importe</th>
                  <th /></tr>
              </thead>
              <tbody>
                {form.items.map((line, index) => (
                  <tr key={index}>
                    <td>{line.itemType === 'PRODUCT' ? 'Producto' : 'Servicio'}</td>
                    <td>
                      {line.itemType === 'PRODUCT'
                        ? products.find((p) => p.id === line.productId)?.name
                        : services.find((s) => s.id === line.serviceId)?.name}
                    </td>
                    <td>{line.quantity}</td>
                    <td>{formatMoney(priceOf(line))}</td>
                    <td>{formatMoney(priceOf(line) * line.quantity)}</td>
                    <td>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => removeLine(index)}>
                        Quitar
                      </button>
                    </td>
                  </tr>
                ))}
                {form.items.length === 0 && (
                  <tr>
                    <td colSpan={6} className="muted">
                      Sin conceptos.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            <div className="form-grid" style={{ marginTop: '0.75rem', alignItems: 'end' }}>
              <label className="form-field">
                <span>Tipo</span>
                <select
                  value={draft.itemType}
                  onChange={(e) => setDraft({ ...draft, itemType: e.target.value, productId: '', serviceId: '' })}
                >
                  <option value="PRODUCT">Producto</option>
                  <option value="SERVICE">Servicio</option>
                </select>
              </label>
              <label className="form-field">
                <span>{draft.itemType === 'PRODUCT' ? 'Producto' : 'Servicio'}</span>
                {draft.itemType === 'PRODUCT' ? (
                  <select
                    value={draft.productId}
                    onChange={(e) => setDraft({ ...draft, productId: e.target.value })}
                  >
                    <option value="">Selecciona</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} · {formatMoney(p.price)} (stock {p.stock})
                      </option>
                    ))}
                  </select>
                ) : (
                  <select
                    value={draft.serviceId}
                    onChange={(e) => setDraft({ ...draft, serviceId: e.target.value })}
                  >
                    <option value="">Selecciona</option>
                    {services.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} · {formatMoney(s.price)}
                      </option>
                    ))}
                  </select>
                )}
              </label>
              <label className="form-field">
                <span>Cantidad</span>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={draft.quantity}
                  onChange={(e) => setDraft({ ...draft, quantity: e.target.value })}
                />
              </label>
              <button type="button" className="btn btn-ghost" onClick={addLine}>
                Agregar
              </button>
            </div>

            <div className="totals">
              <div>
                <span>Subtotal</span>
                <strong>{formatMoney(totals.subtotal)}</strong>
              </div>
              <div>
                <span>IVA (16%)</span>
                <strong>{formatMoney(totals.iva)}</strong>
              </div>
              <div>
                <span>Total</span>
                <strong>{formatMoney(totals.total)}</strong>
              </div>
            </div>

            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setCreateOpen(false)}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Emitiendo...' : 'Emitir factura'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {detail && (
        <Modal title={`Factura #${detail.id}`} onClose={() => setDetail(null)}>
          <div className="printable">
            <div className="page-header">
              <div>
                <h2>ABCVeterinaria</h2>
                <p className="muted">Comprobante interno de venta</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div>Factura #{detail.id}</div>
                <div className="muted">{formatDateTime(detail.createdAt)}</div>
              </div>
            </div>
            <p>
              <strong>Cliente:</strong> {detail.client?.user?.name} ·{' '}
              {detail.client?.user?.email}
              <br />
              <strong>Atendió:</strong> {detail.employee?.name} ·{' '}
              <strong>Pago:</strong> {detail.paymentMethod}
            </p>
            <table className="table">
              <thead>
                <tr>
                  <th>Concepto</th>
                  <th>Cant.</th>
                  <th>P. unitario</th>
                  <th>Importe</th>
                </tr>
              </thead>
              <tbody>
                {detail.items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.description}</td>
                    <td>{item.quantity}</td>
                    <td>{formatMoney(item.unitPrice)}</td>
                    <td>{formatMoney(item.lineTotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="totals">
              <div>
                <span>Subtotal</span>
                <strong>{formatMoney(detail.subtotal)}</strong>
              </div>
              <div>
                <span>IVA</span>
                <strong>{formatMoney(detail.ivaAmount)}</strong>
              </div>
              <div>
                <span>Total</span>
                <strong>{formatMoney(detail.total)}</strong>
              </div>
            </div>
          </div>
          <div className="modal-actions no-print">
            <button className="btn btn-ghost" onClick={() => setDetail(null)}>
              Cerrar
            </button>
            <button className="btn btn-primary" onClick={() => window.print()}>
              Imprimir
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default FacturasPage;
