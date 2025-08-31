// Import express
const express = require("express");

// Import chat controller
const chatController = require('../controllers/chatController');
const { verifyToken } = require("../Middleware/auth");

// Create a new router object
const router = express.Router();

// Define POST /chat endpoint that calls our AI controller
router.post('/chat',verifyToken, chatController.chatWithAI);
router.get('/history',verifyToken, chatController.getChatHistory);

// Export router so server.js can use it
module.exports = router;
