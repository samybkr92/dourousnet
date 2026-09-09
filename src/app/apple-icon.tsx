import { ImageResponse } from 'next/og'

/**
 * The iOS home-screen icon.
 *
 * Same geometry as icon.tsx and the splash, built from boxes rather than an
 * <svg> because the image renderer draws these without a font or a full SVG
 * engine. Apple applies its own corner mask, so this one is square.
 */
export const runtime = 'nodejs'
export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', background: '#0E1117' }}>
        <div style={{ position: 'absolute', left: 25, top: 100, width: 130, height: 28, borderRadius: 14, background: '#FFD400', transform: 'rotate(-3.5deg)' }} />
        <div style={{ position: 'absolute', left: 46, top: 76, width: 59, height: 59, borderRadius: 30, border: '15px solid #F3F1EA' }} />
        <div style={{ position: 'absolute', left: 116, top: 31, width: 15, height: 95, borderRadius: 8, background: '#F3F1EA' }} />
        <div style={{ position: 'absolute', left: 141, top: 113, width: 20, height: 20, borderRadius: 10, background: '#FF2E88' }} />
      </div>
    ),
    size,
  )
}
