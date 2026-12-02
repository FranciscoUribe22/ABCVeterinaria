const Modal = ({ title, onClose, children }) => (
  <div className="modal-backdrop" onMouseDown={onClose}>
    <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
      <div className="page-header">
        <h2>{title}</h2>
        <button className="btn btn-ghost btn-sm" onClick={onClose} type="button">
          Cerrar
        </button>
      </div>
      {children}
    </div>
  </div>
);

export default Modal;
