// client/src/api.js
import axios from 'axios';
const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

// Since we set up the "proxy" in package.json, we can use relative paths like /api/clients


// --- CLIENT ENDPOINTS ---
export const fetchClients = async () => {
    try {
        // GET request to http://localhost:5000/api/clients
        const response = await axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/clients`);
        return response.data; // The list of clients
    } catch (error) {
        console.error('Error fetching clients:', error);
        throw error;
    }
};

export const createClient = async (clientData) => {
    try {
        // POST request to http://localhost:5000/api/clients
        const response = await axios.post(`${process.env.REACT_APP_BACKEND_URL}/api/clients`, clientData);
        return response.data; // The newly created client object
    } catch (error) {
        console.error('Error creating client:', error);
        throw error;
    }
};
export const createTicket = async (ticketData) => { 
    try {
        // POST request to http://localhost:5000/api/tickets
        const response = await axios.post(`${process.env.REACT_APP_BACKEND_URL}/api/tickets`, ticketData);
        return response.data; // The newly created ticket object
    } catch (error) {
        console.error('Error creating ticket:', error);
        throw error;
    }
};

export const fetchTickets = async () => {
   try {
        // GET request to http://localhost:5000/api/tickets
        const response = await axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/tickets`);
        return response.data; // The list of tickets, populated with client names
    } catch (error) {
        console.error('Error fetching tickets:', error);
        throw error;
    }
};

export const updateTicket = async (id, updateData) => {
    try {
        // PUT request to update a specific ticket by ID
        const response = await axios.put(`${process.env.REACT_APP_BACKEND_URL}/api/tickets/${id}`, updateData);
        return response.data; // The updated ticket object
    } catch (error) {
        console.error(`Error updating ticket ${id}:`, error);
        throw error;
    }
    };
    export const deleteTicket = async (id) => { // <-- REQUIRED FOR DELETE BUTTON
    try {
        await axios.delete(`${process.env.REACT_APP_BACKEND_URL}/api/tickets/${id}`);
    } catch (error) {
        console.error(`Error deleting ticket ${id}:`, error);
        throw error;
    }
};
export const updateClient = async (id, updateData) => { // <-- NEW FUNCTION for PUT
    try {
        const response = await axios.put(`${process.env.REACT_APP_BACKEND_URL}/api/clients/${id}`, updateData);
        return response.data;
    } catch (error) {
        console.error(`Error updating client ${id}:`, error);
        throw error;
    }
};

export const deleteClient = async (id) => { // <-- NEW FUNCTION for DELETE
    try {
        await axios.delete(`${process.env.REACT_APP_BACKEND_URL}/api/clients/${id}`);
    } catch (error) {
        console.error(`Error deleting client ${id}:`, error);
        throw error;
    }
};
// ... other ticket functions will go here