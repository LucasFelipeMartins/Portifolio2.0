import { apiClient } from './apiClient.js';

export const certificatesService = {
    fetchAll: () => apiClient.get('/certificates'),
    // Cadastro e remoção passam pelo painel: exigem a sessão do login /admin.
    create: ({ image, ...certificate }) => apiClient.post('/admin/certificates', { ...certificate, upload: image }),
    remove: (id) => apiClient.delete(`/admin/certificates/${encodeURIComponent(id)}`)
};
