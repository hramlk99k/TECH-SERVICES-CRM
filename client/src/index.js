// client/src/index.js (or main file)

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { AuthProvider } from './AuthContext'; // <-- Import AuthProvider

const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
    <React.StrictMode>
        {/* 🛑 FIX: Wrap the App component with the AuthProvider */}
        <AuthProvider> 
            <App />
        </AuthProvider>
    </React.StrictMode>
);