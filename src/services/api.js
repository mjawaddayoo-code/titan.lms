import axios from 'axios';

// Single source of truth for the backend base URL. Configure via
// VITE_API_URL in .env (see .env.example). Falls back to the backend's
// default local dev port (see backend/server.js -> PORT=5000).
const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

const TOKEN_KEY = 'titan_lms_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

// The backend's protect middleware (middleware/authMiddleware.js) expects
// `Authorization: Bearer <token>` — it is a stateless JWT scheme, not cookies.
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Every backend controller responds with either { success, ...data } on
// success or { success: false, message } via middleware/errorMiddleware.js
// on failure. Normalize failures into a single Error with that message so
// calling code doesn't need to reach into error.response every time.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message || error.message || 'Something went wrong';

    if (status === 401) {
      // Token missing/invalid/expired (see authMiddleware.js). Always clear
      // the dead token, but only force a redirect when the visitor is on a
      // private page. On public pages ("/", /register, /results, /login) a
      // stale token must NOT bounce the visitor to the login screen - they
      // should simply see the landing page as a logged-out user.
      setToken(null);
      const path = window.location.pathname;
      const isPublic = path === '/' || ['/login', '/register', '/results', '/admissions'].some((p) => path.startsWith(p));
      if (!isPublic) {
        window.location.href = '/login';
      }
    }

    return Promise.reject(new Error(message));
  }
);

export default api;
