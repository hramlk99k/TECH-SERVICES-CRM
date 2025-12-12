// server/routes/ticketRoutes.js

const express = require('express');
const router = express.Router();
const { 
    getTickets, 
    createTicket, 
    updateTicket, 
    deleteTicket // <-- IMPORT deleteTicket
} = require('../controllers/ticketController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

// /api/tickets
router.route('/')
    .get(protect, getTickets) 
    .post(protect, createTicket); 

// /api/tickets/:id  
router.route('/:id')
    // PUT: Update a ticket (Protected, Agents/Managers can update)
    .put(protect, updateTicket) 
    // DELETE: Delete a ticket (Protected, only Managers can delete)
    .delete(protect, restrictTo('Manager'), deleteTicket); // <-- FINALIZED DELETE ROUTE


module.exports = router;