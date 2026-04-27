import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import '../styles/AdminReceipts.css';

// Configuración de estados con semántica fiscal
const STATUS_CONFIG = {
  'Canjeado':  { label: 'Sincronizado', cls: 'st-accepted' },
  'Pendiente': { label: 'Pendiente',    cls: 'st-pending'  },
  'Anulado':   { label: 'Anulado',      cls: 'st-void'     },
  'Emitido':   { label: 'Procesado',    cls: 'st-issued'   },
};

const AdminReceipts = () => {
  const [invoices, setInvoices] = useState([]);
  const [filter, setFilter] = useState('');
  const [statusFilter, setStatus] = useState('Todos');
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const res = await api.get('/invoices');
      setInvoices(res.data);
    } catch (err) {
      console.error('Error al consultar MySQL:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchInvoices(); }, []);

  const filtered = invoices.filter(inv => {
    const q = filter.toLowerCase();
    const matchText = 
      inv.codigo_unico?.toLowerCase().includes(q) || 
      inv.cliente_nombre?.toLowerCase().includes(q) ||
      inv.cliente_documento?.includes(q);
    const matchStatus = statusFilter === 'Todos' || inv.situacion === statusFilter;
    return matchText && matchStatus;
  });

  const currentInvoices = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const totalPages = Math.ceil(filtered.length / itemsPerPage);

  // Métricas rápidas
  const stats = {
    total: invoices.length,
    sync: invoices.filter(i => i.situacion === 'Canjeado').length,
    void: invoices.filter(i => i.situacion === 'Anulado').length
  };

  return (
    <div className="ar-root">
      {/* CABECERA DE AUDITORÍA */}
      <header className="ar-header">
        <div className="ar-header-title">
          <h1>📑 COMPROBANTES</h1>
          <div className="ar-quick-stats">
            <div className="stat-p">Registros: <b>{stats.total}</b></div>
            <div className="stat-p gold">Sincronizados: <b>{stats.sync}</b></div>
            <div className="stat-p danger">Anulados: <b>{stats.void}</b></div>
          </div>
        </div>
        <button 
          className={`ar-btn-sync ${loading ? 'is-spinning' : ''}`} 
          onClick={fetchInvoices} 
          disabled={loading}
        >
          {loading ? 'SINCRONIZANDO...' : 'REFRESCAR SERVIDOR'}
        </button>
      </header>

      {/* TOOLBAR TÉCNICO */}
      <div className="ar-toolbar">
        <div className="ar-search-box">
          <input 
            type="text" 
            placeholder="Buscar por folio, cliente o DNI..." 
            value={filter} 
            onChange={e => { setFilter(e.target.value); setCurrentPage(1); }} 
          />
        </div>

        <div className="ar-tabs-box">
          <span className="ar-tab-label">FILTRAR ESTADO:</span>
          <div className="ar-tab-group">
            {['Todos', 'Canjeado', 'Pendiente', 'Anulado'].map(s => (
              <button 
                key={s} 
                className={`ar-tab-btn ${statusFilter === s ? 'active' : ''}`} 
                onClick={() => { setStatus(s); setCurrentPage(1); }}
              >
                {s === 'Canjeado' ? 'Sincronizado' : s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* VIEWPORT DE DATOS */}
      <div className="ar-viewport">
        {loading ? (
          <div className="ar-loader">Accediendo al servidor relacional MySQL...</div>
        ) : (
          <div className="ar-table-container">
            <table className="ar-table">
              <thead>
                <tr>
                  <th>SERIE / FOLIO</th>
                  <th>RECEPTOR</th>
                  <th>FECHA EMISIÓN</th>
                  <th>ESTADO</th>
                  <th style={{ textAlign: 'center' }}>COMPROBANTES</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {currentInvoices.map(inv => {
                  const st = STATUS_CONFIG[inv.situacion] || { label: inv.situacion, cls: '' };
                  const isOpen = expandedId === inv.id;
                  return (
                    <React.Fragment key={inv.id}>
                      <tr className={`ar-row ${isOpen ? 'active' : ''}`}>
                        <td className="ar-td-folio"><code>{inv.codigo_unico}</code></td>
                        <td className="ar-td-client">
                          <div className="client-info">
                            <strong>{inv.cliente_nombre}</strong>
                            <small>{inv.cliente_documento}</small>
                          </div>
                        </td>
                        <td className="ar-td-date">
                          {new Date(inv.fecha).toLocaleDateString('es-PE')}
                        </td>
                        <td className="ar-td-status">
                          <span className={`ar-pill ${st.cls}`}>{st.label}</span>
                        </td>
                        <td className="ar-td-docs">
                          <div className="ar-doc-links">
                            {inv.pdf_a4 && <a href={inv.pdf_a4} target="_blank" rel="noreferrer" className="doc-btn pdf">PDF</a>}
                            {inv.pdf_ticket && <a href={inv.pdf_ticket} target="_blank" rel="noreferrer" className="doc-btn ticket">TICKET</a>}
                            {inv.xml_firmado && <a href={inv.xml_firmado} target="_blank" rel="noreferrer" className="doc-btn xml">XML</a>}
                          </div>
                        </td>
                        <td className="ar-td-action">
                          <button className={`ar-expand-btn ${isOpen ? 'open' : ''}`} onClick={() => setExpandedId(isOpen ? null : inv.id)}>
                            ▼
                          </button>
                        </td>
                      </tr>

                      {isOpen && (
                        <tr className="ar-expansion">
                          <td colSpan="6">
                            <div className="ar-expansion-content animate-fade">
                              <div className="exp-grid">
                                <div className="exp-item">
                                  <h4>📍 Datos de Facturación</h4>
                                  <p><b>Dirección:</b> {inv.cliente_direccion || 'No registrada'}</p>
                                  <p><b>Medio de Pago:</b> {inv.medio_pago}</p>
                                </div>
                                <div className="exp-item">
                                  <h4>🔑 Trazabilidad de Bases de Datos</h4>
                                  <p><b>MySQL ID:</b> <code>{inv.id}</code></p>
                                  <p><b>MongoDB Link:</b> <code>{inv.orden_id_mongo}</code></p>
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

      {/* PAGINACIÓN */}
      {totalPages > 1 && (
        <footer className="ar-pagination">
          <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>← Anterior</button>
          <span className="ar-page-info">Registro {currentPage} de {totalPages}</span>
          <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}>Siguiente →</button>
        </footer>
      )}
    </div>
  );
};

export default AdminReceipts;