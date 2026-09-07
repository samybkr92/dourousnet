import { NextResponse } from 'next/server'
import { supabaseSignUp, supabaseSignInWithPassword, supabaseUpdateProfile } from '@/lib/supabase/rest'
import { ACCESS_COOKIE, REFRESH_COOKIE } from '@/lib/auth/session'
import { decodeJwtPayload } from '@/lib/auth/jwt'
import { checkPassword, passwordMessage } from '@/lib/auth/passwordStrength'

/** Configuration failures are 500s, not bad credentials — keep them distinct. */
function misconfig(e: unknown) {
  const m = e instanceof Error ? e.message : String(e)
  return /Cannot reach Supabase|Missing env/.test(m) ? m : null  // MISCONFIG
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null)
  const email = String(body?.email ?? '').trim().toLowerCase()
  const password = String(body?.password ?? '')
  const full_name = String(body?.full_name ?? '').trim()
  const role = String(body?.role ?? 'student')
  const wilaya = String(body?.wilaya ?? '')
  const level = String(body?.level ?? '')
  const specialty = String(body?.specialty ?? '')

  if (!email || !password || !full_name) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }
  if (role !== 'student' && role !== 'teacher') {
    return NextResponse.json({ error: 'Invalid role' }, { status: 400 })
  }

  // Length, and whether this password is already in a breach corpus. Supabase
  // offers the same check as a project setting that is not reachable from
  // here; see passwordStrength.ts for how it stays private and why it fails
  // open.
  const verdict = await checkPassword(password)
  if (!verdict.ok) {
    const lang = String(body?.lang ?? 'fr')
    return NextResponse.json({ error: passwordMessage(verdict.reason, lang) }, { status: 400 })
  }

  let signUpErr: string | null = null
  try {
    ({ error: signUpErr } = await supabaseSignUp({ email, password, data: { full_name, role } }))
  } catch (e) {
    const m = misconfig(e)
    return NextResponse.json({ error: m ?? 'Sign-up failed' }, { status: m ? 503 : 400 })
  }
  if (signUpErr) {
    return NextResponse.json({ error: signUpErr }, { status: 400 })
  }

  // If email confirmation is enabled, user may need to confirm before login works.
  // We try to sign in right away; if it fails, we still return ok with a hint.
  const { session, error: signInErr } = await supabaseSignInWithPassword({ email, password })
  if (signInErr || !session?.access_token) {
    return NextResponse.json({
      ok: true,
      needsEmailConfirm: true,
      message: 'Account created. Please confirm your email, then login.',
    })
  }

  const payload = decodeJwtPayload(session.access_token)
  const userId = String(payload?.sub ?? '')
  if (userId) {
    // `role` is deliberately absent. It is set by the handle_new_user trigger
    // from the signup metadata, which runs as the table owner, and the column
    // is no longer writable by the account itself — otherwise anyone could
    // promote themselves to teacher by editing their own profile.
    const patch: any = { full_name }
    if (wilaya) patch.wilaya = wilaya
    if (role === 'student' && level) patch.level = level
    if (role === 'teacher' && specialty) patch.specialty = specialty

    if (Object.keys(patch).length) {
      const { error: profErr } = await supabaseUpdateProfile({
        accessToken: session.access_token,
        userId,
        patch,
      })
      if (profErr) {
        return NextResponse.json({ error: profErr }, { status: 400 })
      }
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

