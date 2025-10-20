/**
 * API Integration Tests
 * These tests verify the API endpoints work as expected
 * Run with: npm test (requires test framework setup)
 */

describe('API Endpoints', () => {
  describe('GET /api/health', () => {
    it('should return ok: true', async () => {
      const response = await fetch('http://localhost:3001/api/health');
      const data = await response.json();
      
      expect(response.status).toBe(200);
      expect(data.ok).toBe(true);
    });
  });

  describe('GET /api/members', () => {
    it('should return list of members', async () => {
      const response = await fetch('http://localhost:3001/api/members');
      const data = await response.json();
      
      expect(response.status).toBe(200);
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThan(0);
      
      const member = data[0];
      expect(member).toHaveProperty('member_id');
      expect(member).toHaveProperty('name');
      expect(member).toHaveProperty('age');
      expect(member).toHaveProperty('balance');
    });

    it('should filter members by search query', async () => {
      const response = await fetch('http://localhost:3001/api/members?q=Sarah');
      const data = await response.json();
      
      expect(response.status).toBe(200);
      expect(data.some((m: any) => m.name.includes('Sarah'))).toBe(true);
    });
  });

  describe('GET /api/insights/:memberId', () => {
    it('should return 4 insight cards with AU formatting', async () => {
      const response = await fetch('http://localhost:3001/api/insights/M001');
      const data = await response.json();
      
      expect(response.status).toBe(200);
      expect(data.insights).toBeDefined();
      expect(data.insights.length).toBeGreaterThanOrEqual(3);
      
      const insight = data.insights[0];
      expect(insight).toHaveProperty('type');
      expect(insight).toHaveProperty('inputs');
      expect(insight).toHaveProperty('calcs');
      expect(insight).toHaveProperty('confidence');
      
      // Check AU formatting
      const balanceStr = JSON.stringify(insight.inputs);
      expect(balanceStr).toMatch(/A\$/); // Contains A$
    });
  });

  describe('POST /api/explain', () => {
    it('should return explanation with citations', async () => {
      const response = await fetch('http://localhost:3001/api/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          memberId: 'M001',
          insightType: 'retirement_readiness',
          inputs: { currentBalance: 'A$100,000.00', age: 40 },
        }),
      });
      const data = await response.json();
      
      expect(response.status).toBe(200);
      expect(data.explanationText).toBeDefined();
      expect(data.explanationText.length).toBeLessThanOrEqual(600); // ≤120 words ~600 chars
      expect(data.citations).toBeDefined();
      expect(Array.isArray(data.citations)).toBe(true);
    });
  });

  describe('POST /api/draft', () => {
    it('should generate draft with disclaimer', async () => {
      const response = await fetch('http://localhost:3001/api/draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          memberId: 'M001',
          selectedInsights: ['retirement_readiness', 'option_fit'],
        }),
      });
      const data = await response.json();
      
      expect(response.status).toBe(200);
      expect(data.draftId).toBeDefined();
      expect(data.draftText).toBeDefined();
      expect(data.draftText.length).toBeLessThanOrEqual(800); // ≤160 words ~800 chars
      expect(data.disclaimer).toBeDefined();
      expect(data.disclaimer).toContain('DISCLAIMER');
    });
  });

  describe('POST /api/approve', () => {
    it('should approve draft', async () => {
      // First create a draft
      const draftResponse = await fetch('http://localhost:3001/api/draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          memberId: 'M001',
          selectedInsights: ['retirement_readiness'],
        }),
      });
      const draftData = await draftResponse.json();
      
      // Then approve it
      const response = await fetch('http://localhost:3001/api/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          draftId: draftData.draftId,
          approved: true,
        }),
      });
      const data = await response.json();
      
      expect(response.status).toBe(200);
      expect(data.status).toBe('approved');
    });
  });
});
