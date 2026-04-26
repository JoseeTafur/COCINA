import React, { useState, useEffect } from 'react';
import defaultAvatar from '../assets/default-user.png';
import api from '../api/axios';
import UserModal from '../components/UserModal';
import '../styles/AdminUsers.css';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await api.get('/users', { headers: { Authorization: `Bearer ${token}` } });
      setUsers(Array.isArray(res.data) ? res.data : res.data.users || []);
    } catch (error) { 
      console.error("Error cargando personal:", error); 
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const openModal = (user = null) => {
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Dar de baja a este miembro del personal permanentemente?')) {
      try {
        const token = localStorage.getItem('token');
        await api.delete(`/users/${id}`, { headers: { Authorization: `Bearer ${token}` } });
        fetchUsers();
      } catch (error) { 
        console.error("Error en la baja:", error); 
      }
    }
  };

  const handleSaveUser = async (formData) => {
    try {
      const token = localStorage.getItem('token');
      if (selectedUser) {
        await api.put(`/users/${selectedUser._id}`, formData, { 
          headers: { Authorization: `Bearer ${token}` } 
        });
      } else {
        await api.post('/users', formData, { 
          headers: { Authorization: `Bearer ${token}` } 
        });
      }
      setIsModalOpen(false);
      setSelectedUser(null);
      fetchUsers();
    } catch (error) {
      console.error("Error al guardar:", error);
      alert("No se pudo procesar el registro del personal.");
    }
  };

  const filteredUsers = users.filter(u => 
    u.fullname?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="kitchen-loader">Sincronizando nómina de personal...</div>;

  return (
    <div className="staff-management-view">
      <header className="staff-header">
        <div className="header-branding">
          <h1>👨‍🍳 Gestión de Staff & Clientes</h1>
          <p>Control de jerarquías y accesos al sistema KitchenPro.</p>
        </div>
        <button className="btn-add-staff" onClick={() => openModal()}>+ Alta de Personal</button>
      </header>

      <div className="filter-container">
        <div className="search-box-staff">
          <input 
            type="text" placeholder="Filtrar por nombre o credenciales..." 
            className="input-staff"
            value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
          />
          <span className="search-hint">Total: {filteredUsers.length} registros</span>
        </div>
      </div>

      <div className="staff-grid-wrapper">
        <table className="kitchen-table">
          <thead>
            <tr>
              <th>Identidad</th>
              <th>Nombre y Apellidos</th>
              <th>Contacto</th>
              <th>Rol / Rango</th>
              <th className="txt-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length > 0 ? (
              filteredUsers.map(u => (
                <tr key={u._id} className="staff-row">
                  <td className="cell-avatar">
                    <div className="staff-avatar-circle">
                      <img 
                        src={u.profilePic ? `http://localhost:3000${u.profilePic}` : defaultAvatar} 
                        alt="staff" 
                        onError={(e) => { e.target.src = defaultAvatar; }}
                      />
                    </div>
                  </td>
                  <td className="cell-name"><strong>{u.fullname}</strong></td>
                  <td className="cell-email"><code>{u.email}</code></td>
                  <td className="cell-role">
                    <span className={`badge-rank ${u.role.toLowerCase()}`}>
                      {u.role === 'ADMIN' ? 'Chef Ejecutivo' : u.role === 'VENDEDOR' ? 'Maître' : 'Cliente'}
                    </span>
                  </td>
                  <td className="cell-actions">
                    <div className="btn-group-staff">
                      <button className="act-edit" onClick={() => openModal(u)} title="Editar Ficha">⚙️</button>
                      <button className="act-del" onClick={() => handleDelete(u._id)} title="Dar de baja">🗑️</button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="5" className="empty-staff">No hay miembros registrados en esta categoría.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <UserModal 
        isOpen={isModalOpen} 
        onClose={() => { setIsModalOpen(false); setSelectedUser(null); }}
        user={selectedUser}
        onSave={handleSaveUser}
      />
    </div>
  );
};

export default AdminUsers;