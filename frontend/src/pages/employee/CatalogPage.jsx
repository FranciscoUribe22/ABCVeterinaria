import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../../api/client';
import { formatMoney } from '../../utils/format';

const CatalogPage = () => {
  const [products, setProducts] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('/catalog/products'), api.get('/catalog/services')])
      .then(([p, s]) => {
        setProducts(p.data.products);
        setServices(s.data.services);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="muted">Cargando catálogo...</p>;

  return (
    <div>
      <h1>Catálogo</h1>
      <p className="muted">Productos y servicios disponibles.</p>
      {error && <div className="alert alert-error">{error}</div>}

      <h3 style={{ marginTop: '1.5rem' }}>Productos</h3>
      <table className="table">
        <thead>
          <tr>
            <th>SKU</th>
            <th>Nombre</th>
            <th>Descripción</th>
            <th>Precio</th>
            <th>Stock</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id}>
              <td>{product.sku}</td>
              <td>{product.name}</td>
              <td className="muted">{product.description || '—'}</td>
              <td>{formatMoney(product.price)}</td>
              <td>{product.stock}</td>
            </tr>
          ))}
          {products.length === 0 && (
            <tr>
              <td colSpan={5} className="muted">
                Sin productos activos.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <h3 style={{ marginTop: '1.5rem' }}>Servicios</h3>
      <table className="table">
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Descripción</th>
            <th>Precio</th>
          </tr>
        </thead>
        <tbody>
          {services.map((service) => (
            <tr key={service.id}>
              <td>{service.name}</td>
              <td className="muted">{service.description || '—'}</td>
              <td>{formatMoney(service.price)}</td>
            </tr>
          ))}
          {services.length === 0 && (
            <tr>
              <td colSpan={3} className="muted">
                Sin servicios activos.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default CatalogPage;
