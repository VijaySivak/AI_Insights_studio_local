/**
 * Projection and calculation heuristics for superannuation insights
 */

import { formatAUD } from './au-format';

/**
 * Generate a consistent hash from a string
 */
function simpleHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash);
}

/**
 * Add member-specific variability to confidence
 */
export function varyConfidence(
  baseConfidence: 'Low' | 'Medium' | 'High',
  memberId: string,
  insightType: string
): 'Low' | 'Medium' | 'High' {
  // Generate a consistent but varied number for this member and insight
  const seed = simpleHash(memberId + insightType);
  const variation = seed % 100; // 0-99
  
  // 30% chance to shift confidence up or down
  if (variation < 15 && baseConfidence === 'Medium') {
    return 'Low';
  } else if (variation >= 15 && variation < 30 && baseConfidence === 'Medium') {
    return 'High';
  } else if (variation < 20 && baseConfidence === 'High') {
    return 'Medium';
  } else if (variation < 20 && baseConfidence === 'Low') {
    return 'Medium';
  }
  
  return baseConfidence;
}

export interface RetirementProjection {
  currentBalance: number;
  targetAge: number;
  currentAge: number;
  yearsToRetirement: number;
  projectedBalance: number;
  targetBalance: number;
  gap: number;
  weeklyContributionNeeded: number;
  confidence: 'Low' | 'Medium' | 'High';
}

/**
 * Simple retirement readiness projection
 * Uses basic compound growth assumptions
 */
export function calculateRetirementReadiness(
  currentBalance: number,
  currentAge: number,
  retirementAge: number,
  salary: number,
  currentContribution: number = 0
): RetirementProjection {
  const yearsToRetirement = retirementAge - currentAge;
  const assumedReturn = 0.065; // 6.5% p.a. (conservative AU super assumption)
  const targetMultiplier = 10; // Target = 10x final salary (rule of thumb)
  
  // Project current balance with assumed returns
  const projectedBalance = currentBalance * Math.pow(1 + assumedReturn, yearsToRetirement);
  
  // Target balance
  const targetBalance = salary * targetMultiplier;
  
  // Gap
  const gap = targetBalance - projectedBalance;
  
  // Weekly contribution needed to close gap
  const weeksToRetirement = yearsToRetirement * 52;
  const weeklyContributionNeeded = gap > 0 
    ? gap / weeksToRetirement / Math.pow(1 + assumedReturn, yearsToRetirement / 2) 
    : 0;
  
  // Confidence based on years to retirement
  let confidence: 'Low' | 'Medium' | 'High';
  if (yearsToRetirement < 5) {
    confidence = 'Low';
  } else if (yearsToRetirement < 15) {
    confidence = 'Medium';
  } else {
    confidence = 'High';
  }
  
  return {
    currentBalance,
    targetAge: retirementAge,
    currentAge,
    yearsToRetirement,
    projectedBalance,
    targetBalance,
    gap,
    weeklyContributionNeeded: Math.max(0, weeklyContributionNeeded),
    confidence,
  };
}

export interface OptionFitAnalysis {
  currentFee: number;
  peerFee: number;
  feeDifference: number;
  feeImpactAnnual: number;
  srri: string;
  drawdown: string;
  returns: {
    '1y': number;
    '3y': number;
    '5y': number;
  };
  confidence: 'Low' | 'Medium' | 'High';
}

/**
 * Analyze option fit vs peers
 */
export function analyzeOptionFit(
  balance: number,
  currentFee: number,
  peerFee: number,
  srri: string,
  drawdown: string,
  returns: { '1y': number; '3y': number; '5y': number }
): OptionFitAnalysis {
  const feeDifference = currentFee - peerFee;
  const feeImpactAnnual = (balance * feeDifference) / 10000; // bps to dollars
  
  // Confidence based on fee competitiveness and return history
  let confidence: 'Low' | 'Medium' | 'High' = 'Medium';
  if (Math.abs(feeDifference) > 50) {
    confidence = 'High'; // Significant fee difference
  } else if (returns['3y'] && returns['5y']) {
    confidence = 'High'; // Good return history
  } else if (!returns['3y']) {
    confidence = 'Low'; // Limited history
  }
  
  return {
    currentFee,
    peerFee,
    feeDifference,
    feeImpactAnnual,
    srri,
    drawdown,
    returns,
    confidence,
  };
}

export interface InsuranceCheck {
  estimatedNeed: number;
  currentCover: number;
  gap: number;
  status: 'under' | 'adequate' | 'over';
  confidence: 'Low' | 'Medium' | 'High';
}

/**
 * Simple insurance adequacy check
 * Demo heuristic: 5-7x salary for working age
 */
export function checkInsuranceAdequacy(
  age: number,
  salary: number,
  currentCover: number = 0
): InsuranceCheck {
  // Simple heuristic
  let multiplier = 0;
  if (age < 30) {
    multiplier = 5;
  } else if (age < 45) {
    multiplier = 6;
  } else if (age < 60) {
    multiplier = 5;
  } else {
    multiplier = 2; // Reduced need near retirement
  }
  
  const estimatedNeed = salary * multiplier;
  const gap = estimatedNeed - currentCover;
  
  let status: 'under' | 'adequate' | 'over';
  if (gap > estimatedNeed * 0.2) {
    status = 'under';
  } else if (gap < -estimatedNeed * 0.2) {
    status = 'over';
  } else {
    status = 'adequate';
  }
  
  // Vary confidence based on coverage gap and age
  let confidence: 'Low' | 'Medium' | 'High';
  if (age < 25 || age > 65) {
    confidence = 'Low'; // Less certain for very young or near retirement
  } else if (Math.abs(gap) > estimatedNeed * 0.5) {
    confidence = 'High'; // Clear under/over insurance
  } else {
    confidence = 'Medium'; // Borderline cases
  }
  
  return {
    estimatedNeed,
    currentCover,
    gap,
    status,
    confidence,
  };
}

export interface EngagementNudge {
  type: 'missed_contribution' | 'milestone' | 'review_due';
  message: string;
  priority: 'low' | 'medium' | 'high';
  confidence: 'Low' | 'Medium' | 'High';
}

/**
 * Generate engagement nudges
 */
export function generateEngagementNudge(
  age: number,
  preservationAge: number,
  lastContributionDays: number,
  balance: number
): EngagementNudge | null {
  // Check for preservation age milestone
  if (age >= preservationAge - 1 && age < preservationAge + 1) {
    return {
      type: 'milestone',
      message: `Approaching preservation age (${preservationAge})`,
      priority: 'high',
      confidence: 'High',
    };
  }
  
  // Check for missed contributions
  if (lastContributionDays > 90) {
    return {
      type: 'missed_contribution',
      message: `No contributions in ${Math.floor(lastContributionDays / 30)} months`,
      priority: 'medium',
      confidence: 'High',
    };
  }
  
  // Check for review due (low balance, working age)
  if (balance < 50000 && age > 30 && age < 60) {
    return {
      type: 'review_due',
      message: 'Balance below target for age group',
      priority: 'medium',
      confidence: 'Medium',
    };
  }
  
  return null;
}
