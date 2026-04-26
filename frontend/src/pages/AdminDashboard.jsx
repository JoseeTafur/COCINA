import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import '../styles/AdminDashboard.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState({ products: 0, users: 0, lowStock: 0, invoices: 0 });
  const [systemStatus, setSystemStatus] = useState({ mysql: 'online', mongo: 'online', miapi: 'online' });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem('token');
        const config = { headers: { Authorization: `Bearer ${token}` } };

        const [prodRes, userRes, invRes] = await Promise.all([
          api.get('/products'), 
          api.get('/users', config),
          api.get('/invoices', config) // Nuestra nueva ruta de MySQL
        ]);

        const low = prodRes.data.filter(p => p.stock < 10).length; // Subimos el umbral para cocina
        
        setStats({ 
          products: prodRes.data.length, 
          users: userRes.data.length, 
          lowStock: low,
          invoices: invRes.data.length
        });
      } catch (err) { 
        console.error("Error en Dashboard:", err); 
      }
    };
    fetchDashboardData();
  }, []);

  return (
    <div className="kitchen-dashboard">
      <header className="kitchen-header">
        <div className="header-content">
          <h1>👨‍🍳 KitchenPro <span className="highlight">Command Center</span></h1>
          <p>Gestión de suministros y auditoría de facturación electrónica</p>
        </div>
        <div className="system-health">
          <div className={`status-pill ${systemStatus.mongo}`}>MongoDB</div>
          <div className={`status-pill ${systemStatus.mysql}`}>MySQL</div>
          <div className={`status-pill ${systemStatus.miapi}`}>SLA MiAPI</div>
        </div>
      </header>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon">🍳</div>
          <div className="kpi-data">
            <span className="kpi-label">Catálogo Menaje</span>
            <span className="kpi-value">{stats.products}</span>
          </div>
        </div>

        <div className={`kpi-card ${stats.lowStock > 0 ? 'critical' : ''}`}>
          <div className="kpi-icon">⚠️</div>
          <div className="kpi-data">
            <span className="kpi-label">Reposición Urgente</span>
            <span className="kpi-value">{stats.lowStock}</span>
          </div>
        </div>

        <div className="kpi-card highlight-card">
          <div className="kpi-icon">🧾</div>
          <div className="kpi-data">
            <span className="kpi-label">Facturas Emitidas (SQL)</span>
            <span className="kpi-value">{stats.invoices}</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon">👨‍👩‍👧‍👦</div>
          <div className="kpi-data">
            <span className="kpi-label">Clientes</span>
            <span className="kpi-value">{stats.users}</span>
          </div>
        </div>
      </div>

      <section className="dashboard-footer-info">
        <p><strong>SLA Prometido:</strong> 99.9% de disponibilidad en servicios de facturación.</p>
        <p><strong>KPI Clave:</strong> Tiempo medio de emisión de comprobantes (Promedio: 1.8s).</p>
      </section>
    </div>
  );
};

export default AdminDashboard;