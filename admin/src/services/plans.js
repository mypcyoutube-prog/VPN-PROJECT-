import api from './api';

const unwrap = (response) => response.data.data;

const plansService = {
  list: () => api.get('/admin/plans').then(unwrap),
  create: (data) => api.post('/admin/plans', data).then(unwrap),
  update: (id, data) => api.put(`/admin/plans/${id}`, data).then(unwrap),
  remove: (id) => api.delete(`/admin/plans/${id}`).then(unwrap),
};

export default plansService;
