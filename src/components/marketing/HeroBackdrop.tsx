'use client'

import { useEffect, useRef } from 'react'

/**
 * Scroll-driven backdrop for the landing page.
 *
 * Replaces the video that used to sit here. The clip had two problems that
 * were not going to go away by tuning: it decoded a 3.4MB file on every load
 * and stuttered, and its colour came from stacking blend modes over grey
 * footage, which meant the tint landed differently on each of the three
 * themes and kept flooding the pale ones.
 *
 * This draws instead — contour lines stroked directly in `--tint`, so the
 * colour is right by construction on every theme, and nothing is decoded.
 *
 * The shape is a function of how far down the page you are. Scrolling does
 * not merely move the backdrop, it reshapes it: the waves tighten, tilt, and
 * a lens pulls the lines into a knot around the middle of the page before
 * they open out again. A slow clock keeps it breathing when nobody scrolls.
 *
 * Positioned `sticky`, not `fixed`: the canvas only ever needs to be one
 * viewport tall, but a fixed element would escape the page wrapper and cover
 * the whole app. Sticky keeps it pinned inside the landing page's own box.
 */

/** Contour lines drawn across the viewport. Few enough that a thick stroke
 *  still reads as a separate line rather than merging into a wash. */
const LINES = 11
/** Samples per line. Quadratic smoothing rounds every joint, so this can be
 *  half what a polyline needed and still read as a continuous curve. */
const STEPS = 48
const TAU = Math.PI * 2

/** Read the live tint as `r,g,b`, so canvas can vary its alpha per pass. */
function readTint(el: HTMLElement): [number, number, number] {
  // The tint is set on <html> by UiContext; resolve it against this element so
  // any override in the cascade is honoured.
  const raw = getComputedStyle(el).getPropertyValue('--tint').trim()
  const hex = raw.match(/^#([0-9a-f]{6})$/i)
  if (hex) {
    const n = parseInt(hex[1], 16)
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
  }
  const rgb = raw.match(/(\d+)[,\s]+(\d+)[,\s]+(\d+)/)
  if (rgb) return [+rgb[1], +rgb[2], +rgb[3]]
  return [155, 92, 255] // the default violet
}

export function HeroBackdrop() {
  const wrap = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const cv = canvas.current
    const box = wrap.current
    if (!cv || !box) return
    const ctx = cv.getContext('2d')
    if (!ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let w = 0
    let h = 0
    let dpr = 1
    let tint = readTint(box)
    let mode: 'dark' | 'light' | 'grey' = 'dark'

    const readTheme = () => {
      tint = readTint(box)
      const t = document.documentElement.getAttribute('data-theme')
      mode = t === 'light' ? 'light' : t === 'grey' ? 'grey' : 'dark'
    }

    const resize = () => {
      // Cap the device ratio: past 2 the extra pixels cost frames and buy
      // nothing on a backdrop this soft.
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = box.clientWidth
      h = window.innerHeight
      cv.width = Math.round(w * dpr)
      cv.height = Math.round(h * dpr)
      cv.style.width = `${w}px`
      cv.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    /** How far through the page we are, 0 at the top and 1 at the bottom. */
    const progress = () => {
      const travel = document.documentElement.scrollHeight - window.innerHeight
      return travel > 0 ? Math.min(1, Math.max(0, window.scrollY / travel)) : 0
    }

    // The shape follows an eased copy of the scroll position rather than the
    // raw one. Tracking scrollY exactly made a flick of the wheel snap the
    // field into its next shape; easing lets it glide there over ~250ms.
    let pShown = progress()

    const draw = (time: number, ease = true) => {
      const target = progress()
      pShown = ease ? pShown + (target - pShown) * 0.09 : target
      const p = pShown
      const t = time / 1000

      ctx.clearRect(0, 0, w, h)

      // ── Shape, as a function of scroll ──────────────────────────────
      // Everything below is driven by p, so the field is genuinely a
      // different shape at the bottom of the page than at the top.
      const tilt = (p - 0.5) * 0.42            // the whole field rotates
      const freqA = 0.9 + p * 2.6              // long swells tighten
      const freqB = 2.4 + p * 4.2              // fine ripple tightens faster
      const ampA = 0.055 + p * 0.03
      const ampB = 0.018 * (1 - p) + 0.026 * p
      // The lens peaks mid-page: lines gather into a knot, then open out.
      const lens = Math.sin(p * Math.PI) * 0.16
      const focusX = 0.5 + Math.sin(p * TAU + t * 0.12) * 0.22
      const focusY = 0.42 + Math.cos(p * TAU * 0.5) * 0.12
      // Spread: lines crowd towards the middle as you descend.
      const spread = 1 - p * 0.28

      const [r, g, b] = tint
      // Each pass strokes the whole field once. Stacking a wide faint pass
      // under a narrow bright one reads as a marker glow, far more cheaply
      // than canvas shadowBlur. `ink` passes stroke near-black instead of the
      // tint, to give the line a drawn edge.
      //
      // All three themes run the same shape — a broad halo, an edge, then a
      // thick bright core — so the backdrop reads as marker on every ground
      // rather than fading out on the pale ones. What changes per theme is
      // only how the edge is carried:
      //   dark  — black ground, an ink edge would be invisible, so the halo
      //           does the work and the core runs near-opaque.
      //   grey  — the hard one. A mid-tone ground washes out a tint of any
      //           hue, dark or light alike, so an ink edge gives every line
      //           definition independent of which tint is selected.
      //   light — near-white ground; the ink edge grounds the stroke, and the
      //           halo stays light so the page underneath does not muddy.
      //
      // Thinner and quieter than the first pass at this. The cores were 3-3.4
      // with the dark one at 0.88 alpha, which put a bright hard line behind
      // a headline that also glows — the backdrop was competing with the
      // content instead of sitting behind it. Cores are ~2.1 and the top
      // alpha is 0.55; the halo widths are kept, because a wide faint halo is
      // what stops a thin line reading as a scratch.
      const passes =
        mode === 'light'
          ? [
              { width: 9, alpha: 0.06, ink: false },
              { width: 5.5, alpha: 0.08, ink: true },
              { width: 2, alpha: 0.4, ink: false },
            ]
          : mode === 'grey'
            ? [
                // Grey stayed heavier than the other two after the last pass,
                // and the extra weight was the ink edge rather than the core:
                // a 6.5px near-black stroke under every line reads as a second
                // line, so grey looked thick at a core width the other modes
                // looked thin at. The edge is 4.5 at 0.1, and the core matches
                // light and dark.
                { width: 9, alpha: 0.07, ink: false },
                { width: 4.5, alpha: 0.1, ink: true },
                { width: 2.05, alpha: 0.42, ink: false },
              ]
            : [
                { width: 15, alpha: 0.055, ink: false },
                { width: 6, alpha: 0.12, ink: false },
                { width: 2.1, alpha: 0.55, ink: false },
              ]

      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'

      // Build each line once, then stroke that same path for every pass.
      // Recomputing the geometry per pass tripled the trigonometry for no
      // benefit, and the halo could drift a subpixel off its own core.
      const paths: Path2D[] = []
      const weights: number[] = []
      const px: number[] = new Array(STEPS + 1)
      const py: number[] = new Array(STEPS + 1)

      for (let i = 0; i < LINES; i++) {
        const row = (i + 0.5) / LINES
        for (let s2 = 0; s2 <= STEPS; s2++) {
          const x = s2 / STEPS
          let y = 0.5 + (row - 0.5) * spread

          y += Math.sin(x * TAU * freqA + t * 0.55 + i * 0.38) * ampA
          y += Math.sin(x * TAU * freqB - t * 0.85 + i * 0.72) * ampB
          y += tilt * (x - 0.5)

          // Radial lens around the focus, strongest mid-page. The
          // displacement is `dy * falloff` rather than `falloff * sign(dy)`:
          // the sign form flipped abruptly across the focus and creased every
          // line that crossed it, which is what made the field look faceted.
          // This form passes smoothly through zero at the focus.
          const dx = x - focusX
          const dy = y - focusY
          y += dy * Math.exp(-(dx * dx + dy * dy) * 9) * lens * 6

          px[s2] = x * w
          py[s2] = y * h
        }

        // Quadratics through the midpoints of consecutive samples. A polyline
        // showed its corners once the strokes got thick; this rounds every
        // joint, so half as many samples now look smoother than twice as many
        // straight segments did.
        const path = new Path2D()
        path.moveTo(px[0], py[0])
        for (let s2 = 1; s2 < STEPS; s2++) {
          path.quadraticCurveTo(px[s2], py[s2], (px[s2] + px[s2 + 1]) / 2, (py[s2] + py[s2 + 1]) / 2)
        }
        path.lineTo(px[STEPS], py[STEPS])
        paths.push(path)
        // Lines nearer the middle of the field are drawn stronger.
        weights.push(0.45 + 0.55 * Math.sin(row * Math.PI))
      }

      for (const pass of passes) {
        ctx.lineWidth = pass.width
        for (let i = 0; i < LINES; i++) {
          const a = (pass.alpha * weights[i]).toFixed(3)
          ctx.strokeStyle = pass.ink ? `rgba(20,20,20,${a})` : `rgba(${r},${g},${b},${a})`
          ctx.stroke(paths[i])
        }
      }
    }

    // ── Scheduling ────────────────────────────────────────────────────
    // One frame is queued at a time. Unlike the headline, this is pure
    // decoration, so it is safe to let rAF stop in a background tab.
    // Runs at the display's own rate. It was capped to ~30fps while the
    // geometry was rebuilt once per pass; building each line once made a frame
    // cheap enough that the cap cost smoothness for nothing.
    let frame = 0
    const loop = (time: number) => {
      frame = requestAnimationFrame(loop)
      draw(time)
    }

    readTheme()
    resize()

    if (reduced) {
      draw(0, false)
    } else {
      frame = requestAnimationFrame(loop)
    }

    /**
     * Stop drawing once the hero is off-screen.
     *
     * rAF pauses in a background TAB on its own, but not when the reader has
     * simply scrolled past — and this canvas is full-viewport, so it was
     * stroking sixteen curves a frame underneath the whole rest of the page,
     * for something nobody could see. Every scroll down the landing page paid
     * for it.
     */
    let visible = true
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting === visible) return
        visible = entry.isIntersecting
        if (reduced) return
        if (visible) {
          frame = requestAnimationFrame(loop)
        } else {
          cancelAnimationFrame(frame)
          frame = 0
        }
      },
      { rootMargin: '120px' },
    )
    io.observe(cv)

    const onResize = () => {
      resize()
      draw(performance.now(), false)
    }
    window.addEventListener('resize', onResize)

    // Theme and tint both live as attributes on <html>; re-read on either.
    const mo = new MutationObserver(() => {
      readTheme()
      if (reduced) draw(0, false)
    })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'data-theme', 'class'] })

    return () => {
      if (frame) cancelAnimationFrame(frame)
      io.disconnect()
      window.removeEventListener('resize', onResize)
      mo.disconnect()
    }
  }, [])

  return (
    <div
      ref={wrap}
      aria-hidden="true"
      // No `overflow: hidden` here. It would make this element the canvas's
      // nearest scroll container, and a sticky child pins to its scroll
      // container — the canvas would stay at the top of the document instead
      // of following the viewport down the page.
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0, background: 'var(--bg)' }}
    >
      <canvas
        ref={canvas}
        style={{ position: 'sticky', top: 0, display: 'block', width: '100%', height: '100vh' }}
      />
      {/* The squared paper stays over the whole page, as before. */}
      <div style={{ position: 'absolute', inset: 0, backgroundImage: 'var(--grid)', backgroundSize: 'var(--grid-size)' }} />
    </div>
  )
}
