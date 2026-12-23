const MAX_REQUESTS = 5;
const WINDOW_MS = 60_000;
const BLOCK_MS = 15 * 60_000;

type Entry = { hits: number[]; blockedUntil: number };

// shortcut: memory is separate per server instance and cleared by a restart or deploy,
// move the counts to MongoDB or Redis if attacks get past it.
// Kept on globalThis so hot reloading in development does not reset it.
const store = globalThis as { tutorbridgeLimits?: Map<string, Entry> };
const entries: Map<string, Entry> = (store.tutorbridgeLimits ??= new Map());

/** Counts one request. True when `key` is over 5 a minute, which also blocks it for 15 minutes. */
export function isRateLimited(key: string, now = Date.now()): boolean {
  if (entries.size > 1000) {
    for (const [k, { hits, blockedUntil }] of entries) {
      if (blockedUntil <= now && hits.every((time) => time <= now - WINDOW_MS)) entries.delete(k);
    }
  }
  const entry = entries.get(key) ?? { hits: [], blockedUntil: 0 };
  if (entry.blockedUntil > now) return true;
  const hits = [...entry.hits.filter((time) => time > now - WINDOW_MS), now];
  const limited = hits.length > MAX_REQUESTS;
  entries.set(key, limited ? { hits: [], blockedUntil: now + BLOCK_MS } : { hits, blockedUntil: 0 });
  return limited;
}
