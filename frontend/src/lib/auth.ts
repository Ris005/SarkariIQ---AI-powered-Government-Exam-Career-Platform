export type AuthUser = {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
};

type CsrfResponse = {
  csrfToken?: unknown;
  detail?: unknown;
};

export const AUTH_API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api').replace(/\/api\/?$/, '/api/auth');

export async function authRequest(path: string, options: RequestInit = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');
  if (options.body) headers.set('Content-Type', 'application/json');

  if (method !== 'GET') {
    headers.set('X-CSRFToken', await getCsrfToken());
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

export async function getCsrfToken(): Promise<string> {
  const response = await fetch(`${AUTH_API}/csrf/`, {
    headers: { Accept: 'application/json' },
    credentials: 'include',
  });
  const data: CsrfResponse = await response.json().catch(() => {
    throw new Error('Unexpected server response while requesting a CSRF token.');
  });

  if (!response.ok) {
    throw new Error(typeof data.detail === 'string' ? data.detail : 'Could not obtain a CSRF token.');
  }
  if (typeof data.csrfToken !== 'string' || !data.csrfToken) {
    throw new Error('The server did not provide a CSRF token.');
  }

  return data.csrfToken;
}
