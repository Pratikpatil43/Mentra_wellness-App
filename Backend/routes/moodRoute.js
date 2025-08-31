// routes/moodRoutes.js

// 1️⃣ Import express to create a router
const express = require('express');
const router = express.Router();

// 2️⃣ Import controller functions for handling logic
const { checkInMood, getMoodHistory } = require('../controllers/moodController');
const { journalEntry } = require('../controllers/moodController'); // Assuming you have a journalEntry function in moodController
const { verifyToken } = require('../Middleware/auth');

// 3️⃣ POST route: User submits their daily mood
// Example: POST /mood/checkin
router.post('/checkin',verifyToken, checkInMood);

// 4️⃣ GET route: User retrieves their past moods
// Example: GET /mood/history?userId=abc123
router.get('/history',verifyToken, getMoodHistory);



// 5️⃣ Export the router so server.js can use it
module.exports = router;

