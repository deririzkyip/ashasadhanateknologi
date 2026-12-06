import crypto from 'node:crypto';
import { cookies } from 'next/headers';

export const SESSION_COOKIE = 'asht_admin_session';
const SESSION_TTL_MS = 4 * 60 * 60 * 1000; // 4 jam
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 5 * 60 * 1000; // 5 menit

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'deririzz';
const PASSWORD_SALT = process.env.ADMIN_PASSWORD_SALT || 'asht-auth-v1-salt-9f2c4a';
const PASSWORD_HASH =
  process.env.ADMIN_PASSWORD_HASH ||
  '2f96caae93270b97af19f4b8015baa0ffb1052c9c42a415fe7f13647965e3cf997decf8ceddee134771b213d78173efcad8509073dff2f834b4e37e3e6264589';

const globalStore = globalThis;
if (!globalStore.__ashtAuthSecret) {
  globalStore.__ashtAuthSecret = process.env.ADMIN_SESSION_SECRET || crypto.randomBytes(32).toString('hex');
}
if (!globalStore.__ashtLoginAttempts) {
  globalStore.__ashtLoginAttempts = new Map();
}

function getSessionSecret() {
  return globalStore.__ashtAuthSecret;
}

function getAttemptsMap() {
  return globalStore.__ashtLoginAttempts;
}

function safeCompareStrings(a, b) {
  const bufA = Buffer.from(String(a), 'utf8');
  const bufB = Buffer.from(String(b), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyCredentials(username, password) {
  const cleanUser = String(username || '').trim();
  const rawPass = String(password || '');
  if (!cleanUser || !rawPass) return false;

  const userOk = safeCompareStrings(cleanUser, ADMIN_USERNAME);
  const derivedHex = crypto.scryptSync(rawPass, PASSWORD_SALT, 64).toString('hex');
  const passOk = safeCompareStrings(derivedHex, PASSWORD_HASH);

  return userOk && passOk;
}

export function getClientKey(request) {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return request.headers.get('x-real-ip') || 'local-client';
}

export function checkRateLimit(clientKey) {
  const map = getAttemptsMap();
  const record = map.get(clientKey);
  if (!record) return { blocked: false, remainingMs: 0 };

  const now = Date.now();
  if (record.lockedUntil && record.lockedUntil > now) {
    return { blocked: true, remainingMs: record.lockedUntil - now };
  }
  if (record.lockedUntil && record.lockedUntil <= now) {
    map.delete(clientKey);
  }
  return { blocked: false, remainingMs: 0 };
}

export function recordFailedAttempt(clientKey) {
  const map = getAttemptsMap();
  const now = Date.now();
  const existing = map.get(clientKey);
  const count = existing && (!existing.lockedUntil || existing.lockedUntil <= now) ? existing.count + 1 : 1;

  if (count >= MAX_ATTEMPTS) {
    map.set(clientKey, { count, lockedUntil: now + LOCKOUT_MS });
    return { locked: true, remainingAttempts: 0, lockoutMs: LOCKOUT_MS };
  }

  map.set(clientKey, { count, lockedUntil: 0 });
  return { locked: false, remainingAttempts: MAX_ATTEMPTS - count, lockoutMs: 0 };
}

export function clearAttempts(clientKey) {
  getAttemptsMap().delete(clientKey);
}

export function createSessionToken(username) {
  const payload = Buffer.from(
    JSON.stringify({ user: username, exp: Date.now() + SESSION_TTL_MS }),
    'utf8'
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token) {
  if (typeof token !== 'string' || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;

  const expectedSig = crypto.createHmac('sha256', getSessionSecret()).update(payload).digest('base64url');
  if (!safeCompareStrings(sig, expectedSig)) return null;

  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!data?.user || typeof data.exp !== 'number' || data.exp <= Date.now()) {
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

export async function isAuthenticatedSession() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;
    return Boolean(verifySessionToken(token));
  } catch {
    return false;
  }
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
