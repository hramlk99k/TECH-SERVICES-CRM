// server/controllers/ticketController.js

const asyncHandler = require('express-async-handler');
const Ticket = require('../models/Ticket'); // Adjust path as necessary
const Client = require('../models/Client'); // Needed to verify clientId

// @desc    Get all tickets
// @route   GET /api/tickets
// @access  Private (Agent/Manager)
const getTickets = asyncHandler(async (req, res) => {
    // 1. Initialize the filter object
    let filter = {};
    const userId = req.user.id; // Get the authenticated user's ID

    // 2. Check the user's role and apply filtering logic
    if (req.user.role === 'Agent') {
        // If the user is an Agent, they ONLY see tickets assigned to them.
        // We use the raw userId (which is a MongoDB ObjectId) for the query.
        filter = { assignedAgent: userId }; 
        // Managers (and other roles) will have an empty filter, meaning they see ALL tickets.
    }

    // 3. Fetch tickets using the determined filter
    const tickets = await Ticket.find(filter)
        // Ensure necessary fields are populated for the frontend table/details
        .populate('clientId', 'name') 
        .populate('assignedAgent', 'username')
        .sort({ dateSubmitted: -1 });

    res.status(200).json(tickets);
});

// @desc    Create a new ticket
// @route   POST /api/tickets
// @access  Private (Agent/Manager)
const createTicket = asyncHandler(async (req, res) => {
    const { clientId, title, description, priority, assignedAgent } = req.body;

    // 1. Basic Validation
    if (!clientId || !title) {
        res.status(400);
        throw new Error('Ticket must have a client and a title.');
    }

    // 2. Verify Client Exists
    const clientExists = await Client.findById(clientId);
    if (!clientExists) {
        res.status(404);
        throw new Error('Client not found. Cannot log ticket against invalid client ID.');
    }

    // Note: We are allowing 'assignedAgent' to be null/empty, meaning unassigned.
    // The agent assignment logic can be refined later.

    const ticket = await Ticket.create({
        clientId,
        title,
        description,
        priority: priority || 'Medium', // Default to Medium if not specified
        status: 'New', // Automatically set new tickets to 'New'
        assignedAgent: assignedAgent || null,
        createdBy: req.user.id, // The user (Agent/Manager) who submitted the ticket
    });

    if (ticket) {
        // Return the created ticket (and repopulate for immediate display on frontend)
        const populatedTicket = await ticket.populate('clientId', 'name');
        res.status(201).json(populatedTicket);
    } else {
        res.status(400);
        throw new Error('Invalid ticket data received.');
    }
});

// We will add updateTicket and deleteTicket next.
const updateTicket = asyncHandler(async (req, res) => {
    const { status, resolutionNotes, assignedAgent, priority } = req.body;
    const ticketId = req.params.id;

    const ticket = await Ticket.findById(ticketId);

    if (!ticket) {
        res.status(404);
        throw new Error('Ticket not found.');
    }

    // Prepare update object, only including fields present in req.body
    const updateFields = {};
    if (status) updateFields.status = status;
    if (resolutionNotes) updateFields.resolutionNotes = resolutionNotes;
    if (assignedAgent !== undefined) updateFields.assignedAgent = assignedAgent || null; // Allow setting to null/unassigned
    if (priority) updateFields.priority = priority;
    
    // Automatically set resolved date if status is set to 'Resolved' or 'Closed'
    if (status === 'Resolved' || status === 'Closed') {
        updateFields.resolvedAt = new Date();
    } else if (status !== ticket.status && ticket.resolvedAt) {
        // If status moves away from resolved/closed, clear the resolved date
        updateFields.resolvedAt = null;
    }

    const updatedTicket = await Ticket.findByIdAndUpdate(
        ticketId, 
        updateFields, 
        { new: true, runValidators: true }
    )
    .populate('clientId', 'name contactEmail')
    .populate('assignedAgent', 'username');

    if (!updatedTicket) {
        res.status(400);
        throw new Error('Failed to update ticket.');
    }

    res.status(200).json(updatedTicket);
});
const deleteTicket = asyncHandler(async (req, res) => {
    const ticket = await Ticket.findByIdAndDelete(req.params.id);

    if (!ticket) {
        res.status(404);
        throw new Error('Ticket not found.');
    }

    // Since tickets don't cascade to other objects (like clients do to tickets), 
    // a simple delete is sufficient.

    res.status(204).send(); // 204 No Content for successful deletion
});
module.exports = {
    getTickets,
    createTicket,
    updateTicket,
    deleteTicket,
    // Add other functions here later
};