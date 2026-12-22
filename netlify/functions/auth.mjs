import crypto from 'crypto';
import { getStore } from '@netlify/blobs';
import { hashPassword, verifyPassword, signSession, readSession, setSessionCookie, clearSessionCookie, jsonRes } from './_lib/session.mjs';
import { forwardLeadToSheet } from './leads.mjs';

const cleanText = (v, max = 60) => String(v || '').trim().replace(/[<>]/g, '').slice(0, max);

export default async (req, context) => {
  const usersStore = getStore('sr-users');

  if (req.method === 'GET') {
    const session = await readSession(context);
    if (!session) return jsonRes({ authenticated: false, user: null });
    const rec = await usersStore.get(session.email, { type: 'json' });
    if (!rec) return jsonRes({ authenticated: false, user: null });
    return jsonRes({
      authenticated: true,
      user: { id: rec.id, name: rec.name, email: rec.email, college: rec.college, track: rec.track, createdAt: rec.createdAt }
    });
  }

  if (req.method !== 'POST') return jsonRes({ error: 'Method not allowed' }, 405);

  let body;
  try { body = await req.json(); } catch { return jsonRes({ error: 'Invalid JSON body' }, 400); }

  const action = String(body.action || '').toLowerCase();

  if (action === 'logout') {
    clearSessionCookie(context);
    return jsonRes({ ok: true });
  }

  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return jsonRes({ error: 'Please enter a valid email address.' }, 400);
  if (password.length < 6 || password.length > 100) return jsonRes({ error: 'Password must be at least 6 characters.' }, 400);

  if (action === 'register') {
    const existing = await usersStore.get(email, { type: 'json' });
    if (existing) return jsonRes({ error: 'Account already exists with this email. Please Sign In.' }, 409);

    const name = cleanText(body.name, 50) || email.split('@')[0];
    const college = cleanText(body.college, 70) || 'Self-Taught / Developer';
    const track = ['ai', 'sde', 'mern'].includes(body.track) ? body.track : 'ai';

    const userRecord = {
      id: 'u_' + crypto.randomBytes(8).toString('hex'),
      email,
      name,
      college,
      track,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString()
    };

    await usersStore.setJSON(email, userRecord);
    const token = await signSession({ id: userRecord.id, email: userRecord.email });
    setSessionCookie(context, token);

    // Mirror every new Cloud Sync / Leaderboard signup into sr-leads + Master Google Sheet
    const mirrorToSheet = async () => {
      try {
        const d = new Date();
        const row = {
          Name: name,
          Phone: college,
          Email: email,
          Subject: `[Cloud Sync Signup] Track: ${track.toUpperCase()}`,
          Message: `New StackRepo account created | College: ${college} | Track: ${track} | UserID: ${userRecord.id}`,
          Date: `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`
        };
        const ok = await forwardLeadToSheet(row);
        const leadsStore = getStore('sr-leads');
        await leadsStore.setJSON(`signup_${userRecord.id}`, { id: userRecord.id, ...row, createdAt: d.toISOString(), sheetSynced: ok });
      } catch {}
    };
    if (typeof context.waitUntil === 'function') context.waitUntil(mirrorToSheet());
    else await mirrorToSheet();

    return jsonRes({
      ok: true,
      user: { id: userRecord.id, name, email, college, track, createdAt: userRecord.createdAt }
    }, 201);
  }

  if (action === 'login') {
    const rec = await usersStore.get(email, { type: 'json' });
    if (!rec || !verifyPassword(password, rec.passwordHash)) {
      return jsonRes({ error: 'Invalid email or password.' }, 401);
    }
    const token = await signSession({ id: rec.id, email: rec.email });
    setSessionCookie(context, token);
    return jsonRes({
      ok: true,
      user: { id: rec.id, name: rec.name, email: rec.email, college: rec.college, track: rec.track, createdAt: rec.createdAt }
    });
  }

  return jsonRes({ error: 'Unknown action' }, 400);
};

export const config = { path: '/api/auth' };
