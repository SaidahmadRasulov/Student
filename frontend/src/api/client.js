const API_BASE = import.meta.env.VITE_API_URL || 'https://student-zkzj.onrender.com/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(
      payload?.message || payload?.error || `So‘rov xatoligi: ${res.status}`
    );
  }

  return payload;
}

export const api = {
  getStats: () => request('/stats'),
  getHealth: () => request('/health'),
  getGroups: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/groups${q ? `?${q}` : ''}`);
  },
  getStudents: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/students${q ? `?${q}` : ''}`);
  },
  getStudentById: (id) => request(`/students/${encodeURIComponent(id)}`),
  getProjects: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/projects${q ? `?${q}` : ''}`);
  },
  getBestProjects: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/best-projects${q ? `?${q}` : ''}`);
  },
  getRandomBestProject: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/random-best-project${q ? `?${q}` : ''}`);
  },
  syncNow: () => request('/sync', { method: 'POST' }),
  getAdminSettings: () => request('/admin/settings'),
  updateAdminSettings: (settings) =>
    request('/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    }),
};
