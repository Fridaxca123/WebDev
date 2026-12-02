const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatBotController');
const { authenticate, requireClient } = require('../middleware/auth');
const ClientOnly = [authenticate, requireClient];

router.post('/', ClientOnly, chatController.chat);

module.exports = router;