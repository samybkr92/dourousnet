import ProfileClient from './ProfileClient'
import { getServerUserAndProfile } from '@/lib/auth/session'
import { supabaseUrl, supabaseAnonKey } from '@/lib/supabase/rest'
import { getServerLang, ts } from '@/lib/i18n'
import { Achievements, type Badge } from '@/components/dashboard/Achievements'
import { cookies } from 'next/headers'

/** Distinct calendar days present in a list of timestamps. */
function distinctDays(rows: { created_at?: string }[]) {
  return new Set(
    rows.map((r) => (r.created_at ? new Date(r.created_at).toDateString() : '')).filter(Boolean),
  ).size
}

/** Days in a row ending today, or yesterday if nothing has happened today. */
function streakFrom(rows: { created_at?: string }[]) {
  const key = (d: Date) => d.toDateString()
  const active = new Set(rows.map((r) => (r.created_at ? key(new Date(r.created_at)) : '')).filter(Boolean))
  if (!active.size) return 0
  const cursor = new Date()
  if (!active.has(key(cursor))) {
    cursor.setDate(cursor.getDate() - 1)
    if (!active.has(key(cursor))) return 0
  }
  let n = 0
  while (active.has(key(cursor))) {
    n += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return n
}

export default async function ProfilePage() {
  const { user, profile } = await getServerUserAndProfile()
  const lang = getServerLang()
  const t = (k: string) => ts(lang as any, 'badges', k)
  const isTeacher = profile?.role === 'teacher'

  const access = cookies().get('dn_sb_access')?.value
  const h = { apikey: supabaseAnonKey(), Authorization: `Bearer ${access ?? ''}` }
  const get = async (path: string) => {
    if (!access) return [] as any[]
    try {
      const res = await fetch(`${supabaseUrl()}/rest/v1/${path}`, { headers: h, cache: 'no-store' })
      return res.ok ? ((await res.json().catch(() => [])) as any[]) : []
    } catch {
      return []
    }
  }

  let courseCount = 0
  let badges: Badge[] = []

  if (user?.id) {
    if (isTeacher) {
      // What a teacher's badges are made of: what they published, what they
      // attached to it, and who actually read it. RLS already limits the
      // interactions they can see to their own courses.
      const [courses, reads, cards, roster] = await Promise.all([
        get(`courses?select=id,file_count&teacher_id=eq.${encodeURIComponent(user.id)}`),
        get(`interactions?select=user_id,created_at`),
        get(`flashcards?select=id`),
        get(`enrollments?select=id,status&teacher_id=eq.${encodeURIComponent(user.id)}`),
      ])
      courseCount = courses.length
      const files = courses.reduce((n, c) => n + Number(c.file_count ?? 0), 0)
      const readers = new Set(reads.map((r) => String(r.user_id))).size
      const rating = Math.round(Number(profile?.rating ?? 0) * 10)
      const classSize = roster.filter((e) => e.status === 'active').length

      badges = [
        { id: 't1',  icon: '📘', tone: 'violet', label: t('firstLesson'), hint: t('firstLessonHint'), have: courseCount,  need: 1 },
        { id: 't2',  icon: '📚', tone: 'sky',    label: t('tenLessons'),  hint: t('tenLessonsHint'),  have: courseCount,  need: 10 },
        { id: 't4',  icon: '📎', tone: 'amber',  label: t('filesShared'), hint: t('filesSharedHint'), have: files,        need: 5 },
        { id: 't5',  icon: '🗂', tone: 'amber',  label: t('files25'),     hint: t('files25Hint'),     have: files,        need: 25 },
        { id: 't6',  icon: '👀', tone: 'mint',   label: t('firstReader'), hint: t('firstReaderHint'), have: readers,      need: 1 },
        { id: 't7',  icon: '🎯', tone: 'coral',  label: t('reach25'),     hint: t('reach25Hint'),     have: readers,      need: 25 },
        { id: 't8',  icon: '🏆', tone: 'pink',   label: t('reads100'),    hint: t('reads100Hint'),    have: reads.length, need: 100 },
        { id: 't9',  icon: '🃏', tone: 'sky',    label: t('deckBuilder'), hint: t('deckBuilderHint'), have: cards.length, need: 10 },
        { id: 't10', icon: '⭐', tone: 'amber',  label: t('wellRated'),   hint: t('wellRatedHint'),   have: rating,       need: 45 },
        { id: 't3',  icon: '🏛', tone: 'violet', label: t('lessons25'),   hint: t('lessons25Hint'),   have: courseCount,  need: 25 },
        { id: 't11', icon: '👥', tone: 'mint',   label: t('classOf10'),   hint: t('classOf10Hint'),   have: classSize,    need: 10 },
        { id: 't12', icon: '🎴', tone: 'pink',   label: t('cards25'),     hint: t('cards25Hint'),     have: cards.length, need: 25 },
      ]
    } else {
      // A student's come from their own reading: what they opened, what they
      // finished, how widely they ranged and how regularly they came back.
      const [inter, courses, slots, cards, links] = await Promise.all([
        get(`interactions?select=course_id,status,created_at&user_id=eq.${encodeURIComponent(user.id)}`),
        get(`courses?select=id,subject`),
        get(`planner_slots?select=id&user_id=eq.${encodeURIComponent(user.id)}`),
        get(`flashcards?select=course_id`),
        get(`enrollments?select=id,status&student_id=eq.${encodeURIComponent(user.id)}`),
      ])
      const subjectOf: Record<string, string> = Object.fromEntries(courses.map((c) => [c.id, c.subject]))
      const opened = inter.length
      const finished = inter.filter((i) => i.status === 'completed').length
      const subjects = new Set(inter.map((i) => subjectOf[i.course_id]).filter(Boolean)).size
      const openedIds = new Set(inter.map((i) => i.course_id))
      const decks = new Set(cards.filter((c) => openedIds.has(c.course_id)).map((c) => c.course_id)).size
      const myTeachers = links.filter((e) => e.status === 'active').length

      badges = [
        { id: 's1',  icon: '📖', tone: 'violet', label: t('firstOpen'),   hint: t('firstOpenHint'),   have: opened,              need: 1 },
        { id: 's2',  icon: '📚', tone: 'sky',    label: t('fiveOpen'),    hint: t('fiveOpenHint'),    have: opened,              need: 5 },
        { id: 's3',  icon: '🎓', tone: 'violet', label: t('open15'),      hint: t('open15Hint'),      have: opened,              need: 15 },
        { id: 's4',  icon: '🏁', tone: 'mint',   label: t('finisher'),    hint: t('finisherHint'),    have: finished,            need: 3 },
        { id: 's5',  icon: '🥇', tone: 'amber',  label: t('finished10'),  hint: t('finished10Hint'),  have: finished,            need: 10 },
        { id: 's6',  icon: '🔥', tone: 'coral',  label: t('streak5'),     hint: t('streak5Hint'),     have: streakFrom(inter),   need: 5 },
        { id: 's7',  icon: '📅', tone: 'pink',   label: t('days10'),      hint: t('days10Hint'),      have: distinctDays(inter), need: 10 },
        { id: 's8',  icon: '🧭', tone: 'amber',  label: t('subjects3'),   hint: t('subjects3Hint'),   have: subjects,            need: 3 },
        { id: 's10', icon: '🃏', tone: 'mint',   label: t('decks3'),      hint: t('decks3Hint'),      have: decks,               need: 3 },
        { id: 's9',  icon: '🗺', tone: 'sky',    label: t('subjects6'),   hint: t('subjects6Hint'),   have: subjects,            need: 6 },
        { id: 's11', icon: '🗓', tone: 'violet', label: t('plannerWeek'), hint: t('plannerWeekHint'), have: slots.length,        need: 5 },
        { id: 's12', icon: '🤝', tone: 'coral',  label: t('teachers3'),   hint: t('teachers3Hint'),   have: myTeachers,          need: 3 },
      ]
    }
  }

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <ProfileClient profile={profile} user={user} courseCount={courseCount} />
      {/* Badges belong with the person they describe, not on a dashboard that
          is about what to do next. */}
      {badges.length > 0 && <Achievements badges={badges} title={t('title')} sub={t('sub')} />}
    </div>
  )
}
