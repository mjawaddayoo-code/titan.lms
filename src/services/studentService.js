import api from './api';

// Maps 1:1 to backend/routes/studentRoutes.js + controllers/studentController.js
// Student model fields (backend/models/Student.js):
//   studentId, name, class (ObjectId->Class), section, roll, email, phone,
//   guardian, dob, photo, qrToken, idCardIssuedAt, idCardValidUntil, status

// GET /api/students?classId=&status=&search= -> { success, count, items }
export const getStudents = async (params = {}) => {
  const { data } = await api.get('/students', { params });
  return data;
};

// GET /api/students/:id -> { success, item }
export const getStudent = async (id) => {
  const { data } = await api.get(`/students/${id}`);
  return data;
};

// POST /api/students  body: { name, classId, email, phone, guardian, dob, gender,
//   address, admissionDate, session, password?, fee? }
// -> { success, item, credentials: { email, password }, emailSent }
export const createStudent = async (payload) => {
  const { data } = await api.post('/students', payload);
  return data;
};

// PUT /api/students/:id  body: student profile fields.
// (roll is never accepted here either - see createStudent.)
export const updateStudent = async (id, payload) => {
  const { data } = await api.put(`/students/${id}`, payload);
  return data;
};

// PUT /api/students/me/photo  body: { photo }  (student only - own photo only)
// `photo` should already be a hosted URL from uploadService.uploadPhoto().
export const updateMyPhoto = async (photo) => {
  const { data } = await api.put('/students/me/photo', { photo });
  return data;
};

// DELETE /api/students/:id -> { success, message }  (also removes linked User account)
export const deleteStudent = async (id) => {
  const { data } = await api.delete(`/students/${id}`);
  return data;
};

// POST /api/students/:id/reset-password -> { success, credentials: { email, password, loginId } }
// Issues a fresh auto-generated password (the old one is hashed and can
// never be shown again) - used to re-print a Welcome Letter later.
export const resetStudentPassword = async (id) => {
  const { data } = await api.post(`/students/${id}/reset-password`);
  return data;
};
