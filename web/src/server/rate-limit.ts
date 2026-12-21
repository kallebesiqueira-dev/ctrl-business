/*
  Fixed-window in-memory rate limiter for public endpoints (webhook,
  unsubscribe). Per-instance only: on serverless each instance keeps
  its own window, which still bounds abuse per node. For a global
  limit move the counter to the database or a shared store.
*/

const windows = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(
  key: string,
  limit: number,
  windowMs: number
): { allowed: boolean } {
  const now = Date.now();
  const entry = windows.get(key);

  if (!entry || entry.resetAt <= now) {
    windows.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true };
  }

  entry.count++;
  if (entry.count > limit) return { allowed: false };
  return { allowed: true };
}

/* Periodic cleanup to keep the map bounded. */
export function pruneRateLimiter(): void {
  const now = Date.now();
  for (const [key, entry] of windows) {
    if (entry.resetAt <= now) windows.delete(key);
  }
}
