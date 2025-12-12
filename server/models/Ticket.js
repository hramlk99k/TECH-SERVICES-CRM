// server/models/Ticket.js
const mongoose = require('mongoose');

const TicketSchema = new mongoose.Schema({
    // Relationship: Link this ticket to a specific client
    clientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Client', // References the 'Client' model
        required: true
    },
    
    // Issue Details
    title: {
        type: String,
        required: [true, 'Ticket title is required.'],
        trim: true
    },
    description: {
        type: String,
    },
    
    // Status & Assignment
    status: {
        type: String,
        enum: ['New', 'In Progress', 'On Hold', 'Resolved'],
        default: 'New'
    },
    priority: {
        type: String,
        enum: ['Low', 'Medium', 'High', 'Critical'],
        default: 'Medium'
    },
    assignedAgent: {
        type: String, 
        required: false,
    },

    // Resolution & Time Tracking
    resolutionNotes: {
        type: String,
    },
    timeLogged: {
        type: Number, // Time in hours
        default: 0
    },
    
    // Timestamps
    dateCreated: {
        type: Date,
        default: Date.now,
    },
    dateResolved: {
        type: Date,
    }
});

module.exports = mongoose.model('Ticket', TicketSchema);