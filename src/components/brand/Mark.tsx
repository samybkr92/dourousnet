/**
 * The Dourous-Net mark.
 *
 * It quotes the wordmark rather than inventing a second identity: the yellow
 * highlighter stroke and the pink full stop are the two things that make
 * "dourous.net" recognisable, so the icon is those two plus the letter they
 * sit under.
 *
 * Drawn as geometry, not type. A letterform would depend on a webfont that an
 * app icon, a PWA tile and a 16px favicon are all rendered without — and at
 * 16px a rendered "d" in a fallback face is a grey smudge. A ring and a bar
 * survive the same scaling that kills the glyph.
 *
 * The proportions are fixed to a 64 grid so every consumer scales one number.
 * markBoxes.tsx rebuilds this exact grid out of divs for next/og, which has no
 * SVG engine — change one and change the other.
 *
 * `animated` tags each part so the splash can build the letter a piece at a
 * time. The parts are listed in the order they assemble: plate, highlighter,
 * bowl, stem, stop.
 */
export function Mark({
  size = 64,
  rounded = true,
  animated = false,
}: {
  size?: number
  rounded?: boolean
  /** Stage the parts in, rather than showing the finished mark. */
  animated?: boolean
}) {
  const c = (name: string) => (animated ? `dn-m-${name}` : undefined)

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect className={c('plate')} width="64" height="64" rx={rounded ? 15 : 0} fill="#0E1117" />

      {/* The highlighter, under the letter as it is under the wordmark. */}
      <rect
        className={c('hl')}
        x="9"
        y="35.5"
        width="46"
        height="10"
        rx="5"
        fill="#FFD400"
        transform="rotate(-3.5 32 40.5)"
      />

      {/* The "d": a bowl and a stem, in the ink the highlighter sits on. */}
      <circle className={c('bowl')} cx="27" cy="38" r="10.5" stroke="#F3F1EA" strokeWidth="5.5" />
      <path className={c('stem')} d="M 43.6 11 V 44.6" stroke="#F3F1EA" strokeWidth="5.5" strokeLinecap="round" />

      {/* The full stop, in the wordmark's pink. */}
      <circle className={c('dot')} cx="52.5" cy="43.4" r="3.6" fill="#FF2E88" />
    </svg>
  )
}
