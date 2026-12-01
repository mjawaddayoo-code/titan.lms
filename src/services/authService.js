import api from './api';

// Maps 1:1 to backend/routes/authRoutes.js + controllers/authController.js

// POST /api/auth/login -> { success, token, user: { id, name, email, role, avatar, student?, teacher? } }
export const login = async (email, password) => {
  const { data } = await api.post('/auth/login', { email, password });
  return data;
};

// GET /api/auth/me -> { success, user }  (req.user is the full populated user doc)
export const getMe = async () => {
  const { data } = await api.get('/auth/me');
  return data;
};

// PUT /api/auth/change-password  body: { currentPassword, newPassword }
export const changePassword = async (currentPassword, newPassword) => {
  const { data } = await api.put('/auth/change-password', { currentPassword, newPassword });
  return data;
};

// POST /api/auth/logout - backend is stateless JWT, this just confirms;
// the client is responsible for discarding the token (see AuthContext).
export const logout = async () => {
  const { data } = await api.post('/auth/logout');
  return data;
};
