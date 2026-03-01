import React, { useState, createContext, useContext, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Layout/Sidebar';
import Header from './components/Layout/Header';
import Overview from './pages/Overview';
import LiveThreatFeed from './pages/LiveThreatFeed';
import AlertsIncidents from './pages/AlertsIncidents';
import GlobalAttackMap from './pages/GlobalAttackMap';
import VulnerabilityScanner from './pages/VulnerabilityScanner';
import LogsMonitoring from './pages/LogsMonitoring';
import ReportsAnalytics from './pages/ReportsAnalytics';
import Settings from './pages/Settings';
import Login from './pages/Login';
import './index.css';

export const AppContext = createContext();

// A simple wrapper for routes that require authentication
function ProtectedRoute({ children }) {
  const { token } = useContext(AppContext);
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [notifOpen, setNotifOpen] = useState(false);

  // Auth state
  const [token, setToken] = useState(localStorage.getItem('threatnova_token') || null);
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('threatnova_user');
    return saved ? JSON.parse(saved) : null;
  });

  const toggleDark = () => {
    setDarkMode(prev => !prev);
    document.body.classList.toggle('light-mode');
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('threatnova_token');
    localStorage.removeItem('threatnova_user');
  };

  return (
    <AppContext.Provider value={{
      sidebarCollapsed, setSidebarCollapsed,
      darkMode, toggleDark,
      notifOpen, setNotifOpen,
      token, setToken,
      user, setUser, handleLogout
    }}>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route path="/*" element={
            <ProtectedRoute>
              <div className="app-layout">
                <Sidebar />
                <div className="main-wrapper">
                  <Header />
                  <main className="main-content">
                    <Routes>
                      <Route path="/" element={<Overview />} />
                      <Route path="/overview" element={<Overview />} />
                      <Route path="/live-threats" element={<LiveThreatFeed />} />
                      <Route path="/alerts" element={<AlertsIncidents />} />
                      <Route path="/attack-map" element={<GlobalAttackMap />} />
                      <Route path="/vulnerabilities" element={<VulnerabilityScanner />} />
                      <Route path="/logs" element={<LogsMonitoring />} />
                      <Route path="/reports" element={<ReportsAnalytics />} />
                      <Route path="/settings" element={<Settings />} />
                      <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                  </main>
                </div>
              </div>
            </ProtectedRoute>
          } />
        </Routes>
      </Router>
    </AppContext.Provider>
  );
}

export default App;
