import { ImageResponse } from 'next/og'

/**
 * The browser-tab icon.
 *
 * This was a "d" set in whatever face the renderer had, which at 32px was a
 * smudge on yellow. It is the mark now — the highlighter, the bowl and stem,
 * the pink stop — built from boxes, because the image renderer has no webfont
 * and no full SVG engine, and geometry survives 16px where a glyph does not.
 */
export const runtime = 'nodejs'
export const size = { width: 32, height: 32 }
export const contentType = 'image/png'

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', background: '#0E1117', borderRadius: 7 }}>
        <div style={{ position: 'absolute', left: 3, top: 17, width: 26, height: 6, borderRadius: 3, background: '#FFD400' }} />
        <div style={{ position: 'absolute', left: 7, top: 12, width: 12, height: 12, borderRadius: 6, border: '3px solid #F3F1EA' }} />
        <div style={{ position: 'absolute', left: 21, top: 5, width: 3, height: 18, borderRadius: 2, background: '#F3F1EA' }} />
        <div style={{ position: 'absolute', left: 26, top: 20, width: 4, height: 4, borderRadius: 2, background: '#FF2E88' }} />
      </div>
    ),
    size,
  )
}
