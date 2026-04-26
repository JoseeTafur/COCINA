const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    nombre: String,
    cantidad: Number,
    precioUnitario: Number,
    subtotalItem: Number
  }],
  cliente: {
    tipoDocumento: { type: String, enum: ['DNI', 'RUC'], required: true },
    numeroDocumento: { type: String, required: true },
    nombreCompleto: { type: String, required: true }, 
    direccion: { type: String, default: 'Chiclayo, Lambayeque' }
  },
  comprobante: {
    tipo: { type: String, enum: ['Boleta', 'Factura'], required: true },
    serie: String,
    correlativo: Number,
    pdfUrl: String,
    xmlUrl: String,
    ticketUrl: String
  },
  envio: { type: Number, default: 0 }, 
  montos: {
    subtotal: { type: Number, required: true },
    igv: { type: Number, required: true },
    totalAmount: { type: Number, required: true }
  },
  metodoPago: { type: String, enum: ['tarjeta', 'yape', 'efectivo'], default: 'tarjeta' },
  metodoEnvio: { type: String, enum: ['tienda', 'domicilio'], default: 'tienda' },
  status: { type: String, default: 'Procesando' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', orderSchema);