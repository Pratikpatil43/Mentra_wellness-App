const express = require('express');
const cors = require('cors'); // add this
const app = express();
const PORT = process.env.PORT || 3000;
const authRoute = require('./routes/authRoute');
const chatRoute = require('./routes/chatRoute');
const { verifyToken } = require('./Middleware/auth');
const { admin, db } = require("./config/Firebase"); // your firebase config

// Middleware
app.use(express.json());

// CORS configuration
app.use(cors({
    origin: ' http://localhost:5173', // allow only this origin
    methods: ['GET', 'POST', 'PUT', 'DELETE'], // allowed methods
    credentials: true // if you want to send cookies/auth headers
}));

// Use routes
app.use('/api/users', authRoute);
app.use('/api/ai', chatRoute);

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
