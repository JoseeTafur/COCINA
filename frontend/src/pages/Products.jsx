import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import ConfirmModal from '../components/ConfirmModal';
import '../styles/Products.css';

const Products = () => {
  // 1. HOOKS DE NAVEGACIÓN Y PARÁMETROS
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('search') || '';
  
  // Lógica de Paginación
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9;

  const API_URL = "http://localhost:3000";

  // 2. ESTADOS DEL COMPONENTE
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCats, setSelectedCats] = useState([]);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [sortType, setSortType] = useState('default'); 
  const [showToast, setShowToast] = useState(false);

  // Estados para los Modales
  const [showConfirm, setShowConfirm] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [productToAdd, setProductToAdd] = useState(null);

  // Cálculo de productos para la página actual
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentProducts = filteredProducts.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

  // 3. CARGA DE DATOS DESDE LA API
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        let endpoint = searchQuery.trim() !== '' ? `/v1/search?q=${searchQuery}` : '/products';
        const { data } = await api.get(endpoint);
        const finalData = searchQuery.trim() !== '' ? data.data : data;
        setProducts(finalData);
        setFilteredProducts(finalData);
        setCurrentPage(1); // Resetear a página 1 al buscar
      } catch (error) { 
        console.error("Error en la conexión:", error); 
      } finally { 
        setLoading(false); 
      }
    };
    fetchProducts();
  }, [searchQuery]);

  // 4. LÓGICA DE FILTRADO Y ORDENAMIENTO LOCAL
  useEffect(() => {
    let result = [...products];
    if (selectedCats.length > 0) result = result.filter(p => selectedCats.includes(p.categoria));
    if (selectedBrands.length > 0) result = result.filter(p => selectedBrands.includes(p.marca));

    if (sortType === 'price-asc') result.sort((a, b) => a.precio - b.precio);
    if (sortType === 'price-desc') result.sort((a, b) => b.precio - a.precio);
    if (sortType === 'name-asc') result.sort((a, b) => a.nombre.localeCompare(b.nombre));

    setFilteredProducts(result);
    setCurrentPage(1); // Resetear a página 1 al filtrar
  }, [selectedCats, selectedBrands, sortType, products]);

  // 5. MANEJADORES DE EVENTOS
  const handleProductClick = (id) => {
    navigate(`/producto/${id}`);
  };

  const handleAddToCartRequest = (product) => {
    const user = JSON.parse(localStorage.getItem('user'));
    
    if (!user) {
      setProductToAdd(product);
      setShowAuthModal(true);
      return; 
    }

    if (product.stock <= 0) return;

    setProductToAdd(product);
    setShowConfirm(true);
  };

  const confirmAddToCart = () => {
    if (!productToAdd) return;

    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const index = cart.findIndex(i => i._id === productToAdd._id);
    
    if (index > -1) { 
      if (cart[index].quantity < productToAdd.stock) {
        cart[index].quantity += 1; 
      } else { 
        alert("Límite de stock alcanzado"); 
        setShowConfirm(false);
        return; 
      }
    } else { 
      cart.push({ ...productToAdd, quantity: 1 }); 
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('cartUpdated'));
    
    setShowConfirm(false);
    setProductToAdd(null);
  };

  const toggleFilter = (item, list, setList) => {
    if (list.includes(item)) setList(list.filter(i => i !== item));
    else setList([...list, item]);
  };

  // 6. RENDERIZADO DE CARGA
  if (loading) return (
    <div className="tech-loader-container">
      <div className="tech-spinner"></div>
      <p>Sincronizando inventario profesional...</p>
    </div>
  );

  const allCategories = [...new Set(products.map(p => p.categoria))].sort();
  const allBrands = [...new Set(products.map(p => p.marca))].sort();

  return (
    <div className="catalog-wrapper animate-fade-in">
      <div className="catalog-header-banner">
        <div className="container-centered">
          <h1>Equipamiento de Alta Gama</h1>
          <p>La precisión que tu cocina necesita, con el respaldo de KitchenPro.</p>
        </div>
      </div>

      <div className="catalog-content container-centered">
        {/* SIDEBAR DE FILTROS */}
        <aside className="catalog-sidebar">
          <div className="sidebar-top">
            <h3>FILTROS</h3>
            {(selectedCats.length > 0 || selectedBrands.length > 0) && (
              <button className="btn-clear-filters" onClick={() => { setSelectedCats([]); setSelectedBrands([]); }}>
                Limpiar todo
              </button>
            )}
          </div>
          
          <div className="filter-block">
            <h4 className="filter-title">Categorías</h4>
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
            <h4 className="filter-title">Marcas</h4>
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

        {/* LISTADO DE RESULTADOS */}
        <section className="catalog-results">
          <div className="results-meta">
            <div className="search-info">
              <h2>{searchQuery ? `Resultados para: "${searchQuery}"` : 'Colección Completa'}</h2>
              <span className="results-count">{filteredProducts.length} artículos encontrados</span>
            </div>
            
            <div className="sort-controls">
              <label>Ordenar:</label>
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
              <span className="empty-icon">🔎</span>
              <h3>Sin coincidencias</h3>
              <p>Intenta ajustar tus filtros o búsqueda.</p>
            </div>
          ) : (
            <>
              <div className="tech-products-grid">
                {currentProducts.map((p) => (
                  <article key={p._id} className="tech-item-card">
                    <div className={`stock-badge ${p.stock > 0 ? (p.stock < 5 ? 'low' : 'in-stock') : 'out-of-stock'}`}>
                      {p.stock > 0 ? (p.stock < 5 ? `¡Solo ${p.stock} unidades!` : 'EN STOCK') : 'AGOTADO'}
                    </div>

                    <div className="item-img-container" onClick={() => handleProductClick(p._id)}>
                      <img src={p.imagenUrl ? `${API_URL}${p.imagenUrl}` : '/default-hw.png'} alt={p.nombre} loading="lazy" />
                    </div>
                    
                    <div className="item-info-container">
                      <span className="item-brand-label">{p.marca}</span>
                      <h3 className="item-name" onClick={() => handleProductClick(p._id)}>
                        {p.nombre}
                      </h3>
                      
                      <div className="item-price-box">
                        <span className="currency">S/</span>
                        <span className="amount">{(p.precio || 0).toLocaleString('es-PE', { minimumFractionDigits: 2 })}</span>
                      </div>
                      
                      <button 
                        className={`btn-buy-now ${p.stock === 0 ? 'disabled' : ''}`} 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddToCartRequest(p);
                        }}
                        disabled={p.stock === 0}
                      >
                        {p.stock === 0 ? 'SIN STOCK' : 'AÑADIR AL PEDIDO'}
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              {/* CONTROLES DE PAGINACIÓN */}
              {totalPages > 1 && (
                <div className="pagination-container">
                  <button 
                    disabled={currentPage === 1} 
                    onClick={() => setCurrentPage(currentPage - 1)}
                    className="pagination-btn"
                  >
                    Anterior
                  </button>
                  <span className="pagination-info">
                    Página {currentPage} de {totalPages}
                  </span>
                  <button 
                    disabled={currentPage === totalPages} 
                    onClick={() => setCurrentPage(currentPage + 1)}
                    className="pagination-btn"
                  >
                    Siguiente
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {/* MODALES DE INTERACCIÓN */}
      <ConfirmModal 
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={confirmAddToCart}
        title="¿Añadir al carrito?"
        message={productToAdd ? `Deseas agregar "${productToAdd.nombre}" a tu selección actual.` : ""}
        confirmText="SÍ, AGREGAR"
        type="info"
      />

      <ConfirmModal 
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onConfirm={() => navigate('/login')}
        title="Acceso Restringido"
        message="Hola, para poder armar tu carrito de compras debes estar identificado en nuestro sistema profesional."
        confirmText="INICIAR SESIÓN"
        type="info"
      />

      {showToast && (
        <div className="auth-toast slide-in">
          <p>⚠️ Inicia sesión para gestionar tus compras</p>
        </div>
      )}
    </div>
  );
};

export default Products;