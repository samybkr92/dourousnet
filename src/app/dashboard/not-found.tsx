'use client'

import Link from 'next/link'
import { useUi } from '@/context/UiContext'

/**
 * Not-found boundary for the signed-in area.
 *
 * The root not-found sits above this segment's loading.tsx, so a notFound()
 * thrown by a dashboard page had no boundary below the Suspense that the
 * skeleton opens: the stream never resolved and the page hung on the skeleton
 * for ever. A boundary inside the segment resolves it, and has the added
 * benefit of keeping the reader inside the app shell — nav and all — instead
 * of dropping them onto a full-page error.
 */
export default function DashboardNotFound() {
  const { lang } = useUi()
  const fr = lang === 'fr'
  const ar = lang === 'ar'
  const T = (f: string, e: string, a: string) => (fr ? f : ar ? a : e)

  return (
    <div style={{ display: 'grid', placeItems: 'center', padding: '4rem 1.5rem', textAlign: 'center' }}>
      <div style={{ maxWidth: 460 }}>
        <p className="mono" style={{ fontSize: 10.5, letterSpacing: '.16em', textTransform: 'uppercase', color: 'var(--text-3)', margin: 0 }}>
          {T('Introuvable', 'Not found', 'غير موجود')}
        </p>
        <h1 className="script" style={{ fontSize: 'clamp(30px, 5vw, 44px)', lineHeight: 1.1, margin: '8px 0 12px', color: 'var(--text)' }}>
          {T('Ce cours n’existe pas.', 'That lesson does not exist.', 'هذا الدرس غير موجود.')}
        </h1>
        <p style={{ fontSize: 14.5, lineHeight: 1.6, color: 'var(--text-3)', margin: '0 0 24px' }}>
          {T(
            'Il a peut-être été supprimé, ou le lien est erroné.',
            'It may have been removed, or the link is wrong.',
            'ربما حُذف أو أن الرابط خاطئ.',
          )}
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/dashboard/library" className="btn btn-primary btn-sm">
            {T('Voir la bibliothèque', 'Open the library', 'افتح المكتبة')}
          </Link>
          <Link href="/dashboard" className="btn btn-outline btn-sm">
            {T('Tableau de bord', 'Dashboard', 'اللوحة')}
          </Link>
        </div>
      </div>
    </div>
  )
}
