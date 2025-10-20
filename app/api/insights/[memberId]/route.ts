import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { calculateAge, formatAUD } from '@/lib/au-format';
import {
  calculateRetirementReadiness,
  analyzeOptionFit,
  checkInsuranceAdequacy,
  generateEngagementNudge,
  varyConfidence,
} from '@/lib/calc';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ memberId: string }> }
) {
  const params = await context.params;
  try {
    const memberId = params.memberId;

    // Fetch member data
    const member = await prisma.member.findUnique({
      where: { member_id: memberId },
      include: {
        holdings: true,
        transactions: {
          orderBy: { tx_date: 'desc' },
        },
      },
    });

    if (!member) {
      return NextResponse.json({ error: 'Member not found' }, { status: 404 });
    }

    // Calculate current balance
    const balance = member.holdings.reduce((sum: number, h: { units: number; nav_aud: number }) => sum + h.units * h.nav_aud, 0);
    const age = calculateAge(member.dob);

    // Get performance data for current option
    const perfData = await prisma.performanceAU.findUnique({
      where: { option_code: member.current_option_code },
    });

    if (!perfData) {
      return NextResponse.json(
        { error: 'Performance data not found' },
        { status: 404 }
      );
    }

    // Calculate insights
    const insights = [];

    // 1. Retirement Readiness
    const retirementCalc = calculateRetirementReadiness(
      balance,
      age,
      member.retirement_age_goal,
      member.salary_aud
    );

    insights.push({
      type: 'retirement_readiness',
      inputs: {
        currentBalance: formatAUD(balance),
        currentAge: age,
        retirementAge: member.retirement_age_goal,
        salary: formatAUD(member.salary_aud),
      },
      calcs: {
        summary: `${retirementCalc.yearsToRetirement} years to retirement`,
        numbers: {
          projectedBalance: formatAUD(retirementCalc.projectedBalance),
          targetBalance: formatAUD(retirementCalc.targetBalance),
          gap: formatAUD(retirementCalc.gap),
          weeklyBoost: formatAUD(50),
          weeklyNeeded: formatAUD(retirementCalc.weeklyContributionNeeded),
        },
      },
      confidence: varyConfidence(retirementCalc.confidence, memberId, 'retirement_readiness'),
    });

    // 2. Option Fit Check
    const optionFit = analyzeOptionFit(
      balance,
      perfData.mgmt_fee_bps,
      perfData.peer_fee_bps,
      perfData.srri_band,
      perfData.drawdown_band,
      {
        '1y': perfData.return_1y,
        '3y': perfData.return_3y,
        '5y': perfData.return_5y,
      }
    );

    // Determine risk level and allocation based on SRRI
    let riskLevel = 'Moderate';
    let stockAllocation = 50;
    let bondAllocation = 50;
    
    if (perfData.srri_band === 'Low' || perfData.srri_band === '1-2') {
      riskLevel = 'Conservative';
      stockAllocation = 20;
      bondAllocation = 80;
    } else if (perfData.srri_band === 'High' || perfData.srri_band === '6-7') {
      riskLevel = 'Aggressive';
      stockAllocation = 80;
      bondAllocation = 20;
    } else {
      riskLevel = 'Moderate';
      stockAllocation = 50;
      bondAllocation = 50;
    }

    insights.push({
      type: 'option_fit',
      inputs: {
        currentOption: perfData.option_name,
        balance: formatAUD(balance),
        riskProfile: member.risk_profile,
      },
      calcs: {
        summary: `${riskLevel} risk strategy - Fee ${optionFit.feeDifference > 0 ? 'above' : 'below'} industry average`,
        numbers: {
          riskLevel,
          stockAllocation: `${stockAllocation}%`,
          bondAllocation: `${bondAllocation}%`,
          currentFee: `${(perfData.mgmt_fee_bps / 100).toFixed(2)}%`,
          peerFee: `${(perfData.peer_fee_bps / 100).toFixed(2)}%`,
          feeImpact: formatAUD(optionFit.feeImpactAnnual),
          return1y: `${(perfData.return_1y * 100).toFixed(2)}%`,
          return3y: `${(perfData.return_3y * 100).toFixed(2)}%`,
        },
      },
      confidence: varyConfidence(optionFit.confidence, memberId, 'option_fit'),
    });

    // 3. Insurance in Super (demo heuristic)
    const insuranceCheck = checkInsuranceAdequacy(age, member.salary_aud, 0);

    insights.push({
      type: 'insurance',
      inputs: {
        age,
        salary: formatAUD(member.salary_aud),
        currentCover: formatAUD(0),
      },
      calcs: {
        summary: `Estimated need: ${formatAUD(insuranceCheck.estimatedNeed)}`,
        numbers: {
          estimatedNeed: formatAUD(insuranceCheck.estimatedNeed),
          currentCover: formatAUD(insuranceCheck.currentCover),
          gap: formatAUD(insuranceCheck.gap),
          status: insuranceCheck.status,
        },
      },
      confidence: varyConfidence(insuranceCheck.confidence, memberId, 'insurance'),
    });

    // 4. Engagement Nudge
    const lastContribution = member.transactions.find((t: { tx_type: string }) => t.tx_type === 'contribution');
    const daysSinceContribution = lastContribution ? 17 : 120; // Demo: 17 days or 120 days

    const nudge = generateEngagementNudge(
      age,
      member.preservation_age,
      daysSinceContribution,
      balance
    );

    if (nudge) {
      insights.push({
        type: 'engagement',
        inputs: {
          age,
          preservationAge: member.preservation_age,
          daysSinceContribution,
        },
        calcs: {
          summary: nudge.message,
          numbers: {
            priority: nudge.priority,
            type: nudge.type,
          },
        },
        confidence: varyConfidence(nudge.confidence, memberId, 'engagement'),
      });
    }

    // Log the action
    await prisma.auditLog.create({
      data: {
        member_id: memberId,
        action: 'generate_insights',
        status: 'success',
        metadata: JSON.stringify({ insightCount: insights.length }),
      },
    });

    return NextResponse.json({ 
      insights,
      member: {
        name: `${member.given_name} ${member.family_name}`,
        memberId: member.member_id,
        age,
        balance: formatAUD(balance),
        salary: formatAUD(member.salary_aud),
        riskProfile: member.risk_profile,
        retirementAge: member.retirement_age_goal,
        currentOption: perfData.option_name,
        preservationAge: member.preservation_age,
      }
    });
  } catch (error) {
    console.error('Error generating insights:', error);
    
    // Log the error
    await prisma.auditLog.create({
      data: {
        member_id: params.memberId,
        action: 'generate_insights',
        status: 'error',
        metadata: JSON.stringify({ error: String(error) }),
      },
    });

    return NextResponse.json(
      { error: 'Failed to generate insights' },
      { status: 500 }
    );
  }
}
