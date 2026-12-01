import api from './api';

// Maps 1:1 to backend/routes/salaryRoutes.js + controllers/salaryController.js

// GET /api/salaries?month= -> { success, items }
export const getSalaries = async (params = {}) => {
  const { data } = await api.get('/salaries', { params });
  return data;
};

// GET /api/salaries/me -> { success, items }  (teacher only - own salary/payroll history)
export const getMySalary = async () => {
  const { data } = await api.get('/salaries/me');
  return data;
};

// POST /api/salaries/generate  body: { month, amount } - one click, whole staff
export const generateSalariesForMonth = async (payload) => {
  const { data } = await api.post('/salaries/generate', payload);
  return data;
};

// POST /api/salaries  body: { teacher, month, amount }
export const createSalary = async (payload) => {
  const { data } = await api.post('/salaries', payload);
  return data;
};

// PUT /api/salaries/:id/pay  body?: { method?, date? }
export const markSalaryPaid = async (id, payload = {}) => {
  const { data } = await api.put(`/salaries/${id}/pay`, payload);
  return data;
};

// PUT /api/salaries/:id/unpay
export const markSalaryUnpaid = async (id) => {
  const { data } = await api.put(`/salaries/${id}/unpay`);
  return data;
};

// DELETE /api/salaries/:id
export const deleteSalary = async (id) => {
  const { data } = await api.delete(`/salaries/${id}`);
  return data;
};
