import api from './api';

// Maps 1:1 to backend/routes/announcementRoutes.js + controllers/announcementController.js
// Announcement model fields (backend/models/Announcement.js):
//   title, body, audience (All/Teachers/Students/Admin/Parents),
//   classes (Class[] - only meaningful when audience === 'Students'), createdBy
// GET is role-filtered server-side to announcements relevant to the caller;
// pass { all: true } as admin to see every announcement regardless of audience.
// A Teacher's create/update is always forced to audience 'Students' with
// `classes` required to be a subset of their own assigned classes - the
// backend enforces this even if the client sends something else.

// GET /api/announcements -> { success, items }
export const getAnnouncements = async (params = {}) => {
  const { data } = await api.get('/announcements', { params });
  return data;
};

// POST /api/announcements  body: { title, body, audience?, classes? }  (admin, teacher-own-classes-only, receptionist)
export const createAnnouncement = async (payload) => {
  const { data } = await api.post('/announcements', payload);
  return data;
};

// PUT /api/announcements/:id  (admin, or the teacher who created it)
export const updateAnnouncement = async (id, payload) => {
  const { data } = await api.put(`/announcements/${id}`, payload);
  return data;
};

// DELETE /api/announcements/:id  (admin, or the teacher who created it)
export const deleteAnnouncement = async (id) => {
  const { data } = await api.delete(`/announcements/${id}`);
  return data;
};
