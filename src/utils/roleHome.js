// Single source of truth for "where does this role's dashboard live".
// Used by RoleRoute and RoleHome so a bad/unknown role (corrupted data,
// stale session, future role that isn't wired into App.jsx yet) can never
// produce a Navigate target that itself fails to match a route - which is
// what was causing the "Maximum update depth exceeded" crash loop:
// Navigate('/badrole/dashboard') -> no route matches -> catch-all sends
// back to '/' -> RoleHome computes the same bad target again -> repeat,
// forever, since neither side had a base case.
const ROLE_DASHBOARD = {
  admin: '/admin/dashboard',
  teacher: '/teacher/dashboard',
  student: '/student/dashboard',
  receptionist: '/reception/dashboard',
};

// Returns the dashboard path for a known role, or null if the role is
// missing/unrecognized - callers must treat null as "can't safely route
// this session, send it to /login" rather than guessing a path.
export function getRoleDashboardPath(role) {
  return ROLE_DASHBOARD[role] || null;
}
