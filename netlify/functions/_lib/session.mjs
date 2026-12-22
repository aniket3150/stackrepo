import crypto from 'crypto';
import { getStore } from '@netlify/blobs';

export const COOKIE_NAME = 'sr_session';
const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

async function getHmacSecret() {
  const envSecret = typeof Netlify !== 'undefined' ? Netlify.env.get('AUTH_SECRET') : process.env.AUTH_SECRET;
  if (envSecret && envSecret.length >= 24) return envSecret;

  const sys = getStore('sr-sys');
  let secret = await sys.get('hmac-secret');
  if (!secret) {
    secret = crypto.randomBytes(32).toString('hex');
    await sys.set('hmac-secret', secret);
  }
  return secret;
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  const [salt, keyHex] = String(stored || '').split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export async function signSession(payload) {
  const secret = await getHmacSecret();
  const data = Buffer.from(JSON.stringify({ ...payload, exp: Date.now() + SESSION_MAX_AGE * 1000 })).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(data).digest('base64url');
  return `${data}.${sig}`;
}

export async function readSession(context) {
  const raw = context.cookies.get(COOKIE_NAME);
  if (!raw || !raw.includes('.')) return null;
  const [data, sig] = raw.split('.');
  const secret = await getHmacSecret();
  const expected = crypto.createHmac('sha256', secret).update(data).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function setSessionCookie(context, token) {
  context.cookies.set({
    name: COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure: true,
    sameSite: 'Lax',
    path: '/',
    maxAge: SESSION_MAX_AGE
  });
}

export function clearSessionCookie(context) {
  context.cookies.delete({ name: COOKIE_NAME, path: '/' });
}

export function jsonRes(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...extraHeaders }
  });
}
