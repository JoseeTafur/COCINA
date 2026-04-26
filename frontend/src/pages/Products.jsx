import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import ProductViewModal from '../components/ProductViewModal';
import '../styles/Products.css';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // --- ESTADOS DE FILTROS Y ORDENAMIENTO ---
  const [selectedCats, setSelectedCats] = useState([]);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [sortType, setSortType] = useState('default'); 
  
  // --- ESTADO PARA EL TOAST ---
  const [showToast, setShowToast] = useState(false);

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('search') || '';

  const API_URL = "http://localhost:3000";

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await api.get('/products');
        setProducts(data);
        setFilteredProducts(data);
      } catch (error) { 
        console.error("Error", error); 
      } finally { 
        setLoading(false); 
      }
    };
    fetchProducts();
  }, []);

  useEffect(() => {
    let result = [...products]; // Copia para no mutar el original

    // 1. Filtrado por Búsqueda
    if (searchQuery.trim() !== '') {
      result = result.filter(p => 
        p.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.marca.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    // 2. Filtrado por Categorías
    if (selectedCats.length > 0) {
      result = result.filter(p => selectedCats.includes(p.categoria));
    }
    // 3. Filtrado por Marcas
    if (selectedBrands.length > 0) {
      result = result.filter(p => selectedBrands.includes(p.marca));
    }

    // 4. Ordenamiento (Sorting)
    if (sortType === 'price-asc') result.sort((a, b) => a.precio - b.precio);
    if (sortType === 'price-desc') result.sort((a, b) => b.precio - a.precio);
    if (sortType === 'name-asc') result.sort((a, b) => a.nombre.localeCompare(b.nombre));

    setFilteredProducts(result);
  }, [searchQuery, selectedCats, selectedBrands, sortType, products]);

  const addToCart = (product) => {
    // Si no hay stock, bloqueamos el botón
    if (product.stock <= 0) return;

    const user = JSON.parse(localStorage.getItem('user'));

    if (!user) {
      setShowToast(true);
      setTimeout(() => {
        setShowToast(false);
        navigate('/login');
      }, 2500);
      return; 
    }

    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const index = cart.findIndex(i => i._id === product._id);
    
    if (index > -1) { 
      // Validación extra: no añadir más del stock disponible
      if (cart[index].quantity < product.stock) {
        cart[index].quantity += 1; 
      } else {
        alert("¡Has alcanzado el límite de stock de este producto!");
        return;
      }
    } else { 
      cart.push({ ...product, quantity: 1 }); 
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('cartUpdated'));
    // Animación visual rápida (opcional en lugar de alert)
    alert(`✅ ${product.nombre} añadido al carrito`);
  };

  const toggleFilter = (item, list, setList) => {
    if (list.includes(item)) { setList(list.filter(i => i !== item)); } 
    else { setList([...list, item]); }
  };

  if (loading) return <div className="tech-loader">Cargando catálogo...</div>;

  const allCategories = [...new Set(products.map(p => p.categoria))].sort();
  const allBrands = [...new Set(products.map(p => p.marca))].sort();

  return (
    <div className="catalog-wrapper">
      <div className="catalog-header-banner">
        <h1>Explora Nuestro Catálogo</h1>
        <p>Encuentra el mejor hardware y componentes para tu setup.</p>
      </div>

      <div className="catalog-content">
        <aside className="catalog-sidebar">
          <div className="sidebar-top">
            <h3>⚙️ Filtros</h3>
            {(selectedCats.length > 0 || selectedBrands.length > 0) && (
              <button className="btn-clear-filters" onClick={() => { setSelectedCats([]); setSelectedBrands([]); }}>
                Limpiar
              </button>
            )}
          </div>
          
          <div className="filter-block">
            <h4>Categorías</h4>
            <div className="filter-scroll-box">
              {allCategories.map(cat => (
                <label key={cat} className={`filter-option ${selectedCats.includes(cat) ? 'active' : ''}`}>
                  <input type="checkbox" checked={selectedCats.includes(cat)} onChange={() => toggleFilter(cat, selectedCats, setSelectedCats)} />
                  <span className="check-custom"></span>
                  <span className="label-text">{cat}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="filter-block">
            <h4>Marcas</h4>
            <div className="filter-scroll-box">
              {allBrands.map(brand => (
                <label key={brand} className={`filter-option ${selectedBrands.includes(brand) ? 'active' : ''}`}>
                  <input type="checkbox" checked={selectedBrands.includes(brand)} onChange={() => toggleFilter(brand, selectedBrands, setSelectedBrands)} />
                  <span className="check-custom"></span>
                  <span className="label-text">{brand}</span>
                </label>
              ))}
            </div>
          </div>
        </aside>

        <section className="catalog-results">
          <div className="results-meta">
            <h2>{searchQuery ? `Resultados para "${searchQuery}"` : 'Catálogo Completo'}</h2>
            
            <div className="sort-controls">
              <span className="results-count">{filteredProducts.length} productos</span>
              <select value={sortType} onChange={(e) => setSortType(e.target.value)} className="sort-select">
                <option value="default">Relevancia</option>
                <option value="price-asc">Menor Precio</option>
                <option value="price-desc">Mayor Precio</option>
                <option value="name-asc">Nombre (A-Z)</option>
              </select>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="no-products-found">
              <span className="empty-icon">🔍</span>
              <h3>No encontramos lo que buscas</h3>
              <p>Intenta con otros términos o limpia los filtros.</p>
            </div>
          ) : (
            <div className="tech-products-grid">
              {filteredProducts.map((p) => (
                <article key={p._id} className="tech-item-card">
                  {/* Etiqueta de Stock */}
                  <div className={`stock-badge ${p.stock > 0 ? (p.stock < 5 ? 'low' : 'in-stock') : 'out-of-stock'}`}>
                    {p.stock > 0 ? (p.stock < 5 ? `¡Solo quedan ${p.stock}!` : 'En Stock') : 'Agotado'}
                  </div>

                  <div className="item-img-container" onClick={() => { setSelectedProduct(p); setIsModalOpen(true); }}>
                    <img src={p.imagenUrl ? `${API_URL}${p.imagenUrl}` : '/default-hw.png'} alt={p.nombre} />
                    <div className="quick-view-overlay">Vista Rápida</div>
                  </div>
                  
                  <div className="item-info-container">
                    <div className="item-tags">
                      <span className="item-brand-label">{p.marca}</span>
                      <span className="item-cat-label">{p.categoria}</span>
                    </div>
                    
                    <h3 className="item-name" onClick={() => { setSelectedProduct(p); setIsModalOpen(true); }}>
                      {p.nombre}
                    </h3>
                    
                    <div className="item-price-box">
                      <span className="currency">S/</span>
                      <span className="amount">{(p.precio || 0).toLocaleString()}</span>
                    </div>
                    
                    <button 
                      className={`btn-buy-now ${p.stock === 0 ? 'disabled' : ''}`} 
                      onClick={() => addToCart(p)}
                      disabled={p.stock === 0}
                    >
                      {p.stock === 0 ? 'Sin Stock' : '🛒 Agregar al carrito'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      {showToast && (
        <div className="auth-toast slide-in">
          <span className="toast-icon">⚠️</span>
          <div className="toast-content">
            <p className="toast-title">Acceso Restringido</p>
            <p className="toast-sub">Inicia sesión para añadir al carrito</p>
          </div>
        </div>
      )}

      <ProductViewModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        product={selectedProduct} 
        onAddToCart={addToCart} 
      />
    </div>
  );
};

export default Products;