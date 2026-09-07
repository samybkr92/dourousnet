'use client'
import { useEffect, useState } from 'react'
import { useUi } from '@/context/UiContext'

/** Study planner, from the mockup's `isPlanner` screen. */
type Slot = { id: string; day: number; title: string; mins: number; tone: string }

const TONES = ['violet', 'mint', 'pink', 'sky', 'amber', 'coral']

export default function PlannerPage() {
  const { lang } = useUi()
  const fr = lang === 'fr'
  const ar = lang === 'ar'
  const T = (f: string, e: string, a: string) => (fr ? f : ar ? a : e)

  const days = fr ? ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche']
    : ar ? ['الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد']
    : ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

  // Slots used to live in React state seeded with four example sessions, so a
  // reload threw away everything the student had planned and put the examples
  // back. They are the student's own rows now.
  const [slots, setSlots] = useState<Slot[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [draft, setDraft] = useState({ day: 0, title: '', mins: 30 })

  // The lessons the reader could plan around. The page had a column of dead
  // screen below the week, and "what am I supposed to revise" is the question
  // the planner cannot answer on its own.
  const [lessons, setLessons] = useState<{ id: string; title: string; subject: string }[]>([])
  useEffect(() => {
    let live = true
    fetch('/api/courses')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j) => { if (live) setLessons(Array.isArray(j?.courses) ? j.courses.slice(0, 6) : []) })
      .catch(() => {})
    return () => { live = false }
  }, [])

  useEffect(() => {
    let live = true
    fetch('/api/planner')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j) => { if (live) setSlots(Array.isArray(j?.slots) ? j.slots : []) })
      .catch(() => { if (live) setError(T('Chargement impossible.', 'Could not load your plan.', 'تعذّر التحميل.')) })
      .finally(() => { if (live) setLoading(false) })
    return () => { live = false }
    // Once on mount; the plan does not change with the language.
  }, [])

  const add = async () => {
    const title = draft.title.trim()
    if (!title || busy) return
    setBusy(true)
    setError('')
    try {
      const res = await fetch('/api/planner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // Clamped rather than sent raw: a blank or out-of-range box should
        // still add a sensible session instead of returning an error.
        body: JSON.stringify({
          day: draft.day,
          title,
          mins: Math.min(240, Math.max(5, Math.round(draft.mins) || 30)),
          tone: TONES[slots.length % TONES.length],
        }),
      })
      const json = await res.json().catch(() => null)
      if (!res.ok || !json?.slot) throw new Error(json?.error ?? 'failed')
      // Take the row the server stored rather than a local guess, so the id
      // is the real one and deleting it works.
      setSlots((s) => [...s, json.slot as Slot])
      setDraft({ day: draft.day, title: '', mins: 30 })
    } catch {
      setError(T('Impossible d’ajouter la séance.', 'Could not add the session.', 'تعذّرت الإضافة.'))
    } finally {
      setBusy(false)
    }
  }

  const remove = async (id: string) => {
    const before = slots
    setSlots((s) => s.filter((x) => x.id !== id))   // optimistic
    try {
      const res = await fetch('/api/planner', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      })
      // 404 means it is not there any more, which is exactly what was asked
      // for — a double click must not roll the row back into view.
      if (!res.ok && res.status !== 404) throw new Error('failed')
    } catch {
      setSlots(before)                              // put it back
      setError(T('Suppression impossible.', 'Could not remove it.', 'تعذّر الحذف.'))
    }
  }

  const total = slots.reduce((n, s) => n + s.mins, 0)

  const card: React.CSSProperties = {
    background: 'var(--glass-bg)', border: '2.5px solid var(--ink)', borderRadius: '26px 12px 26px 12px',
    boxShadow: 'var(--sh-accent)', padding: 22,
  }

  return (
    <div style={{ display: 'grid', gap: 18, width: '100%' }}>
      <section style={{ ...card, borderRadius: '40px 18px 40px 18px' }}>
        <div className="mono" style={{ fontSize: 10, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--fg-3)' }}>
          {T('Votre semaine', 'Your week', 'أسبوعك')}
        </div>
        <h1 className="script" style={{ fontSize: 'clamp(36px,5.5vw,58px)', lineHeight: 1, margin: '6px 0 8px' }}>
          {T('Planning de révision', 'Study planner', 'مخطط المراجعة')}
        </h1>
        <p style={{ color: 'var(--fg-2)', margin: 0 }}>
          {loading
            ? T('Chargement…', 'Loading…', 'جارٍ التحميل…')
            : `${Math.floor(total / 60)}h ${total % 60}m ${T('planifiées sur', 'planned across', 'مخططة عبر')} ${slots.length} ${T('séances', 'sessions', 'حصص')}.`}
        </p>
        {error && (
          <p role="alert" style={{ margin: '10px 0 0', fontSize: 13, fontWeight: 700, color: 'var(--coral)' }}>{error}</p>
        )}
      </section>

      <section style={card}>
        <h2 className="script" style={{ fontSize: 26, margin: '0 0 14px' }}>{T('Ajouter une séance', 'Add a session', 'أضف حصة')}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,2fr) minmax(0,1fr) minmax(0,1fr) auto', gap: 10, alignItems: 'end' }} className="dash-split">
          <label style={{ display: 'grid', gap: 5 }}>
            <span className="mono" style={{ fontSize: 10, color: 'var(--fg-3)' }}>{T('Sujet', 'Topic', 'الموضوع')}</span>
            <input className="input" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              onKeyDown={(e) => { if (e.key === 'Enter') add() }}
              placeholder={T('Ex. Réviser les limites', 'e.g. Revise limits', 'مثال')} style={{ padding: '11px 13px' }} />
          </label>
          <label style={{ display: 'grid', gap: 5 }}>
            <span className="mono" style={{ fontSize: 10, color: 'var(--fg-3)' }}>{T('Jour', 'Day', 'اليوم')}</span>
            <select className="input" value={draft.day} onChange={(e) => setDraft({ ...draft, day: Number(e.target.value) })} style={{ padding: '11px 13px' }}>
              {days.map((d, i) => <option key={d} value={i}>{d}</option>)}
            </select>
          </label>
          <label style={{ display: 'grid', gap: 5 }}>
            <span className="mono" style={{ fontSize: 10, color: 'var(--fg-3)' }}>{T('Minutes', 'Minutes', 'دقائق')}</span>
            {/* Empty renders as blank rather than 0: clearing the field to retype
                used to make Number('') === 0, which the server rejects as
                out of range, so the add failed for no visible reason. */}
            <input className="input" type="number" min={5} max={240} step={5} value={draft.mins || ''}
              onChange={(e) => setDraft({ ...draft, mins: Number(e.target.value) })} style={{ padding: '11px 13px' }} />
          </label>
          <button className="btn btn-primary" onClick={add} style={{ padding: '12px 22px' }}>{T('Ajouter', 'Add', 'أضف')}</button>
        </div>
      </section>

      <div className="dash-split" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,3fr) minmax(0,1fr)', gap: 18, alignItems: 'start' }}>
      {/* Seven columns once there is room, so the week reads as a week. auto-fit
            wrapped it to five and two, which left three empty cells sitting in
            the middle of the page. */}
      <div className="week-grid" style={{ display: 'grid', gap: 14, minWidth: 0 }}>
        {days.map((d, i) => {
          const items = slots.filter((s) => s.day === i)
          const mins = items.reduce((n, s) => n + s.mins, 0)
          return (
            <section key={d} style={{ ...card, padding: 16, borderRadius: i % 2 ? '12px 26px 12px 26px' : '26px 12px 26px 12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
                <span style={{ fontWeight: 800, fontSize: 14 }}>{d}</span>
                <span className="mono" style={{ fontSize: 10.5, color: 'var(--fg-3)' }}>{mins ? `${mins}m` : '—'}</span>
              </div>
              <div style={{ display: 'grid', gap: 8 }}>
                {items.length === 0 && (
                  <div style={{ padding: 14, border: '2px dashed var(--line-2)', borderRadius: 12, textAlign: 'center', color: 'var(--fg-3)', fontSize: 12 }}>
                    {T('Libre', 'Free', 'فارغ')}
                  </div>
                )}
                {items.map((s) => (
                  <div key={s.id} style={{ padding: '10px 12px', border: '2px solid var(--ink)', borderRadius: '14px 6px 14px 6px', background: `color-mix(in srgb, var(--${s.tone}) 22%, var(--raised))` }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'start' }}>
                      <span style={{ fontWeight: 700, fontSize: 13, lineHeight: 1.3 }}>{s.title}</span>
                      <button onClick={() => remove(s.id)} aria-label={T('Supprimer', 'Remove', 'حذف')}
                        style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--fg-3)', fontSize: 15, lineHeight: 1, padding: 0 }}>×</button>
                    </div>
                    <span className="mono" style={{ fontSize: 10.5, color: 'var(--fg-3)' }}>{s.mins}m</span>
                  </div>
                ))}
              </div>
            </section>
          )
        })}
      </div>

      <aside style={{ display: 'grid', gap: 18, minWidth: 0 }}>
        <section style={{ ...card, padding: 18 }}>
          <div className="mono" style={{ fontSize: 10, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--fg-3)' }}>
            {T('Vos cours', 'Your lessons', 'دروسك')}
          </div>
          <p style={{ fontSize: 12.5, color: 'var(--fg-3)', margin: '8px 0 12px', lineHeight: 1.5 }}>
            {T('Touchez un cours pour préparer une séance.', 'Tap a lesson to start a session from it.', 'اضغط على درس لتحضير حصة.')}
          </p>
          <div style={{ display: 'grid', gap: 8 }}>
            {lessons.length === 0 && (
              <span style={{ fontSize: 12.5, color: 'var(--fg-3)' }}>
                {T('Aucun cours pour l’instant.', 'No lessons yet.', 'لا دروس بعد.')}
              </span>
            )}
            {lessons.map((l) => (
              <button key={l.id} type="button"
                onClick={() => setDraft((d) => ({ ...d, title: l.title }))}
                style={{ textAlign: 'start', padding: '10px 12px', border: '2px solid var(--ink)', borderRadius: '14px 6px 14px 6px',
                  background: 'var(--raised)', cursor: 'pointer', display: 'grid', gap: 2 }}>
                <span style={{ fontWeight: 700, fontSize: 13, lineHeight: 1.3 }}>{l.title}</span>
                <span className="mono" style={{ fontSize: 10.5, color: 'var(--fg-3)' }}>{l.subject}</span>
              </button>
            ))}
          </div>
        </section>

        <section style={{ ...card, padding: 18 }}>
          <div className="mono" style={{ fontSize: 10, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--fg-3)' }}>
            {T('Cette semaine', 'This week', 'هذا الأسبوع')}
          </div>
          <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 13.5, color: 'var(--fg-2)' }}>{T('Séances', 'Sessions', 'حصص')}</span>
              <span className="mono" style={{ fontSize: 20, fontWeight: 800 }}>{slots.length}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 13.5, color: 'var(--fg-2)' }}>{T('Jours occupés', 'Days booked', 'أيام مشغولة')}</span>
              <span className="mono" style={{ fontSize: 20, fontWeight: 800 }}>{new Set(slots.map((s) => s.day)).size}/7</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 13.5, color: 'var(--fg-2)' }}>{T('Total', 'Total', 'المجموع')}</span>
              <span className="mono" style={{ fontSize: 20, fontWeight: 800, color: 'var(--tint)' }}>{Math.floor(total / 60)}h {total % 60}m</span>
            </div>
          </div>
        </section>
      </aside>
      </div>
    </div>
  )
}
