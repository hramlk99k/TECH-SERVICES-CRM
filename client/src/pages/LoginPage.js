// client/src/pages/LoginPage.js

import React, { useState } from 'react';
import styled from 'styled-components';
// Note: axios is not strictly needed here if you call the context login function
// import axios from 'axios'; 
import { useAuth } from '../AuthContext'; 
// Assuming you have navigation set up, e.g., using react-router-dom
// import { useNavigate } from 'react-router-dom'; 

// --- Styled Components (Remain Unchanged) ---

const Container = styled.div`
    max-width: 400px;
    margin: 100px auto;
    padding: 30px;
    background-color: white;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    text-align: center;
`;

const Form = styled.form`
    display: flex;
    flex-direction: column;
    gap: 15px;
    margin-top: 20px;
`;

const Input = styled.input`
    padding: 12px;
    border: 1px solid #ccc;
    border-radius: 4px;
    font-size: 16px;
`;

const Button = styled.button`
    padding: 12px 20px;
    background-color: #3498db; /* Blue for primary action */
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 16px;
    margin-top: 10px;
    transition: background-color 0.2s;
    &:hover {
        background-color: #2980b9;
    }
    &:disabled {
        background-color: #95a5a6;
        cursor: not-allowed;
    }
`;

const ErrorMessage = styled.p`
    color: #e74c3c;
    font-weight: bold;
    margin-top: 10px;
`;

// --- Component ---

const LoginPage = () => {
    const [email, setEmail] = useState(''); 
    const [password, setPassword] = useState('');
    
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);
    
    const { login } = useAuth(); // Get the fixed login function from context
    // const navigate = useNavigate(); // If using react-router-dom for redirection

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setLoading(true);
        
        // Simple client-side validation
        if (!email || !password) {
            setError('Please enter both email and password.');
            setLoading(false);
            return;
        }

        try {
            // CRITICAL STEP: Call the login function from AuthContext, which handles the API call
            await login(email, password); 
            
            // If the login is successful, you typically redirect to the dashboard
            // if (navigate) {
            //     navigate('/dashboard'); 
            // }

        } catch (err) {
            // The AuthContext now correctly throws the message (e.g., 'Invalid credentials')
            console.error('Login failed:', err); 
            setError(err || 'Login failed. Please check your network.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container>
            <h2>Welcome to CRM Portal</h2>
            <p>Log in with your credentials.</p>
            
            <Form onSubmit={handleSubmit}>
                <Input 
                    type="email" 
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
                <Input 
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />
                
                {error && <ErrorMessage>{error}</ErrorMessage>}

                <Button type="submit" disabled={loading}>
                    {loading ? 'Logging in...' : 'Log In'}
                </Button>
            </Form>
        </Container>
    );
};

export default LoginPage;