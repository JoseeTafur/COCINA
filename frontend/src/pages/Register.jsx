import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import '../styles/Auth.css';

const Register = () => {
  const [formData, setFormData] = useState({ fullname: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/register', formData);
      alert('🚀 ¡Cuenta creada con éxito! Ahora inicia sesión.');
      navigate('/login');
    } catch (error) {
      alert('Error: ' + (error.response?.data?.message || 'Error al registrar'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-root animate-fade-in">
      <div className="auth-card">
        
        <header className="auth-header">
          <div className="auth-logo-space">🍳</div>
          <h1>Culinaria STORE</h1>
          <span className="auth-subtitle">REGISTRO DE NUEVA CUENTA</span>
        </header>

        <main className="auth-main">
          <h2>CREAR CUENTA</h2>
          <p>Únete a nuestra plataforma y gestiona tu equipamiento profesional.</p>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-group">
              <label>NOMBRE COMPLETO</label>
              <input
                type="text"
                required
                placeholder="Ej. Juan Pérez"
                value={formData.fullname}
                onChange={(e) => setFormData({ ...formData, fullname: e.target.value })}
              />
            </div>

            <div className="auth-group">
              <label>CORREO ELECTRÓNICO</label>
              <input
                type="email"
                required
                placeholder="tu@correo.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>

            <div className="auth-group">
              <label>CONTRASEÑA</label>
              <input
                type="password"
                required
                placeholder="Mínimo 8 caracteres"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            </div>

            <button type="submit" className="auth-btn-primary" disabled={loading}>
              {loading ? 'CREANDO CUENTA...' : 'REGISTRARME AHORA'}
            </button>
          </form>
        </main>

        <footer className="auth-footer">
          <span>¿Ya eres miembro?</span>
          <Link to="/login" className="auth-link-register">INICIA SESIÓN AQUÍ</Link>
        </footer>

      </div>
    </div>
  );
};

export default Register;