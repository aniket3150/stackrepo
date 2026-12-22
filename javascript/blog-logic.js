/* StackRepo: Engineering Vault Logic
    Consolidated Logic for: News, Search, Toggle, and Widgets
*/

document.addEventListener("DOMContentLoaded", () => {
    // 1. Initialize visibility (Show first 6 blogs)
    resetInitialVisibility();

    // 2. Fetch External Data
    getTechStatus();
    fetchTechNews();
});

// --- 1. SCROLL PROGRESS BAR ---
window.onscroll = function() {
    const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = (winScroll / height) * 100;
    const progressBar = document.getElementById("progressBar");
    if (progressBar) progressBar.style.width = scrolled + "%";
};

// --- 2. BLOG ACCORDION TOGGLE ---
function toggleBlog(id) {
    const panel = document.getElementById(id);
    const allPanels = document.querySelectorAll('.blog-content-panel');
    
    // Close other panels for a clean look
    allPanels.forEach(p => {
        if(p.id !== id) p.classList.remove('active');
    });

    panel.classList.toggle('active');
}

// --- 3. SEARCH & LOAD MORE LOGIC ---
const INITIAL_VISIBLE = 6;

function resetInitialVisibility() {
    const blogs = document.querySelectorAll('.blog-list-item');
    const viewMoreArea = document.querySelector('.view-more-area');

    blogs.forEach((blog, index) => {
        if (index >= INITIAL_VISIBLE) {
            blog.style.display = "none";
            blog.classList.add('hidden-post');
        } else {
            blog.style.display = "flex";
            blog.classList.remove('hidden-post');
        }
    });

    if (blogs.length <= INITIAL_VISIBLE) {
        if (viewMoreArea) viewMoreArea.style.display = "none";
    }
}

function showAllBlogs() {
    const blogs = document.querySelectorAll('.blog-list-item');
    blogs.forEach(blog => {
        blog.style.display = "flex";
        blog.classList.remove('hidden-post');
    });
    document.querySelector('.view-more-area').style.display = "none";
}

function filterBlogs() {
    const input = document.getElementById('blogSearch').value.toLowerCase();
    const blogs = document.querySelectorAll('.blog-list-item');
    const viewMoreArea = document.querySelector('.view-more-area');
    const noResults = document.getElementById('noResults');
    let hasMatch = false;

    blogs.forEach(blog => {
        const title = blog.querySelector('h3').innerText.toLowerCase();
        if (title.includes(input)) {
            blog.style.display = "flex";
            hasMatch = true;
        } else {
            blog.style.display = "none";
        }
    });

    // Handle UI states based on search input
    if (input === "") {
        resetInitialVisibility();
        if (viewMoreArea) viewMoreArea.style.display = "block";
        if (noResults) noResults.style.display = "none";
    } else {
        if (viewMoreArea) viewMoreArea.style.display = "none";
        if (noResults) noResults.style.display = hasMatch ? "none" : "block";
    }
}

// --- 4. TECH STATUS WIDGET (ipapi) ---
async function getTechStatus() {
    const statusDiv = document.getElementById('user-info');
    try {
        // Fetching just the IP and basic info
        const res = await fetch('https://ipapi.co/json/');
        if (!res.ok) throw new Error("API Limit reached");
        const data = await res.json();
        
        statusDiv.innerHTML = `
            NODE: ${data.city || 'Unknown'}<br>
            IP: ${data.ip ? data.ip.substring(0, 8) : 'Hidden'}...<br>
            NET: ${data.org ? data.org.substring(0, 15) : 'Private'}...<br>
            STATUS: <span style="color:#10b981; font-weight:bold;">ONLINE</span>
        `;
    } catch (e) {
        // Professional Fallback
        statusDiv.innerHTML = `
            NODE: Offline<br>
            IP: Localhost<br>
            STATUS: <span style="color:#ef4444; font-weight:bold;">API_LIMIT_REACHED</span>
        `;
    }
}

// --- 5. REAL-TIME TECH NEWS (RSS-to-JSON) ---
async function fetchTechNews() {
    const newsContainer = document.getElementById('news-feed');
    // Using a proxy to bypass CORS for Google News Tech Feed
    const rssUrl = 'https://news.google.com/rss/search?q=technology&hl=en-IN&gl=IN&ceid=IN:en';
    const proxyUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`;

    try {
        const response = await fetch(proxyUrl);
        const data = await response.json();

        if (data.status === 'ok') {
            newsContainer.innerHTML = data.items.slice(0, 5).map(article => `
                <a href="${article.link}" 
                   target="_blank" 
                   rel="noopener noreferrer" 
                   class="news-item" 
                   onclick="event.stopPropagation();">
                    <i class="fa-solid fa-bolt-lightning"></i>
                    <span>${article.title}</span>
                </a>
            `).join('');
        } else {
            throw new Error();
        }
    } catch (e) {
        newsContainer.innerHTML = `<div class="news-item"><span>Feed currently unavailable.</span></div>`;
    }
}

// --- 6. COFFEE METER LOGIC ---
function brewCoffee() {
    const countEl = document.getElementById('coffee-count');
    if (countEl) {
        let count = parseInt(countEl.innerText);
        countEl.innerText = count + 1;
        
        // Visual feedback
        const btn = document.querySelector('.coffee-btn');
        btn.innerHTML = '<i class="fa-solid fa-check"></i> Brewed!';
        setTimeout(() => {
            btn.innerHTML = '<i class="fa-solid fa-plus"></i> Brew One';
        }, 1500);
    }
}
// Newsletter Submission Logic
const newsletterForm = document.getElementById('newsletter-form');
if (newsletterForm) {
    newsletterForm.addEventListener('submit', e => {
        e.preventDefault();
        const msg = document.getElementById('newsletter-msg');
        const btn = newsletterForm.querySelector('button');
        const originalHtml = btn.innerHTML;
        
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Syncing...';
        btn.disabled = true;

        const scriptURL = '/api/leads';
        const rawEmail = (newsletterForm.querySelector('input[type="email"]')?.value || '').trim();
        const d = new Date();
        const formData = new FormData();
        formData.append('Name', 'Newsletter Subscriber');
        formData.append('Phone', '-');
        formData.append('Email', rawEmail);
        formData.append('Subject', '[Newsletter] 2 AM Club Signup');
        formData.append('Message', 'Subscribed via Engineering Vault (' + (window.location.pathname || 'blog.html') + ')');
        formData.append('Date', `${d.getMonth()+1}/${d.getDate()}/${d.getFullYear()}`);

        fetch(scriptURL, { method: 'POST', body: formData })
            .then(() => {
                if (msg) msg.style.display = 'block';
                newsletterForm.style.display = 'none';
            })
            .catch(error => {
                btn.innerHTML = 'Error. Try again?';
                btn.disabled = false;
                console.error('Newsletter error:', error.message);
                setTimeout(() => { btn.innerHTML = originalHtml; }, 3000);
            });
    });
}