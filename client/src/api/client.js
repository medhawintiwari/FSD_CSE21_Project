const BASE_URL = import.meta.env.VITE_API_URL || '/api';
const TOKEN_KEY = 'attendance_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const isJson = res.headers.get('content-type')?.includes('application/json');
  const payload = isJson ? await res.json() : null;

  if (!res.ok) {
    const err = new Error(payload?.message || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }

  return payload;
}

export const api = {
  // Auth
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request('/auth/me'),
  updateProfile: (body) => request('/auth/me', { method: 'PUT', body: JSON.stringify(body) }),
  updatePassword: (body) => request('/auth/password', { method: 'PUT', body: JSON.stringify(body) }),

  // Subjects
  getSubjects: () => request('/subjects'),
  getSubject: (id) => request(`/subjects/${id}`),
  createSubject: (body) => request('/subjects', { method: 'POST', body: JSON.stringify(body) }),
  updateSubject: (id, body) =>
    request(`/subjects/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteSubject: (id) => request(`/subjects/${id}`, { method: 'DELETE' }),

  // Attendance
  logAttendance: (subjectId, body) =>
    request(`/subjects/${subjectId}/attendance`, { method: 'POST', body: JSON.stringify(body) }),
  getAttendance: (subjectId) => request(`/subjects/${subjectId}/attendance`),
  deleteAttendance: (subjectId, recordId) =>
    request(`/subjects/${subjectId}/attendance/${recordId}`, { method: 'DELETE' }),

  // Analytics
  getOverview: () => request('/analytics/overview'),
  getSubjectsAnalytics: () => request('/analytics/subjects'),
};

export function statusMeta(status) {
  switch (status) {
    case 'safe':
      return {
        label: 'Safe',
        color: '#70C99A',
        bg: 'bg-[#70C99A]/10',
        text: 'text-[#70C99A]',
        border: 'border-[#70C99A]/25',
        bar: 'bg-[#70C99A]',
        dot: 'bg-[#70C99A]',
      };
    case 'warning':
      return {
        label: 'Warning',
        color: '#C5A46D',
        bg: 'bg-[#C5A46D]/10',
        text: 'text-[#C5A46D]',
        border: 'border-[#C5A46D]/30',
        bar: 'bg-[#C5A46D]',
        dot: 'bg-[#C5A46D]',
      };
    case 'critical':
      return {
        label: 'Critical',
        color: '#E47777',
        bg: 'bg-[#E47777]/10',
        text: 'text-[#E47777]',
        border: 'border-[#E47777]/25',
        bar: 'bg-[#E47777]',
        dot: 'bg-[#E47777]',
      };
    default:
      return {
        label: 'No Classes',
        color: '#929292',
        bg: 'bg-[#262626]/60',
        text: 'text-[#929292]',
        border: 'border-[#2E2E2E]',
        bar: 'bg-[#444444]',
        dot: 'bg-[#5F5F5F]',
      };
  }
}

export function formatPct(value, hasData = true) {
  if (!hasData) return '—';
  const num = Number(value) || 0;
  return `${num.toFixed(num % 1 === 0 ? 0 : 1)}%`;
}

export function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}
