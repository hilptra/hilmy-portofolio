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

export interface AiStreamChunk {
  readonly delta: string;
  readonly done: boolean;
}

export type AiProviderErrorCode =
  | "MISSING_API_KEY"
  | "PROVIDER_ERROR"
  | "ABORTED";

export class AiProviderError extends Error {
  readonly code: AiProviderErrorCode;

  constructor(code: AiProviderErrorCode, message: string) {
    super(message);
    this.name = "AiProviderError";
    this.code = code;
  }
}
