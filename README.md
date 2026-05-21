# Theophilus Nyame — Portfolio Website

A clean, professional data science portfolio. Fully static — runs on GitHub Pages with no backend, no database, no build tools.

---

## Folder Structure

```
theophilus-portfolio/
├── index.html                  ← Main portfolio page
├── admin.html                  ← Content management dashboard
├── css/
│   ├── style.css               ← Portfolio styles (white & blue theme)
│   └── admin.css               ← Admin dashboard styles
├── js/
│   ├── main.js                 ← Renders content from JSON, handles UI
│   └── admin.js                ← Admin CRUD logic, localStorage draft, export
├── data/
│   └── site-data.json          ← ALL content lives here — edit this file
├── assets/
│   ├── images/
│   │   └── profile.jpg         ← Your profile photo (replace placeholder)
│   ├── projects/               ← Project screenshots (one per project)
│   ├── certificates/           ← Certificate images
│   ├── gallery/                ← Photo gallery images
│   └── cv/
│       └── Theophilus_Nyame_CV.pdf   ← Upload your CV here
├── .nojekyll                   ← Tells GitHub Pages not to use Jekyll
└── README.md
```

---

## Running Locally

Browsers block `fetch()` on `file://` URLs, so you need a local server:

**Python (simplest):**
```bash
cd theophilus-portfolio
python -m http.server 8000
# Then open http://localhost:8000
```

**Node.js:**
```bash
npx serve .
```

**VS Code:** Install the *Live Server* extension → right-click `index.html` → *Open with Live Server*

---

## Editing Content

### Option A — Edit the JSON directly
Open `data/site-data.json` in any text editor. The structure is straightforward:

```jsonc
{
  "profile": { "name": "...", "email": "...", "bio": "...", ... },
  "skills":  { "technical": [...], "datascience": [...], "soft": [...] },
  "projects": [ { "title": "...", "description": "...", "tools": [...], ... } ],
  "certificates": [...],
  "gallery": [...],
  "social": [...]
}
```

Save the file and refresh the browser — changes appear instantly.

### Option B — Use the Admin Dashboard
1. Open `http://localhost:8000/admin.html`
2. Password: **`admin2026`** (change it at the top of `js/admin.js`)
3. Edit anything via the sidebar tabs
4. Click **Save Draft** to store changes in your browser's localStorage
5. When ready: **Export Data** → **Download JSON** → replace `data/site-data.json` in your repo

---

## Deploying to GitHub Pages

```bash
# 1. Create a repo and push
git init
git add .
git commit -m "Initial portfolio"
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main

# 2. Enable GitHub Pages
# Settings → Pages → Deploy from branch → main / (root) → Save
```

Your site goes live at `https://YOUR_USERNAME.github.io/YOUR_REPO/`

To use a custom domain, add a `CNAME` file with your domain name and configure your DNS provider.

---

## Publishing Content Changes

After using the admin dashboard:

1. Go to **Export Data** and click **Download JSON**
2. In your GitHub repository, navigate to `data/`
3. Upload and replace `site-data.json`
4. Commit — GitHub Pages rebuilds in ~30 seconds

---

## Updating Your CV

1. Export your CV as a PDF
2. Upload it to `assets/cv/` in your GitHub repository
3. In `data/site-data.json`, set:
   ```json
   "cvPath": "assets/cv/Theophilus_Nyame_CV.pdf"
   ```
4. Commit — the Download CV button will now link to the file

---

## Adding Your Photos

| Asset | Path | Recommended size |
|---|---|---|
| Profile photo | `assets/images/profile.jpg` | 400 × 480 px |
| Project screenshots | `assets/projects/<name>.jpg` | 800 × 450 px |
| Certificate images | `assets/certificates/<name>.jpg` | 600 × 400 px |
| Gallery photos | `assets/gallery/img1.jpg … img6.jpg` | 800 × 600 px |

After uploading, update the `image` field in `data/site-data.json` to match the file path.

---

## Enabling Online Contact Form

The form currently uses `mailto:` (opens the user's email client).  
To receive messages through the website directly:

1. Sign up free at [formspree.io](https://formspree.io)
2. Create a new form and copy the endpoint URL
3. In `index.html`, find `<form id="contactForm"` and change:
   ```html
   action="https://formspree.io/f/YOUR_FORM_ID"
   method="post"
   ```
   Remove `enctype="text/plain"`.

---

## Admin Dashboard — Security Note

The admin login is a **front-end only** convenience gate. The password is stored in plain text in `js/admin.js`. Anyone with access to your source code can see it.

This is fine for personal use on your own machine. **Do not store sensitive data** in the dashboard. The dashboard is designed to help you edit and export your portfolio content — nothing more.

To change the password, open `js/admin.js` and update:
```js
const ADMIN_PASSWORD = 'your-new-password';
```

---

## Why No Database?

Everything is a static file:

- Content → `data/site-data.json`
- JavaScript reads the JSON and renders all sections dynamically
- The admin dashboard edits data in memory, saves drafts to `localStorage`, and exports a new JSON file
- Publishing = replacing the JSON file in the GitHub repo

This means: **zero hosting cost, zero server maintenance, instant global CDN delivery via GitHub Pages.**

---

© 2026 Theophilus Nyame. Built with HTML, CSS, and JavaScript.
