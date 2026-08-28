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

/** Hue sepia() produces before rotation. */
const SEPIA_HUE = 35

export function HeroVideo() {
  const video = useRef<HTMLVideoElement>(null)
  const stage = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const v = video.current
    const s = stage.current
    if (!v || !s) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Colourise by rotating the sepia hue onto the chosen tint. Doing it in the
    // filter chain keeps black black, so the page ground stays its own colour —
    // a full-bleed tint plane stained the whole background instead.
    const applyHue = () => {
      const tint = getComputedStyle(document.documentElement).getPropertyValue('--tint').trim() || '#9B5CFF'
      // Must live on the root: --backdrop-filter is declared on .dn, and a
      // nested var() resolves where the custom property is declared, not where
      // it is used. Setting it on the stage left the filter falling back to
      // 0deg — raw sepia, which is why every tint rendered orange.
      document.documentElement.style.setProperty(
        '--tint-rotate', `${(hueOf(tint) - SEPIA_HUE + 360) % 360}deg`,
      )
    }
    applyHue()
    const tintWatch = new MutationObserver(applyHue)
    tintWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] })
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
    if (reduced) return () => { tintWatch.disconnect(); v.removeEventListener('loadedmetadata', onMeta) }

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
      tintWatch.disconnect()
      v.removeEventListener('loadedmetadata', onMeta)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div aria-hidden="true" style={{ position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
      {/* The stage paints the page colour itself and blends the footage against
          it here. Blending the stage against the page instead cannot work: the
          fixed wrapper forms a stacking context, so mix-blend-mode has no
          backdrop to reach and the clip's black field paints opaque over the
          ground — which is why grey rendered almost black. */}
      <div
        ref={stage}
        style={{
          position: 'absolute', inset: 0,
          background: 'var(--bg)',
          isolation: 'isolate',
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
            filter: 'var(--backdrop-filter, grayscale(1) contrast(1.25))',
            mixBlendMode: 'var(--backdrop-video-blend, screen)' as React.CSSProperties['mixBlendMode'],
            opacity: 'var(--backdrop-strength, .9)' as unknown as number,
          }}
        />

      </div>

      {/* The .dn grid lives on the page background, which this layer covers. */}
      <div style={{ position: 'absolute', inset: 0, backgroundImage: 'var(--grid)' }} />
    </div>
  )
}
