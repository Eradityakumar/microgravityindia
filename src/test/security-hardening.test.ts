import { describe, expect, it } from "vitest";
import { createRateLimiter, extractClientIp } from "@/lib/rate-limit.server";
import { getVerifiedEmail, safeDbError } from "@/lib/server-guards.server";
import { describeError } from "@/lib/error-capture";

describe("Security hardening helpers", () => {
  it("enforces per-key sliding window limits and resets after window expiry", () => {
    const limiter = createRateLimiter();
    const start = 1_000_000;
    expect(limiter.check("interest:1.2.3.4", 2, 60_000, start)).toBe(true);
    expect(limiter.check("interest:1.2.3.4", 2, 60_000, start + 1_000)).toBe(true);
    expect(limiter.check("interest:1.2.3.4", 2, 60_000, start + 2_000)).toBe(false);
    // Different key stays independent
    expect(limiter.check("interest:5.6.7.8", 2, 60_000, start + 2_000)).toBe(true);
    // Resets once window expires
    expect(limiter.check("interest:1.2.3.4", 2, 60_000, start + 60_001)).toBe(true);
  });

  it("extracts client IP safely from proxy headers", () => {
    expect(extractClientIp(new Headers({ "cf-connecting-ip": "203.0.113.10" }))).toBe(
      "203.0.113.10",
    );
    expect(extractClientIp(new Headers({ "x-real-ip": "198.51.100.4" }))).toBe("198.51.100.4");
    expect(extractClientIp(new Headers({ "x-forwarded-for": "192.0.2.1, 10.0.0.1" }))).toBe(
      "192.0.2.1",
    );
    expect(extractClientIp(undefined)).toBe("unknown");
  });

  it("requires verified email claims and normalizes case", () => {
    expect(getVerifiedEmail({ email: "  User@Example.COM " })).toBe("user@example.com");
    expect(() => getVerifiedEmail({ email: undefined })).toThrow("A verified email is required.");
    expect(() => getVerifiedEmail({ email: "" })).toThrow("A verified email is required.");
  });

  it("sanitizes raw database error messages unless explicitly allowlisted", () => {
    const known = ["Participant capacity reached"];
    expect(
      safeDbError({ message: "Participant capacity reached; use waiting list" }, known, "Fallback"),
    ).toContain("Participant capacity reached");
    expect(
      safeDbError(
        { message: 'duplicate key value violates unique constraint "secret_idx"' },
        known,
        "Fallback",
      ),
    ).toBe("Fallback");
  });

  it("formats error cause chains safely without throwing on non-Error values", () => {
    const root = new Error("root failure");
    const outer = new Error("outer failure", { cause: root });
    const text = describeError(outer);
    expect(text).toContain("outer failure");
    expect(text).toContain("caused by:");
    expect(text).toContain("root failure");
    expect(describeError({ code: 500 })).toBe('{"code":500}');
  });
});
