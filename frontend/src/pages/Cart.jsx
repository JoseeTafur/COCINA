import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import '../styles/Cart.css';

// --- CONSTANTES DE NEGOCIO ---
const SUCURSALES = [
    { id: 'chiclayo-centro', nombre: 'Sucursal Chiclayo Centro' },
    { id: 'lambayeque', nombre: 'Sucursal Lambayeque' }
];

const DISTRITOS_DELIVERY = [
    { id: 'cix', nombre: 'Chiclayo', costo: 10.00 },
    { id: 'jlo', nombre: 'J.L. Ortiz', costo: 12.00 },
    { id: 'pimentel', nombre: 'Pimentel', costo: 15.00 },
    { id: 'la-victoria', nombre: 'La Victoria', costo: 10.00 }
];

const Cart = () => {
    const API_URL = "http://localhost:3000";
    
    // Estados del Carrito
    const [cartItems, setCartItems] = useState([]);
    const [isProcessing, setIsProcessing] = useState(false);

    // Estados de Identidad y Facturación
    const [documento, setDocumento] = useState('');
    const [nombreCliente, setNombreCliente] = useState('');
    const [tipoComprobante, setTipoComprobante] = useState('03'); // 03=Boleta, 01=Factura
    const [isConsulting, setIsConsulting] = useState(false);

    // Estados de Logística
    const [shippingMethod, setShippingMethod] = useState('tienda');
    const [sucursalSelected, setSucursalSelected] = useState(SUCURSALES[0].id);
    const [distritoSelected, setDistritoSelected] = useState(DISTRITOS_DELIVERY[0].id);
    const [direccion, setDireccion] = useState('');

    // --- CARGA INICIAL Y PERSISTENCIA ---
    useEffect(() => {
        const savedCart = JSON.parse(localStorage.getItem('cart')) || [];
        setCartItems(savedCart);
    }, []);

    const saveAndSetCart = (newCart) => {
        setCartItems(newCart);
        localStorage.setItem('cart', JSON.stringify(newCart));
        // Disparamos evento para que el Navbar actualice el contador si lo tienes
        window.dispatchEvent(new Event('cartUpdated'));
    };

    // --- LÓGICA DE PRODUCTOS ---
    const updateQuantity = (id, delta) => {
        const updatedCart = cartItems.map(item => {
            if (item._id === id) {
                const newQty = item.quantity + delta;
                return { ...item, quantity: newQty > 0 ? newQty : 1 };
            }
            return item;
        });
        saveAndSetCart(updatedCart);
    };

    const removeFromCart = (id) => {
        if (window.confirm('¿Deseas quitar este producto de tu selección?')) {
            const updatedCart = cartItems.filter(item => item._id !== id);
            saveAndSetCart(updatedCart);
        }
    };

    // --- LÓGICA DE CONSULTA API (DNI/RUC) ---
    const handleDocumentoChange = async (e) => {
        let val = e.target.value.replace(/\D/g, '');
        setDocumento(val);

        if (val.length === 8 || val.length === 11) {
            setIsConsulting(true);
            const tipo = val.length === 8 ? 'dni' : 'ruc';
            setTipoComprobante(val.length === 8 ? '03' : '01');

            try {
                const res = await axios.get(`${API_URL}/api/consultar/${tipo}/${val}`);
                if (res.data.success) {
                    const d = res.data.data;
                    const nombre = tipo === 'dni' 
                        ? `${d.nombres} ${d.ape_paterno} ${d.ape_materno}` 
                        : (d.razon_social || d.nombre_o_razon_social);
                    setNombreCliente(nombre);
                }
            } catch (err) {
                setNombreCliente("Documento no encontrado");
            } finally {
                setIsConsulting(false);
            }
        }
    };

    // --- CÁLCULOS FINANCIEROS (CON IGV 18%) ---
    const subtotalProductos = cartItems.reduce((acc, item) => acc + (item.precio * item.quantity), 0);
    const distObj = DISTRITOS_DELIVERY.find(d => d.id === distritoSelected);
    const costoEnvioReal = shippingMethod === 'tienda' ? 0 : (subtotalProductos > 5000 ? 0 : (distObj?.costo || 0));
    
    const totalFinal = subtotalProductos + costoEnvioReal;
    
    // Cálculo de Base e IGV (Precios ya incluyen IGV)
    const baseGravada = totalFinal / 1.18;
    const igvCalculado = totalFinal - baseGravada;

    // --- PROCESAR PAGO CON DLOCAL ---
    const handleCheckoutDLocal = async () => {
        if (!documento || nombreCliente === "Documento no encontrado" || !nombreCliente) {
            return alert("Por favor, ingresa un DNI/RUC válido.");
        }
        if (shippingMethod === 'domicilio' && !direccion) {
            return alert("La dirección de entrega es obligatoria para delivery.");
        }

        setIsProcessing(true);

        // Guardamos todo el contexto para recuperarlo en la página de éxito
        const pendingOrder = {
            items: cartItems,
            envio: costoEnvioReal,
            total: totalFinal,
            cliente: {
                numDoc: documento,
                nombre: nombreCliente,
                tipoDoc: tipoComprobante,
                direccion: shippingMethod === 'domicilio' ? direccion : 'Recojo en Tienda'
            }
        };
        localStorage.setItem('pendingOrder', JSON.stringify(pendingOrder));

        try {
            const res = await axios.post(`${API_URL}/api/orders/checkout-online`, {
                items: cartItems,
                total: totalFinal
            });

            if (res.data.checkout_url) {
                // Redirección directa a la pasarela
                window.location.href = res.data.checkout_url;
            }
        } catch (err) {
            console.error("Error al conectar con dLocal:", err);
            alert("No se pudo iniciar la pasarela de pago. Revisa la consola.");
            setIsProcessing(false);
        }
    };

    return (
        <div className="cart-viewport">
            <div className="cart-wrapper">
                <header className="cart-page-header">
                    <div className="header-info">
                        <h1>🛒 Tu Selección Tecnológica</h1>
                        <p>Tienes <strong>{cartItems.length} artículos</strong> listos para procesar</p>
                    </div>
                    <Link to="/productos" className="btn-back">← Seguir Comprando</Link>
                </header>

                {cartItems.length === 0 ? (
                    <div className="cart-empty-state">
                        <div className="empty-illust">🪐</div>
                        <h2>Tu carrito está vacío</h2>
                        <Link to="/productos" className="btn-primary-action">Explorar Catálogo</Link>
                    </div>
                ) : (
                    <div className="cart-main-grid">
                        {/* SECCIÓN IZQUIERDA: LISTA DE PRODUCTOS */}
                        <div className="cart-items-section">
                            {cartItems.map(item => (
                                <div key={item._id} className="cart-card">
                                    <div className="cart-card-img">
                                        <img src={`${API_URL}${item.imagenUrl}`} alt={item.nombre} />
                                    </div>
                                    <div className="cart-card-details">
                                        <span className="item-brand">{item.marca}</span>
                                        <h3>{item.nombre}</h3>
                                        <p className="unit-price">Precio unitario: S/ {item.precio.toFixed(2)}</p>
                                    </div>
                                    <div className="cart-card-controls">
                                        <div className="qty-selector">
                                            <button onClick={() => updateQuantity(item._id, -1)}>−</button>
                                            <span>{item.quantity}</span>
                                            <button onClick={() => updateQuantity(item._id, 1)}>+</button>
                                        </div>
                                    </div>
                                    <div className="cart-card-price">
                                        <span className="total-item-price">S/ {(item.precio * item.quantity).toFixed(2)}</span>
                                    </div>
                                    <button className="btn-delete-item" onClick={() => removeFromCart(item._id)}>✕</button>
                                </div>
                            ))}
                        </div>

                        {/* SECCIÓN DERECHA: FACTURACIÓN Y RESUMEN */}
                        <aside className="cart-summary-sidebar">
                            <div className="summary-card">
                                <h3 className="section-title">1. Datos de Facturación</h3>
                                <div className="billing-form">
                                    <div className="input-group">
                                        <input 
                                            type="text" 
                                            placeholder="DNI o RUC" 
                                            maxLength="11"
                                            value={documento} 
                                            onChange={handleDocumentoChange} 
                                        />
                                        {isConsulting && <div className="spinner-mini"></div>}
                                    </div>
                                    <input 
                                        type="text" 
                                        value={nombreCliente} 
                                        readOnly 
                                        className="input-readonly" 
                                        placeholder="Razón Social / Nombres" 
                                    />
                                    <p className="doc-hint">Usaremos estos datos para tu {tipoComprobante === '01' ? 'Factura' : 'Boleta'}.</p>
                                </div>

                                <h3 className="section-title">2. Método de Envío</h3>
                                <div className="shipping-options-grid">
                                    <div 
                                        className={`ship-card ${shippingMethod === 'tienda' ? 'active' : ''}`}
                                        onClick={() => setShippingMethod('tienda')}
                                    >
                                        <strong>🏬 Recojo</strong>
                                        <span>Gratis</span>
                                    </div>
                                    <div 
                                        className={`ship-card ${shippingMethod === 'domicilio' ? 'active' : ''}`}
                                        onClick={() => setShippingMethod('domicilio')}
                                    >
                                        <strong>🚚 Delivery</strong>
                                        <span>S/ {distObj?.costo.toFixed(2)}</span>
                                    </div>
                                </div>

                                {shippingMethod === 'tienda' ? (
                                    <select className="cart-select" value={sucursalSelected} onChange={(e) => setSucursalSelected(e.target.value)}>
                                        {SUCURSALES.map(s => <option key={s.id} value={s.id}>{s.nombre}</option>)}
                                    </select>
                                ) : (
                                    <div className="delivery-fields">
                                        <select className="cart-select" value={distritoSelected} onChange={(e) => setDistritoSelected(e.target.value)}>
                                            {DISTRITOS_DELIVERY.map(d => <option key={d.id} value={d.id}>{d.nombre}</option>)}
                                        </select>
                                        <input 
                                            type="text" 
                                            placeholder="Dirección exacta en Chiclayo" 
                                            value={direccion}
                                            onChange={(e) => setDireccion(e.target.value)}
                                        />
                                    </div>
                                )}

                                <div className="summary-divider"></div>

                                <div className="summary-details">
                                    <div className="summary-row">
                                        <span>Base Gravada</span>
                                        <span>S/ {baseGravada.toFixed(2)}</span>
                                    </div>
                                    <div className="summary-row">
                                        <span>IGV (18%)</span>
                                        <span>S/ {igvCalculado.toFixed(2)}</span>
                                    </div>
                                    <div className="summary-row">
                                        <span>Costo de Envío</span>
                                        <span>S/ {costoEnvioReal.toFixed(2)}</span>
                                    </div>
                                    <div className="summary-divider"></div>
                                    <div className="summary-row total-row">
                                        <strong>Total a Pagar</strong>
                                        <strong>S/ {totalFinal.toFixed(2)}</strong>
                                    </div>
                                </div>

                                <button 
                                    className="btn-main-pay" 
                                    onClick={handleCheckoutDLocal}
                                    disabled={isProcessing || cartItems.length === 0}
                                >
                                    {isProcessing ? "Conectando..." : "🚀 Pagar con dLocal Go"}
                                </button>
                                <p className="secure-footer">🔒 Transacción segura vía dLocal Go</p>
                            </div>
                        </aside>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Cart;