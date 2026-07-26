/**
 * ANTIPHASE TECHNOLOGIES — RAG System Shared Types
 *
 * Canonical type definitions used across the RAG pipeline:
 * API layer, retrieval, generation, and knowledge loading.
 */

// ─── Chat Messages ────────────────────────────────────────

/** Role of a message participant. */
export type MessageRole = 'user' | 'assistant' | 'system';

/** A single message in the chat conversation. */
export interface ChatMessage {
  role: MessageRole;
  content: string;
}

// ─── Knowledge & Retrieval ────────────────────────────────

/** A chunk of knowledge extracted from a Markdown source file. */
export interface KnowledgeChunk {
  /** Unique identifier for this chunk (e.g., "services:2"). */
  id: string;
  /** The raw text content of the chunk. */
  content: string;
  /** The source document title (e.g., "Services", "DevProof AI"). */
  sourceTitle: string;
  /** Relative path to the source Markdown file. */
  sourcePath: string;
  /** Optional section heading within the document. */
  section?: string;
}

/** A knowledge chunk that has been scored by the retrieval system. */
export interface RetrievedSource {
  chunk: KnowledgeChunk;
  /** Relevance score (0–1). Higher is more relevant. */
  score: number;
}

// ─── RAG Pipeline Response ────────────────────────────────

/** The full response from the RAG generation pipeline. */
export interface RAGResponse {
  /** The generated answer text. */
  answer: string;
  /** Titles of the knowledge sources used to generate the answer. */
  sources: string[];
  /** Whether the generation completed successfully. */
  success: boolean;
}

// ─── API Request / Response ───────────────────────────────

/** Shape of the POST body sent to /api/chat. */
export interface ChatRequest {
  message: string;
}

/** Shape of the JSON response from /api/chat. */
export interface ChatAPIResponse {
  answer: string;
  sources: string[];
  success: boolean;
  error?: string;
}

// ─── LLM Provider ─────────────────────────────────────────

/** Configuration for an LLM provider. */
export interface LLMConfig {
  provider: string;
  apiKey: string;
  model: string;
}

/** A message in the format expected by OpenAI-compatible APIs. */
export interface LLMMessage {
  role: MessageRole;
  content: string;
}

/** The result of an LLM completion call. */
export interface LLMCompletionResult {
  text: string;
  finishReason: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}
