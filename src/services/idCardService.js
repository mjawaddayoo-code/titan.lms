import api from './api';

// Maps 1:1 to backend/routes/idCardRoutes.js + controllers/idCardController.js
// Every card response has shape { success, card: { type, ...fields, qrImage, school } }

// GET /api/id-cards?type=student|teacher&classId=&search= -> { success, items }  (admin, receptionist)
export const listIdCards = async (params = {}) => {
  const { data } = await api.get('/id-cards', { params });
  return data;
};

// GET /api/id-cards/student/:studentId -> { success, card }  (admin, receptionist, teacher-if-assigned, self, parent-if-own-child)
export const getStudentIdCard = async (studentId) => {
  const { data } = await api.get(`/id-cards/student/${studentId}`);
  return data;
};

// GET /api/id-cards/teacher/:teacherId -> { success, card }  (admin, receptionist, self)
export const getTeacherIdCard = async (teacherId) => {
  const { data } = await api.get(`/id-cards/teacher/${teacherId}`);
  return data;
};

// POST /api/id-cards/student/:studentId/regenerate -> { success, qrImage }  (admin, receptionist)
export const regenerateStudentQr = async (studentId) => {
  const { data } = await api.post(`/id-cards/student/${studentId}/regenerate`);
  return data;
};

// POST /api/id-cards/teacher/:teacherId/regenerate -> { success, qrImage }  (admin, receptionist)
export const regenerateTeacherQr = async (teacherId) => {
  const { data } = await api.post(`/id-cards/teacher/${teacherId}/regenerate`);
  return data;
};
