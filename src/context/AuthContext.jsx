import React, { createContext, useEffect, useState, useCallback } from 'react';
import * as authService from '../services/authService';
import { getToken, setToken } from '../services/api';

export const AuthContext = createContext(null);

// The backend returns two slightly different user shapes depending on the
// endpoint: POST /auth/login sends a hand-built object with `id`, while
// GET /auth/me sends the raw Mongoose user document (`_id`). Normalize both
// to a single `id` field so the rest of the app doesn't need to care.
function normalizeUser(raw) {
  if (!raw) return null;
  return {
    ...raw,
    id: raw.id || raw._id,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true while we check for an existing session
  const [error, setError] = useState(null);

  // On first load, if a token is already stored (previous session), verify
  // it against GET /api/auth/me and hydrate the user. If it's invalid/expired
  // the api.js response interceptor will clear it and redirect to /login.
  useEffect(() => {
    const bootstrap = async () => {
      const token = getToken();
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const { user: me } = await authService.getMe();
        setUser(normalizeUser(me));
      } catch (err) {
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    bootstrap();
  }, []);

  const login = useCallback(async (email, password) => {
    setError(null);
    try {
      const { token, user: loggedInUser } = await authService.login(email, password);
      setToken(token);
      setUser(normalizeUser(loggedInUser));
      return normalizeUser(loggedInUser);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch (err) {
      // Backend is stateless JWT - even if this call fails (e.g. token
      // already expired), we still clear the client-side session below.
    } finally {
      setToken(null);
      setUser(null);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const { user: me } = await authService.getMe();
    setUser(normalizeUser(me));
    return normalizeUser(me);
  }, []);

  const value = {
    user,
    role: user?.role || null,
    isAuthenticated: !!user,
    loading,
    error,
    login,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
