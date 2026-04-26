import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import '../styles/Sidebar.css';

const Sidebar = () => {
  const location = useLocation();

  const isActive = (path) => location.pathname === path ? 'active-link' : '';

  return (
    <aside className="kitchen-sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">🍳</div>
        <div className="brand-text">
          KITCHEN<span>PRO</span>
          <small>v2.0 ERP</small>
        </div>
      </div>

      <nav className="sidebar-menu">
        <p className="menu-group-label">ALMACÉN Y SUMINISTROS</p>
        
        <Link to="/admin/productos" className={`menu-link ${isActive('/admin/productos')}`}>
          <span className="menu-icon">🔪</span> Catálogo Técnico
        </Link>

        <Link to="/admin/usuarios" className={`menu-link ${isActive('/admin/usuarios')}`}>
          <span className="menu-icon">👨‍🍳</span> Personal / Clientes
        </Link>

        <p className="menu-group-label" style={{ marginTop: '20px' }}>AUDITORÍA LEGAL (SQL)</p>

        <Link to="/admin/comprobantes" className={`menu-link ${isActive('/admin/comprobantes')}`}>
          <span className="menu-icon">📑</span> Libro de Facturas
        </Link>

        <Link to="/admin/ventas" className={`menu-link ${isActive('/admin/ventas')}`}>
          <span className="menu-icon">💰</span> Reporte de Ventas
        </Link>

        <p className="menu-group-label" style={{ marginTop: '20px' }}>ACCESOS</p>
        
        <Link to="/" className="menu-link store-link">
          <span className="menu-icon">🏬</span> Ir al Front-End
        </Link>
      </nav>

      <div className="sidebar-bottom">
        <div className="user-badge">
          <div className="avatar">AD</div>
          <div className="user-info">
            <span>Administrador</span>
            <small>Sede Chiclayo</small>
          </div>
        </div>
        <button 
          onClick={() => { localStorage.clear(); window.location.href='/login'; }} 
          className="logout-action"
        >
          Finalizar Turno
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;