import { cookies } from 'next/headers'
import { getServerLang, ts } from '@/lib/i18n'
import { getServerUserAndProfile } from '@/lib/auth/session'
import { supabaseAnonKey, supabaseUrl } from '@/lib/supabase/rest'
import { AppShell, type Notif } from '@/components/app/AppShell'

/**
 * The signed-in shell.
 *
 * The feed and the streak were both invented: every account was told a lesson
 * by "M. Belkacem" had just been published, that it was on a seven-day streak,
 * and that it had scored 8/10 on a quiz it had never taken. Both are derived
 * from real rows now, and an account with no history is simply shown as new.
 */

/** Days in a row, counting back from today, on which the reader did something. */
function streakFrom(dates: string[]) {
  if (!dates.length) return 0

  const dayKey = (d: Date) => `${d.getUTCFullYear()}-${d.getUTCMonth()}-${d.getUTCDate()}`
  const active = new Set(dates.map((iso) => dayKey(new Date(iso))))

  const cursor = new Date()
  // A streak stays alive until the end of today, so if there is nothing today
  // yet, start counting from yesterday rather than breaking it at midnight.
  if (!active.has(dayKey(cursor))) {
    cursor.setUTCDate(cursor.getUTCDate() - 1)
    if (!active.has(dayKey(cursor))) return 0
  }

  let n = 0
  while (active.has(dayKey(cursor))) {
    n += 1
    cursor.setUTCDate(cursor.getUTCDate() - 1)
  }
  return n
}

function relative(iso: string, fr: boolean) {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
  if (mins < 60) return fr ? `il y a ${Math.max(1, mins)} min` : `${Math.max(1, mins)}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return fr ? `il y a ${hours} h` : `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days === 1) return fr ? 'hier' : 'yesterday'
  if (days < 7) return fr ? `il y a ${days} j` : `${days}d ago`
  return fr ? `il y a ${Math.floor(days / 7)} sem` : `${Math.floor(days / 7)}w ago`
}

const TONES = ['violet', 'mint', 'pink', 'sky', 'amber']

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await getServerUserAndProfile()
  const lang = getServerLang()
  const t = (s: string, k: string) => ts(lang as any, s, k)
  const fr = lang === 'fr'

  const name = profile?.full_name ?? t('nav', 'dashboard')
  const access = cookies().get('dn_sb_access')?.value

  let notifs: Notif[] = []
  let streak = 0

  if (access && profile?.id) {
    const h = { apikey: supabaseAnonKey(), Authorization: `Bearer ${access}` }

    const [coursesRes, interRes] = await Promise.all([
      fetch(
        `${supabaseUrl()}/rest/v1/courses?select=id,title,subject,teacher_id,created_at&order=created_at.desc&limit=5`,
        { headers: h, cache: 'no-store' },
      ),
      fetch(
        `${supabaseUrl()}/rest/v1/interactions?select=course_id,created_at&user_id=eq.${encodeURIComponent(profile.id)}`,
        { headers: h, cache: 'no-store' },
      ),
    ])

    const courses: any[] = coursesRes.ok ? await coursesRes.json().catch(() => []) : []
    const inter: any[] = interRes.ok ? await interRes.json().catch(() => []) : []

    streak = streakFrom(inter.map((i) => String(i.created_at)).filter(Boolean))
    const seen = new Set(inter.map((i) => i.course_id))

    // Teacher names, in one request rather than one per lesson.
    const ids = Array.from(new Set(courses.map((c) => c.teacher_id).filter(Boolean)))
    let byId: Record<string, any> = {}
    if (ids.length) {
      const inList = `(${ids.map((i) => `"${i}"`).join(',')})`
      const r = await fetch(
        `${supabaseUrl()}/rest/v1/profiles?select=id,full_name&id=in.${encodeURIComponent(inList)}`,
        { headers: h, cache: 'no-store' },
      )
      if (r.ok) byId = Object.fromEntries(((await r.json().catch(() => [])) as any[]).map((p) => [p.id, p]))
    }

    notifs = courses.map((c, i) => ({
      id: String(c.id),
      icon: '📘',
      tone: TONES[i % TONES.length],
      // Unread means the reader has not opened this lesson yet.
      unread: !seen.has(c.id),
      title: fr ? 'Nouveau cours publié' : 'New lesson published',
      sub: `${c.title || c.subject || '—'} — ${byId[c.teacher_id]?.full_name ?? '—'}`,
      time: relative(String(c.created_at), fr),
    }))
  }

  return (
    <AppShell me={{ name }} streak={streak} notifs={notifs}>
      {children}
    </AppShell>
  )
}
