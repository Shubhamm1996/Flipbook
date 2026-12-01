const API = import.meta.env.VITE_API_URL || 'http://localhost:8081';

export function getToken() { return localStorage.getItem('arai_flipbook_token'); }

async function request(path, options = {}) {
  const headers = new Headers(options.headers || {});
  const token = getToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (options.body && !(options.body instanceof FormData)) headers.set('Content-Type', 'application/json');
  const response = await fetch(`${API}${path}`, { ...options, headers });
  if (response.status === 204) return null;
  const type = response.headers.get('content-type') || '';
  const data = type.includes('application/json') ? await response.json() : await response.text();
  if (!response.ok) throw new Error(data?.message || data?.detail || `Request failed (${response.status})`);
  return data;
}

export const api = {
  login: (username, password) => request('/api/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
  publicBooks: () => request('/api/books'),
  adminBooks: () => request('/api/admin/books'),
  uploadBook: (form) => request('/api/admin/books', { method: 'POST', body: form }),
  updateBook: (id, book) => request(`/api/admin/books/${id}`, { method: 'PUT', body: JSON.stringify(book) }),
  publishBook: (id, published) => request(`/api/admin/books/${id}/publish`, { method: 'PATCH', body: JSON.stringify({ published }) }),
  deleteBook: (id) => request(`/api/admin/books/${id}`, { method: 'DELETE' }),
  pdfUrl: (id) => `${API}/api/books/${id}/pdf`
};
