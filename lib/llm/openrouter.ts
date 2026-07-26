/**
 * ANTIPHASE TECHNOLOGIES — OpenRouter LLM Provider
 *
 * Implements the LLMProvider interface using OpenRouter's
 * OpenAI-compatible chat completions API.
 *
 * Endpoint: https://openrouter.ai/api/v1/chat/completions
 *
 * No SDK dependency — uses native fetch.
 */

import type { LLMProvider } from './provider.js';
import type { LLMMessage, LLMCompletionResult, LLMConfig } from '../rag/types.js';

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

export class OpenRouterProvider implements LLMProvider {
  readonly name = 'OpenRouter';

  async complete(messages: LLMMessage[], config: LLMConfig): Promise<LLMCompletionResult> {
    if (!config.apiKey) {
      throw new Error('OpenRouter API key is not configured. Set the OPENROUTER_API_KEY environment variable.');
    }

    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://antiphase.com', // Replace with the actual production URL if defined
        'X-Title': 'Antiphase Technologies AI',
      },
      body: JSON.stringify({
        model: config.model,
        messages: messages.map((m) => ({ role: m.role, content: m.content })),
        temperature: 0.3,
        max_tokens: 1024,
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text().catch(() => 'Unknown error');
      throw new Error(`OpenRouter API error (${response.status}): ${errorBody}`);
    }

    const data = await response.json() as OpenRouterAPIResponse;

    const choice = data.choices?.[0];
    if (!choice) {
      throw new Error('OpenRouter returned no choices in the response.');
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

// ─── OpenRouter API Response Shape ──────────────────────────────

interface OpenRouterAPIResponse {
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
