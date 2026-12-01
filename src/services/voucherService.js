import api from './api';

// Maps 1:1 to backend/routes/voucherRoutes.js + controllers/voucherController.js
// Voucher model fields (backend/models/Voucher.js):
//   voucherNo, student (Student), class (Class), period,
//   items: [{ label, amount }], subtotal, lateFee, totalAmount,
//   dueDate, status (Paid/Unpaid/Overdue), paidDate, paidAmount, receiptNo
// Entire router is admin + receptionist (see voucherRoutes.js).
//
// This replaces the old feeService.js — instead of one Fee row per charge,
// every fee head (Tuition, Exam Fee, Transport, Fine...) for a student's
// billing period now lives as a line item on a single Voucher.

// GET /api/vouchers?classId=&status=&studentId= -> { success, items }
export const getVouchers = async (params = {}) => {
  const { data } = await api.get('/vouchers', { params });
  return data;
};

// GET /api/vouchers/:id -> { success, item }
export const getVoucher = async (id) => {
  const { data } = await api.get(`/vouchers/${id}`);
  return data;
};

// POST /api/vouchers  body: { student, class, period, items, lateFee, dueDate }
export const createVoucher = async (payload) => {
  const { data } = await api.post('/vouchers', payload);
  return data;
};

// POST /api/vouchers/bulk-class  body: { period, items, lateFee?, dueDate }
// One-click: generates this voucher for every active student across all classes.
// -> { success, createdCount, skippedCount, skipped, items }
export const bulkGenerateVouchersForClass = async (payload) => {
  const { data } = await api.post('/vouchers/bulk-class', payload);
  return data;
};

// POST /api/vouchers/quick/:studentId  -> { success, item, alreadyExisted, emailSent? }
// One-click, no form: generates this student's voucher for the current
// billing period using their central configured fee amount
// (Student.fee, set on Add/Edit Student). If a voucher for the current
// period already exists it's returned as-is (alreadyExisted: true) instead
// of erroring, so clicking it again is always safe.
export const quickGenerateVoucher = async (studentId) => {
  const { data } = await api.post(`/vouchers/quick/${studentId}`);
  return data;
};

// PUT /api/vouchers/:id  body: any of { period, items, lateFee, dueDate, status }
export const updateVoucher = async (id, payload) => {
  const { data } = await api.put(`/vouchers/${id}`, payload);
  return data;
};

// PUT /api/vouchers/:id/pay  body?: { amount?, method?, date? } (amount defaults to remaining balance)
// -> { success, item, emailSent }. Supports partial payments - status only
// flips to 'Paid' once paidAmount reaches totalAmount.
export const markVoucherPaid = async (id, payload = {}) => {
  const { data } = await api.put(`/vouchers/${id}/pay`, payload);
  return data;
};

// DELETE /api/vouchers/:id
export const deleteVoucher = async (id) => {
  const { data } = await api.delete(`/vouchers/${id}`);
  return data;
};
