import { getStore } from '@netlify/blobs';
import { jsonRes } from './_lib/session.mjs';

export default async (req) => {
  if (req.method !== 'GET') return jsonRes({ error: 'Method not allowed' }, 405);

  const url = new URL(req.url);
  const trackFilter = url.searchParams.get('track') || 'all';

  const lbStore = getStore('sr-leaderboard');
  const { blobs } = await lbStore.list();

  const entries = (
    await Promise.all(
      blobs.slice(0, 200).map(async (b) => {
        try { return await lbStore.get(b.key, { type: 'json' }); } catch { return null; }
      })
    )
  ).filter(Boolean);

  const filtered = trackFilter === 'all' ? entries : entries.filter(e => e.track === trackFilter);
  filtered.sort((a, b) => (b.points || 0) - (a.points || 0) || (b.dsaSolved || 0) - (a.dsaSolved || 0));

  const totalLearners = entries.length;
  const totalDsaSolved = entries.reduce((sum, e) => sum + (e.dsaSolved || 0), 0);
  const avgReadiness = totalLearners
    ? Math.round(entries.reduce((sum, e) => sum + (e.readinessPct || 0), 0) / totalLearners)
    : 0;

  return jsonRes(
    {
      ok: true,
      stats: { totalLearners, totalDsaSolved, avgReadiness },
      leaders: filtered.slice(0, 50)
    },
    200,
    { 'Cache-Control': 'public, max-age=15, stale-while-revalidate=30' }
  );
};

export const config = { path: '/api/leaderboard' };
