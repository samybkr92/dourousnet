import { ImageResponse } from 'next/og'
import { markBoxes } from '@/components/brand/markBoxes'

/**
 * The social preview card.
 *
 * Pasting the site into LinkedIn, WhatsApp or a Slack channel produced a bare
 * grey box: there were no OpenGraph tags at all, so every platform fell back to
 * the domain name. This is the card they show instead.
 *
 * Drawn rather than shipped as a PNG so it stays in step with the site — one
 * file to change, no asset to re-export. It is deliberately set in the system
 * sans: the site's display face is a Google font, and fetching a font at build
 * time would let an outage upstream fail the build over a picture.
 *
 * WHAT IT IS MADE OF. The mark itself, built from the same geometry as the
 * favicon and the PWA tile — markBoxes, because the renderer has no SVG
 * engine. Then the two colours the brand actually owns: the highlighter
 * yellow, swept under the headline exactly as it sits under the wordmark in
 * the header, and the pink of the full stop, carried into a chip so the pair
 * reads as deliberate.
 *
 * The ground is built from SHAPES, not a gradient list. Two stacked
 * linear-gradients are what the site's paper texture is, but the renderer
 * splits gradient lists on commas without respecting rgba() and fails the
 * build with "Missing comma before color stops". So the grid is a handful of
 * hairline divs and the glow two soft radial blooms, which it can draw.
 */
export const runtime = 'nodejs'
export const alt = 'Dourous-Net — every lesson your teacher gives, in one place'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const INK = '#0E1117'
const YELLOW = '#FFD400'
const PINK = '#FF2E88'
const PAPER = '#F3F1EA'
const MUTED = '#96A0B5'

export default async function Image() {
  // The paper grid, as the site draws it.
  const COLS = [120, 240, 360, 480, 600, 720, 840, 960, 1080]
  const ROWS = [126, 252, 378, 504]

  const CHIPS: [string, string][] = [
    ['Flashcards & quizzes', YELLOW],
    ['Streaks, XP, badges', PINK],
    ['Free', PAPER],
  ]

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          position: 'relative',
          background: INK,
          fontFamily: 'system-ui, sans-serif',
          overflow: 'hidden',
        }}
      >
        {COLS.map((x) => (
          <div
            key={`c${x}`}
            style={{ position: 'absolute', left: x, top: 0, width: 1, height: 630, background: 'rgba(255,255,255,0.05)' }}
          />
        ))}
        {ROWS.map((y) => (
          <div
            key={`r${y}`}
            style={{ position: 'absolute', left: 0, top: y, width: 1200, height: 1, background: 'rgba(255,255,255,0.05)' }}
          />
        ))}

        {/* One bloom per brand colour, bleeding off opposite corners. */}
        <div
          style={{
            position: 'absolute',
            left: -190,
            top: -210,
            width: 660,
            height: 660,
            borderRadius: 660,
            background: 'radial-gradient(circle, rgba(255,212,0,0.20) 0%, rgba(255,212,0,0) 70%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            right: -210,
            bottom: -250,
            width: 700,
            height: 700,
            borderRadius: 700,
            background: 'radial-gradient(circle, rgba(255,46,136,0.22) 0%, rgba(255,46,136,0) 70%)',
          }}
        />

        <div
          style={{
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            width: '100%',
            padding: '58px 72px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
            <div style={{ display: 'flex', width: 96, height: 96 }}>{markBoxes(96)}</div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', fontSize: 38, fontWeight: 700, color: PAPER, letterSpacing: '-.02em' }}>
                dourous
                <span style={{ color: PINK }}>.</span>
                net
              </div>
              <div style={{ display: 'flex', marginTop: 8, width: 152, height: 7, borderRadius: 4, background: YELLOW }} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div
              style={{
                display: 'flex',
                fontSize: 64,
                fontWeight: 800,
                color: PAPER,
                letterSpacing: '-.035em',
                lineHeight: 1.06,
              }}
            >
              Every lesson your teacher gives,
            </div>

            {/* The highlighter, behind the closing clause. */}
            <div style={{ display: 'flex', position: 'relative', marginTop: 4 }}>
              <div
                style={{
                  position: 'absolute',
                  // Through the text, not under it. At bottom:6 the bar sat
                  // below the baseline and read as an underline; a highlighter
                  // crosses the lower half of the letters.
                  left: -10,
                  bottom: 15,
                  width: 384,
                  height: 30,
                  borderRadius: 15,
                  background: YELLOW,
                }}
              />
              <div
                style={{
                  position: 'relative',
                  display: 'flex',
                  fontSize: 64,
                  fontWeight: 800,
                  color: PAPER,
                  letterSpacing: '-.035em',
                  lineHeight: 1.06,
                }}
              >
                in one place.
              </div>
            </div>

            <div style={{ display: 'flex', marginTop: 24, fontSize: 26, color: MUTED }}>
              Read them, test yourself on them, and plan the week around them.
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            {CHIPS.map(([label, colour]) => (
              <div
                key={label}
                style={{
                  display: 'flex',
                  fontSize: 22,
                  fontWeight: 600,
                  color: colour,
                  border: `2px solid ${colour}`,
                  borderRadius: 999,
                  padding: '9px 20px',
                }}
              >
                {label}
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    size,
  )
}
