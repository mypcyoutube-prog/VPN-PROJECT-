import api from './api';

const unwrap = (response) => response.data.data;

const usersService = {
  list: (params) => api.get('/admin/users', { params }).then(unwrap),
  setTier: (id, data) => api.patch(`/admin/users/${id}/tier`, data).then(unwrap),
};

export default usersService;
