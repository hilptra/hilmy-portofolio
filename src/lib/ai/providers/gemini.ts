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
  type AiTranslatedItem,
  type AiTranslationRequest,
} from "../types";

export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
const DEFAULT_MAX_OUTPUT_TOKENS = 1024;
const DEFAULT_TRANSLATE_MAX_OUTPUT_TOKENS = 2048;

function buildTranslationSystemInstruction(
  targetLocale: AiTranslationRequest["targetLocale"],
): string {
  const targetName =
    targetLocale === "id" ? "natural Bahasa Indonesia" : "natural English";

  return [
    `You are a precise translator for a developer portfolio chat UI. Translate each item's "content" into ${targetName}.`,
    "Strict rules:",
    "1. Return ONLY a JSON array of objects with exact shape [{\"id\": string, \"content\": string}].",
    "2. Preserve exact array length, order, and each item's \"id\".",
    "3. Never summarize, omit, merge, answer questions, or invent new facts.",
    "4. Preserve URLs, email addresses, code snippets, markdown formatting, product/brand names, framework names, and proper nouns.",
    "5. Keep technical identifiers untranslated where appropriate.",
  ].join("\n");
}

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

  async translateMessages(
    request: AiTranslationRequest,
    signal?: AbortSignal,
  ): Promise<readonly AiTranslatedItem[]> {
    if (signal?.aborted) {
      throw new AiProviderError("ABORTED", "Request aborted.");
    }

    const { apiKey, model } = resolveGeminiConfig();
    const ai = new GoogleGenAI({ apiKey });

    try {
      const response = await ai.models.generateContent({
        model,
        contents: [
          {
            role: "user",
            parts: [
              {
                text: JSON.stringify(
                  request.items.map((item) => ({
                    id: item.id,
                    role: item.role,
                    content: item.content,
                  })),
                ),
              },
            ],
          },
        ],
        config: {
          systemInstruction: buildTranslationSystemInstruction(
            request.targetLocale,
          ),
          maxOutputTokens: DEFAULT_TRANSLATE_MAX_OUTPUT_TOKENS,
          temperature: 0.1,
          responseMimeType: "application/json",
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
          abortSignal: signal,
        },
      });

      if (signal?.aborted) {
        throw new AiProviderError("ABORTED", "Request aborted.");
      }

      const rawText = response.text?.trim() ?? "";
      if (!rawText) {
        throw new AiProviderError(
          "PROVIDER_ERROR",
          "Empty translation response from AI provider.",
        );
      }

      const parsed: unknown = JSON.parse(rawText);
      if (!Array.isArray(parsed) || parsed.length !== request.items.length) {
        throw new AiProviderError(
          "PROVIDER_ERROR",
          "Translation response structure mismatch.",
        );
      }

      const translated: AiTranslatedItem[] = [];
      for (let i = 0; i < request.items.length; i += 1) {
        const expected = request.items[i];
        const candidate = parsed[i];
        if (
          !candidate ||
          typeof candidate !== "object" ||
          Array.isArray(candidate)
        ) {
          throw new AiProviderError(
            "PROVIDER_ERROR",
            "Malformed translated item.",
          );
        }
        const record = candidate as Record<string, unknown>;
        if (
          record.id !== expected.id ||
          typeof record.content !== "string" ||
          record.content.trim().length === 0
        ) {
          throw new AiProviderError(
            "PROVIDER_ERROR",
            "Translated item ID or content mismatch.",
          );
        }
        translated.push({
          id: expected.id,
          content: record.content.trim(),
        });
      }

      return translated;
    } catch (error) {
      if (error instanceof AiProviderError) {
        throw error;
      }
      if (isAbortError(error, signal)) {
        throw new AiProviderError("ABORTED", "Request aborted.");
      }
      console.error(
        "[ai/gemini] translate failed:",
        extractSafeProviderCategory(error),
      );
      throw new AiProviderError(
        "PROVIDER_ERROR",
        "AI provider failed to translate messages.",
      );
    }
  }
}
