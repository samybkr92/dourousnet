import { NextResponse } from 'next/server'
import { supabaseUrl, supabaseAnonKey } from '@/lib/supabase/rest'
import { throttleKey, retryAfter, recordFailure } from '@/lib/auth/rateLimit'

/**
 * Ask Supabase to email a recovery link.
 *
 * Two things this deliberately does not do.
 *
 * It never says whether the address has an account. Answering "no such user"
 * turns this endpoint into a membership oracle: anyone could check a list of
 * addresses against the site. Every outcome below returns the same 200 and the
 * same message, so the page can only ever say "if that address has an account,
 * the link is on its way".
 *
 * It does not let one address be used to send mail repeatedly. The same
 * Postgres throttle the login uses is applied here, keyed on address and
 * caller, because otherwise this is a free way to fill somebody's inbox.
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null)
  const email = String(body?.email ?? '').trim().toLowerCase()

  // Same reply either way, so a malformed address tells the caller nothing.
  const sent = NextResponse.json({ ok: true })

  if (!email || !email.includes('@')) return sent

  const key = throttleKey(req, `recover:${email}`)
  if ((await retryAfter(key)) > 0) return sent
  await recordFailure(key)

  // Where the link lands. The origin is taken from the request rather than
  // hardcoded so a preview deployment recovers to itself; Supabase only honours
  // it if the URL is in the project's redirect allow-list, and otherwise falls
  // back to the project's Site URL — which is why the landing page forwards a
  // recovery fragment to /auth/reset instead of assuming it arrives there.
  const origin = new URL(req.url).origin
  const redirectTo = `${origin}/auth/reset`

  try {
    await fetch(`${supabaseUrl()}/auth/v1/recover`, {
      method: 'POST',
      headers: {
        apikey: supabaseAnonKey(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, redirect_to: redirectTo }),
    })
  } catch {
    // A mail failure is not the caller's business either — telling them the
    // send failed for this address and not that one leaks the same fact.
  }

  return sent
}
