import type { NextRequest } from 'next/server';

/** The visitor's address; the site is behind Cloudflare, which puts it in cf-connecting-ip. */
export function visitorIp(request: NextRequest): string {
  return (
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown'
  );
}

/**
 * True while `key` has made at most `max` calls in the last `windowMs`. Counted in memory per server
 * instance: enough to slow a script down, not an exact limit.
 */
export function createRateLimit(max: number, windowMs: number) {
  const calls = new Map<string, number[]>();
  return (key: string, now = Date.now()): boolean => {
    if (calls.size > 5000) calls.clear();
    const recent = (calls.get(key) ?? []).filter((t) => now - t < windowMs);
    if (recent.length >= max) {
      calls.set(key, recent);
      return false;
    }
    calls.set(key, [...recent, now]);
    return true;
  };
}
