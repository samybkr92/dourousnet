import { NextResponse } from 'next/server'
import { throttleKey, retryAfter, recordFailure, recordSuccess } from '@/lib/auth/rateLimit'
import { supabaseSignInWithPassword, supabaseUpdateProfile } from '@/lib/supabase/rest'
import { ACCESS_COOKIE, REFRESH_COOKIE } from '@/lib/auth/session'

/** Configuration failures are 500s, not bad credentials — keep them distinct. */
function misconfig(e: unknown) {
  const m = e instanceof Error ? e.message : String(e)
  return /Cannot reach Supabase|Missing env/.test(m) ? m : null  // MISCONFIG
}

/** Turn a Supabase auth error into something a student can read. */
function readableAuthError(raw: unknown): string {
  const text = typeof raw === 'string' ? raw : ''
  let code = ''
  try {
    code = String(JSON.parse(text)?.error_code ?? '')
  } catch {
    code = ''
  }
  if (code === 'invalid_credentials') return 'Email ou mot de passe incorrect.'
  if (code === 'email_not_confirmed') return 'Confirmez votre email avant de vous connecter.'
  if (code === 'over_request_rate_limit') return 'Trop de tentatives. Réessayez dans une minute.'
  return 'Connexion échouée. Vérifiez vos identifiants.'
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null)
  const email = String(body?.email ?? '').trim().toLowerCase()
  const password = String(body?.password ?? '')

  if (!email || !password) {
    return NextResponse.json({ error: 'Missing email or password' }, { status: 400 })
  }

  // Guessing was free: eight wrong passwords drew eight identical errors and
  // no delay. Keyed on address + account so one attacker cannot lock out a
  // victim by hammering their address from elsewhere.
  const key = throttleKey(req, email)
  const wait = await retryAfter(key)
  if (wait > 0) {
    return NextResponse.json(
      { error: 'Trop de tentatives. Réessayez dans quelques minutes. / Too many attempts. Try again in a few minutes.' },
      { status: 429, headers: { 'Retry-After': String(wait) } },
    )
  }

  let session, error
  try {
    ({ session, error } = await supabaseSignInWithPassword({ email, password }))
  } catch (e) {
    const m = misconfig(e)
    // A misconfigured backend is a server fault; returning 401 would tell the
    // user their password is wrong when the project simply is not reachable.
    return NextResponse.json({ error: m ?? 'Login failed' }, { status: m ? 503 : 401 })
  }
  if (error || !session?.access_token) {
    await recordFailure(key)
    // Supabase returns its error as a JSON string. Passing it straight through
    // printed raw JSON in the form's error box, so unwrap it to the message.
    return NextResponse.json({ error: readableAuthError(error) }, { status: 401 })
  }

  await recordSuccess(key)

  // Auto-sync full_name to public.profiles for older accounts. `role` is
  // deliberately not synced here: the column is no longer writable by the
  // account it describes, precisely so nobody can promote themselves, and
  // handle_new_user already sets it from the signup metadata.
  if (session.user?.id) {
    const full_name = session.user.user_metadata?.full_name
    if (full_name) {
      const patch: any = {}
      patch.full_name = full_name
      supabaseUpdateProfile({
        accessToken: session.access_token,
        userId: session.user.id,
        patch
      }).catch(() => null)
    }
  }

  const res = NextResponse.json({ ok: true })
  res.cookies.set(ACCESS_COOKIE, session.access_token, {
    httpOnly: true,
    sameSite: 'lax',
    // Vercel serves over HTTPS; a non-secure auth cookie is sent in the clear.
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    // Without a lifetime these are session cookies and the user is signed out
    // as soon as the browser closes.
    maxAge: 60 * 60 * 24 * 30,
  })
  res.cookies.set(REFRESH_COOKIE, session.refresh_token, {
    httpOnly: true,
    sameSite: 'lax',
    // Vercel serves over HTTPS; a non-secure auth cookie is sent in the clear.
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    // Without a lifetime these are session cookies and the user is signed out
    // as soon as the browser closes.
    maxAge: 60 * 60 * 24 * 30,
  })
  return res
}

