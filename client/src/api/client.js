const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api/v1';

const request = async (endpoint, { method = 'GET', token, body } = {}) => {
  const headers = {
    'Content-Type': 'application/json'
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });

  const payload = await response.json();

  if (!response.ok) {
    const error = new Error(payload.message || 'Request failed');
    error.details = payload.details;
    throw error;
  }

  return payload;
};

export const apiClient = {
  register: (body) => request('/auth/register', { method: 'POST', body }),
  login: (body) => request('/auth/login', { method: 'POST', body }),
  me: (token) => request('/auth/me', { token }),
  getAccounts: (token) => request('/accounts', { token }),
  createAccount: (token, body) => request('/accounts', { method: 'POST', token, body }),
  getTransactions: (token, query = '') => request(`/transactions${query}`, { token }),
  createTransaction: (token, body) => request('/transactions', { method: 'POST', token, body }),
  getMonthlySummary: (token, month) => request(`/transactions/summary/monthly?month=${month}`, { token })
};
