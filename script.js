(function () {
  'use strict';

  /* ===========================================================
     HEADER — shrink / blur on scroll
  =========================================================== */
  const header = document.getElementById('siteHeader');
  const scrollTopBtn = document.getElementById('scrollTopBtn');

  function onScroll() {
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 40);
    scrollTopBtn.classList.toggle('visible', y > 500);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  scrollTopBtn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ===========================================================
     MOBILE MENU
  =========================================================== */
  const hamburgerBtn = document.getElementById('hamburgerBtn');
  const mobileMenu = document.getElementById('mobileMenu');

  function closeMobileMenu() {
    hamburgerBtn.classList.remove('open');
    mobileMenu.classList.remove('open');
    hamburgerBtn.setAttribute('aria-expanded', 'false');
  }

  hamburgerBtn.addEventListener('click', function () {
    const isOpen = mobileMenu.classList.toggle('open');
    hamburgerBtn.classList.toggle('open', isOpen);
    hamburgerBtn.setAttribute('aria-expanded', String(isOpen));
  });

  document.querySelectorAll('.mobile-link, .mobile-menu .btn').forEach(function (link) {
    link.addEventListener('click', closeMobileMenu);
  });

  /* ===========================================================
     SMOOTH SCROLL FOR ANCHOR LINKS (with fixed-header offset)
  =========================================================== */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      const id = this.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const offset = 90;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });

  /* ===========================================================
     SCROLL REVEAL ANIMATIONS
  =========================================================== */
  const revealEls = document.querySelectorAll('.reveal-up');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
    );
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in-view'); });
  }

  /* ===========================================================
     ACTIVE NAV STATE ON SCROLL (header nav + side nav)
  =========================================================== */
  const sections = ['home', 'services', 'about', 'trainers', 'contact']
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  const navLinks = document.querySelectorAll('.nav-link');
  const sideLinks = document.querySelectorAll('.side-link');

  function setActiveLink(links, id) {
    links.forEach(function (link) {
      const match = link.getAttribute('href') === '#' + id;
      link.classList.toggle('active-link', match && link.classList.contains('nav-link'));
      link.classList.toggle('active', match && link.classList.contains('side-link'));
    });
  }

  if ('IntersectionObserver' in window && sections.length) {
    const navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActiveLink(navLinks, entry.target.id);
            setActiveLink(sideLinks, entry.target.id);
          }
        });
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
    );
    sections.forEach(function (sec) { navObserver.observe(sec); });
  }

  /* ===========================================================
     HERO STAT COUNTERS
  =========================================================== */
  const statEls = document.querySelectorAll('.hero-stat-num');
  let statsAnimated = false;

  function animateCounters() {
    if (statsAnimated) return;
    statsAnimated = true;
    statEls.forEach(function (el) {
      const target = parseInt(el.getAttribute('data-count'), 10) || 0;
      const duration = 1400;
      const start = performance.now();

      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.floor(eased * target).toLocaleString();
        if (progress < 1) requestAnimationFrame(tick);
        else el.textContent = target.toLocaleString();
      }
      requestAnimationFrame(tick);
    });
  }

  const heroStatsEl = document.querySelector('.hero-stats');
  if (heroStatsEl && 'IntersectionObserver' in window) {
    const statsObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounters();
            statsObserver.disconnect();
          }
        });
      },
      { threshold: 0.4 }
    );
    statsObserver.observe(heroStatsEl);
  } else {
    animateCounters();
  }

  /* ===========================================================
     CONTACT FORM VALIDATION (client-side only)
  =========================================================== */
  const form = document.getElementById('contactForm');
  const successMsg = document.getElementById('formSuccess');

  function showError(fieldId, message) {
    const errEl = document.getElementById('err-' + fieldId);
    const input = document.getElementById('cf-' + fieldId);
    if (errEl) errEl.textContent = message || '';
    if (input) input.classList.toggle('invalid', Boolean(message));
  }

  function validateForm() {
    let valid = true;
    const name = document.getElementById('cf-name').value.trim();
    const email = document.getElementById('cf-email').value.trim();
    const phone = document.getElementById('cf-phone').value.trim();
    const message = document.getElementById('cf-message').value.trim();

    if (!name) { showError('name', 'Please enter your name.'); valid = false; }
    else showError('name', '');

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) { showError('email', 'Please enter your email.'); valid = false; }
    else if (!emailPattern.test(email)) { showError('email', 'Please enter a valid email.'); valid = false; }
    else showError('email', '');

    if (phone && !/^[0-9+()\-\s]{7,}$/.test(phone)) { showError('phone', 'Please enter a valid phone number.'); valid = false; }
    else showError('phone', '');

    if (!message) { showError('message', 'Please tell us how we can help.'); valid = false; }
    else showError('message', '');

    return valid;
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validateForm()) {
        successMsg.classList.remove('visible');
        return;
      }
      successMsg.classList.add('visible');
      form.reset();
      setTimeout(function () { successMsg.classList.remove('visible'); }, 6000);
    });

    ['name', 'email', 'phone', 'message'].forEach(function (field) {
      const input = document.getElementById('cf-' + field);
      if (input) input.addEventListener('input', function () { showError(field, ''); });
    });
  }

  /* ===========================================================
     SUBTLE PARALLAX ON HERO GLOWS
  =========================================================== */
  const glow1 = document.querySelector('.hero-glow-1');
  const glow2 = document.querySelector('.hero-glow-2');
  let ticking = false;

  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      const y = window.scrollY;
      if (glow1) glow1.style.transform = 'translateY(' + y * 0.12 + 'px)';
      if (glow2) glow2.style.transform = 'translateY(' + y * -0.08 + 'px)';
      ticking = false;
    });
  }, { passive: true });

  /* ===========================================================
     FOOTER YEAR
  =========================================================== */
  const yearEl = document.getElementById('footerYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

})();