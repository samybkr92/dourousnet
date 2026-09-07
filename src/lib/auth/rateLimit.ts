/**
 * Throttle for failed sign-in attempts.
 *
 * Eight wrong passwords in a row against a real address drew eight identical
 * errors and no delay, so guessing cost an attacker nothing. Supabase does
 * rate-limit GoTrue, but every request here arrives from the Vercel function
 * rather than from the visitor, so the whole site shares one bucket: it would
 * punish everybody at once and only after a very high threshold.
 *
 * In-memory and per-instance, which is the honest limit of this approach on
 * serverless — a determined attacker who lands on cold instances gets a few
 * extra tries. It still turns "unlimited guesses" into "a handful per instance
 * per window", which is the difference that matters. A shared store (Upstash,
 * Vercel KV) is the upgrade if this ever needs to be strict.
 */

type Entry = { fails: number; first: number; blockedUntil: number }

const attempts = new Map<string, Entry>()

/** Attempts allowed inside the window before the key is blocked. */
const MAX_FAILS = 6
const WINDOW_MS = 10 * 60 * 1000
const BLOCK_MS = 10 * 60 * 1000
/** Bound the map so a flood of unique keys cannot grow it without limit. */
const MAX_KEYS = 5000

function sweep(now: number) {
  if (attempts.size < MAX_KEYS) return
  for (const [k, v] of Array.from(attempts.entries())) {
    if (now > v.blockedUntil && now - v.first > WINDOW_MS) attempts.delete(k)
  }
  // Still full of live entries: drop the oldest rather than grow unbounded.
  if (attempts.size >= MAX_KEYS) {
    const oldest = Array.from(attempts.entries()).sort((a, b) => a[1].first - b[1].first)
    for (let i = 0; i < Math.ceil(MAX_KEYS / 4); i++) attempts.delete(oldest[i][0])
  }
}

/** The caller's address, as far as the proxy in front of us reports it. */
export function clientIp(req: Request): string {
  const fwd = req.headers.get('x-forwarded-for')
  if (fwd) return fwd.split(',')[0].trim()
  return req.headers.get('x-real-ip') ?? 'unknown'
}

/** Seconds left on a block, or 0 when the key may try again. */
export function retryAfter(key: string): number {
  const e = attempts.get(key)
  if (!e) return 0
  const left = e.blockedUntil - Date.now()
  return left > 0 ? Math.ceil(left / 1000) : 0
}

export function recordFailure(key: string) {
  const now = Date.now()
  sweep(now)
  const e = attempts.get(key)

  if (!e || now - e.first > WINDOW_MS) {
    attempts.set(key, { fails: 1, first: now, blockedUntil: 0 })
    return
  }

  e.fails += 1
  if (e.fails >= MAX_FAILS) {
    e.blockedUntil = now + BLOCK_MS
    e.fails = 0
    e.first = now
  }
}

/** A correct password clears the record, so normal use is never penalised. */
export function recordSuccess(key: string) {
  attempts.delete(key)
}
