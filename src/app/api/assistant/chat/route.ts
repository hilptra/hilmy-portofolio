import {
  CHAT_STREAM_TIMEOUT_MS,
  MAX_CHAT_BODY_BYTES,
  serializeStreamEvent,
} from "@/lib/ai/chat-protocol";
import {
  extractValidSessionId,
  resolveTrustedClientIp,
} from "@/lib/ai/identity";
import { createAiChatProvider } from "@/lib/ai/provider-factory";
import { enforceAssistantRateLimit } from "@/lib/ai/rate-limiter";
import {
  RateLimitConfigError,
  RateLimitUnavailableError,
} from "@/lib/ai/redis";
import { buildPortfolioSystemInstruction } from "@/lib/ai/system-instruction";
import { AiProviderError, type AiStreamChunk } from "@/lib/ai/types";
import { validateChatRequest } from "@/lib/ai/validation";

export const maxDuration = 30;

type AbortReason = "client" | "timeout" | null;

const STREAM_HEADERS = {
  "Content-Type": "application/x-ndjson; charset=utf-8",
  "Cache-Control": "no-store, no-cache, must-revalidate, private",
  "X-Accel-Buffering": "no",
} as const;

/**
 * Stateless streaming chat endpoint for the Pixel RPG Portfolio Assistant,
 * protected by Upstash Redis distributed rate limiting (Phase 10.30).
 */
export async function POST(request: Request): Promise<Response> {
  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const parsedLength = Number(contentLengthHeader);
    if (Number.isFinite(parsedLength) && parsedLength > MAX_CHAT_BODY_BYTES) {
      return Response.json(
        { error: "Request body exceeds the 16 KB limit." },
        { status: 400 },
      );
    }
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return Response.json(
      { error: "Unable to read request body." },
      { status: 400 },
    );
  }

  const validation = validateChatRequest(rawBody);
  if (!validation.ok) {
    return Response.json({ error: validation.error }, { status: 400 });
  }

  const clientIp = resolveTrustedClientIp(request);
  if (!clientIp) {
    return Response.json(
      { error: "Unable to verify request origin." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const sessionId = extractValidSessionId(request);

  try {
    const rateDecision = await enforceAssistantRateLimit({
      ip: clientIp,
      sessionId,
    });

    if (!rateDecision.allowed) {
      return Response.json(
        { error: "Too many requests. Please wait before trying again." },
        {
          status: 429,
          headers: {
            "Retry-After": String(rateDecision.retryAfterSeconds),
            "Cache-Control": "no-store",
          },
        },
      );
    }
  } catch (error) {
    if (
      error instanceof RateLimitConfigError ||
      error instanceof RateLimitUnavailableError
    ) {
      return Response.json(
        { error: "AI assistant is temporarily unavailable." },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      );
    }
    return Response.json(
      { error: "Unexpected internal server error." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }

  const { messages, locale } = validation.data;
  const systemInstruction = buildPortfolioSystemInstruction(locale);
  const provider = createAiChatProvider();

  const abortController = new AbortController();
  let abortReason: AbortReason = null;

  const onClientAbort = () => {
    if (abortReason === null) {
      abortReason = "client";
      abortController.abort();
    }
  };

  if (request.signal.aborted) {
    return new Response(null, { status: 499 });
  }
  request.signal.addEventListener("abort", onClientAbort, { once: true });

  const timeoutId = setTimeout(() => {
    if (abortReason === null) {
      abortReason = "timeout";
      abortController.abort();
    }
  }, CHAT_STREAM_TIMEOUT_MS);

  const cleanupControls = () => {
    clearTimeout(timeoutId);
    request.signal.removeEventListener("abort", onClientAbort);
  };

  const iterator = provider
    .streamChat(
      {
        messages,
        locale,
        systemInstruction,
      },
      abortController.signal,
    )
    [Symbol.asyncIterator]();

  let firstResult: IteratorResult<AiStreamChunk>;
  try {
    firstResult = await iterator.next();
  } catch (error) {
    cleanupControls();
    await iterator.return?.().catch(() => {});

    if (abortReason === "client") {
      return new Response(null, { status: 499 });
    }
    if (abortReason === "timeout") {
      return Response.json(
        { error: "AI assistant request timed out." },
        { status: 504 },
      );
    }
    if (error instanceof AiProviderError) {
      if (error.code === "MISSING_API_KEY" || error.code === "PROVIDER_ERROR") {
        return Response.json(
          { error: "AI assistant is temporarily unavailable." },
          { status: 503 },
        );
      }
      if (error.code === "ABORTED") {
        return new Response(null, { status: 499 });
      }
    }
    return Response.json(
      { error: "Unexpected internal server error." },
      { status: 500 },
    );
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const enqueueEvent = (
        event: Parameters<typeof serializeStreamEvent>[0],
      ) => {
        controller.enqueue(encoder.encode(serializeStreamEvent(event)));
      };

      try {
        let current = firstResult;
        while (!current.done) {
          if (abortController.signal.aborted) {
            break;
          }

          const chunk = current.value;
          if (chunk.delta.length > 0) {
            enqueueEvent({ type: "delta", delta: chunk.delta });
          }

          if (chunk.done) {
            enqueueEvent({ type: "done" });
            return;
          }

          current = await iterator.next();
        }

        if (!abortController.signal.aborted) {
          enqueueEvent({ type: "done" });
        }
      } catch {
        if (abortReason === "timeout") {
          enqueueEvent({
            type: "error",
            code: "TIMEOUT",
            message: "AI assistant request timed out.",
          });
        } else if (abortReason !== "client") {
          enqueueEvent({
            type: "error",
            code: "PROVIDER_ERROR",
            message: "AI assistant could not complete the response.",
          });
        }
      } finally {
        cleanupControls();
        if (abortController.signal.aborted) {
          await iterator.return?.().catch(() => {});
        }
        try {
          controller.close();
        } catch {
          // Stream may already be closed after client cancellation
        }
      }
    },
    async cancel() {
      onClientAbort();
      cleanupControls();
      await iterator.return?.().catch(() => {});
    },
  });

  return new Response(stream, {
    status: 200,
    headers: STREAM_HEADERS,
  });
}
