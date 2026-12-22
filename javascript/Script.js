/**
 * Project: Portfolio/BiharResult.live 
 * Features: Mobile Nav, Smooth Animations, Contact Modals, Auto-Sliders
 */

// =========================================
// 1. MAIN INITIALIZATION
// =========================================
document.addEventListener("DOMContentLoaded", () => {
    initMobileMenu();        // Hamburger & Dropdown Logic
    initHireMeButton();      // CTA, Ripple & Modal Triggers
    initScrollAnimations();  // Intersection Observers & GSAP
    initTypingEffect();      // Hero Text Typing
    initProjectSliders();    // Auto-scrolling Project Cards
    initPopupForm();         // Main Contact Form
    initIdeaForm();          // Idea Modal Form
    initProfessionalMotion(); // Global UI motion polish
});

// =========================================
// 2. MOBILE NAVIGATION & DROPDOWNS
// =========================================
function initMobileMenu() {
    const hamburger = document.querySelector(".hamburger");
    const navMenu = document.querySelector(".nav-menu");
    const dropdowns = document.querySelectorAll('.dropdown');

    if (hamburger && navMenu) {
        hamburger.addEventListener("click", (e) => {
            e.stopPropagation();
            hamburger.classList.toggle("active");
            navMenu.classList.toggle("active");
        });

        document.querySelectorAll(".nav-menu li a:not(.dropbtn)").forEach(link => {
            link.addEventListener("click", () => {
                hamburger.classList.remove("active");
                navMenu.classList.remove("active");
            });
        });
    }

    dropdowns.forEach(dropdown => {
        const dropBtn = dropdown.querySelector('.dropbtn');
        if (dropBtn) {
            dropBtn.addEventListener('click', (e) => {
                if (window.innerWidth <= 1024) {
                    e.preventDefault();
                    e.stopPropagation();
                    dropdowns.forEach((other) => {
                        if (other !== dropdown) other.classList.remove('active');
                    });
                    dropdown.classList.toggle('active');
                }
            });
        }
    });

    document.addEventListener("click", (e) => {
        if (!e.target.closest(".dropdown")) {
            dropdowns.forEach(d => d.classList.remove("active"));
        }
        if (navMenu && navMenu.classList.contains("active") && !e.target.closest(".nav") && !e.target.closest(".hamburger")) {
            hamburger.classList.remove("active");
            navMenu.classList.remove("active");
        }
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 1024) {
            if(hamburger) hamburger.classList.remove("active");
            if(navMenu) navMenu.classList.remove("active");
            dropdowns.forEach(d => d.classList.remove("active"));
        }
    });
}

// =========================================
// 3. UTILITIES: CODE COPY ENGINE
// =========================================
function copyCode(button) {
    const container = button.closest('.sr-code-container');
    if (!container) return;

    const codeElement = container.querySelector('code');
    if (!codeElement) return;

    const codeText = codeElement.innerText;

    navigator.clipboard.writeText(codeText).then(() => {
        const originalHTML = button.innerHTML;
        button.innerHTML = '<i class="fa-solid fa-check"></i> Copied!';
        button.classList.add('copied');
        button.style.pointerEvents = 'none';

        setTimeout(() => {
            button.innerHTML = originalHTML;
            button.classList.remove('copied');
            button.style.pointerEvents = 'auto';
        }, 2000);
    }).catch(err => {
        button.innerHTML = '<i class="fa-solid fa-xmark"></i> Error';
        setTimeout(() => {
            button.innerHTML = '<i class="fa-regular fa-copy"></i> Copy';
        }, 2000);
    });
}

// =========================================
// 4. HIRE ME & MODAL TRIGGERS
// =========================================
function initHireMeButton() {
    const hireBtn = document.getElementById("hireMeBtn");
    const hireMeClassBtn = document.querySelector(".hire-me-btn");
    const navContactLink = document.querySelector('.contact-trigger');

    const openContactModal = (e) => {
        if(e) e.preventDefault();
        const contactOverlay = document.getElementById('contactOverlay'); 
        if (contactOverlay) {
            contactOverlay.style.display = 'flex';
            document.body.style.overflow = 'hidden'; 
        }
    };

    // Combined Ripple effect + Modal Trigger
    const handleButtonClick = function(e) {
        let ripple = document.createElement("span");
        ripple.classList.add("ripple-effect");
        let rect = e.currentTarget.getBoundingClientRect();
        ripple.style.left = (e.clientX - rect.left) + "px";
        ripple.style.top = (e.clientY - rect.top) + "px";
        this.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);
        openContactModal(e);
    };

    if (hireBtn) hireBtn.addEventListener("click", handleButtonClick);
    if (hireMeClassBtn) hireMeClassBtn.addEventListener("click", handleButtonClick);
    if (navContactLink) navContactLink.addEventListener("click", openContactModal);
}

// =========================================
// 5. SCROLL & GSAP ANIMATIONS
// =========================================
function initScrollAnimations() {
    // Skill Cards
    const skillObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) entry.target.classList.add('visible');
        });
    }, { threshold: 0.1 });
    document.querySelectorAll('.skill-card').forEach(skill => skillObserver.observe(skill));

    // Timeline Items
    const timelineItems = document.querySelectorAll('.timeline-item');
    const timelineObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = 1;
                    entry.target.style.transform = 'translateX(0)';
                }, index * 200);
                timelineObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });

    timelineItems.forEach(item => {
        item.style.opacity = 0;
        item.style.transform = 'translateX(30px)';
        item.style.transition = 'all 0.6s ease-out';
        timelineObserver.observe(item);
    });

    // GSAP Introduction
    if (typeof gsap !== 'undefined') {
        const introSection = document.querySelector(".intro");
        if(introSection) {
            const tl = gsap.timeline();
            tl.from(".nav", { y: -100, opacity: 0, duration: 1 })
              .from(".intro-text-1 h1", { x: -50, opacity: 0, duration: 0.8 }, "-=0.5")
              .from(".intro-text-2 h1", { x: -50, opacity: 0, duration: 0.8 }, "-=0.6")
              .from(".intro-text-3", { opacity: 0, duration: 1 }, "-=0.4")
              .from(".img", { scale: 0.8, opacity: 0, duration: 1, ease: "back.out(1.7)" }, "-=0.8");
        }
    }
}

// =========================================
// 6. TEXT TYPING EFFECT
// =========================================
function initTypingEffect() {
    const texts = ["Production-Ready Projects", "Architected Roadmaps"];
    let textIndex = 0;
    let charIndex = 0;
    const typingTextElement = document.getElementById("typed-text");

    if (!typingTextElement) return;

    function type() {
        if (charIndex < texts[textIndex].length) {
            typingTextElement.textContent += texts[textIndex].charAt(charIndex);
            charIndex++;
            setTimeout(type, 100);
        } else {
            setTimeout(erase, 2000);
        }
    }

    function erase() {
        if (charIndex > 0) {
            typingTextElement.textContent = texts[textIndex].substring(0, charIndex - 1);
            charIndex--;
            setTimeout(erase, 50);
        } else {
            textIndex = (textIndex + 1) % texts.length;
            setTimeout(type, 500);
        }
    }
    type();
}

// =========================================
// 7. PROJECT SLIDERS
// =========================================
function initProjectSliders() {
    const scrollers = document.querySelectorAll(".projects-scroller");
    scrollers.forEach((scroller) => {
        let isPaused = false;
        function autoScroll() {
            if (isPaused) return;
            const card = scroller.querySelector(".project-card");
            if (!card) return;
            const cardWidth = card.offsetWidth;
            const gap = 40; 
            const maxScroll = scroller.scrollWidth - scroller.clientWidth;
            if (scroller.scrollLeft >= maxScroll - 10) {
                scroller.scrollTo({ left: 0, behavior: "smooth" });
            } else {
                scroller.scrollBy({ left: cardWidth + gap, behavior: "smooth" });
            }
        }
        setInterval(autoScroll, 4000);
        ["mouseenter", "touchstart"].forEach(evt => scroller.addEventListener(evt, () => isPaused = true));
        ["mouseleave", "touchend"].forEach(evt => scroller.addEventListener(evt, () => {
            setTimeout(() => isPaused = false, 2000);
        }));
    });
}

// =========================================
// 8. CONTACT FORM (POPUP & SUCCESS)
// =========================================
function initPopupForm() {
    const overlay = document.getElementById('contactOverlay');
    const closeBtn = document.getElementById('closeContact');
    const contactForm = document.getElementById('stackContactForm');
    const formView = document.getElementById('srFormView');
    const successView = document.getElementById('srSuccessView');
    const scriptURL = '/api/leads';

    if (closeBtn) closeBtn.addEventListener('click', closeContactModal);

    window.addEventListener('click', (e) => {
        if (e.target === overlay) closeContactModal();
    });

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const submitBtn = document.getElementById('submitContact');
            submitBtn.disabled = true;
            submitBtn.innerHTML = 'Executing Transmission... <i class="fa-solid fa-sync fa-spin"></i>';

            fetch(scriptURL, { method: 'POST', body: new FormData(contactForm)})
                .then(response => {
                    if(formView) formView.style.opacity = '0';
                    setTimeout(() => {
                        if(formView) formView.style.display = 'none';
                        if(successView) successView.style.display = 'block';
                        submitBtn.disabled = false;
                        submitBtn.innerHTML = 'Execute Dispatch <i class="fa-solid fa-terminal"></i>';
                    }, 300);
                    contactForm.reset();
                })
                .catch(error => {
                    alert("Transmission failed. Please check payload.");
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = 'Retry Dispatch <i class="fa-solid fa-terminal"></i>';
                });
        });
    }
}

function closeContactModal() {
    const overlay = document.getElementById('contactOverlay');
    const formView = document.getElementById('srFormView');
    const successView = document.getElementById('srSuccessView');
    const contactForm = document.getElementById('stackContactForm');

    if (overlay) overlay.style.display = 'none';
    document.body.style.overflow = 'auto'; // Restore scroll
    
    if (formView) { formView.style.display = 'block'; formView.style.opacity = '1'; }
    if (successView) successView.style.display = 'none';
    if (contactForm) contactForm.reset();
}

// =========================================
// 9. IDEA PROPOSAL FORM
// =========================================
function initIdeaForm() {
    const ideaModal = document.getElementById('ideaModal');
    const openBtn = document.getElementById('openIdeaModalBtn');
    const closeBtn = document.querySelector('.close-idea-btn');
    const ideaForm = document.getElementById('ideaForm');
    const formContainer = document.getElementById('ideaFormContainer');
    const successMsg = document.getElementById('ideaSuccessMsg');
    const scriptURL = '/api/leads';

    if (openBtn && ideaModal) {
        openBtn.addEventListener('click', () => {
            ideaModal.style.display = 'flex';
            if(formContainer) { formContainer.style.display = 'block'; formContainer.style.opacity = '1'; }
            if(successMsg) successMsg.style.display = 'none';
        });
    }

    if (closeBtn && ideaModal) {
        closeBtn.addEventListener('click', () => {
            ideaModal.style.display = 'none';
        });
    }

    if (ideaForm) {
        ideaForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = ideaForm.querySelector('button');
            const originalText = btn.innerText;
            btn.innerText = "Deploying Proposal...";

            fetch(scriptURL, { method: 'POST', body: new FormData(ideaForm)})
                .then(response => {
                    if(formContainer) formContainer.style.opacity = '0';
                    setTimeout(() => {
                        if(formContainer) formContainer.style.display = 'none';
                        if(successMsg) successMsg.style.display = 'block';
                    }, 300);
                    ideaForm.reset();
                    btn.innerText = originalText;
                })
                .catch(error => {
                    console.error('Error!', error.message);
                    btn.innerText = "Submit Proposal";
                });
        });
    }
}

// =========================================
// 10. PROFESSIONAL MOTION SYSTEM
// =========================================
function initProfessionalMotion() {
    const isMobile = window.matchMedia("(max-width: 900px)").matches;
    document.body.setAttribute("data-motion", isMobile ? "subtle" : "balanced");
    document.body.setAttribute("data-visual", "startup");

    const nav = document.querySelector(".nav");
    const onScroll = () => {
        if (!nav) return;
        nav.classList.toggle("scrolled", window.scrollY > 16);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const revealTargets = document.querySelectorAll(
        "section, .eng-card, .project-card, .skill-card, .tech-card, .sr-widget, .blog-list-item, .grid-item, .road-stage, .stat-card"
    );

    revealTargets.forEach((el, i) => {
        if (!el.classList.contains("reveal-item")) {
            el.classList.add("reveal-item");
            el.style.setProperty("--reveal-delay", `${(i % 8) * 45}ms`);
        }
    });

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

    document.querySelectorAll(".reveal-item").forEach((el) => revealObserver.observe(el));
}
