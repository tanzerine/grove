/**
 * Whether a failed generation goes back in the queue instead of to `failed`.
 *
 * Each model step already retries once, seconds apart. That does nothing for a
 * provider outage lasting minutes, and a planned slot that failed was simply
 * lost: materialize sees the slot already has a post, and nothing revisits a
 * `failed` row. The next tick, an hour later, usually succeeds and resumes from
 * the saved research.
 */
export const MAX_REQUEUES = 2;

const TRANSIENT =
  /interrupted|please retry|timeout after|timed out|temporarily unavailable|rate limit|too many requests|overloaded|service unavailable|bad gateway|gateway timeout|econnreset|etimedout|socket hang up|fetch failed|status(?: code)?:? (?:429|50[0234])\b/i;

export function isTransientFailure(message: string): boolean {
  return TRANSIENT.test(message);
}

/** The next requeue count, or null when the failure is final. `validation` is
 *  the row's value from BEFORE this run, which is where the count is kept. */
export function nextRequeue(message: string, validation: unknown): number | null {
  if (!isTransientFailure(message)) return null;
  const prior = Number((validation as { requeues?: unknown } | null)?.requeues ?? 0) || 0;
  return prior < MAX_REQUEUES ? prior + 1 : null;
}
