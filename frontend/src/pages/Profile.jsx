import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import defaultAvatar from '../assets/default-user.png';
import '../styles/Profile.css';

const Profile = () => {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));
  const [isEditing, setIsEditing] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [formData, setFormData] = useState({
    fullname: user?.fullname || '',
    password: ''
  });

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const data = new FormData();
      data.append('fullname', formData.fullname);
      if (formData.password) data.append('password', formData.password);
      if (selectedFile) data.append('image', selectedFile);

      const response = await api.put('/users/profile', data, {
        headers: { 
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}` 
        }
      });

      const updatedData = { ...response.data, token: token }; 
      localStorage.setItem('user', JSON.stringify(updatedData));
      setUser(updatedData);
      setIsEditing(false);
      alert("✅ ¡Perfil actualizado!");
      window.location.reload(); 
    } catch (error) {
      alert("❌ Error al actualizar");
    }
  };

  return (
    <div className="pf-root">
      <div className="pf-container animate-fade-in">
        
        {/* SIDEBAR DE IDENTIDAD */}
        <aside className="pf-sidebar">
          <div className="pf-avatar-wrapper">
            <img 
              src={
                preview 
                  ? preview 
                  : user.profilePic 
                    ? (user.profilePic.startsWith('http') ? user.profilePic : `http://localhost:3000${user.profilePic}`)
                    : defaultAvatar
              } 
              className="pf-avatar-img"
              alt="avatar" 
              onError={(e) => { e.target.onerror = null; e.target.src = defaultAvatar; }}
            />
            {isEditing && (
              <label className="pf-upload-overlay">
                <span>📷 CAMBIAR</span>
                <input type="file" hidden onChange={handleFileChange} accept="image/*" />
              </label>
            )}
          </div>
          <div className="pf-sidebar-info">
            <h2>{user.fullname}</h2>
            <span className="pf-role-tag">{user.role}</span>
          </div>
        </aside>

        {/* CONTENIDO PRINCIPAL: FORMULARIO */}
        <main className="pf-main">
          <div className="pf-card">
            <header className="pf-card-header">
              <h3>👤 CONFIGURACIÓN DE PERFIL</h3>
              <p>Gestiona tu información personal y credenciales de acceso.</p>
            </header>

            <form className="pf-form" onSubmit={handleSave}>
              <div className="pf-grid">
                <div className="pf-input-group">
                  <label>Nombre Completo</label>
                  <input 
                    type="text" 
                    disabled={!isEditing}
                    value={formData.fullname}
                    onChange={(e) => setFormData({...formData, fullname: e.target.value})}
                    placeholder="Tu nombre completo"
                  />
                </div>

                <div className="pf-input-group">
                  <label>Correo Electrónico (No editable)</label>
                  <input type="email" value={user.email} disabled className="pf-input-readonly" />
                </div>

                <div className="pf-input-group">
                  <label>Contraseña</label>
                  <input 
                    type="password" 
                    disabled={!isEditing}
                    placeholder={isEditing ? "Escribe nueva contraseña" : "••••••••"}
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                  />
                  {isEditing && <small className="pf-hint">Deja en blanco para mantener la actual.</small>}
                </div>

                <div className="pf-input-group">
                   <label>Foto de Perfil</label>
                   <div className="pf-file-custom">
                      <input 
                        type="file" 
                        id="file-upload" 
                        hidden 
                        disabled={!isEditing}
                        onChange={handleFileChange} 
                        accept="image/*" 
                      />
                      <label htmlFor="file-upload" className={`pf-file-label ${!isEditing ? 'disabled' : ''}`}>
                        {selectedFile ? `📁 ${selectedFile.name.substring(0,20)}...` : '📁 SELECCIONAR IMAGEN'}
                      </label>
                   </div>
                </div>
              </div>

              <div className="pf-actions">
                {isEditing ? (
                  <>
                    <button type="button" className="pf-btn-cancel" onClick={() => {setIsEditing(false); setPreview(null);}}>
                      CANCELAR
                    </button>
                    <button type="submit" className="pf-btn-save">
                      GUARDAR CAMBIOS
                    </button>
                  </>
                ) : (
                  <button type="button" className="pf-btn-edit" onClick={() => setIsEditing(true)}>
                    ⚙️ EDITAR MIS DATOS
                  </button>
                )}
              </div>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Profile;