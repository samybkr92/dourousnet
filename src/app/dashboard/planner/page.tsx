'use client'
import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useUi } from '@/context/UiContext'

/**
 * Study planner.
 *
 * The first version was a seven-column calendar with a "topic / day / minutes"
 * form above it. It worked, but it asked the wrong thing: a student opening a
 * revision planner does not want a blank grid to fill in, they want an answer
 * to "what should I revise now". Everything had to be typed from memory, and
 * an empty week is a page that tells you nothing.
 *
 * Built round the lessons instead. Today is what matters, so it leads. Beneath
 * it sit the lessons that have not been studied yet — pulled from the courses
 * the reader can see, minus the ones they have already opened — each with one
 * tap to schedule it. The week is a compact strip at the end, for glancing at
 * rather than filling in.
 */

type Slot = { id: string; day: number; title: string; mins: number; tone: string }
type Lesson = { id: string; title: string; subject: string }

const TONES = ['violet', 'mint', 'pink', 'sky', 'amber', 'coral']
/** Monday-first, matching how the week is stored (0 = Monday). */
const todayIndex = () => (new Date().getDay() + 6) % 7

export default function PlannerPage() {
  const { lang } = useUi()
  const fr = lang === 'fr'
  const ar = lang === 'ar'
  const T = (f: string, e: string, a: string) => (fr ? f : ar ? a : e)

  const days = fr
    ? ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche']
    : ar
      ? ['الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد']
      : ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

  const [slots, setSlots] = useState<Slot[]>([])
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [studied, setStudied] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  // Which card has its day picker open, and the length chosen for it.
  const [picking, setPicking] = useState('')
  const [mins, setMins] = useState(30)
  // The slot being re-timed, if any.
  const [editing, setEditing] = useState('')
  const [isTeacher, setIsTeacher] = useState(false)

  const today = todayIndex()
  const locale = fr ? 'fr-DZ' : ar ? 'ar-DZ' : 'en-GB'

  /**
   * The calendar date for a slot's day index.
   *
   * Slots are stored as 0-6 from Monday with no date attached, so the planner
   * only ever named the weekday: it never said which month any of this was in,
   * and in the first or last week of a month that is exactly when you need to
   * know. Counted from this week's Monday.
   */
  const dateOf = (dayIndex: number) => {
    const d = new Date()
    d.setDate(d.getDate() - today + dayIndex)
    return d
  }

  useEffect(() => {
    let live = true
    Promise.all([
      fetch('/api/planner').then((r) => (r.ok ? r.json() : { slots: [] })),
      fetch('/api/courses').then((r) => (r.ok ? r.json() : { courses: [] })),
      fetch('/api/interactions').then((r) => (r.ok ? r.json() : { interactions: [] })),
      fetch('/api/profile').then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch('/api/courses?mine=1').then((r) => (r.ok ? r.json() : { courses: [] })),
    ])
      .then(([pl, co, it, me, mine]) => {
        if (!live) return
        const teacher = String(me?.profile?.role ?? '') === 'teacher'
        setIsTeacher(teacher)
        setSlots(Array.isArray(pl?.slots) ? pl.slots : [])
        // A teacher's backlog is their own lessons, not everyone else's.
        setLessons(teacher
          ? (Array.isArray(mine?.courses) ? mine.courses : [])
          : (Array.isArray(co?.courses) ? co.courses : []))
        setStudied(new Set((Array.isArray(it?.interactions) ? it.interactions : []).map((i: any) => i.course_id)))
      })
      .catch(() => { if (live) setError(T('Chargement impossible.', 'Could not load your plan.', 'تعذّر التحميل.')) })
      .finally(() => { if (live) setLoading(false) })
    return () => { live = false }
  }, [])

  /** Lessons the reader has never opened, newest first — the actual backlog. */
  const suggested = useMemo(
    () => (isTeacher ? lessons : lessons.filter((l) => !studied.has(l.id))).slice(0, 8),
    [lessons, studied, isTeacher],
  )

  const todaySlots = slots.filter((s) => s.day === today)
  const todayMins = todaySlots.reduce((n, s) => n + s.mins, 0)
  const weekMins = slots.reduce((n, s) => n + s.mins, 0)

  const schedule = async (title: string, day: number, mins = 30) => {
    if (busy) return
    setBusy(title)
    setError('')
    try {
      const res = await fetch('/api/planner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ day, title, mins, tone: TONES[slots.length % TONES.length] }),
      })
      const json = await res.json().catch(() => null)
      if (!res.ok || !json?.slot) throw new Error('failed')
      setSlots((s) => [...s, json.slot as Slot])
    } catch {
      setError(T('Impossible d’ajouter la séance.', 'Could not add the session.', 'تعذّرت الإضافة.'))
    } finally {
      setBusy('')
    }
  }

  /** Move a session to another day, or change how long it is. */
  const retime = async (id: string, patch: { day?: number; mins?: number }) => {
    const before = slots
    setSlots((ss) => ss.map((x) => (x.id === id ? { ...x, ...patch } : x)))
    try {
      const res = await fetch('/api/planner', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...patch }),
      })
      if (!res.ok) throw new Error('failed')
    } catch {
      setSlots(before)
      setError(T('Modification impossible.', 'Could not change it.', 'تعذّر التعديل.'))
    }
  }

  const remove = async (id: string) => {
    const before = slots
    setSlots((s) => s.filter((x) => x.id !== id))
    try {
      const res = await fetch('/api/planner', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      })
      // 404 means it is already gone, which is what was asked for.
      if (!res.ok && res.status !== 404) throw new Error('failed')
    } catch {
      setSlots(before)
      setError(T('Suppression impossible.', 'Could not remove it.', 'تعذّر الحذف.'))
    }
  }

  const card: React.CSSProperties = {
    background: 'var(--glass-bg)',
    border: '2.5px solid var(--ink)',
    borderRadius: '26px 12px 26px 12px',
    boxShadow: 'var(--sh-accent)',
    padding: 22,
  }
  const kicker: React.CSSProperties = {
    fontSize: 10, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--fg-3)',
  }

  return (
    <div style={{ display: 'grid', gap: 18, width: '100%' }}>
      {/* ── Today ─────────────────────────────────────────────────── */}
      <section style={{ ...card, borderRadius: '40px 18px 40px 18px' }}>
        {/* The header named the weekday and nothing else, so the planner never
            said what date — or even what month — any of this belonged to. */}
        <div className="mono" style={kicker}>
          {T('Aujourd’hui', 'Today', 'اليوم')} · {days[today]}{' '}
          {dateOf(today).toLocaleDateString(locale, { day: 'numeric', month: 'long' })}
        </div>
        <h1 className="script" style={{ fontSize: 'clamp(34px,5vw,54px)', lineHeight: 1, margin: '6px 0 10px' }}>
          {loading
            ? T('Chargement…', 'Loading…', 'جارٍ التحميل…')
            : todaySlots.length === 0
              ? T('Rien de prévu aujourd’hui.', 'Nothing planned today.', 'لا شيء اليوم.')
              : `${Math.floor(todayMins / 60)}h ${todayMins % 60}m ${T('à réviser', 'to revise', 'للمراجعة')}`}
        </h1>
        <p style={{ color: 'var(--fg-2)', margin: 0, fontSize: 15 }}>
          {todaySlots.length === 0
            ? T('Choisissez un cours ci-dessous pour commencer.', 'Pick a lesson below to get started.', 'اختر درساً أدناه للبدء.')
            : `${todaySlots.length} ${T('séance(s)', 'session(s)', 'حصة')} · ${Math.floor(weekMins / 60)}h ${weekMins % 60}m ${T('cette semaine', 'this week', 'هذا الأسبوع')}`}
        </p>

        {error && <p role="alert" style={{ margin: '12px 0 0', fontSize: 13, fontWeight: 700, color: 'var(--coral)' }}>{error}</p>}

        {todaySlots.length > 0 && (
          <div style={{ display: 'grid', gap: 8, marginTop: 16 }}>
            {todaySlots.map((s) => (
              <div key={s.id} style={{ display: 'grid', gap: 8, padding: '12px 14px', border: '2px solid var(--ink)', borderRadius: '14px 6px 14px 6px', background: `color-mix(in srgb, var(--${s.tone}) 20%, var(--raised))` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ flex: 1, minWidth: 0, fontWeight: 700, fontSize: 14.5 }}>{s.title}</span>
                  <span className="mono" style={{ fontSize: 11.5, color: 'var(--fg-3)', flexShrink: 0 }}>{s.mins}m</span>
                  {/* A session could only be created and deleted. Moving it to
                      another day, or making it an hour instead of half, meant
                      deleting it and starting again. */}
                  <button onClick={() => setEditing(editing === s.id ? '' : s.id)}
                    style={{ flexShrink: 0, border: '2px solid var(--ink)', borderRadius: 9, background: 'var(--glass-bg)', color: 'var(--fg)', cursor: 'pointer', padding: '5px 11px', fontSize: 12, fontWeight: 700 }}>
                    {editing === s.id ? T('Fermer', 'Close', 'إغلاق') : T('Modifier', 'Change', 'تعديل')}
                  </button>
                  <button onClick={() => remove(s.id)}
                    style={{ flexShrink: 0, border: '2px solid var(--ink)', borderRadius: 9, background: 'var(--glass-bg)', color: 'var(--fg)', cursor: 'pointer', padding: '5px 11px', fontSize: 12, fontWeight: 700 }}>
                    {T('Terminé', 'Done', 'تم')}
                  </button>
                </div>

                {editing === s.id && (
                  <div style={{ display: 'grid', gap: 8, paddingTop: 8, borderTop: '1px dashed var(--line-2)' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,minmax(0,1fr))', gap: 4 }}>
                      {days.map((d, i) => (
                        <button key={d} onClick={() => { retime(s.id, { day: i }); setEditing('') }}
                          title={`${d} ${dateOf(i).getDate()}`}
                          style={{ padding: '6px 0', fontSize: 11, fontWeight: 800, cursor: 'pointer',
                            border: '2px solid var(--ink)', borderRadius: 8,
                            background: i === s.day ? 'var(--tint)' : 'var(--glass-bg)',
                            color: i === s.day ? 'var(--tint-fg,#fff)' : 'var(--fg)' }}>
                          {d.slice(0, 3)}
                          <span style={{ display: 'block', fontSize: 9, opacity: .75 }}>{dateOf(i).getDate()}</span>
                        </button>
                      ))}
                    </div>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                      <span className="mono" style={{ fontSize: 10, color: 'var(--fg-3)' }}>
                        {T('Durée', 'Length', 'المدة')}
                      </span>
                      {[15, 30, 45, 60, 90].map((m) => (
                        <button key={m} onClick={() => retime(s.id, { mins: m })}
                          style={{ padding: '4px 8px', fontSize: 11, fontWeight: 700, cursor: 'pointer',
                            border: '2px solid var(--ink)', borderRadius: 999,
                            background: s.mins === m ? 'var(--tint)' : 'transparent',
                            color: s.mins === m ? 'var(--tint-fg,#fff)' : 'var(--fg-2)' }}>
                          {m}m
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ── What to revise ────────────────────────────────────────── */}
      <section style={card}>
        <div className="mono" style={kicker}>{T('À réviser', 'To revise', 'للمراجعة')}</div>
        <h2 className="script" style={{ fontSize: 26, margin: '6px 0 4px' }}>
          {isTeacher
            ? T('Vos cours — planifiez une révision ou une correction',
                'Your lessons — plan time to revise or mark them',
                'دروسك — خطّط وقتاً للمراجعة أو التصحيح')
            : T('Cours que vous n’avez pas encore ouverts', 'Lessons you have not opened yet', 'دروس لم تفتحها بعد')}
        </h2>
        <p style={{ fontSize: 13, color: 'var(--fg-3)', margin: '0 0 16px' }}>
          {T('Un geste pour le programmer.', 'One tap to schedule it.', 'اضغط لبرمجته.')}
        </p>

        {loading ? null : suggested.length === 0 ? (
          <p style={{ fontSize: 14, color: 'var(--fg-2)', margin: 0 }}>
            {lessons.length === 0
              ? T('Aucun cours publié pour l’instant.', 'No lessons published yet.', 'لا دروس منشورة بعد.')
              : T('Vous les avez tous ouverts. Beau travail.', 'You have opened them all. Nice work.', 'فتحتها كلها. أحسنت.')}
          </p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: 12 }}>
            {suggested.map((l) => (
              <div key={l.id} style={{ padding: 14, border: '2px solid var(--ink)', borderRadius: '16px 7px 16px 7px', background: 'var(--raised)', display: 'grid', gap: 10, minWidth: 0 }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 15, lineHeight: 1.3 }}>{l.title}</div>
                  <div className="mono" style={{ fontSize: 10.5, color: 'var(--fg-3)', marginTop: 3 }}>{l.subject}</div>
                </div>
                {/* Any day of the week, and a length. Today and Tomorrow were
                    the only two the planner would accept, so anything you
                    wanted on Thursday had to be created and then deleted. */}
                {picking === l.id ? (
                  <div style={{ display: 'grid', gap: 8 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,minmax(0,1fr))', gap: 4 }}>
                      {days.map((d, i) => (
                        <button key={d} onClick={() => { schedule(l.title, i, mins); setPicking('') }}
                          disabled={busy === l.title} title={`${d} ${dateOf(i).getDate()}`}
                          style={{ padding: '7px 0', fontSize: 11, fontWeight: 800, cursor: 'pointer',
                            border: '2px solid var(--ink)', borderRadius: 8,
                            background: i === today ? 'var(--tint)' : 'var(--glass-bg)',
                            color: i === today ? 'var(--tint-fg,#fff)' : 'var(--fg)' }}>
                          {d.slice(0, 3)}
                          <span style={{ display: 'block', fontSize: 9, opacity: .75 }}>{dateOf(i).getDate()}</span>
                        </button>
                      ))}
                    </div>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                      <span className="mono" style={{ fontSize: 10, color: 'var(--fg-3)' }}>
                        {T('Durée', 'Length', 'المدة')}
                      </span>
                      {[15, 30, 45, 60, 90].map((m) => (
                        <button key={m} onClick={() => setMins(m)}
                          style={{ padding: '4px 8px', fontSize: 11, fontWeight: 700, cursor: 'pointer',
                            border: '2px solid var(--ink)', borderRadius: 999,
                            background: mins === m ? 'var(--tint)' : 'transparent',
                            color: mins === m ? 'var(--tint-fg,#fff)' : 'var(--fg-2)' }}>
                          {m}m
                        </button>
                      ))}
                      <button onClick={() => setPicking('')} style={{ marginInlineStart: 'auto', fontSize: 11, color: 'var(--fg-3)', background: 'none', border: 'none', cursor: 'pointer' }}>
                        {T('Annuler', 'Cancel', 'إلغاء')}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button onClick={() => setPicking(l.id)} disabled={busy === l.title}
                    className="btn btn-sm"
                    style={{ justifyContent: 'center', background: 'var(--tint)', color: 'var(--tint-fg,#fff)', opacity: busy === l.title ? 0.6 : 1 }}>
                    {T('Planifier…', 'Schedule…', 'جدولة…')}
                  </button>
                )}
                <Link href={`/dashboard/sessions/${l.id}`} style={{ fontSize: 12, color: 'var(--fg-3)' }}>
                  {T('Ouvrir le cours', 'Open the lesson', 'افتح الدرس')} →
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ── The week, to glance at ────────────────────────────────── */}
      <section style={card}>
        <div className="mono" style={kicker}>
          {T('Votre semaine', 'Your week', 'أسبوعك')} ·{' '}
          {dateOf(0).toLocaleDateString(locale, { day: 'numeric', month: 'short' })}
          {' – '}
          {dateOf(6).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' })}
        </div>
        <div className="week-strip" style={{ display: 'grid', gap: 10, marginTop: 14 }}>
          {days.map((d, i) => {
            const items = slots.filter((s) => s.day === i)
            const mins = items.reduce((n, s) => n + s.mins, 0)
            const isToday = i === today
            return (
              <div key={d} style={{
                padding: '12px 12px 14px',
                border: isToday ? '2.5px solid var(--tint)' : '2px solid var(--ink)',
                borderRadius: '14px 6px 14px 6px',
                background: isToday ? 'color-mix(in srgb, var(--tint) 12%, var(--raised))' : 'var(--raised)',
                minHeight: 96,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 }}>
                  <span style={{ fontWeight: 800, fontSize: 12.5 }}>
                    {d.slice(0, 3)} {dateOf(i).getDate()}
                  </span>
                  <span className="mono" style={{ fontSize: 10, color: 'var(--fg-3)' }}>{mins ? `${mins}m` : '—'}</span>
                </div>
                <div style={{ display: 'grid', gap: 5 }}>
                  {items.map((s) => (
                    <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: `var(--${s.tone})`, flexShrink: 0 }} />
                      <span style={{ fontSize: 11.5, lineHeight: 1.25, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.title}</span>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
