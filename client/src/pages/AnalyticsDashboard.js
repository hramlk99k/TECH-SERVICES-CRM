import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import axios from 'axios';
import { useAuth } from '../AuthContext';
import AnalyticsCharts from '../components/AnalyticsCharts'; // Correct Import

// --- Styled Components ---

const DashboardContainer = styled.div`
    padding: 20px;
    max-width: 1400px;
    margin: 0 auto;
`;

const OverviewCard = styled.div`
    background: #f4f7f9;
    padding: 20px;
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
    margin-bottom: 30px;
`;

const MetricsGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 20px;
    margin-top: 20px;
`;

const MetricBox = styled.div`
    background: white;
    padding: 15px;
    border-radius: 6px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
    text-align: center;
    h3 {
        margin: 0 0 5px 0;
        font-size: 24px;
        color: #2c3e50;
    }
    p {
        margin: 0;
        font-size: 14px;
        color: #7f8c8d;
    }
`;

// --- AnalyticsDashboard Component ---

const AnalyticsDashboard = () => {
    const { user } = useAuth();
    const [analyticsData, setAnalyticsData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // This function now uses the CORRECTED API route: /api/analytics
    const fetchAnalytics = async () => {
        if (!user || !user.token) {
            setError('User not authenticated.');
            setLoading(false);
            return;
        }

        setLoading(true);
        try {
            // FIX: Using the correct, simple endpoint /api/analytics
            const response = await axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/analytics`, { 
            // Note: If you have a proxy set up in package.json, you can use '/api/analytics' 
            // without the full domain. Using full domain for robustness here.
                headers: { Authorization: `Bearer ${user.token}` },
            });
            
            setAnalyticsData(response.data);
            setError(null);
        } catch (err) {
            console.error("Analytics fetch error:", err);
            setError('Failed to load analytics data. Check server console.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAnalytics();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]);

    // --- Render Logic ---

    if (loading) return <DashboardContainer>Loading Analytics...</DashboardContainer>;
    if (error) return <DashboardContainer>Error: {error}</DashboardContainer>;
    if (!analyticsData) return <DashboardContainer>No analytics data available.</DashboardContainer>;

    // Destructure data for easy passing to components
    const { 
        totalTickets, 
        totalClients, 
        totalAgents, 
        statusMetrics, 
        agentMetrics,
        avgResolutionTimeHours
    } = analyticsData;


    return (
        <DashboardContainer>
            <h1>Service Desk Analytics</h1>

            <OverviewCard>
                <h2>System Overview</h2>
                <MetricsGrid>
                    <MetricBox>
                        <h3>{totalTickets}</h3>
                        <p>Total Tickets</p>
                    </MetricBox>
                    <MetricBox>
                        <h3>{totalAgents}</h3>
                        <p>Active Agents</p>
                    </MetricBox>
                    <MetricBox>
                        <h3>{totalClients}</h3>
                        <p>Total Clients</p>
                    </MetricBox>
                    <MetricBox>
                        <h3>{avgResolutionTimeHours} hrs</h3>
                        <p>Avg. Resolution Time</p>
                    </MetricBox>
                </MetricsGrid>
            </OverviewCard>
            
            <AnalyticsCharts 
                statusMetrics={statusMetrics} 
                agentMetrics={agentMetrics} 
            />

        </DashboardContainer>
    );
};

export default AnalyticsDashboard;