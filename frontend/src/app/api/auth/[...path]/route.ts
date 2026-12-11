import type { NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

async function proxyAuthRequest(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  const apiBase = (
    process.env.NEXT_PUBLIC_AUTH_API_URL ||
    'http://localhost:8000/api/auth'
  ).replace(/\/+$/, '');
  const target = new URL(`${apiBase}/${path.map(encodeURIComponent).join('/')}/`);
  target.search = request.nextUrl.search;

  const headers = new Headers();
  for (const name of ['accept', 'content-type', 'cookie', 'origin', 'referer', 'x-csrftoken']) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  const method = request.method.toUpperCase();
  const upstream = await fetch(target, {
    method,
    headers,
    body: method === 'GET' || method === 'HEAD' ? undefined : await request.arrayBuffer(),
    cache: 'no-store',
    redirect: 'manual',
  });

  const responseHeaders = new Headers();
  upstream.headers.forEach((value, name) => {
    if (name !== 'set-cookie' && name !== 'content-length' && name !== 'content-encoding') {
      responseHeaders.set(name, value);
    }
  });
  for (const cookie of upstream.headers.getSetCookie()) {
    responseHeaders.append('set-cookie', cookie);
  }

  return new Response(
    method === 'HEAD' ? null : await upstream.arrayBuffer(),
    { status: upstream.status, headers: responseHeaders },
  );
}

export const GET = proxyAuthRequest;
export const POST = proxyAuthRequest;
export const PATCH = proxyAuthRequest;
export const DELETE = proxyAuthRequest;
