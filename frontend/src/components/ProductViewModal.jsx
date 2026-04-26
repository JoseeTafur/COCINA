import React from 'react';
import '../styles/ProductViewModal.css';

const ProductViewModal = ({ isOpen, onClose, product, onAddToCart }) => {
  if (!isOpen || !product) return null;

  const API_URL = "http://localhost:3000";
  
  // Validamos si hay especificaciones para mapearlas dinámicamente
  const hasSpecs = product.especificaciones && Object.keys(product.especificaciones).length > 0;

  return (
    <div className="pvm-overlay" onClick={onClose}>
      <div className="pvm-card fade-in" onClick={(e) => e.stopPropagation()}>
        <button className="pvm-close-btn" onClick={onClose} aria-label="Cerrar modal">✕</button>
        
        <div className="pvm-layout">
          {/* SECCIÓN VISUAL (Izquierda) */}
          <div className="pvm-visual">
            <img 
              src={product.imagenUrl ? `${API_URL}${product.imagenUrl}` : '/default-hw.png'} 
              alt={product.nombre}
              onError={(e) => { e.target.onerror = null; e.target.src = '/default-hw.png'; }} 
            />
            <div className="pvm-badge">{product.categoria}</div>
          </div>

          {/* SECCIÓN DE DETALLES (Derecha) */}
          <div className="pvm-details">
            <header className="pvm-header">
              <span className="pvm-brand">{product.marca}</span>
              <h2>{product.nombre}</h2>
            </header>

            <div className="pvm-stock-status">
              <span className={`status-dot ${product.stock > 0 ? 'available' : 'unavailable'}`}></span>
              <span className="status-text">
                {product.stock > 0 
                  ? `Stock disponible: ${product.stock} unidades` 
                  : 'Agotado temporalmente'}
              </span>
            </div>

            {/* ESPECIFICACIONES DINÁMICAS */}
            {hasSpecs && (
              <div className="pvm-specs-grid">
                {Object.entries(product.especificaciones).map(([key, value]) => (
                  <div className="spec-item" key={key}>
                    <span className="spec-label">{key}</span>
                    <span className="spec-value">{value}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="pvm-desc-container">
              <p className="pvm-desc">{product.descripcion}</p>
            </div>

            <div className="pvm-action-bar">
              <div className="pvm-price-box">
                <span className="pvm-total-label">Precio Final</span>
                <span className="pvm-total-amount">
                  S/ {(product.precio || 0).toLocaleString(undefined, {minimumFractionDigits: 2})}
                </span>
              </div>
              <button 
                className={`pvm-btn-confirm ${product.stock <= 0 ? 'disabled' : ''}`} 
                onClick={() => { onAddToCart(product); onClose(); }}
                disabled={product.stock <= 0}
              >
                {product.stock > 0 ? '🛒 Añadir al Carrito' : '🚫 Sin Stock'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductViewModal;