import { NextResponse } from 'next/server';
import {
  checkRateLimit,
  clearAttempts,
  createSessionToken,
  getClientKey,
  getSessionCookieOptions,
  getAuthenticatedAdmin,
  recordFailedAttempt,
  SESSION_COOKIE,
  verifyCredentials,
} from '../../../lib/auth';

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  return NextResponse.json(
    { authenticated: Boolean(admin), user: admin?.username || null },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function POST(request) {
  const clientKey = getClientKey(request);
  const limit = checkRateLimit(clientKey);
  if (limit.blocked) {
    const seconds = Math.ceil(limit.remainingMs / 1000);
    return NextResponse.json(
      { error: `Terlalu banyak percobaan gagal. Coba lagi dalam ${seconds} detik.` },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => ({}));
  const username = body?.username;
  const password = body?.password;

  let admin;
  try {
    admin = await verifyCredentials(username, password);
  } catch (error) {
    console.error('Admin authentication database error:', error);
    return NextResponse.json(
      { error: 'Database admin belum tersedia. Periksa konfigurasi MySQL server.' },
      { status: 503 }
    );
  }

  if (!admin) {
    const result = recordFailedAttempt(clientKey);
    if (result.locked) {
      return NextResponse.json(
        { error: 'Terlalu banyak percobaan gagal. Akun dikunci sementara selama 5 menit.' },
        { status: 429 }
      );
    }
    return NextResponse.json(
      { error: `Username atau kata sandi tidak sesuai. Sisa percobaan: ${result.remainingAttempts}.` },
      { status: 401 }
    );
  }

  clearAttempts(clientKey);
  const token = createSessionToken(admin);
  const isHttps = request.headers.get('x-forwarded-proto') === 'https' || request.url.startsWith('https://');
  const response = NextResponse.json({ authenticated: true, user: admin.username });
  response.cookies.set({ ...getSessionCookieOptions(isHttps), value: token });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set({
    name: SESSION_COOKIE,
    value: '',
    httpOnly: true,
    sameSite: 'strict',
    path: '/',
    maxAge: 0,
    secure: process.env.NODE_ENV === 'production',
  });
  return response;
}
