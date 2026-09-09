'use client'

import { useEffect, useState } from 'react'
import { Mark } from './Mark'

/**
 * The mark, once, while the first screen arrives.
 *
 * Three rules it has to obey, or a splash is worse than none:
 *
 *   It never blocks. The page renders underneath from the first frame; this is
 *   an overlay that removes itself, not a gate the reader waits behind.
 *   It shows once per tab, not on every navigation — sessionStorage, so a
 *   reload during a session does not replay it.
 *   It respects prefers-reduced-motion, where it appears and leaves without
 *   the scale and the fade.
 */
export function Splash() {
  const [state, setState] = useState<'hidden' | 'shown' | 'leaving'>('hidden')

  useEffect(() => {
    let seen = false
    try {
      seen = sessionStorage.getItem('dn_splash') === '1'
    } catch {
      // Private windows throw on access. Treat it as seen: showing the splash
      // on every navigation is the worse failure.
      seen = true
    }
    if (seen) return

    try { sessionStorage.setItem('dn_splash', '1') } catch {}
    setState('shown')

    const leave = setTimeout(() => setState('leaving'), 900)
    const gone = setTimeout(() => setState('hidden'), 1450)
    return () => { clearTimeout(leave); clearTimeout(gone) }
  }, [])

  if (state === 'hidden') return null

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'grid',
        placeItems: 'center',
        background: '#0E1117',
        opacity: state === 'leaving' ? 0 : 1,
        transition: 'opacity .5s ease',
        pointerEvents: 'none',
      }}
    >
      <div className="dn-splash-mark" style={{ display: 'grid', placeItems: 'center', gap: 18 }}>
        <Mark size={92} />
        <span
          style={{
            fontFamily: "'Caveat','Shantell Sans',cursive",
            fontSize: 30,
            lineHeight: 1,
            color: '#F3F1EA',
          }}
        >
          dourous<span style={{ color: '#FF2E88' }}>.</span>net
        </span>
      </div>
    </div>
  )
}
