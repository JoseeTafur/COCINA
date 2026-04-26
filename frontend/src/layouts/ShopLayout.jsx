import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import '../styles/ShopLayout.css';

const ShopLayout = () => {
  return (
    <div className="shop-wrapper">
      <Navbar />
      
      <main className="shop-main">
        <Outlet />
      </main>

      {/* FOOTER PREMIUM - CULINARIA STORE */}
      <footer className="main-footer">
        <div className="container-centered footer-content">
          
          {/* Columna 1: Branding */}
          <div className="footer-column">
            <h2 className="footer-logo">CULINARIA.<span>STORE</span></h2>
            <p className="footer-tagline">
              Elevando el arte de la cocina profesional en casa. Selección exclusiva de utensilios diseñados para durar toda la vida.
            </p>
            <div className="payment-methods">
              <span title="Visa">💳</span>
              <span title="Mastercard">🎴</span>
              <span title="PayPal">🅿️</span>
            </div>
          </div>
          
          {/* Columna 2: Navegación */}
          <div className="footer-column">
            <h4>COLECCIONES</h4>
            <ul>
              <li><Link to="/productos?cat=Ollas">Baterías de Cocina</Link></li>
              <li><Link to="/productos?cat=Cuchillos">Cuchillería Pro</Link></li>
              <li><Link to="/productos?cat=Electro">Electrodomésticos</Link></li>
              <li><Link to="/productos?cat=Novedades">Nuevos Ingresos</Link></li>
            </ul>
          </div>

          {/* Columna 3: Soporte */}
          <div className="footer-column">
            <h4>AYUDA</h4>
            <ul>
              <li><Link to="/mis-compras">Seguimiento de Pedido</Link></li>
              <li><Link to="/perfil">Mi Cuenta</Link></li>
              <li><Link to="/faq">Preguntas Frecuentes</Link></li>
              <li><Link to="/garantia">Garantía de por vida</Link></li>
            </ul>
          </div>

          {/* Columna 4: Contacto */}
          <div className="footer-column">
            <h4>EXPERIENCIA</h4>
            <p>📍 Showroom: Chiclayo, Lambayeque</p>
            <p>📧 concierge@culinaria.pe</p>
            <p>📞 01 440 2026</p>
            <p style={{marginTop: '15px', fontSize: '0.7rem', opacity: 0.5}}>
              Suscríbete para recibir recetas y preventas exclusivas.
            </p>
          </div>

        </div>

        <div className="footer-bottom">
          <div className="container-centered">
            <p>&copy; 2026 CULINARIA STORE - Fine Kitchenware. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default ShopLayout;