import React, { useState, useEffect } from 'react';
import '../styles/UserModal.css';

const UserModal = ({ isOpen, onClose, user, onSave }) => {
  const [formData, setFormData] = useState({ 
    fullname: '', 
    email: '', 
    password: '', 
    role: 'CLIENTE' 
  });

  useEffect(() => {
    if (user) {
      setFormData({ 
        fullname: user.fullname || '', 
        email: user.email || '', 
        password: '', 
        role: user.role || 'CLIENTE' 
      });
    } else {
      setFormData({ fullname: '', email: '', password: '', role: 'CLIENTE' });
    }
  }, [user, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="um-overlay">
      <div className="um-modal-card animate-slide-up">
        <header className="um-modal-header">
          <div className="header-title">
            <span className="header-icon">{user ? '👤' : '➕'}</span>
            <div>
              <h2>{user ? 'Modificar Credenciales' : 'Alta de Nuevo Usuario'}</h2>
              <p>Gestión de accesos y nivel de autoridad en el sistema</p>
            </div>
          </div>
          <button className="um-close-x" onClick={onClose}>&times;</button>
        </header>

        <form onSubmit={handleSubmit} className="um-main-form">
          <div className="um-form-grid">
            
            {/* COLUMNA IZQUIERDA: IDENTIDAD */}
            <div className="um-col-data">
              <div className="um-field">
                <label>Nombre y Apellidos Completos</label>
                <input 
                  type="text" 
                  name="fullname"
                  value={formData.fullname} 
                  onChange={handleChange} 
                  required 
                  placeholder="Ingrese el nombre.." 
                />
              </div>

              <div className="um-field">
                <label>Correo Electrónico de Contacto</label>
                <input 
                  type="email" 
                  name="email"
                  value={formData.email} 
                  onChange={handleChange} 
                  required 
                  placeholder="correo@ejemplo.com" 
                />
              </div>

              <div className="um-field-row">
                <div className="um-field">
                  <label>Nivel de Autoridad</label>
                  <select name="role" value={formData.role} onChange={handleChange} required>
                    <option value="CLIENTE">CLIENTE</option>
                    <option value="ADMIN">ADMINISTRADOR</option>
                  </select>
                </div>
              </div>
            </div>

            {/* COLUMNA DERECHA: SEGURIDAD / PERFIL */}
            <div className="um-col-security">
              <div className="um-security-box">
                <label>Seguridad de la Cuenta</label>
                <div className="security-info">
                  {!user ? (
                    <div className="um-field">
                      <p className="security-note">Asigne una contraseña temporal para el primer ingreso.</p>
                      <input 
                        type="password" 
                        name="password"
                        value={formData.password} 
                        onChange={handleChange} 
                        required 
                        placeholder="Contraseña inicial" 
                      />
                    </div>
                  ) : (
                    <div className="security-alert-box">
                      <span>⚠️</span>
                      <p>Para cambiar la contraseña de un usuario existente, utilice el panel de reset por seguridad.</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="um-info-footer">

              </div>
            </div>
          </div>

          <footer className="um-modal-footer">
            <button type="button" className="um-btn-secondary" onClick={onClose}>Cancelar</button>
            <button type="submit" className="um-btn-primary">
              {user ? 'Guardar Cambios' : 'Confirmar Registro'}
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
};

export default UserModal;