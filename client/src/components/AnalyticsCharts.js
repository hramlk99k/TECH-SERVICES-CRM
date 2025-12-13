// client/src/components/AnalyticsCharts.js

import React from 'react';
import { Bar, Doughnut } from 'react-chartjs-2';
import styled from 'styled-components';
import { 
    Chart as ChartJS, 
    CategoryScale, 
    LinearScale, 
    BarElement, 
    Title, 
    Tooltip, 
    Legend, 
    ArcElement 
} from 'chart.js';

// Register Chart.js components - This is essential for rendering the charts!
ChartJS.register(
    CategoryScale, 
    LinearScale, 
    BarElement, 
    Title, 
    Tooltip, 
    Legend,
    ArcElement
);

const ChartContainer = styled.div`
    display: grid;
    /* This creates two columns that take up min 400px each */
    grid-template-columns: repeat(auto-fit, minmax(400px, 1fr)); 
    gap: 30px;
    margin-top: 30px;
`;

const ChartCard = styled.div`
    background-color: white;
    padding: 20px;
    border-radius: 8px;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
`;

// Define the component using the name that is exported below
const AnalyticsCharts = ({ statusMetrics, agentMetrics }) => {

    // Ensure metrics are arrays before mapping
    const safeStatusMetrics = statusMetrics || [];
    const safeAgentMetrics = agentMetrics || [];

    // --- Data for Status Bar Chart ---
    const statusData = {
        labels: safeStatusMetrics.map(m => m.status),
        datasets: [
            {
                label: 'Tickets by Status',
                data: safeStatusMetrics.map(m => m.count),
                backgroundColor: [
                    'rgba(52, 152, 219, 0.6)',  // New (Blue)
                    'rgba(241, 196, 15, 0.6)',  // In Progress (Yellow)
                    'rgba(149, 165, 166, 0.6)', // On Hold (Grey)
                    'rgba(46, 204, 113, 0.6)',  // Resolved (Green)
                ],
                borderColor: [
                    '#3498db',
                    '#f1c40f',
                    '#95a5a6',
                    '#2ecc71',
                ],
                borderWidth: 1,
            },
        ],
    };

    const statusOptions = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top',
            },
            title: {
                display: true,
                text: 'Ticket Status Breakdown',
            },
        },
        scales: {
            y: {
                beginAtZero: true
            }
        }
    };

    // --- Data for Agent Workload Doughnut Chart ---
    const agentLabels = safeAgentMetrics.map(m => m._id || 'Unassigned');
    const agentCounts = safeAgentMetrics.map(m => m.count);
    
    const agentData = {
        labels: agentLabels,
        datasets: [
            {
                label: 'Tickets Assigned',
                data: agentCounts,
                backgroundColor: [
                    '#e74c3c', '#9b59b6', '#3498db', '#1abc9c', '#f39c12', '#2c3e50' // Various colors
                ],
                hoverOffset: 4,
            },
        ],
    };

    const agentOptions = {
        responsive: true,
        plugins: {
            legend: {
                position: 'right',
            },
            title: {
                display: true,
                text: 'Agent Workload Distribution',
            },
        },
    };

    return (
        <ChartContainer>
            <ChartCard>
                <Bar options={statusOptions} data={statusData} />
            </ChartCard>
            <ChartCard>
                <Doughnut options={agentOptions} data={agentData} />
            </ChartCard>
        </ChartContainer>
    );
};

export default AnalyticsCharts;