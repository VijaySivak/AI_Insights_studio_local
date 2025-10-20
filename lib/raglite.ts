/**
 * RAG-lite: Deterministic stub citation system
 * No vector DB, simple keyword matching
 */

export interface Citation {
  title: string;
  ref: string;
  text: string;
}

export interface DocChunkData {
  doc_id: string;
  title: string;
  chunk_idx: number;
  text: string;
  tags: string;
}

/**
 * Get relevant citations based on insight type
 * Deterministic keyword matching
 */
export function getRelevantCitations(
  insightType: string,
  chunks: DocChunkData[]
): Citation[] {
  const keywords = getKeywordsForInsight(insightType);
  
  const relevantChunks = chunks.filter(chunk => {
    const chunkTags = chunk.tags.toLowerCase();
    const chunkText = chunk.text.toLowerCase();
    
    return keywords.some(keyword => 
      chunkTags.includes(keyword.toLowerCase()) || 
      chunkText.includes(keyword.toLowerCase())
    );
  });
  
  // Return top 3 most relevant
  return relevantChunks.slice(0, 3).map(chunk => ({
    title: chunk.title,
    ref: `§${chunk.chunk_idx}`,
    text: chunk.text,
  }));
}

/**
 * Map insight types to relevant keywords
 */
function getKeywordsForInsight(insightType: string): string[] {
  const keywordMap: Record<string, string[]> = {
    retirement_readiness: ['retirement', 'contribution', 'projection', 'adequacy', 'savings'],
    option_fit: ['investment', 'option', 'fee', 'performance', 'returns', 'risk'],
    insurance: ['insurance', 'cover', 'protection', 'death', 'TPD', 'income protection'],
    engagement: ['engagement', 'contribution', 'review', 'preservation', 'milestone'],
  };
  
  return keywordMap[insightType] || [];
}

/**
 * Format citations for display
 */
export function formatCitations(citations: Citation[]): string {
  if (citations.length === 0) {
    return 'No specific citations available.';
  }
  
  return citations
    .map((c, i) => `[${i + 1}] ${c.title} ${c.ref}`)
    .join('\n');
}
