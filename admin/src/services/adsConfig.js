import api from './api';

const unwrap = (response) => response.data.data;

const adsConfigService = {
  list: () => api.get('/admin/ads-config').then(unwrap),
  update: (data) => api.put('/admin/ads-config', data).then(unwrap),
};

export default adsConfigService;
