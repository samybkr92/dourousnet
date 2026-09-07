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
      `${supabaseUrl()}/rest/v1/courses?select=id,title,subject,teacher_id,file_count,created_at&order=created_at.desc&limit=200`,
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

  // One request for every teacher on screen rather than one per lesson.
  const teacherIds = Array.from(new Set(courses.map((c) => c.teacher_id).filter(Boolean)))
  let teacherById: Record<string, any> = {}
  if (teacherIds.length) {
    const inList = `(${teacherIds.map((i) => `"${i}"`).join(',')})`
    const r = await fetch(
      `${supabaseUrl()}/rest/v1/profiles?select=id,full_name&id=in.${encodeURIComponent(inList)}`,
      { headers: h, cache: 'no-store' },
    )
    if (r.ok) {
      teacherById = Object.fromEntries(((await r.json().catch(() => [])) as any[]).map((p) => [p.id, p]))
    }
  }

  const items: Item[] = courses.map((c, i) => ({
    id: c.id,
    title: c.title || c.subject || '—',
    subject: c.subject || '—',
    teacher: teacherById[c.teacher_id]?.full_name ?? '—',
    files: Number(c.file_count ?? 0),
    progress: progressFor(statusByCourse[c.id]),
    // Stable per lesson, so a card keeps its colour between visits.
    tone: TONES[i % TONES.length],
  }))

  return <Library items={items} />
}
