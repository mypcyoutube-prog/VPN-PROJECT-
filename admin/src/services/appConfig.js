import api from './api';

const unwrap = (response) => response.data.data;

const appConfigService = {
  get: () => api.get('/admin/app-config').then(unwrap),
  update: (data) => api.put('/admin/app-config', data).then(unwrap),
};

export default appConfigService;
