import api from './api';

const unwrap = (response) => response.data.data;

const sourcesService = {
  list: () => api.get('/admin/sources').then(unwrap),
  update: (id, data) => api.patch(`/admin/sources/${id}`, data).then(unwrap),
  syncNow: (sourceId) =>
    api.post('/admin/sources/vpngate/sync-now', sourceId ? { sourceId } : {}).then(unwrap),
};

export default sourcesService;
