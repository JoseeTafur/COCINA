import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import '../styles/ProductsModal.css';

const ProductsModal = ({ isOpen, onClose, onSuccess, product }) => {
  const [formData, setFormData] = useState({
    nombre: '', 
    categoria: 'Menaje', 
    precio: '', 
    stock: '', 
    marca: '', 
    otraMarca: '', 
    descripcion: ''
  });
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);

  const categoriasKitchen = ['Menaje', 'Cuchillería', 'Electrohogar', 'Repostería', 'Utensilios', 'Cristalería'];
  const marcasKitchen = ['Tramontina', 'Oster', 'Finezza', 'Record', 'Pyrex', 'KitchenAid', 'Bosch', 'Imusa', 'Magefesa', 'Ilko', 'Faberware', 'Victorinox', 'Rubbermaid'].sort();

  useEffect(() => {
    if (product) {
      setFormData({
        nombre: product.nombre || '',
        categoria: product.categoria || 'Menaje',
        precio: product.precio || '',
        stock: product.stock || '',
        marca: product.marca || '',
        otraMarca: '', 
        descripcion: product.descripcion || ''
      });
      setPreview(product.imagenUrl ? `http://localhost:3000${product.imagenUrl}` : null);
    } else {
      setFormData({ nombre: '', categoria: 'Menaje', precio: '', stock: '', marca: '', otraMarca: '', descripcion: '' });
      setPreview(null);
      setImage(null);
    }
  }, [product, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) { setImage(file); setPreview(URL.createObjectURL(file)); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    const data = new FormData();
    const marcaFinal = formData.marca === 'OTRA' ? formData.otraMarca : formData.marca;
    
    data.append('nombre', formData.nombre);
    data.append('descripcion', formData.descripcion);
    data.append('precio', Number(formData.precio));
    data.append('stock', Number(formData.stock));
    data.append('categoria', formData.categoria.toLowerCase());
    data.append('marca', marcaFinal);
    
    if (image) data.append('image', image);

    try {
      const config = { 
        headers: { 
          'Content-Type': 'multipart/form-data', 
          Authorization: `Bearer ${token}` 
        } 
      };
      
      if (product) { 
        await api.put(`/products/${product._id}`, data, config); 
      } else { 
        await api.post('/products', data, config); 
      }
      onSuccess();
      onClose();
    } catch (err) { 
      const errorMsg = err.response?.data?.message || "Error al sincronizar con el inventario.";
      alert(errorMsg); 
    }
  };

  return (
    <div className="pm-overlay">
      <div className="pm-modal-card animate-slide-up">
        <header className="pm-modal-header">
          <div className="header-title">
            <span className="header-icon">{product ? '📝' : '👨‍🍳'}</span>
            <div>
              <h2>{product ? 'Editar Suministro' : 'Nuevo Equipo Gastronómico'}</h2>
              <p>Gestiona los detalles técnicos del inventario</p>
            </div>
          </div>
          <button className="pm-close-x" onClick={onClose}>&times;</button>
        </header>

        <form onSubmit={handleSubmit} className="pm-main-form">
          <div className="pm-form-grid">
            
            {/* COLUMNA IZQUIERDA: DATOS */}
            <div className="pm-col-data">
              <div className="pm-field">
                <label>Nombre del Producto / Modelo</label>
                <input type="text" name="nombre" value={formData.nombre} onChange={handleChange} required placeholder="Ej. Batería de Cocina Triple Fondo" />
              </div>

              <div className="pm-field-row">
                <div className="pm-field">
                  <label>Marca</label>
                  <select name="marca" value={formData.marca} onChange={handleChange} required>
                    <option value="">Seleccionar...</option>
                    {marcasKitchen.map(m => <option key={m} value={m}>{m}</option>)}
                    <option value="OTRA">Otra (Especificar)</option>
                  </select>
                </div>
                <div className="pm-field">
                  <label>Categoría</label>
                  <select name="categoria" value={formData.categoria} onChange={handleChange} required>
                    {categoriasKitchen.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              {formData.marca === 'OTRA' && (
                <div className="pm-field pm-fade-in">
                  <label>Especificar Nueva Marca</label>
                  <input type="text" name="otraMarca" value={formData.otraMarca} onChange={handleChange} required />
                </div>
              )}

              <div className="pm-field-row">
                <div className="pm-field">
                  <label>Precio Unitario (S/)</label>
                  <input type="number" step="0.01" name="precio" value={formData.precio} onChange={handleChange} required />
                </div>
                <div className="pm-field">
                  <label>Stock Actual</label>
                  <input type="number" name="stock" value={formData.stock} onChange={handleChange} required />
                </div>
              </div>

              <div className="pm-field">
                <label>Ficha Técnica / Notas del Chef</label>
                <textarea name="descripcion" value={formData.descripcion} onChange={handleChange} rows="4" placeholder="Material, dimensiones, cuidados especiales..."></textarea>
              </div>
            </div>

            {/* COLUMNA DERECHA: IMAGEN */}
            <div className="pm-col-image">
              <label>Fotografía del Producto</label>
              <div className="pm-upload-container">
                <div className="pm-preview-box">
                  {preview ? (
                    <img src={preview} alt="Vista previa" className="pm-img-full" />
                  ) : (
                    <div className="pm-placeholder">
                      <span className="placeholder-icon">🖼️</span>
                      <p>Sin imagen seleccionada</p>
                    </div>
                  )}
                </div>
                <input type="file" id="pdp-upload" onChange={handleImageChange} hidden />
                <label htmlFor="pdp-upload" className="pm-upload-trigger">
                  {preview ? 'Cambiar Imagen' : 'Subir Imagen'}
                </label>
                <p className="pm-help-text">Formatos sugeridos: JPG, PNG. Máx 2MB.</p>
              </div>
            </div>
          </div>

          <footer className="pm-modal-footer">
            <button type="button" className="pm-btn-secondary" onClick={onClose}>Cancelar</button>
            <button type="submit" className="pm-btn-primary">
              {product ? 'Guardar Cambios' : 'Registrar Producto'}
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
};

export default ProductsModal;