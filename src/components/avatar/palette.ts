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

/**
 * Banners — the patterned tile behind the character.
 *
 * These were thirty flat colours, which was the wrong idea entirely: a banner
 * is a pattern, not a swatch. Stripes, grids, dots, waves, checks and
 * sunbursts, built from CSS gradients rather than images so they cost nothing
 * to load, stay sharp at any size, and tile correctly behind both the profile
 * cover and the portrait itself.
 *
 * `bg` is the flat colour under the pattern; `img` is the pattern painted on
 * top; `size` is its tile. Kept as plain strings so they can go straight into
 * a style object or a CSS variable.
 */
export type Banner = { id: string; bg: string; img: string; size: string }

const stripe = (id: string, bg: string, ink: string, w = 14): Banner => ({
  id, bg,
  img: `repeating-linear-gradient(45deg, ${ink} 0 ${w / 2}px, transparent ${w / 2}px ${w}px)`,
  size: 'auto',
})
const grid = (id: string, bg: string, ink: string, w = 16): Banner => ({
  id, bg,
  img: `linear-gradient(${ink} 1px, transparent 1px), linear-gradient(90deg, ${ink} 1px, transparent 1px)`,
  size: `${w}px ${w}px`,
})
const dots = (id: string, bg: string, ink: string, w = 16, r = 3): Banner => ({
  id, bg,
  img: `radial-gradient(${ink} ${r}px, transparent ${r}px)`,
  size: `${w}px ${w}px`,
})
const rays = (id: string, bg: string, ink: string): Banner => ({
  id, bg,
  img: `repeating-conic-gradient(from 0deg at 50% 120%, ${ink} 0deg 6deg, transparent 6deg 12deg)`,
  size: 'auto',
})
const waves = (id: string, bg: string, ink: string): Banner => ({
  id, bg,
  img: `radial-gradient(circle at 50% 100%, transparent 9px, ${ink} 9px 11px, transparent 11px)`,
  size: '24px 14px',
})
const check = (id: string, bg: string, ink: string, w = 18): Banner => ({
  id, bg,
  img: `repeating-linear-gradient(45deg, ${ink} 0 ${w / 2}px, transparent ${w / 2}px ${w}px), repeating-linear-gradient(-45deg, ${ink} 0 ${w / 2}px, transparent ${w / 2}px ${w}px)`,
  size: 'auto',
})
const plain = (id: string, bg: string): Banner => ({ id, bg, img: 'none', size: 'auto' })

/** Thirty. Ordered so the picker reads dark → warm → bright → cool. */
export const BANNERS: Banner[] = [
  stripe('slateStripe', '#3A4150', 'rgba(255,255,255,.14)'),
  grid('slateGrid', '#2E3440', 'rgba(255,255,255,.13)'),
  dots('inkDots', '#22262F', 'rgba(255,255,255,.16)'),
  check('inkCheck', '#2B3240', 'rgba(255,255,255,.08)'),
  plain('inkPlain', '#2A2F3A'),
  rays('inkRays', '#242A36', 'rgba(255,255,255,.07)'),

  stripe('sandStripe', '#E8D5B7', 'rgba(120,80,30,.20)'),
  grid('creamGrid', '#F5EBDC', 'rgba(150,110,60,.20)'),
  dots('sandDots', '#EBD9BE', 'rgba(140,95,40,.24)'),
  plain('creamPlain', '#F3E9D8'),
  stripe('clayStripe', '#D99B6C', 'rgba(90,45,15,.22)'),
  waves('sandWaves', '#EFDCC0', 'rgba(140,95,40,.30)'),

  stripe('orangeStripe', '#F58A2E', 'rgba(120,50,0,.20)'),
  dots('amberDots', '#FFC94A', 'rgba(140,85,0,.26)'),
  rays('amberRays', '#FFD45E', 'rgba(150,90,0,.16)'),
  plain('amberPlain', '#FFC94A'),
  stripe('coralStripe', '#F07566', 'rgba(110,25,15,.20)'),
  dots('roseDots', '#FFB3C4', 'rgba(150,30,70,.24)'),

  plain('rosePlain', '#FF9BB4'),
  check('roseCheck', '#F58AA6', 'rgba(140,20,60,.14)'),
  stripe('magentaStripe', '#E0489A', 'rgba(90,0,45,.22)'),
  rays('magentaRays', '#EC5BA6', 'rgba(90,0,45,.16)'),
  dots('violetDots', '#AC91FF', 'rgba(50,10,120,.26)'),
  grid('violetGrid', '#9B7BF5', 'rgba(40,5,110,.24)'),

  plain('violetPlain', '#8B63F5'),
  stripe('indigoStripe', '#6A6BE0', 'rgba(20,15,90,.22)'),
  rays('skyRays', '#4FB8E8', 'rgba(0,50,90,.16)'),
  dots('skyDots', '#6FCFF5', 'rgba(0,60,100,.24)'),
  grid('tealGrid', '#3FC4B0', 'rgba(0,60,55,.22)'),
  stripe('mintStripe', '#5BD99A', 'rgba(0,70,40,.20)'),
]

/** Falls back to the first banner for anything unrecognised. */
export function bannerById(id: string | undefined): Banner {
  return BANNERS.find((b) => b.id === id) ?? BANNERS[0]
}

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
