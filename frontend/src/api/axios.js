import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api/` : 'http://localhost:8000/api/';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});
// Add a request interceptor to add the JWT token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;

export const authAPI = {
  login: (username, password) => api.post('auth/token/', { username, password }),
  getProfile: () => api.get('profile/'),
  updateProfile: (data) => api.patch('profile/update_profile/', data),
  changePassword: (data) => api.post('profile/change_password/', data),
};

export const restrictionsAPI = {
  // Children Profile
  getChildren: () => api.get('children/'),
  addChild: (data) => api.post('children/', data),
  deleteChild: (id) => api.delete(`children/${id}/`),
  lockChild: (id) => api.post(`children/${id}/lock/`),
  setTimer: (id, minutes = 30) => api.post(`children/${id}/set_timer/`, { minutes }),

  // Keywords
  getKeywords: () => api.get('keywords/'),
  addKeyword: (data) => api.post('keywords/', data),
  deleteKeyword: (id) => api.delete(`keywords/${id}/`),

  // Apps
  getApps: () => api.get('apps/'),
  addApp: (data) => api.post('apps/', data),
  deleteApp: (id) => api.delete(`apps/${id}/`),

  // Allowed Apps
  getAllowedApps: () => api.get('allowed-apps/'),
  addAllowedApp: (data) => api.post('allowed-apps/', data),
  deleteAllowedApp: (id) => api.delete(`allowed-apps/${id}/`),

  // Activity Logs
  getLogs: () => api.get('logs/'),

  // Reports
  getReports: () => api.get('reports/'),

  // Learning Progress
  getLearningProgress: () => api.get('learning-progress/'),
  
  // Marks
  getMarks: () => api.get('marks/'),

  // Chat
  getContacts: () => api.get('contacts/'),
  getChatHistory: (userId) => api.get(`chat/?with=${userId}`),
};

export const schoolAPI = {
  getStudents: () => api.get('children/'),
  linkChild: (data) => api.post('schools/link_child/', data),
  getReports: () => api.get('reports/'),
  submitReport: (data) => api.post('reports/', data),
  submitMarks: (data) => api.post('marks/', data),
  getProfile: () => api.get('schools/'),
  updateProfile: (id, data) => api.patch(`schools/${id}/`, data),
  changePassword: (data) => api.post('schools/change_password/', data),
  getLearningProgress: () => api.get('learning-progress/'),
};
