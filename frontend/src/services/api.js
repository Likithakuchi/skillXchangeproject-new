const API_BASE = '/api';

export const getAuthToken = () => localStorage.getItem('skillchain_token');
export const setAuthToken = (token) => localStorage.setItem('skillchain_token', token);
export const removeAuthToken = () => localStorage.removeItem('skillchain_token');

export const getStoredUser = () => {
  try {
    const u = localStorage.getItem('skillchain_user');
    return u ? JSON.parse(u) : null;
  } catch (e) {
    return null;
  }
};
export const setStoredUser = (user) => localStorage.setItem('skillchain_user', JSON.stringify(user));
export const removeStoredUser = () => localStorage.removeItem('skillchain_user');

async function request(endpoint, options = {}) {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const config = {
    ...options,
    headers,
  };

  if (options.body && typeof options.body === 'object') {
    config.body = JSON.stringify(options.body);
  }

  const response = await fetch(`${API_BASE}${endpoint}`, config);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMsg = data.error || data.detail || 'An unexpected error occurred. Please try again.';
    throw new Error(errorMsg);
  }

  return data;
}

export const api = {
  // Auth
  studentRegister: (data) => request('/auth/student-register', { method: 'POST', body: data }),
  studentLogin: (data) => request('/auth/student-login', { method: 'POST', body: data }),
  adminLogin: (data) => request('/auth/admin-login', { method: 'POST', body: data }),
  getCurrentUser: () => request('/auth/me'),
  updateProfile: (data) => request('/auth/profile', { method: 'PUT', body: data }),
  changePassword: (data) => request('/auth/change-password', { method: 'PUT', body: data }),

  // Skills
  getSkills: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/skills${qs ? `?${qs}` : ''}`);
  },
  getCategories: () => request('/skills/categories'),
  getSkillDetails: (skillId) => request(`/skills/${skillId}`),
  createSkill: (data) => request('/skills/create', { method: 'POST', body: data }),
  updateSkill: (skillId, data) => request(`/skills/${skillId}/update`, { method: 'PUT', body: data }),
  deleteSkill: (skillId) => request(`/skills/${skillId}/delete`, { method: 'DELETE' }),
  adminSetSkillStatus: (skillId, data) => request(`/skills/${skillId}/status`, { method: 'PATCH', body: data }),

  // Bookings
  getBookings: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/bookings${qs ? `?${qs}` : ''}`);
  },
  createBooking: (data) => request('/bookings/create', { method: 'POST', body: data }),
  updateMeeting: (bookingId, data) => request(`/bookings/${bookingId}/meeting`, { method: 'PATCH', body: data }),
  completeSession: (bookingId) => request(`/bookings/${bookingId}/complete`, { method: 'POST' }),
  cancelBooking: (bookingId) => request(`/bookings/${bookingId}/cancel`, { method: 'POST' }),
  submitReview: (bookingId, data) => request(`/bookings/${bookingId}/review`, { method: 'POST', body: data }),

  // Wallet
  getWallet: () => request('/wallet'),
  adminAdjustCredits: (data) => request('/wallet/adjust', { method: 'POST', body: data }),

  // Messages
  getConversations: () => request('/messages/conversations'),
  getMessages: (contactId) => request(`/messages/${contactId}`),
  sendMessage: (data) => request('/messages/send', { method: 'POST', body: data }),

  // Certificates
  getMyCertificates: () => request('/certificates'),
  getCertificateDetails: (certId) => request(`/certificates/${certId}`),

  // Admin
  getAdminStats: () => request('/admin/stats'),
  getStudentsAdmin: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/admin/students${qs ? `?${qs}` : ''}`);
  },
  toggleStudentStatus: (studentId) => request(`/admin/students/${studentId}/toggle-status`, { method: 'PATCH' }),
  getFeedbackAdmin: () => request('/admin/feedback'),
  deleteFeedbackAdmin: (feedbackId) => request(`/admin/feedback/${feedbackId}`, { method: 'DELETE' }),
  getPlatformSettings: () => request('/admin/settings'),
  updatePlatformSettings: (data) => request('/admin/settings', { method: 'PUT', body: data }),

  // Seed
  seedDatabase: (force = false) => request('/seed', { method: 'POST', body: { force } }),
};
