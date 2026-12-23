import {
  FinishReason,
  GoogleGenAI,
  ThinkingLevel,
  type Content,
} from "@google/genai";
import type { AiChatProvider } from "../provider";
import {
  AiProviderError,
  type AiChatMessage,
  type AiChatRequest,
  type AiStreamChunk,
  type AiStreamMetadata,
} from "../types";

export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
const DEFAULT_MAX_OUTPUT_TOKENS = 1024;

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

function extractSafeProviderCategory(error: unknown): {
  category: string;
  httpStatus?: number;
} {
  if (typeof error === "object" && error !== null) {
    const maybeStatus = (error as { status?: unknown }).status;
    const maybeName = (error as { name?: unknown }).name;
    const httpStatus =
      typeof maybeStatus === "number" && Number.isFinite(maybeStatus)
        ? maybeStatus
        : undefined;
    const category =
      typeof maybeName === "string" && maybeName.length > 0
        ? maybeName
        : "UNKNOWN_PROVIDER_ERROR";
    return httpStatus !== undefined ? { category, httpStatus } : { category };
  }
  return { category: "UNKNOWN_PROVIDER_ERROR" };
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
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
          abortSignal: signal,
        },
      });

      let lastFinishReason: string | undefined;
      let outputTokens: number | undefined;
      let thoughtsTokens: number | undefined;

      for await (const chunk of responseStream) {
        if (signal?.aborted) {
          throw new AiProviderError("ABORTED", "Request aborted.");
        }

        const candidateFinishReason = chunk.candidates?.[0]?.finishReason;
        if (candidateFinishReason) {
          lastFinishReason = candidateFinishReason;
        }

        if (typeof chunk.usageMetadata?.candidatesTokenCount === "number") {
          outputTokens = chunk.usageMetadata.candidatesTokenCount;
        }
        if (typeof chunk.usageMetadata?.thoughtsTokenCount === "number") {
          thoughtsTokens = chunk.usageMetadata.thoughtsTokenCount;
        }

        const text = chunk.text ?? "";
        if (text.length > 0) {
          yield { delta: text, done: false };
        }
      }

      const metadata: AiStreamMetadata = {
        finishReason: lastFinishReason,
        outputTokens,
        thoughtsTokens,
      };

      if (lastFinishReason === FinishReason.MAX_TOKENS) {
        throw new AiProviderError(
          "TRUNCATED",
          "AI response reached the maximum output token limit.",
          metadata,
        );
      }

      if (lastFinishReason && lastFinishReason !== FinishReason.STOP) {
        throw new AiProviderError(
          "PROVIDER_ERROR",
          `AI response terminated early (${lastFinishReason}).`,
          metadata,
        );
      }

      yield { delta: "", done: true, metadata };
    } catch (error) {
      if (error instanceof AiProviderError) {
        throw error;
      }
      if (isAbortError(error, signal)) {
        throw new AiProviderError("ABORTED", "Request aborted.");
      }
      console.error("[ai/gemini] stream failed:", extractSafeProviderCategory(error));
      throw new AiProviderError(
        "PROVIDER_ERROR",
        "AI provider failed to generate a response.",
      );
    }
  }
}
