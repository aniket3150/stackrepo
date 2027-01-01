/**
 * StackRepo GSAP ScrollTrigger & Micro-Interactions Engine (v7.0)
 * - Scrubbed Top Scroll Progress Bar
 * - Choreographed Hero Entrance Timeline + Animated Metric Counters
 * - ScrollTrigger.batch Stagger Reveals across Bento Cards, Tools & Chips
 * - Subtle Scroll-Scrubbed Hero Parallax
 * - Tactile Micro-Interactions: Magnetic Buttons, 3D Card Tilt, Radial Spotlight, Click Ripple
 */
(function () {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  // 1. Tactile Click Ripple on all .btn and .filter-pill elements
  document.addEventListener('click', (e) => {
    const target = e.target.closest('.btn, .filter-pill');
    if (!target || reduced) return;
    const rect = target.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const rip = document.createElement('span');
    rip.className = 'sr-ripple';
    rip.style.width = rip.style.height = size + 'px';
    rip.style.left = (e.clientX - rect.left - size / 2) + 'px';
    rip.style.top = (e.clientY - rect.top - size / 2) + 'px';
    target.appendChild(rip);
    setTimeout(() => rip.remove(), 580);
  });

  // 2. Desktop Fine-Pointer Micro-Interactions: Radial Spotlight + Subtle 3D Tilt
  if (finePointer && !reduced) {
    document.querySelectorAll('.bento-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        card.style.setProperty('--mx', x + 'px');
        card.style.setProperty('--my', y + 'px');
        const rx = ((y / r.height) - 0.5) * -4.2;
        const ry = ((x / r.width) - 0.5) * 4.2;
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
      }, { passive: true });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });

    // Subtle 3D hover tilt on the Hero Console
    const consoleShell = document.querySelector('.console-shell');
    if (consoleShell) {
      consoleShell.addEventListener('mousemove', (e) => {
        const r = consoleShell.getBoundingClientRect();
        const rx = ((e.clientY - r.top) / r.height - 0.5) * -3.5;
        const ry = ((e.clientX - r.left) / r.width - 0.5) * 3.5;
        consoleShell.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      }, { passive: true });
      consoleShell.addEventListener('mouseleave', () => {
        consoleShell.style.transform = '';
      });
    }
  }

  // 3. GSAP + ScrollTrigger Choreography
  if (typeof window.gsap === 'undefined' || reduced) return;
  const gsap = window.gsap;
  if (typeof window.ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(window.ScrollTrigger);
  }

  document.documentElement.classList.add('gsap-ready');

  // 3a. Top Scroll Progress Hairline (Scrubbed)
  const progBar = document.getElementById('scrollProgressBar');
  if (progBar && window.ScrollTrigger) {
    gsap.to(progBar, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: document.documentElement,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.15
      }
    });
  }

  // 3b. Magnetic Buttons using GSAP quickTo spring physics
  if (finePointer) {
    document.querySelectorAll('.btn-magnetic').forEach((btn) => {
      const xTo = gsap.quickTo(btn, 'x', { duration: 0.35, ease: 'power3.out' });
      const yTo = gsap.quickTo(btn, 'y', { duration: 0.35, ease: 'power3.out' });
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.22;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.22;
        xTo(Math.max(-10, Math.min(10, dx)));
        yTo(Math.max(-7, Math.min(7, dy)));
      }, { passive: true });
      btn.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
    });
  }

  // 3c. Hero Entrance Timeline
  const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  heroTl
    .from('.hero .eyebrow', { y: 18, opacity: 0, duration: 0.55 })
    .from('.hero h1', { y: 28, opacity: 0, duration: 0.7 }, '-=0.35')
    .from('.hero .hero-desc', { y: 20, opacity: 0, duration: 0.6 }, '-=0.45')
    .from('.hero .btn-row .btn', { y: 18, opacity: 0, stagger: 0.1, duration: 0.55 }, '-=0.4')
    .from('.hero .metric-item', { y: 16, opacity: 0, stagger: 0.07, duration: 0.5 }, '-=0.35')
    .from('.console-shell', { y: 30, opacity: 0, scale: 0.97, duration: 0.75 }, '-=0.55');

  // 3d. Animated Hero Metric Count-Up
  document.querySelectorAll('.hero-metrics strong[data-count]').forEach((el) => {
    const endVal = parseInt(el.dataset.count, 10);
    if (isNaN(endVal)) return;
    const obj = { val: 0 };
    gsap.to(obj, {
      val: endVal,
      duration: 1.3,
      delay: 0.25,
      ease: 'power2.out',
      onUpdate: () => { el.textContent = Math.round(obj.val) + (el.dataset.suffix || ''); }
    });
  });

  // 3e. ScrollTrigger Batch Stagger Reveals (Crisp 8pt Choreography)
  if (window.ScrollTrigger) {
    window.ScrollTrigger.batch('.reveal', {
      start: 'top 88%',
      once: true,
      onEnter: (batch) => {
        gsap.to(batch, {
          opacity: 1,
          y: 0,
          duration: 0.68,
          stagger: 0.065,
          ease: 'power3.out',
          clearProps: 'transform'
        });
      }
    });

    // Subtle Scroll-Scrubbed Parallax on the 3D Hero Canvas
    const heroCanvas = document.getElementById('threeHeroCanvas');
    if (heroCanvas) {
      gsap.to(heroCanvas, {
        y: 88,
        opacity: 0.25,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true
        }
      });
    }

    // Smooth Vault Chip Wave Reveal
    const chips = document.querySelectorAll('.vault-chip');
    if (chips.length) {
      window.ScrollTrigger.batch('.vault-chip', {
        start: 'top 90%',
        once: true,
        onEnter: (batch) => {
          gsap.fromTo(batch,
            { opacity: 0, y: 14, scale: 0.96 },
            { opacity: 1, y: 0, scale: 1, duration: 0.45, stagger: 0.03, ease: 'power2.out', clearProps: 'transform' }
          );
        }
      });
    }
  } else {
    // Graceful fallback if ScrollTrigger fails to load
    document.querySelectorAll('.reveal').forEach((el) => { el.style.opacity = '1'; el.style.transform = 'none'; });
  }
})();
