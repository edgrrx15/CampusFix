const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'
const TOKEN_KEY = 'campusfix-token'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY)
}

export function setToken(token, remember = true) {
  localStorage.removeItem(TOKEN_KEY)
  sessionStorage.removeItem(TOKEN_KEY)
  if (remember) {
    localStorage.setItem(TOKEN_KEY, token)
  } else {
    sessionStorage.setItem(TOKEN_KEY, token)
  }
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
  sessionStorage.removeItem(TOKEN_KEY)
}

async function request(path, options = {}) {
  const token = getToken()
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.error || 'Error de conexión con el servidor')
    err.status = res.status
    throw err
  }
  return data
}

export const api = {
  login: (credentials) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  register: (payload) => request('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/api/auth/me'),
  updateProfile: (payload) => request('/api/auth/profile', { method: 'PATCH', body: JSON.stringify(payload) }),
  getMeta: () => request('/api/reports/meta'),
  getReports: () => request('/api/reports'),
  createReport: (payload) => request('/api/reports', { method: 'POST', body: JSON.stringify(payload) }),
  updateReportStatus: (id, payload) =>
    request(`/api/reports/${encodeURIComponent(id)}/status`, { method: 'PATCH', body: JSON.stringify(payload) }),
  updateReportPriority: (id, priority) =>
    request(`/api/reports/${encodeURIComponent(id)}/priority`, { method: 'PATCH', body: JSON.stringify({ priority }) }),
  assignReport: (id, assignee) =>
    request(`/api/reports/${encodeURIComponent(id)}/assign`, { method: 'PATCH', body: JSON.stringify({ assignee }) }),
}
