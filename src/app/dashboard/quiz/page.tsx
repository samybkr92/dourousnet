'use client'
import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useUi } from '@/context/UiContext'

/**
 * Flashcard quiz, from the mockup's `isQuiz` screen.
 *
 * The mockup shows one card flipping between question and answer, a progress
 * indicator and a result state. Self-graded: the student flips, then marks
 * whether they knew it, which is what drives the mastery figure.
 */
type Card = { q: string; a: string; subject: string }

const DECK: Card[] = [
  { subject: 'Mathématiques', q: 'Qu’est-ce qu’une discontinuité éliminable ?', a: 'La limite existe mais f(a) diffère (ou n’est pas définie).' },
  { subject: 'Mathématiques', q: 'Définition de la dérivée en un point a ?', a: 'lim (h→0) [f(a+h) − f(a)] / h, si cette limite existe.' },
  { subject: 'Mathématiques', q: 'Théorème des valeurs intermédiaires ?', a: 'Si f est continue sur [a,b], elle atteint toute valeur entre f(a) et f(b).' },
  { subject: 'Physique-Chimie', q: 'Relation entre longueur d’onde, célérité et fréquence ?', a: 'λ = v / f' },
  { subject: 'Physique-Chimie', q: 'Qu’est-ce qu’un nœud dans une onde stationnaire ?', a: 'Un point d’amplitude nulle, immobile.' },
]

export default function QuizPage() {
  const { lang } = useUi()
  const fr = lang === 'fr'
  const ar = lang === 'ar'
  const T = (f: string, e: string, a: string) => (fr ? f : ar ? a : e)

  const [i, setI] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [known, setKnown] = useState<boolean[]>([])
  const done = i >= DECK.length

  const score = known.filter(Boolean).length
  const pct = known.length ? Math.round((score / known.length) * 100) : 0
  const card = DECK[i]

  const answer = (ok: boolean) => {
    setKnown((k) => [...k, ok])
    setFlipped(false)
    setI((n) => n + 1)
  }
  const restart = () => { setI(0); setFlipped(false); setKnown([]) }

  const shell: React.CSSProperties = {
    background: 'var(--glass-bg)', border: '2.5px solid var(--ink)', borderRadius: '26px 12px 26px 12px',
    boxShadow: '5px 5px 0 0 var(--ink), 10px 10px 0 0 color-mix(in srgb, var(--tint) 40%, transparent)', padding: 24,
  }

  const verdict = useMemo(() => {
    if (pct >= 80) return { t: T('Excellent !', 'Excellent!', 'ممتاز!'), c: 'mint' }
    if (pct >= 50) return { t: T('Pas mal — relisez les ratées.', 'Not bad — revisit the misses.', 'لا بأس.'), c: 'amber' }
    return { t: T('À retravailler.', 'Needs another pass.', 'يحتاج مراجعة.'), c: 'coral' }
  }, [pct, lang])

  return (
    <div style={{ display: 'grid', gap: 18, width: '100%', maxWidth: 780, margin: '0 auto' }}>
      <section style={{ ...shell, borderRadius: '40px 18px 40px 18px', textAlign: 'center' }}>
        <div className="mono" style={{ fontSize: 10, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--fg-3)' }}>
          {T('Cartes mémo', 'Flashcards', 'بطاقات')}
        </div>
        <h1 className="script" style={{ fontSize: 'clamp(34px,5vw,52px)', lineHeight: 1, margin: '6px 0 4px' }}>
          {done ? T('Terminé !', 'Done!', 'انتهى!') : card.subject}
        </h1>
        {!done && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'center', marginTop: 12 }}>
            <div style={{ flex: 1, maxWidth: 320, height: 12, border: '2.5px solid var(--ink)', borderRadius: 999, overflow: 'hidden', background: 'var(--line)' }}>
              <div style={{ height: '100%', width: `${(i / DECK.length) * 100}%`, background: 'var(--tint)', transition: 'width .3s' }} />
            </div>
            <span className="mono" style={{ fontSize: 12, color: 'var(--fg-3)' }}>{i + 1}/{DECK.length}</span>
          </div>
        )}
      </section>

      {!done && (
        <>
          <div style={{ perspective: 1200 }}>
            <button
              onClick={() => setFlipped((f) => !f)}
              aria-label={flipped ? T('Voir la question', 'Show question', 'اعرض السؤال') : T('Voir la réponse', 'Show answer', 'اعرض الجواب')}
              style={{ width: '100%', height: 260, position: 'relative', transformStyle: 'preserve-3d', transform: `rotateY(${flipped ? 180 : 0}deg)`, transition: 'transform .55s cubic-bezier(.6,0,.3,1)', background: 'none', border: 'none', padding: 0, cursor: 'pointer', font: 'inherit' }}
            >
              <span style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', border: '2.5px solid var(--ink)', borderRadius: 22, background: 'var(--surface)', boxShadow: '6px 6px 0 0 var(--ink)', display: 'grid', placeItems: 'center', padding: 28, textAlign: 'center' }}>
                <span>
                  <span className="mono" style={{ display: 'block', fontSize: 10, color: 'var(--fg-3)', marginBottom: 12 }}>{T('QUESTION', 'QUESTION', 'سؤال')}</span>
                  <span style={{ fontSize: 22, fontWeight: 800, lineHeight: 1.35 }}>{card.q}</span>
                  <span style={{ display: 'block', marginTop: 16, fontSize: 12.5, color: 'var(--fg-3)' }}>{T('Cliquez pour retourner', 'Click to flip', 'اضغط للقلب')}</span>
                </span>
              </span>
              <span style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', border: '2.5px solid var(--ink)', borderRadius: 22, background: 'var(--mint)', color: '#06150F', boxShadow: '6px 6px 0 0 var(--ink)', display: 'grid', placeItems: 'center', padding: 28, textAlign: 'center' }}>
                <span>
                  <span className="mono" style={{ display: 'block', fontSize: 10, opacity: .7, marginBottom: 12 }}>{T('RÉPONSE', 'ANSWER', 'جواب')}</span>
                  <span style={{ fontSize: 21, fontWeight: 800, lineHeight: 1.35 }}>{card.a}</span>
                </span>
              </span>
            </button>
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn btn-danger" onClick={() => answer(false)} disabled={!flipped} style={{ padding: '13px 26px' }}>
              {T('À revoir', 'Missed it', 'لم أعرف')}
            </button>
            <button className="btn btn-success" onClick={() => answer(true)} disabled={!flipped} style={{ padding: '13px 26px' }}>
              {T('Je savais', 'I knew it', 'عرفتها')}
            </button>
          </div>
          {!flipped && (
            <p style={{ textAlign: 'center', color: 'var(--fg-3)', fontSize: 13, margin: 0 }}>
              {T('Retournez la carte avant de vous noter.', 'Flip the card before grading yourself.', 'اقلب البطاقة أولاً.')}
            </p>
          )}
        </>
      )}

      {done && (
        <section style={{ ...shell, textAlign: 'center' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 72, lineHeight: 1, color: `var(--${verdict.c})` }}>{pct}%</div>
          <p style={{ fontSize: 18, fontWeight: 800, margin: '4px 0 6px' }}>{verdict.t}</p>
          <p style={{ color: 'var(--fg-2)', margin: '0 0 20px' }}>
            {score}/{DECK.length} {T('cartes sues', 'cards known', 'بطاقات معروفة')} · +{score * 10} XP
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={restart} style={{ padding: '13px 26px' }}>{T('Recommencer', 'Try again', 'أعد')}</button>
            <Link href="/dashboard" className="btn btn-outline" style={{ padding: '13px 26px' }}>{T('Tableau de bord', 'Dashboard', 'اللوحة')}</Link>
          </div>
        </section>
      )}
    </div>
  )
}
