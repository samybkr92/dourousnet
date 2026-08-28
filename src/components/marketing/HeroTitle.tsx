'use client'

/**
 * Hero headline.
 *
 * The lead clause reveals word by word, then the highlighted clause drops
 * onto its own line and its marker sweeps across.
 *
 * Driven by CSS animations with per-word delays rather than a JS clock: a
 * requestAnimationFrame loop does not run while the tab is backgrounded, so
 * a JS-driven reveal can leave the headline stuck at opacity 0 — unacceptable
 * for text that is content rather than decoration. CSS animations settle on
 * their final frame regardless, and `animation-fill-mode: both` guarantees
 * the finished state even if the start is missed entirely.
 */
export function HeroTitle({
  lead,
  highlight,
  wordMs = 95,
}: {
  lead: string
  highlight: string
  /** Delay between successive words of the lead clause. */
  wordMs?: number
}) {
  const words = lead.split(/\s+/).filter(Boolean)
  const leadDone = words.length * wordMs

  return (
    <h1
      className="script hero-title"
      // The finished sentence is announced in one piece; the reveal is decoration.
      aria-label={`${lead} ${highlight}`}
      style={{
        fontSize: 'clamp(46px,8.6vw,150px)',
        lineHeight: 0.98,
        margin: '0 auto 26px',
        maxWidth: '13ch',
        textWrap: 'balance',
      }}
    >
      <span aria-hidden="true" style={{ display: 'block' }}>
        {words.map((w, i) => (
          <span
            key={`${w}-${i}`}
            className="ht-word"
            style={{ animationDelay: `${i * wordMs}ms` }}
          >
            {w}
            {i < words.length - 1 ? ' ' : ''}
          </span>
        ))}
      </span>

      <span
        aria-hidden="true"
        className="ht-highlight"
        style={{ animationDelay: `${leadDone + 200}ms` }}
      >
        <span
          className="ht-marker"
          style={{ animationDelay: `${leadDone + 560}ms` }}
        />
        <span style={{ position: 'relative' }}>{highlight}</span>
      </span>
    </h1>
  )
}
