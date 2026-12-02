const EmployeeDashboard = () => (
  <div>
    <h1>Panel de empleado</h1>
    <p className="muted">Atención diaria: clientes, mascotas, expedientes y facturación.</p>
    <div className="cards-grid">
      <div className="card">
        <h3>Propietarios y mascotas</h3>
        <p className="muted">Registra clientes nuevos y sus mascotas.</p>
      </div>
      <div className="card">
        <h3>Expedientes y órdenes</h3>
        <p className="muted">Genera órdenes de servicio y ciérralas.</p>
      </div>
      <div className="card">
        <h3>Facturación</h3>
        <p className="muted">Emite facturas con IVA y forma de pago.</p>
      </div>
      <div className="card">
        <h3>Catálogo</h3>
        <p className="muted">Consulta productos y servicios disponibles.</p>
      </div>
    </div>
  </div>
);

export default EmployeeDashboard;
