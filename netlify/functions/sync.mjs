import { getStore } from '@netlify/blobs';
import { readSession, jsonRes } from './_lib/session.mjs';

export default async (req, context) => {
  const session = await readSession(context);
  if (!session) return jsonRes({ error: 'Unauthorized. Please sign in to sync.' }, 401);

  const progressStore = getStore('sr-progress');
  const usersStore = getStore('sr-users');
  const lbStore = getStore('sr-leaderboard');

  if (req.method === 'GET') {
    const saved = await progressStore.get(session.id, { type: 'json' });
    return jsonRes({ ok: true, data: saved || { workspace: null, dsa50: null } });
  }

  if (req.method !== 'POST') return jsonRes({ error: 'Method not allowed' }, 405);

  let body;
  try { body = await req.json(); } catch { return jsonRes({ error: 'Invalid JSON' }, 400); }

  const workspace = body.workspace && typeof body.workspace === 'object' ? body.workspace : {};
  const dsa50 = body.dsa50 && typeof body.dsa50 === 'object' ? body.dsa50 : {};

  const existing = (await progressStore.get(session.id, { type: 'json' })) || {};
  const merged = {
    workspace: {
      track: ['ai', 'sde', 'mern'].includes(workspace.track) ? workspace.track : (existing.workspace?.track || 'ai'),
      done: { ...(existing.workspace?.done || {}), ...(workspace.done || {}) },
      quizAnswered: { ...(existing.workspace?.quizAnswered || {}), ...(workspace.quizAnswered || {}) },
      quizScore: Math.max(Number(existing.workspace?.quizScore || 0), Number(workspace.quizScore || 0)),
      streak: Math.max(Number(existing.workspace?.streak || 1), Number(workspace.streak || 1)),
      lastDay: workspace.lastDay || new Date().toISOString().slice(0, 10)
    },
    dsa50: {
      solved: { ...(existing.dsa50?.solved || {}), ...(dsa50.solved || {}) },
      starred: { ...(existing.dsa50?.starred || {}), ...(dsa50.starred || {}) }
    },
    updatedAt: new Date().toISOString()
  };

  // Allow explicit unchecks when client passes exact replace flag
  if (body.replace === true) {
    merged.workspace.done = workspace.done || {};
    merged.dsa50.solved = dsa50.solved || {};
    merged.dsa50.starred = dsa50.starred || {};
  }

  await progressStore.setJSON(session.id, merged);

  // Update public leaderboard record (no email/secrets stored)
  const userRec = await usersStore.get(session.email, { type: 'json' });
  if (userRec) {
    const dsaSolved = Object.values(merged.dsa50.solved || {}).filter(Boolean).length;
    const wsDone = Object.values(merged.workspace.done || {}).filter(Boolean).length;
    const quizScore = Math.min(12, Object.keys(merged.workspace.quizAnswered || {}).length);
    const readinessPct = Math.min(100, Math.round((Math.min(12, wsDone) / 12) * 80) + Math.min(20, quizScore * 4));
    const streak = Math.min(365, Number(merged.workspace.streak || 1));
    const points = dsaSolved * 15 + readinessPct * 5 + quizScore * 20 + streak * 10;

    await lbStore.setJSON(userRec.id, {
      id: userRec.id,
      name: userRec.name,
      college: userRec.college,
      track: merged.workspace.track,
      readinessPct,
      dsaSolved,
      quizScore,
      streak,
      points,
      updatedAt: merged.updatedAt
    });
  }

  return jsonRes({ ok: true, data: merged });
};

export const config = { path: '/api/sync' };
