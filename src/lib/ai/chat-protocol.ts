export const MAX_CHAT_BODY_BYTES = 16 * 1024;
export const MAX_CHAT_MESSAGES = 10;
export const MAX_USER_MESSAGE_LENGTH = 500;
export const MAX_ASSISTANT_MESSAGE_LENGTH = 2000;
export const CHAT_STREAM_TIMEOUT_MS = 18_000;

export type AiChatStreamEvent =
  | { readonly type: "delta"; readonly delta: string }
  | { readonly type: "done" }
  | {
      readonly type: "error";
      readonly code: "TIMEOUT" | "TRUNCATED" | "PROVIDER_ERROR";
      readonly message: string;
    };

export function serializeStreamEvent(event: AiChatStreamEvent): string {
  return `${JSON.stringify(event)}\n`;
}
