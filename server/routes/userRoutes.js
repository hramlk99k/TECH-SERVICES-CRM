// C:\Users\HNM\tech-services-crm\server\routes\userRoutes.js

const express = require('express');
const router = express.Router();
const { registerUser, loginUser , getAllUsers, // Assuming this exists
    getStaff} = require('../controllers/userController'); 
// Assuming you have a 'protect' middleware
 const { protect, restrictTo } = require('../middleware/authMiddleware'); 

// 1. POST /api/users/register - Register user
 router.post('/register', protect, restrictTo('Manager'), registerUser); 

// 2. POST /api/users/login - Login user
router.post('/login', loginUser);
router.get('/', protect, restrictTo('Manager'), getAllUsers);
router.get('/staff', protect, getStaff);
// Include any other user routes here

module.exports = router;