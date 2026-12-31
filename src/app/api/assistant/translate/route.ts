import { CHAT_STREAM_TIMEOUT_MS } from "@/lib/ai/chat-protocol";
import { preflightAssistantRequest } from "@/lib/ai/preflight-assistant-request";
import { createAiChatProvider } from "@/lib/ai/provider-factory";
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
  const preflight = await preflightAssistantRequest({
    request,
    logPrefix: "[assistant/translate]",
    maxBodyBytes: MAX_TRANSLATE_BODY_BYTES,
    bodyLimitError: "Request body exceeds the 24 KB limit.",
    validate: validateTranslationRequest,
    unexpectedRateLimitStatus: 503,
  });

  if (!preflight.ok) {
    return preflight.response;
  }

  const { items, targetLocale } = preflight.data;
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
