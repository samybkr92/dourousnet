/** Shared design tokens for the Dourous-Net character system. */

export const INK = '#05060A'

/** Outline weight. Tuned so characters stay legible down to 28px. */
export const STROKE = 3.1

export type Gender = 'boy' | 'girl'

export type Expression =
  | 'calm' | 'smile' | 'cheeky' | 'serious' | 'driven' | 'smileBig'
  | 'surprised' | 'thinking' | 'sleepy' | 'worried'

export type TopId =
  | 'tee' | 'sweater' | 'hoodie' | 'shirt' | 'polo' | 'jacket' | 'track'
  | 'turtleneck' | 'cardigan' | 'vest'

/**
 * Glasses all sit on the face plane, never on the ears or the crown. That is
 * deliberate: it is the only way one set works with every haircut and with the
 * hijab, which covers both. Headphones are the exception, and clear the lot
 * from outside rather than splitting the difference. See accessories.tsx.
 *
 * 'sun', 'thick', 'cat' and 'sport' are retired — the blocky sunglasses, the
 * heavy rim, the cat-eye and the wrap-around visor. They stay in the union as
 * aliases of the pairs that replaced them, so a saved profile keeps rendering.
 */
export type AccessoryId =
  | '' | 'round' | 'square' | 'rimless' | 'oval' | 'browline'
  | 'aviator' | 'half' | 'headphones' | 'freckles' | 'mole'
  | 'sun' | 'thick' | 'cat' | 'sport'

/** 'soul' is retired — an alias of the Van Dyke that replaced it. */
export type BeardId =
  | '' | 'stubble' | 'pencil' | 'moustache2' | 'vandyke' | 'chin'
  | 'chinstrap' | 'goatee1' | 'jaw' | 'full' | 'full3' | 'long'
  | 'soul'

/** Earrings and necklaces. See jewellery.tsx for where each one sits. */
export type JewelId =
  | '' | 'studs' | 'drops' | 'hoops' | 'bighoops' | 'teardrop'
  | 'choker' | 'chain' | 'pendant' | 'khamsa' | 'layered'

/**
 * Warm range weighted toward North African tones rather than a generic global
 * spread. Fifteen steps, not seven: at seven the gaps between swatches were
 * wide enough that most people landed on one that was visibly not their skin,
 * which is the one part of the character where "close enough" is not.
 */
export const SKIN_TONES = [
  '#FBE7D2', '#F6DCC0', '#F0CDA8', '#EFC08F', '#E8B27C',
  '#E3A970', '#D99B62', '#CE8C58', '#C07C4B', '#B0703F',
  '#9E6236', '#8D542C', '#7A4826', '#6B3D22', '#55301B',
] as const

/**
 * Hair colours — natural only.
 *
 * Fifteen shades running black through the browns to blonde, then auburn and
 * ginger, then the greys. No pinks, blues or greens: hair is the one part of
 * the character where an invented colour stops it looking like a person, and
 * the eight-swatch row had no room for the browns that most of the people
 * using this actually have.
 */
export const HAIR_COLORS = [
  '#141014', '#241813', '#332017', '#3B2418', '#4A2E1E',
  '#5A3825', '#6E4529', '#8A5A2B', '#A97038', '#C9964B',
  '#D9B675', '#7A3520', '#A6431C', '#6B7078', '#C9C6C0',
] as const

/**
 * Fifteen colours for tops, spread round the wheel with a few neutrals, so
 * there is something to wear whatever the banner behind it.
 */
export const SHIRT_COLORS = [
  '#E01E1E', '#FF6B2C', '#FFA51F', '#FFD400', '#B6D63A',
  '#3FBF63', '#00A86B', '#00C2A8', '#00D4FF', '#0080D6',
  '#4B5BD6', '#9B5CFF', '#E0489A', '#F4EFE6', '#2A2E38',
] as const

/** Fifteen for headwear — hijab, kufi, beanie. Softer, cloth-like tones. */
export const HAT_COLORS = [
  '#1E2129', '#3A3F4A', '#5A6270', '#8A93A3', '#C9CDD6',
  '#F2E4C9', '#D9B98C', '#B08050', '#7A4A2B', '#8C2F3A',
  '#C04A5C', '#2F6D5A', '#0080D6', '#4B5BD6', '#7A5AA8',
] as const

/**
 * Ten moods. The first six were all pleasant or neutral, so every character
 * built here came out agreeable; the last four give the set some range without
 * reaching for anything a student would not want as their own face.
 */
export const ACCESSORIES: { v: AccessoryId; label: string }[] = [
  { v: '', label: 'None' },
  { v: 'round', label: 'Round' },
  { v: 'oval', label: 'Oval' },
  { v: 'square', label: 'Square' },
  { v: 'browline', label: 'Browline' },
  { v: 'rimless', label: 'Rimless' },
  { v: 'half', label: 'Reading' },
  { v: 'aviator', label: 'Aviator' },
  { v: 'headphones', label: 'Headphones' },
  { v: 'freckles', label: 'Freckles' },
  { v: 'mole', label: 'Beauty spot' },
]

export const EXPRESSIONS: { v: Expression; label: string }[] = [
  { v: 'calm', label: 'Calm' },
  { v: 'smile', label: 'Smile' },
  { v: 'smileBig', label: 'Big smile' },
  { v: 'cheeky', label: 'Cheeky' },
  { v: 'driven', label: 'Focused' },
  { v: 'serious', label: 'Serious' },
  { v: 'thinking', label: 'Thinking' },
  { v: 'surprised', label: 'Surprised' },
  { v: 'sleepy', label: 'Sleepy' },
  { v: 'worried', label: 'Worried' },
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

/** Interlocking chevrons — the zellige-tile feel, without an image. */
const zigzag = (id: string, bg: string, ink: string, w = 18): Banner => ({
  id, bg,
  img:
    `linear-gradient(135deg, ${ink} 25%, transparent 25%), ` +
    `linear-gradient(225deg, ${ink} 25%, transparent 25%)`,
  size: `${w}px ${w}px`,
})

/** Straight verticals. Reads as a curtain behind the character. */
const columns = (id: string, bg: string, ink: string, w = 15): Banner => ({
  id, bg,
  img: `repeating-linear-gradient(90deg, ${ink} 0 ${w / 3}px, transparent ${w / 3}px ${w}px)`,
  size: 'auto',
})

/** Forty-five. Ordered so the picker reads dark → warm → bright → cool. */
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

  // Fifteen more, same order — dark, warm, bright, cool — with the chevron
  // and column patterns that the first thirty had no version of.
  zigzag('inkZigzag', '#262B36', 'rgba(255,255,255,.09)'),
  columns('slateColumns', '#343B48', 'rgba(255,255,255,.10)'),
  waves('inkWaves', '#2C323F', 'rgba(255,255,255,.12)'),
  plain('charcoalPlain', '#1E222B'),

  zigzag('sandZigzag', '#EAD7B8', 'rgba(130,88,34,.18)'),
  columns('creamColumns', '#F2E6D2', 'rgba(150,110,60,.16)'),
  check('clayCheck', '#D98F5E', 'rgba(80,38,12,.14)'),
  grid('mochaGrid', '#B8825C', 'rgba(60,30,10,.22)'),

  zigzag('amberZigzag', '#FFB833', 'rgba(140,80,0,.20)'),
  columns('coralColumns', '#F58A7A', 'rgba(110,25,15,.16)'),
  waves('roseWaves', '#FFA8BE', 'rgba(150,30,70,.26)'),

  zigzag('violetZigzag', '#9B7BF5', 'rgba(40,5,110,.20)'),
  columns('indigoColumns', '#5F63D6', 'rgba(15,10,80,.18)'),
  check('skyCheck', '#63C6EF', 'rgba(0,55,95,.12)'),
  grid('emeraldGrid', '#34B37A', 'rgba(0,55,35,.22)'),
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
  { v: 'cardigan', label: 'Cardigan' },
  { v: 'vest', label: 'Vest' },
  { v: 'track', label: 'Tracksuit' },
  { v: 'turtleneck', label: 'Turtleneck' },
]

export const BEARDS: { v: BeardId; label: string }[] = [
  { v: '', label: 'None' },
  { v: 'stubble', label: 'Stubble' },
  { v: 'pencil', label: 'Pencil' },
  { v: 'moustache2', label: 'Moustache' },
  { v: 'vandyke', label: 'Van Dyke' },
  { v: 'chin', label: 'Chin' },
  { v: 'chinstrap', label: 'Chinstrap' },
  { v: 'goatee1', label: 'Goatee' },
  { v: 'jaw', label: 'Jawline' },
  { v: 'full', label: 'Short beard' },
  { v: 'full3', label: 'Full beard' },
  { v: 'long', label: 'Long' },
]

export const JEWELS: { v: JewelId; label: string }[] = [
  { v: '', label: 'None' },
  { v: 'studs', label: 'Studs' },
  { v: 'drops', label: 'Drops' },
  { v: 'hoops', label: 'Hoops' },
  { v: 'bighoops', label: 'Big hoops' },
  { v: 'teardrop', label: 'Teardrop' },
  { v: 'choker', label: 'Choker' },
  { v: 'chain', label: 'Chain' },
  { v: 'pendant', label: 'Pendant' },
  { v: 'khamsa', label: 'Khamsa' },
  { v: 'layered', label: 'Layered' },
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
