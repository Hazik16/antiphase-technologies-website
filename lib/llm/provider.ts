/**
 * ANTIPHASE TECHNOLOGIES — LLM Provider Interface
 *
 * Provider-agnostic interface for LLM completions.
 * Concrete implementations (Groq, OpenAI, Gemini, etc.)
 * must implement this interface.
 *
 * This enables switching between providers by changing
 * only the LLM_PROVIDER environment variable.
 */

import type { LLMMessage, LLMCompletionResult, LLMConfig } from '../rag/types.js';

/** Abstract interface that all LLM providers must implement. */
export interface LLMProvider {
  /** Human-readable name of the provider (e.g., "Groq", "OpenAI"). */
  readonly name: string;

  /**
   * Send a chat completion request to the provider.
   *
   * @param messages - The conversation messages (system + user).
   * @param config   - Provider configuration (API key, model, etc.).
   * @returns The completion result with generated text.
   */
  complete(messages: LLMMessage[], config: LLMConfig): Promise<LLMCompletionResult>;
}

/**
 * Factory: resolve an LLM provider by name.
 *
 * @param providerName - The provider identifier (e.g., "groq").
 * @returns An instance of the matching LLMProvider.
 * @throws If the provider name is not supported.
 */
export async function resolveProvider(providerName: string): Promise<LLMProvider> {
  switch (providerName.toLowerCase()) {
    case 'openrouter': {
      const { OpenRouterProvider } = await import('./openrouter.js');
      return new OpenRouterProvider();
    }
    case 'groq': {
      const { GroqProvider } = await import('./groq.js');
      return new GroqProvider();
    }
    default:
      throw new Error(`Unsupported LLM provider: "${providerName}". Supported: openrouter, groq`);
  }
}
