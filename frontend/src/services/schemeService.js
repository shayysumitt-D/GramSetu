import api from './api';
export const getPublishedSchemes = (params) => api.get('/schemes', { params });
export const getSchemeBySlug = (slug) => api.get(`/schemes/${slug}`);
export const getAdminAllSchemes = (params) => api.get('/schemes/admin/all', { params });
export const createScheme = (data) => api.post('/schemes', data);
export const updateScheme = (id, data) => api.put(`/schemes/${id}`, data);
export const deleteScheme = (id) => api.delete(`/schemes/${id}`);

