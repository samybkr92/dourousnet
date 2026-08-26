'use client'
import { useState } from 'react'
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

  const [slots, setSlots] = useState<Slot[]>([
    { id: '1', day: 0, title: 'Limites & Continuité', mins: 45, tone: 'violet' },
    { id: '2', day: 1, title: 'Quiz — dérivées', mins: 15, tone: 'mint' },
    { id: '3', day: 3, title: 'Ondes et vibrations', mins: 40, tone: 'sky' },
    { id: '4', day: 5, title: 'Révision générale', mins: 60, tone: 'pink' },
  ])
  const [draft, setDraft] = useState({ day: 0, title: '', mins: 30 })

  const add = () => {
    if (!draft.title.trim()) return
    setSlots((s) => [...s, { id: crypto.randomUUID(), day: draft.day, title: draft.title.trim(), mins: draft.mins, tone: TONES[s.length % TONES.length] }])
    setDraft({ day: draft.day, title: '', mins: 30 })
  }
  const remove = (id: string) => setSlots((s) => s.filter((x) => x.id !== id))
  const total = slots.reduce((n, s) => n + s.mins, 0)

  const card: React.CSSProperties = {
    background: 'var(--glass-bg)', border: '2.5px solid var(--ink)', borderRadius: '26px 12px 26px 12px',
    boxShadow: '5px 5px 0 0 var(--ink), 10px 10px 0 0 color-mix(in srgb, var(--tint) 40%, transparent)', padding: 22,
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
          {Math.floor(total / 60)}h {total % 60}m {T('planifiées sur', 'planned across', 'مخططة عبر')} {slots.length} {T('séances', 'sessions', 'حصص')}.
        </p>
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
            <input className="input" type="number" min={5} max={240} step={5} value={draft.mins}
              onChange={(e) => setDraft({ ...draft, mins: Number(e.target.value) })} style={{ padding: '11px 13px' }} />
          </label>
          <button className="btn btn-primary" onClick={add} style={{ padding: '12px 22px' }}>{T('Ajouter', 'Add', 'أضف')}</button>
        </div>
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))', gap: 14 }}>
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
    </div>
  )
}
