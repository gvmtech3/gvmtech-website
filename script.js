/* ============================================================
   GVM TECH — script.js
   Features:
   - Sticky navbar with scroll effect
   - Mobile hamburger menu
   - Active nav link on scroll (Intersection Observer)
   - Reveal-on-scroll animations (Intersection Observer)
   - Dark / Light mode toggle (persisted in localStorage)
   - Smooth scroll for anchor links (polyfill-safe)
   ============================================================ */

/* ---- Cached DOM refs ---- */
const navbar      = document.getElementById('navbar');
const hamburger   = document.getElementById('hamburger');
const navLinks    = document.getElementById('navLinks');
const themeToggle = document.getElementById('themeToggle');
const htmlEl      = document.documentElement;

/* ============================================================
   1. NAVBAR – sticky style on scroll
   ============================================================ */
function handleNavbarScroll() {
  if (window.scrollY > 20) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}

window.addEventListener('scroll', handleNavbarScroll, { passive: true });
handleNavbarScroll(); // run once on load

/* ============================================================
   2. HAMBURGER – mobile menu toggle
   ============================================================ */
hamburger.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  hamburger.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', String(isOpen));
});

// Close menu when a nav link is clicked
navLinks.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  });
});

// Close menu on outside click
document.addEventListener('click', (e) => {
  if (!navbar.contains(e.target)) {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
  }
});

/* ============================================================
   3. ACTIVE NAV LINK – highlight current section
   ============================================================ */
const sections  = document.querySelectorAll('section[id]');
const navItems  = document.querySelectorAll('.nav-link');

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navItems.forEach(link => {
          link.classList.toggle(
            'active',
            link.getAttribute('href') === `#${id}`
          );
        });
      }
    });
  },
  {
    threshold: 0.35,          // 35% of section visible → activate
    rootMargin: '-10% 0px -55% 0px'
  }
);

sections.forEach(sec => sectionObserver.observe(sec));

/* ============================================================
   4. REVEAL ON SCROLL – animate elements into view
   ============================================================ */
const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target); // animate only once
      }
    });
  },
  {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  }
);

document.querySelectorAll('.reveal').forEach(el => {
  revealObserver.observe(el);
});

/* ============================================================
   5. DARK / LIGHT MODE TOGGLE
   ============================================================ */
// Apply saved theme (or respect OS preference as fallback)
function applyTheme(theme) {
  htmlEl.setAttribute('data-theme', theme);
  localStorage.setItem('gvm-theme', theme);
}

const savedTheme = localStorage.getItem('gvm-theme');
if (savedTheme) {
  applyTheme(savedTheme);
} else {
  // Default: respect OS preference
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(prefersDark ? 'dark' : 'light');
}

themeToggle.addEventListener('click', () => {
  const current = htmlEl.getAttribute('data-theme');
  applyTheme(current === 'dark' ? 'light' : 'dark');
});

/* ============================================================
   6. SMOOTH SCROLL – for older browsers that don't support
      CSS scroll-behavior on all anchor clicks
   ============================================================ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const targetId = this.getAttribute('href').slice(1);
    const target   = document.getElementById(targetId);
    if (!target) return;

    e.preventDefault();
    const navHeight = navbar.offsetHeight;
    const top       = target.getBoundingClientRect().top + window.scrollY - navHeight;

    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ============================================================
   7. HERO PARALLAX – subtle movement on mouse move
   ============================================================ */
const heroSection = document.querySelector('.hero');
const orbs        = document.querySelectorAll('.orb');

if (heroSection) {
  heroSection.addEventListener('mousemove', (e) => {
    const { innerWidth: W, innerHeight: H } = window;
    const cx = (e.clientX / W - 0.5) * 2;  // -1 → 1
    const cy = (e.clientY / H - 0.5) * 2;

    orbs.forEach((orb, i) => {
      const depth  = (i + 1) * 10;
      const tx     = cx * depth;
      const ty     = cy * depth;
      orb.style.transform = `translate(${tx}px, ${ty}px)`;
    });
  });

  // Reset on leave
  heroSection.addEventListener('mouseleave', () => {
    orbs.forEach(orb => {
      orb.style.transform = '';
    });
  });
}

/* ============================================================
   8. DYNAMIC YEAR in footer (future-proof)
   ============================================================ */
const yearEl = document.querySelector('.footer-copy');
if (yearEl) {
  const year = new Date().getFullYear();
  yearEl.textContent = `© ${year} GVM Tech. Built with passion & code.`;
}

/* ============================================================
   9. SERVICE CARD – tilt micro-interaction (subtle 3D)
   ============================================================ */
document.querySelectorAll('.service-card, .why-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect   = card.getBoundingClientRect();
    const x      = e.clientX - rect.left;
    const y      = e.clientY - rect.top;
    const cx     = rect.width  / 2;
    const cy     = rect.height / 2;
    const rotX   = ((y - cy) / cy) * -4;  // max ±4deg
    const rotY   = ((x - cx) / cx) *  4;

    card.style.transform = `translateY(-6px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    card.style.transition = 'transform 0.1s ease';
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
    card.style.transition = 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
  });
});

/* ============================================================
   DONE — GVM Tech script loaded ✓
   ============================================================ */
console.log(
  '%c GVM Tech 🚀 ',
  'background: linear-gradient(135deg, #00f5d4, #7c5cfc); color: #000; font-weight: bold; padding: 4px 8px; border-radius: 4px; font-size: 14px;'
);
