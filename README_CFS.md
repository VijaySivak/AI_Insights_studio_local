# Advisor Insight Studio - Colonial First State Edition

## 🎨 Corporate Professional Theme

This is the **Colonial First State themed version** of Advisor Insight Studio featuring a clean, corporate aesthetic designed for professional financial services.

---

## 🌟 Design Features

### Corporate Aesthetic
- **Navy Blue (#003087)** - Professional brand color inspired by CFS
- **Clean white backgrounds** - Spacious and professional
- **Subtle gray accents** - Modern and minimal
- **Professional typography** - Clear hierarchy

### UI Components
- Clean white header with navy logo
- Professional hero section
- Uniform member cards with subtle borders
- 8 clean info metric cards
- Corporate section headers

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+ 
- PostgreSQL database
- OpenAI API key (for AI features)

### Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment:**
   Create `.env.local` file:
   ```env
   DATABASE_URL="your-postgres-connection-string"
   OPENAI_API_KEY="your-openai-api-key"
   LLM_PROVIDER="openai"
   ```

3. **Run database migrations:**
   ```bash
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```

4. **Start development server:**
   ```bash
   npm run dev
   ```

5. **Open browser:**
   http://localhost:3001

---

## 📊 Features

### Member Management
- View all members in clean, professional cards
- Search and filter members
- Detailed member profiles

### AI-Powered Insights
- Retirement readiness analysis
- Investment option fit assessment
- Fee impact calculations
- Contribution recommendations

### Draft Communications
- AI-generated personalized emails
- Compliance-ready disclaimers
- Copy to clipboard functionality

### Interactive Charts
- Retirement projection visualizations
- Asset allocation displays
- Performance metrics

---

## 🎯 Design Philosophy

This version is specifically designed for:
- **B2B advisor tools**
- **Financial services industry**
- **Professional corporate environments**
- **Trust and credibility focus**

Inspired by **Colonial First State's** clean, professional aesthetic while maintaining modern UX best practices.

---

## 📂 Project Structure

```
advisor-insight-studio-cfs/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── members/           # Member pages
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page (corporate theme)
├── components/            # React components
├── lib/                   # Utilities and helpers
├── prisma/               # Database schema and seed
├── public/               # Static assets
└── docs/                 # Documentation
```

---

## 🎨 Color Palette

| Color | Hex | Usage |
|-------|-----|-------|
| **Navy Blue** | #003087 | Primary brand, buttons, accents |
| **White** | #FFFFFF | Backgrounds, cards |
| **Slate 50** | #F8FAFC | Page background |
| **Slate 200** | #E2E8F0 | Borders, dividers |
| **Slate 600** | #475569 | Secondary text |
| **Slate 900** | #0F172A | Primary text |

---

## 🔄 Differences from Standard Version

| Feature | Standard Version | CFS Corporate Version |
|---------|-----------------|----------------------|
| **Colors** | Colorful gradients | Navy + white + gray |
| **Cards** | Gradient backgrounds | Clean white with borders |
| **Header** | Gradient with stats | Clean navy logo |
| **Feel** | Modern, playful | Professional, corporate |
| **Target** | Consumer-friendly | B2B advisor tool |

---

## 📚 Documentation

- **CORPORATE_REDESIGN.md** - Complete design documentation
- **ARCHITECTURE.md** - Technical architecture
- **DEPLOYMENT.md** - Deployment guide
- **QUICKSTART.md** - Quick start guide

---

## 🚀 Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import to Vercel
3. Add environment variables
4. Deploy!

### Environment Variables

Required for production:
- `DATABASE_URL` - PostgreSQL connection string
- `OPENAI_API_KEY` - OpenAI API key
- `LLM_PROVIDER` - Set to "openai"

---

## 🧪 Testing

```bash
# Run tests
npm test

# Type checking
npm run type-check

# Linting
npm run lint
```

---

## 📦 Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Database:** PostgreSQL + Prisma ORM
- **Styling:** Tailwind CSS + shadcn/ui
- **AI:** OpenAI GPT-4
- **Deployment:** Vercel

---

## 🔐 Security

- Environment variables never committed
- API keys stored securely
- Database credentials encrypted
- Compliance-ready disclaimers

---

## 📄 License

Proprietary - Colonial First State

---

## 👥 Version

**Version:** 3.0 (Corporate Edition)  
**Theme:** Colonial First State Professional  
**Last Updated:** 2025-10-20  
**Status:** Production Ready

---

## 🎯 Key Benefits

✅ **Professional appearance** builds trust  
✅ **Clean layout** reduces cognitive load  
✅ **Corporate aesthetic** aligns with industry standards  
✅ **B2B appropriate** design language  
✅ **Scalable** visual system  

---

**This is the professional Colonial First State themed version** 🎨
