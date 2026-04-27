const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  // Referencia al usuario que realizó la venta (Admin o Cliente)
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  // Detalle de productos comprados
  items: [{
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    nombre: String,
    cantidad: Number,
    precioUnitario: Number,
    subtotalItem: Number
  }],

  // Datos del receptor del comprobante
  cliente: {
    tipoDocumento: { type: String, enum: ['DNI', 'RUC'], required: true },
    numeroDocumento: { type: String, required: true },
    nombreCompleto: { type: String, required: true }, 
    email: { type: String, default: null }, // 👈 NUEVO: Para envío de agradecimiento y comprobante
    direccion: { type: String, default: 'Chiclayo, Lambayeque' }
  },

  // Información de facturación vinculada a MySQL/SUNAT
  comprobante: {
    tipo: { type: String, enum: ['Boleta', 'Factura'], required: true },
    serie: String,
    correlativo: Number,
    pdfUrl: String,
    xmlUrl: String,
    ticketUrl: String
  },

  envio: { type: Number, default: 0 }, 

  // Desglose financiero
  montos: {
    subtotal: { type: Number, required: true },
    igv: { type: Number, required: true },
    totalAmount: { type: Number, required: true }
  },

  // Configuración de la transacción
  metodoPago: { type: String, enum: ['tarjeta', 'yape', 'efectivo'], default: 'tarjeta' },
  metodoEnvio: { type: String, enum: ['tienda', 'domicilio'], default: 'tienda' },
  status: { type: String, default: 'Procesando' }, // Ej: Procesando, Pendiente, Canjeado, Anulado
  
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', orderSchema);