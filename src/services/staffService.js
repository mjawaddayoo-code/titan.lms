import api from './api';

// Maps 1:1 to backend/routes/staffRoutes.js + controllers/staffController.js
// Access: admin only. Manages receptionist accounts (a receptionist is a
// plain User with role: 'receptionist' - no separate profile document).

// GET /api/staff -> { success, items }
export const getStaff = async () => {
  const { data } = await api.get('/staff');
  return data;
};

// POST /api/staff  body: { name, email, password? }
// -> { success, item, credentials: { email, password }, emailSent }
export const createStaff = async (payload) => {
  const { data } = await api.post('/staff', payload);
  return data;
};

// PUT /api/staff/:id  body: { name?, email?, status? }
export const updateStaff = async (id, payload) => {
  const { data } = await api.put(`/staff/${id}`, payload);
  return data;
};

// DELETE /api/staff/:id
export const deleteStaff = async (id) => {
  const { data } = await api.delete(`/staff/${id}`);
  return data;
};
