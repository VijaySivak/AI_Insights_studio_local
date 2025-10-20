# Deploy Advisor Insight Studio Online (Free)

## 🚀 Quick Deploy to Vercel (Recommended)

### Option 1: Deploy via GitHub (Easiest)

1. **Push to GitHub:**
   ```bash
   cd advisor-insight-studio
   git add .
   git commit -m "Ready for deployment"
   git push origin main
   ```

2. **Deploy on Vercel:**
   - Go to [vercel.com](https://vercel.com)
   - Click "Add New Project"
   - Import your GitHub repository
   - Vercel auto-detects Next.js settings
   - Click "Deploy"

3. **Add Environment Variables:**
   - Go to Project Settings → Environment Variables
   - Add: `OPENAI_API_KEY` = your-api-key
   - Add: `DATABASE_URL` = (see database setup below)

### Option 2: Deploy via CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
cd advisor-insight-studio
vercel

# Follow prompts, then deploy to production
vercel --prod
```

---

## 🗄️ Database Options for Production

### Option A: Vercel Postgres (Recommended)

**Free Tier:** 256MB storage, 60 hours compute/month

1. **Add Vercel Postgres:**
   - In Vercel dashboard → Storage → Create Database
   - Select "Postgres"
   - Copy the `DATABASE_URL`

2. **Update Prisma Schema:**
   ```prisma
   datasource db {
     provider = "postgresql"  // Changed from sqlite
     url      = env("DATABASE_URL")
   }
   ```

3. **Update package.json:**
   ```json
   "scripts": {
     "build": "prisma generate && prisma db push && npm run db:seed && next build",
     "vercel-build": "prisma generate && prisma db push && npm run db:seed && next build"
   }
   ```

### Option B: Neon (Serverless Postgres)

**Free Tier:** 512MB storage, 3GB data transfer

1. **Sign up:** [neon.tech](https://neon.tech)
2. **Create database**
3. **Copy connection string**
4. **Add to Vercel environment variables**

### Option C: Supabase (Postgres + More)

**Free Tier:** 500MB database, 2GB bandwidth

1. **Sign up:** [supabase.com](https://supabase.com)
2. **Create project**
3. **Get connection string** from Settings → Database
4. **Add to Vercel**

---

## 📝 Pre-Deployment Checklist

### 1. Update Prisma for PostgreSQL

```bash
# Update schema
# Change datasource in prisma/schema.prisma from sqlite to postgresql
```

### 2. Install PostgreSQL Client

```bash
npm install pg
```

### 3. Update Environment Variables

Create `.env.production`:
```bash
DATABASE_URL="postgresql://..."
OPENAI_API_KEY="sk-..."
NODE_ENV="production"
```

### 4. Test Build Locally

```bash
npm run build
npm start
```

---

## 🔧 Full Deployment Steps

### Step 1: Prepare Repository

```bash
# Make sure everything is committed
git status
git add .
git commit -m "Prepare for deployment"
```

### Step 2: Create Vercel Project

```bash
vercel
# Answer prompts:
# - Link to existing project? No
# - Project name: advisor-insight-studio
# - Directory: ./
# - Override settings? No
```

### Step 3: Add Database

**Via Vercel Dashboard:**
1. Go to your project
2. Storage → Create Database → Postgres
3. Note the `DATABASE_URL`

### Step 4: Set Environment Variables

**Via Vercel Dashboard:**
1. Settings → Environment Variables
2. Add:
   - `OPENAI_API_KEY` = `sk-your-key`
   - `DATABASE_URL` = (auto-added by Vercel Postgres)
   - `NODE_ENV` = `production`

**Via CLI:**
```bash
vercel env add OPENAI_API_KEY
# Paste your key when prompted
```

### Step 5: Deploy

```bash
vercel --prod
```

### Step 6: Verify

Visit your deployment URL (e.g., `advisor-insight-studio.vercel.app`)

---

## 🆓 Alternative Free Hosting Options

### Railway.app

```bash
# Install CLI
npm i -g @railway/cli

# Login
railway login

# Initialize
railway init

# Add Postgres
railway add

# Deploy
railway up
```

**Free Tier:** $5/month credit

---

### Render.com

1. **Create account:** [render.com](https://render.com)
2. **New Web Service** → Connect GitHub
3. **Settings:**
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`
4. **Add PostgreSQL** (free tier available)
5. **Environment Variables:** Add `OPENAI_API_KEY`

**Free Tier:** 750 hours/month

---

### Netlify

```bash
# Install CLI
npm i -g netlify-cli

# Login
netlify login

# Deploy
netlify deploy --prod
```

**Note:** Netlify works better with static sites. For Next.js with API routes, Vercel or Railway are better.

---

## ⚠️ Important Notes

### SQLite Limitation
- SQLite doesn't work on serverless platforms
- Must switch to PostgreSQL, MySQL, or MongoDB
- Update `prisma/schema.prisma` accordingly

### Cold Starts
- Free tiers may have "cold starts" (slow first load)
- Vercel and Railway have minimal cold starts
- Render free tier spins down after 15 min inactivity

### Environment Variables
- Never commit `.env.local` or API keys
- Always set via hosting platform dashboard
- Vercel auto-encrypts environment variables

### Build Time
- First deployment takes longer (installing deps)
- Subsequent deploys are faster (cached)
- Database seeding happens during build

---

## 🎯 Recommended: Vercel + Vercel Postgres

**Why?**
- ✅ Made for Next.js (zero config)
- ✅ Generous free tier
- ✅ Automatic HTTPS & CDN
- ✅ Easy database integration
- ✅ Preview deployments for branches
- ✅ Fast global edge network

**Cost:** $0/month for this project size

---

## 📊 Comparison Table

| Platform | Free Tier | Database | Cold Starts | Best For |
|----------|-----------|----------|-------------|----------|
| **Vercel** | 100GB bandwidth | Postgres (256MB) | Minimal | Next.js apps |
| **Railway** | $5 credit/month | Postgres included | None | Full-stack apps |
| **Render** | 750 hrs/month | Postgres (free) | ~30s | Any framework |
| **Netlify** | 100GB bandwidth | External only | Minimal | Static/JAMstack |
| **Fly.io** | 3 VMs free | Postgres (1GB) | Minimal | Dockerized apps |

---

## 🚀 Quick Start: Deploy Now

```bash
# 1. Install Vercel CLI
npm i -g vercel

# 2. Login
vercel login

# 3. Deploy
cd advisor-insight-studio
vercel --prod

# 4. Add environment variables via dashboard
# 5. Done! Your app is live
```

Your app will be at: `https://advisor-insight-studio.vercel.app`

---

## 🔗 Useful Links

- [Vercel Documentation](https://vercel.com/docs)
- [Vercel Postgres](https://vercel.com/docs/storage/vercel-postgres)
- [Prisma with PostgreSQL](https://www.prisma.io/docs/concepts/database-connectors/postgresql)
- [Next.js Deployment](https://nextjs.org/docs/deployment)

---

**Need help?** Check the troubleshooting section in the main README.md
