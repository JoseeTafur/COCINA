// backend/routes/configRoutes.js
const express = require('express');
const router = express.Router();
const { getSerie, getConfig, getAndIncrementSerie } = require('../controllers/configController');

// 1. Primero la ruta específica de lectura
// GET http://localhost:3000/api/config/boleta
router.get('/:tipo', getSerie); 

// 2. Ruta para obtener toda la configuración
// GET http://localhost:3000/api/config
router.get('/', getConfig);

// 3. Ruta para incrementar (Usa POST para seguir estándares REST)
// POST http://localhost:3000/api/config/increment/boleta
router.post('/increment/:tipo', getAndIncrementSerie);

module.exports = router;