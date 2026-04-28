import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT to every request if present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('zv_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-logout on 401
api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401) {
      // Clear and force a reload to /login. AuthContext will pick this up.
      const wasAuthed = !!localStorage.getItem('zv_token');
      localStorage.removeItem('zv_token');
      if (wasAuthed && window.location.pathname !== '/login') {
        window.location.href = '/login?expired=1';
      }
    }
    return Promise.reject(err);
  }
);

// ---------- auth ----------
export const apiSignup = (data) => api.post('/api/auth/signup', data);
export const apiLogin = (data) => api.post('/api/auth/login', data);
export const apiSalt = (email) => api.post(`/api/auth/salt?email=${encodeURIComponent(email)}`);
export const apiMe = () => api.get('/api/auth/me');

// ---------- vault ----------
export const apiList = () => api.get('/api/passwords');
export const apiCreate = (item) => api.post('/api/passwords', item);
export const apiUpdate = (id, item) => api.put(`/api/passwords/${id}`, item);
export const apiDelete = (id) => api.delete(`/api/passwords/${id}`);

// ---------- misc ----------
export const apiLogs = () => api.get('/api/logs');
export const apiBreachCheck = (sha1_prefix) => api.post('/api/breach-check', { sha1_prefix });

export default api;
