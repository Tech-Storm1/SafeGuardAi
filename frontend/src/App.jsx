import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Landing from './pages/Landing';
import ParentDashboardLayout from './components/ParentDashboardLayout';
import SchoolDashboardLayout from './components/SchoolDashboardLayout';
import Overview from './pages/Overview';
import Restrictions from './pages/Restrictions';
import AllowedApps from './pages/AllowedApps';
import Settings from './pages/Settings';
import ActivityLogs from './pages/ActivityLogs';
import SchoolDashboard from './pages/SchoolDashboard';
import SchoolUpdates from './pages/SchoolUpdates';
import SchoolSettings from './pages/SchoolSettings';
import LinkStudent from './pages/LinkStudent';
import SubmitReport from './pages/SubmitReport';
import SubmitMarks from './pages/SubmitMarks';
import Chat from './pages/Chat';

// Role-Based Auth Guard
const RoleProtectedRoute = ({ children, allowedRoles }) => {
  const isAuthenticated = !!localStorage.getItem('access');
  const userRole = localStorage.getItem('role');

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(userRole)) {
    // Redirect to their appropriate dashboard if they try to cross-access
    return <Navigate to={userRole === 'school' ? "/school" : "/parent"} replace />;
  }

  return children;
};

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        
        {/* Redirect /dashboard to role-specific path */}
        <Route path="/dashboard" element={
          <RoleProtectedRoute>
            <Navigate to={localStorage.getItem('role') === 'school' ? "/school" : "/parent"} replace />
          </RoleProtectedRoute>
        } />

        {/* Parent Routes */}
        <Route path="/parent" element={
          <RoleProtectedRoute allowedRoles={['parent']}>
            <ParentDashboardLayout />
          </RoleProtectedRoute>
        }>
          <Route index element={<Overview />} />
          <Route path="school-updates" element={<SchoolUpdates />} />
          <Route path="keywords" element={<Restrictions initialTab="KEYWORD" />} />
          <Route path="apps" element={<Restrictions initialTab="APP" />} />
          <Route path="allowed-apps" element={<AllowedApps />} />
          <Route path="activity" element={<ActivityLogs />} />
          <Route path="settings" element={<Settings />} />
          <Route path="chat" element={<Chat />} />
        </Route>

        {/* School Routes */}
        <Route path="/school" element={
          <RoleProtectedRoute allowedRoles={['school']}>
            <SchoolDashboardLayout />
          </RoleProtectedRoute>
        }>
          <Route index element={<SchoolDashboard />} />
          <Route path="link-student" element={<LinkStudent />} />
          <Route path="submit-report" element={<SubmitReport />} />
          <Route path="submit-marks" element={<SubmitMarks />} />
          <Route path="chat" element={<Chat />} />
          <Route path="settings" element={<SchoolSettings />} />
        </Route>
        
        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
