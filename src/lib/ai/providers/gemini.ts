import { GoogleGenAI, type Content } from "@google/genai";
import type { AiChatProvider } from "../provider";
import {
  AiProviderError,
  type AiChatMessage,
  type AiChatRequest,
  type AiStreamChunk,
} from "../types";

export const DEFAULT_GEMINI_MODEL = "gemini-3.8-flash";
const DEFAULT_MAX_OUTPUT_TOKENS = 512;

function resolveGeminiConfig(): { apiKey: string; model: string } {
  const apiKey = process.env.GEMINI_API_KEY?.trim() ?? "";
  if (!apiKey) {
    throw new AiProviderError(
      "MISSING_API_KEY",
      "Server AI configuration is incomplete.",
    );
  }

  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
  return { apiKey, model };
}

function toGeminiContents(messages: readonly AiChatMessage[]): Content[] {
  return messages.map((msg) => ({
    role: msg.role === "assistant" ? "model" : "user",
    parts: [{ text: msg.content }],
  }));
}

function isAbortError(error: unknown, signal?: AbortSignal): boolean {
  if (signal?.aborted) return true;
  return error instanceof Error && error.name === "AbortError";
}

/**
 * Server-side Gemini provider using the official `@google/genai` SDK
 * stateless `models.generateContentStream` API.
 */
export class GeminiChatProvider implements AiChatProvider {
  readonly name = "gemini";

  async *streamChat(
    request: AiChatRequest,
    signal?: AbortSignal,
  ): AsyncIterable<AiStreamChunk> {
    if (signal?.aborted) {
      throw new AiProviderError("ABORTED", "Request aborted.");
    }

    const { apiKey, model } = resolveGeminiConfig();
    const ai = new GoogleGenAI({ apiKey });

    try {
      const responseStream = await ai.models.generateContentStream({
        model,
        contents: toGeminiContents(request.messages),
        config: {
          systemInstruction: request.systemInstruction,
          maxOutputTokens: request.maxOutputTokens ?? DEFAULT_MAX_OUTPUT_TOKENS,
          temperature: 0.4,
          abortSignal: signal,
        },
      });

      for await (const chunk of responseStream) {
        if (signal?.aborted) {
          throw new AiProviderError("ABORTED", "Request aborted.");
        }

        const text = chunk.text ?? "";
        if (text.length > 0) {
          yield { delta: text, done: false };
        }
      }

      yield { delta: "", done: true };
    } catch (error) {
      if (error instanceof AiProviderError) {
        throw error;
      }
      if (isAbortError(error, signal)) {
        throw new AiProviderError("ABORTED", "Request aborted.");
      }
      throw new AiProviderError(
        "PROVIDER_ERROR",
        "AI provider failed to generate a response.",
      );
    }
  }
}
