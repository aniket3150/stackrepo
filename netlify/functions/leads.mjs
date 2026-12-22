import crypto from 'crypto';
import { getStore } from '@netlify/blobs';
import { jsonRes } from './_lib/session.mjs';

const clean = (v, max = 500) => String(v || '').trim().slice(0, max);

export async function forwardLeadToSheet(row) {
  const envUrl = typeof Netlify !== 'undefined' ? Netlify.env.get('GOOGLE_SHEET_WEBHOOK_URL') : process.env.GOOGLE_SHEET_WEBHOOK_URL;
  const webhook = envUrl || 'https://script.google.com/macros/s/AKfycbwzwxR2Vv_LauWythk-9C6XM-oRS0GaK_yUngxIsYCn2HrmY0crb5vv0tQFGhT95U91/exec';
  try {
    const params = new URLSearchParams(row);
    const res = await fetch(webhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
      redirect: 'follow'
    });
    return res.ok;
  } catch {
    return false;
  }
}

export default async (req, context) => {
  if (req.method !== 'POST') return jsonRes({ error: 'Method not allowed' }, 405);

  let data = {};
  const ct = req.headers.get('content-type') || '';
  try {
    if (ct.includes('application/json')) {
      data = await req.json();
    } else {
      const fd = await req.formData();
      for (const [k, v] of fd.entries()) data[k] = String(v);
    }
  } catch {
    return jsonRes({ error: 'Invalid payload' }, 400);
  }

  const d = new Date();
  const row = {
    Name: clean(data.Name || data.name || 'Visitor', 80),
    Phone: clean(data.Phone || data.phone || '-', 40) || '-',
    Email: clean(data.Email || data.email || '-', 120),
    Subject: clean(data.Subject || data.FormType || 'Website Inquiry', 120),
    Message: clean(data.Message || data.Idea || data.Track || '-', 1000),
    Date: clean(data.Date, 30) || `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`,
    NotifyEmail: 'stackrepo@gmail.com'
  };

  if (!row.Email || row.Email === '-') return jsonRes({ error: 'Email is required' }, 400);

  // 1. Always persist safely in Netlify Blobs (zero lost leads even if Google Apps Script fails)
  const leadsStore = getStore('sr-leads');
  const id = `${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
  await leadsStore.setJSON(id, { id, ...row, createdAt: d.toISOString(), sheetSynced: false });

  // 2. Forward to Google Sheet webhook asynchronously
  const syncTask = async () => {
    const ok = await forwardLeadToSheet(row);
    if (ok) {
      await leadsStore.setJSON(id, { id, ...row, createdAt: d.toISOString(), sheetSynced: true });
    }
  };
  if (typeof context.waitUntil === 'function') context.waitUntil(syncTask());
  else await syncTask();

  return jsonRes({ ok: true, id, saved: true }, 201);
};

export const config = { path: '/api/leads' };
