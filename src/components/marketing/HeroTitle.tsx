'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Hero headline.
 *
 * The first clause types in word by word; once the last word lands, the
 * highlighted clause drops onto its own line below and its marker sweeps
 * across. Sequencing runs off one rAF clock rather than a chain of
 * setTimeouts, so the phases stay in step even if frames are dropped.
 */
export function HeroTitle({
  lead,
  highlight,
  wordMs = 105,
  holdMs = 220,
}: {
  lead: string
  highlight: string
  /** Delay between successive words of the lead clause. */
  wordMs?: number
  /** Pause after the lead clause before the highlight drops in. */
  holdMs?: number
}) {
  const words = lead.split(/\s+/).filter(Boolean)
  const [shown, setShown] = useState(0)
  const [phase, setPhase] = useState<0 | 1 | 2>(0) // 0 typing · 1 highlight in · 2 marker swept
  const raf = useRef(0)

  useEffect(() => {
    // Reduced motion gets the finished state at once — the headline is
    // content, so it must never depend on animation to be readable.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(words.length)
      setPhase(2)
      return
    }

    const start = performance.now()
    const leadDone = words.length * wordMs
    const markerAt = leadDone + holdMs + 260

    const tick = (now: number) => {
      const t = now - start
      setShown(Math.min(words.length, Math.floor(t / wordMs) + 1))
      if (t >= leadDone + holdMs) setPhase((p) => (p === 0 ? 1 : p))
      if (t >= markerAt) {
        setPhase(2)
        return
      }
      raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [lead, highlight, wordMs, holdMs, words.length])

  return (
    <h1
      className="script hero-title"
      // The finished sentence is announced in one piece; the reveal is decoration.
      aria-label={`${lead} ${highlight}`}
      style={{
        fontSize: 'clamp(48px,9vw,140px)',
        lineHeight: 0.92,
        margin: '0 auto 26px',
        maxWidth: '18ch',
        textWrap: 'balance',
      }}
    >
      <span aria-hidden="true" style={{ display: 'block' }}>
        {words.map((w, i) => (
          <span
            key={`${w}-${i}`}
            style={{
              display: 'inline-block',
              whiteSpace: 'pre',
              opacity: i < shown ? 1 : 0,
              transform: i < shown ? 'none' : 'translateY(.34em) rotate(-2deg)',
              filter: i < shown ? 'blur(0)' : 'blur(6px)',
              transition:
                'opacity .34s ease, transform .44s cubic-bezier(.16,1,.3,1), filter .34s ease',
            }}
          >
            {w}
            {i < words.length - 1 ? ' ' : ''}
          </span>
        ))}
      </span>

      <span
        aria-hidden="true"
        style={{
          display: 'block',
          position: 'relative',
          width: 'fit-content',
          margin: '.06em auto 0',
          fontSize: '.7em',
          whiteSpace: 'nowrap',
          opacity: phase >= 1 ? 1 : 0,
          transform:
            phase >= 1
              ? 'rotate(-1.6deg)'
              : 'translateY(.5em) rotate(-1.6deg) scale(.94)',
          transition:
            'opacity .42s ease, transform .62s cubic-bezier(.34,1.56,.64,1)',
        }}
      >
        {/* Marker sweeps left to right once the words have settled. */}
        <span
          style={{
            position: 'absolute',
            left: '-.16em',
            right: '-.16em',
            bottom: '.14em',
            height: '.52em',
            background: 'color-mix(in srgb, var(--tint) 46%, transparent)',
            borderRadius: '.1em',
            transform: `skewX(-9deg) scaleX(${phase >= 2 ? 1 : 0})`,
            transformOrigin: 'left center',
            transition: 'transform .5s cubic-bezier(.16,1,.3,1)',
          }}
        />
        <span style={{ position: 'relative' }}>{highlight}</span>
      </span>
    </h1>
  )
}
