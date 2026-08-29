'use client'

import { useEffect, useRef } from 'react'

/**
 * Tinted backdrop for the hero.
 *
 * Playback: the clip plays normally and loops. It used to be scrubbed by
 * scroll, seeking the playhead on every frame — seeking is expensive and made
 * the whole page stutter. Scroll now drives only a transform, which the
 * compositor handles for free, so the motion stays tied to the page without
 * costing frames.
 *
 * Colour: the tint is a solid plane blended against the footage inside an
 * isolated group, so it colours the ribbons and not the page.
 *   dark  — footage is white-on-black, tint multiplies onto the ribbons, and
 *           the group screens on so the black field drops out.
 *   pale  — footage is inverted to dark-on-white, tint lightens (white always
 *           wins against a tint, dark ribbons take it), and the group
 *           multiplies so the white field drops out.
 * screen was used on the pale grounds before, which lifted the near-white field
 * toward the tint and flooded the page with colour.
 */
export function HeroVideo() {
  const video = useRef<HTMLVideoElement>(null)
  const stage = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const v = video.current
    const s = stage.current
    if (!v || !s) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      v.pause()
      return
    }

    v.play().catch(() => {})

    // Pause off-screen: a background video that keeps decoding in a hidden tab
    // burns battery for nothing.
    const onVisibility = () => {
      if (document.hidden) v.pause()
      else v.play().catch(() => {})
    }
    document.addEventListener('visibilitychange', onVisibility)

    let frame = 0
    const draw = () => {
      frame = 0
      const r = s.getBoundingClientRect()
      const travel = r.height + window.innerHeight
      const p = travel > 0 ? Math.max(0, Math.min(1, 1 - r.bottom / travel)) : 0
      // Transform only — no layout, no seek.
      s.style.transform = `translate3d(0, ${(p * 40).toFixed(1)}px, 0) scale(1.08)`
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(draw)
    }

    draw()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div aria-hidden="true" style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
      <div
        ref={stage}
        style={{
          position: 'absolute', inset: 0,
          background: 'var(--bg)',
          isolation: 'isolate',
          willChange: 'transform',
        }}
      >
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
            autoPlay
            muted
            loop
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

      <div style={{ position: 'absolute', inset: 0, backgroundImage: 'var(--grid)' }} />
    </div>
  )
}
