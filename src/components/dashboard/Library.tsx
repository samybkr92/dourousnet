'use client'
import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useUi } from '@/context/UiContext'

/**
 * Library, from the mockup's `isLibrary` screen: every lesson, filterable.
 *
 * The screen used to render a fixed array of invented lessons taught by people
 * who do not exist. It is fed real rows now — see LibraryServer, which fetches
 * the lessons, their teachers and the reader's own progress.
 */
export type Item = {
  id: string; title: string; subject: string; teacher: string
  files: number; progress: number; tone: string
  /** Teachers only: how many students have opened this lesson. */
  views?: number
}

/**
 * A teacher does not have a library of other people's lessons to work
 * through — they have their own material, and what they need to know about
 * it is who is reading it. Same screen, two readings: progress for a
 * student, reach for a teacher.
 */
export function Library({ items, isTeacher = false }: { items: Item[]; isTeacher?: boolean }) {
  const { lang } = useUi()
  const fr = lang === 'fr'
  const ar = lang === 'ar'
  const T = (f: string, e: string, a: string) => (fr ? f : ar ? a : e)

  const [q, setQ] = useState('')
  const [subject, setSubject] = useState('all')
  const [state, setState] = useState<'all' | 'reading' | 'done' | 'new'>('all')

  const subjects = useMemo(() => ['all', ...Array.from(new Set(items.map((i) => i.subject)))], [items])
  const shown = items.filter((i) => {
    if (subject !== 'all' && i.subject !== subject) return false
    if (state === 'reading' && !(i.progress > 0 && i.progress < 100)) return false
    if (state === 'done' && i.progress !== 100) return false
    if (state === 'new' && i.progress !== 0) return false
    const s = q.trim().toLowerCase()
    return !s || i.title.toLowerCase().includes(s) || i.teacher.toLowerCase().includes(s)
  })

  const card: React.CSSProperties = {
    background: 'var(--glass-bg)', border: '2.5px solid var(--ink)', borderRadius: '26px 12px 26px 12px',
    boxShadow: 'var(--sh-accent)', padding: 22,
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
          {isTeacher
            ? T('Vos cours', 'Your lessons', 'دروسك')
            : T('Votre bibliothèque', 'Your library', 'مكتبتك')}
        </h1>
        <input className="input" value={q} onChange={(e) => setQ(e.target.value)}
          placeholder={isTeacher
            ? T('Rechercher dans vos cours…', 'Search your lessons…', 'ابحث في دروسك…')
            : T('Rechercher un cours ou un prof…', 'Search a lesson or teacher…', 'ابحث…')}
          style={{ padding: '13px 16px', width: '100%', maxWidth: 460 }} />
      </section>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {subjects.map((s) => (
          <button key={s} onClick={() => setSubject(s)} style={pill(subject === s)}>
            {s === 'all' ? T('Toutes matières', 'All subjects', 'كل المواد') : s}
          </button>
        ))}
        {/* Progress is the reader's own; a teacher has none to filter by. */}
        {!isTeacher && <>
          <span style={{ width: 1, background: 'var(--line-2)', margin: '0 4px' }} />
          {([['all', T('Tous', 'All', 'الكل')], ['new', T('Non commencés', 'Not started', 'لم تبدأ')],
             ['reading', T('En cours', 'In progress', 'جارية')], ['done', T('Terminés', 'Finished', 'منتهية')]] as const).map(([k, l]) => (
            <button key={k} onClick={() => setState(k as typeof state)} style={pill(state === k)}>{l}</button>
          ))}
        </>}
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
            {isTeacher ? (
              <span className="mono" style={{ fontSize: 11, color: 'var(--fg-3)' }}>
                {(i.views ?? 0) === 0
                  ? T('Personne ne l’a encore ouvert', 'Nobody has opened it yet', 'لم يفتحه أحد بعد')
                  : `${i.views} ${T('élève(s) l’ont ouvert', 'student(s) opened it', 'طالب فتحه')}`}
              </span>
            ) : (<>
              <div style={{ height: 10, border: '2px solid var(--ink)', borderRadius: 999, overflow: 'hidden', background: 'var(--line)' }}>
                <div style={{ height: '100%', width: `${i.progress}%`, background: i.progress === 100 ? 'var(--mint)' : `var(--${i.tone})` }} />
              </div>
              <span className="mono" style={{ fontSize: 10.5, color: 'var(--fg-3)' }}>
                {i.progress === 100 ? T('Terminé ✓', 'Finished ✓', 'منتهٍ ✓') : i.progress === 0 ? T('Non commencé', 'Not started', 'لم يبدأ') : `${i.progress}%`}
              </span>
            </>)}
          </Link>
        ))}
      </div>

      {shown.length === 0 && (
        <div style={{ padding: 40, border: '2.5px dashed var(--line-2)', borderRadius: 24, textAlign: 'center', color: 'var(--fg-3)' }}>
          {items.length === 0
            ? isTeacher
              ? T(
                  'Vous n’avez encore rien publié. Votre premier cours apparaîtra ici.',
                  'You have not published anything yet. Your first lesson will appear here.',
                  'لم تنشر شيئاً بعد. سيظهر أول درس لك هنا.',
                )
              : T(
                  'Aucun cours publié pour l’instant. Dès qu’un enseignant en publie un, il apparaîtra ici.',
                  'No lessons published yet. As soon as a teacher posts one, it shows up here.',
                  'لا دروس منشورة بعد. سيظهر الدرس هنا فور نشره.',
                )
            : T('Aucun résultat.', 'Nothing matches.', 'لا نتائج.')}
        </div>
      )}
    </div>
  )
}
