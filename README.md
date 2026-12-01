# Network Architect Portfolio

Personal portfolio of **Dileep Velma**, Network Infrastructure & Solutions Architect. Plain HTML, CSS and JavaScript: no build step, no frameworks, no external requests. Deploys directly on GitHub Pages.

## Structure

```
index.html                  Main page
rights.html                 Public rights notice
404.html                    Not-found page
assets/css/style.css        All styling (colour tokens in :root)
assets/js/main.js           Navigation, skills explorer, timeline, hero animation
assets/js/projects.js       Architecture case studies (edit content here)
assets/js/diagrams.js       Diagram specs and SVG renderer
assets/img/                 Favicon, app icons, social preview image
assets/docs/                Public resume PDF (no phone number)
RIGHTS-RESERVED.md          Copyright statement
```

## Before you publish: replace placeholders

Search the project for these and replace:

| Placeholder | Where |
|---|---|
| `YOUR-GITHUB-USERNAME` | `index.html`, `robots.txt`, `sitemap.xml` |
| `YOUR-LINKEDIN-HANDLE` | `index.html` (contact + structured data) |
| `YOUR-EMAIL` | `RIGHTS-RESERVED.md` |
| AWS / F5 certification names | `index.html` (Credentials section) |
| Amber `[bracketed]` text | `assets/js/projects.js` (project details) |

Find them all with your editor's "Search in project", or on Linux/macOS: `grep -rn "YOUR-" .`

## Deploy with GitHub Pages

1. Sign in to GitHub, click **New repository**, name it `network-architect-portfolio`, set it **Public**, and create it (leave "Add README" unchecked).
2. Upload the files:
   - **Browser:** on the new repo page choose **uploading an existing file**, drag in the *contents* of this folder (including the `assets` folder and the hidden `.nojekyll` file), then **Commit changes**.
   - **Command line:**
     ```bash
     cd network-architect-portfolio
     git init
     git add .
     git commit -m "Initial portfolio"
     git branch -M main
     git remote add origin https://github.com/YOUR-GITHUB-USERNAME/network-architect-portfolio.git
     git push -u origin main
     ```
3. In the repo go to **Settings → Pages**. Under **Build and deployment** choose **Deploy from a branch**, branch **main**, folder **/ (root)**, then **Save**.
4. After a minute or two the site is live at `https://YOUR-GITHUB-USERNAME.github.io/network-architect-portfolio/`.

### Optional: a shorter URL
Name the repository `YOUR-GITHUB-USERNAME.github.io` instead and the site is served at `https://YOUR-GITHUB-USERNAME.github.io/`. If you do this, update the URLs in `index.html`, `robots.txt` and `sitemap.xml`.

## Updating the site later

Edit a file (on GitHub with the pencil icon, or locally), then commit:

```bash
git add .
git commit -m "Update projects"
git push
```
GitHub Pages redeploys automatically within a minute or two.

- **Add or edit a project:** `assets/js/projects.js` (set `status` to `"documented"` once it is a real project and fill every field).
- **Add a diagram:** add a spec in `assets/js/diagrams.js`, then reference its key from a project.
- **Change colours:** the tokens at the top of `assets/css/style.css`.
- **Replace the resume:** overwrite the PDF in `assets/docs/` using the same filename. Remove your phone number first.

## Knowledge Hub

The Knowledge Hub button points to a separate repository, `network-engineering-knowledge-hub`. Create it, then make sure the URL in `index.html` matches. Until it exists, the link will show a GitHub 404.

## Privacy

The mobile number is not used anywhere on the site, and the downloadable resume has it removed.

## Rights

© 2026 Dileep Velma. All Rights Reserved. See [RIGHTS-RESERVED.md](RIGHTS-RESERVED.md).
