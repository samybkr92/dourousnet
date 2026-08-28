type SupabaseSession = {
  access_token: string
  refresh_token: string
  token_type: string
  expires_in: number
  expires_at?: number
  user: any
}

function mustEnv(name: string) {
  const v = process.env[name]
  if (!v) {
    // A bare "Missing env" surfaced as an opaque 500 on every sign-in. Name the
    // exact fix instead, since this is the one step that cannot be automated.
    throw new Error(
      `${name} is not set. Add it to .env.local (local) and to Vercel → ` +
      `Settings → Environment Variables (production). The anon key is at ` +
      `Supabase → Project Settings → API → "anon public".`,
    )
  }
  return v
}

export function supabaseUrl() {
  return mustEnv('NEXT_PUBLIC_SUPABASE_URL')
}

export function supabaseAnonKey() {
  return mustEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY')
}

/**
 * Fetch with a hard timeout and a legible failure.
 *
 * A deleted or paused Supabase project stops resolving in DNS, which otherwise
 * surfaces as a hung request and a blank "login failed" with nothing in the
 * logs. Fail fast and say which host could not be reached instead.
 */
async function sbFetch(url: string, init: RequestInit, ms = 10000): Promise<Response> {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), ms)
  try {
    return await fetch(url, { ...init, signal: ctrl.signal })
  } catch (e: any) {
    const host = (() => { try { return new URL(url).host } catch { return url } })()
    const why = e?.name === 'AbortError' ? `timed out after ${ms}ms` : (e?.cause?.code || e?.message || 'network error')
    throw new Error(`Cannot reach Supabase at ${host} (${why}). Check NEXT_PUBLIC_SUPABASE_URL.`)
  } finally {
    clearTimeout(timer)
  }
}

async function readBody(res: Response): Promise<{ text: string; json: any | null }> {
  const text = await res.text().catch(() => '')
  if (!text) return { text: '', json: null }
  try {
    return { text, json: JSON.parse(text) }
  } catch {
    return { text, json: null }
  }
}

export async function supabaseSignUp(args: {
  email: string
  password: string
  data?: Record<string, unknown>
}): Promise<{ session: SupabaseSession | null; error: string | null }> {
  const res = await sbFetch(`${supabaseUrl()}/auth/v1/signup`, {
    method: 'POST',
    headers: {
      apikey: supabaseAnonKey(),
      Authorization: `Bearer ${supabaseAnonKey()}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: args.email,
      password: args.password,
      data: args.data ?? {},
    }),
  })

  const { json, text } = await readBody(res)
  if (!res.ok) {
    return {
      session: null,
      error: (json?.msg ||
        json?.error_description ||
        json?.error ||
        json?.message ||
        text ||
        res.statusText) as string,
    }
  }

  // GoTrue returns the session fields at the TOP LEVEL on /signup (same shape as
  // the token endpoint) when email confirmation is off, and a bare user object
  // when it is on. Reading json.session found neither, so registration never
  // established a session.
  const session = json?.access_token ? json : (json?.session ?? null)
  return { session: session as any, error: null }
}

export async function supabaseSignInWithPassword(args: {
  email: string
  password: string
}): Promise<{ session: SupabaseSession | null; error: string | null }> {
  const res = await sbFetch(`${supabaseUrl()}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: {
      apikey: supabaseAnonKey(),
      Authorization: `Bearer ${supabaseAnonKey()}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email: args.email, password: args.password }),
  })

  const { json, text } = await readBody(res)
  if (!res.ok) {
    return {
      session: null,
      error: (json?.error_description ||
        json?.error ||
        json?.message ||
        text ||
        res.statusText) as string,
    }
  }

  return { session: json as any, error: null }
}

export async function supabaseUpdateProfile(args: {
  accessToken: string
  userId: string
  patch: Record<string, unknown>
}): Promise<{ error: string | null }> {
  const res = await fetch(`${supabaseUrl()}/rest/v1/profiles?id=eq.${encodeURIComponent(args.userId)}`, {
    method: 'PATCH',
    headers: {
      apikey: supabaseAnonKey(),
      Authorization: `Bearer ${args.accessToken}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify(args.patch),
  })

  if (!res.ok) {
    const json = await res.json().catch(() => null)
    return { error: (json?.message || json?.hint || json?.details || res.statusText) as string }
  }
  return { error: null }
}

export async function supabaseGetProfile(args: {
  accessToken: string
  userId: string
}): Promise<{ profile: any | null; error: string | null }> {
  const res = await fetch(`${supabaseUrl()}/rest/v1/profiles?select=*&id=eq.${encodeURIComponent(args.userId)}`, {
    method: 'GET',
    headers: {
      apikey: supabaseAnonKey(),
      Authorization: `Bearer ${args.accessToken}`,
    },
  })

  const json = await res.json().catch(() => null)
  if (!res.ok) return { profile: null, error: (json?.message || res.statusText) as string }
  return { profile: Array.isArray(json) ? (json[0] ?? null) : null, error: null }
}

