import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Assets from './pages/Assets';
import Inventory from './pages/Inventory';
import Tickets from './pages/Tickets';
import './App.css';

// Protected route wrapper
function ProtectedRoute({ children, isAuthenticated }) {
  return isAuthenticated ? children : <Navigate to="/" replace />;
}

function App() {
  // Use state to track authentication
  const [isAuthenticated, setIsAuthenticated] = useState(
    !!localStorage.getItem('accessToken')
  );

  // Check auth status on mount and when localStorage changes
  useEffect(() => {
    const checkAuth = () => {
      setIsAuthenticated(!!localStorage.getItem('accessToken'));
    };

    // Listen for storage changes (e.g., login/logout)
    window.addEventListener('storage', checkAuth);
    
    // Also check periodically in case of same-tab changes
    const interval = setInterval(checkAuth, 500);

    return () => {
      window.removeEventListener('storage', checkAuth);
      clearInterval(interval);
    };
  }, []);

  // If not logged in, show only Login page
  if (!isAuthenticated) {
    return (
      <Router>
        <Routes>
          <Route path="/" element={<Login onLoginSuccess={() => setIsAuthenticated(true)} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    );
  }

  // Logged in: show full app with Navbar + Sidebar
  return (
    <Router>
      <div className="app">
        <Navbar onLogout={() => setIsAuthenticated(false)} />
        <div className="app-body">
          <Sidebar />
          <div className="main-content">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<ProtectedRoute isAuthenticated={isAuthenticated}><Dashboard /></ProtectedRoute>} />
              <Route path="/assets" element={<ProtectedRoute isAuthenticated={isAuthenticated}><Assets /></ProtectedRoute>} />
              <Route path="/inventory" element={<ProtectedRoute isAuthenticated={isAuthenticated}><Inventory /></ProtectedRoute>} />
              <Route path="/tickets" element={<ProtectedRoute isAuthenticated={isAuthenticated}><Tickets /></ProtectedRoute>} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </div>
        </div>
      </div>
    </Router>
  );
}

export default App;