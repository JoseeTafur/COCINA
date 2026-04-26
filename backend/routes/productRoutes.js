const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const upload = require('../middleware/upload'); 
const { protect, admin } = require('../middleware/authMiddleware');

// 1. Obtener productos (Público)
router.get('/', productController.getProducts);

// 2. BUSCADOR PARA EL MODAL (Añádela aquí mismo)
router.get('/search', productController.searchProducts);

// 3. Rutas con parámetros o protegidas (Van después)
router.post('/', protect, admin, upload.single('image'), productController.createProduct);
router.put('/:id', protect, admin, upload.single('image'), productController.updateProduct);
router.delete('/:id', protect, admin, productController.deleteProduct);

module.exports = router;