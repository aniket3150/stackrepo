/**
 * StackRepo Rich-Content SEO Site Generator (v7.0)
 * Run: node scripts/build-site.mjs
 *
 * Features:
 * - Cohesive Futuristic Obsidian Glass UI across Cheatsheets & Blog Guides
 * - Deep Analysis blocks, Comparison Tables (Featured Snippets), Multi-Code/Prompt cards
 * - Reading progress bar, Auto Table of Contents, Next/Prev navigation, Contextual Tool CTAs
 * - Full JSON-LD: TechArticle (wordCount, dateModified), BreadcrumbList, FAQPage
 * - Auto-regenerates sitemap.xml with all public URLs
 */
import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const SITE_URL = 'https://stackrepo.netlify.app';
const GA_ID = 'G-6FKLLHEF8E';
const TODAY = new Date().toISOString().slice(0, 10);

const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const SHARED_CSS = `
  :root{--bg:#030712;--surface:rgba(15,23,42,.72);--card:#0b1224;--border:rgba(148,163,184,.15);--cyan:#22d3ee;--blue:#3b82f6;--violet:#8b5cf6;--emerald:#10b981;--ink:#f8fafc;--muted:#94a3b8;--grad:linear-gradient(135deg,#22d3ee 0%,#3b82f6 52%,#8b5cf6 100%);--font-d:'Space Grotesk',system-ui,sans-serif;--font-b:'Inter',system-ui,sans-serif;--font-m:'JetBrains Mono',ui-monospace,monospace}
  *{box-sizing:border-box;margin:0;padding:0}
  html{scroll-behavior:smooth;background:var(--bg);color-scheme:dark}
  body{font-family:var(--font-b);background:radial-gradient(ellipse 80% 50% at 50% -10%,rgba(56,189,248,.13),transparent 65%),var(--bg);color:var(--ink);line-height:1.7;-webkit-font-smoothing:antialiased;overflow-x:hidden}
  a{color:inherit;text-decoration:none}
  code,pre{font-family:var(--font-m)}
  .read-bar{position:fixed;top:0;left:0;height:3px;width:0;background:var(--grad);z-index:2000;transition:width .08s linear}
  .navbar{position:fixed;top:12px;left:50%;transform:translateX(-50%);width:min(1140px,calc(100% - 24px));height:60px;padding:0 18px;display:flex;align-items:center;justify-content:space-between;gap:14px;z-index:1000;border-radius:15px;background:rgba(7,13,27,.84);backdrop-filter:blur(16px);border:1px solid var(--border);box-shadow:0 12px 36px rgba(0,0,0,.45)}
  .brand{display:inline-flex;align-items:center;gap:9px;font-family:var(--font-d);font-weight:700;font-size:1.08rem}
  .brand-mark{width:30px;height:30px;border-radius:8px;background:var(--grad);display:inline-flex;align-items:center;justify-content:center;color:#030712;font-size:.9rem}
  .brand .accent{background:linear-gradient(110deg,#38bdf8,#a78bfa);-webkit-background-clip:text;background-clip:text;color:transparent}
  .nav-links{display:flex;align-items:center;gap:4px;list-style:none}
  .nav-links a{padding:7px 12px;border-radius:8px;font-size:.86rem;font-weight:500;color:#cbd5e1;transition:.16s ease}
  .nav-links a:hover{color:#fff;background:rgba(255,255,255,.07)}
  .nav-right{display:flex;align-items:center;gap:8px}
  .mobile-menu-btn{display:none;width:36px;height:36px;border-radius:9px;border:1px solid var(--border);background:rgba(255,255,255,.05);color:#f8fafc;align-items:center;justify-content:center;cursor:pointer}
  .sr-cmd-trigger{display:inline-flex!important;align-items:center;gap:7px;padding:6px 11px!important;border-radius:9px!important;background:rgba(255,255,255,.05)!important;border:1px solid rgba(148,163,184,.22)!important;color:#e2e8f0!important;font-size:.78rem!important;font-weight:600!important;cursor:pointer}
  .sr-cmd-trigger:hover{border-color:var(--cyan)!important;color:#fff!important}
  .sr-cmd-kbd{background:#030712!important;color:#94a3b8!important;border:1px solid var(--border);padding:1px 5px!important;border-radius:5px!important;font-size:.66rem!important}
  .site-footer{margin-top:64px;background:#02050d;border-top:1px solid var(--border);padding:46px 24px 28px}
  .f-wrap{max-width:1120px;margin:0 auto}
  .f-grid{display:grid;grid-template-columns:1.3fr 1fr 1fr 1fr;gap:24px}
  .f-grid h4{font-family:var(--font-d);font-size:.92rem;color:#f8fafc;margin-bottom:10px}
  .f-grid ul{list-style:none;display:grid;gap:8px}
  .f-grid a{font-size:.86rem;color:var(--muted)}
  .f-grid a:hover{color:var(--cyan)}
  .f-bot{margin-top:28px;padding-top:16px;border-top:1px solid var(--border);display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;font-size:.8rem;color:#64748b}
  @media(max-width:780px){
    .nav-links{display:none;position:absolute;top:68px;left:0;right:0;flex-direction:column;align-items:stretch;padding:12px;border-radius:14px;background:rgba(7,13,27,.97);border:1px solid var(--border)}
    .nav-links.open{display:flex}
    .mobile-menu-btn{display:inline-flex}
    .f-grid{grid-template-columns:1fr 1fr}
  }
  @media(max-width:520px){.f-grid{grid-template-columns:1fr}}
`;

function renderNav(prefix) {
  return `<div class="read-bar" id="readBar"></div>
<header class="navbar">
  <a class="brand" href="${prefix}index.html"><span class="brand-mark"><i class="fa-solid fa-bolt"></i></span><span>STACK<span class="accent">.REPO</span></span></a>
  <ul class="nav-links" id="navLinks">
    <li><a href="${prefix}index.html#explore">AI &amp; Guides</a></li>
    <li><a href="${prefix}tools.html">Free Tools</a></li>
    <li><a href="${prefix}index.html#vaults">Cheatsheets</a></li>
    <li><a href="${prefix}index.html#roadmaps">Roadmaps</a></li>
    <li><a href="${prefix}free-projects.html">Projects</a></li>
    <li><a href="${prefix}blog.html">All Articles</a></li>
  </ul>
  <div class="nav-right">
    <div class="nav-actions"></div>
    <button class="mobile-menu-btn" id="menuToggle" aria-label="Toggle Menu"><i class="fa-solid fa-bars"></i></button>
  </div>
</header>`;
}

function renderFooter(prefix) {
  return `<footer class="site-footer"><div class="f-wrap"><div class="f-grid">
    <div><a class="brand" href="${prefix}index.html" style="margin-bottom:10px;display:inline-flex"><span class="brand-mark"><i class="fa-solid fa-bolt"></i></span><span>STACK<span class="accent">.REPO</span></span></a><p style="color:#94a3b8;font-size:.86rem;line-height:1.6">High-depth AI prompts, 20 coding cheatsheets, 4 free browser dev tools, and 10 interactive roadmaps.</p></div>
    <div><h4>Top AI Guides</h4><ul>
      <li><a href="${prefix}blog/best-ai-prompts-coding-students-2026.html">50 Best AI Prompts (2026)</a></li>
      <li><a href="${prefix}blog/free-ai-tools-for-students-developers-2026.html">25 Free AI Tools (2026)</a></li>
      <li><a href="${prefix}blog/rag-architecture-guide-2026.html">RAG Architecture Playbook</a></li>
      <li><a href="${prefix}blog/mcp-server-tutorial-2026.html">MCP Server Tutorial</a></li>
    </ul></div>
    <div><h4>Top Cheatsheets</h4><ul>
      <li><a href="${prefix}Cheatsheets/prompt-engineering-vault.html">Prompt Engineering</a></li>
      <li><a href="${prefix}Cheatsheets/ai-llm-vault.html">AI &amp; LLM Vault</a></li>
      <li><a href="${prefix}Cheatsheets/dsa-vault.html">DSA Patterns</a></li>
      <li><a href="${prefix}Cheatsheets/system-design-vault.html">System Design</a></li>
    </ul></div>
    <div><h4>Free Live Tools</h4><ul>
      <li><a href="${prefix}tools/ai-prompt-builder.html">AI Prompt Builder</a></li>
      <li><a href="${prefix}tools/resume-ats-checker.html">ATS Resume Checker</a></li>
      <li><a href="${prefix}tools/json-formatter.html">JSON &rarr; TypeScript</a></li>
      <li><a href="${prefix}tools/jwt-decoder.html">JWT Decoder</a></li>
    </ul></div>
  </div><div class="f-bot"><span>&copy; 2026 STACK.REPO &bull; Built for Developers &amp; AI Engineers.</span><div><a href="${prefix}sitemap.xml" style="margin-right:14px">Sitemap</a><a href="${prefix}robots.txt">Robots</a></div></div></div></footer>`;
}

const GA_BLOCK = `<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');</script>`;

const COMMON_SCRIPT = `<script>
(function(){
  const t=document.getElementById('menuToggle'),l=document.getElementById('navLinks');
  if(t&&l){t.addEventListener('click',()=>l.classList.toggle('open'));l.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>l.classList.remove('open')));}
  const bar=document.getElementById('readBar');
  if(bar){window.addEventListener('scroll',()=>{const h=document.documentElement.scrollHeight-window.innerHeight;bar.style.width=(h>0?(window.scrollY/h)*100:0)+'%';},{passive:true});}
})();
function copyBlock(btn){
  const box=btn.closest('.code-box,.snippet-card,.prompt-item');
  const el=box&&box.querySelector('code,pre,.prompt-body');
  if(!el)return;
  navigator.clipboard.writeText(el.innerText).then(()=>{
    const old=btn.innerHTML;btn.innerHTML='<i class="fa-solid fa-check"></i> Copied';btn.classList.add('ok');
    setTimeout(()=>{btn.innerHTML=old;btn.classList.remove('ok');},1500);
  });
}
</script>`;

function buildCheatsheets() {
  const list = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'cheatsheets-new.json'), 'utf8'));
  for (const cs of list) {
    const url = `${SITE_URL}/Cheatsheets/${cs.slug}.html`;
    const cards = cs.snippets.map((sn, idx) => `
      <article class="snippet-card" data-search="${esc((sn.title + ' ' + sn.desc + ' ' + sn.code).toLowerCase())}">
        <div class="snippet-head">
          <h3><span class="n">#${String(idx + 1).padStart(2, '0')}</span> ${esc(sn.title)}</h3>
          <button type="button" class="copy-btn" onclick="copyBlock(this)"><i class="fa-regular fa-copy"></i> Copy</button>
        </div>
        <p class="snippet-desc">${esc(sn.desc)}</p>
        <pre><code>${esc(sn.code)}</code></pre>
      </article>`).join('\n');

    const faqs = cs.faqs || [
      { q: `How do I use this ${cs.name} cheatsheet for interviews and real projects?`, a: `Use the instant filter bar to locate patterns, copy snippets directly into your editor, and review edge cases before technical rounds.` },
      { q: `Is this ${cs.name} cheatsheet updated for 2026?`, a: `Yes — all patterns reflect modern 2026 production best practices and are maintained continuously on StackRepo.` }
    ];
    const faqHtml = `<section class="faq-box"><h2>${esc(cs.name)} Frequently Asked Questions</h2>${faqs.map(f => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</section>`;
    const faqSchema = `,{"@type":"FAQPage","mainEntity":${JSON.stringify(faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })))}}`;

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(cs.title)}</title>
  <meta name="description" content="${esc(cs.description)}">
  <meta name="keywords" content="${esc(cs.keywords)}">
  <meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="StackRepo">
  <meta property="og:title" content="${esc(cs.title)}">
  <meta property="og:description" content="${esc(cs.description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${SITE_URL}/images/project-1-1.png">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@600;700&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
  <link rel="icon" type="image/png" href="../images/fevicon.png">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
  <style>
    ${SHARED_CSS}
    .v-shell{max-width:1160px;margin:0 auto;padding:110px 20px 40px}
    .v-hero{text-align:center;margin-bottom:26px}
    .v-chip{display:inline-flex;align-items:center;gap:8px;padding:6px 14px;border-radius:999px;background:rgba(34,211,238,.1);border:1px solid rgba(34,211,238,.3);color:#67e8f9;font-size:.76rem;font-weight:700;margin-bottom:14px}
    .v-hero h1{font-family:var(--font-d);font-size:clamp(2rem,4.2vw,3.1rem);margin-bottom:10px}
    .v-hero p{max-width:700px;margin:0 auto;color:var(--muted)}
    .v-tools{display:flex;gap:12px;align-items:center;margin:22px 0 18px}
    .v-tools input{flex:1;padding:13px 16px;border-radius:12px;border:1px solid var(--border);background:rgba(15,23,42,.85);color:#f8fafc;font-size:.94rem;outline:none}
    .v-tools input:focus{border-color:var(--cyan)}
    .v-count{font-family:var(--font-m);font-size:.8rem;color:#67e8f9;white-space:nowrap}
    .v-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(330px,1fr));gap:16px}
    .snippet-card{background:var(--surface);border:1px solid var(--border);border-radius:16px;padding:18px;display:flex;flex-direction:column;transition:.2s ease}
    .snippet-card:hover{border-color:rgba(56,189,248,.45);transform:translateY(-2px)}
    .snippet-head{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px}
    .snippet-head h3{font-family:var(--font-d);font-size:1.02rem;color:#f8fafc}
    .n{color:var(--cyan);font-family:var(--font-m);margin-right:6px}
    .snippet-desc{font-size:.88rem;color:var(--muted);margin-bottom:12px;line-height:1.55}
    .snippet-card pre{margin:auto 0 0;padding:13px;border-radius:11px;background:#030712;border:1px solid rgba(148,163,184,.15);color:#e2e8f0;overflow:auto;font-size:.8rem;line-height:1.55}
    .copy-btn{border:1px solid rgba(148,163,184,.25);background:rgba(255,255,255,.05);color:#e2e8f0;border-radius:8px;padding:5px 10px;font-size:.74rem;font-weight:700;cursor:pointer;white-space:nowrap}
    .copy-btn:hover{border-color:var(--cyan);color:#fff}
    .copy-btn.ok{background:#059669;border-color:#10b981;color:#fff}
    .faq-box,.rel-box{margin-top:28px;background:var(--surface);border:1px solid var(--border);border-radius:16px;padding:22px}
    .faq-box h2,.rel-box h2{font-family:var(--font-d);font-size:1.25rem;margin-bottom:12px}
    .faq-box details{border-top:1px solid var(--border);padding:12px 0}
    .faq-box details:first-of-type{border-top:0}
    .faq-box summary{font-weight:600;cursor:pointer;color:#f1f5f9}
    .faq-box p{color:var(--muted);margin-top:8px;font-size:.92rem}
    .rel-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px}
    .rel-grid a{padding:10px 14px;border-radius:10px;background:rgba(3,7,18,.65);border:1px solid var(--border);color:#7dd3fc;font-weight:600;font-size:.88rem}
    .rel-grid a:hover{border-color:var(--cyan);color:#fff}
  </style>
  <script type="application/ld+json">
  {"@context":"https://schema.org","@graph":[
    {"@type":"TechArticle","headline":"${esc(cs.name)} Cheatsheet","description":"${esc(cs.description)}","dateModified":"${TODAY}","author":{"@type":"Organization","name":"StackRepo"},"publisher":{"@type":"Organization","name":"StackRepo","url":"${SITE_URL}"},"url":"${url}"},
    {"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":"${SITE_URL}/"},{"@type":"ListItem","position":2,"name":"Cheatsheets","item":"${SITE_URL}/#vaults"},{"@type":"ListItem","position":3,"name":"${esc(cs.name)} Cheatsheet","item":"${url}"}]}${faqSchema}
  ]}
  </script>
  ${GA_BLOCK}
</head>
<body>
${renderNav('../')}
<main class="v-shell">
  <header class="v-hero">
    <span class="v-chip"><i class="${cs.icon}"></i> STACK.REPO CHEATSHEET &bull; UPDATED 2026</span>
    <h1>${esc(cs.name)} Cheatsheet</h1>
    <p>${esc(cs.subtitle)}</p>
  </header>
  <div class="v-tools">
    <input type="search" id="vaultFilter" placeholder="Instant filter ${esc(cs.name)} snippets (type any keyword)..." oninput="filterVault()">
    <span class="v-count" id="vCount">${cs.snippets.length} / ${cs.snippets.length} shown</span>
  </div>
  <section class="v-grid" id="vaultGrid">${cards}</section>
  ${faqHtml}
  <section class="rel-box">
    <h2>Continue Mastering on StackRepo</h2>
    <div class="rel-grid">
      <a href="ai-llm-vault.html">AI &amp; LLM Engineering Vault &rarr;</a>
      <a href="prompt-engineering-vault.html">Prompt Engineering Vault &rarr;</a>
      <a href="dsa-vault.html">DSA Interview Patterns &rarr;</a>
      <a href="../tools/ai-prompt-builder.html">Live AI Prompt Builder &rarr;</a>
      <a href="../Roadmap/mern.html">MERN Stack Roadmap &rarr;</a>
      <a href="../blog.html">All 17 Engineering Guides &rarr;</a>
    </div>
  </section>
</main>
${renderFooter('../')}
${COMMON_SCRIPT}
<script>
function filterVault(){
  const q=(document.getElementById('vaultFilter').value||'').toLowerCase().trim();
  const cards=document.querySelectorAll('#vaultGrid .snippet-card');
  let shown=0;
  cards.forEach(c=>{const ok=!q||c.dataset.search.includes(q);c.style.display=ok?'flex':'none';if(ok)shown++;});
  document.getElementById('vCount').textContent=shown+' / '+cards.length+' shown';
}
</script>
<script src="../javascript/global-search.js?v=7" defer></script>
</body>
</html>`;
    fs.writeFileSync(path.join(ROOT, 'Cheatsheets', `${cs.slug}.html`), html, 'utf8');
  }
  return list;
}

function renderSection(sec, idx) {
  let inner = '';
  if (sec.body) inner += `<p>${esc(sec.body)}</p>`;
  if (sec.analysis) inner += `<div class="analysis-box"><strong><i class="fa-solid fa-microscope"></i> Deep Engineering Analysis</strong><p>${esc(sec.analysis)}</p></div>`;
  if (sec.table && sec.table.headers && sec.table.rows) {
    inner += `<div class="tbl-wrap"><table class="seo-tbl"><thead><tr>${sec.table.headers.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${sec.table.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  if (sec.prompts && sec.prompts.length) {
    inner += `<div class="prompt-grid">${sec.prompts.map((p, i) => `
      <div class="prompt-item">
        <div class="prompt-top">
          <span class="prompt-title"><span class="p-num">${esc(p.num || String(i + 1))}</span> ${esc(p.title)}</span>
          <button type="button" class="copy-btn" onclick="copyBlock(this)"><i class="fa-regular fa-copy"></i> Copy</button>
        </div>
        <div class="prompt-body">${esc(p.prompt)}</div>
        ${p.why ? `<div class="prompt-why"><strong>Why it works:</strong> ${esc(p.why)}</div>` : ''}
      </div>`).join('')}</div>`;
  }
  if (sec.code) {
    inner += `<div class="code-box"><div class="code-head"><span>${esc(sec.codeLabel || 'Production Code')}</span><button type="button" class="copy-btn" onclick="copyBlock(this)"><i class="fa-regular fa-copy"></i> Copy</button></div><pre><code>${esc(sec.code)}</code></pre></div>`;
  }
  if (sec.mistakes && sec.mistakes.length) {
    inner += `<div class="mistake-box"><strong><i class="fa-solid fa-triangle-exclamation"></i> Common Mistakes to Avoid</strong><ul>${sec.mistakes.map(m => `<li>${esc(m)}</li>`).join('')}</ul></div>`;
  }
  return `<section class="art-sec" id="sec-${idx + 1}"><h2>${esc(sec.heading)}</h2>${inner}</section>`;
}

function buildBlogPages() {
  const blogDir = path.join(ROOT, 'blog');
  if (!fs.existsSync(blogDir)) fs.mkdirSync(blogDir, { recursive: true });
  const articles = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'blog-articles.json'), 'utf8'));

  articles.forEach((a, idx) => {
    const url = `${SITE_URL}/blog/${a.slug}.html`;
    const prev = idx > 0 ? articles[idx - 1] : null;
    const next = idx < articles.length - 1 ? articles[idx + 1] : null;

    const tocHtml = a.sections.map((s, i) => `<a href="#sec-${i + 1}">${esc(s.heading)}</a>`).join('');
    const takeawaysHtml = (a.takeaways && a.takeaways.length)
      ? `<div class="takeaways"><strong><i class="fa-solid fa-bolt"></i> Executive Summary &amp; Key Takeaways</strong><ul>${a.takeaways.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>`
      : '';
    const bodyHtml = a.sections.map((s, i) => renderSection(s, i)).join('\n');
    const faqHtml = (a.faqs && a.faqs.length)
      ? `<section class="faq-box" id="faq"><h2>Frequently Asked Questions</h2>${a.faqs.map(f => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</section>`
      : '';
    const faqSchema = (a.faqs && a.faqs.length)
      ? `,{"@type":"FAQPage","mainEntity":${JSON.stringify(a.faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })))}}`
      : '';
    const relHtml = (a.related || []).map(r => `<a class="rel-pill" href="${r.href}">${esc(r.label)} &rarr;</a>`).join('');
    const wordCount = JSON.stringify(a).split(/\s+/).length;

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(a.title)} | STACK.REPO</title>
  <meta name="description" content="${esc(a.description)}">
  <meta name="keywords" content="${esc(a.keywords)}">
  <meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="StackRepo">
  <meta property="og:title" content="${esc(a.title)}">
  <meta property="og:description" content="${esc(a.description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${SITE_URL}/images/project-1-1.png">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(a.title)}">
  <meta name="twitter:description" content="${esc(a.description)}">
  <link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@600;700&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
  <link rel="icon" type="image/png" href="../images/fevicon.png">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
  <style>
    ${SHARED_CSS}
    .art-wrap{max-width:920px;margin:0 auto;padding:106px 20px 40px}
    .crumb{font-size:.84rem;color:var(--muted);margin-bottom:14px}
    .crumb a{color:var(--cyan);font-weight:600}
    .art-card{background:var(--surface);border:1px solid var(--border);border-radius:20px;padding:36px;box-shadow:0 24px 60px rgba(0,0,0,.45)}
    .art-meta{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:14px;font-size:.82rem;color:var(--muted)}
    .art-tag{background:rgba(139,92,246,.2);color:#c4b5fd;border:1px solid rgba(139,92,246,.35);padding:4px 11px;border-radius:999px;font-weight:700}
    .art-card h1{font-family:var(--font-d);font-size:clamp(1.75rem,3.4vw,2.55rem);line-height:1.18;margin-bottom:16px;color:#f8fafc}
    .art-intro{font-size:1.05rem;line-height:1.75;color:#cbd5e1;margin-bottom:24px;padding-bottom:20px;border-bottom:1px solid var(--border)}
    .takeaways{background:linear-gradient(135deg,rgba(6,182,212,.12),rgba(59,130,246,.1));border:1px solid rgba(56,189,248,.3);border-radius:14px;padding:20px 22px;margin-bottom:24px}
    .takeaways strong{color:#67e8f9;display:block;margin-bottom:10px;font-size:.95rem}
    .takeaways ul{margin-left:18px;color:#e2e8f0;display:grid;gap:6px;font-size:.94rem}
    .art-toc{background:rgba(3,7,18,.65);border:1px solid var(--border);border-radius:14px;padding:16px 18px;margin-bottom:28px}
    .art-toc-title{font-family:var(--font-m);font-size:.74rem;text-transform:uppercase;letter-spacing:.08em;color:var(--cyan);margin-bottom:10px;display:block}
    .art-toc-links{display:flex;flex-wrap:wrap;gap:8px}
    .art-toc-links a{font-size:.82rem;background:rgba(15,23,42,.9);color:#cbd5e1;padding:6px 11px;border-radius:8px;border:1px solid var(--border);font-weight:600}
    .art-toc-links a:hover{border-color:var(--cyan);color:#fff}
    .art-sec{margin-bottom:34px;scroll-margin-top:90px}
    .art-sec h2{font-family:var(--font-d);font-size:1.42rem;color:#f8fafc;margin-bottom:12px;padding-bottom:8px;border-bottom:1px solid rgba(148,163,184,.12)}
    .art-sec p{color:#cbd5e1;margin-bottom:14px;font-size:.98rem}
    .analysis-box{background:rgba(139,92,246,.1);border-left:3px solid var(--violet);border-radius:0 12px 12px 0;padding:16px 18px;margin:16px 0}
    .analysis-box strong{color:#c4b5fd;display:block;margin-bottom:6px;font-size:.9rem}
    .analysis-box p{margin:0;color:#e2e8f0;font-size:.93rem}
    .mistake-box{background:rgba(245,158,11,.08);border:1px solid rgba(245,158,11,.3);border-radius:12px;padding:16px 18px;margin:16px 0}
    .mistake-box strong{color:#fcd34d;display:block;margin-bottom:8px;font-size:.9rem}
    .mistake-box ul{margin-left:18px;color:#fde68a;font-size:.9rem;display:grid;gap:6px}
    .tbl-wrap{overflow-x:auto;margin:18px 0;border-radius:12px;border:1px solid var(--border)}
    .seo-tbl{width:100%;border-collapse:collapse;font-size:.88rem;background:#070d1b}
    .seo-tbl th{text-align:left;padding:12px 14px;background:rgba(34,211,238,.12);color:#67e8f9;font-weight:700;border-bottom:1px solid var(--border)}
    .seo-tbl td{padding:11px 14px;border-bottom:1px solid rgba(148,163,184,.1);color:#e2e8f0;vertical-align:top}
    .seo-tbl tr:last-child td{border-bottom:0}
    .prompt-grid{display:grid;gap:12px;margin:16px 0}
    .prompt-item{background:#050b18;border:1px solid var(--border);border-radius:13px;padding:15px 16px}
    .prompt-top{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px}
    .prompt-title{font-family:var(--font-d);font-weight:700;font-size:.96rem;color:#f8fafc}
    .p-num{color:var(--cyan);font-family:var(--font-m);margin-right:6px}
    .prompt-body{font-family:var(--font-m);font-size:.82rem;color:#e2e8f0;background:rgba(15,23,42,.8);border:1px solid rgba(148,163,184,.14);border-radius:9px;padding:12px;white-space:pre-wrap;line-height:1.58}
    .prompt-why{margin-top:8px;font-size:.84rem;color:#94a3b8}
    .prompt-why strong{color:#34d399}
    .code-box{border-radius:13px;overflow:hidden;border:1px solid rgba(148,163,184,.18);background:#030712;margin:16px 0}
    .code-head{display:flex;justify-content:space-between;align-items:center;padding:9px 14px;background:#0f172a;color:#94a3b8;font-size:.78rem;font-weight:700;font-family:var(--font-m)}
    .code-box pre{margin:0;padding:16px;overflow:auto;color:#e2e8f0;font-size:.84rem;line-height:1.6}
    .copy-btn{border:1px solid rgba(148,163,184,.28);background:rgba(255,255,255,.05);color:#e2e8f0;padding:4px 10px;border-radius:7px;cursor:pointer;font-size:.74rem;font-weight:700}
    .copy-btn:hover{border-color:var(--cyan);color:#fff}
    .copy-btn.ok{background:#059669;border-color:#10b981;color:#fff}
    .tool-cta{margin:28px 0;padding:22px;border-radius:16px;background:linear-gradient(135deg,rgba(6,182,212,.16),rgba(139,92,246,.16));border:1px solid rgba(56,189,248,.35);display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:14px}
    .tool-cta h3{font-family:var(--font-d);font-size:1.12rem;margin-bottom:4px}
    .tool-cta p{margin:0;font-size:.88rem;color:#cbd5e1}
    .cta-btn{padding:10px 18px;border-radius:10px;background:var(--grad);color:#fff;font-weight:700;font-size:.88rem;white-space:nowrap}
    .faq-box{margin-top:28px;padding-top:22px;border-top:1px solid var(--border)}
    .faq-box h2{font-family:var(--font-d);font-size:1.32rem;margin-bottom:14px}
    .faq-box details{border:1px solid var(--border);border-radius:12px;padding:13px 16px;margin-bottom:10px;background:rgba(3,7,18,.6)}
    .faq-box summary{font-weight:700;color:#f8fafc;cursor:pointer}
    .faq-box p{margin:9px 0 0;color:#cbd5e1;font-size:.93rem}
    .art-related{margin-top:28px;padding-top:20px;border-top:1px solid var(--border)}
    .art-related h3{font-family:var(--font-d);font-size:1.05rem;margin-bottom:12px}
    .rel-row{display:flex;flex-wrap:wrap;gap:10px}
    .rel-pill{background:rgba(34,211,238,.1);color:#67e8f9;border:1px solid rgba(34,211,238,.28);padding:8px 14px;border-radius:10px;font-weight:600;font-size:.86rem}
    .rel-pill:hover{background:rgba(34,211,238,.2);color:#fff}
    .pager{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:24px}
    .pager a{padding:14px 16px;border-radius:13px;background:rgba(15,23,42,.7);border:1px solid var(--border);font-size:.86rem}
    .pager a:hover{border-color:var(--cyan)}
    .pager span{display:block;font-size:.72rem;color:var(--cyan);font-family:var(--font-m);margin-bottom:4px}
    @media(max-width:640px){.art-card{padding:20px}.pager{grid-template-columns:1fr}}
  </style>
  <script type="application/ld+json">
  {"@context":"https://schema.org","@graph":[
    {"@type":"TechArticle","headline":"${esc(a.title)}","description":"${esc(a.description)}","datePublished":"${a.date}","dateModified":"${TODAY}","wordCount":${wordCount},"image":"${SITE_URL}/images/project-1-1.png","author":{"@type":"Person","name":"Aniket Kumar"},"publisher":{"@type":"Organization","name":"StackRepo","url":"${SITE_URL}","logo":{"@type":"ImageObject","url":"${SITE_URL}/images/fevicon.png"}},"mainEntityOfPage":{"@type":"WebPage","@id":"${url}"}},
    {"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":"${SITE_URL}/"},{"@type":"ListItem","position":2,"name":"Engineering Guides","item":"${SITE_URL}/blog.html"},{"@type":"ListItem","position":3,"name":"${esc(a.title)}","item":"${url}"}]}${faqSchema}
  ]}
  </script>
  ${GA_BLOCK}
</head>
<body>
${renderNav('../')}
<main class="art-wrap">
  <div class="crumb"><a href="../index.html">Home</a> / <a href="../blog.html">Engineering Guides</a> / ${esc(a.tag)}</div>
  <article class="art-card">
    <div class="art-meta"><span class="art-tag">${esc(a.tag)}</span><span>Updated: ${TODAY}</span><span>&bull;</span><span>${esc(a.readTime)}</span><span>&bull;</span><span>By Aniket Kumar</span></div>
    <h1>${esc(a.title)}</h1>
    <p class="art-intro">${esc(a.intro)}</p>
    ${takeawaysHtml}
    <nav class="art-toc" aria-label="Table of Contents"><span class="art-toc-title">// Table of Contents</span><div class="art-toc-links">${tocHtml}${a.faqs?.length ? '<a href="#faq">FAQs</a>' : ''}</div></nav>
    ${bodyHtml}
    <div class="tool-cta">
      <div><h3>Try StackRepo's Free Interactive AI &amp; Dev Tools</h3><p>Test prompts with live token counting, check your ATS resume score, or format JSON to TypeScript — 100% free.</p></div>
      <a class="cta-btn" href="../tools.html">Open Free Tools &rarr;</a>
    </div>
    ${faqHtml}
    <div class="art-related"><h3>Related Deep-Dives &amp; Cheatsheets</h3><div class="rel-row">${relHtml}</div></div>
  </article>
  <nav class="pager" aria-label="Article Navigation">
    ${prev ? `<a href="${prev.slug}.html"><span>&larr; PREVIOUS GUIDE</span>${esc(prev.title)}</a>` : '<div></div>'}
    ${next ? `<a href="${next.slug}.html" style="text-align:right"><span>NEXT GUIDE &rarr;</span>${esc(next.title)}</a>` : '<div></div>'}
  </nav>
</main>
${renderFooter('../')}
${COMMON_SCRIPT}
<script src="../javascript/global-search.js?v=7" defer></script>
</body>
</html>`;
    fs.writeFileSync(path.join(blogDir, `${a.slug}.html`), html, 'utf8');
  });
  return articles;
}

function buildCompanyPages() {
  const file = path.join(ROOT, 'content', 'companies.json');
  if (!fs.existsSync(file)) return [];
  const dir = path.join(ROOT, 'placements');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const companies = JSON.parse(fs.readFileSync(file, 'utf8'));

  for (const co of companies) {
    const url = `${SITE_URL}/placements/${co.slug}.html`;
    const roundsHtml = co.rounds.map((r, i) => `
      <div class="round-card">
        <div class="round-num">0${i + 1}</div>
        <div class="round-body">
          <h3>${esc(r.name)}</h3>
          <div class="round-fmt"><i class="fa-solid fa-layer-group"></i> ${esc(r.format)}</div>
          <p>${esc(r.focus)}</p>
          <div class="round-tip"><strong><i class="fa-solid fa-lightbulb"></i> Insider Tip:</strong> ${esc(r.tip)}</div>
        </div>
      </div>`).join('\n');

    const qHtml = co.questions.map((item, i) => `
      <details class="qa-card" ${i === 0 ? 'open' : ''}>
        <summary><span class="qa-num">Q${i + 1}</span> ${esc(item.q)}</summary>
        <p>${esc(item.a)}</p>
      </details>`).join('\n');

    const tipsHtml = co.tierTips.map(t => `<li>${esc(t)}</li>`).join('');
    const faqHtml = co.faqs.map(f => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('');
    const faqSchema = `,{"@type":"FAQPage","mainEntity":${JSON.stringify(co.faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })))}}`;

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(co.title)} | STACK.REPO</title>
  <meta name="description" content="${esc(co.description)}">
  <meta name="keywords" content="${esc(co.keywords)}">
  <meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="StackRepo">
  <meta property="og:title" content="${esc(co.title)}">
  <meta property="og:description" content="${esc(co.description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${SITE_URL}/images/project-1-1.png">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@600;700&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
  <link rel="icon" type="image/png" href="../images/fevicon.png">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
  <style>
    ${SHARED_CSS}
    .p-wrap{max-width:960px;margin:0 auto;padding:106px 20px 56px}
    .crumb{font-size:.84rem;color:var(--muted);margin-bottom:14px}
    .crumb a{color:var(--cyan);font-weight:600}
    .p-hero{background:linear-gradient(135deg,rgba(6,182,212,.14),rgba(15,23,42,.9),rgba(139,92,246,.14));border:1px solid rgba(56,189,248,.3);border-radius:20px;padding:30px;margin-bottom:24px}
    .p-badge{display:inline-block;padding:4px 12px;border-radius:999px;background:rgba(139,92,246,.2);border:1px solid rgba(139,92,246,.35);color:#c4b5fd;font-size:.76rem;font-weight:700;margin-bottom:10px}
    .p-hero h1{font-family:var(--font-d);font-size:clamp(1.75rem,3.4vw,2.5rem);line-height:1.18;margin-bottom:12px}
    .p-hero p{color:#cbd5e1;font-size:.98rem;margin-bottom:20px}
    .snap-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
    .snap-box{background:rgba(3,7,18,.78);border:1px solid var(--border);border-radius:12px;padding:12px 14px}
    .snap-box span{display:block;font-size:.7rem;text-transform:uppercase;letter-spacing:.06em;color:#64748b;font-family:var(--font-m)}
    .snap-box strong{display:block;font-size:.9rem;color:#f8fafc;margin-top:4px}
    .p-sec{background:var(--surface);border:1px solid var(--border);border-radius:18px;padding:26px;margin-bottom:20px}
    .p-sec h2{font-family:var(--font-d);font-size:1.35rem;margin-bottom:16px;color:#f8fafc}
    .round-card{display:grid;grid-template-columns:48px 1fr;gap:14px;padding:16px;border-radius:14px;background:rgba(3,7,18,.68);border:1px solid var(--border);margin-bottom:12px}
    .round-num{width:44px;height:44px;border-radius:12px;background:var(--grad);color:#030712;font-family:var(--font-m);font-weight:800;display:flex;align-items:center;justify-content:center;font-size:1rem}
    .round-body h3{font-family:var(--font-d);font-size:1.06rem;margin-bottom:4px}
    .round-fmt{font-size:.8rem;color:#67e8f9;font-family:var(--font-m);margin-bottom:8px}
    .round-body p{color:#cbd5e1;font-size:.92rem;margin-bottom:10px}
    .round-tip{font-size:.86rem;color:#fde68a;background:rgba(245,158,11,.1);border-left:3px solid #f59e0b;padding:9px 12px;border-radius:0 8px 8px 0}
    .qa-card{border:1px solid var(--border);border-radius:12px;padding:14px 16px;margin-bottom:10px;background:rgba(3,7,18,.62)}
    .qa-card summary{cursor:pointer;font-weight:700;color:#f8fafc;font-size:.95rem}
    .qa-num{color:var(--cyan);font-family:var(--font-m);margin-right:8px}
    .qa-card p{margin:10px 0 0;color:#cbd5e1;font-size:.92rem;line-height:1.65}
    .tier-box{background:linear-gradient(135deg,rgba(16,185,129,.12),rgba(6,182,212,.08));border:1px solid rgba(16,185,129,.35);border-radius:16px;padding:22px;margin-bottom:20px}
    .tier-box h2{font-family:var(--font-d);font-size:1.25rem;color:#6ee7b7;margin-bottom:12px}
    .tier-box ul{margin-left:18px;color:#e2e8f0;display:grid;gap:8px;font-size:.94rem}
    .action-strip{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}
    .act-btn{padding:10px 16px;border-radius:10px;font-weight:700;font-size:.86rem;background:rgba(34,211,238,.12);border:1px solid rgba(34,211,238,.32);color:#7dd3fc}
    .act-btn.primary{background:var(--grad);border:0;color:#fff}
    .faq-box details{border-top:1px solid var(--border);padding:12px 0}
    .faq-box details:first-of-type{border-top:0}
    .faq-box summary{font-weight:700;cursor:pointer;color:#f8fafc}
    .faq-box p{color:#cbd5e1;margin-top:8px;font-size:.92rem}
    @media(max-width:760px){.snap-grid{grid-template-columns:1fr 1fr}.round-card{grid-template-columns:1fr}}
  </style>
  <script type="application/ld+json">
  {"@context":"https://schema.org","@graph":[
    {"@type":"TechArticle","headline":"${esc(co.title)}","description":"${esc(co.description)}","datePublished":"${TODAY}","dateModified":"${TODAY}","author":{"@type":"Person","name":"Aniket Kumar"},"publisher":{"@type":"Organization","name":"StackRepo","url":"${SITE_URL}"},"mainEntityOfPage":{"@type":"WebPage","@id":"${url}"}},
    {"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":"${SITE_URL}/"},{"@type":"ListItem","position":2,"name":"Placement Hub","item":"${SITE_URL}/placements.html"},{"@type":"ListItem","position":3,"name":"${esc(co.company)}","item":"${url}"}]}${faqSchema}
  ]}
  </script>
  ${GA_BLOCK}
</head>
<body>
${renderNav('../')}
<main class="p-wrap">
  <div class="crumb"><a href="../index.html">Home</a> / <a href="../placements.html">Tier-2 &amp; Tier-3 Placement Hub</a> / ${esc(co.company)}</div>
  <section class="p-hero">
    <span class="p-badge">${esc(co.category)} &bull; ${esc(co.badge)}</span>
    <h1>${esc(co.title)}</h1>
    <p>${esc(co.intro)}</p>
    <div class="snap-grid">
      <div class="snap-box"><span>Package Range</span><strong>${esc(co.packageRange)}</strong></div>
      <div class="snap-box"><span>Hiring Route</span><strong>${esc(co.hiringMode)}</strong></div>
      <div class="snap-box"><span>Difficulty</span><strong>${esc(co.difficulty)}</strong></div>
      <div class="snap-box"><span>Rounds</span><strong>${esc(co.roundsCount)}</strong></div>
    </div>
  </section>

  <section class="p-sec">
    <h2><i class="fa-solid fa-route" style="color:var(--cyan)"></i> Step-by-Step Selection Process</h2>
    ${roundsHtml}
  </section>

  <section class="p-sec">
    <h2><i class="fa-solid fa-circle-question" style="color:var(--cyan)"></i> Top Real Interview Questions &amp; Ideal Answers</h2>
    ${qHtml}
  </section>

  <section class="tier-box">
    <h2><i class="fa-solid fa-shield-halved"></i> Tier-2 &amp; Tier-3 Shortlisting Strategy (Insider Tips)</h2>
    <ul>${tipsHtml}</ul>
    <div class="action-strip">
      <a class="act-btn primary" href="../placement-predictor.html">🔥 Predict My Package &amp; Score &rarr;</a>
      <a class="act-btn" href="../tools/ctc-inhand-calculator.html">💰 CTC to In-Hand Calc &rarr;</a>
      <a class="act-btn" href="../dsa-sheet.html">Practice 50 DSA Sheet &rarr;</a>
      <a class="act-btn" href="../tools/cold-email-generator.html">Cold Email Generator &rarr;</a>
      <a class="act-btn" href="../tools/resume-ats-checker.html">ATS Resume Score &rarr;</a>
    </div>
  </section>

  <section class="p-sec faq-box">
    <h2>Frequently Asked Questions</h2>
    ${faqHtml}
  </section>
</main>
${renderFooter('../')}
${COMMON_SCRIPT}
<script src="../javascript/global-search.js?v=11" defer></script>
<script src="../javascript/cloud-sync.js?v=1" defer></script>
</body>
</html>`;
    fs.writeFileSync(path.join(dir, `${co.slug}.html`), html, 'utf8');
  }
  return companies;
}

function rebuildSitemap() {
  const urls = [
    { loc: '/', prio: '1.00' },
    { loc: '/placement-predictor.html', prio: '0.99' },
    { loc: '/placements.html', prio: '0.98' },
    { loc: '/workspace.html', prio: '0.96' },
    { loc: '/dsa-sheet.html', prio: '0.95' },
    { loc: '/leaderboard.html', prio: '0.94' },
    { loc: '/tools.html', prio: '0.93' },
    { loc: '/free-projects.html', prio: '0.90' },
    { loc: '/blog.html', prio: '0.88' }
  ];
  const plDir = path.join(ROOT, 'placements');
  if (fs.existsSync(plDir)) {
    for (const f of fs.readdirSync(plDir).filter(f => f.endsWith('.html')).sort()) urls.push({ loc: `/placements/${f}`, prio: '0.92' });
  }
  const toolsDir = path.join(ROOT, 'tools');
  if (fs.existsSync(toolsDir)) {
    for (const f of fs.readdirSync(toolsDir).filter(f => f.endsWith('.html')).sort()) urls.push({ loc: `/tools/${f}`, prio: '0.90' });
  }
  for (const f of fs.readdirSync(path.join(ROOT, 'Cheatsheets')).filter(f => f.endsWith('.html')).sort()) urls.push({ loc: `/Cheatsheets/${f}`, prio: '0.85' });
  for (const f of fs.readdirSync(path.join(ROOT, 'Roadmap')).filter(f => f.endsWith('.html')).sort()) urls.push({ loc: `/Roadmap/${f}`, prio: '0.80' });
  const blogDir = path.join(ROOT, 'blog');
  if (fs.existsSync(blogDir)) {
    for (const f of fs.readdirSync(blogDir).filter(f => f.endsWith('.html')).sort()) urls.push({ loc: `/blog/${f}`, prio: '0.88' });
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map(u => `  <url>\n    <loc>${SITE_URL}${u.loc}</loc>\n    <lastmod>${TODAY}</lastmod>\n    <priority>${u.prio}</priority>\n  </url>`).join('\n') +
    `\n</urlset>\n`;
  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), xml, 'utf8');
  return urls.length;
}

function rebuildRss(blogList, coList) {
  const items = [
    ...blogList.slice().reverse().map(a => ({
      title: a.title,
      link: `${SITE_URL}/blog/${a.slug}.html`,
      desc: a.description,
      pubDate: new Date(a.date || TODAY).toUTCString()
    })),
    ...coList.map(c => ({
      title: c.title,
      link: `${SITE_URL}/placements/${c.slug}.html`,
      desc: c.description,
      pubDate: new Date(TODAY).toUTCString()
    }))
  ].slice(0, 40);
  const rss = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n<channel>\n  <title>StackRepo — AI Prompts, Placements &amp; SDE Guides</title>\n  <link>${SITE_URL}/</link>\n  <description>Free Indian placement playbooks, 2026 CTC salary calculators, DSA sheets, and AI engineering guides.</description>\n  <language>en-us</language>\n  <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml"/>\n` +
    items.map(it => `  <item>\n    <title>${esc(it.title)}</title>\n    <link>${it.link}</link>\n    <guid>${it.link}</guid>\n    <description>${esc(it.desc)}</description>\n    <pubDate>${it.pubDate}</pubDate>\n  </item>`).join('\n') +
    `\n</channel>\n</rss>\n`;
  fs.writeFileSync(path.join(ROOT, 'rss.xml'), rss, 'utf8');
}

const csList = buildCheatsheets();
const blogList = buildBlogPages();
const coList = buildCompanyPages();
const totalUrls = rebuildSitemap();
rebuildRss(blogList, coList);
console.log(`Built ${csList.length} cheatsheets, ${blogList.length} SEO articles, ${coList.length} placement guides, rss.xml, and sitemap.xml (${totalUrls} URLs).`);
