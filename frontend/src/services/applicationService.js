import api from './api';
export const submitApplication = (data) => api.post('/applications', data);
export const getMyApplications = (params) => api.get('/applications/my', { params });
export const getApplicationById = (id) => api.get(`/applications/${id}`);
export const getAllApplications = (params) => api.get('/applications', { params });
export const updateApplicationStatus = (id, data) => api.put(`/applications/${id}/status`, data);
export const getApplicationTimeline = (id) => api.get(`/applications/${id}/timeline`);

