const Order = require('../models/nosql/Order')
const Product = require('../models/nosql/Product');
const axios = require('axios');
const { poolMySQL: dbMySQL } = require('../config/db');
const { sendThankYouEmail } = require('../utils/mailer');
const { createInvoice } = require('./invoiceController'); 


exports.iniciarPagoDLocal = async (req, res) => {
    console.log("📥 Intento de pago iniciado...");
    try {
        const { items, total } = req.body;

        if (!items || !Array.isArray(items)) {
            console.error("❌ Error: 'items' no es un array");
            return res.status(400).json({ message: "Carrito inválido" });
        }

        const requestBody = {
            country: 'PE',
            currency: 'PEN',
            amount: Number(parseFloat(total).toFixed(2)),
            lang: 'es',
            success_url: 'http://localhost:5173/payment-success',
            back_url: 'http://localhost:5173/cart',
            items: items.map((i, idx) => ({
                id: `P-${idx + 1}`,
                name: String(i.nombre || i.name || "Producto").substring(0, 50),
                amount: Number(parseFloat(i.precio || i.amount || 0).toFixed(2)),
                quantity: parseInt(i.quantity || i.cantidad || 1)
            }))
        };

        console.log("📡 Enviando a dLocal...");

        const response = await axios.post(
            'https://api-sbx.dlocalgo.com/v1/payments',
            requestBody,
            {
                headers: {
                    'Authorization': `Bearer ${process.env.DLOCAL_API_KEY.trim()}:${process.env.DLOCAL_API_SECRET.trim()}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        console.log("✅ Respuesta de dLocal recibida!");
        
        // REGLA DE ORO: En dLocal Go el campo es 'redirect_url'
        const urlDePago = response.data.redirect_url;

        if (urlDePago) {
            console.log("🔗 URL detectada:", urlDePago);
            // ENVIAMOS UNA SOLA RESPUESTA Y TERMINAMOS CON RETURN
            return res.json({ success: true, checkout_url: urlDePago });
        } else {
            console.error("❌ dLocal no envió redirect_url:", response.data);
            return res.status(500).json({ success: false, message: "No se generó la URL" });
        }

    } catch (error) {
        console.error('❌ Error capturado:', error.response?.data || error.message);
        // Evitamos enviar doble respuesta si ya se enviaron cabeceras
        if (!res.headersSent) {
            return res.status(500).json({ 
                success: false, 
                message: "Error interno", 
                details: error.response?.data || error.message 
            });
        }
    }
};
exports.finalizarOrdenPagoExitoso = async (req, res) => {
    try {
        // 1. DESESTRUCTURACIÓN DE DATOS
        const { items, cliente, total, userId, envio, comprobante = {} } = req.body;

        // Movimos el log aquí abajo para que 'cliente' ya esté definido
        console.log("🛠️ Intentando procesar orden en Mongo para cliente:", cliente?.numDoc || "Desconocido");

        const serieFinal = comprobante.serie || (cliente.tipoDoc === '01' ? 'F001' : 'B001');
        const correlativoFinal = comprobante.correlativo || Math.floor(Math.random() * 999999) + 1;

        // EVITAR DUPLICADOS (MYSQL)
        const [reciente] = await dbMySQL.query(
            "SELECT id FROM facturas WHERE cliente_documento = ? AND fecha > NOW() - INTERVAL 1 MINUTE", 
            [cliente.numDoc]
        );

        if (reciente.length > 0) {
            console.log("🚫 Duplicado bloqueado: Ya se emitió un comprobante hace menos de un minuto.");
            return res.status(200).json({ 
                success: true, 
                message: "Comprobante ya generado anteriormente." 
            });
        }

        const totalFinal = parseFloat(total);
        const montoEnvio = parseFloat(envio || 0);
        const itemsProcesados = [];

        // 2. ACTUALIZACIÓN DE STOCK EN MONGODB
        for (const item of items) {
            const productId = item._id || item.productId;
            const productoReal = await Product.findById(productId);

            if (productoReal) {
                const cantidadAVender = Number(item.quantity || item.cantidad || 0);
                productoReal.stock -= cantidadAVender;
                await productoReal.save();

                itemsProcesados.push({
                    productId: productoReal._id,
                    nombre: productoReal.nombre,
                    cantidad: cantidadAVender,
                    precioUnitario: productoReal.precio,
                    subtotalItem: productoReal.precio * cantidadAVender
                });
            }
        }

        // 3. MONTOS PARA SUNAT
    

        const itemsSunat = itemsProcesados.map(item => {
            const valUnit = item.precioUnitario / 1.18;
            return {
                "codProducto": item.productId.toString().substring(0, 8),
                "descripcion": item.nombre,
                "unidad": "NIU",
                "cantidad": item.cantidad,
                "mtoBaseIgv": Number((valUnit * item.cantidad).toFixed(2)),
                "mtoValorUnitario": Number(valUnit.toFixed(2)),
                "mtoPrecioUnitario": Number(item.precioUnitario.toFixed(2)),
                "codeAfect": "10",
                "igvPorcent": 18,
                "igv": Number(((item.precioUnitario - valUnit) * item.cantidad).toFixed(2))
            };
        });

        if (montoEnvio > 0) {
            const valUnitEnvio = montoEnvio / 1.18;
            itemsSunat.push({
                "codProducto": "SERV-ENVIO",
                "descripcion": "SERVICIO DE ENVÍO / FLETE",
                "unidad": "ZZ", 
                "cantidad": 1,
                "mtoBaseIgv": Number(valUnitEnvio.toFixed(2)),
                "mtoValorUnitario": Number(valUnitEnvio.toFixed(2)),
                "mtoPrecioUnitario": Number(montoEnvio.toFixed(2)),
                "codeAfect": "10",
                "igvPorcent": 18,
                "igv": Number((montoEnvio - valUnitEnvio).toFixed(2))
            });
        }

        const subtotalBase = totalFinal / 1.18;
        const igvCalculado = totalFinal - subtotalBase;
        

        const ahora = new Date();

// 2. FORZAR FECHA PERÚ (Evita el salto de día por UTC)
// Esto genera "26/04/2026" según la zona horaria local
const fechaPeru = ahora.toLocaleDateString('es-PE', {
    timeZone: 'America/Lima',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
});

// 3. Formatear a YYYY-MM-DD (que es lo que pide MiApi)
const [dia, mes, anio] = fechaPeru.split('/');
const fechaFormateada = `${anio}-${mes}-${dia}`;

        const dataMiApi = {
            "claveSecreta": process.env.MIAPI_SECRET_KEY,
            "comprobante": {
                "tipoOperacion": "0101",
                "tipoDoc": cliente.tipoDoc === '01' ? "01" : "03",
                "serie": serieFinal,
                "correlativo": correlativoFinal.toString(),
                "fechaEmision": fechaFormateada,
                "horaEmision": ahora.toLocaleTimeString('es-PE', { timeZone: 'America/Lima', hour12: false }),
                "tipoMoneda": "PEN",
                "tipoPago": "Contado"
            },
            "cliente": {
                "codigoPais": "PE",
                "tipoDoc": cliente.tipoDoc === '01' ? "6" : "1",
                "numDoc": cliente.numDoc,
                "rznSocial": cliente.nombre,
                "direccion": cliente.direccion || "Chiclayo"
            },
            "items": itemsSunat
        };

        let miApiRes;
        try {
            miApiRes = await axios.post('https://miapi.cloud/apifact/invoice/create', dataMiApi, {
                headers: { 'Authorization': `Bearer ${process.env.MIAPI_BEARER_TOKEN}` }
            });
        } catch (apiErr) {
            console.error("❌ Error de comunicación con MiApi:", apiErr.response?.data || apiErr.message);
            throw new Error("Fallo en la comunicación con SUNAT");
        }

        // 5. LIMPIADOR DE JSON
        let rawResponse = miApiRes.data;
        let cleanedData = {};

        if (typeof rawResponse === 'string') {
            try {
                const jsonStart = rawResponse.indexOf('{');
                const jsonEnd = rawResponse.lastIndexOf('}');
                if (jsonStart !== -1 && jsonEnd !== -1) {
                    const jsonString = rawResponse.substring(jsonStart, jsonEnd + 1);
                    cleanedData = JSON.parse(jsonString);
                }
            } catch (e) {
                console.error("❌ Error al parsear JSON sucio:", e);
            }
        } else {
            cleanedData = rawResponse;
        }

        // 6. EXTRACTOR DE LINKS
        const sunat = cleanedData.respuesta || {};
        const linkPDF = sunat["pdf-a4"] || "";
        const linkTicket = sunat["pdf-ticket"] || "";
        const linkXML = sunat["xml-firmado"] || "";
        const linkXMLNoFirmado = sunat["xml-sin-firmar"] || "";

        // 7. GUARDAR EN MONGODB
        const nuevaOrden = new Order({
            user: userId || "000000000000000000000000",
            items: itemsProcesados,
            cliente: {
                tipoDocumento: cliente.tipoDoc === '01' ? 'RUC' : 'DNI',
                numeroDocumento: cliente.numDoc,
                nombreCompleto: cliente.nombre,
                direccion: cliente.direccion || 'Recojo en tienda'
            },
            envio: montoEnvio,
            montos: { subtotal: subtotalBase, igv: igvCalculado, totalAmount: totalFinal },
            comprobante: {
                tipo: cliente.tipoDoc === '01' ? 'Factura' : 'Boleta',
                serie: serieFinal,
                correlativo: correlativoFinal,
                pdfUrl: linkPDF,
                xmlUrl: linkXML,
                ticketUrl: linkTicket
            },
            status: 'Canjeado',
            metodoPago: 'tarjeta'
        });

        // Definimos la variable fuera para que el bloque de MySQL pueda usarla
        let ordenGuardada;

        try {
            ordenGuardada = await nuevaOrden.save();
            console.log("✅ ORDEN GUARDADA EN MONGO. ID:", ordenGuardada._id);
        } catch (mongoErr) {
            console.error("❌ ERROR ESPECÍFICO DE MONGOOSE:", mongoErr.message);
            throw mongoErr; // Relanzamos para que caiga en el catch principal
        }

        // 8. GUARDAR EN MYSQL (Auditoría SQL)
        try {
            const querySQL = `
                INSERT INTO facturas 
                (codigo_unico, fecha, medio_pago, cliente_nombre, cliente_documento, cliente_direccion, xml_sin_firmar, xml_firmado, pdf_a4, pdf_ticket, situacion, orden_id_mongo) 
                VALUES (?, NOW(), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;
            
            const valuesSQL = [
                `${serieFinal}-${String(correlativoFinal).padStart(8, '0')}`,
                'Tarjeta (dLocal Go)',
                cliente.nombre,
                cliente.numDoc,
                cliente.direccion || 'Recojo en tienda',
                linkXMLNoFirmado, 
                linkXML,          
                linkPDF,          
                linkTicket,       
                'Canjeado',
                ordenGuardada._id.toString() // Usamos el ID generado arriba
            ];

            await dbMySQL.query(querySQL, valuesSQL);
            console.log("✅ MySQL: Links de SUNAT guardados correctamente.");

        } catch (sqlErr) {
            console.error("⚠️ Error MySQL al guardar auditoría:", sqlErr.message);
            // No lanzamos error aquí para no anular la respuesta al cliente si Mongo ya funcionó
        }

        // 9. RESPUESTA FINAL AL FRONTEND
        return res.status(201).json({ 
            success: true, 
            message: "Orden procesada y facturada con éxito",
            orderId: ordenGuardada._id,
            pdfUrl: linkPDF
        });

    } catch (error) {
        console.error("❌ Error crítico en finalizarOrdenPagoExitoso:", error);
        if (!res.headersSent) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
};
exports.crearOrdenManual = async (req, res) => {
    try {
        const { items, cliente, pago, userId, envio } = req.body;

        let sumaProductos = 0;
        const itemsProcesados = [];
        const montoEnvio = parseFloat(envio || 0);

        // 1. PROCESAMIENTO DE ITEMS Y STOCK
        for (const item of items) {
            const productId = item._id || item.productId || item.id;
            const productoReal = await Product.findById(productId);

            if (!productoReal) {
                continue; 
            }

            const cantidadAVender = Number(item.quantity || item.cantidad || 0);

            if (productoReal.stock < cantidadAVender) {
                return res.status(400).json({ 
                    success: false, 
                    message: `Stock insuficiente para ${productoReal.nombre}. Quedan: ${productoReal.stock}` 
                });
            }

            // Descuento de stock físico
            productoReal.stock -= cantidadAVender;
            await productoReal.save(); 

            const importeItem = productoReal.precio * cantidadAVender;
            sumaProductos += importeItem;

            itemsProcesados.push({
                productId: productoReal._id,
                nombre: productoReal.nombre,
                cantidad: cantidadAVender,
                precioUnitario: productoReal.precio,
                subtotalItem: importeItem
            });
        }

        // 2. CÁLCULOS FINANCIEROS
        const totalFinal = sumaProductos + montoEnvio;
        const subtotalBase = totalFinal / 1.18;
        const igvCalculado = totalFinal - subtotalBase;

        // 3. FORMATEO DE MÉTODO DE PAGO
        let metodoPagoFormateado = 'efectivo'; 
        const mto = pago?.metodo?.toLowerCase();

        if (mto === 'tarjeta' || mto === 'credito') {
            metodoPagoFormateado = 'tarjeta';
        } else if (mto === 'yape' || mto === 'plin' || mto === '📱 yape') {
            metodoPagoFormateado = 'yape';
        } else {
            metodoPagoFormateado = 'efectivo';
        }

        // 4. CREACIÓN DEL OBJETO DE ORDEN (MONGODB)
        const nuevaOrden = new Order({
            user: userId || "000000000000000000000000", 
            items: itemsProcesados,
            cliente: {
                tipoDocumento: cliente.tipoDoc === '01' ? 'RUC' : 'DNI',
                numeroDocumento: cliente.numDoc,
                nombreCompleto: cliente.nombre,
                direccion: cliente.direccion || 'Recojo en tienda',
                email: cliente.email || null // 👈 Guardamos el email si viene del modal
            },
            comprobante: {
                tipo: cliente.tipoDoc === '01' ? 'Factura' : 'Boleta'
            },
            envio: montoEnvio,
            montos: {
                subtotal: subtotalBase,
                igv: igvCalculado,
                totalAmount: totalFinal
            },
            status: 'Pendiente', 
            metodoPago: metodoPagoFormateado 
        });

        // 5. PERSISTENCIA EN MONGODB
        const ordenGuardada = await nuevaOrden.save();

        // 6. ENVÍO DE CORREO ELECTRÓNICO (Opcional si el cliente dio su correo)
        if (cliente.email && cliente.email.trim() !== "") {
            try {
                // No usamos 'await' aquí para que la respuesta al cliente no tarde
                // El servidor enviará el correo en segundo plano
                sendThankYouEmail(cliente.email, cliente.nombre, totalFinal);
                console.log(`📧 Intento de envío de correo iniciado para: ${cliente.email}`);
            } catch (mailErr) {
                console.error("⚠️ Error al intentar disparar el proceso de email:", mailErr.message);
            }
        }

        // 7. RESPUESTA AL FRONTEND
        res.status(201).json({ 
            success: true, 
            message: "Orden registrada correctamente", 
            data: ordenGuardada 
        });

    } catch (error) {
        console.error("❌ Error en crearOrdenManual:", error.message);
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getOrders = async (req, res) => {
    try {
        const orders = await Order.find().sort({ createdAt: -1 }).lean();
        
        const ordenesFormateadas = orders.map(ord => {
            if (ord.status === 'Canjeado' && ord.comprobante) {
                ord.comprobante.codigo = `${ord.comprobante.serie}-${String(ord.comprobante.correlativo || 0).padStart(6, '0')}`;
                
                ord.comprobante.links = {
                    "pdf-a4": ord.comprobante.pdfUrl,
                    "xml-firmado": ord.comprobante.xmlUrl,
                    "pdf-ticket": ord.comprobante.ticketUrl 
                };
            }
            return ord;
        });

        res.json(ordenesFormateadas);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.canjearOrden = async (req, res) => {
    try {
        const { id } = req.params;
        
        const orden = await Order.findById(id);
        if (!orden) return res.status(404).json({ success: false, message: "Orden no encontrada" });
        if (orden.status === 'Canjeado') return res.status(400).json({ message: "Esta orden ya fue facturada" });

        const tipoDocCliente = orden.cliente.tipoDocumento === 'RUC' ? "6" : "1";
        const tipoComprobante = orden.cliente.tipoDocumento === 'RUC' ? "01" : "03";
        const serieGenerada = orden.cliente.tipoDocumento === 'RUC' ? "F001" : "B001";
        const correlativoGenerado = Math.floor(Math.random() * 99999) + 1; 

        const itemsSunat = orden.items.map(item => {
            const precioUnitario = item.precioUnitario; 
            const valorUnitario = precioUnitario / 1.18;
            const igvUnitario = precioUnitario - valorUnitario;

            return {
                "codProducto": item.productId ? item.productId.toString().substring(0, 8) : "PROD-GEN",
                "descripcion": item.nombre,
                "unidad": "NIU",
                "cantidad": item.cantidad,
                "mtoBaseIgv": valorUnitario * item.cantidad,
                "mtoValorUnitario": valorUnitario,
                "mtoPrecioUnitario": precioUnitario,
                "codeAfect": "10", 
                "igvPorcent": 18,
                "igv": igvUnitario * item.cantidad
            };
        });

        if (orden.envio && orden.envio > 0) {
    const valorUnitEnvio = orden.envio / 1.18;
    itemsSunat.push({
        "codProducto": "SERV-ENVIO",
        "descripcion": "SERVICIO DE ENVÍO / FLETE",
        "unidad": "ZZ", // Código SUNAT para servicios
        "cantidad": 1,
        "mtoBaseIgv": valorUnitEnvio,
        "mtoValorUnitario": valorUnitEnvio,
        "mtoPrecioUnitario": orden.envio,
        "codeAfect": "10", 
        "igvPorcent": 18,
        "igv": orden.envio - valorUnitEnvio
    });
}
        const ahora = new Date();
        const fechaPeru = ahora.toLocaleDateString('es-PE', { timeZone: 'America/Lima', year: 'numeric', month: '2-digit', day: '2-digit' });
        const [d, m, a] = fechaPeru.split('/');


        const dataMiApi = {
            "claveSecreta": process.env.MIAPI_SECRET_KEY, 
            "comprobante": {
                "tipoOperacion": "0101",
                "tipoDoc": tipoComprobante,
                "serie": serieGenerada,
                "correlativo": correlativoGenerado.toString(),
                "fechaEmision": new Date().toISOString().split('T')[0],
                "horaEmision": new Date().toTimeString().split(' ')[0],
                "tipoMoneda": "PEN",
                "tipoPago": "Contado", 
                "observacion": "Canje Venta POS Manual"
            },
            "cliente": {
                "codigoPais": "PE",
                "tipoDoc": tipoDocCliente,
                "numDoc": orden.cliente.numeroDocumento,
                "rznSocial": orden.cliente.nombreCompleto,
                "direccion": orden.cliente.direccion || "Chiclayo, Lambayeque"
            },
            "items": itemsSunat
        };

        const response = await axios.post('https://miapi.cloud/apifact/invoice/create', dataMiApi, {
            headers: {
                'Authorization': `Bearer ${process.env.MIAPI_BEARER_TOKEN}`,
                'Accept': 'application/json'
            }
        });

        const cleanJSON = (d) => {
            const firstBrace = d.indexOf("{");
            const lastBrace = d.lastIndexOf("}");
            if (firstBrace !== -1 && lastBrace !== -1) {
                const jsonString = d.slice(firstBrace, lastBrace + 1);
                try {
                    return JSON.parse(jsonString);
                } catch (err) {
                    return null;
                }
            }
            return null;
        };

        const apiRes = cleanJSON(typeof response.data === "string" ? response.data : JSON.stringify(response.data));

if (!apiRes || !apiRes.respuesta || !apiRes.respuesta["pdf-a4"]) {
    return res.status(400).json({ success: false, message: "Error en respuesta de SUNAT/MiAPI" });
}

// --- AQUÍ EMPIEZA EL CAMBIO ---

// 1. Preparamos el objeto con la estructura que definimos para MySQL
const dataParaMySQL = {
    codigo: `${serieGenerada}-${correlativoGenerado.toString().padStart(8, "0")}`,
    fecha: new Date(),
    medioPago: "Contado",
    cliente: {
        nombre: orden.cliente.nombreCompleto,
        documento: orden.cliente.numeroDocumento,
        direccion: orden.cliente.direccion
    },
    links: {
        "xml-sin-firmar": apiRes.respuesta["xml-sin-firmar"],
        "xml-firmado": apiRes.respuesta["xml-firmado"],
        "pdf-a4": apiRes.respuesta["pdf-a4"],
        "pdf-ticket": apiRes.respuesta["pdf-ticket"]
    },
    situacion: "Canjeado",
    orden_id_mongo: orden._id.toString() // Esto vincula tu MySQL con el pedido en Mongo
};

// 2. LLAMAMOS A LA FUNCIÓN QUE GUARDA EN MYSQL (en lugar de Invoice.save())
// Importante: Debes importar createInvoice desde tu invoiceController

const invoiceGuardadaEnMySQL = await createInvoice(dataParaMySQL); 

// 3. ACTUALIZAMOS LA ORDEN EN MONGODB (Para que el cliente vea su PDF)
orden.status = 'Canjeado';
orden.comprobante.tipo = orden.cliente.tipoDocumento === 'RUC' ? 'Factura' : 'Boleta';
orden.comprobante.serie = serieGenerada;
orden.comprobante.correlativo = correlativoGenerado;
orden.comprobante.pdfUrl = apiRes.respuesta["pdf-a4"];
orden.comprobante.xmlUrl = apiRes.respuesta["xml-firmado"];
orden.comprobante.ticketUrl = apiRes.respuesta["pdf-ticket"];

await orden.save();

// 4. RESPONDEMOS AL FRONTEND
res.json({ 
    success: true, 
    message: "Canje exitoso con SUNAT. Registrado en Auditoría SQL.", 
    data: invoiceGuardadaEnMySQL 
});

    } catch (error) {
        res.status(500).json({ success: false, message: "Falla de comunicación con el PSE (MiAPI)" });
    }
};

exports.getOrdersByUser = async (req, res) => {
    try {
        const { userId } = req.params;
        const orders = await Order.find({ user: userId }).sort({ createdAt: -1 });
        
        if (!orders) {
            return res.status(200).json([]); 
        }

        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: "Error interno del servidor" });
    }
};