import api from './api';
export const submitGrievance = (data) => api.post('/grievances', data);
export const getMyGrievances = (params) => api.get('/grievances/my', { params });
export const getGrievanceById = (id) => api.get(`/grievances/${id}`);
export const getAllGrievances = (params) => api.get('/grievances', { params });
export const updateGrievanceStatus = (id, data) => api.put(`/grievances/${id}/status`, data);
export const updateGrievanceResponse = (id, data) => api.put(`/grievances/${id}/response`, data);
export const getGrievanceTimeline = (id) => api.get(`/grievances/${id}/timeline`);

