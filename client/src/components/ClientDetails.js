// client/src/components/ClientDetails.js

import React, { useState } from 'react';
import styled from 'styled-components';
import { updateClient, deleteClient } from '../api';

// --- Styling ---
const DetailCard = styled.div`
    border: 1px solid #ddd;
    padding: 20px;
    border-radius: 8px;
    margin-top: 20px;
    background-color: #f7f9fb;
    position: relative ;
`;
const CloseButton = styled.button`
    position: absolute;
    top: 10px;
    right: 10px;
    background: none;
    border: none;
    font-size: 20px;
    font-weight: bold;
    color: #999;
    cursor: pointer;
    line-height: 1; /* Ensures 'X' is centered */
    padding: 5px;
    &:hover {
        color: #333;
    }
`;
const DetailItem = styled.p`
    margin: 5px 0;
    font-size: 16px;
`;

const Button = styled.button`
    padding: 8px 15px;
    margin-left: 10px;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-weight: bold;
`;

const EditButton = styled(Button)`
    background-color: #3498db;
    color: white;
`;

const DeleteButton = styled(Button)`
    background-color: #e74c3c;
    color: white;
`;

const SaveButton = styled(Button)`
    background-color: #2ecc71;
    color: white;
    margin-top: 15px;
    display: block;
`;

const Input = styled.input`
    padding: 8px;
    margin-top: 5px;
    margin-bottom: 5px;
    border: 1px solid #ccc;
    border-radius: 4px;
    width: 90%;
`;

const Select = styled.select`
    padding: 8px;
    margin-top: 5px;
    margin-bottom: 5px;
    border: 1px solid #ccc;
    border-radius: 4px;
    width: 90%;
`;


// --- Component Logic ---
const ClientDetails = ({ client, onUpdate, onDelete, onClose }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({ ...client });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleUpdateSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const updatedClient = await updateClient(client._id, formData);
            onUpdate(updatedClient); // Update the state in the parent list
            setIsEditing(false);
            alert(`Client ${updatedClient.name} updated successfully!`);
        } catch (err) {
            console.error('Update failed:', err);
            alert('Failed to update client.');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!window.confirm(`Are you sure you want to delete client ${client.name} and ALL associated tickets?`)) return;
        
        try {
            await deleteClient(client._id);
            onDelete(client._id); // Update the state in the parent list
            alert(`Client ${client.name} deleted.`);
        } catch (err) {
            console.error('Delete failed:', err);
            alert('Failed to delete client. Check console.');
        }
    };

    if (isEditing) {
        // --- EDIT FORM VIEW ---
        return (
            <DetailCard>
                <CloseButton onClick={onClose}>&times;</CloseButton>
                <h3>Editing: {client.name}</h3>
                <form onSubmit={handleUpdateSubmit}>
                    <label>Name: <Input name="name" value={formData.name} onChange={handleChange} required /></label>
                    <label>Email: <Input name="contactEmail" type="email" value={formData.contactEmail} onChange={handleChange} required /></label>
                    <label>Phone: <Input name="contactPhone" value={formData.contactPhone} onChange={handleChange} /></label>
                    <label>Tier: 
                        <Select name="contractTier" value={formData.contractTier} onChange={handleChange}>
                            <option value="Bronze">Bronze</option>
                            <option value="Silver">Silver</option>
                            <option value="Gold">Gold</option>
                            <option value="Custom">Custom</option>
                        </Select>
                    </label>
                    <label>SLA Hours: <Input name="slaHours" type="number" value={formData.slaHours} onChange={handleChange} /></label>
                    
                    <SaveButton type="submit" disabled={loading}>
                        {loading ? 'Saving...' : 'Save Changes'}
                    </SaveButton>
                    <Button type="button" onClick={() => setIsEditing(false)}>Cancel</Button>
                </form>
            </DetailCard>
        );
    }

    // --- READ/DEFAULT VIEW ---
    return (
        <DetailCard>
            <CloseButton onClick={onClose}>&times;</CloseButton>
            <h3>Client Details: {client.name}</h3>
            <DetailItem><strong>Email:</strong> {client.contactEmail}</DetailItem>
            <DetailItem><strong>Phone:</strong> {client.contactPhone}</DetailItem>
            <DetailItem><strong>Contract Tier:</strong> {client.contractTier}</DetailItem>
            <DetailItem><strong>SLA Hours:</strong> {client.slaHours}</DetailItem>
            <DetailItem><strong>Date Added:</strong> {new Date(client.dateAdded).toLocaleDateString()}</DetailItem>

            <EditButton onClick={() => setIsEditing(true)}>Edit</EditButton>
            <DeleteButton onClick={handleDelete}>Delete</DeleteButton>
        </DetailCard>
    );
};

export default ClientDetails;