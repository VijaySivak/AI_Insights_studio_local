# Deployment Guide

## Prerequisites

⚠️ **IMPORTANT**: This application requires **Node.js 18.18.0 or higher**

Current system has Node.js 16.20.2, which is incompatible with Next.js 15.

## Upgrade Node.js

### Option 1: Using nvm (Recommended)

```bash
# Install nvm if not already installed
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Install Node.js 20 LTS
nvm install 20
nvm use 20

# Verify version
node --version  # Should show v20.x.x
```

### Option 2: Using Homebrew (macOS)

```bash
brew install node@20
brew link node@20
```

### Option 3: Download from nodejs.org

Visit https://nodejs.org/ and download Node.js 20 LTS

## Setup After Node.js Upgrade

```bash
cd advisor-insight-studio

# Clean install dependencies
rm -rf node_modules package-lock.json
npm install

# Setup environment
cp env.example .env.local
# Edit .env.local and add your OpenAI API key

# Initialize database
npm run db:push
npm run db:seed

# Start development server
npm run dev
```

The application will be available at http://localhost:3001

## Production Build

```bash
# Build for production
npm run build

# Start production server
npm start
```

## Environment Variables

Required in `.env.local`:

```bash
OPENAI_API_KEY=sk-...your-key-here
NODE_ENV=development
```

## Verification

Once the server is running, verify the installation:

```bash
# Test health endpoint
curl http://localhost:3001/api/health
# Expected: {"ok":true}

# Test members endpoint
curl http://localhost:3001/api/members | jq
# Expected: Array of 20 members
```

## Database Management

```bash
# View database in Prisma Studio
npm run db:studio

# Reset and reseed database
rm prisma/dev.db
npm run db:push
npm run db:seed
```

## Troubleshooting

### Port 3000 already in use

```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or use a different port
PORT=3001 npm run dev
```

### Prisma Client errors

```bash
# Regenerate Prisma Client
npx prisma generate
```

### OpenAI API errors

- Verify your API key is valid and has credits
- Check the key is correctly set in `.env.local`
- Ensure the file is named `.env.local` (not `.env`)

## Next Steps

1. Upgrade Node.js to version 18.18.0 or higher
2. Follow the setup steps above
3. Open http://localhost:3001
4. Search for a member (e.g., "Sarah")
5. Click on a member to view insights
6. Test the Explain and Draft features

## Demo Credentials

No authentication required - this is a demo prototype.

Sample member IDs to test:
- M001 (Sarah Thompson)
- M002 (James Chen)
- M003 (Emma Wilson)
