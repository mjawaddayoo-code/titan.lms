import api from './api';

// Maps 1:1 to backend/routes/notificationRoutes.js + controllers/notificationController.js

// GET /api/notifications?unreadOnly= -> { success, items, unreadCount }
export const getNotifications = async (params = {}) => {
  const { data } = await api.get('/notifications', { params });
  return data;
};

// GET /api/notifications/all?type=&limit= -> { success, items } (admin only -
// system-wide notification history across every user)
export const getAllNotifications = async (params = {}) => {
  const { data } = await api.get('/notifications/all', { params });
  return data;
};

// PUT /api/notifications/:id/read
export const markRead = async (id) => {
  const { data } = await api.put(`/notifications/${id}/read`);
  return data;
};

// PUT /api/notifications/read-all
export const markAllRead = async () => {
  const { data } = await api.put('/notifications/read-all');
  return data;
};
