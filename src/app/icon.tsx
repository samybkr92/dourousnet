import { ImageResponse } from 'next/og'

/**
 * The browser-tab icon.
 *
 * /favicon.ico was a 404, so every tab, bookmark and link preview fell back to
 * the browser's blank-page glyph. A "d" on the site's yellow, which is the
 * logo's own accent.
 */
export const runtime = 'nodejs'
export const size = { width: 32, height: 32 }
export const contentType = 'image/png'

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#FFD400',
          color: '#0E1117',
          fontSize: 24,
          fontWeight: 800,
          fontFamily: 'system-ui, sans-serif',
          borderRadius: 7,
        }}
      >
        d
      </div>
    ),
    size,
  )
}
