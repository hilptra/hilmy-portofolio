import { Redis } from "@upstash/redis";

export class RateLimitConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RateLimitConfigError";
  }
}

export class RateLimitUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RateLimitUnavailableError";
  }
}

let cachedRedis: Redis | null = null;

function readValidatedRedisConfig(): { url: string; token: string } {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim() ?? "";
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim() ?? "";

  if (!url || !token) {
    throw new RateLimitConfigError(
      "Upstash Redis configuration is missing.",
    );
  }

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new RateLimitConfigError("Upstash Redis URL is invalid.");
  }

  if (parsed.protocol !== "https:") {
    throw new RateLimitConfigError("Upstash Redis URL must use HTTPS.");
  }

  return { url, token };
}

/**
 * Returns a singleton Upstash Redis client per serverless instance.
 * Fails closed with `RateLimitConfigError` if credentials are missing or invalid.
 */
export function getUpstashRedis(): Redis {
  if (cachedRedis) return cachedRedis;
  const { url, token } = readValidatedRedisConfig();
  cachedRedis = new Redis({ url, token });
  return cachedRedis;
}
