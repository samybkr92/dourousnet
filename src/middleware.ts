import { NextResponse, type NextRequest } from 'next/server'

const ACCESS = 'dn_sb_access'
const REFRESH = 'dn_sb_refresh'

/** Cookie lifetime. The session is meant to last a month, not a browser tab. */
const COOKIE = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: 60 * 60 * 24 * 30,
}

function payloadOf(token?: string): Record<string, any> | null {
  if (!token) return null
  const parts = token.split('.')
  if (parts.length < 2) return null
  try {
    const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4)
    return JSON.parse(Buffer.from(padded, 'base64').toString('utf8'))
  } catch {
    return null
  }
}

/** Usable now, with `skewSec` of headroom so it does not die mid-request. */
function isTokenUsable(token?: string, skewSec = 0) {
  const payload = payloadOf(token)
  if (!payload) return false
  if (typeof payload.exp !== 'number') return true
  return payload.exp > Math.floor(Date.now() / 1000) + skewSec
}

function clearAuthCookies(res: NextResponse) {
  const opts = { path: '/', maxAge: 0 as const }
  res.cookies.set(ACCESS, '', opts)
  res.cookies.set(REFRESH, '', opts)
}

/**
 * Trade the refresh token for a new access token.
 *
 * The refresh token was being stored on sign-in and cleared on sign-out, and
 * in between nothing ever used it. Access tokens live sixty minutes, so an
 * hour after signing up the middleware found an expired token, wiped the
 * cookies and sent the reader back to the login form — which is why signing in
 * felt like something you had to do every time, despite a thirty-day cookie.
 */
async function refreshSession(refreshToken: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return null
  try {
    const res = await fetch(`${url}/auth/v1/token?grant_type=refresh_token`, {
      method: 'POST',
      headers: { apikey: key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: refreshToken }),
      cache: 'no-store',
    })
    if (!res.ok) return null
    const json = await res.json().catch(() => null)
    if (!json?.access_token) return null
    return {
      access: String(json.access_token),
      refresh: String(json.refresh_token ?? refreshToken),
    }
  } catch {
    // Supabase unreachable. Treat it as "not refreshed" rather than as "signed
    // out": the caller falls through to the normal expiry handling.
    return null
  }
}

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  // Internal preview pages for components that live behind auth. They render
  // real data shapes and must not be reachable on a public deployment.
  if (pathname.startsWith('/lab') && process.env.NODE_ENV === 'production') {
    return new NextResponse(null, { status: 404 })
  }

  const isDashboard = pathname.startsWith('/dashboard')
  const isAuth = pathname.startsWith('/auth')

  let access = request.cookies.get(ACCESS)?.value
  const refresh = request.cookies.get(REFRESH)?.value
  let renewed: { access: string; refresh: string } | null = null

  // Renew a minute before expiry as well as after it, so a page that takes a
  // moment to render is not handed a token that dies on the way.
  if (refresh && !isTokenUsable(access, 60)) {
    renewed = await refreshSession(refresh)
    if (renewed) {
      access = renewed.access
      // So this same request renders as signed in, rather than only the next.
      request.cookies.set(ACCESS, renewed.access)
      request.cookies.set(REFRESH, renewed.refresh)
    }
  }

  const hasValidAccess = isTokenUsable(access)

  /** Carry a renewed session onto whatever response we end up returning. */
  const withSession = (res: NextResponse) => {
    if (renewed) {
      res.cookies.set(ACCESS, renewed.access, COOKIE)
      res.cookies.set(REFRESH, renewed.refresh, COOKIE)
    }
    return res
  }

  const response = withSession(NextResponse.next({ request }))

  if (isDashboard && !hasValidAccess) {
    const url = request.nextUrl.clone()
    url.pathname = '/auth/login'
    url.searchParams.set('next', pathname)
    const res = NextResponse.redirect(url)
    clearAuthCookies(res)
    return res
  }

  // Already signed in? Then the sign-in and sign-up forms have nothing to ask.
  // Someone who genuinely wants a second account can still reach them with
  // ?switch=1, which is what the "sign out" path uses.
  if (hasValidAccess && !request.nextUrl.searchParams.has('switch')) {
    if (pathname === '/auth/login' || pathname === '/auth/register') {
      const url = request.nextUrl.clone()
      const next = request.nextUrl.searchParams.get('next')
      url.pathname = next && next.startsWith('/dashboard') ? next : '/dashboard'
      url.search = ''
      return withSession(NextResponse.redirect(url))
    }
  }

  // Everything below reads the role claim in the token, which an account can
  // rewrite through the auth API — so it is routing, not a security boundary.
  // The boundary is the `courses_insert_own` policy, which calls
  // public.is_teacher() and reads profiles.role, a column no account can write.

  // Explore is a student's screen: a directory of teachers to pick from. A
  // teacher landing there was searching for themselves.
  if (pathname === '/dashboard/teachers' && hasValidAccess) {
    if (String(payloadOf(access)?.user_metadata?.role ?? '') === 'teacher') {
      const url = request.nextUrl.clone()
      url.pathname = '/dashboard/library'
      return withSession(NextResponse.redirect(url))
    }
  }

  // The class list is a teacher's screen; a student has no roster.
  if (pathname.startsWith('/dashboard/students') && hasValidAccess) {
    const role = String(payloadOf(access)?.user_metadata?.role ?? '')
    if (role && role !== 'teacher') {
      const url = request.nextUrl.clone()
      url.pathname = '/dashboard'
      return withSession(NextResponse.redirect(url))
    }
  }

  // Publishing a lesson is a teacher's screen. A student could reach it by
  // typing the path and fill in the whole form before the API refused them.
  if (pathname.startsWith('/dashboard/sessions/create') && hasValidAccess) {
    const role = String(payloadOf(access)?.user_metadata?.role ?? '')
    if (role && role !== 'teacher') {
      const url = request.nextUrl.clone()
      url.pathname = '/dashboard/sessions'
      return withSession(NextResponse.redirect(url))
    }
  }

  // Cookies that exist but cannot be renewed are dead weight on an auth page.
  if (isAuth && access && !hasValidAccess) {
    clearAuthCookies(response)
  }

  return response
}

export const config = { matcher: ['/dashboard/:path*', '/auth/:path*', '/lab/:path*'] }
