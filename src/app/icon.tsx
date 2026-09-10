import { ImageResponse } from 'next/og'
import { markBoxes } from '@/components/brand/markBoxes'

/**
 * The browser-tab icon: the mark, on its ink plate.
 *
 * The geometry lives in markBoxes so this and the apple icon cannot drift from
 * components/brand/Mark.tsx — which is how the stem ended up clear of the bowl
 * and the "d" read as "o l" at 32px.
 */
export const runtime = 'nodejs'
export const size = { width: 32, height: 32 }
export const contentType = 'image/png'

export default function Icon() {
  return new ImageResponse(markBoxes(32), size)
}
