import { ImageResponse } from 'next/og'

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
 */
export const runtime = 'nodejs'
export const alt = 'Dourous-Net — lessons, files and revision for Algerian students'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const INK = '#0E1117'
const YELLOW = '#FFD400'
const MUTED = '#8B93A7'

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: INK,
          // No CSS grid pattern here. Two stacked linear-gradients are what the
          // site's paper texture is, but the image renderer splits gradient
          // lists on commas without respecting rgba(), so it failed the build
          // with "Missing comma before color stops". The rules below carry the
          // same idea with shapes it can actually draw.
          padding: '68px 76px',
          borderTop: `10px solid ${YELLOW}`,
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <span style={{ fontSize: 44, fontWeight: 800, color: '#FFFFFF', letterSpacing: '-.02em' }}>
              dourous
            </span>
            <span style={{ fontSize: 44, fontWeight: 800, color: YELLOW, letterSpacing: '-.02em' }}>.net</span>
          </div>
          <div style={{ width: 208, height: 7, background: YELLOW, borderRadius: 4, marginTop: 6 }} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              fontSize: 74,
              fontWeight: 800,
              color: '#FFFFFF',
              lineHeight: 1.08,
              letterSpacing: '-.035em',
              maxWidth: 940,
            }}
          >
            Lessons, files and revision — in one place.
          </div>
          <div style={{ fontSize: 30, color: MUTED, marginTop: 22, maxWidth: 900, lineHeight: 1.4 }}>
            A teacher publishes. A student opens it, revises with flashcards and plans the week.
          </div>
        </div>

        <div style={{ display: 'flex', gap: 14 }}>
          {/* Latin only. Arabic here made the renderer reach for a font with
              contextual substitution tables it cannot parse, and the build
              failed with "lookupType: 5 - substFormat: 3 is not yet
              supported". The site is still trilingual; this picture is not. */}
          {['58 wilayas', 'FR · EN · AR', 'Row-level security'].map((s) => (
            <div
              key={s}
              style={{
                display: 'flex',
                fontSize: 24,
                color: '#C9D0E0',
                border: '2px solid rgba(255,255,255,.16)',
                borderRadius: 999,
                padding: '11px 24px',
              }}
            >
              {s}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  )
}
