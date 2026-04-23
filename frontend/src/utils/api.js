// utils/api.js — Axios instance with auth header injection
import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
});

// Attach JWT token to every request automatically
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('vtop_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If 401 is returned, clear storage and redirect to login
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('vtop_token');
      localStorage.removeItem('vtop_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default API;
