const ClientDashboard = () => (
  <div>
    <h1>Panel de cliente</h1>
    <p className="muted">Consulta productos y solicita citas de servicio.</p>
    <div className="cards-grid">
      <div className="card">
        <h3>Productos en venta</h3>
        <p className="muted">Conoce lo disponible en la tienda.</p>
      </div>
      <div className="card">
        <h3>Mis citas</h3>
        <p className="muted">Solicita y revisa el estado de tus citas.</p>
      </div>
    </div>
  </div>
);

export default ClientDashboard;
