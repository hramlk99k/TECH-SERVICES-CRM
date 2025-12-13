// client/src/components/TicketAssignment.js (FINALIZED)

import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import axios from 'axios'; // We will use a standard API call, not the custom one, for simplicity and consistency
import { useAuth } from '../AuthContext';
import { updateTicket } from '../api'; 
import { fetchClients } from '../api'; // We'll add a fetchStaff function to api.js later, but for now, we'll use a direct fetch.

// --- Styling (Keep existing styles) ---
const AssignmentContainer = styled.div`
// ... existing styles ...
`;
const Select = styled.select`
// ... existing styles ...
`;
const SaveButton = styled.button`
// ... existing styles ...
`;

// 🛑 REMOVED: const staffAPI = axios.create(...) - We will define a simple fetch function instead.

const TicketAssignment = ({ ticket, onTicketUpdated }) => {
    const { user } = useAuth();
    const [staffList, setStaffList] = useState([]);
    
    // Initialize state with the currently assigned agent's ID or 'Unassigned'
    const initialAssignment = ticket.assignedAgent ? ticket.assignedAgent._id : 'Unassigned';
    const [selectedAgentId, setSelectedAgentId] = useState(initialAssignment);
    
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const isManager = user && user.role === 'Manager';
    
    // Helper function to fetch the staff list
    const fetchStaff = async () => {
        try {
            // Use the axios instance with the global interceptor (assumed fix from earlier steps)
            const response = await axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/users/staff`); 
            return response.data;
        } catch (error) {
            console.error('Failed to fetch staff list:', error);
            setError('Could not load agents for assignment.');
            return [];
        }
    };
    
    // 1. Fetch the list of staff (Agents and Managers)
    useEffect(() => {
        const loadStaff = async () => {
            if (user && user.token) {
                const staffData = await fetchStaff();
                setStaffList(staffData);
            }
        };
        loadStaff();
    }, [user]);

    // 2. Handle the assignment update
    const handleSaveAssignment = async () => {
        setLoading(true);
        setError(null);
        
        // Determine the agent ID to send: null for 'Unassigned', or the selected ID
        const newAssignedAgentId = selectedAgentId === 'Unassigned' ? null : selectedAgentId;
        
        // Only send the field we want to update (assignedAgent)
        const updateData = { assignedAgent: newAssignedAgentId };
        
        try {
            // updateTicket is expected to handle the PUT request to /api/tickets/:id
            // We assume updateTicket is fixed in api.js to use global axios
            const result = await updateTicket(ticket._id, updateData);
            
            // The API should return the fully populated ticket.
            onTicketUpdated(result); 

            alert('Ticket assignment updated successfully!');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update assignment.');
        } finally {
            setLoading(false);
        }
    };

    // Check if the current selection is different from the ticket's current assignment
    const currentTicketAgentId = ticket.assignedAgent ? ticket.assignedAgent._id : 'Unassigned';
    const isAssignmentChanged = selectedAgentId !== currentTicketAgentId;

    return (
        <>
            {error && <div style={{ color: 'red' }}>Error: {error}</div>}
            <AssignmentContainer>
                <strong>Assign to:</strong>
                <Select 
                    value={selectedAgentId} 
                    onChange={(e) => setSelectedAgentId(e.target.value)}
                    disabled={!isManager || loading} 
                >
                    <option value="Unassigned">Unassigned</option>
                    {staffList.map(staff => (
                        <option key={staff._id} value={staff._id}>
                            {staff.username} ({staff.role})
                        </option>
                    ))}
                </Select>
                <SaveButton 
                    onClick={handleSaveAssignment} 
                    disabled={!isManager || !isAssignmentChanged || loading}
                >
                    {loading ? 'Saving...' : 'Save Assignment'}
                </SaveButton>
                {!isManager && <span style={{fontSize: '12px', color: '#e74c3c'}}> (Manager action)</span>}
            </AssignmentContainer>
        </>
    );
};

export default TicketAssignment;