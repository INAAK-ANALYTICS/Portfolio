/**
 * admin.js — Portfolio Admin Dashboard
 *
 * SECURITY NOTE:
 * The password below is stored in plain text in this JavaScript file.
 * This is a front-end-only convenience gate — not real authentication.
 * Anyone who can view this file can see or change the password.
 * This dashboard is intended for personal use only.
 *
 * TO CHANGE YOUR PASSWORD: update the string below.
 */
const ADMIN_PASSWORD = 'admin2026';

/* ============================================================
   UTILS
============================================================ */
function $(id) { return document.getElementById(id); }
function qsa(sel, ctx) { return [...(ctx || document).querySelectorAll(sel)]; }

let data = null; // working copy of the portfolio data
let editingId = {}; // tracks which item is being edited per section

function uid(prefix) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
}

function toast(msg, type = 'success') {
  const el = $('toast');
  el.textContent = msg;
  el.className = `toast toast-${type} show`;
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), 3000);
}

/* ============================================================
   AUTH
============================================================ */
function initAuth() {
  const loginScreen = $('loginScreen');
  const adminShell  = $('adminShell');

  // Check session
  if (sessionStorage.getItem('tn_auth') === '1') {
    loginScreen.classList.add('hidden');
    adminShell.classList.remove('hidden');
    loadData();
    return;
  }

  function tryLogin() {
    if ($('loginPwd').value === ADMIN_PASSWORD) {
      sessionStorage.setItem('tn_auth', '1');
      loginScreen.classList.add('hidden');
      adminShell.classList.remove('hidden');
      $('loginError').classList.add('hidden');
      loadData();
    } else {
      $('loginError').classList.remove('hidden');
      $('loginPwd').value = '';
      $('loginPwd').focus();
    }
  }

  $('loginBtn').addEventListener('click', tryLogin);
  $('loginPwd').addEventListener('keydown', e => { if (e.key === 'Enter') tryLogin(); });

  $('logoutBtn').addEventListener('click', () => {
    sessionStorage.removeItem('tn_auth');
    location.reload();
  });
}

/* ============================================================
   LOAD DATA
============================================================ */
async function loadData() {
  const draft = localStorage.getItem('tn_portfolio_draft');
  if (draft) {
    try {
      data = JSON.parse(draft);
      boot();
      toast('Loaded draft from browser storage');
      return;
    } catch (e) {
      console.warn('Draft parse failed, loading file');
    }
  }

  try {
    const res = await fetch('data/site-data.json');
    if (!res.ok) throw new Error('Fetch failed');
    data = await res.json();
    boot();
  } catch (err) {
    console.error(err);
    toast('Could not load site-data.json', 'error');
    // Fallback to empty structure
    data = {
      profile: {}, reasons: [],
      skills: { technical: [], datascience: [], soft: [] },
      projects: [], certificates: [], gallery: [], social: [], stats: {}
    };
    boot();
  }
}

function saveDraft() {
  if (!data) return;
  localStorage.setItem('tn_portfolio_draft', JSON.stringify(data, null, 2));
  toast('Draft saved ✓');
}

/* ============================================================
   BOOT — wire up everything after data loads
============================================================ */
function boot() {
  initSidebar();
  initTopbar();
  renderOverview();
  fillProfileForm();
  renderProjectsList();
  renderSkillsList();
  renderCertsList();
  renderGalleryList();
  renderSocialList();
  fillCvTab();

  initProjectModal();
  initCertModal();
  initGalleryModal();
  initSocialModal();
  initExport();
  initSkillSubTabs();
  initCvPreview();

  $('globalSaveBtn')?.addEventListener('click', saveDraft);
}

/* ============================================================
   SIDEBAR NAV
============================================================ */
function initSidebar() {
  const pages = {
    overview:     'Overview',
    profile:      'Profile Settings',
    projects:     'Manage Projects',
    skills:       'Manage Skills',
    certificates: 'Manage Certificates',
    gallery:      'Manage Gallery',
    social:       'Manage Social Links',
    cv:           'CV / Resume',
    export:       'Export Data'
  };

  qsa('.snav-item').forEach(item => {
    item.addEventListener('click', () => {
      qsa('.snav-item').forEach(i => i.classList.remove('active'));
      qsa('.tab-page').forEach(p => p.classList.remove('active'));
      item.classList.add('active');
      $(`page-${item.dataset.page}`)?.classList.add('active');
      $('topbarTitle').textContent = pages[item.dataset.page] || '';
      if (item.dataset.page === 'export') refreshExportPreview();
      // close sidebar on mobile
      $('sidebar')?.classList.remove('open');
    });
  });
}

function initTopbar() {
  $('topbarToggle')?.addEventListener('click', () => {
    $('sidebar')?.classList.toggle('open');
  });
  $('previewBtn')?.addEventListener('click', () => window.open('index.html', '_blank'));
}

/* ============================================================
   OVERVIEW
============================================================ */
function renderOverview() {
  const total = (data.skills?.technical?.length || 0)
              + (data.skills?.datascience?.length || 0)
              + (data.skills?.soft?.length || 0);

  $('ov-projects').textContent = data.projects?.length     ?? 0;
  $('ov-certs').textContent    = data.certificates?.length ?? 0;
  $('ov-skills').textContent   = total;
  $('ov-gallery').textContent  = data.gallery?.length      ?? 0;
  $('ov-cv-path').textContent  = data.profile?.cvPath      || 'Not set';
}

/* ============================================================
   PROFILE
============================================================ */
function fillProfileForm() {
  const p = data.profile || {};
  const fields = {
    'pf-name': p.name, 'pf-title': p.title, 'pf-tagline': p.tagline,
    'pf-bio': p.bio, 'pf-bio2': p.bio2, 'pf-university': p.university,
    'pf-degree': p.degree, 'pf-email': p.email, 'pf-phone': p.phone,
    'pf-location': p.location, 'pf-avatar': p.avatar
  };
  Object.entries(fields).forEach(([id, val]) => {
    const el = $(id); if (el) el.value = val || '';
  });

  $('saveProfileBtn')?.addEventListener('click', () => {
    data.profile = {
      ...data.profile,
      name:       $('pf-name').value.trim(),
      title:      $('pf-title').value.trim(),
      tagline:    $('pf-tagline').value.trim(),
      bio:        $('pf-bio').value.trim(),
      bio2:       $('pf-bio2').value.trim(),
      university: $('pf-university').value.trim(),
      degree:     $('pf-degree').value.trim(),
      email:      $('pf-email').value.trim(),
      phone:      $('pf-phone').value.trim(),
      location:   $('pf-location').value.trim(),
      avatar:     $('pf-avatar').value.trim()
    };
    saveDraft();
    renderOverview();
  });
}

/* ============================================================
   PROJECTS
============================================================ */
function renderProjectsList() {
  const list = $('projectsList');
  const items = data.projects || [];
  if (!list) return;

  if (!items.length) {
    list.innerHTML = '<div class="empty-state">No projects yet. Click Add Project to get started.</div>';
    return;
  }

  list.innerHTML = items.map(p => `
    <div class="item-row">
      <div class="item-info">
        <div class="item-title">${p.title}</div>
        <div class="item-sub">${(p.tools || []).slice(0, 4).join(' · ')}</div>
      </div>
      <div class="item-actions">
        <button class="btn btn-sm btn-ghost" onclick="openProjectModal('${p.id}')">
          <i class="fas fa-pen"></i> Edit
        </button>
        <button class="btn btn-sm btn-danger" onclick="deleteProject('${p.id}')">
          <i class="fas fa-trash-alt"></i>
        </button>
      </div>
    </div>
  `).join('');
}

function initProjectModal() {
  $('addProjectBtn')?.addEventListener('click', () => openProjectModal(null));
  $('closeProjectModal')?.addEventListener('click', () => { $('projectModal').hidden = true; });
  $('cancelProjectModal')?.addEventListener('click', () => { $('projectModal').hidden = true; });

  $('saveProjectModal')?.addEventListener('click', () => {
    const title = $('pm-title').value.trim();
    if (!title) { toast('Title is required', 'error'); return; }

    const tools = $('pm-tools').value.split(',').map(t => t.trim()).filter(Boolean);
    const item = {
      id:          editingId.project || uid('proj'),
      title,
      description: $('pm-desc').value.trim(),
      tools,
      image:       $('pm-image').value.trim(),
      github:      $('pm-github').value.trim(),
      demo:        $('pm-demo').value.trim(),
      featured:    $('pm-featured').value === 'true'
    };

    data.projects = data.projects || [];
    if (editingId.project) {
      const idx = data.projects.findIndex(p => p.id === editingId.project);
      if (idx > -1) data.projects[idx] = item;
    } else {
      data.projects.push(item);
    }

    $('projectModal').hidden = true;
    renderProjectsList();
    renderOverview();
    saveDraft();
  });
}

window.openProjectModal = function(id) {
  editingId.project = id;
  const p = id ? (data.projects || []).find(p => p.id === id) : null;

  $('projectModalTitle').textContent = id ? 'Edit Project' : 'Add Project';
  $('pm-title').value    = p?.title       || '';
  $('pm-desc').value     = p?.description || '';
  $('pm-tools').value    = (p?.tools || []).join(', ');
  $('pm-image').value    = p?.image       || '';
  $('pm-github').value   = p?.github      || '';
  $('pm-demo').value     = p?.demo        || '';
  $('pm-featured').value = p?.featured ? 'true' : 'false';
  $('projectModal').hidden = false;
};

window.deleteProject = function(id) {
  if (!confirm('Delete this project?')) return;
  data.projects = data.projects.filter(p => p.id !== id);
  renderProjectsList();
  renderOverview();
  saveDraft();
};

/* ============================================================
   SKILLS
============================================================ */
function initSkillSubTabs() {
  qsa('.sstab').forEach(tab => {
    tab.addEventListener('click', () => {
      qsa('.sstab').forEach(t => t.classList.remove('active'));
      qsa('.sskill-panel').forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      $(`sp-${tab.dataset.sp}`)?.classList.add('active');
    });
  });
}

function renderSkillsList() {
  renderBarSkills('technical');
  renderBarSkills('datascience');
  renderSoftSkills();
}

function renderBarSkills(type) {
  const container = $(`list-${type}`);
  if (!container) return;
  const items = data.skills?.[type] || [];

  if (!items.length) {
    container.innerHTML = '<div class="empty-state">No skills yet.</div>';
    return;
  }

  container.innerHTML = items.map((s, i) => `
    <div class="skill-edit-row">
      <input type="text" value="${s.name}"
             onchange="updateSkillField('${type}',${i},'name',this.value)"
             placeholder="Skill name" />
      <input type="range" min="5" max="100" value="${s.level}"
             oninput="updateSkillField('${type}',${i},'level',+this.value);
                      this.nextElementSibling.textContent=this.value+'%'" />
      <span class="skill-pct-display">${s.level}%</span>
      <button class="btn btn-sm btn-danger" onclick="deleteBarSkill('${type}',${i})">
        <i class="fas fa-trash-alt"></i>
      </button>
    </div>
  `).join('');
}

function renderSoftSkills() {
  const list = $('list-soft');
  if (!list) return;
  const items = data.skills?.soft || [];

  if (!items.length) {
    list.innerHTML = '<div class="empty-state">No soft skills yet.</div>';
    return;
  }

  list.innerHTML = items.map((s, i) => `
    <div class="item-row">
      <div class="item-info" style="flex:1">
        <input type="text" value="${s}" style="border:1px solid var(--gray-200)"
               onchange="updateSoftSkill(${i}, this.value)" />
      </div>
      <button class="btn btn-sm btn-danger" onclick="deleteSoftSkill(${i})">
        <i class="fas fa-trash-alt"></i>
      </button>
    </div>
  `).join('');
}

window.addBarSkill = function(type) {
  data.skills = data.skills || {};
  data.skills[type] = data.skills[type] || [];
  data.skills[type].push({ name: 'New Skill', level: 75 });
  renderBarSkills(type);
};

window.updateSkillField = function(type, idx, field, val) {
  if (data.skills?.[type]?.[idx]) data.skills[type][idx][field] = val;
};

window.deleteBarSkill = function(type, idx) {
  data.skills[type].splice(idx, 1);
  renderBarSkills(type);
  saveDraft();
};

window.addSoftSkill = function() {
  data.skills = data.skills || {};
  data.skills.soft = data.skills.soft || [];
  data.skills.soft.push('New Skill');
  renderSoftSkills();
};
window.updateSoftSkill = function(idx, val) {
  if (data.skills?.soft) data.skills.soft[idx] = val;
};
window.deleteSoftSkill = function(idx) {
  data.skills.soft.splice(idx, 1);
  renderSoftSkills();
  saveDraft();
};

/* ============================================================
   CERTIFICATES
============================================================ */
function renderCertsList() {
  const list = $('certsList');
  if (!list) return;
  const items = data.certificates || [];

  if (!items.length) {
    list.innerHTML = '<div class="empty-state">No certificates yet.</div>';
    return;
  }

  list.innerHTML = items.map(c => `
    <div class="item-row">
      <div class="item-info">
        <div class="item-title">${c.title}</div>
        <div class="item-sub">${c.issuer} · ${c.date}</div>
      </div>
      <div class="item-actions">
        <button class="btn btn-sm btn-ghost" onclick="openCertModal('${c.id}')">
          <i class="fas fa-pen"></i> Edit
        </button>
        <button class="btn btn-sm btn-danger" onclick="deleteCert('${c.id}')">
          <i class="fas fa-trash-alt"></i>
        </button>
      </div>
    </div>
  `).join('');
}

function initCertModal() {
  $('addCertBtn')?.addEventListener('click', () => openCertModal(null));
  $('closeCertModal')?.addEventListener('click',  () => { $('certModal').hidden = true; });
  $('cancelCertModal')?.addEventListener('click', () => { $('certModal').hidden = true; });

  $('saveCertModal')?.addEventListener('click', () => {
    const title = $('cm-title').value.trim();
    if (!title) { toast('Title is required', 'error'); return; }

    const item = {
      id:     editingId.cert || uid('cert'),
      title,
      issuer: $('cm-issuer').value.trim(),
      date:   $('cm-date').value.trim(),
      image:  $('cm-image').value.trim(),
      link:   $('cm-link').value.trim()
    };

    data.certificates = data.certificates || [];
    if (editingId.cert) {
      const idx = data.certificates.findIndex(c => c.id === editingId.cert);
      if (idx > -1) data.certificates[idx] = item;
    } else {
      data.certificates.push(item);
    }

    $('certModal').hidden = true;
    renderCertsList();
    renderOverview();
    saveDraft();
  });
}

window.openCertModal = function(id) {
  editingId.cert = id;
  const c = id ? (data.certificates || []).find(c => c.id === id) : null;
  $('certModalTitle').textContent = id ? 'Edit Certificate' : 'Add Certificate';
  $('cm-title').value  = c?.title  || '';
  $('cm-issuer').value = c?.issuer || '';
  $('cm-date').value   = c?.date   || '';
  $('cm-image').value  = c?.image  || '';
  $('cm-link').value   = c?.link   || '';
  $('certModal').hidden = false;
};

window.deleteCert = function(id) {
  if (!confirm('Delete this certificate?')) return;
  data.certificates = data.certificates.filter(c => c.id !== id);
  renderCertsList();
  renderOverview();
  saveDraft();
};

/* ============================================================
   GALLERY
============================================================ */
function renderGalleryList() {
  const list = $('galleryList');
  if (!list) return;
  const items = data.gallery || [];

  if (!items.length) {
    list.innerHTML = '<div class="empty-state">No gallery photos yet.</div>';
    return;
  }

  list.innerHTML = items.map(g => `
    <div class="item-row">
      <div class="item-info">
        <div class="item-title">${g.caption || 'Untitled'}</div>
        <div class="item-sub">${g.image || '—'}</div>
      </div>
      <div class="item-actions">
        <button class="btn btn-sm btn-ghost" onclick="openGalleryModal('${g.id}')">
          <i class="fas fa-pen"></i> Edit
        </button>
        <button class="btn btn-sm btn-danger" onclick="deleteGallery('${g.id}')">
          <i class="fas fa-trash-alt"></i>
        </button>
      </div>
    </div>
  `).join('');
}

function initGalleryModal() {
  $('addGalleryBtn')?.addEventListener('click', () => openGalleryModal(null));
  $('closeGalleryModal')?.addEventListener('click',  () => { $('galleryModal').hidden = true; });
  $('cancelGalleryModal')?.addEventListener('click', () => { $('galleryModal').hidden = true; });

  $('saveGalleryModal')?.addEventListener('click', () => {
    const item = {
      id:      editingId.gallery || uid('gal'),
      image:   $('gm-image').value.trim(),
      caption: $('gm-caption').value.trim()
    };

    data.gallery = data.gallery || [];
    if (editingId.gallery) {
      const idx = data.gallery.findIndex(g => g.id === editingId.gallery);
      if (idx > -1) data.gallery[idx] = item;
    } else {
      data.gallery.push(item);
    }

    $('galleryModal').hidden = true;
    renderGalleryList();
    renderOverview();
    saveDraft();
  });
}

window.openGalleryModal = function(id) {
  editingId.gallery = id;
  const g = id ? (data.gallery || []).find(g => g.id === id) : null;
  $('galleryModalTitle').textContent = id ? 'Edit Photo' : 'Add Photo';
  $('gm-image').value   = g?.image   || '';
  $('gm-caption').value = g?.caption || '';
  $('galleryModal').hidden = false;
};

window.deleteGallery = function(id) {
  if (!confirm('Delete this photo?')) return;
  data.gallery = data.gallery.filter(g => g.id !== id);
  renderGalleryList();
  renderOverview();
  saveDraft();
};

/* ============================================================
   SOCIAL LINKS
============================================================ */
function renderSocialList() {
  const list = $('socialList');
  if (!list) return;
  const items = data.social || [];

  if (!items.length) {
    list.innerHTML = '<div class="empty-state">No social links yet.</div>';
    return;
  }

  list.innerHTML = items.map(s => `
    <div class="item-row">
      <div class="item-info">
        <div class="item-title"><i class="${s.icon}" style="color:var(--blue);margin-right:8px"></i>${s.platform}</div>
        <div class="item-sub">${s.url}</div>
      </div>
      <div class="item-actions">
        <button class="btn btn-sm btn-ghost" onclick="openSocialModal('${s.id}')">
          <i class="fas fa-pen"></i> Edit
        </button>
        <button class="btn btn-sm btn-danger" onclick="deleteSocial('${s.id}')">
          <i class="fas fa-trash-alt"></i>
        </button>
      </div>
    </div>
  `).join('');
}

function initSocialModal() {
  $('addSocialBtn')?.addEventListener('click', () => openSocialModal(null));
  $('closeSocialModal')?.addEventListener('click',  () => { $('socialModal').hidden = true; });
  $('cancelSocialModal')?.addEventListener('click', () => { $('socialModal').hidden = true; });

  $('saveSocialModal')?.addEventListener('click', () => {
    const platform = $('sm-platform').value.trim();
    if (!platform) { toast('Platform name is required', 'error'); return; }

    const item = {
      id:       editingId.social || uid('soc'),
      platform,
      url:      $('sm-url').value.trim(),
      icon:     $('sm-icon').value.trim()
    };

    data.social = data.social || [];
    if (editingId.social) {
      const idx = data.social.findIndex(s => s.id === editingId.social);
      if (idx > -1) data.social[idx] = item;
    } else {
      data.social.push(item);
    }

    $('socialModal').hidden = true;
    renderSocialList();
    saveDraft();
  });
}

window.openSocialModal = function(id) {
  editingId.social = id;
  const s = id ? (data.social || []).find(s => s.id === id) : null;
  $('socialModalTitle').textContent = id ? 'Edit Social Link' : 'Add Social Link';
  $('sm-platform').value = s?.platform || '';
  $('sm-url').value      = s?.url      || '';
  $('sm-icon').value     = s?.icon     || '';
  $('socialModal').hidden = false;
};

window.deleteSocial = function(id) {
  if (!confirm('Delete this link?')) return;
  data.social = data.social.filter(s => s.id !== id);
  renderSocialList();
  saveDraft();
};

/* ============================================================
   CV TAB
============================================================ */
function fillCvTab() {
  const input = $('cv-path');
  if (input) input.value = data.profile?.cvPath || '';

  $('saveCvBtn')?.addEventListener('click', () => {
    const path = $('cv-path').value.trim();
    data.profile = data.profile || {};
    data.profile.cvPath = path;
    saveDraft();
    renderOverview();
  });
}

function initCvPreview() {
  $('cv-file-input')?.addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file || file.type !== 'application/pdf') {
      toast('Please select a PDF file', 'error');
      return;
    }
    const wrap = $('cv-preview-wrap');
    $('cv-iframe').src = URL.createObjectURL(file);
    wrap.classList.remove('hidden');
  });
}

/* ============================================================
   EXPORT
============================================================ */
function updateStats() {
  const total = (data.skills?.technical?.length || 0)
              + (data.skills?.datascience?.length || 0)
              + (data.skills?.soft?.length || 0);
  data.stats = {
    projects:     data.projects?.length     || 0,
    certificates: data.certificates?.length || 0,
    gallery:      data.gallery?.length      || 0,
    skills:       total,
    experience:   data.stats?.experience    || 2
  };
}

function refreshExportPreview() {
  updateStats();
  const full = JSON.stringify(data, null, 2);
  $('exportCode').textContent = full.length > 4000
    ? full.slice(0, 4000) + '\n\n... (truncated for preview — full file will be exported)'
    : full;
}

function initExport() {
  $('refreshPreview')?.addEventListener('click', refreshExportPreview);

  $('downloadJsonBtn')?.addEventListener('click', () => {
    updateStats();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = 'site-data.json';
    a.click();
    URL.revokeObjectURL(url);
    refreshExportPreview();
    toast('Downloaded site-data.json — upload it to your GitHub repo');
  });

  $('clearDraftBtn')?.addEventListener('click', () => {
    if (!confirm('This will clear your draft and reload from the original file. Continue?')) return;
    localStorage.removeItem('tn_portfolio_draft');
    toast('Draft cleared. Reloading...');
    setTimeout(() => location.reload(), 900);
  });
}

/* ============================================================
   ENTRY POINT
============================================================ */
document.addEventListener('DOMContentLoaded', initAuth);
