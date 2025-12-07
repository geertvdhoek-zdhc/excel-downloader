# Deployment Guide

## Step 1: Create GitHub Repository

1. Go to [GitHub](https://github.com) and sign in
2. Click the "+" icon in the top right corner
3. Select "New repository"
4. Repository name: `excel-downloader` (or your preferred name)
5. Description: "CSV File Processor - Vue.js Application"
6. Choose **Public** or **Private**
7. **DO NOT** initialize with README, .gitignore, or license (we already have these)
8. Click "Create repository"

## Step 2: Push to GitHub

After creating the repository, GitHub will show you commands. Use these:

```bash
git remote add origin https://github.com/YOUR_USERNAME/excel-downloader.git
git branch -M main
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username.

## Step 3: Deploy to Vercel

### Option A: Via Vercel Dashboard (Recommended)

1. Go to [Vercel](https://vercel.com) and sign in (use GitHub to sign in for easier integration)
2. Click "Add New..." → "Project"
3. Import your GitHub repository (`excel-downloader`)
4. Vercel will auto-detect the project settings:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`
5. Click "Deploy"
6. Wait for deployment to complete (usually 1-2 minutes)
7. Your app will be live at a URL like: `https://excel-downloader.vercel.app`

### Option B: Via Vercel CLI

```bash
# Install Vercel CLI globally
npm install -g vercel

# Deploy
vercel

# Follow the prompts:
# - Set up and deploy? Yes
# - Which scope? (select your account)
# - Link to existing project? No
# - Project name? excel-downloader
# - Directory? ./
# - Override settings? No
```

## Step 4: Configure Environment (if needed)

Currently, no environment variables are required. If you need to add any later:

1. Go to your Vercel project dashboard
2. Settings → Environment Variables
3. Add any required variables

## Step 5: Automatic Deployments

Once connected to GitHub:
- **Production**: Every push to `main` branch triggers a new deployment
- **Preview**: Every pull request gets a preview deployment URL

## Troubleshooting

### Build Fails
- Check the build logs in Vercel dashboard
- Ensure `package.json` has correct build scripts
- Verify all dependencies are listed in `package.json`

### Routing Issues
- The `vercel.json` file is already configured for SPA routing
- All routes redirect to `index.html`

### Environment Variables
- If you add environment variables, redeploy the project

## Next Steps

1. ✅ Push code to GitHub
2. ✅ Deploy to Vercel
3. ✅ Test the live application
4. ✅ Share the URL with your team

Your application is now live! 🎉

