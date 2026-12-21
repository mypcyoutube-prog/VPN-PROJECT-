import api from './api';

const analyticsService = {
  get: (params) => api.get('/admin/analytics', { params }).then((res) => res.data.data),
};

export default analyticsService;
