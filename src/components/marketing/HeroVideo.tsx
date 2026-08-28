'use client'

import { useEffect, useRef } from 'react'

/**
 * Ambient hero backdrop (Seedance 1.5 Pro, public/video/hero.mp4).
 *
 * Decorative only: muted, looping, and behind a scrim so the headline keeps
 * its contrast on all three themes. Paused entirely under reduced motion and
 * whenever the tab is hidden, so it never burns battery off-screen.
 */
export function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const v = ref.current
    if (!v) return

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      v.pause()
      return
    }
    // A background video that keeps decoding in a hidden tab is pure waste.
    const onVisibility = () => {
      if (document.hidden) v.pause()
      else v.play().catch(() => {})
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  return (
    <div aria-hidden="true" style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
      <video
        ref={ref}
        src="/video/hero.mp4"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.22, filter: 'saturate(.4) contrast(1.15)' }}
      />
      {/* Scrim: the footage is warm and bright, the headline sits on top. */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'radial-gradient(72% 62% at 50% 40%, transparent, var(--bg) 88%)',
      }} />
      <div style={{ position: 'absolute', inset: 0, background: 'var(--bg)', opacity: 0.42 }} />
    </div>
  )
}
