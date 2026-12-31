import { extractValidSessionId, resolveTrustedClientIp } from "./identity";
import { enforceAssistantRateLimit } from "./rate-limiter";
import { RateLimitConfigError, RateLimitUnavailableError } from "./redis";

export type PreflightValidationResult<T> =
  | { readonly ok: true; readonly data: T }
  | { readonly ok: false; readonly error: string };

export interface PreflightAssistantOptions<T> {
  readonly request: Request;
  readonly logPrefix: string;
  readonly maxBodyBytes: number;
  readonly bodyLimitError: string;
  readonly validate: (rawBody: string) => PreflightValidationResult<T>;
  readonly unexpectedRateLimitStatus?: 500 | 503;
}

export type PreflightAssistantResult<T> =
  | {
      readonly ok: true;
      readonly data: T;
      readonly rateLimitMs: number;
    }
  | {
      readonly ok: false;
      readonly response: Response;
    };

/**
 * Runs shared stateless security preflight checks for assistant POST routes:
 * Content-Type, Content-Length, raw body read, schema validation, trusted IP
 * resolution, session ID extraction, and Upstash Redis rate limiting.
 */
export async function preflightAssistantRequest<T>({
  request,
  logPrefix,
  maxBodyBytes,
  bodyLimitError,
  validate,
  unexpectedRateLimitStatus = 503,
}: PreflightAssistantOptions<T>): Promise<PreflightAssistantResult<T>> {
  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  if (!contentType.includes("application/json")) {
    return {
      ok: false,
      response: Response.json(
        { error: "Content-Type must be application/json." },
        { status: 415 },
      ),
    };
  }

  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const parsedLength = Number(contentLengthHeader);
    if (Number.isFinite(parsedLength) && parsedLength > maxBodyBytes) {
      return {
        ok: false,
        response: Response.json({ error: bodyLimitError }, { status: 400 }),
      };
    }
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return {
      ok: false,
      response: Response.json(
        { error: "Unable to read request body." },
        { status: 400 },
      ),
    };
  }

  const validation = validate(rawBody);
  if (!validation.ok) {
    return {
      ok: false,
      response: Response.json({ error: validation.error }, { status: 400 }),
    };
  }

  const clientIp = resolveTrustedClientIp(request);
  if (!clientIp) {
    return {
      ok: false,
      response: Response.json(
        { error: "Unable to verify request origin." },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      ),
    };
  }

  const sessionId = extractValidSessionId(request);
  const rateLimitStart = Date.now();

  try {
    const rateDecision = await enforceAssistantRateLimit({
      ip: clientIp,
      sessionId,
    });
    const rateLimitMs = Date.now() - rateLimitStart;

    if (!rateDecision.allowed) {
      return {
        ok: false,
        response: Response.json(
          { error: "Too many requests. Please wait before trying again." },
          {
            status: 429,
            headers: {
              "Retry-After": String(rateDecision.retryAfterSeconds),
              "Cache-Control": "no-store",
            },
          },
        ),
      };
    }

    return {
      ok: true,
      data: validation.data,
      rateLimitMs,
    };
  } catch (error) {
    if (error instanceof RateLimitConfigError) {
      console.error(`${logPrefix} 503:`, { code: "RATE_LIMIT_CONFIG_ERROR" });
      return {
        ok: false,
        response: Response.json(
          { error: "AI assistant is temporarily unavailable." },
          { status: 503, headers: { "Cache-Control": "no-store" } },
        ),
      };
    }
    if (error instanceof RateLimitUnavailableError) {
      console.error(`${logPrefix} 503:`, { code: "RATE_LIMIT_UNAVAILABLE" });
      return {
        ok: false,
        response: Response.json(
          { error: "AI assistant is temporarily unavailable." },
          { status: 503, headers: { "Cache-Control": "no-store" } },
        ),
      };
    }
    console.error(`${logPrefix} ${unexpectedRateLimitStatus}:`, {
      code: "RATE_LIMIT_UNEXPECTED_ERROR",
    });
    return {
      ok: false,
      response: Response.json(
        {
          error:
            unexpectedRateLimitStatus === 500
              ? "Unexpected internal server error."
              : "AI assistant is temporarily unavailable.",
        },
        {
          status: unexpectedRateLimitStatus,
          headers: { "Cache-Control": "no-store" },
        },
      ),
    };
  }
}
