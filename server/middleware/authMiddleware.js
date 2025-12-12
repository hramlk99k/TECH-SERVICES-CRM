// server/middleware/authMiddleware.js

const jwt = require('jsonwebtoken');
const User = require('../models/User'); 

// Middleware to protect routes (ensure a valid token is present)
const protect = async (req, res, next) => {
    let token;

    // 1. Check for authorization header and confirm it starts with 'Bearer'
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // Get token from header (format is "Bearer TOKEN")
            token = req.headers.authorization.split(' ')[1];

            // 2. Verify token using the environment secret
            // FIX: This now uses process.env.JWT_SECRET for security and synchronization
            const decoded = jwt.verify(token, process.env.JWT_SECRET); 

            // 3. Attach the user (minus the password) to the request object
            req.user = await User.findById(decoded.id).select('-password');
            
            // Proceed to the next middleware/route handler
            next();
        } catch (error) {
            console.error(error);
            // This catches the 'invalid signature' error
            res.status(401).json({ message: 'Not authorized, token failed.' }); 
        }
    }

    if (!token) {
        res.status(401).json({ message: 'Not authorized, no token.' });
    }
};

// Middleware to restrict access based on role
const restrictTo = (role) => (req, res, next) => {
    // Check if the user's role matches the required role
    if (req.user && req.user.role === role) {
        next(); // Role matches, proceed
    } else {
        res.status(403).json({ message: `Access denied. Requires ${role} role.` });
    }
};


module.exports = { protect, restrictTo };