import api from './api';

// Maps 1:1 to backend/routes/adminRoutes.js + controllers/adminController.js
// Access: admin only. Lets an existing Admin create/manage other Admin
// accounts (a second Admin is a plain User with role: 'admin' - same
// pattern as staffService.js for receptionists).

// GET /api/admins -> { success, items }
export const getAdmins = async () => {
  const { data } = await api.get('/admins');
  return data;
};

// POST /api/admins  body: { name, email, phone?, password? }
// -> { success, item, credentials: { email, password }, emailSent }
export const createAdmin = async (payload) => {
  const { data } = await api.post('/admins', payload);
  return data;
};

// PUT /api/admins/:id  body: { name?, email?, phone?, status? }
export const updateAdmin = async (id, payload) => {
  const { data } = await api.put(`/admins/${id}`, payload);
  return data;
};

// DELETE /api/admins/:id
export const deleteAdmin = async (id) => {
  const { data } = await api.delete(`/admins/${id}`);
  return data;
};
