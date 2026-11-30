//define url
const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate, requireAdmin } = require('../middleware/auth');
const adminOnly = [authenticate, requireAdmin];

router.post('/', userController.createUser);     // POST /user (public: always creates a client)
router.post('/login', userController.login);     // POST /user/login (public)
router.get('/', adminOnly, userController.getUsers); // GET /user (admin only)

module.exports = router;
