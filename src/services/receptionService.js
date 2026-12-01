import api from './api';

// Maps 1:1 to backend/routes/receptionRoutes.js + controllers/receptionController.js
// Access: admin, receptionist.

// GET /api/reception/dashboard -> { success, stats, todaysEvents, recentStudents, recentTeachers }
// stats deliberately never includes any pending/outstanding/remaining fee
// total - see getTodayPayments below and backend/controllers/receptionController.js.
export const getDashboard = async () => {
  const { data } = await api.get('/reception/dashboard');
  return data;
};

// GET /api/reception/payments/today -> { success, totalReceived, studentsPaidCount,
//   transactionCount, transactions }
// This is reception's ENTIRE view of fees - it structurally cannot include
// totalDue/remaining/studentsPendingCount, those fields don't exist on
// this endpoint's response at all. Full totals are admin-only, via
// financeService.js -> /api/finance/*, which reception has no access to.
export const getTodayPayments = async () => {
  const { data } = await api.get('/reception/payments/today');
  return data;
};

// GET /api/reception/search?q= -> either
//   { success, mode: 'exact', type: 'student'|'teacher', item }
//   { success, mode: 'list', students: [...], teachers: [...] }
export const search = async (q) => {
  const { data } = await api.get('/reception/search', { params: { q } });
  return data;
};
