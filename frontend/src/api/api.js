import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth APIs
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me')
};

// Wallet APIs
export const walletAPI = {
  getBalance: () => api.get('/wallet/balance'),
  deposit: (data) => api.post('/wallet/deposit', data),
  withdraw: (data) => api.post('/wallet/withdraw', data),
  getRates: () => api.get('/wallet/rates')
};

// Transaction APIs
export const transactionAPI = {
  getAll: () => api.get('/transactions'),
  getById: (id) => api.get(`/transactions/${id}`),
  send: (data) => api.post('/transactions/send', data),
  deposit: (data) => api.post('/transactions/deposit', data),
  withdraw: (data) => api.post('/transactions/withdraw', data),
  getStats: () => api.get('/transactions/stats/dashboard'),
  confirm: (txId) => api.post(`/transactions/confirm/${txId}`)
};

// Card APIs
export const cardAPI = {
  getAll: () => api.get('/cards'),
  create: (data) => api.post('/cards', data),
  freeze: (id) => api.patch(`/cards/${id}/freeze`),
  delete: (id) => api.delete(`/cards/${id}`)
};

// Admin APIs
export const adminAPI = {
  getUsers: () => api.get('/admin/users'),
  getTransactions: () => api.get('/admin/transactions'),
  getStats: () => api.get('/admin/stats')
};

export default api;
