//define url
const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { authenticate, requireAdmin } = require('../middleware/auth');
const adminOnly = [authenticate, requireAdmin]
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

router.post('/', adminOnly, upload.single('image'), productController.createProduct);     // POST /products
router.delete('/:id', adminOnly, productController.deleteProduct);
router.get('/', productController.getProducts);
router.patch('/:id', adminOnly, upload.single('image'), productController.changeProduct);

module.exports = router;
