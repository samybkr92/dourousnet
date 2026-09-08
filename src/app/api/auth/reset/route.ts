import { NextResponse } from 'next/server'
import { supabaseUrl, supabaseAnonKey } from '@/lib/supabase/rest'
import { ACCESS_COOKIE, REFRESH_COOKIE } from '@/lib/auth/session'
import { checkPassword, passwordMessage } from '@/lib/auth/passwordStrength'

/**
 * Set a new password from a recovery link.
 *
 * A recovery link can reach the browser in either of two shapes, and which one
 * you get depends on the project's email template, so both are accepted:
 *
 *   token_hash   the one-time value from the link, redeemed here on the server.
 *                Preferred: the secret never has to survive a client round trip.
 *   access_token the session Supabase already minted, handed to the page in the
 *   + refresh    URL fragment after it redeemed the link itself.
 *
 * Either way the result is a short-lived session for that account and nothing
 * more; the password is what this endpoint then sets, using the same strength
 * and breach checks the sign-up form applies. Anything weaker here would make
 * the reset flow the cheapest way past those rules.
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null)
  const password = String(body?.password ?? '')
  const tokenHash = String(body?.token_hash ?? '').trim()
  const lang = String(body?.lang ?? 'fr')

  let access = String(body?.access_token ?? '').trim()
  let refresh = String(body?.refresh_token ?? '').trim()

  if (!tokenHash && !access) {
    return NextResponse.json({ error: 'missing_token' }, { status: 400 })
  }

  const verdict = await checkPassword(password)
  if (!verdict.ok) {
    return NextResponse.json({ error: passwordMessage(verdict.reason, lang) }, { status: 400 })
  }

  const headers = { apikey: supabaseAnonKey(), 'Content-Type': 'application/json' }

  // Redeem the link, if that has not happened already. It is one-time: a
  // second attempt with the same value returns otp_expired, which is also what
  // an expired link returns, so both read as "ask for a new one".
  if (tokenHash) {
    const v = await fetch(`${supabaseUrl()}/auth/v1/verify`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ type: 'recovery', token_hash: tokenHash }),
    })
    if (!v.ok) return NextResponse.json({ error: 'link_invalid' }, { status: 400 })
    const session = await v.json().catch(() => null)
    access = String(session?.access_token ?? '')
    refresh = String(session?.refresh_token ?? '')
    if (!access) return NextResponse.json({ error: 'link_invalid' }, { status: 400 })
  }

  const upd = await fetch(`${supabaseUrl()}/auth/v1/user`, {
    method: 'PUT',
    headers: { ...headers, Authorization: `Bearer ${access}` },
    body: JSON.stringify({ password }),
  })
  if (!upd.ok) {
    const text = await upd.text().catch(() => '')
    // Supabase refuses a password identical to the current one. That is worth
    // saying plainly; everything else is a stale link.
    const same = /same_password|should be different/i.test(text)
    return NextResponse.json({ error: same ? 'same_password' : 'link_invalid' }, { status: 400 })
  }

  // Sign them in on the way out. They have just proved control of the mailbox
  // and chosen a password; sending them back to a login form to type it again
  // is a step that protects nobody.
  const res = NextResponse.json({ ok: true })
  const opts = {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  }
  res.cookies.set(ACCESS_COOKIE, access, opts)
  if (refresh) res.cookies.set(REFRESH_COOKIE, refresh, opts)
  return res
}
