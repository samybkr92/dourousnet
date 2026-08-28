'use client'

import { useEffect, useRef } from 'react'

/**
 * Scroll-scrubbed backdrop for the hero, tinted to the chosen colour.
 *
 * Compositing, and why it is nested the way it is:
 *   - The stage paints the page ground itself. A mix-blend-mode only reaches a
 *     backdrop inside its own stacking context, and the wrapper forms one, so
 *     blending against the page from here is impossible — the stage has to
 *     supply the ground.
 *   - The group inside is isolated so the solid tint multiplies against the
 *     footage alone. Laying the tint over the stage instead stained the whole
 *     background, which is what turned the grey theme brown.
 *   - The group then blends as a whole against the ground: screen on dark
 *     grounds so the clip's black drops out, multiply on light grounds with the
 *     footage inverted so the pale field drops out instead.
 *
 * Motion: scroll drives the playhead rather than a timer, so the ribbons morph
 * with the page instead of looping. Under reduced motion it holds one frame.
 */
export function HeroVideo() {
  const video = useRef<HTMLVideoElement>(null)
  const stage = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const v = video.current
    const s = stage.current
    if (!v || !s) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    let target = 0
    let current = 0

    const onMeta = () => {
      v.pause()
      if (reduced) {
        try { v.currentTime = v.duration * 0.35 } catch {}
      }
    }
    v.addEventListener('loadedmetadata', onMeta)
    if (reduced) return () => v.removeEventListener('loadedmetadata', onMeta)

    const tick = () => {
      frame = 0
      current += (target - current) * 0.28
      if (Math.abs(target - current) <= 0.002) current = target

      if (v.readyState >= 2 && Number.isFinite(v.duration)) {
        const t = current * v.duration
        if (Math.abs(v.currentTime - t) > 0.02) {
          try { v.currentTime = t } catch {}
        }
      }
      if (current !== target) frame = requestAnimationFrame(tick)
    }

    const onScroll = () => {
      const r = s.getBoundingClientRect()
      const travel = r.height + window.innerHeight
      // Progress of the hero past the viewport, so the clip advances as the
      // section scrolls rather than tracking the whole document.
      const p = travel > 0 ? 1 - (r.bottom / travel) : 0
      target = Math.max(0, Math.min(1, p))
      if (!frame) frame = requestAnimationFrame(tick)
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      v.removeEventListener('loadedmetadata', onMeta)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div aria-hidden="true" style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
      <div ref={stage} style={{ position: 'absolute', inset: 0, background: 'var(--bg)', isolation: 'isolate' }}>
        <div
          style={{
            position: 'absolute', inset: 0,
            isolation: 'isolate',
            mixBlendMode: 'var(--backdrop-group-blend, screen)' as React.CSSProperties['mixBlendMode'],
            opacity: 'var(--backdrop-strength, .7)' as unknown as number,
          }}
        >
          <video
            ref={video}
            src="/video/neon.mp4"
            muted
            playsInline
            preload="auto"
            style={{
              width: '100%', height: '100%', objectFit: 'cover',
              filter: 'var(--backdrop-filter, grayscale(1) contrast(1.35))',
            }}
          />
          <div
            style={{
              position: 'absolute', inset: 0,
              background: 'var(--tint)',
              mixBlendMode: 'var(--backdrop-tint-blend, multiply)' as React.CSSProperties['mixBlendMode'],
            }}
          />
        </div>
      </div>

      {/* The .dn grid sits on the page background, which this layer covers. */}
      <div style={{ position: 'absolute', inset: 0, backgroundImage: 'var(--grid)' }} />
    </div>
  )
}
