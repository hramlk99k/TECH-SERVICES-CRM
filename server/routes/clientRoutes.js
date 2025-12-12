// server/routes/clientRoutes.js

const express = require('express');
const router = express.Router();
// Import controller functions instead of defining the logic directly in the route
const { 
    getClients, 
    createClient, 
    updateClient, 
    deleteClient 
} = require('../controllers/clientController'); 
const { protect, restrictTo } = require('../middleware/authMiddleware');

// Define routes using the .route() method for cleaner code

// /api/clients
router.route('/')
    // GET: Fetch all clients (Protected, accessible to Agent/Manager)
    .get(protect, getClients) 
    // POST: Create a new client (Protected, only Managers can create)
    .post(protect, restrictTo('Manager'), createClient); 

// /api/clients/:id
router.route('/:id')
    // PUT: Update a client (Protected, only Managers can update)
    .put(protect, restrictTo('Manager'), updateClient) 
    // DELETE: Delete a client (Protected, only Managers can delete)
    .delete(protect, restrictTo('Manager'), deleteClient); 

module.exports = router;