/**
 * StackRepo Cloud Sync & Auth Client (v1.0)
 * - Injects a sleek "Cloud Sync / Sign In" pill in .nav-actions
 * - Obsidian Glass Signup / Login / Account Modal
 * - Auto-merges localStorage progress (workspace + dsa50) on login
 * - Exposes window.StackRepoCloud.{ openAuth, push, getUser }
 */
(function () {
  const WS_KEY = 'stackrepo_workspace_v1';
  const DSA_KEY = 'stackrepo_dsa50_v1';
  let currentUser = null;
  let syncTimer = null;

  function readLocal(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key) || 'null') || fallback; } catch { return fallback; }
  }

  function injectStyles() {
    if (document.getElementById('sr-cloud-style')) return;
    const s = document.createElement('style');
    s.id = 'sr-cloud-style';
    s.textContent = `
      .sr-auth-btn{display:inline-flex;align-items:center;gap:7px;padding:7px 12px;border-radius:10px;border:1px solid rgba(56,189,248,.35);background:rgba(34,211,238,.12);color:#e0f2fe;font-size:.78rem;font-weight:700;cursor:pointer;margin-left:8px;white-space:nowrap;transition:.18s ease}
      .sr-auth-btn:hover{background:rgba(34,211,238,.22);border-color:#22d3ee;color:#fff}
      .sr-auth-btn.synced{background:rgba(16,185,129,.16);border-color:rgba(16,185,129,.42);color:#6ee7b7}
      .sr-auth-dot{width:7px;height:7px;border-radius:50%;background:#10b981;box-shadow:0 0 8px #10b981}
      .sr-auth-backdrop{position:fixed;inset:0;background:rgba(2,6,23,.78);backdrop-filter:blur(8px);z-index:10050;display:none;align-items:center;justify-content:center;padding:20px}
      .sr-auth-backdrop.open{display:flex}
      .sr-auth-modal{width:100%;max-width:440px;background:#0b1224;border:1px solid rgba(56,189,248,.3);border-radius:20px;padding:26px;color:#f8fafc;box-shadow:0 28px 70px rgba(0,0,0,.7);font-family:'Inter',system-ui,sans-serif;position:relative}
      .sr-auth-close{position:absolute;top:16px;right:16px;width:32px;height:32px;border-radius:9px;border:1px solid rgba(148,163,184,.2);background:rgba(255,255,255,.05);color:#94a3b8;cursor:pointer;font-size:1.1rem}
      .sr-auth-tabs{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:16px 0}
      .sr-auth-tab{padding:9px;border-radius:10px;border:1px solid rgba(148,163,184,.2);background:rgba(3,7,18,.6);color:#94a3b8;font-weight:700;font-size:.84rem;cursor:pointer}
      .sr-auth-tab.active{background:linear-gradient(135deg,#22d3ee,#3b82f6,#8b5cf6);border-color:transparent;color:#fff}
      .sr-auth-form{display:grid;gap:11px}
      .sr-auth-form input,.sr-auth-form select{width:100%;padding:11px 13px;border-radius:10px;border:1px solid rgba(148,163,184,.22);background:#030712;color:#f8fafc;font-size:.88rem;outline:none}
      .sr-auth-form input:focus,.sr-auth-form select:focus{border-color:#22d3ee}
      .sr-auth-submit{padding:12px;border-radius:11px;border:0;background:linear-gradient(135deg,#22d3ee,#3b82f6,#8b5cf6);color:#fff;font-weight:700;font-size:.9rem;cursor:pointer;margin-top:4px}
      .sr-auth-submit:disabled{opacity:.6;cursor:wait}
      .sr-auth-msg{font-size:.82rem;min-height:18px;margin-top:6px;font-weight:600}
      .sr-auth-msg.err{color:#fca5a5}.sr-auth-msg.ok{color:#6ee7b7}
      .sr-acc-box{display:grid;gap:10px;margin-top:14px}
      .sr-acc-row{padding:10px 12px;border-radius:10px;background:rgba(3,7,18,.65);border:1px solid rgba(148,163,184,.16);font-size:.86rem;color:#cbd5e1}
      .sr-acc-row strong{color:#f8fafc}
      .sr-toast{position:fixed;bottom:18px;right:18px;z-index:10060;padding:10px 16px;border-radius:12px;background:#0b1224;border:1px solid rgba(16,185,129,.45);color:#6ee7b7;font-size:.82rem;font-weight:700;box-shadow:0 12px 30px rgba(0,0,0,.5);opacity:0;transform:translateY(10px);transition:.22s ease;pointer-events:none}
      .sr-toast.show{opacity:1;transform:translateY(0)}
    `;
    document.head.appendChild(s);
  }

  function showToast(text) {
    let t = document.getElementById('srCloudToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'srCloudToast';
      t.className = 'sr-toast';
      document.body.appendChild(t);
    }
    t.innerHTML = '<i class="fa-solid fa-cloud-arrow-up"></i> ' + text;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2200);
  }

  function updateNavBtn() {
    const btn = document.getElementById('srAuthNavBtn');
    if (!btn) return;
    if (currentUser) {
      btn.className = 'sr-auth-btn synced';
      const first = (currentUser.name || 'Dev').split(' ')[0].slice(0, 14);
      btn.innerHTML = `<span class="sr-auth-dot"></span><span>${first}</span>`;
    } else {
      btn.className = 'sr-auth-btn';
      btn.innerHTML = '<i class="fa-solid fa-cloud"></i><span>Cloud Sync</span>';
    }
  }

  async function pullAndMerge() {
    try {
      const res = await fetch('/api/sync', { credentials: 'same-origin' });
      if (!res.ok) return;
      const { data } = await res.json();
      const localWs = readLocal(WS_KEY, { track: currentUser?.track || 'ai', done: {}, quizScore: 0, quizAnswered: {}, streak: 1, lastDay: new Date().toISOString().slice(0, 10) });
      const localDsa = readLocal(DSA_KEY, { solved: {}, starred: {} });

      if (data?.workspace) {
        const mergedWs = {
          ...localWs,
          ...data.workspace,
          done: { ...(data.workspace.done || {}), ...(localWs.done || {}) },
          quizAnswered: { ...(data.workspace.quizAnswered || {}), ...(localWs.quizAnswered || {}) },
          quizScore: Math.max(Number(data.workspace.quizScore || 0), Number(localWs.quizScore || 0)),
          streak: Math.max(Number(data.workspace.streak || 1), Number(localWs.streak || 1))
        };
        localStorage.setItem(WS_KEY, JSON.stringify(mergedWs));
      }
      if (data?.dsa50) {
        const mergedDsa = {
          solved: { ...(data.dsa50.solved || {}), ...(localDsa.solved || {}) },
          starred: { ...(data.dsa50.starred || {}), ...(localDsa.starred || {}) }
        };
        localStorage.setItem(DSA_KEY, JSON.stringify(mergedDsa));
      }

      // Push merged state back so cloud + leaderboard are immediately up to date
      await pushNow(false);
      window.dispatchEvent(new CustomEvent('stackrepo:synced', { detail: { user: currentUser } }));
    } catch {}
  }

  async function pushNow(replace = true) {
    if (!currentUser) return;
    try {
      const workspace = readLocal(WS_KEY, {});
      const dsa50 = readLocal(DSA_KEY, {});
      const res = await fetch('/api/sync', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workspace, dsa50, replace })
      });
      if (res.ok) showToast('Synced to Cloud & Leaderboard');
    } catch {}
  }

  function schedulePush() {
    if (!currentUser) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => pushNow(true), 600);
  }

  function renderModalContent(mode = 'register') {
    const body = document.getElementById('srAuthBody');
    if (!body) return;

    if (currentUser) {
      const ws = readLocal(WS_KEY, {});
      const dsa = readLocal(DSA_KEY, {});
      const solved = Object.values(dsa.solved || {}).filter(Boolean).length;
      const done = Object.values(ws.done || {}).filter(Boolean).length;
      body.innerHTML = `
        <h2 style="font-family:'Space Grotesk',sans-serif;font-size:1.35rem;margin-bottom:4px">Cloud Sync Active</h2>
        <p style="font-size:.86rem;color:#94a3b8">Your progress auto-syncs across devices &amp; ranks on the Live Leaderboard.</p>
        <div class="sr-acc-box">
          <div class="sr-acc-row"><strong>${currentUser.name}</strong> &bull; ${currentUser.college || 'Developer'}</div>
          <div class="sr-acc-row">Email: <strong>${currentUser.email}</strong></div>
          <div class="sr-acc-row">Synced Progress: <strong>${solved}/50 DSA</strong> &bull; <strong>${done} Milestones</strong> &bull; <strong>Day ${ws.streak || 1} Streak</strong></div>
        </div>
        <div style="display:flex;gap:10px;margin-top:16px">
          <button id="srManualSyncBtn" class="sr-auth-submit" style="flex:1;margin:0">Sync Now</button>
          <button id="srLogoutBtn" class="sr-auth-tab" style="padding:12px 16px">Sign Out</button>
        </div>
        <p id="srAuthMsg" class="sr-auth-msg"></p>
      `;
      document.getElementById('srManualSyncBtn').onclick = async () => {
        await pushNow(true);
        document.getElementById('srAuthMsg').className = 'sr-auth-msg ok';
        document.getElementById('srAuthMsg').textContent = 'Synced & Leaderboard updated!';
      };
      document.getElementById('srLogoutBtn').onclick = async () => {
        await fetch('/api/auth', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'logout' }) });
        currentUser = null;
        updateNavBtn();
        renderModalContent('login');
      };
      return;
    }

    const isReg = mode === 'register';
    body.innerHTML = `
      <h2 style="font-family:'Space Grotesk',sans-serif;font-size:1.35rem;margin-bottom:4px">${isReg ? 'Free Cloud Sync + Leaderboard' : 'Welcome Back'}</h2>
      <p style="font-size:.85rem;color:#94a3b8">${isReg ? 'Sync your 50 DSA Sheet, 90-Day Readiness Score & streak across devices.' : 'Sign in to restore your synced StackRepo progress.'}</p>
      <div class="sr-auth-tabs">
        <button type="button" class="sr-auth-tab ${isReg ? 'active' : ''}" id="tabReg">Create Free Account</button>
        <button type="button" class="sr-auth-tab ${!isReg ? 'active' : ''}" id="tabLog">Sign In</button>
      </div>
      <form id="srAuthForm" class="sr-auth-form">
        ${isReg ? `
          <input type="text" name="name" placeholder="Full Name (shown on Leaderboard)" required maxlength="50">
          <input type="text" name="college" placeholder="College / Company (e.g. Chandigarh Univ)" maxlength="70">
          <select name="track">
            <option value="ai">Target Track: AI Engineer</option>
            <option value="sde">Target Track: SDE Placement</option>
            <option value="mern">Target Track: MERN Full-Stack</option>
          </select>
        ` : ''}
        <input type="email" name="email" placeholder="Email Address" required>
        <input type="password" name="password" placeholder="Password (min 6 chars)" required minlength="6">
        <button type="submit" class="sr-auth-submit" id="srAuthSubmit">${isReg ? 'Create Account & Sync Progress' : 'Sign In & Restore Progress'}</button>
        <p id="srAuthMsg" class="sr-auth-msg"></p>
      </form>
    `;
    document.getElementById('tabReg').onclick = () => renderModalContent('register');
    document.getElementById('tabLog').onclick = () => renderModalContent('login');
    document.getElementById('srAuthForm').onsubmit = async (e) => {
      e.preventDefault();
      const btn = document.getElementById('srAuthSubmit');
      const msg = document.getElementById('srAuthMsg');
      btn.disabled = true; msg.textContent = '';
      const fd = new FormData(e.target);
      const payload = { action: isReg ? 'register' : 'login', ...Object.fromEntries(fd.entries()) };
      try {
        const res = await fetch('/api/auth', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Authentication failed');
        currentUser = data.user;
        updateNavBtn();
        await pullAndMerge();
        msg.className = 'sr-auth-msg ok';
        msg.textContent = 'Signed in & synced! Refreshing view...';
        setTimeout(() => {
          document.getElementById('srAuthBackdrop').classList.remove('open');
          if (/workspace|dsa-sheet|leaderboard/.test(location.pathname)) location.reload();
        }, 700);
      } catch (err) {
        msg.className = 'sr-auth-msg err';
        msg.textContent = err.message;
        btn.disabled = false;
      }
    };
  }

  function openAuth(mode = 'register') {
    const bd = document.getElementById('srAuthBackdrop');
    if (!bd) return;
    renderModalContent(mode);
    bd.classList.add('open');
  }

  async function init() {
    injectStyles();
    const navActions = document.querySelector('.nav-actions');
    if (navActions && !document.getElementById('srAuthNavBtn')) {
      const btn = document.createElement('button');
      btn.id = 'srAuthNavBtn';
      btn.type = 'button';
      btn.className = 'sr-auth-btn';
      btn.innerHTML = '<i class="fa-solid fa-cloud"></i><span>Cloud Sync</span>';
      btn.onclick = () => openAuth(currentUser ? 'account' : 'register');
      navActions.appendChild(btn);
    }

    const bd = document.createElement('div');
    bd.id = 'srAuthBackdrop';
    bd.className = 'sr-auth-backdrop';
    bd.innerHTML = `<div class="sr-auth-modal" role="dialog" aria-modal="true"><button type="button" class="sr-auth-close" id="srAuthClose">&times;</button><div id="srAuthBody"></div></div>`;
    document.body.appendChild(bd);
    document.getElementById('srAuthClose').onclick = () => bd.classList.remove('open');
    bd.addEventListener('click', (e) => { if (e.target === bd) bd.classList.remove('open'); });

    try {
      const res = await fetch('/api/auth', { credentials: 'same-origin' });
      if (res.ok) {
        const d = await res.json();
        if (d.authenticated && d.user) {
          currentUser = d.user;
          updateNavBtn();
          pullAndMerge();
        }
      }
    } catch {}
  }

  window.StackRepoCloud = {
    openAuth,
    push: schedulePush,
    pushNow,
    getUser: () => currentUser
  };

  document.addEventListener('DOMContentLoaded', init);
})();
