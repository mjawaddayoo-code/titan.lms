import api from './api';

// Maps 1:1 to backend/routes/teacherRoutes.js + controllers/teacherController.js
// Teacher model fields (backend/models/Teacher.js):
//   teacherId, name, email, phone, subject, salary, joined, photo,
//   assignedClasses (Class[]), status

// GET /api/teachers?status=&search= -> { success, count, items }
export const getTeachers = async (params = {}) => {
  const { data } = await api.get('/teachers', { params });
  return data;
};

// GET /api/teachers/:id -> { success, item }
export const getTeacher = async (id) => {
  const { data } = await api.get(`/teachers/${id}`);
  return data;
};

// POST /api/teachers  body: { name, email, phone, subject, salary, address,
//   qualification, joined, assignedClasses }
// -> { success, item, credentials: { email, password }, emailSent }
// (admin only). No password is ever sent by the client - the backend always
// auto-generates a secure temporary password (see generatePasswordFromName)
// so the admin never types a teacher's login credentials by hand. teacherId
// is auto-generated too (T001, T002...) - never sent by the client.
export const createTeacher = async (payload) => {
  const { data } = await api.post('/teachers', payload);
  return data;
};

// PUT /api/teachers/:id  body: any of { name, email, phone, subject, salary, assignedClasses, status, photo }
export const updateTeacher = async (id, payload) => {
  const { data } = await api.put(`/teachers/${id}`, payload);
  return data;
};

// DELETE /api/teachers/:id -> { success, message } (also removes linked User account)
export const deleteTeacher = async (id) => {
  const { data } = await api.delete(`/teachers/${id}`);
  return data;
};

// POST /api/teachers/:id/reset-password -> { success, credentials: { email, password } }
// Issues a fresh auto-generated password (the old one is hashed and can
// never be shown again) - used to re-print a Welcome Letter later.
export const resetTeacherPassword = async (id) => {
  const { data } = await api.post(`/teachers/${id}/reset-password`);
  return data;
};

// GET /api/teachers/me/classes -> { success, items }  (teacher only)
// The logged-in teacher's own assigned classes, each with a real studentCount.
export const getMyClasses = async () => {
  const { data } = await api.get('/teachers/me/classes');
  return data;
};

// GET /api/teachers/me/students?classId= -> { success, count, items }  (teacher only)
// Students across all of the teacher's assigned classes, or one class if classId is passed.
export const getMyStudents = async (params = {}) => {
  const { data } = await api.get('/teachers/me/students', { params });
  return data;
};

// PUT /api/teachers/me/photo  body: { photo }  (teacher only - own photo only)
// `photo` should already be a hosted URL from uploadService.uploadPhoto().
export const updateMyPhoto = async (photo) => {
  const { data } = await api.put('/teachers/me/photo', { photo });
  return data;
};
