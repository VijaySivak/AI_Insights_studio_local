import { describe, it, expect } from '@jest/globals';
import {
  calculateRetirementReadiness,
  analyzeOptionFit,
  checkInsuranceAdequacy,
  generateEngagementNudge,
} from '../lib/calc';

describe('Calculation Functions', () => {
  describe('calculateRetirementReadiness', () => {
    it('should calculate retirement projection correctly', () => {
      const result = calculateRetirementReadiness(
        100000, // current balance
        40, // current age
        67, // retirement age
        80000 // salary
      );

      expect(result.yearsToRetirement).toBe(27);
      expect(result.targetBalance).toBe(800000); // 10x salary
      expect(result.projectedBalance).toBeGreaterThan(100000);
      expect(result.confidence).toBe('High'); // >15 years
    });

    it('should show low confidence for near-retirement members', () => {
      const result = calculateRetirementReadiness(
        200000,
        64, // 3 years to retirement
        67,
        90000
      );

      expect(result.yearsToRetirement).toBe(3);
      expect(result.confidence).toBe('Low'); // <5 years
    });
  });

  describe('analyzeOptionFit', () => {
    it('should analyze fee impact correctly', () => {
      const result = analyzeOptionFit(
        100000, // balance
        95, // current fee (bps)
        105, // peer fee (bps)
        '5', // SRRI
        'High', // drawdown
        { '1y': 0.08, '3y': 0.075, '5y': 0.07 }
      );

      expect(result.feeDifference).toBe(-10); // 10bps below peer
      expect(result.feeImpactAnnual).toBe(-100); // Saving A$100/year
      expect(result.confidence).toBe('High'); // Has 3y and 5y data
    });
  });

  describe('checkInsuranceAdequacy', () => {
    it('should estimate insurance need based on age and salary', () => {
      const result = checkInsuranceAdequacy(
        35, // age
        100000, // salary
        0 // current cover
      );

      expect(result.estimatedNeed).toBe(600000); // 6x salary for age 30-45
      expect(result.gap).toBe(600000);
      expect(result.status).toBe('under');
    });

    it('should detect over-insurance', () => {
      const result = checkInsuranceAdequacy(
        35,
        100000,
        800000 // high cover
      );

      expect(result.status).toBe('over');
    });
  });

  describe('generateEngagementNudge', () => {
    it('should detect preservation age milestone', () => {
      const result = generateEngagementNudge(
        60, // age
        60, // preservation age
        30, // days since contribution
        150000 // balance
      );

      expect(result).not.toBeNull();
      expect(result?.type).toBe('milestone');
      expect(result?.priority).toBe('high');
    });

    it('should detect missed contributions', () => {
      const result = generateEngagementNudge(
        45,
        60,
        120, // 120 days = 4 months
        150000
      );

      expect(result).not.toBeNull();
      expect(result?.type).toBe('missed_contribution');
    });

    it('should return null when no nudge needed', () => {
      const result = generateEngagementNudge(
        45,
        60,
        30, // recent contribution
        150000 // adequate balance
      );

      expect(result).toBeNull();
    });
  });
});
