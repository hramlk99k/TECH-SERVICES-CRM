// client/src/pages/UserProfile.js

import React, { useState } from 'react';
import styled from 'styled-components';
import axios from 'axios';
import { useAuth } from '../AuthContext';
const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api/users/profile`; 

const ProfileContainer = styled.div`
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
    input {
        width: 100%;
        padding: 10px;
        border: 1px solid #ccc;
        border-radius: 4px;
        box-sizing: border-box;
    }
`;

const Button = styled.button`
    padding: 12px 20px;
    background-color: #3498db;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 16px;
    margin-top: 10px;
    &:hover {
        background-color: #2980b9;
    }
`;

const UserProfile = () => {
    const { user, login } = useAuth();
    const [username, setUsername] = useState(user.username);
    const [email, setEmail] = useState(user.email);
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');

        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        const config = {
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${user.token}`,
            },
        };

        // Prepare update data, only include password if it's set
        const updateData = { username, email };
        if (password) {
            updateData.password = password;
        }

        try {
            const response = await axios.put(API_URL, updateData, config);
            
            // Update the context with the new user info and token
            login(response.data); 

            setMessage('Profile updated successfully!');
            setPassword('');
            setConfirmPassword(''); // Clear password fields on success

        } catch (err) {
            console.error('Profile update failed:', err.response?.data);
            setError(err.response?.data?.message || 'Failed to update profile.');
        }
    };

    return (
        <ProfileContainer>
            <h1>My Profile</h1>
            
            <p><strong>Role:</strong> {user.role}</p>

            {message && <p style={{ color: 'green', fontWeight: 'bold' }}>{message}</p>}
            {error && <p style={{ color: 'red', fontWeight: 'bold' }}>{error}</p>}

            <Form onSubmit={handleSubmit}>
                <FormGroup>
                    <label>Username</label>
                    <input 
                        type="text" 
                        value={username} 
                        onChange={(e) => setUsername(e.target.value)} 
                        required 
                    />
                </FormGroup>
                
                <FormGroup>
                    <label>Email (Role-restricted)</label>
                    <input 
                        type="email" 
                        value={email} 
                        onChange={(e) => setEmail(e.target.value)} 
                        readOnly // Prevent changing email as it's often tied to login/roles
                        style={{ backgroundColor: '#f0f0f0' }}
                    />
                </FormGroup>

                <h2>Change Password (Optional)</h2>

                <FormGroup>
                    <label>New Password</label>
                    <input 
                        type="password" 
                        value={password} 
                        onChange={(e) => setPassword(e.target.value)} 
                        placeholder="Enter new password"
                    />
                </FormGroup>
                
                <FormGroup>
                    <label>Confirm Password</label>
                    <input 
                        type="password" 
                        value={confirmPassword} 
                        onChange={(e) => setConfirmPassword(e.target.value)} 
                        placeholder="Confirm new password"
                    />
                </FormGroup>

                <Button type="submit">Update Profile</Button>
            </Form>
        </ProfileContainer>
    );
};

export default UserProfile;