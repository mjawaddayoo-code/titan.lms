import api from './api';

// Maps 1:1 to backend/routes/eventRoutes.js + controllers/eventController.js
// Event model fields (backend/models/Event.js):
//   title, description, date, startTime, endTime, location,
//   audience (All/Students/Teachers/Parents/Class/SpecificStudents/SpecificTeachers),
//   classes[], students[], teachers[], createdBy
// GET is available to every role (filtered server-side to their audience);
// create/update/delete is admin + receptionist only.

// GET /api/events -> { success, items }
export const getEvents = async () => {
  const { data } = await api.get('/events');
  return data;
};

// POST /api/events  body: { title, description, date, startTime, endTime, location, audience, classes?, students?, teachers? }
export const createEvent = async (payload) => {
  const { data } = await api.post('/events', payload);
  return data;
};

// PUT /api/events/:id
export const updateEvent = async (id, payload) => {
  const { data } = await api.put(`/events/${id}`, payload);
  return data;
};

// DELETE /api/events/:id
export const deleteEvent = async (id) => {
  const { data } = await api.delete(`/events/${id}`);
  return data;
};
