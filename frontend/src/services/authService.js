
import API from './api';

const authService = {
  async login(credentials) {
    const response = await API.post('/auth/login', credentials);
    return response.data;
  },

  async register(userData) {
    const response = await API.post('/auth/register', userData);
    return response.data;
  },

  async getMe() {
    const response = await API.get('/auth/me');
    return response.data;
  },

  async getProfile() {
    const response = await API.get('/users/profile');
    return response.data;
  },

  async updateProfile(profileData) {
    const response = await API.put('/users/profile', profileData);
    return response.data;
  }
};

export default authService;
