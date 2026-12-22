import fs from 'fs';
import path from 'path';

const root = process.cwd();
const htmlFiles = [];

function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (['downloads', 'FreeProjects', 'Javascript_free_Projects', 'node_modules', '.git', '.github', 'content', 'scripts'].includes(e.name)) continue;
      walk(full);
    } else if (e.name.endsWith('.html') && !e.name.startsWith('google') && e.name !== '404.html') {
      htmlFiles.push(full);
    }
  }
}
walk(root);

const brokenLinks = [], badJsonLd = [], badH1 = [], proIcons = [], noCanonical = [], noGA = [];

for (const f of htmlFiles) {
  const rel = path.relative(root, f);
  const c = fs.readFileSync(f, 'utf8');
  const h1s = (c.match(/<h1\b/gi) || []).length;
  if (h1s !== 1) badH1.push(`${rel}:${h1s}`);
  if (!/rel="canonical"/i.test(c)) noCanonical.push(rel);
  if (!/G-6FKLLHEF8E/.test(c)) noGA.push(rel);
  if (/fa-sparkles|fa-brackets-curly/.test(c)) proIcons.push(rel);

  for (const m of c.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)) {
    try { JSON.parse(m[1]); } catch (err) { badJsonLd.push(`${rel} -> ${err.message}`); }
  }

  for (const m of c.matchAll(/(?:href|src)="([^"]+)"/gi)) {
    let u = m[1].trim();
    if (!u || u.startsWith('http') || u.startsWith('#') || u.startsWith('mailto:') || u.startsWith('javascript:') || u.includes('${')) continue;
    u = u.split('#')[0].split('?')[0];
    if (!u) continue;
    const target = u.startsWith('/') ? path.join(root, u) : path.resolve(path.dirname(f), u);
    if (!fs.existsSync(target)) brokenLinks.push(`${rel} -> ${m[1]}`);
  }
}

console.log(`TOTAL_HTML=${htmlFiles.length}`);
console.log(`BROKEN_LINKS=${brokenLinks.length}`, brokenLinks);
console.log(`BAD_JSONLD=${badJsonLd.length}`, badJsonLd);
console.log(`BAD_H1=${badH1.length}`, badH1);
console.log(`NO_CANONICAL=${noCanonical.length}`, noCanonical);
console.log(`NO_GA=${noGA.length}`, noGA);
console.log(`PRO_ICONS=${proIcons.length}`, proIcons);

for (const slug of ['best-ai-prompts-coding-students-2026', 'free-ai-tools-for-students-developers-2026', 'rag-architecture-guide-2026', 'system-design-interview-playbook', 'mcp-server-tutorial-2026', 'top-react-interview-questions-2026']) {
  const txt = fs.readFileSync(path.join(root, 'blog', `${slug}.html`), 'utf8')
    .replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>|<[^>]+>/g, ' ');
  console.log(`WORDS ${slug} = ${txt.trim().split(/\s+/).length}`);
}
