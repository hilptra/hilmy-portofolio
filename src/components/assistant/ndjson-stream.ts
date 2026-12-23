import type { AiChatStreamEvent } from "@/lib/ai/chat-protocol";

function parseStreamLine(line: string): AiChatStreamEvent {
  let parsed: unknown;
  try {
    parsed = JSON.parse(line);
  } catch {
    return {
      type: "error",
      code: "PROVIDER_ERROR",
      message: "Malformed stream event.",
    };
  }

  if (typeof parsed !== "object" || parsed === null) {
    return {
      type: "error",
      code: "PROVIDER_ERROR",
      message: "Invalid stream event.",
    };
  }

  const record = parsed as Record<string, unknown>;
  if (record.type === "delta" && typeof record.delta === "string") {
    return { type: "delta", delta: record.delta };
  }
  if (record.type === "done") {
    return { type: "done" };
  }
  if (
    record.type === "error" &&
    (record.code === "TIMEOUT" || record.code === "PROVIDER_ERROR") &&
    typeof record.message === "string"
  ) {
    return {
      type: "error",
      code: record.code,
      message: record.message,
    };
  }

  return {
    type: "error",
    code: "PROVIDER_ERROR",
    message: "Unsupported stream event.",
  };
}

/**
 * Incrementally parses NDJSON events from a ReadableStream<Uint8Array>.
 * Properly buffers partial lines across chunk boundaries and flushes on EOF.
 */
export async function* readNdjsonChatStream(
  body: ReadableStream<Uint8Array>,
  signal: AbortSignal,
): AsyncIterable<AiChatStreamEvent> {
  const reader = body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";

  try {
    while (true) {
      if (signal.aborted) break;

      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      let newlineIndex = buffer.indexOf("\n");
      while (newlineIndex !== -1) {
        const line = buffer.slice(0, newlineIndex).trim();
        buffer = buffer.slice(newlineIndex + 1);
        if (line.length > 0) {
          yield parseStreamLine(line);
        }
        newlineIndex = buffer.indexOf("\n");
      }
    }

    buffer += decoder.decode();
    const trailing = buffer.trim();
    if (trailing.length > 0 && !signal.aborted) {
      yield parseStreamLine(trailing);
    }
  } finally {
    try {
      if (signal.aborted) {
        await reader.cancel().catch(() => {});
      }
    } finally {
      reader.releaseLock();
    }
  }
}
