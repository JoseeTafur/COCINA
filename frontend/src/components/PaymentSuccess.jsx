import React, { useEffect, useState, useRef } from 'react'; // 1. Importamos useRef
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import '../styles/PaymentSuccess.css';

const PaymentSuccess = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [status, setStatus] = useState('processing');
    
    // 2. Definimos una referencia para rastrear si la facturación ya se disparó
    const isProcessing = useRef(false);

    useEffect(() => {
        const finalizeTransaction = async () => {
            // 3. Verificación del Candado: Si ya está procesando o terminó, salimos.
            if (isProcessing.current) return;

            const pendingData = JSON.parse(localStorage.getItem('pendingOrder'));
            const user = JSON.parse(localStorage.getItem('user'));

            if (!pendingData) {
                navigate('/');
                return;
            }

            // Marcamos como procesando inmediatamente para bloquear intentos simultáneos
            isProcessing.current = true;

            try {
                const response = await axios.post('http://localhost:3000/api/orders/finalize-online', {
                    ...pendingData,
                    userId: user?._id || "000000000000000000000000",
                    pagoStatus: 'PAID_DLOCAL',
                    comprobante: {
                        serie: pendingData.cliente.tipoDoc === '01' ? 'F001' : 'B001',
                        correlativo: Math.floor(Math.random() * 899999) + 100000
                    }
                });

                if (response.data.success) {
                    setStatus('success');
                    
                    localStorage.removeItem('pendingOrder');
                    localStorage.removeItem('cart');
                    window.dispatchEvent(new Event('cartUpdated'));

                    // 2. Cambiamos la ruta aquí también
                    setTimeout(() => navigate('/mis-compras'), 5000);
                } else {
                    setStatus('error');
                    isProcessing.current = false; // Si falló por lógica, permitimos reintento si es necesario
                }
                
            } catch (err) {
                console.error("Error crítico al facturar:", err);
                setStatus('error');
                isProcessing.current = false;
            }
        };

        finalizeTransaction();
    }, [navigate, location]);

    return (
        <div className="ps-container">
            <div className={`ps-card ${status}`}>
                {status === 'processing' && (
                    <div className="content">
                        <div className="ps-loader"></div>
                        <h1>Validando Transacción...</h1>
                        <p>Verificando el pago con dLocal para emitir tu comprobante SUNAT.</p>
                    </div>
                )}

                {status === 'success' && (
                    <div className="content">
                        <div className="ps-icon success">✅</div>
                        <h1>¡Compra Exitosa!</h1>
                        <p>Tu pago ha sido confirmado y el comprobante electrónico se generó correctamente.</p>
                        <div className="next-steps">
                            {/* 1. Cambiamos la ruta del botón */}
                            <button onClick={() => navigate('/mis-compras')} className="ps-btn-primary">
                                Ver mis compras
                            </button>
                        </div>
                        <small>Serás redirigido a tu historial en unos segundos...</small>
                    </div>
                )}

                {status === 'error' && (
                    <div className="content">
                        <div className="ps-icon error">❌</div>
                        <h1>Atención</h1>
                        <p>El pago se procesó, pero hubo un inconveniente al conectar con SUNAT.</p>
                        <p>No te preocupes, tu pedido está registrado. Soporte técnico generará tu comprobante manualmente.</p>
                        <button onClick={() => navigate('/')} className="ps-btn-secondary">Volver al Inicio</button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PaymentSuccess;