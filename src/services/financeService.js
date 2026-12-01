import api from './api';

// Maps 1:1 to backend/routes/financeRoutes.js + controllers/financeController.js
// Access: admin only. Reception's restricted view lives in receptionService.js
// (getTodayPayments) instead, which never receives totalDue/remaining fields
// at all - not just hides them client-side.

// GET /api/finance/today -> { success, date, totalDue, totalReceived, remaining,
//   studentsPaidCount, studentsPendingCount, transactionCount, transactions }
export const getTodayFinance = async () => {
  const { data } = await api.get('/finance/today');
  return data;
};

// GET /api/finance/history?days=14  or  ?from=YYYY-MM-DD&to=YYYY-MM-DD
// -> { success, items: [ {date, totalDue, totalReceived, remaining, studentsPaidCount, studentsPendingCount, transactionCount}, ... ] }
export const getFinanceHistory = async (params = {}) => {
  const { data } = await api.get('/finance/history', { params });
  return data;
};

// GET /api/finance/history/:date  (date = YYYY-MM-DD) -> same shape as getTodayFinance
export const getFinanceForDate = async (date) => {
  const { data } = await api.get(`/finance/history/${date}`);
  return data;
};
