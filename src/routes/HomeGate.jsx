import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { getRoleDashboardPath } from '../utils/roleHome.js';
import LoadingState from '../components/common/LoadingState.jsx';
import Landing from '../pages/common/Landing.jsx';

// Root route ("/"). Signed-in users are sent straight to their own
// dashboard; everyone else sees the public marketing landing page. Kept
// outside <ProtectedRoute> on purpose - the landing page must render for
// logged-out visitors instead of bouncing them to /login.
export default function HomeGate() {
  const { isAuthenticated, loading, role } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-titan-bg">
        <LoadingState label="Loading..." />
      </div>
    );
  }

  if (isAuthenticated) {
    const target = getRoleDashboardPath(role);
    return <Navigate to={target || '/login'} replace />;
  }

  return <Landing />;
}
