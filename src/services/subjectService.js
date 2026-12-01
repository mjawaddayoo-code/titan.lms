import api from './api';

// Maps 1:1 to backend/routes/subjectRoutes.js + controllers/subjectController.js
// subjectController is built on utils/crudFactory.js, so getAll returns
// { success, count, total, page, items } and the rest return { success, item }.
// Subject model fields (backend/models/Subject.js): name, code, teacher (Teacher), classes (Class[])

// GET /api/subjects?search=&teacher= -> { success, count, total, page, items }
export const getSubjects = async (params = {}) => {
  const { data } = await api.get('/subjects', { params });
  return data;
};

// GET /api/subjects/:id -> { success, item }
export const getSubject = async (id) => {
  const { data } = await api.get(`/subjects/${id}`);
  return data;
};

// POST /api/subjects  body: { name, code, teacher?, classes? }  (admin only)
export const createSubject = async (payload) => {
  const { data } = await api.post('/subjects', payload);
  return data;
};

// PUT /api/subjects/:id  (admin only)
export const updateSubject = async (id, payload) => {
  const { data } = await api.put(`/subjects/${id}`, payload);
  return data;
};

// DELETE /api/subjects/:id  (admin only)
export const deleteSubject = async (id) => {
  const { data } = await api.delete(`/subjects/${id}`);
  return data;
};
