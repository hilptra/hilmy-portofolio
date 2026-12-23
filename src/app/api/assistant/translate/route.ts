import { CHAT_STREAM_TIMEOUT_MS } from "@/lib/ai/chat-protocol";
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
import { AiProviderError } from "@/lib/ai/types";
import {
  MAX_TRANSLATE_BODY_BYTES,
  validateTranslationRequest,
} from "@/lib/ai/validation";

export const maxDuration = 30;

type AbortReason = "client" | "timeout" | null;

/**
 * Stateless batch translation endpoint for Pixel Guide chat history,
 * protected by the same Upstash Redis rate limiting and strict payload validation.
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
    if (
      Number.isFinite(parsedLength) &&
      parsedLength > MAX_TRANSLATE_BODY_BYTES
    ) {
      return Response.json(
        { error: "Request body exceeds the 24 KB limit." },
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

  const validation = validateTranslationRequest(rawBody);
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
      console.error("[assistant/translate] 503:", {
        code:
          error instanceof RateLimitConfigError
            ? "RATE_LIMIT_CONFIG_ERROR"
            : "RATE_LIMIT_UNAVAILABLE",
      });
      return Response.json(
        { error: "AI assistant is temporarily unavailable." },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      );
    }
    console.error("[assistant/translate] 503:", {
      code: "RATE_LIMIT_UNEXPECTED_ERROR",
    });
    return Response.json(
      { error: "AI assistant is temporarily unavailable." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  const { items, targetLocale } = validation.data;
  const provider = createAiChatProvider();

  const abortController = new AbortController();
  let abortReason: AbortReason = null;

  const timeoutId = setTimeout(() => {
    abortReason = "timeout";
    abortController.abort();
  }, CHAT_STREAM_TIMEOUT_MS);

  const onClientAbort = () => {
    abortReason = "client";
    abortController.abort();
  };
  request.signal.addEventListener("abort", onClientAbort, { once: true });

  try {
    const translated = await provider.translateMessages(
      { items, targetLocale },
      abortController.signal,
    );

    return Response.json(
      { items: translated, targetLocale },
      {
        status: 200,
        headers: { "Cache-Control": "no-store, private" },
      },
    );
  } catch (error) {
    if (abortReason === "client") {
      return new Response(null, { status: 499 });
    }
    if (abortReason === "timeout") {
      return Response.json(
        { error: "Translation request timed out." },
        { status: 504 },
      );
    }
    if (error instanceof AiProviderError) {
      if (error.code === "MISSING_API_KEY" || error.code === "PROVIDER_ERROR") {
        console.error("[assistant/translate] 503:", { code: error.code });
        return Response.json(
          { error: "Translation service is temporarily unavailable." },
          { status: 503 },
        );
      }
      if (error.code === "ABORTED") {
        return new Response(null, { status: 499 });
      }
    }
    console.error("[assistant/translate] 500:", {
      code: "UNEXPECTED_TRANSLATION_ERROR",
    });
    return Response.json(
      { error: "Unexpected internal server error." },
      { status: 500 },
    );
  } finally {
    clearTimeout(timeoutId);
    request.signal.removeEventListener("abort", onClientAbort);
  }
}
