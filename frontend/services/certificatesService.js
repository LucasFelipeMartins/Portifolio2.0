import { apiClient } from './apiClient.js';

const authHeaders = (adminKey) => ({ headers: { Authorization: `Bearer ${adminKey}` } });

export const certificatesService = {
    fetchAll: () => apiClient.get('/certificates'),
    create: (certificate, adminKey) => apiClient.post('/certificates', certificate, authHeaders(adminKey)),
    remove: (id, adminKey) => apiClient.delete(`/certificates/${encodeURIComponent(id)}`, authHeaders(adminKey))
};
