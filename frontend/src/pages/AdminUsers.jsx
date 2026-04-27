import React, { useState, useEffect } from 'react';
import defaultAvatar from '../assets/default-user.png';
import api from '../api/axios';
import UserModal from '../components/UserModal';
import ConfirmModal from '../components/ConfirmModal'; 
import StatusModal from '../components/StatusModal';
import '../styles/AdminUsers.css';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('list'); 
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [confirmData, setConfirmData] = useState({ isOpen: false, id: null });
  const [status, setStatus] = useState({ isOpen: false, title: '', message: '', type: 'success' });

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await api.get('/users', { headers: { Authorization: `Bearer ${token}` } });
      setUsers(Array.isArray(res.data) ? res.data : res.data.users || []);
    } catch (error) { 
      console.error("Error en nómina:", error); 
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const stats = {
    total: users.length,
    admins: users.filter(u => u.role?.toUpperCase() === 'ADMIN').length,
    clients: users.filter(u => u.role?.toUpperCase() === 'CLIENTE').length
  };

  const openModal = (user = null) => {
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  const requestDelete = (id) => {
    setConfirmData({ isOpen: true, id: id });
  };

  const handleSaveUser = async (formData) => {
    try {
      const token = localStorage.getItem('token');
      if (selectedUser) {
        await api.put(`/users/${selectedUser._id}`, formData, { 
          headers: { Authorization: `Bearer ${token}` } 
        });
        setStatus({
          isOpen: true,
          title: '¡Actualización Exitosa!',
          message: 'Los datos del usuario han sido sincronizados correctamente.',
          type: 'success'
        });
      } else {
        await api.post('/users', formData, { 
          headers: { Authorization: `Bearer ${token}` } 
        });
        setStatus({
          isOpen: true,
          title: '¡Registro Completo!',
          message: 'Se creó el usuario correctamente en el sistema.',
          type: 'success'
        });
      }
      setIsModalOpen(false);
      setSelectedUser(null);
      fetchUsers();
    } catch (error) {
      setStatus({
        isOpen: true,
        title: 'Error de Registro',
        message: error.response?.data?.message || 'No se pudo procesar la solicitud.',
        type: 'error'
      });
    }
  };

  const handleConfirmDelete = async () => {
    try {
      const token = localStorage.getItem('token');
      await api.delete(`/users/${confirmData.id}`, { headers: { Authorization: `Bearer ${token}` } });
      fetchUsers();
      setStatus({
        isOpen: true,
        title: 'Usuario Eliminado',
        message: 'El acceso ha sido revocado y el registro eliminado.',
        type: 'success'
      });
    } catch (error) { 
      console.error(error); 
    } finally { 
      setConfirmData({ isOpen: false, id: null }); 
    }
  };

  const filteredUsers = users.filter(u => 
    u.fullname?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="au-loading">Cargando base de datos...</div>;

  return (
    <div className="au-root">
      <header className="au-header">
        <div className="au-header-content">
          <div className="au-titles">
            <h1>CONTROL DE USUARIOS</h1>
            <div className="au-stats-row">
              <span className="au-stat">Registrados: <b>{stats.total}</b></span>
              <span className="au-stat admin">Administradores: <b>{stats.admins}</b></span>
              <span className="au-stat client">Clientes: <b>{stats.clients}</b></span>
            </div>
          </div>
          <button className="au-btn-main" onClick={() => openModal()}>
            + REGISTRAR USUARIO
          </button>
        </div>
      </header>

      <div className="au-toolbar">
        <div className="au-search">
          <input 
            type="text" 
            placeholder="Buscar por nombre o correo..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <small>{filteredUsers.length} coincidencias</small>
        </div>

        <div className="au-switcher">
          <label>VISTA:</label>
          <div className="au-switch-group">
            <button className={viewMode === 'list' ? 'active' : ''} onClick={() => setViewMode('list')}>Filas</button>
            <button className={viewMode === 'matrix' ? 'active' : ''} onClick={() => setViewMode('matrix')}>M5</button>
            <button className={viewMode === 'large' ? 'active' : ''} onClick={() => setViewMode('large')}>M3</button>
          </div>
        </div>
      </div>

      <div className={`au-viewport ${viewMode}`}>
        {viewMode === 'list' && (
          <div className="au-list-header">
            <span>PERFIL</span>
            <span>NOMBRE COMPLETO</span>
            <span>CONTACTO</span>
            <span>ROL / PERMISO</span>
            <span style={{ textAlign: 'right' }}>ACCIONES</span>
          </div>
        )}

        <div className="au-grid-system">
          {filteredUsers.map(u => (
            <div className="au-user-card" key={u._id}>
              <div className="au-col-visual">
                <img 
                  src={u.profilePic ? `http://localhost:3000${u.profilePic}` : defaultAvatar} 
                  alt="u" 
                  onError={(e) => { e.target.src = defaultAvatar; }}
                />
                {viewMode !== 'list' && <span className={`au-badge ${u.role?.toLowerCase()}`}>{u.role}</span>}
              </div>

              <div className="au-col-name">
                <small className="au-mobile-label">Nombre:</small>
                <h3>{u.fullname}</h3>
              </div>

              <div className="au-col-contact">
                <small className="au-mobile-label">Contacto:</small>
                <code className="au-email-text">{u.email}</code>
              </div>

              <div className="au-col-role">
                <small className="au-mobile-label">Rol:</small>
                <span className={`au-role-pill ${u.role?.toLowerCase()}`}>{u.role}</span>
              </div>

              <div className="au-col-actions">
                <button className="au-action-btn edit" onClick={() => openModal(u)}>EDITAR</button>
                <button className="au-action-btn delete" onClick={() => requestDelete(u._id)}>ELIMINAR</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* --- RENDERIZADO DE MODALES (AQUÍ ESTABA EL FALLO) --- */}
      
      {/* 1. Modal de Formulario: Ahora llama a handleSaveUser */}
      <UserModal 
        isOpen={isModalOpen} 
        onClose={() => { setIsModalOpen(false); setSelectedUser(null); }} 
        user={selectedUser} 
        onSave={handleSaveUser} 
      />

      {/* 2. Modal de Confirmación de Borrado */}
      <ConfirmModal 
        isOpen={confirmData.isOpen} 
        title="Revocar Acceso" 
        message="¿Está seguro de eliminar este usuario? Se perderán sus credenciales." 
        confirmText="ELIMINAR" 
        onClose={() => setConfirmData({ isOpen: false, id: null })} 
        onConfirm={handleConfirmDelete} 
      />

      {/* 3. Modal de Estado (Éxito/Error) */}
      <StatusModal 
        isOpen={status.isOpen}
        title={status.title}
        message={status.message}
        type={status.type}
        onClose={() => setStatus({ ...status, isOpen: false })}
      />

    </div>
  );
};

export default AdminUsers;