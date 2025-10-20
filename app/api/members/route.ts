import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { calculateAge } from '@/lib/au-format';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('q') || '';

    let members = await prisma.member.findMany({
      include: {
        holdings: true,
      },
    });

    // Filter by search query
    if (query) {
      const lowerQuery = query.toLowerCase();
      members = members.filter(
        (m) =>
          m.member_id.toLowerCase().includes(lowerQuery) ||
          m.given_name.toLowerCase().includes(lowerQuery) ||
          m.family_name.toLowerCase().includes(lowerQuery) ||
          `${m.given_name} ${m.family_name}`.toLowerCase().includes(lowerQuery)
      );
    }

    // Calculate balance and format response
    const result = members.map((m) => {
      const balance = m.holdings.reduce((sum, h) => sum + h.units * h.nav_aud, 0);
      const age = calculateAge(m.dob);

      return {
        member_id: m.member_id,
        name: `${m.given_name} ${m.family_name}`,
        age,
        balance,
      };
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching members:', error);
    return NextResponse.json({ error: 'Failed to fetch members' }, { status: 500 });
  }
}
