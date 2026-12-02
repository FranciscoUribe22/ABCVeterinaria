import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../../api/client';
import Modal from '../../components/Modal';
import { formatMoney } from '../../utils/format';

const emptyForm = { sku: '', name: '', description: '', price: '', stock: '', active: true };

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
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
      const { data } = await api.get('/admin/products', { params: { includeInactive: true } });
      setProducts(data.products);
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

  const openEdit = (product) => {
    setEditing(product);
    setForm({
      sku: product.sku,
      name: product.name,
      description: product.description || '',
      price: product.price,
      stock: product.stock,
      active: product.active,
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
        await api.put(`/admin/products/${editing.id}`, form);
      } else {
        await api.post('/admin/products', form);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (product) => {
    if (!window.confirm(`¿Eliminar "${product.name}"?`)) return;
    try {
      const { data } = await api.delete(`/admin/products/${product.id}`);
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
          <h1>Productos</h1>
          <p className="muted">Artículos que se venden en la clínica.</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          Nuevo producto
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
              <th>SKU</th>
              <th>Nombre</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td>{product.sku}</td>
                <td>{product.name}</td>
                <td>{formatMoney(product.price)}</td>
                <td>{product.stock}</td>
                <td>
                  <span className={`badge ${product.active ? 'badge-green' : 'badge-red'}`}>
                    {product.active ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                <td>
                  <button className="btn btn-ghost btn-sm" onClick={() => openEdit(product)}>
                    Editar
                  </button>{' '}
                  <button className="btn btn-danger btn-sm" onClick={() => remove(product)}>
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td colSpan={6} className="muted">
                  No hay productos.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      {modalOpen && (
        <Modal title={editing ? 'Editar producto' : 'Nuevo producto'} onClose={() => setModalOpen(false)}>
          <form onSubmit={onSubmit}>
            <div className="form-grid">
              <label className="form-field">
                <span>SKU</span>
                <input name="sku" value={form.sku} onChange={onChange} required />
              </label>
              <label className="form-field">
                <span>Nombre</span>
                <input name="name" value={form.name} onChange={onChange} required />
              </label>
              <label className="form-field">
                <span>Precio (MXN)</span>
                <input name="price" type="number" step="0.01" min="0" value={form.price} onChange={onChange} required />
              </label>
              <label className="form-field">
                <span>Stock</span>
                <input name="stock" type="number" step="1" min="0" value={form.stock} onChange={onChange} required />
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

export default ProductsPage;
