import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import '../styles/ManualSaleModal.css';

const ManualSaleModal = ({ isOpen, onClose, onSuccess }) => {
  const [allProducts, setAllProducts] = useState([]); 
  const [cartItems, setCartItems] = useState([]); 
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Todos');
  const [loading, setLoading] = useState(false);
  const API_URL = "http://localhost:3000";

  // ── ESTADOS DEL CLIENTE (NUEVO) ──
  const [documento, setDocumento] = useState('');
  const [nombreCliente, setNombreCliente] = useState('');
  const [direccion, setDireccion] = useState('');
  const [isConsulting, setIsConsulting] = useState(false);

  // Cargar catálogo al abrir el modal
  useEffect(() => {
    if (isOpen) {
      const loadProducts = async () => {
        setLoading(true);
        try {
          const res = await api.get('/products');
          setAllProducts(res.data);
        } catch (err) {
          console.error("Error al cargar catálogo:", err);
        } finally {
          setLoading(false);
        }
      };
      loadProducts();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // ── LÓGICA DE FILTRADO DE PRODUCTOS ──
  const categories = ['Todos', ...new Set(allProducts.map(p => p.categoria))];
  const displayedProducts = allProducts.filter(p => {
    const matchesText = p.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                       p.marca?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = categoryFilter === 'Todos' || p.categoria === categoryFilter;
    return matchesText && matchesCat;
  });

  // ── GESTIÓN DEL CARRITO ──
  const addToCart = (product) => {
    const exists = cartItems.find(i => i._id === product._id);
    if (exists) {
      updateQuantity(product._id, 1);
    } else {
      setCartItems([...cartItems, { ...product, quantity: 1 }]);
    }
  };

  const updateQuantity = (id, delta) => {
    setCartItems(cartItems.map(item => 
      item._id === id ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item
    ));
  };
  const removeFromCart = (id) => setCartItems(cartItems.filter(i => i._id !== id));

  // ── LÓGICA DE BÚSQUEDA DE CLIENTE (DNI/RUC) ──
  const handleDocumentoChange = async (e) => {
    let val = e.target.value.replace(/\D/g, ''); // Solo números
    setDocumento(val);

    if (val.length === 8 || val.length === 11) {
      setIsConsulting(true);
      const tipo = val.length === 8 ? 'dni' : 'ruc';
      
      try {
        const res = await api.get(`/consultar/${tipo}/${val}`);
        if (res.data.success) {
          const d = res.data.data;
          const nombre = tipo === 'dni' 
            ? `${d.nombres} ${d.ape_paterno} ${d.ape_materno}` 
            : (d.razon_social || d.nombre_o_razon_social);
          
          setNombreCliente(nombre);
          if (tipo === 'ruc' && d.direccion) setDireccion(d.direccion);
        }
      } catch (err) {
        setNombreCliente("Documento no encontrado o servidor ocupado");
      } finally {
        setIsConsulting(false);
      }
    }
  };

const total = cartItems.reduce((acc, i) => acc + (i.precio * i.quantity), 0);
  
  // La 'base' o subtotal se halla dividiendo entre 1.18
  const subtotalBase = total / 1.18;
  
  // El IGV es la diferencia
  const igvCalculado = total - subtotalBase;

  
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0) return alert("Debes añadir al menos un producto.");
    if (!nombreCliente || nombreCliente === "Documento no encontrado o servidor ocupado") {
        return alert("Por favor, ingresa un cliente válido.");
    }

    try {
      const payload = {
        items: cartItems,
        cliente: {
          nombre: nombreCliente,
          numDoc: documento,
          direccion: direccion || 'Compra presencial en local',
          tipoDoc: documento.length === 11 ? '01' : '03' // 01=RUC, 03=DNI
        },
        envio: 0,
        pago: { metodo: 'Contado' }
      };

      const res = await api.post('/orders', payload);
      if (res.data.success) {
        alert("✅ Nota de Venta registrada con éxito");
        setCartItems([]);
        setDocumento(''); setNombreCliente(''); setDireccion('');
        onSuccess(); 
        onClose();
      }
    } catch (err) {
      alert("Error: " + (err.response?.data?.message || "No se pudo registrar la venta"));
    }
  };

  return (
    <div className="msm-overlay">
      <div className="msm-container pos-layout">
        <header className="msm-header">
          <div className="header-info">
            <h2>🛒 Terminal de Venta Manual</h2>
            <span className="badge-mode">Modo Administrador</span>
          </div>
          <button className="msm-close-btn" onClick={onClose}>✕</button>
        </header>

        <div className="msm-main-content">
          
          {/* CATÁLOGO VISUAL (IGUAL QUE ANTES) */}
          <section className="msm-catalog">
            <div className="msm-search-bar">
              <div className="input-with-icon">
                <input 
                  type="text" 
                  placeholder="Buscar por modelo o marca..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <span className="icon">🔍</span>
              </div>
              <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div className="msm-grid">
              {loading ? (
                <div className="msm-loader">Cargando productos...</div>
              ) : displayedProducts.map(p => (
                <div key={p._id} className="msm-card" onClick={() => addToCart(p)}>
                  <div className="msm-card-img">
                    <img src={p.imagenUrl ? `${API_URL}${p.imagenUrl}` : 'https://via.placeholder.com/150'} alt={p.nombre} />
                  </div>
                  <div className="msm-card-info">
                    <span className="brand">{p.marca}</span>
                    <p className="name">{p.nombre}</p>
                    <div className="price-row">
                      <span className="price">S/ {p.precio.toFixed(2)}</span>
                      <span className={`stock ${p.stock < 5 ? 'low' : ''}`}>Stock: {p.stock}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* CHECKOUT: AHORA CON BUSCADOR RENIEC/SUNAT */}
          <aside className="msm-sidebar">
            <form onSubmit={handleSubmit} className="msm-form">
              <h3>Detalle del Pedido</h3>
              
              <div className="msm-cart-list">
                {cartItems.length === 0 ? (
                  <div className="empty-cart">Selecciona productos del catálogo</div>
                ) : cartItems.map(item => (
                  <div key={item._id} className="msm-cart-item">
                    <div className="item-main">
                      <strong>{item.nombre}</strong>
                      <span>S/ {(item.precio * item.quantity).toFixed(2)}</span>
                    </div>
                    <div className="item-actions">
                      <div className="qty-btns">
                        <button type="button" onClick={() => updateQuantity(item._id, -1)}>−</button>
                        <span>{item.quantity}</span>
                        <button type="button" onClick={() => updateQuantity(item._id, 1)}>+</button>
                      </div>
                      <button type="button" className="btn-remove" onClick={() => removeFromCart(item._id)}>🗑️</button>
                    </div>
                  </div>
                ))}
              </div>

              {/* NUEVA SECCIÓN DE CLIENTE INTEGRADA */}
              <div className="msm-client-data">
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                    <h4>Información del Cliente</h4>
                    {documento.length === 11 ? <span style={{fontSize: '11px', color: '#38bdf8', fontWeight: 'bold'}}>FACTURA</span> : <span style={{fontSize: '11px', color: '#10b981', fontWeight: 'bold'}}>BOLETA</span>}
                </div>
                
                <div style={{ position: 'relative' }}>
                  <input 
                    type="text" 
                    placeholder="Escribe DNI o RUC..." 
                    maxLength="11" 
                    required 
                    value={documento} 
                    onChange={handleDocumentoChange}
                    style={{ paddingRight: '30px' }}
                  />
                  {isConsulting && <span style={{ position: 'absolute', right: '10px', top: '10px', fontSize: '12px', color: '#64748b' }}>⏳</span>}
                </div>
                
                <input 
                  type="text" 
                  placeholder="Nombre / Razón Social" 
                  required 
                  value={nombreCliente} 
                  onChange={e => setNombreCliente(e.target.value)}
                  style={{ backgroundColor: isConsulting ? '#f1f5f9' : 'white' }}
                />
                
                {documento.length === 11 && (
                    <input 
                      type="text" 
                      placeholder="Dirección Fiscal" 
                      value={direccion} 
                      onChange={e => setDireccion(e.target.value)}
                    />
                )}
              </div>

              <div className="msm-summary">
  {/* El subtotal ahora muestra el monto sin el 18% */}
  <div className="s-row">
    <span>Base Gravada</span> 
    <span>S/ {subtotalBase.toFixed(2)}</span>
  </div>
  
  <div className="s-row">
    <span>IGV (18%)</span> 
    <span>S/ {igvCalculado.toFixed(2)}</span>
  </div>
  
  {/* El Total coincide con lo que el cliente ve en las etiquetas de los productos */}
  <div className="s-row total">
    <span>TOTAL A PAGAR</span> 
    <span>S/ {total.toFixed(2)}</span>
  </div>
</div>

              <button type="submit" className="btn-submit-order">
                💾 Registrar Nota de Venta
              </button>
            </form>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default ManualSaleModal;