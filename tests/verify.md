# Manual Verification Checklist

## Automated Checks

Run these commands to verify the build:

```bash
# 1. Health check
curl http://localhost:3001/api/health
# Expected: {"ok":true}

# 2. Get members list
curl http://localhost:3001/api/members
# Expected: Array of 20 members with member_id, name, age, balance

# 3. Get insights for a member
curl http://localhost:3001/api/insights/M001
# Expected: Object with 4 insight cards, AU formatting (A$, DD/MM/YYYY)

# 4. Test explain endpoint
curl -X POST http://localhost:3001/api/explain \
  -H "Content-Type: application/json" \
  -d '{"memberId":"M001","insightType":"retirement_readiness","inputs":{"currentBalance":"A$100,000.00"}}'
# Expected: explanationText ≤120 words, citations array with ≥1 item

# 5. Test draft endpoint
curl -X POST http://localhost:3001/api/draft \
  -H "Content-Type: application/json" \
  -d '{"memberId":"M001","selectedInsights":["retirement_readiness","option_fit"]}'
# Expected: draftText ≤160 words, disclaimer with "DISCLAIMER"
```

## Human Verification

### Page Load Performance
- [ ] Home page loads in ≤2s
- [ ] Member detail page loads in ≤2s
- [ ] No console errors

### UI/UX
- [ ] Disclaimer banner visible on all pages
- [ ] Insight cards display correctly with confidence badges
- [ ] Explain modal shows explanation + citations
- [ ] Draft panel shows disclaimer
- [ ] Approval toggle works
- [ ] Export/Copy buttons disabled until approved
- [ ] Export/Copy buttons enabled after approval

### Australian Formatting
- [ ] All currency values show as A$12,345.67
- [ ] All dates show as DD/MM/YYYY
- [ ] Calculations use Australian conventions

### Compliance
- [ ] Disclaimer banner persistent
- [ ] Citations shown in explain modal
- [ ] Approval gate prevents export until toggled
- [ ] Provenance visible (inputs → calcs → confidence)

### Data Integrity
- [ ] 20 members visible in search
- [ ] Each member has 4 insight types
- [ ] Calculations are consistent
- [ ] Audit logs created for all actions

## Acceptance Criteria

✅ All automated checks pass
✅ Pages load ≤2s
✅ Insight cards feel trustworthy
✅ Explanations are short (≤120 words) and cite sources
✅ AU formatting correct everywhere
✅ Approval gate works correctly
