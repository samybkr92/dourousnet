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
 *
 * SIZING. A fixed `clamp()` sized the type off the viewport and let the text
 * fall where it may, so the headline changed shape with the language: at
 * 1440px the French lead sat on one line (182px tall) while the English one
 * wrapped to two (286px). The block is sized instead off `widthEm` — the
 * width of the longest clause in ANY language, in em — so the lead is one
 * line and the same size whatever is selected. If the estimate is ever short
 * the line wraps rather than overflowing, which keeps the page free of
 * sideways scroll.
 */
export function HeroTitle({
  lead,
  highlight,
  widthEm,
  wordMs = 95,
}: {
  lead: string
  highlight: string
  /** Width of the longest clause across every language, in em. */
  widthEm: number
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
        // The two widths the stylesheet sizes from. The size itself lives in
        // CSS (.hero-title in marketing.css) because a phone needs a
        // different rule, and a media query cannot reach an inline style.
        //
        // --hero-em is the longest clause in any language, so the lead fits
        // one line on a wide screen. --hero-em-sm is that halved: on a phone
        // one line means ~31px type, which is a caption rather than a
        // headline, so the phone rule sizes for TWO lines deliberately and
        // roughly doubles the type.
        ['--hero-em' as string]: `${widthEm}`,
        ['--hero-em-sm' as string]: `${(widthEm / 2.05).toFixed(3)}`,
        lineHeight: 0.98,
        margin: '0 auto 26px',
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
