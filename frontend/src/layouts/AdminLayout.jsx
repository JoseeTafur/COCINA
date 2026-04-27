import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import '../styles/AdminLayout.css';

const AdminLayout = () => {
  // Estado para controlar si el sidebar está expandido o contraído
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <div className={`admin-container ${isSidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
      
      {/* Botón Hamburguesa Estilizado */}
      <button className="admin-hamburger" onClick={toggleSidebar}>
        {isSidebarOpen ? '✕' : '☰'}
      </button>

      {/* Le pasamos el estado al Sidebar */}
      <Sidebar isOpen={isSidebarOpen} />

      <div className="admin-main">
        <header className="admin-header">
          <div className="header-content">
            <h2>Panel de Gestión Empresarial</h2>
            <small>culinaria STORE - Dashboard Administrativo</small>
          </div>
        </header>

        <main className="admin-content">
          {/* El Outlet renderiza tus tablas de productos, ventas, etc. */}
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;