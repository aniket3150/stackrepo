/**
 * StackRepo Global Command Palette (Ctrl+K) & Interactive Roadmap Tracker
 * Lightweight, zero-dependency navigation & engagement booster across all pages.
 */
(function () {
  const path = window.location.pathname || '';
  const inSubdir = /\/(Cheatsheets|Roadmap|blog|tools|placements)\//i.test(path);
  const prefix = inSubdir ? '../' : '';

  const CATALOG = [
    // Viral Tools & Calculators (Top Priority)
    { title: '60-Sec Placement Package Predictor + PNG Card', type: 'Viral Tool', keywords: 'package predictor lpa score placement test tier 2 tier 3 share card png', url: prefix + 'placement-predictor.html', icon: 'fa-solid fa-fire' },
    { title: 'India CTC to In-Hand Salary Calculator (2026)', type: 'Salary Tool', keywords: 'ctc in hand salary calculator 2026 new tax regime tcs amazon 12 lpa monthly', url: prefix + 'tools/ctc-inhand-calculator.html', icon: 'fa-solid fa-indian-rupee-sign' },
    { title: 'Interactive Live DSA Algorithm Visualizer', type: 'DSA Tool', keywords: 'dsa visualizer sorting binary search sliding window quick sort bubble sort animation', url: prefix + 'tools/dsa-visualizer.html', icon: 'fa-solid fa-chart-column' },
    { title: 'Accenture (ASE & AASE 6.5L) Placement Guide', type: 'Company', keywords: 'accenture ase aase 6.5 lpa syllabus pseudocode coding communication 2026', url: prefix + 'placements/accenture-ase-aase-placement-guide.html', icon: 'fa-solid fa-building' },
    { title: 'Cognizant (GenC / Pro / Next 6.75L) Guide', type: 'Company', keywords: 'cognizant genc pro next 6.75 lpa superset sql java python interview', url: prefix + 'placements/cognizant-genc-next-placement-guide.html', icon: 'fa-solid fa-building' },
    { title: 'Wipro (Elite NLTH & Turbo 6.5L) Guide', type: 'Company', keywords: 'wipro elite nlth turbo 6.5 lpa coding essay placement guide', url: prefix + 'placements/wipro-elite-turbo-placement-guide.html', icon: 'fa-solid fa-building' },
    { title: 'Microsoft India (SDE Intern & SDE-1) Guide', type: 'Company', keywords: 'microsoft sde 1 intern off campus codility lru cache aa round 45 lpa', url: prefix + 'placements/microsoft-sde-offcampus-guide.html', icon: 'fa-solid fa-building' },
    { title: 'Google India (STEP / SWE / L3) Roadmap', type: 'Company', keywords: 'google india step swe intern l3 interview dsa graphs dp googleyness', url: prefix + 'placements/google-step-swe-india-guide.html', icon: 'fa-solid fa-building' },
    { title: 'Swiggy, Zomato & Zepto Startup SDE Guide', type: 'Startups', keywords: 'swiggy zomato zepto unicorn startup sde machine coding lld 25 lpa', url: prefix + 'placements/swiggy-zomato-zepto-sde-guide.html', icon: 'fa-solid fa-rocket' },
    // Cheatsheets
    { title: 'HTML5 Cheatsheet', type: 'Cheatsheet', keywords: 'html semantic tags forms accessibility seo', url: prefix + 'Cheatsheets/html-vault.html', icon: 'fa-brands fa-html5' },
    { title: 'CSS3 Cheatsheet', type: 'Cheatsheet', keywords: 'css flexbox grid animations responsive tailwind', url: prefix + 'Cheatsheets/css-vault.html', icon: 'fa-brands fa-css3-alt' },
    { title: 'JavaScript Cheatsheet', type: 'Cheatsheet', keywords: 'js async await promises arrays dom closures interview', url: prefix + 'Cheatsheets/js-vault.html', icon: 'fa-brands fa-js' },
    { title: 'React JS Cheatsheet', type: 'Cheatsheet', keywords: 'react hooks usestate useeffect context router performance', url: prefix + 'Cheatsheets/react-vault.html', icon: 'fa-brands fa-react' },
    { title: 'Node.js Cheatsheet', type: 'Cheatsheet', keywords: 'node backend fs streams events buffer npm', url: prefix + 'Cheatsheets/node-vault.html', icon: 'fa-brands fa-node-js' },
    { title: 'Express.js Cheatsheet', type: 'Cheatsheet', keywords: 'express api routes middleware jwt error handling rest', url: prefix + 'Cheatsheets/express-vault.html', icon: 'fa-solid fa-server' },
    { title: 'MongoDB Cheatsheet', type: 'Cheatsheet', keywords: 'mongodb mongoose aggregation queries indexing nosql', url: prefix + 'Cheatsheets/mongodb-vault.html', icon: 'fa-solid fa-database' },
    { title: 'Git & GitHub Cheatsheet', type: 'Cheatsheet', keywords: 'git commit branch merge rebase stash github workflow', url: prefix + 'Cheatsheets/git-vault.html', icon: 'fa-brands fa-git-alt' },
    { title: 'SQL Queries Cheatsheet', type: 'Cheatsheet', keywords: 'sql joins cte window functions group by postgres mysql', url: prefix + 'Cheatsheets/sql-vault.html', icon: 'fa-solid fa-table' },
    { title: 'TypeScript Cheatsheet', type: 'Cheatsheet', keywords: 'typescript ts generics interfaces utility types narrowing react', url: prefix + 'Cheatsheets/typescript-vault.html', icon: 'fa-solid fa-code' },
    { title: 'Next.js App Router Cheatsheet', type: 'Cheatsheet', keywords: 'nextjs app router server components actions seo metadata middleware', url: prefix + 'Cheatsheets/nextjs-vault.html', icon: 'fa-solid fa-layer-group' },
    { title: 'Docker & Containers Cheatsheet', type: 'Cheatsheet', keywords: 'docker dockerfile compose containers devops mern deploy', url: prefix + 'Cheatsheets/docker-vault.html', icon: 'fa-brands fa-docker' },
    { title: 'DSA Interview Patterns Cheatsheet', type: 'Cheatsheet', keywords: 'dsa algorithms sliding window two pointers binary search dp graph placement', url: prefix + 'Cheatsheets/dsa-vault.html', icon: 'fa-solid fa-diagram-project' },
    { title: 'AI & LLM Engineering Cheatsheet', type: 'AI Vault', keywords: 'ai llm rag embeddings prompt engineering agents gemini openai streaming', url: prefix + 'Cheatsheets/ai-llm-vault.html', icon: 'fa-solid fa-brain' },
    { title: 'Python for AI & FastAPI Cheatsheet', type: 'AI Vault', keywords: 'python ai fastapi pydantic asyncio numpy pandas uv ml', url: prefix + 'Cheatsheets/python-ai-vault.html', icon: 'fa-brands fa-python' },
    { title: 'System Design Interview Cheatsheet', type: 'Cheatsheet', keywords: 'system design redis caching sharding kafka rate limiter cap theorem sde', url: prefix + 'Cheatsheets/system-design-vault.html', icon: 'fa-solid fa-sitemap' },
    { title: 'Tailwind CSS Cheatsheet', type: 'Cheatsheet', keywords: 'tailwind css utility flex grid dark mode glassmorphism responsive', url: prefix + 'Cheatsheets/tailwind-vault.html', icon: 'fa-solid fa-wind' },
    { title: 'Linux & Bash Commands Cheatsheet', type: 'Cheatsheet', keywords: 'linux bash cli chmod grep ssh ports systemd devops', url: prefix + 'Cheatsheets/linux-vault.html', icon: 'fa-brands fa-linux' },
    { title: 'PostgreSQL & pgvector Cheatsheet', type: 'Cheatsheet', keywords: 'postgres postgresql sql jsonb pgvector rag vector index explain', url: prefix + 'Cheatsheets/postgres-vault.html', icon: 'fa-solid fa-database' },
    { title: 'Prompt Engineering Cheatsheet', type: 'AI Vault', keywords: 'prompt engineering costar few shot chain of thought json chatgpt gemini claude', url: prefix + 'Cheatsheets/prompt-engineering-vault.html', icon: 'fa-solid fa-wand-magic-sparkles' },
    { title: '50 Best AI Prompts (Coding & Resume)', type: 'AI Prompts', keywords: 'best ai prompts 2026 chatgpt gemini claude coding debugging resume', url: prefix + 'blog/best-ai-prompts-coding-students-2026.html', icon: 'fa-solid fa-fire' },
    { title: '25 Best Free AI Tools (2026)', type: 'AI Tools', keywords: 'free ai tools students developers 2026 notebooklm perplexity coding', url: prefix + 'blog/free-ai-tools-for-students-developers-2026.html', icon: 'fa-solid fa-robot' },
    { title: 'AI Coding Workflow (Ship 5x Faster)', type: 'AI Workflow', keywords: 'cursor claude gemini ai coding workflow spec verify ship', url: prefix + 'blog/cursor-claude-code-ai-coding-workflow.html', icon: 'fa-solid fa-bolt' },
    { title: 'AI Automation Workflows (n8n + Node)', type: 'Automation', keywords: 'n8n ai automation workflows github actions cron auto publish', url: prefix + 'blog/n8n-ai-automation-workflows-guide.html', icon: 'fa-solid fa-gears' },
    { title: 'Top 50 DSA Interview Questions (2026)', type: 'DSA Sheet', keywords: 'top 50 dsa questions placement blind 75 sliding window dp graph binary search', url: prefix + 'blog/top-50-dsa-interview-questions-2026.html', icon: 'fa-solid fa-diagram-project' },
    { title: 'Top 30 SQL Interview Queries (2026)', type: 'SQL Guide', keywords: 'top 30 sql interview queries window functions rank dense_rank cte lag lead', url: prefix + 'blog/top-30-sql-interview-queries-2026.html', icon: 'fa-solid fa-table' },
    { title: 'Python for AI Engineering Complete Guide', type: 'AI Guide', keywords: 'python ai engineering fastapi pydantic asyncio uv pgvector streaming rag', url: prefix + 'blog/python-for-ai-engineering-complete-guide-2026.html', icon: 'fa-brands fa-python' },
    { title: 'All Free Developer & AI Tools', type: 'Tools', keywords: 'free tools json jwt ai prompt ats resume checker online', url: prefix + 'tools.html', icon: 'fa-solid fa-screwdriver-wrench' },
    { title: '90-Day Placement & AI Workspace', type: 'Workspace', keywords: '90 day workspace placement tracker streak daily quiz readiness score ai mern sde', url: prefix + 'workspace.html', icon: 'fa-solid fa-gauge-high' },
    { title: 'Interactive 50 DSA Placement Sheet', type: 'DSA Sheet', keywords: 'interactive 50 dsa sheet tracker checklist striver neetcode progress hints', url: prefix + 'dsa-sheet.html', icon: 'fa-solid fa-list-check' },
    { title: 'Live Global & College Leaderboard', type: 'Community', keywords: 'leaderboard rankings students college cloud sync points streak', url: prefix + 'leaderboard.html', icon: 'fa-solid fa-trophy' },
    { title: 'Tier-2/3 Big Tech & Startup Placement Hub', type: 'Placements', keywords: 'placements tier 2 tier 3 3rd year final year off campus roadmap companies', url: prefix + 'placements.html', icon: 'fa-solid fa-building' },
    { title: 'Off-Campus Cold Email & Referral Generator', type: 'Tool', keywords: 'cold email startup founder referral dm linkedin off campus tier 3', url: prefix + 'tools/cold-email-generator.html', icon: 'fa-solid fa-paper-plane' },
    { title: 'TCS NQT, Digital & Prime Placement Guide', type: 'Company', keywords: 'tcs nqt digital prime syllabus coding questions interview 2026', url: prefix + 'placements/tcs-nqt-digital-prime-guide.html', icon: 'fa-solid fa-building' },
    { title: 'Infosys SP & DSE (HackWithInfy) Guide', type: 'Company', keywords: 'infosys sp dse hackwithinfy coding oa dp graph interview', url: prefix + 'placements/infosys-sp-dse-placement-guide.html', icon: 'fa-solid fa-building' },
    { title: 'Amazon SDE-1 Off-Campus & LP Guide', type: 'Company', keywords: 'amazon sde 1 off campus tier 3 leadership principles star hackon', url: prefix + 'placements/amazon-sde-1-offcampus-guide.html', icon: 'fa-solid fa-building' },
    { title: 'Flipkart GRiD & Machine Coding Guide', type: 'Company', keywords: 'flipkart grid sde machine coding round oop splitwise hackathon', url: prefix + 'placements/flipkart-grid-sde-guide.html', icon: 'fa-solid fa-building' },
    { title: 'Razorpay & Funded Startups Hiring Guide', type: 'Startups', keywords: 'razorpay swiggy zepto startup machine coding react node wellfound yc', url: prefix + 'placements/razorpay-startup-machine-coding-guide.html', icon: 'fa-solid fa-rocket' },
    { title: 'Tier-2 & Tier-3 Off-Campus Playbook', type: 'Playbook', keywords: 'tier 3 off campus placement playbook 3rd year final year roadmap', url: prefix + 'placements/tier3-offcampus-startup-playbook.html', icon: 'fa-solid fa-map' },
    { title: 'JSON Formatter & TypeScript Generator', type: 'Tool', keywords: 'json formatter validator minify typescript interface converter', url: prefix + 'tools/json-formatter.html', icon: 'fa-solid fa-code' },
    { title: 'JWT Decoder & Expiry Inspector', type: 'Tool', keywords: 'jwt decoder token inspector expiry claims auth debug', url: prefix + 'tools/jwt-decoder.html', icon: 'fa-solid fa-key' },
    { title: 'AI Prompt Builder & Token Estimator', type: 'Tool', keywords: 'ai prompt builder token counter llm system prompt generator', url: prefix + 'tools/ai-prompt-builder.html', icon: 'fa-solid fa-wand-magic-sparkles' },
    { title: 'ATS Resume Keyword Checker (SDE/AI)', type: 'Tool', keywords: 'ats resume checker score keywords cse mern ai placement', url: prefix + 'tools/resume-ats-checker.html', icon: 'fa-solid fa-file-circle-check' },

    // Roadmaps
    { title: 'MERN Stack Roadmap', type: 'Roadmap', keywords: 'mern fullstack mongodb express react node', url: prefix + 'Roadmap/mern.html', icon: 'fa-brands fa-react' },
    { title: 'Frontend Developer Roadmap', type: 'Roadmap', keywords: 'frontend html css js react ui', url: prefix + 'Roadmap/frontend.html', icon: 'fa-solid fa-code' },
    { title: 'SDE Placement Roadmap', type: 'Roadmap', keywords: 'sde dsa system design placement interview faang', url: prefix + 'Roadmap/sde.html', icon: 'fa-solid fa-laptop-code' },
    { title: 'Java Full Stack Roadmap', type: 'Roadmap', keywords: 'java spring boot microservices fullstack', url: prefix + 'Roadmap/java-fullstack.html', icon: 'fa-brands fa-java' },
    { title: 'AI Engineer Roadmap', type: 'Roadmap', keywords: 'ai llm python rag mlops agents', url: prefix + 'Roadmap/ai-engineer.html', icon: 'fa-solid fa-brain' },
    { title: 'Data Scientist Roadmap', type: 'Roadmap', keywords: 'data science ml python statistics', url: prefix + 'Roadmap/data-scientist.html', icon: 'fa-solid fa-chart-pie' },
    { title: 'Data Analyst Roadmap', type: 'Roadmap', keywords: 'data analyst sql excel powerbi tableau python', url: prefix + 'Roadmap/data-analyst.html', icon: 'fa-solid fa-magnifying-glass-chart' },
    { title: 'DevOps Roadmap', type: 'Roadmap', keywords: 'devops docker kubernetes ci cd aws linux', url: prefix + 'Roadmap/devops.html', icon: 'fa-solid fa-infinity' },
    { title: 'Software Architect Roadmap', type: 'Roadmap', keywords: 'architect system design scalability distributed', url: prefix + 'Roadmap/software-architect.html', icon: 'fa-solid fa-sitemap' },
    { title: 'Cyber Security Roadmap', type: 'Roadmap', keywords: 'security pentesting networking owasp ethical hacking', url: prefix + 'Roadmap/cyber-security.html', icon: 'fa-solid fa-shield-halved' },

    // Core Pages
    { title: 'Free Open-Source Projects', type: 'Projects', keywords: 'free projects download source code portfolio ecommerce gym travel', url: prefix + 'free-projects.html', icon: 'fa-solid fa-gift' },
    { title: 'Engineering Vault (Blog)', type: 'Blog', keywords: 'blog articles webhooks jwt debounce state manager', url: prefix + 'blog.html', icon: 'fa-solid fa-fire' },
    { title: 'HTML Form to Google Sheets Guide', type: 'Article', keywords: 'html form google sheets apps script webhook serverless', url: prefix + 'blog/html-form-to-google-sheets.html', icon: 'fa-solid fa-newspaper' },
    { title: 'Infinite Scroll with IntersectionObserver', type: 'Article', keywords: 'infinite scroll lazy loading intersection observer lcp', url: prefix + 'blog/infinite-scroll-intersection-observer.html', icon: 'fa-solid fa-newspaper' },
    { title: 'Custom State Manager in Vanilla JS', type: 'Article', keywords: 'redux state manager vanilla js pub sub', url: prefix + 'blog/custom-state-manager-vanilla-js.html', icon: 'fa-solid fa-newspaper' },
    { title: 'JWT Auth Security Guide (MERN)', type: 'Article', keywords: 'jwt auth httponly cookies express middleware security', url: prefix + 'blog/jwt-authentication-security-guide.html', icon: 'fa-solid fa-newspaper' },
    { title: 'JavaScript Debounce vs Throttle Guide', type: 'Article', keywords: 'debounce throttle interview machine coding search', url: prefix + 'blog/javascript-debounce-throttle-guide.html', icon: 'fa-solid fa-newspaper' },
    { title: 'RAG Architecture Explained (2026)', type: 'AI Guide', keywords: 'rag architecture vector database embeddings hybrid search reranking llm', url: prefix + 'blog/rag-architecture-guide-2026.html', icon: 'fa-solid fa-brain' },
    { title: 'Build AI Agents from Scratch', type: 'AI Guide', keywords: 'ai agents react loop tool calling memory multi agent autonomous', url: prefix + 'blog/ai-agents-roadmap-guide.html', icon: 'fa-solid fa-robot' },
    { title: 'System Design Playbook (1K to 10M Users)', type: 'SDE Guide', keywords: 'system design scaling 10m users load balancer redis sharding interview', url: prefix + 'blog/system-design-interview-playbook.html', icon: 'fa-solid fa-sitemap' },
    { title: 'LangGraph vs CrewAI (2026 Comparison)', type: 'AI Guide', keywords: 'langgraph crewai ai agent framework multi agent state graph', url: prefix + 'blog/langgraph-vs-crewai-2026.html', icon: 'fa-solid fa-robot' },
    { title: 'MCP Server Tutorial in TypeScript', type: 'AI Guide', keywords: 'mcp model context protocol server tutorial typescript zod tools', url: prefix + 'blog/mcp-server-tutorial-2026.html', icon: 'fa-solid fa-plug' },
    { title: 'Top React JS Interview Questions (2026)', type: 'Interview', keywords: 'react interview questions hooks useeffect usememo fiber rsc', url: prefix + 'blog/top-react-interview-questions-2026.html', icon: 'fa-brands fa-react' },
    { title: 'Next.js vs React + Vite (2026)', type: 'Architecture', keywords: 'nextjs vs vite react ssr spa seo comparison architecture', url: prefix + 'blog/nextjs-vs-react-vite-2026.html', icon: 'fa-solid fa-layer-group' },
    { title: 'Node.js & Express Interview Questions (2026)', type: 'Interview', keywords: 'nodejs express interview event loop microtasks streams error handling', url: prefix + 'blog/nodejs-express-interview-questions-2026.html', icon: 'fa-brands fa-node-js' },
    { title: '90-Day Placement Tracker', type: 'Home', keywords: 'placement 90 day dsa btech cse tracker', url: prefix + 'index.html#placement-90-day', icon: 'fa-solid fa-calendar-check' },
    { title: 'Free Student Starter Kit', type: 'Home', keywords: 'starter kit free checklist rubric', url: prefix + 'index.html#starter-kit', icon: 'fa-solid fa-rocket' }
  ];

  function injectStyles() {
    if (document.getElementById('sr-global-ui-style')) return;
    const style = document.createElement('style');
    style.id = 'sr-global-ui-style';
    style.textContent = `
      .sr-cmd-trigger{display:inline-flex;align-items:center;gap:8px;padding:7px 12px;border-radius:999px;border:1px solid #cbd5e1;background:#f8fafc;color:#334155;font-size:.82rem;font-weight:600;cursor:pointer;transition:.18s ease}
      .sr-cmd-trigger:hover{border-color:#0284c7;color:#0284c7;background:#f0f9ff}
      .sr-cmd-kbd{font-size:.7rem;padding:2px 6px;border-radius:5px;background:#e2e8f0;color:#475569;font-family:monospace}
      .sr-cmd-backdrop{position:fixed;inset:0;background:rgba(2,6,23,.76);backdrop-filter:blur(8px);z-index:9999;display:none;align-items:flex-start;justify-content:center;padding:10vh 16px 24px}
      .sr-cmd-backdrop.open{display:flex}
      .sr-cmd-dialog{width:100%;max-width:620px;background:#0b1120;border-radius:18px;border:1px solid rgba(56,189,248,.28);box-shadow:0 28px 70px rgba(0,0,0,.65);overflow:hidden;font-family:'Inter',system-ui,sans-serif;color:#f8fafc}
      .sr-cmd-head{display:flex;align-items:center;gap:10px;padding:15px 18px;border-bottom:1px solid rgba(148,163,184,.16)}
      .sr-cmd-head i{color:#22d3ee;font-size:1rem}
      .sr-cmd-input{flex:1;border:0;outline:0;font-size:.98rem;color:#f8fafc;background:transparent}
      .sr-cmd-input::placeholder{color:#64748b}
      .sr-cmd-close{border:1px solid rgba(148,163,184,.22);background:rgba(255,255,255,.05);color:#94a3b8;border-radius:7px;padding:4px 9px;font-size:.72rem;font-weight:700;cursor:pointer}
      .sr-cmd-list{max-height:390px;overflow-y:auto;padding:8px}
      .sr-cmd-item{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:10px;text-decoration:none;color:#e2e8f0;transition:.14s ease}
      .sr-cmd-item:hover,.sr-cmd-item.active{background:rgba(34,211,238,.12);color:#ffffff}
      .sr-cmd-left{display:flex;align-items:center;gap:10px;font-weight:500}
      .sr-cmd-left i{width:20px;text-align:center;color:#22d3ee}
      .sr-cmd-badge{font-size:.68rem;font-weight:700;padding:3px 9px;border-radius:999px;background:rgba(59,130,246,.18);color:#93c5fd;border:1px solid rgba(59,130,246,.28)}
      .sr-cmd-empty{padding:24px;text-align:center;color:#94a3b8;font-size:.92rem}
      .sr-road-bar{max-width:960px;margin:0 auto 10px;padding:14px 18px;background:#fff;border:1px solid #dbeafe;border-radius:14px;box-shadow:0 8px 20px rgba(15,23,42,.06);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px}
      .sr-road-meta{display:flex;align-items:center;gap:10px;font-size:.9rem;color:#0f172a;font-weight:700}
      .sr-road-track{flex:1;min-width:180px;height:8px;background:#e2e8f0;border-radius:999px;overflow:hidden}
      .sr-road-fill{height:100%;width:0%;background:linear-gradient(90deg,#0284c7,#14b8a6);transition:width .25s ease}
      .sr-stage-toggle{margin-top:14px;display:inline-flex;align-items:center;gap:8px;padding:7px 12px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;color:#334155;font-size:.82rem;font-weight:700;cursor:pointer;transition:.18s ease}
      .sr-stage-toggle.done{background:#dcfce7;border-color:#16a34a;color:#166534}
      @media (max-width:768px){.sr-cmd-kbd{display:none}}
    `;
    document.head.appendChild(style);
  }

  function initCommandPalette() {
    const navActions = document.querySelector('.nav-actions');
    if (navActions && !navActions.querySelector('.sr-cmd-trigger')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sr-cmd-trigger';
      btn.setAttribute('aria-label', 'Quick search cheatsheets and roadmaps');
      btn.innerHTML = '<i class="fa-solid fa-magnifying-glass"></i><span>Search</span><span class="sr-cmd-kbd">Ctrl K</span>';
      btn.addEventListener('click', openModal);
      navActions.appendChild(btn);
    }

    const backdrop = document.createElement('div');
    backdrop.className = 'sr-cmd-backdrop';
    backdrop.id = 'srCmdBackdrop';
    backdrop.innerHTML = `
      <div class="sr-cmd-dialog" role="dialog" aria-modal="true" aria-label="Search StackRepo">
        <div class="sr-cmd-head">
          <i class="fa-solid fa-magnifying-glass"></i>
          <input type="text" id="srCmdInput" class="sr-cmd-input" placeholder="Search cheatsheets, roadmaps, projects (e.g. React, SQL, MERN)..." autocomplete="off">
          <button type="button" id="srCmdClose" class="sr-cmd-close">ESC</button>
        </div>
        <div id="srCmdList" class="sr-cmd-list"></div>
      </div>
    `;
    document.body.appendChild(backdrop);

    const input = document.getElementById('srCmdInput');
    const list = document.getElementById('srCmdList');
    const closeBtn = document.getElementById('srCmdClose');

    function render(query) {
      const q = (query || '').trim().toLowerCase();
      const matches = CATALOG.filter(item =>
        !q || item.title.toLowerCase().includes(q) || item.type.toLowerCase().includes(q) || item.keywords.includes(q)
      );
      if (!matches.length) {
        list.innerHTML = '<div class="sr-cmd-empty">No matching resource found. Try React, SQL, MERN, or DevOps.</div>';
        return;
      }
      list.innerHTML = matches.map(item => `
        <a class="sr-cmd-item" href="${item.url}">
          <span class="sr-cmd-left"><i class="${item.icon}"></i><span>${item.title}</span></span>
          <span class="sr-cmd-badge">${item.type}</span>
        </a>
      `).join('');
    }

    function openModal() {
      backdrop.classList.add('open');
      render('');
      setTimeout(() => input.focus(), 30);
    }

    function closeModal() {
      backdrop.classList.remove('open');
      input.value = '';
    }

    input.addEventListener('input', () => render(input.value));
    closeBtn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeModal(); });
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        backdrop.classList.contains('open') ? closeModal() : openModal();
      } else if (e.key === 'Escape' && backdrop.classList.contains('open')) {
        closeModal();
      }
    });
  }

  function initRoadmapProgress() {
    const timeline = document.querySelector('.timeline-container');
    const stages = Array.from(document.querySelectorAll('.road-stage'));
    if (!timeline || !stages.length) return;

    const storageKey = 'stackrepo_roadmap_' + (path.split('/').pop() || 'default');
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(storageKey) || '{}'); } catch (e) { saved = {}; }

    const bar = document.createElement('div');
    bar.className = 'sr-road-bar';
    bar.innerHTML = `
      <div class="sr-road-meta"><i class="fa-solid fa-route" style="color:#0284c7"></i> <span>Roadmap Progress: <span id="srRoadPct">0%</span> (<span id="srRoadDone">0</span>/${stages.length} stages)</span></div>
      <div class="sr-road-track"><div id="srRoadFill" class="sr-road-fill"></div></div>
    `;
    timeline.parentNode.insertBefore(bar, timeline);

    function updateBar() {
      const done = Object.values(saved).filter(Boolean).length;
      const pct = Math.round((done / stages.length) * 100);
      const pctEl = document.getElementById('srRoadPct');
      const doneEl = document.getElementById('srRoadDone');
      const fillEl = document.getElementById('srRoadFill');
      if (pctEl) pctEl.textContent = pct + '%';
      if (doneEl) doneEl.textContent = String(done);
      if (fillEl) fillEl.style.width = pct + '%';
    }

    stages.forEach((stage, idx) => {
      const content = stage.querySelector('.stage-content') || stage;
      const key = 'stage_' + idx;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sr-stage-toggle' + (saved[key] ? ' done' : '');
      btn.innerHTML = saved[key]
        ? '<i class="fa-solid fa-circle-check"></i> Completed'
        : '<i class="fa-regular fa-circle"></i> Mark Stage Complete';

      btn.addEventListener('click', () => {
        saved[key] = !saved[key];
        localStorage.setItem(storageKey, JSON.stringify(saved));
        btn.classList.toggle('done', saved[key]);
        btn.innerHTML = saved[key]
          ? '<i class="fa-solid fa-circle-check"></i> Completed'
          : '<i class="fa-regular fa-circle"></i> Mark Stage Complete';
        updateBar();
      });
      content.appendChild(btn);
    });

    updateBar();
  }

  document.addEventListener('DOMContentLoaded', () => {
    injectStyles();
    initCommandPalette();
    initRoadmapProgress();
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  });
})();
