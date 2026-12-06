import api from './api';
export const getPublishedAnnouncements = (params) => api.get('/announcements', { params });
export const getAnnouncementBySlug = (slug) => api.get(`/announcements/${slug}`);
export const getAdminAllAnnouncements = (params) => api.get('/announcements/admin/all', { params });
export const createAnnouncement = (data) => api.post('/announcements', data);
export const updateAnnouncement = (id, data) => api.put(`/announcements/${id}`, data);
export const deleteAnnouncement = (id) => api.delete(`/announcements/${id}`);

