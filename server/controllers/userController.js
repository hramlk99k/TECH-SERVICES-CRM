// C:\Users\HNM\tech-services-crm\server\controllers\userController.js

const User = require('../models/User'); 
const asyncHandler = require('express-async-handler');
// Assuming you have other imports like bcrypt and jwt in your user model or context

// Placeholder for required export (assuming you have one)
const registerUser = async (req, res) => {
    const { username, email, password, role } = req.body;

    // Basic validation (optional, Mongoose handles most of this)
    if (!username || !email || !password || !role) {
        return res.status(400).json({ message: 'Please include all required fields.' });
    }

    try {
        // 2. Check if user already exists
        const userExists = await User.findOne({ email });
        if (userExists) {
            // Send a clear 409 Conflict error
            return res.status(409).json({ message: 'User with that email already exists.' });
        }

        // 3. Create the user with the specified role
        const user = await User.create({
            username,
            email,
            password,
            role, // CRITICAL: This allows the Manager to set 'Manager' or 'Agent'
        });

        if (user) {
            // Registration successful
            return res.status(201).json({
                _id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                // Do NOT send the token here, as the user is not logging in, they are being created.
            });
        } else {
            // Mongoose failed to create user for unknown reason
            return res.status(400).json({ message: 'Invalid user data received.' });
        }
    } catch (error) {
        // 🛑 CRUCIAL: Log the full error to the server console
        console.error('SERVER ERROR during Manager Registration:', error.message, error); 
        
        // Return a generic 500 error message to the client 
        // to avoid exposing internal server details (like validation or connection errors)
        res.status(500).json({ message: 'Registration failed. Check server log for details.' });
    }
};

// ----------------------------------------------------
// THE CORRECT LOGIN FUNCTION
// ----------------------------------------------------
const loginUser = async (req, res) => {
    
    // Correctly extracts email and password from req.body
    const { email, password } = req.body; 

    // Initial validation check
    if (!email || !password) {
        return res.status(400).json({ message: 'Please provide email and password.' });
    }

    try {
        // 1. Find user and explicitly select the password hash
        const user = await User.findOne({ email }).select('+password'); 

        // 2. Check if user exists AND if the password matches the hash
        if (user && (await user.matchPassword(password))) {
            // Success: Return user data and token
            res.json({
                _id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                token: user.getSignedJwtToken(), // Assumes this method exists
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

const getAllUsers = async (req, res) => {
    try {
        // Fetch all users, but exclude the password field
        const users = await User.find({}).select('-password').sort({ role: 1, username: 1 });

        // Note: The role check (restrictTo('Manager')) is done in the route itself.
        res.status(200).json(users);
    } catch (error) {
        console.error('Error fetching all users:', error);
        res.status(500).json({ message: 'Server error while fetching users.' });
    }
};
const getStaff = asyncHandler(async (req, res) => {
    // Only return the fields necessary for assignment dropdowns
    const staff = await User.find({ role: { $in: ['Agent', 'Manager'] } })
        .select('_id username role'); 

    res.status(200).json(staff);
});
module.exports = {
    registerUser, // Include any other exported functions
    loginUser,
    getAllUsers,
    getStaff,
};