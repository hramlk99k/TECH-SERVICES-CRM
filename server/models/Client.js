// server/models/Client.js
const mongoose = require('mongoose');

const ClientSchema = new mongoose.Schema({
    // Basic Information
    name: {
        type: String,
        required: [true, 'Client name is required.'],
        trim: true,
        unique: true
    },
    contactEmail: {
        type: String,
        required: [true, 'Contact email is required.'],
        match: [/.+@.+\..+/, 'Please enter a valid email address.'],
        lowercase: true,
    },
    contactPhone: {
        type: String,
        trim: true,
    },
    
    // Technical/Contract Information
    contractTier: {
        type: String,
        enum: ['Bronze', 'Silver', 'Gold', 'Custom'],
        default: 'Bronze'
    },
    slaHours: {
        type: Number, // The number of guaranteed support hours per month
        default: 0
    },
    dateAdded: {
        type: Date,
        default: Date.now,
    }
});

// Export the model so we can use it in our routes
module.exports = mongoose.model('Client', ClientSchema);