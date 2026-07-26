/**
 * ANTIPHASE TECHNOLOGIES — RAG Generation Orchestrator
 *
 * Coordinates the full RAG pipeline:
 * 1. Load knowledge chunks.
 * 2. Retrieve relevant chunks for the query.
 * 3. Build the prompt with context.
 * 4. Call the LLM via the configured provider.
 * 5. Return the response with source citations.
 */

import type { RAGResponse, LLMConfig, KnowledgeChunk } from './types.js';
import { loadKnowledge } from '../knowledge/loader.js';
import { retrieveRelevantChunks } from './retrieve.js';
import { buildPrompt } from './prompt.js';
import { resolveProvider } from '../llm/provider.js';

/** Cache knowledge chunks in memory (they don't change at runtime). */
let cachedChunks: KnowledgeChunk[] | null = null;

/**
 * Run the full RAG pipeline for a user question.
 *
 * @param userMessage - The user's question.
 * @param config      - LLM provider configuration.
 * @returns RAGResponse with answer, sources, and success status.
 */
export async function generateAnswer(
  userMessage: string,
  config: LLMConfig
): Promise<RAGResponse> {
  // 1. Load knowledge (cached after first call)
  if (!cachedChunks) {
    cachedChunks = loadKnowledge();
  }

  // 2. Retrieve relevant chunks
  const retrieved = retrieveRelevantChunks(userMessage, cachedChunks);

  // 3. Build the prompt
  const messages = buildPrompt(userMessage, retrieved);

  // 4. Call the LLM
  const provider = await resolveProvider(config.provider);
  const completion = await provider.complete(messages, config);

  // 5. Extract unique source titles
  const sources = [
    ...new Set(retrieved.map((r) => r.chunk.sourceTitle)),
  ];

  return {
    answer: completion.text,
    sources,
    success: true,
  };
}
