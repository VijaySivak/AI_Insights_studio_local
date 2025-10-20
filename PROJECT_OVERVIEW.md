# Advisor Insight Studio - Project Overview

## 🎯 What Is This?

A production-quality, minimal, end-to-end prototype of an **AI-powered advisor co-pilot** for Australian superannuation & wealth managers. It transforms member and portfolio data into actionable insights, explanations with citations, and approval-gated draft communications.

## 🌟 Key Features

### For Advisers
- **Instant Insights**: 4 AI-generated insight cards per member
- **Explainable AI**: Every insight comes with citations from compliance documents
- **Draft Communications**: Generate client-ready emails with one click
- **Compliance Built-In**: Approval gates, disclaimers, and audit trails

### For Members (Indirect)
- Retirement readiness projections
- Investment option fit analysis
- Insurance adequacy checks
- Engagement nudges for better outcomes

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Next.js Frontend                      │
│  (React, TypeScript, Tailwind, shadcn/ui)               │
├─────────────────────────────────────────────────────────┤
│                    API Routes Layer                      │
│  /health /members /insights /explain /draft /approve    │
├─────────────────────────────────────────────────────────┤
│                   Business Logic                         │
│  au-format | calc | prompts | raglite                   │
├─────────────────────────────────────────────────────────┤
│                   Data Layer                             │
│  Prisma ORM → SQLite Database                           │
├─────────────────────────────────────────────────────────┤
│                   External Services                      │
│  OpenAI GPT-4o-mini (LLM)                               │
└─────────────────────────────────────────────────────────┘
```

## 📊 Data Flow

```
Member Search → API → Database → Insights Generation
                                       ↓
                              Calculation Engine
                                       ↓
                              Display Cards
                                       ↓
                              User Clicks "Explain"
                                       ↓
                              RAG-lite Citations
                                       ↓
                              OpenAI LLM
                                       ↓
                              Explanation Modal
                                       ↓
                              User Adds to Draft
                                       ↓
                              OpenAI LLM
                                       ↓
                              Draft Panel
                                       ↓
                              Approval Gate
                                       ↓
                              Export/Copy
```

## 🎨 UI/UX Highlights

### Home Page
- Clean search interface
- Grid of member cards
- Instant filtering
- Responsive design

### Member Detail Page
- Member profile header
- 4 insight cards in grid
- Confidence badges (Low/Medium/High)
- Explain and Add to Draft buttons
- Draft panel at bottom
- Persistent disclaimer banner

### Modals & Interactions
- Explain modal with citations
- Smooth transitions
- Loading states
- Success feedback

## 🔒 Compliance Features

### 1. Disclaimer Banner
Persistent across all pages:
> "AI-Generated Content: All insights and communications are AI-generated and require compliance review before distribution."

### 2. Citations
Every explanation includes:
- Source document title
- Section reference
- Actual text snippet

### 3. Approval Gate
Drafts cannot be exported until:
- Adviser reviews content
- Toggles approval switch
- System logs approval action

### 4. Audit Trail
All actions logged:
- Timestamp
- Member ID
- Action type
- Status
- Metadata (redacted)

### 5. Provenance UI
Each insight shows:
- **Inputs**: What data was used
- **Calculations**: How it was computed
- **Confidence**: How reliable it is

## 🌏 Australian Localization

### Currency
- Format: **A$12,345.67**
- Thousands separator: comma
- Decimal places: 2

### Dates
- Format: **DD/MM/YYYY**
- Example: 18/10/2025
- Timezone: Australia/Sydney

### Domain Terms
- Superannuation (not 401k)
- Preservation age
- SRRI bands
- Drawdown analysis

## 🧮 Calculation Logic

### Retirement Readiness
```
Target Balance = Salary × 10
Projected Balance = Current × (1 + 6.5%)^Years
Gap = Target - Projected
Weekly Contribution = Gap / (Weeks × Growth Factor)
```

### Option Fit
```
Fee Impact = Balance × (Current Fee - Peer Fee) / 10000
Confidence = Based on fee difference + return history
```

### Insurance Adequacy
```
Estimated Need = Salary × Age Multiplier
Gap = Need - Current Cover
Status = under | adequate | over
```

### Engagement Nudges
```
IF age ≈ preservation_age → Milestone
IF days_since_contribution > 90 → Missed Contribution
IF balance < 50k AND age 30-60 → Review Due
```

## 📦 Tech Stack Details

| Layer | Technology | Version |
|-------|-----------|---------|
| Framework | Next.js | 15.5.6 |
| Language | TypeScript | 5.x |
| Styling | Tailwind CSS | 4.x |
| UI Components | shadcn/ui | Latest |
| Database | SQLite | - |
| ORM | Prisma | 5.20.0 |
| LLM | OpenAI GPT-4o-mini | Latest |
| Icons | Lucide React | 0.546.0 |
| Date Utils | date-fns | 4.1.0 |

## 📁 File Structure

```
advisor-insight-studio/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   ├── members/[id]/      # Member detail page
│   ├── page.tsx           # Home page
│   ├── layout.tsx         # Root layout
│   └── globals.css        # Global styles
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── disclaimer-banner.tsx
│   ├── insight-card.tsx
│   ├── explain-modal.tsx
│   └── draft-panel.tsx
├── lib/                   # Utility libraries
│   ├── au-format.ts      # AU formatting
│   ├── calc.ts           # Calculations
│   ├── prompts.ts        # LLM prompts
│   ├── raglite.ts        # Citations
│   ├── prisma.ts         # DB client
│   └── utils.ts          # Helpers
├── data/                  # Synthetic CSV data
├── docs/                  # Document stubs
├── prisma/               # Database
│   ├── schema.prisma     # Schema
│   └── seed.ts           # Seed script
├── tests/                # Tests & verification
├── public/               # Static assets
└── [config files]        # TS, ESLint, etc.
```

## 🎯 Use Cases

### 1. Annual Review
Adviser opens member profile → Reviews 4 insights → Explains complex items → Drafts communication → Approves → Sends

### 2. Retirement Planning
Member approaching 60 → Preservation age nudge → Adviser explains options → Draft transition plan → Member receives clear guidance

### 3. Fee Review
High fee detected → Option fit insight → Compare to peers → Explain fee impact → Draft switch recommendation → Member saves money

### 4. Insurance Check
Under-insured detected → Insurance insight → Explain coverage gap → Draft insurance proposal → Member gets adequate protection

## 🚀 Deployment Options

### Development
```bash
npm run dev
```
Access at http://localhost:3000

### Production
```bash
npm run build
npm start
```

### Docker (Future)
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY . .
RUN npm install && npm run build
CMD ["npm", "start"]
```

## 📈 Future Enhancements

### Phase 2
- [ ] Real PDF generation (not text file)
- [ ] Email integration (SendGrid/AWS SES)
- [ ] Multi-user authentication
- [ ] Role-based access control
- [ ] Real-time notifications

### Phase 3
- [ ] Vector database for RAG (Pinecone/Weaviate)
- [ ] Advanced analytics dashboard
- [ ] Bulk operations
- [ ] API rate limiting
- [ ] Caching layer (Redis)

### Phase 4
- [ ] Mobile app
- [ ] Member self-service portal
- [ ] Integration with core banking systems
- [ ] Advanced ML models
- [ ] Predictive analytics

## 🤝 Contributing

This is a demo prototype. For production use:
1. Replace synthetic data with real data sources
2. Implement proper authentication
3. Add comprehensive error handling
4. Set up monitoring and logging
5. Conduct security audit
6. Perform load testing

## 📄 License

Demo prototype for evaluation purposes.

## 🙏 Acknowledgments

Built with:
- Next.js by Vercel
- shadcn/ui by shadcn
- Prisma by Prisma
- OpenAI GPT-4o-mini
- Tailwind CSS
- Lucide Icons

---

**Status**: ✅ Production-ready prototype
**Build Date**: October 2025
**Version**: 1.0.0
