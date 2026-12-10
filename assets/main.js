// assets/main.js — shared shell logic
(function () {
  const $ = (id) => document.getElementById(id);
  const D = window.SITE_DATA;
  const F = window.FILL_STATE;

  // Fill identity placeholders
  function fillIdentity() {
    document.querySelectorAll('[data-fill="name"]').forEach((el) => { el.textContent = D.name; });
    document.querySelectorAll('[data-fill="program"]').forEach((el) => { el.textContent = D.program; });
    document.querySelectorAll('[data-fill="subject"]').forEach((el) => { el.textContent = D.subject; });
    document.querySelectorAll('[data-fill="subjectCode"]').forEach((el) => { el.textContent = D.subjectCode; });
    document.querySelectorAll('[data-fill="instructor"]').forEach((el) => { el.textContent = D.instructor; });
    document.querySelectorAll('[data-fill="school"]').forEach((el) => { el.textContent = D.school; });
    document.querySelectorAll('[data-fill="semester"]').forEach((el) => { el.textContent = D.semester; });
    document.querySelectorAll('[data-fill="schoolYear"]').forEach((el) => { el.textContent = D.schoolYear; });
    document.querySelectorAll('[data-fill="intro"]').forEach((el) => { el.textContent = D.intro; });
    document.querySelectorAll('[data-fill="advocacy"]').forEach((el) => { el.textContent = D.advocacy; });
  }

  // Completeness ring
  function updateRing() {
    const pct = F.totalWeight();
    const ring = $('progressRing');
    const label = $('progressLabel');
    if (ring) {
      const r = 14;
      const c = 2 * Math.PI * r;
      const offset = c * (1 - pct / 100);
      const fg = ring.querySelector('.ring-fg');
      if (fg) { fg.style.strokeDasharray = c; fg.style.strokeDashoffset = offset; }
      ring.setAttribute('aria-valuenow', pct);
      ring.setAttribute('aria-valuetext', `Portfolio ${pct}% complete`);
    }
    if (label) label.textContent = `${pct}% complete`;
  }

  // Theme toggle
  const themeBtn = $('themeToggle');
  if (themeBtn) {
    const saved = localStorage.getItem('theme');
    if (saved) document.documentElement.setAttribute('data-theme', saved);
    themeBtn.addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
      const next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
    });
  }

  // Mobile menu
  const menuBtn = $('menuBtn');
  const menuPanel = $('menuPanel');
  if (menuBtn && menuPanel) {
    menuBtn.addEventListener('click', () => {
      const open = menuPanel.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open);
      menuBtn.innerHTML = open
        ? '<svg class="icon"><use href="#i-close"/></svg>'
        : '<svg class="icon"><use href="#i-menu"/></svg>';
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        menuPanel.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Progress popover
  const progressBtn = $('progressBtn');
  const progressPopover = $('progressPopover');
  if (progressBtn && progressPopover) {
    progressBtn.addEventListener('click', () => {
      const open = progressPopover.classList.toggle('open');
      progressBtn.setAttribute('aria-expanded', open);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        progressPopover.classList.remove('open');
        progressBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Back to top
  const btt = $('backToTop');
  if (btt) {
    window.addEventListener('scroll', () => {
      btt.classList.toggle('visible', window.scrollY > window.innerHeight);
    });
    btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // Print
  const printBtn = $('printBtn');
  if (printBtn) printBtn.addEventListener('click', () => window.print());

  // Skip link focus
  const skip = document.querySelector('.skip-link');
  if (skip) skip.addEventListener('click', (e) => {
    e.preventDefault();
    const target = document.querySelector('main');
    if (target) { target.setAttribute('tabindex', '-1'); target.focus(); }
  });

  fillIdentity();
  updateRing();
})();
