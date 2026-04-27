const express = require('express');
const router = express.Router(); // Aquí sí está definido el router
const productController = require('../controllers/productController');
const upload = require('../middleware/upload'); 
const { protect, admin } = require('../middleware/authMiddleware');

// 1. Obtener todos los productos
router.get('/', productController.getProducts);

// 2. Buscador inteligente
router.get('/search', productController.searchProducts);

// 3. Obtener un producto por ID (Esta es la que faltaba y causaba el 404)
router.get('/:id', productController.getProductById); 

// 4. Rutas protegidas de Admin
router.post('/', protect, admin, upload.single('image'), productController.createProduct);
router.put('/:id', protect, admin, upload.single('image'), productController.updateProduct);
router.delete('/:id', protect, admin, productController.deleteProduct);

module.exports = router;