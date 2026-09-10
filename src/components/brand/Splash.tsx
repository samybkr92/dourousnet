'use client'

import { useEffect, useState } from 'react'
import { Mark } from './Mark'

/**
 * The mark assembling itself, before anything else.
 *
 * IT RENDERS ON THE SERVER, and that is the whole point. It used to start
 * hidden and appear once React had hydrated, so the first thing on screen was
 * the landing page and the splash arrived on top of it a moment later — the
 * page flashed, then got covered. Starting shown puts the overlay in the very
 * first paint: the animation is the first thing you see, and the site is
 * behind it.
 *
 * The cost of that is that a visit which has already seen it would flash the
 * overlay until hydration removed it. So layout.tsx carries a blocking script
 * that reads sessionStorage and stamps `dn-seen` on <html> before the first
 * paint, and CSS hides the overlay outright when that class is present. The
 * same trick as a theme flicker guard, for the same reason.
 *
 * IT CLEARS ITSELF WITHOUT JS. The fade is a CSS animation with `forwards`
 * ending in `visibility: hidden; pointer-events: none`, so the page becomes
 * visible and usable at 5s even if this component never runs. React then
 * unmounts the node for tidiness. That is what makes it safe to absorb
 * pointer events for five seconds: nothing can trap the reader behind an
 * opaque layer, because the layer lets go on its own.
 *
 * It shows once per tab, not on every navigation, and it respects
 * prefers-reduced-motion, where it appears and leaves with none of the
 * movement.
 *
 * TIMING. 5000ms end to end. The stagger lives in the dn-splash keyframes in
 * globals.css, all of it next to each other, rather than spread across
 * setTimeouts here where it would drift out of step with the CSS.
 */
const TOTAL = 5000

export function Splash() {
  const [gone, setGone] = useState(false)

  useEffect(() => {
    let seen = false
    try {
      seen = sessionStorage.getItem('dn_splash') === '1'
    } catch {
      // Private windows throw on access. Treat it as seen: replaying the
      // splash on every navigation is the worse failure.
      seen = true
    }
    if (seen) {
      setGone(true)
      return
    }

    try { sessionStorage.setItem('dn_splash', '1') } catch {}
    const t = setTimeout(() => setGone(true), TOTAL)
    return () => clearTimeout(t)
  }, [])

  if (gone) return null

  return (
    <div aria-hidden="true" className="dn-splash">
      {/* The moving ground, in the mark's own four colours and nothing else:
          ink underneath, a conic wedge sweeping behind everything, two
          drifting fields, the site's own grid breathing, and a scatter of
          pixels. One transform animation per layer, so the whole thing
          composites instead of repainting. */}
      <div className="dn-splash-sweep" />
      <div className="dn-splash-blobs" />
      <div className="dn-splash-grid" />
      <div className="dn-splash-pix">
        {Array.from({ length: 18 }).map((_, i) => (
          <i key={i} style={{ ['--i' as string]: i }} />
        ))}
      </div>

      <div className="dn-splash-mark">
        <Mark size={104} animated />
        {/* Set letter by letter so the wordmark writes on rather than fading
            in as a block — the same idea as the mark building itself. */}
        <span className="dn-splash-word">
          {'dourous'.split('').map((ch, i) => (
            <b key={i} style={{ ['--i' as string]: i }}>{ch}</b>
          ))}
          <b className="dn-splash-stop" style={{ ['--i' as string]: 7 }}>.</b>
          {'net'.split('').map((ch, i) => (
            <b key={`n${i}`} style={{ ['--i' as string]: 8 + i }}>{ch}</b>
          ))}
        </span>
      </div>
    </div>
  )
}
