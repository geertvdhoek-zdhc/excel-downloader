# Deployment Guide

The CSV File Processor is set up for GitHub Pages:

**https://geertvdhoek-zdhc.github.io/excel-downloader/**

That URL is not live yet. After this change is on `main`, the repository is public, and Pages uses GitHub Actions, pushes to `main` rebuild and publish the site.

## One-time setup

These steps are needed once, after the Pages workflow is on `main`.

### 1. Make the repository public

GitHub Pages for a project site on a free personal account requires a public repository.

1. Open https://github.com/geertvdhoek-zdhc/excel-downloader
2. Go to **Settings** → **General**
3. Scroll to **Danger Zone**
4. Click **Change visibility** → **Change to public**
5. Confirm the repository name

### 2. Enable GitHub Pages with GitHub Actions

1. In the same repository, go to **Settings** → **Pages**
2. Under **Build and deployment**, set **Source** to **GitHub Actions**
3. Save if GitHub asks you to

### 3. Run the first deploy

The workflow `.github/workflows/deploy-pages.yml` runs on every push to `main`. You can also start it by hand:

1. Open the **Actions** tab
2. Select **Deploy to GitHub Pages**
3. Click **Run workflow** on `main`

When the workflow finishes, the site is at:

https://geertvdhoek-zdhc.github.io/excel-downloader/

## What the workflow does

1. Checks out the repository
2. Installs dependencies with `npm ci`
3. Builds with `npm run build` (`vue-tsc` and `vite build`)
4. Sets the Vite base path to `/excel-downloader/` so scripts, styles, and assets load under the project site
5. Copies `index.html` to `404.html` as a fallback
6. Publishes `dist/` with the official GitHub Pages actions

## Local production check

```bash
npm ci
GITHUB_PAGES=true npm run build
npx vite preview --base /excel-downloader/
```

Then open the preview URL and confirm the page loads with assets under `/excel-downloader/`.

## Troubleshooting

### The Pages URL returns 404

- Confirm the repository is public
- Confirm **Settings → Pages → Source** is **GitHub Actions**
- Confirm the **Deploy to GitHub Pages** workflow succeeded on `main`
- Wait a minute after the first successful deploy

### The page loads without styles or scripts

The production build must use `GITHUB_PAGES=true` so asset URLs start with `/excel-downloader/`. The GitHub Actions workflow sets that automatically.

### Build fails

- Check the workflow logs in the **Actions** tab
- Run `npm ci` and `npm run build` locally
- Confirm `package.json` still has `"build": "vue-tsc && vite build"`

## Automatic deployments

- **Production:** every push to `main` publishes a new GitHub Pages deploy
- Pull requests do not publish a Pages site
