import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it, mock } from "node:test";
import { RateLimitConfigError, RateLimitUnavailableError } from "@/lib/ai/redis";

type RateDecision = {
  allowed: boolean;
  remaining: number;
  resetAt: number;
  retryAfterSeconds: number;
};

let rateLimiterImpl: () => Promise<RateDecision> = async () => ({
  allowed: true,
  remaining: 10,
  resetAt: Date.now() + 60_000,
  retryAfterSeconds: 0,
});

mock.module("@/lib/ai/rate-limiter", {
  namedExports: {
    enforceAssistantRateLimit: async () => rateLimiterImpl(),
  },
});

const { preflightAssistantRequest } = await import(
  "@/lib/ai/preflight-assistant-request"
);

describe("preflightAssistantRequest", () => {
  const savedEnv = { ...process.env };
  const originalConsoleError = console.error;

  beforeEach(() => {
    process.env = { ...savedEnv };
    process.env.VERCEL = "1";
    (process.env as Record<string, string | undefined>).NODE_ENV = "production";
    console.error = () => {};
    rateLimiterImpl = async () => ({
      allowed: true,
      remaining: 9,
      resetAt: Date.now() + 60_000,
      retryAfterSeconds: 0,
    });
  });

  afterEach(() => {
    process.env = { ...savedEnv };
    console.error = originalConsoleError;
  });

  const makeOptions = (request: Request, unexpectedRateLimitStatus?: 500 | 503) => ({
    request,
    logPrefix: "[test/assistant]",
    maxBodyBytes: 1024,
    bodyLimitError: "Body too large.",
    validate: (rawBody: string) => {
      try {
        const parsed = JSON.parse(rawBody) as { msg?: string };
        return parsed.msg
          ? ({ ok: true, data: { msg: parsed.msg } } as const)
          : ({ ok: false, error: "Missing msg." } as const);
      } catch {
        return { ok: false, error: "Bad JSON." } as const;
      }
    },
    unexpectedRateLimitStatus,
  });

  it("returns ok: true with validated data and rateLimitMs on valid request", async () => {
    const req = new Request("http://localhost/api/test", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-vercel-forwarded-for": "198.51.100.42",
      },
      body: JSON.stringify({ msg: "hello" }),
    });

    const res = await preflightAssistantRequest(makeOptions(req));
    assert.equal(res.ok, true);
    if (res.ok) {
      assert.deepEqual(res.data, { msg: "hello" });
      assert.equal(typeof res.rateLimitMs, "number");
      assert.ok(res.rateLimitMs >= 0);
    }
  });

  it("rejects unsupported Content-Type (415) and oversized Content-Length (400)", async () => {
    const wrongType = new Request("http://localhost/api/test", {
      method: "POST",
      headers: { "content-type": "text/plain" },
      body: "hi",
    });
    const r1 = await preflightAssistantRequest(makeOptions(wrongType));
    assert.equal(r1.ok, false);
    if (!r1.ok) assert.equal(r1.response.status, 415);

    const tooLargeHeader = new Request("http://localhost/api/test", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "content-length": "2048",
      },
      body: JSON.stringify({ msg: "hi" }),
    });
    const r2 = await preflightAssistantRequest(makeOptions(tooLargeHeader));
    assert.equal(r2.ok, false);
    if (!r2.ok) {
      assert.equal(r2.response.status, 400);
      assert.deepEqual(await r2.response.json(), { error: "Body too large." });
    }
  });

  it("handles body read failure, validation failure, and untrusted IP failure", async () => {
    const unreadableReq = {
      headers: new Headers({ "content-type": "application/json" }),
      text: async () => {
        throw new Error("stream broken");
      },
    } as unknown as Request;
    const rRead = await preflightAssistantRequest(makeOptions(unreadableReq));
    assert.equal(rRead.ok, false);
    if (!rRead.ok) assert.equal(rRead.response.status, 400);

    const badPayload = new Request("http://localhost/api/test", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({}),
    });
    const rVal = await preflightAssistantRequest(makeOptions(badPayload));
    assert.equal(rVal.ok, false);
    if (!rVal.ok) {
      assert.equal(rVal.response.status, 400);
      assert.deepEqual(await rVal.response.json(), { error: "Missing msg." });
    }

    delete process.env.VERCEL;
    const noIp = new Request("http://localhost/api/test", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ msg: "hello" }),
    });
    const rIp = await preflightAssistantRequest(makeOptions(noIp));
    assert.equal(rIp.ok, false);
    if (!rIp.ok) {
      assert.equal(rIp.response.status, 400);
      assert.equal(rIp.response.headers.get("cache-control"), "no-store");
    }
  });

  it("maps rate-limit rejection (429), config/Redis unavailability (503), and unexpected errors (500 vs 503)", async () => {
    const makeValidReq = () =>
      new Request("http://localhost/api/test", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-vercel-forwarded-for": "198.51.100.42",
        },
        body: JSON.stringify({ msg: "hello" }),
      });

    rateLimiterImpl = async () => ({
      allowed: false,
      remaining: 0,
      resetAt: Date.now() + 30_000,
      retryAfterSeconds: 30,
    });
    const r429 = await preflightAssistantRequest(makeOptions(makeValidReq()));
    assert.equal(r429.ok, false);
    if (!r429.ok) {
      assert.equal(r429.response.status, 429);
      assert.equal(r429.response.headers.get("retry-after"), "30");
      assert.equal(r429.response.headers.get("cache-control"), "no-store");
    }

    rateLimiterImpl = async () => {
      throw new RateLimitConfigError("missing env");
    };
    const rCfg = await preflightAssistantRequest(makeOptions(makeValidReq()));
    assert.equal(rCfg.ok, false);
    if (!rCfg.ok) assert.equal(rCfg.response.status, 503);

    rateLimiterImpl = async () => {
      throw new RateLimitUnavailableError("redis down");
    };
    const rRedis = await preflightAssistantRequest(makeOptions(makeValidReq()));
    assert.equal(rRedis.ok, false);
    if (!rRedis.ok) assert.equal(rRedis.response.status, 503);

    rateLimiterImpl = async () => {
      throw new Error("boom");
    };
    const r500 = await preflightAssistantRequest(
      makeOptions(makeValidReq(), 500),
    );
    assert.equal(r500.ok, false);
    if (!r500.ok) {
      assert.equal(r500.response.status, 500);
      assert.deepEqual(await r500.response.json(), {
        error: "Unexpected internal server error.",
      });
    }

    const r503 = await preflightAssistantRequest(
      makeOptions(makeValidReq(), 503),
    );
    assert.equal(r503.ok, false);
    if (!r503.ok) {
      assert.equal(r503.response.status, 503);
      assert.deepEqual(await r503.response.json(), {
        error: "AI assistant is temporarily unavailable.",
      });
    }
  });
});
