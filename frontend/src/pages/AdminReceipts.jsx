import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import '../styles/AdminReceipts.css';

const STATUS_CONFIG = {
  'Canjeado':  { label: 'Aceptado', cls: 'st-accepted' },
  'Pendiente': { label: 'Pendiente',      cls: 'st-pending'  },
  'Anulado':   { label: 'Anulado',        cls: 'st-void'     },
  'Emitido':   { label: 'Procesado',      cls: 'st-issued'   },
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

  return (
    <div className="kitchen-audit-view">
      <header className="audit-header">
        <div className="header-info">
          <h1>📑 Auditoría Fiscal</h1>
          <p>Control de registros legales en servidor MySQL</p>
        </div>
        <button 
          className={`btn-sync-circular ${loading ? 'is-spinning' : ''}`} 
          onClick={fetchInvoices} 
          disabled={loading}
        >
          <span className="sync-icon">↻</span>
        </button>
      </header>

      {/* MÉTRICAS RÁPIDAS */}
      <div className="audit-stats-grid">
        <div className="a-stat-card">
          <strong>{invoices.length}</strong>
          <span>Total Registros</span>
        </div>
        <div className="a-stat-card ok">
          <strong>{invoices.filter(i => i.situacion === 'Canjeado').length}</strong>
          <span>Sincronizados</span>
        </div>
      </div>

      <div className="audit-toolbar">
        <div className="search-bar-kitchen">
          <input 
            type="text" 
            placeholder="Buscar por folio, cliente o DNI..." 
            value={filter} 
            onChange={e => { setFilter(e.target.value); setCurrentPage(1); }} 
          />
        </div>
        <div className="status-tabs">
          {['Todos', 'Canjeado', 'Pendiente', 'Anulado'].map(s => (
            <button 
              key={s} 
              className={`tab-btn ${statusFilter === s ? 'active' : ''}`} 
              onClick={() => { setStatus(s); setCurrentPage(1); }}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="audit-table-wrapper">
        {loading ? (
          <div className="audit-loader">Accediendo a la base de datos relacional...</div>
        ) : (
          <table className="kitchen-table-pro">
            <thead>
              <tr>
                <th style={{ width: '15%' }}>Serie / Folio</th>
                <th style={{ width: '25%' }}>Receptor</th>
                <th style={{ width: '15%' }}>Fecha</th>
                <th style={{ width: '15%' }}>Estado</th>
                <th style={{ width: '25%', textAlign: 'center' }}>Documentos Electrónicos</th>
                <th style={{ width: '5%' }}></th>
              </tr>
            </thead>
            <tbody>
              {currentInvoices.map(inv => {
                const st = STATUS_CONFIG[inv.situacion] || { label: inv.situacion, cls: '' };
                const isOpen = expandedId === inv.id;
                return (
                  <React.Fragment key={inv.id}>
                    <tr className={`audit-row ${isOpen ? 'active' : ''}`}>
                      <td className="td-folio"><code>{inv.codigo_unico}</code></td>
                      <td className="td-client">
                        <div className="client-box">
                          <span className="c-name">{inv.cliente_nombre}</span>
                          <span className="c-doc">{inv.cliente_documento}</span>
                        </div>
                      </td>
                      <td className="td-date">
                        {new Date(inv.fecha).toLocaleDateString('es-PE')}
                      </td>
                      <td className="td-status">
                        <span className={`pill-status ${st.cls}`}>{st.label}</span>
                      </td>
                      <td className="td-docs">
                        <div className="doc-btn-group">
                          {inv.pdf_a4 && <a href={inv.pdf_a4} target="_blank" rel="noreferrer" className="doc-link l-pdf">PDF</a>}
                          {inv.pdf_ticket && <a href={inv.pdf_ticket} target="_blank" rel="noreferrer" className="doc-link l-ticket">Ticket</a>}
                          {inv.xml_firmado && <a href={inv.xml_firmado} target="_blank" rel="noreferrer" className="doc-link l-xml">XML</a>}
                        </div>
                      </td>
                      <td className="td-action">
                        <button className="expand-trigger" onClick={() => setExpandedId(isOpen ? null : inv.id)}>
                          {isOpen ? '▲' : '▼'}
                        </button>
                      </td>
                    </tr>

                    {isOpen && (
                      <tr className="expansion-row">
                        <td colSpan="6">
                          <div className="expansion-inner">
                            <div className="exp-grid">
                              <div className="exp-col">
                                <h5>📍 Localización Fiscal</h5>
                                <p><strong>Dirección:</strong> {inv.cliente_direccion || 'No especificada'}</p>
                                <p><strong>Medio de Pago:</strong> {inv.medio_pago}</p>
                              </div>
                              <div className="exp-col">
                                <h5>🔑 Trazabilidad</h5>
                                <p><strong>ID Interno:</strong> <code>{inv.id}</code></p>
                                <p><strong>ID MongoDB:</strong> <code>{inv.orden_id_mongo}</code></p>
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
        )}
      </div>

      {totalPages > 1 && (
        <div className="audit-pagination">
          <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>Anterior</button>
          <span className="page-info">Página {currentPage} de {totalPages}</span>
          <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}>Siguiente</button>
        </div>
      )}
    </div>
  );
};

export default AdminReceipts;