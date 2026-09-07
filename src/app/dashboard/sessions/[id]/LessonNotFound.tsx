'use client'

import Link from 'next/link'
import { useUi } from '@/context/UiContext'

/**
 * Shown when a lesson id matches nothing.
 *
 * Rendered in place rather than via notFound(). This segment has a loading.tsx,
 * and a notFound thrown inside the Suspense its skeleton opens never resolved —
 * the page hung on the skeleton for ever, with the boundary at the root and
 * again inside /dashboard. Returning a component is boring and it works, which
 * is the trade worth making.
 */
export function LessonNotFound() {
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
