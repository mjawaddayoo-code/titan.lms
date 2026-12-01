import api from './api';

// Maps 1:1 to backend/routes/examRoutes.js + controllers/examController.js
// Exam model fields (backend/models/Exam.js):
//   title, subject (Subject), classes (Class[]), date, time, duration, room,
//   totalMarks, instructions, teacher (Teacher | null - who created it)
// GET is role-filtered server-side: admin sees all (or ?classId= filtered),
// teacher sees exams scheduled for their assigned classes, student sees
// exams for their own class.
// Create/update/delete: Admin can do this for any exam. A Teacher can also
// create/update/delete exams, but ONLY ones they created themselves and
// ONLY for their own assigned class + subject - enforced server-side.

// GET /api/exams?classId= -> { success, items }
export const getExams = async (params = {}) => {
  const { data } = await api.get('/exams', { params });
  return data;
};

// GET /api/exams/:id -> { success, item }
export const getExam = async (id) => {
  const { data } = await api.get(`/exams/${id}`);
  return data;
};

// POST /api/exams  body: { title, subject, classes, date, time, duration, totalMarks, room?, instructions? }  (admin, teacher-own-classes-only)
export const createExam = async (payload) => {
  const { data } = await api.post('/exams', payload);
  return data;
};

// PUT /api/exams/:id  (admin, teacher-own-exams-only)
export const updateExam = async (id, payload) => {
  const { data } = await api.put(`/exams/${id}`, payload);
  return data;
};

// DELETE /api/exams/:id  (admin, teacher-own-exams-only)
export const deleteExam = async (id) => {
  const { data } = await api.delete(`/exams/${id}`);
  return data;
};
