import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  timeout: 20000 // 20s timeout for large file parsing
});

// Interceptor to inject JWT on every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('sales_dashboard_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
