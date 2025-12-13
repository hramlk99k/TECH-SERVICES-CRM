import React from 'react';
import styled from 'styled-components';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// --- Authentication and Context ---
import { useAuth } from './AuthContext';
import LoginPage from './pages/LoginPage';
import UserList from './pages/UserList';
// --- Authenticated App Components ---
import Sidebar from './components/Sidebar';
import ManagerRoute from './components/ManagerRoute'; // 🛑 Fix: ManagerRoute import is crucial

// --- Authenticated App Pages ---
import TicketList from './pages/TicketList';
import ClientList from './pages/ClientList';
import AnalyticsDashboard from './pages/AnalyticsDashboard';
import UserRegistrationPage from './pages/UserRegistrationPage';
import UserProfile from './pages/UserProfile'; // 🛑 Fix: UserProfile import

// --- Styled Components ---

const AppContainer = styled.div`
    display: flex;
    min-height: 100vh;
`;

const ContentArea = styled.div`
    flex: 1;
    padding: 20px;
    background-color: #f4f7f9;
`;

// --- Authenticated App (App when user is logged in) ---

const AuthenticatedApp = ({ user }) => { 
    // Fix for the 'isAdmin' assigned but never used warning
    const isAdmin = user && user.role === 'Manager'; 

    return (
        <AppContainer>
            <Sidebar />
            <ContentArea>
                {/* Fix for using isAdmin to distinguish the portal title */}
                <h1 style={{
                    color: isAdmin ? '#c0392b' : '#2c3e50', 
                    marginBottom: '20px'
                }}>
                    {isAdmin ? `Admin/Manager Portal` : `Agent Dashboard`}
                    <span style={{
                        fontSize: '14px', 
                        color: '#7f8c8d', 
                        marginLeft: '10px'
                    }}>(Logged in as: {user.username})</span>
                </h1>
                
                <Routes> 
                  <Route path="/" element={<TicketList />} /> 
    <Route path="/clients" element={<ClientList />} />
    <Route path="/analytics" element={<AnalyticsDashboard />} />
    <Route path="/profile" element={<UserProfile />} />
    
    {/* 🛑 FIX: Use the /users path for the new UserList component */}
    <Route 
        path="/users" 
        element={
            <ManagerRoute>
                <UserList />  {/* Changed to UserList for the primary view */}
            </ManagerRoute>
        } 
    />
    
    {/* Add a separate route for the registration form, maybe /users/register */}
    <Route 
        path="/users/register" 
        element={
            <ManagerRoute>
                <UserRegistrationPage /> 
            </ManagerRoute>
        } 
    />
    
    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes> 
            </ContentArea>
        </AppContainer>
    );
};

// --- Unauthenticated App (App when user is logged out) ---

const UnauthenticatedApp = () => {
    return (
        <ContentArea style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                {/* Redirect any other path (like /, /profile, etc.) to the login page */}
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </ContentArea>
    );
};

// --- Main App Component ---

const App = () => {
    const { user } = useAuth();

    return (
        <Router>
            {user ? <AuthenticatedApp user={user} /> : <UnauthenticatedApp />}
        </Router>
    );
};

export default App;
// TEMPORARY CHANGE TO FORCE COMMIT