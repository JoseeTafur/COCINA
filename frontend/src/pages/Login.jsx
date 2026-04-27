import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import '../styles/Auth.css';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) navigate('/');
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await api.post('/auth/login', formData);

      // Persistencia de datos
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data));
      localStorage.setItem('userRole', response.data.role);

      // Redirección inteligente
      if (response.data.role === 'ADMIN') {
        navigate('/admin');
      } else {
        navigate('/');
      }

      window.location.reload();

    } catch (error) {
      alert('Credenciales incorrectas: ' + (error.response?.data?.message || 'Error de servidor'));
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
          <span className="auth-subtitle">EQUIPAMIENTO GASTRONÓMICO</span>
        </header>

        <main className="auth-main">
          <h2>INICIAR SESIÓN</h2>
          <p>Bienvenido de nuevo al centro de control profesional.</p>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-group">
              <label>CORREO ELECTRÓNICO</label>
              <input
                type="email"
                required
                placeholder="ejemplo@gmail.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>

            <div className="auth-group">
              <label>CONTRASEÑA</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            </div>

            <button type="submit" className="auth-btn-primary" disabled={loading}>
              {loading ? 'VALIDANDO CREDENCIALES...' : 'ACCEDER AL PANEL'}
            </button>
          </form>
        </main>

        <footer className="auth-footer">
          <span>¿Aún no tienes cuenta?</span>
          <Link to="/register" className="auth-link-register">REGÍSTRATE AQUÍ</Link>
        </footer>
      </div>
    </div>
  );
};

export default Login;