import api from './api';

// Maps 1:1 to backend/routes/schoolRoutes.js + controllers/schoolController.js
// Kept for later slices (Settings page) - the Sidebar/Login currently use the
// static Titan logo asset per the project's explicit branding requirement,
// but schoolName/motto etc. can be sourced from here once Settings ships.

// GET /api/school -> { success, item } (public)
export const getSchool = async () => {
  const { data } = await api.get('/school');
  return data;
};

// GET /api/school/stats -> { success, item: { totalStudents, activeStudents,
// totalTeachers, activeTeachers, totalClasses, totalParents } } (public)
export const getSchoolStats = async () => {
  const { data } = await api.get('/school/stats');
  return data;
};

// PUT /api/school (admin only)
export const updateSchool = async (payload) => {
  const { data } = await api.put('/school', payload);
  return data;
};
