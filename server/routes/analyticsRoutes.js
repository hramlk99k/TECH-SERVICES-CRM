// server/routes/analyticsRoutes.js

const express = require('express');
const router = express.Router();
const { getAnalytics } = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');

// Route for fetching all analytics data
// GET /api/analytics -> Accessible by Agent/Manager
router.route('/')
    .get(protect, getAnalytics);

module.exports = router;