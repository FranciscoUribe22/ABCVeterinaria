import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../../api/client';
import { formatMoney } from '../../utils/format';

const ClientProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/catalog/products')
      .then(({ data }) => setProducts(data.products))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="muted">Cargando productos...</p>;

  return (
    <div>
      <h1>Productos en venta</h1>
      <p className="muted">Consulta los artículos disponibles en la clínica.</p>
      {error && <div className="alert alert-error">{error}</div>}

      <div className="cards-grid">
        {products.map((product) => (
          <div className="card" key={product.id}>
            <h3>{product.name}</h3>
            <p className="muted">{product.description || 'Sin descripción'}</p>
            <p>
              <strong>{formatMoney(product.price)}</strong>
            </p>
            <span className={`badge ${product.stock > 0 ? 'badge-green' : 'badge-red'}`}>
              {product.stock > 0 ? `Disponible (${product.stock})` : 'Agotado'}
            </span>
          </div>
        ))}
        {products.length === 0 && <p className="muted">No hay productos disponibles.</p>}
      </div>
    </div>
  );
};

export default ClientProductsPage;
