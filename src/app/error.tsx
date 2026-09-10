'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { useUi } from '@/context/UiContext'
import './marketing.css'

/**
 * Runtime error boundary for the whole app.
 *
 * Without one, a thrown render shows the framework's default screen — in
 * development a stack trace, in production a bare "Application error" with no
 * way back. Neither tells a student anything useful, and the stack is not
 * something to put in front of a visitor.
 *
 * The message itself is deliberately not shown: it can carry table names,
 * column names or query fragments. It goes to the console for whoever is
 * debugging, and the reader gets a way out.
 */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { lang } = useUi()
  const fr = lang === 'fr'
  const ar = lang === 'ar'
  const T = (f: string, e: string, a: string) => (fr ? f : ar ? a : e)

  useEffect(() => {
    console.error('Unhandled error:', error)
  }, [error])

  return (
    <div
      className="dn"
      dir={ar ? 'rtl' : 'ltr'}
      style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: '32px 20px', background: 'var(--bg)', backgroundImage: 'var(--grid)', backgroundSize: 'var(--grid-size)' }}
    >
      <div style={{ textAlign: 'center', maxWidth: 560 }}>
        <p className="mono" style={{ fontSize: 11, letterSpacing: '.16em', textTransform: 'uppercase', color: 'var(--fg-3)', margin: 0 }}>
          {T('Erreur', 'Error', 'خطأ')}
        </p>

        <h1 className="script" style={{ fontSize: 'clamp(34px, 6vw, 56px)', lineHeight: 1.1, margin: '8px 0 14px', color: 'var(--fg)' }}>
          {T('Quelque chose a lâché.', 'Something gave way.', 'حدث خلل ما.')}
        </h1>

        <p style={{ fontSize: 15.5, lineHeight: 1.65, color: 'var(--fg-2)', margin: '0 0 10px' }}>
          {T(
            'Ce n’est pas de votre faute. Réessayez — si cela recommence, revenez à l’accueil.',
            'This one is not on you. Try again — if it keeps happening, head back home.',
            'ليس هذا خطأك. حاول مرة أخرى، وإن تكرر فعد إلى الصفحة الرئيسية.',
          )}
        </p>

        {/* An identifier the reader can quote, without exposing what broke. */}
        {error.digest && (
          <p className="mono" style={{ fontSize: 11, color: 'var(--fg-3)', margin: '0 0 26px' }}>
            {T('Référence', 'Reference', 'المرجع')}: {error.digest}
          </p>
        )}

        <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={reset}
            className="btn"
            style={{ padding: '15px 30px', fontSize: 16, borderRadius: '16px 8px 16px 8px', background: 'var(--tint)', color: 'var(--tint-fg, #fff)', cursor: 'pointer' }}
          >
            {T('Réessayer', 'Try again', 'أعد المحاولة')}
          </button>
          <Link
            href="/"
            className="btn"
            style={{ padding: '15px 30px', fontSize: 16, borderRadius: '16px 8px 16px 8px', background: 'transparent', color: 'var(--fg)' }}
          >
            {T('Retour à l’accueil', 'Back home', 'العودة للرئيسية')}
          </Link>
        </div>
      </div>
    </div>
  )
}
