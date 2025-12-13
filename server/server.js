// C:\Users\HNM\tech-services-crm\server\server.js - FINAL CORRECTED VERSION

// 1. Import Packages & Configuration
require('dotenv').config(); 
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose'); 

// Import Routes
const clientRoutes = require('./routes/clientRoutes');
const ticketRoutes = require('./routes/ticketRoutes');
const userRoutes = require('./routes/userRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

// 2. Define Variables
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI; 

// 🚨 CRITICAL: Define the Production Frontend URL from Vercel
// You MUST replace 'YOUR-VERCEL-FRONTEND-URL.vercel.app' with the exact live domain Vercel gave you.
const FRONTEND_URL = 'https://tech-services-client-3f9awo3lu-hira-maliks-projects-0d3fdd41.vercel.app'; 
// If you are testing locally, set this to: 'http://localhost:3000'

// 3. Create the Express application instance
const app = express();

// ----------------------------------------------------
// 4. Middleware (CRITICAL: CORS Fix)
// ----------------------------------------------------
const corsOptions = {
    // Allows requests ONLY from your Vercel frontend URL
    origin: FRONTEND_URL, 
    // This is required if you use cookies, sessions, or authorization headers
    credentials: true,
    // Define the methods your frontend can use
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    // Define the headers your frontend can send
    allowedHeaders: ['Content-Type', 'Authorization'],
};
app.use(cors(corsOptions)); 
// Essential for parsing JSON bodies (req.body)
app.use(express.json()); 

// New: Configure CORS to strictly allow your Vercel frontend domain


// Apply the strict CORS configuration

// If using cookies/sessions, you may also need: app.set('trust proxy', 1);

// ----------------------------------------------------
// 5. Route Definitions
// ----------------------------------------------------
app.use('/api/clients', clientRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/users', userRoutes);
app.use('/api/analytics', analyticsRoutes);

// Simple Test Route
app.get('/', (req, res) => {
    res.status(200).json({ message: 'Server is running and operational!' });
});


// 6. Database Connection Function (No changes needed here)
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