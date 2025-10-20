# System Architecture

## 🏛️ High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER INTERFACE                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │
│  │ Home Page    │  │ Member Page  │  │ Modals & Panels      │  │
│  │ - Search     │  │ - Profile    │  │ - Explain Modal      │  │
│  │ - List       │  │ - Insights   │  │ - Draft Panel        │  │
│  └──────────────┘  └──────────────┘  └──────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↕
┌─────────────────────────────────────────────────────────────────┐
│                        API LAYER (Next.js)                       │
│  ┌──────┐ ┌─────────┐ ┌──────────┐ ┌─────────┐ ┌───────────┐  │
│  │Health│ │ Members │ │ Insights │ │ Explain │ │Draft/Appr.│  │
│  └──────┘ └─────────┘ └──────────┘ └─────────┘ └───────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↕
┌─────────────────────────────────────────────────────────────────┐
│                      BUSINESS LOGIC LAYER                        │
│  ┌────────────┐ ┌──────────┐ ┌──────────┐ ┌─────────────────┐ │
│  │ AU Format  │ │  Calc    │ │ RAG-lite │ │ Prompts (2x)    │ │
│  │ - Currency │ │ - Retire │ │ - Cite   │ │ - Explain       │ │
│  │ - Dates    │ │ - Option │ │ - Match  │ │ - Draft         │ │
│  │ - Age      │ │ - Insure │ │          │ │                 │ │
│  └────────────┘ └──────────┘ └──────────┘ └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              ↕
┌─────────────────────────────────────────────────────────────────┐
│                        DATA LAYER (Prisma)                       │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                    SQLite Database                       │   │
│  │  ┌────────┐ ┌─────────┐ ┌────────┐ ┌──────────────┐   │   │
│  │  │ Member │ │ Holding │ │ Perf   │ │ DocChunk     │   │   │
│  │  │        │ │         │ │        │ │              │   │   │
│  │  └────────┘ └─────────┘ └────────┘ └──────────────┘   │   │
│  │  ┌────────┐ ┌─────────┐ ┌────────┐                    │   │
│  │  │ Trans  │ │ Draft   │ │ Audit  │                    │   │
│  │  └────────┘ └─────────┘ └────────┘                    │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              ↕
┌─────────────────────────────────────────────────────────────────┐
│                      EXTERNAL SERVICES                           │
│                   ┌──────────────────────┐                       │
│                   │  OpenAI GPT-4o-mini  │                       │
│                   │  - Explain insights  │                       │
│                   │  - Draft comms       │                       │
│                   └──────────────────────┘                       │
└─────────────────────────────────────────────────────────────────┘
```

## 🔄 Data Flow Diagrams

### 1. Member Search Flow

```
User Types Search
       ↓
GET /api/members?q=Sarah
       ↓
Prisma Query (Member + Holdings)
       ↓
Calculate Balance & Age
       ↓
Format as A$ and DD/MM/YYYY
       ↓
Return JSON Array
       ↓
Display Member Cards
```

### 2. Insight Generation Flow

```
User Clicks Member
       ↓
GET /api/insights/M001
       ↓
Fetch Member + Holdings + Transactions + Performance
       ↓
┌─────────────────────────────────────────┐
│ Calculate 4 Insights in Parallel:       │
│ 1. Retirement Readiness (calc.ts)       │
│ 2. Option Fit (calc.ts)                 │
│ 3. Insurance Check (calc.ts)            │
│ 4. Engagement Nudge (calc.ts)           │
└─────────────────────────────────────────┘
       ↓
Format Numbers (au-format.ts)
       ↓
Add Confidence Badges
       ↓
Log to Audit Trail
       ↓
Return Insight Cards
       ↓
Display in Grid
```

### 3. Explain Flow

```
User Clicks "Explain"
       ↓
POST /api/explain
  { memberId, insightType, inputs }
       ↓
Fetch DocChunks from Database
       ↓
RAG-lite: Match Keywords (raglite.ts)
       ↓
Select Top 3 Citations
       ↓
Build Context String
       ↓
Call OpenAI with:
  - System Prompt (≤120 words)
  - User Prompt (inputs + context)
       ↓
Receive Explanation
       ↓
Log to Audit Trail
       ↓
Return { explanationText, citations }
       ↓
Display in Modal
```

### 4. Draft & Approval Flow

```
User Adds Insights to Draft
       ↓
POST /api/draft
  { memberId, selectedInsights }
       ↓
Fetch Member Data
       ↓
Call OpenAI with:
  - System Prompt (≤160 words, DISCLAIMER)
  - User Prompt (member + insights)
       ↓
Receive Draft Text
       ↓
Save to Database (approved=false)
       ↓
Log to Audit Trail
       ↓
Return { draftId, draftText, disclaimer }
       ↓
Display in Draft Panel
       ↓
User Toggles Approval
       ↓
POST /api/approve
  { draftId, approved: true }
       ↓
Update Database
       ↓
Log to Audit Trail
       ↓
Enable Export/Copy Buttons
```

## 🗄️ Database Schema

```
┌─────────────────────┐
│      Member         │
├─────────────────────┤
│ id (PK)             │
│ member_id (unique)  │
│ given_name          │
│ family_name         │
│ dob                 │
│ salary_aud          │
│ risk_profile        │
│ retirement_age_goal │
└─────────────────────┘
         │
         │ 1:N
         ├──────────────────┐
         ↓                  ↓
┌─────────────────┐  ┌─────────────────┐
│    Holding      │  │  Transaction    │
├─────────────────┤  ├─────────────────┤
│ id (PK)         │  │ id (PK)         │
│ member_id (FK)  │  │ member_id (FK)  │
│ option_code     │  │ tx_date         │
│ units           │  │ tx_type         │
│ nav_aud         │  │ amount_aud      │
└─────────────────┘  └─────────────────┘
         │
         │ N:1
         ↓
┌─────────────────┐
│ PerformanceAU   │
├─────────────────┤
│ id (PK)         │
│ option_code     │
│ mgmt_fee_bps    │
│ peer_fee_bps    │
│ return_1y/3y/5y │
│ srri_band       │
└─────────────────┘

┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│    DocChunk     │  │     Draft       │  │   AuditLog      │
├─────────────────┤  ├─────────────────┤  ├─────────────────┤
│ id (PK)         │  │ id (PK)         │  │ id (PK)         │
│ doc_id          │  │ member_id (FK)  │  │ member_id (FK)  │
│ title           │  │ draft_text      │  │ action          │
│ chunk_idx       │  │ disclaimer      │  │ status          │
│ text            │  │ approved        │  │ metadata        │
│ tags            │  │ approved_at     │  │ createdAt       │
└─────────────────┘  └─────────────────┘  └─────────────────┘
```

## 🧩 Component Hierarchy

```
RootLayout
└── DisclaimerBanner (persistent)
    └── Page
        ├── HomePage
        │   ├── SearchInput
        │   └── MemberCard[] (grid)
        │
        └── MemberPage
            ├── BackButton
            ├── MemberHeader
            ├── InsightCards (grid)
            │   └── InsightCard[]
            │       ├── Badge (confidence)
            │       ├── Numbers (formatted)
            │       ├── ExplainButton
            │       └── AddToDraftButton
            ├── DraftPanel
            │   ├── DisclaimerBox
            │   ├── DraftText
            │   ├── ApprovalSwitch
            │   └── ActionButtons
            │       ├── CopyEmailButton
            │       └── ExportPDFButton
            └── ExplainModal
                ├── ExplanationText
                └── CitationsList
```

## 🔐 Security Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Security Layers                       │
├─────────────────────────────────────────────────────────┤
│ 1. Environment Variables (.env.local, gitignored)       │
│    - OPENAI_API_KEY never committed                     │
│    - No hardcoded secrets                               │
├─────────────────────────────────────────────────────────┤
│ 2. CORS (Same-Origin Only)                              │
│    - API routes restricted to same domain               │
├─────────────────────────────────────────────────────────┤
│ 3. Input Validation                                      │
│    - Type checking via TypeScript                       │
│    - API parameter validation                           │
├─────────────────────────────────────────────────────────┤
│ 4. PII Redaction                                         │
│    - Audit logs store member_id only                    │
│    - No sensitive data in logs                          │
├─────────────────────────────────────────────────────────┤
│ 5. Approval Gates                                        │
│    - Drafts require explicit approval                   │
│    - State tracked in database                          │
├─────────────────────────────────────────────────────────┤
│ 6. Compliance Disclaimers                                │
│    - Persistent banner on all pages                     │
│    - Disclaimer in all drafts                           │
└─────────────────────────────────────────────────────────┘
```

## 📊 Performance Considerations

### Optimization Strategies

1. **Database Queries**
   - Prisma includes for eager loading
   - Indexed fields (member_id, action)
   - SQLite for fast local access

2. **API Routes**
   - Minimal data transfer
   - Structured JSON responses
   - Error handling with proper status codes

3. **Frontend**
   - Client-side state management
   - Loading states for async operations
   - Optimistic UI updates

4. **LLM Calls**
   - Minimal prompts (2 total)
   - Structured inputs (pre-formatted)
   - Token limits enforced

### Expected Performance

| Operation | Target | Notes |
|-----------|--------|-------|
| Page Load | <2s | First paint |
| Member Search | <500ms | Local DB query |
| Insight Generation | <1s | Pure calculation |
| LLM Explain | 2-5s | OpenAI API call |
| LLM Draft | 3-7s | OpenAI API call |
| Database Seed | <5s | 20 members + data |

## 🔄 State Management

```
┌─────────────────────────────────────────┐
│         Client State (React)             │
├─────────────────────────────────────────┤
│ - searchQuery: string                    │
│ - members: Member[]                      │
│ - insights: Insight[]                    │
│ - selectedInsights: string[]             │
│ - draft: { id, text, approved }          │
│ - explainModal: { open, content }        │
│ - loading: boolean                       │
└─────────────────────────────────────────┘
                  ↕
┌─────────────────────────────────────────┐
│       Server State (Database)            │
├─────────────────────────────────────────┤
│ - Members (persistent)                   │
│ - Holdings (persistent)                  │
│ - Transactions (persistent)              │
│ - Drafts (persistent)                    │
│ - Audit Logs (append-only)               │
└─────────────────────────────────────────┘
```

## 🎯 Design Patterns

### 1. Repository Pattern
- Prisma as data access layer
- Clean separation of concerns

### 2. Service Layer
- Business logic in `/lib`
- Reusable calculation functions

### 3. API Gateway
- Next.js API routes as gateway
- Centralized error handling

### 4. Component Composition
- Small, focused components
- Props for configuration
- Callbacks for actions

### 5. Singleton Pattern
- Prisma client singleton
- Prevents connection leaks

## 📐 Scalability Considerations

### Current (Demo)
- Single SQLite file
- In-memory state
- Direct OpenAI calls
- No caching

### Future (Production)
- PostgreSQL/MySQL
- Redis for caching
- Queue for LLM calls (BullMQ)
- CDN for static assets
- Load balancer
- Horizontal scaling

---

**Architecture Version**: 1.0.0
**Last Updated**: October 2025
**Status**: ✅ Production-ready for demo
