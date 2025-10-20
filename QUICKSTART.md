# Quick Start Guide

## ⚡ Get Running in 5 Minutes

### Step 1: Upgrade Node.js (Required)

```bash
# Check current version
node --version

# If < 18.18.0, upgrade using nvm:
nvm install 20
nvm use 20
```

### Step 2: Install & Setup

```bash
cd advisor-insight-studio

# Install dependencies
npm install

# Create environment file
cp env.example .env.local

# Add your OpenAI API key to .env.local
echo "OPENAI_API_KEY=sk-your-key-here" >> .env.local
```

### Step 3: Initialize Database

```bash
# Create database and seed data
npm run db:push
npm run db:seed
```

### Step 4: Start Development Server

```bash
npm run dev
```

### Step 5: Open Application

Visit **http://localhost:3001**

## 🎯 Try It Out

1. **Search for a member**: Type "Sarah" in the search box
2. **Click on Sarah Thompson** to view her insights
3. **Click "Explain"** on any insight card to see AI explanation with citations
4. **Click "Add to Draft"** on 2-3 insights
5. **Review the draft** in the bottom panel
6. **Toggle "Approve for distribution"**
7. **Click "Export PDF"** or "Copy Email"

## 📋 Sample Members

- **M001** - Sarah Thompson (Balanced, age 40)
- **M002** - James Chen (Growth, age 47)
- **M003** - Emma Wilson (Conservative, age 33)

## 🔧 Useful Commands

```bash
npm run dev          # Start dev server
npm run build        # Build for production
npm run db:studio    # Open database viewer
npm run db:seed      # Reseed database
```

## ❓ Troubleshooting

**Port 3001 in use?**
```bash
lsof -ti:3001 | xargs kill -9
```

**Database issues?**
```bash
rm prisma/dev.db
npm run db:push
npm run db:seed
```

**OpenAI errors?**
- Check your API key in `.env.local`
- Ensure you have credits available
- Verify the file is named `.env.local` (not `.env`)

## 📚 Documentation

- **README.md** - Full documentation
- **DEPLOYMENT.md** - Detailed deployment guide
- **BUILD_SUMMARY.md** - Complete build overview
- **tests/verify.md** - Verification checklist

## 🎉 You're Ready!

The application is now running. Explore the features and test the AI-powered insights!
