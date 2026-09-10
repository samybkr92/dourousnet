import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { decodeJwtPayload } from '@/lib/auth/jwt'
import { supabaseAnonKey, supabaseUpdateProfile, supabaseUrl } from '@/lib/supabase/rest'

const HEX = /^#[0-9a-fA-F]{6}$/
const GENDERS = ['boy', 'girl']
// These mirror palette.ts. They are duplicated rather than imported so the
// route does not pull a client module into the API bundle — which means adding
// an expression or a garment there without adding it here makes the composer
// offer a choice this endpoint then rejects as "Invalid avatar".
const EXPRESSIONS = [
  'calm', 'smile', 'cheeky', 'serious', 'driven', 'smileBig',
  'surprised', 'thinking', 'sleepy', 'worried', 'proud', 'curious',
]
const BEARDS = [
  '', 'stubble', 'pencil', 'moustache2', 'vandyke', 'chin',
  'chinstrap', 'goatee1', 'jaw', 'full', 'full3', 'long',
  // Retired from the picker, still accepted: 'soul' was the lone patch under
  // the lip, now an alias of the Van Dyke that replaced it.
  'soul',
]

const JEWELS = [
  '', 'studs', 'drops', 'hoops', 'bighoops', 'teardrop', 'crescent',
  'choker', 'chain', 'pendant', 'khamsa', 'layered',
]
const TOPS = [
  'tee', 'sweater', 'hoodie', 'shirt', 'polo', 'jacket', 'track',
  'turtleneck', 'cardigan', 'vest', 'blazer', 'denim',
  // Retired from the picker, still accepted: a profile saved before the swap
  // would otherwise fail validation the next time its owner pressed save.
  'gandoura', 'burnous',
]

const ACCESSORIES = [
  '', 'round', 'oval', 'square', 'browline', 'rimless',
  'half', 'aviator', 'headphones', 'freckles', 'dimples', 'mole',
  // Retired from the picker, still accepted: the blocky sunglasses, the heavy
  // rim, the cat-eye and the wrap-around visor. Each aliases its replacement.
  'sun', 'thick', 'cat', 'sport',
]
// Mirrors BANNERS in the palette. Listed here so the route validates without
// pulling a client module into the API bundle.
const BANNERS = [
  'onyx','slate','pine','plum','umber','steel',
  'ivory','sand','wheat','camel','cocoa','crimson',
  'vermilion','tangerine','apricot','amber','gold','rust',
  'butter','chartreuse','lime','fern','emerald','jade',
  'teal','turquoise','aqua','sky','azure','cobalt',
  'navy','denim','indigo','violet','lilac','orchid',
  'magenta','hotpink','blush','wine','coral','salmon',
  'olive','moss','mauve',
  // Retired when the banners were recoloured for uniqueness. Still accepted
  // so a client holding an old id saves instead of failing validation;
  // bannerById maps each one to its nearest replacement.
  'slateStripe','slateGrid','inkDots','inkCheck','inkPlain','inkRays',
  'sandStripe','creamGrid','sandDots','creamPlain','clayStripe','sandWaves',
  'orangeStripe','amberDots','amberRays','amberPlain','coralStripe','roseDots',
  'rosePlain','roseCheck','magentaStripe','magentaRays','violetDots','violetGrid',
  'violetPlain','indigoStripe','skyRays','skyDots','tealGrid','mintStripe',
  'inkZigzag','slateColumns','inkWaves','charcoalPlain','sandZigzag','creamColumns',
  'clayCheck','mochaGrid','amberZigzag','coralColumns','roseWaves','violetZigzag',
  'indigoColumns','skyCheck','emeraldGrid',
]


/**
 * Validate the character config before it reaches the database.
 *
 * This is user-controlled JSON headed for a jsonb column, so it is rebuilt
 * field by field from an allow-list rather than stored as received — an
 * unchecked object would let a client write arbitrary structure into the row.
 */
function sanitizeAvatar(raw: unknown): Record<string, unknown> | null {
  if (!raw || typeof raw !== 'object') return null
  const a = raw as Record<string, unknown>

  const gender = String(a.gender ?? '')
  if (!GENDERS.includes(gender)) return null

  const hairIdx = Number(a.hairIdx)
  // 30 styles per set today; the cap keeps a stale client from writing an
  // index the renderer would have to clamp on every read.
  if (!Number.isInteger(hairIdx) || hairIdx < 0 || hairIdx > 39) return null

  const expression = String(a.expression ?? '')
  if (!EXPRESSIONS.includes(expression)) return null

  const beard = String(a.beard ?? '')
  if (!BEARDS.includes(beard)) return null

  // Older saved avatars predate the clothing choice, so a missing top is not
  // an invalid avatar — it falls back to the plain tee.
  const top = String(a.top ?? 'tee')
  if (!TOPS.includes(top)) return null

  // The banner is an id from a fixed list, not a colour, so it is validated
  // against that list rather than as hex. An avatar saved before banners
  // existed takes the default instead of failing.
  // Absent on every avatar saved before accessories existed, so a missing
  // value is "none" rather than invalid.
  const accessory = String(a.accessory ?? '')
  if (!ACCESSORIES.includes(accessory)) return null

  const jewel = String(a.jewel ?? '')
  if (!JEWELS.includes(jewel)) return null

  const banner = String(a.banner ?? 'violetDots')
  if (!BANNERS.includes(banner)) return null

  const colors: Record<string, string> = {}
  for (const k of ['skinC', 'hairC', 'shirtC', 'hatC']) {
    const v = String(a[k] ?? '')
    if (!HEX.test(v)) return null
    colors[k] = v
  }

  return { gender, hairIdx, expression, beard, top, accessory, jewel, banner, ...colors }
}

/**
 * GET /api/profile — the caller's own row.
 *
 * This route only accepted PATCH, so a client screen that needed to know
 * whether the reader teaches had nothing to ask and had to guess. RLS scopes
 * the select to rows the caller may read, and the id filter to their own.
 */
export async function GET() {
  const access = cookies().get('dn_sb_access')?.value
  if (!access) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const userId = String(decodeJwtPayload(access)?.sub ?? '')
  if (!userId) return NextResponse.json({ error: 'Invalid session' }, { status: 401 })

  const res = await fetch(
    `${supabaseUrl()}/rest/v1/profiles?select=*&id=eq.${encodeURIComponent(userId)}&limit=1`,
    { headers: { apikey: supabaseAnonKey(), Authorization: `Bearer ${access}` }, cache: 'no-store' },
  )
  if (!res.ok) return NextResponse.json({ error: 'Could not load profile' }, { status: 400 })
  const rows = await res.json().catch(() => [])
  return NextResponse.json({ profile: rows?.[0] ?? null })
}

export async function PATCH(req: Request) {
  const access = cookies().get('dn_sb_access')?.value
  if (!access) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const payload = decodeJwtPayload(access)
  const userId = String(payload?.sub ?? '')
  if (!userId) return NextResponse.json({ error: 'Invalid session' }, { status: 401 })

  const body = await req.json().catch(() => null)
  if (!body) return NextResponse.json({ error: 'Invalid body' }, { status: 400 })

  const patch: Record<string, any> = {}

  if (body.full_name !== undefined) patch.full_name = String(body.full_name).trim()
  if (body.bio !== undefined) patch.bio = String(body.bio).trim()
  if (body.wilaya !== undefined) patch.wilaya = String(body.wilaya).trim()
  if (body.level !== undefined) patch.level = String(body.level).trim()
  if (body.specialty !== undefined) patch.specialty = String(body.specialty).trim()
  if (body.experience_years !== undefined) patch.experience_years = Number(body.experience_years) || 0
  if (body.avatar !== undefined) {
    const a = sanitizeAvatar(body.avatar)
    if (!a) return NextResponse.json({ error: 'Invalid avatar' }, { status: 400 })
    patch.avatar = a
  }

  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ ok: true })
  }

  const { error } = await supabaseUpdateProfile({
    accessToken: access,
    userId,
    patch,
  })

  if (error) {
    return NextResponse.json({ error }, { status: 400 })
  }

  return NextResponse.json({ ok: true })
}
