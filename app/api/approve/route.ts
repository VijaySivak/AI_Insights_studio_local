import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { draftId, approved } = body;

    if (!draftId || typeof approved !== 'boolean') {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Update draft approval status
    const draft = await prisma.draft.update({
      where: { id: draftId },
      data: {
        approved,
        approved_at: approved ? new Date() : null,
      },
    });

    // Log the action
    await prisma.auditLog.create({
      data: {
        member_id: draft.member_id,
        action: 'approve_draft',
        status: approved ? 'approved' : 'revoked',
        metadata: JSON.stringify({ draftId }),
      },
    });

    return NextResponse.json({
      status: approved ? 'approved' : 'revoked',
      draftId: draft.id,
    });
  } catch (error) {
    console.error('Error updating approval:', error);

    return NextResponse.json(
      { error: 'Failed to update approval' },
      { status: 500 }
    );
  }
}
