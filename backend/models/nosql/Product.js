const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  nombre: { 
    type: String, 
    required: [true, 'El nombre del utensilio/equipo es obligatorio'],
    trim: true 
  },
  descripcion: { type: String, required: true },
  precio: { type: Number, required: true, default: 0.0 },
  stock: { type: Number, required: true, default: 0 },
  categoria: { 
    type: String, 
    required: true,
    enum: ['menaje', 'cuchilleria', 'electrohogar', 'reposteria', 'utensilios', 'cristaleria'],
    trim: true 
  },
  marca: { type: String, required: true }, // Ej: Oster, Tramontina, Imusa
  imagenUrl: { type: String, default: '' },
  especificaciones: {
    material: { type: String }, // Acero quirúrgico, Teflón, Madera
    capacidad: { type: String }, // 5 Litros, 12 Piezas, etc.
    aptoLavavajillas: { type: Boolean, default: true }
  },
  fechaCreacion: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Product', productSchema);