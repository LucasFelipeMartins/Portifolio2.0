import { apiClient } from './apiClient.js';
import { authHeaders } from '../components/adminMode.js';

export const certificatesService = {
    fetchAll: () => apiClient.get('/certificates'),
    create: (certificate) => apiClient.post('/certificates', certificate, authHeaders()),
    remove: (id) => apiClient.delete(`/certificates/${encodeURIComponent(id)}`, authHeaders())
};
