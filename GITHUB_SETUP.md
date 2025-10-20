# Push to GitHub

## Option 1: Using GitHub CLI (Recommended)

### Step 1: Install GitHub CLI (if not installed)
```bash
brew install gh
```

### Step 2: Login to GitHub
```bash
gh auth login
```

### Step 3: Create Repository and Push
```bash
cd /Users/vijaysivakumar/Desktop/TCS/CFS/advisor-insight-studio

# Create a new GitHub repository
gh repo create advisor-insight-studio --public --source=. --remote=origin --push
```

This will:
- Create a new public repository on GitHub
- Add it as the `origin` remote
- Push all your code automatically

---

## Option 2: Manual Setup via GitHub Website

### Step 1: Create Repository on GitHub
1. Go to https://github.com/new
2. Repository name: `advisor-insight-studio`
3. Description: "AI-powered superannuation advisor co-pilot for Australian wealth managers"
4. Choose **Public** or **Private**
5. **DO NOT** initialize with README, .gitignore, or license (we already have these)
6. Click **Create repository**

### Step 2: Push Your Code
After creating the repository, GitHub will show you commands. Use these:

```bash
cd /Users/vijaysivakumar/Desktop/TCS/CFS/advisor-insight-studio

# Add the remote repository (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/advisor-insight-studio.git

# Verify the remote was added
git remote -v

# Push to GitHub
git push -u origin main
```

If you get an authentication error, you may need to use a Personal Access Token:
1. Go to https://github.com/settings/tokens
2. Generate new token (classic)
3. Select scopes: `repo`
4. Copy the token
5. Use it as your password when pushing

---

## Option 3: Using SSH (Most Secure)

### Step 1: Check for existing SSH key
```bash
ls -al ~/.ssh
```

### Step 2: Generate SSH key (if needed)
```bash
ssh-keygen -t ed25519 -C "your_email@example.com"
# Press Enter to accept default location
# Enter a passphrase (optional but recommended)
```

### Step 3: Add SSH key to ssh-agent
```bash
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519
```

### Step 4: Add SSH key to GitHub
```bash
# Copy your public key
cat ~/.ssh/id_ed25519.pub
# Copy the output
```

Then:
1. Go to https://github.com/settings/keys
2. Click **New SSH key**
3. Paste your key
4. Click **Add SSH key**

### Step 5: Create Repository and Push
```bash
cd /Users/vijaysivakumar/Desktop/TCS/CFS/advisor-insight-studio

# Add remote (replace YOUR_USERNAME)
git remote add origin git@github.com:YOUR_USERNAME/advisor-insight-studio.git

# Push
git push -u origin main
```

---

## Verify Your Push

After pushing, verify at:
```
https://github.com/YOUR_USERNAME/advisor-insight-studio
```

You should see:
- ✅ All your code
- ✅ README.md displayed
- ✅ All documentation files
- ✅ Complete commit history

---

## Important: .gitignore Check

Make sure sensitive files are NOT pushed. Check your `.gitignore`:

```bash
cat .gitignore
```

Should include:
```
.env.local
.env
node_modules/
.next/
prisma/dev.db
prisma/dev.db-journal
```

If `.env.local` or API keys were accidentally committed:
```bash
# Remove from history (DANGEROUS - only if just pushed)
git filter-branch --force --index-filter \
  "git rm --cached --ignore-unmatch .env.local" \
  --prune-empty --tag-name-filter cat -- --all

# Force push
git push origin --force --all
```

---

## Connect Vercel to GitHub (Optional but Recommended)

Once on GitHub, you can connect Vercel for automatic deployments:

1. Go to https://vercel.com/dashboard
2. Click **Add New** → **Project**
3. Import your GitHub repository
4. Vercel will auto-deploy on every push to `main`

Benefits:
- ✅ Automatic deployments on push
- ✅ Preview deployments for PRs
- ✅ Rollback to previous versions
- ✅ Environment variables synced

---

## Quick Commands Reference

```bash
# Check current branch
git branch

# Check status
git status

# View commit history
git log --oneline

# Create a new branch
git checkout -b feature/new-feature

# Push new branch
git push -u origin feature/new-feature

# Pull latest changes
git pull origin main
```

---

## Repository Description (for GitHub)

**Short Description:**
```
AI-powered superannuation advisor co-pilot for Australian wealth managers
```

**Topics/Tags:**
```
nextjs, typescript, ai, openai, prisma, tailwindcss, superannuation, fintech, australia, wealth-management
```

**About Section:**
```
Advisor Insight Studio is a production-quality prototype that helps Australian superannuation advisors generate personalized insights and communications for members using AI. Built with Next.js 15, TypeScript, Prisma, and OpenAI GPT-4o-mini.
```

---

## Need Help?

If you encounter issues:

1. **Authentication failed**: Use Personal Access Token or SSH
2. **Repository already exists**: Use `git remote set-url origin <new-url>`
3. **Push rejected**: Pull first with `git pull origin main --rebase`
4. **Large files**: Check `.gitignore` and remove from history

---

**Ready to push? Choose your preferred method above!** 🚀
