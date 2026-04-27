const express = require('express');
const router = express.Router();
const searchController = require('../controllers/searchController');

router.get('/v1/search', searchController.searchProductsV1);

module.exports = router;