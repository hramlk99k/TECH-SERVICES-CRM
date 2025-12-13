// client/src/pages/UserList.js

import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import axios from 'axios';
import { useAuth } from '../AuthContext';
import ManagerRoute from '../components/ManagerRoute'; // Ensures this page is wrapped securely
const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API_URL = `${BACKEND_URL}/api/users`;

// --- Styled Components (Reusing styles from ClientList) ---

const Container = styled.div`
    padding: 20px;
`;

const UserTableContainer = styled.div`
    background-color: white;
    padding: 20px;
    border-radius: 8px;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
`;

const Table = styled.table`
    width: 100%;
    border-collapse: collapse;
    margin-top: 20px;
`;

const Th = styled.th`
    background-color: #34495e;
    color: white;
    padding: 12px;
    text-align: left;
    border: 1px solid #ddd;
`;

const Td = styled.td`
    padding: 12px;
    border: 1px solid #ddd;
`;

const UserList = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { user } = useAuth();

    useEffect(() => {
        const fetchUsers = async () => {
            if (!user || user.role !== 'Manager') {
                setError('Access Denied. Only Managers can view this list.');
                setLoading(false);
                return;
            }

            try {
                const config = {
                    headers: {
                        Authorization: `Bearer ${user.token}`,
                    },
                };
                // GET request to the new endpoint
                const response = await axios.get(API_URL, config);
                setUsers(response.data);
                setLoading(false);
            } catch (err) {
                console.error('User fetch error:', err);
                setError('Failed to load user data. Check server logs.');
                setLoading(false);
            }
        };

        fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]);

    if (loading) return <Container>Loading Users...</Container>;
    if (error) return <Container style={{ color: 'red' }}>Error: {error}</Container>;

    // We can show the Manager the list but ensure it's still wrapped by ManagerRoute in App.js

    return (
        <Container>
            <h1>👥 System User List</h1>
            <p>Total Users: {users.length}</p>

            <UserTableContainer>
                <Table>
                    <thead>
                        <tr>
                            <Th>ID</Th>
                            <Th>Username</Th>
                            <Th>Email</Th>
                            <Th>Role</Th>
                            <Th>Date Created</Th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map((u) => (
                            <tr key={u._id}>
                                <Td>{u._id.slice(-6)}</Td>
                                <Td>{u.username}</Td>
                                <Td>{u.email}</Td>
                                <Td style={{ fontWeight: 'bold', color: u.role === 'Manager' ? '#c0392b' : '#3498db' }}>
                                    {u.role}
                                </Td>
                                <Td>{new Date(u.dateCreated).toLocaleDateString()}</Td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            </UserTableContainer>
        </Container>
    );
};

// We wrap the list in ManagerRoute to prevent non-managers from seeing the route
// However, the secure wrapping is done in App.js, so we export the component directly.
export default UserList;