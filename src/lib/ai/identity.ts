import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { RateLimitConfigError } from "./redis";

export const ASSISTANT_SESSION_HEADER = "x-assistant-session";
const SESSION_ID_REGEX = /^[a-zA-Z0-9_-]{16,64}$/;
const MIN_HASH_SECRET_LENGTH = 16;

function normalizeCandidateIp(raw: string): string | null {
  const firstHop = raw.split(",")[0]?.trim() ?? "";
  if (!firstHop) return null;

  // Strip IPv6 brackets or IPv4-mapped IPv6 prefix
  const withoutBrackets = firstHop.replace(/^\[([^\]]+)\](?::\d+)?$/, "$1");
  const normalized = withoutBrackets.replace(/^::ffff:/i, "");

  return isIP(normalized) !== 0 ? normalized : null;
}

/**
 * Resolves and validates the visitor's IP address using Vercel's trusted
 * edge headers (`x-vercel-forwarded-for`, `x-real-ip`, `x-forwarded-for`).
 * Falls back to `127.0.0.1` only in non-production local environments.
 */
export function resolveTrustedClientIp(request: Request): string | null {
  const isVercel =
    process.env.VERCEL === "1" || Boolean(process.env.VERCEL_ENV);
  const isDev = process.env.NODE_ENV !== "production";

  if (isVercel || isDev) {
    const candidates = [
      request.headers.get("x-vercel-forwarded-for"),
      request.headers.get("x-real-ip"),
      request.headers.get("x-forwarded-for"),
    ];

    for (const candidate of candidates) {
      if (!candidate) continue;
      const ip = normalizeCandidateIp(candidate);
      if (ip) return ip;
    }
  } else {
    // Non-Vercel production: only accept x-real-ip if a trusted reverse proxy sets it
    const realIp = request.headers.get("x-real-ip");
    if (realIp) {
      const ip = normalizeCandidateIp(realIp);
      if (ip) return ip;
    }
  }

  return isDev ? "127.0.0.1" : null;
}

/**
 * Validates the optional browser session identifier from `x-assistant-session`.
 * Returns null if absent or malformed; never throws or treats it as auth.
 */
export function extractValidSessionId(request: Request): string | null {
  const raw = request.headers.get(ASSISTANT_SESSION_HEADER)?.trim() ?? "";
  if (!raw) return null;
  return SESSION_ID_REGEX.test(raw) ? raw : null;
}

function getHashSecret(): string {
  const secret = process.env.RATE_LIMIT_HASH_SECRET?.trim() ?? "";
  if (secret.length < MIN_HASH_SECRET_LENGTH) {
    throw new RateLimitConfigError(
      "Rate-limit HMAC secret is missing or too short.",
    );
  }
  return secret;
}

/**
 * Derives an opaque HMAC-SHA256 identifier so raw visitor IPs and session IDs
 * are never stored in Redis keys.
 */
export function hashRateLimitIdentity(
  namespace: "ip" | "session",
  value: string,
): string {
  const secret = getHashSecret();
  return createHmac("sha256", secret)
    .update(`${namespace}:${value}`)
    .digest("hex");
}
