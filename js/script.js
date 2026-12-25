/* ============================================================
   YASATH CHANNULA — VANILLA JAVASCRIPT
   Zero dependencies • Works directly via file://
   ============================================================ */

(function () {
  'use strict';

  const prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ----------------------------------------------------------
     1. Sticky Glass Navbar & Active Section Highlighting
     ---------------------------------------------------------- */
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link, .mobile-nav-link');
  const sections = document.querySelectorAll('main section[id]');

  function updateNavbar() {
    if (!navbar) return;
    navbar.classList.toggle('is-scrolled', window.scrollY > 28);

    let currentId = 'home';
    const offset = 150;
    sections.forEach((sec) => {
      const top = sec.getBoundingClientRect().top;
      if (top <= offset) {
        currentId = sec.id;
      }
    });

    navLinks.forEach((link) => {
      const target = link.getAttribute('data-section');
      link.classList.toggle('is-active', target === currentId);
    });
  }

  window.addEventListener('scroll', updateNavbar, { passive: true });
  updateNavbar();

  /* ----------------------------------------------------------
     2. Mobile Glass Drawer
     ---------------------------------------------------------- */
  const navToggle = document.getElementById('nav-toggle');
  const drawer = document.getElementById('mobile-drawer');
  const drawerClose = document.getElementById('drawer-close');
  const backdrop = document.getElementById('mobile-backdrop');

  function setDrawerOpen(open) {
    if (!drawer || !navToggle) return;
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    navToggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (navToggle) navToggle.addEventListener('click', () => setDrawerOpen(true));
  if (drawerClose) drawerClose.addEventListener('click', () => setDrawerOpen(false));
  if (backdrop) backdrop.addEventListener('click', () => setDrawerOpen(false));

  document.querySelectorAll('.mobile-nav-link').forEach((link) => {
    link.addEventListener('click', () => setDrawerOpen(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setDrawerOpen(false);
  });

  /* ----------------------------------------------------------
     3. Scroll-Triggered Reveal Animations
     ---------------------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal');

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
    );

    revealEls.forEach((el) => observer.observe(el));
  }

  /* ----------------------------------------------------------
     4. Cursor-Reactive Liquid Glass Specular Spotlight
     ---------------------------------------------------------- */
  if (!prefersReducedMotion) {
    const spotlightCards = document.querySelectorAll('.glass-spotlight');
    spotlightCards.forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty('--mx', x.toFixed(1) + '%');
        card.style.setProperty('--my', y.toFixed(1) + '%');
      });
    });
  }

  /* ----------------------------------------------------------
     5. Project Category Filter
     ---------------------------------------------------------- */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');

      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });

      projectCards.forEach((card) => {
        const cat = card.getAttribute('data-category');
        const show = filter === 'all' || cat === filter;
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  /* ----------------------------------------------------------
     6. Contact Form — Route to Email & WhatsApp
     ---------------------------------------------------------- */
  const contactForm = document.getElementById('contact-form');
  const formError = document.getElementById('form-error');
  const formSuccess = document.getElementById('form-success');
  const successEmailLink = document.getElementById('success-email-link');
  const successWaLink = document.getElementById('success-wa-link');
  const copyMsgBtn = document.getElementById('copy-msg-btn');
  const sendEmailOnlyBtn = document.getElementById('send-email-only');
  const sendWaOnlyBtn = document.getElementById('send-wa-only');

  const OWNER_EMAIL = 'yasathchannula@gmail.com';
  const OWNER_WA_NUMBER = '94765908189';
  let lastFormattedMessage = '';

  function buildFormPayload() {
    const name = (document.getElementById('cf-name')?.value || '').trim();
    const email = (document.getElementById('cf-email')?.value || '').trim();
    const phone = (document.getElementById('cf-phone')?.value || '').trim();
    const service = (document.getElementById('cf-service')?.value || '').trim();
    const message = (document.getElementById('cf-message')?.value || '').trim();

    if (!name || !email || !message) {
      if (formError) {
        formError.textContent = 'Please fill in your name, email address, and message.';
      }
      return null;
    }

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!emailOk) {
      if (formError) {
        formError.textContent = 'Please enter a valid email address.';
      }
      return null;
    }

    if (formError) formError.textContent = '';

    const subject = `New Portfolio Inquiry: ${service} — ${name}`;
    const bodyLines = [
      `Hello Yasath,`,
      ``,
      `Name: ${name}`,
      `Email: ${email}`,
      phone ? `Phone/WhatsApp: ${phone}` : null,
      `Project Type: ${service}`,
      ``,
      `Message:`,
      message
    ].filter((line) => line !== null);

    const formatted = bodyLines.join('\n');
    lastFormattedMessage = formatted;

    const mailtoUrl =
      `mailto:${OWNER_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(formatted)}`;
    const waUrl =
      `https://wa.me/${OWNER_WA_NUMBER}?text=${encodeURIComponent(formatted)}`;

    if (successEmailLink) successEmailLink.href = mailtoUrl;
    if (successWaLink) successWaLink.href = waUrl;
    if (formSuccess) formSuccess.hidden = false;

    return { mailtoUrl, waUrl };
  }

  function handleContactSend(mode) {
    const payload = buildFormPayload();
    if (!payload) return;

    if (mode === 'whatsapp' || mode === 'both') {
      window.open(payload.waUrl, '_blank', 'noopener,noreferrer');
    }

    if (mode === 'email') {
      window.location.href = payload.mailtoUrl;
      showToast('Opening your email app with your pre-filled message...');
    } else if (mode === 'whatsapp') {
      showToast('Opening WhatsApp with your pre-filled message...');
    } else {
      // Slight delay so WhatsApp opens smoothly before mailto triggers
      setTimeout(() => {
        window.location.href = payload.mailtoUrl;
      }, 350);
      showToast('Prepared for both WhatsApp and Email!');
    }
  }

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleContactSend('both');
    });
  }

  if (sendEmailOnlyBtn) {
    sendEmailOnlyBtn.addEventListener('click', () => handleContactSend('email'));
  }

  if (sendWaOnlyBtn) {
    sendWaOnlyBtn.addEventListener('click', () => handleContactSend('whatsapp'));
  }

  if (copyMsgBtn) {
    copyMsgBtn.addEventListener('click', () => {
      if (!lastFormattedMessage) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(lastFormattedMessage).then(
          () => showToast('Message copied to clipboard!'),
          () => showToast('Could not copy automatically — please select and copy.')
        );
      } else {
        showToast('Clipboard unavailable — please open Email or WhatsApp.');
      }
    });
  }

  /* ----------------------------------------------------------
     7. Placeholder Link Toast Notice (No Fake URLs)
     ---------------------------------------------------------- */
  const toast = document.getElementById('glass-toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 3400);
  }

  document.querySelectorAll('[data-placeholder]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const label = el.getAttribute('data-placeholder') || 'Link';
      showToast(label + ' placeholder — update href in index.html with your real URL.');
    });
  });

  /* ----------------------------------------------------------
     7. Back to Top
     ---------------------------------------------------------- */
  const backToTop = document.getElementById('back-to-top');
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  /* ----------------------------------------------------------
     8. Subtle Ambient Background Particle Canvas
     ---------------------------------------------------------- */
  const canvas = document.getElementById('particle-canvas');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      let width = 0;
      let height = 0;
      let particles = [];
      const count = 42;

      function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
      }

      function createParticles() {
        particles = [];
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            r: Math.random() * 1.6 + 0.5,
            vx: (Math.random() - 0.5) * 0.22,
            vy: (Math.random() - 0.5) * 0.22,
            alpha: Math.random() * 0.45 + 0.15
          });
        }
      }

      function draw() {
        ctx.clearRect(0, 0, width, height);
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;

          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
          if (p.y < -10) p.y = height + 10;
          if (p.y > height + 10) p.y = -10;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(186, 218, 255, ${p.alpha})`;
          ctx.fill();
        }
        window.requestAnimationFrame(draw);
      }

      resize();
      createParticles();
      draw();
      window.addEventListener('resize', () => {
        resize();
        createParticles();
      }, { passive: true });
    }
  }
})();
