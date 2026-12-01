import api from './api';

// Maps 1:1 to backend/routes/assignmentRoutes.js + controllers/assignmentController.js
// Assignment model fields (backend/models/Assignment.js):
//   title, description, subject (Subject), classes (Class[]), teacher (Teacher),
//   dueDate, attachment, status (Open/Closed/Grading)
// Submission model fields (backend/models/Submission.js):
//   assignment, student, fileUrl, submittedAt, grade, feedback, status

// GET /api/assignments?classId= -> { success, items }  (role-filtered server-side)
export const getAssignments = async (params = {}) => {
  const { data } = await api.get('/assignments', { params });
  return data;
};

// GET /api/assignments/:id -> { success, item }
export const getAssignment = async (id) => {
  const { data } = await api.get(`/assignments/${id}`);
  return data;
};

// POST /api/assignments  body: { title, description?, subject, classes, dueDate, attachment? }  (admin, teacher)
export const createAssignment = async (payload) => {
  const { data } = await api.post('/assignments', payload);
  return data;
};

// PUT /api/assignments/:id  (admin, teacher-owner)
export const updateAssignment = async (id, payload) => {
  const { data } = await api.put(`/assignments/${id}`, payload);
  return data;
};

// DELETE /api/assignments/:id  (admin, teacher-owner)
export const deleteAssignment = async (id) => {
  const { data } = await api.delete(`/assignments/${id}`);
  return data;
};

// POST /api/assignments/:id/submit  body: { fileUrl } -> { success, item }  (student)
export const submitAssignment = async (id, payload) => {
  const { data } = await api.post(`/assignments/${id}/submit`, payload);
  return data;
};

// GET /api/assignments/:id/submissions -> { success, items }  (admin, teacher-owner)
export const getSubmissions = async (id) => {
  const { data } = await api.get(`/assignments/${id}/submissions`);
  return data;
};

// PUT /api/assignments/submissions/:submissionId/grade  body: { grade, feedback } (admin, teacher-owner)
export const gradeSubmission = async (submissionId, payload) => {
  const { data } = await api.put(`/assignments/submissions/${submissionId}/grade`, payload);
  return data;
};
