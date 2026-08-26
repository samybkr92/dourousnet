'use client'
import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useUi } from '@/context/UiContext'

/** Library, from the mockup's `isLibrary` screen: every lesson, filterable. */
type Item = { id: string; title: string; subject: string; teacher: string; files: number; progress: number; tone: string }

const ITEMS: Item[] = [
  { id: '1', title: 'Limites & Continuité', subject: 'Mathématiques', teacher: 'M. Belkacem', files: 4, progress: 74, tone: 'violet' },
  { id: '2', title: 'Les dérivées partielles', subject: 'Mathématiques', teacher: 'M. Belkacem', files: 3, progress: 40, tone: 'violet' },
  { id: '3', title: 'Ondes et vibrations', subject: 'Physique-Chimie', teacher: 'Mme Haddad', files: 6, progress: 0, tone: 'sky' },
  { id: '4', title: 'La Régence d’Alger', subject: 'Histoire-Géo', teacher: 'M. Mezali', files: 2, progress: 22, tone: 'amber' },
  { id: '5', title: 'Les suites numériques', subject: 'Mathématiques', teacher: 'M. Belkacem', files: 5, progress: 100, tone: 'mint' },
  { id: '6', title: 'Thermodynamique', subject: 'Physique-Chimie', teacher: 'Mme Haddad', files: 3, progress: 55, tone: 'coral' },
]

export default function LibraryPage() {
  const { lang } = useUi()
  const fr = lang === 'fr'
  const ar = lang === 'ar'
  const T = (f: string, e: string, a: string) => (fr ? f : ar ? a : e)

  const [q, setQ] = useState('')
  const [subject, setSubject] = useState('all')
  const [state, setState] = useState<'all' | 'reading' | 'done' | 'new'>('all')

  const subjects = useMemo(() => ['all', ...Array.from(new Set(ITEMS.map((i) => i.subject)))], [])
  const shown = ITEMS.filter((i) => {
    if (subject !== 'all' && i.subject !== subject) return false
    if (state === 'reading' && !(i.progress > 0 && i.progress < 100)) return false
    if (state === 'done' && i.progress !== 100) return false
    if (state === 'new' && i.progress !== 0) return false
    const s = q.trim().toLowerCase()
    return !s || i.title.toLowerCase().includes(s) || i.teacher.toLowerCase().includes(s)
  })

  const card: React.CSSProperties = {
    background: 'var(--glass-bg)', border: '2.5px solid var(--ink)', borderRadius: '26px 12px 26px 12px',
    boxShadow: '5px 5px 0 0 var(--ink), 10px 10px 0 0 color-mix(in srgb, var(--tint) 40%, transparent)', padding: 22,
  }
  const pill = (active: boolean): React.CSSProperties => ({
    padding: '7px 14px', borderRadius: 999, border: '2px solid var(--ink)', cursor: 'pointer',
    fontSize: 12.5, fontWeight: 700, boxShadow: '2px 2px 0 0 var(--ink)',
    background: active ? 'var(--tint)' : 'var(--raised)', color: active ? 'var(--tint-fg,#fff)' : 'var(--fg)',
  })

  return (
    <div style={{ display: 'grid', gap: 18, width: '100%' }}>
      <section style={{ ...card, borderRadius: '40px 18px 40px 18px' }}>
        <div className="mono" style={{ fontSize: 10, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--fg-3)' }}>
          {shown.length} {T('ressources', 'resources', 'موارد')}
        </div>
        <h1 className="script" style={{ fontSize: 'clamp(36px,5.5vw,58px)', lineHeight: 1, margin: '6px 0 14px' }}>
          {T('Votre bibliothèque', 'Your library', 'مكتبتك')}
        </h1>
        <input className="input" value={q} onChange={(e) => setQ(e.target.value)}
          placeholder={T('Rechercher un cours ou un prof…', 'Search a lesson or teacher…', 'ابحث…')}
          style={{ padding: '13px 16px', width: '100%', maxWidth: 460 }} />
      </section>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {subjects.map((s) => (
          <button key={s} onClick={() => setSubject(s)} style={pill(subject === s)}>
            {s === 'all' ? T('Toutes matières', 'All subjects', 'كل المواد') : s}
          </button>
        ))}
        <span style={{ width: 1, background: 'var(--line-2)', margin: '0 4px' }} />
        {([['all', T('Tous', 'All', 'الكل')], ['new', T('Non commencés', 'Not started', 'لم تبدأ')],
           ['reading', T('En cours', 'In progress', 'جارية')], ['done', T('Terminés', 'Finished', 'منتهية')]] as const).map(([k, l]) => (
          <button key={k} onClick={() => setState(k as typeof state)} style={pill(state === k)}>{l}</button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 14 }}>
        {shown.map((i, n) => (
          <Link key={i.id} href={`/dashboard/sessions/${i.id}`}
            style={{ ...card, padding: 18, color: 'inherit', display: 'grid', gap: 10, borderRadius: n % 2 ? '12px 26px 12px 26px' : '26px 12px 26px 12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: '.06em', textTransform: 'uppercase', color: `var(--${i.tone})` }}>{i.subject}</span>
              <span className="mono" style={{ fontSize: 10.5, color: 'var(--fg-3)' }}>{i.files} {T('fichiers', 'files', 'ملفات')}</span>
            </div>
            <div style={{ fontWeight: 800, fontSize: 17, lineHeight: 1.25 }}>{i.title}</div>
            <div style={{ fontSize: 12.5, color: 'var(--fg-3)' }}>{i.teacher}</div>
            <div style={{ height: 10, border: '2px solid var(--ink)', borderRadius: 999, overflow: 'hidden', background: 'var(--line)' }}>
              <div style={{ height: '100%', width: `${i.progress}%`, background: i.progress === 100 ? 'var(--mint)' : `var(--${i.tone})` }} />
            </div>
            <span className="mono" style={{ fontSize: 10.5, color: 'var(--fg-3)' }}>
              {i.progress === 100 ? T('Terminé ✓', 'Finished ✓', 'منتهٍ ✓') : i.progress === 0 ? T('Non commencé', 'Not started', 'لم يبدأ') : `${i.progress}%`}
            </span>
          </Link>
        ))}
      </div>

      {shown.length === 0 && (
        <div style={{ padding: 40, border: '2.5px dashed var(--line-2)', borderRadius: 24, textAlign: 'center', color: 'var(--fg-3)' }}>
          {T('Aucun résultat.', 'Nothing matches.', 'لا نتائج.')}
        </div>
      )}
    </div>
  )
}
