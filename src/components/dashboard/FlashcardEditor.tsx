'use client'

import { useEffect, useState } from 'react'
import { useUi } from '@/context/UiContext'

/**
 * Where a lesson's flashcards get written.
 *
 * The quiz reads whatever teachers author here. Without this panel no card
 * could ever exist, so the quiz screen would sit permanently empty — which is
 * how it shipped, disguised by five cards hard-coded into the page.
 *
 * Shown only to the teacher who owns the lesson. RLS enforces that too, so a
 * request forged past this UI is refused by the database rather than by the
 * absence of a button.
 */

type Card = { id: string; q: string; a: string }

export function FlashcardEditor({ courseId }: { courseId: string }) {
  const { lang } = useUi()
  const fr = lang === 'fr'
  const ar = lang === 'ar'
  const T = (f: string, e: string, a: string) => (fr ? f : ar ? a : e)

  const [cards, setCards] = useState<Card[]>([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [a, setA] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let live = true
    fetch(`/api/flashcards?courseId=${encodeURIComponent(courseId)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j) => { if (live) setCards(Array.isArray(j?.cards) ? j.cards : []) })
      .catch(() => { if (live) setError(T('Chargement impossible.', 'Could not load the cards.', 'تعذّر التحميل.')) })
      .finally(() => { if (live) setLoading(false) })
    return () => { live = false }
  }, [courseId])

  const add = async () => {
    const question = q.trim()
    const answer = a.trim()
    if (!question || !answer || busy) return
    setBusy(true)
    setError('')
    try {
      const res = await fetch('/api/flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId, question, answer }),
      })
      const json = await res.json().catch(() => null)
      if (!res.ok || !json?.card) throw new Error(json?.error ?? 'failed')
      setCards((c) => [...c, { id: json.card.id, q: json.card.question, a: json.card.answer }])
      setQ('')
      setA('')
    } catch {
      setError(T('Impossible d’ajouter la carte.', 'Could not add the card.', 'تعذّرت الإضافة.'))
    } finally {
      setBusy(false)
    }
  }

  const remove = async (id: string) => {
    const before = cards
    setCards((c) => c.filter((x) => x.id !== id))
    try {
      const res = await fetch('/api/flashcards', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      })
      // 404 means it is not there any more, which is exactly what was asked
      // for — a double click must not roll the row back into view.
      if (!res.ok && res.status !== 404) throw new Error('failed')
    } catch {
      setCards(before)
      setError(T('Suppression impossible.', 'Could not remove it.', 'تعذّر الحذف.'))
    }
  }

  const card: React.CSSProperties = {
    background: 'var(--glass-bg)', border: '2.5px solid var(--ink)', borderRadius: '26px 12px 26px 12px',
    boxShadow: '5px 5px 0 0 var(--ink), 10px 10px 0 0 color-mix(in srgb, var(--tint) 40%, transparent)',
    padding: 22, marginTop: 18,
  }

  return (
    <section style={card}>
      <div className="mono" style={{ fontSize: 10, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--fg-3)' }}>
        {T('Cartes mémo', 'Flashcards', 'بطاقات')}
      </div>
      <h2 className="script" style={{ fontSize: 28, margin: '6px 0 4px' }}>
        {T('Ce que vos élèves réviseront', 'What your students will revise', 'ما سيراجعه طلابك')}
      </h2>
      <p style={{ color: 'var(--fg-2)', fontSize: 14, margin: '0 0 16px' }}>
        {loading
          ? T('Chargement…', 'Loading…', 'جارٍ التحميل…')
          : T(
              `${cards.length} carte${cards.length === 1 ? '' : 's'} pour ce cours. Elles apparaissent dans le quiz de vos élèves.`,
              `${cards.length} card${cards.length === 1 ? '' : 's'} on this lesson. They show up in your students' quiz.`,
              `${cards.length} بطاقة لهذا الدرس.`,
            )}
      </p>

      {error && (
        <p role="alert" style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 700, color: 'var(--coral)' }}>{error}</p>
      )}

      <div style={{ display: 'grid', gap: 10, marginBottom: 16 }}>
        {cards.map((c) => (
          <div key={c.id} style={{
            display: 'flex', alignItems: 'flex-start', gap: 12, padding: '12px 14px',
            border: '2px solid var(--ink)', borderRadius: 14, background: 'var(--raised)',
          }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 800, fontSize: 14.5, lineHeight: 1.35 }}>{c.q}</div>
              <div style={{ fontSize: 13.5, color: 'var(--fg-2)', marginTop: 4 }}>{c.a}</div>
            </div>
            <button
              onClick={() => remove(c.id)}
              aria-label={T('Supprimer la carte', 'Delete card', 'حذف البطاقة')}
              style={{
                flexShrink: 0, padding: '6px 12px', border: '2px solid var(--ink)', borderRadius: 10,
                background: 'var(--glass-bg)', color: 'var(--fg)', cursor: 'pointer', fontWeight: 700, fontSize: 12.5,
              }}
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gap: 10 }}>
        <label style={{ display: 'grid', gap: 5 }}>
          <span className="mono" style={{ fontSize: 10, color: 'var(--fg-3)' }}>{T('Question', 'Question', 'السؤال')}</span>
          <input className="input" value={q} onChange={(e) => setQ(e.target.value)} maxLength={500}
            placeholder={T('Qu’est-ce qu’une limite ?', 'What is a limit?', 'ما هي النهاية؟')} />
        </label>
        <label style={{ display: 'grid', gap: 5 }}>
          <span className="mono" style={{ fontSize: 10, color: 'var(--fg-3)' }}>{T('Réponse', 'Answer', 'الجواب')}</span>
          <input className="input" value={a} onChange={(e) => setA(e.target.value)} maxLength={800}
            placeholder={T('La valeur dont f(x) s’approche…', 'The value f(x) approaches…', 'القيمة التي تقترب منها…')} />
        </label>
        <div>
          <button onClick={add} disabled={busy || !q.trim() || !a.trim()} className="btn"
            style={{
              padding: '11px 22px', fontSize: 14, borderRadius: 12,
              background: 'var(--tint)', color: 'var(--tint-fg,#fff)',
              opacity: busy || !q.trim() || !a.trim() ? 0.55 : 1,
              cursor: busy || !q.trim() || !a.trim() ? 'not-allowed' : 'pointer',
            }}>
            {busy ? T('Ajout…', 'Adding…', 'جارٍ…') : T('Ajouter la carte', 'Add card', 'أضف البطاقة')}
          </button>
        </div>
      </div>
    </section>
  )
}
