import React from 'react'
import Link from 'next/link'
import { ArrowRight, BookOpen, FileText, Eye, Users, Plus } from 'lucide-react'
import { ts } from '@/lib/i18n'
import StatCards from './StatCards'
import { Achievements, type Badge } from './Achievements'
import { Avatar, seedAvatar } from '@/components/avatar/Avatar'
import { cookies } from 'next/headers'
import { supabaseAnonKey, supabaseUrl } from '@/lib/supabase/rest'

export default async function TeacherDashboard({ user, profile, lang }: { user: any; profile: any; lang: string }) {
  const t = (s: string, k: string) => ts(lang as any, s, k)
  const locale = lang === 'ar' ? 'ar-DZ' : 'fr-DZ'

  const access = (await cookies()).get('dn_sb_access')?.value
  let courses: any[] = []
  let activity: any[] = []

  if (access && profile?.id) {
    const h2 = { apikey: supabaseAnonKey(), Authorization: `Bearer ${access}` }

    const res = await fetch(
      `${supabaseUrl()}/rest/v1/courses?select=id,title,subject,created_at,file_count,teacher_id&teacher_id=eq.${encodeURIComponent(profile.id)}&order=created_at.desc&limit=8`,
      { headers: h2, cache: 'no-store' },
    )
    courses = res.ok ? ((await res.json().catch(() => [])) as any[]) : []

    // Who has opened these lessons. RLS already limits interactions to the
    // student who made them and the teacher whose course they point at, so
    // asking for all of them returns exactly this teacher's.
    if (courses.length) {
      const ids = `(${courses.map((c) => `"${c.id}"`).join(',')})`
      const r = await fetch(
        `${supabaseUrl()}/rest/v1/interactions` +
        `?select=id,course_id,user_id,status,created_at,profiles!interactions_user_id_fkey(full_name,level,avatar)` +
        `&course_id=in.${encodeURIComponent(ids)}&order=created_at.desc&limit=40`,
        { headers: h2, cache: 'no-store' },
      )
      activity = r.ok ? ((await r.json().catch(() => [])) as any[]) : []
    }
  }

  // Counted, not assumed. These three were written as literal zeros, so the
  // strip reported nothing on a teacher whose lessons had genuinely been read.
  const viewsByCourse = activity.reduce<Record<string, number>>((acc, a) => {
    acc[a.course_id] = (acc[a.course_id] ?? 0) + 1
    return acc
  }, {})
  const totalCourses = courses.length
  const totalViews = activity.length
  const totalStudents = new Set(activity.map((a) => a.user_id)).size
  const totalPdfs = courses.reduce((n, c) => n + Number(c.file_count ?? 0), 0)

  // ── What a teacher's week actually looked like ──────────────────────
  // Reads of this teacher's lessons per weekday, Monday first. The student
  // dashboard has had a chart like this from the start; the teacher side had
  // no picture of anything, only four totals.
  const weekReads = [0, 0, 0, 0, 0, 0, 0]
  for (const a of activity) {
    const d = new Date(a.created_at)
    if (Date.now() - d.getTime() < 7 * 86400000) weekReads[(d.getDay() + 6) % 7] += 1
  }
  const peakReads = Math.max(1, ...weekReads)

  // Distinct days, of the last seven, on which somebody read this teacher's
  // material. A teacher's streak is not their own clicking — it is reach.
  const readDays = new Set(
    activity
      .filter((a) => Date.now() - new Date(a.created_at).getTime() < 7 * 86400000)
      .map((a) => new Date(a.created_at).toDateString()),
  ).size

  const rating = Number(profile?.rating ?? 0)
  const badges: Badge[] = [
    { id: 'first',   icon: '📘', tone: 'violet', label: t('badges','firstLesson'),  hint: t('badges','firstLessonHint'),  have: totalCourses,  need: 1 },
    { id: 'ten',     icon: '📚', tone: 'sky',    label: t('badges','tenLessons'),   hint: t('badges','tenLessonsHint'),   have: totalCourses,  need: 10 },
    { id: 'files',   icon: '📎', tone: 'amber',  label: t('badges','filesShared'),  hint: t('badges','filesSharedHint'),  have: totalPdfs,     need: 5 },
    { id: 'reader',  icon: '👀', tone: 'mint',   label: t('badges','firstReader'),  hint: t('badges','firstReaderHint'),  have: totalStudents, need: 1 },
    { id: 'reach',   icon: '🎯', tone: 'coral',  label: t('badges','reach25'),      hint: t('badges','reach25Hint'),      have: totalStudents, need: 25 },
    { id: 'rated',   icon: '⭐', tone: 'pink',   label: t('badges','wellRated'),    hint: t('badges','wellRatedHint'),    have: Math.round(rating * 10), need: 45 },
  ]

  const dayLetters = lang === 'ar'
    ? ['ن', 'ث', 'ر', 'خ', 'ج', 'س', 'ح']
    : lang === 'fr'
      ? ['L', 'M', 'M', 'J', 'V', 'S', 'D']
      : ['M', 'T', 'W', 'T', 'F', 'S', 'S']

  const h = new Date().getHours()
  const greet = h < 12 ? t('dashboard','greetMorning') : h < 18 ? t('dashboard','greetAfternoon') : t('dashboard','greetEvening')

  const stats = [
    { lbl: t('dashboard','myCourses'),      val: totalCourses,  clr: '#3b82f6', icon: BookOpen },
    { lbl: t('dashboard','sharedPdfs'),     val: totalPdfs,     clr: '#10b981', icon: FileText },
    { lbl: t('dashboard','totalViews'),     val: totalViews,    clr: '#8b5cf6', icon: Eye },
    { lbl: t('dashboard','studentsReached'),val: totalStudents, clr: '#f59e0b', icon: Users },
  ]

  return (
    <div style={{ width: '100%' }}>
      <div className="fade-up" style={{ marginBottom: '1.65rem', paddingBottom: '1.2rem', borderBottom: '1px solid var(--border)' }}>
        <p className="kicker" style={{ marginBottom: '.3rem' }}>{t('dashboard','titleTeacher') || 'Espace Enseignant'}</p>
        <h1 className="page-title">{greet}, {profile?.full_name?.split(' ')[0]} 👋</h1>
        <p className="page-sub">{profile?.specialty} · {profile?.wilaya}</p>
      </div>

      <StatCards stats={stats} lang={lang} />

      <div className="fade-up d2 dash-split" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', gap: '1.25rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          {/* flex:1 so this fills its column. The grid stretches both columns
              to the taller of the two, and the right one carries two cards
              while this carries one — so without this the leftover showed as
              a slab of page background under a short lesson list. */}
          <div className="card" style={{ padding: 0, overflow: 'hidden', flex: 1, display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '.9rem 1.25rem', borderBottom: '1px solid var(--border)' }}>
              {/* No emoji in a section heading — every other heading in the
                  app is set in the display face without one, and one stray
                  glyph made this panel look like a different product. */}
              <p className="section-title">{t('dashboard','recentCourses')} ({courses.length})</p>
              <Link href="/dashboard/sessions" style={{ display: 'flex', alignItems: 'center', gap: '.3rem', fontSize: '.78rem', fontWeight: 600, color: 'var(--primary)' }}>
                {t('dashboard','viewAll')} <ArrowRight size={12}/>
              </Link>
            </div>
            
            {courses.length > 0 ? <div style={{ display: 'flex', flexDirection: 'column' }}>{courses.map((c, i) => (
              <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: '.85rem', padding: '.82rem 1.25rem', borderBottom: i < courses.length - 1 ? '1px solid var(--border)' : 'none' }}>
                <div className="av av-md" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}><BookOpen size={16}/></div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ margin: '0 0 .1rem', fontWeight: 600, fontSize: '.875rem', color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.title}</p>
                  <p style={{ margin: 0, fontSize: '.76rem', color: 'var(--text-3)' }}>{c.subject} · {new Date(c.created_at).toLocaleDateString(locale, { day: 'numeric', month: 'short' })}</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexShrink: 0, fontSize: '.78rem', color: 'var(--text-4)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '.3rem' }}><FileText size={14}/> {Number(c.file_count ?? 0)}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '.3rem' }}><Eye size={14}/> {viewsByCourse[c.id] ?? 0}</div>
                  <Link href={`/dashboard/sessions/${c.id}`} className="btn btn-outline btn-sm">{t('dashboard','manage')}</Link>
                </div>
              </div>
            ))}</div> : (
              <div style={{ flex: 1, display: 'grid', placeItems: 'center', padding: '2rem', textAlign: 'center' }}>
                <p style={{ color: 'var(--text-3)', fontSize: '.9rem', margin: 0 }}>{t('dashboard','noCoursesYet')}</p>
              </div>
            )}

            {/* Pinned to the bottom, so whatever space is left over belongs to
                the card and ends on something the teacher can act on. */}
            <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '.75rem', padding: '.85rem 1.25rem', borderTop: '1px solid var(--border)' }}>
              <p style={{ margin: 0, fontSize: '.78rem', color: 'var(--text-3)' }}>
                {totalPdfs} {t('dashboard','sharedPdfs')} · {totalViews} {t('dashboard','totalViews')}
              </p>
              <Link href="/dashboard/sessions/create" className="btn btn-primary btn-sm">
                <Plus size={14} /> {t('dashboard','createNewCourse')}
              </Link>
            </div>
          </div>
        </div>

        {/* The column used to hold one short panel with `height: fit-content`,
            which left most of it empty on any screen taller than the buttons.
            It is a column now: the actions, then who has actually been reading
            these lessons, which is the thing a teacher opens this page for. */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* The Quick actions card is gone. "Create a lesson" now sits in the
              footer of the lessons panel, which is what it acts on, and the
              profile is one tap away in the nav and on the avatar — so this
              card was two buttons duplicating links that already existed,
              taking a fixed slice of the column and shortening the one panel
              a teacher actually reads. Activity fills the column now. */}
          <div className="card" style={{ padding: 0, overflow: 'hidden', flex: 1, display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '.9rem 1.25rem', borderBottom: '1px solid var(--border)' }}>
              <p className="section-title">{t('dashboard','recentActivity')}</p>
            </div>
            {activity.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {activity.slice(0, 6).map((a, i) => {
                  const course = courses.find((c) => c.id === a.course_id)
                  return (
                    <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: '.7rem', padding: '.7rem 1.25rem', borderBottom: i < Math.min(activity.length, 6) - 1 ? '1px solid var(--border)' : 'none' }}>
                      <div style={{ width: 32, height: 32, borderRadius: 10, overflow: 'hidden', flexShrink: 0, background: 'var(--surface)', border: '1px solid var(--border)', display: 'grid', placeItems: 'center' }}>
                        <Avatar {...(a.profiles?.avatar ?? seedAvatar(a.profiles?.full_name ?? 'x'))} size={30} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ margin: 0, fontSize: '.8rem', fontWeight: 600, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {a.profiles?.full_name ?? '—'}
                        </p>
                        <p style={{ margin: 0, fontSize: '.72rem', color: 'var(--text-3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {course?.title ?? '—'}
                        </p>
                      </div>
                      <span style={{ fontSize: '.68rem', color: 'var(--text-4)', flexShrink: 0 }}>
                        {new Date(a.created_at).toLocaleDateString(locale, { day: 'numeric', month: 'short' })}
                      </span>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div style={{ flex: 1, display: 'grid', placeItems: 'center', padding: '2rem 1.25rem', textAlign: 'center' }}>
                <p style={{ color: 'var(--text-3)', fontSize: '.82rem', lineHeight: 1.6, margin: 0 }}>
                  {t('dashboard','noActivityYet')}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── The week, and what it added up to ─────────────────────────── */}
      <div className="fade-up d3" style={{ display: 'grid', gap: '1.25rem', marginTop: '1.25rem' }}>
        <section style={{ background: 'var(--glass-bg)', border: '2.5px solid var(--ink)', borderRadius: '26px 12px 26px 12px', boxShadow: 'var(--sh-accent)', padding: 22 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <div>
              <div className="mono" style={{ fontSize: 10, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--fg-3)' }}>
                {t('dashboard','thisWeek')}
              </div>
              <h2 className="script" style={{ fontSize: 26, margin: '4px 0 0', lineHeight: 1.1 }}>
                {totalViews} {t('dashboard','readsThisWeek')}
              </h2>
            </div>
            <span className="mono" style={{ fontSize: 11.5, color: 'var(--fg-3)' }}>
              🔥 {readDays} / 7 {t('dashboard','activeDays')}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 8, alignItems: 'end', marginTop: 18, height: 120 }}>
            {weekReads.map((n, i) => (
              <div key={i} style={{ display: 'grid', justifyItems: 'center', gap: 6, height: '100%', alignContent: 'end' }}>
                <span className="mono" style={{ fontSize: 10, color: 'var(--fg-3)' }}>{n || ''}</span>
                <div
                  title={`${n}`}
                  style={{
                    width: '100%',
                    height: `${Math.max(6, (n / peakReads) * 78)}%`,
                    border: '2px solid var(--ink)',
                    borderRadius: '8px 3px 8px 3px',
                    background: n ? 'var(--tint)' : 'var(--raised)',
                  }}
                />
                <span className="mono" style={{ fontSize: 10, color: 'var(--fg-3)' }}>{dayLetters[i]}</span>
              </div>
            ))}
          </div>
        </section>

        <Achievements badges={badges} title={t('badges','title')} sub={t('badges','sub')} />
      </div>
    </div>
  )
}

