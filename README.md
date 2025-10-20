# Advisor Insight Studio

A production-quality, minimal, end-to-end prototype for Australian superannuation & wealth management advisers. This AI-powered co-pilot transforms member & portfolio data into concise insight cards, explanations with citations, and approval-gated draft communications.

## 🎯 Features

- **Member 360 Dashboard**: Search and view member profiles with balance, age, and risk profile
- **AI-Powered Insight Cards**:
  - Retirement Readiness - projection to target with contribution gap analysis
  - Option Fit Check - fee impact vs AU peer medians, SRRI & drawdown bands
  - Insurance in Super - adequacy check using age/income heuristics
  - Engagement Nudge - missed contributions & preservation age milestones
- **Explain with Citations**: LLM explanations backed by RAG-lite document chunks
- **Draft Communication**: AI-generated client-ready drafts with compliance disclaimer
- **Approval Gate**: Drafts require approval before export/copy
- **Audit Trail**: All actions logged with member_id, action, status
- **Australian Formatting**: A$ currency, DD/MM/YYYY dates, Australia/Sydney timezone

## 🏗️ Tech Stack

- **Framework**: Next.js 14 (App Router) + TypeScript
- **Styling**: Tailwind CSS + shadcn/ui
- **Database**: SQLite via Prisma
- **LLM**: OpenAI GPT-4o-mini
- **RAG**: RAG-lite (deterministic keyword matching, no vector DB)

## 📋 Prerequisites

- Node.js 18+ (currently using 16.20.2 with compatibility packages)
- OpenAI API key

## 🚀 Quick Start

### 1. Clone and Install

```bash
cd advisor-insight-studio
npm install
```

### 2. Environment Setup

Create `.env.local`:
```

Open [http://localhost:3001](http://localhost:3001) to see the application.

## 📁 Project Structure

```
/app
  /api
    health/route.ts              # Health check endpoint
    members/route.ts             # Member search & list
    insights/[memberId]/route.ts # Generate insight cards
    explain/route.ts             # RAG-lite explanations
    draft/route.ts               # Generate draft communications
    approve/route.ts             # Approval gate
  /members/[id]/page.tsx         # Member detail page
  page.tsx                       # Home/search page
  layout.tsx                     # Root layout

/components
  ui/                            # shadcn/ui components
  disclaimer-banner.tsx          # Persistent compliance banner
  insight-card.tsx               # Insight card component
  explain-modal.tsx              # Explanation modal with citations
  draft-panel.tsx                # Draft communication panel

/lib
  au-format.ts                   # A$ and DD/MM/YYYY formatters
  calc.ts                        # Projection & calculation heuristics
  prompts.ts                     # Two minimal LLM prompts
  raglite.ts                     # Deterministic citation system
  prisma.ts                      # Prisma client singleton
  utils.ts                       # Utility functions

/data
  members.csv                    # 20 synthetic members
  holdings.csv                   # Member holdings
  transactions.csv               # Transaction history
  perf_au.csv                    # AU performance data

/docs
  pds_stub.txt                   # Product Disclosure Statement stub
  tmd_stub.txt                   # Target Market Determination stub

/prisma
  schema.prisma                  # Database schema
  seed.ts                        # Database seeding script
```

## 🔑 API Endpoints

### GET `/api/health`
Health check - returns `{ ok: true }`

### GET `/api/members?q=<query>`
Search members by name or ID
- Returns: `[{ member_id, name, age, balance }]`

### GET `/api/insights/:memberId`
Generate insight cards for a member
- Returns: `{ insights: InsightCard[] }`

### POST `/api/explain`
Generate LLM explanation with citations
- Body: `{ memberId, insightType, inputs }`
- Returns: `{ explanationText, citations }`

### POST `/api/draft`
Generate draft communication
- Body: `{ memberId, selectedInsights }`
- Returns: `{ draftId, draftText, disclaimer }`

### POST `/api/approve`
Approve/revoke draft
- Body: `{ draftId, approved }`
- Returns: `{ status, draftId }`

## 🧪 Testing

The application includes:
- 20 synthetic members with realistic AU data
- Mock RAG citations from PDS/TMD stubs
- Deterministic calculations for demo consistency
- Audit logging for all actions

## 🔒 Compliance Features

- **Persistent Disclaimer Banner**: All AI-generated content clearly labeled
- **Citations**: Every explanation shows source documents
- **Approval Gate**: Drafts cannot be exported until approved
- **Provenance UI**: Each insight shows inputs, calculations, and confidence
- **Audit Trail**: All actions logged with timestamps

## 📊 Data Schemas

### Members
- member_id, given_name, family_name, dob, postcode
- salary_aud, risk_profile, preservation_age, retirement_age_goal
- current_option_code

### Holdings
- member_id, option_code, units, nav_aud, as_of_date

### Transactions
- member_id, tx_date, tx_type (contribution|switch|fee|insurance), amount_aud

### Performance AU
- option_code, option_name, mgmt_fee_bps, peer_fee_bps
- 1y/3y/5y returns, srri_band, drawdown_band

## 🎨 UI Components

Built with shadcn/ui:
- Button, Card, Input, Badge, Dialog, Switch
- Custom components for insights, explanations, and drafts
- Responsive design with Tailwind CSS

## 📝 Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run db:push      # Push Prisma schema to database
npm run db:seed      # Seed database with synthetic data
npm run db:studio    # Open Prisma Studio
```

## 🌏 Australian Localization

- **Currency**: A$12,345.67
- **Dates**: DD/MM/YYYY (18/10/2025)
- **Timezone**: Australia/Sydney (AEST/AEDT)
- **Domain**: Superannuation & retirement planning

## ⚠️ Demo Limitations

- Synthetic data only (no real member information)
- Mock RAG (keyword matching, not embeddings)
- Simplified calculations (demo heuristics)
- No real email sending or external integrations
- Export as text file (PDF generation not implemented)

## 📄 License

This is a demo prototype for evaluation purposes.
