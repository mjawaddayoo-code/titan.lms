import api from './api';

// Maps 1:1 to backend/routes/quizRoutes.js + controllers/quizController.js
// Quiz model fields (backend/models/Quiz.js):
//   title, subject (Subject), classes (Class[]), teacher (Teacher),
//   questions: [{ text, options[], correctOptionIndex, marks }], duration (min), date,
//   status (Scheduled/Ongoing/Completed)
// Students never receive correctOptionIndex - the backend strips it (see sanitizeForStudent).

// GET /api/quizzes?classId= -> { success, items }  (role-filtered server-side)
export const getQuizzes = async (params = {}) => {
  const { data } = await api.get('/quizzes', { params });
  return data;
};

// GET /api/quizzes/:id -> { success, item }
export const getQuiz = async (id) => {
  const { data } = await api.get(`/quizzes/${id}`);
  return data;
};

// POST /api/quizzes  body: { title, subject, classes, questions, duration, date }  (admin, teacher)
export const createQuiz = async (payload) => {
  const { data } = await api.post('/quizzes', payload);
  return data;
};

// PUT /api/quizzes/:id  (admin, teacher-owner)
export const updateQuiz = async (id, payload) => {
  const { data } = await api.put(`/quizzes/${id}`, payload);
  return data;
};

// DELETE /api/quizzes/:id  (admin, teacher-owner)
export const deleteQuiz = async (id) => {
  const { data } = await api.delete(`/quizzes/${id}`);
  return data;
};

// POST /api/quizzes/:id/attempt  body: { answers: number[] } -> { success, score, total }  (student)
export const attemptQuiz = async (id, answers) => {
  const { data } = await api.post(`/quizzes/${id}/attempt`, { answers });
  return data;
};
