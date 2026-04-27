import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import ConfirmModal from '../components/ConfirmModal'; 
import '../styles/Cart.css';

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
    const navigate = useNavigate();
    const API_URL = "http://localhost:3000";
    
    const [cartItems, setCartItems] = useState([]);
    const [isProcessing, setIsProcessing] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [itemToDelete, setItemToDelete] = useState(null);

    const [documento, setDocumento] = useState('');
    const [nombreCliente, setNombreCliente] = useState('');
    const [tipoComprobante, setTipoComprobante] = useState('03');
    const [isConsulting, setIsConsulting] = useState(false);

    const [shippingMethod, setShippingMethod] = useState('tienda');
    const [sucursalSelected, setSucursalSelected] = useState(SUCURSALES[0].id);
    const [distritoSelected, setDistritoSelected] = useState(DISTRITOS_DELIVERY[0].id);
    const [direccion, setDireccion] = useState('');

    useEffect(() => {
        // 1. VERIFICACIÓN DE SESIÓN (AUTH GUARD)
        const user = JSON.parse(localStorage.getItem('user'));
        if (!user) {
            navigate('/login'); // Si no hay usuario, fuera al login
            return;
        }

        // 2. CARGA DEL CARRITO
        const savedCart = JSON.parse(localStorage.getItem('cart')) || [];
        setCartItems(savedCart);
    }, [navigate]);

    const saveAndSetCart = (newCart) => {
        setCartItems(newCart);
        localStorage.setItem('cart', JSON.stringify(newCart));
        window.dispatchEvent(new Event('cartUpdated'));
    };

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

    const requestDelete = (item) => {
        setItemToDelete(item);
        setShowConfirm(true);
    };

    const confirmDelete = () => {
        const updatedCart = cartItems.filter(item => item._id !== itemToDelete._id);
        saveAndSetCart(updatedCart);
        setShowConfirm(false);
        setItemToDelete(null);
    };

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

    const subtotalProductos = cartItems.reduce((acc, item) => acc + (item.precio * item.quantity), 0);
    const distObj = DISTRITOS_DELIVERY.find(d => d.id === distritoSelected);
    const costoEnvioReal = shippingMethod === 'tienda' ? 0 : (subtotalProductos > 5000 ? 0 : (distObj?.costo || 0));
    const totalFinal = subtotalProductos + costoEnvioReal;
    const baseGravada = totalFinal / 1.18;
    const igvCalculado = totalFinal - baseGravada;

    const handleCheckoutDLocal = async () => {
        if (!documento || nombreCliente === "Documento no encontrado" || !nombreCliente) {
            return alert("Por favor, ingresa un DNI/RUC válido.");
        }
        if (shippingMethod === 'domicilio' && !direccion) {
            return alert("La dirección de entrega es obligatoria.");
        }

        setIsProcessing(true);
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
                window.location.href = res.data.checkout_url;
            }
        } catch (err) {
            alert("Error al conectar con la pasarela.");
            setIsProcessing(false);
        }
    };

    return (
        <div className="cart-root animate-fade-in">
            <div className="cart-container">
                <header className="cart-header">
                    <div className="header-left">
                        <h1>MI CARRITO</h1>
                        <p>Estás a un paso de potenciar tu negocio.</p>
                    </div>
                    <Link to="/productos" className="btn-continue">SEGUIR COMPRANDO</Link>
                </header>

                {cartItems.length === 0 ? (
                    <div className="cart-empty">
                        <span className="empty-icon">🛒</span>
                        <h2>Tu carrito está vacío</h2>
                        <p>Parece que aún no has añadido equipos a tu selección.</p>
                        <Link to="/productos" className="btn-go-shop">VER CATÁLOGO</Link>
                    </div>
                ) : (
                    <div className="cart-grid">
                        <section className="cart-items">
                            <h2 className="section-label">EQUIPOS SELECCIONADOS</h2>
                            {cartItems.map(item => (
                                <div key={item._id} className="cart-item-card">
                                    <div className="item-img">
                                        <img src={`${API_URL}${item.imagenUrl}`} alt={item.nombre} />
                                    </div>
                                    <div className="item-info">
                                        <small>{item.marca}</small>
                                        <h3>{item.nombre}</h3>
                                        <span className="unit-price">S/ {item.precio.toFixed(2)} c/u</span>
                                    </div>
                                    <div className="item-qty">
                                        <div className="qty-stepper">
                                            <button onClick={() => updateQuantity(item._id, -1)}>−</button>
                                            <input type="number" value={item.quantity} readOnly />
                                            <button onClick={() => updateQuantity(item._id, 1)}>+</button>
                                        </div>
                                    </div>
                                    <div className="item-subtotal">
                                        S/ {(item.precio * item.quantity).toFixed(2)}
                                    </div>
                                    <button className="item-remove" onClick={() => requestDelete(item)}>✕</button>
                                </div>
                            ))}
                        </section>

                        <aside className="cart-checkout">
                            <div className="checkout-card">
                                <section className="checkout-section">
                                    <h3>1. DATOS DE FACTURACIÓN</h3>
                                    <div className="billing-box">
                                        <div className="input-with-loader">
                                            <input 
                                                type="text" placeholder="DNI o RUC" maxLength="11"
                                                value={documento} onChange={handleDocumentoChange} 
                                            />
                                            {isConsulting && <div className="loader-dots"></div>}
                                        </div>
                                        <input 
                                            type="text" value={nombreCliente} readOnly 
                                            className="input-readonly" placeholder="Nombres / Razón Social" 
                                        />
                                        <p className="billing-hint">Generaremos una <strong>{tipoComprobante === '01' ? 'Factura' : 'Boleta'}</strong> electrónica.</p>
                                    </div>
                                </section>

                                <section className="checkout-section">
                                    <h3>2. LOGÍSTICA DE ENTREGA</h3>
                                    <div className="shipping-toggle">
                                        <button 
                                            className={shippingMethod === 'tienda' ? 'active' : ''} 
                                            onClick={() => setShippingMethod('tienda')}
                                        >🏬 RECOJO</button>
                                        <button 
                                            className={shippingMethod === 'domicilio' ? 'active' : ''} 
                                            onClick={() => setShippingMethod('domicilio')}
                                        >🚚 DELIVERY</button>
                                    </div>

                                    {shippingMethod === 'tienda' ? (
                                        <select className="input-select" value={sucursalSelected} onChange={(e) => setSucursalSelected(e.target.value)}>
                                            {SUCURSALES.map(s => <option key={s.id} value={s.id}>{s.nombre}</option>)}
                                        </select>
                                    ) : (
                                        <div className="delivery-inputs">
                                            <select className="input-select" value={distritoSelected} onChange={(e) => setDistritoSelected(e.target.value)}>
                                                {DISTRITOS_DELIVERY.map(d => <option key={d.id} value={d.id}>{d.nombre}</option>)}
                                            </select>
                                            <input 
                                                type="text" placeholder="Dirección exacta de entrega" 
                                                value={direccion} onChange={(e) => setDireccion(e.target.value)} 
                                            />
                                        </div>
                                    )}
                                </section>

                                <div className="order-summary">
                                    <div className="summary-line"><span>Subtotal</span> <span>S/ {subtotalProductos.toFixed(2)}</span></div>
                                    <div className="summary-line"><span>Costo de Envío</span> <span>{costoEnvioReal === 0 ? 'GRATIS' : `S/ ${costoEnvioReal.toFixed(2)}`}</span></div>
                                    <div className="summary-line"><span>IGV (18%)</span> <span>S/ {igvCalculado.toFixed(2)}</span></div>
                                    <div className="summary-total">
                                        <span>TOTAL</span>
                                        <span>S/ {totalFinal.toFixed(2)}</span>
                                    </div>
                                </div>

                                <button 
                                    className="btn-checkout" 
                                    onClick={handleCheckoutDLocal}
                                    disabled={isProcessing || cartItems.length === 0}
                                >
                                    {isProcessing ? "PROCESANDO..." : "PAGAR"}
                                </button>
                                <p className="secure-tag">🔒 Pago 100% seguro y encriptado</p>
                            </div>
                        </aside>
                    </div>
                )}
            </div>

            <ConfirmModal 
                isOpen={showConfirm}
                onClose={() => setShowConfirm(false)}
                onConfirm={confirmDelete}
                title="¿Quitar producto?"
                message={`¿Estás seguro que deseas eliminar "${itemToDelete?.nombre}" de tu carrito?`}
                confirmText="SÍ, ELIMINAR"
                type="danger"
            />
        </div>
    );
};

export default Cart;