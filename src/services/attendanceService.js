import api from './api';

// Maps 1:1 to backend/routes/attendanceRoutes.js + controllers/attendanceController.js
// Attendance model (backend/models/Attendance.js): one "session" document
// per (date, class) for students, or per date for teacher attendance, with
// an embedded records[] array (one per person marked in that session).
// Attendance is taken once per day - NOT per subject - so there is exactly
// one record per student per calendar day.
//
// Only Receptionist/Admin can mark or edit attendance (markAttendance,
// scanAndMark below). Teacher access is view-only (getAttendanceHistory,
// getStudentAttendance) - enforced on the backend, not just hidden here.

export const ATTENDANCE_STATUSES = ['Present', 'Absent', 'Leave'];

// GET /api/attendance?classId=&from=&to= -> { success, items }
// items = Attendance session docs, populated with class/records.student
// (admin: any class, teacher: view-only for assigned classes, receptionist: any class)
export const getAttendanceHistory = async (params = {}) => {
  const { data } = await api.get('/attendance', { params });
  return data;
};

// GET /api/attendance/student/:studentId -> { success, items, percentage }
export const getStudentAttendance = async (studentId) => {
  const { data } = await api.get(`/attendance/student/${studentId}`);
  return data;
};

// POST /api/attendance/mark
// body: { classId, date?, entries: [{ studentId, status }] }
// -> { success, item } (admin, receptionist ONLY - teacher cannot mark)
export const markAttendance = async (payload) => {
  const { data } = await api.post('/attendance/mark', payload);
  return data;
};

// GET /api/attendance/lookup?qrToken=&kind=&code=&classId=&date=
// Read-only "who is this" step for the QR scanner - resolves a camera-scanned
// qrToken OR a manually-typed printed studentId/teacherId, and reports
// already-marked state. Does NOT write anything. (admin, receptionist only)
// -> { success, kind, person, unauthorized, alreadyMarked }
export const lookupPerson = async (params) => {
  const { data } = await api.get('/attendance/lookup', { params });
  return data;
};

// POST /api/attendance/scan
// body: { qrToken?, kind?, code?, classId?, date?, status? }
// Either qrToken (decoded from camera) or kind+code (manual fallback) is
// required. (admin, receptionist only) -> { success, message, student?, teacher? }
export const scanAndMark = async (payload) => {
  const { data } = await api.post('/attendance/scan', payload);
  return data;
};
