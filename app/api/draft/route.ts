import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { SYSTEM_PROMPT_DRAFT } from '@/lib/prompts';
import { getTodayAU } from '@/lib/au-format';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { memberId, selectedInsights, insightsData } = body;

    if (!memberId || !selectedInsights || !Array.isArray(selectedInsights)) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Fetch member data
    const member = await prisma.member.findUnique({
      where: { member_id: memberId },
      include: {
        holdings: true,
      },
    });

    if (!member) {
      return NextResponse.json({ error: 'Member not found' }, { status: 404 });
    }

    // Calculate balance
    const balance = member.holdings.reduce((sum: number, h) => sum + h.units * h.nav_aud, 0);

    // Build detailed member context
    const memberContext = {
      name: `${member.given_name} ${member.family_name}`,
      age: Math.floor((Date.now() - new Date(member.dob).getTime()) / (1000 * 60 * 60 * 24 * 365.25)),
      balance: `$${Math.round(balance).toLocaleString()}`,
      salary: `$${Math.round(member.salary_aud).toLocaleString()}`,
      currentOption: member.current_option_code,
      retirementAge: member.retirement_age_goal,
      riskProfile: member.risk_profile,
    };

    // Build detailed insights context
    const insightDetails = insightsData || [];

    const userPrompt = `Generate a personalized, professional communication letter for this member:

Member Profile:
- Name: ${memberContext.name}
- Age: ${memberContext.age} years old
- Current Balance: ${memberContext.balance}
- Annual Salary: ${memberContext.salary}
- Investment Option: ${memberContext.currentOption}
- Target Retirement Age: ${memberContext.retirementAge}
- Risk Profile: ${memberContext.riskProfile}

Selected Insights to Address:
${JSON.stringify(insightDetails, null, 2)}

Requirements:
1. Address the member by name
2. Reference their specific numbers (age, balance, amounts)
3. For each selected insight, explain what it means for THIS member specifically
4. Use a warm, professional tone
5. Include specific recommendations with numbers
6. Keep it concise but personalized

Date: ${getTodayAU()}`;

    // Call OpenAI with more tokens for detailed draft
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT_DRAFT },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 600, // Increased for more detailed drafts
    });

    const draftText = completion.choices[0]?.message?.content || 'No draft generated.';

    const disclaimer = '**DISCLAIMER:** This is general information only, not personal financial advice, and is subject to adviser review before distribution.';

    // Save draft to database
    const draft = await prisma.draft.create({
      data: {
        member_id: memberId,
        draft_text: draftText,
        disclaimer,
        selected_insights: JSON.stringify(selectedInsights),
        approved: false,
      },
    });

    // Log the action
    await prisma.auditLog.create({
      data: {
        member_id: memberId,
        action: 'generate_draft',
        status: 'success',
        metadata: JSON.stringify({ draftId: draft.id, insightCount: selectedInsights.length }),
      },
    });

    return NextResponse.json({
      draftId: draft.id,
      draftText,
      disclaimer,
    });
  } catch (error) {
    console.error('Error generating draft:', error);

    return NextResponse.json(
      { error: 'Failed to generate draft' },
      { status: 500 }
    );
  }
}
