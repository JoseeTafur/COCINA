import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/MyPurchases.css';

const MyPurchases = () => {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const API_URL = "http://localhost:3000";

  useEffect(() => {
    const fetchMyPurchases = async () => {
      // 1. Obtenemos el usuario del localStorage
      const user = JSON.parse(localStorage.getItem('user'));
      
      if (user && user._id) {
        try {
          // 2. Consultamos solo las órdenes de este ID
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

  if (loading) return <div className="loading">Cargando tus pedidos...</div>;

  return (
    <div className="purchases-page">
      <div className="purchases-container">
        <header className="purchases-header">
          <h2>🛍️ Mis Compras</h2>
          <p>Gestiona y rastrea tus pedidos recientes.</p>
        </header>

        <div className="table-wrapper">
          {purchases.length === 0 ? (
            <div className="no-purchases">Aún no has realizado compras.</div>
          ) : (
            <table className="purchases-table">
              <thead>
                <tr>
                  <th>ID Pedido</th>
                  <th>Fecha</th>
                  <th>Total</th>
                  <th>Estado</th>
                  <th>Comprobante</th>
                </tr>
              </thead>
              <tbody>
  {purchases.map((order) => (
    <tr key={order._id}>
      <td>#ORD-{order._id.substring(18)}</td>
      <td>{new Date(order.createdAt).toLocaleDateString()}</td>
      <td>S/ {order.montos?.totalAmount?.toFixed(2)}</td>
      <td>
        <span className={`status-pill ${order.status?.toLowerCase().replace(' ', '-')}`}>
          {order.status}
        </span>
      </td>
      <td>
        {order.comprobante?.pdfUrl ? (
          <a href={order.comprobante.pdfUrl} target="_blank" rel="noreferrer" className="btn-pdf">
            📄 Ver PDF
          </a>
        ) : (
          <span className="no-doc">Pendiente</span>
        )}
      </td>
    </tr>
  ))}
</tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyPurchases;