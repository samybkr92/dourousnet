import { createHash } from 'crypto'
import { supabaseAnonKey, supabaseUrl } from '@/lib/supabase/rest'

/**
 * Throttle for failed sign-in attempts.
 *
 * Eight wrong passwords in a row drew eight identical errors and no delay, so
 * guessing cost an attacker nothing. Supabase does rate-limit GoTrue, but every
 * request arrives there from the Vercel function rather than from the visitor,
 * so the whole site shares one bucket — it would punish everybody at once and
 * only at a very high threshold.
 *
 * The counters live in Postgres rather than in this process. An earlier version
 * kept them in a Map, which did nothing: on Vercel each request can land on a
 * different serverless instance, so six failures never accumulated anywhere and
 * the probe sailed straight through. A throttle that does not share state is
 * not a throttle.
 *
 * The key is hashed before it leaves here, so the table stores no addresses.
 * Every call fails OPEN: if the database is unreachable, sign-in still works.
 * An outage must not lock everybody out.
 */

/** Opaque per-address, per-account key. Never contains the email itself. */
export function throttleKey(req: Request, email: string): string {
  const fwd = req.headers.get('x-forwarded-for')
  const ip = fwd ? fwd.split(',')[0].trim() : (req.headers.get('x-real-ip') ?? 'unknown')
  return createHash('sha256').update(`${ip}|${email.toLowerCase()}`).digest('hex')
}

async function rpc(fn: string, key: string, ms = 2500): Promise<any> {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), ms)
  try {
    const res = await fetch(`${supabaseUrl()}/rest/v1/rpc/${fn}`, {
      method: 'POST',
      headers: {
        apikey: supabaseAnonKey(),
        Authorization: `Bearer ${supabaseAnonKey()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ p_key: key }),
      signal: ctrl.signal,
      cache: 'no-store',
    })
    if (!res.ok) return null
    return await res.json().catch(() => null)
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

/** Seconds left on a block, or 0 when this key may try again. */
export async function retryAfter(key: string): Promise<number> {
  const n = await rpc('auth_throttle_check', key)
  return typeof n === 'number' && n > 0 ? n : 0
}

export async function recordFailure(key: string): Promise<void> {
  await rpc('auth_throttle_fail', key)
}

export async function recordSuccess(key: string): Promise<void> {
  await rpc('auth_throttle_ok', key)
}
