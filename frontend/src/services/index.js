import api from './api';

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (data) => api.post('/auth/reset-password', data),
  getProfile: () => api.get('/auth/profile'),
  getAstrologers: () => api.get('/auth/astrologers'),
};

export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
};

export const clientAPI = {
  getAll: (params) => api.get('/clients', { params }),
  getById: (id) => api.get(`/clients/${id}`),
  create: (data) => api.post('/clients', data),
  update: (id, data) => api.put(`/clients/${id}`, data),
  delete: (id) => api.delete(`/clients/${id}`),
};

export const appointmentAPI = {
  getAll: (params) => api.get('/appointments', { params }),
  getCalendar: (params) => api.get('/appointments/calendar', { params }),
  getById: (id) => api.get(`/appointments/${id}`),
  create: (data) => api.post('/appointments', data),
  update: (id, data) => api.put(`/appointments/${id}`, data),
  reschedule: (id, data) => api.patch(`/appointments/${id}/reschedule`, data),
  updateStatus: (id, status) => api.patch(`/appointments/${id}/status`, { status }),
  delete: (id) => api.delete(`/appointments/${id}`),
};

export const consultationAPI = {
  getAll: (params) => api.get('/consultations', { params }),
  getById: (id) => api.get(`/consultations/${id}`),
  getClientHistory: (clientId) => api.get(`/consultations/client/${clientId}/history`),
  create: (data) => api.post('/consultations', data),
  update: (id, data) => api.put(`/consultations/${id}`, data),
  delete: (id) => api.delete(`/consultations/${id}`),
};

export const notificationAPI = {
  getAll: (params) => api.get('/notifications', { params }),
  getAlerts: () => api.get('/notifications/alerts'),
  markAsRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllAsRead: () => api.patch('/notifications/read-all'),
  delete: (id) => api.delete(`/notifications/${id}`),
};

export const aiAPI = {
  generateSummary: (id) => api.post(`/ai/summary/${id}`),
  suggestRemedies: (data) => api.post('/ai/remedies', data),
  generateFollowUp: (data) => api.post('/ai/follow-up', data),
  suggestGemstones: (data) => api.post('/ai/gemstones', data),
};

export const reportAPI = {
  getClients: (params) => api.get('/reports/clients', { params }),
  getAppointments: (params) => api.get('/reports/appointments', { params }),
  getConsultations: (params) => api.get('/reports/consultations', { params }),
  download: (type, params) =>
    api.get(`/reports/${type}`, { params: { ...params, format: params.format }, responseType: 'blob' }),
};

export const billingAPI = {
  getPayments: (params) => api.get('/billing/payments', { params }),
  create: (data) => api.post('/billing/payments', data),
  update: (id, data) => api.put(`/billing/payments/${id}`, data),
  record: (id, data) => api.post(`/billing/payments/${id}/record`, data),
  getStats: () => api.get('/billing/stats'),
  downloadInvoice: (id) => api.get(`/billing/invoice/${id}/pdf`, { responseType: 'blob' }),
};

export const leadAPI = {
  getAll: (params) => api.get('/leads', { params }),
  create: (data) => api.post('/leads', data),
  update: (id, data) => api.put(`/leads/${id}`, data),
  convert: (id) => api.post(`/leads/${id}/convert`),
};

export const packageAPI = {
  getAll: () => api.get('/packages'),
  create: (data) => api.post('/packages', data),
  assign: (data) => api.post('/packages/assign', data),
  getClientPackages: (clientId) => api.get(`/packages/client/${clientId}`),
};

export const referralAPI = {
  getAll: () => api.get('/referrals'),
  apply: (data) => api.post('/referrals/apply', data),
};

export const kundliAPI = {
  get: (clientId) => api.get(`/kundli/${clientId}`),
  generate: (clientId) => api.post(`/kundli/${clientId}/generate`),
  update: (clientId, data) => api.put(`/kundli/${clientId}`, data),
  getDasha: (clientId) => api.get(`/dasha/${clientId}`),
  createDasha: (data) => api.post('/dasha', data),
};

export const muhuratAPI = {
  getAll: (params) => api.get('/muhurats', { params }),
  create: (data) => api.post('/muhurats', data),
};

export const matchmakingAPI = {
  getAll: () => api.get('/matchmaking'),
  create: (data) => api.post('/matchmaking', data),
};

export const gemstoneAPI = {
  getAll: () => api.get('/gemstones'),
  create: (data) => api.post('/gemstones', data),
  sell: (data) => api.post('/gemstones/sell', data),
};

export const remedyAPI = {
  getAll: (params) => api.get('/remedies', { params }),
  create: (data) => api.post('/remedies', data),
  update: (id, data) => api.put(`/remedies/${id}`, data),
};

export const availabilityAPI = {
  get: (params) => api.get('/availability', { params }),
  set: (slots) => api.put('/availability', { slots }),
  block: (data) => api.post('/availability/block', data),
  getSlots: (astrologerId, date) => api.get(`/availability/${astrologerId}/slots`, { params: { date } }),
};

export const documentAPI = {
  getAll: (clientId) => api.get(`/documents/${clientId}`),
  upload: (clientId, file) => {
    const form = new FormData();
    form.append('file', file);
    return api.post(`/documents/${clientId}`, form, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
  delete: (id) => api.delete(`/documents/${id}`),
};

export const messagingAPI = {
  whatsapp: (data) => api.post('/messaging/whatsapp', data),
  email: (data) => api.post('/messaging/email', data),
  getLogs: () => api.get('/messaging/logs'),
};

export const searchAPI = {
  global: (q) => api.get('/search', { params: { q } }),
};

export const insightsAPI = {
  get: () => api.get('/insights'),
  performance: () => api.get('/insights/performance'),
};

export const settingsAPI = {
  get: () => api.get('/settings'),
  update: (data) => api.put('/settings', data),
  enable2FA: () => api.post('/settings/2fa/enable'),
  disable2FA: (password) => api.post('/settings/2fa/disable', { password }),
};

export const portalAPI = {
  login: (data) => api.post('/portal/login', data),
  register: (data) => api.post('/portal/register', data),
  dashboard: (clientId) => api.get(`/portal/dashboard/${clientId}`),
};

export const extendedAPI = {
  getTimeline: (clientId) => api.get(`/timeline/${clientId}`),
  getActivity: (params) => api.get('/activity', { params }),
  exportAll: () => api.get('/export?download=true', { responseType: 'blob' }),
  deleteClientData: (clientId) => api.delete(`/clients/${clientId}/data`),
  getBranches: () => api.get('/branches'),
  createBranch: (data) => api.post('/branches', data),
};
