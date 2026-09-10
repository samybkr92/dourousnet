import { cookies } from 'next/headers'
import { getServerLang } from '@/lib/i18n'
import { supabaseAnonKey, supabaseUrl } from '@/lib/supabase/rest'
import { decodeJwtPayload } from '@/lib/auth/jwt'
import { Library, type Item } from '@/components/dashboard/Library'

/**
 * Server half of the library.
 *
 * Fetches the published lessons, the names of the teachers who wrote them and
 * the reader's own interaction rows, then hands the presenter real data. The
 * screen previously rendered a hard-coded list of lessons by teachers who do
 * not exist, which is fine in a mockup and misleading in a deployed product.
 */

const TONES = ['violet', 'mint', 'pink', 'sky', 'amber', 'coral']

/** Progress is what the interaction row can actually tell us, and no more. */
function progressFor(status: string | undefined) {
  if (status === 'completed') return 100
  if (status === 'pending') return 50
  return 0
}

/** The reader's locale, so a date is not French on an English page. */
const LOCALE: Record<string, string> = { fr: 'fr-DZ', en: 'en-GB', ar: 'ar-DZ' }

export default async function LibraryPage() {
  const locale = LOCALE[getServerLang()] ?? 'en-GB'
  const access = cookies().get('dn_sb_access')?.value
  if (!access) return <Library items={[]} />

  const userId = String(decodeJwtPayload(access)?.sub ?? '')
  const h = { apikey: supabaseAnonKey(), Authorization: `Bearer ${access}` }

  // A teacher's library is their own material. Showing them the whole
  // catalogue — every other teacher's lessons, with a "not started" bar
  // against each — described a student's job, not theirs.
  const roleRes = await fetch(
    `${supabaseUrl()}/rest/v1/profiles?select=role&id=eq.${encodeURIComponent(userId)}&limit=1`,
    { headers: h, cache: 'no-store' },
  )
  const isTeacher =
    (roleRes.ok ? (await roleRes.json().catch(() => []))[0]?.role : '') === 'teacher'

  const scope = isTeacher ? `&teacher_id=eq.${encodeURIComponent(userId)}` : ''

  const [coursesRes, interRes] = await Promise.all([
    fetch(
      `${supabaseUrl()}/rest/v1/courses?select=id,title,subject,teacher_id,file_count,created_at,profiles(full_name)${scope}&order=created_at.desc&limit=200`,
      { headers: h, cache: 'no-store' },
    ),
    // For a teacher: every interaction on their lessons, to count readers.
    // For a student: their own rows, to show their own progress. RLS returns
    // exactly those two sets for the same query.
    fetch(
      isTeacher
        ? `${supabaseUrl()}/rest/v1/interactions?select=course_id,user_id`
        : `${supabaseUrl()}/rest/v1/interactions?select=course_id,status&user_id=eq.${encodeURIComponent(userId)}`,
      { headers: h, cache: 'no-store' },
    ),
  ])

  const courses: any[] = coursesRes.ok ? await coursesRes.json().catch(() => []) : []
  const inter: any[] = interRes.ok ? await interRes.json().catch(() => []) : []

  const statusByCourse: Record<string, string> = Object.fromEntries(
    inter.map((i) => [i.course_id, i.status]),
  )
  const readersByCourse = inter.reduce<Record<string, Set<string>>>((acc, i) => {
    ;(acc[i.course_id] ??= new Set()).add(String(i.user_id))
    return acc
  }, {})

  const items: Item[] = courses.map((c, i) => ({
    id: c.id,
    title: c.title || c.subject || '—',
    subject: c.subject || '—',
    // A teacher already knows who wrote it; the date is the useful line.
    teacher: isTeacher
      ? new Date(c.created_at).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' })
      : c.profiles?.full_name ?? '—',
    files: Number(c.file_count ?? 0),
    progress: progressFor(statusByCourse[c.id]),
    views: readersByCourse[c.id]?.size ?? 0,
    // Stable per lesson, so a card keeps its colour between visits.
    tone: TONES[i % TONES.length],
  }))

  return <Library items={items} isTeacher={isTeacher} />
}
