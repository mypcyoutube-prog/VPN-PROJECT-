import api from './api';

const unwrap = (response) => response.data.data;

const serversService = {
  list: (params) => api.get('/admin/servers', { params }).then(unwrap),
  create: (data) => api.post('/admin/servers', data).then(unwrap),
  update: (id, data) => api.put(`/admin/servers/${id}`, data).then(unwrap),
  remove: (id) => api.delete(`/admin/servers/${id}`).then(unwrap),
  setActive: (id, isActive) =>
    api.patch(`/admin/servers/${id}/active`, { isActive }).then(unwrap),
  setTier: (id, tier) => api.patch(`/admin/servers/${id}/tier`, { tier }).then(unwrap),
  bulkActive: (ids, isActive) =>
    api.post('/admin/servers/bulk/active', { ids, isActive }).then(unwrap),
};

export default serversService;
