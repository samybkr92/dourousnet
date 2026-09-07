import { cache } from 'react'
import { cookies } from 'next/headers'
import { decodeJwtPayload } from './jwt'
import { supabaseGetProfile } from '@/lib/supabase/rest'

export const ACCESS_COOKIE = 'dn_sb_access'
export const REFRESH_COOKIE = 'dn_sb_refresh'

export function getAccessTokenFromCookies() {
  return cookies().get(ACCESS_COOKIE)?.value ?? null
}

export function getUserIdFromAccessToken(accessToken: string) {
  const payload = decodeJwtPayload(accessToken)
  return payload?.sub ?? null
}

/**
 * The signed-in user and their profile row.
 *
 * Wrapped in React's `cache` because the dashboard layout and the page beneath
 * it both need it, and every dashboard route therefore fetched the same
 * profile twice per render. Memoised per request, so the second caller gets
 * the first one's result instead of another round trip to Supabase.
 */
export const getServerUserAndProfile = cache(async function getServerUserAndProfile() {
  const accessToken = getAccessTokenFromCookies()
  if (!accessToken) return { user: null as any, profile: null as any }

  const payload = decodeJwtPayload(accessToken)
  const userId = payload?.sub ?? null
  if (!userId) return { user: null as any, profile: null as any }

  const { profile } = await supabaseGetProfile({ accessToken, userId })
  if (profile && !profile.email && payload?.email) {
    profile.email = payload.email
  }

  const user = { id: userId, email: payload?.email } as any
  return { user, profile }
})

