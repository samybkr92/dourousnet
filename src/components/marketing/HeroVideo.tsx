'use client'

import { useEffect, useRef } from 'react'

/**
 * Scroll-scrubbed backdrop, colourised to the chosen tint.
 *
 * Colour approach: the clip is desaturated to pure luminance, then a solid
 * tint plane is multiplied over it. hue-rotate cannot do this — it shifts every
 * hue by the same angle and preserves the gaps between them, so a multi-colour
 * clip stays multi-colour and a red tint still showed pink and green ribbons.
 * grayscale + multiply throws the original hues away entirely, so every ribbon
 * lands on exactly one colour: the one the reader picked.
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
      // The colour is fixed by the tint; scroll varies its intensity instead,
      // so the backdrop still breathes without drifting off the chosen hue.
      s.style.opacity = (0.88 + Math.sin(current * Math.PI * 2) * 0.12).toFixed(3)

      if (current !== target) frame = requestAnimationFrame(tick)
    }

    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      target = max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0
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
    <div aria-hidden="true" style={{ position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
      {/* isolate: the tint must multiply against the footage only, not against
          the page behind it. The stage as a whole then blends with the page. */}
      <div
        ref={stage}
        style={{
          position: 'absolute', inset: 0,
          isolation: 'isolate',
          mixBlendMode: 'var(--backdrop-blend, screen)' as React.CSSProperties['mixBlendMode'],
          willChange: 'opacity',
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
            // Pure luminance, so nothing of the clip's own colour survives.
            filter: 'var(--backdrop-filter, grayscale(1) contrast(1.25))',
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

      {/* The .dn grid lives on the page background, which this fixed layer
          covers, so it is redrawn above the footage. */}
      <div style={{ position: 'absolute', inset: 0, backgroundImage: 'var(--grid)' }} />

      {/* Holds text contrast over the brightest ribbons. */}
      <div
        style={{
          position: 'absolute', inset: 0,
          background: 'var(--bg)',
          opacity: 'var(--backdrop-scrim, .3)' as unknown as number,
        }}
      />
    </div>
  )
}
