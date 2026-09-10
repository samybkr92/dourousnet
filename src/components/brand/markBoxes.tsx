/**
 * The mark, built from boxes instead of SVG.
 *
 * next/og renders with satori, which has no webfont and no full SVG engine, so
 * the app icon, the PWA tile and the favicon cannot use <Mark>. They carried
 * hand-copied numbers instead, and those numbers drifted: the stem ended up two
 * pixels clear of the bowl, so at 32px the "d" read as "o l" — the exact
 * failure the mark was drawn as geometry to avoid.
 *
 * Every coordinate here is Mark.tsx's 64 grid scaled by `k`, so the two cannot
 * drift apart again. Change one, change both.
 *
 *   ink plate       64x64, r15
 *   highlighter     x9 y35.5 w46 h10 r5, rotated -3.5deg
 *   bowl            circle cx27 cy38 r10.5, stroke 5.5
 *   stem            x43.6, y11 to 44.6, stroke 5.5
 *   full stop       circle cx52.5 cy43.4 r3.6
 */

const INK = '#0E1117'
const PAPER = '#F3F1EA'
const AMBER = '#FFD400'
const PINK = '#FF2E88'

export function markBoxes(size: number, rounded = true) {
  const k = size / 64
  const px = (n: number) => n * k

  // The ring is a border, so its box is the diameter plus one stroke width:
  // a stroke straddles the radius, half of it outside.
  const stroke = 5.5
  const r = 10.5
  const ringBox = (r + stroke / 2) * 2

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        position: 'relative',
        background: INK,
        borderRadius: rounded ? px(15) : 0,
      }}
    >
      {/* The highlighter, under the letter as it is under the wordmark. */}
      <div
        style={{
          position: 'absolute',
          left: px(9),
          top: px(35.5),
          width: px(46),
          height: px(10),
          borderRadius: px(5),
          background: AMBER,
          transform: 'rotate(-3.5deg)',
        }}
      />
      {/* The bowl of the "d". */}
      <div
        style={{
          position: 'absolute',
          left: px(27 - r - stroke / 2),
          top: px(38 - r - stroke / 2),
          width: px(ringBox),
          height: px(ringBox),
          borderRadius: px(ringBox),
          border: `${px(stroke)}px solid ${PAPER}`,
        }}
      />
      {/* The stem. It has to touch the bowl — that contact is what makes the
          two shapes one letter rather than two marks side by side. */}
      <div
        style={{
          position: 'absolute',
          left: px(43.6 - stroke / 2),
          top: px(11 - stroke / 2),
          width: px(stroke),
          height: px(44.6 - 11 + stroke),
          borderRadius: px(stroke / 2),
          background: PAPER,
        }}
      />
      {/* The full stop, in the wordmark's pink. */}
      <div
        style={{
          position: 'absolute',
          left: px(52.5 - 3.6),
          top: px(43.4 - 3.6),
          width: px(7.2),
          height: px(7.2),
          borderRadius: px(7.2),
          background: PINK,
        }}
      />
    </div>
  )
}
