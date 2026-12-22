/**
 * TravelLog Pro v2.0
 * Author: Aniket Kumar
 * Features: Auto-Counter, Infinite Scroll Mock, Auth Simulation
 */

// --- 1. CONFIGURATION & STATE ---
function loadTravelData() {
    try {
        const raw = localStorage.getItem('travelJournals');
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : null;
    } catch (error) {
        console.warn('Invalid travelJournals in localStorage. Falling back to defaults.', error);
        return null;
    }
}

let travelData = loadTravelData() || [
    {
        id: 1,
        destination: "Santorini, Greece",
        story: "The blue domes against the sunset were exactly like the postcards. Pro tip: Visit Oia at 5 AM to beat the crowds.",
        image: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=800&q=80",
        date: "Feb 15, 2026"
    },
    {
        id: 2,
        destination: "Banff National Park, Canada",
        story: "Lake Louise is bluer than any filter can show. We hiked up to the Beehive and the view was breathtaking.",
        image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80",
        date: "Jan 22, 2026"
    }
];

// --- 2. PRELOADER & INITIALIZATION ---
window.addEventListener('load', () => {
    const preloader = document.getElementById('preloader');
    if (preloader) {
        preloader.style.opacity = '0';
        setTimeout(() => {
            preloader.style.display = 'none';
            initReveal();
        }, 800);
    }
});

// --- 3. DYNAMIC CARD RENDERING ---
function renderJournals(data = travelData) {
    const grid = document.getElementById('journalGrid');
    if (!grid) return;

    grid.innerHTML = '';

    if (data.length === 0) {
        grid.innerHTML = `<div class="reveal fade-in" style="grid-column: 1/-1; text-align: center; padding: 4rem;">
            <i class="fas fa-mountain" style="font-size: 3rem; color: var(--border); margin-bottom: 1rem;"></i>
            <p style="color: var(--text-dim);">No memories found. Time to pack your bags!</p>
        </div>`;
        return;
    }

    data.forEach((entry, index) => {
        const card = document.createElement('div');
        card.className = 'card reveal';
        card.style.transitionDelay = `${(index % 3) * 0.1}s`;

        card.innerHTML = `
            <div class="card-img-container">
                <img src="${entry.image || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828'}"
                     alt="${entry.destination}" loading="lazy">
                <div class="card-overlay">
                    <button class="delete-btn" onclick="handleDelete(${entry.id})">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </div>
            </div>
            <div class="card-body">
                <span class="card-date">${entry.date}</span>
                <h4>${entry.destination}</h4>
                <p>${entry.story}</p>
                <div class="card-footer">
                    <span><i class="far fa-user"></i> Aniket</span>
                    <span><i class="far fa-heart"></i> ${Math.floor(Math.random() * 50)}</span>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });

    setTimeout(initReveal, 100);
}

// --- 4. FORM HANDLING ---
const journalForm = document.getElementById('journalForm');
if (journalForm) {
    journalForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const destination = document.getElementById('destination').value;
        const story = document.getElementById('story').value;
        const image = document.getElementById('imageLink').value;

        const newJournal = {
            id: Date.now(),
            destination,
            story,
            image: image || "https://images.unsplash.com/photo-1488646953014-85cb44e25828",
            date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
        };

        travelData.unshift(newJournal);
        saveAndRefresh();
        journalForm.reset();

        const feed = document.getElementById('feed');
        if (feed) feed.scrollIntoView({ behavior: 'smooth' });
    });
}

function handleDelete(id) {
    if (confirm("Are you sure you want to delete this memory?")) {
        travelData = travelData.filter(item => item.id !== id);
        saveAndRefresh();
    }
}

function saveAndRefresh() {
    localStorage.setItem('travelJournals', JSON.stringify(travelData));
    renderJournals();
}

// --- 5. SEARCH ---
const searchInput = document.getElementById('searchInput');
if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const filtered = travelData.filter(item =>
            item.destination.toLowerCase().includes(term) ||
            item.story.toLowerCase().includes(term)
        );
        renderJournals(filtered);
    });
}

// --- 6. STATS COUNTER ---
const runCounters = () => {
    const counters = document.querySelectorAll('.counter');
    counters.forEach(counter => {
        if (counter.classList.contains('counted')) return;
        counter.classList.add('counted');

        const target = parseInt(counter.innerText.replace(/[^0-9]/g, ''), 10);
        const suffix = counter.innerText.replace(/[0-9,]/g, '');
        let count = 0;
        const speed = Math.max(1, target / 50);

        const update = () => {
            if (count < target) {
                count += speed;
                counter.innerText = Math.floor(count).toLocaleString() + suffix;
                requestAnimationFrame(update);
            } else {
                counter.innerText = target.toLocaleString() + suffix;
            }
        };
        update();
    });
};

// --- 7. REVEAL OBSERVER ---
function initReveal() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
                if (entry.target.classList.contains('stats-dashboard')) {
                    runCounters();
                }
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

// --- 8. ACCORDION & NAV ---
document.querySelectorAll('.accordion-header').forEach(header => {
    header.addEventListener('click', () => {
        const item = header.parentElement;
        const icon = header.querySelector('i');

        document.querySelectorAll('.accordion-item').forEach(otherItem => {
            if (otherItem !== item) {
                otherItem.classList.remove('active');
                const otherIcon = otherItem.querySelector('.accordion-header i');
                if (otherIcon) otherIcon.className = 'fas fa-plus';
            }
        });

        item.classList.toggle('active');
        if (icon) {
            icon.className = item.classList.contains('active') ? 'fas fa-minus' : 'fas fa-plus';
        }
    });
});

const navbar = document.querySelector('.navbar');
const scrollTop = document.getElementById('scrollTop');
const menuToggle = document.getElementById('menuToggle');
const mobileMenu = document.getElementById('mobileMenu');

window.addEventListener('scroll', () => {
    if (!navbar) return;

    if (window.scrollY > 100) {
        navbar.classList.add('nav-scrolled');
        if (scrollTop) scrollTop.style.display = 'flex';
    } else {
        navbar.classList.remove('nav-scrolled');
        if (scrollTop) scrollTop.style.display = 'none';
    }
});

if (scrollTop) {
    scrollTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

function closeMobileMenu() {
    if (!menuToggle || !mobileMenu) return;
    mobileMenu.classList.remove('menu-open');
    menuToggle.classList.remove('active');
    menuToggle.setAttribute('aria-expanded', 'false');
    const icon = menuToggle.querySelector('i');
    if (icon) icon.className = 'fas fa-bars';
}

if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
        const isOpen = mobileMenu.classList.toggle('menu-open');
        menuToggle.classList.toggle('active', isOpen);
        menuToggle.setAttribute('aria-expanded', String(isOpen));
        const icon = menuToggle.querySelector('i');
        if (icon) icon.className = isOpen ? 'fas fa-xmark' : 'fas fa-bars';
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
            if (window.innerWidth <= 768) closeMobileMenu();
        });
    });

    document.addEventListener('click', (event) => {
        if (window.innerWidth > 768) return;
        const target = event.target;
        if (!(target instanceof Element)) return;
        if (!mobileMenu.contains(target) && !menuToggle.contains(target)) {
            closeMobileMenu();
        }
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 768) closeMobileMenu();
    });
}

// --- 9. AUTH SIMULATION ---
const loginBtn = document.getElementById('loginNavBtn');
const modal = document.getElementById('modalOverlay');
const loginForm = document.getElementById('loginForm');
const userBadge = document.getElementById('userBadge');
const closeModal = document.querySelector('.close-modal');

if (loginBtn && modal) {
    loginBtn.onclick = () => {
        modal.style.display = 'flex';
    };
}

if (closeModal && modal) {
    closeModal.onclick = () => {
        modal.style.display = 'none';
    };
}

if (loginForm) {
    loginForm.onsubmit = (e) => {
        e.preventDefault();

        if (modal) modal.style.display = 'none';
        if (loginBtn) loginBtn.style.display = 'none';
        if (userBadge) userBadge.classList.remove('hidden');

        const toast = document.createElement('div');
        toast.className = 'toast-welcome';
        Object.assign(toast.style, {
            position: 'fixed',
            bottom: '20px',
            left: '20px',
            background: 'linear-gradient(135deg, #38bdf8 0%, #818cf8 100%)',
            color: 'white',
            padding: '1rem 2rem',
            borderRadius: '12px',
            zIndex: '10000',
            boxShadow: '0 10px 15px rgba(0,0,0,0.3)',
            animation: 'fadeInUp 0.5s forwards'
        });
        toast.innerText = "Welcome Back, Aniket!";
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 500);
        }, 4000);
    };
}

// INITIAL RENDER
renderJournals();
