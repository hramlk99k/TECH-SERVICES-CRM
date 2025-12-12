// server/controllers/analyticsController.js

const asyncHandler = require('express-async-handler');
const Ticket = require('../models/Ticket'); 
const User = require('../models/User');
const Client = require('../models/Client');

const getAnalytics = asyncHandler(async (req, res) => {
    // 1. Total Counts
    const totalTickets = await Ticket.countDocuments();
    const totalClients = await Client.countDocuments();
    const totalAgents = await User.countDocuments({ role: 'Agent' });

    // 2. Tickets by Status (Required for statusMetrics prop)
    const ticketsByStatus = await Ticket.aggregate([
        { $group: { 
            _id: '$status', 
            count: { $sum: 1 } 
        }},
        // Rename _id to 'status' to match the frontend component prop names
        { $project: { _id: 0, status: '$_id', count: 1 } } 
    ]);

    // 3. Tickets by Priority (For completeness, if needed on the dashboard)
    const ticketsByPriority = await Ticket.aggregate([
        { $group: { 
            _id: '$priority', 
            count: { $sum: 1 } 
        }}
    ]);

    // 4. Tickets by Assigned Agent (Required for agentMetrics prop)
    const ticketsByAgent = await Ticket.aggregate([
        { 
            $group: { 
                _id: '$assignedAgent', // Group by agent ID (or null for unassigned)
                count: { $sum: 1 } 
            } 
        },
        // Populate Agent IDs with Usernames using $lookup
        { 
            $lookup: {
                from: 'users', // The name of the users collection (usually plural: 'users')
                localField: '_id',
                foreignField: '_id',
                as: 'agentDetails'
            }
        },
        // Project the final result with usernames/Unassigned string
        { 
            $project: {
                _id: { 
                    $cond: { 
                        // If _id is null (unassigned), use the string 'Unassigned'
                        if: { $eq: ['$_id', null] },
                        then: 'Unassigned',
                        // Otherwise, use the username from the lookup result
                        else: { $arrayElemAt: ['$agentDetails.username', 0] } 
                    }
                },
                count: 1
            }
        }
    ]);
    
    // 5. Time-to-Resolution Calculation
    const avgResolutionTime = await Ticket.aggregate([
        { $match: { status: { $in: ['Resolved', 'Closed'] }, resolvedAt: { $ne: null } } },
        { $project: {
            resolutionTimeMs: { $subtract: ['$resolvedAt', '$createdAt'] } 
        }},
        { $group: {
            _id: null,
            averageMs: { $avg: '$resolutionTimeMs' }
        }}
    ]);

    // Convert average time from milliseconds to hours
    const avgTimeMs = avgResolutionTime.length > 0 ? avgResolutionTime[0].averageMs : 0;
    const avgTimeHours = avgTimeMs > 0 ? (avgTimeMs / (1000 * 60 * 60)).toFixed(2) : 0;


    res.status(200).json({
        totalTickets,
        totalClients,
        totalAgents,
        statusMetrics: ticketsByStatus, 
        priorityMetrics: ticketsByPriority,
        agentMetrics: ticketsByAgent, // This provides the data for your Doughnut Chart
        avgResolutionTimeHours: avgTimeHours,
    });
});

module.exports = {
    getAnalytics,
};