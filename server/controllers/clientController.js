// server/controllers/clientController.js

const asyncHandler = require('express-async-handler');
const Client = require('../models/Client'); // Assumed path
const Ticket = require('../models/Ticket'); // Required for deletion

// @desc    Get all clients
// @route   GET /api/clients
// @access  Private (Agent/Manager)
const getClients = asyncHandler(async (req, res) => {
    const clients = await Client.find({});
    res.status(200).json(clients);
});

// @desc    Create a new client
// @route   POST /api/clients
// @access  Private (Manager only)
const createClient = asyncHandler(async (req, res) => {
    // Basic check for required fields
    if (!req.body.name || !req.body.contactEmail) {
        res.status(400);
        throw new Error('Client name and contact email are required.');
    }

    const newClient = new Client(req.body);
    const client = await newClient.save();
    res.status(201).json(client);
});

// @desc    Update a client
// @route   PUT /api/clients/:id
// @access  Private (Manager only)
const updateClient = asyncHandler(async (req, res) => {
    const client = await Client.findByIdAndUpdate(
        req.params.id, 
        req.body, 
        { new: true, runValidators: true }
    );

    if (!client) {
        res.status(404);
        throw new Error('Client not found.');
    }
    res.status(200).json(client);
});

// @desc    Delete a Client
// @route   DELETE /api/clients/:id
// @access  Private (Manager only)
const deleteClient = asyncHandler(async (req, res) => {
    const client = await Client.findById(req.params.id);

    if (!client) {
        res.status(404);
        throw new Error('Client not found.');
    }

    // CRITICAL STEP: Delete all tickets associated with this client (CASCADE DELETE)
    await Ticket.deleteMany({ clientId: client._id }); 
    
    // Then delete the client
    await Client.findByIdAndDelete(req.params.id); 

    res.status(204).send();
});

module.exports = {
    getClients,
    createClient,
    updateClient,
    deleteClient,
};