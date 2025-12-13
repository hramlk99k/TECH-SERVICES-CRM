// client/src/components/ManagerRoute.js

import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

const ManagerRoute = ({ children }) => {
    const { user } = useAuth();

    // 1. Check if the user is logged in (a fallback)
    if (!user) {
        return <Navigate to="/login" replace />; 
    }

    // 2. Check the user's role
    const isManager = user.role === 'Manager';

    if (isManager) {
        // If the user is a Manager, render the protected content (children)
        return children;
    } else {
        // If the user is an Agent or unauthorized, redirect them to the dashboard
        return <Navigate to="/" replace />;
    }
};

export default ManagerRoute;