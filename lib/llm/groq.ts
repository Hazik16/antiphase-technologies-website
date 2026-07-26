/**
 * ANTIPHASE TECHNOLOGIES — Groq LLM Provider
 *
 * Implements the LLMProvider interface using Groq's
 * OpenAI-compatible chat completions API.
 *
 * Endpoint: https://api.groq.com/openai/v1/chat/completions
 *
 * No SDK dependency — uses native fetch.
 */

import type { LLMProvider } from './provider.js';
import type { LLMMessage, LLMCompletionResult, LLMConfig } from '../rag/types.js';

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

export class GroqProvider implements LLMProvider {
  readonly name = 'Groq';

  async complete(messages: LLMMessage[], config: LLMConfig): Promise<LLMCompletionResult> {
    if (!config.apiKey) {
      throw new Error('Groq API key is not configured. Set the GROQ_API_KEY environment variable.');
    }

    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: config.model,
        messages: messages.map((m) => ({ role: m.role, content: m.content })),
        temperature: 0.3,
        max_tokens: 1024,
        top_p: 0.9,
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text().catch(() => 'Unknown error');
      throw new Error(`Groq API error (${response.status}): ${errorBody}`);
    }

    const data = await response.json() as GroqAPIResponse;

    const choice = data.choices?.[0];
    if (!choice) {
      throw new Error('Groq returned no choices in the response.');
    }

    return {
      text: choice.message?.content ?? '',
      finishReason: choice.finish_reason ?? 'unknown',
      usage: data.usage
        ? {
            promptTokens: data.usage.prompt_tokens,
            completionTokens: data.usage.completion_tokens,
            totalTokens: data.usage.total_tokens,
          }
        : undefined,
    };
  }
}

// ─── Groq API Response Shape ──────────────────────────────

interface GroqAPIResponse {
  choices?: Array<{
    message?: { role: string; content: string };
    finish_reason?: string;
  }>;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}
