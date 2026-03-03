// frontend/src/services/api.ts
import axios from 'axios';
import { User, Profile, Training, TrainingLog, Meal, AuthResponse, Exercise } from '../types';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data: { email: string; password: string; name?: string }) =>
    api.post<AuthResponse>('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post<AuthResponse>('/auth/login', data),
  getCurrentUser: () => api.get<User>('/auth/me'),
};

export const profileAPI = {
  createOrUpdate: (data: any) => api.post('/profile', data),
  get: () => api.get<Profile>('/profile'),
};

export const trainingAPI = {
  create: (data: any) => api.post<Training>('/trainings', data),
  getAll: () => api.get<Training[]>('/trainings'),
  update: (id: string, data: any) => api.put<Training>(`/trainings/${id}`, data),
  delete: (id: string) => api.delete(`/trainings/${id}`),
  log: (data: any) => api.post('/trainings/log', data),
  getHistory: (params?: any) => api.get<TrainingLog[]>('/trainings/history', { params }),
};

export const exerciseAPI = {
  getAll: (params?: any) => api.get('/exercises', { params }),
  create: (data: any) => api.post('/exercises', data),
  getFilters: () => api.get('/exercises/filters'),
};

export const mealAPI = {
  create: (data: FormData) => api.post<Meal>('/meals', data),
  getAll: (params?: any) => api.get('/meals', { params }),
  update: (id: string, data: FormData) => api.put<Meal>(`/meals/${id}`, data),
  delete: (id: string) => api.delete(`/meals/${id}`),
};

export default api;