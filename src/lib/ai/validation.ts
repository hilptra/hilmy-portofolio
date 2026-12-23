import type { Locale } from "@/lib/i18n/locale-store";
import {
  MAX_ASSISTANT_MESSAGE_LENGTH,
  MAX_CHAT_BODY_BYTES,
  MAX_CHAT_MESSAGES,
  MAX_USER_MESSAGE_LENGTH,
} from "./chat-protocol";
import type { AiChatMessage } from "./types";

export interface ValidatedChatPayload {
  readonly messages: readonly AiChatMessage[];
  readonly locale: Locale;
}

export type ChatValidationResult =
  | { readonly ok: true; readonly data: ValidatedChatPayload }
  | { readonly ok: false; readonly error: string };

const ALLOWED_TOP_LEVEL_KEYS = new Set(["messages", "locale"]);
const ALLOWED_MESSAGE_KEYS = new Set(["role", "content"]);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Validates raw JSON chat payloads before any server-side AI provider call.
 * Rejects oversized bodies, invalid locales, malformed message structures,
 * unknown fields (such as client-supplied system instructions), and non-user final turns.
 */
export function validateChatRequest(rawBody: string): ChatValidationResult {
  if (Buffer.byteLength(rawBody, "utf8") > MAX_CHAT_BODY_BYTES) {
    return { ok: false, error: "Request body exceeds the 16 KB limit." };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return { ok: false, error: "Malformed JSON payload." };
  }

  if (!isPlainObject(parsed)) {
    return { ok: false, error: "Request body must be a JSON object." };
  }

  for (const key of Object.keys(parsed)) {
    if (!ALLOWED_TOP_LEVEL_KEYS.has(key)) {
      return { ok: false, error: `Unsupported field: ${key}.` };
    }
  }

  const locale = parsed.locale;
  if (locale !== "en" && locale !== "id") {
    return { ok: false, error: "Unsupported locale. Expected 'en' or 'id'." };
  }

  const rawMessages = parsed.messages;
  if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
    return {
      ok: false,
      error: "Messages must be a non-empty array.",
    };
  }

  if (rawMessages.length > MAX_CHAT_MESSAGES) {
    return {
      ok: false,
      error: `Messages array exceeds maximum of ${MAX_CHAT_MESSAGES} items.`,
    };
  }

  const messages: AiChatMessage[] = [];
  for (let i = 0; i < rawMessages.length; i += 1) {
    const item = rawMessages[i];
    if (!isPlainObject(item)) {
      return { ok: false, error: `Message at index ${i} must be an object.` };
    }

    for (const key of Object.keys(item)) {
      if (!ALLOWED_MESSAGE_KEYS.has(key)) {
        return {
          ok: false,
          error: `Unsupported message field '${key}' at index ${i}.`,
        };
      }
    }

    const role = item.role;
    const content = item.content;

    if (role !== "user" && role !== "assistant") {
      return { ok: false, error: `Invalid role at message index ${i}.` };
    }

    if (typeof content !== "string") {
      return {
        ok: false,
        error: `Message content at index ${i} must be a string.`,
      };
    }

    const trimmed = content.trim();
    if (trimmed.length === 0) {
      return {
        ok: false,
        error: `Message content at index ${i} cannot be empty.`,
      };
    }

    const maxLen =
      role === "user" ? MAX_USER_MESSAGE_LENGTH : MAX_ASSISTANT_MESSAGE_LENGTH;
    if (content.length > maxLen) {
      return {
        ok: false,
        error: `Message at index ${i} exceeds ${maxLen} characters.`,
      };
    }

    messages.push({ role, content: trimmed });
  }

  if (messages[messages.length - 1]?.role !== "user") {
    return { ok: false, error: "The final message must be from the user." };
  }

  return {
    ok: true,
    data: {
      messages,
      locale,
    },
  };
}
