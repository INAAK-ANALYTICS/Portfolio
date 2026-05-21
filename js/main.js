/**
 * main.js — Theophilus Nyame Portfolio
 * Loads /data/site-data.json, populates every section,
 * and wires up all UI interactions.
 */

/* ============================================================
   SMALL UTILITIES
============================================================ */
function $(id) { return document.getElementById(id); }
function setText(id, val) { const el = $(id); if (el) el.textContent = val; }

/* ============================================================
   NAVBAR — scroll state + mobile menu + active link
============================================================ */
function initNavbar() {
  const bar    = $('navbar');
  const toggle = $('navToggle');
  const links  = $('navLinks');

  window.addEventListener('scroll', () => {
    bar.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    toggle.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  });

  // Close mobile menu when a link is clicked
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      links.classList.remove('open');
      toggle.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Highlight active link while scrolling
  const sections = document.querySelectorAll('section[id]');
  window.addEventListener('scroll', () => {
    const y = window.scrollY + 100;
    sections.forEach(sec => {
      const link = document.querySelector(`.nav-link[href="#${sec.id}"]`);
      if (!link) return;
      const top = sec.offsetTop;
      link.classList.toggle('active', y >= top && y < top + sec.offsetHeight);
    });
  }, { passive: true });
}

/* ============================================================
   COUNTER ANIMATION
============================================================ */
function animateCounters() {
  document.querySelectorAll('.stat-num').forEach(el => {
    const target = parseInt(el.dataset.target, 10) || 0;
    const start  = performance.now();
    const dur    = 1200;
    (function tick(now) {
      const p = Math.min((now - start) / dur, 1);
      // ease out
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.floor(eased * target);
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = target;
    })(start);
  });
}

/* ============================================================
   SKILLS TABS
============================================================ */
function initSkillsTabs() {
  const tabs = document.querySelectorAll('.tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));

      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      const panel = $(`panel-${tab.dataset.tab}`);
      if (panel) {
        panel.classList.add('active');
        // Trigger bar animations for newly revealed panel
        panel.querySelectorAll('.skill-fill').forEach(fill => {
          fill.style.width = fill.dataset.w;
        });
      }
    });
  });
}

/* ============================================================
   REVEAL ON SCROLL
============================================================ */
function initReveal() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      // Animate any skill bars inside the newly revealed element
      e.target.querySelectorAll('.skill-fill').forEach(fill => {
        fill.style.width = fill.dataset.w;
      });
      obs.unobserve(e.target);
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
}

/* ============================================================
   BACK TO TOP
============================================================ */
function initBackToTop() {
  const btn = $('backTop');
  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 450);
  }, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ============================================================
   LIGHTBOX
============================================================ */
function initLightbox() {
  const lb      = $('lightbox');
  const lbImg   = $('lbImg');
  const lbCap   = $('lbCaption');
  const lbClose = $('lbClose');

  window.openLightbox = (src, cap) => {
    lbImg.src = src;
    lbImg.alt = cap;
    lbCap.textContent = cap;
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
  };

  function close() {
    lb.hidden = true;
    lbImg.src = '';
    document.body.style.overflow = '';
  }

  lbClose.addEventListener('click', close);
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}

/* ============================================================
   RENDER HELPERS
============================================================ */

function renderHero(data) {
  const p = data.profile || {};
  setText('hero-name',       p.name    || 'Theophilus Nyame');
  setText('hero-title',      p.title   || '');
  setText('hero-tagline',    p.tagline || '');
  setText('hero-bio',        p.bio     || '');
  setText('hero-university', p.university ? p.university.replace('University of Mines and Technology, ', 'UMaT, ') : '');

  // Update counter targets from data
  const s = data.stats || {};
  const targets = [$('hero-stats')?.querySelectorAll('.stat-num')];
  document.querySelectorAll('.stat-num').forEach((el, i) => {
    const vals = [s.projects || 6, s.certificates || 4, s.experience || 2, s.skills || 23];
    if (vals[i] !== undefined) el.dataset.target = vals[i];
  });

  // Profile photo
  if (p.avatar) {
    const img = $('hero-avatar');
    const ph  = $('hero-avatar-ph');
    if (img) {
      img.src = p.avatar;
      img.onload  = () => { img.classList.remove('hidden'); if (ph) ph.classList.add('hidden'); };
      img.onerror = () => {}; // leave placeholder visible
    }
  }

  // CV buttons
  const cvPath = p.cvPath || '#';
  [$('hero-cv-btn'), $('nav-cv-link')].forEach(btn => {
    if (!btn) return;
    btn.href = cvPath;
    if (cvPath !== '#') btn.setAttribute('download', '');
  });
}

function renderAbout(data) {
  const p = data.profile || {};
  setText('about-bio',       p.bio);
  setText('about-bio2',      p.bio2);
  setText('about-university',p.university);
  setText('about-degree',    p.degree);
  setText('about-location',  p.location);

  const emailLink = $('about-email');
  if (emailLink) { emailLink.href = `mailto:${p.email}`; emailLink.textContent = p.email; }

  // Contact section
  const cEmail = $('contact-email');
  const cText  = $('contact-email-text');
  const cLoc   = $('contact-location');
  if (cEmail) cEmail.href = `mailto:${p.email}`;
  if (cText)  cText.textContent = p.email;
  if (cLoc)   cLoc.textContent  = p.location;

  // About photo
  if (p.avatar) {
    const img = $('about-avatar');
    const ph  = $('about-avatar-ph');
    if (img) {
      img.src = p.avatar;
      img.onload  = () => { img.classList.remove('hidden'); if (ph) ph.classList.add('hidden'); };
      img.onerror = () => {};
    }
  }

  // CV buttons in about section
  const cvBtn = $('about-cv-btn');
  if (cvBtn && p.cvPath) { cvBtn.href = p.cvPath; cvBtn.setAttribute('download', ''); }
}

function renderReasons(data) {
  const grid = $('reasons-grid');
  if (!grid || !data.reasons) return;

  grid.innerHTML = (data.reasons || []).map(r => `
    <div class="reason-card reveal">
      <div class="reason-icon"><i class="fas ${r.icon}"></i></div>
      <div>
        <h3>${r.title}</h3>
        <p>${r.description}</p>
      </div>
    </div>
  `).join('');
}

function renderSkills(data) {
  const sk = data.skills || {};

  function buildBars(containerId, items) {
    const el = $(containerId);
    if (!el) return;
    el.innerHTML = (items || []).map(item => `
      <div class="skill-row reveal">
        <div class="skill-row-header">
          <span class="skill-name">${item.name}</span>
          <span class="skill-pct">${item.level}%</span>
        </div>
        <div class="skill-track">
          <div class="skill-fill" data-w="${item.level}%" style="width:0"></div>
        </div>
      </div>
    `).join('');
  }

  buildBars('skills-technical',  sk.technical);
  buildBars('skills-datascience', sk.datascience);

  // Animate the initially-visible (technical) tab bars right away
  const techBars = document.querySelectorAll('#panel-technical .skill-fill');
  // Small delay so the DOM has painted
  setTimeout(() => {
    techBars.forEach(fill => { fill.style.width = fill.dataset.w; });
  }, 300);

  // Soft skills
  const softEl = $('skills-soft');
  if (softEl && sk.soft) {
    const icons = ['fa-lightbulb','fa-search','fa-comments','fa-users','fa-brain','fa-star','fa-clock'];
    softEl.innerHTML = (sk.soft || []).map((name, i) => `
      <div class="soft-tag reveal">
        <i class="fas ${icons[i % icons.length]}"></i>
        ${name}
      </div>
    `).join('');
  }
}

function renderProjects(data) {
  const grid = $('projects-grid');
  if (!grid || !data.projects) return;

  const fallbackIcons = [
    'fa-leaf','fa-graduation-cap','fa-chart-bar','fa-wind','fa-tint','fa-dollar-sign'
  ];

  grid.innerHTML = (data.projects || []).map((p, i) => `
    <article class="project-card reveal reveal-d${(i % 3) + 1}">
      <div class="project-thumb">
        ${p.image
          ? `<img src="${p.image}" alt="${p.title}" loading="lazy"
                  onerror="this.parentElement.innerHTML='<div class=\\'project-thumb-ph\\'><i class=\\'fas ${fallbackIcons[i % fallbackIcons.length]}\\'></i></div>'">`
          : `<div class="project-thumb-ph"><i class="fas ${fallbackIcons[i % fallbackIcons.length]}"></i></div>`
        }
        ${p.featured ? '<span class="featured-badge">Featured</span>' : ''}
      </div>
      <div class="project-body">
        <h3 class="project-title">${p.title}</h3>
        <p class="project-desc">${p.description}</p>
        <div class="project-tools">
          ${(p.tools || []).map(t => `<span class="tool-tag">${t}</span>`).join('')}
        </div>
        <div class="project-links">
          ${p.github ? `<a href="${p.github}" target="_blank" rel="noopener" class="project-link">
            <i class="fab fa-github"></i> GitHub</a>` : ''}
          ${p.demo   ? `<a href="${p.demo}"   target="_blank" rel="noopener" class="project-link">
            <i class="fas fa-external-link-alt"></i> Live Demo</a>` : ''}
        </div>
      </div>
    </article>
  `).join('');
}

function renderCertificates(data) {
  const grid = $('certs-grid');
  if (!grid || !data.certificates) return;

  grid.innerHTML = (data.certificates || []).map(c => `
    <div class="cert-card reveal">
      <div class="cert-thumb">
        ${c.image
          ? `<img src="${c.image}" alt="${c.title}" loading="lazy" onerror="this.style.display='none'">`
          : `<i class="fas fa-award"></i>`
        }
      </div>
      <div class="cert-body">
        <p class="cert-title">${c.title}</p>
        <p class="cert-issuer">${c.issuer}</p>
        <p class="cert-date">${c.date}</p>
        ${c.link && c.link !== '#'
          ? `<a href="${c.link}" target="_blank" rel="noopener" class="cert-link">
               <i class="fas fa-external-link-alt"></i> View Certificate
             </a>`
          : ''
        }
      </div>
    </div>
  `).join('');
}

function renderGallery(data) {
  const grid = $('gallery-grid');
  if (!grid || !data.gallery) return;

  grid.innerHTML = (data.gallery || []).map(item => `
    <div class="gallery-item reveal"
         role="button"
         tabindex="0"
         aria-label="View: ${item.caption}"
         onclick="openLightbox('${item.image}', '${item.caption}')"
         onkeydown="if(event.key==='Enter')openLightbox('${item.image}','${item.caption}')">
      ${item.image
        ? `<img src="${item.image}" alt="${item.caption}" loading="lazy"
                onerror="this.style.display='none'">`
        : `<div class="gallery-item-ph"><i class="fas fa-image"></i><span>${item.caption}</span></div>`
      }
      <div class="gallery-overlay">
        <p class="gallery-cap">${item.caption || ''}</p>
      </div>
    </div>
  `).join('');
}

function renderSocial(data) {
  const items = data.social || [];

  // Contact section social links
  const socEl = $('social-links');
  if (socEl) {
    socEl.innerHTML = items.map(s => `
      <a href="${s.url}"
         target="${s.url.startsWith('mailto') ? '_self' : '_blank'}"
         rel="noopener"
         class="soc-link"
         aria-label="${s.platform}">
        <i class="${s.icon}"></i>
        ${s.platform}
      </a>
    `).join('');
  }

  // Footer social icons
  const footerSocEl = $('footer-social');
  if (footerSocEl) {
    footerSocEl.innerHTML = items.map(s => `
      <a href="${s.url}"
         target="${s.url.startsWith('mailto') ? '_self' : '_blank'}"
         rel="noopener"
         class="footer-soc-link"
         aria-label="${s.platform}">
        <i class="${s.icon}"></i>
      </a>
    `).join('');
  }
}

function renderFooter(data) {
  const yearEl = $('footer-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

/* ============================================================
   LOAD DATA
   Checks localStorage for an admin draft first,
   then falls back to the static JSON file.
============================================================ */
async function loadData() {
  const draft = localStorage.getItem('tn_portfolio_draft');
  if (draft) {
    try {
      const parsed = JSON.parse(draft);
      console.info('[Portfolio] Using admin draft from localStorage.');
      return parsed;
    } catch (e) {
      console.warn('[Portfolio] Could not parse draft, falling back to file.');
    }
  }

  const res = await fetch('data/site-data.json');
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/* ============================================================
   INIT
============================================================ */
async function init() {
  try {
    const data = await loadData();

    renderHero(data);
    renderAbout(data);
    renderReasons(data);
    renderSkills(data);
    renderProjects(data);
    renderCertificates(data);
    renderGallery(data);
    renderSocial(data);
    renderFooter(data);

    initNavbar();
    initSkillsTabs();
    initLightbox();
    initBackToTop();

    // Run reveal observer after DOM is fully populated
    setTimeout(() => {
      initReveal();
      animateCounters();
    }, 80);

  } catch (err) {
    console.error('[Portfolio] Failed to load data:', err);
    // Still boot the UI even without data
    initNavbar();
    initLightbox();
    initBackToTop();
  }
}

document.addEventListener('DOMContentLoaded', init);
