const API_BASE = import.meta.env.VITE_API_URL || '';
const TOKEN_KEY = 'mindmate_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiError(
      'Unable to reach the MindMate server. Please ensure the backend is running.',
      0
    );
  }

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json().catch(() => null);
  }

  if (!response.ok) {
    if (response.status === 401 && path !== '/api/auth/login' && path !== '/api/auth/register') {
      setStoredToken(null);
    }
    let detail = data?.detail;
    if (Array.isArray(detail)) {
      detail = detail.map((item) => item.msg || String(item)).join(' ');
    }
    throw new ApiError(
      detail || `Request failed with status ${response.status}.`,
      response.status
    );
  }

  return data;
}

export const authApi = {
  register: (payload) =>
    request('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/api/auth/me'),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
};

export const chatApi = {
  sendMessage: (payload) =>
    request('/api/chat', { method: 'POST', body: JSON.stringify(payload) }),
  listConversations: () => request('/api/conversations'),
  getConversation: (id) => request(`/api/conversations/${id}`),
  updateTitle: (id, title) =>
    request(`/api/conversations/${id}`, { method: 'PATCH', body: JSON.stringify({ title }) }),
  deleteConversation: (id) => request(`/api/conversations/${id}`, { method: 'DELETE' }),
};

export const moodsApi = {
  create: (payload) =>
    request('/api/moods', { method: 'POST', body: JSON.stringify(payload) }),
  list: (days = 30) => request(`/api/moods?days=${days}`),
  weekly: () => request('/api/moods/weekly'),
  monthly: () => request('/api/moods/monthly'),
  update: (id, payload) =>
    request(`/api/moods/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  remove: (id) => request(`/api/moods/${id}`, { method: 'DELETE' }),
};

export const journalApi = {
  create: (payload) =>
    request('/api/journal', { method: 'POST', body: JSON.stringify(payload) }),
  list: (query = '') =>
    request(`/api/journal${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`),
  update: (id, payload) =>
    request(`/api/journal/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  remove: (id) => request(`/api/journal/${id}`, { method: 'DELETE' }),
};

export const goalsApi = {
  create: (payload) =>
    request('/api/goals', { method: 'POST', body: JSON.stringify(payload) }),
  list: () => request('/api/goals'),
  update: (id, payload) =>
    request(`/api/goals/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  remove: (id) => request(`/api/goals/${id}`, { method: 'DELETE' }),
};

export const profileApi = {
  update: (payload) =>
    request('/api/profile', { method: 'PUT', body: JSON.stringify(payload) }),
  deleteAccount: () => request('/api/profile', { method: 'DELETE' }),
};

export const recommendationsApi = {
  get: () => request('/api/recommendations'),
};

export const dashboardApi = {
  stats: () => request('/api/dashboard/stats'),
};
