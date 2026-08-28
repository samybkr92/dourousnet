'use client'

import { useEffect, useRef } from 'react'

/**
 * Scroll-scrubbed neon backdrop (Seedance, public/video/neon.mp4).
 *
 * The clip is not looped on a timer — scroll position drives its playhead, so
 * the ribbons morph as the page moves and never repeat on their own. Hue and
 * saturation drift with the same progress value, so the colour of the page
 * shifts continuously from top to bottom.
 *
 * Decorative: fixed behind everything, muted, and skipped entirely under
 * reduced motion, where it holds a single still frame instead.
 */
export function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null)
  const wrap = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const v = ref.current
    const w = wrap.current
    if (!v || !w) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    let target = 0
    let current = 0

    const onMeta = () => {
      v.pause()
      if (reduced) {
        // A single representative frame, no motion.
        try { v.currentTime = v.duration * 0.35 } catch {}
      }
    }
    v.addEventListener('loadedmetadata', onMeta)

    if (reduced) return () => v.removeEventListener('loadedmetadata', onMeta)

    const tick = () => {
      frame = 0
      // Ease toward the target so a fast flick does not make the video stutter
      // through every intermediate frame.
      current += (target - current) * 0.28
      if (v.readyState >= 2 && Number.isFinite(v.duration)) {
        const t = current * v.duration
        if (Math.abs(v.currentTime - t) > 0.02) {
          try { v.currentTime = t } catch {}
        }
      }
      // Colour drifts across the whole scroll, so the page never sits on one hue.
      w.style.filter = `hue-rotate(${(current * 300).toFixed(1)}deg) saturate(${(1.1 + current * 0.5).toFixed(2)})`
      if (Math.abs(target - current) > 0.002) frame = requestAnimationFrame(tick)
      else current = target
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
    <div
      ref={wrap}
      aria-hidden="true"
      style={{
        position: 'fixed', inset: 0, overflow: 'hidden',
        pointerEvents: 'none', zIndex: 0,
        willChange: 'filter',
      }}
    >
      <video
        ref={ref}
        src="/video/neon.mp4"
        muted
        playsInline
        preload="auto"
        style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.42 }}
      />
      {/* Keeps text legible over the brightest ribbons. */}
      <div style={{ position: 'absolute', inset: 0, background: 'var(--bg)', opacity: 0.55 }} />
    </div>
  )
}
