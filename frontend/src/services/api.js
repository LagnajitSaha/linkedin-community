import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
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

// Response interceptor to handle auth errors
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

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getMe: () => api.get('/auth/me'),
};

// Posts API
export const postsAPI = {
  getAll: () => api.get('/posts'),
  create: (formData) => api.post('/posts', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  update: (postId, content) => api.put(`/posts/${postId}`, { content }),
  getByUser: (userId) => api.get(`/posts/user/${userId}`),
  delete: (postId) => api.delete(`/posts/${postId}`),
};

// Users API
export const usersAPI = {
  getById: (userId) => api.get(`/users/${userId}`),
  search: (query) => api.get(`/users/search?q=${encodeURIComponent(query)}`),
  updateBio: (bio) => api.put('/users/bio', { bio }),
};

// Followers API
export const followersAPI = {
  follow: (userId) => api.post(`/followers/${userId}`),
  unfollow: (userId) => api.delete(`/followers/${userId}`),
  getCount: (userId) => api.get(`/followers/${userId}/count`),
  getFollowers: (userId) => api.get(`/followers/${userId}/followers`),
  getFollowing: (userId) => api.get(`/followers/${userId}/following`),
  checkFollowing: (userId) => api.get(`/followers/${userId}/check`),
};

export default api; 