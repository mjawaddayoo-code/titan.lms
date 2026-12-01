import api from './api';

// Maps 1:1 to backend/routes/reportRoutes.js + controllers/reportController.js

// GET /api/reports/dashboard -> { success, stats: { totalStudents, totalTeachers, totalClasses, todayAttendance },
//                                  charts: { enrollmentTrend, attendanceOverview, feeCollection, examPerformance } }
// All charts are computed server-side from real Student/Attendance/Fee/Result documents.
// admin only
export const getDashboardStats = async () => {
  const { data } = await api.get('/reports/dashboard');
  return data;
};

// GET /api/reports?classId=&subjectId=&from=&to= -> { success, attendanceSessions, results }
// admin, teacher-if-assigned. classId is required by the backend.
export const getReport = async (params) => {
  const { data } = await api.get('/reports', { params });
  return data;
};
