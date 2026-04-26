const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');


// Rutas limpias
router.get('/', orderController.getOrders);
router.post('/', orderController.crearOrdenManual);
router.post('/canjear/:id', orderController.canjearOrden);
router.get('/user/:userId', orderController.getOrdersByUser);
router.post('/checkout-online', orderController.iniciarPagoDLocal);
router.post('/finalize-online', orderController.finalizarOrdenPagoExitoso);

module.exports = router;