import type { Locale } from "@/lib/i18n/locale-store";

export type AiChatRole = "user" | "assistant";

export interface AiChatMessage {
  readonly role: AiChatRole;
  readonly content: string;
}

export interface AiChatRequest {
  readonly messages: readonly AiChatMessage[];
  readonly locale: Locale;
  readonly systemInstruction: string;
  readonly maxOutputTokens?: number;
}

export interface AiTranslationItem {
  readonly id: string;
  readonly role: AiChatRole;
  readonly content: string;
}

export interface AiTranslationRequest {
  readonly items: readonly AiTranslationItem[];
  readonly targetLocale: Locale;
}

export interface AiTranslatedItem {
  readonly id: string;
  readonly content: string;
}

export interface AiStreamMetadata {
  readonly finishReason?: string;
  readonly outputTokens?: number;
  readonly thoughtsTokens?: number;
}

export interface AiStreamChunk {
  readonly delta: string;
  readonly done: boolean;
  readonly metadata?: AiStreamMetadata;
}

export type AiProviderErrorCode =
  | "MISSING_API_KEY"
  | "PROVIDER_ERROR"
  | "TRUNCATED"
  | "ABORTED";

export class AiProviderError extends Error {
  readonly code: AiProviderErrorCode;
  readonly metadata?: AiStreamMetadata;

  constructor(
    code: AiProviderErrorCode,
    message: string,
    metadata?: AiStreamMetadata,
  ) {
    super(message);
    this.name = "AiProviderError";
    this.code = code;
    this.metadata = metadata;
  }
}
