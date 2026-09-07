/** Shared design tokens for the Dourous-Net character system. */

export const INK = '#05060A'

/** Outline weight. Tuned so characters stay legible down to 28px. */
export const STROKE = 3.1

export type Gender = 'boy' | 'girl'

export type Expression = 'calm' | 'smile' | 'cheeky' | 'serious' | 'driven' | 'smileBig'

export type TopId = 'tee' | 'sweater' | 'hoodie' | 'shirt' | 'polo' | 'jacket' | 'gandoura' | 'track'

export type BeardId = '' | 'stubble' | 'chin' | 'goatee1' | 'full' | 'full3' | 'moustache2' | 'long'

/** Warm range weighted toward North African tones rather than a generic global spread. */
export const SKIN_TONES = [
  '#F6DCC0', '#EFC08F', '#E3A970', '#CE8C58', '#B0703F', '#8D542C', '#6B3D22',
] as const

export const HAIR_COLORS = [
  '#241813', '#3B2418', '#5A3825', '#8A5A2B', '#B8823C', '#2B2F38', '#7C7F85', '#E8E4DC',
] as const

/** Matches the mockup's SHIRTS array. */
export const SHIRT_COLORS = [
  '#E01E1E', '#00F5A0', '#FF2E88', '#00D4FF', '#FFD400', '#9B5CFF', '#FF6B2C', '#0080D6',
] as const

/** Matches the mockup's HATC array — used for hijab, turban and beanie. */
export const HAT_COLORS = [
  '#0080D6', '#FF2E88', '#00A86B', '#F2E4C9', '#7A4A2B', '#2B2F38', '#9B5CFF', '#E01E1E',
] as const

export const EXPRESSIONS: { v: Expression; label: string }[] = [
  { v: 'calm', label: 'Calm' },
  { v: 'smile', label: 'Smile' },
  { v: 'cheeky', label: 'Cheeky' },
  { v: 'serious', label: 'Serious' },
  { v: 'driven', label: 'Focused' },
  { v: 'smileBig', label: 'Big smile' },
]

export const TOPS: { v: TopId; label: string }[] = [
  { v: 'tee', label: 'T-shirt' },
  { v: 'sweater', label: 'Sweater' },
  { v: 'hoodie', label: 'Hoodie' },
  { v: 'shirt', label: 'Shirt' },
  { v: 'polo', label: 'Polo' },
  { v: 'jacket', label: 'Jacket' },
  { v: 'gandoura', label: 'Gandoura' },
  { v: 'track', label: 'Tracksuit' },
]

export const BEARDS: { v: BeardId; label: string }[] = [
  { v: '', label: 'None' },
  { v: 'stubble', label: 'Stubble' },
  { v: 'moustache2', label: 'Moustache' },
  { v: 'chin', label: 'Soul patch' },
  { v: 'goatee1', label: 'Goatee' },
  { v: 'full', label: 'Full' },
  { v: 'full3', label: 'Thick' },
  { v: 'long', label: 'Long' },
]

/** Darken a hex colour by `amount` (0–1). Used for hair shadow and skin shading. */
export function shade(hex: string, amount: number): string {
  const h = hex.replace('#', '')
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16)
  const r = Math.max(0, Math.round(((n >> 16) & 255) * (1 - amount)))
  const g = Math.max(0, Math.round(((n >> 8) & 255) * (1 - amount)))
  const b = Math.max(0, Math.round((n & 255) * (1 - amount)))
  return '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')
}

/** Deterministic 32-bit hash so a seed always yields the same character. */
export function hashSeed(seed: string): number {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h)
}
