// client/src/components/ClientForm.js

import React, { useState } from 'react';
import styled from 'styled-components';
import { createClient } from '../api'; // Import the create function

// --- Styling ---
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

const Button = styled.button`
  grid-column: 1 / 3; /* Span across both columns */
  padding: 10px;
  background-color: #2ecc71; /* Green button */
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  &:hover {
    background-color: #27ae60;
  }
`;

// --- Component Logic ---
const ClientForm = ({ onClientCreated }) => {
    const [formData, setFormData] = useState({
        name: '',
        contactEmail: '',
        contactPhone: '',
        contractTier: 'Bronze',
        slaHours: 0
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const newClient = await createClient(formData);
            
            // Call the function passed from the parent to refresh the list
            onClientCreated(newClient); 

            // Clear the form after success
            setFormData({
                name: '',
                contactEmail: '',
                contactPhone: '',
                contractTier: 'Bronze',
                slaHours: 0
            });
            alert(`Client ${newClient.name} successfully created!`);

        } catch (err) {
            setError(err.response ? err.response.data.message : 'An unknown error occurred.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <FormWrapper>
            <h2>Add New Client</h2>
            {error && <div style={{color: 'red', marginBottom: '10px'}}>{error}</div>}
            <Form onSubmit={handleSubmit}>
                <InputGroup>
                    <Label htmlFor="name">Client Name</Label>
                    <Input name="name" value={formData.name} onChange={handleChange} required />
                </InputGroup>
                <InputGroup>
                    <Label htmlFor="contactEmail">Email</Label>
                    <Input name="contactEmail" type="email" value={formData.contactEmail} onChange={handleChange} required />
                </InputGroup>
                <InputGroup>
                    <Label htmlFor="contactPhone">Phone</Label>
                    <Input name="contactPhone" value={formData.contactPhone} onChange={handleChange} />
                </InputGroup>
                <InputGroup>
                    <Label htmlFor="contractTier">Contract Tier</Label>
                    <Select name="contractTier" value={formData.contractTier} onChange={handleChange}>
                        <option value="Bronze">Bronze</option>
                        <option value="Silver">Silver</option>
                        <option value="Gold">Gold</option>
                        <option value="Custom">Custom</option>
                    </Select>
                </InputGroup>
                <InputGroup>
                    <Label htmlFor="slaHours">SLA Hours</Label>
                    <Input name="slaHours" type="number" value={formData.slaHours} onChange={handleChange} />
                </InputGroup>
                <Button type="submit" disabled={loading}>
                    {loading ? 'Saving...' : 'Create Client'}
                </Button>
            </Form>
        </FormWrapper>
    );
};

export default ClientForm;