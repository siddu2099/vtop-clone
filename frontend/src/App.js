// App.js — Root component with role-based routing
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import DashboardLayout from './components/Layout/DashboardLayout';
import AdminDashboard from './components/Admin/AdminDashboard';
import StudentDashboard from './components/Student/StudentDashboard';
import TeacherDashboard from './components/Teacher/TeacherDashboard';

// ── PrivateRoute: guard any route behind auth + optional role check ────────
const PrivateRoute = ({ children, role }) => {
  const { user, loading } = useAuth();

  // Show spinner while restoring session from localStorage
  if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}><div className="spinner" /></div>;

  // Not logged in → go to login
  if (!user) return <Navigate to="/login" replace />;

  // Logged in but wrong role → redirect to their dashboard root
  if (role && user.role !== role) return <Navigate to={`/${user.role}`} replace />;

  return children;
};

// ── RoleRedirect: "/" redirects based on the user's role ──────────────────
const RoleRedirect = () => {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}><div className="spinner" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={`/${user.role}`} replace />;
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<LoginPage />} />

        {/* Root redirects to role dashboard */}
        <Route path="/" element={<RoleRedirect />} />

        {/* Admin — all subroutes handled inside AdminDashboard via nested <Routes> */}
        <Route
          path="/admin/*"
          element={
            <PrivateRoute role="admin">
              <DashboardLayout>
                <AdminDashboard />
              </DashboardLayout>
            </PrivateRoute>
          }
        />

        {/* Student */}
        <Route
          path="/student/*"
          element={
            <PrivateRoute role="student">
              <DashboardLayout>
                <StudentDashboard />
              </DashboardLayout>
            </PrivateRoute>
          }
        />

        {/* Teacher */}
        <Route
          path="/teacher/*"
          element={
            <PrivateRoute role="teacher">
              <DashboardLayout>
                <TeacherDashboard />
              </DashboardLayout>
            </PrivateRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
