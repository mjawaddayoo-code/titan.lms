import api from './api';

// Maps 1:1 to backend/routes/resultRoutes.js + controllers/resultController.js
// Result model fields (backend/models/Result.js):
//   student (Student), class (Class), subject (Subject), exam (Exam),
//   term (String, e.g. "Mid Term" / "Final Term" - free text so the school
//   can add new exam/result types later), session, obtained, total, grade

// GET /api/results?classId=&studentId= -> { success, items }  (role-filtered server-side)
export const getResults = async (params = {}) => {
  const { data } = await api.get('/results', { params });
  return data;
};

// GET /api/results/marksheet?studentId=&term=&session= -> { success, item }
// A real school marksheet: this one student's results across ALL subjects
// for the given term, aggregated into totalMarks/obtainedMarks/percentage/
// grade/status. This is what the printable Marksheet renders. (admin,
// teacher-for-own-classes, student-self)
export const getMarksheet = async (params) => {
  const { data } = await api.get('/results/marksheet', { params });
  return data;
};

// POST /api/results  body: { student, class, subject, exam?, term?, session?, obtained, total, grade }  (admin, teacher-for-own-classes)
export const createResult = async (payload) => {
  const { data } = await api.post('/results', payload);
  return data;
};

// PUT /api/results/:id  (admin, teacher-for-own-classes)
export const updateResult = async (id, payload) => {
  const { data } = await api.put(`/results/${id}`, payload);
  return data;
};

// DELETE /api/results/:id  (admin only)
export const deleteResult = async (id) => {
  const { data } = await api.delete(`/results/${id}`);
  return data;
};


// Import a CSV/Excel spreadsheet of student results (admin only).
export const importResultsFile = async (file) => {
  const form = new FormData();
  form.append('file', file);
  const { data } = await api.post('/results/import', form, { headers: { 'Content-Type': 'multipart/form-data' } });
  return data;
};
