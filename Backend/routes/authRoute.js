//routes

const express = require('express');
const router = express.Router();    
const userController = require('../controllers/authController');  // Import user controller
const { verifyToken } = require("../Middleware/auth");
const moodController = require('../controllers/moodController');  // Import mood controller
const { debugUsers } = require("../controllers/authController");

// Import user controller

// Define routes for user operations
router.post('/register', userController.registerUser);

router.get('/getwallet', verifyToken, userController.getWallet); // Assuming you have a getWallet method in authController

router.post('/login', userController.loginUser);  // Assuming you have a loginUser method in authController

router.post('/forgetpass', userController.forgotPassword);
router.post('/sendresetcode', userController.sendResetCode);

router.delete("/deleteaccount", verifyToken, userController.deleteAccount);

// router.post('/resetpass', userController.resetPassword); 
router.get("/profile", verifyToken, userController.getProfile);
router.post("/mood/checkin", verifyToken, moodController.checkInMood);
router.get("/mood/history", verifyToken, moodController.getMoodHistory);

router.post('/mood/journal', verifyToken, moodController.journalEntry); // Assuming you have a journalEntry method in moodController

router.get('/mood/getjournal', verifyToken, moodController.getJournalEntries); 








router.get("/debugusers", userController.debugUsers);
// Assuming you have a getJournalEntry method in moodController

module.exports = router;  // Export the router