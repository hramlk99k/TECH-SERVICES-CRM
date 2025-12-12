const User = require('../models/User'); // Ensure this path is correct
const bcrypt = require('bcryptjs'); // Or 'bcrypt'
const jwt = require('jsonwebtoken'); // Assuming you use this for tokens

// Utility function to match the loginUser requirements
// Note: If you don't use this function outside of this file, you can remove it.
const registerUser = async (req, res) => {
    // Placeholder for required import: You need to define this function here
};

// ----------------------------------------------------
// THE CORRECT LOGIN FUNCTION
// ----------------------------------------------------
const loginUser = async (req, res) => {
    
    // This is the line that gets the data
    const { email, password } = req.body; 

    // This is the line that is failing
    if (!email || !password) {
        return res.status(400).json({ message: 'Please provide email and password.' });
    }

    try {
        // 1. Check for user by email, selecting the password field for comparison
        const user = await User.findOne({ email }).select('+password'); 

        // 2. Check if user exists and password matches
        if (user && (await user.matchPassword(password))) {
            // Success: Return user data and token
            res.json({
                _id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                token: user.getSignedJwtToken(),
            });
        } else {
            // Failure: Invalid credentials
            res.status(401).json({ message: 'Invalid credentials' });
        }
    } catch (error) {
        console.error("User login error:", error);
        res.status(500).json({ message: 'Server error during login.' });
    }
};

// Assuming you have other exports here
module.exports = {
    registerUser,
    loginUser
};