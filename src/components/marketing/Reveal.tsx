'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * Scroll reveal.
 *
 * IntersectionObserver rather than a scroll handler: the browser does the
 * hit-testing itself and each element fires once, instead of every element
 * recomputing its position on every scroll frame.
 */
export function Reveal({
  children,
  delay = 0,
  y = 26,
  x = 0,
  scale = 1,
  rotate = 0,
  once = true,
  style,
  className,
}: {
  children: ReactNode
  delay?: number
  /** Vertical travel on entry, in px. */
  y?: number
  /** Horizontal travel on entry, in px. */
  x?: number
  /** Starting scale; 1 disables the zoom. */
  scale?: number
  /** Starting rotation, in degrees. */
  rotate?: number
  once?: boolean
  style?: React.CSSProperties
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setInView(true)
      return
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true)
          if (once) io.disconnect()
        } else if (!once) {
          setInView(false)
        }
      },
      // Fires a little before the element reaches the fold, so it is already
      // in motion by the time it is visible.
      { rootMargin: '0px 0px -12% 0px', threshold: 0.12 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [once])

  return (
    <div
      ref={ref}
      className={className}
      style={{
        ...style,
        opacity: inView ? 1 : 0,
        transform: inView
          ? 'none'
          : `translate3d(${x}px, ${y}px, 0) scale(${scale}) rotate(${rotate}deg)`,
        transition: `opacity .62s cubic-bezier(.16,1,.3,1) ${delay}ms, transform .72s cubic-bezier(.16,1,.3,1) ${delay}ms`,
        willChange: inView ? undefined : 'opacity, transform',
      }}
    >
      {children}
    </div>
  )
}

/**
 * Writes scroll progress through the element onto a CSS variable (`--p`,
 * 0..1) so parallax can be expressed in CSS, instead of JS assigning
 * individual style properties every frame.
 */
export function useScrollProgress<T extends HTMLElement>() {
  const ref = useRef<T>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frame = 0
    const draw = () => {
      frame = 0
      const r = el.getBoundingClientRect()
      const p = 1 - Math.max(0, Math.min(1, (r.top + r.height) / (window.innerHeight + r.height)))
      el.style.setProperty('--p', p.toFixed(4))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(draw)
    }

    draw()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return ref
}
