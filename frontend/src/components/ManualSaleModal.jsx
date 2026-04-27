import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import StatusModal from './StatusModal';
import '../styles/ManualSaleModal.css';

const ManualSaleModal = ({ isOpen, onClose, onSuccess }) => {
  const [allProducts, setAllProducts] = useState([]); 
  const [cartItems, setCartItems] = useState([]); 
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('Todos');
  const [loading, setLoading] = useState(false);
  const API_URL = "http://localhost:3000";

  // Datos Cliente
  const [documento, setDocumento] = useState('');
  const [nombreCliente, setNombreCliente] = useState('');
  const [direccion, setDireccion] = useState('');
  const [emailCliente, setEmailCliente] = useState(''); 
  const [isConsulting, setIsConsulting] = useState(false);

  const [status, setStatus] = useState({ isOpen: false, title: '', message: '', type: 'success' });

  useEffect(() => {
    if (isOpen) {
      const loadProducts = async () => {
        setLoading(true);
        try {
          const res = await api.get('/products');
          setAllProducts(res.data);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
      };
      loadProducts();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const categories = ['Todos', ...new Set(allProducts.map(p => p.categoria))];

  const displayedProducts = allProducts.filter(p => {
    const matchesText = p.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         p.marca?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTab = activeTab === 'Todos' || p.categoria === activeTab;
    return matchesText && matchesTab;
  });

  const addToCart = (product) => {
    if (product.stock <= 0) return;
    const exists = cartItems.find(i => i._id === product._id);
    if (exists) {
      updateQuantity(product._id, 1);
    } else {
      setCartItems([...cartItems, { ...product, quantity: 1 }]);
    }
  };

  const updateQuantity = (id, delta) => {
    setCartItems(cartItems.map(item => {
      if (item._id === id) {
        const newQty = item.quantity + delta;
        return { ...item, quantity: Math.min(Math.max(1, newQty), item.stock) };
      }
      return item;
    }));
  };

  const removeFromCart = (id) => setCartItems(cartItems.filter(i => i._id !== id));

  const handleDocumentoChange = async (e) => {
    let val = e.target.value.replace(/\D/g, '');
    setDocumento(val);
    if (val.length === 8 || val.length === 11) {
      setIsConsulting(true);
      const tipo = val.length === 8 ? 'dni' : 'ruc';
      try {
        const res = await api.get(`/consultar/${tipo}/${val}`);
        if (res.data.success) {
          const d = res.data.data;
          setNombreCliente(tipo === 'dni' ? `${d.nombres} ${d.ape_paterno} ${d.ape_materno}` : (d.razon_social || d.nombre_o_razon_social));
          if (tipo === 'ruc' && d.direccion) setDireccion(d.direccion);
        }
      } catch (err) { setNombreCliente("No encontrado"); }
      finally { setIsConsulting(false); }
    }
  };

  const total = cartItems.reduce((acc, i) => acc + (i.precio * i.quantity), 0);
  const subtotalBase = total / 1.18;
  const igvCalculado = total - subtotalBase;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0) return setStatus({ isOpen: true, title: 'Error', message: 'Selecciona al menos un producto', type: 'error' });

    try {
      const payload = {
        items: cartItems,
        cliente: {
          nombre: nombreCliente,
          numDoc: documento,
          direccion: direccion || 'Venta presencial',
          email: emailCliente, 
          tipoDoc: documento.length === 11 ? '01' : '03'
        },
        envio: 0,
        pago: { metodo: 'Contado' }
      };

      const res = await api.post('/orders', payload);
      if (res.data.success) {
        setStatus({ isOpen: true, title: 'Venta Exitosa', message: 'Orden registrada correctamente.', type: 'success' });
        setCartItems([]); setDocumento(''); setNombreCliente(''); setDireccion(''); setEmailCliente('');
        onSuccess();
      }
    } catch (err) { setStatus({ isOpen: true, title: 'Error', message: 'Fallo en la operación', type: 'error' }); }
  };

  return (
    <div className="msm-overlay">
      <div className="msm-modal-card">
        <header className="msm-modal-header">
          <div className="header-info-flex">
            <span className="header-icon-pos">🛒</span>
            <div>
              <h2>Punto de Venta Profesional</h2>
              <p>Facturación directa y control de inventario KitchenPro</p>
            </div>
          </div>
          <button className="msm-close-x" onClick={onClose}>&times;</button>
        </header>

        <div className="msm-main-layout">
          <section className="msm-catalog-section">
            <div className="msm-search-bar">
              <input 
                type="text" 
                placeholder="🔍 Buscar por artículo, marca o fabricante..." 
                value={searchTerm} 
                onChange={(e) => setSearchTerm(e.target.value)} 
              />
            </div>

            <div className="msm-tabs-container">
              {categories.map(cat => (
                <button 
                  key={cat} 
                  className={`msm-tab-btn ${activeTab === cat ? 'active' : ''}`}
                  onClick={() => setActiveTab(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="msm-grid-container">
              {displayedProducts.map(p => (
                <div key={p._id} className={`msm-product-card ${p.stock <= 0 ? 'out' : ''}`} onClick={() => addToCart(p)}>
                  <div className="p-img-area">
                    <img src={p.imagenUrl ? `${API_URL}${p.imagenUrl}` : '/placeholder.png'} alt={p.nombre} />
                    {p.stock > 0 && p.stock < 10 ? (
                      <span className="p-stock-warn">Bajo Stock</span>
                    ) : p.stock > 0 ? (
                      <span className="p-stock-badge">En Stock</span>
                    ) : (
                      <span className="p-stock-badge empty">Agotado</span>
                    )}
                  </div>
                  <div className="p-content-area">
                    <span className="p-brand">{p.marca}</span>
                    <h3 className="p-name">{p.nombre}</h3>
                    <div className="p-footer">
                      <div className="p-price-box">
                        <small>S/</small>
                        <span>{p.precio.toFixed(2)}</span>
                      </div>
                      <div className="p-stock-info">Disp: {p.stock}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <aside className="msm-checkout-section">
            <form onSubmit={handleSubmit} className="msm-pos-form">
              <div className="msm-cart-container">
                <h4 className="msm-aside-title">Detalle del Pedido</h4>
                {/* AREA CON SCROLL OBLIGATORIO */}
                <div className="cart-items-scroll">
                  {cartItems.length === 0 ? (
                    <div className="cart-empty-msg">Seleccione productos para facturar</div>
                  ) : (
                    cartItems.map(item => (
                      <div key={item._id} className="cart-item-row">
                        <div className="cart-info">
                          <strong title={item.nombre}>{item.nombre}</strong>
                          <small>S/ {item.precio.toFixed(2)}</small>
                        </div>
                        <div className="cart-controls">
                          <div className="qty-box">
                            <button type="button" onClick={() => updateQuantity(item._id, -1)}>−</button>
                            <span>{item.quantity}</span>
                            <button type="button" onClick={() => updateQuantity(item._id, 1)}>+</button>
                          </div>
                          <button type="button" className="btn-del" onClick={() => removeFromCart(item._id)}>✕</button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="msm-bottom-form">
                <div className="msm-client-data">
                  <div className="data-head">
                    <label>DATOS DEL CLIENTE</label>
                    <span className={documento.length === 11 ? 'tag ruc' : 'tag dni'}>
                      {documento.length === 11 ? 'FACTURA' : 'BOLETA'}
                    </span>
                  </div>
                  <div className="input-search-container">
                    <input type="text" placeholder="DNI o RUC..." maxLength="11" value={documento} onChange={handleDocumentoChange} required />
                  </div>
                  <input type="text" placeholder="Nombres / Razón Social" value={nombreCliente} readOnly className="readonly-input" required />
                  <input type="email" placeholder="Email (Opcional)" value={emailCliente} onChange={(e) => setEmailCliente(e.target.value)} />
                  {documento.length === 11 && (
                    <input type="text" placeholder="Dirección Fiscal" value={direccion} onChange={e => setDireccion(e.target.value)} required />
                  )}
                </div>

                <div className="msm-totals-box">
                  <div className="t-row"><span>Base Gravada</span> <span>S/ {subtotalBase.toFixed(2)}</span></div>
                  <div className="t-row"><span>IGV (18%)</span> <span>S/ {igvCalculado.toFixed(2)}</span></div>
                  <div className="t-row total"><span>TOTAL</span> <span>S/ {total.toFixed(2)}</span></div>
                </div>

                <button type="submit" className="btn-confirm-pos">REGISTRAR VENTA ⚡</button>
              </div>
            </form>
          </aside>
        </div>
      </div>

      <StatusModal 
        isOpen={status.isOpen} title={status.title} message={status.message} type={status.type} 
        onClose={() => { setStatus({...status, isOpen: false}); if(status.type==='success') onClose(); }} 
      />
    </div>
  );
};

export default ManualSaleModal;