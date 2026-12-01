import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { getRoleDashboardPath } from '../utils/roleHome.js';

// Wrap role-scoped route trees, e.g. <Route element={<RoleRoute allowed={['admin']} />}>
export default function RoleRoute({ allowed = [] }) {
  const { role } = useAuth();

  if (!allowed.includes(role)) {
    // Signed in but wrong role for this section - send them to their own
    // dashboard. If we don't recognize the role at all (corrupted account,
    // a role that isn't wired into App.jsx, etc.) there is no safe
    // dashboard to send them to, so bail out to /login instead of building
    // a Navigate target that can't match any route - that mismatch is what
    // caused the previous infinite-redirect crash.
    const target = getRoleDashboardPath(role);
    return <Navigate to={target || '/login'} replace />;
  }

  return <Outlet />;
}
