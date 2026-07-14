import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('celestia_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  
  if (!(config.data instanceof FormData)) {
    config.headers['Content-Type'] = 'application/json';
  }
  
  return config;
});

api.interceptors.response.use(
  (res) => res, 
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('celestia_token');
      localStorage.removeItem('celestia_user');
      window.dispatchEvent(new Event('celestia:logout'));
    }
    return Promise.reject(err);
  }
);

export default api;