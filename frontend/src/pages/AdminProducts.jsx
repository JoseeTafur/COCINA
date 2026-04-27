import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import ProductsModal from '../components/ProductsModal'; 
import '../styles/AdminProducts.css';
import ConfirmModal from '../components/ConfirmModal';

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [filter, setFilter] = useState('');
  const [viewMode, setViewMode] = useState('list'); 
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [confirmData, setConfirmData] = useState({ isOpen: false, id: null });
  
  // Lógica de Paginación
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const API_URL = "http://localhost:3000";

  const fetchProducts = async () => {
    try {
      const res = await api.get('/products');
      setProducts(res.data);
    } catch (err) { 
      console.error("Error en inventario:", err); 
    }
  };

  useEffect(() => { 
    fetchProducts(); 
  }, []);

  // Filtrado de productos
  const filteredProducts = products.filter(p => 
    p.nombre?.toLowerCase().includes(filter.toLowerCase()) || 
    p.marca?.toLowerCase().includes(filter.toLowerCase())
  );

  // Cálculos de Paginación basados en el filtro
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredProducts.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

  const paginate = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo(0, 0);
  };

  // Resetear página al filtrar
  useEffect(() => {
    setCurrentPage(1);
  }, [filter]);

  const requestDelete = (id) => {
    setConfirmData({ isOpen: true, id: id });
  };

  const handleConfirmDelete = async () => {
    try {
      const token = localStorage.getItem('token');
      await api.delete(`/products/${confirmData.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchProducts();
    } catch (error) {
      console.error(error);
    } finally {
      setConfirmData({ isOpen: false, id: null });
    }
  };

  const openModal = (product = null) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  return (
    <div className="ap-root">
      
      {/* CABECERA PROFESIONAL */}
      <header className="ap-header">
        <div className="ap-header-title">
          <h1>SISTEMA DE CONTROL DE ACTIVOS</h1>
          <div className="ap-quick-stats">
            <div className="stat-p">Total: <b>{products.length}</b></div>
            <div className="stat-p warn">Bajo Stock: <b>{products.filter(p => p.stock < 10 && p.stock > 0).length}</b></div>
            <div className="stat-p danger">Agotados: <b>{products.filter(p => p.stock === 0).length}</b></div>
          </div>
        </div>
        <button className="ap-btn-add" onClick={() => openModal()}>
          + REGISTRAR NUEVO EQUIPO
        </button>
      </header>

      {/* TOOLBAR TÉCNICO */}
      <div className="ap-toolbar">
        <div className="ap-search-box">
          <input 
            type="text" 
            placeholder="Filtrar por artículo o fabricante..." 
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
          <span className="ap-search-count">{filteredProducts.length} resultados</span>
        </div>

        <div className="ap-view-switch">
          <span className="switch-label">VISTA:</span>
          <div className="switch-group">
            <button className={viewMode === 'list' ? 'active' : ''} onClick={() => setViewMode('list')}>Filas</button>
            <button className={viewMode === 'matrix' ? 'active' : ''} onClick={() => setViewMode('matrix')}>M5</button>
            <button className={viewMode === 'large' ? 'active' : ''} onClick={() => setViewMode('large')}>M3</button>
          </div>
        </div>
      </div>

      {/* VIEWPORT DINÁMICO */}
      <div className={`ap-viewport ${viewMode}`}>
        
        {/* Encabezado de Columnas para Vista de Filas */}
        {viewMode === 'list' && (
          <div className="ap-list-head">
            <span>IMAGEN</span>
            <span>DESCRIPCIÓN TÉCNICA</span>
            <span>CATEGORÍA</span>
            <span>DISPONIBILIDAD</span>
            <span>PRECIO</span>
            <span style={{textAlign: 'right'}}>ACCIONES</span>
          </div>
        )}

        <div className="ap-items-grid">
          {currentItems.map(p => (
            <div className="ap-card" key={p._id}>
              <div className="ap-card-img">
                <img src={p.imagenUrl ? `${API_URL}${p.imagenUrl}` : '/placeholder.png'} alt="" />
                {viewMode !== 'list' && <span className="ap-tag">{p.categoria}</span>}
              </div>

              <div className="ap-card-info">
                <div className="info-brand">
                  <small>{p.marca}</small>
                  <h3>{p.nombre}</h3>
                  <code className="sku">ID-{p._id.slice(-6).toUpperCase()}</code>
                </div>

                <div className="info-cat">
                  <span>{p.categoria}</span>
                </div>

                <div className="info-stock">
                  <div className={`stock-status ${p.stock < 10 ? (p.stock === 0 ? 'out' : 'low') : 'ok'}`}>
                    {p.stock} UNID.
                  </div>
                </div>

                <div className="info-price">
                  S/ {p.precio.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </div>

                <div className="info-btns">
                  <button className="btn-ap edit" onClick={() => openModal(p)}>EDITAR</button>
                  <button className="btn-ap delete" onClick={() => requestDelete(p._id)}>ELIMINAR</button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CONTROLES DE PAGINACIÓN */}
        {totalPages > 1 && (
          <div className="ap-pagination">
            <button 
              disabled={currentPage === 1} 
              onClick={() => paginate(currentPage - 1)}
              className="pagi-btn"
            >
              Anterior
            </button>
            
            {[...Array(totalPages)].map((_, i) => (
              <button 
                key={i + 1} 
                onClick={() => paginate(i + 1)}
                className={`pagi-number ${currentPage === i + 1 ? 'active' : ''}`}
              >
                {i + 1}
              </button>
            ))}

            <button 
              disabled={currentPage === totalPages} 
              onClick={() => paginate(currentPage + 1)}
              className="pagi-btn"
            >
              Siguiente
            </button>
          </div>
        )}
      </div>

      <ConfirmModal 
        isOpen={confirmData.isOpen}
        title="Confirmar Baja"
        message="¿Está seguro de que desea eliminar este equipo del catálogo? Esta acción no se puede revertir."
        confirmText="ELIMINAR AHORA"
        onClose={() => setConfirmData({ isOpen: false, id: null })}
        onConfirm={handleConfirmDelete}
        type="danger"
      />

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