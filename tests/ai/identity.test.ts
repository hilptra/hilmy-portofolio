import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";
import {
  ASSISTANT_SESSION_HEADER,
  extractValidSessionId,
  hashRateLimitIdentity,
  resolveTrustedClientIp,
} from "@/lib/ai/identity";
import { RateLimitConfigError } from "@/lib/ai/redis";

describe("ai identity", () => {
  const savedEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...savedEnv };
  });

  afterEach(() => {
    process.env = { ...savedEnv };
  });

  it("fails closed in non-Vercel production when x-real-ip is missing and ignores spoofed x-forwarded-for", () => {
    delete process.env.VERCEL;
    delete process.env.VERCEL_ENV;
    (process.env as Record<string, string | undefined>).NODE_ENV = "production";

    const spoofedReq = new Request("http://localhost/api/assistant/chat", {
      headers: {
        "x-forwarded-for": "203.0.113.99",
        "x-vercel-forwarded-for": "203.0.113.88",
      },
    });
    assert.equal(resolveTrustedClientIp(spoofedReq), null);

    const validProxyReq = new Request("http://localhost/api/assistant/chat", {
      headers: {
        "x-real-ip": "::ffff:198.51.100.7",
      },
    });
    assert.equal(resolveTrustedClientIp(validProxyReq), "198.51.100.7");
  });

  it("resolves Vercel edge headers and normalizes IPv6 with port", () => {
    process.env.VERCEL = "1";
    (process.env as Record<string, string | undefined>).NODE_ENV = "production";

    const req = new Request("http://localhost/api/assistant/chat", {
      headers: {
        "x-vercel-forwarded-for": "[2001:db8::1]:443, 10.0.0.1",
        "x-real-ip": "198.51.100.1",
      },
    });
    assert.equal(resolveTrustedClientIp(req), "2001:db8::1");

    const badReq = new Request("http://localhost/api/assistant/chat", {
      headers: {
        "x-vercel-forwarded-for": "not-an-ip",
      },
    });
    assert.equal(resolveTrustedClientIp(badReq), null);
  });

  it("falls back to 127.0.0.1 only in non-production development", () => {
    delete process.env.VERCEL;
    (process.env as Record<string, string | undefined>).NODE_ENV = "development";

    const req = new Request("http://localhost/api/assistant/chat");
    assert.equal(resolveTrustedClientIp(req), "127.0.0.1");
  });

  it("validates x-assistant-session identifiers strictly", () => {
    const valid = new Request("http://localhost", {
      headers: { [ASSISTANT_SESSION_HEADER]: "abcDEF_0123456789-xy" },
    });
    assert.equal(extractValidSessionId(valid), "abcDEF_0123456789-xy");

    const tooShort = new Request("http://localhost", {
      headers: { [ASSISTANT_SESSION_HEADER]: "short_id" },
    });
    assert.equal(extractValidSessionId(tooShort), null);

    const badChars = new Request("http://localhost", {
      headers: { [ASSISTANT_SESSION_HEADER]: "invalid$session!id_12345" },
    });
    assert.equal(extractValidSessionId(badChars), null);
  });

  it("hashes identities with HMAC-SHA256 and throws RateLimitConfigError if secret is missing/short", () => {
    delete process.env.RATE_LIMIT_HASH_SECRET;
    assert.throws(
      () => hashRateLimitIdentity("ip", "127.0.0.1"),
      RateLimitConfigError,
    );

    process.env.RATE_LIMIT_HASH_SECRET = "too-short";
    assert.throws(
      () => hashRateLimitIdentity("ip", "127.0.0.1"),
      RateLimitConfigError,
    );

    process.env.RATE_LIMIT_HASH_SECRET = "test-secret-key-at-least-16-chars";
    const h1 = hashRateLimitIdentity("ip", "127.0.0.1");
    const h2 = hashRateLimitIdentity("session", "127.0.0.1");
    assert.equal(h1.length, 64);
    assert.notEqual(h1, h2);
    assert.equal(h1, hashRateLimitIdentity("ip", "127.0.0.1"));
  });
});
