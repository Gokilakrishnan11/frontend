import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Auto-attach token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 → auto-refresh token
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response && error.response.status === 401) {
      try {
        const refresh = localStorage.getItem('refreshToken');
        if (refresh) {
          const res = await axios.post(`${API_BASE_URL}/token/refresh/`, { refresh });
          localStorage.setItem('accessToken', res.data.access);
          error.config.headers.Authorization = `Bearer ${res.data.access}`;
          return api(error.config);
        }
      } catch (e) {
        localStorage.clear();
        window.location.href = '/';
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (username, password) => api.post('/token/', { username, password }),
};

export const assetsAPI = {
  getAll: (params = {}) => api.get('/assets/', { params }),
  getById: (id) => api.get(`/assets/${id}/`),
  create: (data) => api.post('/assets/', data),
  update: (id, data) => api.put(`/assets/${id}/`, data),
  delete: (id) => api.delete(`/assets/${id}/`),
  getStatistics: () => api.get('/assets/statistics/'),
};

export const inventoryAPI = {
  getAll: (params = {}) => api.get('/inventory/', { params }),
  getById: (id) => api.get(`/inventory/${id}/`),
  create: (data) => api.post('/inventory/', data),
  update: (id, data) => api.put(`/inventory/${id}/`, data),
  delete: (id) => api.delete(`/inventory/${id}/`),
  getLowStockAlert: () => api.get('/inventory/low_stock_alert/'),
  restock: (id, quantity) => api.post(`/inventory/${id}/restock/`, { quantity }),
};

export const ticketsAPI = {
  getAll: (params = {}) => api.get('/tickets/', { params }),
  getById: (id) => api.get(`/tickets/${id}/`),
  create: (data) => api.post('/tickets/', data),
  update: (id, data) => api.put(`/tickets/${id}/`, data),
  delete: (id) => api.delete(`/tickets/${id}/`),
  resolve: (id, notes) => api.post(`/tickets/${id}/resolve/`, { notes }),
  getStatistics: () => api.get('/tickets/statistics/'),
};

export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats/'),
};

export default api;