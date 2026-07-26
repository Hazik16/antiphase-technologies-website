/**
 * ANTIPHASE TECHNOLOGIES — Keyword-Based Retrieval
 *
 * Phase 2 temporary retrieval system using keyword matching.
 * This will be replaced with vector-based semantic search
 * (via Supabase pgvector) in a future phase.
 *
 * Strategy:
 * 1. Tokenize the user query into lowercase keywords.
 * 2. Remove common stop words.
 * 3. Score each KnowledgeChunk by keyword overlap.
 * 4. Return the top-k most relevant chunks.
 */

import type { KnowledgeChunk, RetrievedSource } from './types.js';

/** Maximum number of chunks to retrieve. */
const TOP_K = 5;

/** Minimum score to include a chunk (prevents noise). */
const MIN_SCORE = 0.05;

/**
 * Retrieve the most relevant knowledge chunks for a query.
 *
 * @param query  - The user's question.
 * @param chunks - All available knowledge chunks.
 * @param topK   - Number of top results to return (default: 5).
 * @returns Scored and sorted RetrievedSource array.
 */
export function retrieveRelevantChunks(
  query: string,
  chunks: KnowledgeChunk[],
  topK: number = TOP_K
): RetrievedSource[] {
  const queryTokens = tokenize(query);

  const scored: RetrievedSource[] = chunks.map((chunk) => {
    const score = scoreChunk(query, queryTokens, chunk);
    return { chunk, score };
  });

  return scored
    .filter((s) => s.score >= MIN_SCORE)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

/**
 * Score a chunk against the query tokens.
 *
 * Uses a combination of:
 * - Term frequency: how many query tokens appear in the chunk.
 * - Section title bonus: extra weight if tokens appear in the section heading.
 * - Source title bonus: extra weight if tokens appear in the document title.
 * - Exact match bonus: high weight if the raw query appears exactly.
 */
function scoreChunk(query: string, queryTokens: string[], chunk: KnowledgeChunk): number {
  const chunkTokens = tokenize(chunk.content);
  const sectionTokens = chunk.section ? tokenize(chunk.section) : [];
  const titleTokens = tokenize(chunk.sourceTitle);

  let matchCount = 0;
  let titleBonus = 0;
  let sectionBonus = 0;
  let exactMatchBonus = 0;

  // Exact phrase match bonus for short conversational queries (e.g. "who are you")
  const qLower = query.toLowerCase().trim();
  if (qLower.length > 2) {
    const chunkContentLower = chunk.content.toLowerCase();
    const sourceTitleLower = chunk.sourceTitle.toLowerCase();
    const sectionLower = (chunk.section || '').toLowerCase();

    if (chunkContentLower.includes(qLower)) exactMatchBonus += 0.5;
    if (sourceTitleLower.includes(qLower)) exactMatchBonus += 0.8;
    if (sectionLower.includes(qLower)) exactMatchBonus += 0.8;
  }

  // If no tokens to match and no exact match, score is 0
  if (queryTokens.length === 0 && exactMatchBonus === 0) return 0;

  if (queryTokens.length > 0) {
    for (const qt of queryTokens) {
      // Content match
      if (chunkTokens.includes(qt)) {
        matchCount++;
      }

      // Partial/substring content match for compound terms
      if (chunkTokens.some((ct) => ct.includes(qt) || qt.includes(ct))) {
        matchCount += 0.5;
      }

      // Section heading bonus
      if (sectionTokens.includes(qt)) {
        sectionBonus += 0.3;
      }

      // Document title bonus
      if (titleTokens.includes(qt)) {
        titleBonus += 0.2;
      }
    }
  }

  // Normalize by query length (or 1 if empty)
  const tokenDivisor = queryTokens.length > 0 ? queryTokens.length : 1;
  const baseScore = matchCount / tokenDivisor;
  const bonuses = (titleBonus + sectionBonus) / tokenDivisor;

  // Clamp to 0–1
  return Math.min(1, baseScore * 0.7 + bonuses * 0.3 + exactMatchBonus);
}

/**
 * Tokenize text into lowercase keywords, removing stop words.
 */
function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 1 && !STOP_WORDS.has(word));
}

/** Common English stop words to exclude from keyword matching. */
const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
  'of', 'with', 'by', 'is', 'it', 'as', 'be', 'was', 'are', 'been',
  'has', 'have', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
  'should', 'may', 'can', 'this', 'that', 'these', 'those', 'from',
  'what', 'which', 'who', 'how', 'when', 'where', 'why', 'not', 'no',
  'so', 'if', 'then', 'than', 'too', 'very', 'just', 'about', 'up',
  'out', 'its', 'my', 'your', 'our', 'we', 'you', 'they', 'he', 'she',
  'me', 'us', 'them', 'i', 'am', 'also', 'more', 'some', 'any', 'all',
]);
