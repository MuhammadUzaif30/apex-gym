import axios from 'axios';
import { isApp, reportServerUnreachable, serverUrl } from '../lib/native';

const api = axios.create({
  // No default Content-Type: axios picks JSON or multipart itself.
  // Forcing JSON here would silently break photo and profile uploads.
  baseURL: serverUrl,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('gym_auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (isApp && error.code === 'ERR_NETWORK') reportServerUnreachable();
    if (error.response && error.response.status === 401) {
      const isPublic = !/^\/(admin\/|member\/|calorie-scanner|food-diary|bmi-calculator|edit-profile)/.test(window.location.pathname);
      if (!isPublic) {
        localStorage.removeItem('gym_auth_token');
        localStorage.removeItem('gym_user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
