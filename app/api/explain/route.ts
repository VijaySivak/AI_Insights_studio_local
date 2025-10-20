import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getRelevantCitations } from '@/lib/raglite';
import { SYSTEM_PROMPT_EXPLAIN } from '@/lib/prompts';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { memberId, insightType, inputs } = body;

    if (!memberId || !insightType || !inputs) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Fetch document chunks
    const chunks = await prisma.docChunk.findMany();

    // Get relevant citations
    interface ChunkData {
      doc_id: string;
      title: string;
      chunk_idx: number;
      text: string;
      tags: string;
    }
    
    const citations = getRelevantCitations(
      insightType,
      chunks.map((c): ChunkData => ({
        doc_id: c.doc_id,
        title: c.title,
        chunk_idx: c.chunk_idx,
        text: c.text,
        tags: c.tags,
      }))
    );

    // Build context from citations
    const context = citations.map((c) => c.text).join('\n\n');

    // Build user prompt with structured inputs
    const userPrompt = `Context:\n${context}\n\nInputs:\n${JSON.stringify(inputs, null, 2)}\n\nExplain the ${insightType.replace('_', ' ')} insight for this member.`;

    // Call OpenAI
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT_EXPLAIN },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 200,
    });

    const explanationText = completion.choices[0]?.message?.content || 'No explanation generated.';

    // Format citations for response
    const formattedCitations = citations.map((c) => ({
      title: c.title,
      ref: c.ref,
    }));

    // Log the action
    await prisma.auditLog.create({
      data: {
        member_id: memberId,
        action: 'explain_insight',
        status: 'success',
        metadata: JSON.stringify({ insightType, citationCount: citations.length }),
      },
    });

    return NextResponse.json({
      explanationText,
      citations: formattedCitations,
    });
  } catch (error) {
    console.error('Error generating explanation:', error);

    return NextResponse.json(
      { error: 'Failed to generate explanation' },
      { status: 500 }
    );
  }
}
