// client/src/AuthContext.js

import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const AuthContext = createContext();

// Create an instance of axios pointing to the backend
const API = axios.create({ baseURL: 'http://localhost:5000' });

export const AuthProvider = ({ children }) => {
    // Initialize state from localStorage (for persistence across refresh)
    const [user, setUser] = useState(() => {
        const storedUser = localStorage.getItem('crmUser');
        return storedUser ? JSON.parse(storedUser) : null;
    });

    // Update localStorage whenever user state changes
    useEffect(() => {
        if (user) {
            localStorage.setItem('crmUser', JSON.stringify(user));
        } else {
            localStorage.removeItem('crmUser');
        }
        // Set the default Authorization header if the user object exists
        if (user && user.token) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${user.token}`;
        }
    }, [user]);

    // --- Authentication Actions ---
    
    // FIX: Function now correctly accepts 'email' and 'password'
    const login = async (email, password) => { 
        try {
            // FIX: Sending { email, password } to match the server controller's expectation
            const { data } = await API.post('${process.env.REACT_APP_BACKEND_URL}/api/users/login', { email, password });
            
            // Success: Store user details and token
            setUser({
                _id: data._id,
                username: data.username,
                role: data.role,
                token: data.token,
            });
            
            // The useEffect hook handles setting the default header now

            return data;
        } catch (error) {
            // Re-throw the specific message for the LoginPage to display
            throw error.response && error.response.data.message
                ? error.response.data.message
                : error.message;
        }
    };

    // Function to handle logout
    const logout = () => {
        setUser(null);
        delete axios.defaults.headers.common['Authorization'];
    };

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

// Custom hook to use the Auth Context easily
export const useAuth = () => useContext(AuthContext);