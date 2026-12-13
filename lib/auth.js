import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { ensureSchema } from './db';

export const SESSION_COOKIE = 'asht_admin_session';
const SESSION_TTL_MS = 4 * 60 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 5 * 60 * 1000;

const globalStore = globalThis;
if (!globalStore.__ashtAuthSecret) {
  globalStore.__ashtAuthSecret =
    process.env.ADMIN_SESSION_SECRET || crypto.randomBytes(32).toString('hex');
}
if (!globalStore.__ashtLoginAttempts) {
  globalStore.__ashtLoginAttempts = new Map();
}

function getSessionSecret() {
  if (process.env.NODE_ENV === 'production' && !process.env.ADMIN_SESSION_SECRET) {
    throw new Error('ADMIN_SESSION_SECRET wajib dikonfigurasi untuk production.');
  }
  return process.env.ADMIN_SESSION_SECRET || globalStore.__ashtAuthSecret;
}

function safeCompare(a, b) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

export function getClientKey(request) {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return request.headers.get('x-real-ip') || 'local-client';
}

export function checkRateLimit(clientKey) {
  const record = globalStore.__ashtLoginAttempts.get(clientKey);
  if (!record) return { blocked: false, remainingMs: 0 };
  if (record.lockedUntil > Date.now()) {
    return { blocked: true, remainingMs: record.lockedUntil - Date.now() };
  }
  globalStore.__ashtLoginAttempts.delete(clientKey);
  return { blocked: false, remainingMs: 0 };
}

export function recordFailedAttempt(clientKey) {
  const map = globalStore.__ashtLoginAttempts;
  const now = Date.now();
  const existing = map.get(clientKey);
  const count = existing && existing.lockedUntil <= now ? existing.count + 1 : 1;
  if (count >= MAX_ATTEMPTS) {
    map.set(clientKey, { count, lockedUntil: now + LOCKOUT_MS });
    return { locked: true, remainingAttempts: 0 };
  }
  map.set(clientKey, { count, lockedUntil: 0 });
  return { locked: false, remainingAttempts: MAX_ATTEMPTS - count };
}

export function clearAttempts(clientKey) {
  globalStore.__ashtLoginAttempts.delete(clientKey);
}

export async function verifyCredentials(username, password) {
  const cleanUsername = String(username || '').trim();
  const cleanPassword = String(password || '');
  if (!cleanUsername || !cleanPassword) return null;

  const pool = await ensureSchema();
  if (!pool) throw new Error('Database MySQL belum dikonfigurasi.');

  const [rows] = await pool.execute(
    `SELECT id, username, password_hash, password_salt
     FROM admin_users WHERE username = ? AND is_active = TRUE LIMIT 1`,
    [cleanUsername]
  );
  const admin = rows[0];
  if (!admin) return null;

  const passwordHash = crypto.scryptSync(cleanPassword, admin.password_salt, 64).toString('hex');
  if (!safeCompare(passwordHash, admin.password_hash)) return null;
  return { id: admin.id, username: admin.username };
}

export function createSessionToken(admin) {
  const payload = Buffer.from(
    JSON.stringify({
      id: admin.id,
      user: admin.username,
      exp: Date.now() + SESSION_TTL_MS,
    }),
    'utf8'
  ).toString('base64url');
  const signature = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${signature}`;
}

export function verifySessionToken(token) {
  if (typeof token !== 'string') return null;
  const [payload, signature, ...rest] = token.split('.');
  if (!payload || !signature || rest.length) return null;

  const expected = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');
  if (!safeCompare(signature, expected)) return null;

  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!data?.id || !data?.user || typeof data.exp !== 'number' || data.exp <= Date.now()) {
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

export async function getAuthenticatedAdmin() {
  const cookieStore = await cookies();
  const session = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  if (!session) return null;

  const pool = await ensureSchema();
  if (!pool) return null;
  const [rows] = await pool.execute(
    'SELECT id, username FROM admin_users WHERE id = ? AND is_active = TRUE LIMIT 1',
    [session.id]
  );
  return rows[0] ? { id: rows[0].id, username: rows[0].username } : null;
}

export async function isAuthenticatedSession() {
  return Boolean(await getAuthenticatedAdmin());
}

export function getSessionCookieOptions(isHttps = false) {
  return {
    name: SESSION_COOKIE,
    httpOnly: true,
    sameSite: 'strict',
    path: '/',
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
    secure: isHttps,
  };
}
