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
  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  if (!contentType.includes("application/json")) {
    return Response.json(
      { error: "Content-Type must be application/json." },
      { status: 415 },
    );
  }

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
  const rateLimitStart = Date.now();
  let rateLimitMs = 0;

  try {
    const rateDecision = await enforceAssistantRateLimit({
      ip: clientIp,
      sessionId,
    });
    rateLimitMs = Date.now() - rateLimitStart;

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
    if (error instanceof RateLimitConfigError) {
      console.error("[assistant/chat] 503:", { code: "RATE_LIMIT_CONFIG_ERROR" });
      return Response.json(
        { error: "AI assistant is temporarily unavailable." },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      );
    }
    if (error instanceof RateLimitUnavailableError) {
      console.error("[assistant/chat] 503:", { code: "RATE_LIMIT_UNAVAILABLE" });
      return Response.json(
        { error: "AI assistant is temporarily unavailable." },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      );
    }
    console.error("[assistant/chat] 500:", { code: "RATE_LIMIT_UNEXPECTED_ERROR" });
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

  const streamStart = Date.now();
  let firstChunkMs = 0;
  let firstResult: IteratorResult<AiStreamChunk>;
  try {
    firstResult = await iterator.next();
    firstChunkMs = Date.now() - streamStart;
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
        console.error("[assistant/chat] 503:", { code: error.code });
        return Response.json(
          { error: "AI assistant is temporarily unavailable." },
          { status: 503 },
        );
      }
      if (error.code === "ABORTED") {
        return new Response(null, { status: 499 });
      }
    }
    console.error("[assistant/chat] 500:", { code: "UNEXPECTED_STREAM_ERROR" });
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

      let outputChars = 0;
      let finishReason: string | undefined;
      let outputTokens: number | undefined;
      let thoughtsTokens: number | undefined;

      try {
        let current = firstResult;
        while (!current.done) {
          if (abortController.signal.aborted) {
            console.info("[assistant/chat] stream:", {
              rateLimitMs,
              firstChunkMs,
              totalStreamMs: Date.now() - streamStart,
              outputChars,
              endStatus: abortReason === "timeout" ? "timeout" : "abort",
            });
            break;
          }

          const chunk = current.value;
          if (chunk.delta.length > 0) {
            outputChars += chunk.delta.length;
            enqueueEvent({ type: "delta", delta: chunk.delta });
          }

          if (chunk.metadata) {
            finishReason = chunk.metadata.finishReason ?? finishReason;
            outputTokens = chunk.metadata.outputTokens ?? outputTokens;
            thoughtsTokens = chunk.metadata.thoughtsTokens ?? thoughtsTokens;
          }

          if (chunk.done) {
            enqueueEvent({ type: "done" });
            console.info("[assistant/chat] stream:", {
              rateLimitMs,
              firstChunkMs,
              totalStreamMs: Date.now() - streamStart,
              outputChars,
              finishReason: finishReason ?? "STOP",
              outputTokens,
              thoughtsTokens,
              endStatus: "normal",
            });
            return;
          }

          current = await iterator.next();
        }

        if (!abortController.signal.aborted) {
          enqueueEvent({ type: "done" });
          console.info("[assistant/chat] stream:", {
            rateLimitMs,
            firstChunkMs,
            totalStreamMs: Date.now() - streamStart,
            outputChars,
            finishReason: finishReason ?? "STOP",
            outputTokens,
            thoughtsTokens,
            endStatus: "normal",
          });
        }
      } catch (streamError) {
        if (abortReason === "timeout") {
          console.error("[assistant/chat] mid-stream:", {
            code: "TIMEOUT",
            rateLimitMs,
            firstChunkMs,
            totalStreamMs: Date.now() - streamStart,
            outputChars,
            endStatus: "timeout",
          });
          enqueueEvent({
            type: "error",
            code: "TIMEOUT",
            message: "AI assistant request timed out.",
          });
        } else if (abortReason === "client") {
          console.info("[assistant/chat] mid-stream:", {
            code: "CLIENT_ABORT",
            rateLimitMs,
            firstChunkMs,
            totalStreamMs: Date.now() - streamStart,
            outputChars,
            endStatus: "abort",
          });
        } else if (
          streamError instanceof AiProviderError &&
          streamError.code === "TRUNCATED"
        ) {
          console.warn("[assistant/chat] mid-stream:", {
            code: "TRUNCATED",
            rateLimitMs,
            firstChunkMs,
            totalStreamMs: Date.now() - streamStart,
            outputChars,
            finishReason: streamError.metadata?.finishReason ?? "MAX_TOKENS",
            outputTokens: streamError.metadata?.outputTokens,
            thoughtsTokens: streamError.metadata?.thoughtsTokens,
            endStatus: "truncated",
          });
          enqueueEvent({
            type: "error",
            code: "TRUNCATED",
            message:
              "AI assistant response reached the output limit before finishing.",
          });
        } else {
          const code =
            streamError instanceof AiProviderError
              ? streamError.code
              : "PROVIDER_ERROR";
          const meta =
            streamError instanceof AiProviderError
              ? streamError.metadata
              : undefined;
          console.error("[assistant/chat] mid-stream:", {
            code,
            rateLimitMs,
            firstChunkMs,
            totalStreamMs: Date.now() - streamStart,
            outputChars,
            finishReason: meta?.finishReason,
            outputTokens: meta?.outputTokens,
            thoughtsTokens: meta?.thoughtsTokens,
            endStatus: "provider_error",
          });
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
