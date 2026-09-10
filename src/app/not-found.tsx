'use client'

import Link from 'next/link'
import { useUi } from '@/context/UiContext'
import './marketing.css'

/**
 * 404.
 *
 * A client component so it can read the reader's language and theme from
 * UiContext; the framework's default page is English-only and unstyled, which
 * on a French-first Algerian site looked like the app had fallen over rather
 * than like a wrong address.
 */
export default function NotFound() {
  const { lang } = useUi()
  const fr = lang === 'fr'
  const ar = lang === 'ar'
  const T = (f: string, e: string, a: string) => (fr ? f : ar ? a : e)

  return (
    <div
      className="dn"
      dir={ar ? 'rtl' : 'ltr'}
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        padding: '32px 20px',
        background: 'var(--bg)',
        backgroundImage: 'var(--grid)',
        backgroundSize: 'var(--grid-size)',
      }}
    >
      <div style={{ textAlign: 'center', maxWidth: 560 }}>
        <p className="mono" style={{ fontSize: 11, letterSpacing: '.16em', textTransform: 'uppercase', color: 'var(--fg-3)', margin: 0 }}>
          {T('Erreur 404', 'Error 404', 'خطأ 404')}
        </p>

        <h1
          className="script"
          style={{ fontSize: 'clamp(64px, 16vw, 150px)', lineHeight: 1, margin: '4px 0 10px', color: 'var(--fg)' }}
        >
          404
        </h1>

        <p className="script" style={{ fontSize: 'clamp(24px, 4.4vw, 38px)', lineHeight: 1.15, margin: '0 0 14px', color: 'var(--fg)' }}>
          {T('Cette page a séché les cours.', 'This page skipped class.', 'هذه الصفحة تغيّبت عن الدرس.')}
        </p>

        <p style={{ fontSize: 15.5, lineHeight: 1.65, color: 'var(--fg-2)', margin: '0 0 28px' }}>
          {T(
            'Le lien est peut-être erroné, ou la page a été déplacée. Revenez à l’accueil ou reprenez vos cours.',
            'The link may be wrong, or the page has moved. Head back home, or pick your lessons up again.',
            'قد يكون الرابط خاطئاً أو نُقلت الصفحة. عد إلى الصفحة الرئيسية أو تابع دروسك.',
          )}
        </p>

        <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link
            href="/"
            className="btn"
            style={{ padding: '15px 30px', fontSize: 16, borderRadius: '16px 8px 16px 8px', background: 'var(--tint)', color: 'var(--tint-fg, #fff)' }}
          >
            {T('Retour à l’accueil', 'Back home', 'العودة للرئيسية')}
          </Link>
          <Link
            href="/dashboard"
            className="btn"
            style={{ padding: '15px 30px', fontSize: 16, borderRadius: '16px 8px 16px 8px', background: 'transparent', color: 'var(--fg)' }}
          >
            {T('Mes cours', 'My lessons', 'دروسي')}
          </Link>
        </div>
      </div>
    </div>
  )
}
