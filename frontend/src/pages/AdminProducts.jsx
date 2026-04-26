import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import ProductsModal from '../components/ProductsModal'; 
import '../styles/AdminProducts.css';

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [filter, setFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const API_URL = "http://localhost:3000";

  const fetchProducts = async () => {
    try {
      const res = await api.get('/products');
      setProducts(res.data);
    } catch (err) { 
      console.error("Error cargando el catálogo:", err); 
    }
  };

  useEffect(() => { 
    fetchProducts(); 
  }, []);

  const openModal = (product = null) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Eliminar este suministro del catálogo oficial?')) {
      try {
        const token = localStorage.getItem('token');
        await api.delete(`/products/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchProducts();
      } catch (error) {
        console.error("Error en baja de producto:", error);
      }
    }
  };

  const filteredProducts = products.filter(p => 
    p.nombre?.toLowerCase().includes(filter.toLowerCase()) || 
    p.marca?.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="kitchen-inventory-container">
      <header className="inventory-header">
        <div className="title-section">
          <h1>🔪 Gestión de Suministros</h1>
          <p>Control de equipamiento, menaje y stock de cocina pro.</p>
        </div>
        <button className="btn-add-item" onClick={() => openModal()}>
          + Registrar Nuevo Equipo
        </button>
      </header>

      <div className="filter-bar">
        <div className="search-box">
          <span className="icon">🔎</span>
          <input 
            type="text" 
            placeholder="Buscar por artículo, marca o material..." 
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </div>
        <div className="inventory-summary">
          Total: <strong>{filteredProducts.length}</strong> artículos
        </div>
      </div>

      <div className="kitchen-grid">
        {filteredProducts.length > 0 ? (
          filteredProducts.map(p => (
            <div className="product-card-pro" key={p._id}>
              <div className="card-image">
                <img 
                  src={p.imagenUrl ? `${API_URL}${p.imagenUrl}` : 'https://ui-avatars.com/api/?name=Kitchen&background=2c3e50&color=fff'} 
                  alt={p.nombre} 
                  onError={(e) => { e.target.src = 'https://ui-avatars.com/api/?name=Error&background=e67e22'; }}
                />
                <span className="category-tag">{p.categoria}</span>
              </div>
              
              <div className="card-content">
                <div className="main-info">
                  <h3>{p.nombre}</h3>
                  <span className="brand-label">{p.marca}</span>
                </div>

                <div className="technical-info">
                  <div className="price-box">
                    <small>Precio Unit.</small>
                    <span>S/ {(p.precio || 0).toFixed(2)}</span>
                  </div>
                  <div className={`stock-box ${p.stock < 10 ? 'low-stock' : ''}`}>
                    <small>Disponible</small>
                    <span>{p.stock} unid.</span>
                  </div>
                </div>

                <div className="card-actions-pro">
                  <button className="btn-edit-pro" onClick={() => openModal(p)}>Editar</button>
                  <button className="btn-delete-pro" onClick={() => handleDelete(p._id)}>Baja</button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="no-data-chef">No se encontraron suministros en el almacén.</div>
        )}
      </div>

      <ProductsModal 
        isOpen={isModalOpen} 
        onClose={() => { setIsModalOpen(false); setSelectedProduct(null); }} 
        product={selectedProduct} 
        onSuccess={() => { setIsModalOpen(false); fetchProducts(); }} 
      />
    </div>
  );
};

export default AdminProducts;