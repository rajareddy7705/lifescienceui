import axios, { type AxiosInstance } from 'axios';
import { API_DEFAULTS, getApiBaseUrl } from './apiConfig';

const apiClient: AxiosInstance = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: API_DEFAULTS.TIMEOUT_MS,
  headers: {
    'Content-Type': API_DEFAULTS.CONTENT_TYPE,
  },
});

apiClient.interceptors.request.use((config) => {
  const raw = sessionStorage.getItem('lifescienceui.auth');
  if (raw) {
    try {
      const user = JSON.parse(raw) as { username: string };
      config.headers['X-User-Name'] = user.username;
    } catch {
      // ignore malformed session
    }
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      sessionStorage.removeItem('lifescienceui.auth');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  },
);

export default apiClient;

export function createModuleApi(modulePrefix: string): AxiosInstance {
  const baseURL = getApiBaseUrl();
  return axios.create({
    baseURL: `${baseURL}/${modulePrefix}`,
    timeout: API_DEFAULTS.TIMEOUT_MS,
    headers: {
      'Content-Type': API_DEFAULTS.CONTENT_TYPE,
    },
  });
}
