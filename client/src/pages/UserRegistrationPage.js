import React, { useState } from 'react';
import styled from 'styled-components';
import axios from 'axios';
import { useAuth } from '../AuthContext'; 

// Define the API base URL
const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api/users/register`; 

// --- Styled Components ---

const Container = styled.div`
    max-width: 600px;
    margin: 40px auto;
    padding: 30px;
    background-color: white;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
`;

const Form = styled.form`
    display: flex;
    flex-direction: column;
    gap: 15px;
`;

const FormGroup = styled.div`
    label {
        display: block;
        margin-bottom: 5px;
        font-weight: bold;
        color: #34495e;
    }
    input, select {
        width: 100%;
        padding: 10px;
        border: 1px solid #ccc;
        border-radius: 4px;
        box-sizing: border-box;
    }
`;

const Button = styled.button`
    padding: 12px 20px;
    background-color: #2ecc71;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 16px;
    margin-top: 10px;
    transition: background-color 0.2s;
    &:hover {
        background-color: #27ae60;
    }
    &:disabled {
        background-color: #95a5a6;
        cursor: not-allowed;
    }
`;

const Message = styled.p`
    font-weight: bold;
    padding: 10px;
    border-radius: 4px;
    background-color: ${props => (props.$type === 'success' ? '#e9f7ef' : '#fdeded')};
    color: ${props => (props.$type === 'success' ? '#27ae60' : '#c0392b')};
`;

// --- Component ---

const UserRegistrationPage = () => {
    // 🛑 FIX: Ensure all required fields (username, email, password, role) are defined
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState(''); 
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('Agent'); // Default role
    
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const [loading, setLoading] = useState(false);

    // Get the current user's token for authorization
    const { user } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setLoading(true);

        // 🛑 CRUCIAL CHECK: Simple frontend validation for required fields
        if (!username || !email || !password || !role) {
            setMessage('Please enter all fields (Username, Email, Password, Role).');
            setMessageType('error');
            setLoading(false);
            return;
        }

        const config = {
            headers: {
                'Content-Type': 'application/json',
                // 🛑 CRUCIAL FIX: Pass the Manager's token for the backend authorization check
                'Authorization': `Bearer ${user.token}`, 
            },
        };

        try {
            // 🛑 FIX: Manually construct the payload with all required state variables
            const payload = { 
                username, 
                email, 
                password, 
                role 
            };
            
            const response = await axios.post(API_URL, payload, config);
            
            setMessage(`User ${response.data.username} registered successfully as a ${response.data.role}!`);
            setMessageType('success');
            
            // Clear form on success
            setUsername('');
            setEmail('');
            setPassword('');
            setRole('Agent'); 

        } catch (error) {
            console.error('Registration error:', error.response);
            const errorMsg = error.response?.data?.message || 'Registration failed. Check server log for details.';
            setMessage(errorMsg);
            setMessageType('error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container>
            <h1>⚙️ Register New System User</h1>
            <p>Only Managers can create new users (Agents or Managers).</p>

            {message && <Message $type={messageType}>{message}</Message>}

            <Form onSubmit={handleSubmit}>
                <FormGroup>
                    <label htmlFor="username">Username</label>
                    <input 
                        type="text" 
                        id="username"
                        value={username} 
                        onChange={(e) => setUsername(e.target.value)} 
                        placeholder="Enter username"
                        required 
                    />
                </FormGroup>
                
                <FormGroup>
                    <label htmlFor="email">Email</label>
                    <input 
                        type="email" 
                        id="email"
                        value={email} 
                        onChange={(e) => setEmail(e.target.value)} 
                        placeholder="Enter email"
                        required 
                    />
                </FormGroup>

                <FormGroup>
                    <label htmlFor="password">Password</label>
                    <input 
                        type="password" 
                        id="password"
                        value={password} 
                        onChange={(e) => setPassword(e.target.value)} 
                        placeholder="Set temporary password"
                        required 
                    />
                </FormGroup>

                <FormGroup>
                    <label htmlFor="role">Role</label>
                    <select
                        id="role"
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        required
                    >
                        <option value="Agent">Agent</option>
                        <option value="Manager">Manager</option>
                    </select>
                </FormGroup>

                <Button type="submit" disabled={loading}>
                    {loading ? 'Registering...' : 'Register User'}
                </Button>
            </Form>
        </Container>
    );
};

export default UserRegistrationPage;