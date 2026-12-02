import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../../api/client';
import Modal from '../../components/Modal';
import PasswordInput from '../../components/PasswordInput';
import { formatDate } from '../../utils/format';

const emptyOwner = { name: '', email: '', password: '', phone: '', address: '', notes: '' };
const emptyPet = { name: '', species: '', breed: '', sex: '', birthDate: '', notes: '' };

const ClientsPage = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [mode, setMode] = useState(null);
  const [owner, setOwner] = useState(emptyOwner);
  const [pet, setPet] = useState(emptyPet);
  const [clientId, setClientId] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/employee/clients');
      setClients(data.clients);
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

  const closeModal = () => {
    setMode(null);
    setOwner(emptyOwner);
    setPet(emptyPet);
    setClientId('');
  };

  const submitOwner = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.post('/employee/clients', { owner, pet });
      setNotice('Propietario y mascota registrados. Se abrió un expediente.');
      closeModal();
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const submitPet = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.post('/employee/pets', { ...pet, clientId: Number(clientId) });
      setNotice('Mascota agregada con expediente abierto.');
      closeModal();
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const petFields = (
    <div className="form-grid">
      <label className="form-field">
        <span>Nombre de la mascota</span>
        <input value={pet.name} onChange={(e) => setPet({ ...pet, name: e.target.value })} required />
      </label>
      <label className="form-field">
        <span>Especie</span>
        <input value={pet.species} onChange={(e) => setPet({ ...pet, species: e.target.value })} required />
      </label>
      <label className="form-field">
        <span>Raza</span>
        <input value={pet.breed} onChange={(e) => setPet({ ...pet, breed: e.target.value })} />
      </label>
      <label className="form-field">
        <span>Sexo</span>
        <select value={pet.sex} onChange={(e) => setPet({ ...pet, sex: e.target.value })}>
          <option value="">—</option>
          <option value="M">Macho</option>
          <option value="H">Hembra</option>
        </select>
      </label>
      <label className="form-field">
        <span>Fecha de nacimiento</span>
        <input type="date" value={pet.birthDate} onChange={(e) => setPet({ ...pet, birthDate: e.target.value })} />
      </label>
      <label className="form-field" style={{ gridColumn: '1 / -1' }}>
        <span>Notas</span>
        <textarea rows={2} value={pet.notes} onChange={(e) => setPet({ ...pet, notes: e.target.value })} />
      </label>
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Propietarios y mascotas</h1>
          <p className="muted">Registra clientes nuevos y sus mascotas.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn btn-ghost" onClick={() => setMode('pet')}>
            Agregar mascota
          </button>
          <button className="btn btn-primary" onClick={() => setMode('owner')}>
            Nuevo propietario
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert alert-success">{notice}</div>}

      {loading ? (
        <p className="muted">Cargando...</p>
      ) : (
        <table className="table" style={{ marginTop: '1rem' }}>
          <thead>
            <tr>
              <th>Propietario</th>
              <th>Contacto</th>
              <th>Mascotas</th>
              <th>Alta</th>
            </tr>
          </thead>
          <tbody>
            {clients.map((client) => (
              <tr key={client.userId}>
                <td>{client.user.name}</td>
                <td className="muted">
                  {client.user.email}
                  {client.user.phone ? ` · ${client.user.phone}` : ''}
                </td>
                <td>
                  {client.pets.length === 0 && <span className="muted">Sin mascotas</span>}
                  {client.pets.map((p) => (
                    <span key={p.id} className="badge" style={{ marginRight: '0.35rem' }}>
                      {p.name} ({p.species})
                    </span>
                  ))}
                </td>
                <td className="muted">{formatDate(client.user.createdAt)}</td>
              </tr>
            ))}
            {clients.length === 0 && (
              <tr>
                <td colSpan={4} className="muted">
                  No hay propietarios registrados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      {mode === 'owner' && (
        <Modal title="Nuevo propietario y mascota" onClose={closeModal}>
          <form onSubmit={submitOwner}>
            <h3>Propietario</h3>
            <div className="form-grid">
              <label className="form-field">
                <span>Nombre</span>
                <input value={owner.name} onChange={(e) => setOwner({ ...owner, name: e.target.value })} required />
              </label>
              <label className="form-field">
                <span>Correo</span>
                <input
                  type="email"
                  value={owner.email}
                  onChange={(e) => setOwner({ ...owner, email: e.target.value })}
                  required
                />
              </label>
              <label className="form-field">
                <span>Contraseña de acceso</span>
                <PasswordInput
                  value={owner.password}
                  onChange={(e) => setOwner({ ...owner, password: e.target.value })}
                  required
                  minLength={6}
                />
              </label>
              <label className="form-field">
                <span>Teléfono</span>
                <input value={owner.phone} onChange={(e) => setOwner({ ...owner, phone: e.target.value })} />
              </label>
              <label className="form-field" style={{ gridColumn: '1 / -1' }}>
                <span>Dirección</span>
                <input value={owner.address} onChange={(e) => setOwner({ ...owner, address: e.target.value })} />
              </label>
            </div>

            <h3 style={{ marginTop: '1rem' }}>Mascota</h3>
            {petFields}

            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={closeModal}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Guardando...' : 'Registrar'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {mode === 'pet' && (
        <Modal title="Agregar mascota a propietario" onClose={closeModal}>
          <form onSubmit={submitPet}>
            <label className="form-field" style={{ marginBottom: '0.75rem' }}>
              <span>Propietario</span>
              <select value={clientId} onChange={(e) => setClientId(e.target.value)} required>
                <option value="">Selecciona un propietario</option>
                {clients.map((client) => (
                  <option key={client.userId} value={client.userId}>
                    {client.user.name} ({client.user.email})
                  </option>
                ))}
              </select>
            </label>
            {petFields}
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={closeModal}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Guardando...' : 'Agregar mascota'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default ClientsPage;
