import api from './api';

// Maps 1:1 to backend/routes/classRoutes.js + controllers/classController.js
// Class model fields (backend/models/Class.js): name, grade, section, classTeacher, room
// Used here mainly to populate the Class dropdown in the Students module,
// since Student.class is a real ObjectId reference, not a free-text label.

// GET /api/classes -> { success, items }  (admin, teacher) - each item includes studentCount
export const getClasses = async () => {
  const { data } = await api.get('/classes');
  return data;
};

// GET /api/classes/:id -> { success, item }
export const getClass = async (id) => {
  const { data } = await api.get(`/classes/${id}`);
  return data;
};

// POST /api/classes  body: { grade, section, room?, classTeacher? } - name is derived server-side as `${grade}-${section}` (admin only)
export const createClass = async (payload) => {
  const { data } = await api.post('/classes', payload);
  return data;
};

// PUT /api/classes/:id  (admin only)
export const updateClass = async (id, payload) => {
  const { data } = await api.put(`/classes/${id}`, payload);
  return data;
};

// DELETE /api/classes/:id  (admin only)
export const deleteClass = async (id) => {
  const { data } = await api.delete(`/classes/${id}`);
  return data;
};
