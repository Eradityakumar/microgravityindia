import { getRequest } from "@tanstack/react-start/server";

type Bucket = { count: number; resetAt: number };

const MAX_TRACKED_KEYS = 2_000;

export function createRateLimiter() {
  const buckets = new Map<string, Bucket>();

  function prune(now: number) {
    if (buckets.size <= MAX_TRACKED_KEYS) return;
    for (const [k, b] of buckets) {
      if (b.resetAt <= now) buckets.delete(k);
    }
    if (buckets.size > MAX_TRACKED_KEYS) {
      buckets.clear();
    }
  }

  return {
    check(key: string, max: number, windowMs: number, now = Date.now()): boolean {
      prune(now);
      const existing = buckets.get(key);
      if (!existing || existing.resetAt <= now) {
        buckets.set(key, { count: 1, resetAt: now + windowMs });
        return true;
      }
      if (existing.count >= max) {
        return false;
      }
      existing.count += 1;
      return true;
    },
  };
}

const defaultLimiter = createRateLimiter();

export function extractClientIp(headers: Headers | undefined): string {
  if (!headers) return "unknown";
  const cfIp = headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;
  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return "unknown";
}

/**
 * Enforces an in-memory per-IP sliding window limit in addition to persistent DB checks.
 */
export function enforceRateLimit(
  scope: string,
  max: number,
  windowMs: number,
  message = "Too many requests. Please try again later.",
) {
  let headers: Headers | undefined;
  try {
    headers = getRequest()?.headers;
  } catch {
    headers = undefined;
  }
  const ip = extractClientIp(headers);
  const allowed = defaultLimiter.check(`${scope}:${ip}`, max, windowMs);
  if (!allowed) {
    throw new Error(message);
  }
}
