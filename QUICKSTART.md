# Quick Start: Deploy to GitHub & Vercel

Follow these steps to deploy your AI Jira Board to GitHub and Vercel with secure secret management.

## Step 1: Get Your OpenRouter API Key ✅

1. Go to [openrouter.ai](https://openrouter.ai)
2. Sign up or log in
3. Go to [openrouter.ai/keys](https://openrouter.ai/keys)
4. Click "Create new key"
5. Copy your API key (save it safely, you'll need it)

> **Security Tip**: Never share this key or commit it to version control. It's equivalent to a password.

## Step 2: Initialize Git & Push to GitHub 📦

### 2.1 Initialize local repository
```bash
cd AI-JiraBoard
git init
git add .
git commit -m "Initial commit: AI Jira Board"
```

### 2.2 Create repository on GitHub
1. Go to [github.com/new](https://github.com/new)
2. Repository name: `ai-jiraboard`
3. Make it **Public** or **Private** (your choice)
4. **Do NOT** add README, gitignore, or license
5. Click "Create repository"

### 2.3 Connect local repo to GitHub
Copy the commands from GitHub and run them:
```bash
git remote add origin https://github.com/YOUR_USERNAME/ai-jiraboard.git
git branch -M main
git push -u origin main
```

✅ **Your code is now on GitHub!** (Secrets are automatically excluded by `.gitignore`)

## Step 3: Deploy to Vercel 🚀

### 3.1 Connect Vercel to GitHub
1. Go to [vercel.com/new](https://vercel.com/new)
2. Click "Import Git Repository"
3. Search for and select your `ai-jiraboard` repository
4. Click "Import"

### 3.2 Add Environment Variables
**Important**: Do this BEFORE clicking Deploy!

1. You should see "Environment Variables" section
2. Add two variables:
   - **Name**: `OPEN_ROUTER_API_KEY`
   - **Value**: Your API key from Step 1
   - **Scope**: Production
   
3. Click "Add another" and add:
   - **Name**: `SITE_URL`  
   - **Value**: `https://your-project.vercel.app` (Vercel will assign this)
   - **Scope**: Production

4. Optionally add the same for "Preview" deployments

### 3.3 Deploy
1. Click the **Deploy** button
2. Wait for the build to complete (2-3 minutes)
3. You'll get a URL like `https://ai-jiraboard-[random].vercel.app`

✅ **Your app is LIVE!**

## Step 4: Verify Everything Works ✅

1. Open your Vercel URL
2. Try generating stories with "a meal planning app"
3. Check that stories load and you can move cards

## 🔒 Security Checklist

- ✅ `.env` files are in `.gitignore` → never committed
- ✅ Secrets stored in Vercel dashboard → not in code
- ✅ API key is server-only → not exposed to browser
- ✅ HTTPS enforced → automatic on Vercel

## Troubleshooting

### ❌ "API key is undefined" or "undefined" appears in cards

**Solution**: Go to Vercel project → Settings → Environment Variables
- Verify `OPEN_ROUTER_API_KEY` is set
- Click "Save" and wait for redeployment

### ❌ Build fails on Vercel

**Solution**: Check build logs in Vercel dashboard
- Run `npm install` and `npm run build` locally first
- Verify no `.env` files are being committed (check git)

### ❌ API calls fail with CORS error

**Solution**: The frontend is trying to call the API incorrectly
- Verify `VITE_API_URL=/api` is set in Vercel
- Check network tab in browser DevTools

### ❌ "Can't find module" errors

**Solution**: Make sure `node_modules` is not committed
- Verify `node_modules` is in `.gitignore`
- Run `npm install` to rebuild locally

## Next: Make a Change & Redeploy 🔄

Now you can update your code and auto-deploy:

```bash
git add .
git commit -m "Update feature"
git push origin main
```

Vercel automatically redeploys when you push to main!

## Optional: Set Up GitHub Secrets for CI/CD

If you want GitHub Actions to deploy automatically:

1. Go to GitHub repo → Settings → Secrets and variables → Actions
2. Click "New repository secret"
3. Add:
   - `VERCEL_TOKEN`: [Get from vercel.com/account/tokens](https://vercel.com/account/tokens)
   - `VERCEL_ORG_ID`: Your Vercel org ID
   - `VERCEL_PROJECT_ID`: Your Vercel project ID
   - `OPENROUTER_API_KEY`: Your API key

Then GitHub Actions will automatically deploy on push to main.

## 📚 Full Documentation

See [DEPLOYMENT.md](./DEPLOYMENT.md) for complete setup guide with advanced options.

---

**Need help?** Check:
- OpenRouter docs: https://openrouter.ai/docs
- Vercel docs: https://vercel.com/docs
- GitHub docs: https://docs.github.com
