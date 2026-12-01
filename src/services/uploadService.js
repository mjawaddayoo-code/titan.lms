import api from './api';

// Maps to backend/routes/uploadRoutes.js. Uploads a photo file (or a
// camera-captured Blob) and returns the hosted URL to store on the
// student/teacher record.
export const uploadPhoto = async (file) => {
  const formData = new FormData();
  formData.append('photo', file);
  const { data } = await api.post('/uploads/photo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data; // { success, url }
};
