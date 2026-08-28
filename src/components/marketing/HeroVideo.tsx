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

/** Hue angle (0-360) of a #rrggbb colour. */
function hueOf(hex: string): number {
  const h = hex.replace('#', '')
  if (h.length < 6) return 0
  const r = parseInt(h.slice(0, 2), 16) / 255
  const g = parseInt(h.slice(2, 4), 16) / 255
  const b = parseInt(h.slice(4, 6), 16) / 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min
  if (d === 0) return 0
  let deg: number
  if (max === r) deg = ((g - b) / d) % 6
  else if (max === g) deg = (b - r) / d + 2
  else deg = (r - g) / d + 4
  return (deg * 60 + 360) % 360
}

/** The clip's own dominant hue, measured off the source footage (cyan-teal). */
const CLIP_HUE = 190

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
    let tintHue = hueOf(getComputedStyle(document.documentElement).getPropertyValue('--tint').trim() || '#9B5CFF')

    // The tint is written to <html> as an inline style, so watch that attribute
    // rather than polling getComputedStyle on every animation frame.
    const tintWatch = new MutationObserver(() => {
      tintHue = hueOf(getComputedStyle(document.documentElement).getPropertyValue('--tint').trim() || '#9B5CFF')
      if (!frame) frame = requestAnimationFrame(tick)
    })
    tintWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] })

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
      // Anchor the footage to the chosen tint, then let scroll drift around it.
      // A full 0-300 sweep ignored the tint entirely; a fixed offset with no
      // drift made the backdrop static. +/-55 deg keeps it related but alive.
      const base = (tintHue - CLIP_HUE + 360) % 360
      const drift = Math.sin(current * Math.PI * 2) * 55
      w.style.filter =
        `hue-rotate(${(base + drift).toFixed(1)}deg) saturate(${(1.15 + current * 0.35).toFixed(2)})`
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
      tintWatch.disconnect()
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
        style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 'var(--backdrop-video, .85)' as unknown as number, mixBlendMode: 'var(--backdrop-blend, screen)' as React.CSSProperties['mixBlendMode'] }}
      />
      {/* The .dn grid sits on the page background, which this fixed layer covers,
          so it is redrawn on top of the footage rather than lost behind it. */}
      <div style={{ position: 'absolute', inset: 0, backgroundImage: 'var(--grid)' }} />
      {/* Keeps text legible over the brightest ribbons. */}
      <div style={{ position: 'absolute', inset: 0, background: 'var(--bg)', opacity: 'var(--backdrop-scrim, .55)' as unknown as number }} />
    </div>
  )
}
