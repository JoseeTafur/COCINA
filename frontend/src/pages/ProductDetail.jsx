import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import ConfirmModal from '../components/ConfirmModal';

import api from '../api/axios';
import '../styles/ProductDetail.css';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const API_BASE = "http://localhost:3000";

  useEffect(() => {
    const fetchProductData = async () => {
      try {
        setLoading(true);
        const { data } = await api.get(`/products/${id}`);
        setProduct(data);

        const allRes = await api.get('/products');
        const filtered = allRes.data
          .filter(p => p.categoria === data.categoria && p._id !== id)
          .slice(0, 4);
        setSimilarProducts(filtered);
      } catch (err) {
        console.error("Error al cargar datos:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProductData();
    window.scrollTo(0, 0);
  }, [id]);

  const handleAddRequest = () => {
    const user = JSON.parse(localStorage.getItem('user'));
    
    // Si no hay usuario, abrimos el de Auth
    if (!user) {
        setShowAuthModal(true);
        return;
    }

    // Si hay usuario, procedemos con el stock y el de compra
    if (!product || product.stock <= 0) return;
    setShowConfirm(true);
};

  const handleConfirmPurchase = () => {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const index = cart.findIndex(item => item._id === product._id);

    if (index > -1) {
      const newTotal = cart[index].quantity + quantity;
      if (newTotal > product.stock) {
        setShowConfirm(false);
        // Podrías cambiar este alert por otro ConfirmModal de tipo 'danger' si quisieras
        alert(`Disponibilidad máxima: ${product.stock} unidades.`);
        return;
      }
      cart[index].quantity = newTotal;
    } else {
      cart.push({ ...product, quantity: quantity });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('cartUpdated'));
    
    setShowConfirm(false); // Cerramos el modal
  };

  const addToCart = () => {
    if (!product || product.stock <= 0) return;

    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const index = cart.findIndex(item => item._id === product._id);

    if (index > -1) {
      const newTotal = cart[index].quantity + quantity;
      if (newTotal > product.stock) {
        alert(`Disponibilidad máxima: ${product.stock} unidades.`);
        return;
      }
      cart[index].quantity = newTotal;
    } else {
      cart.push({ ...product, quantity: quantity });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('cartUpdated'));
    // Usamos una notificación más elegante que el alert si fuera posible, 
    // pero mantenemos el alert por tu requerimiento de no borrar funcionalidades.
    alert(`🛒 ¡Añadido! ${quantity} unidad(es) de ${product.nombre}`);
  };

  if (loading) return <div className="pdp-loader">Cargando experiencia culinaria...</div>;
  if (!product) return <div className="pdp-error">Producto no disponible.</div>;

  return (
    <div className="pdp-master-bg">
      <div className="container-centered pdp-wrapper">
        
        {/* NAVEGACIÓN RÁPIDA */}
        <nav className="pdp-breadcrumbs">
          <Link to="/">Inicio</Link> 
          <span className="sep">/</span>
          <Link to="/productos">Tienda</Link> 
          <span className="sep">/</span>
          <span className="current">{product.categoria}</span>
        </nav>

        <div className="pdp-main-layout">
          {/* COLUMNA IZQUIERDA: VISUALES */}
          <section className="pdp-gallery">
            <div className="pdp-sticky-box">
              <div className="pdp-main-img-card">
                <div className="pdp-tags-overlay">
                  {product.stock > 0 && product.stock < 5 && <span className="pdp-tag warn">ÚLTIMAS UNIDADES</span>}
                  {product.stock <= 0 && <span className="pdp-tag out">AGOTADO</span>}
                  <span className="pdp-tag premium">PREMIUM GOLD</span>
                </div>
                <img 
                  src={product.imagenUrl ? `${API_BASE}${product.imagenUrl}` : '/default-item.png'} 
                  alt={product.nombre} 
                />
              </div>
            </div>
          </section>

          {/* COLUMNA DERECHA: INFO Y COMPRA */}
          <section className="pdp-info-panel">
            <header className="pdp-header">
              <span className="pdp-brand-label">{product.marca || 'KitchenPro Original'}</span>
              <h1 className="pdp-title">{product.nombre}</h1>
              <div className="pdp-meta">

                <span className={`pdp-availability ${product.stock > 0 ? 'in' : 'out'}`}>
                  {product.stock > 0 ? `● Disponible (${product.stock} unidades)` : '● Sin Stock'}
                </span>
              </div>
            </header>

            <div className="pdp-pricing">
              <div className="pdp-price-row">
                <span className="pdp-currency">S/</span>
                <span className="pdp-value">{(product.precio || 0).toLocaleString('es-PE', { minimumFractionDigits: 2 })}</span>
              </div>
              <p className="pdp-tax-info">Precio con impuestos incluidos. Facturación inmediata.</p>
            </div>

            <div className="pdp-actions-box">
              <div className="pdp-quantity-selector">
                <label>Cantidad</label>
                <div className="qty-controls">
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))} disabled={product.stock <= 0}>−</button>
                  <input type="number" value={quantity} readOnly />
                  <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} disabled={product.stock <= 0}>+</button>
                </div>
              </div>

              <button 
                className={`pdp-btn-cart ${product.stock <= 0 ? 'is-disabled' : ''}`}
                onClick={handleAddRequest} // 👈 Ahora llama a la petición de confirmación
                disabled={product.stock <= 0}
              >
                {product.stock > 0 ? 'AÑADIR AL PEDIDO' : 'SIN STOCK'}
              </button>
            </div>

          </section>
        </div>

        {/* DETALLES TÉCNICOS */}
        <section className="pdp-details-section">
          <div className="pdp-section-title">
            <h2>ESPECIFICACIONES TÉCNICAS</h2>
            <div className="pdp-line"></div>
          </div>
          
          <div className="pdp-details-grid">
            <div className="pdp-desc-text">
              <h3>Descripción del Equipo</h3>
              <p>{product.descripcion || "Este equipo de alta gama no cuenta con una descripción detallada en este momento."}</p>
            </div>
            <div className="pdp-specs-table-wrapper">
              <table className="pdp-specs-table">
                <tbody>
                  <tr><th>Categoría</th><td>{product.categoria}</td></tr>
                  <tr><th>Marca</th><td>{product.marca}</td></tr>
                  {product.especificaciones && Object.entries(product.especificaciones).map(([key, value]) => (
                    <tr key={key}>
                      <td className="spec-key">{key}</td>
                      <td className="spec-value">{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* SIMILARES */}
        {similarProducts.length > 0 && (
          <section className="pdp-related">
            <div className="pdp-section-title">
              <h2>EQUIPOS RELACIONADOS</h2>
              <div className="pdp-line"></div>
            </div>
            <div className="pdp-related-grid">
              {similarProducts.map(p => (
                <Link to={`/producto/${p._id}`} key={p._id} className="pdp-related-card">
                  <div className="rel-img">
                    <img src={`${API_BASE}${p.imagenUrl}`} alt={p.nombre} />
                  </div>
                  <div className="rel-info">
                    <h4>{p.nombre}</h4>
                    <span className="rel-price">S/ {p.precio.toFixed(2)}</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
<ConfirmModal 
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleConfirmPurchase}
        title="¿Añadir al pedido?"
        message={`Deseas agregar ${quantity} unidades de "${product.nombre}" a tu selección.`}
        confirmText="SÍ, AGREGAR"
        type="info"
      />

      {/* MODAL DE SESIÓN (Añade este nuevo) */}
      <ConfirmModal 
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onConfirm={() => navigate('/login')}
        title="Sesión Requerida"
        message="Para añadir productos al pedido y gestionar tu equipamiento profesional, necesitas iniciar sesión."
        confirmText="INICIAR SESIÓN"
        type="info" 
      />
    </div>
  );
};

export default ProductDetail;