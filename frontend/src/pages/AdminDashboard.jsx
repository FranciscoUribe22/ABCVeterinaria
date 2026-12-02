const AdminDashboard = () => (
  <div>
    <h1>Panel de administración</h1>
    <p className="muted">Gestiona empleados, productos, servicios y consulta estadísticas.</p>
    <div className="cards-grid">
      <div className="card">
        <h3>Empleados</h3>
        <p className="muted">Alta, edición y baja de personal.</p>
      </div>
      <div className="card">
        <h3>Productos</h3>
        <p className="muted">Administra el inventario en venta.</p>
      </div>
      <div className="card">
        <h3>Servicios</h3>
        <p className="muted">Define los servicios de la clínica.</p>
      </div>
      <div className="card">
        <h3>Estadísticas</h3>
        <p className="muted">Ventas y servicios ofrecidos.</p>
      </div>
    </div>
  </div>
);

export default AdminDashboard;
