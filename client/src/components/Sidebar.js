// client/src/components/Sidebar.js

import React from 'react';
import { NavLink as RouterNavLink } from 'react-router-dom'; // Renamed to avoid styled component conflict
import styled from 'styled-components';
import { useAuth } from '../AuthContext'; 

// --- Styled Components ---

const SidebarContainer = styled.div`
    width: 250px;
    background-color: #2c3e50; /* Darker blue/grey */
    color: white;
    padding: 20px 0;
    display: flex;
    flex-direction: column;
    min-height: 100vh;
    box-shadow: 2px 0 5px rgba(0, 0, 0, 0.2);
`;

const AppTitle = styled.h2`
    text-align: center;
    margin-bottom: 30px;
    padding: 0 20px;
    color: #ecf0f1; /* Light text color */
    font-size: 1.5rem;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    padding-bottom: 15px;
`;

const NavList = styled.ul`
    list-style: none;
    padding: 0;
    margin: 0;
    flex-grow: 1; /* Allows the list to take up available space */
`;

const NavItem = styled.li`
    margin: 5px 0;
`;

// Styling for the NavLink, ensuring active links are visually distinct
const NavLink = styled(RouterNavLink)`
    display: block;
    padding: 12px 20px;
    color: #ecf0f1;
    text-decoration: none;
    font-size: 1rem;
    transition: background-color 0.2s, color 0.2s;

    &:hover {
        background-color: #34495e; /* Slightly lighter on hover */
    }
    
    // Style for the currently active link
    &.active {
        background-color: #3498db; /* Bright blue for active link */
        color: white;
        font-weight: bold;
    }
`;

const LogoutItem = styled(NavItem)`
    margin-top: 20px;
    cursor: pointer;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
    padding-top: 10px;

    ${NavLink} {
        color: #e74c3c; /* Red color for logout for emphasis */
        &:hover {
            background-color: #c0392b;
            color: white;
        }
        &.active {
            background-color: #c0392b; /* Keep it red when active/clicked */
        }
    }
`;

// --- Main Component ---

const Sidebar = () => {
    const { user, logout } = useAuth();
    // Check if the user is logged in and has the Manager role
    const isManager = user && user.role === 'Manager'; 

    return (
        <SidebarContainer>
            <AppTitle>Service Desk CRM</AppTitle>
            <NavList>
                
                {/* 1. Standard Links (Available to Agent & Manager) */}
                <NavItem>
                    <NavLink to="/">Ticket Dashboard</NavLink>
                </NavItem>
                <NavItem>
                    <NavLink to="/clients">Client Management</NavLink>
                </NavItem>

                {/* 2. Manager-Only Links (Conditional Rendering) */}
                {isManager && (
                    <>
                        <NavItem>
                            <NavLink to="/analytics">Analytics Dashboard</NavLink>
                        </NavItem>
                        <NavItem>
                            {/* The User List page */}
                            <NavLink to="/users">User List</NavLink> 
                        </NavItem>
                        <NavItem>
                            {/* The User Registration Form page */}
                            <NavLink to="/users/register">Register New User</NavLink>
                        </NavItem>
                    </>
                )}
                
                {/* 3. Profile Link */}
                <NavItem style={{ marginTop: 'auto' }}>
                    <NavLink to="/profile">My Profile</NavLink>
                </NavItem>

                {/* 4. Logout Link */}
                <LogoutItem onClick={logout}>
                    {/* Using a standard NavLink here, but letting the styled component handle the click/style */}
                    <NavLink to="/login">Logout ({user?.username})</NavLink>
                </LogoutItem>
                
            </NavList>
        </SidebarContainer>
    );
};

export default Sidebar;