import api from '@/api/axios';

const advancedApi = {
    get: (url: string, config = {}) => api.get(`/v1/advanced${url}`, config),
    post: (url: string, data = {}, config = {}) => api.post(`/v1/advanced${url}`, data, config),
    put: (url: string, data = {}, config = {}) => api.put(`/v1/advanced${url}`, data, config),
    delete: (url: string, config = {}) => api.delete(`/v1/advanced${url}`, config),
    patch: (url: string, data = {}, config = {}) => api.patch(`/v1/advanced${url}`, data, config),
};

export default advancedApi;
