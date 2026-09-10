'use client'

import { useEffect, useRef } from 'react'

/**
 * A pixel trail behind the pointer, on desktop.
 *
 * WHAT IT DOES NOT DO. It does not hide the native cursor. Replacing the
 * system pointer with a drawn one costs every affordance the OS gives for
 * free — the I-beam over text, the resize arrows, the grab hand — and it lags
 * the real position by however long a frame takes. This draws behind the real
 * cursor and leaves it alone.
 *
 * WHERE IT RUNS. `hover: hover` and `pointer: fine` together mean a real
 * pointing device: not a touchscreen, not a phone held in one hand. It bails
 * out entirely under prefers-reduced-motion, and on the first touch event too,
 * because a touchscreen laptop answers yes to both queries until somebody
 * actually touches it.
 *
 * HOW IT STAYS CHEAP. One ring that eases toward the pointer, and a fixed pool
 * of sixteen pixels reused round-robin rather than elements created and
 * destroyed on every move. Nothing is measured and nothing lays out: the only
 * properties written are transforms and custom properties, so the whole thing
 * stays on the compositor. One rAF loop, cancelled on unmount.
 */

const POOL = 16
/** How far the pointer must travel before the next pixel is dropped. */
const STEP = 26
const COLORS = ['#FFD400', '#FF2E88', '#F3F1EA']

export function CursorFx() {
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = host.current
    if (!el) return

    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!fine || calm) return

    const ring = el.querySelector<HTMLElement>('.dn-cursor-ring')
    const pixels = Array.from(el.querySelectorAll<HTMLElement>('.dn-cursor-pix'))
    if (!ring || pixels.length === 0) return

    let tx = -100
    let ty = -100
    let rx = -100
    let ry = -100
    let lastX = -1000
    let lastY = -1000
    let next = 0
    let raf = 0
    let live = false

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      tx = e.clientX
      ty = e.clientY
      if (!live) {
        live = true
        rx = tx
        ry = ty
        el.classList.add('is-live')
      }

      const dx = tx - lastX
      const dy = ty - lastY
      if (dx * dx + dy * dy < STEP * STEP) return
      lastX = tx
      lastY = ty

      const p = pixels[next % pixels.length]
      next += 1
      // Restarting the animation on a recycled node: dropping the class and
      // reading offsetWidth flushes the style, so re-adding it begins a new
      // run rather than continuing the old one.
      p.classList.remove('is-on')
      void p.offsetWidth
      p.style.setProperty('--x', `${tx}px`)
      p.style.setProperty('--y', `${ty}px`)
      p.style.setProperty('--c', COLORS[next % COLORS.length])
      p.style.setProperty('--r', `${(next % 4) * 22 - 33}deg`)
      p.classList.add('is-on')
    }

    const onTouch = () => {
      el.classList.remove('is-live')
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
    }

    const tick = () => {
      // Eased, so the ring trails the pointer instead of being welded to it.
      rx += (tx - rx) * 0.18
      ry += (ty - ry) * 0.18
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`
      raf = requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('touchstart', onTouch, { passive: true, once: true })
    raf = requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('touchstart', onTouch)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div ref={host} className="dn-cursor" aria-hidden="true">
      <div className="dn-cursor-ring" />
      {Array.from({ length: POOL }).map((_, i) => (
        <span key={i} className="dn-cursor-pix" />
      ))}
    </div>
  )
}
