import { Ratelimit } from "@upstash/ratelimit";
import { hashRateLimitIdentity } from "./identity";
import {
  getUpstashRedis,
  RateLimitConfigError,
  RateLimitUnavailableError,
} from "./redis";

export const IP_LIMIT_PER_MINUTE = 10;
export const IP_LIMIT_PER_HOUR = 40;
export const SESSION_LIMIT_PER_MINUTE = 10;
export const SESSION_LIMIT_PER_HOUR = 40;

export interface RateLimitCheckInput {
  readonly ip: string;
  readonly sessionId: string | null;
}

export type RateLimitDecision =
  | { readonly allowed: true }
  | { readonly allowed: false; readonly retryAfterSeconds: number };

interface LimiterBundle {
  readonly ipMinute: Ratelimit;
  readonly ipHour: Ratelimit;
  readonly sessionMinute: Ratelimit;
  readonly sessionHour: Ratelimit;
}

let cachedLimiters: LimiterBundle | null = null;

function getLimiters(): LimiterBundle {
  if (cachedLimiters) return cachedLimiters;

  const redis = getUpstashRedis();
  cachedLimiters = {
    ipMinute: new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(IP_LIMIT_PER_MINUTE, "1 m"),
      prefix: "hilmy_ai:rl:ip:1m",
    }),
    ipHour: new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(IP_LIMIT_PER_HOUR, "1 h"),
      prefix: "hilmy_ai:rl:ip:1h",
    }),
    sessionMinute: new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(SESSION_LIMIT_PER_MINUTE, "1 m"),
      prefix: "hilmy_ai:rl:sess:1m",
    }),
    sessionHour: new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(SESSION_LIMIT_PER_HOUR, "1 h"),
      prefix: "hilmy_ai:rl:sess:1h",
    }),
  };

  return cachedLimiters;
}

function toRetryAfterSeconds(resetEpochMs: number): number {
  return Math.max(1, Math.ceil((resetEpochMs - Date.now()) / 1000));
}

/**
 * Enforces distributed Upstash sliding-window rate limits per hashed IP and
 * (when provided) per hashed browser session.
 * Fails closed (`RateLimitConfigError` / `RateLimitUnavailableError`) if Redis
 * is missing or unreachable.
 */
export async function enforceAssistantRateLimit(
  input: RateLimitCheckInput,
): Promise<RateLimitDecision> {
  const limiters = getLimiters();
  const hashedIp = hashRateLimitIdentity("ip", input.ip);
  const hashedSession = input.sessionId
    ? hashRateLimitIdentity("session", input.sessionId)
    : null;

  try {
    const checks = [
      limiters.ipMinute.limit(hashedIp),
      limiters.ipHour.limit(hashedIp),
    ];

    if (hashedSession) {
      checks.push(
        limiters.sessionMinute.limit(hashedSession),
        limiters.sessionHour.limit(hashedSession),
      );
    }

    const results = await Promise.all(checks);
    let maxRetryAfter = 0;
    let blocked = false;

    for (const res of results) {
      if (!res.success) {
        blocked = true;
        maxRetryAfter = Math.max(
          maxRetryAfter,
          toRetryAfterSeconds(res.reset),
        );
      }
    }

    if (blocked) {
      return { allowed: false, retryAfterSeconds: maxRetryAfter };
    }

    return { allowed: true };
  } catch (error) {
    if (error instanceof RateLimitConfigError) {
      throw error;
    }
    throw new RateLimitUnavailableError(
      "Distributed rate limiter is unavailable.",
    );
  }
}
