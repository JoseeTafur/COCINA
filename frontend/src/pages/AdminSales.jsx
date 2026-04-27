import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import ManualSaleModal from '../components/ManualSaleModal';
import ConfirmModal from '../components/ConfirmModal';
import StatusModal from '../components/StatusModal';
import '../styles/AdminSales.css';

const STATUS_MAP = {
  'Canjeado':   { label: 'Facturado',   cls: 'st-accepted' },
  'Pendiente':  { label: 'En Espera',   cls: 'st-pending'  },
  'Anulado':    { label: 'Cancelado',   cls: 'st-void'     },
  'Emitido':    { label: 'Procesado',   cls: 'st-issued'   },
  'Completado': { label: 'Finalizado',  cls: 'st-accepted' },
};

const AdminSales = () => {
  const [sales, setSales] = useState([]); 
  const [filter, setFilter] = useState('');
  const [statusFilter, setStatus] = useState('Todos');
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Modales de feedback
  const [confirmData, setConfirmData] = useState({ isOpen: false, id: null });
  const [status, setStatusModal] = useState({ isOpen: false, title: '', message: '', type: 'success' });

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

  const requestCanjear = (id) => {
    setConfirmData({ isOpen: true, id: id });
  };

  const handleConfirmCanjear = async () => {
    setConfirmData({ ...confirmData, isOpen: false });
    try {
      const res = await api.post(`/orders/canjear/${confirmData.id}`);
      if (res.data.success) {
        setStatusModal({
          isOpen: true,
          title: '¡Vínculo Exitoso!',
          message: 'La transacción ha sido sincronizada con MySQL y SUNAT correctamente.',
          type: 'success'
        });
        fetchSales();
      }
    } catch (err) {
      setStatusModal({
        isOpen: true,
        title: 'Error Fiscal',
        message: 'No se pudo procesar el comprobante: ' + (err.response?.data?.message || err.message),
        type: 'error'
      });
    }
  };

  const filtered = sales.filter(sale => {
    const m = (sale.metodoPago || "").toLowerCase();
    // Filtramos solo ventas presenciales (efectivo/yape manual)
    const esManual = m === 'contado' || m === 'efectivo' || m === 'yape';
    if (!esManual) return false; 

    const q = filter.toLowerCase();
    const matchText = (sale.cliente?.nombreCompleto || "").toLowerCase().includes(q) ||
                     (sale.cliente?.numeroDocumento || "").includes(q);
    const matchStatus = statusFilter === 'Todos' || sale.status === statusFilter;
    return matchText && matchStatus;
  });

  return (
    <div className="as-root">
      {/* CABECERA CON MÉTRICAS */}
      <header className="as-header">
        <div className="as-header-title">
          <h1>📑 CONTROL DE VENTAS PRESENCIALES</h1>
          <div className="as-quick-stats">
            <div className="stat-p">Ventas Hoy: <b>{filtered.length}</b></div>
            <div className="stat-p gold">Pendientes: <b>{filtered.filter(s => s.status === 'Pendiente').length}</b></div>
          </div>
        </div>
        <button className="as-btn-add" onClick={() => setIsModalOpen(true)}>
          + REGISTRAR ORDEN MANUAL
        </button>
      </header>

      {/* TOOLBAR TÉCNICO */}
      <div className="as-toolbar">
        <div className="as-search-box">
          <input 
            type="text" 
            placeholder="Buscar por cliente, DNI o RUC..." 
            value={filter}
            onChange={e => setFilter(e.target.value)}
          />
        </div>

        <div className="as-tabs-box">
          <span className="as-tab-label">FILTRAR:</span>
          <div className="as-tab-group">
            {['Todos', 'Pendiente', 'Canjeado'].map(s => (
              <button 
                key={s} 
                className={`as-tab-btn ${statusFilter === s ? 'active' : ''}`} 
                onClick={() => setStatus(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* VIEWPORT DE ÓRDENES */}
      <div className="as-viewport">
        {loading ? (
          <div className="as-loader">Consultando órdenes manuales...</div>
        ) : (
          <div className="as-table-container">
            <table className="as-table">
              <thead>
                <tr>
                  <th>TICKET / DOC</th>
                  <th>CLIENTE</th>
                  <th>TOTAL</th>
                  <th>ESTADO</th>
                  <th style={{ textAlign: 'center' }}>ACCIÓN FISCAL</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(sale => {
                  const st = STATUS_MAP[sale.status] || { label: sale.status, cls: '' };
                  const isOpen = expandedId === sale._id;
                  return (
                    <React.Fragment key={sale._id}>
                      <tr className={`as-row ${isOpen ? 'active' : ''}`}>
                        <td className="as-td-folio">
                          <code>{sale.status === 'Pendiente' ? `TK-${sale._id.slice(-4).toUpperCase()}` : sale.comprobante?.codigo}</code>
                        </td>
                        <td className="as-td-client">
                          <div className="client-info">
                            <strong>{sale.cliente?.nombreCompleto}</strong>
                            <small>{sale.cliente?.numeroDocumento}</small>
                          </div>
                        </td>
                        <td className="as-td-total">
                          <strong>S/ {sale.montos?.totalAmount?.toFixed(2)}</strong>
                        </td>
                        <td className="as-td-status">
                          <span className={`as-pill ${st.cls}`}>{st.label}</span>
                        </td>
                        <td className="as-td-action">
                          {sale.status === 'Pendiente' ? (
                            <button className="as-btn-canjear" onClick={() => requestCanjear(sale._id)}>⚡ FACTURAR</button>
                          ) : (
                            <div className="as-doc-links">
                              <a href={sale.comprobante?.links?.['pdf-a4']} target="_blank" rel="noreferrer" className="doc-btn pdf">PDF</a>
                              <a 
        href={sale.comprobante?.ticketUrl} 
        target="_blank" 
        rel="noreferrer" 
        className="doc-btn ticket"
      >
        TICKET
      </a>
                              <a href={sale.comprobante?.links?.['xml-firmado']} target="_blank" rel="noreferrer" className="doc-btn xml">XML</a>
                            </div>
                          )}
                        </td>
                        <td className="as-td-expand">
                          <button className={`as-expand-btn ${isOpen ? 'open' : ''}`} onClick={() => setExpandedId(isOpen ? null : sale._id)}>
                            ▼
                          </button>
                        </td>
                      </tr>

                      {isOpen && (
                        <tr className="as-expansion">
                          <td colSpan="6">
                            <div className="as-expansion-content animate-fade">
                              <div className="exp-grid">
                                <div className="exp-item">
                                  <h4>🛒 Detalle del Equipamiento</h4>
                                  <ul className="item-list">
                                    {sale.items?.map((it, i) => (
                                      <li key={i}><span>{it.cantidad}x</span> {it.nombre}</li>
                                    ))}
                                  </ul>
                                </div>
                                <div className="exp-item">
                                  <h4>💰 Desglose Económico</h4>
                                  <p>Subtotal: <b>S/ {sale.montos?.subtotal?.toFixed(2)}</b></p>
                                  <p>IGV (18%): <b>S/ {sale.montos?.igv?.toFixed(2)}</b></p>
                                  <p>Método: <span className="method-tag">{sale.metodoPago}</span></p>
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
        )}
      </div>

      {/* MODALES REUTILIZABLES */}
      <ManualSaleModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSuccess={fetchSales} />
      
      <ConfirmModal 
        isOpen={confirmData.isOpen}
        title="Emitir Comprobante"
        message="¿Desea generar el comprobante fiscal SUNAT para esta venta presencial? Esta acción se registrará en MySQL."
        confirmText="SÍ, FACTURAR"
        onClose={() => setConfirmData({ isOpen: false, id: null })}
        onConfirm={handleConfirmCanjear}
        type="info"
      />

      <StatusModal 
        isOpen={status.isOpen}
        title={status.title}
        message={status.message}
        type={status.type}
        onClose={() => setStatusModal({ ...status, isOpen: false })}
      />
    </div>
  );
};

export default AdminSales;