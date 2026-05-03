import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { DIDProvider, useDID } from './context/DIDContext';
import Layout from './components/Layout';

// Pages
import Landing from './pages/Landing';
import Generate from './pages/Generate';
import Register from './pages/Register';
import Issue from './pages/Issue';
import View from './pages/View';
import Verify from './pages/Verify';
import Security from './pages/Security';
import History from './pages/History';

// Route Guard Component
const ProtectedRoute = ({ children, requireRegistered = false }) => {
    const { state } = useDID();
    
    if (!state.did) {
        return <Navigate to="/generate" replace />;
    }
    
    if (requireRegistered && !state.isRegistered) {
        return <Navigate to="/register" replace />;
    }
    
    return children;
};

function AppRoutes() {
    return (
        <Layout>
            <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/generate" element={<Generate />} />
                
                {/* Protected Routes */}
                <Route path="/register" element={
                    <ProtectedRoute>
                        <Register />
                    </ProtectedRoute>
                } />
                <Route path="/issue" element={
                    <ProtectedRoute requireRegistered={true}>
                        <Issue />
                    </ProtectedRoute>
                } />
                <Route path="/view" element={
                    <ProtectedRoute requireRegistered={true}>
                        <View />
                    </ProtectedRoute>
                } />
                <Route path="/verify" element={
                    <ProtectedRoute requireRegistered={true}>
                        <Verify />
                    </ProtectedRoute>
                } />
                <Route path="/security" element={<Security />} />
                <Route path="/history" element={<History />} />
                
                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </Layout>
    );
}

export default function App() {
    return (
        <DIDProvider>
            <Router>
                <AppRoutes />
            </Router>
        </DIDProvider>
    );
}
