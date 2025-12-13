import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { fetchTickets, deleteTicket, updateTicket } from '../api';
import { useAuth } from '../AuthContext';
import TicketForm from '../components/TicketForm';
import TicketAssignment from '../components/TicketAssignment'; // <-- Used here

// --- Styled Components (Consolidated for clarity) ---

const Container = styled.div`
    display: flex;
    gap: 20px;
`;

const TicketTableContainer = styled.div`
    flex: 2;
`;

const DetailsPanel = styled.div`
    flex: 1;
    border: 1px solid #ddd;
    padding: 20px;
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
    position: sticky; /* Keeps the details panel visible while scrolling */
    top: 20px;
    height: fit-content;
`;

const Table = styled.table`
    width: 100%;
    border-collapse: collapse;
`;

const Th = styled.th`
    background-color: #f4f4f4;
    padding: 10px 15px;
    text-align: left;
    border-bottom: 2px solid #ddd;
`;

const TicketRow = styled.tr`
    cursor: pointer;
    &:hover {
        background-color: #f0f4f7;
    }
    background-color: ${props => props.selected ? '#e0f7fa' : 'white'};
`;

const Td = styled.td`
    padding: 10px 15px;
    border-bottom: 1px solid #ddd;
`;

const PriorityTag = styled.span`
    padding: 3px 8px;
    border-radius: 4px;
    font-size: 12px;
    color: white;
    background-color: ${props => {
        switch (props.priority) {
            case 'Critical': return '#e74c3c';
            case 'High': return '#f39c12';
            case 'Medium': return '#3498db';
            case 'Low': return '#2ecc71';
            default: return '#95a5a6';
        }
    }};
`;

const NewTicketButton = styled.button`
    padding: 10px 15px;
    background-color: #27ae60;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    margin-bottom: 20px;
    &:hover {
        background-color: #2ecc71;
    }
`;

const CloseButton = styled.button`
    padding: 8px 15px;
    background-color: #95a5a6;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    margin-top: 15px;
`;

const DeleteButton = styled.button`
    padding: 5px 10px;
    background-color: #e74c3c;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 12px;
    margin-left: 10px;
    &:hover {
        background-color: #c0392b;
    }
`;

const ResolutionSection = styled.div`
    margin-top: 20px;
    padding-top: 15px;
    border-top: 1px solid #ddd;

    label {
        display: block;
        margin-top: 10px;
        font-weight: bold;
    }

    select, textarea {
        width: 100%;
        padding: 8px;
        margin-top: 5px;
        border: 1px solid #ccc;
        border-radius: 4px;
    }

    button[type="submit"] {
        background-color: #2ecc71;
        color: white;
        border: none;
        padding: 8px 15px;
        margin-top: 10px;
        border-radius: 4px;
        cursor: pointer;
    }
`;

// ------------------------------------------------------------------

const TicketList = () => {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedTicket, setSelectedTicket] = useState(null);
    const [showForm, setShowForm] = useState(false);
    
    // State for resolution form (local to the component)
    const [statusInput, setStatusInput] = useState('');
    const [notesInput, setNotesInput] = useState('');
    
    const { user } = useAuth();
    const isManager = user && user.role === 'Manager';

    // --- Utility Hooks for Selected Ticket ---
    // Resets the resolution form state when a new ticket is selected
    useEffect(() => {
        if (selectedTicket) {
            setStatusInput(selectedTicket.status);
            setNotesInput(selectedTicket.resolutionNotes || '');
        }
    }, [selectedTicket]);

    // --- Data Fetching Logic ---
    const getTickets = async () => {
        if (!user || !user.token) return;

        setLoading(true);
        try {
            const data = await fetchTickets(user.token);
            setTickets(data);
            setError(null);
        } catch (err) {
            console.error('Failed to fetch tickets:', err);
            setError('Failed to load tickets. Check server connection.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getTickets();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]); 

    // --- Ticket State Handlers ---

    const handleTicketCreated = (newTicket) => {
        setTickets(prevTickets => [newTicket, ...prevTickets]);
        setShowForm(false);
        setSelectedTicket(newTicket);
    };

    const handleTicketUpdated = (updatedTicket) => {
        // Update the ticket in the list
        setTickets(prevTickets => 
            prevTickets.map(t => (t._id === updatedTicket._id ? updatedTicket : t))
        );
        // Update the currently viewed details, and reset local form state
        setSelectedTicket(updatedTicket); 
        setStatusInput(updatedTicket.status);
        setNotesInput(updatedTicket.resolutionNotes || '');
    };
    
    // --- Resolution/Update Handler ---
    const handleResolveSubmit = async (e) => {
        e.preventDefault();
        if (!selectedTicket) return;

        try {
            const resolutionData = { 
                status: statusInput, 
                resolutionNotes: notesInput, 
                dateResolved: statusInput === 'Resolved' ? new Date() : null 
            };
            
            const updatedTicket = await updateTicket(selectedTicket._id, resolutionData);
            
            // Use the centralized update handler
            handleTicketUpdated(updatedTicket); 

            alert(`Ticket ${selectedTicket._id.slice(-4)} status updated to ${updatedTicket.status}.`);

        } catch (err) {
            console.error('Failed to update ticket:', err);
            alert('Failed to update ticket status. Ensure you are authorized.');
        }
    };

    // --- Delete Handlers ---

    const handleTicketDeleted = (id) => {
        setTickets(tickets.filter(ticket => ticket._id !== id));
        
        if (selectedTicket && selectedTicket._id === id) {
            setSelectedTicket(null);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm(`Are you sure you want to delete ticket ID ending in ${id.slice(-4)}?`)) return;
        
        try {
            await deleteTicket(id); 
            handleTicketDeleted(id); 
        } catch (err) {
            alert('Failed to delete ticket. Access denied. Only Managers can delete tickets.');
        }
    };

    // --- Main Render Logic ---

    if (loading) return <div>Loading tickets...</div>;
    if (error) return <div>Error: {error}</div>;

    return (
        <Container>
            <TicketTableContainer>
                <h2>Service Tickets</h2>
                <NewTicketButton onClick={() => setShowForm(true)}>
                    New Ticket
                </NewTicketButton>
                
                <Table>
                    <thead>
                        <tr>
                            <Th>ID</Th>
                            <Th>Subject</Th>
                            <Th>Client</Th>
                            <Th>Priority</Th>
                            <Th>Status</Th>
                            <Th>Agent</Th>
                            <Th>Date</Th>
                            <Th>Actions</Th>
                        </tr>
                    </thead>
                    <tbody>
                        {tickets.map((ticket) => (
                            <TicketRow 
                                key={ticket._id} 
                                selected={selectedTicket && selectedTicket._id === ticket._id}
                                onClick={() => setSelectedTicket(ticket)}
                            >
                                <Td>{ticket._id.slice(-4)}</Td>
                                <Td>{ticket.title}</Td>
                                <Td>{ticket.clientId ? ticket.clientId.name : 'N/A'}</Td>
                                <Td><PriorityTag priority={ticket.priority}>{ticket.priority}</PriorityTag></Td>
                                <Td>{ticket.status}</Td>
                                <Td>{ticket.assignedAgent || 'Unassigned'}</Td> 
                                <Td>{new Date(ticket.dateSubmitted).toLocaleDateString()}</Td>
                                <Td>
                                    {isManager && (
                                        <DeleteButton onClick={(e) => { 
                                            e.stopPropagation(); 
                                            handleDelete(ticket._id);
                                        }}>
                                            Delete
                                        </DeleteButton>
                                    )}
                                </Td>
                            </TicketRow>
                        ))}
                    </tbody>
                </Table>
            </TicketTableContainer>

            {/* Ticket Details Panel (Final Integrated Version) */}
            {selectedTicket && (
                <DetailsPanel>
                    <h3>Ticket #{selectedTicket._id.slice(-4)}: {selectedTicket.title}</h3>
                    <p><strong>Client:</strong> {selectedTicket.clientId?.name || 'N/A'}</p>
                    <p><strong>Status:</strong> {selectedTicket.status}</p>
                    <p><strong>Priority:</strong> {selectedTicket.priority}</p>
                    <p><strong>Description:</strong> {selectedTicket.description}</p>
                    
                    {/* TICKET ASSIGNMENT COMPONENT */}
                    <TicketAssignment
                        ticket={selectedTicket}
                        onTicketUpdated={handleTicketUpdated} 
                    />

                    {/* RESOLUTION SECTION / UPDATE FORM */}
                    <ResolutionSection>
                        <h3>Update Status / Resolution</h3>
                        {selectedTicket.status === 'Resolved' && selectedTicket.resolutionNotes ? (
                            <>
                                <p><strong>Resolved Date:</strong> {new Date(selectedTicket.dateResolved).toLocaleDateString()}</p>
                                <p>{selectedTicket.resolutionNotes}</p>
                            </>
                        ) : (
                            <form onSubmit={handleResolveSubmit}>
                                <label>
                                    Status:
                                    <select value={statusInput} onChange={(e) => setStatusInput(e.target.value)}>
                                        <option value="New">New</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="On Hold">On Hold</option>
                                        <option value="Resolved">Resolved</option>
                                    </select>
                                </label>
                                <label>
                                    Notes:
                                    <textarea 
                                        value={notesInput} 
                                        onChange={(e) => setNotesInput(e.target.value)} 
                                        rows="3" 
                                        placeholder="Add resolution details..."
                                    />
                                </label>
                                <button type="submit">Update Ticket</button>
                            </form>
                        )}
                    </ResolutionSection>
                    
                    <CloseButton onClick={() => setSelectedTicket(null)}>Close Details</CloseButton>
                </DetailsPanel>
            )}

            {/* New Ticket Form (Modal/Overlay) */}
            {showForm && (
                <TicketForm 
                    onTicketCreated={handleTicketCreated} 
                    onClose={() => setShowForm(false)} 
                />
            )}
        </Container>
    );
};


export default TicketList;