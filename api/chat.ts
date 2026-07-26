/**
 * ANTIPHASE TECHNOLOGIES — Chat API Endpoint
 *
 * Vercel Serverless Function that handles chat requests.
 * Route: POST /api/chat
 *
 * Flow:
 * 1. Validate HTTP method (POST only).
 * 2. Parse and validate the request body.
 * 3. Run the RAG pipeline (retrieve → prompt → generate).
 * 4. Return the answer with source citations.
 *
 * Security:
 * - API keys are server-side only (environment variables).
 * - Never returns env vars or stack traces to the client.
 * - Enforces message length limits.
 * - POST-only.
 */

import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { ChatRequest, ChatAPIResponse, LLMConfig } from '../lib/rag/types.js';
import { generateAnswer } from '../lib/rag/generate.js';

/** Maximum allowed message length in characters. */
const MAX_MESSAGE_LENGTH = 2000;

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
): Promise<void> {
  // ── Method check ──────────────────────────────────────
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({
      answer: '',
      sources: [],
      success: false,
      error: 'Method not allowed. Use POST.',
    } satisfies ChatAPIResponse);
    return;
  }

  try {
    // ── Parse body ────────────────────────────────────────
    const body = req.body as Partial<ChatRequest> | undefined;
    const message = body?.message?.trim() ?? '';

    // ── Validate: empty ───────────────────────────────────
    if (message.length === 0) {
      res.status(400).json({
        answer: '',
        sources: [],
        success: false,
        error: 'Message is required.',
      } satisfies ChatAPIResponse);
      return;
    }

    // ── Validate: too long ────────────────────────────────
    if (message.length > MAX_MESSAGE_LENGTH) {
      res.status(400).json({
        answer: '',
        sources: [],
        success: false,
        error: `Message exceeds maximum length of ${MAX_MESSAGE_LENGTH} characters.`,
      } satisfies ChatAPIResponse);
      return;
    }

    // ── Helper: Sanitize Env ──────────────────────────────
    const sanitizeEnv = (value: string | undefined): string => {
      return (value || "")
        .replace(/[\u200B-\u200D\u2060\uFEFF\u2028\u2029]/g, "")
        .trim();
    };

    // ── Build LLM config from env ─────────────────────────
    const config: LLMConfig = {
      provider: sanitizeEnv(process.env.LLM_PROVIDER) || 'openrouter',
      apiKey: sanitizeEnv(
        process.env.LLM_PROVIDER === 'groq' 
          ? process.env.GROQ_API_KEY 
          : process.env.OPENROUTER_API_KEY
      ),
      model: sanitizeEnv(
        process.env.LLM_PROVIDER === 'groq'
          ? process.env.GROQ_MODEL
          : process.env.OPENROUTER_MODEL
      ) || 'nvidia/nemotron-3-ultra-550b-a55b:free',
    };

    if (!config.apiKey) {
      // Log server-side for debugging, return generic error to client
      console.error(`[/api/chat] LLM API key for provider "${config.provider}" is not configured.`);
      res.status(503).json({
        answer: '',
        sources: [],
        success: false,
        error: 'The AI assistant is temporarily unavailable. Please try again later.',
      } satisfies ChatAPIResponse);
      return;
    }

    // ── Run RAG pipeline ──────────────────────────────────
    const result = await generateAnswer(message, config);

    res.status(200).json({
      answer: result.answer,
      sources: result.sources,
      success: result.success,
    } satisfies ChatAPIResponse);

  } catch (error: unknown) {
    // Log the full error server-side, return a safe message to the client.
    console.error('[/api/chat] Internal error:', error);

    res.status(500).json({
      answer: '',
      sources: [],
      success: false,
      error: 'Something went wrong. Please try again.',
    } satisfies ChatAPIResponse);
  }
}
