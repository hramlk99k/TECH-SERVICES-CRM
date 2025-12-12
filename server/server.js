// C:\Users\HNM\tech-services-crm\server\server.js - FINAL CORRECTED VERSION

// 1. Import Packages & Configuration
require('dotenv').config(); 
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose'); 

// Import Routes
const clientRoutes = require('./routes/clientRoutes');
const ticketRoutes = require('./routes/ticketRoutes');
const userRoutes = require('./routes/userRoutes'); // Ensure this path is correct
const analyticsRoutes = require('./routes/analyticsRoutes');

// 2. Define Variables
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI; 

// 3. Create the Express application instance
const app = express();

// 4. Middleware (CRITICAL ORDER: json parser first, then CORS)
app.use(express.json()); // Essential for parsing JSON bodies (req.body)
app.use(cors());         

// ----------------------------------------------------
// 5. Route Definitions (MUST come before connectDB call)
// ----------------------------------------------------
app.use('/api/clients', clientRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/users', userRoutes);
app.use('/api/analytics', analyticsRoutes);

// Simple Test Route
app.get('/', (req, res) => {
    res.status(200).json({ message: 'Server is running and operational!' });
});


// 6. Database Connection Function
const connectDB = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('MongoDB Connected Successfully!');

        // Start the server ONLY if DB connection is successful
        app.listen(PORT, () => {
            console.log(`Server is running on port: ${PORT}`);
        });

    } catch (err) {
        // This block catches any errors and prints the failure message:
        console.error('MongoDB Connection Failed:', err.message);
        process.exit(1); 
    }
};

// 7. Run the database connection function! 
connectDB();