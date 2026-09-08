import { supabaseAnonKey, supabaseUrl } from '@/lib/supabase/rest'

/**
 * The caller's role, read from their profile row.
 *
 * Deliberately NOT read from the JWT. `user_metadata.role` is set at sign-up
 * and is right almost always, but an account can rewrite its own metadata
 * through the auth API, so it is a claim rather than a fact. profiles.role is
 * the fact: the column grant stops an account writing it, and only the
 * handle_new_user trigger sets it.
 */
export async function getRole(accessToken: string, userId: string): Promise<string | null> {
  try {
    const res = await fetch(
      `${supabaseUrl()}/rest/v1/profiles?select=role&id=eq.${encodeURIComponent(userId)}&limit=1`,
      {
        headers: { apikey: supabaseAnonKey(), Authorization: `Bearer ${accessToken}` },
        cache: 'no-store',
      },
    )
    if (!res.ok) return null
    const rows = (await res.json().catch(() => [])) as { role?: string }[]
    return rows?.[0]?.role ?? null
  } catch {
    return null
  }
}

/**
 * Whether this caller may publish and edit lessons.
 *
 * The row-level policies are the real gate — `courses_insert_own` requires
 * `public.is_teacher()`, so a forged request fails inside Postgres whatever
 * this returns. This exists so the refusal that reaches the browser is a 403
 * with a sentence in it, rather than the raw "new row violates row-level
 * security policy for table courses" that Postgres hands back.
 */
export async function isTeacher(accessToken: string, userId: string): Promise<boolean> {
  return (await getRole(accessToken, userId)) === 'teacher'
}

/** The message a student gets for a teacher-only action, in their language. */
export function teacherOnlyMessage(lang: string): string {
  if (lang === 'ar') return 'هذا الإجراء متاح للأساتذة فقط.'
  if (lang === 'en') return 'Only teachers can publish lessons.'
  return 'Seuls les enseignants peuvent publier des cours.'
}
