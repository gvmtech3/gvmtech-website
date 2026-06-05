/* ============================================================
   GVM TECH v2.0 — script.js
   All original features preserved + major additions:
   - Page loader with progress bar
   - Custom cursor with hover states
   - Animated stat counters
   - Floating particles system
   - Improved scroll reveal (stagger)
   - Active nav with smooth scroll offset
   - Back-to-top button
   - Hero parallax (mouse + scroll)
   - Dark/light toggle with localStorage
   ============================================================ */

/* ---- DOM Cache ---- */
const navbar      = document.getElementById('navbar');
const hamburger   = document.getElementById('hamburger');
const navLinks    = document.getElementById('navLinks');
const themeToggle = document.getElementById('themeToggle');
const htmlEl      = document.documentElement;
const pageLoader  = document.getElementById('pageLoader');
const backToTop   = document.getElementById('backToTop');
const cursorDot   = document.getElementById('cursorDot');
const cursorRing  = document.getElementById('cursorRing');

/* ============================================================
   1. PAGE LOADER
   ============================================================ */
window.addEventListener('load', () => {
  setTimeout(() => {
    pageLoader?.classList.add('hidden');
    // Trigger hero entrance once loader is gone
    document.querySelectorAll('.fade-in').forEach(el => {
      el.style.animationPlayState = 'running';
    });
  }, 1900);
});

// Pause hero animations until loader done
document.querySelectorAll('.fade-in').forEach(el => {
  el.style.animationPlayState = 'paused';
});

/* ============================================================
   2. CUSTOM CURSOR
   ============================================================ */
let mouseX = 0, mouseY = 0;
let ringX = 0, ringY = 0;
let cursorAnimId;

function animateCursor() {
  // Dot follows mouse instantly
  if (cursorDot) {
    cursorDot.style.left = mouseX + 'px';
    cursorDot.style.top  = mouseY + 'px';
  }
  // Ring lags behind smoothly
  ringX += (mouseX - ringX) * 0.15;
  ringY += (mouseY - ringY) * 0.15;
  if (cursorRing) {
    cursorRing.style.left = ringX + 'px';
    cursorRing.style.top  = ringY + 'px';
  }
  cursorAnimId = requestAnimationFrame(animateCursor);
}

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
}, { passive: true });

// Expand ring on interactive elements
document.addEventListener('mouseover', (e) => {
  if (e.target.closest('a, button, .service-card, .why-card, .contact-card, .stack-pill')) {
    document.body.classList.add('cursor-hover');
  }
});
document.addEventListener('mouseout', (e) => {
  if (e.target.closest('a, button, .service-card, .why-card, .contact-card, .stack-pill')) {
    document.body.classList.remove('cursor-hover');
  }
});

// Only run on non-touch devices
if (window.matchMedia('(pointer: fine)').matches) {
  animateCursor();
}

/* ============================================================
   3. THEME TOGGLE — preserve original localStorage logic
   ============================================================ */
function applyTheme(theme) {
  htmlEl.setAttribute('data-theme', theme);
  localStorage.setItem('gvm-theme', theme);
}

const savedTheme = localStorage.getItem('gvm-theme');
if (savedTheme) {
  applyTheme(savedTheme);
} else {
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(prefersDark ? 'dark' : 'light');
}

themeToggle?.addEventListener('click', () => {
  const current = htmlEl.getAttribute('data-theme');
  applyTheme(current === 'dark' ? 'light' : 'dark');
});

/* ============================================================
   4. NAVBAR — sticky + scrolled class
   ============================================================ */
function handleNavbarScroll() {
  if (window.scrollY > 24) {
    navbar?.classList.add('scrolled');
    backToTop?.classList.toggle('visible', window.scrollY > 400);
  } else {
    navbar?.classList.remove('scrolled');
    backToTop?.classList.remove('visible');
  }
}

window.addEventListener('scroll', handleNavbarScroll, { passive: true });
handleNavbarScroll();

/* ============================================================
   5. HAMBURGER — mobile nav
   ============================================================ */
hamburger?.addEventListener('click', () => {
  const isOpen = navLinks?.classList.toggle('open');
  hamburger.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', String(isOpen));
  // Prevent body scroll when menu open
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

navLinks?.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    hamburger?.classList.remove('open');
    hamburger?.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  });
});

document.addEventListener('click', (e) => {
  if (!navbar?.contains(e.target)) {
    navLinks?.classList.remove('open');
    hamburger?.classList.remove('open');
    document.body.style.overflow = '';
  }
});

/* ============================================================
   6. SMOOTH SCROLL — with nav offset
   ============================================================ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const targetId = this.getAttribute('href').slice(1);
    if (!targetId) return;
    const target = document.getElementById(targetId);
    if (!target) return;
    e.preventDefault();
    const navHeight = navbar?.offsetHeight || 72;
    const top = target.getBoundingClientRect().top + window.scrollY - navHeight;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ============================================================
   7. ACTIVE NAV — Intersection Observer
   ============================================================ */
const sections = document.querySelectorAll('section[id]');
const navItems = document.querySelectorAll('.nav-link');

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navItems.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  },
  { threshold: 0.3, rootMargin: '-10% 0px -55% 0px' }
);
sections.forEach(sec => sectionObserver.observe(sec));

/* ============================================================
   8. SCROLL REVEAL — staggered children
   ============================================================ */
const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
);
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* ============================================================
   9. ANIMATED STAT COUNTERS
   ============================================================ */
function animateCounter(el, target, duration = 1800) {
  let start = 0;
  const step = (timestamp) => {
    if (!start) start = timestamp;
    const progress = Math.min((timestamp - start) / duration, 1);
    // Ease out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(eased * target);
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = target;
  };
  requestAnimationFrame(step);
}

const statObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.getAttribute('data-count'), 10);
        if (!isNaN(target)) {
          animateCounter(el, target);
          observer.unobserve(el);
        }
      }
    });
  },
  { threshold: 0.5 }
);
document.querySelectorAll('.stat-num[data-count]').forEach(el => statObserver.observe(el));

/* ============================================================
   10. PARTICLES — hero floating particles
   ============================================================ */
function createParticles() {
  const container = document.getElementById('particles');
  if (!container) return;

  const count = 28;
  const colors = ['#00e5c4', '#8b5cf6', '#fb7185', '#fbbf24'];

  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const color = colors[Math.floor(Math.random() * colors.length)];
    const size  = Math.random() * 2.5 + 1;
    const dur   = (Math.random() * 10 + 8) + 's';
    const delay = (Math.random() * 8) + 's';
    const left  = Math.random() * 100 + '%';

    p.style.cssText = `
      left: ${left};
      bottom: 0;
      width: ${size}px;
      height: ${size}px;
      background: ${color};
      box-shadow: 0 0 ${size * 2}px ${color};
      --dur: ${dur};
      --delay: ${delay};
      animation-duration: ${dur};
      animation-delay: ${delay};
    `;
    container.appendChild(p);
  }
}
createParticles();

/* ============================================================
   11. HERO PARALLAX — mouse movement + scroll depth
   ============================================================ */
const heroSection = document.querySelector('.hero');
const orbs = document.querySelectorAll('.orb');
const heroBgImg = document.querySelector('.hero-bg-img img');

if (heroSection) {
  heroSection.addEventListener('mousemove', (e) => {
    const { innerWidth: W, innerHeight: H } = window;
    const cx = (e.clientX / W - 0.5) * 2;
    const cy = (e.clientY / H - 0.5) * 2;

    orbs.forEach((orb, i) => {
      const depth = (i + 1) * 12;
      orb.style.transform = `translate(${cx * depth}px, ${cy * depth}px)`;
    });
  });

  heroSection.addEventListener('mouseleave', () => {
    orbs.forEach(orb => { orb.style.transform = ''; });
  });
}

// Scroll parallax for hero bg
window.addEventListener('scroll', () => {
  if (!heroBgImg) return;
  const scrollY = window.scrollY;
  const heroH = heroSection?.offsetHeight || window.innerHeight;
  if (scrollY < heroH) {
    heroBgImg.style.transform = `scale(1.05) translateY(${scrollY * 0.15}px)`;
  }
}, { passive: true });

/* ============================================================
   12. SERVICE CARD 3D TILT
   ============================================================ */
document.querySelectorAll('.service-card, .why-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x    = e.clientX - rect.left;
    const y    = e.clientY - rect.top;
    const cx   = rect.width  / 2;
    const cy   = rect.height / 2;
    const rotX = ((y - cy) / cy) * -4;
    const rotY = ((x - cx) / cx) *  4;

    card.style.transform =
      `translateY(-8px) scale(1.01) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    card.style.transition = 'transform 0.08s linear';
    card.style.perspective = '800px';
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
    card.style.transition = 'all 0.45s cubic-bezier(0, 0, 0.2, 1)';
  });
});

/* ============================================================
   13. BACK TO TOP
   ============================================================ */
backToTop?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ============================================================
   14. DUPLICATE STACK PILLS — infinite scroll effect
   ============================================================ */
const stackTrack = document.querySelector('.stack-track');
if (stackTrack) {
  // Clone all pills to create seamless loop
  const pills = [...stackTrack.children];
  pills.forEach(pill => {
    const clone = pill.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    stackTrack.appendChild(clone);
  });
}

/* ============================================================
   15. FOOTER YEAR
   ============================================================ */
const footerYear = document.getElementById('footerYear');
if (footerYear) {
  footerYear.textContent = new Date().getFullYear();
}

/* ============================================================
   16. CONTACT CARD — ripple click effect
   ============================================================ */
document.querySelectorAll('.contact-card').forEach(card => {
  card.addEventListener('click', function(e) {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const ripple = document.createElement('span');
    ripple.style.cssText = `
      position: absolute;
      left: ${x}px;
      top: ${y}px;
      width: 0; height: 0;
      background: rgba(0,229,196,0.15);
      border-radius: 50%;
      transform: translate(-50%, -50%);
      animation: ripple 0.6s ease-out forwards;
      pointer-events: none;
      z-index: 10;
    `;
    card.style.position = 'relative';
    card.style.overflow = 'hidden';
    card.appendChild(ripple);
    setTimeout(() => ripple.remove(), 700);
  });
});

// Inject ripple keyframe once
const style = document.createElement('style');
style.textContent = `
  @keyframes ripple {
    to { width: 300px; height: 300px; opacity: 0; }
  }
`;
document.head.appendChild(style);

/* ============================================================
   17. PERF: Lazy-load non-critical images
   ============================================================ */
if ('loading' in HTMLImageElement.prototype) {
  // Native lazy loading supported — nothing extra needed
} else {
  // Fallback for older browsers via IntersectionObserver
  const lazyImages = document.querySelectorAll('img[loading="lazy"]');
  const imgObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        if (img.dataset.src) {
          img.src = img.dataset.src;
        }
        observer.unobserve(img);
      }
    });
  });
  lazyImages.forEach(img => imgObserver.observe(img));
}

/* ============================================================
   DONE — GVM Tech v2.0 ✓
   ============================================================ */
console.log(
  '%c GVM Tech 🚀 v2.0 ',
  'background: linear-gradient(135deg, #00e5c4, #8b5cf6, #fb7185); color: #fff; font-weight: bold; padding: 6px 12px; border-radius: 6px; font-size: 14px;'
);