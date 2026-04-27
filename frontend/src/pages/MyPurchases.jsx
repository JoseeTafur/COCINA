import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/MyPurchases.css';

const MyPurchases = () => {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const API_URL = "http://localhost:3000";

  useEffect(() => {
    const fetchMyPurchases = async () => {
      const user = JSON.parse(localStorage.getItem('user'));
      
      if (user && user._id) {
        try {
          const res = await axios.get(`${API_URL}/api/orders/user/${user._id}`);
          setPurchases(res.data);
        } catch (err) {
          console.error("Error al cargar compras:", err);
        } finally {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    };

    fetchMyPurchases();
  }, []);

  if (loading) {
    return (
      <div className="mp-loader-container">
        <div className="mp-loader"></div>
        <p>Consultando bitácora de pedidos...</p>
      </div>
    );
  }

  return (
    <div className="mp-root animate-fade-in">
      <div className="mp-container">
        {/* HEADER DE SECCIÓN */}
        <header className="mp-header">
          <div className="mp-header-text">
            <h1>🛍️ MIS COMPRAS</h1>
            <p>Trazabilidad total de tus pedidos y equipamiento adquirido en KitchenPro.</p>
          </div>
          <div className="mp-header-stats">
            <div className="mp-stat-box">
              <span>{purchases.length}</span>
              <label>Pedidos</label>
            </div>
          </div>
        </header>

        {/* TABLA DE ÓRDENES */}
        <div className="mp-card">
          {purchases.length === 0 ? (
            <div className="mp-empty">
              <span className="mp-empty-icon">🍽️</span>
              <h3>Aún no hay pedidos</h3>
              <p>Tu historial de compras aparecerá aquí una vez que realices tu primer pedido.</p>
              <a href="/productos" className="mp-btn-shop">IR A LA TIENDA</a>
            </div>
          ) : (
            <div className="mp-table-wrapper">
              <table className="mp-table">
                <thead>
                  <tr>
                    <th>FOLIO / ID</th>
                    <th>FECHA DE REGISTRO</th>
                    <th>INVERSIÓN TOTAL</th>
                    <th>ESTADO</th>
                    <th className="txt-center">DOCUMENTO</th>
                  </tr>
                </thead>
                <tbody>
                  {purchases.map((order) => {
                    const statusKey = order.status?.toLowerCase().replace(/\s+/g, '-');
                    return (
                      <tr key={order._id} className="mp-row">
                        <td className="col-id">
                          <code>#{order._id.substring(18).toUpperCase()}</code>
                        </td>
                        <td className="col-date">
                          {new Date(order.createdAt).toLocaleDateString('es-PE', {
                            day: '2-digit',
                            month: 'long',
                            year: 'numeric'
                          })}
                        </td>
                        <td className="col-amount">
                          <strong>S/ {order.montos?.totalAmount?.toFixed(2)}</strong>
                        </td>
                        <td className="col-status">
                          <span className={`mp-badge ${statusKey}`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="col-action txt-center">
                          {order.comprobante?.pdfUrl ? (
                            <a 
                              href={order.comprobante.pdfUrl} 
                              target="_blank" 
                              rel="noreferrer" 
                              className="mp-btn-pdf"
                            >
                              📄 DESCARGAR PDF
                            </a>
                          ) : (
                            <span className="mp-pending-doc">En proceso...</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyPurchases;