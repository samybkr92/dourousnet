import { cookies } from 'next/headers'
import { supabaseAnonKey, supabaseUrl } from '@/lib/supabase/rest'
import { StudentHome, type Course, type Teacher } from './StudentHome'

const TONES = ['violet', 'mint', 'pink', 'sky', 'amber', 'coral']

/**
 * Server wrapper: reads the same Supabase tables the previous dashboard used
 * (courses, profiles, interactions) and maps them onto StudentHome's props.
 * Falls back to empty lists so the screen still renders for a new account.
 */
export default async function StudentHomeServer({ profile, lang }: { profile: any; lang: string }) {
  const access = (await cookies()).get('dn_sb_access')?.value
  const name = profile?.full_name ?? 'Étudiant'

  let courses: Course[] = []
  let teachers: Teacher[] = []
  let weekMinutes = [0, 0, 0, 0, 0, 0, 0]

  if (access) {
    const h = { apikey: supabaseAnonKey(), Authorization: `Bearer ${access}` }
    const [coursesRes, teachRes, interRes] = await Promise.all([
      fetch(`${supabaseUrl()}/rest/v1/courses?select=id,title,subject,teacher_id,file_count,created_at&order=created_at.desc&limit=8`,
        { headers: h, next: { revalidate: 15 } }),
      fetch(`${supabaseUrl()}/rest/v1/profiles?select=id,full_name,specialty,rating&role=eq.teacher&order=rating.desc.nullslast&limit=5`,
        { headers: h, next: { revalidate: 30 } }),
      fetch(`${supabaseUrl()}/rest/v1/interactions?select=course_id,status,created_at&user_id=eq.${profile?.id ?? ''}`,
        { headers: h, cache: 'no-store' }),
    ])

    const raw: any[] = coursesRes.ok ? await coursesRes.json().catch(() => []) : []
    const teachRaw: any[] = teachRes.ok ? await teachRes.json().catch(() => []) : []
    const inter: any[] = interRes.ok ? await interRes.json().catch(() => []) : []

    const statusByCourse: Record<string, string> = Object.fromEntries(inter.map((i) => [i.course_id, i.status]))

    // Teacher names for the courses on screen.
    const ids = Array.from(new Set(raw.map((c) => c.teacher_id).filter(Boolean)))
    let byId: Record<string, any> = {}
    if (ids.length) {
      const inList = `(${ids.map((i) => `"${i}"`).join(',')})`
      const r = await fetch(`${supabaseUrl()}/rest/v1/profiles?select=id,full_name,specialty&id=in.${encodeURIComponent(inList)}`,
        { headers: h, cache: 'no-store' })
      if (r.ok) byId = Object.fromEntries(((await r.json().catch(() => [])) as any[]).map((p) => [p.id, p]))
    }

    const rel = (iso: string) => {
      const d = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000)
      if (d <= 0) return lang === 'fr' ? "aujourd'hui" : 'today'
      if (d === 1) return lang === 'fr' ? 'hier' : 'yesterday'
      if (d < 7) return lang === 'fr' ? `il y a ${d} j` : `${d}d ago`
      return lang === 'fr' ? `il y a ${Math.floor(d / 7)} sem` : `${Math.floor(d / 7)}w ago`
    }

    courses = raw.map((c, i) => ({
      id: c.id,
      title: c.title || c.subject || '—',
      subject: c.subject || '—',
      teacher: byId[c.teacher_id]?.full_name ?? '—',
      files: Number(c.file_count ?? 0),
      // The interaction row is the only progress signal there is, so it maps
      // straight across rather than being invented. Same scale as the library.
      progress: statusByCourse[c.id] === 'completed' ? 100 : statusByCourse[c.id] === 'pending' ? 50 : 0,
      updated: c.created_at ? rel(c.created_at) : '',
      tone: TONES[i % TONES.length],
    }))

    teachers = teachRaw.map((t) => ({
      id: t.id,
      name: t.full_name || '—',
      subject: t.specialty || '—',
      rating: t.rating != null ? Number(t.rating).toFixed(1) : '—',
    }))

    // Reading activity per weekday, derived from interaction timestamps.
    for (const it of inter) {
      const d = new Date(it.created_at)
      if (Date.now() - d.getTime() < 7 * 86400000) {
        weekMinutes[(d.getDay() + 6) % 7] += 20
      }
    }
  }

  const fr = lang === 'fr'
  return (
    <StudentHome
      name={name}
      courses={courses}
      teachers={teachers}
      weekMinutes={weekMinutes}
      upcoming={courses.filter((c) => c.progress > 0 && c.progress < 100).slice(0, 3)
        .map((c) => ({ id: c.id, title: c.title, mins: 25 }))}
      goalDone={courses.filter((c) => c.progress > 0).length}
      goalTotal={Math.max(4, courses.length)}
      xp={courses.filter((c) => c.progress > 0).length * 120}
      level={Math.max(1, Math.floor(courses.filter((c) => c.progress > 0).length / 2) + 1)}
      streak={weekMinutes.filter(Boolean).length}
      friends={[]}
      quests={[
        { name: fr ? 'Ouvrir 2 cours' : 'Open 2 lessons', reward: '+50 XP', done: Math.min(2, courses.filter((c) => c.progress > 0).length), total: 2 },
        { name: fr ? 'Terminer un quiz' : 'Finish a quiz', reward: '+30 XP', done: 0, total: 1 },
        { name: fr ? '30 min de lecture' : '30 min of reading', reward: '+40 XP', done: Math.min(30, weekMinutes.reduce((a, b) => a + b, 0)), total: 30 },
      ]}
    />
  )
}
