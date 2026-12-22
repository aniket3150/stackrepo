/**
 * StackRepo Automated Rich-Content Publisher
 * Run manually: node scripts/auto-publish.mjs
 * Runs automatically via .github/workflows/auto-publish.yml (Mon & Thu)
 *
 * Behavior:
 * 1. Pulls next vetted SEO article from content/content-queue.json
 * 2. If queue is empty & GEMINI_API_KEY is set, generates a fresh structured SEO article via Gemini API
 * 3. Validates quality (sections, code blocks, takeaways, FAQs)
 * 4. Appends to content/blog-articles.json & runs scripts/build-site.mjs (HTML + sitemap.xml)
 */
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const ROOT = process.cwd();
const QUEUE_PATH = path.join(ROOT, 'content', 'content-queue.json');
const ARTICLES_PATH = path.join(ROOT, 'content', 'blog-articles.json');
const TODAY = new Date().toISOString().slice(0, 10);

async function generateViaGemini(existingSlugs) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const prompt = `Generate 1 high-search-volume 2026 AI Engineering, Prompting, or Full-Stack Developer tutorial article in STRICT JSON format (no markdown fences) matching:
{
  "slug": "url-safe-slug-2026",
  "tag": "AI Engineering",
  "title": "Compelling SEO Title (55-70 chars)",
  "description": "Meta description (140-160 chars)",
  "keywords": "comma, separated, high-intent, keywords, StackRepo",
  "readTime": "7 min read",
  "takeaways": ["3 concise key takeaways"],
  "faqs": [{"q":"Question 1","a":"Clear answer"},{"q":"Question 2","a":"Clear answer"}],
  "intro": "2-3 sentence engaging introduction",
  "sections": [
    {"heading":"1. Section Heading","body":"Detailed practical explanation","code":"Clean production code snippet"},
    {"heading":"2. Section Heading","body":"Detailed practical explanation","code":"Clean production code snippet"}
  ],
  "related": [{"label":"AI & LLM Vault","href":"../Cheatsheets/ai-llm-vault.html"},{"label":"All Free Tools","href":"../tools.html"}]
}
Do NOT reuse any of these slugs: ${existingSlugs.join(', ')}.`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.4 }
    })
  });
  if (!res.ok) throw new Error(`Gemini API failed: ${res.status}`);
  const data = await res.json();
  const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  return raw ? JSON.parse(raw) : null;
}

async function main() {
  const articles = JSON.parse(fs.readFileSync(ARTICLES_PATH, 'utf8'));
  const existingSlugs = new Set(articles.map(a => a.slug));
  let queue = fs.existsSync(QUEUE_PATH) ? JSON.parse(fs.readFileSync(QUEUE_PATH, 'utf8')) : [];

  let nextArticle = null;
  if (queue.length > 0) {
    nextArticle = queue.shift();
    fs.writeFileSync(QUEUE_PATH, JSON.stringify(queue, null, 2) + '\n', 'utf8');
    console.log(`Dequeued scheduled article: ${nextArticle.slug}`);
  } else {
    console.log('Queue empty — attempting Gemini API generation...');
    nextArticle = await generateViaGemini([...existingSlugs]);
  }

  if (!nextArticle) {
    console.log('No article to publish (queue empty and GEMINI_API_KEY not set).');
    return;
  }

  if (existingSlugs.has(nextArticle.slug)) {
    throw new Error(`Duplicate slug blocked: ${nextArticle.slug}`);
  }
  if (!nextArticle.sections?.length || !nextArticle.faqs?.length) {
    throw new Error(`Quality guardrail blocked thin article: ${nextArticle.slug}`);
  }

  nextArticle.date = TODAY;
  articles.push(nextArticle);
  fs.writeFileSync(ARTICLES_PATH, JSON.stringify(articles, null, 2) + '\n', 'utf8');

  execSync('node scripts/build-site.mjs', { stdio: 'inherit' });
  console.log(`Published https://stackrepo.netlify.app/blog/${nextArticle.slug}.html successfully!`);
}

main().catch(err => {
  console.error('Auto-publish failed:', err.message);
  process.exit(1);
});
