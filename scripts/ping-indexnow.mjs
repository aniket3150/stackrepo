/**
 * StackRepo Automated IndexNow Instant Search Engine Submitter
 * Instantly notifies Bing, ChatGPT Search, DuckDuckGo, Yandex & Seznam
 * whenever StackRepo publishes or updates pages — 100% free & zero API key needed.
 */
import fs from 'fs';
import path from 'path';

const HOST = 'stackrepo.netlify.app';
const KEY = 'stackrepo-indexnow-2026';
const KEY_LOC = `https://${HOST}/${KEY}.txt`;

const sitemapPath = path.join(process.cwd(), 'sitemap.xml');
const xml = fs.readFileSync(sitemapPath, 'utf8');
const urls = [...xml.matchAll(/<loc>(https:\/\/[^<]+)<\/loc>/g)].map(m => m[1]);

const payload = {
  host: HOST,
  key: KEY,
  keyLocation: KEY_LOC,
  urlList: urls.slice(0, 1000)
};

async function main() {
  console.log(`Submitting ${payload.urlList.length} URLs to IndexNow...`);
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload)
  });
  console.log(`IndexNow response: HTTP ${res.status} ${res.statusText}`);
  if (!res.ok && res.status !== 202) {
    const txt = await res.text().catch(() => '');
    console.warn('IndexNow warning body:', txt.slice(0, 200));
  }
}

main().catch(err => {
  console.warn('IndexNow ping skipped:', err.message);
});
