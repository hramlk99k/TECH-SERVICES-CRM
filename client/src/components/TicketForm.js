// client/src/components/TicketForm.js

import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { createTicket, fetchClients } from '../api'; // Need both functions

// --- Styling (Use similar styles as ClientForm) ---
const FormWrapper = styled.div`
  background-color: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 30px;
`;

const Form = styled.form`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
`;

const FullWidthGroup = styled.div`
    grid-column: 1 / 3;
    display: flex;
    flex-direction: column;
`;

const InputGroup = styled.div`
  display: flex;
  flex-direction: column;
`;

const Label = styled.label`
  margin-bottom: 5px;
  font-weight: bold;
  color: #333;
`;

const Input = styled.input`
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
`;

const Select = styled.select`
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
`;

const Textarea = styled.textarea`
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  resize: vertical;
`;

const Button = styled.button`
  grid-column: 1 / 3; 
  padding: 10px;
  background-color: #3498db; /* Blue button */
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  &:hover {
    background-color: #2980b9;
  }
`;

// --- Component Logic ---
const TicketForm = ({ onTicketCreated }) => {
    const [formData, setFormData] = useState({
        clientId: '',
        title: '',
        description: '',
        priority: 'Medium',
        assignedAgent: '',
    });
    const [clients, setClients] = useState([]); // State to hold client options
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // 1. Fetch Clients on load for the Select dropdown
    useEffect(() => {
        const loadClientOptions = async () => {
            try {
                const clientData = await fetchClients();
                setClients(clientData);
                // Set the first client as the default selection, if available
                if (clientData.length > 0) {
                    setFormData(prev => ({ ...prev, clientId: clientData[0]._id }));
                }
            } catch (err) {
                setError('Failed to load client options.');
            }
        };
        loadClientOptions();
    }, []);


    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const newTicket = await createTicket(formData);
            
            // 1. Notify parent to refresh the list
            onTicketCreated(newTicket); 

            // 2. Clear the form after success (except for the client selection)
            setFormData(prev => ({
                ...prev,
                title: '',
                description: '',
                priority: 'Medium',
                assignedAgent: ''
            }));
            alert(`New ticket "${newTicket.title}" successfully created!`);

        } catch (err) {
            setError(err.response ? err.response.data.message : 'An unknown error occurred.');
        } finally {
            setLoading(false);
        }
    };

    if (error && !clients.length) return <div>Error loading client data: {error}</div>;
    if (clients.length === 0) return <div>Please add a client first to create a ticket.</div>;


    return (
        <FormWrapper>
            <h2>Create New Service Ticket</h2>
            {error && <div style={{color: 'red', marginBottom: '10px'}}>{error}</div>}
            <Form onSubmit={handleSubmit}>
                <InputGroup>
                    <Label htmlFor="clientId">Client</Label>
                    <Select name="clientId" value={formData.clientId} onChange={handleChange} required>
                        {clients.map(client => (
                            <option key={client._id} value={client._id}>
                                {client.name}
                            </option>
                        ))}
                    </Select>
                </InputGroup>
                
                <InputGroup>
                    <Label htmlFor="priority">Priority</Label>
                    <Select name="priority" value={formData.priority} onChange={handleChange}>
                        <option value="Critical">Critical</option>
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                    </Select>
                </InputGroup>

                <FullWidthGroup>
                    <Label htmlFor="title">Ticket Title (Summary)</Label>
                    <Input name="title" value={formData.title} onChange={handleChange} required />
                </FullWidthGroup>

                <FullWidthGroup>
                    <Label htmlFor="description">Description</Label>
                    <Textarea name="description" value={formData.description} onChange={handleChange} rows="4" />
                </FullWidthGroup>
                
                <InputGroup>
                    <Label htmlFor="assignedAgent">Assigned Agent</Label>
                    <Input name="assignedAgent" value={formData.assignedAgent} onChange={handleChange} />
                </InputGroup>

                <Button type="submit" disabled={loading}>
                    {loading ? 'Submitting...' : 'Submit New Ticket'}
                </Button>
            </Form>
        </FormWrapper>
    );
};

export default TicketForm;