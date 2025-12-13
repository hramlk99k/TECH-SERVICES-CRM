// client/src/pages/ClientList.js (UPDATED CONTENT)

import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { fetchClients, deleteClient } from '../api'; 
import ClientForm from '../components/ClientForm';
import ClientDetails from '../components/ClientDetails'; // <-- NEW IMPORT
import { useAuth } from '../AuthContext';
// --- Styling ---
const Header = styled.header`
  color: #2c3e50;
  margin-bottom: 20px;
`;

const AddButton = styled.button` 
    padding: 10px 15px;
    background-color: #3498db; 
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 16px;
    margin-bottom: 20px;
    &:hover {
        background-color: #2980b9;
    }
`;

const ClientTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  background-color: white;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 30px; /* Space before details panel */
`;

const Th = styled.th`
  background-color: #3498db;
  color: white;
  padding: 12px 15px;
  text-align: left;
`;

const Td = styled.td`
  padding: 10px 15px;
  border-bottom: 1px solid #ddd;
  cursor: pointer;
`;

const DeleteButton = styled.button`
    padding: 5px 10px;
    background-color: #e74c3c;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 12px;
    &:hover { background-color: #c0392b; }
`;
const ClientRow = styled.tr`
    background-color: ${(props) => (props.selected ? '#f0f4f7' : 'white')};
    &:hover {
        background-color: #f0f4f7;
    }
`;

// --- Component Logic ---
const ClientList = () => {
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [selectedClient, setSelectedClient] = useState(null); // <-- NEW STATE
const { user } = useAuth(); // <-- GET USER INFO
    const isManager = user && user.role === 'Manager';
    const getClients = async () => {
        try {
            const data = await fetchClients();
            setClients(data); 
            setLoading(false);
           
        } catch (err) {
            setError('Failed to load client data.');
            setLoading(false);
        }
    };

    const handleClientCreated = (newClient) => {
        setClients(prevClients => [...prevClients, newClient]);
        setShowForm(false);
        setSelectedClient(newClient); // Select the new client
    };

    const handleClientUpdated = (updatedClient) => {
        // Find the client in the list and replace it
        setClients(prevClients => 
            prevClients.map(c => (c._id === updatedClient._id ? updatedClient : c))
        );
        setSelectedClient(updatedClient); // Update the currently viewed details
    };

    const handleClientDeleted = (deletedId) => {
        // Remove the deleted client from the list
        setClients(prevClients => prevClients.filter(c => c._id !== deletedId));
        setSelectedClient(null); // Clear the details panel
    };
const handleDelete = async (id) => {
    if (!window.confirm(`WARNING: Deleting this client will delete all associated tickets. Continue?`)) return;
    
    try {
        // 1. API Call (Backend checks for 'Manager' role)
        await deleteClient(id); 

        // 2. UI Update (Calls your function to update state)
        handleClientDeleted(id); 
    } catch (err) {
        // Display error if the backend rejects the action (e.g., for an Agent)
        const errorMessage = err.response?.data?.message || 'Access denied. Only Managers can delete clients.';
        alert(`Failed to delete client: ${errorMessage}`);
    }
};
    useEffect(() => {
        getClients();
    }, []); 

    if (loading) return <div>Loading Clients...</div>;
    if (error) return <div>Error: {error}</div>;

    return (
        <div>
            <Header>
                <h1>Clients Overview ({clients.length})</h1>
            </Header>
            
           {isManager && (
    <AddButton onClick={() => setShowForm(!showForm)}>
        {showForm ? 'Cancel Add Client' : '➕ Add New Client'}
    </AddButton>
)}
            
            {isManager && showForm && (
    <ClientForm onClientCreated={handleClientCreated} />
)}
            
            <ClientTable>
                <thead>
                    <tr>
                        <Th>Name</Th>
                        <Th>Contract Tier</Th> {/* The original code has contact here, changed to match typical client field */}
                        <Th>SLA Hours</Th> {/* The original code has email here, changed to match typical client field */}
                        {isManager && <Th>Actions</Th>} {/* <-- ONLY SHOW ACTIONS COLUMN FOR MANAGER */}
                    </tr>
                </thead>
                <tbody>
                  {clients.map((client) => (
    <ClientRow 
        key={client._id} 
        onClick={() => setSelectedClient(client)}
    >
        <Td>{client.name}</Td>
        <Td>{client.contact}</Td>
        <Td>{client.email}</Td>
        
        {/*
          CRITICAL FIX: The conditional rendering must wrap the TD element,
          but not the parent ClientRow.
        */}
        {isManager && (
            <Td> {/* The Actions TD */}
                <DeleteButton onClick={(e) => { 
                    e.stopPropagation(); // Prevents the row's onClick event
                    handleDelete(client._id); // Uses handleDelete
                }}>
                    Delete
                </DeleteButton>
            </Td>
        )}
    </ClientRow>
))}
                </tbody>
            </ClientTable>
            
            {/* NEW: Client Details Panel */}
            {selectedClient && (
                <ClientDetails 
                    client={selectedClient} 
                    onUpdate={handleClientUpdated}
                    onDelete={handleClientDeleted}
                    onClose={() => setSelectedClient(null)}
                />
            )}

            {clients.length === 0 && !showForm && <div>No clients found. Use the button above to add one.</div>}
        </div>
    );
};

export default ClientList;