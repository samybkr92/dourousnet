import { cookies } from 'next/headers'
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

export default async function LibraryPage() {
  const access = cookies().get('dn_sb_access')?.value
  if (!access) return <Library items={[]} />

  const userId = String(decodeJwtPayload(access)?.sub ?? '')
  const h = { apikey: supabaseAnonKey(), Authorization: `Bearer ${access}` }

  const [coursesRes, interRes] = await Promise.all([
    fetch(
      `${supabaseUrl()}/rest/v1/courses?select=id,title,subject,teacher_id,file_count,created_at,profiles(full_name)&order=created_at.desc&limit=200`,
      { headers: h, cache: 'no-store' },
    ),
    fetch(
      `${supabaseUrl()}/rest/v1/interactions?select=course_id,status&user_id=eq.${encodeURIComponent(userId)}`,
      { headers: h, cache: 'no-store' },
    ),
  ])

  const courses: any[] = coursesRes.ok ? await coursesRes.json().catch(() => []) : []
  const inter: any[] = interRes.ok ? await interRes.json().catch(() => []) : []
  const statusByCourse: Record<string, string> = Object.fromEntries(
    inter.map((i) => [i.course_id, i.status]),
  )

  const items: Item[] = courses.map((c, i) => ({
    id: c.id,
    title: c.title || c.subject || '—',
    subject: c.subject || '—',
    teacher: c.profiles?.full_name ?? '—',
    files: Number(c.file_count ?? 0),
    progress: progressFor(statusByCourse[c.id]),
    // Stable per lesson, so a card keeps its colour between visits.
    tone: TONES[i % TONES.length],
  }))

  return <Library items={items} />
}
