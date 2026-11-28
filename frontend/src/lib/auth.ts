export type AuthUser = {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
};

export const AUTH_API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api').replace(/\/api\/?$/, '/api/auth');

export async function authRequest(path: string, options: RequestInit = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');
  if (options.body) headers.set('Content-Type', 'application/json');

  if (method !== 'GET') {
    await getCsrfToken();
    const csrf = getCookie('csrftoken');
    if (csrf) headers.set('X-CSRFToken', csrf);
  }

  const response = await fetch(`${AUTH_API}${path}`, {
    ...options,
    method,
    headers,
    credentials: 'include',
  });
  const data = await response.json().catch(() => ({ detail: 'Unexpected server response.' }));
  if (!response.ok) {
    const detail = Array.isArray(data.detail) ? data.detail.join(' ') : data.detail;
    throw new Error(detail || 'Request failed.');
  }
  return data;
}

export async function getCsrfToken() {
  await fetch(`${AUTH_API}/csrf/`, { credentials: 'include' });
  return getCookie('csrftoken');
}

export function getCookie(name: string) {
  if (typeof document === 'undefined') return null;
  return document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${name}=`))
    ?.split('=')[1] || null;
}
