# Deployment Guide: GitHub + Vercel with Secure Secrets

This guide walks you through deploying the AI Jira Board to GitHub and Vercel with proper secret management.

## Prerequisites

- GitHub account
- Vercel account (free tier works)
- OpenRouter API key
- Git installed locally

## Step 1: Initialize GitHub Repository

### 1.1 Initialize Git (if not already done)
```bash
cd AI-JiraBoard
git init
git add .
git commit -m "Initial commit"
```

### 1.2 Create Repository on GitHub
1. Go to [github.com/new](https://github.com/new)
2. Create a new repository named `ai-jiraboard` (or your preferred name)
3. Do **NOT** initialize with README/gitignore (you already have these)
4. Copy the repository URL

### 1.3 Connect Local Repository to GitHub
```bash
git remote add origin https://github.com/YOUR_USERNAME/ai-jiraboard.git
git branch -M main
git push -u origin main
```

✅ **Verify**: Your code is now on GitHub with `.env` files ignored (check `.gitignore`)

---

## Step 2: Set Up Environment Variables Locally

### 2.1 Create Local Environment File
```bash
cp .env.example .env.local
```

### 2.2 Add Your Secrets
Edit `.env.local` and add your actual values:
```env
OPEN_ROUTER_API_KEY=sk-or-v1-your_actual_key_here
SITE_URL=https://your-vercel-domain.vercel.app
VITE_API_URL=/api
```

⚠️ **IMPORTANT**: Never commit `.env.local` or `.env` files. They're in `.gitignore`.

---

## Step 3: Deploy to Vercel

### 3.1 Connect Vercel to GitHub
1. Go to [vercel.com/new](https://vercel.com/new)
2. Click "Import Git Repository"
3. Select your GitHub repository (`ai-jiraboard`)
4. Click "Import"

### 3.2 Configure Environment Variables in Vercel
Before deploying, set up secrets:

1. In the Vercel project settings, go to **Settings → Environment Variables**
2. Add the following variables for **Production**:

| Variable | Value | Notes |
|----------|-------|-------|
| `OPEN_ROUTER_API_KEY` | Your actual API key | ⚠️ Production secret |
| `SITE_URL` | `https://your-project-name.vercel.app` | Your Vercel domain |
| `VITE_API_URL` | `/api` | Routes requests to serverless functions |

3. You can also add these for **Preview** (staging) deployments if desired

### 3.3 Deploy
1. Click **Deploy**
2. Vercel will build and deploy automatically
3. Your app will be live at `https://your-project-name.vercel.app`

✅ **Verify**: Check that the app loads and can generate stories

---

## Step 4: GitHub Secrets (Optional - For CI/CD)

If you set up GitHub Actions for automated deployments:

1. Go to your GitHub repo → **Settings → Secrets and variables → Actions**
2. Click **New repository secret**
3. Add:
   - `VERCEL_TOKEN`: Get from [vercel.com/account/tokens](https://vercel.com/account/tokens)
   - `OPENROUTER_API_KEY`: Your API key

Example GitHub Actions workflow (`.github/workflows/deploy.yml`):
```yaml
name: Deploy to Vercel

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run build
      - uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          scope: ${{ secrets.VERCEL_ORG_ID }}
        env:
          OPEN_ROUTER_API_KEY: ${{ secrets.OPENROUTER_API_KEY }}
```

---

## Security Checklist

- ✅ `.env` files are in `.gitignore` (never committed to GitHub)
- ✅ Secrets are stored in Vercel's secure environment variables dashboard
- ✅ Backend API key is kept server-side (not exposed to frontend)
- ✅ HTTPS enforced on Vercel (automatic)
- ✅ API key not visible in client-side code or requests

---

## Troubleshooting

### "OPEN_ROUTER_API_KEY is undefined"
- **Cause**: Environment variable not set in Vercel
- **Fix**: Go to Vercel Settings → Environment Variables and add it

### "Failed to build"
- **Cause**: Missing `node_modules` or build step failed
- **Fix**: Check build logs in Vercel dashboard. Ensure `npm install` works locally

### "API requests fail with 401"
- **Cause**: Invalid API key
- **Fix**: Verify your OpenRouter API key is correct and active

### "CORS errors"
- **Cause**: Frontend and backend on different domains
- **Fix**: Ensure `VITE_API_URL=/api` in Vercel environment variables

---

## Local Development

### Run with Environment Variables
```bash
# Copy example to local
cp .env.example .env.local

# Edit .env.local with your actual keys
# Then run:
npm run dev:server  # Terminal 1
npm run dev         # Terminal 2
```

### Test in Production Mode
```bash
npm run build
npm run preview
# Open http://localhost:5173
```

---

## Production Tips

1. **Monitor API Usage**: Check OpenRouter dashboard regularly to avoid rate limiting
2. **Set Up Alerts**: Configure Vercel alerts for failed deployments
3. **Use Secrets Rotation**: Periodically regenerate your OpenRouter API key
4. **Enable Preview Deployments**: Test PR changes before merging to main
5. **Backup Configuration**: Document your Vercel environment variables setup

---

## Next Steps

- [ ] Push code to GitHub
- [ ] Connect GitHub repo to Vercel
- [ ] Add environment variables to Vercel
- [ ] Deploy and test the live site
- [ ] Share your live URL!
