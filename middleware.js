import { NextResponse } from 'next/server';
import { ADMIN_COOKIE, isValidAdminKey } from './lib/admin-access';

export function middleware(request) {
  const url = request.nextUrl.clone();
  const adminPath = process.env.ADMIN_ROUTE_PATH || '/admin';

  if (url.pathname === adminPath) {
    const suppliedKey = url.searchParams.get('key');
    if (suppliedKey && isValidAdminKey(suppliedKey)) {
      url.searchParams.delete('key');
      url.pathname = '/';
      url.searchParams.set('admin', '1');
      const response = NextResponse.rewrite(url);
      response.cookies.set({
        name: ADMIN_COOKIE,
        value: process.env.ADMIN_ACCESS_KEY,
        httpOnly: true,
        secure: url.protocol === 'https:',
        sameSite: 'strict',
        path: '/',
        maxAge: 60 * 60 * 8,
      });
      return response;
    }

    const cookieKey = request.cookies.get(ADMIN_COOKIE)?.value;
    if (isValidAdminKey(cookieKey)) {
      url.pathname = '/';
      url.searchParams.set('admin', '1');
      return NextResponse.rewrite(url);
    }
    return new NextResponse('Not Found', { status: 404 });
  }

  const mutatingAdminApis = url.pathname === '/api/content' && request.method === 'PUT'
    || url.pathname === '/api/upload'
    || url.pathname === '/api/messages' && request.method !== 'POST'
    || url.pathname === '/api/history'
    || url.pathname === '/api/auth';

  if (mutatingAdminApis) {
    const cookieKey = request.cookies.get(ADMIN_COOKIE)?.value;
    if (!isValidAdminKey(cookieKey)) {
      return NextResponse.json({ error: 'Akses admin tidak valid.' }, { status: 401 });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin', '/api/content', '/api/upload', '/api/messages', '/api/history', '/api/auth'],
};
