import axios from 'axios';

// Configuração base da API
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// Instância do axios
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor para adicionar token em todas as requisições
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para lidar com erros de autenticação
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // Se o token expirou, tentar renovar
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          const response = await axios.post(`${API_URL}/auth/refresh`, {
            refreshToken
          });
          
          const { accessToken } = response.data.data;
          localStorage.setItem('accessToken', accessToken);
          
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        // Se falhar ao renovar, fazer logout
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);

export default api;

// Funções de autenticação
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (data) => api.post('/auth/reset-password', data)
};

// Funções de usuários
export const userAPI = {
  getProfile: (id) => api.get(`/users/profile/${id}`),
  updateProfile: (data) => api.put('/users/profile', data),
  submitKYC: (formData) => api.post('/users/kyc', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getKYCStatus: () => api.get('/users/kyc/status'),
  upgradeToSeller: () => api.put('/users/upgrade-to-seller'),
  getStats: () => api.get('/users/stats')
};

// Funções de produtos
export const productAPI = {
  getAll: (params) => api.get('/products', { params }),
  getFeatured: (limit = 10) => api.get('/products/featured', { params: { limit } }),
  search: (query, params) => api.get('/products/search', { params: { q: query, ...params } }),
  getBySlug: (slug) => api.get(`/products/${slug}`),
  create: (formData) => api.post('/products', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  update: (id, formData) => api.put(`/products/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  delete: (id) => api.delete(`/products/${id}`),
  getSellerProducts: (params) => api.get('/products/seller/my-products', { params })
};

// Funções de categorias
export const categoryAPI = {
  getAll: (params) => api.get('/categories', { params }),
  getBySlug: (slug) => api.get(`/categories/${slug}`),
  create: (formData) => api.post('/categories', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  update: (id, formData) => api.put(`/categories/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  delete: (id) => api.delete(`/categories/${id}`)
};

// Funções de transações
export const transactionAPI = {
  getAll: (params) => api.get('/transactions', { params }),
  getById: (id) => api.get(`/transactions/${id}`),
  create: (data) => api.post('/transactions', data),
  releaseEscrow: (id) => api.put(`/transactions/${id}/release`),
  openDispute: (id, data) => api.put(`/transactions/${id}/dispute`, data),
  cancel: (id) => api.put(`/transactions/${id}/cancel`)
};

// Funções de pagamentos
export const paymentAPI = {
  getMethods: () => api.get('/payments/methods'),
  generatePix: (data) => api.post('/payments/pix', data),
  generateCrypto: (data) => api.post('/payments/crypto', data),
  createMercadoPago: (data) => api.post('/payments/mercadopago', data),
  createGhostsPay: (data) => api.post('/payments/ghosts-pay', data),
  createMongoPay: (data) => api.post('/payments/mongo-pay', data)
};

// Funções de mensagens
export const messageAPI = {
  getConversations: () => api.get('/messages'),
  getWithUser: (userId, params) => api.get(`/messages/${userId}`, { params }),
  send: (data) => api.post('/messages', data),
  markAsRead: (id) => api.put(`/messages/${id}/read`),
  delete: (id) => api.delete(`/messages/${id}`)
};

// Funções de comentários
export const commentAPI = {
  getProductComments: (productId, params) => api.get(`/comments/product/${productId}`, { params }),
  create: (data) => api.post('/comments', data),
  update: (id, data) => api.put(`/comments/${id}`, data),
  delete: (id) => api.delete(`/comments/${id}`)
};

// Funções de tickets
export const ticketAPI = {
  getAll: (params) => api.get('/tickets', { params }),
  getById: (id) => api.get(`/tickets/${id}`),
  create: (data) => api.post('/tickets', data),
  close: (id) => api.put(`/tickets/${id}/close`)
};

// Funções admin
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getPendingKYC: (params) => api.get('/admin/kyc/pending', { params }),
  approveKYC: (userId) => api.put(`/admin/kyc/${userId}/approve`),
  rejectKYC: (userId, data) => api.put(`/admin/kyc/${userId}/reject`, data),
  getSettings: () => api.get('/admin/settings'),
  updateSettings: (data) => api.put('/admin/settings', data),
  getSecurityLogs: (params) => api.get('/admin/security-logs', { params }),
  getSalesReport: (params) => api.get('/admin/reports/sales', { params }),
  getUsersReport: () => api.get('/admin/reports/users'),
  suspendProduct: (id, data) => api.put(`/admin/products/${id}/suspend`, data),
  resolveDispute: (id, data) => api.put(`/admin/disputes/${id}/resolve`, data)
};

