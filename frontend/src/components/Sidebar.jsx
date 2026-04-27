import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import '../styles/Sidebar.css';

const Sidebar = ({ isOpen }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <aside className={`sb-root ${isOpen ? 'open' : 'closed'}`}>
      {/* BOTÓN VOLVER A LA TIENDA */}
      <div className="sb-store-link">
        <button onClick={() => navigate('/')} className="btn-back-store">
          <span className="icon">🛒</span> 
          <span className="text">Volver a la Tienda</span>
        </button>
      </div>

      <div className="sb-branding">
        <div className="sb-logo">🍳</div>
        <div className="sb-titles">
          <h2>culinaria STORE</h2>
          <small>PANEL DE CONTROL</small>
        </div>
      </div>

      <nav className="sb-nav">
        <p className="sb-section-label">OPERACIONES</p>
        <NavLink to="/admin/productos" className={({isActive}) => isActive ? 'sb-link active' : 'sb-link'}>
          <span className="sb-icon">📦</span> <span className="link-text">Catálogo</span>
        </NavLink>
        <NavLink to="/admin/ventas" className={({isActive}) => isActive ? 'sb-link active' : 'sb-link'}>
          <span className="sb-icon">💰</span> <span className="link-text">Ventas Directas</span>
        </NavLink>

        <p className="sb-section-label">ADMINISTRACIÓN</p>
        <NavLink to="/admin/usuarios" className={({isActive}) => isActive ? 'sb-link active' : 'sb-link'}>
          <span className="sb-icon">👤</span> <span className="link-text">Personal</span>
        </NavLink>
        <NavLink to="/admin/comprobantes" className={({isActive}) => isActive ? 'sb-link active' : 'sb-link'}>
          <span className="sb-icon">📑</span> <span className="link-text">Comprobantes</span>
        </NavLink>
      </nav>

      <div className="sb-footer">
        <button className="sb-btn-logout" onClick={handleLogout}>
          CERRAR SESIÓN
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;