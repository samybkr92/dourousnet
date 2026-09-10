'use client'

import { useEffect, useState } from 'react'
import { Mark } from './Mark'

/**
 * The mark assembling itself, once, while the first screen arrives.
 *
 * Three rules it has to obey, or a splash is worse than none:
 *
 *   It never blocks. The page renders underneath from the first frame; this is
 *   an overlay that removes itself, not a gate the reader waits behind. That
 *   is what lets it run for three seconds without costing anybody three
 *   seconds — pointer-events are off and the content is already there.
 *   It shows once per tab, not on every navigation — sessionStorage, so a
 *   reload during a session does not replay it.
 *   It respects prefers-reduced-motion, where it appears and leaves with none
 *   of the movement.
 *
 * TIMING. 3000ms end to end: the background starts immediately, the mark
 * builds between 150ms and 1500ms (plate, highlighter, bowl, stem, stop), the
 * wordmark writes on after it, everything holds, and the overlay fades over
 * the last 600ms. The stagger lives in the dn-splash keyframes in globals.css
 * — all of it in one place, rather than spread across setTimeouts here where
 * it would drift out of step with the CSS.
 */
const TOTAL = 3000
const FADE = 600

/**
 * Whether this page load shows the splash, decided once.
 *
 * It cannot be read back off sessionStorage on every mount. React mounts
 * effects twice in development: the first pass wrote the key and its cleanup
 * cleared the timers, then the second pass read the key it had just written,
 * bailed out early, and left the overlay pinned on screen with nothing
 * scheduled to remove it. The decision is made once and cached here; the
 * timers are then set up by whichever mount is the live one.
 */
let decision: 'show' | 'skip' | null = null

/**
 * When the run began, so the schedule survives a remount.
 *
 * Anchoring matters because of the same double mount: the first pass showed
 * the overlay and scheduled the timers, the cleanup cleared them, and the
 * second pass scheduled a fresh 3000ms — so the splash stayed up for 4000ms
 * in development, measured. The timers are now derived from how much of the
 * three seconds is actually left, which makes any number of mounts add up to
 * one run of exactly TOTAL.
 */
let startedAt = 0

export function Splash() {
  const [state, setState] = useState<'hidden' | 'shown' | 'leaving'>('hidden')

  useEffect(() => {
    if (decision === null) {
      let seen = false
      try {
        seen = sessionStorage.getItem('dn_splash') === '1'
      } catch {
        // Private windows throw on access. Treat it as seen: showing the
        // splash on every navigation is the worse failure.
        seen = true
      }
      decision = seen ? 'skip' : 'show'
      if (decision === 'show') {
        try { sessionStorage.setItem('dn_splash', '1') } catch {}
        startedAt = Date.now()
      }
    }
    if (decision === 'skip') return

    const elapsed = Date.now() - startedAt
    if (elapsed >= TOTAL) return

    setState(elapsed >= TOTAL - FADE ? 'leaving' : 'shown')
    const leave = setTimeout(() => setState('leaving'), Math.max(0, TOTAL - FADE - elapsed))
    const gone = setTimeout(() => setState('hidden'), TOTAL - elapsed)
    return () => { clearTimeout(leave); clearTimeout(gone) }
  }, [])

  if (state === 'hidden') return null

  return (
    <div
      aria-hidden="true"
      className="dn-splash"
      style={{
        opacity: state === 'leaving' ? 0 : 1,
        transition: `opacity ${FADE}ms ease`,
      }}
    >
      {/* The moving ground, in the mark's own four colours and nothing else:
          ink underneath, then a sweep, two drifting fields, a grid that
          breathes, and a scatter of pixels in amber, pink and paper. Each
          layer is one element with one transform animation, so the whole
          thing composites on the GPU instead of repainting. */}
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
