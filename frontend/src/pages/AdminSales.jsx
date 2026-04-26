import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import '../styles/AdminSales.css';
import ManualSaleModal from '../components/ManualSaleModal';

const STATUS_MAP = {
  'Canjeado':   { label: 'Facturado',   cls: 'sale-done' },
  'Pendiente':  { label: 'En Espera',   cls: 'sale-wait' },
  'Anulado':    { label: 'Cancelado',   cls: 'sale-void' },
  'Emitido':    { label: 'Despachado',  cls: 'sale-send' },
  'Completado': { label: 'Finalizado',  cls: 'sale-done' },
};

const AdminSales = () => {
  const [sales, setSales] = useState([]); 
  const [filter, setFilter] = useState('');
  const [statusFilter, setStatus] = useState('Todos');
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchSales = async () => {
    setLoading(true);
    try {
      const res = await api.get('/orders'); 
      setSales(res.data);
    } catch (err) {
      console.error('Error en carga de órdenes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchSales(); }, []);

  const handleCanjear = async (id) => {
    const confirmar = window.confirm("¿Emitir comprobante fiscal SUNAT para este despacho?");
    if (!confirmar) return;
    try {
      const res = await api.post(`/orders/canjear/${id}`);
      if (res.data.success) {
        alert("¡Transacción vinculada a MySQL y SUNAT con éxito!");
        fetchSales();
      }
    } catch (err) {
      alert("Falla en el proceso legal: " + (err.response?.data?.message || err.message));
    }
  };

  const filtered = sales.filter(sale => {
    const m = (sale.metodoPago || "").toLowerCase();
    const esEfectivo = m === 'contado' || m === 'efectivo';
    if (!esEfectivo) return false; 

    const q = filter.toLowerCase();
    const matchText = (sale.cliente?.nombreCompleto || "").toLowerCase().includes(q) ||
                     (sale.cliente?.numeroDocumento || "").includes(q);
    const matchStatus = statusFilter === 'Todos' || sale.status === statusFilter;
    return matchText && matchStatus;
  });

  return (
    <div className="kitchen-sales-container">
      <header className="kitchen-sales-header">
        <div className="header-branding">
          <h1>📑 Control de Despachos</h1>
          <p>Gestión de órdenes en salón y ventas directas KitchenPro.</p>
        </div>
        <div className="action-group">
          <button className="btn-new-sale" onClick={() => setIsModalOpen(true)}>
            + Registrar Orden Manual
          </button>
          
          <button 
          className={`btn-sync-circular ${loading ? 'is-spinning' : ''}`} 
          onClick={fetchSales}
          disabled={loading}
          title="Sincronizar con el servidor SQL"
        >
          <span className="sync-icon">↻</span>
        </button>
        </div>
      </header>

      <div className="kitchen-stats-bar">
        <div className="mini-stat"><span>{filtered.length}</span><label>Órdenes Hoy</label></div>
        <div className="mini-stat"><span>{filtered.filter(s => s.status === 'Pendiente').length}</span><label>Por Canjear</label></div>
      </div>

      <div className="kitchen-toolbar">
        <input 
          className="kitchen-search" 
          placeholder="Buscar por cliente o DNI/RUC..." 
          value={filter}
          onChange={e => setFilter(e.target.value)}
        />
        <div className="status-pills-row">
          {['Todos', 'Pendiente', 'Canjeado'].map(s => (
            <button key={s} className={`status-pill ${statusFilter === s ? 'active' : ''}`} onClick={() => setStatus(s)}>{s}</button>
          ))}
        </div>
      </div>

      <div className="kitchen-table-wrapper">
        <table className="kitchen-orders-table">
          <thead>
            <tr>
              <th>Ticket / Comprobante</th>
              <th>Solicitante</th>
              <th>Total</th>
              <th>Estado Operativo</th>
              <th className="txt-center">Acción Legal</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(sale => {
              const st = STATUS_MAP[sale.status] || { label: sale.status, cls: '' };
              const isOpen = expandedId === sale._id;
              return (
                <React.Fragment key={sale._id}>
                  <tr className={`order-row ${isOpen ? 'row-active' : ''}`}>
                    <td className="col-ticket">
                      <strong>{sale.status === 'Pendiente' ? `TK-${sale._id.slice(-4)}` : sale.comprobante?.codigo}</strong>
                    </td>
                    <td className="col-client-meta">
                      <strong>{sale.cliente?.nombreCompleto}</strong>
                      <small>{sale.cliente?.numeroDocumento}</small>
                    </td>
                    <td className="col-amount">S/ {sale.montos?.totalAmount?.toFixed(2)}</td>
                    <td><span className={`badge-kitchen ${st.cls}`}>{st.label}</span></td>
                    <td className="txt-center">
                      {sale.status === 'Pendiente' ? (
                        <button className="btn-canjear-sunat" onClick={() => handleCanjear(sale._id)}>⚡ FACTURAR</button>
                      ) : (
                        <div className="sunat-links">
                          <a href={sale.comprobante?.links?.['pdf-a4']} target="_blank" rel="noreferrer">PDF</a>
                          <a href={sale.comprobante?.links?.['xml-firmado']} target="_blank" rel="noreferrer">XML</a>
                        </div>
                      )}
                    </td>
                    <td>
                      <button className="btn-expand-kitchen" onClick={() => setExpandedId(isOpen ? null : sale._id)}>
                        {isOpen ? '▲' : '▼'}
                      </button>
                    </td>
                  </tr>
                  {isOpen && (
                    <tr className="order-detail-row">
                      <td colSpan="6">
                        <div className="kitchen-detail-box">
                          <div className="detail-grid">
                            <div className="grid-col">
                              <label>Equipamiento solicitado:</label>
                              <ul>
                                {sale.items?.map((it, i) => <li key={i}>{it.cantidad}x {it.nombre}</li>)}
                              </ul>
                            </div>
                            <div className="grid-col">
                              <label>Desglose de Montos:</label>
                              <p>Subtotal: S/ {sale.montos?.subtotal?.toFixed(2)}</p>
                              <p>IGV (18%): S/ {sale.montos?.igv?.toFixed(2)}</p>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      <ManualSaleModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSuccess={fetchSales} />
    </div>
  );
};

export default AdminSales;