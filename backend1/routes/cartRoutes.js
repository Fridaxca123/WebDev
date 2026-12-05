const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const { authenticate, requireClient } = require('../middleware/auth');
const ClientOnly = [authenticate, requireClient];

router.get('/', ClientOnly, cartController.getCart);                     // GET /cart
router.post('/items', ClientOnly, cartController.addItem);              // POST /cart/items
router.patch('/items/:productId', ClientOnly, cartController.updateItem); // PATCH /cart/items/:productId
router.delete('/items/:productId', ClientOnly, cartController.removeItem); // DELETE /cart/items/:productId
router.delete('/', ClientOnly, cartController.clearCart);               // DELETE /cart

module.exports = router;
