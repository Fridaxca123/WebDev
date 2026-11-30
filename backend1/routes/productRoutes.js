//define url
const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { authenticate, requireAdmin } = require('../middleware/auth');
const adminOnly = [authenticate, requireAdmin]

router.post('/', adminOnly, productController.createProduct);     // POST /products
router.delete('/:id', adminOnly, productController.deleteProduct);
router.get('/', productController.getProducts);
router.patch('/:id', adminOnly, productController.changeProduct);

module.exports = router;