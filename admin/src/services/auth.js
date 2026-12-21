import api from './api';

const authService = {
  async login(credentials) {
    const response = await api.post('/admin/auth/login', credentials);
    return response.data.data;
  },
};

export default authService;
