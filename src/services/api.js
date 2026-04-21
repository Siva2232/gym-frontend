import axios from 'axios';
import store from '../store/index';
import { logout } from '../store/slices/authSlice';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor — attach token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('gym_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      store.dispatch(logout());
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

// ── API helpers ──────────────────────────────────────────────────
// Auth
export const authAPI = {
  login: (d) => api.post('/auth/login', d),
  register: (d) => api.post('/auth/register', d),
  me: () => api.get('/auth/me'),
  updateProfile: (d) => api.put('/auth/profile', d),
  changePassword: (d) => api.put('/auth/change-password', d),
  acceptInvite: (d) => api.post('/auth/accept-invite', d),
};

// Admin
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getTrainers: (p) => api.get('/admin/trainers', { params: p }),
  createTrainer: (d) => api.post('/admin/trainers', d),
  updateTrainer: (id, d) => api.put(`/admin/trainers/${id}`, d),
  deleteTrainer: (id) => api.delete(`/admin/trainers/${id}`),
  getCustomers: (p) => api.get('/admin/customers', { params: p }),
  toggleUserStatus: (id) => api.patch(`/admin/users/${id}/toggle`),
  assignTrainer: (customerId, trainerId) => api.patch(`/admin/customers/${customerId}/assign`, { trainerId }),
  broadcast: (d) => api.post('/admin/broadcast', d),
  getSubscription: () => api.get('/admin/subscription'),
  updateSubscription: (d) => api.put('/admin/subscription', d),
};

// Trainer
export const trainerAPI = {
  getDashboard: () => api.get('/trainer/dashboard'),
  getCustomers: (p) => api.get('/trainer/customers', { params: p }),
  createCustomer: (d) => api.post('/trainer/customers', d),
  updateCustomer: (id, d) => api.put(`/trainer/customers/${id}`, d),
  getCustomerDetail: (id) => api.get(`/trainer/customers/${id}`),
  markAttendance: (id, d) => api.post(`/trainer/customers/${id}/attendance`, d),
};

// Diet
export const dietAPI = {
  getAll: (p) => api.get('/diet', { params: p }),
  getByTrainer: (p) => api.get('/diet', { params: p }),
  getOne: (id) => api.get(`/diet/${id}`),
  getMyDiet: () => api.get('/diet/my'),
  create: (d) => api.post('/diet', d),
  update: (id, d) => api.put(`/diet/${id}`, d),
  delete: (id) => api.delete(`/diet/${id}`),
  completeMeal: (id, d) => api.post(`/diet/${id}/complete-meal`, d),
};

// Workout
export const workoutAPI = {
  getAll: (p) => api.get('/workout', { params: p }),
  getOne: (id) => api.get(`/workout/${id}`),
  getMyWorkout: () => api.get('/workout/my'),
  create: (d) => api.post('/workout', d),
  update: (id, d) => api.put(`/workout/${id}`, d),
  delete: (id) => api.delete(`/workout/${id}`),
  complete: (id, d) => api.post(`/workout/${id}/complete`, d),
};

// Progress
export const progressAPI = {
  getAll: () => api.get('/progress'),
  get: (customerId) => api.get(`/progress/${customerId}`),
  getMyProgress: () => api.get('/progress/my'),
  addMeasurement: (customerId, d) => api.post(`/progress/${customerId}/measurements`, d),
  getAttendance: (customerId, p) => api.get(`/progress/${customerId}/attendance`, { params: p }),
};

// Notifications
export const notificationsAPI = {
  getAll: (p) => api.get('/notifications', { params: p }),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
  delete: (id) => api.delete(`/notifications/${id}`),
  create: (d) => api.post('/notifications', d),
};
