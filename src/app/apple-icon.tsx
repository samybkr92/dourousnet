import { ImageResponse } from 'next/og'
import { markBoxes } from '@/components/brand/markBoxes'

/**
 * The home-screen tile. Same mark, same grid, one number bigger.
 *
 * Square-cornered: iOS applies its own mask, and a rounded plate inside that
 * mask leaves a dark rim around the icon.
 */
export const runtime = 'nodejs'
export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default function AppleIcon() {
  return new ImageResponse(markBoxes(180, false), size)
}
