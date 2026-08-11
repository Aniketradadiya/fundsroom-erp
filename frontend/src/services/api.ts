import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor to inject JWT bearer token into headers
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('fundsroom_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Response interceptor to handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear token if unauthorized and not on login page
      if (!window.location.pathname.includes('/login')) {
        localStorage.removeItem('fundsroom_token');
        localStorage.removeItem('fundsroom_user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
